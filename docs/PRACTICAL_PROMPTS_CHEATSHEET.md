# Practical Prompts Cheatsheet

## طريقة الاستخدام السريعة

استبدل الحقول التالية قبل إرسال أي Prompt:

- `[PROJECT_NAME]`: اسم مشروعك.
- `[DOMAIN]`: المجال، مثل التعليم أو التجارة أو الصحة.
- `[TARGET_USERS]`: المستخدمون المستهدفون.
- `[TOPIC_TITLE]` و`[TOPIC_NUMBER]`: عنوان الموضوع ورقمه في الفهرس النشط.
- `[NEXT_DELIVERABLE]`: المخرج المطلوب في المحاضرة الحالية.

نفّذ كل موضوع بهذه الدورة:

1. أرسل Prompt التحضير والتنفيذ.
2. راجع الملفات والقرارات قبل قبول التغيير.
3. أرسل Prompt المراجعة.
4. أصلح عيبًا واحدًا فقط في كل دورة.
5. شغّل الفحص المناسب، ثم استخدم Prompt التسليم لتوثيق النتيجة والفجوات.
6. احفظ المخرج المحلي إن لزم، ولا ترفع الفرع إلا عند الحاجة وبعد مراجعة الوجهة والحصول على الإذن المناسب.

لا ترسل أسرارًا أو مفاتيح API أو محتوى `.env` إلى أي أداة ذكاء اصطناعي.

## Prompt A — التحضير والتنفيذ

```text
أعمل على مشروع [PROJECT_NAME]، المجال: [DOMAIN]، المستخدمون: [TARGET_USERS].
هذا موضوع: [TOPIC_TITLE].
اقرأ وثائق المشروع المتاحة وحدد ما هو مؤكد وما هو ناقص قبل التنفيذ.
نفّذ المخرج التالي فقط: [NEXT_DELIVERABLE].
اربط كل قرار بمصدره، ولا تخترع سلوكًا أو تقنية أو بيانات غير موثقة.
قبل التعديل اذكر الملفات التي ستتغير ومعايير القبول.
بعد التعديل شغّل الفحص المناسب، ثم لخّص النتيجة وتوقف.
```

## Prompt B — المراجعة

```text
أنت Reviewer مستقل لمشروع [PROJECT_NAME].
راجع مخرج [TOPIC_NUMBER]: [TOPIC_TITLE] مقابل PRD وSRS وأي تصميم أو عقد متاح.
اكتب جدولًا من PASS وFAIL وOPEN QUESTION وأرفق دليلًا لكل حكم.
افحص الاتساق، الحالات الحدية، قابلية التحقق، وعدم إضافة نطاق غير معتمد.
اقترح أعلى عيب تأثيرًا فقط، ثم توقف وانتظر الاعتماد دون أن تعدّل أو تنشر شيئًا.
```

## Prompt C — التسليم والتوثيق

```text
لخّص إنجاز موضوع [TOPIC_NUMBER] لمشروع [PROJECT_NAME].
اذكر الملفات والمخرجات والقرارات والأسئلة المفتوحة والفحوصات والمخاطر.
افصل الفحوص التي نجحت عن التي فشلت أو لم تُشغَّل، واذكر ما بقي على المستلِم.
اكتب Handoff Note قصيرة ليكمل طالب آخر دون تخمين.
اقترح رسالة Commit فقط. لا تنفّذ Commit أو Push، ولا تقل إن العمل اكتمل إذا بقيت فجوة.
```

## Prompt D — مراجعة انحراف معماري قبل التعديل

مثال اختياري لمشروع Django يملك فصل طبقات معتمدًا. لا تستخدمه كقاعدة عامة.

```text
راجع التطبيق [APP_NAME] في مشروع [PROJECT_NAME]. هذا الطلب لمشروع Django فقط إذا كانت قواعد فصل الطبقات معتمدة في [ARCHITECTURE_DOC].
ابدأ بالقراءة فقط. حدد قاعدة واحدة يُحتمل أن التطبيق يخالفها، مع مرجعها وموضعها في الملف. إذا لم تجد مرجعًا أو دليلًا، اذكر ذلك وتوقف.
اقترح أصغر فرق يحافظ على السلوك والعقود والتحقق من المدخلات والصلاحيات. اذكر ماذا ستختبر قبل التعديل وبعده.
لا تفترض أن كل قراءة تحتاج selectors.py أو أن كل كتابة تحتاج قفلًا. علّل أي تغيير في المعاملات أو الأقفال بحالة عمل واختبار واضحين.
لا تحذف كودًا أو تغيّر المخطط أو تنقل منطقًا خارج [APP_NAME]. اعرض خطة صغيرة وانتظر الموافقة قبل التنفيذ.
```

## خريطة المحاضرات والمخرجات (مرجع تاريخي لمسار المحاضرات الأولي — الفهرس النشط المعتمد 58 موضوعًا)

| # | المحاضرة (مرجع تاريخي) | المخرج الأساسي |
|---|---|---|
| 01 | من الفكرة إلى PRD | `docs/PRD.md` |
| 02 | PRD Review وGitHub وAI Diagrams | `PRD_REVIEW.md` و`user-flow.md` |
| 03 | SRS والتخطيط التقني | `docs/SRS.md` و`TECHNICAL_PLAN.md` |
| 04 | Database Analysis وERD | `docs/ERD.md` و`database.dbml` |
| 05 | Database Design | Schema وقيود وفهارس مبررة |
| 06 | Database Implementation | Migrations وSeed وCRUD |
| 07 | UI/UX Planning with AI | `SCREEN_INVENTORY.md` و`UX_BLUEPRINT.md` |
| 08 | Frontend Setup وAI Coding Agents | Frontend scaffold وUI primitives |
| 09 | Frontend Functionality | Route وForm وValidation وحالات UI |
| 10 | Responsive UI وFrontend Quality | QA report وResponsive fixes |
| 11 | Backend Architecture وREST APIs | `API_CONTRACT.md` |
| 12 | Backend وDatabase Integration | أول API وService layer واختبارات |
| 13 | Business Logic وAPI Development | Business rule tests وValidation |
| 14 | Authentication وAuthorization وSecurity | `SECURITY_AUTH_PLAN.md` وRole Matrix |
| 15 | Full-Stack Integration وTesting | Integrated flow وE2E scenario |
| 16 | Deployment Preparation | `DEPLOYMENT_PLAN.md` وEnvironment reference |
| 17 | Cloud Deployment وMonitoring | Live URL وRunbook وRollback plan |
| 18 | Project Documentation وPortfolio | `README.md` وScreenshots |
| 19 | Final Review وProduct Presentation | `FINAL_REVIEW.md` وDemo scenario |
| 20 | Demo Day | Demo script وPresentation checklist |

## Prompts متخصصة حسب المرحلة

### التخطيط والـPRD

```text
حلّل فكرة [PROJECT_NAME] في مجال [DOMAIN] للمستخدمين [TARGET_USERS].
اسأل سؤالًا واحدًا في كل مرة لكشف المشكلة والنطاق والقيود.
بعد اعتماد الإجابات أنشئ PRD يتضمن MVP وUser Stories وAcceptance Criteria والحالات الحدية.
افصل المؤكد عن الافتراض والأسئلة المفتوحة، ولا تضف ميزة غير معتمدة.
```

### قاعدة البيانات

```text
اقرأ PRD وSRS لمشروع [PROJECT_NAME].
استخرج Entities وAttributes والعلاقات والقيود، واربط كل قرار بقاعدة عمل.
أنشئ ERD وDBML، ثم راجع PK وFK وUNIQUE وCHECK والتطبيع.
لا تضف جدولًا أو عمودًا بلا سبب تجاري موثق.
```

### تصميم الواجهة

```text
حوّل User Flow لمشروع [PROJECT_NAME] إلى Screen Inventory وUX Blueprint.
لكل شاشة اذكر الهدف والمستخدم والمدخلات والمخرجات والمكونات وحالات Loading وEmpty وError وSuccess.
اقترح شاشة ممثلة واحدة أولًا، ولا تولد كل الشاشات قبل اعتماد اللغة البصرية.
```

### Next.js وFrontend

```text
اقرأ PRD وDESIGN.md لمشروع [PROJECT_NAME].
أنشئ خطة Routes وComponents وData Contracts باستخدام App Router.
اجعل Server Components هي الافتراضية، واستخدم Client Component للتفاعل فقط.
نفّذ Route واحدة وTask واحدة فقط، ثم شغّل tsc وbuild وتوقف للمراجعة.
```

### Backend وAPI

```text
حوّل User Story المعتمدة لمشروع [PROJECT_NAME] إلى API Contract.
حدّد endpoint وHTTP method وrequest وresponse وstatus codes وvalidation وerrors.
لا تكتب كودًا قبل اعتماد العقد، ولا تنشئ API لميزة خارج PRD.
```

### الأمن

```text
راجع مشروع [PROJECT_NAME] بحثًا عن مخاطر الأسرار والصلاحيات والـownership.
افصل Authentication عن Authorization، وأنشئ Role Matrix وThreat List.
لا تطبع tokens أو passwords أو مفاتيح API، ولا تضعها في Client أو GitHub.
```

### النشر

```text
جهّز مشروع [PROJECT_NAME] للإنتاج.
اكتب Deployment Plan يحدد البيئات، المتغيرات المطلوبة بأسمائها فقط، Build، Health Check، Logs، وRollback.
لا تعرض قيم الأسرار ولا ترفع .env، واختبر Production build قبل النشر.
```

## فحص التغييرات قبل التسليم

هذه الأوامر للمراجعة المحلية فقط؛ لا تحفظ شيئًا ولا ترفع ملفات. راجع الفرق العادي والمجهّز:

```bash
git status --short
git diff --check
git diff
git diff --cached --check
git diff --cached
```

مثال تدريبي: المهمة تخص `docs/SRS.md` فقط، لكن القائمة المجهّزة تعرض معه `docs/notes.md` من مهمة ثانية. أمر الحفظ العادي يأخذ كل المجهّز وليس آخر ملف مرّرته إلى `git add`. لا تحفظ الدفعة في هذه الحالة. لشرح حالة تعديلين في الملف نفسه، راجع مثال النسخة المجهّزة في درس Git وتوثيق المشروع.

مثال لمشروع JavaScript يعرّف هذه الأوامر؛ استخدم أيضًا اختبارات الميزة وأوامر مشروعك الموثقة. نجاح البناء وحده لا يكفي.

```bash
npm run lint
npm run build
```

## الحفظ المحلي والتسليم

ابدأ بفحص التغييرات المجهّزة أصلًا. إن كان فيها شغل خارج مهمتك، توقّف قبل التجهيز أو الحفظ ولا تمسح شغل غيرك. إذا كان التجهيز مناسبًا، استبدل المسار بملف المخرج الذي راجعته:

```bash
git add -- path/to/reviewed-output
```

بعد التجهيز، راجع قائمة الملفات والفرق كاملين؛ لا تحصر الفحص في ملفك. توقّف إذا ظهر ملف غير مقصود أو سرّ أو خطأ في فحص الفرق:

```bash
git diff --cached --name-only
git diff --cached --check
git diff --cached
```

إذا القائمة والفرق فيهما التغييرات المقصودة فقط ونجح الفحص، احفظ محليًا:

```bash
git commit -m "feat: complete topic output"
```

رفع الفرع خطوة منفصلة. ارفع فقط إذا كان التسليم يتطلبه، وبعد التحقق من المستودع والفرع والحصول على الإذن عند العمل باسم صاحب المشروع. إذا كان المطلوب تسليم رابط، تحقّق من المرجع البعيد والـcommit المقصود وفق مثال «حفظت commit، بس وين الفرع على GitHub؟» في درس GitHub. إذا تعذّر الوصول، سجّل «الفرع البعيد لم يُتحقق منه» بدل «تم الرفع» أو «الفرع غير موجود».

## قاعدة الانتقال بين المحاضرات

لا تنتقل إلى المحاضرة التالية إلا إذا كان لديك:

- مخرج محفوظ في ملف أو كود.
- مصدر واضح لكل قرار مهم.
- Acceptance Criteria قابلة للفحص.
- مراجعة PASS أو قائمة فجوات صريحة.
- نتيجة فحص موثقة.
- Commit يمكن الرجوع إليه.
