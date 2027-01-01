import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 52: VERCEL FRONTEND DEPLOYMENT
 * Sequence Position: 52
 * ========================================================================= */
export const topic52VercelHtml = `
<section id="topic-52-vercel" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">المرحلة التطبيقية · النشر والتسليم</span>
    <span class="step-pill">مسار الواجهة المختار للدورة · بديل واحد فقط</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">نشر واجهة Next.js على Vercel</h2>
      <div class="step-subtitle">ربط المستودع، فحص البناء، ضبط إعدادات كل بيئة، ثم مشاركة رابط معاينة أو إنتاج قابل للفحص</div>
    </div>
  </div>

  <div class="callout tip my-6">
    <div class="callout-header"><span class="callout-icon">⚖️</span><span>قرار المسار: اختر مضيف واجهة واحداً</span></div>
    <p class="leading-7">نستخدم <strong>Vercel</strong> كالمسار الافتراضي لهذا الشرح لأن مشروع الدورة مبني على Next.js وتشرح وثائق Vercel ربط Next.js والنشر بمعظم الإعدادات التلقائية. لا تنشر المشروع نفسه على Vercel وNetlify معاً. إذا اخترت Netlify لسبب يناسب مشروعك، اتبع <a href="/learn/netlify-frontend-deployment" class="text-[var(--accent)] underline font-bold">موضوع Netlify 53</a> وتجاوز بقية هذا البديل. بعد اختيار أي مضيف للواجهة، أكمل <a href="/learn/backend-database-deployment" class="text-[var(--accent)] underline font-bold">نشر الخادم والبيانات في الموضوع 54</a>؛ نشر الواجهة وحده لا يشغّل الـ Backend أو قاعدة البيانات.</p>
  </div>

  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. جهّز إصداراً يمكن نشره</h3>
    <p class="leading-8 text-[var(--text-muted)]">ابدأ بمستودع Git يحتوي ملفات المشروع وملف القفل الذي يستخدمه مدير الحزم. شغّل فحص المشروع والبناء محلياً، وراجع أن الروابط والصور والخطوط والمسارات العميقة تعمل. إذا كان المستودع يحتوي أكثر من تطبيق، حدّد مجلد جذر الواجهة في إعداد المشروع بدقة. لا تخترع أمر بناء: راجع <code>package.json</code> وإعداد Next.js والقيم التي يكتشفها المضيف، ثم قارنها بإعدادات بيئة النشر.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. اربط Git واستخدم المعاينة قبل الإنتاج</h3>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>افتح حسابك ومشروعاً على Vercel، ثم اربط مستودع المشروع من مزود Git الذي تستخدمه.</li>
      <li>راجع مجلد الجذر، ونسخة Node، ومدير الحزم، وأمر البناء ومجلد الخرج الذي اكتشفه الإعداد. لا تثبّت إعداداً قديماً من درس أو قالب قبل مطابقته مع نسخة Next.js وملف القفل الفعلي.</li>
      <li>اضبط الفرع الإنتاجي وفق مستودعك. استخدم عنوان المعاينة الناتج عن فرع أو Pull Request لمراجعة واجهة الإصدار قبل دمجه.</li>
      <li>بعد نجاح البناء ومراجعة المعاينة، ادمج التغيير المعتمد في فرع الإنتاج، ثم افتح رابط النشر الذي يعرضه المشروع وسجّل عنوانه.</li>
    </ol>
    <p class="leading-7 text-[var(--text-muted)] mt-3">تدعم تكاملات Git نشر معاينات للتغييرات ونشر الإنتاج من الفرع المحدد، لكن ذلك يعتمد على ربط المستودع والإعدادات والصلاحيات. راجع حالة النشر في لوحة المشروع ولا تعتبر دفع commit دليلاً كافياً على أن الإصدار يعمل.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. افصل القيم العامة عن أسرار الخادم</h3>
    <p class="leading-8 text-[var(--text-muted)]">أضف متغيرات البيئة من إعدادات المشروع وحدد إن كانت للمعاينة أو الإنتاج أو التطوير. في Next.js يجعل بادئة <code>NEXT_PUBLIC_</code> القيمة متاحة لكود المتصفح؛ استخدمها فقط لقيم عامة لا بأس بظهورها، مثل عنوان API العام. لا تضع كلمة مرور قاعدة البيانات أو مفتاح جلسة أو رمز مزود خدمة في متغير مكشوف للمتصفح. أسرار الـ Backend يجب أن تبقى في إعدادات خدمة الخادم. بعد تغيير المتغيرات، أنشئ نشرًا جديداً كي يلتقطها الإصدار.</p>
    <div class="code-container my-6" dir="ltr">
      <div class="code-header"><span class="code-lang">Next.js · مثال قيمة عامة فقط</span><button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ مثال متغير الواجهة">نسخ الكود</button></div>
      <pre class="code-content"><code>NEXT_PUBLIC_API_BASE_URL=https://api.example.com</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">هذا مثال اسم وعنوان عام للتوضيح؛ استبدل النطاق بعنوان API مشروعك بعد نشره. لا تضع قيمة سرية في هذا المتغير أو في ملف يصل إلى Git.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="next-public-build-proof">
    <h4 id="next-public-build-proof" class="text-lg font-black">مختبر Next.js: غيّرت متغير البيئة، ليش المتصفح لسه شايف القديم؟</h4>
    <p class="mt-2 leading-7">نفترض قيمة عامة تدريبية تمثّل هدف المعاينة، مش رابط API حقيقي. لما يكون الاستخدام مباشرًا مثل <bdi dir="ltr"><code>process.env.NEXT_PUBLIC_LAB_TARGET</code></bdi> في كود العميل، Next.js يضمّن القيمة في حزمة المتصفح وقت بناء الإنتاج. تغيير بيئة أمر تشغيل النسخة المبنية لا يعيد كتابة الحزمة السابقة.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو البناء أخذ preview-v1 ثم بدأنا تشغيل نفس البناء بقيمة preview-v2، ماذا يظهر بعد ضغط الزر؟ وماذا يتغير بعد إعادة البناء بالقيمة الجديدة؟</p>
    <p class="mt-2 leading-7">استخدم مشروع Next.js تدريبيًا جديدًا ومستقلًا بنظام App Router ومع ملف قفل وتهيئة <code dir="ltr">npm run build</code> و<code dir="ltr">npm run start</code> جاهزين. لا تغيّر صفحة مشروعك الأصلي ولا تستخدم إعدادات Vercel حقيقية. في المشروع التدريبي ضع الكود في <bdi dir="ltr"><code>app/page.jsx</code></bdi> (أو مسار <code dir="ltr">src/app/page.jsx</code> إن اخترت src، واستبدل صفحة البدء التدريبية المقابلة فقط). تأكد أن مشروع التدريب يحوي Root Layout. الزر يقرأ القيمة في معالج النقر داخل المتصفح، ولا يجري اتصال API.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JSX · app/page.jsx · مشروع مستقل</span><button class="copy-btn" type="button" aria-label="نسخ صفحة فحص قيمة البناء">نسخ</button></div>
      <pre class="code-content"><code>"use client";

import { useState } from "react";

export default function Page() {
  const [seen, setSeen] = useState(null);

  return (
    &lt;main&gt;
      &lt;h1&gt;فحص قيمة البناء&lt;/h1&gt;
      &lt;button type="button" onClick={() =&gt; {
        setSeen(process.env.NEXT_PUBLIC_LAB_TARGET ?? "missing");
      }}&gt;
        اعرض قيمة المتصفح
      &lt;/button&gt;
      &lt;p role="status" dir="ltr"&gt;{seen ?? "Not checked"}&lt;/p&gt;
    &lt;/main&gt;
  );
}</code></pre>
    </div>
    <p class="mt-2 leading-7">شغّل أوامر Linux/macOS/WSL الآتية من مجلد التدريب بعد تجهيز اعتمادياته. اختر منفذًا محليًا غير مستخدم مثل 3100. بعد البناء الأول والتشغيل، افتح <bdi dir="ltr"><code>http://127.0.0.1:3100</code></bdi> واضغط الزر. أوقف فقط خادم التدريب الجاري عبر Ctrl+C قبل تنفيذ السطرين التاليين. لا تستخدم next dev لهذا الفحص.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Shell · جولتان منفصلتان (قيمة عامة فقط)</span><button class="copy-btn" type="button" aria-label="نسخ أوامر جولتي البناء">نسخ</button></div>
      <pre class="code-content"><code># Round 1: build v1, start with v2.
NEXT_PUBLIC_LAB_TARGET=preview-v1 npm run build
NEXT_PUBLIC_LAB_TARGET=preview-v2 npm run start -- --hostname 127.0.0.1 --port 3100

# Observe the button in a fresh browser, then stop this lab server.
# Only then run round 2: rebuild v2, start v2.
NEXT_PUBLIC_LAB_TARGET=preview-v2 npm run build
NEXT_PUBLIC_LAB_TARGET=preview-v2 npm run start -- --hostname 127.0.0.1 --port 3100</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">شو ننتظر من الجولتين؟</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>بناء v1 + تشغيل v2</strong><p>نضغط الزر في صفحة جديدة؛ نتوقع <bdi dir="ltr"><code>preview-v1</code></bdi>، ليست قيمة أمر التشغيل.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>بناء جديد v2 + تشغيل v2</strong><p>نعيد فتح صفحة في متصفح جديد ونضغط الزر؛ نتوقع <bdi dir="ltr"><code>preview-v2</code></bdi>.</p></div>
      </div>
      <p class="mt-2 leading-7">سجّل إصدار Next.js، وقيمة البناء والتشغيل والنتيجة الفعلية لكل جولة. إذا لم تنفّذ جولة فاكتب Not Run. هذا الفحص لقيمة عامة مضمّنة في كود العميل؛ لا يثبت أن كل متغيرات خادم Next.js تُحسَم وقت البناء.</p>
    </details>
    <p class="mt-3 leading-7"><strong>في النشر:</strong> افحص بيئة Preview أو Production المرتبطة بالإصدار قبل البناء، وأنشئ نشرًا جديدًا بعد تعديل القيمة العامة. افتح رابط النسخة الصحيحة وراجع وجهة طلب قراءة مأذون في Network، لا تعتمد على نجاح build أو رابط الصفحة. لا تعرض أسرارًا أو تتصل ببيئة فعلية في هذا المختبر. تشغيل Next محليًا ليس نشرًا على Vercel أو فحصًا لقاعدة أو API تعمل. <a href="https://nextjs.org/docs/app/guides/environment-variables" class="underline">مرجع Next.js لقيم البناء</a> · <a href="https://vercel.com/docs/environment-variables/managing-environment-variables" class="underline">مرجع Vercel لتغيير البيئة وإعادة النشر</a>.</p>
    <!-- reader-example-return:next-public-build-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="next-server-render-env-proof">
    <h4 id="next-server-render-env-proof" class="text-lg font-black">مختبر Next.js: حتى مكوّن الخادم ممكن يعرض قيمة البناء القديمة</h4>
    <p class="mt-2 leading-7">في المثال السابق قرأنا قيمة NEXT_PUBLIC_ من كود المتصفح. هنا المكوّنان على الخادم، والمفتاح ليس له بادئة عامة. رغم ذلك يمكن أن تُقرأ القيمة أثناء بناء صفحة ثابتة وتُحفظ النتيجة في خرج البناء، أو تُقرأ أثناء عرض صفحة ديناميكية عند الطلب. عدم وجود البادئة لا يجعل القيمة المعروضة في HTML سرية؛ ما نعرضه أو نرسله للعميل يراه العميل.</p>
    <p class="mt-2 leading-7">استعمل مشروع تدريب مستقل مع App Router وNext.js 15 (اختبرنا 15.5.28)، واعتمادياته المثبتة وRoot Layout وأوامر build/start الجاهزة. لا تستخدم مصدر مشروعك الفعلي أو متغيراته. احفظ المصدر في <bdi dir="ltr"><code>app/render-dynamic-lab/page.jsx</code></bdi>، ثم انسخه إلى <bdi dir="ltr"><code>app/render-static-lab/page.jsx</code></bdi> وغيّر فقط قيمة <code dir="ltr">dynamic</code> إلى <code dir="ltr">"force-static"</code>. لو كان App Router عندك تحت src استخدم src/app بدل app في المسارين. لا تضف use client.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JSX · app/render-dynamic-lab/page.jsx · مشروع مستقل</span><button class="copy-btn" type="button" aria-label="نسخ مختبر وقت عرض الخادم">نسخ</button></div>
      <pre class="code-content"><code>export const dynamic = "force-dynamic";

export default function Page() {
  // Only a non-secret training marker may be rendered here.
  const marker = process.env.LAB_RENDER_MARKER ?? "missing";
  return (
    &lt;main&gt;
      &lt;h1&gt;فحص وقت العرض&lt;/h1&gt;
      &lt;p&gt;قيمة التدريب:&lt;/p&gt;
      &lt;output aria-label="قيمة العرض" dir="ltr"&gt;{marker}&lt;/output&gt;
    &lt;/main&gt;
  );
}</code></pre>
    </div>
    <p class="mt-2 leading-7">في Linux/macOS/WSL، من مجلد التدريب شغّل <bdi dir="ltr"><code>LAB_RENDER_MARKER=build-A npm run build</code></bdi> مرة واحدة. بعدها شغّل <bdi dir="ltr"><code>LAB_RENDER_MARKER=run-B npm run start -- --hostname 127.0.0.1 --port 3100</code></bdi> (اختر منفذًا محليًا شاغرًا). افتح المسارين من المتصفح في نافذة جديدة. أوقف فقط خادم التدريب عبر Ctrl+C، ثم شغّل أمر start نفسه مع run-C بدل run-B دون build جديد. افتح المسارين من نافذة جديدة مجددًا. لا تستخدم next dev أو static export في هذه المقارنة.</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">قارن الصفحتين من نفس البناء في جولتي التشغيل</summary>
      <dl class="mt-2 grid gap-3 sm:grid-cols-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><dt class="font-bold">تشغيل B</dt><dd>العرض الثابت: <bdi dir="ltr">build-A</bdi>، العرض الديناميكي: <bdi dir="ltr">run-B</bdi>.</dd></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><dt class="font-bold">تشغيل C دون إعادة بناء</dt><dd>العرض الثابت: <bdi dir="ltr">build-A</bdi>، العرض الديناميكي: <bdi dir="ltr">run-C</bdi>.</dd></div>
      </dl>
      <p class="mt-2">تحقق من قيمة كل مسار في استجابة HTML أيضًا، أو عطّل JavaScript وافتح الصفحة مباشرة. القيم المتوقعة هي علامات اصطناعية، وليست إعدادات API. لا تفسّر ظهور القيمة القديمة تلقائيًا على أنه خلل cache في المتصفح؛ حتى النافذة الجديدة قد تستلم صفحة ثابتة بُنيت مسبقًا.</p>
    </details>
    <p class="mt-3 leading-7">سجّل إصدار Next.js ومعرّف البناء ونمط العرض وقيمة التدريب التي ظهرت لكل مسار. في مشروع حقيقي لا تغيّر نمط العرض لمجرد إخفاء مشكلة إعداد؛ راجع حاجتك للتحديث وتكلفة العرض والتخزين المؤقت وقواعد المنصة وإصدار الإطار. لا تعرض السر في مكوّن خادم أو تمرّره إلى العميل، حتى بدون NEXT_PUBLIC_. لا تستخدم تجربة محلية كدليل على نشر Vercel أو Netlify أو تجديد كاش CDN أو وصول API. هذه التجربة تخص Next.js 15 وApp Router مع إعداد dynamic، وليست وصفة لكل إصدارات Next أو كل نمط عرض. <a href="https://nextjs.org/docs/15/app/guides/environment-variables" class="underline">مرجع Next.js 15 للبيئة وقت التشغيل</a> · <a href="https://nextjs.org/docs/15/app/api-reference/file-conventions/route-segment-config" class="underline">إعداد نمط العرض</a> · <a href="#next-public-build-proof" class="inline-flex min-h-[44px] items-center underline">راجع قيمة كود المتصفح المبنية</a>.</p>
    <!-- reader-example-return:next-server-render-env-proof -->
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. افحص رابط النشر وHTTPS والسجلات</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>افتح عنوان المعاينة والإنتاج عبر HTTPS، واختبر الصفحة الرئيسية ورابطاً داخلياً عميقاً وتحديث الصفحة فيه.</li>
      <li>إذا أضفت نطاقاً مخصصاً، أضفه للمشروع واضبط سجلات DNS التي يعرضها إعداد النطاق، ثم تحقّق من نجاح التحقق وحالة شهادة HTTPS من لوحة المشروع.</li>
      <li>عند فشل النشر، ابدأ بسجلات البناء لتحصل على أخطاء التبعيات أو TypeScript أو عملية الإنتاج. إذا كان المشروع يستخدم وظائف خادمية، افحص سجلاتها وقت الطلب من صفحة النشر المناسبة.</li>
      <li>لا تنسخ السجلات العامة وفيها رموز جلسات أو بيانات مستخدمين. راجع سبب الخطأ ثم أعد النشر وكرر الفحص.</li>
    </ul>
  </div>

  <div class="callout warning my-6">
    <div class="callout-header"><span class="callout-icon">⚠️</span><span>نشر الواجهة لا يساوي منتجاً كاملاً</span></div>
    <p class="leading-7">الرابط المنشور يثبت أن إصدار الواجهة أتيح على ذلك المضيف فقط. إذا كان مشروعك يحتاج API أو تسجيل دخول أو بيانات دائمة، فما زال عليك نشر Backend وقاعدة بيانات وربط عناوينها وCORS والمصادقة كما في الموضوع 54. لا تختبر نموذجاً يتصل ببيانات محلية أو وهمية على أنه تدفق إنتاج حقيقي.</p>
  </div>

  <div class="references-block my-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">مراجع رسمية</h3>
    <ul class="list-disc list-inside space-y-2 leading-7 text-[var(--text-muted)] pr-4">
      <li><a href="https://vercel.com/docs/frameworks/full-stack/nextjs" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Next.js على Vercel</a></li>
      <li><a href="https://vercel.com/docs/git" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">النشر من مستودعات Git والمعاينات</a></li>
      <li><a href="https://vercel.com/docs/environment-variables/managing-environment-variables" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">إدارة متغيرات البيئة وإعادة النشر</a></li>
      <li><a href="https://vercel.com/docs/environment-variables/framework-environment-variables" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">بادئات متغيرات الأطر مثل NEXT_PUBLIC_</a></li>
      <li><a href="https://vercel.com/docs/domains/set-up-custom-domain" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">إعداد نطاق مخصص والتحقق منه</a> · <a href="https://vercel.com/docs/deployments/logs" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">سجلات البناء</a> · <a href="https://vercel.com/docs/logs/runtime" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">سجلات وقت التشغيل</a></li>
    </ul>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 53: NETLIFY FRONTEND DEPLOYMENT (ALTERNATIVE)
 * Sequence Position: 53
 * ========================================================================= */
export const topic53NetlifyHtml = `
<section id="topic-53-netlify" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">المرحلة التطبيقية · النشر والتسليم</span>
    <span class="step-pill">بديل مضيف الواجهة · لا تنشر المسار مرتين</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">نشر واجهة Next.js على Netlify</h2>
      <div class="step-subtitle">اختيار بديل الواجهة، ربط Git، ومراجعة البناء والمعاينات ومتغيرات البيئة وروابط HTTPS</div>
    </div>
  </div>

  <div class="callout tip my-6">
    <div class="callout-header"><span class="callout-icon">⚖️</span><span>قرار المسار: Netlify بديل لـ Vercel</span></div>
    <p class="leading-7">هذا موضوع بديل مستقل. اختر Netlify إذا كان مناسباً لفريقك أو لطريقة عملك، ثم استخدمه للواجهة بدلاً من Vercel. إذا اخترت مسار الدورة الافتراضي Vercel، <a href="/learn/vercel-frontend-deployment" class="text-[var(--accent)] underline font-bold">تجاوز هذا الموضوع إلى Vercel 52</a> ثم أكمل مباشرة إلى <a href="/learn/backend-database-deployment" class="text-[var(--accent)] underline font-bold">الموضوع 54 لنشر Backend وقاعدة البيانات</a>. لا تنشئ نسختين إنتاجيتين من المشروع لمجرد تجربة البديلين.</p>
  </div>

  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. افحص دعم نسخة Next.js قبل الربط</h3>
    <p class="leading-8 text-[var(--text-muted)]">وثائق Netlify الحالية تشرح دعماً لتطبيقات Next.js عبر محوّل OpenNext وتذكر أن الإعداد يكون تلقائياً للإصدارات المدعومة. ابدأ من دليل Netlify الحالي لـ Next.js، ثم افحص قسم الدعم والقيود مع نسخة Next.js والميزات التي يستخدمها مشروعك. لا تضف plugin قديم أو إعداد تصدير ثابت من درس سابق بشكل أعمى. وثائق Netlify توجّه المشاريع الأقدم من Next.js 13.5 إلى وثائق legacy runtime؛ إن كان مشروعك قديماً، اتبع تعليمات الترقية المحدثة أو حدّث المشروع بعد مراجعة التوافق.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. اربط المستودع وراجع إعداد البناء</h3>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>اربط المستودع من GitHub أو مزود Git المدعوم، وحدد مجلد الواجهة إن كان المشروع في مستودع متعدد التطبيقات.</li>
      <li>راجع إعدادات البناء التي يكتشفها Netlify؛ تأكد من مدير الحزم وملف القفل ومجلد النشر وقيم نسخة Node وفق متطلبات مشروعك الحالية.</li>
      <li>انشر معاينة لفرع أو Pull Request وافتحها على جهاز هاتف وحاسوب. افحص التنقل وتحديث المسارات العميقة واستخدام الميزات الخادمية والتحميلات.</li>
      <li>بعد نجاح البناء ومراجعة المعاينة، ادمج التغيير في الفرع الإنتاجي وتحقق من الرابط الذي يظهر في لوحة المشروع.</li>
    </ol>
    <p class="leading-7 text-[var(--text-muted)] mt-3">توفر Netlify Deploy Previews عنواناً مستقلاً لمراجعة تغييرات Pull Request قبل نشرها على موقع الإنتاج. يختلف عنوان المعاينة عن عنوان الإنتاج، ويمكن تخصيص قيم بيئة منفصلة لها.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="netlify-deploy-identity-proof">
    <h4 id="netlify-deploy-identity-proof" class="text-lg font-black">مختبر المعاينة: نفس الرابط، لكن مش نفس الإصدار دائمًا</h4>
    <p class="mt-2 leading-7">رابط Deploy Preview الخاص بطلب تغيير يتحدّث بعد نشر التغييرات الجديدة بنجاح. أما رابط النشر الخاص بإصدار ناجح واحد (deploy permalink) فلا يتغيّر مع تغييرات Git التالية، ما دام الإصدار متاحًا. رابط الإنتاج الرئيسي يشير للنسخة المنشورة على الموقع الفعلي؛ نجاح المعاينة لا يغيّره وحده. لا تستخدم رابط معاينة متحرك كدليل وحيد على نسخة راجعتها سابقًا.</p>
    <p class="mt-2 leading-7">نفترض طلب تغيير رقم 7: راجعت نشر A المبني من c1، ثم دفع زميل c2 وفشل البناء أولًا. لاحقًا نجح نشر B، بينما إنتاج الموقع ما زال P من p0. هذه معرّفات تدريبية، مش حساب Netlify أو نتيجة نشر حقيقية.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا فتحت رابط المعاينة بعد فشل c2 وحصلت على 200، هل هذا دليل أن c2 اشتغل؟ وإذا صار الرابط يعرض B لاحقًا، وين تلاقي النسخة A التي راجعتها؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف <bdi dir="ltr"><code>deploy_identity_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node deploy_identity_lab.mjs</code></bdi> (Node.js 22+). نموذج HTTP بالذاكرة على <bdi dir="ltr"><code>127.0.0.1</code></bdi> ومنفذ تلقائي؛ يعيد معرّفات التدريب فقط. نغيّر مؤشر المعاينة يدويًا عندما نمثّل نجاح B؛ لا نبني أو ننشر تطبيقًا ولا نتصل بـ Netlify أو نختبر CDN أو DNS.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript · deploy_identity_lab.mjs · HTTP محلي</span><button class="copy-btn" type="button" aria-label="نسخ مختبر هوية النشر">نسخ</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

// Fictional deploy artifacts, not a Netlify API.
const artifacts = new Map([
  ["P", Object.freeze({ deploy: "P", commit: "p0", context: "production" })],
  ["A", Object.freeze({ deploy: "A", commit: "c1", context: "preview" })],
]);
let preview = "A";
const production = "P";

const server = createServer((request, response) =&gt; {
  let id;
  if (request.method === "GET") {
    if (request.url === "/preview/7") id = preview;
    if (request.url === "/production") id = production;
    if (request.url === "/deploy/A") id = "A";
    if (request.url === "/deploy/B") id = "B";
  }
  const artifact = artifacts.get(id);
  response.writeHead(artifact ? 200 : 404, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(artifact ?? { error: "not found" }));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port;

async function check(label, path, expected) {
  const response = await fetch(url + path, {
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body, expected);
  console.log(label + ": " + body.deploy + " | " + body.commit + " | " + body.context);
}

const a = { deploy: "A", commit: "c1", context: "preview" };
const b = { deploy: "B", commit: "c2", context: "preview" };
const p = { deploy: "P", commit: "p0", context: "production" };
try {
  await check("reviewed", "/preview/7", a);
  await check("recorded permalink", "/deploy/A", a);

  // Model a failed candidate build: no artifact published;
  // the preview pointer has NOT changed.
  await check("candidate failed", "/preview/7", a);
  const missing = await fetch(url + "/deploy/B", { signal: AbortSignal.timeout(5000) });
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: "not found" });

  // Model a later successful preview deployment.
  artifacts.set("B", Object.freeze({ ...b }));
  preview = "B";
  await check("preview updated", "/preview/7", b);
  await check("old permalink", "/deploy/A", a);
  await check("new permalink", "/deploy/B", b);
  await check("production unchanged", "/production", p);
} finally {
  await new Promise((resolve, reject) =&gt; {
    server.close(error =&gt; error ? reject(error) : resolve());
  });
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">قارن الإصدار الذي وصل فعلًا بالنسخة المطلوبة</summary>
      <ul class="mt-3 space-y-2 text-sm leading-7">
        <li><strong>المراجعة الأولى:</strong> <bdi dir="ltr"><code>/preview/7</code></bdi> و<bdi dir="ltr"><code>/deploy/A</code></bdi> يرجعان A/c1.</li>
        <li><strong>بعد فشل المرشح:</strong> المعاينة ما زالت 200 من A/c1؛ رابط B التدريبي غير موجود. لا نكتب أن c2 اجتاز الفحص.</li>
        <li><strong>بعد نجاح B:</strong> نفس رابط المعاينة يرجع B/c2، والرابط المثبّت A ما زال يرجع A/c1. الرابط المثبّت الجديد B يرجع B/c2.</li>
        <li><strong>الإنتاج:</strong> يرجع P/p0؛ لم نغيّر مؤشر الإنتاج في أي خطوة.</li>
      </ul>
      <p class="mt-2 leading-7">المخرجات أعلاه متوقعة. سجّل ما ظهر فعلًا من تشغيل الكود، وافصل رمز HTTP عن هوية النشر والسياق ونتيجة الرحلة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>في مشروع Netlify:</strong> اقرأ معرّف النشر وcommit والسياق والحالة من سجل المشروع المأذون، وسجّل رابط الإصدار المحدد وتاريخ التحقق، ثم افتح الرابط الذي تريد اختباره. اسأل هل الإصدار ما زال متاحًا ومحميًا وفق سياسة الاحتفاظ والوصول. حتى لو تطابق commit بين المعاينة والإنتاج فقد يختلف إعداد البيئة والبناء؛ أعد فحص الرحلة المطلوبة على الإصدار المقصود. فحص ملف هوية ثابت أو رابط لا يثبت اتصال البيانات ولا صلاحية المستخدم. <a href="https://docs.netlify.com/deploy/deploy-types/deploy-previews/" class="underline">مرجع المعاينات</a> · <a href="https://docs.netlify.com/manage/domains/domains-fundamentals/understand-domains/" class="underline">الفرق بين روابط النشر</a> · <a href="https://docs.netlify.com/deploy/manage-deploys/manage-deploys-overview/" class="underline">إدارة الإصدارات</a>.</p>
    <!-- reader-example-return:netlify-deploy-identity-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="netlify-deep-route-proof">
    <h4 id="netlify-deep-route-proof" class="text-lg font-black">مختبر المسارات: الرابط أعطى 200، بس هل هذه الصفحة المطلوبة؟</h4>
    <p class="mt-2 leading-7">إعادة كتابة المسار (rewrite) قد تُرجع محتوى آخر مع بقاء عنوان المتصفح كما هو، بخلاف redirect الذي يوجّه المتصفح إلى عنوان جديد. قاعدة شاملة لإرجاع index.html قد تكون مناسبة لتطبيق SPA عندما يعالج موجّه العميل المسارات، لكنها ليست إصلاحًا عامًا لمشروع Next.js/OpenNext. قد تحجب مسار الخادم، أو تعيد HTML بدل ملف JavaScript أو JSON عند غياب المسار. نجاح رمز 200 لا يحسم ذلك.</p>
    <p class="mt-2 leading-7">مشروع تدريب يتوقع صفحة مستقلّة للمعدّة CAM-01، وملف JavaScript موجودًا، وAPI يعيد JSON؛ CAM-99 غير موجودة. انسخ <bdi dir="ltr"><code>deep_route_lab.mjs</code></bdi> وشغّل <code dir="ltr">node deep_route_lab.mjs</code> (Node.js 22+). نستخدم خادم HTTP بالذاكرة على loopback ومنفذ تلقائي. سياسة wide تخدم الملفات المعروفة أولًا ثم ترجع الصفحة الرئيسية لكل المسارات الباقية؛ scoped تطابق المسارات المعروفة وتحافظ على خطأ المسار وفق نوعه. لا نحاكي كل قواعد Netlify أو موجّه Next، ولا نفتح مشروعًا أو نطاقًا فعليًا. ثم نختبر ست حالات توجيه مستقلة بطلب POST اصطناعي إلى مسار صدى محلي يقرأ الطريقة والجسم بدون حفظ أي سجل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript · deep_route_lab.mjs · HTTP محلي</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المسار العميق">نسخ</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

const HTML = "text/html; charset=utf-8";
const JS = "text/javascript; charset=utf-8";
const JSON_TYPE = "application/json";
const TEXT = "text/plain; charset=utf-8";
const home = "&lt;h1&gt;BorrowHub home&lt;/h1&gt;";
const details = "&lt;h1&gt;Equipment CAM-01&lt;/h1&gt;";
const absent = "&lt;h1&gt;Page not found&lt;/h1&gt;";
const script = 'export const revision = "A";';
let wide = true;
const redirectCodes = new Map([
  ["/training-redirect/302", 302], ["/training-redirect/303", 303],
  ["/training-redirect/307", 307], ["/training-redirect/308", 308],
]);
const received = [];

function respond(res, status, type, body) {
  res.writeHead(status, {
    "Content-Type": type, "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);
}

// Local model only; not a Netlify or multi-route SPA implementation.
const server = createServer(async (req, res) =&gt; {
  const path = new URL(req.url, "http://fixture.invalid").pathname;
  if (redirectCodes.has(path) || path === "/training-target") {
    // Only echo synthetic request bytes. No writes or persistence.
    req.setEncoding("utf8");
    let body = "";
    for await (const chunk of req) body += chunk;
    received.push([path, req.method, body]);
    if (redirectCodes.has(path)) {
      res.writeHead(redirectCodes.get(path), {
        Location: "/training-target", "Cache-Control": "no-store",
      });
      return res.end();
    }
    return respond(res, 200, JSON_TYPE,
      JSON.stringify({ method: req.method, body }));
  }
  if (req.method !== "GET") return respond(res, 405, TEXT, "GET only");
  if (path === "/") return respond(res, 200, HTML, home);
  if (path === "/assets/app.js") return respond(res, 200, JS, script);
  if (wide) return respond(res, 200, HTML, home);
  if (path === "/equipment/CAM-01") return respond(res, 200, HTML, details);
  if (path === "/api/equipment/CAM-01") {
    return respond(res, 200, JSON_TYPE, '{"id":"CAM-01"}');
  }
  if (path.startsWith("/api/")) {
    return respond(res, 404, JSON_TYPE, '{"error":"not found"}');
  }
  if (path.startsWith("/assets/")) {
    return respond(res, 404, TEXT, "asset not found");
  }
  return respond(res, 404, HTML, absent);
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port;

const rows = [
  ["/", [200, HTML, home], [200, HTML, home]],
  ["/equipment/CAM-01?lang=ar", [200, HTML, home], [200, HTML, details]],
  ["/equipment/CAM-99", [200, HTML, home], [404, HTML, absent]],
  ["/assets/app.js", [200, JS, script], [200, JS, script]],
  ["/assets/missing.js", [200, HTML, home], [404, TEXT, "asset not found"]],
  ["/api/equipment/CAM-01", [200, HTML, home], [200, JSON_TYPE, '{"id":"CAM-01"}']],
  ["/api/equipment/CAM-99", [200, HTML, home], [404, JSON_TYPE, '{"error":"not found"}']],
  ["/unknown", [200, HTML, home], [404, HTML, absent]],
];

try {
  for (const policy of ["wide", "scoped"]) {
    wide = policy === "wide";
    for (const [path, broad, scoped] of rows) {
      const response = await fetch(base + path, {
        redirect: "error", signal: AbortSignal.timeout(5000),
      });
      assert.equal(response.url, base + path);
      assert.equal(response.redirected, false);
      const actual = [
        response.status, response.headers.get("content-type"),
        await response.text(),
      ];
      assert.deepEqual(actual, wide ? broad : scoped, policy + " " + path);
      console.log(policy, path, actual[0], actual[1].split(";")[0], actual[2]);
    }
  }
  // A separate redirect experiment; not part of the 16 rewrite responses.
  const payload = '{"id":"demo-A"}';
  const options = {
    method: "POST", body: payload,
    headers: { "Content-Type": JSON_TYPE },
  };
  for (const [status, method, body] of [
    [302, "GET", ""], [303, "GET", ""],
    [307, "POST", payload], [308, "POST", payload],
  ]) {
    received.length = 0;
    const path = "/training-redirect/" + status;
    const response = await fetch(base + path, {
      ...options, signal: AbortSignal.timeout(5000),
    });
    assert.equal(response.status, 200);
    assert.equal(response.redirected, true);
    assert.equal(response.url, base + "/training-target");
    assert.deepEqual(await response.json(), { method, body },
      "final echo " + status);
    assert.deepEqual(received, [
      [path, "POST", payload], ["/training-target", method, body],
    ], "request trace " + status);
    console.log(status, "follow:", method, body || "(empty)", "requests=2");
  }

  const redirectPath = "/training-redirect/307";
  received.length = 0;
  const manual = await fetch(base + redirectPath, {
    ...options, redirect: "manual", signal: AbortSignal.timeout(5000),
  });
  assert.equal(manual.status, 307);
  assert.equal(manual.redirected, false);
  assert.equal(manual.url, base + redirectPath);
  assert.equal(manual.headers.get("location"), "/training-target");
  assert.equal(await manual.text(), "");
  assert.deepEqual(received, [[redirectPath, "POST", payload]], "manual trace");
  console.log("307 manual: source POST, target NOT REACHED");
  received.length = 0;
  await assert.rejects(fetch(base + redirectPath, {
    ...options, redirect: "error", signal: AbortSignal.timeout(5000),
  }), TypeError);
  assert.deepEqual(received, [[redirectPath, "POST", payload]], "error trace");
  console.log("307 error: fetch rejected, source POST, target NOT REACHED");
  console.log("16 exact rewrite responses plus 6 redirect cases; provider and SPA rendering NOT RUN");
} finally {
  await new Promise((resolve, reject) =&gt; {
    server.close(error =&gt; error ? reject(error) : resolve());
  });
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">شو يفيدنا مقارنة الحالة والنوع والمحتوى؟</summary>
      <ul class="list-disc ps-5 space-y-2">
        <li>المسار <bdi dir="ltr">/equipment/CAM-01?lang=ar</bdi>: في الحالتين 200 وHTML والعنوان نفسه بلا redirect، لكن wide ترجع اسم الصفحة الرئيسية، وscoped ترجع المعرف CAM-01.</li>
        <li>المعدّة CAM-99 والمسار المجهول: wide ترجع الصفحة الرئيسية بحالة 200؛ scoped تحافظ على 404 وصفحة مفقودة.</li>
        <li>app.js الموجود: 200 ومحتوى JavaScript نفسه في الحالتين. missing.js المفقود: wide ترجع HTML مع 200، وscoped ترجع نص خطأ مع 404.</li>
        <li>API المطلوب: wide ترجع HTML بدل JSON؛ scoped تعيد JSON مع المعرّف الصحيح للموجود و404 JSON للمفقود. هذه استجابات اصطناعية وليست اختبار حفظ أو صلاحيات.</li>
      </ul>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3">
        <strong>تجربة مستقلة: التوجيه قد يغيّر طريقة الطلب وجسمه</strong>
        <p class="mt-2">أرسل POST بجسم اصطناعي <bdi dir="ltr"><code>{"id":"demo-A"}</code></bdi> في Node fetch، وخلّي المصدر يرجع Location إلى مسار صدى محلي. توقّع: هل وصول 200 من الهدف يثبت وصول POST نفسه؟</p>
        <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">302 follow: GET (empty) requests=2
303 follow: GET (empty) requests=2
307 follow: POST {"id":"demo-A"} requests=2
308 follow: POST {"id":"demo-A"} requests=2
307 manual: source POST, target NOT REACHED
307 error: fetch rejected, source POST, target NOT REACHED</pre>
        <p class="mt-2">ثبتت الطريقة والجسم من الطلب الذي وصل فعليًا في هذه العينة، لا من 200 النهائي. مع follow الافتراضي، 302 و303 حوّلا POST إلى GET في Node fetch؛ 307 و308 أبقيا POST والجسم، والطلبان ظهرا في سجل محلي. manual أظهر 307 وLocation في Node دون الوصول للهدف؛ أما error فرفض الوعد، لكن المصدر تلقّى POST في الحالتين. لذلك رفض fetch أو عدم متابعة التوجيه لا يثبت أن المصدر لم يتلقَّ الطلب؛ لا تعِد الإرسال قبل التحقق من الأثر. لم ننفّذ كتابة أو صلاحيات أو اختبارات سياسات المتصفح عبر origins، ولا نعمّم الوصول إلى Location في المتصفح.</p>
      </div>
      <p class="mt-2">سجّل المخرجات الست عشرة الفعلية وحالات التوجيه الست، وقارن عنوان الطلب ونوع المحتوى ورمزه وهوية المورد. إذا كان مشروعك SPA، قد تكون استجابة shell من HTML متوقعة لصفحة صحيحة؛ يلزم بعدها اختبار موجّه العميل والمحتوى الذي يظهر بعد تحميل JavaScript، وليس فرض 404 على كل مسار عميل. هذا المختبر لا يشغّل SPA أو Next.js حقيقيًا.</p>
    </details>
    <p class="mt-3 leading-7">في نشر Netlify المأذون، اختبر فتح مسار داخلي مباشرة ثم تحديث الصفحة في جلسة جديدة، وقارن العنوان والعنصر الظاهر وطلبات الملفات وAPI في Network، وافحص مسارًا غير موجود. قبل أي تعديل افهم ترتيب قواعد التوجيه ومجلد النشر وما يولّده محوّل الإطار؛ لا تنسخ قاعدة شاملة أو تفرض 200 لإخفاء 404. وثّق هوية النشر ونتيجة كل فحص. لا يثبت هذا النموذج عمل Netlify أو CDN أو DNS أو صلاحية خدمات مشروعك. <a href="https://docs.netlify.com/manage/routing/redirects/rewrites-proxies/" class="underline">مرجع Netlify لإعادة الكتابة</a> · <a href="https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/" class="underline">دليل إطار Next.js على Netlify</a> · <a href="#netlify-deploy-identity-proof" class="inline-flex min-h-[44px] items-center underline">ارجع لفحص هوية النشر</a>.</p>
    <!-- reader-example-return:netlify-deep-route-proof -->
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. اضبط المتغيرات من إعدادات البيئة</h3>
    <p class="leading-8 text-[var(--text-muted)]">أضف المتغيرات التي يحتاجها بناء الواجهة في لوحة المشروع أو إعداد Netlify المناسب، واختر سياق البناء مثل Production أو Deploy Preview. إن غيّرت قيمة، أنشئ build جديداً ليتضمن الإعداد الجديد. متغيرات Next.js التي تبدأ بـ <code>NEXT_PUBLIC_</code> قد تُضمّن في كود المتصفح؛ لا تضع فيها كلمة مرور أو رمزاً خاصاً. خزّن أسرار API في إعدادات Backend، واتبع وثائق Netlify الحالية لمعرفة أي المتغيرات تُستخدم وقت البناء وأيها عند تشغيل وظائف الخادم.</p>
    <div class="code-container my-6" dir="ltr">
      <div class="code-header"><span class="code-lang">Next.js · عنوان API عام لا يتضمن سراً</span><button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ مثال متغير Netlify">نسخ الكود</button></div>
      <pre class="code-content"><code>NEXT_PUBLIC_API_BASE_URL=https://api.example.com</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">استخدم قيمة عنوان API الفعلي بعد تجهيز Backend. لا تضع <code>DATABASE_URL</code> أو مفاتيح التوقيع في إعدادات واجهة عامة. جرّب <a href="/learn/vercel-frontend-deployment#next-public-build-proof" class="underline">مختبر Next.js المحلي لقيمة البناء</a>؛ ينطبق على Next.js في هذا البديل أيضًا، دون نشر مشروعك على Vercel.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. افحص النطاق وHTTPS والسجلات</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>ابدأ بالرابط الذي يعرضه Netlify، ثم اختبر الصفحة الرئيسية ومساراً داخلياً بعد تحديث المتصفح.</li>
      <li>للنطاق المخصص، اتبع خطوات ربط DNS وتحقق من حالة النطاق والشهادة؛ توضح الوثائق أن الروابط المولدة على Netlify مؤمنة وأن شهادات النطاقات المضافة تُدار تلقائياً بعد نجاح الإعداد.</li>
      <li>افحص Deploy log لأخطاء تثبيت الحزم والبناء. إذا استخدمت Next.js server functions أو Edge Functions، راجع سجلات الوظيفة بعد إعادة إنتاج الخطأ.</li>
      <li>سجلات الوظائف لها مدة احتفاظ تختلف حسب الخطة؛ لا تفترض أن كل سجل سيبقى دائماً، ولا تسجل الأسرار أو بيانات شخصية غير لازمة.</li>
    </ul>
  </div>

  <div class="callout warning my-6">
    <div class="callout-header"><span class="callout-icon">⚠️</span><span>واجهة حية لا تعني Full-Stack جاهزاً</span></div>
    <p class="leading-7">نجاح نشر Netlify لا ينشر خادم مشروعك أو PostgreSQL. إذا كانت الواجهة تحتاج بيانات حقيقية أو دخولاً أو صلاحيات، انتقل بعد هذا البديل إلى <a href="/learn/backend-database-deployment" class="text-[var(--accent)] underline font-bold">الموضوع 54</a>، وانشر الـ Backend وقاعدة البيانات ثم اختبر تدفق الطلب كاملاً. لا تصف واجهة ما زالت تستخدم بيانات تجريبية بأنها منتج مكتمل.</p>
  </div>

  <div class="references-block my-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">مراجع رسمية</h3>
    <ul class="list-disc list-inside space-y-2 leading-7 text-[var(--text-muted)] pr-4">
      <li><a href="https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">دليل Next.js الحالي ومحوّل OpenNext والدعم</a></li>
      <li><a href="https://docs.netlify.com/start/quickstarts/deploy-from-repository/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">البدء من مستودع Git وإعدادات البناء</a></li>
      <li><a href="https://docs.netlify.com/build/configure-builds/environment-variables/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">متغيرات البناء وإعدادها</a></li>
      <li><a href="https://docs.netlify.com/deploy/deploy-types/deploy-previews/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Deploy Previews والسياقات الخاصة بها</a></li>
      <li><a href="https://docs.netlify.com/manage/domains/secure-domains-with-https/https-ssl/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">HTTPS والشهادات</a> · <a href="https://docs.netlify.com/manage/monitoring/logs/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">سجلات البناء والوظائف</a></li>
    </ul>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 54: BACKEND & DATABASE DEPLOYMENT
 * Sequence Position: 54
 * ========================================================================= */
export const topic54BackendDeploymentHtml = `
<section id="topic-54-backend-deployment" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">المرحلة التطبيقية · النشر والتسليم</span>
    <span class="step-pill">Render مثال موثق · طبّق المفهوم على إطارك المختار</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">نشر Backend وربطه بقاعدة البيانات</h2>
      <div class="step-subtitle">إعداد خدمة خادم، قاعدة PostgreSQL، أسرار البيئة، نطاق API وفحوص الجاهزية من واجهة إلى بيانات دائمة</div>
    </div>
  </div>

  <div class="callout warning my-6">
    <div class="callout-header"><span class="callout-icon">🧭</span><span>افصل بين نشر الواجهة ونشر المنتج الكامل</span></div>
    <p class="leading-7">الموضوع 52 أو 53 ينشر واجهة المستخدم فقط، ولا ينشئ وحده API أو قاعدة بيانات. في هذا الموضوع تنشر خدمة الخادم وقاعدة البيانات وتربطهما، ثم تضبط عنوان API العام في مضيف الواجهة وتسمح له عبر سياسة CORS المناسبة. لا تجعل المتصفح يتصل مباشرةً بقاعدة البيانات ولا تكشف سلسلة الاتصال أو بيانات الدخول فيه.</p>
  </div>

  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. حدّد مسار التطبيق وقابلية النشر</h3>
    <p class="leading-8 text-[var(--text-muted)]">استخدم إطار الخادم الذي اخترته في الموضوع 41 أو 42، وابدأ من مستودع المشروع وملف اعتماديات مقفل. يصلح Render Web Service كمسار تعليمي موثق لـ FastAPI وDjango؛ هذه الأمثلة ليست حكماً على مزودك النهائي ولا ضماناً للسعر أو التوافر. راجع تعليمات المزود الحالية، ونسخة Python وإصدارات الحزم وأوامر مشروعك الفعلية قبل نشرها. يستخدم المثال التالي بنية Render الرسمية لتطبيق FastAPI بسيط؛ غيّر مسار الاستيراد إذا كان تطبيقك في <code>backend/app/main.py</code> أو مسار آخر، واستخدم دليل Django الرسمي إذا اخترت Django.</p>
    <div class="code-container my-6" dir="ltr">
      <div class="code-header"><span class="code-lang">Render · FastAPI · عدّل مسار التطبيق ليتطابق مع مشروعك</span><button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ أوامر نشر FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>Build Command: pip install -r requirements.txt
Start Command: uvicorn main:app --host 0.0.0.0 --port $PORT</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">بحسب دليل Render لـ FastAPI، هذا المثال يفترض أن الملف <code>main.py</code> يعرّف المتغير <code>app</code>. يجب أن يستمع خادم Render إلى <code>0.0.0.0</code> والمنفذ الذي توفره <code>$PORT</code>. لا تنسخ أمر المثال إذا كان مدخل تطبيقك مختلفاً.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. أنشئ PostgreSQL واربطها بخدمة الخادم فقط</h3>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>اختر PostgreSQL مُدارة، وحدد المنطقة ومتطلبات مشروعك واحتفاظ النسخ الاحتياطية وسياسة الاسترجاع قبل الإنشاء.</li>
      <li>إذا كانت خدمة الخادم وقاعدة Render في الحساب والمنطقة نفسيهما، استخدم عنوان الاتصال الداخلي لتبقى الاتصالات على الشبكة الخاصة وتقلل زمنها. استخدم الرابط الخارجي فقط عند اتصال عميل خارج Render وبحسب متطلبات TLS في الوثائق الحالية.</li>
      <li>أضف عنوان قاعدة البيانات إلى Backend كمتغير سري باسم <code>DATABASE_URL</code>. مرر الاتصال عبر مكتبة الخادم أو ORM، واستخدم تجميع الاتصالات وإعادة المحاولة الملائمة لمشروعك من دون تسجيل السلسلة في السجلات.</li>
      <li>لا تضع <code>DATABASE_URL</code> في إعدادات Next.js ذات بادئة <code>NEXT_PUBLIC_</code> أو أي شيفرة متصفح. المتصفح يتصل بنقاط API عبر HTTPS؛ الـ Backend وحده يتصل بقاعدة البيانات.</li>
    </ol>
    <div class="code-container my-6" dir="ltr">
      <div class="code-header"><span class="code-lang">شكل إعداد بيئة توضيحي · لا تضعه في Git ولا تستخدمه كقيمة حقيقية</span><button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ أسماء متغيرات بيئة الخادم">نسخ الكود</button></div>
      <pre class="code-content"><code>DATABASE_URL=&lt;server-only-database-connection-string&gt;
SECRET_KEY=&lt;server-only-secret&gt;
CORS_ALLOWED_ORIGINS=https://&lt;frontend-production-domain&gt;</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">أنشئ القيم الحقيقية من لوحة المزود وأداة الأسرار المناسبة، ولا تستخدم النصوص الموضوعة بين الأقواس كقيم تشغيل. لا تضع ملفاً حقيقياً مثل <code>.env</code> في Git؛ راجع أن نماذج البيئة أو السجلات لا تعرض أسراراً.</p>

    <!-- AI Agent Cloud & Secrets Callout -->
    <div class="p-4 my-6 rounded-2xl border border-[var(--accent)] bg-[var(--bg-card)]">
      <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-sm sm:text-base">
        <span>☁️</span>
        <span>توجيه الوكيل: ربط PostgreSQL المُدارة (مثل Supabase) وعزل الأسرار</span>
      </div>
      <p class="text-xs sm:text-sm leading-6 text-[var(--text-muted)] mb-2">
        مرّر <code>DATABASE_URL</code> إلى إطار الخادم وفق إعدادات مشروعك. اسم المتغير يوضّح المطلوب في التوثيق، أما قيمته فتحفظ في إعدادات وقت التشغيل لكل بيئة. استثناء <code>.env</code> من Git لا يعالج سرًا سُجّل سابقًا؛ اتبع إجراءات تدويره إذا ظهر في السجل أو المستودع.
      </p>
      <div class="text-xs text-[var(--accent)] font-semibold">
        ابدأ بـ <a href="/prompts/stage-example-deployment" class="underline font-bold">برومبت خطة النشر في المكتبة</a> لتوثيق أسماء المتغيرات والفحوص وخطة الرجوع، لا قيم الأسرار.
      </div>
    </div>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. اضبط الشبكة وCORS والنطاقات</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>أضف نطاق الواجهة الإنتاجي المحدد تماماً إلى قائمة CORS في Backend. لا تسمح بكل النطاقات في الإنتاج لمجرد تجاوز خطأ المتصفح، وراجع سياسة cookies وcredentials إن استخدمت جلسات.</li>
      <li>استخدم عنوان API المنشور عبر HTTPS لتطبيق الواجهة في إعداد مضيفها، وتأكد من بناء الواجهة بعد تغييره. لا تستخدم رابط Preview على الإنتاج أو عنوان localhost.</li>
      <li>اضبط نطاقاً مخصصاً لـ API عند الحاجة، وأكمل سجلات DNS والتحقق من شهادة HTTPS وفق لوحة مزود الخادم. اختبر أن HTTP ينتقل إلى HTTPS وأن الواجهة ترسل الطلب إلى اسم المضيف المقصود.</li>
      <li>إذا فشل الطلب من المتصفح، افحص عنوان الطلب، وCORS، وTLS، وحالة API، وسياسة المصادقة؛ لا تضع مفتاحاً سرياً في كود المتصفح كحل بديل.</li>
    </ul>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="backend-cors-preflight-proof">
    <h4 id="backend-cors-preflight-proof" class="text-lg font-black">مختبر CORS: فحص OPTIONS نجح، هل الطالب مسموح له بالقراءة؟</h4>
    <p class="mt-2 leading-7">الواجهة بعنوان تدريبي <bdi dir="ltr"><code>https://ui.example.invalid</code></bdi> تطلب معاينة معدّة من API. في المثال، السماح عبر CORS لهذا الأصل وللطريقة GET والترويسة التدريبية لا يعني أن المستخدم مخوّل. طلب يتطلب ترويسة غير بسيطة قد يسبقه طلب <bdi dir="ltr"><code>OPTIONS</code></bdi> للتحقق من السماح؛ خلّينا نفصل الرد على هذا الفحص عن نتيجة GET الفعلية.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>Preflight</strong><p>سؤال من المتصفح عن الأصل والطريقة والترويسات. نجاحه لا يشغّل معالج قراءة المعاينة في هذه التجربة.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>طلب القراءة</strong><p>الخادم يفحص سياق المستخدم مستقلاً. حتى الأصل المسموح قد يأخذ 401 في العقد التدريبي.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ الكود لملف <bdi dir="ltr"><code>cors_preflight_lab.py</code></bdi>، وشغّل <bdi dir="ltr"><code>python cors_preflight_lab.py</code></bdi> في بيئة تدريبية فيها FastAPI واعتماديات TestClient المتوافقة مع نسختك، دون <bdi dir="ltr"><code>-O</code></bdi>. TestClient يشغّل الطلبات داخل العملية؛ العناوين رمزية فقط ولا يتصل بها. الترويسة مجرد هوية تمثيلية ثابتة بلا سر، وليست طريقة مصادقة تصلح للإنتاج. سجّل نسخ الاعتماديات وأي تحذير تشغيل، لا تتجاهله باعتباره نجاحًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · FastAPI TestClient · cors_preflight_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر CORS والمصادقة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

allowed = "https://ui.example.invalid"
other = "https://other.example.invalid"
app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[allowed],
    allow_methods=["GET"],
    allow_headers=["X-Training-Actor"],
)
calls = []

@app.get("/preview")
def preview(request: Request):
    calls.append("read")
    # Synthetic fixture only. Never use this as real authentication.
    if request.headers.get("X-Training-Actor") != "student-fixture":
        return JSONResponse(status_code=401, content={"ok": False})
    return {"ok": True, "item": "BH-01"}

def check(label, response, status, origin, body=None):
    actual_origin = response.headers.get("access-control-allow-origin")
    assert response.status_code == status
    assert actual_origin == origin
    if body is not None:
        assert response.json() == body
    print(label, response.status_code, actual_origin or "NO-ACAO")

with TestClient(app) as client:
    for label, origin, header, status, expected_origin in [
        ("allowed preflight", allowed, "x-training-actor", 200, allowed),
        ("other preflight", other, "x-training-actor", 400, None),
        ("unlisted header", allowed, "x-other", 400, allowed),
    ]:
        response = client.options("/preview", headers={
            "Origin": origin,
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": header,
        })
        check(label, response, status, expected_origin)
    assert calls == []
    print("handler calls after preflight:", len(calls))

    for label, headers, status, origin, body in [
        ("allowed without actor", {"Origin": allowed}, 401, allowed, {"ok": False}),
        ("allowed with fixture", {"Origin": allowed, "X-Training-Actor": "student-fixture"},
         200, allowed, {"ok": True, "item": "BH-01"}),
        ("other without actor", {"Origin": other}, 401, None, {"ok": False}),
        ("without origin or actor", {}, 401, None, {"ok": False}),
    ]:
        check(label, client.get("/preview", headers=headers), status, origin, body)
    assert calls == ["read"] * 4
    print("handler calls after reads:", len(calls))</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الفحص والقراءة بشكل منفصل</summary>
      <ul class="space-y-2 text-sm leading-7 mt-2">
        <li><bdi dir="ltr"><code>200</code></bdi> للفحص من الأصل المسموح بالترويسة المحددة، و<bdi dir="ltr"><code>400</code></bdi> للأصل الآخر أو ترويسة غير مدرجة، حسب إعداد هذا المثال.</li>
        <li>قد يحتوي رد الفحص المرفوض للترويسة رأس <bdi dir="ltr"><code>Access-Control-Allow-Origin</code></bdi> رغم 400. افحص الرد كله، مش الرأس وحده. عدد استدعاءات معالج القراءة بعد الفحوص الثلاثة: صفر.</li>
        <li>القراءة من الأصل المسموح بدون هوية تمثيلية ترجع 401 مع رأس السماح بالأصل. وجود الرأس لا يعني نجاح القراءة. مع الهوية التمثيلية ترجع 200 وجسم التدريب المتوقع.</li>
        <li>طلب القراءة من الأصل الآخر أو بلا Origin وبلا هوية يرجع 401 ولا يحمل رأس السماح. غياب Origin ليس إثبات هوية. أربع قراءات وصلت المعالج في TestClient، بلا كتابة.</li>
      </ul>
      <p class="mt-2 leading-7">هذه نتائج خادم آلي داخل العملية، لا تثبت قرار متصفح حقيقي؛ TestClient لا يطبق سياسة CORS مثل المتصفح، ولا ينفذ تلقائيًا فحص OPTIONS قبل GET. في مشروعك اختبر أصلًا مسموحًا وغير مسموح في المتصفح، ومسار المصادقة والصلاحيات بشكل منفصل.</p>
    </details>
    <p class="mt-3 leading-7">سجّل في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> مصدر الطلب والطريقة والترويسات غير الحساسة ورمز الرد ورأس السماح ونتيجة القراءة. عدم وجود اختبار متصفح فعلي يبقى Not Run. لا توسّع CORS عشوائيًا ولا تستبدل التوثيق بترويسة تدريبية. هذا المختبر لا يثبت CSRF أو جلسات cookies أو TLS أو نشرًا أو أي اتصال بقاعدة. <a href="#expected-api-environment-title" class="inline-flex min-h-[44px] items-center font-bold underline">راجع كمان هوية بيئة API</a>.</p>
    <!-- reader-example-return:backend-cors-preflight-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="backend-browser-cors-proof">
    <h4 id="backend-browser-cors-proof" class="text-lg font-black">مختبر متصفح حقيقي: CORS منع القراءة، هل منع الطلب من الوصول؟</h4>
    <p class="mt-2 leading-7">مختبر FastAPI السابق فحص ردود OPTIONS وGET داخل العملية. هون نغطي القرار الذي يتخذه Chromium فعلًا. نبدأ أصلين A وB وخادم API ثالثًا، كلها على 127.0.0.1 بمنافذ مختلفة؛ المنفذ جزء من الأصل. واجهة A مسموحة لمشاركة الرد، B غير مسموحة. ما في حسابات أو ملفات تعريف ارتباط أو أسرار. رد 401 في المسار التدريبي مجرد استجابة ثابتة، مش فحص تسجيل دخول.</p>
    <p class="mt-2 leading-7">أنشئ مشروع Node.js 22+ تدريبيًا مستقلاً، فيه Playwright وChromium جاهزان. راجع <a href="https://playwright.dev/docs/library" class="underline">دليل إعداد Playwright Library</a>؛ يمكنك تثبيت <code dir="ltr">playwright</code> في المشروع التدريبي ثم <code dir="ltr">npx playwright install chromium</code> إذا لم يكن متوفرًا. احفظ <bdi dir="ltr"><code>browser_cors_lab.mjs</code></bdi> وشغّل <code dir="ltr">node browser_cors_lab.mjs</code>. خيار CHROMIUM_EXECUTABLE فقط لاستخدام متصفح اختبار موثوق مثبت بالفعل. لا تعطّل سياسة أمن المتصفح. لو لم يتوفر المتصفح سجّل Not Run بدل اعتبار الاختبار الآلي السابق بديلًا عنه.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript · browser_cors_lab.mjs · Node + Playwright</span><button class="copy-btn" type="button" aria-label="نسخ مختبر CORS في المتصفح">نسخ</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { chromium } from "playwright";

const servers = [];
const trace = [];
async function listen(handler) {
  const server = createServer(handler);
  servers.push(server);
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return "http://127.0.0.1:" + server.address().port;
}
function ui(req, res) {
  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end("&lt;h1&gt;CORS training page&lt;/h1&gt;");
}

let browser;
try {
  const allowed = await listen(ui);
  const denied = await listen(ui);
  const api = await listen((req, res) =&gt; {
    const permitted = req.headers.origin === allowed;
    const status = req.method === "OPTIONS"
      ? (permitted ? 204 : 403)
      : (req.url === "/restricted" ? 401 : 200);
    const headers = {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "Vary": "Origin",
    };
    if (permitted) {
      headers["Access-Control-Allow-Origin"] = allowed;
      headers["Access-Control-Allow-Methods"] = "GET";
      headers["Access-Control-Allow-Headers"] = "X-Lab-Mode";
    }
    trace.push([req.method, req.url, permitted ? "A" : "B", status]);
    res.writeHead(status, headers);
    res.end(req.method === "OPTIONS" ? undefined : JSON.stringify(
      status === 401 ? { error: "training unauthorized" } : { id: "CAM-01" },
    ));
  });

  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  });
  async function check(label, origin, path, custom, expected, traffic) {
    trace.length = 0;
    const context = await browser.newContext({
      serviceWorkers: "block",
    });
    try {
      const page = await context.newPage();
      await page.goto(origin);
      const result = await page.evaluate(async ({ target, custom }) =&gt; {
        try {
          const response = await fetch(target, {
            headers: custom ? { "X-Lab-Mode": "demo" } : {},
            credentials: "omit",
            signal: AbortSignal.timeout(5000),
          });
          return { status: response.status, body: await response.json() };
        } catch (error) {
          return { error: error.name };
        }
      }, { target: api + path, custom });
      assert.deepEqual(result, expected, label + " browser");
      assert.deepEqual(trace, traffic, label + " server");
      console.log(label, JSON.stringify(result), JSON.stringify(trace));
    } finally {
      await context.close();
    }
  }

  const data = { status: 200, body: { id: "CAM-01" } };
  const blocked = { error: "TypeError" };
  await check("A simple", allowed, "/item", false, data,
    [["GET", "/item", "A", 200]]);
  await check("B simple", denied, "/item", false, blocked,
    [["GET", "/item", "B", 200]]);
  await check("A preflight", allowed, "/item", true, data,
    [["OPTIONS", "/item", "A", 204], ["GET", "/item", "A", 200]]);
  await check("B preflight", denied, "/item", true, blocked,
    [["OPTIONS", "/item", "B", 403]]);
  await check("A 401", allowed, "/restricted", false,
    { status: 401, body: { error: "training unauthorized" } },
    [["GET", "/restricted", "A", 401]]);
  console.log("Actual Chromium; synthetic HTTP only, no auth or deployment");
} finally {
  if (browser) await browser.close();
  for (const server of servers) {
    await new Promise(resolve =&gt; server.close(resolve));
  }
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">خمس حالات: ماذا شاهد المتصفح وماذا استقبل الخادم؟</summary>
      <ul class="list-disc ps-5 space-y-2">
        <li>A، GET بسيط: المتصفح يقرأ 200 وCAM-01؛ سجل الخادم GET 200.</li>
        <li>B، GET بسيط: الخادم استقبل GET ورد 200، لكن fetch يُرفض بخطأ TypeError؛ لم يسمح CORS لشفرة الواجهة بقراءة الرد.</li>
        <li>A، GET بترويسة X-Lab-Mode: المتصفح يقرأ 200؛ سجل الخادم OPTIONS 204 ثم GET 200.</li>
        <li>B، نفس الترويسة: fetch يُرفض، وسجل الخادم OPTIONS 403 فقط؛ لم يصل GET الفعلي في هذه الحالة.</li>
        <li>A، مسار restricted: المتصفح يستطيع قراءة رد 401 وتفاصيل الرفض؛ نجاح مشاركة الرد عبر CORS لا يعني نجاح المصادقة.</li>
      </ul>
      <p class="mt-2">نفتح سياق متصفح جديد لكل حالة ونسجل الطلبات على الخادم نفسه، لا نخمنها من رسالة الخطأ. TypeError لوحده لا يحدد سبب الفشل في مشروعك؛ هنا نعزله بسياسة معروفة ونقارن السجل الفعلي. لا تستنتج أن المنع من القراءة يمنع إرسال كل الطلبات.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل الأصل، نوع الطلب، نتيجة OPTIONS إن وُجد، رمز GET أو أنه لم يصل، ودليل المتصفح والخادم. لا تستخدم CORS كبديل للمصادقة أو الصلاحيات أو حماية CSRF. هذه تجربة Chromium عبر HTTP محلي وباستجابات وأصول اصطناعية؛ لا تثبت cookies أو TLS أو رفعًا أو تخزينًا أو نشرًا فعليًا. <a href="https://fetch.spec.whatwg.org/#http-cors-protocol" class="underline">مرجع Fetch لبروتوكول CORS</a> · <a href="#backend-cors-preflight-proof" class="inline-flex min-h-[44px] items-center underline">ارجع لمختبر FastAPI داخل العملية</a>.</p>
    <!-- reader-example-return:backend-browser-cors-proof -->
  </section>


  <section id="expected-api-environment" aria-labelledby="expected-api-environment-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="expected-api-environment-title" class="text-lg font-black">مثال: رجع 200، بس من بيئة ثانية</h3>
    <p class="mt-2 text-sm leading-7">مثال توضيحي من BorrowHub. فتحت معاينة الإصدار وظهرت قائمة المعدات. افحص طلب القراءة نفسه في تبويب Network، مش عنوان صفحة الواجهة ولا لون الحالة بس. الأسماء هون توضيحية، ما في خدمات حقيقية تتصل بها.</p>
    <dl class="mt-3 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">المتوقع من المعاينة</dt><dd class="mt-1 break-words text-sm leading-7"><bdi dir="ltr">staging-api.example.invalid</bdi><br>بيئة اختبار مع بيانات تدريب.</dd></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">المشاهَد في Network</dt><dd class="mt-1 break-words text-sm leading-7"><bdi dir="ltr">production-api.example.invalid · 200</bdi><br>الطلب وصل لعنوان مختلف عن الخطة.</dd></div>
    </dl>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">هل نسجّل نجاح المعاينة ونجرّب الحفظ؟</summary>
      <p class="mt-1">لا. سجّل فحص عنوان API للمعاينة <bdi dir="ltr">Failed</bdi>، ورحلة البيانات على البيئة المقصودة <bdi dir="ltr">Not Run</bdi>. لا تجرّب الحفظ على العنوان الخطأ. راجع إعدادات رابط API للمعاينة، حدّث البناء إذا احتاجت المنصة، ثم أعد طلب قراءة وتأكد من العنوان قبل أي خطوة كتابة مصرّح بها.</p>
      <p class="mt-1">في <code dir="ltr">docs/TEST_RESULTS.md</code> اكتب معرّف البناء والبيئة والمضيف المتوقع والمشاهَد وحالة الرد. لا تنسخ Cookies أو رموز وصول أو قيمًا من عنوان الطلب. صحة عنوان API لا تثبت أنه متصل بقاعدة الاختبار الصحيحة؛ سجّل فحص القاعدة مستقلًا.</p>
    </details>
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. التهجيرات، التحقق والرجوع الآمن</h3>
    <p class="leading-8 text-[var(--text-muted)]">قبل تغيير مخطط PostgreSQL، راجع ملفات migrations في Git وجرّبها على بيانات اختبار. خذ نسخة قابلة للاستعادة وفق ميزات وخطة المزود، وحدد كيف ستوقف أو ترجع إصدار التطبيق إذا فشلت التهجيرة. شغّل التهجيرات في خطوة إصدار مضبوطة مرة واحدة وفق آلية المزود وإطارك؛ لا تجعل كل عامل تطبيق يعيد تشغيلها عند الإقلاع. لا تفترض أن التراجع عن كود الخدمة يعكس تغييرات قاعدة البيانات تلقائياً.</p>
    <p class="leading-8 text-[var(--text-muted)]">أنشئ نقطة صحة صغيرة مناسبة لخادمك واضبط مسار الفحص الذي يطلبه المضيف. في Render يطلب إعداد HTTP health check مساراً تحدده أنت، ويعد الاستجابة الناجحة 2xx أو 3xx ضمن خمس ثوانٍ سليمة. لا تستخدم مساراً افتراضياً مثل <code>/health</code> ما لم تنشئه فعلاً وتتحقق مما يفحصه؛ اجعل فحص الاعتمادية يشمل اتصال قاعدة البيانات فقط إذا كان هذا يعكس الجاهزية التي تحتاجها الخدمة.</p>
    <p class="leading-8 text-[var(--text-muted)]">بعد النشر، راجع سجل البناء لتشخيص التبعيات أو فشل الأمر، وسجل التشغيل لخطأ التطبيق أو اتصال PostgreSQL. ابحث عن أخطاء الحالة والاتصالات، مع حجب كلمات المرور والرموز والبيانات الشخصية. اتبع وصفة إصلاح واضحة، ثم أعد الاختبار. لا تُعد رفع سجل يحتوي أسراراً إلى تذكرة عامة.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="backend-schema-readiness-proof">
    <h4 id="backend-schema-readiness-proof" class="text-lg font-black">مختبر الجاهزية: SELECT 1 نجح، بس المخطط مش جاهز</h4>
    <p class="mt-2 leading-7">نفترض خدمة تحتاج قراءة id وstatus من جدول loans. فحص حيوية العملية يجيب 200 من التطبيق، وفحص اتصال بسيط <bdi dir="ltr"><code>SELECT 1</code></bdi> يتحقق من إمكانية تنفيذ استعلام. لكن لو الجدول غير موجود أو النسخة القديمة لا تحتوي status، الخدمة لا تستطيع تنفيذ القراءة المطلوبة. لهذا نقارن فحص اتصال بفحص قراءة الأعمدة المطلوبة دون قراءة سجلات. وبعدها نفصل سؤالًا ثانيًا: هل القاعدة التي اتصلت بها هي القاعدة المقصودة؟ ممكن أكثر من قاعدة تتطابق بالمخطط، بما فيها نسخة تدريب أخرى.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا كان الاتصال مفتوحًا والجدول ناقصًا، ما رموز الثلاثة مسارات؟ هل نصلح المشكلة داخل معالج فحص الصحة بتشغيل migration؟</p>
    <p class="mt-2 leading-7">لو اخترت FastAPI، استخدم بيئة Python تدريبية مستقلة فيها FastAPI وhttpx متوافقان، وانسخ المقطع إلى <bdi dir="ltr"><code>schema_readiness_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python schema_readiness_lab.py</code></bdi> دون <code dir="ltr">-O</code>. ينشئ SQLite بالذاكرة لكل حالة، ثم يشغّل ثلاثة طلبات عبر TestClient داخل العملية في الحالات الأربع الأولى. وفي ست قواعد تدريب إضافية، يشغّل فحص ready واحدًا لكل قاعدة ويفحص علامة نطاق اصطناعية منفصلة. لا يضيف هذا الفحص علامة إلى قاعدة موجودة. لا يستخدم DATABASE_URL ولا قاعدة مشروعك، ولا يفتح منفذًا أو يجري نشرًا. إنشاء المخطط هنا مجرد إعداد fixture سابق للفحوص، لا ترحيل عند وصول طلب الصحة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الملف قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · FastAPI TestClient / SQLite · schema_readiness_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر جاهزية المخطط">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from fastapi import FastAPI
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient

def make_app(db):
    app = FastAPI()

    def probe(sql):
        try:
            db.execute(sql).fetchall()
        except sqlite3.Error:
            # Do not expose connection details or database errors.
            return JSONResponse(status_code=503, content={"ok": False})
        return {"ok": True}

    @app.get("/live")
    def live():
        return {"ok": True}

    @app.get("/db-ping")
    def db_ping():
        return probe("SELECT 1")

    @app.get("/ready")
    def ready():
        return probe("SELECT id, status FROM loans LIMIT 0")

    return app

cases = [
    ("closed connection", None, True, (200, 503, 503)),
    ("missing table", None, False, (200, 200, 503)),
    ("old schema", "CREATE TABLE loans (id INTEGER PRIMARY KEY)",
     False, (200, 200, 503)),
    ("required columns", "CREATE TABLE loans (id INTEGER PRIMARY KEY, status TEXT)",
     False, (200, 200, 200)),
]
for label, ddl, closed, expected in cases:
    # One connection per isolated exercise; sequential TestClient requests.
    with closing(sqlite3.connect(":memory:", check_same_thread=False)) as db:
        if ddl:
            db.execute(ddl)
            db.commit()
        # Prevent writes during the probes in this training connection.
        db.execute("PRAGMA query_only = ON")
        if closed:
            db.close()

        with TestClient(make_app(db)) as client:
            actual = []
            for path, code in zip(("/live", "/db-ping", "/ready"), expected):
                response = client.get(path)
                actual.append(response.status_code)
                assert response.status_code == code
                assert response.json() == {"ok": code == 200}
        if not closed:
            assert db.total_changes == 0
        print(label + ": " + " | ".join(map(str, actual)))

# Separate diagnostic using only fixture markers, not the public health body.
def marker_state(db, target):
    try:
        rows = db.execute("SELECT scope FROM training_scope LIMIT 2").fetchall()
    except sqlite3.Error:
        return "unknown"
    if len(rows) != 1 or not isinstance(rows[0][0], str) or not rows[0][0]:
        return "unknown"
    return "matching" if rows[0][0] == target else "different"

target = "TRAIN-A"  # Explicit synthetic expected marker.
scope_cases = [
    ("expected marker", ["TRAIN-A"], 101, "matching"),
    ("different marker", ["TRAIN-B"], 102, "different"),
    ("no marker row", [], 103, "unknown"),
    ("ambiguous markers", ["TRAIN-A", "TRAIN-B"], 104, "unknown"),
    ("no marker table", None, 105, "unknown"),
    ("copied marker", ["TRAIN-A"], 106, "matching"),
]
for label, markers, sample_id, expected in scope_cases:
    with closing(sqlite3.connect(":memory:", check_same_thread=False)) as db:
        db.execute("CREATE TABLE loans (id INTEGER PRIMARY KEY, status TEXT)")
        db.execute("INSERT INTO loans VALUES (?, ?)", (sample_id, "draft"))
        if markers is not None:
            db.execute("CREATE TABLE training_scope (scope TEXT)")
            db.executemany("INSERT INTO training_scope VALUES (?)",
                           [(value,) for value in markers])
        db.commit()
        before = db.total_changes
        db.execute("PRAGMA query_only = ON")
        with TestClient(make_app(db)) as client:
            response = client.get("/ready")
            assert response.status_code == 200
            assert response.json() == {"ok": True}
        evidence = marker_state(db, target)
        assert evidence == expected, label
        assert db.total_changes == before
        rows = db.execute("SELECT id, status FROM loans").fetchall()
        assert rows == [(sample_id, "draft")]
        print(label + ": ready=200 | marker=" + evidence
              + " | fixture id=" + str(sample_id))</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">قارن الحيوية والاتصال والمخطط وعلامة النطاق</summary>
      <p class="mt-2 text-sm leading-7">ترتيب الرموز: <bdi dir="ltr"><code>/live | /db-ping | /ready</code></bdi>.</p>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><bdi dir="ltr"><code>200 | 503 | 503</code></bdi> — التطبيق يستجيب، لكن الاتصال التدريبي مغلق.</li>
        <li><bdi dir="ltr"><code>200 | 200 | 503</code></bdi> — الاتصال يعمل والجدول غائب.</li>
        <li><bdi dir="ltr"><code>200 | 200 | 503</code></bdi> — الجدول موجود، لكن العمود status غير موجود.</li>
        <li><bdi dir="ltr"><code>200 | 200 | 200</code></bdi> — يمكن تنفيذ استعلام الأعمدة المحدد. لا يوجد سجل مطلوب لنجاح فحص المخطط في هذا المثال.</li>
      </ul>
      <p class="mt-2 leading-7">في 12 طلبًا أوليًا نتوقع الرموز السابقة. ثم في ست حالات إضافية أنشأنا نفس أعمدة loans، وكل استجابات ready تعطي 200 وجسمًا عامًا متطابقًا. نقرأ علامة التدريب بشكل مستقل وبحدّ أقصى صفّين: صفّ واحد TRAIN-A يطابق القيمة المتوقعة، TRAIN-B تختلف، وغياب الصف أو الجدول أو وجود أكثر من صف يعني غير معروف. لا نختار أول علامة من مجموعة متعارضة.</p>
      <p class="mt-2 leading-7">حتى في العينة ذات العلامة المنسوخة TRAIN-A، تطابق العلامة لا يثبت هوية القاعدة؛ سجل التدريب يحمل id 106 بدل 101 في العينة الأصلية. هذه مقارنة مؤشر مصطنع، ليست إثباتًا مستقلاً لهوية قاعدة فعلية. في مشروعك تأكد من الهدف عبر إعداد ومصدر تشغيل مأذون وموثوق؛ إن تعذّر التحقق سجّل الهوية غير مؤكدة ولا تنفّذ كتابة. الفحص لا يضيف صفوفًا أو يشغّل تهجيرة؛ لا تُعدّل قاعدة البيانات تلقائيًا من مسار الصحة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>حدود الدليل:</strong> في مثالنا 200 من /ready يعني تنفيذ استعلام خفيف يتحقق من وجود الأعمدة المطلوبة تحت اتصال التدريب، لا إثبات مطابقة المخطط كله أو هدف قاعدة البيانات أو نجاح الكتابة والصلاحيات. TestClient ليس اتصال HTTP خارجيًا، والاتصال الواحد المشارك مخصص لطلبات التدريب المتسلسلة؛ ليس تصميم حوض اتصالات أو مهلة إنتاج. افصل تشخيصاتك الداخلية عن مسار الصحة الفعلي، وحدد فحصًا خفيفًا بمهلة مناسبة واتبع عقد المزود، مع توثيق التهجيرات والإذن في خطوة إصدار منفصلة. <a href="https://render.com/docs/health-checks" class="underline">مرجع Render لفحوص الصحة</a> · <a href="https://fastapi.tiangolo.com/tutorial/testing/" class="underline">مرجع FastAPI TestClient</a>.</p>
    <!-- reader-example-return:backend-schema-readiness-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="backend-replica-readback-proof">
    <h4 id="backend-replica-readback-proof" class="text-lg font-black">مختبر: كل الطلبات رجعت 200، هل كل نسخ الخدمة تحدّثت؟</h4>
    <p class="mt-2 leading-7">نفترض نشرًا تدريبيًا لخدمة هدفها الإصدار r2، وقائمة تشغيل معروفة مسبقًا تضم A وB وC. الأسماء رموز مصطنعة لنسخ الخدمة وليست عنوان شبكة حقيقيًا. ممكن أن يذهب أكثر من طلب لنفس النسخة (ارتباط جلسة أو توزيع حركة مرور)، فيرجع 200 من الإصدار الجديد ثلاث مرات بينما ما زلنا نجهل حالة النسختين الأخريين.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ثلاث استجابات ناجحة</strong><p><bdi dir="ltr">A/r2 · A/r2 · A/r2</bdi>. العدد 3 طلبات، مش 3 نسخ من الخدمة. B وC غير مفحوستين في هذه الجولة.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>توزيع مُعرّف في العينة</strong><p><bdi dir="ltr">A/r2 · B/r1 · C/503</bdi>. B مختلفة عن الهدف، وC أرجعت خطأ بلا هوية إصدار؛ لا نخترع لها r1 أو r2. فحصنا هذه الطلبات، ولم نثبت اكتمال النشر.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>داخل الجولة نفسها:</strong> إذا ظهر A/r2 ثم A/r1، لا تحسب A ضمن «مطابقة» و«قديمة» معًا، ولا تأخذ آخر رد فقط. احفظ الردّين وصنّف A «متعارضة». أما إذا ظهر A/r2 ثم A/503 دون إصدار، فقد شاهدنا r2 مرةً وفشل طلب لاحق؛ هذا ليس إصدارًا ثانيًا معروفًا ولا دليل جاهزية. لذلك نفصل المجموعات الأربع لهوية الإصدار عن عدّاد حالات فشل الطلب.</p>
    <p class="mt-3 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>replica_readback_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node replica_readback_lab.mjs</code></bdi> (Node.js 22+). يشغّل خادم HTTP واحدًا على <bdi dir="ltr">127.0.0.1</bdi> بمنفذ يختاره النظام، ويمثّل النسخ الثلاث بقيم ثابتة في الذاكرة. كل الطلبات لنفس المسار المحلي ولها مهلة؛ لا تتصل بأي مزود أو خدمة إنتاجية. تُقارن كل استجابة فعلية بقائمة النسخ والنتائج المحددة مسبقًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js · replica_readback_lab.mjs · local HTTP</span><button class="copy-btn" type="button" aria-label="نسخ مختبر هوية نسخ الخدمة">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";

// Fictional roster and routing inside ONE local HTTP server.
const roster = ["A", "B", "C"];
const target = "r2";
const revisions = new Map([["A", "r2"], ["B", "r1"], ["C", null]]);
let sticky = true;
let index = 0;
let scripted = [];

const server = createServer((request, response) =&gt; {
  if (request.method !== "GET" || request.url !== "/version") {
    response.writeHead(404).end();
    return;
  }
  const next = scripted.shift();
  const replica = next ? next[0] : (sticky ? "A" : roster[index++ % roster.length]);
  const revision = next ? next[1] : revisions.get(replica);
  response.writeHead(revision === null ? 503 : 200, {
    "Content-Type": "application/json",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify({ replica, revision }));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port + "/version";

async function inspect(label, expectedRows, expectedCounts) {
  const rows = [];
  for (let i = 0; i &lt; 3; i++) {
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const body = await response.json();
    rows.push([body.replica, response.status, body.revision]);
  }
  assert.deepEqual(rows, expectedRows);
  const matches = [], old = [], conflicted = [], unknown = [];
  const failed = roster.filter(id =&gt; rows.some(r =&gt; r[0] === id &amp;&amp; r[1] !== 200));
  for (const id of roster) {
    const seen = new Set(rows.filter(r =&gt; r[0] === id &amp;&amp; r[1] === 200 &amp;&amp;
      typeof r[2] === "string").map(r =&gt; r[2]));
    if (seen.size &gt; 1) conflicted.push(id);
    else if (seen.size === 0) unknown.push(id);
    else if (seen.has(target)) matches.push(id);
    else old.push(id);
  }
  const groups = [matches, old, conflicted, unknown];
  assert.deepEqual(groups.flat().sort(), [...roster].sort());
  assert.deepEqual([...groups, failed], expectedCounts);
  console.log(label + ": " + rows.map(r =&gt; r.map(cell =&gt; cell ?? "unknown").join("/")).join(", "));
  console.log("200 responses=" + rows.filter(r =&gt; r[1] === 200).length +
    " | matching=" + matches.join(",") + " | old=" + old.join(",") +
    " | conflict=" + conflicted.join(",") + " | unknown=" + unknown.join(",") +
    " | failed=" + failed.join(","));
}
try {
  await inspect("sticky", [
    ["A", 200, "r2"], ["A", 200, "r2"], ["A", 200, "r2"]
  ], [["A"], [], [], ["B", "C"], []]);

  sticky = false;
  await inspect("routed", [
    ["A", 200, "r2"], ["B", 200, "r1"], ["C", 503, null]
  ], [["A"], ["B"], [], ["C"], ["C"]]);

  // Within one round, two valid version observations for A disagree.
  scripted = [["A", "r2"], ["A", "r1"], ["B", "r2"]];
  await inspect("conflicting identity", [
    ["A", 200, "r2"], ["A", 200, "r1"], ["B", 200, "r2"]
  ], [["B"], [], ["A"], ["C"], []]);

  // A later failed request has no version. Keep the successful observation
  // AND the failure; neither proves that A is currently ready.
  scripted = [["A", "r2"], ["A", null], ["B", "r2"]];
  await inspect("read then failure", [
    ["A", 200, "r2"], ["A", 503, null], ["B", 200, "r2"]
  ], [["A", "B"], [], [], ["C"], ["A"]]);
  assert.equal(scripted.length, 0);

  // Synthetic rollout completion; this does not deploy a real replica.
  revisions.set("B", "r2");
  revisions.set("C", "r2");
  await inspect("after fixture update", [
    ["A", 200, "r2"], ["B", 200, "r2"], ["C", 200, "r2"]
  ], [["A", "B", "C"], [], [], [], []]);
} finally {
  await new Promise((resolve, reject) =&gt; {
    server.close(error =&gt; error ? reject(error) : resolve());
  });
}</code></pre>
    </div>
    <details class="mt-3 -mx-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:mx-0 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة الطلبات وهويات النسخ المعروفة</summary>
      <pre dir="ltr" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="مخرجات هوية نسخ الخدمة المتوقعة">sticky: A/200/r2, A/200/r2, A/200/r2
200 responses=3 | matching=A | old= | conflict= | unknown=B,C | failed=
routed: A/200/r2, B/200/r1, C/503/unknown
200 responses=2 | matching=A | old=B | conflict= | unknown=C | failed=C
conflicting identity: A/200/r2, A/200/r1, B/200/r2
200 responses=3 | matching=B | old= | conflict=A | unknown=C | failed=
read then failure: A/200/r2, A/503/unknown, B/200/r2
200 responses=2 | matching=A,B | old= | conflict= | unknown=C | failed=A
after fixture update: A/200/r2, B/200/r2, C/200/r2
200 responses=3 | matching=A,B,C | old= | conflict= | unknown= | failed=</pre>
      <p class="mt-2 leading-7">بعد تغيير بيانات العينة فقط، رأينا r2 من A وB وC. التغطية هنا تستند إلى قائمة ثابتة معروفة ومطابقة الردود، وليس إلى تكرار 200. لم ننشر ثلاث عمليات حقيقية. في الجولة المتعارضة A في conflict فقط، رغم نجاح الردّين. في جولة الفشل بعد القراءة A ضمن matching (إصدار مرصود) وfailed (فشل طلب) لأنهما سؤالان مختلفان. ليست matching وحدها دليل جاهزية حالية. لا تخفِ أي مشاهدة متعارضة تحت أحدث رد.</p>
    </details>
    <p class="mt-3 leading-7">في تقرير مشروعك، اربط هدف النشر (commit/build أو معرّف نسخة موثوق) بسجل تشغيل مأذون ومعلومات توزيع الحركة، وافصل النسخ ذات الإصدار المرصود المطابق أو المختلف أو المتعارض أو غير المعروف، وسجّل فشل الطلبات مستقلًا. إذا لم تتوفر قائمة النسخ من مصدر موثوق فلا تدّع تغطيتها كلها. اجعل فحص الهوية في بيئة اختبار أو تشخيص معتمد دون كشف معلومات تشغيل حساسة للعموم؛ افحص الرحلة والمخطط والصلاحيات مستقلًا. المثال HTTP محلي داخل عملية واحدة ولا يثبت موازن حمل أو جلسات أو CDN أو نشرًا حقيقيًا أو تحقق قاعدة البيانات. <a href="#compatible-column-rename" class="inline-flex min-h-[44px] items-center font-bold underline">راجع توافق المخطط خلال وجود نسختين من التطبيق</a>.</p>
    <!-- reader-example-return:backend-replica-readback-proof -->
  </section>

  <section id="compatible-column-rename" aria-labelledby="compatible-column-rename-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="compatible-column-rename-title" class="text-lg font-black text-[var(--text-main)]">مثال: غيّر اسم العمود من غير ما تكسر النسخة القديمة</h3>
    <p class="mt-2 text-sm leading-7 text-[var(--text-muted)]">سيناريو BorrowHub توضيحي على بيانات اختبار. النسخة القديمة تقرأ وتكتب <code dir="ltr">pickup_note</code>، ونريد أن يصبح الاسم <code dir="ltr">handover_note</code>. تغيير الاسم مباشرة يترك الطلبات التي ما زالت تصل إلى النسخة القديمة تبحث عن عمود غير موجود.</p>
    <ol class="mt-3 grid gap-3 sm:grid-cols-3">
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">١. أضف ثم انسخ</h4><p class="mt-1 text-sm leading-7">أضف العمود الجديد واترك القديم. اجعل الكتابة على العمود القديم تحدّث الجديد في المعاملة نفسها، حتى من النسخة القديمة. انسخ القيم السابقة بطريقة لا تستبدل تعديلًا أحدث. لا تبدّل القراءة بعد.</p></li>
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">٢. جرّب النسختين معًا</h4><p class="mt-1 text-sm leading-7">بعد التحقق من تطابق القيم، جرّب نسخة تقرأ العمود الجديد. أثناء التداخل، النسختان تكتبان في القديم، والمزامنة تحدّث الجديد. جرّب إضافة ملاحظة وتعديلها ومسحها من كل نسخة، واقرأ النتيجة من النسختين.</p></li>
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">٣. بدّل الكتابة ثم نظّف</h4><p class="mt-1 text-sm leading-7">أبقِ القديم محدثًا ما دمت تحتاج الرجوع للنسخة التي تقرأ منه. بعد انتهاء فترة الرجوع والتأكد أن التطبيق والمهام الخلفية لا تحتاجه، نسّق تبديل الكتابة وإيقاف المزامنة من غير فجوة تفقد التعديلات. احذف القديم في ترحيل لاحق بخطة استعادة متفق عليها.</p></li>
    </ol>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold text-[var(--text-main)]">السجل ما زال موجودًا، بس الملاحظة اختلفت. هل نكمّل النشر؟</summary>
      <p class="mt-1 text-[var(--text-muted)]">لا. إذا عدّلت النسخة القديمة السجل رقم <bdi dir="ltr">104</bdi> إلى «عند الباب الجانبي»، لازم تقرأ النسختان «عند الباب الجانبي»، لا أن تُظهر الجديدة «عند الاستقبال». تساوي عدد الصفوف ونجاح فحص الصحة لا يكشفان اختلاف القيمة. افحص القيم سجلًا بسجل، بما فيها <code dir="ltr">NULL</code>، وسجّل النتيجة في تقرير بيئة التجربة.</p>
      <p class="mt-1 text-[var(--text-muted)]">الرجوع لإصدار سابق يبدّل الكود، ولا يعيد العمود المحذوف أو قيمه. هذا مثال تخطيط وفحص، وليس تنفيذًا لترحيل على قاعدة إنتاج.</p>
    </details>
  </section>


  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="backend-column-rename-proof">
    <h4 id="backend-column-rename-proof" class="text-lg font-black">مختبر الترحيل: نسخنا القيم القديمة، بس هل ضاع آخر تعديل؟</h4>
    <p class="mt-2 leading-7">نكمل مثال تغيير اسم عمود الملاحظة. في عينة SQLite مستقلة أضفنا <bdi dir="ltr">handover_note</bdi> وأبقينا <bdi dir="ltr">pickup_note</bdi> مع محفزين لتحديث العمود الجديد عند إدخال أو تعديل القديم. قرأنا لقطة من القيم قبل نسخها، ثم عدّلت النسخة القديمة الملاحظة 104، ومسحت 105 إلى NULL، وأنشأت 106.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إن نسخنا اللقطة التي قرأناها قبل التغييرات، هل يبقى عدد الصفوف الصحيح رغم تغيّر القيم؟ وهل المقارنة باستخدام <bdi dir="ltr">&lt;&gt;</bdi> تكشف اختلاف NULL؟</p>
    <p class="mt-2 leading-7">انسخ الكود باسم <bdi dir="ltr"><code>column_rename_lab.py</code></bdi> وشغّله بـ Python 3.11+ دون <code dir="ltr">-O</code>. التجربتان تستخدمان قاعدتين جديدتين في الذاكرة؛ التسلسل مقصود وليس اختبار تزامن. نقارن كل رقم وملاحظتيه، وليس عدد السجلات. أثناء فترة التداخل كلتا النسختين تكتبان في العمود القديم، حتى عندما تقرأ الجديدة من الجديد.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · column_rename_lab.py · SQLite</span><button class="copy-btn" type="button" aria-label="نسخ مختبر توافق تغيير العمود">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

def rows(db):
    return db.execute("""
        SELECT id, pickup_note, handover_note FROM requests ORDER BY id
    """).fetchall()

def mismatches(db):
    # In SQLite IS NOT compares NULL values without an unknown result.
    return [row[0] for row in db.execute("""
        SELECT id FROM requests
        WHERE pickup_note IS NOT handover_note ORDER BY id
    """)]

for stale_backfill in (True, False):
    with closing(sqlite3.connect(":memory:")) as db:
        db.executescript("""
            CREATE TABLE requests (id INTEGER PRIMARY KEY, pickup_note TEXT);
            INSERT INTO requests VALUES (101, NULL), (104, 'front desk'),
                                        (105, 'locker');
            ALTER TABLE requests ADD COLUMN handover_note TEXT;
            CREATE TRIGGER sync_insert AFTER INSERT ON requests
            BEGIN
                UPDATE requests SET handover_note=NEW.pickup_note
                WHERE id=NEW.id;
            END;
            CREATE TRIGGER sync_update AFTER UPDATE OF pickup_note ON requests
            BEGIN
                UPDATE requests SET handover_note=NEW.pickup_note
                WHERE id=NEW.id;
            END;
        """)
        snapshot = db.execute("SELECT pickup_note, id FROM requests").fetchall()
        with db:
            # Old writer changes a value, clears one, and creates a row.
            db.execute("UPDATE requests SET pickup_note='side door' WHERE id=104")
            db.execute("UPDATE requests SET pickup_note=NULL WHERE id=105")
            db.execute("INSERT INTO requests(id,pickup_note) VALUES (106,'gate')")

        with db:
            if stale_backfill:
                db.executemany("UPDATE requests SET handover_note=? WHERE id=?",
                               snapshot)
            else:
                db.execute("UPDATE requests SET handover_note=pickup_note")

        if stale_backfill:
            assert mismatches(db) == [104, 105], ("stale mismatch", mismatches(db))
            assert rows(db) == [(101, None, None), (104, "side door", "front desk"),
                                (105, None, "locker"), (106, "gate", "gate")]
            print("stale backfill: 4 rows, mismatches", mismatches(db))
            continue

        expected = [(101, None, None), (104, "side door", "side door"),
                    (105, None, None), (106, "gate", "gate")]
        assert rows(db) == expected and mismatches(db) == [], ("current backfill", rows(db))
        print("current backfill: 4 rows, mismatches", mismatches(db))
        print("current rows:", rows(db))

        # Both writer versions use pickup_note during this overlap.
        with db:
            db.execute("UPDATE requests SET pickup_note='desk two' WHERE id=104")
            db.execute("UPDATE requests SET pickup_note=NULL WHERE id=106")
            db.execute("INSERT INTO requests(id,pickup_note) VALUES (107,'new')")
        expected = [(101, None, None), (104, "desk two", "desk two"),
                    (105, None, None), (106, None, None), (107, "new", "new")]
        assert rows(db) == expected and mismatches(db) == [], ("overlap writes", rows(db))
        print("overlap writes:", rows(db))

        # Demonstrate a bad early switch inside a reversible training savepoint.
        db.execute("SAVEPOINT early_switch")
        db.execute("UPDATE requests SET handover_note='new only' WHERE id=104")
        assert mismatches(db) == [104]
        print("new-only write: mismatches", mismatches(db))
        db.execute("ROLLBACK TO early_switch")
        db.execute("RELEASE early_switch")
        assert rows(db) == expected and mismatches(db) == [], ("fixture rollback", rows(db))
        print("after fixture rollback: mismatches", mismatches(db))

print("SQLite sequential fixture; PostgreSQL/deployment NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين اللقطة القديمة والقيمة الحالية</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li>نسخ اللقطة القديمة يبقي 4 صفوف، لكنه يعيد ملاحظة 104 إلى front desk في العمود الجديد، ويعيد locker للسجل 105 الذي مسح ملاحظته. الفرق الفعلي في 104 و105. في SQLite المقارنة <bdi dir="ltr">IS NOT</bdi> هنا تكشف اختلافًا مع NULL؛ المقارنة العادية &lt;&gt; لا تكفي.</li>
        <li>نسخ القيم الحالية من العمود القديم في نفس جملة UPDATE في هذه التجربة يحافظ على side door وNULL وgate كما هي. بعد التعديلات التالية والإدخال الجديد، لازم تطابق الصفوف الخمسة المتوقعة بين القراء.</li>
        <li>إذا بدّلنا الكتابة للعمود الجديد قبل انتهاء الحاجة للقديم، تختلف قراءة السجل 104 رغم نجاح جملة SQL. أرجعنا هذا التعديل المتعمّد داخل savepoint في العينة فقط، ولم نحذف أي عمود.</li>
      </ul>
      <p class="mt-2 leading-7">المحفزات هنا لتوضيح كتابة مشتركة خلال فترة التداخل. نجاحها لا يثبت خطة ترحيل بمحرك آخر أو كتابة متنافسة. تحديد آلية المزامنة والمعاملات وفترة الرجوع يحتاج فحصًا مستقلًا على المحرك المقصود.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr">docs/BACKEND_DEPLOYMENT_PLAN.md</bdi> سجّل إصدار كل قارئ وكاتب، ترتيب إضافة العمود والمزامنة والنسخ، أدلة القراءة بعد الإدخال والتعديل والمسح، وشروط تبديل الكتابة وإنهاء الرجوع. لا تحذف العمود القديم أو تنشر تغييرًا لمجرد تطابق العينة. لم نفحص PostgreSQL أو تزامن الطلبات أو أي تطبيق وبيئة نشر حقيقية. <a href="#compatible-column-rename-title" class="inline-flex min-h-[44px] items-center font-bold underline">راجع خطة تغيير العمود قبل المختبر</a>.</p>
    <!-- reader-example-return:backend-column-rename-proof -->
  </section>

  <section aria-label="قرار النشر حسب البيئة" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 class="text-lg font-black text-[var(--text-main)]">أي بيئة؟ وأي دليل؟</h3>
    <p class="mt-2 text-sm leading-7 text-[var(--text-muted)]">نجاح التشغيل المحلي لا يثبت نجاح النشر. اربط كل فحص ببيئته، واكتب النتيجة التي شاهدتها بدل نسخ نتيجة من بيئة ثانية.</p>
    <div class="mt-3 grid gap-3 sm:grid-cols-3">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">محليًا</h4><p class="mt-1 text-sm leading-7">شغّل الخدمة ببيانات تطوير. وثّق أسماء المتغيرات ومن يضبطها، دون نسخ قيمها.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">بيئة التجربة <bdi dir="ltr">Staging</bdi></h4><p class="mt-1 text-sm leading-7">استخدم قاعدة منفصلة وأسرارًا منفصلة وبيانات اختبار. جرّب الترحيل ثم طلبًا يقبل المصادقة وآخر يرفضها وفحصًا يصل إلى القاعدة فعلًا.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">الإنتاج <bdi dir="ltr">Production</bdi></h4><p class="mt-1 text-sm leading-7">لا تنتقل قبل نجاح الفحوص الضرورية ووضوح الرجوع. افحص المسارات الآمنة للقراءة أولًا؛ الكتابة فقط بحساب اختبار مصرح وخطة تنظيف معتمدة.</p></div>
    </div>
    <div class="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
      <strong>مثال: فحص الصحة ناجح، لكن قاعدة البيانات لم تُختبر.</strong>
      <p class="mt-1 text-[var(--text-muted)]">سجّل <bdi dir="ltr">Health: Passed</bdi> و<bdi dir="ltr">DB: Not Run</bdi>، وأجّل رفع النسخة. افحص رحلة بيانات في بيئة التجربة ثم أعد اتخاذ القرار. رجوع إصدار التطبيق لا يعيد بيانات القاعدة تلقائيًا.</p>
    </div>
    <a href="/learn/production/18#lesson-example" class="mt-2 inline-flex min-h-[44px] items-center font-bold text-[var(--primary)] underline underline-offset-4">جرّب حالات قرار الإطلاق ↗</a>
  </section>

  <div class="callout info my-6">
    <div class="callout-header"><span class="callout-icon">🔎</span><span>خطة فحص الرحلة بعد النشر التجريبي</span></div>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>افتح رابط الواجهة ورابط API عبر HTTPS، وتأكد من الشهادة والتحويل من HTTP إن توفر نطاق مخصص.</li>
      <li>افحص نقطة الصحة من خارج بيئة الخادم وتحقق أنها ترد بالحالة المتوقعة، وأنها لا تعرض أسراراً أو تفاصيل داخلية.</li>
      <li>من واجهة بيئة التجربة، أنشئ سجل اختبار ثم اقرأه وعدّله بصلاحية صحيحة، وتحقق من وصوله في PostgreSQL من خلال أدوات Backend المصرح بها. لا تكرر الكتابة على بيانات الإنتاج الحقيقية.</li>
      <li>جرّب طلباً دون مصادقة أو بصلاحية غير مناسبة وتأكد من الرفض بحسب عقد API. اختبر CORS من أصل غير مسموح في المتصفح، لكن لا تعتبره بديلًا عن فحص المصادقة والصلاحيات على الخادم.</li>
      <li>راجع سجلات البناء والتشغيل، وتأكد أنها لا تكشف سلسلة DATABASE_URL أو SECRET_KEY أو رمز دخول أو بيانات شخصية غير لازمة.</li>
      <li>دوّن لكل بند Passed أو Failed أو Not Run، واحفظ طريقة الرجوع إلى إصدار الخدمة وخطة استعادة قاعدة البيانات قبل إعلان اكتمال المنتج.</li>
    </ol>
  </div>

  <div class="references-block my-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">مراجع رسمية</h3>
    <ul class="list-disc list-inside space-y-2 leading-7 text-[var(--text-muted)] pr-4">
      <li><a href="https://render.com/docs/deploy-fastapi" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">دليل Render الرسمي لنشر FastAPI</a> · <a href="https://render.com/docs/deploy-django" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">دليل Render الرسمي لـ Django</a></li>
      <li><a href="https://render.com/docs/web-services" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">إعداد Web Service والمنفذ وHTTPS</a></li>
      <li><a href="https://render.com/docs/postgresql-creating-connecting" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">إنشاء PostgreSQL وعناوين الاتصال الداخلية والخارجية</a></li>
      <li><a href="https://render.com/docs/configure-environment-variables" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Environment Variables والأسرار وإعادة النشر</a></li>
      <li><a href="https://render.com/docs/health-checks" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Health checks</a> · <a href="https://render.com/docs/logging" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">سجلات التشغيل</a> · <a href="https://render.com/docs/tls" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">TLS</a></li>
    </ul>
  </div>
</section>
`;

export const t18Entries: TopicItem[] = [
  {
    id: 'vercel-frontend-deployment',
    number: '52',
    slug: 'vercel-frontend-deployment',
    title: 'نشر واجهة Next.js على Vercel',
    subtitle: 'ربط المستودع، فحص البناء، إعداد البيئة، واختبار رابط الواجهة',
    category: 'frontend',
    categoryName: 'تطوير الواجهة والنشر',
    stageTag: 'المرحلة التطبيقية · النشر والتسليم',
    summary: 'مسار الدورة الافتراضي لنشر واجهة Next.js على Vercel: ربط Git، معاينة تغييرات الفرع، ضبط متغيرات كل بيئة، مراجعة البناء والنطاق وHTTPS والسجلات. يختار الطالب مضيف واجهة واحداً ثم يكمل نشر Backend وقاعدة البيانات في الموضوع 54.',
    tags: ['Vercel', 'Next.js', 'Frontend', 'Git', 'Environment Variables', 'HTTPS', 'Deployment'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 4,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic52VercelHtml),
    htmlContent: topic52VercelHtml,
    goal: 'نشر واجهة Next.js واحدة على Vercel بعد فحص البناء والمعاينة وإعداد متغيرات البيئة والنطاق والسجلات، مع إدراك أن Backend وقاعدة البيانات يحتاجان نشرهما وربطهما على حدة.',
    prerequisites: [
      'واجهة Next.js عاملة على مشروع الطالب مع ملف قفل واعتماديات مثبتة (الموضوع 33 و37)',
      'مستودع Git يتضمن الإصدار الذي يريد الطالب مراجعته (الموضوع 05 و06)',
      'خطة API وعنوان Backend متوقعان من بنية مشروع الطالب (الموضوع 40 و45)'
    ],
    steps: [
      'شغّل فحوص المشروع والبناء محلياً، وراجع مدير الحزم وملف القفل ومجلد الواجهة ونسخة Next.js.',
      'اربط مستودع Git بمشروع Vercel وراجع إعدادات البناء المكتشفة والفرع الإنتاجي.',
      'استخدم رابط معاينة فرع أو Pull Request لمراجعة الصفحات والمسارات العميقة قبل الدمج.',
      'أضف المتغيرات من إعدادات البيئة؛ اجعل NEXT_PUBLIC_ للقيم العامة فقط، واترك أسرار الخادم في Backend.',
      'بعد تغيير الإعدادات، أعد النشر وافحص الرابط والشهادة وسجلات البناء والتشغيل ذات الصلة.',
      'وثّق رابط الواجهة المختار، ثم انتقل إلى الموضوع 54 لنشر الخادم والبيانات.'
    ],
    promptRefs: [],
    outputs: [
      'رابط معاينة للواجهة يمكن مراجعته قبل الإنتاج',
      'رابط إنتاج واجهة Next.js بعد مراجعة النشر',
      'سجل إعدادات عامة يوضح متغيرات كل بيئة من دون قيم سرية'
    ],
    checklist: [
      'اختبار البناء محلياً ومطابقة إصدار Node ومدير الحزم وملف القفل مع إعداد المضيف.',
      'مراجعة رابط معاينة ومسار داخلي مباشر وتحديث الصفحة قبل اعتماد الإصدار.',
      'حفظ المفاتيح الخاصة خارج Git وعدم كشفها ببادئة NEXT_PUBLIC_.',
      'إعادة النشر بعد تغيير متغير بيئة والتحقق أن الإصدار الجديد يستخدم القيمة المقصودة.',
      'التحقق من نطاق الإنتاج وحالة HTTPS وفحص سجل البناء عند الخطأ.',
      'تسجيل أن الواجهة المنشورة لا تعني أن Backend وقاعدة البيانات قد نُشرا.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 52,
  },
  {
    id: 'netlify-frontend-deployment',
    number: '53',
    slug: 'netlify-frontend-deployment',
    title: 'نشر واجهة Next.js على Netlify',
    subtitle: 'بديل Vercel لنشر واجهة واحدة ومراجعة إعداد البناء والمعاينة والسجلات',
    category: 'frontend',
    categoryName: 'تطوير الواجهة والنشر',
    stageTag: 'المرحلة التطبيقية · النشر والتسليم',
    summary: 'بديل مستقل لاستضافة واجهة Next.js على Netlify باستخدام وثائق OpenNext الحالية: ربط مستودع Git ومراجعة البناء وDeploy Previews ومتغيرات البيئة والنطاق وHTTPS والسجلات. إذا اختير Vercel، يتجاوز الطالب هذا البديل ولا يعيد نشر الواجهة.',
    tags: ['Netlify', 'Next.js', 'OpenNext', 'Frontend', 'Deploy Preview', 'Environment Variables', 'HTTPS'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 3,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic53NetlifyHtml),
    htmlContent: topic53NetlifyHtml,
    goal: 'استخدام Netlify كبديل واحد لمضيف الواجهة بعد فحص دعم نسخة Next.js ومراجعة البناء والمعاينة ومتغيرات البيئة والنطاق والسجلات، من دون إعادة نشر واجهة المشروع على Vercel.',
    prerequisites: [
      'واجهة Next.js ومجلد مشروع معلوم وملف قفل مطابق لمدير الحزم (الموضوع 33 و37)',
      'مستودع Git وفرع يمكن إنشاء معاينة منه (الموضوع 05 و06)',
      'اختيار واعٍ لـ Netlify بدلاً من مسار Vercel في الموضوع 52'
    ],
    steps: [
      'افحص دليل Netlify الحالي لـ Next.js وOpenNext وقيود نسخة المشروع قبل ربط المستودع.',
      'اربط Git وحدد مجلد الجذر ومدير الحزم وإعدادات البناء التي تتفق مع ملفات المشروع الحالية.',
      'أنشئ Deploy Preview للتغيير وافحص المسارات والميزات الخادمية قبل دمج Pull Request.',
      'أضف قيم البيئة في السياق المناسب، ولا تعرض أسرار Backend في متغيرات Next.js العامة.',
      'أعد البناء بعد التغيير، ثم اختبر رابط الإنتاج وHTTPS وسجلات البناء والوظائف عند استخدامها.',
      'سجّل رابط الواجهة المختار وانتقل إلى الموضوع 54 لنشر Backend وقاعدة البيانات.'
    ],
    promptRefs: [],
    outputs: [
      'رابط Deploy Preview يمكن مراجعته قبل الإنتاج',
      'رابط إنتاج الواجهة بعد نشر التغيير المعتمد',
      'قائمة قيم بيئة عامة خاصة بكل سياق مع إبقاء الأسرار في Backend'
    ],
    checklist: [
      'مطابقة نسخة Next.js وميزات المشروع مع دليل دعم Netlify الحالي قبل اعتماد الإعداد.',
      'مطابقة جذر المشروع ومدير الحزم وملف القفل مع إعداد البناء.',
      'اختبار رابط Deploy Preview والمسار الداخلي بعد تحديث الصفحة.',
      'اختيار سياق Production أو Deploy Preview المناسب لكل متغير بيئة.',
      'التحقق من HTTPS ومراجعة سجلات البناء أو الوظائف عند الحاجة.',
      'تجاوز هذا البديل إذا اختار المشروع Vercel وإكمال موضوع Backend وقاعدة البيانات.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 53,
  },
  {
    id: 'backend-database-deployment',
    number: '54',
    slug: 'backend-database-deployment',
    title: 'نشر Backend وربطه بقاعدة البيانات',
    subtitle: 'تجهيز خدمة API وPostgreSQL والأسرار وCORS وفحوص الاستعداد لمنتج Full-Stack',
    category: 'architecture',
    categoryName: 'معمارية ونشر الخادم',
    stageTag: 'المرحلة التطبيقية · النشر والتسليم',
    summary: 'ينشر الطالب إطار Backend الذي اختاره مع PostgreSQL مُدارة، ويخزن DATABASE_URL والأسرار على الخادم، ويربط نطاق API بالواجهة عبر HTTPS وCORS. يقدم Render أمثلة موثقة لـ FastAPI وDjango، مع التحقق من المنفذ والـ health check والتهجيرات والسجلات وخطة smoke test كاملة.',
    tags: ['Backend', 'PostgreSQL', 'Render', 'FastAPI', 'Django', 'DATABASE_URL', 'CORS', 'HTTPS', 'Smoke Test'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 7,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic54BackendDeploymentHtml),
    htmlContent: topic54BackendDeploymentHtml,
    goal: 'نشر خدمة Backend وقاعدة PostgreSQL وربطهما بأمان مع واجهة المشروع المنشورة، ثم فحص مسار طلب حقيقي من المتصفح إلى API ثم قاعدة البيانات من دون كشف أسرار أو الادعاء باكتمال ما لم يختبر.',
    prerequisites: [
      'اختيار إطار Backend واحد من Django أو FastAPI وتجهيز مدخل تشغيله (الموضوع 41 أو 42)',
      'تصميم مخطط PostgreSQL والتهجيرات التي اختبرها المشروع (الموضوع 39 و41 أو 42)',
      'عقود API والمصادقة والصلاحيات وعنوان الواجهة المستضاف (الموضوع 40 و43 و45)',
      'اختيار مضيف واجهة واحد فقط من Vercel أو Netlify (الموضوع 52 أو 53)'
    ],
    steps: [
      'راجع أمر البناء والتشغيل مع ملف الاعتماديات ونسخة Python ومدخل تطبيق Django أو FastAPI الفعلي.',
      'انشر خدمة Web Service، واجعلها تستمع إلى 0.0.0.0 والمنفذ الذي يوفره المضيف.',
      'جهّز PostgreSQL في المنطقة نفسها إن كان المضيف يدعم الاتصال الداخلي، وأضف DATABASE_URL إلى إعداد Backend السري.',
      'اضبط SECRET_KEY وبقية المفاتيح من لوحة الأسرار، واضبط CORS ليقبل أصل الواجهة الإنتاجي المحدد.',
      'راجع التهجيرات والنسخة الاحتياطية وخطة الاستعادة، وشغّل التغيير وفق خطوة إصدار مضبوطة مرة واحدة.',
      'اضبط نقطة صحة موجودة فعلاً، واختبر TLS والسجلات وطلبات الواجهة إلى API ثم PostgreSQL.',
      'نفّذ قائمة smoke tests وسجل لكل نتيجة Passed أو Failed أو Not Run قبل إعلان اكتمال المنتج.'
    ],
    promptRefs: [],
    outputs: [
      'رابط API عبر HTTPS ورابط نقطة صحة مفحوصة',
      'اتصال Backend بقاعدة PostgreSQL عبر DATABASE_URL محفوظة على الخادم',
      'إعداد CORS ومصادقة يطابقان نطاق الواجهة وعقود API',
      'سجل smoke test وخطة إصدار ونسخة احتياطية واستعادة'
    ],
    checklist: [
      'تطابق أمر تشغيل الخادم مع إطار المشروع وملف الاعتماديات ومسار التطبيق الحقيقي.',
      'بقاء DATABASE_URL وSECRET_KEY خارج Git والمتصفح وسجلات التشغيل العامة.',
      'استخدام اتصال PostgreSQL المناسب للمنطقة وTLS وفق إرشادات مزود قاعدة البيانات.',
      'تحديد Origin الواجهة بدقة واختبار CORS والمصادقة المسموحة والمرفوضة.',
      'مراجعة التهجيرات والنسخ الاحتياطية وخطة الرجوع قبل تعديل مخطط الإنتاج.',
      'إتمام smoke tests بين الواجهة وAPI وقاعدة البيانات وتسجيل الحالة الصادقة لكل فحص.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 54,
  },
];
