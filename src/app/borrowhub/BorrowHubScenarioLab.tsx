'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { CopyPageLink } from '@/src/components/CopyPageLink';
import { CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { rules } from './caseStudy';
import { BORROWHUB_ACCEPTANCE_PACK_FILENAME, scenarioAcceptanceDraft, scenarioAcceptancePack } from './scenarioDraft';
import { ACCEPTANCE_SCENARIOS, borrowHubCaseId, borrowHubRuleId, reviewScenario, type BorrowHubScenario } from './scenarioLab';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';
const caseIndexLinkId = (scenarioId: BorrowHubScenario['id']) => `borrowhub-index-${scenarioId}`;

function ScenarioAcceptanceEvidence({ scenario }: { scenario: BorrowHubScenario }) {
  return <div className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
    <h4 className="font-black">من القاعدة إلى اختبار قبول</h4>
    <ul className="mt-1 space-y-1 text-[var(--text-muted)]">
      {scenario.ruleNumbers.map((number) => <li key={number}>
        <a href={`#${borrowHubRuleId(number)}`} className={`inline-flex min-h-[44px] items-center rounded-md pe-2 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>القاعدة {number}</a> {rules[number - 1]}
      </li>)}
    </ul>
    <dl className="mt-2 space-y-1 text-[var(--text-muted)]">
      <div><dt className="inline font-bold text-[var(--text-main)]">بفرض أن: </dt><dd className="inline">{scenario.testCase.given}</dd></div>
      <div><dt className="inline font-bold text-[var(--text-main)]">عندما: </dt><dd className="inline">{scenario.testCase.when}</dd></div>
      <div><dt className="inline font-bold text-[var(--text-main)]">المتوقع: </dt><dd className="inline">{scenario.testCase.then}</dd></div>
    </dl>
    {scenario.id === 'pickup-start-unknown' && <aside aria-label="كيف توثّق بداية مهلة الاستلام" className="mt-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-[var(--text-muted)]">
      <p><strong>في سجل القرارات:</strong> اكتب «هل الـ48 ساعة بتبدأ من إرسال الطلب أو من موافقة المسؤول؟» تحت «سؤال مفتوح»، وحدّد مين بحسمه. لا تسجّل أي وقت على إنه معتمد.</p>
      <p className="mt-1"><strong>في سجل الاختبار:</strong> إذا ما شغّلت الحالة، اكتب «لم يُنفّذ» واذكر إن تعريف بداية المهلة مش محسوم. اختيارك هون أو حساب الساعات مش نتيجة تشغيل.</p>
      <a href="/templates#starter-decisions-log" className={`mt-1 inline-flex min-h-[44px] items-center rounded-md pe-2 font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح مسودة سجل القرارات الفارغة</a>
    </aside>}
  </div>;
}

function ScenarioDraft({ scenario, interactive, initiallyOpen = false }: { scenario: BorrowHubScenario; interactive: boolean; initiallyOpen?: boolean }) {
  const draft = scenarioAcceptanceDraft(scenario);
  const id = `${scenario.id}-${interactive ? 'interactive' : 'reading'}-draft`;
  const filename = `borrowhub-${scenario.id}-acceptance.md`;
  return <details data-acceptance-draft="" suppressHydrationWarning open={initiallyOpen || undefined} className="mt-2 rounded-xl border border-[var(--border-color)] px-3">
    <summary aria-label={`افتح مسودة اختبار القبول: ${scenario.title}`} className={`min-h-[44px] cursor-pointer py-2 text-sm font-bold text-[var(--primary)] ${focusRing}`}>افتح مسودة اختبار القبول</summary>
    <p className="text-sm leading-7 text-[var(--text-muted)]">عدّلها لمشروعك، واترك النتيجة الفعلية فارغة إلى أن تنفّذ الاختبار.</p>
    <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">اسم ملف التنزيل: <bdi dir="ltr" className="font-mono [overflow-wrap:anywhere]">{filename}</bdi></p>
    <label htmlFor={id} className="mt-2 block text-xs font-bold">نص مسودة اختبار القبول<span className="sr-only">: {scenario.title}</span></label>
    <textarea id={id} rows={7} readOnly defaultValue={draft} dir="auto"
      className={`my-2 block w-full resize-y rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-7 ${focusRing}`} />
    <div className="mb-3 flex flex-wrap gap-2">
      {interactive && <CopyTextWithFallback kind="draft" text={draft} contextLabel={scenario.title} />}
      <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(draft)}`} download={filename}
        className={`inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>
        نزّل مسودة الاختبار (Markdown)<span className="sr-only">: {scenario.title}</span>
      </a>
    </div>
  </details>;
}

const scenarioLessons: Partial<Record<BorrowHubScenario['id'], { href: string; label: string }>> = {
  'confirmed-handover': { href: '/learn/state-diagram#state-guard-handover-title', label: 'في درس مخطط الحالات: شو شرط الانتقال بعد الموافقة؟' },
  'damaged-return': { href: '/learn/state-diagram#state-return-inventory-proof', label: 'في درس مخطط الحالات: كيف نفصل الإرجاع عن توافر القطعة؟' },
  'repeated-return-confirmation': { href: '/learn/state-diagram#state-transition-local-lab', label: 'في درس مخطط الحالات: افحص تاريخ الانتقالات وليس الحالة النهائية فقط' },
  'handover-role-enforcement': { href: '/learn/full-stack-journey-testing#test-rejection-snapshot-proof', label: 'في درس الاختبار: تحقق من السجل عند الرفض، مش الرسالة وحدها' },
};

function ScenarioCard({ scenario, position, ready }: { scenario: BorrowHubScenario; position: number; ready: boolean }) {
  const [selected, setSelected] = useState('');
  const [checked, setChecked] = useState(false);
  const [reading, setReading] = useState(true);
  const readingAnswer = useRef<HTMLDetailsElement>(null);
  const lastReading = useRef({ answer: false, draft: false });
  const firstChoice = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!ready) return;
    const answer = readingAnswer.current;
    // A keyboard reader may open or focus the native answer while scripts load.
    if (!answer?.open && !answer?.contains(document.activeElement)) setReading(false);
  }, [ready]);
  const review = checked ? reviewScenario(scenario, selected) : null;
  const statusId = `${scenario.id}-feedback`;
  const publicCasePath = '/borrowhub#' + borrowHubCaseId(scenario.id);
  const lesson = scenarioLessons[scenario.id];
  const expected = scenario.choices.find(choice => choice.id === scenario.expected);

  return <article aria-labelledby={borrowHubCaseId(scenario.id)} className="min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
    <span className="text-xs font-bold text-[var(--primary)]">حالة {position}</span>
    <h3 id={borrowHubCaseId(scenario.id)} tabIndex={-1} className={`mt-1 scroll-mt-28 text-lg font-black ${focusRing}`}>{scenario.title}</h3>
    <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{scenario.setup}</p>
    {ready && <button type="button" aria-label={`وضع القراءة: ${scenario.title}`} aria-pressed={reading} onKeyDown={(event) => {
      // Reading mode should change once per deliberate press, not once per repeat.
      if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing &&
          !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey) event.preventDefault();
    }} onClick={() => {
      if (reading) {
        const answer = readingAnswer.current;
        lastReading.current = {
          answer: Boolean(answer?.open),
          draft: Boolean(answer?.querySelector<HTMLDetailsElement>('details[data-acceptance-draft]')?.open),
        };
      }
      setReading(!reading);
    }}
      className={`mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>وضع القراءة</button>}
    {reading && <>
      <p className="mt-3 text-sm font-bold">{scenario.question}</p>
      <details ref={readingAnswer} suppressHydrationWarning open={lastReading.current.answer || undefined} className="mt-2">
        <summary aria-label={`اقرأ الحل واختبار القبول: ${scenario.title}`} className={`min-h-[44px] cursor-pointer py-2 text-sm font-bold text-[var(--primary)] ${focusRing}`}>اقرأ الحل واختبار القبول</summary>
        <p className="text-sm leading-7"><strong>{expected?.label}</strong> {expected?.explanation}</p>
        <ScenarioAcceptanceEvidence scenario={scenario} />
        <ScenarioDraft scenario={scenario} interactive={false} initiallyOpen={lastReading.current.draft} />
      </details>
    </>}
    {ready && !reading && <>
      <fieldset aria-describedby={statusId} className="mt-4 min-w-0">
        <legend className="text-sm font-bold">{scenario.question}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {scenario.choices.map((choice, index) => (
            <label key={choice.id} className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm leading-6 has-[:checked]:border-[var(--primary)] has-[:checked]:bg-[var(--bg-card-subtle)]">
              <input ref={index === 0 ? firstChoice : undefined} type="radio" name={scenario.id} value={choice.id} checked={selected === choice.id} onChange={() => { setSelected(choice.id); setChecked(false); }} className={`h-5 w-5 shrink-0 accent-[var(--primary)] ${focusRing}`} />
              <span>{choice.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" aria-label={`راجع اختياري: ${scenario.title}`} disabled={!selected} onClick={() => setChecked(true)} className={`inline-flex min-h-[44px] items-center rounded-xl bg-[var(--action-bg)] px-4 py-2 text-sm font-bold text-[var(--action-text)] hover:bg-[var(--action-bg-hover)] disabled:cursor-not-allowed disabled:opacity-60 ${focusRing}`}>
          راجع اختياري
        </button>
        {selected && <button type="button" aria-label={`امسح اختياري في هاي الحالة: ${scenario.title}`} aria-describedby={borrowHubCaseId(scenario.id)} onClick={() => {
          setSelected('');
          setChecked(false);
          firstChoice.current?.focus({ preventScroll: true });
          firstChoice.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
        }} className={`inline-flex min-h-[44px] items-center rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] ${focusRing}`}>
          امسح اختياري في هاي الحالة
        </button>}
      </div>

      <div id={statusId} aria-live="polite" aria-atomic="true">
        {review && <p className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-7">
          <strong>{review.matches ? 'اختيارك يطابق القاعدة.' : 'هنا في شرط لازم تراجعه.'}</strong> {review.explanation}
        </p>}
      </div>

      {review && <>
        <ScenarioAcceptanceEvidence scenario={scenario} />
        <ScenarioDraft scenario={scenario} interactive />
      </>}
    </>}
    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
      {ready
        ? <CopyPageLink shareTextClipboard path={publicCasePath} label="رابط الحالة" buttonClass={`inline-flex min-h-[44px] items-center gap-2 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`} />
        : <a href={publicCasePath} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح رابط الحالة للمشاركة</a>}
      {/* A precise lesson fragment must survive reconnect and router prefetch fallback. */}
      {lesson && <a href={lesson.href} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>{lesson.label}</a>}
      <a href={`#${caseIndexLinkId(scenario.id)}`} className={`inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>ارجع لموضع هاي الحالة في الفهرس</a>
    </div>
  </article>;
}

export default function BorrowHubScenarioLab() {
  const [ready, setReady] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    setReady(true);
    const hash = '#borrowhub-scenario-lab';
    const entry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (location.hash !== hash || entry?.type !== 'reload') return;

    // Reload clears the expanded feedback cards. The browser can restore an
    // old pixel offset below the lab after the shorter layout has loaded.
    let frame = 0;
    let interacted = false;
    const onIntent = () => { interacted = true; };
    const events = ['keydown', 'pointerdown', 'touchstart', 'wheel'] as const;
    for (const event of events) window.addEventListener(event, onIntent, { capture: true, passive: true });
    const align = () => {
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          const heading = headingRef.current;
          if (interacted || location.hash !== hash || !heading
            || (document.activeElement !== document.body && document.activeElement !== heading)) return;
          heading.focus({ preventScroll: true });
          heading.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
      });
    };
    if (document.readyState === 'complete') align();
    else window.addEventListener('load', align, { once: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('load', align);
      for (const event of events) window.removeEventListener(event, onIntent, true);
    };
  }, []);

  return <section aria-labelledby="borrowhub-scenario-lab" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-6">
    <span className="text-xs font-bold text-[var(--primary)]">تطبيق اختياري</span>
    <h2 id="borrowhub-scenario-lab" ref={headingRef} tabIndex={-1} className={`mt-1 scroll-mt-28 text-xl font-black ${focusRing}`}>مختبر BorrowHub: من قاعدة إلى اختبار</h2>
    <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--text-muted)]">توقّع قرار النظام في كل حالة، ثم راجع القاعدة وشوف كيف تكتب اختبارًا لها. الاختبار يصف الحالة قبل الإجراء، وما يحدث، والنتيجة التي تتوقعها. هذا تمرين ذاتي ولا تُحفظ فيه درجات أو اختيارات.</p>
    <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">رابط المشاركة بيفتح نفس الحالة عند زميلك، بدون إجابتك أو نتيجة مراجعتها.</p>
    {!ready && <p className="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7"><strong>وضع القراءة:</strong> إذا التصحيح التفاعلي مش متاح، فكّر بإجابتك، ثم افتح الحل لتقارنها بالقاعدة والنتيجة المتوقعة.</p>}
    <aside id="borrowhub-acceptance-pack" tabIndex={-1} aria-label="ملف مسودات اختبار القبول المجمّع" className="mt-3 scroll-mt-28 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <p className="text-sm font-bold">بدك كل مسودات الحالات؟</p>
      <p id="borrowhub-acceptance-pack-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{ACCEPTANCE_SCENARIOS.length} مسودة تعليمية أصلية بملف Markdown واحد؛ لا إجاباتك ولا نتائجك. إذا المتصفح أوقف التنزيلات المتعددة، نزّل هذا الملف مرة واحدة. وتقدر تختار النص من حقل أي مسودة وتنسخه بالكيبورد بدل التنزيل.</p>
      <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(scenarioAcceptancePack(ACCEPTANCE_SCENARIOS))}`} download={BORROWHUB_ACCEPTANCE_PACK_FILENAME}
        aria-describedby="borrowhub-acceptance-pack-scope" className={`mt-2 inline-flex min-h-[44px] max-w-full min-w-0 items-center rounded-lg border border-[var(--border-color)] px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] ${focusRing}`}>نزّل كل مسودات اختبار القبول (ملف واحد)</a>
      <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]"><bdi dir="ltr" className="font-mono [overflow-wrap:anywhere]">{BORROWHUB_ACCEPTANCE_PACK_FILENAME}</bdi></p>
    </aside>
    <nav aria-label="التنقل بين حالات BorrowHub" className="mt-3">
      <ul className="flex flex-wrap gap-2">
        {ACCEPTANCE_SCENARIOS.map(scenario => <li key={scenario.id}>
          <a id={caseIndexLinkId(scenario.id)} href={`#${borrowHubCaseId(scenario.id)}`} className={`inline-flex min-h-[44px] scroll-mt-28 items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>{scenario.title}</a>
        </li>)}
      </ul>
    </nav>
    <div className="mt-4 space-y-3">
      {ACCEPTANCE_SCENARIOS.map((scenario, index) => <ScenarioCard key={scenario.id} scenario={scenario} position={index + 1} ready={ready} />)}
    </div>
    <p className="mt-4 text-sm leading-7 text-[var(--text-muted)]"><strong className="text-[var(--text-main)]">جرّبها على مشروعك: </strong>خذ قاعدة من متطلباتك وغيّر مدخلًا واحدًا عند حدّها. اكتب نتيجتين مختلفتين يمكن التحقق منهما بدل الاكتفاء بعبارة «النظام يعمل».</p>
    <nav aria-label="طبّق الاختبار على مشروعك" className="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <p className="text-sm leading-7 text-[var(--text-muted)]">المسودة فوق بتوصف النتيجة المتوقّعة. لما تشغّل اختبار مشروعك، دوّن النتيجة اللي شفتها بالإصدار والبيئة اللي استخدمتها. إذا ما شغّلته، خلّي الحالة «لم يُنفّذ».</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href="/templates#starter-test-results" className={`inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>افتح مسودة نتائج الاختبارات</a>
        <Link href="/learn/full-stack-journey-testing" className={`inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 ${focusRing}`}>تابع إلى شرح اختبار الرحلة المتكاملة</Link>
      </div>
    </nav>
  </section>;
}
