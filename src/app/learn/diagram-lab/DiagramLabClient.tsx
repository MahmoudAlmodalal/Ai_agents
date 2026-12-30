'use client';

import React, { useEffect, useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import Link from 'next/link';
import { ACTIVITY_SEQUENCE_COMPARISON_ANCHOR, ACTIVITY_SEQUENCE_GUIDE_PATH, DOMAIN_CLASS_COMPARISON_ANCHOR, DOMAIN_CLASS_GUIDE_PATH, getAllDiagramLabItems, DiagramFamily, type LinkedDiagramComparison, type DiagramTopicLinks, STATE_ERD_COMPARISON_ANCHOR, STATE_ERD_GUIDE_PATH, USERFLOW_SEQUENCE_COMPARISON_ANCHOR, USERFLOW_SEQUENCE_GUIDE_PATH } from '@/src/data/diagram-lab.ts';
import { useManualTabs } from './components/useManualTabs';
import { DiagramCard } from './components/DiagramCard.tsx';
import { DiagramComparisonTable } from './components/DiagramComparisonTable.tsx';
import { DiagramSideBySide, type DiagramComparisonSelection } from './components/DiagramSideBySide.tsx';
import { DiagramChoicePractice } from './components/DiagramChoicePractice';
import styles from './comparisonFallback.module.css';
import {takeDiagramGuideReturn} from './components/diagramGuideReturn';
import {restoreResultFocus} from '@/src/lib/localNavigationReturn';
import {
  Workflow,
  Layers,
  Sparkles,
  ExternalLink,
  BookOpen,
  Filter,
  CheckCircle2,
  FileCode,
  Compass,
  ArrowRight,
  ShieldCheck,
  ChevronLeft,
} from 'lucide-react';

const cardsIndexId = 'diagram-lab-cards-index';
const diagramIndexRowId = (id: string) => `diagram-lab-index-${id}`;

export default function DiagramLabClient({ topicLinks }: { topicLinks: DiagramTopicLinks }) {
  const allItems = getAllDiagramLabItems();
  const [activeTab, setActiveTab] = useState<'cards' | 'matrix' | 'side-by-side'>('cards');
  const tabs = useManualTabs<typeof activeTab>(activeTab, setActiveTab);
  const [familyFilter, setFamilyFilter] = useState<'ALL' | DiagramFamily>('ALL');
  const [matrixFamily, setMatrixFamily] = useState<'ALL' | DiagramFamily>('ALL');
  const [requestedCard, setRequestedCard] = useState<{ id: string; initial?: boolean } | null>(null);
  const [linkedComparison, setLinkedComparison] = useState<{ preset: LinkedDiagramComparison; request: number } | null>(null);
  const [comparisonReady, setComparisonReady] = useState(false);
  const [comparisonSelection, setComparisonSelection] = useState<DiagramComparisonSelection | null>(null);
  const comparisonTarget = React.useRef<HTMLDivElement>(null);
  const [returnGuideHref,setReturnGuideHref]=useState<string|null>(null);

  useEffect(() => {
    setComparisonReady(true);
    function openLinkedTarget(initial = false) {
      const hash = window.location.hash;
      const preset = hash === `#${STATE_ERD_COMPARISON_ANCHOR}` ? 'state-vs-erd'
        : hash === `#${ACTIVITY_SEQUENCE_COMPARISON_ANCHOR}` ? 'activity-vs-sequence'
        : hash === `#${DOMAIN_CLASS_COMPARISON_ANCHOR}` ? 'domain-vs-class'
        : hash === `#${USERFLOW_SEQUENCE_COMPARISON_ANCHOR}` ? 'userflow-vs-sequence' : null;
      if (preset) {
        setComparisonSelection(null);
        setRequestedCard(null);
        setActiveTab('side-by-side');
        setLinkedComparison(previous => ({ preset, request: (previous?.request ?? 0) + 1 }));
        return;
      }
      const item = getAllDiagramLabItems().find(diagram => hash === `#diagram-${diagram.id}`);
      if (!item) {
        setRequestedCard(null);
        return;
      }
      setActiveTab('cards');
      setFamilyFilter(previous => previous === item.family ? previous : 'ALL');
      setRequestedCard({ id: `diagram-${item.id}`, initial });
    }
    function restoreGuideReturn(isBackForward:boolean){
      const previous=takeDiagramGuideReturn(isBackForward);
      if(!previous)return false;
      setRequestedCard(null);
      setLinkedComparison(null);
      setActiveTab('side-by-side');
      setComparisonSelection({first:previous.first,second:previous.second});
      setReturnGuideHref(previous.href);
      return true;
    }
    const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
    if(!restoreGuideReturn(navigation?.type==='back_forward'))openLinkedTarget(true);
    const onHashChange = () => {setReturnGuideHref(null);openLinkedTarget();};
    const onPageShow=(event:PageTransitionEvent)=>{if(event.persisted)restoreGuideReturn(true);};
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('pageshow',onPageShow);
    return ()=>{
      window.removeEventListener('hashchange',onHashChange);
      window.removeEventListener('pageshow',onPageShow);
    };
  }, []);

  useEffect(()=>{
    if(!returnGuideHref||activeTab!=='side-by-side')return;
    const frame=requestAnimationFrame(()=>{
      const link=Array.from(document.querySelectorAll<HTMLAnchorElement>('a[data-diagram-guide-return]'))
        .find(item=>item.pathname+item.hash===returnGuideHref);
      if(link)restoreResultFocus(link,document.getElementById(window.location.hash.slice(1)));
      setReturnGuideHref(null);
    });
    return ()=>cancelAnimationFrame(frame);
  },[returnGuideHref,activeTab,comparisonSelection]);

  useEffect(() => {
    if (!linkedComparison) return;
    const target = comparisonTarget.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
  }, [linkedComparison]);

  useEffect(() => {
    if (!requestedCard) return;
    const card = document.getElementById(requestedCard.id);
    if (!card) return;
    const hash = `#${requestedCard.id}`;
    if (window.location.hash !== hash) window.history.pushState(null, '', hash);
    const active = document.activeElement;
    // Native navigation can reach the card before hydration. Don't send a
    // keyboard reader back to its start once they have picked a real control.
    if (!requestedCard.initial || !active || active === card ||
        active === document.body || active === document.documentElement || active.id === 'main-content') {
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
    setRequestedCard(null);
  }, [activeTab, familyFilter, requestedCard]);

  function openPracticeDiagram(event: React.MouseEvent<HTMLAnchorElement>, diagram: 'sequence' | 'state') {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    setActiveTab('cards');
    setFamilyFilter('ALL');
    setRequestedCard({ id: `diagram-${diagram}` });
  }


  const filteredItems = allItems.filter((item) => {
    if (familyFilter === 'ALL') return true;
    return item.family === familyFilter;
  });

  return (
    <div className="diagram-lab-surface mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8" dir="rtl">
      {/* Breadcrumb Navigation */}
      <nav
        className="text-xs sm:text-sm text-[var(--text-muted)] flex items-center flex-wrap gap-2"
        aria-label="مسار الصفحة"
      >
        <Link href="/" className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-1 hover:text-[var(--brand-primary)] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          الرئيسية
        </Link>
        <span className="opacity-40">/</span>
        <Link href="/learn" className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-1 hover:text-[var(--brand-primary)] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          مسار التعلم
        </Link>
        <span className="opacity-40">/</span>
        <span aria-current="page" className="text-[var(--text-main)] font-semibold">مختبر المخططات الثمانية</span>
      </nav>

      {/* Main Header Hero */}
      <header
        data-testid="diagram-lab-hero"
        className="diagram-lab-hero rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10 shadow-xs relative overflow-hidden min-w-0 max-w-full"
      >

        <div className="relative z-10 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/40 px-3 py-1 text-xs font-bold text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
              <Workflow className="w-3.5 h-3.5" />
              <span>مختبر هندسي تفاعلي</span>
            </span>
            <span className="rounded-full border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>8 مخططات معمارية متكاملة</span>
            </span>
            <span className="rounded-full border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              Ai_agents · الموضوعات 11–20
            </span>
          </div>

          <h1 className="text-3xl font-black tracking-tight text-[var(--text-main)] sm:text-5xl break-words [overflow-wrap:anywhere] text-balance leading-tight">
            مختبر المخططات الثمانية <span dir="ltr" className="diagram-lab-english-title inline-block">(The 8 Engineering Diagrams Lab)</span>
          </h1>
          <p className="max-w-4xl text-sm sm:text-base leading-8 text-[var(--text-muted)]">
            يقارن الطالب هنا أنواع المخططات الهندسية الثمانية المعتمدة في مسار بناء مشروعه: يتعرف على السؤال المحوري لكل مخطط، وغرضه المعماري، وأسئلة القرار ومتى يختاره، ويعاين ويستنسخ مصادره الصافية، ويفتح المحرر المتخصص الصحيح، وينتقل للموضوع المنشور بالمسار.
          </p>

          <div className="flex flex-wrap gap-x-3">
            <Link href="/diagrams" className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لدليل اختيار المخطط</Link>
            <a href="#diagram-choice-title" className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ابدأ تمرين اختيار المخطط</a>
          </div>

          {/* Core Philosophy Notice */}
          <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/60 dark:border-emerald-900/80 dark:bg-emerald-950/20 p-4 sm:p-5 text-xs sm:text-sm leading-7 text-emerald-950 dark:text-emerald-200 space-y-1">
            <div className="flex items-center gap-2 font-black">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>قاعدة ذهبية: المخططات ككود نصي (Diagrams as Code) وحدود المحركات</span>
            </div>
            <p>
              نعتمد كود <strong>Mermaid.js</strong> للتصيير المباشر داخل المتصفح للمخططات المدعومة؛ بينما تُعرض صيغ <strong>PlantUML</strong> و<strong>DBML</strong> بمصدرها الصافي ومحرراتها المخصصة (PlantText و dbdiagram.io) دون محاولة تشغيلها داخل Mermaid تجنباً لتعطيل العارض.
            </p>
            <p>
              «تنزيل المصدر» يحفظ الصيغة اللي اخترتها كملف نصي، مش صورة للمخطط. إذا بدك تعدّله لاحقًا، افتح الملف بمحرر الصيغة أو ضعه ضمن ملفات مشروعك في Git.
            </p>
          </div>

          {/* Quick Metrics Strip */}
          <div className="diagram-lab-metrics grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-center">
              <span className="block text-2xl font-black text-[var(--text-main)]">8</span>
              <span className="text-xs font-bold text-[var(--text-muted)]">مخططات معمارية</span>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-center">
              <span className="block text-2xl font-black text-[var(--text-main)]">3</span>
              <span className="text-xs font-bold text-[var(--text-muted)]">عائلات رسم (Mermaid / PlantUML / DBML)</span>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-center">
              <span className="block text-2xl font-black text-[var(--text-main)]">3</span>
              <span className="text-xs font-bold text-[var(--text-muted)]">محررات حية معتمدة</span>
            </div>
            <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-center">
              <span className="block text-2xl font-black text-emerald-600">8 / 8</span>
              <span className="text-xs font-bold text-[var(--text-muted)]">مواضيع منشورة بالمسار</span>
            </div>
          </div>
        </div>
      </header>

      <DiagramChoicePractice openDiagram={openPracticeDiagram} />

      {/* View Switcher Tabs */}
      <div id={ACTIVITY_SEQUENCE_COMPARISON_ANCHOR} className="scroll-mt-28" aria-hidden="true" />
      <div id={USERFLOW_SEQUENCE_COMPARISON_ANCHOR} className="scroll-mt-28" aria-hidden="true" />
      <div id={DOMAIN_CLASS_COMPARISON_ANCHOR} className="scroll-mt-28" aria-hidden="true" />
      <div id={STATE_ERD_COMPARISON_ANCHOR} ref={comparisonTarget} tabIndex={-1} role="group" aria-label="اختيار طريقة مقارنة المخططات"
        aria-describedby={!comparisonReady ? "diagram-comparison-readiness" : undefined}
        className={`${styles.comparisonGroup} scroll-mt-28 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-color)] pb-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]`}>
        {!comparisonReady && <div className="w-full text-sm leading-7 text-[var(--text-muted)]">
          <p id="diagram-comparison-readiness">المقارنة الجانبية تحتاج JavaScript. التصفية وتبديل العرض بتشتغل بعد تحميله، والبطاقات تحت متاحة للقراءة من الآن.</p>
          <ul aria-label="تمارين المقارنة النصية" className="flex flex-wrap gap-x-4">
            {[
              [STATE_ERD_GUIDE_PATH, 'تمرين State وERD في الدليل', styles.stateErd],
              [ACTIVITY_SEQUENCE_GUIDE_PATH, 'تمرين Activity وSequence في الدليل', styles.activitySequence],
              [DOMAIN_CLASS_GUIDE_PATH, 'تمرين نموذج المجال والكلاسات في الدليل', styles.domainClass],
              [USERFLOW_SEQUENCE_GUIDE_PATH, 'تمرين تدفق المستخدم والتسلسل في الدليل', styles.userflowSequence],
            ].map(([href, label, pair]) => (
              <li key={href} className={`${styles.fallbackLink} ${pair}`}>
                <Link href={href} className="inline-flex min-h-[44px] items-center font-bold text-[var(--primary)] underline">{label}</Link>
              </li>
            ))}
          </ul>
        </div>}
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 flex-wrap" {...tabs.list} aria-label="أقسام مختبر المخططات">
          <button
            {...tabs.tab('cards')}
            disabled={!comparisonReady}
            className={`min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 px-4 py-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 border ${
              activeTab === 'cards'
                ? 'bg-[var(--brand-primary)] dark:bg-[#162c46] text-white border-[var(--brand-primary)] dark:border-[#162c46] shadow-xs'
                : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>بطاقات المخططات التفصيلية ({filteredItems.length})</span>
          </button>

          <button
            {...tabs.tab('matrix')}
            disabled={!comparisonReady}
            className={`min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 px-4 py-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 border ${
              activeTab === 'matrix'
                ? 'bg-[var(--brand-primary)] dark:bg-[#162c46] text-white border-[var(--brand-primary)] dark:border-[#162c46] shadow-xs'
                : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
            }`}
          >
            <Workflow className="w-4 h-4" />
            <span>جدول المقارنة الشاملة (Matrix)</span>
          </button>

          <button
            {...tabs.tab('side-by-side')}
            disabled={!comparisonReady}
            className={`min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 px-4 py-2 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs sm:text-sm font-bold transition-all cursor-pointer flex items-center gap-2 border ${
              activeTab === 'side-by-side'
                ? 'bg-[var(--brand-primary)] dark:bg-[#162c46] text-white border-[var(--brand-primary)] dark:border-[#162c46] shadow-xs'
                : 'bg-[var(--bg-surface)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
            }`}
          >
            <Compass className="w-4 h-4" />
            <span>المقارنة المزدوجة المباشرة (Side-by-Side)</span>
          </button>
        </div>

        {/* Filter Chips when in cards view */}
        {activeTab === 'cards' && (
          <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="تصفية المخططات حسب الصيغة">
            <span className="text-xs font-bold text-[var(--text-muted)] ml-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              <span>تصفية:</span>
            </span>
            <button
              onClick={() => setFamilyFilter('ALL')}
              disabled={!comparisonReady}
              aria-pressed={familyFilter === 'ALL'}
              className={`min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                familyFilter === 'ALL'
                  ? 'bg-[var(--brand-primary)] dark:bg-[#162c46] text-white border-[var(--brand-primary)] dark:border-[#162c46]'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
              }`}
            >
              الكل (8)
            </button>
            <button
              onClick={() => setFamilyFilter('Mermaid')}
              disabled={!comparisonReady}
              aria-pressed={familyFilter === 'Mermaid'}
              className={`min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                familyFilter === 'Mermaid'
                  ? 'bg-blue-600 dark:bg-blue-800 text-white border-blue-600 dark:border-blue-800'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
              }`}
            >
              Mermaid (6)
            </button>
            <button
              onClick={() => setFamilyFilter('PlantUML')}
              disabled={!comparisonReady}
              aria-pressed={familyFilter === 'PlantUML'}
              className={`min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                familyFilter === 'PlantUML'
                  ? 'bg-purple-600 dark:bg-purple-800 text-white border-purple-600 dark:border-purple-800'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
              }`}
            >
              PlantUML (1)
            </button>
            <button
              onClick={() => setFamilyFilter('DBML')}
              disabled={!comparisonReady}
              aria-pressed={familyFilter === 'DBML'}
              className={`min-h-[44px] disabled:cursor-not-allowed disabled:opacity-60 px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                familyFilter === 'DBML'
                  ? 'bg-emerald-600 dark:bg-emerald-800 text-white border-emerald-600 dark:border-emerald-800'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
              }`}
            >
              DBML (1)
            </button>
          </div>
        )}
      </div>

      <div className="diagram-lab-panels">
        <section {...tabs.panel('cards')} className="space-y-6">
          {activeTab === 'cards' && (
            <>
              <nav aria-labelledby={cardsIndexId} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-4">
                <h2 id={cardsIndexId} tabIndex={-1} className="scroll-mt-28 rounded-md text-base font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">فهرس بطاقات المختبر</h2>
                <p className="mt-1 text-sm leading-6 text-[var(--text-muted)]">اختَر بطاقة من العرض الحالي لتقرأ مدخلاتها وتشوف مصدر المخطط. فتح البطاقة ما بيغيّر تصفية الصيغة.</p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {filteredItems.map(item => <li key={item.id} className="min-w-0">
                    <a id={diagramIndexRowId(item.id)} href={`#diagram-${item.id}`} className="flex min-h-[44px] scroll-mt-28 items-center rounded-lg px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      <span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={item.title} /></span>
                    </a>
                  </li>)}
                </ul>
              </nav>
              <div className="grid grid-cols-1 gap-6">
                {filteredItems.map((item) => <DiagramCard key={item.id} item={item} topicInfo={topicLinks[item.id]} indexHref={`#${diagramIndexRowId(item.id)}`} />)}
              </div>
            </>
          )}
        </section>

        <section {...tabs.panel('matrix')}>
          {activeTab === 'matrix' && <DiagramComparisonTable items={allItems} topicLinks={topicLinks} familyFilter={matrixFamily} onSelectFamily={setMatrixFamily} />}
        </section>

        <section {...tabs.panel('side-by-side')}>
          {activeTab === 'side-by-side' && <DiagramSideBySide key={linkedComparison?.request ?? 0} items={allItems} topicLinks={topicLinks} initialPreset={linkedComparison?.preset} selection={comparisonSelection} onSelect={setComparisonSelection} />}
        </section>
      </div>

      {/* Bottom Educational Guidance Card */}
      <footer className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-4 shadow-xs">
        <h3 className="text-lg font-black text-[var(--text-main)] flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-emerald-600" />
          <span>توصيات مسار التعلم التسلسلي (Sequential Project Path)</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-[var(--text-muted)] leading-6">
          <div className="p-4 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] space-y-1.5">
            <strong className="text-[var(--text-main)] block font-black">1. لا تخلط بين المفاهيم والجداول</strong>
            <p>
              يسبق النموذج المفاهيمي (Domain Model) تصميم قاعدة البيانات (ERD)؛ حافظ على خلو النموذج المفاهيمي من الحقول الأجنبية (FK).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] space-y-1.5">
            <strong className="text-[var(--text-main)] block font-black">2. مدخلات كلاسات البرمجة</strong>
            <p>
              يسبق مخطط ERD ومخطط Sequence مخطط الكلاسات (Class Diagram)، لضمان توفر هيكل البيانات واستدعاءات العمليات قبل كتابة الدوال.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] space-y-1.5">
            <strong className="text-[var(--text-main)] block font-black">3. المخطط الصحيح في المحرر الصحيح</strong>
            <p>
              استخدم Mermaid Live لـ flowchart و sequence و state؛ واستخدم PlantText لـ Use Case؛ واستخدم dbdiagram.io لـ DBML.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
