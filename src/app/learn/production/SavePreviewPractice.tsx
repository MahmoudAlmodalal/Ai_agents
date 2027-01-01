'use client';

import {useRouter} from 'next/navigation';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import { INTEGRATION_FIELD_PATCH_ID, INTEGRATION_WORKSHEET_ID, INTEGRATION_FIRST_REPORT_ID, INTEGRATION_BLANK_ID, RECORD_VERSION_GLOSSARY_ID, SAVE_OTHER_CACHED_RECORD_ID, SAVE_OTHER_CACHED_RECORD_INDEX_ID, SAVE_PREVIEW_ID, SAVE_RESPONSE_AFTER_EDIT_ID, SAVE_VALUE_WITHOUT_REQUEST_ID, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import styles from './production.module.css';

type Phase = 'idle' | 'pending' | 'confirmed' | 'rejected' | 'uncertain' | 'read-unavailable' | 'not-found' | 'different-request' | 'found';
type TracePhase = Exclude<Phase,'idle'>;
type SaveRun = {phase:Phase; events:TracePhase[]; total:number};
const traceLimit=8;
const saveReturn=createHistoryScopedNavigationReturn<{run:SaveRun;opened:number[];opener:string}>();
const traceLabels:Record<TracePhase,string>={
  pending:'إرسال الحفظ',
  confirmed:'قبول صريح',
  rejected:'رفض صريح',
  uncertain:'انقطاع الرد',
  'read-unavailable':'تعذّر القراءة',
  'not-found':'قراءة بلا سجل',
  'different-request':'قراءة لطلب مختلف',
  found:'قراءة مطابقة',
};


const simulatedRequest = 'REQ-A17';
const otherRequest = 'REQ-B24';

function RequestId({ value }: { value: string }) {
  return <bdi dir="ltr"><code>{value}</code></bdi>;
}


const steps = {
  idle: { message: 'ابدأ بمسودة جاهزة، والقائمة لسه فاضية.', row: 'ما في صف بالقائمة', count: 'لا يوجد' },
  pending: { message: 'ظهر صف مؤقت، بس الخادم لسه ما أكّد الحفظ.', row: 'واجب البرمجة · بانتظار التأكيد', count: 'لا يوجد' },
  confirmed: { message: 'الخادم أكّد الحفظ، فتحوّل الصف المؤقت إلى واجب مؤكّد.', row: 'واجب البرمجة · حُفظ بتأكيد الخادم', count: 'واجب واحد' },
  rejected: { message: 'الخادم رفض الحفظ صراحةً. شلنا الصف المؤقت وأبقينا النص حتى يقدر الطالب يعدّله.', row: 'ما في صف بالقائمة', count: 'لا يوجد' },
  uncertain: { message: 'انقطع الاتصال بعد الإرسال. ما وصل تأكيد ولا رفض، فما منعرف إذا السجل انحفظ. افحص بقراءة متابعة بدل إعادة الإرسال مباشرة.', row: 'واجب البرمجة · الحفظ غير مؤكّد', count: 'لا يوجد تأكيد' },
  'read-unavailable': { message: 'قراءة المتابعة تعذّرت وما رجّعت نتيجة أصلًا. هذا غير إن القراءة اشتغلت وما لقت السجل. خلّي الحفظ غير مؤكّد وحافظ على المسودة؛ لا تعِد الإرسال.', row: 'واجب البرمجة · ما زال الحفظ غير مؤكّد', count: 'لا يوجد تأكيد' },
  'not-found': { message: 'قراءة المتابعة ما لقت السجل المطابق. ممكن القراءة لسه ما بتعرضه؛ هذا مش رفض صريح وما منعيد الكتابة تلقائيًا.', row: 'واجب البرمجة · ما زال الحفظ غير مؤكّد', count: 'لا يوجد تأكيد' },
  'different-request': { message: 'القراءة لقت واجبًا بنفس العنوان، بس معرّف طلبه مختلف عن معرّف طلبنا. هذا واجب ثاني، والحفظ ما زال غير مؤكّد.', row: 'واجب البرمجة · ما زال الحفظ غير مؤكّد', count: 'لا يوجد تأكيد' },
  found: { message: 'قراءة المتابعة لقت سجلًا يطابق معرّف نفس الطلب. تأكّد الحفظ من القراءة، من غير إرسال الطلب مرة ثانية.', row: 'واجب البرمجة · مؤكّد بقراءة المتابعة', count: 'واجب واحد' },
} satisfies Record<Phase, { message: string; row: string; count: string }>;

function WrittenSaveScenarios() {
  return <>
      <p><strong>البداية:</strong> الطالب ضغط حفظ وظهر صف مؤقت. في هذه اللحظة ما بنحسبه واجبًا محفوظًا.</p>
      <dl className={styles.concepts}>
        <div><dt>قبول صريح</dt><dd>ثبّت الصف عند تأكيد الخادم لنفس الطلب. هسا بيظهر واجب واحد مؤكّد.</dd></div>
        <div><dt>رفض صريح</dt><dd>أزل الصف المؤقت واترك النص في النموذج حتى يعدّله الطالب. ما انحفظ واجب.</dd></div>
        <div><dt>انقطاع الرد</dt><dd>خلّي الحالة غير مؤكّدة واعمل قراءة متابعة بدل إعادة الإرسال مباشرة. إذا لقيت نفس العنوان من طلب مختلف أو ما لقيت السجل، النتيجة لسه غير مؤكّدة. إذا لقيت سجلًا مرتبطًا بمعرّف نفس الطلب، تأكّد الحفظ بدون إرسال جديد.</dd></div>
        <div><dt>تعذّر قراءة المتابعة بعد انقطاع الرد</dt><dd>ما في نتيجة قراءة أصلًا، مش قائمة رجعت فارغة. الحفظ بيضل غير مؤكّد والمسودة بتظل موجودة. لما ترجع القراءة المصرّح بها، افحص نفس معرّف الطلب بدل إعادة الحفظ.</dd></div>
      </dl>
      <p><strong>مثال المعرّفات:</strong> إذا طلبنا <RequestId value={simulatedRequest} /> ورجعت القراءة بـ<RequestId value={otherRequest} />، العنوان نفسه ما بكفّي. لو رجع <RequestId value={simulatedRequest} /> في نتيجة القراءة، المطابقة هون لنفس الطلب.</p>
      <p>هاي نتائج الحالات الافتراضية، مش طلبات أو سجلات حقيقية.</p>
  </>;
}

export function SavePreviewPractice() {
  const [run,setRun]=useState<SaveRun>({phase:'idle',events:[],total:0});
  const {phase,events,total}=run;
  const [ready, setReady] = useState(false);
  const [offline,setOffline]=useState(false);
  const [restored,setRestored]=useState<{from:string;opened:number[];opener:string}|null>(null);
  const result = useRef<HTMLParagraphElement>(null);
  const section=useRef<HTMLElement>(null);
  const moveFocus = useRef(false);
  const router=useRouter();
  const step = steps[phase];
  const readRequest = phase === 'found' ? simulatedRequest : phase === 'different-request' ? otherRequest : null;

  useEffect(()=>{
    const sync=()=>setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online',sync);window.addEventListener('offline',sync);
    return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync);};
  },[]);
  useEffect(()=>{
    const from=window.location.href;
    return saveReturn.takeAfterTraversal(from,previous=>{
      if(!section.current?.isConnected)return;
      if(previous&&window.location.href===from){
        setRun(previous.run);
        setRestored({from,opened:previous.opened,opener:previous.opener});
      }
      setReady(true);
    });
  },[]);
  useEffect(()=>{
    if(!restored)return;
    const frame=requestAnimationFrame(()=>{
      if(window.location.href===restored.from&&section.current){
        const opened=new Set(restored.opened);
        section.current.querySelectorAll('details').forEach((element,index)=>{
          if(opened.has(index))element.open=true;
        });
        const opener=Array.from(section.current.querySelectorAll<HTMLAnchorElement>('a[data-save-preview-related]'))
          .find(link=>link.dataset.savePreviewRelated===restored.opener);
        if(opener?.isConnected)restoreResultFocus(opener,document.getElementById(window.location.hash.slice(1)));
      }
      setRestored(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[restored]);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    result.current?.focus();
  }, [phase]);

  function show(next: Phase) {
    if(next===phase)return;
    moveFocus.current = true;
    setRun(previous=>{
      if(previous.phase===next)return previous;
      if(next==='idle')return {phase:'idle',events:[],total:0};
      return {phase:next,events:[...previous.events,next].slice(-traceLimit),total:previous.total+1};
    });
  }

  function guardReference(event:MouseEvent<HTMLAnchorElement>){
    if(offline||!navigator.onLine){
      event.preventDefault();
      if(!navigator.onLine)setOffline(true);
      return false;
    }
    return true;
  }
  function related(destination:string,children:ReactNode,className?:string){
    return <a className={(className||'')+(offline?' cursor-not-allowed !text-[var(--text-muted)]':'')}
      data-save-preview-related={destination} href={offline?undefined:destination}
      role={offline?'link':undefined} tabIndex={offline?0:undefined} aria-disabled={offline||undefined}
      aria-describedby="save-preview-reference-status" onAuxClick={guardReference}
      onClick={event=>{
        if(!guardReference(event)||!ready||!internalSameTabLink(event))return;
        event.preventDefault();
        const opened=Array.from(section.current?.querySelectorAll('details')||[])
          .flatMap((details,index)=>details.open?[index]:[]);
        saveReturn.remember(window.location.href,{run,opened,opener:destination});
        router.push(destination);
      }}>{children}</a>;
  }

  return <section ref={section} className={styles.workedTrace} aria-labelledby={SAVE_PREVIEW_ID}>
    <p className={styles.eyebrow}>تمرين تفاعلي · محاكاة محلية فقط</p>
    <h2 id={SAVE_PREVIEW_ID} tabIndex={-1} className={styles.jumpTarget}>ظهر الصف فورًا. هل تأكّد الحفظ؟</h2>
    <p>بعض الواجهات بتعرض الواجب فور الضغط عشان تكون أسرع، قبل وصول ردّ الخادم. جرّب الفرق بين الصف المؤقت والسجل المؤكّد. المحاكاة لا ترسل طلبًا ولا تحفظ بيانات.</p>
    {!ready && <p className="no-print mt-2 text-sm">إذا المحاكاة مش ظاهرة، تقدر تتبع الحالات المكتوبة بالكيبورد أو باللمس.</p>}
    <details className={`${styles.releaseAnswer} no-print`}>
      <summary className="flex min-h-[44px] cursor-pointer items-center rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اقرأ حالات تأكيد الحفظ بدون المحاكاة</summary>
      <WrittenSaveScenarios />
      {ready && <a href="#save-preview-actions" className={`${styles.secondary} mt-2`}>انتقل لأزرار المحاكاة بدون بدء محاولة</a>}
    </details>
    <section className={styles.savePreviewPrintOnly} data-save-preview-print-scenario aria-label="حالات تأكيد الحفظ للطباعة">
      <h3 className="font-bold">حالات تأكيد الحفظ</h3>
      <p>توقّعات مكتوبة للحالات، وليست نتيجة تشغيل الطالب.</p>
      <WrittenSaveScenarios />
    </section>
    {ready && <div className="no-print">
    <p ref={result} tabIndex={-1} role="status" className={`${styles.jumpTarget} mt-3 rounded-lg border border-current px-3 py-2 text-sm font-bold`}>{step.message}</p>
    <dl className={`${styles.concepts} mt-3`}>
      <div><dt>مسودة الإدخال</dt><dd>{phase === 'confirmed' || phase === 'found' ? 'أُغلقت بعد التأكيد' : 'واجب البرمجة'}</dd></div>
      <div><dt>المعروض بالقائمة</dt><dd>{step.row}</dd></div>
      <div><dt>واجبات أكّدها الخادم</dt><dd>{step.count}</dd></div>
    </dl>
    {phase !== 'idle' && <div role="group" aria-labelledby="save-preview-request-trace" className={styles.traceTakeaways}>
      <h3 id="save-preview-request-trace">معرّفات المحاكاة</h3>
      <dl className={styles.concepts}>
        <div><dt>معرّف طلب الحفظ</dt><dd><RequestId value={simulatedRequest} /></dd></div>
        <div><dt>معرّف الطلب في آخر قراءة متابعة</dt><dd>{readRequest ? <RequestId value={readRequest} /> : phase === 'not-found' ? 'ما ظهر سجل بالقراءة' : phase === 'read-unavailable' ? 'تعذّرت القراءة؛ ما وصل ناتج' : 'ما جرّبنا قراءة متابعة بعد'}</dd></div>
      </dl>
      <p>قراءة المتابعة بتغيّر نتيجة القراءة فقط؛ معرّف طلب الحفظ الأول ما بيتغيّر.</p>
    </div>}
    <div id="save-preview-actions" tabIndex={-1} role="group" aria-label="أزرار محاكاة حفظ الواجب"
      className={`${styles.actions} ${styles.jumpTarget}`}>
      {phase === 'idle' && <button type="button" className={styles.primary} onClick={() => show('pending')}>حاكِ ضغط زر الحفظ</button>}
      {phase === 'pending' && <>
        <button type="button" className={styles.primary} onClick={() => show('confirmed')}>حاكِ قبول الخادم</button>
        <button type="button" className={styles.secondary} onClick={() => show('rejected')}>حاكِ رفض الخادم</button>
        <button type="button" className={styles.secondary} onClick={() => show('uncertain')}>حاكِ انقطاع الرد</button>
      </>}
      {(phase === 'uncertain' || phase === 'read-unavailable' || phase === 'not-found' || phase === 'different-request') && <>
        <button type="button" className={styles.primary} onClick={() => show('found')}>حاكِ قراءة لقت السجل المطابق</button>
        {phase !== 'read-unavailable' && <button type="button" className={styles.secondary} onClick={() => show('read-unavailable')}>حاكِ تعذّر قراءة المتابعة</button>}
        {phase !== 'not-found' && <button type="button" className={styles.secondary} onClick={() => show('not-found')}>حاكِ قراءة ما لقت السجل</button>}
        {phase !== 'different-request' && <button type="button" className={styles.secondary} onClick={() => show('different-request')}>حاكِ قراءة لقت واجب بنفس العنوان</button>}
      </>}
      {phase !== 'idle' && <button type="button" className={styles.secondary} aria-describedby="save-preview-reset-scope" onClick={() => show('idle')}>ارجع لبداية المحاكاة</button>}
    </div>
    {phase !== 'idle' && <p id="save-preview-reset-scope" className="mt-2 text-sm">الرجوع بيمسح حالة التمرين وتسلسلها المحلي بس. ما بيلغي طلبًا حقيقيًا ولا بيعيد إرساله.</p>}
    {total>0 && <details data-save-preview-history className={`${styles.releaseAnswer} min-w-0 mt-3`}>
      <summary>راجع تسلسل المحاولة الحالية (<bdi dir="ltr">{total}</bdi>)</summary>
      <p className="text-sm">هاي أحداث المحاكاة للطلب <RequestId value={simulatedRequest} /> فقط. النتيجة الأخيرة ما بتمسح حالات عدم التأكيد السابقة. ما بنسجّل طلبًا جديدًا عند كل قراءة، وما بنحفظ التسلسل في سجل دائم.</p>
      {total>events.length && <p className="text-sm"><bdi dir="ltr">{total-events.length}</bdi> أحداث أقدم لا تظهر؛ معروض آخر <bdi dir="ltr">{events.length}</bdi> أحداث فقط، مش التقرير الكامل.</p>}
      <ol aria-label="تسلسل أحداث المحاولة الحالية" start={total-events.length+1} className="list-decimal min-w-0 space-y-2 ps-4 sm:ps-6 mt-2 text-sm leading-7 [overflow-wrap:anywhere]">
        {events.map((event,index)=><li key={total-events.length+index+1} className="min-w-0 border-t border-[var(--line)] pt-2">
          <strong>{traceLabels[event]}</strong>
          {(event==='found'||event==='different-request') && <> · معرّف القراءة: <RequestId value={event==='found'?simulatedRequest:otherRequest}/></>}
          <p>{steps[event].row} · مؤكّد: {steps[event].count}</p>
        </li>)}
      </ol>
      <p className="mt-2 text-sm">سجّل في قالب مشروعك النتائج المرصودة من فحص مشروعك نفسه؛ هاي مش نتيجة خادم أو قاعدة بيانات. الرجوع للبداية أو تحديث الصفحة يمسح التسلسل.</p>
    </details>}
    </div>}
    <div className={`${styles.traceTakeaways} no-print mt-3`}>
      <p>المحاكاة بتدرّبك على قراءة الحالات، مش دليل إن مشروعك حفظ واجبًا. في القالب سجّل اللي شفته في اختبار مشروعك، أو اتركه «لم يُشغّل».</p>
      <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب الحفظ الفارغ بعد المحاكاة</a>
      <a href={`#${INTEGRATION_FIRST_REPORT_ID}`} className={`${styles.secondary} mt-2`}>شوف كيف تكتب أول تقرير رحلة حفظ</a>
      <a href={`#${INTEGRATION_BLANK_ID}`} className={`${styles.secondary} mt-2`}>تخطّ الأمثلة واقرأ نص قالب الحفظ الفارغ</a>
    </div>
    <div className={styles.traceTakeaways}>
      <p><strong>لو ما وصل أي رد:</strong> غياب التأكيد مش مثل الرفض الصريح. تطابق العنوان مش دليل: إذا طلع «واجب البرمجة» من طلب ثاني، اترك الحفظ غير مؤكّد. ثبّت السجل بس إذا طابقت النتيجة معرّف نفس الطلب. راجع {related('/learn/frontend-backend-integration#uncertain-write-title','مثال الحفظ مع انقطاع الاتصال')} قبل ما تعيد الإرسال.</p>
      {related('/glossary#term-request-id','افتح تعريف معرّف الطلب',styles.secondary)}
      <p id="save-preview-reference-status" className="no-print mt-2 text-xs leading-6" aria-live="polite">{offline?'المتصفح بلا اتصال؛ روابط المراجع تنتظر الاتصال. المحاكاة والتسلسل المحلي والقالب داخل الصفحة متاحون.':'روابط المراجع تحتاج اتصالًا. الرجوع بالمتصفح يعيد المحاولة المحلية في نفس التصفح؛ فتح الصفحة من جديد أو تحديثها يبدأ دون تسلسل.'}</p>
    </div>
    <details className={styles.releaseAnswer}>
      <summary id="save-first-read-missing" className={styles.jumpTarget}>أول قراءة ما لقت السجل. إمتى بنقدر نأكد الحفظ؟</summary>
      <p><strong>مثال افتراضي مستقل عن المحاكاة:</strong> في نسخة اختبار، ما وصل ردّ الحفظ. القراءة الأولى من قائمة بتتحدّث بتأخير ما لقت الواجب. خلال مهلة التحقّق المتفق عليها، قراءة لاحقة لقت السجل وفيه معرّف نفس الطلب، من غير إرسال طلب حفظ جديد.</p>
      <dl className={styles.concepts}>
        <div><dt>سجّل المشاهدتين</dt><dd>الأولى: السجل ما ظهر في مصدر القراءة، والحفظ غير مؤكّد. الثانية: تأكّد وجود سجل مرتبط بنفس الطلب. ما تغيّر نتيجة القراءة الأولى بأثر رجعي، وما تستنتج من القراءتين وحدهما سبب التأخير أو إن الحفظ ما تكرّر بأي حالة ثانية.</dd></div>
        <div><dt>شو لو خلصت المهلة بلا تطابق؟</dt><dd>اكتب «لم يتأكّد الحفظ ضمن المهلة». إذا العقد بيشترط ظهور السجل خلالها، سجّل فشل شرط الظهور، مش فشل الحفظ نفسه. لا تعِد الكتابة تلقائيًا ولا تظل تعيد القراءة بلا حد.</dd></div>
        <div><dt>شو توثّق في مشروعك؟</dt><dd>في بيئة اختبار معزولة سجّل معرّف الطلب الاصطناعي، مصدر كل قراءة ووقتها، وما طابقته بالنتيجة. الفحص المقترح لم يُنفّذ هون.</dd></div>
      </dl>
      <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق القراءتين والمهلة</a>
    </details>
    <details className={styles.releaseAnswer}>
      <summary id="save-read-unavailable" className={styles.jumpTarget}>الخادم قال «انحفظ»، بس قراءة السجل تعطّلت. شو نكتب؟</summary>
      <p><strong>مثال افتراضي مستقل عن المحاكاة:</strong> خدمة الاختبار أبلغت إن الواجب التجريبي انحفظ وأعطته معرّفًا. في الفحص المستقل، خدمة القراءة ما كانت متاحة وما رجّعت سجلًا أصلًا.</p>
      <dl className={styles.concepts}>
        <div><dt>شو بنعرف؟</dt><dd>ردّ الحفظ أبلغ النجاح. قراءة السجل تعذّرت، فالقيمة المحفوظة لم تُتحقّق منها بقراءة مستقلة. تعذّر القراءة مش نتيجة «السجل مش موجود» ولا رفض للحفظ.</dd></div>
        <div><dt>شو ما تعمل؟</dt><dd>لا تعِد إنشاء الواجب بسبب تعذّر القراءة. إذا القراءة جزء من معيار القبول، خلّي تحقق الرحلة معلّق لحد ما تقدر تقرأ نفس المعرّف من المصدر المصرّح به.</dd></div>
        <div><dt>بعد رجوع القراءة</dt><dd>سجّل القراءة الجديدة بوقتها ومصدرها. قارن الحقول المطلوبة من نفس السجل؛ لو رجعت قيمة مختلفة، سجّل عدم التطابق بدل تغيير نتيجة القراءة الأولى. هاي خطة فحص، مش تشغيل فعلي.</dd></div>
      </dl>
      <section className={styles.traceTakeaways} aria-labelledby="save-cached-read">
        <h3 id="save-cached-read">لقينا الموعد القديم في النسخة المخزّنة. هل الحفظ رجّع قيمة غلط؟</h3>
        <p><strong>مثال افتراضي منفصل:</strong> ردّ الحفظ أكد تعديل موعد الواجب <RequestId value="HW-64" /> من الاثنين للأربعاء. بعدها انقطع الاتصال. عرض المتصفح نسخة محفوظة قبل التعديل، وعليها علامة «قراءة بدون نت»، فظهر الاثنين لنفس المعرّف.</p>
        <p><strong>شو ثبت؟</strong> الرد أبلغ نجاح التعديل، والنسخة المخزّنة عرضت الاثنين. قراءة الوضع الحالي من الخادم لم تُتحقّق. تطابق المعرّف ما بيثبت إن القراءة حديثة. لا تسجّل فشل المطابقة من نسخة قديمة، ولا تعِد إرسال الحفظ بسببها.</p>
        <p>بعد رجوع الاتصال، تحقّق بقراءة مأذون بها من نفس سجل الاختبار وسجّل مصدر الرد ووقت الفحص. إذا جاءت الأربعاء من القراءة المطلوبة، طابقت القيمة وقت الفحص. إذا ظلّ المصدر غير مؤكّد، اكتب السبب بدل افتراض إنه الخادم. القراءة الجديدة لم تُنفّذ في المثال.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق مصدر قراءة المتابعة</a>
          {related('/learn/production/17#clean-start-browser-storage','قارن حفظ المتصفح والخادم في المحاضرة ١٧',styles.secondary)}
        </div>
      </section>
      <section className={styles.traceTakeaways} aria-labelledby={SAVE_OTHER_CACHED_RECORD_ID}>
        <h3 id={SAVE_OTHER_CACHED_RECORD_ID} tabIndex={-1} className={styles.jumpTarget}>طيب لو القيمة القديمة لسجل غير اللي فتحته؟</h3>
        <p><strong>مثال افتراضي مستقل:</strong> آخر قراءة ناجحة كانت للواجب <RequestId value="HW-81" /> وموعده الاثنين. الطالب فتح الواجب <RequestId value="HW-82" />، وقراءته تعذّرت. ما بنعرف موعد الواجب الثاني، وموعد الأول مش بديل عنه.</p>
        <p>على شاشة الواجب الثاني اعرض «تعذّرت قراءة هذا الواجب» بدل تعبئة حقوله من الواجب الأول. إذا رجع الطالب للأول، ممكن يشوف قيمته تحت تسمية «آخر قراءة ناجحة»، إذا كانت ما زالت متاحة ومسموحًا له يشوفها.</p>
        <p>في قالبك، سجّل معرّف السجل اللي قرأته قبل العطل ومعرّف السجل المطلوب هلق. تعذّر القراءة مش سجلًا غير موجود. ما تعِد إرسال حفظ بسبب بقاء قيمة قديمة؛ قراءة الواجب الثاني بعد رجوع الخدمة لم تُنفّذ في المثال.</p>
        <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={`${styles.secondary} no-print`}>وثّق معرّفي السجلين ومصدر القراءة</a>
        <a href={`#${SAVE_OTHER_CACHED_RECORD_INDEX_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لنفس المثال في فهرس القالب</a>
      </section>
      <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق تعذّر القراءة</a>
    </details>
    <details className={styles.releaseAnswer}>
      <summary id={SAVE_VALUE_WITHOUT_REQUEST_ID} className={styles.jumpTarget}>رجعت القيمة المطلوبة لنفس السجل. هل تأكّد طلبنا؟</summary>
      <OpenDetailsFragment prefix={SAVE_VALUE_WITHOUT_REQUEST_ID} openBeforeNavigation />
      <p><strong>مثال افتراضي مستقل:</strong> في بيئة اختبار معزولة، طلب التبويب الأول تعديل موعد الواجب <bdi dir="ltr"><code>HW-61</code></bdi> من الاثنين للأربعاء. ما وصله ردّ. التبويب الثاني أرسل تعديلًا مستقلًا لنفس الواجب ونفس الموعد. قراءة المتابعة من خدمة الاختبار رجّعت الأربعاء لنفس الواجب، بس ردّ القراءة ما ذكر أي طلب سجّل التعديل.</p>
      <dl className={styles.concepts}>
        <div><dt>شو تأكّد؟</dt><dd>الموعد المقروء لنفس السجل هو الأربعاء وقت الفحص. إذا المطلوب فقط معرفة الموعد الحالي، هاي القراءة بتجاوب عليه.</dd></div>
        <div><dt>شو بقي غير مؤكّد؟</dt><dd>نتيجة طلب التبويب الأول غير مؤكّدة. تطابق السجل والقيمة ممكن يكون نتيجة الطلب الثاني. لا تعتبر القراءة رفضًا للأول، ولا تعِد إرساله بصمت.</dd></div>
        <div><dt>إذا لازم تتحقّق من نفس الطلب</dt><dd>دوّن المعرّفين الاصطناعيين وافحص دليلًا يربط نتيجة الكتابة بالطلب الأول إن كان متاحًا في بيئة الاختبار. سجل استلام الطلب لحاله ما بيثبت إن الكتابة اكتملت. إذا تعذّر الربط، خلّي نتيجة المحاولة غير مؤكّدة وافصلها عن القيمة الحالية. المثال لم يُنفّذ على خدمة فعلية.</dd></div>
      </dl>
      <section className={styles.traceTakeaways} aria-labelledby="save-matched-id-wrong-value">
        <h3 id="save-matched-id-wrong-value">ولو معرّف الطلب طابق، بس الموعد المقروء غلط؟</h3>
        <p><strong>مثال افتراضي مستقل:</strong> الطلب <RequestId value="REQ-73" /> أرسل عنوانًا وموعد الأربعاء لواجب اصطناعي. القراءة المستقلة من بيئة الاختبار رجّعت سجلًا جديدًا مرتبطًا بنفس الطلب، بعنوان مطابق، لكن موعده الخميس. عقد الميزة يطلب حفظ الموعد من غير تغييره.</p>
        <p>سجّل «السجل مرتبط بنفس المحاولة؛ العنوان طابق؛ الموعد خالف الشرط». إنشاء السجل لا يعني إن كل الحقول انحفظت صح. افصل نتيجة كل حقل، وخلي فحص الحفظ غير مجتاز. لا تعِد إنشاء سجل لأن الموعد اختلف، ولا تستنتج سبب الاختلاف من القراءة وحدها.</p>
        <p>هذا تصميم لتجربة في بيئة معزولة، مش تشغيل لخدمة حقيقية.</p>
      </section>
      {related('/glossary#term-record-id','افتح تعريف معرّف السجل',styles.secondary)}
      <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب فصل القيمة عن نتيجة الطلب</a>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>فتحنا نفس الواجب بتبويبين. أي تعديل لازم يبقى؟</summary>
      <p><strong>مثال افتراضي مستقل عن المحاكاة:</strong> التبويبان فتحوا نفس الواجب لما كان موعده الاثنين. الطالب غيّر الموعد للأربعاء في الأول وتأكد الحفظ. التبويب الثاني لسه على النسخة القديمة وبيحاول يحفظ الخميس.</p>
      <dl className={styles.concepts}>
        <div><dt>الحالة المحفوظة</dt><dd>الأربعاء. الخادم يقارن نسخة السجل التي بدأ منها التعديل وهو ينفّذ الحفظ. إذا تغيّرت النسخة، يرفض كتابة الخميس بدل ما يطغى على تعديل التبويب الأول.</dd></div>
        <div><dt>مسودة التبويب الثاني</dt><dd>الخميس يظل مسودة. اعرض سبب التعارض والموعد المحفوظ، وخلي الطالب يقارن ويقرّر. لا تعد إرسال المسودة تلقائيًا، ولا تعرض «تم الحفظ».</dd></div>
        <div><dt>التطبيق على مشروعك</dt><dd>في بيئة الاختبار، افتح السجل نفسه بتبويبين، احفظ الأول، وبعدها جرّب حفظ الثاني. افحص السجل بقراءة جديدة، وتحقّق إن المسودة بقيت وإن رسالة التعارض واضحة. لو اختار الطالب تطبيق تعديله على النسخة الأحدث، افحص النسخة مرة ثانية عند الحفظ.</dd></div>
      </dl>
      <h3 className="mt-3 font-bold">شو توثّق بفحص التعارض؟</h3>
      <ol className="list-decimal space-y-1 ps-6">
        <li><strong>بعد رفض الحفظ:</strong> اقرأ نفس السجل بمعرّفه. المتوقّع إن القراءة ترجع الأربعاء. سجّل بشكل منفصل إذا ظلّ الخميس ظاهرًا كمسودة، مش كموعد محفوظ.</li>
        <li><strong>أثناء المراجعة:</strong> افتح مقارنة الموعدين بدون الضغط على حفظ. راقب طلبات الكتابة؛ المتوقّع ما يطلع طلب كتابة جديد، وتظل القراءة ترجع الأربعاء.</li>
      </ol>
      <p>اكتب نتيجة كل فحص لحاله. لقطة المسودة ما بتثبت قيمة السجل المحفوظة، ورفض محاولة الخميس ما بيثبت إن فتح المقارنة ما كتب شيئًا. هاي خطة فحص؛ سجّل «لم يُنفّذ» إذا ما شغّلتها في مشروعك.</p>
      <details className={styles.releaseAnswer}>
        <summary>شو لو تغيّر الموعد مرة ثانية بعد المراجعة؟</summary>
        <p><strong>مثال افتراضي تابع:</strong> التبويب الثاني راجع الأربعاء (الإصدار ٢) ولسه عنده مسودة الخميس. قبل ما يضغط حفظ، التبويب الأول حفظ الجمعة (الإصدار ٣). توقّع شو لازم يرجع من قراءة جديدة للسجل بعد محاولة الحفظ الثانية.</p>
        <details className={styles.releaseAnswer}>
          <summary>راجع الجواب: أي موعد محفوظ وأي موعد مسودة؟</summary>
          <p>الجمعة تظل محفوظة، والخميس يظل مسودة. الطلب الثاني مبني على الإصدار ٢ اللي راجعه الطالب، والخادم يقارنه بالإصدار ٣ عند الكتابة. يرفض الطلب ويعرض الجمعة للمراجعة. لا يبدّل التطبيق الإصدار إلى ٣ ويعيد الطلب عن الطالب.</p>
          <p>وثّق في فحص مستقل الإصدار المراجَع، والإصدار عند محاولة الكتابة، والموعد بقراءة جديدة، والمسودة الظاهرة. قبول المحاولة بدون تغيير ثالث ما بيثبت الحالة هاي. الفحص المقترح لم يُنفّذ في المثال.</p>
        </details>
      </details>
      <section className={styles.traceTakeaways} aria-labelledby="save-conflict-different-fields">
        <h3 id="save-conflict-different-fields" tabIndex={-1} className={styles.jumpTarget}>لو كل تبويب عدّل حقلًا مختلفًا، هل بيروح التعارض؟</h3>
        <p><strong>مثال افتراضي مستقل:</strong> التبويبان فتحوا نفس الواجب بالإصدار ١: العنوان «قراءة الفصل» والموعد الاثنين. الأول حفظ عنوان «قراءة الفصل الثاني» وبقي الموعد الاثنين، فصار السجل بالإصدار ٢. الثاني غيّر الموعد للأربعاء، لكنه حاول يحفظ على أساس الإصدار ١.</p>
        <p>إذا العقد يقارن إصدار السجل كاملًا، فمحاولة التبويب الثاني تُرفض حتى لو الحقلان مختلفان. القراءة الجديدة بتعرض العنوان الجديد وموعد الاثنين، والأربعاء بيضلّ مسودة. ما تتوقع دمجًا تلقائيًا من غير قاعدة معتمدة؛ نموذج قديم ممكن يرجّع العنوان القديم لو أعاد إرسال قيمه كلها.</p>
        <p>إذا قرّر الطالب يطبّق الموعد بعد المراجعة، اعرض الإصدار اللي راجعه وحقل التغيير المقصود. اختبر في بيئة معزولة إن قراءة نفس السجل بعدها تعرض العنوان الجديد والأربعاء معًا، وإن ما صار طلب حفظ جديد قبل التأكيد. افصل نتيجة رفض المحاولة القديمة عن نتيجة المراجعة والحفظ الجديد؛ هالفحص مقترح ولم يُنفّذ.</p>
        <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق تعديل حقلين مختلفين</a>
        <a href={`#${INTEGRATION_FIELD_PATCH_ID}`} className={styles.secondary}>قارن بعقد الاستبدال الكامل والتعديل الجزئي</a>
      </section>
      {related(`/learn/production/15#${TEST_EVIDENCE_WORKSHEET_ID}`,'وثّق فحوصات التعارض في ورقة الاختبار',styles.secondary)}
    </details>
    <details className={styles.releaseAnswer}>
      <summary id="save-crossed-confirmations" className={styles.jumpTarget}>وصل تأكيدان بعكس ترتيب الإرسال. هل تأكّد كل صف لطلبه؟</summary>
      <OpenDetailsFragment prefix="save-crossed-confirmations" />
      <p><strong>مثال افتراضي:</strong> الواجهة سمحت بإرسال واجبين منفصلين قبل وصول أي تأكيد. أرسل الطالب «واجب الشبكات» بطلب <RequestId value="REQ-81" />، ثم «واجب البرمجة» بطلب <RequestId value="REQ-82" />. ظهر صف مؤقت لكل طلب. وصل تأكيد البرمجة أولًا، ثم تأكيد الشبكات.</p>
      <dl className={styles.concepts}>
        <div><dt>قراءة الخدمة</dt><dd>في بيئة الاختبار، القراءة المستقلة رجّعت واجب الشبكات بمعرّفه الصحيح <RequestId value="HW-81" /> وواجب البرمجة بمعرّفه الصحيح <RequestId value="HW-82" />. فحص إنشاء السجلين نجح في المثال.</dd></div>
        <div><dt>عرض القائمة</dt><dd>القائمة صارت تعرض صفّين مؤكّدين، لكن فتح صف «واجب الشبكات» فتح <RequestId value="HW-82" />. العدد وعلامتا التأكيد صح، لكن ربط الصف بالسجل غلط. سجّل فشل تحقق الواجهة، من غير ما تفترض سبب الخلط أو تعيد الحفظ.</dd></div>
        <div><dt>شو تفحص في مشروعك؟</dt><dd>ثبّت ترتيب الردّين في اختبار معزول، وافحص لكل صف المعرّف الذي صار يفتحه والعنوان المقروء من السجل نفسه. سجّل نتيجة القراءة المستقلة ونتيجة العرض كل واحدة لحالها. إذا أخّرت الردود تمثيليًا، سمِّ الفحص تمثيليًا، وما تعتبره إثباتًا لكتابة فعلية. المثال مش تشغيل لخدمة حقيقية.</dd></div>
      </dl>
      <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق ربط الصف بالطلب</a>
    </details>
    <details className={styles.releaseAnswer}>
      <summary id={SAVE_RESPONSE_AFTER_EDIT_ID} className={styles.jumpTarget}>عدّلت المسودة والحفظ لسه جارٍ. لأي نص وصل التأكيد؟</summary>
      <OpenDetailsFragment prefix={SAVE_RESPONSE_AFTER_EDIT_ID} />
      <p><strong>مثال افتراضي مستقل:</strong> الطالب ضغط حفظ لعنوان «واجب البرمجة»، والنموذج بيسمح له يكمّل التعديل أثناء الانتظار. قبل الرد غيّر العنوان إلى «واجب البرمجة النهائي»، من دون ما يضغط حفظ مرة ثانية.</p>
      <dl className={styles.concepts}>
        <div><dt>شو أكّد الرد؟</dt><dd>إذا الرد يخص نفس الطلب ويؤكّد الحفظ، القائمة تعرض «واجب البرمجة» كسجل محفوظ. التأكيد للنص اللي انرسل بالفعل، مش لأي تعديل صار بعده.</dd></div>
        <div><dt>شو بضل في النموذج؟</dt><dd>أبقِ «واجب البرمجة النهائي» كمسودة غير محفوظة. لا تقفل النموذج وتخسر النص، ولا تحفظه تلقائيًا. إذا اختار الطالب حفظ التعديل، حدّث السجل المعروف بدل إنشاء واجب ثاني.</dd></div>
        <div><dt>شو تفحص؟</dt><dd>في بيئة اختبار، أخّر الرد لحد ما يتغيّر العنوان. افحص بشكل منفصل النص المحفوظ بمعرّف السجل، والنص الظاهر في المسودة، وإنه ما صار طلب كتابة ثاني بلا قرار الطالب. هذا تصميم اختبار، مش نتيجة تشغيل.</dd></div>
      </dl>
      <section className={styles.traceTakeaways} aria-labelledby="save-lost-reply-edited">
        <h3 id="save-lost-reply-edited">ولو الرد انقطع بعد تعديل المسودة؟</h3>
        <p><strong>مثال افتراضي مستقل:</strong> طلب الحفظ الأول أرسل «واجب البرمجة». ما وصل ردّ، والطالب كتب «واجب البرمجة النهائي» بدون ما يضغط حفظ ثانية. اترك حالة الطلب الأول «غير مؤكّدة» وحالة النص الجديد «مسودة لم تُرسل»؛ لا تدمج الحالتين برسالة واحدة.</p>
        <p>اقرأ للمتابعة بدلالة الطلب الأول من غير كتابة جديدة. إذا وجدت سجلًا مرتبطًا بنفس الطلب وعنوانه «واجب البرمجة»، اعرض النتيجة للسجل المعروف واحتفظ بالعنوان الجديد مسودة. بعد تأكيد منفصل من الطالب، طبّق التعديل على نفس السجل وفق عقد الحفظ. إذا القراءة ما أثبتت مصير الطلب الأول، لا تعِد إنشاء الواجب تلقائيًا، ولا تتعامل مع النص الجديد كأنه إعادة لنفس الطلب.</p>
        <p>في اختبار معزول، سجّل النص الذي أُرسل، والنص الباقي في المسودة، وما قرأته مع معرّف السجل، وعدد طلبات الكتابة قبل أي تأكيد جديد. الفحص المقترح لم يُنفّذ.</p>
        <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فقد الرد مع مسودة جديدة</a>
      </section>
      <section className={styles.traceTakeaways} aria-labelledby="save-close-during-request">
        <h3 id="save-close-during-request" tabIndex={-1} className={styles.jumpTarget}>الطالب سكّر النموذج والحفظ لسه معلّق. هل انلغى الطلب؟</h3>
        <p><strong>مثال افتراضي مستقل:</strong> الطالب ضغط «حفظ» لإرسال واجب اصطناعي، وبعدها سكّر نافذة النموذج. زر الإغلاق بيخبّي النافذة في هذا المثال، وما في إجراء إلغاء معتمد للطلب. وقت الإغلاق ما كان في ردّ يؤكّد شو صار.</p>
        <p><strong>افصل الواجهة عن النتيجة.</strong> «النموذج اتسكّر؛ نتيجة الطلب لسه غير مؤكّدة»، مش «انلغى الحفظ». لو وصل بعدين تأكيد يخص نفس الطلب، وقراءة مستقلة أثبتت السجل نفسه، اعرض الحالة المؤكّدة في القائمة بدون فتح النموذج من جديد أو إرسال طلب آخر. لو تعذّرت القراءة، ما تخمّن إن الحفظ فشل ولا تعتبره ملغى.</p>
        <p><strong>شو تفحص؟</strong> في بيئة اختبار معزولة، خلّي ردّ محاولة واحدة يتأخّر، سكّر النموذج، وسجّل حالة الواجهة قبل الردّ وبعده ونتيجة قراءة السجل المرتبط. لو مشروعك فيه «إلغاء الحفظ» فعلًا، هذا مسار منفصل: وثّق ما أكدته الخدمة عن طلب الإلغاء، مش بس اختفاء النافذة. ما جرّبنا الحفظ أو الإلغاء على خدمة فعلية في المثال.</p>
        <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الإغلاق أثناء الحفظ</a>
      </section>
      <section className={styles.traceTakeaways} aria-labelledby="save-late-ack">
        <h3 id="save-late-ack">وصل تأكيد قديم بعد تأكيد تعديل أحدث. شو يضل ظاهر؟</h3>
        <p><strong>مثال افتراضي مستقل:</strong> لخدمة الاختبار في هذا المثال أرقام إصدارات متزايدة لكل سجل. حفظت عنوان «واجب البرمجة» في النسخة ٧، ثم حفظت تعديلًا مقصودًا لنفس السجل بعنوان «واجب البرمجة النهائي» في النسخة ٨. الواجهة عرضت نتيجة ٨ أولًا؛ بعدها وصل ردّ النسخة ٧ المتأخّر.</p>
        <p>خلّي عنوان النسخة ٨ ظاهرًا. ردّ النسخة ٧ يؤكّد طلبًا سابقًا، لكنه ما بيستبدل أحدث قيمة مؤكّدة. اربط كل ردّ بطلبه ومعرّف السجل، واستعمل ترتيب النسخ حسب العقد، مش ترتيب وصول الردود. لو ما عندك نسخ موثوقة للمقارنة، لا تخمّن؛ افحص السجل بقراءة متابعة قبل اعتماد القيمة.</p>
        <p>صمّم التجربة بتأخير ردّ الأولى فقط في بيئة اختبار معزولة. قارِن آخر عنوان ظهر في القائمة مع قراءة مستقلة لنفس السجل، وتحقّق إن الرد المتأخّر ما كتب شيئًا جديدًا. الفحص المقترح لم يُنفّذ في المثال.</p>
        <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الردود المتأخّرة</a>
        {related(`/glossary#${RECORD_VERSION_GLOSSARY_ID}`,'اقرأ تعريف إصدار السجل',styles.secondary)}
      </section>
    </details>
  </section>;
}
