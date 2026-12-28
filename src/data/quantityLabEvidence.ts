// Actual reference runs on different source bytes. Neither is a learner result.
export const QUANTITY_LAB_PREVIOUS_REFERENCE = {
  time: '2026-12-25 06:41:20 UTC',
  runtime: 'Linux · Python 3.12.16',
  command: 'python3 quantity_lab.py',
  sourceSha256: 'a981ff00f152c56b4e2a4e25d5aa18afdd1cf22e4e12da944f8b81b579099bc6',
  outputSha256: '728259c0fbc24d03d06c263a685137fa2b7fc78108b75dc825758c25f5da6162',
  result: 'رمز الخروج 0؛ stderr فارغ (0 بايت). تطابق المتوقع مع السطور الثمانية في هذه المحاولة.',
  note: 'هذا المرجع السابق يخص بايتات المصدر قبل إضافة الحارس الذي يمنع تشغيل العينة مع تعطيل assert. أعيد التشغيل على المصدر الحالي؛ بصمة المخرجات تطابقت لكن بصمة المصدر مختلفة. لا تنسب تشغيل نسخة قديمة إلى نسخة جديدة لم تُفحص.',
} as const;

// The current downloaded source was re-run in an isolated training folder.
export const QUANTITY_LAB_EVIDENCE = {
  slug: 'python-backend-foundation',
  anchor: 'python-type-hints-lab',
  filename: 'quantity_lab.py',
  topicNumber: '38',
  time: '2026-12-28 12:40:05 UTC',
  runtime: 'Linux · Python 3.12.16',
  command: 'python3 quantity_lab.py',
  hashCommand: `python -c "from pathlib import Path; import hashlib; print(hashlib.sha256(Path('quantity_lab.py').read_bytes()).hexdigest())"`,
  hashHelp: 'من مجلد الملف التدريبي نفسه انسخ الأمر التالي كسطر واحد (التفاف العرض ليس سطرًا جديدًا)، وشغّله. بدّل python إلى python3 إذا كان هذا اسم المفسّر عندك. يقرأ بايتات الملف فقط ولا يشغّل المختبر أو يرسله لأي جهة. إذا تعذّر فحصه سجّل البصمة غير متحققة. اختلاف نهاية السطر أو الترميز يكفي لتغيير البصمة، حتى لو بدا الكود متشابهًا؛ التطابق يثبت نفس بايتات المصدر فقط، مش إنك شغّلته.',
  sourceSha256: '3ba147dc44165577edc16dae3a33c26f042d03e03bc30a751a28db6e4c043394',
  outputSha256: '728259c0fbc24d03d06c263a685137fa2b7fc78108b75dc825758c25f5da6162',
  expected: 'التلميح وحده يطبع abc. بعد التحقق تُقبل قيمة العدد 2 وتُرفض القيم الست الأخرى؛ نتوقع خروجًا بالرمز 0.',
  observed: [
    'Hint only: Quantity: abc',
    '2: accept',
    '"2": reject',
    'true: reject',
    '0: reject',
    '-1: reject',
    '2.5: reject',
    'null: reject',
    '',
  ].join('\n'),
  result: 'رمز الخروج 0؛ stderr فارغ (0 بايت). تطابق المتوقع مع السطور الثمانية في هذه المحاولة.',
  inputs: 'ملف المصدر التدريبي الحالي دون تعديل، بعد إضافة حارس فحوص assert؛ سبع قيم JSON محدّدة داخل الكود ونداء التلميح بالنص abc؛ مجلد تدريب مؤقت مستقل.',
  limit: 'لا يثبت صلاحيات أو مخزونًا أو نقطة API أو قاعدة بيانات، ولا استجابة برنامج الطالب. لم يُفحص جسم JSON تالف نحويًا.',
  next: 'خطة مشروعك: اتفق على قبول النص الرقمي من عدمه، واختبر القيم في عقد API داخل بيئة اختبار معزولة. حالة هذا الفحص: لم يُنفّذ.',
  scope: 'هذا سجل تشغيل مرجعي تم بالفعل أثناء إعداد الدورة؛ مش نتيجتك أنت. اعمل نسخة جديدة من السجل الفارغ واكتب توقعك قبل تشغيل ملفك، ثم سجّل مخرجاتك الفعلية. قارن بصمة المصدر؛ إذا اختلفت، لا تنسب سجل المحاولة القديمة لنسختك.',
} as const;

// Independent follow-up on the same downloaded bytes, not a learner result.
export const QUANTITY_LAB_MODE_REFERENCE = {
  "time": "2026-12-28 17:36:52 UTC",
  "runtime": "Linux · Python 3.12.16",
  "sourceSha256": "3ba147dc44165577edc16dae3a33c26f042d03e03bc30a751a28db6e4c043394",
  "normalOutputSha256": "728259c0fbc24d03d06c263a685137fa2b7fc78108b75dc825758c25f5da6162",
  "diagnosticCommand": "python3 -c \"import sys; print(sys.flags.optimize, __debug__)\"",
  "method": "مقارنة فعلية لاحقة على نفس بايتات الملف، وليست تعديلًا للسجلين السابقين. لكل محاولة نفّذنا فحص وضع المفسّر أولًا، ثم شغّلنا quantity_lab.py بالمفسّر نفسه وبنفس إعدادات البيئة والخيار؛ الأرقام أدناه مرصودة لكل عملية على حدة.",
  "guardMessage": "Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.",
  "decision": "في الوضع العادي ظهر نفس ناتج السطور الثمانية. الحالات الثلاث الأخرى أثبتت أن شرط الحماية رفض بدء التجربة؛ لا تسجّلها فشلًا أو نجاحًا لحالات المختبر أو للمنتج. لا تنقل هذه النتائج إلى سجلك الشخصي؛ سجّل ما يحدث عندك.",
  "rows": [
    {
      "id": "normal",
      "setting": "تشغيل عادي",
      "modeSpec": "PYTHONOPTIMIZE unset · no -O",
      "preflight": "0 True",
      "exitCode": 0,
      "stdoutBytes": 106,
      "stderrBytes": 0,
      "caseStatus": "نُفّذت التجربة"
    },
    {
      "id": "flag-O",
      "setting": "خيار التحسين",
      "modeSpec": "-O · PYTHONOPTIMIZE unset",
      "preflight": "1 False",
      "exitCode": 1,
      "stdoutBytes": 0,
      "stderrBytes": 65,
      "caseStatus": "لم تُنفّذ الحالات"
    },
    {
      "id": "env-1",
      "setting": "متغير البيئة (1)",
      "modeSpec": "PYTHONOPTIMIZE=1 · no -O",
      "preflight": "1 False",
      "exitCode": 1,
      "stdoutBytes": 0,
      "stderrBytes": 65,
      "caseStatus": "لم تُنفّذ الحالات"
    },
    {
      "id": "env-2",
      "setting": "متغير البيئة (2)",
      "modeSpec": "PYTHONOPTIMIZE=2 · no -O",
      "preflight": "2 False",
      "exitCode": 1,
      "stdoutBytes": 0,
      "stderrBytes": 65,
      "caseStatus": "لم تُنفّذ الحالات"
    }
  ]
} as const;

// A worked interpretation of the reference run, not an assessment record.
// The rubric names are the actual two criteria in topic 38.
export const QUANTITY_RUBRIC_BRIDGE = {
  heading: 'كيف تربط سجل التدريب بمعيارَي التقييم؟',
  paragraphs: [
    'في السجل المرجعي نجحت المحاولة المحددة: تحقق الكود التدريبي من سبع قيم، وخرج بالرمز 0. عندنا نسخة المفسّر والأمر وبصمة المصدر والمخرجات. لكن سؤال ورقة دليل التقييم مختلف: شو الدليل على مخرج مشروعك أنت؟',
    'معيار «إعادة البيئة»: هذا السجل يوضح شكل توثيق أمر ونسخة ونتيجة فحص. لا يثبت أن زميلًا أعاد إعداد مشروعك من README وملف التبعيات. الخطوة التالية في مشروعك: سجّل نسخة المصدر ونسخة Python، جهّز بيئة معزولة من التبعيات الموثقة، وشغّل أمر الفحص المتفق عليه. اكتب ما شاهدته أو «لم يُنفّذ» إذا ما شغّلته.',
    'معيار «حد الأسرار»: تشغيل quantity_lab.py لم يفحص قالب .env.example أو قاعدة تجاهل .env في مشروعك. لا تستنتج سلامة الأسرار من غيابها في مخرجات التدريب. المطلوب: أسماء المتغيرات فقط، قاعدة التجاهل، وفحص أن ملف الإعداد غير متتبّع في Git. عدم تتبّعه الآن لا يثبت خلو تاريخ المستودع من أسرار. لا تطبع قيم المتغيرات أو عنوان اتصال يحتوي كلمة مرور.',
    'الخلاصة لهذه الحالة: دليل التدريب موجود، لكن فحص المعيارين على مشروع الطالب لم يُنفّذ في هذا السجل. لا تختَر درجة بالنيابة عن الطالب. في ورقتك الفارغة، دوّن مرجع دليل مشروعك الفعلي وحدوده، واترك التقييم غير محدد إذا ما عندك دليل كافٍ.',
  ],
} as const;

// Preserve leading dots and punctuation inside technical names in RTL prose.
export function quantityRubricParts(paragraph: string) {
  return paragraph.split(/(quantity_lab\.py|\.env\.example|\.env|README|Python|Git)/g)
    .map((text, index) => ({ text, technical: index % 2 === 1 }));
}
