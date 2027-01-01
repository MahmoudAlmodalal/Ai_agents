import { BidiText } from '@/src/components/BidiText';
import { coursePageMetadata } from '@/src/app/metadata';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { LEARN_TRAINING_FILES_LINK_ID, onlineTrainingFiles, onlineSupplementalTrainingFiles, onlineProductionDataFiles, onlineCaseStudyTrainingFiles, onlineModelComparisonFiles } from '@/src/lib/onlineTrainingFiles';
import { TRAINING_FILE_GROUPS, trainingFileEntryId, trainingFileContextId, trainingGroupContextId, SUPPLEMENTAL_TRAINING_SECTION_ID, PRODUCTION_DATA_TRAINING_SECTION_ID, CASE_STUDY_TRAINING_SECTION_ID, MODEL_COMPARISON_TRAINING_SECTION_ID, TRAINING_EXTRA_NAV_LABEL, TRAINING_EXTRA_RETURN_LABEL, trainingExtraGroupLinkId } from '@/src/lib/trainingFileIndex';
import { COURSE_MATERIALS_DOWNLOAD_PATH } from '@/src/lib/productionAnchors';
import { CopyTextDirectoryScope } from '@/src/components/CopyTextScope';
import { TrainingFileFinder } from './TrainingFileFinder';
import { TrainingFilePath } from './TrainingFilePath';
import { exampleDirectory } from '@/src/lib/exampleDirectory';
import {coursePracticeSearchContexts} from '@/src/lib/coursePracticeSearchContext';
import { trainingCodeReferences } from '@/src/lib/trainingFileSearch';
import { sharedDiagramSourceTargets } from '@/src/lib/readerTrainingFileLinks';

export const metadata=coursePageMetadata('فهرس أسماء ملفات التدريب','اختَر نوع الملف أو ابحث باسمه؛ افتح الشرح المتصل بالمختبر أو القالب الفارغ قبل تنزيله.');
const action='inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const groupNotes={
  'core-files':'ملفات مستقلة للتجربة. اقرأ الشرح ومتطلبات التشغيل أولًا؛ أدوات التشغيل والاعتماديات ليست جزءًا من الملف.',
  'core-packs':'الاسم هنا لملف ZIP للتنزيل من الشرح. عند تنزيل حزمة مواد المسار كاملة، ستجد المصادر مفكوكة وتعليماتها في README.md.',
  'diagram-files':'مصادر نصية تعليمية، لا تتضمن محرك التصيير.',
  'production-files':'مختبرات إضافية للمحاضرات 14–20 ببايثون ومكتباته القياسية.',
  'production-worksheets':'قوالب فارغة للتعبئة؛ ليست نتائج فحوص منفذة.',
  'training-log':'قالب فارغ لكل تشغيل فعلي.',
  'next-action-card':'بطاقة فارغة لخطوة واحدة؛ ليست استعادة أو مزامنة لسجلاتك.',
} as const;

export default function TrainingFileDirectory(){
  const topics=getAllTopics();
  const entries=onlineTrainingFiles(topics);
  const extra=onlineSupplementalTrainingFiles(topics);
  const data=onlineProductionDataFiles();
  const cases=onlineCaseStudyTrainingFiles();
  const comparison=onlineModelComparisonFiles();
  const searchable=[...entries,...extra,...data,...cases,...comparison];
  const exactSources=Object.fromEntries(topics.flatMap(topic=>Object.entries(sharedDiagramSourceTargets(
    topic.htmlContent, entries.filter(entry=>entry.kind==='diagram-files'&&entry.href.startsWith('/learn/'+topic.slug+'#'))
  ))));
  const lessonExamples=exampleDirectory(topics);
  const codeReferences=trainingCodeReferences(lessonExamples.flatMap(topic=>topic.entries),searchable,coursePracticeSearchContexts(lessonExamples));
  const groups=TRAINING_FILE_GROUPS.map(group=>({...group,entries:entries.filter(entry=>entry.kind===group.id).sort((a,b)=>a.filename.localeCompare(b.filename,'en')||a.path.localeCompare(b.path,'en'))})).filter(group=>group.entries.length);
  return <div dir="rtl" className="training-file-directory-surface mx-auto w-full min-w-0 max-w-6xl px-3 py-8 sm:px-6">
    <a href={'/learn#'+LEARN_TRAINING_FILES_LINK_ID} className={action}>ارجع لمسار التعلم</a>
    <header className="mt-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <h1 className="text-2xl font-black leading-relaxed">فهرس أسماء ملفات التدريب</h1>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]"><bdi dir="ltr">{entries.length}</bdi> مدخلًا لملفات تدريبية وقوالب مشتركة موجودة في المسار. اختَر نوع الملف أو استخدم «بحث في الصفحة» باسم الملف كاملًا. فتح الاسم يوصلك إلى الشرح وخيار التنزيل؛ لا يبدأ تنزيل أو تشغيل لحاله.</p>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">هذا الاختصار ليس فهرسًا لكل مواد المسار ولا يعرض ملفات مشروعك أو سجلاتك. بعد فك حزمة المواد أو الحزمة الشخصية كليًا، ستجد فهرسًا مطابقًا للأسماء في <bdi dir="ltr" className="break-all"><code>resources/training-files.html</code></bdi>.</p>
      <div className="mt-2 flex flex-wrap gap-1">
        <a href="/learn/rubric-worksheets" className={action}>فهرس أوراق دليل التقييم</a>
        <a href="/learn/examples" className={action}>فهرس أمثلة الشرح وأسماء الكود للنسخ</a>
        <a href="/templates" className={action}>القوالب ومسودات المشروع</a>
        <a href={COURSE_MATERIALS_DOWNLOAD_PATH} className={action}>افتح خيار حزمة المواد فقط</a>
      </div>
      <aside className="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6 text-[var(--text-muted)]">
        <p id="directory-saved-help">إذا حفظت درسًا قبل هيك، افحص اسم ملف التدريب في المحفوظات من نفس المتصفح. وجود الاسم في هذا الفهرس مش دليل إنه محفوظ عندك؛ المحفوظات تفحص الروابط الموجودة بالنسخة المحلية.</p>
        <a href="/saved#saved-local-library" aria-describedby="directory-saved-help" className={action}>افحص المحفوظات في هذا المتصفح</a>
      </aside>
      <CopyTextDirectoryScope><TrainingFileFinder entries={searchable} codeReferences={codeReferences} exactSources={exactSources}/></CopyTextDirectoryScope>
      <p className="mt-3 text-sm font-bold">الأقسام التالية منفصلة عن عدد الفهرس الأساسي ولا تضيف مختبرات جديدة.</p>
      <nav aria-label={TRAINING_EXTRA_NAV_LABEL} className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {extra.length>0&&<a id={trainingExtraGroupLinkId(SUPPLEMENTAL_TRAINING_SECTION_ID)} href={'#'+SUPPLEMENTAL_TRAINING_SECTION_ID} className={action+' min-w-0 flex-wrap gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]'}>مصادر أمثلة إضافية (<bdi dir="ltr">{extra.length}</bdi>) · قسم منفصل</a>}
        <a id={trainingExtraGroupLinkId(PRODUCTION_DATA_TRAINING_SECTION_ID)} href={'#'+PRODUCTION_DATA_TRAINING_SECTION_ID} className={action+' min-w-0 flex-wrap gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]'}>عينات بيانات محاضرة 18 (<bdi dir="ltr">{data.length}</bdi>) · قسم منفصل</a>
        <a id={trainingExtraGroupLinkId(CASE_STUDY_TRAINING_SECTION_ID)} href={'#'+CASE_STUDY_TRAINING_SECTION_ID} className={action+' min-w-0 flex-wrap gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]'}>مسودات قبول BorrowHub (ملف واحد) · قسم منفصل</a>
        <a id={trainingExtraGroupLinkId(MODEL_COMPARISON_TRAINING_SECTION_ID)} href={'#'+MODEL_COMPARISON_TRAINING_SECTION_ID} className={action+' min-w-0 flex-wrap gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]'}>مواد مقارنة الموديلات (<bdi dir="ltr">{comparison.length}</bdi>) · قسم منفصل</a>
      </nav>
      <nav id="online-training-file-groups" tabIndex={-1} aria-label="أنواع ملفات التدريب" className="mt-3 grid scroll-mt-28 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map(group=><a key={group.id} href={'#'+group.id} className={action+' justify-between gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)]'}><span className="min-w-0">{group.title}</span><bdi dir="ltr" className="shrink-0">{group.entries.length}</bdi></a>)}
      </nav>
    </header>
    {extra.length>0&&<section aria-labelledby={SUPPLEMENTAL_TRAINING_SECTION_ID} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={SUPPLEMENTAL_TRAINING_SECTION_ID} tabIndex={-1} className="scroll-mt-28 text-lg font-black">مصادر أمثلة إضافية (<bdi dir="ltr">{extra.length}</bdi>)</h2>
      <p id={trainingGroupContextId("supplemental-examples")} className="mt-1 text-sm leading-6 text-[var(--text-muted)]">مصادر مختارة خارج عدد الفهرس الأساسي. افتح الشرح أولًا وخيار التنزيل هناك؛ الأدوات والاعتماديات غير مرفقة.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {extra.map(entry=><li key={entry.path} data-supplemental-training-path={entry.path} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
          <a id={trainingFileEntryId(entry.path)} href={entry.href} aria-describedby={trainingFileContextId(entry.path,"directory")+" "+trainingGroupContextId(entry.kind)} aria-label={'افتح شرح المثال الإضافي: '+entry.filename} className={action+' flex w-full min-w-0 justify-start text-left font-mono [overflow-wrap:anywhere]'} dir="ltr"><bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{entry.filename}</bdi></a>
          <p id={trainingFileContextId(entry.path,"directory")} className="px-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={entry.label}/></p>
          <TrainingFilePath file={entry}/>
        </li>)}
      </ul>
      <a href={'#'+trainingExtraGroupLinkId(SUPPLEMENTAL_TRAINING_SECTION_ID)} className={action+' mt-2'}>{TRAINING_EXTRA_RETURN_LABEL}</a>
    </section>}
    <section aria-labelledby={PRODUCTION_DATA_TRAINING_SECTION_ID} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={PRODUCTION_DATA_TRAINING_SECTION_ID} tabIndex={-1} className="scroll-mt-28 text-lg font-black">عينات بيانات محاضرة 18 (<bdi dir="ltr">{data.length}</bdi>)</h2>
      <p id={trainingGroupContextId("production-data")} className="mt-1 text-sm leading-6 text-[var(--text-muted)]">عينات CSV اصطناعية خارج عدد الفهرس الأساسي. ليست كودًا أو مختبرات جديدة أو ملف مشروعك. الرابط يفتح خيار تنزيل العينة المحددة؛ بعد فك أي حزمة جديدة تجد الملفات في المسارات المبينة ودليل المقارنة المرفق. حفظ الدروس لا يحفظ المحاضرة التفاعلية.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {data.map(entry=><li key={entry.path} data-production-data-path={entry.path} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
          <a id={trainingFileEntryId(entry.path)} href={entry.href} aria-describedby={trainingFileContextId(entry.path,"directory")+" "+trainingGroupContextId(entry.kind)} aria-label={'افتح خيار تنزيل عينة البيانات: '+entry.filename} className={action+' flex w-full min-w-0 justify-start text-left font-mono [overflow-wrap:anywhere]'} dir="ltr"><bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{entry.filename}</bdi></a>
          <p id={trainingFileContextId(entry.path,"directory")} className="px-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={entry.label}/></p>
          <TrainingFilePath file={entry}/>
        </li>)}
      </ul>
      <a href={'#'+trainingExtraGroupLinkId(PRODUCTION_DATA_TRAINING_SECTION_ID)} className={action+' mt-2'}>{TRAINING_EXTRA_RETURN_LABEL}</a>
    </section>
    <section aria-labelledby={CASE_STUDY_TRAINING_SECTION_ID} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={CASE_STUDY_TRAINING_SECTION_ID} tabIndex={-1} className="scroll-mt-28 text-lg font-black">مسودات قبول BorrowHub (ملف واحد)</h2>
      <p id={trainingGroupContextId('case-study-drafts')} className="mt-1 text-sm leading-6 text-[var(--text-muted)]">12 مسودة تعليمية غير منفذة، خارج عدد ملفات المختبرات والفهرس الأساسي. لا تتضمن اختياراتك أو نتائجك. الرابط يفتح خيار تنزيل الملف نفسه؛ موجود أيضًا في أي حزمة جديدة. صفحة BorrowHub التفاعلية مش مرفقة.</p>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cases.map(entry=><li key={entry.path} data-case-study-training-path={entry.path} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
          <a id={trainingFileEntryId(entry.path)} href={entry.href} aria-describedby={trainingFileContextId(entry.path,'directory')+' '+trainingGroupContextId(entry.kind)} aria-label={'افتح خيار تنزيل مسودات BorrowHub: '+entry.filename} className={action+' flex w-full min-w-0 justify-start text-left font-mono [overflow-wrap:anywhere]'} dir="ltr"><bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{entry.filename}</bdi></a>
          <p id={trainingFileContextId(entry.path,'directory')} className="px-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={entry.label}/></p>
          <TrainingFilePath file={entry}/>
        </li>)}
      </ul>
      <a href={'#'+trainingExtraGroupLinkId(CASE_STUDY_TRAINING_SECTION_ID)} className={action+' mt-2'}>{TRAINING_EXTRA_RETURN_LABEL}</a>
    </section>
    <section aria-labelledby={MODEL_COMPARISON_TRAINING_SECTION_ID} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={MODEL_COMPARISON_TRAINING_SECTION_ID} tabIndex={-1} className="scroll-mt-28 text-lg font-black">مواد مقارنة الموديلات ({comparison.length})</h2>
      <p id={trainingGroupContextId('model-comparison-materials')} className="mt-1 text-sm leading-6 text-[var(--text-muted)]">مدخل اصطناعي ثابت وقالب فارغ خارج عدد الفهرس الأساسي، بدون نتائج أو بياناتك. افتح الشرح وخيار التنزيل. ستجد الملفين في أي حزمة جديدة بعد الفك، ولا تتضمن الحزمة المحاضرة التفاعلية أو خدمة نموذج.</p>
      <ul className="mt-2 grid min-w-0 gap-2 sm:grid-cols-2">
        {comparison.map(entry=><li key={entry.path} data-model-comparison-path={entry.path} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
          <a id={trainingFileEntryId(entry.path)} href={entry.href} aria-label={'افتح شرح مادة المقارنة: '+entry.filename} aria-describedby={trainingFileContextId(entry.path,'directory')+' '+trainingGroupContextId(entry.kind)} className={action+' flex w-full min-w-0 justify-start text-left font-mono'} dir="ltr"><bdi dir="ltr" className="min-w-0 break-all">{entry.filename}</bdi></a>
          <p id={trainingFileContextId(entry.path,'directory')} className="px-1 text-xs leading-6 text-[var(--text-muted)]">{entry.label}</p>
          <TrainingFilePath file={entry}/>
        </li>)}
      </ul>
      <a href={'#'+trainingExtraGroupLinkId(MODEL_COMPARISON_TRAINING_SECTION_ID)} className={action+' mt-2'}>{TRAINING_EXTRA_RETURN_LABEL}</a>
    </section>
    {groups.map(group=><section key={group.id} aria-labelledby={group.id} className="mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
      <h2 id={group.id} tabIndex={-1} className="scroll-mt-28 text-lg font-black">{group.title} <bdi dir="ltr">({group.entries.length})</bdi></h2>
      <p id={trainingGroupContextId(group.id)} className="mt-1 text-sm leading-6 text-[var(--text-muted)]">{groupNotes[group.id]}</p>
      {group.id==='diagram-files'&&Object.keys(exactSources).length>0&&<p id="training-shared-source-help" className="mt-1 text-sm leading-6 text-[var(--text-muted)]">لما يكون الشرح مشتركًا بين عدة مصادر، اختصار «اعرض خيار تنزيل هذا الملف» يوصلك لرابط الملف نفسه داخل الشرح؛ لا يبدأ تنزيل أو تشغيل تلقائيًا.</p>}
      <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {group.entries.map(entry=><li key={entry.path} data-training-kind={entry.kind} data-training-path={entry.path} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
          <a id={trainingFileEntryId(entry.path)} href={entry.href} aria-describedby={trainingFileContextId(entry.path,"directory")+" "+trainingGroupContextId(entry.kind)} aria-label={'افتح شرح الملف: '+entry.filename} className={action.replace('text-sm','text-xs min-[380px]:text-sm').replace('px-2','px-1')+' flex w-full justify-start text-left font-mono'} dir="ltr"><bdi dir="ltr" className="min-w-0 break-all">{entry.filename}</bdi></a>
          <p id={trainingFileContextId(entry.path,"directory")} className="px-1 text-xs leading-6 text-[var(--text-muted)]"><BidiText text={entry.label}/></p>
          {exactSources[entry.path]&&<a href={exactSources[entry.path]} data-training-exact-source={entry.path} aria-label={'اعرض خيار تنزيل الملف: '+entry.filename}
            aria-describedby="training-shared-source-help" className={action+' [overflow-wrap:anywhere]'}>اعرض خيار تنزيل هذا الملف</a>}
          <TrainingFilePath file={entry}/>
        </li>)}
      </ul>
      <a href="#online-training-file-groups" className={action+' mt-2'}>ارجع لفهرس الأنواع</a>
    </section>)}
  </div>;
}
