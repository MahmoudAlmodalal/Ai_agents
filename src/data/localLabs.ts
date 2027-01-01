import { LOCAL_LAB_LOG_RESOURCE } from './sharedTrainingResources';
import type { TopicItem } from "@/src/types/topic";

export const PYTHON_ASSERT_MODE_COMMAND = 'python -c "import sys; print(sys.flags.optimize, __debug__)"';
export const PYTHON_ASSERT_MODE_HELP = 'للمختبرات التي تعتمد على assert: خروج 0 True يعني أن التأكيدات مفعّلة في هذا التشغيل فقط. لو ظهر 1 False أو 2 False، أو ظهرت رسالة Checks not run، سجّل عائق التجهيز ولم يُنفّذ المختبر. من طرفية التدريب المحلية على Linux/macOS/WSL أزل خيار التحسين من أمر التشغيل ونفّذ unset PYTHONOPTIMIZE ثم افحص الوضع مجددًا. استخدم نفس المفسّر وبيئة التدريب؛ لا تغيّر إعدادات الإنتاج. فحص الوضع لا يشغّل المختبر ولا يثبت نجاحه.';
export function hasPythonAssertModeCheck(commands: readonly string[]) {
  return commands.includes(PYTHON_ASSERT_MODE_COMMAND);
}

export const LAB_RUNTIME_GROUPS = [
  { id: 'python', label: 'Python', commands: ['python --version', PYTHON_ASSERT_MODE_COMMAND, 'python -c "import sqlite3; print(sqlite3.sqlite_version)"', 'git --version'], note: 'إذا كان الأمر عندك python3 استخدمه بدل python. افحص sqlite3 فقط للمختبرات التي تحتاجه؛ لا تحتاج خادم قاعدة بيانات. مختبر تسليم Git يحتاج Git 2.32+ على Linux/macOS/WSL أيضًا.',
    readiness: { observation: 'python --version → Python 3.10.14؛ python3 --version → Python 3.12.16.',
      decision: 'لمختبر quantity_lab.py الذي يحتاج Python 3.11+، الأول لا يطابق المتطلبات المعلنة، والثاني يطابق شرط الإصدار. استخدم python3 في فحص الاعتماديات وتشغيل الملف معًا. فحص الإصدار لا يثبت أن المختبر اشتغل.' } },
  { id: 'framework', label: 'Python frameworks', commands: ['python --version', PYTHON_ASSERT_MODE_COMMAND, 'python -m django --version', 'python -c "import fastapi, pydantic, httpx; print(fastapi.__version__, pydantic.__version__, httpx.__version__)"'], note: 'هذه المختبرات تحتاج بيئة Python افتراضية مستقلة وحزمًا إضافية. افحص أمر الإصدار الخاص بالإطار الذي اخترته فقط؛ Django وFastAPI بديلان، ولا تحتاج تثبيتهما معًا. إذا ظهر خطأ استيراد سجّل أن الاعتمادية غير متوفرة، واتبع إعداد الدرس في بيئة التدريب دون تعديل مشروعك. لا تحتاج قاعدة بيانات خارجية أو تشغيل خادم شبكة.',
    readiness: { observation: 'python --version → Python 3.12.16؛ python -m django --version → No module named django.',
      decision: 'إصدار Python موجود، لكن Django غير متاح من المفسّر الذي فحصته. حالة مختبر Django: لم يُنفّذ. راجع بيئة التدريب وتعليمات الدرس أو اختر مختبر Python القياسي؛ لا تثبّت الحزم في بيئة مشروعك لمجرد ظهور الخطأ.' } },
  { id: 'bash', label: 'Bash', commands: ['bash --version', 'git --version', 'stat --version'], note: 'افحص Git لمختبرات Git ومراجعة تغييرات الوكيل، وGNU stat لمختبر Linux. وجود Bash وحده لا يثبت توفّر الأداة الثانية؛ مختبر الصلاحيات يتطلب Linux / GNU stat.',
    readiness: { observation: 'bash --version يعرض إصدارًا؛ git --version لا يعمل في هذه الطرفية.',
      decision: 'وجود Bash لا يكفي لمختبر Git؛ نتيجة فحص Git غير متاحة من الطرفية الحالية، وليست دليلًا أن Git غائب من كل الجهاز. افحص أداة Git في بيئة التدريب المناسبة أو اختر مختبرًا مختلفًا؛ سجّل لم يُنفّذ قبل التجربة.' } },
  { id: 'node', label: 'Node.js', commands: ['node --version', 'npm --version'], note: 'مختبرات Node.js تحتاج الإصدار 22 أو أحدث؛ مختبرات HTTP والمعاينة تشغّل خادمًا تدريبيًا محليًا فقط، وفحص JSON لا يتصل بشبكة. افحص npm لمختبر DBML الذي يحتاج تثبيت @dbml/core@13.1.1 في مجلد تدريب مستقل أول مرة؛ بعد التثبيت ينتج DDL نصيًا دون قاعدة بيانات أو خدمة عرض.',
    readiness: { observation: 'node --version → v20.19.0؛ npm --version يعرض إصدارًا.',
      decision: 'Node موجود، لكن الإصدار لا يطابق شرط Node.js 22+ في بطاقات المسار. توفر npm لا يغيّر ذلك. لا تسجّل فشل المختبر إذا لم تشغّله بعد؛ اختر الأداة المطابقة أو مختبر HTML/Python حسب المتاح.' } },
  { id: 'build', label: 'React / Next.js / Compose', commands: ['python --version', PYTHON_ASSERT_MODE_COMMAND, 'docker compose version', 'node --version', 'npm --version', 'npm ls next react react-dom --depth=0'], note: 'اختَر الأدوات حسب البطاقة: Compose يحتاج Python وCLI مثبتًا (لا يحتاج تشغيل المحرك في هذا المختبر)؛ افحص إصدار CLI المستقل إن كنت تستخدمه بدل الملحق. مختبرات React وNext.js تحتاج مشروع App Router تدريبيًا مستقلًا مهيأ بالاعتماديات وملف القفل وRoot Layout؛ لمفاتيح React والتنقل بين صفحات Next.js يكفي أمر dev، ولمتغيرات البناء تحتاج build/start. افحص npm ls داخل مجلد التدريب فقط. لا تحتاج تثبيت Compose من أجل مختبر React أو Next.js، والأوامر هنا لا تبني أو تنشر شيئًا.',
    readiness: { observation: 'node --version يعرض إصدارًا مناسبًا؛ npm ls داخل مجلد التدريب لا يعرض next أو react.',
      decision: 'المفسّر متاح، لكن مشروع Next.js التدريبي ليس مثبت الاعتماديات المطلوبة بعد. سجّل تعذّر التجهيز، لا نجاح أو فشل المكوّن. راجع ملف القفل وRoot Layout وتعليمات الحزمة في مجلد مستقل؛ لا تحتاج Compose لإصلاح هذا المسار.' } },
  { id: 'browser', label: 'Browser / HTML', commands: [], note: 'لا تحتاج Terminal أو Node.js. افتح الكود الكامل كملف HTML تدريبي جديد. مختبر ترتيب العرض والتركيز يعمل بـ HTML/CSS دون JavaScript، وكذلك مختبر الرموز الدلالية؛ البطاقات التي تذكر JavaScript تحتاج تفعيلها. افحص إصدار المتصفح وسجّل العرض الفعلي؛ لمختبر أسماء الأزرار تحتاج أدوات فحص إمكانية الوصول أيضًا. فتح الشرح وحده لا يشغّل الملف.',
    readiness: { observation: 'ملف HTML يفتح وتظهر نصوصه، لكن JavaScript معطّلة.',
      decision: 'تقدر تختار مختبر ترتيب Tab الذي لا يحتاج JavaScript، لكن ظهور نصوص مختبر Demo Day لا يثبت تشغيل أزراره. سجّل تجربة السلوك لم تُنفّذ إذا لم تجرّبها في البيئة المطلوبة.' } },
] as const;
export const LAB_RUNTIME_READINESS_HELP = 'أمثلة افتراضية لتفسير فحص البيئة، مش فحصًا لجهازك. انسخ أمرًا واحدًا كل مرة حسب المختبر اللي اخترته؛ التفاف العرض مش سطرًا جديدًا. سجّل الأمر والنتيجة وإصدار البيئة الفعلي، ثم شغّل المختبر فقط عند تجهيز متطلباته.';

type LabRuntimeFamily = typeof LAB_RUNTIME_GROUPS[number]['id'];

type RuntimeGroup<T> = {
  id: LabRuntimeFamily;
  label: string;
  commands: readonly string[];
  note: string;
  readiness: { observation: string; decision: string };
  members: T[];
};

export function localLabRuntimeGroups<T extends { family: LabRuntimeFamily; runtime: string }>(labs: readonly T[]): RuntimeGroup<T>[] {
  return LAB_RUNTIME_GROUPS.flatMap((group): RuntimeGroup<T>[] => {
    const members = labs.filter(lab => lab.family === group.id);
    if (!members.length) return [];
    const result: RuntimeGroup<T> = { ...group, members };
    const uses = (tool: string) => members.some(lab => lab.runtime.includes(tool));
    if (group.id === 'build') {
      const compose = uses('Compose');
      const next = uses('Next.js');
      // A partial archive may contain only Compose, or only React/Next.js.
      // Do not advertise prerequisites or an illustrative blocker for an absent lab.
      if (compose && !next) return [{
        ...result,
        label: 'Docker Compose',
        commands: group.commands.slice(0,3),
        note: 'مختبر Compose المرفق يحتاج Python وCLI مثبتًا، ولا يحتاج تشغيل المحرك. إذا كان عندك CLI مستقل بدل الملحق افحص إصداره. هذه الأوامر لا تشغّل حاوية أو تنشر شيئًا.',
        readiness: { observation: 'python --version يعرض إصدارًا مناسبًا؛ docker compose version لا يعمل في هذه الطرفية.',
          decision: 'لا نعرف هل CLI متاح من أمر مختلف أو غير مثبت. افحص طريقة التشغيل في بطاقة Compose؛ إذا بقي العائق سجّل لم يُنفّذ، لا فشل إعداد الحاوية أو نجاحه.' },
      }];
      if (next && !compose) return [{
        ...result,
        label: 'React / Next.js',
        commands: group.commands.slice(3),
        note: 'مختبرات React وNext.js المرفقة تحتاج مشروع App Router تدريبيًا مستقلًا مهيأ بالاعتماديات وملف القفل وRoot Layout؛ لمفاتيح React والتنقل بين الصفحات يكفي أمر dev، ولمتغيرات البناء تحتاج build/start. افحص npm ls داخل مجلد التدريب فقط. هذه الأوامر لا تبني أو تنشر شيئًا.',
      }];
    }
    if (group.id === 'framework') {
      const django = uses('Django');
      const fastapi = uses('FastAPI');
      if (django && !fastapi) return [{
        ...result,
        commands: group.commands.slice(0,3),
        note: 'مختبر Django المرفق يحتاج بيئة Python افتراضية مستقلة وحزمة Django وSQLite وفق متطلبات البطاقة. افحص الإصدار من مفسّر التدريب نفسه؛ لا تحتاج FastAPI أو قاعدة بيانات خارجية أو خادم شبكة.',
      }];
      if (fastapi && !django) return [{
        ...result,
        commands: [...group.commands.slice(0,2), group.commands[3]],
        note: 'مختبر FastAPI المرفق يحتاج بيئة Python افتراضية مستقلة وحزم FastAPI وPydantic وhttpx وفق متطلبات البطاقة. افحص الإصدارات من المفسّر نفسه؛ لا تحتاج Django أو قاعدة بيانات خارجية أو خادم شبكة.',
        readiness: { observation: 'python --version → Python 3.12.16؛ استيراد fastapi → No module named fastapi.',
          decision: 'Python موجود لكن FastAPI غير متاح من المفسّر الحالي. سجّل مختبر FastAPI لم يُنفّذ، وراجع تعليمات تجهيز بيئة التدريب بدل تثبيت الحزم في مشروعك الفعلي.' },
      }];
    }
    return [result];
  });
}

// A curated subset of locally runnable exercises with copyable source and explicit setup requirements.
export const LOCAL_LABS = [
  { slug: 'project-idea-mvp', family: 'python', anchor: 'mvp-journey-local-lab', name: 'MVP: اكتمال الرحلة والنتيجة والدور', runtime: 'Python 3.11+ (تجربة اختيارية)', evidence: 'قارن ست حالات لاكتمال الخطوات، وستة سجلات تدريبية تربط النتيجة بالطلب والشخص والترتيب؛ لا يكفي وجود الفعل أو الدور.', limit: 'مقارنة خطوات اصطناعية؛ لا يثبت قيمة المنتج أو اعتماد النطاق أو صلاحيات التطبيق.', projectOutput: 'docs/PROJECT_CONTEXT.md', projectNext: 'ابدأ على الورق بمستخدم ومهمة ونتيجة مفيدة، وراجع مسارًا ناجحًا وحالة رفض أو تعذّر. حدّد صاحب كل فعل واذكر خطوتين مؤجلتين مع السبب. احتفظ بسؤال لم يُحسم لمقابلة Grill Me؛ تشغيل المختبر اختياري وليس شرطًا لكتابة السياق.' },
  { slug: 'discovery-grill-me', family: 'python', anchor: 'discovery-decision-local-lab', name: 'Grill Me: مراجعة القرار والأسئلة المفتوحة', runtime: 'Python 3.11+', evidence: 'قارن ثماني حالات: جواب غائب أو اقتراح أو مصدر ناقص أو دور غير مخوّل، ثم موافقة وتغيير مقترح واستبدال صريح وتعارض.', limit: 'سجلات اصطناعية مصنّفة يدويًا؛ لا يثبت صحة المصدر أو موافقة حقيقية أو تشغيل وكيل.', projectOutput: 'docs/DECISIONS_LOG.md', projectNext: 'اختَر سؤالًا فعليًا من مقابلة مشروعك. وثّق نص القرار ومصدره ودور صاحب الصلاحية، وافصل ما لم يُحسم. إذا تغيّر القرار اربط مرجع الاستبدال بالقديم وراجع المتطلبات المتأثرة؛ صغ مسودة للجزء المستقل فقط دون ادعاء اعتماد PRD أو تنفيذ المنتج.' },
  { slug: 'prd-specification', family: 'python', anchor: 'prd-acceptance-local-lab', name: 'PRD: معيار القبول ونتيجة القياس', runtime: 'Python 3.11+', evidence: 'قارن 21 حالة للسرعة وصحة النتائج وحدود الفشل، ومنها نتائج ناقصة ومعرّفات مكررة أو غير صالحة وظروف قياس غير مؤكدة.', limit: 'سجلات اصطناعية؛ لا يثبت أداء المنتج أو رضا المستخدم أو اعتماد المعيار.', projectOutput: 'docs/PRD_REVIEW.md (تقرير المراجعة النقدية ومعالجة الثغرات)', projectNext: 'اختَر معيار قبول غير وظيفي من PRD مشروعك. حدّد مصدر اعتماده ووحدة القياس والحدود وعدد المحاولات وكيف تتعامل مع النتائج الناقصة. دوّن سؤالًا مفتوحًا إذا لم يعتمد صاحب القرار المعيار، وسجّل نتيجة اختبار مشروعك لاحقًا دون الخلط مع التدريب.' },
  { slug: 'srs', family: 'python', anchor: 'srs-active-limit-local-lab', name: 'SRS: حد الطلبات والرفض بدون تغيير السجل', runtime: 'Python 3.11+', evidence: 'قارن أربع حالات للحد وست حالات لنطاق صاحب الطلب وتعريف النشاط المفترض أو المجهول؛ افحص الرد والمعرّفات والحالات قبل وبعد.', limit: 'نموذج اصطناعي في الذاكرة؛ لا يثبت صلاحيات التطبيق أو قاعدة البيانات أو سلامة التزامن.', projectOutput: 'docs/SRS.md (مواصفات السلوك ومعايير القبول Given/When/Then)', projectNext: 'اختَر قاعدة عمل معتمدة في مشروعك واربطها بمعرّف معيار قبول. اكتب حالة قبل الحد وعنده، مع الرد والسجل الفعلي المتوقع قبل وبعد. اترك النتيجة لم يُشغّل حتى تفحص التنفيذ الحقيقي في بيئة اختبار معزولة.' },
  { slug: 'git-project-docs', family: 'bash', anchor: 'git-ignore-history-local-lab', name: 'Git: التجاهل والتتبع والتاريخ', runtime: 'Bash · Git 2.32+', evidence: 'افحص الأسماء قبل قاعدة التجاهل وبعدها وبعد إزالة الملف من الفهرس؛ قارن اسم الملف في نسختين محفوظتين.', limit: 'مستودع مؤقت ببيانات وهمية؛ لا يفحص أسرار مشروعك ولا يمحو التاريخ ولا يرفع إلى GitHub.', projectOutput: '.gitignore لحماية الأسرار والملفات المحلية', projectNext: 'راجع قواعد التجاهل وأسماء الملفات المتتبعة والمرحلية محليًا في مشروعك المأذون دون طباعة قيمها. تأكد أن قالب الإعداد وهمي وآمن. إذا وجدت سرًا حقيقيًا متتبعًا أو مكشوفًا أوقف الرفع وأبطله أو دوّره أولًا، ثم عالج التاريخ مع المسؤول؛ لا تعتبر نجاح المختبر فحصًا لأسرار المشروع.' },
  { slug: 'github-docs-collaboration', family: 'bash', anchor: 'github-local-remote-lab', name: 'Git: الفرق بين Commit وPush', runtime: 'Bash · Git 2.32+', evidence: 'قارن المعرفات المحلية والبعيدة قبل الدفع وبعده، ثم افحص وجهتَي القراءة والدفع المختلفتين ومحتوى كل مستودع تدريبي.', limit: 'مستودع مؤقت على نفس الجهاز؛ لا يرفع إلى GitHub.', projectOutput: 'Pull Request مكتمل لمراجعة وثائق المشروع', projectNext: 'في مستودع مشروعك المأذون، قارن معرّف HEAD بمرجع نفس الفرع على GitHub بعد القراءة الفعلية. قبل مراجعة طلب الدمج سجّل المعرّفين أو اكتب إن الوصول للفرع لم يتأكد.' },
  { slug: 'user-flow-modeling', family: 'python', anchor: 'user-flow-coverage-local-lab', name: 'User Flow: تتبّع فروع القرار حتى النتيجة', runtime: 'Python 3.11+', evidence: 'تتبّع 20 حالة للمسارات والأجوبة، ثم ست حالات لجرد الأسهم والقرارات الزائدة أو الناقصة؛ مطابقة أسماء الأسهم لا تثبت صحة المسارات.', limit: 'روابط تدريبية مصنّفة يدويًا؛ لا يثبت تنفيذ الواجهة أو الخادم أو حفظ الحجز.', projectOutput: 'docs/user-flow.md', projectNext: 'اختَر رحلة مستخدم من مشروعك واربط كل قرار بمصدره. اتبع كل فرع متوقع حتى النتيجة المرئية أو حالة انتظار، وحدّد صاحب القرار، وسجّل ما لم يحسمه المصدر كسؤال. افحص الرحلة الحقيقية لاحقًا في بيئة اختبار معزولة؛ لا تستنتج نجاح التنفيذ من المخطط.' },
  { slug: 'conceptual-domain-model', family: 'python', anchor: 'domain-multiplicity-local-lab', name: 'Domain Model: التعددية ومصدر القرار', runtime: 'Python 3.11+', evidence: 'قارن 29 عينة تشمل الحدود المفترضة المستقلة والمفتوحة، الرصد الناقص، الصفر المرصود والتعارض، والهوية أو المعطيات غير الصالحة.', limit: 'ارتباطات اصطناعية؛ لا تثبت قاعدة عمل من العينة أو قيود قاعدة البيانات الحقيقية.', projectOutput: 'docs/diagrams/domain-model.md', projectNext: 'اختَر علاقة من نموذج مفاهيم مشروعك واكتب معناها بلغة صاحب المجال. اربط الحد الأدنى أو الأقصى بمصدر معتمد إن وُجد، وسجّل ما لم يُحسم كسؤال مفتوح. قارن العينات بالقرار دون استنتاج التعددية منها؛ لا تقفز إلى تصميم الجداول قبل حسم العلاقة.' },
  { slug: 'use-case-diagram', family: 'python', anchor: 'use-case-relations-local-lab', name: 'Use Case: التضمين الإلزامي والتمديد المشروط', runtime: 'Python 3.11+', evidence: 'قارن 17 حالة لفحص الأهلية وتقرير التلف، ومنها سجل ناقص وشرط مجهول وأحداث تخص محاولة أخرى.', limit: 'سجلات أحداث اصطناعية؛ لا تثبت صلاحيات النظام أو ترتيب الاستدعاءات أو حفظ البيانات.', projectOutput: 'docs/diagrams/use-case.md', projectNext: 'اختَر علاقة include أو extend في مخطط مشروعك واربطها بمصدر قرار. حدّد السلوك المطلوب والشرط (إن وُجد) واكتب حالة مقابلها، ثم اذكر كيف تعرف اكتمال السجل. افصل مراجعة المخطط عن نتائج فحص التنفيذ الفعلي.' },
  { slug: 'activity-diagram', family: 'python', anchor: 'activity-join-local-lab', name: 'Activity Diagram: دمج البدائل ومزامنة الفروع', runtime: 'Python 3.11+', evidence: 'قارن 32 حالة للبديل المختار ومزامنة الفروع، ومنها انتهاء فرع دون نجاح، نتيجة متعارضة أو مجهولة ودليل ناقص.', limit: 'أحداث اصطناعية في الذاكرة؛ لا تثبت تنفيذ التزامن الفعلي أو تسجيل التسليم أو حفظ البيانات.', projectOutput: 'docs/diagrams/activity-diagram.md', projectNext: 'اختَر نقطة دمج في مخطط مشروعك وحدّد هل تنتظر المسار البديل المختار أم كل الفروع المطلوبة. اربطها بقاعدة معتمدة، واذكر كيف تربط الأحداث بالمحاولة نفسها وتتعامل مع تكرارها أو نقصها. سجّل مراجعة المخطط منفصلة عن اختبار تنفيذ التزامن الحقيقي.' },
  { slug: 'state-diagram', family: 'python', anchor: 'state-transition-local-lab', name: 'State Diagram: صحة سجل الانتقالات', runtime: 'Python 3.11+', evidence: 'قارن 23 حالة لسجل انتقالات، منها قفز ممنوع أو دور خاطئ أو دليل ناقص أو عدم تطابق إصدار القراءة مع السجل.', limit: 'سجل اصطناعي؛ لا يثبت صلاحيات الخادم أو قاعدة البيانات أو المخزون أو التزامن.', projectOutput: 'docs/diagrams/state-diagrams.md', projectNext: 'اختَر كيانًا من مشروعك وحدّد نقطة بداية موثقة. اربط كل انتقال بحدث ودور وشرط معتمد، وراجع الحالة قبل وبعد والسجل الخاص بنفس الكيان. سجّل حدود اكتمال المصدر، وفرّق بين اتساق السجل وإثبات التنفيذ الحقيقي.' },
  { slug: 'relational-erd-design', family: 'python', anchor: 'erd-foreign-key-local-lab', name: 'ERD: المفتاح الأجنبي وإلزامية العلاقة', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'قارن قبول 1 و99 وNULL والصفوف المخزنة عند تفعيل القيد وتعطيله في اتصال تدريبي مستقل.', limit: 'قاعدتان في الذاكرة؛ لا يثبت ترحيل PostgreSQL أو قيود المشروع.', projectOutput: 'docs/database-review.md', projectNext: 'اختَر علاقة واحدة من ERD مشروعك. اكتب هل هي إلزامية، ثم في قاعدة اختبار معزولة بعد الترحيل جرّب مرجعًا موجودًا وآخر غير موجود وNULL. قارِن الصفوف الفعلية بالقاعدة المعتمدة.' },
  { slug: 'dbml-dbdiagram-io', family: 'node', anchor: 'dbml-relationship-local-lab', name: 'DBML: تدقيق المفتاح الأجنبي بعد التصدير', runtime: 'Node.js 22+ · npm · @dbml/core@13.1.1', evidence: 'قارن خمس صادرات DDL فعلية وحالتي رفض، وتحقق من وجهة المرجع ووجوده وإلزامية الحقل وسياسة الحذف.', limit: 'تصدير DDL نصي محلي؛ لا يثبت عرض المخطط أو مشاركة الرابط أو تشغيل PostgreSQL وقيوده.', projectOutput: 'docs/database.dbml', projectNext: 'اختَر علاقة من ERD المعتمد، وصدّر DDL فعليًا بالإصدار الموثق. في docs/database-review.md قارن وجهة المفتاح وإلزامية الحقل وسياسة الحذف مع المصدر، وسجّل مقتطف SQL أو تشخيص الأداة. احتفظ بالتصدير الفعلي فقط في docs/database.sql؛ لا تعتبر التصدير تنفيذًا للترحيل أو اختبارًا للقيود.' },
  { slug: 'sequence-diagram-modeling', family: 'python', anchor: 'sequence-message-local-lab', name: 'Sequence Diagram: ترتيب الرسائل قبل عرض النتيجة', runtime: 'Python 3.11+', evidence: 'قارن 36 حالة، منها قبول دون اكتمال، عرض مبكر، نتيجة طلب آخر، مرجع ملف مختلف أو مجهول، وقراءة ناقصة أو غير صالحة.', limit: 'سجلات رسائل اصطناعية؛ لا يثبت HTTP أو وجود ملف أو تشغيل خدمة أو قاعدة بيانات.', projectOutput: 'docs/diagrams/sequence-diagrams.md', projectNext: 'اختَر رحلة نجاح وفشل من مشروعك، واربط كل رسالة بالمرسل والمستلم ومعرّف الطلب ومصدر التوقع. حدّد متى يصبح عرض النتيجة مسموحًا وكيف تعرف إن السجل كامل، وافصل مراجعة المخطط عن فحص التنفيذ الفعلي.' },
  { slug: 'class-diagram-design', family: 'python', anchor: 'class-operation-local-lab', name: 'Class Diagram: مسؤولية العملية وتوقيعها', runtime: 'Python 3.11+', evidence: 'قارن 29 حالة لربط رسالة بكلاس وعمليته، منها تبديل معرّفين، توقيع غير موثق، مدخلات فارغة معروفة أو غياب قرار الربط والاكتمال.', limit: 'توقيعات تصميمية اصطناعية؛ لا يثبت تنفيذ العملية أو API أو قاعدة بيانات.', projectOutput: 'docs/diagrams/class-diagram.md', projectNext: 'اختَر رسالة من Sequence وحدّد قرار توزيع المسؤولية ومصدره. قارن الكلاس المستقبِل واسم العملية ومعاني وأنواع المدخلات بالترتيب والنتيجة. إذا بقي الربط أو جزء النموذج غير محسوم اكتب فجوة للمراجعة دون اعتماد كلاس مفترض؛ اختبر التنفيذ الحقيقي لاحقًا.' },
  { slug: 'ui-ux-roles-navigation', family: 'browser', anchor: 'role-navigation-local-lab', name: 'UI/UX: التنقل بعد تبديل الدور', runtime: 'Browser + JavaScript · HTML', evidence: 'بدّل الدور وراجع القائمة والوجهة الحالية والتركيز، وافحص مسارين غير محسومين ونسختين بعيب القائمة أو الوجهة القديمة.', limit: 'نموذج HTML محلي؛ لا يثبت تسجيل الدخول أو صلاحيات الخادم أو تنفيذ مسارات التطبيق.', projectOutput: 'docs/UI_UX_REQUIREMENTS.md مع نموذج التنقل المرتبط بالمهام والأدوار والمصادر', projectNext: 'اختَر دورًا ومهمته في مشروعك وحدّد الوجهة الابتدائية والوجهات المطلوبة وكيف يتغير التنقل عند تغيير الدور أو حالة الحساب. اربط القرارات بالمصدر وأبقِ المسارات المجهولة أسئلة. افحص أثر التبديل على العنصر الحالي ولوحة المفاتيح في التطبيق، واختبر صلاحيات الخادم منفصلة.' },
  { slug: 'ux-blueprint', family: 'browser', anchor: 'ux-recovery-local-lab', name: 'UX Blueprint: تعافي النموذج وحفظ المسودة', runtime: 'Browser + JavaScript · HTML', evidence: 'قارن خطأ الحقل وتصحيحه والرفض المؤكد والقبول التدريبي والنتيجة المجهولة؛ تحقق من المدخلات والتركيز وعدّاد المحاولات.', limit: 'محاكاة HTML محلية؛ لا يثبت نجاح API أو الحفظ الدائم أو سلوك قارئ الشاشة الحقيقي.', projectOutput: 'docs/UX_BLUEPRINT.md', projectNext: 'اختَر نموذجًا من رحلة مشروعك. اكتب الرسالة والحقل والتركيز والقيم التي تبقى والخطوة التالية لكل فرع. افصل رفضًا مؤكدًا عن نتيجة كتابة مجهولة، وحدّد آلية تحقق مأذونة قبل إعادة الإرسال. اختبر API والحفظ وإمكانية الوصول في التطبيق الفعلي منفصلة.' },
  { slug: 'screen-inventory', family: 'python', anchor: 'screen-inventory-local-lab', name: 'Screen Inventory: عقد الشاشة والبيانات المشروطة', runtime: 'Python 3.11+', evidence: 'قارن 25 حالة، منها بيانات التلف الناقصة والصورة غير المعتمدة والدور أو المصدر الخاطئ وقائمة البيانات الغائبة أو المكررة أو غير الصالحة.', limit: 'صفوف جرد اصطناعية؛ لا يثبت تنفيذ الإرجاع أو تحديث المخزون أو صلاحيات المستخدم.', projectOutput: 'docs/SCREEN_INVENTORY.md', projectNext: 'اختَر إجراء من جرد مشروعك واربطه بالشاشة والدور والمسار ومصدر القاعدة، ثم حدّد البيانات المطلوبة لكل فرع والنتيجة والأثر المتوقع. اترك الحقل أو المسار غير المعتمد سؤالًا، ولا تعتبر مراجعة الجرد اختبارًا للتنفيذ.' },
  { slug: 'stitch-reference-screen', family: 'python', anchor: 'reference-refinement-local-lab', name: 'Stitch: مراجعة تنقيح الشاشة المرجعية', runtime: 'Python 3.11+ (تجربة اختيارية)', evidence: 'قارن 12 سجلًا تدريبيًا للتنقيح، منها اختلاف السياق أو النسخة والارتفاع والوجهة والملاحظة الناقصة.', limit: 'ملاحظات تصميم اصطناعية؛ لا يثبت تشغيل Stitch أو قياس التصميم الفعلي أو اعتماده.', projectOutput: 'docs/STITCH_SCREEN_REFERENCES.md بحالة الشاشة ورابطها/معرفها أو سبب Not Run', projectNext: 'اختَر مشكلة محددة في شاشة مرجعية من مشروعك. قارن النسختين في نفس العرض والدور والحالة وحدّد ما يجب تغييره وما يبقى ثابتًا. سجّل الملاحظة والمصدر وما لم يُقَس، ولا تعتبر تطابق الصفات المحددة اعتمادًا بصريًا أو اختبارًا للتنفيذ.' },
  { slug: 'design-system-rules', family: 'browser', anchor: 'design-token-local-lab', name: 'Design System: الرموز الدلالية والقيم الثابتة', runtime: 'Browser · HTML/CSS · دون JavaScript', evidence: 'قارن لون الإجراء وشارة التوفر بين عينتين، ورابطًا ثابت اللون ونسختين معدلتين من CSS، مع إبقاء اللون غير المحسوم UNKNOWN.', limit: 'عينات CSS تدريبية؛ لا يثبت اعتماد الهوية أو مطابقة WCAG أو تنفيذ واجهة المشروع.', projectOutput: 'docs/DESIGN_SYSTEM_EVIDENCE.md', projectNext: 'اختَر رمزين مرئيين من مشروعك لهما نفس القيمة الآن لكن وظيفتان مختلفتان. سجّل مصدر كل رمز ومعناه وحالة اعتماده. قارن أثر تبديل رمز واحد في المكونات المأذون بمراجعتها، وافحص القيم المحسوبة واذكر القياسات التي لم تُنفّذ. لا تعيّن قيمة غير محسومة دون دليل.' },
  { slug: 'interactive-prototype', family: 'browser', anchor: 'prototype-return-local-lab', name: 'Prototype: الإلغاء والرجوع إلى سياق الرحلة', runtime: 'Browser + JavaScript · HTML', evidence: 'قارن الإلغاء وEscape وعودة التركيز والفلتر، وهوية العنصر في التفاصيل والتأكيد والنتيجة؛ إلغاء اختيار جديد يبقي آخر عنصر مؤكّد والعداد دون تغيير.', limit: 'محاكاة HTML محلية؛ لا يثبت تشغيل Stitch أو صلاحيات التطبيق أو الحفظ الدائم أو اختبار قابلية الاستخدام مع مستخدم.', projectOutput: 'docs/PROTOTYPE_JOURNEYS_AUDIT.md', projectNext: 'اختَر انتقالًا في نموذج مشروعك وسجّل المصدر والمشغل والوجهة، والفلتر أو الاختيار السابق والتركيز والأثر قبل وبعد. قارن الإلغاء مع التأكيد وحدّد نسخة النموذج وما جُرّب فعليًا مقابل المحاكاة أو Not Run.' },
  { slug: 'ai-coding-agent', family: 'bash', anchor: 'agent-staged-review-local-lab', name: 'AI Agent: مراجعة الفروقات قبل الاعتماد', runtime: 'Bash · Git 2.32+', evidence: 'قارن الحالة والفروقات المجهّزة وغير المجهّزة والملف الجديد قبل المحاكاة وبعدها.', limit: 'مستودع تدريبي مع محاكاة يدوية؛ لا يثبت تشغيل AI أو واجهة أو نشرًا.', projectOutput: 'docs/CODING_AGENT_SETUP.md', projectNext: 'قبل مهمة وكيل في مستودع مأذون، سجّل حالة الفروع والفروقات الموجودة والملفات الجديدة. بعد المهمة قارن السطور، افصل تعديلاتك السابقة عن المطلوبة وغير المتوقعة، ثم نفّذ فحص السلوك في بيئة اختبار. لا تعِد ملفًا كاملًا أو ترفع من غير مراجعة.' },
  { slug: 'google-ai-studio', family: 'node', anchor: 'mock-data-review-local-lab', name: 'AI Studio: مراجعة البيانات قبل استيرادها', runtime: 'Node.js 22+', evidence: 'قارن 14 حالة تشمل JSON صالحًا بمرجع خاطئ رغم وجوده، فئة غير محسومة، حقلًا مختلقًا، تكرارًا ودفعة ناقصة.', limit: 'ردود JSON اصطناعية مكتوبة يدويًا؛ لا يثبت تشغيل AI Studio أو API أو عرض الواجهة أو وجود قاعدة بيانات.', projectOutput: 'src/data/mock-data.json', projectNext: 'اختَر دفعة اصطناعية صغيرة من مشروعك وحدّد الحقول والمراجع والمعرّفات المطلوبة. في docs/AI_STUDIO_WORKFLOW.md وثّق مصدرها والرد الخام المنقّح ونتيجة كل فحص وما بقي سؤالًا. وافق على البيانات المطابقة قبل استبدال الملف، وسجّل تجربة AI Studio أو الواجهة أو Backend غير المنفذة كـ Not Run.' },
  { slug: 'agent-skills', family: 'python', anchor: 'skill-version-evidence-local-lab', name: 'Skill: بصمة النص والالتزام بالتعليمات', runtime: 'Python 3.11+', evidence: 'قارن بصمتي نص بنفس الاسم وست حالات للمصدر والسلوك.', limit: 'نصوص وسجلات اصطناعية؛ لا يثبت اكتشاف مهارة أو قراءة وكيل فعلي.', projectOutput: 'docs/PROJECT_AGENT_SKILLS.md', projectNext: 'اختَر مهارة ومهمة واحدة لا تحتاج تعديلًا. وثّق بصمة المصدر، ودليل النص المزوّد في التشغيل إن توفّر، والرد الفعلي وتغييرات الملفات. إذا دليل التحميل ناقص اترك النسخة غير مؤكدة؛ لا تعتبر جوابًا مقنعًا دليل تحميل.' },
  { slug: 'mcp-protocol', family: 'python', anchor: 'mcp-tool-result-local-lab', name: 'MCP: نتيجة أداة القراءة والدليل', runtime: 'Python 3.11+', evidence: 'صنّف عشرة سجلات مختارة من عدم الإرسال إلى مطابقة الشاشة والنسخة.', limit: 'سجلات اصطناعية؛ لا يثبت اتصال MCP أو صلاحياته أو قراءة خادم فعلي.', projectOutput: 'docs/MCP_FOUNDATIONS.md', projectNext: 'إذا اخترت MCP، وثّق أداة قراءة مأذونة وإصدار المضيف ومرجع عينة معلومة. قارِن الرد المنقّح بهوية الطلب والبيانات. إذا الرد مفقود أو طلب مدخلًا لا تدّعِ اكتمال العملية. إذا اخترت التصدير اليدوي اذكر أنّ اتصال MCP لم يُشغّل.' },
  { slug: 'stitch-mcp-integration', family: 'python', anchor: 'stitch-handoff-local-lab', name: 'Stitch MCP: مطابقة مرجع التصميم ونسخته', runtime: 'Python 3.11+', evidence: 'قارن 13 سجلًا تدريبيًا للمسارين، منها نطاق غير مؤكد، نسخة وسياق مختلفان، ملف مفقود، اسم مطابق وبصمة مختلفة ومصدر توكن مجهول.', limit: 'بصمات وبيانات تدريبية اصطناعية؛ لا يثبت اتصال Stitch MCP أو صلاحياته أو جودة التصميم أو اعتماده.', projectOutput: 'docs/STITCH_SCREEN_REFERENCES.md', projectNext: 'اختَر مرجع شاشة مأذونًا ومحدد النسخة والسياق، وثّق معرّف الشاشة المحلي والفعلي وبصمتي الملفات المقروءة إن توفرتا، وقارن مصدر وقيمة التوكن أو اكتب UNKNOWN. افصل حالة الاتصال الفعلي في docs/mcp/stitch-connection.md عن توثيق التصدير اليدوي؛ تطابق البصمة ليس اعتمادًا بصريًا أو تحققًا من صلاحيات الخادم.' },
  { slug: 'design-md-spec', family: 'browser', anchor: 'design-contrast-local-lab', name: 'DESIGN.md: قياس تباين النص في حالات الزر', runtime: 'Browser + JavaScript · HTML', evidence: 'قِس ألوان النص والخلفية والنسبة في default وhover وfocus-visible؛ قارن اقتراح اللون، وافصل outline عن حكم النص والخلفية المتدرجة UNKNOWN.', limit: 'قياس CSS للعينات التدريبية؛ لا يثبت مطابقة WCAG الشاملة أو اعتماد اللون أو اختبار مشروع الطالب.', projectOutput: 'docs/DESIGN_TOKENS.md', projectNext: 'اختَر مكوّنًا من مشروعك ووثّق نسخة المرجع ومصدر التوكن. قِس زوج النص والخلفية بالحالة الفعلية وحجم النص ووزنه، وقارن النسبة قبل التقريب بالحد المناسب؛ سجّل التركيز وفحوص الخلفيات المعقدة منفصلة. اقتراح اللون لا يصبح معتمدًا قبل المراجعة، ونجاح هذا القياس لا يثبت مطابقة الصفحة كلها.' },
  { slug: 'typescript-types', family: 'node', anchor: 'ts-json-list-local-lab', name: 'JSON: قراءة قائمة وفحص عقدها', runtime: 'Node.js 22+', evidence: 'قارن 11 نصًا: تركيب وشكل خاطئان، فارغ، صفر معلوم، بطاقة ناقصة ومختلطة، ومُعرّف مكرر مطابق أو متعارض، ونجاح.', limit: 'JavaScript مع بيانات اصطناعية؛ لا يثبت API أو عرض React أو فحص TypeScript.', projectOutput: 'docs/TYPESCRIPT_GUIDELINES.md', projectNext: 'اختَر عقد قائمة واحدًا في مشروعك. في اختبار معزول جرّب JSON ناقصًا وقائمة فارغة وقيمة صفر وبطاقة غير صالحة ومعرّفًا مكررًا. وثّق سياسة تفرد المعرّفات وكيف يميّز فاحص البيانات الفعلي حالات العقد، ثم اختبر واجهة العرض منفصلة.' },
  { slug: 'react-components-state', family: 'build', anchor: 'react-list-key-identity', name: 'React Keys: الحالة وهوية الصف', runtime: 'Next.js 15 App Router · React 19 · مشروع تدريب مهيأ', evidence: 'قارن معرّف العنصر المحدد في القائمتين قبل التبديل وبعده، ثم افحص عودة الترتيب وإزالة التحديد بعد إعادة الضبط.', limit: 'صفحة JSX وحالة محلية ببيانات اصطناعية؛ لا يثبت API أو حفظًا أو سلوك مكونات مشروعك.', projectOutput: 'docs/REACT_ARCHITECTURE.md', projectNext: 'اختَر قائمة قابلة لإعادة الترتيب في مشروعك فيها حالة داخلية لكل صف. في اختبار معزول سجّل معرّف العنصر المحدد قبل الترتيب وبعده، ثم بعد الفلترة أو الإزالة. تأكد أن الحالة تتبع هوية المورد حسب السلوك المعتمد؛ لا تكتفِ بعدد الصفوف أو لقطة ثابتة.' },
  { slug: 'tailwind-css-responsive', family: 'browser', anchor: 'tailwind-focus-order-proof', name: 'RTL: ترتيب العرض وترتيب Tab', runtime: 'Browser · HTML/CSS · دون JavaScript', evidence: 'قارن موضع الرابط ١ يمينًا أو يسارًا في الصفين عند 320 و1024px، ومسار Tab وShift+Tab وانتقال التركيز إلى عنوان القراءة.', limit: 'CSS مكافئ لفئات Tailwind بملف تدريبي RTL؛ لا يثبت بناء Tailwind أو إمكانية وصول مشروعك كله.', projectOutput: 'docs/TAILWIND_DESIGN_MAPPING.md', projectNext: 'اختَر صفًا من واجهتك فيه عناصر تفاعلية متسلسلة. حدّد ترتيب المصدر والمرئي المتوقع، ثم افحص فعليًا مواضع العناصر ومسار Tab وShift+Tab في عروض ضيقة وعريضة وفي الاتجاهين المعتمدين. سجّل أي فرق وتصحيحه دون أرقام tabindex موجبة.' },
  { slug: 'nextjs-app-router', family: 'build', anchor: 'next-navigation-state-example', name: 'Next.js Layout: بقاء الحالة أثناء التنقل', runtime: 'Next.js 15 App Router · React 19 · مشروع تدريب مهيأ', evidence: 'قارن عدادي التخطيط والصفحة قبل Link وبعده ثم بعد الرجوع برابط HTML، وافحص هل وصل طلب مستند جديد.', limit: 'مساران في مشروع تدريب محلي وحالة React في الذاكرة؛ لا يثبت حفظ البيانات أو سرعة التنقل أو النشر.', projectOutput: 'docs/NEXTJS_ROUTING_SPEC.md', projectNext: 'اختَر مسارين متجاورين من مشروعك يشتركان في تخطيط واحد. حدّد أي حالة يُفترض أن تبقى وأي حالة تبدأ من جديد. افحص انتقال Link وإعادة تحميل المستند في بيئة اختبار وسجّل النتيجة الفعلية والإصدار؛ إن احتجت حفظ مسودة فاختبر استمرارها بعد الخروج بشكل منفصل.' },
  { slug: 'frontend-architecture-planning', family: 'python', anchor: 'frontend-task-readiness-example', name: 'Frontend Plan: جاهزية المهام واعتماد المدخلات', runtime: 'Python 3.11+', evidence: 'قارن سبع حالات لأسماء الحقول والاعتماد، وسبع حالات لنوع الحقل ووحدته ومفردات الحالة والتصريح المجهول أو المختلف مع بقاء علامة البناء ناجحًا.', limit: 'سجلات اصطناعية؛ لا يثبت بناءً فعليًا أو اعتماد مراجع أو تنفيذ البطاقة.', projectOutput: 'docs/FRONTEND_TASKS.md', projectNext: 'اختَر مهمة تنتظر مخرجات مهمة أخرى في مشروعك. سجّل الحقول المطلوبة ومعرّف نسخة العقد ودليل مراجعتها واعتمادها وحالة الاعتماديات. إذا الدليل ناقص لا تخلط الجاهزية بالاكتمال؛ بعد اعتماد المدخلات ابدأ المهمة وافحص سلوكها الفعلي منفصلًا.' },
  { slug: 'ui-ux-pro-max-review', family: 'node', anchor: 'ux-contrast-rounding-proof', name: 'UI/UX: التباين قبل التقريب', runtime: 'Node.js 22+ (مسار المختبر)', evidence: 'احسب نسبة أربع عينات ثابتة؛ قارن 4.4781 و4.5422 قبل التقريب وافحص زوجي الألوان في الوضع الداكن.', limit: 'حساب لألوان sRGB صلبة ثابتة؛ لا يثبت وصولية الصفحة أو تشغيل مهارة UI/UX.', projectOutput: 'docs/UI_UX_PRO_MAX_AUDIT.md', projectNext: 'اختَر نصًا عاديًا من واجهة مشروعك. اقرأ الألوان المطبقة والخلفية الفعلية من المتصفح في الفاتح والداكن، سجّل النسبة غير المقرّبة ومعيار النص المناسب، ثم أعد الفحص بعد مراجعة التوكن؛ لا تعتبر نجاح لون واحد شهادة وصولية.' },
  { slug: 'spec-kit-workflow', family: 'python', anchor: 'spec-trace-local-lab', name: 'Spec Kit: تتبّع المعيار والنسخة والبناء', runtime: 'Python 3.11+', evidence: 'قارن تسع حالات: رابط خطة أو مهمة ناقص، معيار أو نسخة أو بناء مختلف، وسجل فحص مفقود أو مطابق أو مخالف.', limit: 'سجلات اصطناعية؛ لا يثبت تشغيل Spec Kit أو الاتساق الدلالي أو فحص المنتج.', projectOutput: 'specs/001-equipment-browsing/tasks.md', projectNext: 'اختَر معيار قبول تغيّر في ميزة مشروعك. سجّل هوية الميزة والمعيار والنسخة المعتمدة، وموضعهما في الخطة والمهام، ثم راجع معنى الربط والاعتماد. افحص السلوك على البناء المحدد وسجّل الدليل الحالي منفصلًا عن التاريخي؛ لا تعتبر تطابق الروابط نجاحًا للمنتج.' },
  { slug: 'frontend-incremental-implementation', family: 'browser', anchor: 'frontend-catalog-local-lab', name: 'Frontend: الفراغ والفشل وإعادة المحاولة', runtime: 'Browser + JavaScript · HTML', evidence: 'قارن التحميل والنجاح والقائمة الفارغة وعدم التطابق وفشل الرد، ثم افحص رقم المحاولة والبحث والصفوف عند الإعادة أو تعديل المدخلات.', limit: 'ملف محلي وبيانات اصطناعية؛ لا يثبت بناء React أو ربط API أو سباق الردود.', projectOutput: 'docs/FRONTEND_EXECUTION_LOG.md (سجل دورة التنفيذ والتحقق)', projectNext: 'اختَر قائمة من واجهة مشروعك. جرّب الحالات المعتمدة ببيانات اختبار، وسجّل النص الظاهر ومعرّفات النتائج والإجراء والتركيز. فرّق بين العدد المعلوم وغير المعروف، وتحقق من إعادة نفس الطلب أو بدء طلب جديد. وثّق إن كان المصدر تمثيليًا واختبر API الفعلي لاحقًا.' },
  { slug: 'python-backend-foundation', family: 'python', anchor: 'python-type-hints-lab', name: 'Python: التلميح النوعي وفحص المدخل', runtime: 'Python 3.11+', evidence: 'قارن تلميح النوع وحده بفحص سبع قيم JSON وفق قاعدة الحقل.', limit: 'ملف تدريبي فقط، دون حزم أو قاعدة بيانات.', projectOutput: 'docs/BACKEND_SETUP.md', projectNext: 'اختَر حقلًا من عقد مشروعك وحدّد أداة التحقق الفعلية وإصدارها. جرّب قيمتين حدّيتين بقيم اصطناعية واكتب هل التحقق رفضهما أو قبلهما. التلميح النوعي مش نتيجة الاختبار.' },
  { slug: 'postgresql-database-setup', family: 'python', anchor: 'migration-unique-local-lab', name: 'Migration: قيد فريد مع بيانات قديمة', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'اقرأ المكررات والصفوف والفهارس قبل محاولة القيد وبعد رفضها وبعد التصحيح الموثّق، ثم افحص رفض سجل جديد مكرر.', limit: 'قاعدة في الذاكرة؛ لا يثبت ترحيل PostgreSQL أو Django أو Alembic أو التزامن.', projectOutput: 'docs/MIGRATION_STRATEGY.md', projectNext: 'اختَر قيدًا جديدًا معتمدًا في مشروعك. على قاعدة اختبار معزولة تحتوي بيانات اصطناعية تمثّل النسخة القديمة، افحص القيم المخالفة قبل الترحيل. إن لم يوجد قرار تصحيح موثوق سجّل الحالة المفتوحة ولا تحذف صفوفًا عشوائيًا؛ ثم افحص تطبيق الترحيل الفعلي والصفوف والقيد.' },
  { slug: 'backend-architecture-api-contracts', family: 'python', anchor: 'api-pagination-tie-local-lab', name: 'API: الترقيم والمؤشر المركّب', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'قارن المعرّفات بين OFFSET والوقت وحده والوقت مع المعرّف بعد إضافة عنصر جديد.', limit: 'قاعدة في الذاكرة؛ لا يثبت API أو صلاحياته أو تجميد البيانات.', projectOutput: 'docs/API_CONTRACTS.md', projectNext: 'اختَر قائمة حقيقية في مشروعك وحدّد ترتيبها وطريقة الاستئناف والفلتر. جرّب في بيئة اختبار طلبَي صفحة وبينهما إضافة سجل؛ سجّل المعرّفات المتكررة أو المفقودة حسب العقد المعتمد.' },
  { slug: 'django-backend', family: 'framework', anchor: 'django-choices-constraint-proof', name: 'Django: خيارات النموذج وقيد قاعدة البيانات', runtime: 'Python · Django 5.2 · SQLite', evidence: 'قارن full_clean والحفظ دون الفحص وقيدي CheckConstraint وNOT NULL، ثم اقرأ معرّفات الصفوف وقيمها بعد الرفض.', limit: 'ثلاثة جداول تدريبية في SQLite بالذاكرة؛ لا يثبت ترحيلات مشروعك أو PostgreSQL أو صلاحياته.', projectOutput: 'docs/DJANGO_BACKEND_SETUP.md', projectNext: 'اختَر قاعدة حالة من ERD مشروعك. حدّد أين يفحصها النموذج وأين يحميها قيد التخزين. في قاعدة اختبار معزولة بعد الترحيل، جرّب قيمة مخالفة عبر مسار مسموح للاختبار ثم اقرأ الصفوف الفعلية. وثّق فرق التحقق والقيد، دون تعديل قاعدة الإنتاج.' },
  { slug: 'fastapi-backend', family: 'framework', anchor: 'fastapi-strict-contract-proof', name: 'FastAPI: التحقق المرن والصارم ونموذج الرد', runtime: 'Python · FastAPI · Pydantic v2 · httpx', evidence: 'قارن سبعة مدخلات في المسارين، ورموز 200 و422، واستدعاء المعالج والحقول العامة في الرد المقبول.', limit: 'TestClient داخل العملية ومعاينة تدريبية؛ لا يثبت اتصال HTTP خارجي أو قاعدة أو صلاحيات المشروع.', projectOutput: 'docs/FASTAPI_BACKEND_SETUP.md', projectNext: 'اختَر حقلًا من عقد FastAPI الفعلي. حدّد التحويلات المعتمدة حسب نوعه، وافحص في بيئة اختبار المدخل المسموح والمخالف والحقل الإضافي. سجّل الجسم والرمز وعدم الوصول للمعالج عند الرفض والحقول المعادة، وافحص التخزين والصلاحيات منفصلًا.' },
  { slug: 'auth-permissions', family: 'python', anchor: 'auth-current-role-local-lab', name: 'Authorization: الدور الحالي وملكية المورد', runtime: 'Python 3.11+', evidence: 'قارن ثماني حالات منها المالك، والدور القديم، والحساب المعطّل؛ افحص هل رجع معرّف الطلب أو لا.', limit: 'دالة سياسة وبيانات اصطناعية؛ لا يثبت JWT أو جلسة أو صلاحية endpoint حقيقي.', projectOutput: 'tests/test_auth_permissions.py', projectNext: 'اختَر قراءة مورد محمي في مشروعك. ببيئة اختبار مخوّلة، قارن حساب المالك وغير المالك وحسابًا تغيّر دوره أو تعطّل. وثّق نتيجة API الفعلية وعدم كشف السجل؛ نجاح دالة التدريب وحدها لا يكفي.' },
  { slug: 'services-selectors', family: 'python', anchor: 'services-transaction-rollback-lab', name: 'Rollback: حفظ عمليتين معًا', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'اقرأ الكمية وسجلات الحركة قبل الفشل وبعد التراجع وبعد النجاح.', limit: 'قاعدة في الذاكرة؛ لا يثبت قفل الصفوف أو التزامن.', projectOutput: 'docs/SERVICES_SELECTORS_ARCHITECTURE.md', projectNext: 'اختَر عملية بتكتب سجلين مترابطين. في اختبار معزول افتعل فشل الكتابة الثانية، وافحص قراءة السجلين بعد التراجع. وثّق الحالة قبل وبعد، ولا تغيّر قاعدة إنتاج.' },
  { slug: 'frontend-backend-integration', family: 'node', anchor: 'fetch-status-local-lab', name: 'HTTP: وصول الرد وحالته وتحليل JSON', runtime: 'Node.js 22+', evidence: 'قارن ردود 200 و404 و502 وإلغاء طلب قبل إرساله.', limit: 'خادم محلي مؤقت على 127.0.0.1؛ لا يثبت API المشروع أو جلسة المتصفح.', projectOutput: 'docs/FRONTEND_API_INTEGRATION.md', projectNext: 'اختَر طلب API لميزة واحدة. ببيئة اختبار وبيانات اصطناعية، قارن ردًّا ناجحًا ورد خطأ حسب العقد مع حالة الشاشة. سجّل الحالة والجسم المنقّح دون أسرار. إن لم يتوفر API فعلي لا تعتبر الرد الوهمي نتيجة ربط.' },
  { slug: 'full-stack-journey-testing', family: 'python', anchor: 'test-rejection-snapshot-proof', name: 'Testing: نفس الرد والعدد، لكن سجل تغيّر', runtime: 'Python 3.11+ · SQLite', evidence: 'قارن لقطات الصفوف قبل وبعد رفض الطلب؛ فحص العدد والجسم يمر رغم تغيير سجل آخر في النسخة المعيبة.', limit: 'أربع قواعد تدريب في الذاكرة وردود تمثيلية؛ لا يثبت HTTP أو صلاحيات المشروع.', projectOutput: 'docs/TEST_RESULTS.md بنتائج Passed / Failed / Not Run وأدلة التشغيل', projectNext: 'اختَر رحلة رفض واحدة في مشروعك. في قاعدة اختبار معزولة اقرأ السجلات المرتبطة قبل الطلب وبعده، وقارن القيم لا العدد فقط. سجّل الرد والأثر الفعلي والطبقة التي اختبرتها؛ لا تعتبر نجاح فحص العدد دليل سلامة الصفوف.' },
  { slug: 'database-performance-engineering', family: 'python', anchor: 'db-query-count-lab', name: 'N+1: عدّ الاستعلامات مع JOIN', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'قِس عدد الاستعلامات وقارن الصفوف وترتيبها على 5 و20 معدّة.', limit: 'قاعدة في الذاكرة؛ عدّ القراءة لا يثبت سرعة الشاشة.', projectOutput: 'docs/DATABASE_PERFORMANCE_REPORT.md', projectNext: 'اختَر قائمة موجودة في مشروعك. قِس عدد الاستعلامات وقارن الصفوف والترتيب قبل التعديل وبعده على نفس البيانات، وقِس الزمن منفصلًا إذا هدفك السرعة.' },
  { slug: 'redis-optional-infrastructure', family: 'python', anchor: 'cache-aside-clock-local-lab', name: 'Cache-aside: الإبطال وحدّ TTL', runtime: 'Python 3.11+', evidence: 'قارن الاسم وحالة hit/miss وعدّ قراءات المصدر عند 25 و59 و60 ثانية ثم بعد مسح المخبأ.', limit: 'قاموسان وساعة تدريبية؛ لا يختبر Redis أو الشبكة أو التزامن.', projectOutput: 'docs/REDIS_DECISION.md', projectNext: 'إذا ما ثبتت الحاجة للمخبأ، وثّق قرار التجاوز. إذا ثبتت، في بيئة اختبار قارن اسمًا عامًا قبل وبعد الإبطال وعند انتهاء الصلاحية على التطبيق الفعلي؛ سجّل مسار الفقد دون تغيير خدمة إنتاج.' },
  { slug: 'integrated-project-qa', family: 'browser', anchor: 'qa-row-action-name-proof', name: 'QA: أسماء أزرار الصف ونتيجة الإجراء', runtime: 'Browser + JavaScript · Accessibility Inspector', evidence: 'قارن الاسم المحسوب لزرّي تفاصيل قبل وبعد إضافة سياق المعدّة؛ جرّب Tab وEnter واقرأ المعرّف الذي ظهر.', limit: 'ملف HTML محلي؛ لا يثبت قارئ شاشة محددًا أو تخزينًا أو الامتثال الكامل لـWCAG.', projectOutput: 'docs/FINAL_QA_REPORT.md', projectNext: 'اختَر قائمة بأسماء متشابهة في مشروعك. في بيئة اختبار افحص اسم ومقاس وترتيب التركيز لكل زر، نفّذ الإجراء بالكيبورد وتحقق من معرّف المورد الفعلي. وثّق النتائج ونطاق الفحص، لا تكتفِ بالاسم أو التركيز وحده.' },
  { slug: 'docker-container-workflow', family: 'build', anchor: 'docker-compose-config-proof', name: 'Compose: متغير القالب وبيئة الحاوية', runtime: 'Python 3.11+ · Docker Compose · Linux/macOS/WSL', evidence: 'قارن المنفذين 8081 و8181 بعد الاستبدال، وبيئة الخدمة المحلولة، ورفض غياب القيمة المطلوبة.', limit: 'ملفات مؤقتة وconfig فقط؛ لا يثبت تشغيل المحرك أو بناء صورة أو توفر المنافذ أو الاتصال بقاعدة.', projectOutput: 'docs/DOCKER_DECISION.md', projectNext: 'إذا اخترت Compose، راجع تعريفًا تدريبيًا موثوقًا في مجلد منفصل واستخدم config --quiet للتحقق دون عرض المتغيرات السرية. سجّل مصدر متغير الاستبدال وما يخص بيئة الخدمة؛ اختبر الحاويات والاتصال في بيئة اختبار لاحقًا ولا تعتبر قبول الإعداد تشغيلًا.' },
  { slug: 'linux-server-operations', family: 'bash', anchor: 'linux-umask-local-lab', name: 'Linux: أوضاع إنشاء الملفات مع umask', runtime: 'Bash · Linux / GNU stat', evidence: 'قارن أوضاع الملفات والمجلدات الجديدة مع 077 و027، ثم أعد قراءة الوضع السابق.', limit: 'مجلد تدريب جديد، لا يغيّر صلاحيات النظام ولا يثبت وصول حساب الخدمة.', projectOutput: 'docs/LINUX_RUNTIME_NOTES.md إذا كانت إدارة Linux ضمن المسار', projectNext: 'إذا بتدير Linux في مشروعك، افحص أوضاع ملف تدريبي جديد ثم وصول حساب الخدمة في بيئة اختبار مخوّلة، دون تغيير أذونات النظام. لو الاستضافة مُدارة سجّل سبب التجاوز بدل ادّعاء الفحص.' },
  { slug: 'vercel-frontend-deployment', family: 'build', anchor: 'next-public-build-proof', name: 'Next.js: المتغير العام وقت بناء الإنتاج', runtime: 'Next.js App Router · Node/npm · Linux/macOS/WSL', evidence: 'في مشروع تدريب مهيأ، قارن ما يعرضه الزر عند بناء v1 وتشغيل v2 ثم بعد إعادة بناء v2.', limit: 'بناء وتشغيل محليان وقيمة عامة تدريبية؛ لا يثبت نشر Vercel أو API أو جاهزية قاعدة البيانات.', projectOutput: 'سجل إعدادات عامة يوضح متغيرات كل بيئة من دون قيم سرية', projectNext: 'راجع قيمة عامة غير سرية يستخدمها العميل في مشروعك وحدّد نسخة البناء وسياق المعاينة. في نسخة اختبار مستقلة قارن القيمة المعروضة قبل وبعد بناء جديد وسجّل الإصدار. افحص رابط النشر والطلب الفعلي منفصلًا إن كان مأذونًا؛ لا تتصل ببيئة إنتاج من المختبر.' },
  { slug: 'netlify-frontend-deployment', family: 'node', anchor: 'netlify-deploy-identity-proof', name: 'Deploy Preview: رابط ثابت وإصدار متغيّر', runtime: 'Node.js 22+', evidence: 'قارن معرّف المعاينة والرابط المرتبط بنسخة A قبل فشل B وبعد تمثيل نجاحها؛ اقرأ الإنتاج منفصلًا.', limit: 'نموذج HTTP محلي على 127.0.0.1؛ لا يثبت بناء أو نشر Netlify أو CDN أو DNS.', projectOutput: 'رابط Deploy Preview يمكن مراجعته قبل الإنتاج', projectNext: 'إذا اخترت Netlify، افحص رابط المعاينة المأذون ومعرّف النشر والـcommit من المصدر الفعلي قبل المراجعة وبعد أي بناء جديد. احفظ رابط النسخة المحددة؛ لا تساوِ نجاح المعاينة بنشر الإنتاج، وإذا لم تنشر اكتب لم يُنفّذ.' },
  { slug: 'backend-database-deployment', family: 'framework', anchor: 'backend-schema-readiness-proof', name: 'Readiness: الاتصال لا يعني جاهزية المخطط', runtime: 'Python · FastAPI · httpx · SQLite', evidence: 'قارن 18 ردًا: أربع حالات للحيوية والاتصال والمخطط، وست قواعد تدريب متطابقة الأعمدة بعلامات نطاق مختلفة أو غائبة.', limit: 'TestClient محلي وSQLite بالذاكرة؛ لا يثبت نشر Render أو PostgreSQL أو جاهزية الكتابة، ولا تثبت العلامة المصطنعة هوية قاعدة حقيقية.', projectOutput: 'رابط API عبر HTTPS ورابط نقطة صحة مفحوصة', projectNext: 'حدّد قراءة خفيفة تعتمد عليها الميزة ونقطة الصحة المعتمدة. افحصها في بيئة اختبار مخوّلة بوجود المخطط المتوقع وغيابه، مع مهلة مناسبة ودون تشغيل ترحيل عند طلب الصحة. سجّل الرد والأثر ونسخة المخطط، وتحقق من هدف القاعدة من مصدر مأذون قبل أي كتابة؛ اختبر النشر والاتصال الحقيقي منفصلًا أو سجّل لم يُنفّذ.' },
  { slug: 'project-operations-runbook', family: 'python', anchor: 'operations-restore-local-lab', name: 'Backup وRestore: قارن نقطة البيانات المستعادة', runtime: 'Python 3.11 / 3.12 · SQLite', evidence: 'اقرأ السجلات المستعادة وقارنها بالمصدر بعد إضافة سجل أحدث.', limit: 'ثلاث ملفات تدريب مؤقتة؛ لا يثبت تعافي التطبيق أو زمن الإنتاج.', projectOutput: 'docs/RESTORE_DRILL.md', projectNext: 'في بيئة معزولة ومخوّلة استعد نسخة تدريبية إلى هدف جديد منفصل. قارن سجلّات نقطة النسخ والمصدر، واختبر رحلة التطبيق واحسب الزمن الفعلي فقط إذا قسته. لا تستعد فوق الإنتاج.' },
  { slug: 'project-handoff-package', family: 'python', anchor: 'handoff-clean-clone-proof', name: 'Handoff: رابط تقرير في نسخة Git نظيفة', runtime: 'Python 3.11+ · Git 2.32+ · Linux/macOS/WSL', evidence: 'اقرأ رابط التقرير في ثلاث نسخ مستقلة: قبل التتبع، بعد commit، وبعد تعديلات محلية غير مضمّنة في commit.', limit: 'مستودعات مؤقتة محلية؛ لا يثبت رفع GitHub أو صلاحياته أو صحة تقرير الاختبار.', projectOutput: 'docs/HANDOFF.md', projectNext: 'في نسخة مستقلة مأذونة من الإصدار المحدد لمشروعك، جرّب روابط README ووثائق التسليم. إذا الملف مفقود افحص هل هو متتبّع أو مستثنى لحماية بيانات خاصة؛ جهّز نسخة آمنة للمشاركة وسجّل المعرّف والنتيجة، ولا ترفع كل الملفات عشوائيًا.' },
  { slug: 'project-demo-day', family: 'browser', anchor: 'demo-repeatable-fixture-proof', name: 'Demo Day: بداية مستقلة لكل بروفة', runtime: 'Browser + JavaScript · HTML', evidence: 'قارن الطلب الأول والثاني دون تجهيز ثم محاولة ببيانات تدريب جديدة؛ سجّل المتاح والعدد ومعرّف كل نتيجة.', limit: 'محاكاة في ذاكرة الصفحة فقط؛ لا يثبت API أو حفظًا دائمًا أو إعادة ضبط منتج حقيقي.', projectOutput: 'docs/DEMO_CHECKLIST.md', projectNext: 'اختَر رحلة عرض لميزة مشروعك. جهّز بيانات تدريب مستقلة مأذونة، سجّل حالة البداية ومعرّف النسخة ثم نفّذ الرحلة مرتين ببدايات معلومة. احتفظ بالملاحظات السابقة ولا تصفّر بيانات أو مخزونًا مشتركًا؛ إن تعذّرت البداية الآمنة، اختر بديلًا معلنًا.' },
  { slug: 'project-portfolio-entry', family: 'python', anchor: 'portfolio-latency-correctness-proof', name: 'Portfolio: السرعة مع صحة النتيجة', runtime: 'Python 3.11+', evidence: 'احسب الصحيح والخاطئ والأخطاء والوسيط للمحاولات الصحيحة قبل وبعد على 30 محاولة في كل مجموعة.', limit: 'سجلات زمن اصطناعية؛ لا يثبت قياس HTTP أو سرعة النظام أو أثره على المستخدمين.', projectOutput: 'docs/PORTFOLIO_ENTRY.md', projectNext: 'اختَر ادعاء أداء لمشروعك واستخدم نفس المدخلات والقواعد في قياسين معزولين، ثم قارن صحة النتائج وأعداد كل نوع خطأ والوسيط مع الاستبعادات. اذكر حدود العينة، ولا تدّعِ تحسن تجربة المستخدم إذا انخفضت صحة النتائج أو لم تقس الأثر.' },
] as const;

// Small optional starting experiments: choose an installed tool, not a new stack.
export const LOCAL_LAB_STARTER_OPTIONS = [
  { slug: 'tailwind-css-responsive', question: 'عندي فقط متصفح ومحرّر نصوص، حتى بدون JavaScript: هل ترتيب العرض هو نفسه ترتيب Tab؟',
    runNote: 'انسخ الكود الكامل إلى ملف HTML تدريبي جديد اسمه focus_order_lab.html وافتحه مباشرة. لا تحتاج JavaScript أو Node.js أو إنترنت. قارن موضع الرابطين في الصفين واضغط Tab وShift+Tab، ثم سجّل ما شاهدته. إذا قرأت الملف فقط ولم تجرّب التنقل، سجّل «لم يُنفّذ».' },
  { slug: 'project-demo-day', question: 'عندي متصفح مع JavaScript مفعّلة ومحرّر نصوص: كيف أبدأ كل تجربة من حالة معلومة؟',
    runNote: 'بتقدر تقرأ الكود بدون JavaScript. لتشغيل التجربة انسخه إلى ملف HTML تدريبي جديد اسمه demo_rehearsal_lab.html وافتحه بمتصفح فيه JavaScript مفعّلة. الملف التدريبي لا يحتاج إنترنت. إذا قرأت فقط أو كانت JavaScript معطّلة، سجّل «لم يُنفّذ».' },
  { slug: 'github-docs-collaboration', question: 'عندي Git: هل تسجيل التغيير محليًا يوصّله إلى مستودع آخر؟',
    runNote: 'احفظ المقطع الكامل في ملف تدريبي جديد مثل git_local_lab.sh وشغّل bash git_local_lab.sh من مجلد تدريب مستقل. المقطع ينشئ ثلاثة مستودعات مؤقتة محلية (نسخة عمل وطرفين بعيدين)؛ ما تقتطع أمر Push، وما في رفع إلى GitHub. إذا قرأت فقط، سجّل «لم يُنفّذ».' },
  { slug: 'python-backend-foundation', question: 'عندي Python: هل التلميح النوعي يمنع قيمة خاطئة وقت التشغيل؟',
    runNote: 'احفظ الكود في ملف تدريبي جديد اسمه quantity_lab.py وشغّل python quantity_lab.py أو python3 quantity_lab.py بدون خيار -O. لا تحتاج حزمًا إضافية أو قاعدة بيانات. إذا قرأت فقط، سجّل «لم يُنفّذ».' },
  { slug: 'typescript-types', question: 'عندي Node.js: هل JSON صالح يعني أن البيانات تطابق العقد؟',
    runNote: 'احفظ الكود في ملف تدريبي جديد اسمه json_list_lab.mjs وشغّل node json_list_lab.mjs. هذا فحص JavaScript وقت التشغيل، لا مترجم TypeScript ولا طلب API ولا يحتاج حزم npm. إذا قرأت فقط، سجّل «لم يُنفّذ».' },
] as const satisfies readonly { slug: typeof LOCAL_LABS[number]['slug']; question: string; runNote: string }[];

export function localLabStarterOptions<T extends { slug: string }>(labs: readonly T[]) {
  return LOCAL_LAB_STARTER_OPTIONS.flatMap(option => {
    const lab = labs.find(item => item.slug === option.slug);
    return lab ? [{ question: option.question, runNote: option.runNote, lab }] : [];
  });
}

// Problem-first entry points, grouped by what the learner is trying to verify.
export const LOCAL_LAB_QUESTION_GROUPS = [
  { id: 'work', label: 'تغييرات الكود والوكيل' },
  { id: 'interface', label: 'الواجهة والبيانات المعروضة' },
  { id: 'backend', label: 'العقود وقاعدة البيانات والاختبار' },
  { id: 'delivery', label: 'التشغيل والتسليم والنتائج' },
] as const;
type LabQuestionGroup = typeof LOCAL_LAB_QUESTION_GROUPS[number]['id'];

export const LOCAL_LAB_STARTING_QUESTIONS = [
  { group: 'work', slug: 'project-idea-mvp', question: 'عندي شاشات وخطوات كثيرة، كيف أعرف إن رحلة MVP توصل المستخدم إلى النتيجة المطلوبة؟' },
  { group: 'work', slug: 'discovery-grill-me', question: 'صاحب المشروع قال ممكن، هل أعتمد الجواب كقاعدة أم أترك السؤال مفتوحًا؟' },
  { group: 'work', slug: 'prd-specification', question: 'عندي تقرير سرعة البحث، كيف أعرف إذا تحقق معيار القبول بدون تجاهل المحاولات الفاشلة أو الناقصة؟' },
  { group: 'work', slug: 'srs', question: 'ظهر رفض صحيح وبقي عدد الطلبات كما هو، كيف أتأكد إنه ما تغيّر سجل بالغلط؟' },
  { group: 'work', slug: 'git-project-docs', question: 'ضفت .gitignore، ليش الملف لسه متتبّع أو موجود في تاريخ Git؟' },
  { group: 'work', slug: 'github-docs-collaboration', question: 'عملت Commit، ليش التعديل مش موجود على الفرع البعيد؟' },
  { group: 'work', slug: 'conceptual-domain-model', question: 'كل الطلبات في العينة مرتبطة بمعدة واحدة، هل هذا يثبت الحد الأقصى للعلاقة في Domain Model؟' },
  { group: 'work', slug: 'use-case-diagram', question: 'الطلب اترفض بعد الفحص، هل include تحقق؟ ومتى يكون تقرير التلف extend مطلوبًا؟' },
  { group: 'work', slug: 'activity-diagram', question: 'كيف أعرف إن نقطة الدمج تنتظر المسار المختار فقط أو اكتمال كل الفروع، حتى لو تكرر حدث؟' },
  { group: 'work', slug: 'class-diagram-design', question: 'العملية موجودة بنفس الاسم، كيف أعرف إنها عند الكلاس الصحيح وتستقبل المعرّفات بالمعنى والترتيب الصحيح؟' },
  { group: 'work', slug: 'ai-coding-agent', question: 'كيف أراجع تغييرات الوكيل بدون ما أخلطها مع شغلي السابق؟' },
  { group: 'work', slug: 'mcp-protocol', question: 'كيف أميّز رد أداة MCP من دليل إن القراءة تمت فعلًا؟' },
  { group: 'work', slug: 'frontend-architecture-planning', question: 'الوكيل قال إن البناء نجح، هل مدخلات المهمة التالية معتمدة فعلًا؟' },
  { group: 'work', slug: 'spec-kit-workflow', question: 'تغيّر معيار القبول، كيف أعرف إن الخطة والمهام ودليل الفحص لنفس النسخة؟' },
  { group: 'interface', slug: 'user-flow-modeling', question: 'المخطط فيه كل الشاشات والقرارات، كيف أعرف إن كل فرع بيوصل للنتيجة الصحيحة بدل ما يوقف المستخدم؟' },
  { group: 'interface', slug: 'state-diagram', question: 'طلبان ظاهرين بنفس الحالة النهائية، كيف أتأكد إن سجل الانتقالات صحيح وما فيه قفزة أو دليل ناقص؟' },
  { group: 'interface', slug: 'sequence-diagram-modeling', question: 'الطلب انقبل، كيف أتأكد إن الرابط ما ظهر قبل وصول نتيجة صالحة لنفس الطلب؟' },
  { group: 'interface', slug: 'ui-ux-roles-navigation', question: 'بدّلت الدور وتغيّرت القائمة، كيف أتأكد إن الوجهة والتحديد ما ظلوا للدور السابق؟' },
  { group: 'interface', slug: 'ux-blueprint', question: 'رفض النموذج أو انقطع الرد، كيف أحافظ على المدخلات وأميّز التصحيح من نتيجة الحفظ المجهولة؟' },
  { group: 'interface', slug: 'screen-inventory', question: 'ظهر حقل صورة في التصميم، كيف أتأكد إن البيانات المطلوبة لكل إجراء ما فيها شرط مخترع؟' },
  { group: 'interface', slug: 'stitch-reference-screen', question: 'عدّلت ارتفاع الزر في الشاشة المرجعية، كيف أعرف إن التنقيح ما غيّر الوجهة أو باقي القرارات؟' },
  { group: 'interface', slug: 'design-system-rules', question: 'لون زرّ الإجراء وشارة التوفر متساويان، هل لازم يتغيروا مع بعض كل مرة بتتغيّر الهوية؟' },
  { group: 'interface', slug: 'interactive-prototype', question: 'رجعت من تفاصيل المعدة أو ألغيت نافذة، كيف أتأكد إن الفلتر والتركيز رجعوا وما تكرر التأكيد؟' },
  { group: 'interface', slug: 'google-ai-studio', question: 'النموذج أعطاني JSON صالح وفئة موجودة، كيف أعرف إن البيانات بتطابق المصدر والدفعة المطلوبة؟' },
  { group: 'interface', slug: 'stitch-mcp-integration', question: 'وصلني ملف تصميم بنفس اسم المرجع، كيف أتأكد إنه نفس النسخة والسياق ومصدر التوكن مش تقدير؟' },
  { group: 'interface', slug: 'design-md-spec', question: 'لون زر الإعارة بالوثيقة معروف، كيف أقيس تباين النص بالحالة العادية والمرور والتركيز بدل التخمين؟' },
  { group: 'interface', slug: 'typescript-types', question: 'وصلني JSON، كيف أتأكد إن شكل البيانات صحيح؟' },
  { group: 'interface', slug: 'react-components-state', question: 'علّمت صفًا ثم بدّلت ترتيب القائمة، ليش التحديد انتقل لعنصر ثاني؟' },
  { group: 'interface', slug: 'tailwind-css-responsive', question: 'غيّرت ترتيب العرض في RTL، هل صار ترتيب Tab يتبع نفس الترتيب؟' },
  { group: 'interface', slug: 'nextjs-app-router', question: 'انتقلت لصفحة ثانية باستخدام Link، ليش حالة التخطيط بقيت وحالة الصفحة بدأت من جديد؟' },
  { group: 'interface', slug: 'ui-ux-pro-max-review', question: 'التباين ظاهر 4.5 بعد التقريب، هل النص اجتاز الفحص فعلًا؟' },
  { group: 'interface', slug: 'frontend-incremental-implementation', question: 'القائمة ما فيها صفوف، كيف أعرف إذا التحميل فشل أو ما في نتائج تطابق البحث؟' },
  { group: 'interface', slug: 'integrated-project-qa', question: 'كل زر اسمه تفاصيل، كيف أتأكد أن الاسم والإجراء يخصّان الصف الصحيح؟' },
  { group: 'backend', slug: 'dbml-dbdiagram-io', question: 'نجح تصدير DBML، كيف أتأكد إن المرجع بيربط الطالب مش المعدة، وإن القيد وسياسة الحذف صح؟' },
  { group: 'backend', slug: 'postgresql-database-setup', question: 'الترحيل رفض قيدًا جديدًا، كيف أفحص البيانات القديمة؟' },
  { group: 'backend', slug: 'django-backend', question: 'Django رفض قيمة عند التحقق، هل قاعدة البيانات ترفض حفظها أيضًا؟' },
  { group: 'backend', slug: 'fastapi-backend', question: 'ليش FastAPI قبِل النص "2" بدل العدد 2؟' },
  { group: 'backend', slug: 'auth-permissions', question: 'المستخدم مسجّل، هل يحق له قراءة هذا الطلب؟' },
  { group: 'backend', slug: 'full-stack-journey-testing', question: 'الطلب اترفض وعدد الصفوف ثابت، هل بقيت قيم السجلات كما هي؟' },
  { group: 'backend', slug: 'database-performance-engineering', question: 'القائمة بتعمل استعلامات كثيرة، كيف أعدّها وأقارن النتائج؟' },
  { group: 'delivery', slug: 'docker-container-workflow', question: 'ليش قيمة ملف الاستبدال في Compose مش موجودة داخل بيئة الحاوية؟' },
  { group: 'delivery', slug: 'vercel-frontend-deployment', question: 'غيّرت قيمة عامة في Next.js لكن المتصفح لسه بيعرض القيمة القديمة، ليش؟' },
  { group: 'delivery', slug: 'backend-database-deployment', question: 'الاتصال بقاعدة البيانات ناجح، ليش فحص جاهزية التطبيق يفشل؟' },
  { group: 'delivery', slug: 'project-operations-runbook', question: 'عندي نسخة احتياطية، شو لازم أقرأ بعد استعادتها؟' },
  { group: 'delivery', slug: 'project-handoff-package', question: 'التقرير موجود عندي، ليش رابط الزميل في نسخة Git جديدة ما بيفتحه؟' },
  { group: 'delivery', slug: 'project-portfolio-entry', question: 'الوسيط صار أقل، كيف أتأكد أن النتائج ما صارت أسوأ؟' },
] as const satisfies readonly { group: LabQuestionGroup; slug: typeof LOCAL_LABS[number]['slug']; question: string }[];

export function localLabStartingQuestions<T extends { slug: string }>(labs: readonly T[]) {
  return LOCAL_LAB_STARTING_QUESTIONS.flatMap(item => {
    const lab = labs.find(lab => lab.slug === item.slug);
    return lab ? [{ group: item.group, question: item.question, lab }] : [];
  });
}

export function localLabQuestionGroups<T extends { group: LabQuestionGroup }>(questions: readonly T[]) {
  return LOCAL_LAB_QUESTION_GROUPS.flatMap(group => {
    const members = questions.filter(question => question.group === group.id);
    return members.length ? [{ ...group, members }] : [];
  });
}

export function includedLocalLabs(topics: readonly Pick<TopicItem, 'slug' | 'number' | 'htmlContent'>[]) {
  // The archive can contain a subset of lessons. Only list actual authored targets.
  return LOCAL_LABS.flatMap(lab => {
    const topic = topics.find(item => item.slug === lab.slug);
    return topic?.htmlContent.includes(`id="${lab.anchor}"`)
      ? [{ ...lab, number: topic.number, path: `course/topics/${lab.slug}/lesson.html` }]
      : [];
  });
}

// Sort a copy of the actually included lab records, not the complete topic catalog.
export function localLabsByTopicNumber<T extends { number: string }>(labs: readonly T[]) {
  return [...labs].sort((first, second) => Number(first.number) - Number(second.number));
}

export function localLabDirectoryLinkId(slug: string) {
  return `learn-lab-${slug}`;
}

export const LOCAL_LAB_LOG_FILENAME = LOCAL_LAB_LOG_RESOURCE.filename;
export const LOCAL_LAB_BEFORE_RUN_GUIDE = 'اقرأ حالة البداية وقاعدة المثال، ثم اكتب توقعك ومصدره في نسخة من سجل التدريب قبل التشغيل. لا تنقل المخرجات المكتوبة في الشرح إلى خانة المرصود. إذا لم تشغّل الكود، أبقِ الحالة «لم يُنفّذ».';
export const LOCAL_LAB_AFTER_RUN_GUIDE = 'كمّل نفس السجل اللي جهّزته قبل التشغيل بالمخرجات الفعلية والفرق وحدود الدليل. إذا أعدت التجربة، احتفظ بالسجل السابق وابدأ نسخة جديدة. سجل التدريب مستقل عن تقرير مشروعك الحقيقي.';

export const LOCAL_LAB_LOG = `# سجل مختبر محلي — نسخة فارغة

هذا سجل تدريب مستقل، مش تقرير اختبار لمشروعك الحقيقي. انسخ القالب لكل تشغيل؛ لا تضع أسرارًا أو بيانات حقيقية أو سجلات مستخدمين.

## قبل التشغيل

- اسم المختبر / رقم الموضوع الأساسي أو محاضرة الإنتاج:
- اسم ملف المصدر (إن وُجد):
- رابط المثال أو معرّف نسخة الكود:
- تاريخ ووقت التجربة والمنطقة الزمنية:
- النظام وإصدار أداة التشغيل الفعلي:
- أمر فحص تجهيز الأداة ونتيجته الفعلية (أو لم يُفحص):
- وضع تأكيدات Python عند الحاجة (الأمر والنتيجة؛ أو غير منطبق مع السبب):
- المدخلات التدريبية أو حالة البداية:
- ماذا أتوقع أن يظهر؟
- أمر التشغيل الفعلي أو خطواته:

افصل فحص تجهيز الأداة عن تشغيل المختبر نفسه. ظهور إصدار مناسب أو تأكيدات مفعّلة لا يعني أن المختبر شُغّل.

## بعد التشغيل

- حالة التنفيذ: لم يُنفّذ
- المخرجات الفعلية: [اتركها فارغة حتى تشغّل الكود]
- معرّف الشاهد أو مسار الملف بعد مراجعة محتواه:
- المطابقة مع المتوقع: لم يُتحقق منها
- الفرق أو الخطأ المرصود إن وُجد:
- ما الذي لم يثبته المختبر؟
- خطوة إعادة الفحص أو سبب عدم التشغيل:

إذا أوقف شرط الحماية التجربة قبل تنفيذ الحالات (مثل Checks not run)، سجّل عائق التجهيز وأبقِ حالة المختبر «لم يُنفّذ». سجّل رسالة التوقف دون اعتبارها نتائج الحالات. إذا أعدت التجربة، احفظ سجل المحاولة السابقة واذكر ما غيّرته. لا تنقل النتائج المتوقعة إلى خانة المخرجات الفعلية.

## خطوة لاحقة في مشروعك (خطة فقط)

- الحالة التي سأفحصها في بيئة تجريبية معزولة:
- معيار القبول الذي سأقارنه:
- مرجع تقرير المشروع عند التنفيذ:

لأدلة مشروعك الحقيقي، نفّذ فحوصه المعزولة وسجّلها في تقرير نتائجه بدل الاعتماد على هذا المختبر. اترك النتيجة في تقرير المشروع «لم يُنفّذ» ما لم تختبرها فعلًا.
`;
