export const preparePrompt = `أعمل على مشروع [PROJECT_NAME]، المجال: [DOMAIN]، المستخدمون: [TARGET_USERS].
هذا موضوع: [TOPIC_TITLE].
اقرأ وثائق المشروع المتاحة وحدد ما هو مؤكد وما هو ناقص قبل التنفيذ.
نفّذ المخرج التالي فقط: [NEXT_DELIVERABLE].
اربط كل قرار بمصدره، ولا تخترع سلوكًا أو تقنية أو بيانات غير موثقة.
قبل التعديل اذكر الملفات التي ستتغير ومعايير القبول.
بعد التعديل شغّل الفحص المناسب، ثم لخّص النتيجة وتوقف.`;

export const reviewPrompt = `أنت Reviewer مستقل لمشروع [PROJECT_NAME].
راجع مخرج [TOPIC_NUMBER]: [TOPIC_TITLE] مقابل PRD وSRS وأي تصميم أو عقد متاح.
اكتب جدولًا من PASS وFAIL وOPEN QUESTION وأرفق دليلًا لكل حكم.
افحص الاتساق، الحالات الحدية، قابلية التحقق، وعدم إضافة نطاق غير معتمد.
اقترح أعلى عيب تأثيرًا فقط، ثم توقف وانتظر الاعتماد دون أن تعدّل أو تنشر شيئًا.`;

export const handoffPrompt = `لخّص إنجاز موضوع [TOPIC_NUMBER] لمشروع [PROJECT_NAME].
اذكر الملفات والمخرجات والقرارات والأسئلة المفتوحة والفحوصات والمخاطر.
افصل الفحوص التي نجحت عن التي فشلت أو لم تُشغَّل، واذكر ما بقي على المستلِم.
اكتب Handoff Note قصيرة ليكمل طالب آخر دون تخمين.
اقترح رسالة Commit فقط. لا تنفّذ Commit أو Push، ولا تقل إن العمل اكتمل إذا بقيت فجوة.`;

export const architectureReviewPrompt = `راجع التطبيق [APP_NAME] في مشروع [PROJECT_NAME]. هذا الطلب لمشروع Django فقط إذا كانت قواعد فصل الطبقات معتمدة في [ARCHITECTURE_DOC].
ابدأ بالقراءة فقط. حدد قاعدة واحدة يُحتمل أن التطبيق يخالفها، مع مرجعها وموضعها في الملف. إذا لم تجد مرجعًا أو دليلًا، اذكر ذلك وتوقف.
اقترح أصغر فرق يحافظ على السلوك والعقود والتحقق من المدخلات والصلاحيات. اذكر ماذا ستختبر قبل التعديل وبعده.
لا تفترض أن كل قراءة تحتاج selectors.py أو أن كل كتابة تحتاج قفلًا. علّل أي تغيير في المعاملات أو الأقفال بحالة عمل واختبار واضحين.
لا تحذف كودًا أو تغيّر المخطط أو تنقل منطقًا خارج [APP_NAME]. اعرض خطة صغيرة وانتظر الموافقة قبل التنفيذ.`;

export const verificationGitCommands = `git status --short
git diff --check
git diff
git diff --cached --check
git diff --cached`;

export const exampleProjectChecks = `npm run lint
npm run build`;

export const stageOutputCommand = 'git add -- path/to/reviewed-output';
export const checkStagedCommands = `git diff --cached --name-only
git diff --cached --check
git diff --cached`;
export const localCommitCommand = 'git commit -m "feat: complete topic output"';
