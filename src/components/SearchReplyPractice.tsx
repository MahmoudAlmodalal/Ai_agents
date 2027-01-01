'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useRouter } from 'next/navigation';
import {createHistoryScopedNavigationReturn,internalSameTabLink,restoreResultFocus} from '@/src/lib/localNavigationReturn';
import { initialSearchPractice, searchPracticeReducer, type SearchPracticeView, type SearchPracticeAction } from '@/src/lib/searchReplyPractice';
import { REACT_SEARCH_PRACTICE, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';
import { DRAFT_STALE_RESPONSE_PATH, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';

const button = 'min-h-[44px] rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold leading-6 hover:bg-[var(--bg-card-subtle)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-50 aria-disabled:opacity-60';
const searchReturn=createHistoryScopedNavigationReturn<{state:typeof initialSearchPractice; opened:string[]; opener:'draft'|'worksheet'}>();
const worksheetPath='/learn/production/15#'+TEST_EVIDENCE_WORKSHEET_ID;
const resultCard = 'min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3';

function SearchView({ id, title, view }: { id: string; title: string; view: SearchPracticeView }) {
  return <div role="group" aria-labelledby={id} className={resultCard}>
    <h3 id={id} className="font-bold">{title}</h3>
    <div className="mt-2 text-sm leading-7">
      {view.phase === 'idle' && <p>لا يوجد بحث نشط.</p>}
      {view.phase === 'loading' && <p>بانتظار رد «{view.query}».</p>}
      {view.phase === 'error' && <p>تعذّر تحميل نتائج «{view.query}».</p>}
      {view.phase === 'empty' && <p>اكتمل بحث «{view.query}»، لا توجد نتائج في هذه الاستجابة.</p>}
      {view.phase === 'success' && <>
        <p>نتائج «{view.query}»:</p>
        <ul className="list-disc ps-5">
          <li>كاميرا رقمية</li>
          {view.query === 'كام' && <li>كامكودر للتصوير</li>}
        </ul>
      </>}
    </div>
  </div>;
}

function SearchWrittenScenario() {
  return <>
      <p className="border-t border-[var(--border-color)] pt-2 text-sm leading-7">توقّع شو لازم يظهر بالقائمة بعد الخطوة الأخيرة، وبعدين راجع الفرق بين الحالتين.</p>
      <ol className="mt-2 list-decimal space-y-1 ps-6 text-sm leading-7">
        <li>كتب الطالب «كام»، فانبعث الطلب ١.</li>
        <li>كمّل الكلمة إلى «كاميرا»، فانبعث الطلب ٢.</li>
        <li>وصل الطلب ٢ أولًا وعرض «كاميرا رقمية».</li>
        <li>وصل ردّ الطلب ١ متأخر، وفيه «كاميرا رقمية» و«كامكودر للتصوير».</li>
      </ol>
      <dl className="space-y-2 py-3 text-sm leading-7">
        <div><dt className="font-bold">بدون فحص رقم الطلب</dt><dd>الرد القديم بيستبدل القائمة، مع إن النص الحالي «كاميرا».</dd></div>
        <div><dt className="font-bold">مع فحص رقم الطلب</dt><dd>الطلب ٢ هو الأحدث، فالواجهة تتجاهل ردّ ١ وبتضل نتيجة «كاميرا رقمية» وحدها.</dd></div>
      </dl>
      <p className="pb-2 text-sm leading-7"><strong>ولو ردّ الطلب ١ كان خطأ؟</strong> خلّي «كاميرا رقمية» ظاهرة إذا الطلب ٢ نجح أولًا. أما إذا الطلب ٢ لسه ما ردّ، خليه بحالة التحميل. وصول خطأ لطلب قديم ما يعني إن البحث الحالي فشل أو خلص تحميله.</p>
      <p className="pb-2 text-sm leading-7"><strong>ولو الطلب ٢ نجح بلا نتائج؟</strong> فراغ القائمة نتيجة ناجحة لهذا الطلب، مش خطأ ولا «لا يوجد بحث نشط». لو وصل الطلب ١ بعده وفيه صفوف، يجب أن يبقى الفراغ للطلب ٢ مع فحص الرقم. وبالعكس، نجاح قديم بلا نتائج ما يمسح صفوف الطلب الحالي أو ينهي تحميله.</p>
      <p className="pb-2 text-sm leading-7"><strong>إعادة المحاولة:</strong> بعد فشل البحث الحالي فقط، إعادة إرسال النص نفسه تُنشئ رقم طلب جديدًا؛ لا تغيّر نتيجة الطلب الفاشل في السجل. طلب سابق بنفس النص لا يملك حق إنهاء التحميل الجديد، ولا يتيح خطأ قديم وحده إعادة محاولة البحث الحالي. لا توجد إعادة محاولة تلقائية.</p>
      <p className="pb-3 text-sm leading-7">هاد ترتيب افتراضي للقراءة؛ ما في طلب شبكة أو نتيجة محفوظة.</p>
  </>;
}

export function SearchReplyPractice() {
  const [state,setState]=useState(initialSearchPractice);
  const dispatch=(action:SearchPracticeAction)=>setState(previous=>searchPracticeReducer(previous,action));
  const [ready, setReady] = useState(false);
  const [offline,setOffline]=useState(false);
  const [restored,setRestored]=useState<{from:string;opened:string[];opener:'draft'|'worksheet'}|null>(null);
  const currentRequest = useRef<HTMLLIElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const section=useRef<HTMLElement>(null);
  const draftLink=useRef<HTMLAnchorElement>(null);
  const worksheetLink=useRef<HTMLAnchorElement>(null);
  const router=useRouter();

  useEffect(()=>{
    const sync=()=>setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online',sync);window.addEventListener('offline',sync);
    return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync);};
  },[]);
  useEffect(()=>{
    const from=window.location.href;
    return searchReturn.takeAfterTraversal(from,previous=>{
      if(!section.current?.isConnected)return;
      if(previous&&window.location.href===from){
        setState(previous.state);
        setRestored({from,opened:previous.opened,opener:previous.opener});
      }
      setReady(true);
    });
  },[]);
  useEffect(()=>{
    if(!restored)return;
    const frame=requestAnimationFrame(()=>{
      if(window.location.href===restored.from&&section.current){
        const ids=new Set(restored.opened);
        for(const details of section.current.querySelectorAll<HTMLDetailsElement>('details[data-testid^="search-practice-snapshot-"]')){
          if(ids.has(details.dataset.testid||''))details.open=true;
        }
        const opener=restored.opener==='draft'?draftLink.current:worksheetLink.current;
        if(opener?.isConnected)restoreResultFocus(opener,document.getElementById(window.location.hash.slice(1)));
      }
      setRestored(null);
    });
    return()=>cancelAnimationFrame(frame);
  },[restored]);

  function guardReference(event:MouseEvent<HTMLAnchorElement>){
    if(offline||!navigator.onLine){
      event.preventDefault();
      if(!navigator.onLine)setOffline(true);
      return false;
    }
    return true;
  }
  function followReference(event:MouseEvent<HTMLAnchorElement>,opener:'draft'|'worksheet',destination:string){
    if(!guardReference(event)||!ready||!internalSameTabLink(event))return;
    event.preventDefault();
    const opened=Array.from(section.current?.querySelectorAll<HTMLDetailsElement>('details[data-testid^="search-practice-snapshot-"][open]')||[])
      .map(details=>details.dataset.testid||'');
    searchReturn.remember(window.location.href,{state,opened,opener});
    router.push(destination);
  }
  const referenceStatus='search-practice-reference-status';
  const referenceProps={
    role:offline?'link':undefined,
    tabIndex:offline?0:undefined,
    'aria-disabled':offline||undefined,
    'aria-describedby':referenceStatus,
    onAuxClick:guardReference,
  };

  useEffect(() => {
    const fragment = `#${REACT_SEARCH_PRACTICE[0]}`;
    if (!ready || window.location.hash !== fragment) return;
    // Wait for the local exercise and the router's initial fragment scroll.
    // Unlike headings in TopicHtmlContent, this example is a separate component.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const target = title.current;
        if (!target || window.location.hash !== fragment) return;
        const active = document.activeElement;
        if (active !== document.body && active !== document.documentElement && active !== target) return;
        if (active !== target) target.focus({ preventScroll: true });
        const rect = target.getBoundingClientRect();
        const headerBottom = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
        if (rect.top < Math.max(0, headerBottom) || rect.bottom > window.innerHeight) {
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
    });
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  return <section ref={section} aria-labelledby={REACT_SEARCH_PRACTICE[0]} className="scroll-mt-28 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <p className="text-sm font-bold text-[var(--text-muted)]">تمرين تفاعلي · محاكاة محلية فقط</p>
    <h2 ref={title} id={REACT_SEARCH_PRACTICE[0]} tabIndex={-1} className="mt-1 scroll-mt-28 text-lg font-black">{REACT_SEARCH_PRACTICE[1]}</h2>
    <p className="mt-2 leading-7">ابدأ بـ«كام» ثم «كاميرا». وصّل النجاح للطلب الثاني قبل الأول وقارن القائمتين. الأزرار تمثّل ردوداً افتراضية؛ ما في شبكة ولا حفظ بيانات.</p>
    {!ready && <p className="no-print mt-2 text-sm">التفاعل يحتاج JavaScript. المثال المكتوب متاح الآن.</p>}
    <details suppressHydrationWarning className="no-print mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3">
      <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اقرأ ترتيب الردود بدون تشغيل المحاكاة</summary>
      <SearchWrittenScenario />
    </details>
    <div data-search-practice-print-scenario="" className="hidden print:block mt-3 rounded-xl border border-[var(--border-color)] px-3">
      <h3 className="pt-2 text-sm font-bold">ترتيب الردود في النسخة المطبوعة</h3>
      <p className="pb-2 text-sm leading-7">هذه توقعات مكتوبة، لا نتائج تشغيل لطالب.</p>
      <SearchWrittenScenario />
    </div>
    {ready && <div className="no-print">
    <div className="mt-3 flex flex-wrap gap-2 print:hidden">
      <button type="button" className={button} disabled={!ready} aria-disabled={state.query === 'كام'} onClick={() => dispatch({ type: 'search', query: 'كام' })}>ابدأ بحث «كام»</button>
      <button type="button" className={button} disabled={!ready} aria-disabled={state.query === 'كاميرا'} onClick={() => dispatch({ type: 'search', query: 'كاميرا' })}>ابدأ بحث «كاميرا»</button>
      <button type="button" className={button} disabled={!ready} aria-disabled={!state.query} onClick={() => dispatch({ type: 'clear' })}>امسح البحث</button>
      <button type="button" className={button} aria-disabled={state.guarded.phase !== 'error'} aria-describedby="search-practice-retry-hint" onClick={() => dispatch({ type: 'retry' })}>أعد البحث الحالي بعد الخطأ</button>
      <button type="button" className={button} aria-disabled={!state.query} aria-describedby="search-practice-current-query"
        onClick={() => {
          const target = currentRequest.current;
          if (!state.query || !target) return;
          target.focus({ preventScroll: true });
          target.scrollIntoView({ behavior: 'instant', block: 'center' });
        }}>انتقل للطلب الحالي</button>
    </div>
    <p id="search-practice-retry-hint" className="mt-2 text-sm leading-6">إعادة المحاولة متاحة بعد خطأ الطلب الحالي في النسخة التي تفحص الرقم فقط، وتبدأ طلبًا جديدًا بنفس العبارة.</p>
    <p id="search-practice-current-query" className="mt-3 text-sm"><strong>النص الحالي:</strong> {state.query ? '«' + state.query + '»' : 'فارغ، ما في طلب حالي.'}</p>
    <p role="status" aria-atomic="true" className="mt-1 text-sm font-bold leading-7">{state.notice}</p>
    <div className="mt-3 grid gap-2 sm:grid-cols-2">
      <SearchView id="search-practice-unguarded" title="بدون فحص رقم الطلب" view={state.unguarded} />
      <SearchView id="search-practice-guarded" title="مع فحص رقم الطلب" view={state.guarded} />
    </div>
    {state.requests.length > 0 && <div className="mt-4 print:hidden">
      <h3 id="search-practice-replies" className="text-sm font-bold">ردود الطلبات</h3>
      <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">بعد توصيل كل ردّ، افتح لقطته لتراجع حالة الواجهتين وقت وصوله حتى لو تغيّر البحث بعدها. اللقطات من المحاكاة الحالية فقط؛ لا تُحفظ ولا تظهر في الطباعة.</p>
      <ul aria-labelledby="search-practice-replies" className="mt-2 space-y-2">
        {state.requests.map(({ id, query, outcome, arrivalOrder, appliedWhenDelivered, deliverySnapshot }) => <li key={id}
          ref={state.query && id === state.latestId ? currentRequest : undefined}
          tabIndex={-1} aria-labelledby={`search-practice-request-${id}`}
          className={`${resultCard} focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]`}>
          <p id={`search-practice-request-${id}`} className="text-sm font-bold">الطلب {id} · «{query}»</p>
          <p className="text-sm leading-6">{state.query && id === state.latestId ? 'الطلب الحالي' : 'هذا الطلب لم يعد نشطًا'}</p>
          <p id={`search-practice-reply-${id}`} className="text-sm leading-6">{outcome === 'success' ? 'وصل ردّ نجاح' : outcome === 'empty' ? 'وصل ردّ نجاح بلا نتائج' : outcome === 'error' ? 'وصل ردّ خطأ' : 'بانتظار ردّ'}{arrivalOrder !== null && <> · ترتيب الوصول: <bdi>{arrivalOrder}</bdi></>}</p>
          {appliedWhenDelivered !== null && <p className="text-sm leading-6">{appliedWhenDelivered ? 'عند وصوله: حدّث النتائج لأنه كان الطلب الحالي.' : 'عند وصوله: تجاهلته الواجهة اللي بتفحص رقم الطلب، لأنه لم يعد الطلب الحالي.'}</p>}
          {deliverySnapshot && <details data-testid={'search-practice-snapshot-'+id} className="mt-2 min-w-0 rounded-lg border border-[var(--border-color)] px-2">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع لقطة الواجهتين عند وصول الطلب {id}</summary>
            <p className="pb-2 text-sm leading-6"><strong>الطلب الحالي وقتها:</strong> {deliverySnapshot.currentRequestId === null ? 'لم يكن في طلب نشط.' : <><bdi dir="ltr">{deliverySnapshot.currentRequestId}</bdi> · «{deliverySnapshot.currentQuery}»</>}</p>
            <div className="grid min-w-0 gap-2 pb-2 sm:grid-cols-2">
              <SearchView id={'delivery-unguarded-'+id} title={'لقطة دون فحص · رد '+id} view={deliverySnapshot.unguarded}/>
              <SearchView id={'delivery-guarded-'+id} title={'لقطة مع فحص · رد '+id} view={deliverySnapshot.guarded}/>
            </div>
          </details>}
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" className={button} aria-disabled={outcome !== null} aria-describedby={`search-practice-reply-${id}`} aria-label={`وصّل النجاح للطلب ${id}`} onClick={() => dispatch({ type: 'deliver', id, outcome: 'success' })}>وصّل النجاح</button>
            <button type="button" className={button} aria-disabled={outcome !== null} aria-describedby={`search-practice-reply-${id}`} aria-label={`وصّل نجاح بلا نتائج للطلب ${id}`} onClick={() => dispatch({ type: 'deliver', id, outcome: 'empty' })}>وصّل نجاح بلا نتائج</button>
            <button type="button" className={button} aria-disabled={outcome !== null} aria-describedby={`search-practice-reply-${id}`} aria-label={`وصّل الخطأ للطلب ${id}`} onClick={() => dispatch({ type: 'deliver', id, outcome: 'error' })}>وصّل الخطأ</button>
          </div>
        </li>)}
      </ul>
    </div>}
    <button type="button" className={`${button} mt-2 print:hidden`} disabled={!ready} aria-disabled={!state.requests.length} onClick={() => { if (state.requests.length) dispatch({ type: 'reset' }); }}>ابدأ التجربة من جديد</button>
    </div>}
    <p className="mt-3 text-sm leading-7">جرّب كمان توصل خطأ البحث الأول والثاني لسه عم يحمّل، أو تمسح النص قبل وصول الرد. فحص الرقم لازم يشمل النتيجة والخطأ وحالة التحميل.</p>
    <div className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
      <h3 className="font-bold">شو لو رجعت لنفس عبارة البحث؟</h3>
      <p>في تجربة جديدة، ابدأ «كام»، ثم «كاميرا»، ثم «كام» مرة ثانية. وصّل نجاح الطلب ٣ أولًا، وبعده خطأ الطلب ١. النص في ١ و٣ نفسه، لكن الخطأ للطلب ١. المتوقّع تظلّ نتائج الطلب ٣ بالواجهة اللي بتفحص رقم الطلب. جرّب أيضًا وصول نجاح بلا نتائج للطلب ١ بدل خطئه؛ النص نفسه لا يمنح الردّ القديم حق مسح صفوف الطلب ٣.</p>
      <a ref={draftLink} {...referenceProps} href={offline?undefined:DRAFT_STALE_RESPONSE_PATH} onClick={event=>followReference(event,'draft',DRAFT_STALE_RESPONSE_PATH)} className={'inline-flex min-h-[44px] items-center rounded-md px-2 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'+(offline?' cursor-not-allowed !text-[var(--text-muted)]':'')}>قارنها مع مثال مسودة الذكاء في المحاضرة ١٦</a>
    </div>
    <div className="mt-3 border-t border-[var(--border-color)] pt-3">
      <h3 className="text-sm font-bold">انقل الفحص لمشروعك</h3>
      <p className="mt-1 text-sm leading-7">اختَر بحثين بنتائج مختلفة من بيانات اختبار. ثبّت ترتيب الردود، وسجّل معرّف الطلب والنص والصفوف وحالة التحميل أو الفراغ أو الخطأ بعد كل ردّ. النتيجة الفارغة الناجحة تخصّ هذه الاستجابة فقط ولا تعني أنه لا توجد معدات في النظام. اكتب المتوقع قبل التشغيل واللي شفته بعده. إذا جرّبت المحاكاة هون بس، سجّل فحص مشروعك «لم يُنفّذ».</p>
      <a ref={worksheetLink} {...referenceProps} href={offline?undefined:worksheetPath} onClick={event=>followReference(event,'worksheet',worksheetPath)} className={'mt-1 inline-flex min-h-11 items-center rounded-md px-2 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]'+(offline?' cursor-not-allowed !text-[var(--text-muted)]':'')}>افتح ورقة توثيق الاختبار في المحاضرة ١٥</a>
      <p id={referenceStatus} className="no-print mt-1 text-xs leading-6 text-[var(--text-muted)]" aria-live="polite">{offline?'المتصفح بلا اتصال؛ المرجعان ينتظران الاتصال. المحاكاة المحلية ولقطاتها متاحة هنا.':'المرجعان يحتاجان اتصالًا. الرجوع بالمتصفح يعيد المحاولة المحلية ولقطاتها في نفس التصفح؛ فتح الدرس من جديد أو تحديث الصفحة يبدأ تجربة جديدة.'}</p>
      <a href={`#${readerExampleIndexEntryId(REACT_SEARCH_PRACTICE[0])}`} className="no-print mt-1 inline-flex min-h-[44px] items-center rounded-md px-2 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لنفس التمرين في فهرس الأمثلة</a>
    </div>
  </section>;
}
