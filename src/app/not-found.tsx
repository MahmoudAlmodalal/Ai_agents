import { rubricPrintFilename } from '@/src/lib/rubricPrintSheet';
import { ArrowUpLeft, BookOpen, CircleHelp, Compass, FileText, Layers } from 'lucide-react';
import { TopicRecoverySearch } from '@/src/components/TopicRecoverySearch';
import { LEGACY_TOPIC_ID_MAP, TOPIC_SLUG_ALIASES, resolveCanonicalSlug } from '@/src/lib/topicIdentity';
import { getAllTopics, HISTORICAL_TOPICS, LEGACY_ROUTE_DESTINATIONS } from '@/src/lib/topicRegistry';
import { PROMPT_LIBRARY } from '@/src/lib/promptLibrary';
import { PROMPT_CATALOG_ID } from '@/src/lib/promptLibrarySections';
import { PRODUCTION_LECTURE_INDEX_PATH } from '@/src/lib/productionAnchors';
import { labDownloadFilenames, rubricWorksheetFilename, supplementalExampleDownloadFiles } from '@/src/lib/homeCatalogServer';
import { HOME_TOPIC_SEARCH_ID } from '@/src/lib/homeCatalog';
import { productionLectureIndex } from '@/src/data/productionTrack';
import { includedLocalLabs } from '@/src/data/localLabs';
import { diagramDownloadFiles } from '@/src/data/diagramDownloadLookup';
import { includedDiagramSourceExercises } from '@/src/data/diagramSourceExercises';

export const metadata = { title: 'الصفحة غير موجودة', description: 'استرجع رابط درس من الفهرس أو ارجع إلى مكتبة البرومبتات أو خارطة المشروع.' };

const recoveryLinks = [
  { id: 'topics', href: `/#${HOME_TOPIC_SEARCH_ID}`, title: 'فهرس الموضوعات', detail: 'ابدأ من عنوان الفهرس، قبل أزرار البحث والتصفية وقائمة الدروس.', icon: BookOpen },
  { id: 'lectures', href: PRODUCTION_LECTURE_INDEX_PATH, title: 'فهرس محاضرات الإنتاج', detail: 'تصفّح المحاضرات ١٤–٢٠ حتى لو ما بتتذكّر عنوان المحاضرة.', icon: Layers },
  { id: 'prompts', href: `/prompts#${PROMPT_CATALOG_ID}`, title: 'مكتبة البرومبتات', detail: 'لو الرابط لبرومبت، افتح الكتالوج واختَر النص من جديد.', icon: FileText },
  { id: 'roadmap', href: '/start#project-path', title: 'خارطة المشروع', detail: 'ارجع للمرحلة اللي كنت تشتغل عليها.', icon: Compass },
  { id: 'faq', href: '/faq', title: 'الأسئلة الشائعة', detail: 'شوف خطوات عملية للمشاكل الشائعة.', icon: CircleHelp },
] as const;

export default function NotFound() {
  const courseTopics = getAllTopics();
  const labAnchors = new Map<string, string>(includedLocalLabs(courseTopics).map(lab => [lab.slug, lab.anchor]));
  const filenames = labDownloadFilenames(courseTopics);
  const sourceAnchors = new Map<string, string>(includedDiagramSourceExercises(courseTopics).map(exercise => [exercise.slug, exercise.anchor]));
  const topics = courseTopics.map(topic => {
    const { slug, title, number, outputs } = topic;
    const localLabAnchor = labAnchors.get(slug);
    const diagramSourceAnchor = sourceAnchors.get(slug);
    const labDownloadFilename = filenames.get(slug);
    const diagramFiles = diagramDownloadFiles(topic);
    const supplementalFiles = supplementalExampleDownloadFiles(topic);
    const rubricFilename = rubricWorksheetFilename(topic);
    return { slug, title, number, outputs, ...(rubricFilename ? { rubricWorksheetFilename: rubricFilename, rubricPrintFilename: rubricPrintFilename(topic.slug) } : {}), ...(diagramFiles.length ? { diagramDownloadFiles: diagramFiles } : {}), ...(supplementalFiles.length ? { supplementalExampleDownloadFiles: supplementalFiles } : {}), ...(labDownloadFilename ? { labDownloadFilename } : {}), ...(localLabAnchor ? { localLabAnchor } : {}), ...(diagramSourceAnchor ? { diagramSourceAnchor } : {}) };
  });
  const legacyRoutes = { ...TOPIC_SLUG_ALIASES, ...LEGACY_TOPIC_ID_MAP };
  for (const [slug, destination] of Object.entries(LEGACY_ROUTE_DESTINATIONS)) {
    const lesson = destination.match(/^\/learn\/([a-z0-9-]+)$/)?.[1];
    if (lesson) legacyRoutes[slug] = lesson;
    else delete legacyRoutes[slug];
  }
  const aliases = Object.fromEntries(Object.entries(legacyRoutes).map(([old, current]) => ['/learn/' + old, current]));
  const groups = Object.fromEntries(Object.keys(LEGACY_ROUTE_DESTINATIONS).flatMap(id => {
    const identity = resolveCanonicalSlug(id);
    if (!Object.hasOwn(HISTORICAL_TOPICS, identity)) return [];
    const group = HISTORICAL_TOPICS[identity];
    return group.choices.length > 1 ? [['/learn/' + id, group]] : [];
  }));
  const prompts = PROMPT_LIBRARY.map(({ slug, titleAr }) => ({ slug, title: titleAr }));
  return <div className="w-full bg-[var(--bg-body)] px-4 py-9 sm:px-6 sm:py-12" dir="rtl">
    <div className="mx-auto max-w-3xl">
      <header className="studio-heading rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--bg-card-subtle)] px-3 py-1 text-xs font-bold text-[var(--primary)]"><bdi dir="ltr" className="font-mono">404</bdi> رابط غير موجود</span>
        <h1 className="mt-4 text-3xl font-black text-[var(--text-main)] sm:text-4xl">الصفحة غير موجودة</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">ممكن يكون الرابط قديم أو فيه حرف ناقص. إذا كنت تبحث عن درس، اكتب اسمه أو رقمه، أو اكتب اسم ملف مخرجه أو رقم موضوع المختبر. إذا كان الرابط لبرومبت، الصقه في البحث أو افتح مكتبته من الروابط أدناه.</p>
      </header>
      <div className="mt-4"><TopicRecoverySearch topics={topics} prompts={prompts} lectures={productionLectureIndex()} aliases={aliases} groups={groups} /></div>
      <nav aria-label="روابط تساعدك تكمل" className="mt-4">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {recoveryLinks.map(({ id, href, title, detail, icon: Icon }) => <li key={id}>
            <a href={href} aria-labelledby={`recovery-${id}-title`} aria-describedby={`recovery-${id}-detail`} className="block h-full min-h-[44px] rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <span className="flex items-center justify-between gap-2 text-[var(--primary)]"><Icon className="h-5 w-5" aria-hidden="true" /><ArrowUpLeft className="h-4 w-4 shrink-0" aria-hidden="true" /></span>
              <span id={`recovery-${id}-title`} className="mt-2 block text-sm font-black text-[var(--text-main)]">{title}</span>
              <span id={`recovery-${id}-detail`} className="mt-1 block text-xs leading-6 text-[var(--text-muted)]">{detail}</span>
            </a>
          </li>)}
        </ul>
      </nav>
    </div>
  </div>;
}
