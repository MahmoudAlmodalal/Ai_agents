import { BidiText } from '@/src/components/BidiText';
import { CopyTextDirectoryScope } from '@/src/components/CopyTextScope';
import { coursePageMetadata } from '@/src/app/metadata';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { rubricPrintSheet } from '@/src/lib/rubricPrintSheet';
import { rubricEvidenceWorksheet } from '@/src/lib/rubricEvidenceWorksheet';
import { RubricWorksheetFinder } from './RubricWorksheetFinder';
import { RubricWorksheetPaths } from './RubricWorksheetPaths';
import { rubricWorksheetEntryId } from '@/src/lib/rubricWorksheetDirectoryPaths';
import { PRODUCTION_WORKSHEET_DIRECTORY_PATH } from '@/src/lib/productionAnchors';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';

export const metadata = coursePageMetadata('فهرس أوراق دليل التقييم', 'اختَر ورقة دليل تقييم ذاتي فارغة حسب رقم الموضوع أو اسم الملف، وراجع معايير الدرس قبل تسجيل دليلك.');

const action = 'inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export default function RubricWorksheetDirectory() {
  const entries = getAllTopics().flatMap(topic => {
    const content = getTopicLearningContent(topic.slug);
    const sheet = rubricEvidenceWorksheet(topic, content);
    const print = rubricPrintSheet(topic, content);
    return sheet ? [{ topic, sheet, print }] : [];
  });
  const lastNumber = Math.max(0, ...entries.map(({topic}) => Number(topic.number)));
  const groups = Array.from({length: Math.ceil(lastNumber / 10)}, (_, index) => ({
    id: 'rubric-range-' + (index * 10 + 1),
    start: index * 10 + 1,
    end: Math.min(index * 10 + 10, lastNumber),
    entries: entries.filter(({topic}) => Number(topic.number) > index * 10 && Number(topic.number) <= index * 10 + 10),
  })).filter(group => group.entries.length);
  return <div dir="rtl" className="rubric-directory-surface mx-auto w-full min-w-0 max-w-6xl px-3 py-8 sm:px-6">
    <a href="/learn#learn-rubric-worksheets" className={action}>ارجع لمسار التعلم</a>
    <header className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <h1 className="text-2xl font-black leading-relaxed">فهرس أوراق دليل التقييم</h1>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">{entries.length} ورقة فارغة تحتوي {entries.reduce((sum, entry) => sum + entry.sheet.criteria, 0)} معيارًا من المواضيع الأساسية. لكل ورقة صيغة Markdown للتحرير ونسخة HTML للطباعة A4 عند توفرها؛ المعايير نفسها، وليست ورقتين مختلفتين. لا تشمل تقييماتك المحفوظة، ولا قوالب محاضرات الإنتاج أو ملفات المختبرات. البحث بالاسم الدقيق لقالب إنتاج يوصلك لقسمه المنفصل ولا يضيفه لعدد أوراق التقييم.</p>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">اختَر نطاق رقم الموضوع أو استخدم بحث المتصفح باسم الموضوع أو الملف. افتح قسم التقييم في الدرس لتقرأ المعيار وتنزّل الورقة المطابقة. لا يبدأ تنزيل ولا يتغير تقييمك عند فتح الفهرس.</p>
      <aside className="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6 text-[var(--text-muted)]">
        <p id="directory-saved-help">إذا حفظت درسًا قبل هيك، افحص اسم ورقة التقييم في المحفوظات من نفس المتصفح. وجود الاسم في هذا الفهرس مش دليل إنه محفوظ عندك؛ المحفوظات تفحص الروابط الموجودة بالنسخة المحلية.</p>
        <a href="/saved#saved-local-library" aria-describedby="directory-saved-help" className={action}>افحص المحفوظات في هذا المتصفح</a>
      </aside>
      <a href={PRODUCTION_WORKSHEET_DIRECTORY_PATH} className={action+' mt-2'}>بدك قالب محاضرة إنتاج بدل ورقة تقييم؟ افتح فهرس القوالب</a>
      <CopyTextDirectoryScope><RubricWorksheetFinder entries={entries.map(({topic,sheet,print})=>({slug:topic.slug,number:topic.number,title:topic.title,rubricWorksheetFilename:sheet.filename,printFilename:print?.filename,criteria:sheet.criteria,contentVersion:sheet.contentVersion}))}/></CopyTextDirectoryScope>
      <nav aria-label="نطاقات أرقام المواضيع" id="rubric-worksheet-ranges" tabIndex={-1} className="mt-3 scroll-mt-28 grid grid-cols-2 gap-2 sm:grid-cols-6">
        {groups.map(group => <a key={group.id} href={'#'+group.id} className={action+' border border-[var(--border-color)] justify-center'}><bdi dir="ltr">{group.start}–{group.end}</bdi></a>)}
      </nav>
    </header>
    {groups.map(group => <section key={group.id} aria-labelledby={group.id} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={group.id} tabIndex={-1} className="scroll-mt-28 text-lg font-black">المواضيع <bdi dir="ltr">{group.start}–{group.end}</bdi></h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {group.entries.map(({topic,sheet,print}) => <li key={topic.slug} id={rubricWorksheetEntryId(topic.slug)} tabIndex={-1} data-rubric-topic={topic.slug} className="min-w-0 scroll-mt-28 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          <h3 className="font-bold leading-6"><bdi dir="ltr" className="text-xs">{topic.number}</bdi>{' '}<BidiText text={topic.title}/></h3>
          <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{sheet.criteria} معايير · إصدار الدرس <bdi dir="ltr">{sheet.contentVersion}</bdi></p>
          <p className="mt-1 text-xs font-bold">للتحرير (Markdown)</p>
          <bdi dir="ltr" className="block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{sheet.filename}</bdi>
          <a data-rubric-directory-format="markdown" href={'/learn/'+topic.slug+'#'+READER_ANCHORS.rubric} aria-label={'افتح معايير الموضوع '+topic.number+' والورقة: '+sheet.filename} className={action}>افتح المعايير وتنزيل الورقة</a>
          {print&&<div className="mt-1 border-t border-[var(--border-color)] pt-2">
            <p className="text-xs font-bold">للطباعة (HTML)</p>
            <bdi dir="ltr" className="block text-left font-mono text-xs leading-6 [overflow-wrap:anywhere]">{print.filename}</bdi>
            <a data-rubric-directory-format="print" href={'/learn/'+topic.slug+'#'+READER_ANCHORS.rubricPrint} aria-label={'افتح خيار طباعة الموضوع '+topic.number+': '+print.filename} className={action}>افتح خيار الطباعة</a>
          </div>}
          <RubricWorksheetPaths number={topic.number} markdown={sheet.path} print={print?.path}/>
        </li>)}
      </ul>
      <a href="#rubric-worksheet-ranges" className={action+' mt-2'}>ارجع لنطاقات الأرقام</a>
    </section>)}
  </div>;
}
