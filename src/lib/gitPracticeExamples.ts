import type {ExampleDirectoryTopic} from './exampleDirectory';
import {resolvePythonCopyOnlyPracticeExamples} from './pythonPracticeSelection';

export const GIT_PRACTICE_ID='example-git-practice';
export const GIT_PRACTICE_TITLE='تجارب Git إضافية لمراجعة الفروع والتسليم';
export const GIT_PRACTICE_LINK='افتح تجارب Git الإضافية';
export const GIT_PRACTICE_ARCHIVE_ENTRY_ID='archive-git-practice-entry';
export const GIT_PRACTICE_SCOPE='اختَر تجربة عن مقارنة الفروع، مراجعة عمل الوكيل أو التسليم. تحتاج هذه الأمثلة Python 3.11+ وGit 2.32+ على بيئة محلية متوافقة مثل Linux أو WSL؛ افحص المفسر وGit قبل التشغيل. انسخ الكود الكامل إلى ملف تدريبي جديد وشغّله دون -O أو PYTHONOPTIMIZE الذي يعطّل فحوص assert؛ يرفض المثال التشغيل عند تعطيلها. تنشئ الأمثلة مستودعات وملفات اصطناعية داخل مجلداتها المؤقتة فقط؛ بعضها ينشئ طرفًا بعيدًا على الجهاز أو محاولة دمج أو revert داخل العينة. لا تنفّذ الأوامر منفصلة في مشروعك، ولا تنقل إعدادات بروتوكول التدريب إلى Git العام. لا اتصال GitHub أو رفع خارجي أو اختبار منتج أو ضمان عزل صلاحيات. لا توجد ملفات تنزيل مستقلة لهذه الأمثلة ولا زيادة في عدّاد المختبرات الأساسية. سجّل إصدار الأدوات والمخرجات الفعلية أو «لم يُنفّذ».';
const runtime='Python 3.11+ · Git 2.32+';
export const GIT_PRACTICE_CANDIDATES=[
  {slug:'github-docs-collaboration',anchor:'github-squash-snapshot-proof',purpose:'branches',filename:'squash_snapshot_lab.py',runtime,question:'هل Squash يشمل محتوى النسخة المراجَعة دون معرّفاتها الأصلية؟ وهل يشمل التعديل اللاحق؟',limit:'مستودع اصطناعي مؤقت وهدف Squash مستقل؛ فحص المرحلة والشجرة والأسلاف ومحتوى تعديل لاحق؛ لا GitHub أو رفع أو نشر.'},
  {slug:'github-docs-collaboration',anchor:'github-tree-identity-proof',purpose:'branches',filename:'tree_identity_lab.py',runtime,question:'هل diff فارغ للمسار SRS يثبت تطابق كل الملفات؟ وهل tree متطابقة تثبت نفس التاريخ؟',limit:'ثلاثة فروع اصطناعية بنفس الأب؛ مقارنة شجرة ومسار موجود أو غائب ومرجع غير صالح؛ لا طرف بعيد أو دمج أو نشر.'},
  {slug:'github-docs-collaboration',anchor:'github-detached-commit-proof',purpose:'branches',filename:'detached_commit_lab.py',runtime,question:'هل Commit له فرع مسمّى؟ وهل إنشاء فرع يعزل التعديلات غير المحفوظة؟',limit:'مستودع مؤقت، رأس منفصل ثم مرتبط، تبديل متوافق ومرفوض مع فحص المرحلة والملفات؛ لا طرف بعيد أو دمج أو دفع.'},
  {slug:'github-docs-collaboration',anchor:'github-stale-remote-proof',purpose:'branches',filename:'remote_tracking_lab.py',runtime,question:'هل origin المخزّن أو dry-run يثبت وجود الفرع في الطرف البعيد؟',limit:'طرف بعيد ونسختان محليتان اصطناعيتان، معاينة ورفع فرع مراجعة محلي؛ لا GitHub أو رفع خارجي.'},
  {slug:'github-docs-collaboration',anchor:'github-diverged-diff-proof',purpose:'branches',filename:'branch_compare_lab.py',runtime,question:'ليش مقارنة فرعين متفرعين تعرض حذف ملف لم يحذفه فرع التذكرة؟',limit:'مقارنة مستودع مؤقت ومرجع الدمج؛ لا رفع أو دمج مشروع فعلي.'},
  {slug:'github-docs-collaboration',anchor:'github-conflict-review-proof',purpose:'branches',filename:'conflict_review_lab.py',runtime,question:'هل اختفاء علامات التعارض يثبت أن القرار المجهز صحيح؟',limit:'محاولة دمج محلية في مستودع اصطناعي، لا merge commit أو GitHub.'},
  {slug:'github-docs-collaboration',anchor:'github-bisect-skip-proof',purpose:'branches',filename:'git_bisect_skip_lab.py',runtime,question:'هل تعذر تجهيز الاختبار يحدد أول commit معطوب؟',limit:'تاريخ خطي اصطناعي 4 commits، Git bisect run مع 125 وحسم باختبار مستقل؛ لا مشروع أو رفع أو نشر.'},
  {slug:'github-docs-collaboration',anchor:'github-cherry-pick-history-proof',purpose:'branches',filename:'cherry_pick_history_lab.py',runtime,question:'هل patch مكافئ في التاريخ يعني أن أثره ما زال موجودًا في الفرع؟',limit:'مستودع محلي مؤقت، cherry-pick ثم revert للـcommit التدريبي، قراءة المحتوى والشجرة والتاريخ؛ لا GitHub أو نشر.'},
  {slug:'github-docs-collaboration',anchor:'github-stash-scope-proof',purpose:'branches',filename:'stash_scope_lab.py',runtime,question:'هل stash حفظ كل الملفات، وهل apply أعاد المرحلة أم نص العمل فقط؟',limit:'مستودع مؤقت؛ فحص HEAD والمرحلة والعمل وملفين جديد ومتجاهل، apply وapply --index و-u بلا تعارض. لا مشروع أو GitHub أو رفع.'},
  {slug:'github-docs-collaboration',anchor:'github-revert-scope-proof',purpose:'branches',filename:'revert_scope_lab.py',runtime,question:'كيف تعكس تغييرًا غير معتمد وتحافظ على قرار مستقل لاحق؟',limit:'revert في فرع تدريبي مؤقت، لا تعديل مشروع أو رفع أو سحب نشر.'},
  {slug:'ai-coding-agent',anchor:'agent-path-scope-proof',purpose:'agent',filename:'agent_path_scope_lab.py',runtime,question:'هل عرض وجهة النقل وحدها يخفي مصدرًا خارج نطاق التذكرة؟',limit:'مستودع مؤقت وأسماء اصطناعية للمرحلة والعمل والجديدة والمتجاهلة؛ لا وكيل أو Sandbox.'},
  {slug:'agent-skills',anchor:'skill-worktree-evidence-proof',purpose:'agent',filename:'worktree_evidence_lab.py',runtime,question:'هل نجح الاختبار على فرع التذكرة أم على ملفات الأصل غير المعدلة؟',limit:'مسارا عمل تدريبيان ومراجعة commit محلي؛ لا وكيل أو دمج أو دفع.'},
  {slug:'project-handoff-package',anchor:'handoff-archive-attribute-proof',purpose:'delivery',filename:'handoff_archive_lab.py',runtime,question:'هل وجود التقرير في commit يعني وجوده داخل ZIP التسليم؟',limit:'مستودع وZIP بالذاكرة من ملفات اصطناعية؛ لا نشر أو تقرير حقيقي.'},
  {slug:'project-handoff-package',anchor:'handoff-executable-mode-proof',purpose:'delivery',filename:'handoff_exec_mode_lab.py',runtime,question:'هل تطابق البايتات يثبت أن ملف التشغيل المباشر قابل للتنفيذ؟',limit:'مستودع مؤقت وTAR بلا استخراج وتشغيل سكربت ثابت اصطناعي؛ لا مشروع أو صلاحيات خدمة أو رفع.'},
  {slug:'project-handoff-package',anchor:'handoff-submodule-proof',purpose:'delivery',filename:'handoff_submodule_lab.py',runtime,question:'ليش الملف غائب من clone رغم تثبيت معرّف commit لمستودع فرعي؟',limit:'مستودعات وclone محلية مؤقتة، لا صلاحيات أو وصول GitHub أو بناء المنتج.'},
] as const;

export function gitPracticeExamples(topics:readonly ExampleDirectoryTopic[]){
  return resolvePythonCopyOnlyPracticeExamples(topics,GIT_PRACTICE_CANDIDATES);
}
