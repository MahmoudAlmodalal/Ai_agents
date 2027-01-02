'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { QA_CASE_INDEX_ID as qaExampleIndex, QA_FIRST_CARD_ID, QA_ASSERTION_EXAMPLE_ID, QA_ASSERTION_GLOSSARY_ID, QA_CANCEL_RETRY_ID, QA_BLOCKED_SETUP_EXAMPLE_ID, QA_STUB_EXAMPLE_ID, QA_STUB_GLOSSARY_ID, QA_SORT_LATE_RESULT_ID, QA_SORT_STABILITY_ID, TEST_EVIDENCE_WORKSHEET_ID, QA_LOCALE_SWITCH_ID, RELEASE_EXPORT_DAY_PATH } from '@/src/lib/productionAnchors';
import { PRODUCTION_ASSERTION_LAB_ID } from '@/src/data/productionSupplement';
import { CollapseDraftExamples } from './CollapseDraftExamples';
import { CancelRetryComparison } from './CancelRetryComparison';
import { ProductionCaseFinder } from './ProductionCaseFinder';
import styles from './production.module.css';

const choices = {
  unit: 'اختبار وحدة',
  integration: 'اختبار تكامل',
  e2e: 'اختبار من طرف لطرف',
} as const;

type Level = keyof typeof choices;

const qaExampleGroups = [
  { title: 'حدود السيناريو قبل الفحص', examples: [
    [QA_STUB_EXAMPLE_ID, 'ردّ تمثيلي'],
    ['qa-proof-retry', 'فشل ثم نجاح عند الإعادة'],
    ['qa-proof-deadline', 'قبل الموعد أو عنده'],
    ['qa-proof-account-locale', 'نفس الدور بإعداد لغة مختلف'],
  ] },
  { title: 'تفسير النتيجة أو الدليل الناقص', examples: [
    ['qa-proof-expected-rejection', 'رفض متوقّع دون حفظ'],
    ['qa-proof-shared-resource-scope', 'تعارض الموردين بين التخزين والواجهة'],
    ['qa-proof-early-absence', 'القراءة المبكّرة ما لقت السجل'],
    ['qa-proof-rejected-save-side-effect', 'رفض صحيح بس انضاف إشعار'],
    [QA_BLOCKED_SETUP_EXAMPLE_ID, 'عائق قبل بدء الفحص'],
    ['qa-proof-partial-journey', 'رحلة توقّفت بعد فشل خطوة'],
    ['qa-proof-existing-record', 'سجل من تشغيل سابق'],
    ['qa-proof-filtered-record', 'سجل محفوظ خارج فلتر القائمة'],
    ['qa-proof-pending-save', 'ظهور صف مؤقّت قبل تأكيد الحفظ'],
    ['qa-proof-test-not-run', 'حالة مطلوبة غابت عن التقرير'],
    ['qa-proof-expected-failure', 'فشل معروف انشغّل، مش تخطّي'],
    ['qa-proof-baseline-failures', 'نفس العدد، بس حالات فشل مختلفة'],
    [QA_ASSERTION_EXAMPLE_ID, 'تحقّق مطلوب ما اشتغل داخل حالة خضراء'],
    ['qa-proof-missing-capture', 'نتيجة مسجّلة ولقطة ناقصة'],
  ] },
  { title: 'مراجعة طريقة الاختبار نفسها', examples: [
    ['qa-proof-keyboard-path', 'تفعيل الزر مش فحص الوصول إله'],
    ['qa-proof-field-error-reader', 'رسالة مرئية ما وصلت عند تصحيح الحقل'],
    ['qa-proof-touch-input', 'عرض الموبايل مش فحص اللمس'],
    ['qa-proof-line-coverage', 'تغطية السطور مش تغطية الفروع'],
    ['qa-proof-weakened-check', 'الاختبار نجح بعد حذف شرط منه'],
    ['qa-proof-independent-expected', 'النتيجة صارت هي المتوقَّع'],
    [QA_CANCEL_RETRY_ID, 'إلغاء تجهيز ملف وإعادته قبل نهاية الطلب القديم'],
    ['qa-proof-test-order', 'اختبار يعتمد على حالة سابقة'],
    ['qa-proof-list-order', 'نفس السجلات بترتيب مختلف'],
    ['qa-proof-two-view-window', 'واجهتان التزمتا بالمهلة ثم وصل إصدار قديم'],
    ['qa-proof-paged-list', 'العدد كامل، بس فحصنا أول صفحة'],
  ] },
] as const;

const qaExampleIds = qaExampleGroups.flatMap(group => group.examples.map(example => example[0]));

type QaExampleId = (typeof qaExampleGroups)[number]['examples'][number][0];
const qaIndexEntryId = (id: QaExampleId) => `qa-index-entry-${id}`;

function BackToQaExamples({ id }: { id: QaExampleId }) {
  return <a className={`${styles.secondary} no-print mt-2`} href={`#${qaIndexEntryId(id)}`}>ارجع لنفس المثال في فهرس الاختبار</a>;
}

const scenarios = [
  {
    id: 'rule',
    title: 'قاعدة الاسم',
    goal: 'بدك تتأكد إن دالّة التحقّق ترفض اسم واجب مكوّن من مسافات فقط، بدون قاعدة بيانات أو واجهة.',
    level: 'unit',
    why: 'اختبار الوحدة بيعزل الدالّة. مرّر لها اسمًا من مسافات وتحقّق إنها ترجع نتيجة «الاسم مطلوب».',
    scope: 'رجوع «الاسم مطلوب» من الدالّة ما بيثبت إن رسالة الخطأ وصلت للمستخدم، أو إن طلب الحفظ المرفوض ما كتب سجلًا.',
  },
  {
    id: 'save',
    title: 'الحفظ الفعلي',
    goal: 'بدك تتأكد إن خدمة الحفظ توصل لقاعدة بيانات الاختبار، وإنك بتقدر تقرأ الواجب بالمعرّف اللي رجّعته الخدمة.',
    level: 'integration',
    why: 'اختبار التكامل بيفحص شغل الخدمة وقاعدة البيانات مع بعض. استرجاع الاسم والموعد من قاعدة الاختبار دليل أقوى من قراءة الرد وحده.',
    scope: 'قراءة نفس الواجب من قاعدة الاختبار ما بتثبت إن القائمة تحدّثت لحالها من غير تحديث الصفحة.',
  },
  {
    id: 'journey',
    title: 'النتيجة في المتصفح',
    goal: 'بدك تمنع رجوع مشكلة المحاضرة ١٤: الطالب يضغط «حفظ»، ولازم يشوف الواجب بالقائمة بدون تحديث الصفحة.',
    level: 'e2e',
    why: 'اختبار من طرف لطرف بيكرّر خطوات الطالب في المتصفح. نجاح الحفظ لوحده ما بيثبت إن القائمة تحدّثت قدّامه.',
    scope: 'ظهور الصف بيثبت اللي شافه الطالب بهاي الرحلة. إذا الاختبار ما قرأ السجل من مصدر التخزين، ما منستنتج من ظهوره لحاله إنه انحفظ عند الخادم.',
  },
] as const satisfies ReadonlyArray<{ id: string; title: string; goal: string; level: Level; why: string; scope: string }>;

function EvidenceScope({ text }: { text: string }) {
  return <span className="mt-1 block"><strong>شو لسه ما ثبت؟</strong> {text}</span>;
}

type ScenarioId = (typeof scenarios)[number]['id'];
type Answer = {selected: Level | null; checked: boolean};
type Answers = Record<ScenarioId, Answer>;
const emptyAnswers = (): Answers => ({
  rule: {selected:null,checked:false},
  save: {selected:null,checked:false},
  journey: {selected:null,checked:false},
});
const qaReturn=createHistoryScopedNavigationReturn<{
  answers:Answers; reading:boolean; opened:number[]; opener:string;
}>();

function Scenario({ scenario, answer, update }: {
  scenario: (typeof scenarios)[number]; answer:Answer; update:(value:Answer)=>void;
}) {
  const {selected,checked}=answer;

  return (
    <form className={styles.practiceCard} onSubmit={event => { event.preventDefault(); if (selected) update({selected,checked:true}); }}>
      <fieldset>
        <legend id={`test-level-${scenario.id}-title`}>{scenario.title}</legend>
        <p id={`test-level-${scenario.id}-goal`}>{scenario.goal}</p>
        <div role="radiogroup" aria-label={`نوع الاختبار: ${scenario.title}`} aria-describedby={`test-level-${scenario.id}-goal`} className={styles.practiceChoices}>
          {(Object.keys(choices) as Level[]).map(level => <label key={level}>
            <input type="radio" name={`test-level-${scenario.id}`} value={level} checked={selected === level}
              onChange={() => update({selected:level,checked:false})} />
            {choices[level]}
          </label>)}
        </div>
      </fieldset>
      <button type="submit" className={styles.secondary}
        aria-labelledby={`test-level-${scenario.id}-check-label test-level-${scenario.id}-title`}
        aria-describedby={`test-level-${scenario.id}-goal`} disabled={!selected}>
        <span id={`test-level-${scenario.id}-check-label`}>تحقّق من اختياري</span>
      </button>
      <p className={styles.practiceFeedback} role="status">{checked && <>
        <strong>{selected === scenario.level ? 'اختيار مناسب. ' : `الأنسب لهدف الحالة: ${choices[scenario.level]}. `}</strong>
        {scenario.why}
        <EvidenceScope text={scenario.scope} />
      </>}</p>
    </form>
  );
}

export function TestLevelPractice() {
  const [ready, setReady] = useState(false);
  const [reading, setReading] = useState(true);
  const [answers,setAnswers]=useState<Answers>(emptyAnswers);
  const [offline,setOffline]=useState(false);
  const [restored,setRestored]=useState<{from:string;opened:number[];opener:string}|null>(null);
  const readingCards = useRef<HTMLDivElement>(null);
  const section=useRef<HTMLElement>(null);
  const router=useRouter();

  useEffect(()=>{
    const sync=()=>setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online',sync);window.addEventListener('offline',sync);
    return()=>{window.removeEventListener('online',sync);window.removeEventListener('offline',sync);};
  },[]);
  useEffect(() => {
    const from=window.location.href;
    return qaReturn.takeAfterTraversal(from,previous=>{
      if(!section.current?.isConnected)return;
      const cards=readingCards.current;
      const alreadyReading=cards?.querySelector('details[open]')||cards?.contains(document.activeElement);
      // A native pre-hydration read remains open; an actual Back can restore
      // the previous temporary answer/reading state without persisting it.
      if(previous&&window.location.href===from){
        setAnswers(previous.answers);
        setReading(previous.reading);
        setRestored({from,opened:previous.opened,opener:previous.opener});
      }else if(!alreadyReading)setReading(false);
      setReady(true);
    });
  }, []);
  useEffect(()=>{
    if(!restored)return;
    const frame=requestAnimationFrame(()=>{
      if(window.location.href===restored.from&&section.current){
        const opened=new Set(restored.opened);
        section.current.querySelectorAll('details').forEach((element,index)=>{
          if(opened.has(index))element.open=true;
        });
        const opener=Array.from(section.current.querySelectorAll<HTMLAnchorElement>('a[data-qa-related]'))
          .find(link=>link.dataset.qaRelated===restored.opener);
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
  function related(destination:string,children:ReactNode,className:string){
    return <a className={className+(offline?' cursor-not-allowed !text-[var(--text-muted)]':'')}
      data-qa-related={destination} href={offline?undefined:destination}
      role={offline?'link':undefined} tabIndex={offline?0:undefined} aria-disabled={offline||undefined}
      aria-describedby="qa-reference-status" onAuxClick={guardReference}
      onClick={event=>{
        if(!guardReference(event)||!ready||!internalSameTabLink(event))return;
        event.preventDefault();
        const opened=Array.from(section.current?.querySelectorAll('details')||[])
          .flatMap((details,index)=>details.open?[index]:[]);
        qaReturn.remember(window.location.href,{answers,reading,opened,opener:destination});
        router.push(destination);
      }}>{children}</a>;
  }

  return (
    <section ref={section} className={styles.workedTrace} aria-labelledby="test-level-title">
      <p className={styles.eyebrow}>تمرين قصير</p>
      <h2 id="test-level-title" tabIndex={-1} className={styles.jumpTarget}>أي اختبار يعطيك الدليل اللي بدك إياه؟</h2>
      <p>نفس ميزة الواجبات، لكن كل حالة بدها تثبت إشي مختلف. اختَر أقل مستوى يكفي لإثبات المطلوب، واقرأ السبب. التمرين للتعلّم وما بحفظ إجاباتك.</p>
      <p id="qa-reference-status" className="no-print mt-2 text-xs leading-6" aria-live="polite">{offline?'المتصفح بدون اتصال؛ روابط المراجع تنتظر الاتصال. خيارات التمرين والحالات المكتوبة والقالب داخل الصفحة متاحة.':'روابط المراجع تحتاج اتصالًا. الرجوع بزر المتصفح بعد فتح مرجع يعيد خيارات هذا التمرين ووضع القراءة في نفس التصفح؛ تحديث الصفحة أو فتحها من جديد يبدأ دون إجابات.'}</p>
      {ready && <button type="button" aria-pressed={reading} onClick={() => setReading(value => !value)}
        className={`${styles.secondary} mt-3 aria-pressed:underline aria-pressed:underline-offset-4`}>وضع القراءة بدون تصحيح</button>}
      {ready && <div hidden={reading}>
        <div className={styles.practiceCards}>
          {scenarios.map(scenario => <Scenario key={scenario.id} scenario={scenario} answer={answers[scenario.id]} update={value=>setAnswers(previous=>({...previous,[scenario.id]:value}))} />)}
        </div>
      </div>}
      <div hidden={!reading} ref={readingCards}>
        <p className="mt-3"><strong>وضع القراءة:</strong> توقّع نوع الاختبار، وبعدين افتح السبب. ما في تصحيح تفاعلي بهالوضع.</p>
        <div className={styles.practiceCards}>
          {scenarios.map(scenario => <article key={scenario.id} className={styles.practiceCard}>
            <h3 id={`test-level-${scenario.id}-reading-title`} className="font-bold">{scenario.title}</h3>
            <p>{scenario.goal}</p>
            <details className={styles.releaseAnswer} suppressHydrationWarning>
              <summary aria-labelledby={`test-level-${scenario.id}-reading-action test-level-${scenario.id}-reading-title`}>
                <span id={`test-level-${scenario.id}-reading-action`}>اقرأ نوع الاختبار المناسب</span>
              </summary>
              <p><strong>{choices[scenario.level]}.</strong> {scenario.why}<EvidenceScope text={scenario.scope} /></p>
            </details>
          </article>)}
        </div>
      </div>
      <div className={`${styles.traceTakeaways} no-print mt-3`}>
        <p>بعد ما تختار نوع الاختبار، وثّق تجربة مشروعك في القالب. إجابتك على التمرين ما بتنحسب نتيجة اختبار.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق الاختبار بعد التمرين</a>
        <a href={`#${QA_FIRST_CARD_ID}`} className={`${styles.secondary} mt-2`}>شوف كيف تكتب بطاقة حالة قاعدة الاسم</a>
      </div>
      <h3 id={qaExampleIndex} tabIndex={-1} className={`${styles.caseIndexTitle} ${styles.jumpTarget}`}>أمثلة أدلة الاختبار</h3>
      <ProductionCaseFinder kind="qa" />
      <nav className={styles.lessonContents} aria-labelledby={qaExampleIndex}>
        <CollapseDraftExamples ids={qaExampleIds} closedMessage="انطوت أمثلة أدلة الاختبار فقط. ورقة العمل والتمرين ما تغيّروا." />
        <div className="grid w-full min-w-0 gap-3">
          {qaExampleGroups.map(({ title, examples }, index) => (
            <section key={title} aria-labelledby={`qa-example-group-${index + 1}`} className="min-w-0 border-t border-[var(--border-color)] pt-2">
              <h4 id={`qa-example-group-${index + 1}`} className="mb-1 text-sm font-bold">{title}</h4>
              <ul>{examples.map(([id, label]) => <li key={id}><a id={qaIndexEntryId(id)} className={styles.jumpTarget} href={`#${id}`}>{label}</a></li>)}</ul>
            </section>
          ))}
        </div>
      </nav>
      {/* The cards change the disclosure's offset as the exercise becomes ready. */}
      {ready && <OpenDetailsFragment prefix="qa-proof-" openBeforeNavigation />}
      <details className={styles.releaseAnswer}>
        <summary id={QA_STUB_EXAMPLE_ID} className={styles.jumpTarget}>لو اختبار المتصفح نجح بردّ تمثيلي، شو أثبت؟</summary>
        <p>في مثال الواجبات، استبدل اختبار المتصفح ردّ خدمة الحفظ بردّ تمثيلي ناجح. ظهر الواجب في القائمة من غير تحديث الصفحة.</p>
        <dl className={styles.concepts}>
          <div><dt>الدليل المتاح</dt><dd>الواجهة استقبلت الردّ التمثيلي وحدثّت القائمة. اكتب إن الاختبار استخدم ردًا تمثيليًا، وما تسمّيه إثباتًا للرحلة الكاملة.</dd></div>
          <div><dt>اللي لسه ما ثبت</dt><dd>خدمة الحفظ الحقيقية وقاعدة البيانات ما انجرّبوا بهذا الفحص. لحتى تثبت الحفظ، اختبر الخدمة مع قاعدة اختبار معزولة واقرأ نفس الواجب بمعرّفه؛ ولإثبات الرحلة كاملة اختبر المسار المتصل من المتصفح أيضًا.</dd></div>
        </dl>
        <div className={styles.traceTakeaways}><p>{related("/learn/production/14#save-preview-title",'ارجع لمحاكاة الصف المؤقت والتأكيد',"underline")} لتشوف سلوك الواجهة نفسه. المحاكاة ما بتتصل بقاعدة بيانات.</p></div>
        {related(`/glossary#${QA_STUB_GLOSSARY_ID}`,'افتح تعريف الردّ التمثيلي',`${styles.secondary} mt-3`)}
        <BackToQaExamples id={QA_STUB_EXAMPLE_ID} />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-retry" className={styles.jumpTarget}>فشل الاختبار وبعدين نجح على نفس النسخة. شو نكتب؟</summary>
        <p><strong>مثال افتراضي:</strong> اختبار رحلة الواجب تحقّق إن السجل بيظهر بالقائمة بدون تحديث. أول محاولة ما ظهر ضمن الوقت المحدّد. أُعيدت الحالة على نفس النسخة ومن نفس بيانات البداية، وظهر الواجب في المحاولة الثانية.</p>
        <dl className={styles.concepts}>
          <div><dt>المحاولة الأولى</dt><dd>فشل: ما ظهر السجل ضمن مهلة الاختبار.</dd></div>
          <div><dt>إعادة نفس الحالة</dt><dd>نجح عند الإعادة. ما منعرف إذا السبب من الاختبار أو التطبيق أو البيئة.</dd></div>
          <div><dt>قرار التوثيق</dt><dd>اكتب المحاولتين على نفس النسخة ولا تستبدل الفشل بنجاح الإعادة. احتفظ بدليل الفشل غير الحساس، وقارن توقيت ردّ الحفظ بوقت ظهور الواجب. ما ثبت إصلاح من غير تغيير مؤكد وفحص يثبت أثره.</dd></div>
        </dl>
        <p><strong>ولو الصف ظهر بعد المهلة وبقي للمحاولة الثانية؟</strong> وجوده بالقائمة عند الإعادة ما بيثبت إن الحفظ الثاني أنشأه. افصل القراءة عن محاولة الحفظ: في بيئة اختبار معزولة، ابدأ كل تشغيل مستقل ببيانات اصطناعية مكافئة، وتحقّق إن الصف ما كان موجودًا من قبل وإنه مرتبط بالمحاولة الجديدة. إذا ما تأكّدت من نقطة البداية، سجّل نتيجة الإعادة «غير مؤكدة» واحتفظ بنتيجة الفحص الأول.</p>
        <p>إذا الحالة شرط للإصدار، خذ قرارها حسب شروط الإصدار المتفق عليها. لا تمرّرها فقط لأن آخر نتيجة كانت خضراء.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-longer-observation">
          <h3 id="qa-proof-longer-observation">زدنا وقت الانتظار وظهر الصف. هل نجح نفس الشرط؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> المواصفة بتطلب ظهور الواجب خلال ثانيتين من الضغط على «حفظ». المحاولة الأولى انتهت عند ثانيتين قبل ما يظهر الصف. في محاولة تشخيصية جديدة، راقبنا لمدة أقصاها ثماني ثوانٍ. الصف المطابق ظهر بعد أربع ثوانٍ من الضغط.</p>
          <p>سجّل «ظهر بعد أربع ثوانٍ»، و«شرط الثانيتين لم يتحقّق» للمحاولة الثانية أيضًا. مدة الرصد الأطول كشفت النتيجة المتأخّرة، لكنها ما غيّرت معيار القبول وما بتفسّر سبب التأخّر. فحص وجود السجل في التخزين غير منفّذ في المثال.</p>
          <p>في مشروعك ثبّت نقطة بداية القياس وحدّ القبول، واكتب مدة الرصد وقيمة النتيجة المرصودة لكل محاولة. لا تعتمد تقريرًا أخضر من فحص ينتظر أكثر مما تسمح به المواصفة.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق المهلة ووقت الرصد</a>
        </section>
        <BackToQaExamples id="qa-proof-retry" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-deadline" className={styles.jumpTarget}>التسليم وصل لحظة الموعد بالضبط. هل ينقبل؟</summary>
        <p><strong>مثال افتراضي:</strong> اتفقنا إن الخادم يقبل التسليم إذا وصله <strong>قبل</strong> الموعد. لحظة الإغلاق هي <bdi dir="ltr">15 يونيو، 22:00:00 UTC</bdi>. في منطقة فرقها ساعتان للأمام، نفس اللحظة تظهر <bdi dir="ltr">16 يونيو، 00:00:00 UTC+02:00</bdi>؛ تاريخ العرض اختلف، لكن الموعد نفسه ما تغيّر.</p>
        <dl className={styles.concepts}>
          <div><dt>قبل الموعد بثانية</dt><dd><bdi dir="ltr">21:59:59 UTC</bdi>: متوقّع قبول التسليم.</dd></div>
          <div><dt>عند الموعد بالضبط</dt><dd><bdi dir="ltr">22:00:00 UTC</bdi>: متوقّع الرفض، لأن الشرط «قبل»، مش «قبل أو عند».</dd></div>
          <div><dt>بعد الموعد بثانية</dt><dd><bdi dir="ltr">22:00:01 UTC</bdi>: متوقّع الرفض.</dd></div>
        </dl>
        <p>اختبر قاعدة المقارنة بوقت مُحدّد تمرّره للاختبار بدل انتظار الساعة الفعلية أو تغيير ساعة جهازك. إذا بدك تثبت إن الخدمة تطبّق القاعدة وإن الطالب يشوف الرسالة المناسبة، افحص هالشي في الخدمة والمتصفح أيضًا. الحالات المعروضة متوقّعة، مش نتائج اختبار منفّذ.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-deadline-arrival">
          <h3 id="qa-proof-deadline-arrival">ضغط قبل الموعد، بس الطلب وصل متأخّر. أي وقت نحسب؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> لنفس الموعد، القاعدة المعتمدة تعتمد وقت استلام الطلب عند الخادم، مش ساعة الجهاز ولا وقت إكمال المعالجة.</p>
          <dl className={styles.concepts}>
            <div><dt>ضغط مبكر ووصول متأخّر</dt><dd>الطالب ضغط قبل الموعد بثانيتين، والطلب وصل بعد الموعد بثانية. المتوقّع رفضه حتى لو الواجهة كانت بتعرض إنه في وقت.</dd></div>
            <div><dt>وصول مبكر ومعالجة متأخّرة</dt><dd>الطلب وصل قبل الموعد بثانية، لكن المعالجة خلصت بعده بثانيتين. المتوقّع يجتاز شرط الموعد؛ هذا ما بيضمن القبول إذا خالف شرطًا آخر.</dd></div>
          </dl>
          <p>اربُط الأوقات بنفس الطلب الاصطناعي. سجّل أي وقت اعتمدت المواصفة ومن وين تحقّقت منه. إذا الدليل فيه وقت الضغط أو وقت الرد بس، اكتب «وقت الاستلام غير مؤكّد». افصل حكم الموعد عن نتيجة الحفظ اللي شفتها. الحالتان للتدريب وما انشغّلتا هون.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق توقيت التسليم</a>
        </section>
        <BackToQaExamples id="qa-proof-deadline" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-account-locale" className={styles.jumpTarget}>الحفظ نجح مع طالب. هل فحصنا اللغة الثانية؟</summary>
        <p><strong>مثال افتراضي:</strong> المواصفة بتطلب إن الطالب يحفظ موعد التسليم من الواجهة الإنجليزية أو العربية. بحساب اختبار لغته الإنجليزية، اختار الفريق ١٣ يونيو من التقويم، حفظ الواجب التجريبي، وقرأ نفس الموعد من السجل. بحساب ثاني له نفس الدور ولغته العربية، فتح الفريق النموذج فقط وما جرّب اختيار الموعد والحفظ.</p>
        <dl className={styles.concepts}>
          <div><dt>شو بنسجّل للحسابين؟</dt><dd>رحلة الحفظ بالإنجليزية نجحت في المثال. النموذج فتح بالعربية، لكن اختيار الموعد وحفظه وقراءته بالعربية «لم تُفحص». تطابق الدور ما بيغطي اختلاف اللغة.</dd></div>
          <div><dt>شو لازم تتأكّد منه؟</dt><dd>ثبّت النسخة والبيئة وشروط البداية، واستخدم حسابين وواجبين اصطناعيين. في كل لغة اختَر نفس اليوم بالتقويم، ثم اقرأ نفس السجل وتحقّق من اليوم مش من شكل أرقامه. عرض «١٣» بدل «13» اختلاف كتابة، مش اختلاف موعد.</dd></div>
          <div><dt>والتبديل أثناء كتابة المسودة؟</dt><dd>هذا فحص مستقل إذا كانت المواصفة بتطلبه. بدء الرحلة بواجهة عربية ما بيثبت إن الموعد يظل نفسه لما يغيّر الطالب اللغة قبل الحفظ. هاي فحوص مقترحة، مش نتيجة تشغيل لمشروعك.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby={QA_LOCALE_SWITCH_ID}>
          <h3 id={QA_LOCALE_SWITCH_ID} tabIndex={-1} className={styles.jumpTarget}>غيّرت اللغة قبل الحفظ. هل تغيّر تنسيق التاريخ أو التاريخ نفسه؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> اتفقنا إن تبديل اللغة يغيّر طريقة عرض التاريخ فقط. الطالب اختار ٤ يونيو ٢٠٢٦ من التقويم. ظهر <bdi dir="ltr"><code>06/04</code></bdi> في التنسيق الأول (الشهر/اليوم). على التنسيق الثاني (اليوم/الشهر)، المفروض يظهر <bdi dir="ltr"><code>04/06</code></bdi> لنفس اليوم.</p>
          <p>بعد التبديل ظلّ العرض <bdi dir="ltr"><code>06/04</code></bdi>. قراءة نفس الواجب بعد الحفظ رجّعت <bdi dir="ltr"><code>2026-04-06</code></bdi> بدل <bdi dir="ltr"><code>2026-06-04</code></bdi>. تغيّر اليوم المحفوظ، مش بس شكل الأرقام. أما لو فحصت النص على الشاشة فقط، ما بتقدر تحكم شو انحفظ.</p>
          <p>بفحصك، سجّل اليوم والشهر بالاسم قبل التبديل، والعرض بعده، واليوم المقروء من نفس السجل بعد الحفظ. لا تعد للحقل وتختار التاريخ مرة ثانية، عشان ما تخفي المشكلة اللي جاي تفحصها. إذا قراءة السجل ما انعملت، اكتب «الحفظ لم يُفحص». الأرقام للتدريب والفحص ما انعمل فعليًا.</p>
          <p>هذا فحص لليوم المحفوظ بعد تبديل اللغة. حتى لو نجح، فحص أي واجب يدخل في تقرير يومي يظلّ منفصل: هناك بتراجع حدود الفترة والتوقيت وملف التصدير.</p>
          {related(RELEASE_EXPORT_DAY_PATH,'افتح مثال توقيت يوم التقرير',styles.secondary)}
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-typed-date">
          <h3 id="qa-proof-typed-date">اختيار اليوم من التقويم اشتغل. هل كتابة الموعد اشتغلت؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الواجهة العربية بتقبل كتابة اليوم ثم الشهر، بالأرقام العربية أو الغربية. اختيار ٤ يونيو ٢٠٢٦ من التقويم حفظ الموعد الصحيح. في سجل اصطناعي ثاني، الطالب كتب <bdi dir="ltr"><code>٠٤/٠٦/٢٠٢٦</code></bdi>، لكن القراءة بعد الحفظ رجّعت ٦ أبريل. اختيار التقويم نجح؛ إدخال التاريخ بالنص خالف القاعدة.</p>
          <p>جرّب كتابة الموعد بالأرقام العربية وبالأرقام الغربية كحالتين منفصلتين بنفس اللغة، واقرأ اليوم والشهر للسجل اللي حُفظ في كل حالة. إذا جرّبت التقويم فقط، سجّل «كتابة التاريخ لم تُفحص». وإذا الكتابة مش من المسارات المدعومة بمشروعك، سجّل «لا ينطبق» واذكر السبب. هاي نتائج افتراضية، مش تشغيلًا لاختبار فعلي.</p>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق الحفظ حسب اللغة</a>
        <BackToQaExamples id="qa-proof-account-locale" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-expected-rejection" className={styles.jumpTarget}>ظهر خطأ بعد إرسال واجب بلا عنوان. هل نجح اختبار الرفض؟</summary>
        <p><strong>مثال افتراضي:</strong> اتفقنا إن خدمة الواجبات ترفض العنوان الفارغ برسالة «العنوان مطلوب»، بدون إنشاء واجب. اختبرها ببيانات اصطناعية وقاعدة اختبار معزولة.</p>
        <dl className={styles.concepts}>
          <div><dt>رسالة عامة أو انتهاء مهلة</dt><dd>«تعذّر الحفظ» مش دليل إن قاعدة العنوان اشتغلت، وانتهاء مهلة الرد ما بيثبت إن ما في سجل. لا تحسب أي خطأ نجاحًا لاختبار الرفض.</dd></div>
          <div><dt>الرسالة صحيحة بس في سجل</dt><dd>الاختبار يفشل حتى لو ظهرت «العنوان مطلوب». لازم تفحص غياب سجل هذه المحاولة في قاعدة الاختبار، مش بس ظهور الرسالة أو بقاء القائمة كما هي.</dd></div>
          <div><dt>متى نحسب الاختبار ناجحًا؟</dt><dd>لما يطابق الرفض السبب المتوقّع، وتؤكّد قراءة مستقلة إن المحاولة ما أنشأت واجبًا. إذا ما قدرت تقرأ القاعدة، سجّل «عدم الحفظ لم يُتحقّق منه» بدل ادعاء إن الشرطين مرّوا.</dd></div>
        </dl>
        <p>اكتب نتيجة الرفض ونتيجة فحص السجل بخانتين منفصلتين. هذا تصميم اختبار، مش نتيجة تشغيل.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-known-resource-denial">
          <h3 id="qa-proof-known-resource-denial">رجع 404. هل جرّبنا منع القراءة لسجل موجود فعلًا؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> عقد تطبيق الواجبات التدريبي يسمح لكل طالب بقراءة واجباته فقط، ويطلب نفس رمز وجسم <bdi dir="ltr"><code>404</code></bdi> للسجل غير الموجود والسجل خارج ملكيته. الفريق عنده حسابان اصطناعيان «أ» و«ب» بنفس الدور، وبيانات ثابتة في بيئة اختبار معزولة.</p>
          <dl className={styles.concepts}>
            <div><dt>اضبط نقطة البداية</dt><dd>تحقّق من هوية كل حساب، ومن مصدر تجهيز الاختبار إن <bdi dir="ltr"><code>HW-A</code></bdi> ملك «أ» فعلًا و<bdi dir="ltr"><code>HW-B</code></bdi> ملك «ب». بحساب «أ» اقرأ HW-A، وبحساب «ب» اقرأ HW-B. لازم يرجع كل مسار مسموح السجل الصحيح، مش مجرد 200. هيك بتفحص إن الجلستين والمسار والسجلات موجودة.</dd></div>
            <div><dt>افحص المنع والغياب بشكل منفصل</dt><dd>بنفس حساب «ب» اطلب HW-A المعروف إنه موجود، ثم معرّفًا اصطناعيًا متحققًا إنه غير موجود <bdi dir="ltr"><code>HW-MISSING</code></bdi>. قارن رمز وجسم الردين بالعقد الموثّق، بدون تفاصيل الواجب أو مالكه. تجربة HW-MISSING وحده ما بتثبت منع حساب «ب» من قراءة HW-A.</dd></div>
            <div><dt>إذا فشل الفحص الضابط</dt><dd>لو قراءة HW-A من مالكه أعادت 404 كمان، وما قدرت تثبت وجود السجل أو صحة الجلسة والمسار، لا تعتبر 404 عند غير المالك نجاحًا لاختبار ملكية السجل. سجّل عائق التجهيز أو فشل المسار المسموح حسب الدليل، وخلي فحص المنع غير مؤكّد.</dd></div>
          </dl>
          <p>تماثل رمز وجسم الردّين لا يثبت عدم كشف الوجود من كل الطرق، مثل اختلاف التوقيت، ولا يثبت منع التعديل أو الحذف. اختَر سياسة مشروعك قبل الفحص؛ مش مطلوب دائمًا 404. هاي خطوات فحص متوقّعة، وليست طلبات أرسلناها لخدمة حقيقية. لا تختبر حسابات غير مأذونة أو موارد إنتاج.</p>
          {related("/learn/auth-permissions#auth-scoped-pages-proof",'راجع مختبر نطاق السجلات والردود في درس الصلاحيات',styles.secondary)}
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق رفض قراءة سجل موجود</a>
        </section>
        <BackToQaExamples id="qa-proof-expected-rejection" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-shared-resource-scope" className={styles.jumpTarget}>تعارض الموردين: القيد رفض الموعد والواجهة أظهرت خطأ. هل فحصنا التطبيق؟</summary>
        <p><strong>سجل أدلة افتراضي:</strong> نكمل مثال مواعيد الفحص في BorrowHub. في عقد القبول التدريبي، الموعد A1 مؤكد والمُشرف R1 والمحطة K1 محجوزان من 09:00 إلى 09:30. الموعد A2 ملغى. الحالة C1 تتداخل مع المشرف وحده، وC2 مع المحطة وحدها؛ المطلوب رفض كل حالة وبقاء A1 وA2 بكل قيمهما. أما C4 بموارد مختلفة وC5 عند نهاية A1 فحالتا قبول مستقلتان. ابدأ كل فحص من نفس بيانات البداية.</p>
        <dl className={styles.concepts}>
          <div><dt>دليل القيد في التخزين</dt><dd>في مختبر الدرس المضمّن PGlite، لو شغّلت المثال وظهر <bdi dir="ltr"><code>23P01</code></bdi> للحالتين مع قراءة مطابقة لبيانات البداية، فهذا دليل على القيد في تلك العينة. لا يثبت أن تطبيقك متصل بقاعدة صحيحة أو أن ترحيله الفعلي يملك هذا القيد.</dd></div>
          <div><dt>دليل الواجهة بردّ تمثيلي</dt><dd>افترض أن اختبار المتصفح حقن ردّ <bdi dir="ltr"><code>409</code></bdi> وفق عقد API المتفق عليه، وظهرت رسالة «المورد غير متاح». هذا يثبت سلوك الواجهة أمام الرد التمثيلي فقط. لم يتصل الاختبار بخدمة التخزين الفعلية. رمز الاستجابة مثال وليس قاعدة عامة؛ استخدم عقد مشروعك ولا تعرض نص خطأ SQL الخام أو بيانات حجز الغير.</dd></div>
          <div><dt>الدليل الناقص: رحلة التطبيق</dt><dd>لم يُنفّذ طلب API فعلي بحساب اختبار مخوّل. لم تُنفّذ قراءة مستقلة بعد الطلب تربط معرّف المحاولة بالسجل وتفحص كل قيم A1 وA2 وغياب موعد جديد عند الرفض. ولم تُنفّذ رحلة المتصفح مع الخدمة الحقيقية بعد تحديث الصفحة. في حالات القبول افحص معرّف الموعد الجديد وقيمه، لا العدد وحده. التزامن فحص مستقل، مش نتيجة مستنتجة من فحوص متسلسلة.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>ما بنعتبر شرط إصدار التطبيق ناجحًا من دليل القيد والواجهة التمثيلية وحدهما. اطلب الدليل الناقص في بيئة اختبار معزولة. هذه قراءة لسجل افتراضي، لا تشغيل لتطبيق BorrowHub أو لقاعدة خارجية.</dd></div>
        </dl>
        <p>في مشروعك سجّل معرّف الحالة والنسخة والدور وبيانات البداية، ثم المتوقع من العقد والرد المرصود والقراءة المستقلة وحدود كل دليل. اترك أي نتيجة ما نفذتها «لم يُنفّذ» بدل نسخ النتيجة التعليمية.</p>
        {related("/learn/srs#srs-shared-resource-overlap",'راجع عقد قبول تعارض الموارد',styles.secondary)}
        {related("/learn/relational-erd-design#erd-postgres-overlap-proof",'راجع مختبر قيد الموردين في التخزين',styles.secondary)}
        {related("/learn/services-selectors#postgres-conflict-mapping-proof",'افتح مختبر تصنيف التعارض بعد التراجع',styles.secondary)}
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق حدود دليل التعارض</a>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-active-membership-paths">
          <h3 id="qa-proof-active-membership-paths" tabIndex={-1} className={styles.jumpTarget}>فحصنا إنشاء عضوية ثانية. هل فحصنا تفعيل عضوية مؤرشفة؟</h3>
          <p><strong>سجل أدلة افتراضي مستقل:</strong> تطبيق العضويات التدريبي يسمح بعضوية نشطة واحدة على الأكثر لكل فريق وحساب، ويحافظ على التاريخ. في البداية <bdi dir="ltr"><code>MEM-101</code></bdi> نشطة و<bdi dir="ltr"><code>MEM-102</code></bdi> مؤرشفة لنفس الزوج. العقد عند طلب إنشاء أو تفعيل نشط ثانٍ يرجّع <bdi dir="ltr"><code>409</code></bdi> برسالة تعارض مفهومة دون تغيير العضويتين. هاي سياسة العينة، مش قاعدة BorrowHub أو عقد API عام.</p>
          <dl className={styles.concepts}>
            <div><dt>حالة إنشاء غير مسموح</dt><dd>في التقرير التمثيلي، طلب إنشاء نشط جديد رجّع 409 المتوقع، وقراءة مستقلة أكّدت MEM-101 نشطة وMEM-102 مؤرشفة ولم يظهر سجل جديد لنفس المحاولة. مسار الإنشاء طابق الشرط؛ ما مننقل نجاحه لمسار تعديل الحالة.</dd></div>
            <div><dt>حالة إعادة تفعيل غير مسموح</dt><dd>في تشغيل افتراضي مستقل من نفس البداية، طلب تفعيل MEM-102 رجّع 500 بدل 409. قراءة مصرح بها أكّدت بقاء MEM-101 نشطة وMEM-102 مؤرشفة. سلامة السجلين طابقت، لكن استجابة الخدمة خالفت العقد. إذا لم تُقرأ الحالات، يبقى حكم عدم التغيير غير مؤكّد.</dd></div>
            <div><dt>حالة قبول مستقلة</dt><dd>عندما يكون الزوج مختلفًا، افحص تفعيل سجل مؤرشف دون عضوية نشطة لنفس الزوج. إذا سمح عقد مشروعك باستبدال العضوية النشطة، اختبر ذلك بإجراء صريح ومخوّل مستقل، واقرأ المعرّفين القديم والجديد. لا تؤرشف العضوية الأولى تلقائيًا لمجرد أنك أردت تفعيل الثانية.</dd></div>
          </dl>
          <p>مختبر الفهرس الجزئي في الموضوع 39 يتيح التحقق فعليًا من رفض الإدخال والتعديل داخل المحرك المضمّن. هذا لا يثبت أن مساري التطبيق أعادا الرد المتفق عليه، أو أن الواجهة تعاملت معه، أو أن الحماية متوفرة مع التزامن في قاعدة المشروع. افحص كل مسار من نقطة بداية مضبوطة ومن ثم اقرأ الحالات بالمعرّفات. لا تعرض خطأ SQL الخام للمستخدم.</p>
          <p>نتيجتا الخدمة في هذه القصة مفترضتان لتوضيح التقرير؛ لم نرسل طلبات API أو نغيّر عضويات حقيقية، وفحص مسار القبول والتزامن لم يُنفّذ.</p>
          {related("/learn/postgresql-database-setup#postgres-active-unique-proof",'شغّل مختبر التفرد الجزئي للعضويات',styles.secondary)}
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>وثّق دليل كل مسار يغيّر حالة التفرد</a>
        </section>
        <BackToQaExamples id="qa-proof-shared-resource-scope" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-early-absence" className={styles.jumpTarget}>أول قراءة ما لقت السجل. هل فحصنا إنه ما انكتب لاحقًا؟</summary>
        <p><strong>مثال افتراضي:</strong> الشرط إن الطلب بعنوان فارغ يرجع «العنوان مطلوب» دون إنشاء واجب. ظهر الرفض، وقراءة خدمة الاختبار فورًا لم تجد سجلًا بمعرّف هذه المحاولة. لكن المعالجة المرتبطة بها كانت لسه جارية.</p>
        <dl className={styles.concepts}>
          <div><dt>القراءة الأولى</dt><dd>ما لقت سجلًا في لحظة الرصد. الاختبار لو وقف هون ما أثبت شرط عدم الكتابة بعد اكتمال المعالجة.</dd></div>
          <div><dt>القراءة الثانية</dt><dd>بعد أن أشار مصدر الاختبار إلى انتهاء معالجة نفس المحاولة، ظهرت قراءة مستقلة فيها واجب مرتبط بها. سبب الرفض ظهر كما هو متوقّع، لكن شرط عدم إنشاء الواجب فشل في المثال. لا تفترض من ذلك ليش انكتب.</dd></div>
          <div><dt>متى تعمل قراءة التحقّق؟</dt><dd>حدّد مسبقًا نقطة انتهاء المعالجة التي يمكن رصدها في بيئة معزولة، أو نافذة رصد واضحة إذا كان العقد محدّدًا بزمن. اقرأ بمعرّف المحاولة ومن مصدر يغطي الكتابة. لا تعتمد على انتظار عشوائي؛ وإذا انتهت مهلة الاختبار قبل أن تعرف أن المعالجة اكتملت، سجّل «عدم الكتابة لم يتأكّد» مع حدود الرصد. ما شغّلنا خدمة حقيقية في المثال.</dd></div>
        </dl>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق توقيت فحص عدم الكتابة</a>
        <BackToQaExamples id="qa-proof-early-absence" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-rejected-save-side-effect" className={styles.jumpTarget}>الخدمة رفضت الواجب وما حفظته. ليش الاختبار لسه فاشل؟</summary>
        <p><strong>مثال افتراضي:</strong> في هالعقد، حفظ واجب بعنوان صالح يجهّز إشعارًا. أما العنوان الفارغ، لازم يطلع «العنوان مطلوب» من غير سجل واجب أو طلب إشعار. في حالة الرفض الاصطناعية ظهر النص الصحيح، وقراءة مستقلة ما لقت واجبًا لنفس المحاولة، بس طابور الاختبار المحلي سجّل طلب إشعار مربوط فيها.</p>
        <dl className={styles.concepts}>
          <div><dt>سجّل الشروط لحالها</dt><dd>سبب الرفض طابق المطلوب. عدم إنشاء سجل تحقق في المثال. شرط عدم تجهيز إشعار فشل. وجود طلب بالطابور مش دليل إن حدّا استلم رسالة.</dd></div>
          <div><dt>افحص أداة الرصد قبل الاعتماد على الفراغ</dt><dd>استخدم طابورًا معزولًا ما ببعت شي للخارج. في حالة ضابطة منفصلة، احفظ واجبًا اصطناعيًا صالحًا وتأكد إن أداة الرصد التقطت طلب الإشعار المتوقع بمعرّف المحاولة. إذا ما التقطته، غياب الطلب في حالة الرفض مش دليل كافٍ إن ما انعمل إشعار.</dd></div>
        </dl>
        <p>ابدأ كل حالة بطابور اختبار معروف، وتتبّع معرّفها بدل الاعتماد على عدد كل السطور. إذا ما قدرت تقرأ الطابور، سجّل «الأثر الجانبي لم يُفحص» بدل احتساب الرفض ناجحًا بالكامل. هاي خطة فحص ببيانات تعليمية؛ ما شغّلنا خدمة أو أرسلنا رسالة.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق أثر الرفض</a>
        <BackToQaExamples id="qa-proof-rejected-save-side-effect" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={QA_BLOCKED_SETUP_EXAMPLE_ID} className={styles.jumpTarget}>توقّف تجهيز الاختبار قبل الضغط على «حفظ». شو بنسجّل؟</summary>
        <p><strong>مثال افتراضي:</strong> كان المطلوب تجربة حفظ واجب من المتصفح. برنامج الاختبار أخفق بتجهيز حساب التجربة وتوقّف قبل ما يفتح النموذج. تقرير التشغيل أحمر، لكن زر «حفظ» ما انضغط.</p>
        <dl className={styles.concepts}>
          <div><dt>شو فشل فعلًا؟</dt><dd>فشل تجهيز الاختبار. اكتب آخر خطوة تمت ورسالة خطأ التجهيز بعد استبعاد البيانات الخاصة.</dd></div>
          <div><dt>شو بنقول عن الميزة؟</dt><dd>حالة حفظ الواجب «لم يُنفّذ: تعذّر التجهيز». النتيجة غير معروفة، مش «الحفظ فشل» ولا «نجح». إذا اكتمل التجهيز ووصلت لخطوة الحفظ ورصدت نتيجة مخالفة، سجّلها كفشل في الحالة نفسها.</dd></div>
          <div><dt>شو بعدين؟</dt><dd>أعد تجهيز بيئة الاختبار المعزولة وشغّل الرحلة من البداية. احتفظ بسجل محاولة التجهيز، وسجّل الفحص الجديد بشكل منفصل. إذا الحالة شرط للإصدار، فهي لسه بلا دليل.</dd></div>
        </dl>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق عائق التجهيز</a>
        <BackToQaExamples id={QA_BLOCKED_SETUP_EXAMPLE_ID} />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-partial-journey" className={styles.jumpTarget}>الرحلة توقّفت بعد ظهور موعد غلط. هل نفشل كل الخطوات؟</summary>
        <p><strong>مثال افتراضي:</strong> اختبار المتصفح طلب حفظ واجب اصطناعي، ثم التأكد من الموعد في القائمة، ثم تحديث الصفحة والتحقّق من بقاء الواجب. بعد الضغط على «حفظ»، ظهر الصف المتوقع بمعرّفه، لكن القائمة عرضت ١٢ يونيو بدل ١٠ يونيو. توقف الاختبار عند فحص الموعد، وما حدّث الصفحة.</p>
        <dl className={styles.concepts}>
          <div><dt>ماذا عن الرحلة كاملة؟</dt><dd>الرحلة فشلت عند فحص الموعد. ظهور الصف نجح، لكنه ما بيثبت إن قِيَم الحفظ أو السجل في التخزين صحيحة. ما بنعرف سبب اختلاف التاريخ من واجهة المتصفح وحدها.</dd></div>
          <div><dt>ماذا عن الخطوة اللي بعدها؟</dt><dd>فحص البقاء بعد التحديث لم يُنفّذ بسبب توقّف الرحلة. مش فشل في البقاء ومش نجاح. اكتب آخر خطوة، شو كان متوقّع، وشو ظهر بالضبط.</dd></div>
          <div><dt>كيف نكمّل؟</dt><dd>احتفظ بنتيجة المحاولة الأولى وأعد الرحلة كاملة بعد معالجة الخطأ. إذا لزم تفحص البقاء لحاله، ابدأ بسجل اصطناعي معروف وسجّلها كحالة منفصلة؛ نجاحها ما بيمحو فشل الرحلة الأصلية. هذا مثال تعليمي، مش نتيجة تشغيل لمشروعك.</dd></div>
        </dl>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق رحلة توقّفت</a>
        <BackToQaExamples id="qa-proof-partial-journey" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-existing-record" className={styles.jumpTarget}>نفس العنوان موجود. هل المحاولة الجديدة نجحت؟</summary>
        <p><strong>مثال افتراضي:</strong> قبل الحفظ، في قاعدة الاختبار واجب اسمه «تمرين الشبكات» ومعرّفه <bdi dir="ltr">QA-OLD</bdi>. بعد الحفظ المفروض يظهر سجل جديد بنفس العنوان. الفحص لقى العنوان، لكنه قرأ <bdi dir="ltr">QA-OLD</bdi> مرة ثانية.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>السجل القديم ما زال ظاهرًا. فحص العنوان وحده أعطى انطباعًا بالنجاح، لكن حفظ المحاولة الجديدة غير مؤكّد.</dd></div>
          <div><dt>كيف تميّزه؟</dt><dd>سجّل معرّفات بيانات البداية في بيئة معزولة. بعد الحفظ اقرأ بمعرّف السجل الذي رجع من هذه المحاولة، وتحقّق إنه جديد وإن الحقول صحيحة. لو ما في معرّف، استخدم علامة اختبار فريدة مربوطة بالمحاولة بدل تشابه العناوين.</dd></div>
        </dl>
        <p>لا تحذف بيانات موجودة حتى يمرّ الاختبار. جهّز بيانات اصطناعية معزولة ودوّن ما جُرّب فعلًا. المثال ليس اختبارًا منفّذًا.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-other-attempt">
          <h3 id="qa-proof-other-attempt">وإذا السجل جديد، بس من محاولة ثانية؟</h3>
          <p>في تجربة افتراضية ثانية، اختباران اشتغلوا مع بعض في بيئة معزولة. محاولة أ انقطع ردّها. بعدين زاد العدد من ٤ إلى ٥ وظهر سجل جديد، لكن سجلّ الاختبار ربطه بمحاولة ب.</p>
          <p>زيادة العدد وظهور سجل جديد ما بيثبتوا إن محاولة أ نجحت. سجّل «حفظ أ غير مؤكّد»، ولا تعِد الطلب لمجرد غياب الرد. ابحث عن دليل يربط نفس محاولة أ بالسجل، مثل معرّف طلب مرتبط به في خدمة الاختبار؛ وإذا ما كان الدليل متاح، خلّي النتيجة غير مؤكّدة.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-unchanged-fixture">
          <h3 id="qa-proof-unchanged-fixture" tabIndex={-1} className={styles.jumpTarget}>القيمة المطلوبة موجودة من قبل. هل فحصنا تغييرها فعلًا؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> عقد التدريب يطلب أن تعديل موعد واجب موجود يغيّر الموعد من الاثنين إلى الخميس مع إبقاء عنوانه. افترض أن معالج التعديل يرجع 200 حتى لو لم يطبّق حقل الموعد. هدف الاختبار هو كشف مخالفة شرط تغيير الموعد، وليس مجرد وجود واجب.</p>
          <dl className={styles.concepts}>
            <div><dt>التجربة الأولى: بداية غير مميّزة</dt><dd>قبل الإرسال، قراءة السجل الاصطناعي <bdi dir="ltr"><code>QA-SAME</code></bdi> رجّعت الخميس أصلًا. أرسلنا الخميس، والرد التمثيلي 200، وقراءة نفس السجل بعده رجّعت الخميس. مقارنة القيمة النهائية تمرّ، لكن ما اختبرنا انتقال الاثنين إلى الخميس. لا نقدر نحكم من التطابق وحده إن المعالج طبّق التعديل أو تجاهل الحقل.</dd></div>
            <div><dt>التجربة الثانية: بداية مختلفة</dt><dd>في سجل اصطناعي مستقل <bdi dir="ltr"><code>QA-DIFFERENT</code></bdi>، القراءة قبل التعديل ترجع الاثنين. نرسل الخميس. في المثال، الرد 200 لكن القراءة بعده من نفس المصدر والسجل ترجع الاثنين. فحص التغيير يفشل رغم نجاح رمز الرد. ما بنعرف السبب من الرد والقراءة وحدهما.</dd></div>
            <div><dt>فحصان منفصلان</dt><dd>اختبر التغيير بقيمتين مختلفتين وبمعرّف معروف، وقارن الموعد والعنوان قبل وبعد وفق الشرط. إذا إعادة نفس القيمة مقصودة ومسموحة بالعقد، صمّم لها حالة مستقلة (مثل التأكد من عدم إنشاء سجل إضافي إن كان مطلوبًا). نجاح تلك الحالة لا يغطي مسار التغيير. لا تشترط كتابة غير لازمة لمجرد إرسال القيمة نفسها.</dd></div>
          </dl>
          <p>النتيجة المكتوبة افتراضية وليست تشغيلًا لخدمة أو قاعدة بيانات. أعد الفحص من نقطة بداية تحققت منها، وسجّل مصدر القراءة وحكم كل حقل، وما لم يُنفّذ. لا تغيّر بيانات حقيقية لتجهيز الحالة.</p>
          <div className={styles.evidenceSheetActions}>
            {related("/learn/frontend-backend-integration#integration-field-update-check",'راجع فحص تغيير حقل وبقاء الحقل الآخر',styles.secondary)}
            <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>وثّق قيمة البداية والانتقال المطلوب في القالب الفارغ</a>
          </div>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق بيانات البداية</a>
        {related("/glossary#term-synthetic-test-data",'افتح تعريف بيانات الاختبار الاصطناعية',`${styles.secondary} mt-2`)}
        <BackToQaExamples id="qa-proof-existing-record" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-filtered-record" className={styles.jumpTarget}>الواجب ما ظهر في قائمة «هذا الأسبوع». هل فشل الحفظ؟</summary>
        <p><strong>مثال افتراضي:</strong> الطالب أضاف واجبًا اصطناعيًا موعده الأسبوع الجاي. ظلّ فلتر «هذا الأسبوع» مفعّلًا، فالواجب ما ظهر بالقائمة. قراءة مستقلة من خدمة الاختبار رجّعت الواجب نفسه بمعرّف <bdi dir="ltr">QA-NEXT-WEEK</bdi> وموعده الصحيح.</p>
        <dl className={styles.concepts}>
          <div><dt>فحص الحفظ</dt><dd>قراءة الواجب نفسه من الخدمة بعد الحفظ تثبت إنه صار متاحًا من الخدمة في هذه التجربة. غيابه عن قائمة مفلترة مش دليل إنه ضاع. لا ترسل طلب الحفظ مرة ثانية لمجرد إنه مش ظاهر.</dd></div>
          <div><dt>فحص العرض</dt><dd>افحصه كحالتين: المفروض ما يظهر تحت «هذا الأسبوع»، ويظهر بنفس المعرّف تحت «كل الواجبات». ما بنحسب العرض ناجحًا قبل تجربة الحالتين؛ القراءة من الخدمة ما بتفحص الفلتر في الواجهة.</dd></div>
          <div><dt>فحص رسالة التأكيد</dt><dd>إذا المواصفة بتطلب توضيح سبب غياب السجل، افحص إن الرسالة تقول «انحفظ الواجب، بس موعده خارج هذا الأسبوع» من غير تغيير الفلتر بصمت. سجّل الرسالة كما ظهرت، مش كما توقّعتها.</dd></div>
        </dl>
        <p>اكتب دليل الحفظ ودليل العرض بشكل منفصل. المثال لتصميم اختبار، مش نتيجة تشغيل لمشروعك.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق الحفظ والفلتر</a>
        <BackToQaExamples id="qa-proof-filtered-record" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-pending-save" className={styles.jumpTarget}>ظهر الواجب فورًا، وبعدها انرفض الحفظ. شو اللي شفناه؟</summary>
        <p><strong>مثال افتراضي:</strong> الطالب كتب واجبًا اصطناعيًا وضغط «حفظ». التصميم يسمح بصف مؤقّت عليه «قيد الحفظ». اختبار المتصفح خلّى الرد معلّقًا بإشارة يتحكّم فيها، لحتى يقدر يفحص الشاشة قبل الرد بدل الاعتماد على انتظار ثابت.</p>
        <dl className={styles.concepts}>
          <div><dt>قبل ردّ الخدمة</dt><dd>المتوقّع يظهر الصف على إنه «قيد الحفظ» من غير رسالة نجاح نهائي. إذا الواجهة قالت «تم الحفظ» قبل الرد، سجّل فشل حالة الانتظار؛ ظهور الصف لحاله مش دليل إن الواجب انكتب.</dd></div>
          <div><dt>بعد رفض محدّد</dt><dd>حرّر في اختبار الواجهة ردّ رفض صريح من خدمة الاختبار التمثيلية. المتوقّع يختفي الصف المؤقّت من قائمة الواجبات المحفوظة، ويظل نص الواجب في النموذج للتصحيح، ويظهر سبب الرفض بدل تأكيد النجاح.</dd></div>
          <div><dt>شو ما بنستنتج؟</dt><dd>الرد التمثيلي يختبر كيف عرضت الواجهة الانتظار والرفض. ما بيثبت إن خدمة حقيقية رفضت الكتابة أو إن القاعدة ما خزّنت السجل. إذا مطلوب تثبت عدم الحفظ، افحص القراءة في بيئة اختبار معزولة بمعرّف محاولة اصطناعي.</dd></div>
        </dl>
        <p>دوّن نتيجة كل مرحلة لحالها. المثال تصميم اختبار، مش نتيجة تشغيل؛ مسار النجاح بعد التأكيد والقراءة المستقلة لم يُفحصا هون.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق انتظار الحفظ والرفض</a>
        <BackToQaExamples id="qa-proof-pending-save" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-test-not-run" className={styles.jumpTarget}>التقرير أخضر، بس فحص حفظ الطالب مش موجود. شو ثبت؟</summary>
        <p><strong>مثال افتراضي:</strong> شرط الإصدار إن الطالب يضيف واجبًا من المتصفح ويشوفه بالقائمة. تقرير النسخة المرشّحة بيقول إن ١٢ اختبار وحدة نجحوا، لكن إعداد التشغيل اختار اختبارات الوحدة فقط. حالة رحلة حفظ الطالب ما كانت ضمن التشغيل.</p>
        <dl className={styles.concepts}>
          <div><dt>لشو بنحسب النجاح؟</dt><dd>للـ١٢ اختبار وحدة اللي انشغّلوا في المثال. لحالة حفظ الطالب اكتب «لم يُنفّذ: خارج نطاق التشغيل»، مش ناجح ولا فاشل. العدد الأخضر ما بيثبت إن المتصفح جرّب الحفظ.</dd></div>
          <div><dt>وشو لو التقرير حكى «متخطّى»؟</dt><dd>الحالة كانت ضمن الاختيار، لكن ما تنفّذت. سجّل سبب التخطي لو التقرير وضّحه. إذا الحالة مش ظاهرة والفلتر غير معروف، سجّل «تشغيل الحالة غير مؤكّد» لحدّ ما تراجع إعداد التشغيل.</dd></div>
          <div><dt>شو تطلب قبل قرار الإصدار؟</dt><dd>شغّل حالة حفظ الطالب على النسخة نفسها ببيانات اصطناعية وبيئة معزولة، وتحقّق إن معرّفها ظهر بنتيجة فعلية في التقرير. إذا كانت شرطًا للإصدار، لا تعتبر الشرط مستوفى قبل ظهور الدليل.</dd></div>
        </dl>
        <p>الأرقام للتوضيح، مش نتيجة تشغيل لمشروعك.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-stopped-group">
          <h3 id="qa-proof-stopped-group">المجموعة وقفت عند أول فشل. شو وضع باقي الحالات؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> اخترنا ٣ حالات للمتصفح بالترتيب: حفظ واجب صالح، رفض عنوان فارغ، وبقاء تعديل بعد إعادة التحميل. التقرير بيبيّن إن الأولى فشلت عند فحص ظهور الصف، وإن التشغيل توقّف قبل ما تبدأ الحالتان الباقيتان.</p>
          <p>اكتب «حالة واحدة انشغّلت وفشلت، وحالتان لم تُنفّذا». فشل المجموعة ما يعني إن كل الحالات فشلت. إذا التقرير ما بيأكد هل حالة معيّنة بدأت، سجّل تشغيلها «غير مؤكّد» بدل ما توصفها بإنها لم تبدأ.</p>
          <p>احتفظ بالتقرير الأول، وشغّل الحالات المتبقية بتجهيز مستقل إذا ممكن. سجّل النتائج الجديدة تحت تشغيل منفصل، ولا تغيّر نتيجة التشغيل الأول. إعادة الحالات لسه مقترحة، مش منفّذة في المثال.</p>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب تسجيل الحالة اللي ما انشغّلت</a>
        {related("/learn/production/18#release-exercise-excluded-journey",'طبّق نتيجة الاختبار المستبعَد على قرار الإصدار',`${styles.secondary} no-print mt-2`)}
        <BackToQaExamples id="qa-proof-test-not-run" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-expected-failure" className={styles.jumpTarget}>«فشل متوقّع». يعني الحالة ما انشغّلت؟</summary>
        <p><strong>مثال افتراضي:</strong> في نفس النسخة وبيئة الاختبار، التقرير بيعرض ثلاث حالات مستقلة ببيانات اصطناعية. الميزة المفروض تقبل عنوانًا صالحًا وترفض العنوان الفارغ.</p>
        <dl className={styles.concepts}>
          <div><dt><bdi dir="ltr"><code>SAVE-VALID</code></bdi> · فشل متوقّع</dt><dd>الحالة انشغّلت. المدخل صالح، بس التطبيق رفضه بسبب عيب معروف وموثّق. المتوقّع في المنتج هو القبول؛ علامة التقرير ما بتحوّل النتيجة المرصودة لنجاح.</dd></div>
          <div><dt><bdi dir="ltr"><code>SAVE-TOUCH</code></bdi> · متخطّاة</dt><dd>الحالة ما انشغّلت لأن جهاز اللمس المطلوب مش متاح. ما في نتيجة عن مسار اللمس من هالتشغيل.</dd></div>
          <div><dt><bdi dir="ltr"><code>SAVE-EMPTY</code></bdi> · نجحت</dt><dd>الحالة أرسلت عنوانًا فارغًا. التطبيق رفضه للسبب المطلوب، وفحص مستقل أكد إنه ما انكتب سجل للمحاولة. هون الرفض المتوقع جزء من معيار القبول، مش علامة فشل.</dd></div>
        </dl>
        <p>لو الحالة الأولى مرّت لاحقًا بشكل غير متوقّع، راجع دليل التنفيذ والشرط والنسخة قبل ما تقول إن العيب انحل. وإذا قبول العنوان الصالح شرط للإصدار، علامة «فشل متوقّع» ما بتستوفي الشرط. ما في إعادة منفّذة في المثال.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-expected-wrong-failure">
          <h3 id="qa-proof-expected-wrong-failure">طلع «فشل متوقّع»، بس هل وصلنا للعيب المعروف؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> حالة <bdi dir="ltr"><code>SAVE-VALID-B</code></bdi> معلّمة كفشل متوقّع بسبب عيب معروف: التطبيق يرفض عنوانًا صالحًا بعد الضغط على «حفظ». في تشغيل جديد، التقرير المختصر وضع نفس العلامة «فشل متوقّع»، لكن سجل الخطوات بيّن إن حساب الطالب التجريبي تعذّر تجهيزه قبل فتح نموذج الواجب.</p>
          <p>سجّل نتيجتين: «التجهيز تعثّر» و«سلوك الحفظ لم يُنفّذ». لا تعتبر العلامة دليل إن العيب المعروف تكرّر أو اختفى. لو ما كان واضح من السجل وين وقف الاختبار، اكتب «سبب الفشل غير مؤكّد» بدل نسبه للعيب المعروف.</p>
          <p>في تشغيل منفصل ببيئة اختبار معزولة، جهّز حسابًا تجريبيًا مأذونًا، وتحقّق من وصول الحالة لزر الحفظ ومن النتيجة الفعلية لنفس الواجب. احتفظ بسجل التشغيل الأول، واربط أي فشل متوقّع بالخطوة والسبب، مش بمجرد اسم الحالة. الإعادة لم تُنفّذ في المثال.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب فصل عائق التجهيز عن العيب</a>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق حالة الفشل المعروف</a>
        <BackToQaExamples id="qa-proof-expected-failure" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-baseline-failures" className={styles.jumpTarget}>اختبار واحد فشل قبل التعديل وبعده. هل هو نفس الفشل؟</summary>
        <p><strong>مثال افتراضي:</strong> شغّلنا حالتين في بيئة اختبار معزولة، بنفس إعداد المتصفح والبيانات الاصطناعية، قبل التعديل وعلى النسخة المرشّحة. التقريرين فيهم فشل واحد من حالتين.</p>
        <dl className={styles.concepts}>
          <div><dt><bdi dir="ltr"><code>CHECK-NAV</code></bdi> · الانتقال للدرس التالي</dt><dd>قبل التعديل: فشل عند الوصول للرابط المطلوب. على النسخة المرشّحة: نجح وفتح الدرس المقصود.</dd></div>
          <div><dt><bdi dir="ltr"><code>CHECK-PRINT</code></bdi> · إخفاء العلامات في النسخة الفارغة</dt><dd>قبل التعديل: نجح. على النسخة المرشّحة: فشل لأن علامة كانت ظاهرة في معاينة الطباعة، مع اختيار الطباعة بدون علامات.</dd></div>
        </dl>
        <p><strong>النتيجة:</strong> «فشل واحد في كل تقرير» ما يعني إن الحالة نفسها فشلت. حالة التنقّل مرّت هالمرة، وفشل فحص الطباعة ظهر على المرشّحة. سجّل الحالة والخطوة اللي تغيّرت، ولا تنسب السبب لتعديل بعينه قبل ما تراجعه. إذا إخفاء العلامات شرط للنشر، الشرط مش مستوفى في مثالنا.</p>
        <p><strong>لو نفس المعرّف فشل مرتين؟</strong> قارن نقطة التوقّف والنتيجة المشاهَدة. لو المرشّحة وقفت بخطوة أبكر، لا تقل إن نفس الفشل تكرّر؛ الخطوة الأصلية ممكن ما انشغّلت عليها. ولو رصدت نفس الفشل على النسختين، اذكر إنه كان موجود قبل التعديل ضمن نفس الفحص، مش إنه انحل أو صار آمن تتجاهله.</p>
        <p>التقارير والنتائج هون للتعلّم؛ ما انشغّل فحص على مشروعك.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب المقارنة لكل حالة اختبار</a>
        {related("/learn/production#portfolio-retest-evidence",'شوف كيف توثّق نتيجة قبل وبعد الإصلاح في ملف الإنجاز',`${styles.secondary} no-print mt-2`)}
        <BackToQaExamples id="qa-proof-baseline-failures" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={QA_ASSERTION_EXAMPLE_ID} className={styles.jumpTarget}>اسم الحالة أخضر، بس هل وصلت للتحقّق المطلوب؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> اختبار المتصفح «حفظ واجب» فتح الشاشة. كود الاختبار بيحفظ ويتحقّق من ظهور الواجب بس إذا شاف زر «حفظ». الزر ما ظهر، فتجاوز الكود الخطوتين وخلص بدون خطأ. التقرير علّم الحالة «ناجحة».</p>
        <dl className={styles.concepts}>
          <div><dt>شو تسجّل؟</dt><dd>الحالة بدأت وفتحت الشاشة، لكن التحقّق من ظهور الواجب لم يُنفّذ. لون التقرير ما بيثبت نجاح الحفظ، وغياب الزر لحاله ما بيثبت سبب المشكلة.</dd></div>
          <div><dt>كيف تصلّح الفحص؟</dt><dd>إذا ظهور الزر مطلوب لنفس الدور والبيانات، خليه خطوة لازم الاختبار يتحقّق منها. لو ما ظهر، سجّل الفشل عند الوصول للزر، والحفظ «لم يُنفّذ». لو اتّضح إن التجهيز نفسه غلط، سجّل عائق التجهيز بدل نسبه لسلوك المنتج.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-one-field">
          <h3 id="qa-proof-one-field">فحصنا العنوان ونجح. هل تأكّد موعد الواجب؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> معيار القبول يطلب حفظ العنوان والموعد. الاختبار قرأ السجل الاصطناعي الصحيح بعد الحفظ وقارن العنوان فقط، فنجح. ما قارن حقل الموعد في الرد. سجّل «العنوان طابق» و«الموعد لم يُفحص». قراءة السجل مش نفس التحقّق من كل حقوله.</p>
          <p>خلّي شرط العنوان زي ما هو، وأضف مقارنة للموعد المتوقع بنفس السجل. إذا طلع الموعد مختلف بعد التشغيل، سجّل فشل الموعد وحده، مش فشل العنوان. إذا ما أعدت الاختبار، لا تنقل نجاح العنوان للموعد. الإعادة لم تُنفّذ في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-record-value-pairs">
          <h3 id="qa-record-value-pairs">العدد صح، وكل المواعيد موجودة. هل كل واجب أخذ موعده؟</h3>
          <p><strong>مثال افتراضي:</strong> عدّلنا موعدَي واجبين اصطناعيين، وقرأنا السجلّين بعد الحفظ. النتيجة فيها صفّان والموعدان المطلوبان، لكن كل موعد ظاهر على الواجب الثاني.</p>
          <dl className={styles.concepts}>
            <div><dt>الواجب <bdi dir="ltr"><code>QA-A</code></bdi></dt><dd>المتوقّع: الثلاثاء. المشاهَد: الخميس.</dd></div>
            <div><dt>الواجب <bdi dir="ltr"><code>QA-B</code></bdi></dt><dd>المتوقّع: الخميس. المشاهَد: الثلاثاء.</dd></div>
          </dl>
          <p>لو فحصت العدد أو قارنت قائمة المواعيد بدون معرّفات، الفحص بيمرّ. اربط كل موعد بمعرّف واجبه، مش بموقع الصف في القائمة. هون العدد طابق، لكن فحص الموعد فشل للسجلّين. لو ما قارنت الأزواج أصلًا، اكتب «ربط الموعد بالواجب لم يُفحص». المثال مش اختبارًا منفّذًا لمشروعك.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-settled-assertions">
          <h3 id="qa-proof-settled-assertions" tabIndex={-1} className={styles.jumpTarget}>انتظرنا كل فحوص الدفعة، بس هل حسبنا الفشل؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> اختبار آلي يتأكد من عنوان واجبين اصطناعيين <bdi dir="ltr"><code>QA-X</code></bdi> و<bdi dir="ltr"><code>QA-Y</code></bdi>. المقارنة مع المتوقع تُنفّذ داخل وعد لكل واجب. الاختبار ينتظر <bdi dir="ltr"><code>Promise.allSettled</code></bdi> للوعود، لكنه لا يفحص النتائج ولا يبلّغ مشغّل الاختبار عن أي رفض.</p>
          <dl className={styles.concepts}>
            <div><dt>ما ظهر في نتائج الوعود</dt><dd>فحص عنوان الواجب الأول خالف المتوقع فرُفض وعده بسبب شرط التحقّق، بينما فحص الثاني طابق المتوقع. نتيجة الانتظار كانت <bdi dir="ltr"><code>["rejected","fulfilled"]</code></bdi> بالترتيب نفسه للمعرّفين. الفحصان انتهيا؛ واحد منهما فشل.</dd></div>
            <div><dt>ما ظهر في التقرير</dt><dd>في هذا المثال، اختبار المجموعة خلص دون خطأ لأنه تجاهل نتيجة الرفض، فعرض المشغّل نجاحًا. هون التحقّق انعمل، لكنه ما أثّر على حكم الاختبار. لا تعتبر نجاح المجموعة دليلًا إنّ العنوانين صح.</dd></div>
            <div><dt>كيف تقوّي الفحص؟</dt><dd>إذا الشرط نجاح الفحصين، اربط كل نتيجة بمعرّف الحالة، وتحقّق من عدد النتائج المتوقع وأن كل شرط مطلوب نجح. خلي الرفض يفشّل الاختبار، مع إظهار أي فحص فشل ودليله. افحص عينة مقصودة بعنوان مخالف تتوقع منها فشل الاختبار وعينة صحيحة تتوقع منها نجاحه. لا تغيّر المتوقّع ليمرّ الاختبار.</dd></div>
          </dl>
          <p>انتظار جميع الوعود مفيد لرؤية النتائج، لكنه مش تقرير نجاح لحاله. إذا الوعود ترجع قيمة تدلّ على الفشل بدل رفضها، لازم تفحص القيمة نفسها حسب العقد. هاي الحالة للتوضيح، لم نشغّل اختبار مشروع أو خدمة فعلية، والإعادة المقترحة لم تُنفّذ.</p>
          <div className={styles.evidenceSheetActions}>
            {related("/learn/full-stack-journey-testing#test-async-boundary-proof",'جرّب مختبر حدود التأكيد غير المتزامن في الدرس',styles.secondary)}
            <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>وثّق نتيجة الوعود وحكم المشغّل في القالب الفارغ</a>
          </div>
        </section>
        <p>احتفظ بالتقرير الأول وحدوده. أعد تشغيل الحالة بعد إصلاح الاختبار، واطلب دليلًا على تنفيذ خطوة الحفظ والتحقّق من السجل نفسه. الإعادة في هذا المثال لم تُنفّذ.</p>
        <a href={`#${PRODUCTION_ASSERTION_LAB_ID}`} className={`${styles.secondary} mt-2`}>جرّب مختبر Python: متى لا ينفّذ الاختبار شرطه؟</a>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب تسجيل التحقّق الذي نُفّذ</a>
        {related(`/glossary#${QA_ASSERTION_GLOSSARY_ID}`,'ارجع لتعريف شرط التحقّق',`${styles.secondary} mt-2`)}
        <BackToQaExamples id={QA_ASSERTION_EXAMPLE_ID} />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-missing-capture" className={styles.jumpTarget}>سجلّ الفحص قال نجح، بس اللقطة ما انحفظت. شو نكتب؟</summary>
        <p><strong>مثال افتراضي:</strong> اختبار المتصفح سجّل بمعرّف الحالة والنسخة إنه شاف الواجب الجديد بعنوانه بعد الحفظ. بعد تسجيل النتيجة، تعذّر حفظ لقطة الشاشة. التقرير بيذكر الخطوتين منفصلتين.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت في التقرير؟</dt><dd>فحص ظهور الواجب نجح حسب تقرير هذا التشغيل؛ حفظ اللقطة تعذّر. غياب اللقطة ما بيثبت إن ظهور الواجب فشل، والنجاح ما بيثبت إن اللقطة موجودة.</dd></div>
          <div><dt>شو اللي لسه غير مؤكّد؟</dt><dd>المراجع ما بقدر يشوف شكل الشاشة من لقطة غير موجودة. إذا اللقطة شرط للتسليم، سجّل الدليل المطلوب ناقص. وإذا التقرير نفسه ما فيه نتيجة نهائية للحالة، اكتب «نتيجة الفحص غير مؤكّدة» بدل ما تعتبرها نجاحًا.</dd></div>
          <div><dt>كيف توثّق الإعادة؟</dt><dd>احتفظ بتقرير المحاولة الأولى. إذا احتجت لقطة، أعد الحالة ببيانات اصطناعية واعمل دليلًا من المحاولة الجديدة بمعرّفها. لا تستخدم لقطة من محاولة ثانية على إنها من الفحص الأول.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-redacted-capture">
          <h3 id="qa-proof-redacted-capture">ولو قصّينا اللقطة قبل المشاركة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> شرط القبول إن واجبًا اصطناعيًا يظهر بعنوانه وحالة «قيد المراجعة». تقرير التشغيل يقول إن التحقّق قارن الحقلين. قصّينا اللقطة حتى ما يظهر حساب المتدرّب، وبالقصّ اختفى عمود الحالة كمان.</p>
          <p>اللقطة المنقّحة بتبيّن العنوان فقط. سجّل «الحالة تحقّق منها تقرير التشغيل؛ لا تظهر في اللقطة المشتركة». لا تسجّل «الحالة لم تُفحص» إذا التقرير أثبت تنفيذ فحصها، ولا تقول إن اللقطة بتثبت الحقلين. إذا ما عندك تقرير يثبت المقارنة، اكتب «التحقّق من الحالة غير مؤكّد».</p>
          <p>لو المراجع بحاجة يشوف الدليل على الحالة، شارك سطرًا من التقرير منقّحًا ومربوطًا بمعرّف المحاولة نفسها، أو أعد الفحص بحساب وبيانات اصطناعية وسمِّ دليل الإعادة باسمه. لا تشارك اللقطة الأصلية الحسّاسة عشان تكمّل الدليل.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-reference-capture">
          <h3 id="qa-proof-reference-capture">الصورة المرجعية موجودة. هل شفنا نتيجة النسخة الحالية؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> فحص تصميم زر الحفظ معه صورة مرجعية معتمدة بتبيّن مكان الزر على عرض ٣٢٠ بكسل. محاولة النسخة الحالية توقّفت قبل تحميل النموذج، وما التقطت صورة جديدة. التقرير أرفق الصورة المرجعية تحت عنوان «المتوقّع».</p>
          <p>اكتب «الصورة المرجعية متوفرة؛ التقاط النسخة الحالية ومقارنتها لم يُنفّذا». وجود المرجع ما بيثبت تطابق النسخة، وتوقّف التحميل قبل اللقطة مش نتيجة اختلاف بصري. لا تنقل الصورة لعمود «المشاهَد» عشان تعوّض النقص.</p>
          <p>عند الإعادة، سجّل مرجع التوقّع ونسخة المحاولة الحالية وعرض المتصفح، واحفظ اللقطة والمقارنة بمعرّف الإعادة. إذا ما قدرت تعيد الفحص، خلّي المقارنة غير منفّذة. هذا مثال تدريبي، مش نتيجة اختبار بصري.</p>
        </section>
        <p>التقرير واللقطة في المثال للتوضيح؛ ما شغّلنا فحصًا أو التقطنا صورة لمشروعك.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب تسجيل نتيجة الفحص والدليل الناقص</a>
        <BackToQaExamples id="qa-proof-missing-capture" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-keyboard-path" className={styles.jumpTarget}>الاختبار ضغط Enter على زر التأكيد. هل فحص رحلة الكيبورد؟</summary>
        <p><strong>مثال افتراضي:</strong> برنامج الاختبار فتح مراجعة واجب تجريبي، وبعدين حطّ التركيز مباشرةً على زر «تأكيد». ضغط <kbd dir="ltr">Enter</kbd> وظهر الواجب بمعرّفه في القائمة.</p>
        <dl className={styles.concepts}>
          <div><dt>شو انجرّب فعلاً؟</dt><dd>الزر استجاب لـ<kbd dir="ltr">Enter</kbd> بعد ما البرنامج ركّز عليه، والصف ظهر في القائمة. ما في دليل من هاد الفحص إن الطالب قدر يوصل للزر بنفسه بالكيبورد.</dd></div>
          <div><dt>شو الحالة الناقصة؟</dt><dd>ابدأ من زر فتح المراجعة وهو مركّز، وافتحها بالكيبورد. سجّل وين راح التركيز أول ما انفتحت. استخدم <kbd dir="ltr">Tab</kbd> للتقدّم بدون نقل التركيز برمجيًا. تحقّق إن التركيز ظاهر على زر «تأكيد» قبل ما تضغط <kbd dir="ltr">Enter</kbd> وتفحص ظهور الواجب نفسه.</dd></div>
          <div><dt>كيف تكتب النتيجة؟</dt><dd>في المثال: «تفعيل الزر لو كان مركّز: نجح. الوصول للزر بالكيبورد: لم يُنفّذ». إذا جرّبت الوصول فعلًا وطلع التركيز من المراجعة قبل ما يوصل للزر، سجّل الفشل عند خطوة الوصول؛ لا تستنتج منه إن خدمة الحفظ تعطّلت.</dd></div>
        </dl>
        <p>جرّب نفس الفكرة على زر واحد في مشروعك وسجّل نقطة البداية، وترتيب التركيز الملحوظ، ونتيجة التفعيل بشكل منفصل. المثال مش نتيجة اختبار لمشروعك.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-focus-after-archive">
          <h3 id="qa-proof-focus-after-archive">الصف اختفى بعد الأرشفة. وين بكمل الطالب بالكيبورد؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في قائمة الواجبات النشطة، الطالب فتح نافذة تأكيد الأرشفة بالكيبورد. بعد التأكيد، نفس الواجب الاصطناعي ظهر في قائمة المؤرشفة بمعرّفه، وصفّه اختفى من النشطة. عند إغلاق النافذة، التركيز راح لأول رابط بأعلى الصفحة بدل الموضع المتفق عليه في القائمة.</p>
          <p><strong>سجّل نتيجتين:</strong> «الواجب ظهر في المؤرشفة حسب الفحص» و«متابعة التنقّل بالكيبورد فشلت بعد الإغلاق». اختفاء زر الصف متوقّع، لكن الرجوع لمكان بعيد ما بيصير نتيجة مقبولة إذا الشرط يطلب متابعة التنقّل في القائمة. وإذا ما تابعت وين راح التركيز، اكتب «التركيز بعد الإغلاق لم يُفحص».</p>
          <p><strong>قبل ما تعيد الفحص:</strong> اتّفق على وجهة موجودة بعد الأرشفة، مثل إجراء الصف التالي، أو عنوان حالة القائمة الفارغة لو أرشفت آخر واجب. جرّب الحالتين ببيانات اختبار، وسجّل وين صار التركيز فعليًا ووين وصلت بأول <kbd dir="ltr">Tab</kbd> بعدها. لا تنقل التركيز ببرنامج الاختبار قبل قياسه. هاي تجربة مقترحة، مش فحص نفّذناه على مشروعك.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التركيز بعد اختفاء الصف</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-held-enter">
          <h3 id="qa-proof-held-enter">ضلّ ضاغط Enter بعد فتح المراجعة. هل أكّد الحفظ؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> أول ضغطة على «راجع الواجب» فتحت النافذة، وانتقل التركيز إلى «أكّد الحفظ». المتصفّح كرّر حدث المفتاح لأنه ظلّ مضغوطًا. هالتكرار مش موافقة ثانية. إذا الفحص جرّب ضغطتين منفصلتين فقط، فحالة الضغط المطوّل ما زالت لم تُنفّذ.</p>
          <p>في اختبار معزول، خلّي المفتاح مضغوطًا بعد انتقال التركيز: المتوقّع تظل المراجعة مفتوحة بلا طلب حفظ. بعد رفع الإصبع وضغطة جديدة، افحص إن التطبيق أرسل طلبًا واحدًا للواجب المحدّد. ولإثبات الحفظ، اربط الطلب بالسجل الاصطناعي واقرأه؛ عدّ الطلبات ما بيثبت الكتابة. سجّل المتوقع والمشاهد لكل خطوة. هاي خطة فحص، مش نتيجة تشغيل.</p>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق مسار الكيبورد</a>
        {related("/learn/production/18#release-keyboard-save",'شوف أثر فشل رحلة الكيبورد على قرار الإصدار',`${styles.secondary} mt-2`)}
        <BackToQaExamples id="qa-proof-keyboard-path" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-field-error-reader" className={styles.jumpTarget}>رسالة الخطأ ظهرت وانقرأت عند الإرسال. هل الطالب عرف شو يصلّح؟</summary>
        <p><strong>مثال افتراضي:</strong> في نموذج واجب تجريبي، اتفق الفريق إن الطالب يسمع سبب الخطأ لما يرجع لحقل الموعد وهو لسه غير صالح. بعد الإرسال ظهر النص «الموعد لازم يكون اليوم أو بعده». قارئ الشاشة أعلن الرسالة وقت الإرسال، لكن لما رجع الطالب للحقل بالكيبورد، سمع اسم الحقل والقيمة فقط، بدون سبب الخطأ.</p>
        <dl className={styles.concepts}>
          <div><dt>شو نسجّل؟</dt><dd>ظهور الرسالة وإعلانها وقت الإرسال نجحا في هالمثال. سماع سبب الخطأ عند الرجوع للحقل فشل في الحالة المجرّبة. لا تقول «قارئ الشاشة ما قرأ الرسالة إطلاقًا»، ولا تستنتج إن المشكلة نفسها موجودة بكل قارئات الشاشة.</dd></div>
          <div><dt>كيف نراجع السبب؟</dt><dd>افحص وصف حقل الموعد في شجرة إمكانية الوصول: هل يضمّ رسالة الخطأ الحالية؟ إذا كان الحقل يستخدم <bdi dir="ltr"><code>aria-describedby</code></bdi>، تأكّد إن المعرّف يوصل لنص الخطأ الصحيح، بدون حذف وصف التنسيق المفيد. فحص الوصف خطوة تشخيص، مش تسجيل لما نطق به قارئ الشاشة.</dd></div>
          <div><dt>كيف نعيد الفحص؟</dt><dd>اكتب موعدًا اصطناعيًا غير صالح، أرسل النموذج، وارجع للحقل بالكيبورد. سجّل القارئ والمتصفح والعبارة اللي سمعتها عند الإرسال وعند الرجوع بشكل منفصل. صحّح الموعد وتأكد إن وصف الحقل ما عاد يعلن الخطأ القديم بعد زواله. إذا فحصت الشجرة بس، اكتب «النطق لم يُفحص».</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-error-summary-destination">
          <h3 id="qa-proof-error-summary-destination">الرسالتان صح. هل كل رابط بوصل للحقل الصح؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> أرسل الطالب نموذجًا بلا عنوان وبموعد قديم. ملخّص الأخطاء أظهر «أدخل عنوانًا» و«اختَر موعدًا صالحًا». ضغط <bdi dir="ltr">Enter</bdi> على كل رابط بشكل منفصل، وفي المرتين انتقل التركيز إلى حقل العنوان.</p>
          <p>اكتب «الرسالتان ظهرتا. رابط العنوان وصل إلى العنوان، ورابط الموعد وصل إلى الحقل الغلط». ظهور رسالة الموعد أو تحرّك الصفحة ما بيثبت إن التركيز وصل لحقل الموعد. لا تحسب الرابطين ناجحين لمجرد إن واحدًا اشتغل.</p>
          <p>في فحصك سجّل اسم كل رابط، والحقل المتوقع، والحقل اللي استقبل التركيز فعلًا. بعد تصحيح العنوان، أعد الإرسال وتأكد إن رابط العنوان اختفى إذا بقي الموعد وحده غير صالح، وإن الرابط المتبقّي يوصلك لحقل الموعد. هذا تخطيط لفحص، مش نتيجة من نموذج حقيقي.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-field-visible-label">
          <h3 id="qa-proof-field-visible-label" tabIndex={-1} className={styles.jumpTarget}>اسم الحقل موجود للأدوات. هل بيضل ظاهر بعد الكتابة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في نموذج واجب تدريبي، الحقل الفارغ بعرض تلميح «عنوان الواجب» داخله. بعد ما كتبنا «تمرين الشبكات»، اختفى التلميح وما بقيت تسمية ظاهرة. فحص شجرة إمكانية الوصول ظلّ يرجّع «عنوان الواجب»، لأن الحقل عنده <bdi dir="ltr"><code>aria-label</code></bdi>.</p>
          <dl className={styles.concepts}>
            <div><dt>شو ثبت؟</dt><dd>الاسم البرمجي بقي صحيحًا. شرط بقاء التسمية ظاهرة بعد الكتابة لم يتحقّق. ما بنستنتج من الشجرة شو نطق قارئ شاشة فعليًا.</dd></div>
            <div><dt>شو تفحص بعد التعديل؟</dt><dd>خلي تسمية واضحة مرتبطة بالحقل، وخلي التلميح مثالًا اختياريًا للإدخال. راجع الاسم الظاهر قبل الكتابة وبعدها، وتحقّق من الاسم في الشجرة لوحده، وسجّل النطق «لم يُفحص» إذا ما جرّبت قارئ الشاشة.</dd></div>
          </dl>
          <p>اختبر بيانات اصطناعية وعلى عرض ضيّق، حتى ما يغطي النصُّ المكتوب التسمية. نجاح الاختبار في إيجاد الحقل باسمه البرمجي لحاله مش دليل إن الطالب لسه شايفه. ما فحصنا نموذجًا حقيقيًا في المثال.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق تسمية الحقل بعد الكتابة</a>
        </section>
        <p>هذا مثال تدريبي بمتوقّع محدّد؛ ما شغّلنا قارئ شاشة في المثال.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق رسالة الخطأ المسموعة</a>
        <BackToQaExamples id="qa-proof-field-error-reader" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-touch-input" className={styles.jumpTarget}>ضيّقنا المتصفح. هل هيك جرّبنا اللمس؟</summary>
        <p><strong>مثال افتراضي:</strong> متصفح الكمبيوتر على عرض ٣٢٠ بكسل، من غير تفعيل محاكاة اللمس. الطالب مرّر الماوس فوق أيقونة المساعدة فظهرت تعليمات موعد الواجب. المطلوب كمان إن التعليمات تنفتح بالنقر باللمس.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>المساعدة ظهرت عند مرور الماوس على العرض الضيّق. فتحها باللمس لم يُفحص؛ عرض الشاشة ما بيغيّر طريقة الإدخال لحاله.</dd></div>
          <div><dt>شو تجرّب بعدين؟</dt><dd>خلي النسخة والعرض والحالة الأولى نفسها بقدر الإمكان، وجرّب لمس الأيقونة في محاكاة لمس محدّدة أو على جهاز فعلي. سجّل وين انعملت التجربة. نجاح المحاكاة ما يعني إنك جرّبت جهازًا حقيقيًا.</dd></div>
          <div><dt>شو تكتب لو ما انفتحت؟</dt><dd>إذا جرّبت اللمس بطريقته ووصلت للأيقونة وما ظهرت التعليمات، سجّل الفشل لمسار اللمس ببيئته، مع الاحتفاظ بنتيجة الماوس. إذا ما جرّبته، خلي النتيجة «لم يُنفّذ». هذا مثال افتراضي، مش فحص على جهاز فعلي.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-larger-text">
          <h3 id="qa-proof-larger-text">الشاشة الضيّقة اشتغلت. شو صار لما كبّرنا النص؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> على عرض ٣٢٠ بكسل بالحجم المعتاد، زر «حفظ الواجب» ظهر كاملًا. بنفس العرض وبعد تكبير النص فقط للضعف، صار آخر النص مقصوصًا. لسه قدرنا نوصل للزر بالكيبورد، بس تسميته ما عادت تظهر كاملة.</p>
          <p><strong>سجّل نتيجتين:</strong> الوصول بالكيبورد نجح بهالحالة، وقراءة تسمية الزر بالحجم الأكبر فشلت. عدم وجود تمرير أفقي للصفحة ما بيثبت إن نص كل زر ظاهر، ومجرد وصول التركيز ما بيثبت إن الحفظ نُفّذ.</p>
          <p>في مشروعك، دوّن عرض النافذة وكيف كبّرت النص. إذا كبّرت الصفحة كلها، سجّلها كطريقة مختلفة؛ مش نفس فحص تغيير النص وحده. راجع التسميات ورسائل الخطأ إذا ظهرت، وسجّل الحفظ كتجربة مستقلة. المثال مش فحص إتاحة شامل ولا نتيجة على جهاز حقيقي.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-covered-target">
          <h3 id="qa-proof-covered-target">حجم الزر كافي، بس شريط ثابت غطّاه. شو نكتب؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> على عرض ٣٢٠ بكسل، زر «حفظ» حقّق المقاس المتّفق عليه: <bdi dir="ltr">44 × 44</bdi> بكسل. بعد رجوع الطالب لآخر النموذج، شريط مساعدة ثابت غطّى الزر بالكامل. التركيز وصل للزر بالكيبورد، بس ما كان ظاهرًا. ومحاكاة اللمس وصلت للشريط بدل زر الحفظ.</p>
          <dl className={styles.concepts}>
            <div><dt>افصل النتائج</dt><dd>المقاس طابق، ورؤية التركيز فشلت. محاولة اللمس ما وصلت للزر. الحفظ بالكيبورد لم يُفحص، لأن الطالب ما فعّل الزر. ما ننسب أي نتيجة لخدمة الحفظ من هالفحص.</dd></div>
            <div><dt>شو تعيد فحصه؟</dt><dd>على نفس العرض وحالة الشريط، ارجع للنموذج بالمسار نفسه، وسجّل وين ظهر التركيز وأي عنصر تلقّى اللمس. بعدها افحص الحفظ كنتيجة منفصلة؛ قياس حجم الزر أو وجوده داخل حدود الشاشة مش دليل إنه ظاهر وقابل للاستخدام.</dd></div>
          </dl>
          <p>الإعادة مقترحة؛ المثال مش فحصًا على جهاز فعلي أو نتيجة لمشروعك.</p>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق العرض وطريقة الإدخال</a>
        <BackToQaExamples id="qa-proof-touch-input" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-line-coverage" className={styles.jumpTarget}>التقرير قال إن كل سطور الدالّة اشتغلت. هل جرّبنا كل حالات الواجب؟</summary>
        <p><strong>مثال افتراضي:</strong> دالّة من سطر واحد تختار شارة الواجب. اختبار واحد مرّر <code dir="ltr">false</code> وتأكّد إن الشارة «نشط». تقرير تغطية السطور عدّ سطر الدالّة مشغّلًا، لكن الاختبار ما مرّر <code dir="ltr">true</code>.</p>
        <pre dir="ltr" className="my-3 overflow-x-auto rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm"><code>{'const badge = archived => archived ? "archived" : "active";'}</code></pre>
        <dl className={styles.concepts}>
          <div><dt>شو أثبت تشغيل السطر؟</dt><dd>في تقرير المثال، السطر انشغّل. اختبار الوحدة أكّد قيمة <code dir="ltr">active</code> فقط. تشغيل السطر ما يعني إن الفرعين انجرّبوا، وما يثبت إن واجهة الأرشيف نفسها بتشتغل.</dd></div>
          <div><dt>شو الحالة الناقصة؟</dt><dd>مرّر <code dir="ltr">true</code> وتحقّق إن الناتج يساوي <code dir="ltr">archived</code> فعلًا، مش بس إن الدالّة ما رمت خطأ. سجّل الحالة الناقصة «لم تُنفّذ» قبل تجربتها.</dd></div>
          <div><dt>شو توثّق؟</dt><dd>اكتب نوع التغطية ونطاقها: سطور هاي الدالّة، مش كل المشروع. دوّن المدخل والناتج اللي فحصته، والحالات الناقصة. وحتى لو غطّيت الفرعين، فحص الشارة لا يثبت نجاح الأرشفة أو حفظها. هاد شرح لتقرير افتراضي، مش قياس تغطية حقيقي.</dd></div>
        </dl>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق التغطية والحالات</a>
        <BackToQaExamples id="qa-proof-line-coverage" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-weakened-check" className={styles.jumpTarget}>الوكيل عدّل الاختبار وخلاه يمرّ. هل أصلح المشكلة؟</summary>
        <p><strong>مثال افتراضي:</strong> معيار القبول لسه نفسه: ضغطة حفظ واحدة تضيف واجبًا واحدًا. الفحص الأصلي لقى صفّين لنفس المحاولة التجريبية وفشل. التعديل ما لمس الحفظ؛ بدّل «تأكّد إن العدد واحد» بـ«أول صف ظاهر»، فمرّ الاختبار الأخف.</p>
        <dl className={styles.concepts}>
          <div><dt>اقرأ شو تغيّر</dt><dd>فحص أول صف ما بيميز صفًا واحدًا من صفّين. نجاحه ما بيمحو دليل الفشل الأول، ولا بيحقّق شرط عدم التكرار.</dd></div>
          <div><dt>متى تعديل الاختبار مفيد؟</dt><dd>إذا تغيّر اسم الزر، ممكن تعدّل طريقة الوصول إله، بس خلّي فحص العدد مرتبطًا بمحاولة الحفظ نفسها. راجع شرط القبول قبل اعتماد أي تغيير في الفحص.</dd></div>
          <div><dt>كيف تتأكد من قوة الفحص؟</dt><dd>في تجربة معزولة ببيانات اصطناعية، افحص إن خطّة الاختبار ترفض حالة صفّين من نفس المحاولة وتقبل حالة الصف الواحد. بعدها أعد فحص الحفظ على النسخة المصحّحة، وسجّل النتيجة الجديدة بجانب القديمة.</dd></div>
        </dl>
        <p>هاي طريقة مراجعة مقترحة، مش نتيجة تشغيل لمشروعك.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب مراجعة شرط الاختبار</a>
        <BackToQaExamples id="qa-proof-weakened-check" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-independent-expected" className={styles.jumpTarget}>الاختبار قارَن القائمة بنفسها. ليش مرّ حتى مع سجل غلط؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> الشرط يقول إن قائمة الواجبات النشطة ما بتعرض المؤرشف. من بيانات البداية الاصطناعية، الواجب <bdi dir="ltr"><code>DEMO-17</code></bdi> نشط، و<bdi dir="ltr"><code>DEMO-24</code></bdi> مؤرشف. قبل تشغيل الواجهة، المتوقَّع إذًا هو <bdi dir="ltr"><code>["DEMO-17"]</code></bdi>.</p>
        <dl className={styles.concepts}>
          <div><dt>المقارنة الدائرية</dt><dd>إذا أخذت القائمة الظاهرة وسمّيتها «المتوقَّع»، رح تمرّ المقارنة حتى لو ظهر الواجبان. مثل <bdi dir="ltr"><code>expect(actualIds).toEqual(actualIds)</code></bdi>؛ هي ما بتفحص الشرط.</dd></div>
          <div><dt>مقارنة بمرجع مستقل</dt><dd>حدّد المعرّفات المتوقَّعة من الشرط وبيانات البداية قبل قراءة الواجهة. إذا كانت النتيجة <bdi dir="ltr"><code>["DEMO-17", "DEMO-24"]</code></bdi> فالمقارنة مع <bdi dir="ltr"><code>["DEMO-17"]</code></bdi> لازم تكشف الواجب المؤرشف الزائد.</dd></div>
          <div><dt>شو توثّق؟</dt><dd>سجّل مصدر المتوقَّع وما رصدته فعليًا وكيف تأكدت إن المقارنة ترفض القائمة المخالفة. تجربة قائمة اصطناعية وحدها بتفحص المقارنة، مش الفلتر الفعلي؛ اختبر الواجهة من جديد إذا بدك دليلًا عليها.</dd></div>
        </dl>
        <p>هاي صياغة لتصميم اختبار؛ تشغيل الواجهة وتوثيق نتيجتها في مشروعك لسه «لم يُنفّذا».</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب تسجيل مصدر النتيجة المتوقّعة</a>
        <BackToQaExamples id="qa-proof-independent-expected" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={QA_CANCEL_RETRY_ID} className={styles.jumpTarget}>ألغى تجهيز الملف وطلبه مرة ثانية. هل الردّ القديم لسه مؤثّر؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> الطالب يطلب تجهيز تنزيل تقرير الواجبات الاصطناعي (<bdi dir="ltr"><code>report.md</code></bdi>). الطلب <bdi dir="ltr"><code>A</code></bdi> بقي معلّقًا. ضغط «إلغاء» قبل ما يطلب التطبيق تنزيل الملف من المتصفح، وبعدين بدأ طلبًا جديدًا <bdi dir="ltr"><code>B</code></bdi> لنفس الاسم. نفترض إن القراءة القديمة ممكن تكمّل حتى بعد الإلغاء.</p>
        <p><strong>شرط القبول قبل الفحص:</strong> لا يُطلب تنزيل من <bdi dir="ltr">A</bdi> بعد الإلغاء، ومؤشر تجهيز <bdi dir="ltr">B</bdi> يضلّ جاريًا لحد ما تنتهي محاولته. إذا نجح <bdi dir="ltr">B</bdi>، يُطلب تنزيل ملفه مرة واحدة. اسم الملف لحاله ما بيميز المحاولتين.</p>
        <div className={styles.traceTakeaways}>
          <h3>قارن ترتيبين في تشغيلين مستقلين بنفس بيئة الاختبار</h3>
          <dl className={styles.concepts}>
            <div>
              <dt>الحالة الأولى: <bdi dir="ltr">A</bdi> يُستكمل و<bdi dir="ltr">B</bdi> لسه معلّق</dt>
              <dd>في المثال الافتراضي، الردّ القديم ما طلب تنزيلًا، لكن واجهة التجهيز صارت «جاهز» قبل اكتمال <bdi dir="ltr">B</bdi>. وبعد اكتماله طُلب تنزيل واحد. <strong>عدد الطلبات النهائي طابق، لكن حالة التجهيز خلال الانتظار فشلت.</strong></dd>
            </div>
            <div>
              <dt>الحالة الثانية: <bdi dir="ltr">B</bdi> يُستكمل أولًا ثم يصل ردّ <bdi dir="ltr">A</bdi></dt>
              <dd>في المثال الافتراضي، طُلب تنزيل <bdi dir="ltr">B</bdi> مرة، ثم طلب الرد القديم تنزيلًا ثانيًا لنفس الاسم. <strong>شرط الإلغاء فشل بسبب طلب التنزيل المكرّر</strong> حتى لو الملفات متطابقة. عدد الطلبات مش دليل إن المتصفح حفظ الملفات بالفعل.</dd>
            </div>
          </dl>
        </div>
        <p><strong>كيف تبني الفحص؟</strong> ثبّت بيانات البداية واستخدم استجابة اصطناعية تتحكّم بوقت اكتمال كل محاولة، بدل انتظار رقم ثابت من الثواني. أخّر <bdi dir="ltr">A</bdi>، ألغِه، ابدأ <bdi dir="ltr">B</bdi>، وأفرج عن الردين بكل ترتيب على حدة. سجّل معرّف المحاولة، حالة زر التجهيز، وعدد طلبات التنزيل المرتبطة بكل محاولة بعد كل حدث. إذا جرّبت الإلغاء فقط قبل وصول أي رد، الحالتان لسه لم تُنفّذا.</p>
        <p>الإلغاء في الواجهة لا يثبت إن المعالجة بالخادم توقّفت، ولا يعني حذف ملف سبق تنزيله. هاي خطة اختبار ونتائج افتراضية للشرح، مش نتيجة تشغيل لمشروعك.</p>
        <CancelRetryComparison />
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>وثّق ترتيب الإلغاء والإعادة في قالب الاختبار</a>
        {related("/learn/production/16#draft-case-cancelled",'قارن مع رد اقتراح الذكاء بعد الإلغاء',`${styles.secondary} mt-2`)}
        <BackToQaExamples id={QA_CANCEL_RETRY_ID} />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-test-order" className={styles.jumpTarget}>اختبار الأرشفة نجح في المجموعة وفشل لحاله. ليش؟</summary>
        <p><strong>مثال افتراضي:</strong> في مجموعة اختبارات الواجبات، اختبار الإضافة خلّى واجبًا تجريبيًا بالقاعدة. اختبار الأرشفة فتح الواجب نفسه بعده ونجح. لما شغّلنا اختبار الأرشفة لحاله في قاعدة اختبار نظيفة، الواجب المطلوب ما كان موجودًا؛ ما وصلنا لخطوة الأرشفة أصلًا.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت، وشو ما ثبت؟</dt><dd>الأرشفة اشتغلت مع بيانات خلّفها اختبار قبله في المثال. التشغيل المنفرد تعثّر في التجهيز، وما أثبت إن زر الأرشفة معطّل. وثّق النتيجتين وآخر خطوة وصلت إلها.</dd></div>
          <div><dt>كيف تعزل الحالة؟</dt><dd>جهّز للأرشفة واجبًا اصطناعيًا بمعرّف خاص بالحالة داخل بيئة معزولة، وتحقّق إنه موجود قبل البدء. بعدها نفّذ الأرشفة واقرأ نفس السجل لتتأكد من حالته. أعد الفحص منفردًا وضمن المجموعة، من دون الاعتماد على ترتيبها أو مسح بيانات حقيقية.</dd></div>
          <div><dt>وإذا كنت بتفحص الإضافة ثم الأرشفة؟</dt><dd>خليها رحلة واحدة معلنة بخطوتين؛ تحقّق من نجاح الإضافة قبل استخدام معرّف الواجب في الأرشفة. هذا غير اعتماد حالة أرشفة مستقلة على بقايا اختبار ثاني.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-parallel-fixture">
          <h3 id="qa-proof-parallel-fixture">كل اختبار نجح لحاله، بس لما اشتغلوا مع بعض تداخلت النتيجة</h3>
          <p><strong>مثال افتراضي منفصل:</strong> فحصان غير مرتبطين استخدما نفس الواجب الاصطناعي <bdi dir="ltr"><code>QA-17</code></bdi>. الأول غيّر العنوان إلى «ملخّص الشبكات»، والثاني إلى «تمرين البرمجة». كل واحد نجح لحاله على نسخة اختبار نظيفة. في التشغيل المتزامن، قرأ الأول «تمرين البرمجة» بدل العنوان اللي توقّعه لنفس السجل.</p>
          <p><strong>شو تسجّل؟</strong> فشل شرط العنوان في التشغيل المتزامن. سجّل المعرّف المشترك وترتيب الكتابة والقراءة إذا كان ظاهرًا في الأثر. المشاركة بتخلي النتيجة غير كافية للحكم على فحص حفظ مستقل؛ ما منغيّر الفشل لنجاح، ولا منعلن إن الحفظ معطّل بكل الحالات.</p>
          <p><strong>كيف تراجع؟</strong> أعطِ كل اختبار مستقل سجلًا اصطناعيًا مختلفًا في بيئة الاختبار وأعد التشغيل المنفرد والمتزامن. إذا بدك تفحص تعديل شخصين لنفس السجل، اكتب حالة تزامن مقصودة وحدّد أي نتيجة متوقَّعة قبل التشغيل. نجاح الفحصين بالتتابع ما بيغطيها. الإعادة المقترحة لم تُنفّذ في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-parallel-total">
          <h3 id="qa-proof-parallel-total">كل اختبار إله سجل خاص. ليش عدّاد القائمة تغيّر باثنين؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> فحصان للإضافة اشتغلوا على قائمة اختبار مشتركة. كل واحد أضاف واجبًا بمعرّف مختلف، وقراءة السجلين أكّدت العنوانين. الفحص الأول توقّع زيادة العدد العام بواحد، لكنه قرأ زيادة باثنين بعد اكتمال الإضافتين.</p>
          <p>سجّل إن قراءة السجلين طابقت، وإن شرط الزيادة بواحد خالف العدد المرصود. المعرّفات المختلفة منعت تعديل نفس السجل، لكنها ما عزلت العدّاد العام. لا تستنتج إن الإضافة الأولى تكرّرت لمجرّد زيادة العدد باثنين.</p>
          <p>إذا بدك تفحص حفظ واجب واحد، اقرأ معرّفه وقيمه ضمن بيانات الحالة. وإذا المطلوب فحص العدّاد نفسه، جهّز قائمة اختبار معزولة بإضافات معروفة أو صمّم حالة تزامن تتوقّع الزيادتين. لا تحذف شرط العدّاد إذا كان جزءًا من المطلوب؛ افحصه بسياق مناسب. الإعادة المقترحة لم تُنفّذ.</p>
        </section>
        <p>هاي حالة تعليمية؛ نتائج الإعادة المقترحة تبقى «لم يُنفّذ» لحد ما تجربها بمشروعك.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق ترتيب الاختبارات</a>
        <BackToQaExamples id="qa-proof-test-order" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-list-order" className={styles.jumpTarget}>كل الواجبات موجودة. هل ترتيب عرضها صحيح؟</summary>
        <p><strong>مثال افتراضي:</strong> معيار القبول إن قائمة الواجبات تبدأ بأقرب موعد. جهّز الفريق ثلاثة واجبات اصطناعية بمواعيد مختلفة: <bdi dir="ltr"><code>Q-20</code></bdi> يوم ١٠ يونيو، <bdi dir="ltr"><code>Q-10</code></bdi> يوم ١٢ يونيو، و<bdi dir="ltr"><code>Q-30</code></bdi> يوم ١٥ يونيو.</p>
        <dl className={styles.concepts}>
          <div><dt>ترتيب العرض المتوقع</dt><dd><bdi dir="ltr"><code>Q-20 → Q-10 → Q-30</code></bdi></dd></div>
          <div><dt>الترتيب الذي ظهر</dt><dd><bdi dir="ltr"><code>Q-10 → Q-20 → Q-30</code></bdi></dd></div>
          <div><dt>نتيجتان مختلفتان</dt><dd>وجود السجلات الثلاثة طابق؛ ترتيب العرض فشل. إذا رتّب الاختبار القائمتين حسب المعرّف قبل المقارنة، بيمحي الفرق وبيفحص المجموعة فقط، مش ترتيب اللي شافه الطالب.</dd></div>
        </dl>
        <p><strong>كيف تعيد الفحص؟</strong> ثبّت خيار الفرز والفلتر مسبقًا. سجّل التسلسل اللي ظهر قبل أي ترتيب إضافي داخل الاختبار، وقارنه بالمتوقع. مثالنا يفحص ترتيب العرض فقط؛ ما فحص مصدر الفرز، ولا حالة واجبين لهما نفس الموعد. إذا ترتيب الصفوف مش شرطًا في مشروعك، لا تعتبر اختلاف الترتيب فشلًا من عندك.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-sort-tie">
          <h3 id="qa-proof-sort-tie">وإذا واجبان إلهم نفس الموعد؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الواجبان <bdi dir="ltr"><code>T-A</code></bdi> و<bdi dir="ltr"><code>T-B</code></bdi> موعدهما ١٠ يونيو، و<bdi dir="ltr"><code>T-C</code></bdi> موعده ١٥ يونيو. الاختبار توقّع <bdi dir="ltr"><code>T-A → T-B → T-C</code></bdi>، لكن الشاشة عرضت <bdi dir="ltr"><code>T-B → T-A → T-C</code></bdi>.</p>
          <p><strong>إذا القاعدة بس «الأقرب أولًا»:</strong> ترتيب المواعيد طابق. فشل المقارنة الحرفية كشف فرقًا بين الاختبار والشاشة، مش مخالفة لقاعدة المواعيد. طريقة ترتيب المتساويين غير محدّدة؛ سجّلها كسؤال مفتوح إذا ترتيبهم بيفرق للمستخدم.</p>
          <p><strong>إذا القاعدة كمان تنصّ «عند التساوي، الأقدم إنشاءً أولًا»:</strong> لو بيانات المثال بتثبت إن <bdi dir="ltr"><code>T-A</code></bdi> أقدم من <bdi dir="ltr"><code>T-B</code></bdi>، سجّل حكمين منفصلين: ترتيب المواعيد طابق، وترتيب المتساويين فشل. سجّل مصدر القاعدة والنتيجتين بدل ما تعتمد على ترتيب واحد اخترعه الاختبار.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby={QA_SORT_STABILITY_ID}>
          <h3 id={QA_SORT_STABILITY_ID} tabIndex={-1} className={styles.jumpTarget}>ما حدّدنا مين أولًا، بس اتفقنا إن الترتيب ما يتغيّر بعد التحديث</h3>
          <p><strong>مثال افتراضي مستقل:</strong> للواجبين نفس الموعد. ممكن يبدأ العرض بأي واحد، لكن الشرط يطلب نفس الترتيب بعد إعادة تحميل القائمة إذا ما تغيّرت البيانات أو الفلتر أو الفرز. العرض الأول كان <bdi dir="ltr"><code>R-X → R-Y</code></bdi>، وبعد التحديث صار <bdi dir="ltr"><code>R-Y → R-X</code></bdi> ببيانات الاختبار نفسها.</p>
          <p><strong>شو الحكم؟</strong> ما في مخالفة لترتيب المواعيد. ثبات الترتيب بعد التحديث فشل، حتى لو ما حددنا أي واجب لازم يظهر أول مرة. المقارنة مع العرض الأول تختبر الثبات فقط؛ ما بتثبت إن الترتيب الأول هو الصحيح حسب قاعدة ثانية.</p>
          <p>إذا شرط الثبات مش متفق عليه، سجّل التبدّل كملاحظة بدل ما تعتبره فشلًا. وإذا تغيّرت البيانات بين العرضين أو ما تحققت إنها نفسها، سجّل إن فحص الثبات ما اكتمل. هذا مثال توثيق، مش فحصًا شغّلناه على مشروعك.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لقالب توثيق ثبات الترتيب</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-sort-direction">
          <h3 id="qa-proof-sort-direction">زر الفرز صار «الأبعد أولًا». هل الصفوف تبدّلت؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> القائمة فيها الواجبان <bdi dir="ltr"><code>S-R1</code></bdi> بتاريخ ١٠ يونيو و<bdi dir="ltr"><code>S-R2</code></bdi> بتاريخ ١٥ يونيو. خيار «الأقرب أولًا» أظهر <bdi dir="ltr"><code>S-R1 → S-R2</code></bdi>. بعد اختيار «الأبعد أولًا»، تغيّرت تسمية الزر، لكن بعد اكتمال تحديث القائمة ظل ترتيب الصفوف نفسه بدل <bdi dir="ltr"><code>S-R2 → S-R1</code></bdi>.</p>
          <p><strong>شو تسجّل؟</strong> ترتيب «الأقرب أولًا» طابق. تسمية «الأبعد أولًا» ظهرت، بس ترتيب الصفوف بهذا الاتجاه فشل. تغيّر الزر نتيجة ظاهرة لوحدها، مش دليل إن البيانات تغيّر ترتيبها. لا تستنتج من وين صار الخلل أو إن التفضيل حُفظ بعد إعادة التحميل؛ هاد فحص منفصل لم يُنفّذ.</p>
          <p>في مشروعك استخدم موعدين مختلفين ونفس الفلتر، وانتظر علامة اكتمال التحديث اللي اتفقتم عليها بدل مهلة عشوائية. سجّل التسمية وتسلسل المعرّفات بعد كل اختيار. إذا ما قدرت تتحقّق من اكتمال التحديث، اكتب وين توقّفت بدل ما تحكم على ترتيب نهائي ما شفته.</p>
        </section>
        <p>هاي نتائج افتراضية للتوضيح، مش اختبارًا شغّلناه على مشروعك.</p>
        <section className={styles.traceTakeaways} aria-labelledby={QA_SORT_LATE_RESULT_ID}>
          <h3 id={QA_SORT_LATE_RESULT_ID} tabIndex={-1} className={styles.jumpTarget}>تغيّر الفرز صح، وبعدين وصل رد الخيار الأول</h3>
          <p><strong>مثال افتراضي مستقل:</strong> أرسل الطالب «الأقرب أولًا»، وبعدها اختار «الأبعد أولًا» قبل وصول الرد الأول. ردّ «الأبعد» وصل أول وعرض <bdi dir="ltr"><code>L-B → L-A</code></bdi> كما هو متوقّع. بعدها وصل الرد الأقدم بنجاح وبنفس السجلين، لكن بترتيب <bdi dir="ltr"><code>L-A → L-B</code></bdi>.</p>
          <p><strong>شو لازم يضل ظاهر؟</strong> تسمية «الأبعد أولًا» والصفوف <bdi dir="ltr"><code>L-B → L-A</code></bdi> بعد الردّين. لو رجعت الصفوف للترتيب الأول مع بقاء التسمية، يفشل شرط مطابقة الصفوف للخيار الحالي حتى لو ظل العدد اثنين.</p>
          <p><strong>كيف تفحصها؟</strong> في اختبار واجهة ببيانات اصطناعية، تحكّم بترتيب الردّين وسجّل التسمية ومعرّفات الصفوف بعد كل ردّ. الفحص اللي انتهى بعد أول رد واصل ما غطّى الرد المتأخّر. سجّل هذا كفحص لترتيب العرض، مش دليلًا على تخزين تفضيل الفرز؛ التخزين لم يُفحص في المثال.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} no-print mt-2`}>افتح قالب تسجيل ترتيب الردّين</a>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق ترتيب القائمة</a>
        <BackToQaExamples id="qa-proof-list-order" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-two-view-window" className={styles.jumpTarget}>القائمتان تحدّثتا قبل المهلة. هل ظلّتا تعرضان الإصدار الصحيح؟</summary>
        <p><strong>مثال افتراضي مستقل من BorrowHub:</strong> قائمة الطالب وقائمة المسؤول تعرضان الكاميرا التدريبية <bdi dir="ltr"><code>CAM-T1</code></bdi> بالإصدار 1 «متاحة». عند قبول حجزها في مصدر الاختبار (الزمن 0)، صار الإصدار 2 «محجوزة». اتفق الفريق على شرطين مختلفين قبل الاختبار: وصول الإصدار 2 لكل قائمة خلال 6 ثوانٍ، وعدم الرجوع لإصدار أقدم أثناء نافذة الرصد التي تنتهي عند 10 ثوانٍ. إذا وصل إصدار أحدث معتمد، لازم يظهر وفق شرط التحديث نفسه.</p>
        <dl className={styles.concepts}>
          <div><dt>+2 ث و+4 ث: أول ظهور صحيح</dt><dd>قائمة الطالب عرضت 2 «محجوزة» عند +2 ث، وقائمة المسؤول عرضت 2 عند +4 ث. عند +6 ث، القائمتان تعرضان 2؛ شرط مهلة التحديث نجح في المثال.</dd></div>
          <div><dt>+8 ث: إصدار قديم وصل للمسؤول</dt><dd>وصل رد الإصدار 1 المتأخر لقائمة المسؤول فصارت «متاحة» بينما قائمة الطالب بقيت «محجوزة». عند +10 ث، الأولى تعرض 2 والثانية 1. شرط عدم الرجوع فشل رغم نجاح المهلة. فحص ينتهي عند +6 ث ما بفحص هالحدث.</dd></div>
          <div><dt>حالة ضابطة منفصلة: إصدار أحدث مسموح</dt><dd>أعد الحالة من البداية. بعد عرض 2 في القائمتين، أفرج عن الرد 1 المتأخر وتحقّق أن كل قائمة بقيت على 2. بعدها أرسل تحديثًا معتمدًا مستقلًا بالإصدار 3 «متاحة» عند إلغاء الحجز في مصدر الاختبار. التوقّع: تعرض القائمتان 3 ضمن 6 ثوانٍ من قبول التحديث الجديد. الهدف رفض الأقدم، مش تجميد العرض على 2. نتيجة تشغيل الحالة الضابطة لم تُنفّذ.</dd></div>
        </dl>
        <p><strong>كيف تفحص بمشروعك؟</strong> حدّد معرّف السجل وإصداره ومصدر قبول كل تحديث. استخدم بيانات اصطناعية مع ترتيب وصول متحكَّم فيه، وسجّل الوقت والإصدار والحالة في كل واجهة بعد كل حدث. سجّل حكم المهلة لكل واجهة وحكم عدم الرجوع خلال النافذة كل واحد لحاله. إذا ما وصل الرد المتأخر أو ما كان في رصد لإحدى القائمتين، لا تعتبر شرط عدم الرجوع ناجحًا. نافذة محدودة لا تثبت الثبات للأبد ولا تثبت أن الحجز حُفظ فعليًا؛ هذا تصميم اختبار ونتائج افتراضية، مش تشغيل لمشروعك.</p>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق مهلة الواجهات والإصدار المتأخر</a>
        <BackToQaExamples id="qa-proof-two-view-window" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="qa-proof-paged-list" className={styles.jumpTarget}>العداد بيقول ثلاثة. هل فحصنا كل صفحات القائمة؟</summary>
        <p><strong>مثال افتراضي:</strong> ثبّت الفريق بيانات اصطناعية من ثلاثة واجبات لنفس الفلتر، وعرض واجبين بالصفحة. معيار القبول: كل واجب يظهر مرة واحدة عبر الصفحتين. الصفحة الأولى عرضت <bdi dir="ltr"><code>PAGE-A</code></bdi> و<bdi dir="ltr"><code>PAGE-B</code></bdi>، والعداد قال «٣ واجبات»، بس الاختبار ما ضغط «التالي».</p>
        <dl className={styles.concepts}>
          <div><dt>شو سجّلنا أول مرة؟</dt><dd>الصفحة الأولى والعدد المعروض طابقا. عرض <bdi dir="ltr"><code>PAGE-C</code></bdi> والانتقال للصفحة الثانية لم يُفحصا. العداد مش قراءة للصفوف اللي ما فتحتها.</dd></div>
          <div><dt>ولو الصفحة الثانية كرّرت سجلًا؟</dt><dd>في تشغيل افتراضي منفصل، «التالي» فتح الصفحة الثانية وعرض <bdi dir="ltr"><code>PAGE-B</code></bdi> بدل <bdi dir="ltr"><code>PAGE-C</code></bdi>. صار في ثلاثة صفوف إجمالًا، بس فيه معرّف مكرّر ومعرّف غايب عن العرض. فشل معيار الظهور مرة واحدة، بدون ما نستنتج إن الواجب انحذف من التخزين.</dd></div>
          <div><dt>شو تسجّل في مشروعك؟</dt><dd>ثبّت الفلتر وحجم الصفحة وبيانات البداية، وقارن معرّفات كل صفحة بمصدر مستقل للمتوقّع. سجّل أي صفحات فتحتها، وأي صفحة أو انتقال لم تفحصه. ما تغيّر بيانات البداية بين الصفحات إذا كنت تتحقّق من قائمة ثابتة.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-paged-list-changes">
          <h3 id="qa-proof-paged-list-changes">طيب لو انضاف واجب بين الصفحتين؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> الصفحة بتعرض واجبين، والأحدث أولًا. أول طلب عرض <bdi dir="ltr"><code>PAGE-A → PAGE-B</code></bdi>. بعدها انضاف <bdi dir="ltr"><code>PAGE-X</code></bdi> وصار الترتيب الحالي <bdi dir="ltr"><code>PAGE-X → PAGE-A → PAGE-B → PAGE-C</code></bdi>. إذا «التالي» قرأ الصف الثالث والرابع من القائمة الحالية، راح يعرض <bdi dir="ltr"><code>PAGE-B → PAGE-C</code></bdi>. الطالب شاف <bdi dir="ltr"><code>PAGE-B</code></bdi> مرتين، مع إنه موجود مرة واحدة ببيانات المثال.</p>
          <p>إذا المتطلّب إن التنقّل يكمّل من لقطة ثابتة، فالمتوقّع من الصفحة الثانية هو <bdi dir="ltr"><code>PAGE-C</code></bdi> وحده؛ الظهور المكرّر يخالف الشرط. وإذا المتطلّب بس عرض الصفحة حسب القائمة الحالية، فقارنها بالترتيب وقت طلبها. لو المتطلّب ما حسم شو يصير عند التغيير، دوّن التكرار كمشاهدة واترك حكم الرحلة معلّقًا.</p>
          <p>في مشروعك افصل فحص القائمة الثابتة عن فحص الإضافة أثناء التنقّل. ثبّت الفلتر والفرز وحجم الصفحة، وسجّل توقيت الإضافة بالنسبة للطلبين ومعرّفات الصفوف في كل صفحة. التكرار وحده ما بيثبت سببًا ولا وجود صفّين في التخزين.</p>
        </section>
        <p>النتائج أعلاه تعليمية. اختبار مشروعك يظل «لم يُنفّذ» لحد ما تجرّبه.</p>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-last-page-archived">
          <h3 id="qa-proof-last-page-archived">أرشفنا آخر صف بالصفحة الثانية. هل كل القائمة صارت فاضية؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> قائمة الواجبات النشطة تعرض صفّين بكل صفحة. كانت الصفحة الأولى فيها <bdi dir="ltr"><code>PAGE-D</code></bdi> و<bdi dir="ltr"><code>PAGE-E</code></bdi>، والثانية فيها <bdi dir="ltr"><code>PAGE-F</code></bdi> لحاله. بعد أرشفة الأخير، قراءة الخدمة أكّدت أرشفته، والفلتر نفسه بقي إله نتيجتان نشطتان.</p>
          <p>قاعدة المثال ترجع المستخدم لآخر صفحة موجودة عند اختفاء الصفحة الحالية. إذا بقيت الشاشة على «صفحة ٢» وقالت «لا توجد واجبات»، تسجّل نتيجتين: الأرشفة نجحت، لكن التنقّل بعد الأرشفة فشل. فراغ صفحة غير موجودة ما يعني إن الفلتر نفسه ما إله نتائج.</p>
          <p>افحص رقم الصفحة والفلتر ومعرّفات الصفّين بعد الرجوع. وقارنها بحالة منفصلة ما بيبقى فيها أي واجب نشط، حتى ما تتعامل الواجهة مع الحالتين بنفس الرسالة. هاد فحص مقترح ببيانات اصطناعية، وما شغّلناه في المثال.</p>
          <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الصفحة بعد الأرشفة</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="qa-proof-bulk-selection-identity">
          <h3 id="qa-proof-bulk-selection-identity" tabIndex={-1} className={styles.jumpTarget}>المعاينة والرد بيقولوا بندين. هل أرشفنا البندين المقصودين؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> ثلاثة واجبات اصطناعية نشطة: <bdi dir="ltr"><code>SEL-A, SEL-B, SEL-C</code></bdi>. الطالب حدّد A وB، وبعد تبديل الفلتر صار B مخفيًا، وحدّد C. عقد المثال يسمح ببقاء التحديد المخفي في المسودة، لكن الأرشفة الجماعية تخصّ المحدّد المرئي اللي وافق عليه الطالب فقط؛ لا تعمّم هاي السياسة إذا عقد مشروعك مختلف.</p>
          <dl className={styles.concepts}>
            <div><dt>المعاينة المؤكَّدة</dt><dd><bdi dir="ltr"><code>SEL-A, SEL-C</code></bdi> — بندان مرئيان. B خارج نطاق التأكيد.</dd></div>
            <div><dt>الطلب اللي وصل للخدمة في المثال</dt><dd><bdi dir="ltr"><code>SEL-A, SEL-B</code></bdi> — بندان أيضًا، لكن المعرّفات خالفت المعاينة. ردّ الخدمة أعلن أرشفة بندين.</dd></div>
            <div><dt>قراءة الحالات المستقلة في المثال</dt><dd>A وB مؤرشفان، وC بقي نشطًا. شرط العدد طابق، لكن شرط هوية العناصر المؤكّدة فشل: بند غير مقصود تغيّر، وبند مقصود ما تغيّر. غياب B من الفلتر مش دليل على بقاء حالته.</dd></div>
          </dl>
          <p><strong>كيف تفحصها بمشروعك؟</strong> ثبّت هويات وحالات البداية الثلاث في بيئة اختبار معزولة. افحص المعاينة، وما أُرسل بعد التأكيد الصريح، ثم اقرأ حالة كل معرّف، بما فيه B خارج الفلتر. إذا تغيّر التحديد أو الفلتر بعد المعاينة، لازم تتّبع قاعدة إعادة المراجعة المعتمدة قبل الإجراء؛ اختبرها في حالة منفصلة. اختبار واجهة بردّ تمثيلي يمكن يفحص المعرّفات المرسلة لكنه لا يثبت تغيّر الحالة في قاعدة البيانات. لم نُنفّذ أرشفة أو قراءة حقيقية في هذا المثال.</p>
          <div className={styles.evidenceSheetActions}>
            {related("/learn/frontend-incremental-implementation#frontend-visible-selection-proof",'جرّب معاينة نطاق التحديد المرئي في الدرس الأساسي',styles.secondary)}
            <a href="#qa-evidence-blank" className={styles.secondary}>وثّق هويات المعاينة والطلب والقراءة في القالب الفارغ</a>
          </div>
        </section>
        <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب تسجيل نطاق صفحات القائمة</a>
        <BackToQaExamples id="qa-proof-paged-list" />
      </details>
    </section>
  );
}
