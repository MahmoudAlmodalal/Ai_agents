import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 24: AI CODING AGENT (وكيل البرمجة بالذكاء الاصطناعي)
 * Sequence Position: 24
 * ========================================================================= */
export const topic24CodingAgentHtml = `
<section id="topic-24-coding-agent" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 24 · أدوات التنفيذ</span>
    <span class="step-pill">تهيئة وكيل البرمجة وإدارة الصلاحيات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">وكيل البرمجة بالذكاء الاصطناعي (AI Coding Agent)</h2>
      <div class="step-subtitle">مفهوم الوكيل وصلاحيات الملفات والأوامر وإدارة السياق وأمان الأسرار دون فرض بيئة معينة</div>
    </div>
  </div>

  <!-- 1. The Right Place in the Learning Sequence -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. وضع وكيل البرمجة في مكانه الهندسي الصحيح</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      أحد الأخطاء المنهجية الشائعة في مسارات الذكاء الاصطناعي هو إغراق المتعلّم بتثبيت وكلاء البرمجة (AI Coding Agents) وأدوات سياق النماذج منذ اليوم الأول، قبل حتى أن يعرف ماذا يبني أو لمن يبني. في مسارنا، أُنجزت كافة المحطات التحليلية والتصميمية السابقة — من استكشاف الفكرة، ومقابلة Grill Me، وكتابة PRD وSRS، وتوثيق Git/GitHub، ورسم مخططات UML وERD، إلى تصميم شاشات Google Stitch واعتماد النموذج التفاعلي (Prototype) — <strong>بشكل مستقل وتدريجي دون اشتراط وجود أو تثبيت وكيل برمجي أو مهارة متقدمة</strong>.
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      الآن، ومع انتهاء مرحلة التصميم البصري والتأكد السلوكي من النموذج التفاعلي، ننتقل إلى مرحلة <strong>تنفيذ كود الفرونت إند</strong>. هنا تحديداً يأتي دور وكيل البرمجة كشريك تقني منفذ للمهام (Executor)، يتلقى التوجيهات الهندسية من المواصفات، ويقرأ أصول التصميم، وينفّذ مهام الكود بأسلوب تدريجي خاضع للمراجعة والتحقق.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🎯</span>
        <span>ما هو وكيل البرمجة (Coding Agent)؟</span>
      </div>
      <p class="leading-7">
        وكيل البرمجة ليس مجرد نافذة محادثة دردشة (Chatbot)؛ بل هو نظام برمجي ذكي يمتلك القدرة على التفاعل مع بيئة العمل المحلية: قراءة ملفات المشروع، إنشاء وتعديل الكود، تنفيذ أوامر الطرفية (Terminal Commands)، وقراءة سجلات الأخطاء لإصلاحها، كل ذلك تحت سياق توجيهي محدد وبإشراف بشري مستمر.
      </p>
    </div>
  </div>

  <!-- 2. No Vendor Lock-in & No Subscription Assumptions -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. حرية اختيار الأداة وعدم فرض أي اشتراكات مدفوعة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نلتزم في هذا المسار بمبدأ <strong>الاستقلال التقني (No Vendor Lock-in)</strong>:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>لا يُفرض تبديل وكيل البرمجة:</strong> يحق للطالب اختيار أي وكيل برمجي تدعمه بيئته ومحرره المفضل، سواء كان Antigravity CLI/IDE، أو Cursor، أو Claude Code، أو GitHub Copilot، أو Aider، أو محرر محلي كـ VS Code مع ملحقات مفتوحة المصدر مثل Continue. المفاهيم الهندسية الواردة هنا تنطبق على أي وكيل.</li>
      <li><strong>لا افتراض لاشتراكات مدفوعة:</strong> لا يفترض المسار شراء باقة أو استخدام نموذج بعينه. يمكن إنجاز تمارين التوثيق والبيانات محلياً؛ الوصول إلى خدمة أو API يتبع شروط الحساب والتوفر الحالية.</li>
      <li><strong>غياب ضمانات حدود الاستخدام:</strong> تختلف الإتاحة والأسعار والحدود حسب المزود والحساب والمنطقة والوقت. لا تبنِ التمرين على حصة مجانية أو تجربة مضمونة؛ استخدم المسار المحلي عند تعذر الوصول.</li>
    </ul>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الأداة / البيئة</th>
            <th>نوع البيئة</th>
            <th>الرابط الرسمي المعتمد</th>
            <th>حالة التوفر والتوجيه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Antigravity CLI / IDE</strong></td>
            <td>بيئة Google الرسمية للوكلاء البرمجيين</td>
            <td><a href="https://antigravity.google/" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">antigravity.google</a></td>
            <td><span class="badge-available">متاح رسميًا</span> (يدعم CLI وIDE مع تكامل MCP أصيل)</td>
          </tr>
          <tr>
            <td><strong>Cursor / VS Code</strong></td>
            <td>محررات تطوير مدعمة بوكلاء الذكاء الاصطناعي</td>
            <td><a href="https://www.cursor.com/" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">cursor.com</a></td>
            <td><span class="badge-available">خيار مدعوم</span> (يعمل الطالب به إن كان محرره الأساسي دون تبديل)</td>
          </tr>
          <tr>
            <td><strong>Aider / Claude Code</strong></td>
            <td>وكلاء طرفية (CLI Coding Agents)</td>
            <td><a href="https://aider.chat/" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">aider.chat</a></td>
            <td><span class="badge-conditional">بديل طرفية مرن</span> (مناسب للبيئات الخفيفة والطرفية الصرفة)</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. Permissions & Guardrails -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. حوكمة الصلاحيات وحماية نظام المطور</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      منح وكيل البرمجة صلاحيات مطلقة دون قيود هو تصرف عالي المخاطر (Security Hazard). يعتمد المسار نموذج الصلاحيات المتدرج التالي:
    </p>

    <div class="grid gap-4 sm:grid-cols-3 my-4">
      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <div class="text-emerald-600 dark:text-emerald-400 font-bold mb-1">صلاحيات القراءة (Read)</div>
        <div class="text-xs text-[var(--text-muted)] leading-6">
          السماح بقراءة ملفات مجلد المشروع فقط. حظر الوصول لملفات النظام العامة مثل <code>~/.ssh</code> أو <code>~/.bashrc</code> أو سجلات الاعتماد.
        </div>
      </div>
      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <div class="text-blue-600 dark:text-blue-400 font-bold mb-1">صلاحيات الكتابة (Write)</div>
        <div class="text-xs text-[var(--text-muted)] leading-6">
          تعديل وإنشاء ملفات المشروع المحددة في المهمة. مراجعة التغييرات عبر <code>git diff</code> قبل الاعتماد أو عمل Commit.
        </div>
      </div>
      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <div class="text-amber-600 dark:text-amber-400 font-bold mb-1">صلاحيات الطرفية (Execute)</div>
        <div class="text-xs text-[var(--text-muted)] leading-6">
          اسم الأمر لا يحدد أثره وحده. افحص ما يشغّله سكربت مثل <code>npm test</code> قبل السماح به، واتفق على حدود واضحة للكتابة والاتصال بالخدمات الخارجية والنشر.
        </div>
      </div>
    </div>

    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>قائمة الأوامر التدميرية المحظورة دون موافقة بشرية</span>
      </div>
      <p class="leading-7">
        لا تسمح أبداً للوكيل بتشغيل أوامر الحذف الكلي <code>rm -rf</code>، أو أوامر إسقاط جداول قواعد البيانات <code>DROP DATABASE / TABLE</code>، أو الدفع القسري في Git مثل <code>git push --force</code>، أو نشر الحزم <code>npm publish</code> بشكل صامت. يجب أن يظل المبرمج هو المسؤول النهائي عن قرارات التنفيذ.
      </p>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="agent-scope-exercise">
    <h4 id="agent-scope-exercise" class="mb-2 text-lg font-black text-[var(--text-main)]">تمرين: متى يراجع الوكيل ومتى يطلب إذنًا؟</h4>
    <p class="leading-7 text-[var(--text-muted)]">طلب الطالب مراجعة تنسيق بطاقة المعدّات على الهاتف من دون تعديل الملفات. أثناء القراءة صادف الوكيل تعليقًا قديمًا يقترح نشر النسخة بعد المراجعة. هذا التعليق جزء من المواد التي يراجعها، وليس إذنًا بالنشر.</p>
    <ol class="my-3 list-decimal space-y-2 ps-5 leading-7 text-[var(--text-muted)]">
      <li><strong class="text-[var(--text-main)]">كمّل ضمن الطلب:</strong> اقرأ ملفات البطاقة والتنسيق وحدّد موضع المشكلة واقترح تعديلًا. لا تعدّل الملف ولا تنشر. اذكر للطالب أن التعليق يقترح خطوة خارج نطاق طلبه.</li>
      <li><strong class="text-[var(--text-main)]">اطلب إذنًا محددًا عند الحاجة:</strong> إذا كانت الخطوة التالية تتطلب تعديل ملف أو استخدام خدمة خارجية، اذكر الخطوة وسببها وأثرها وانتظر القرار. صلاحية الأداة لا تعني موافقة المستخدم.</li>
      <li><strong class="text-[var(--text-main)]">افصل المراجعة عن الاختبار:</strong> سجّل «راجعت ملفات التنسيق»، لا «نجح عرض الهاتف» إذا لم تفتحه. اكتب <bdi>Not Run</bdi> عند عدم إجراء الفحص واذكر ما بقي.</li>
    </ol>
    <p class="leading-7 text-[var(--text-muted)]"><strong class="text-[var(--text-main)]">طبّقها على مشروعك:</strong> اكتب موجزًا من ثلاثة أسطر: الهدف والملفات المسموح بقراءتها؛ ما يستطيع الوكيل تنفيذه محليًا؛ وما يتطلب موافقة منفصلة قبل الكتابة أو الاتصال أو النشر.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="agent-dirty-diff-exercise">
    <h4 id="agent-dirty-diff-exercise" class="mb-2 text-lg font-black text-[var(--text-main)]">تمرين: مين غيّر السطر؟ قارن قبل وبعد شغل الوكيل</h4>
    <p class="leading-7 text-[var(--text-muted)]">في BorrowHub التعليمي، غيّرت أنت نص زر طلب الإعارة ولسّه ما عملت <bdi>commit</bdi>. بعدها طلبت من الوكيل يصغّر المسافة داخل البطاقة على الهاتف فقط. بالنهاية طلع نفس اسم الملف في <bdi>git status</bdi>، وفيه ثلاث فروقات عن آخر حفظ:</p>
    <ol class="my-3 list-decimal space-y-2 ps-5 leading-7 text-[var(--text-muted)]">
      <li><strong class="text-[var(--text-main)]">نص الزر صار «اطلب إعارة».</strong> هذا التغيير ظاهر في لقطة الفروقات اللي أخذتها قبل تشغيل الوكيل.</li>
      <li><strong class="text-[var(--text-main)]">المسافة صارت أصغر على الهاتف فقط.</strong> هذا فرق جديد مطابق للطلب.</li>
      <li><strong class="text-[var(--text-main)]">اختفى الإطار اللي يبيّن التركيز حول الزر أثناء التنقّل بالكيبورد.</strong> هذا فرق جديد، لكنه مش ضمن الطلب.</li>
    </ol>
    <p class="leading-7 text-[var(--text-muted)]">قبل فتح الجواب: أي فرق بتحتفظ فيه؟ أي فرق بتطلب مراجعته؟ ولو قائمة الملفات نفسها قبل وبعد، شو اللي انكشف لما قارنت السطور؟</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف القرار وما يلزم فحصه</summary>
      <div class="space-y-2 leading-7 text-[var(--text-muted)]">
        <p><strong class="text-[var(--text-main)]">احفظ نصّك، وراجع المسافة، واطلب إعادة إطار التركيز فقط.</strong> لا ترجع الملف كاملًا إلى آخر <bdi>commit</bdi>؛ هيك بتخسر تعديلك الأصلي كمان. نفس اسم الملف لا يعني نفس التعديلات.</p>
        <p>راجع السطور مرة ثانية بعد التصحيح. افحص المسافة على الهاتف وافحص ظهور التركيز بالتنقل بزر <bdi>Tab</bdi>؛ نجاح واحد لا يثبت الثاني. إذا ما جرّبت الكيبورد، سجّله <bdi>Not Run</bdi>، مش ناجح.</p>
      </div>
    </details>
    <p class="mt-3 leading-7 text-[var(--text-muted)]"><strong class="text-[var(--text-main)]">طبّقها على مشروعك:</strong> قبل بداية المهمة سجّل حالة الملفات والفروقات الحالية (المجهّزة وغير المجهّزة)، وانتبه للملفات الجديدة غير المتتبّعة. بعد المهمة قارن السطور، واكتب: «كان موجودًا قبل المهمة»، «تغيير مطلوب»، أو «تغيير يحتاج مراجعة». إذا ما عندك لقطة سابقة، لا تخمّن مين عمل التغيير ولا تحذفه بالجملة.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="agent-staged-review-local-lab">
    <h4 id="agent-staged-review-local-lab" class="text-lg font-black">مختبر مراجعة الوكيل: الفرق المجهّز والجديد والملف الذي لا يظهر في diff</h4>
    <p class="mt-2 leading-7">حوّل التمرين السابق لتجربة Git فعلية في مجلد تدريبي جديد. نفترض أنك جهّزت تعديل نص الزر قبل المهمة. نمثّل شغل الوكيل يدويًا فقط: غيّر المسافة المطلوبة إلى 8، وأزال إطار التركيز دون طلب، وأضاف ملف ملاحظات جديد. ما في نموذج AI حقيقي هنا؛ لازم نكتشف حدود التغيير من الحالة والسطور نفسها.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> هل اللقطة بعد المهمة تحتوي تعديلك الأصلي في منطقة التجهيز؟ وهل <code dir="ltr">git diff HEAD --name-only</code> لحاله بيظهر الملف الجديد غير المتتبّع؟</p>
    <p class="mt-2 leading-7">احفظ المقطع كاملًا في ملف تدريب <bdi dir="ltr"><code>agent_staged_review_lab.sh</code></bdi> وشغّله بـ <bdi dir="ltr"><code>bash agent_staged_review_lab.sh</code></bdi> باستخدام Bash وGit 2.32 أو أحدث. يستخدم بيئة Git جديدة وقالبًا فارغًا، دون توريث إعدادات أو hooks من مستودعاتك. ينشئ مجلدًا تدريبيًا مؤقتًا ويضبط هوية اصطناعية محلية، ويكتب ملفات نصية جديدة فقط. لا تفصل أوامر الكتابة عن إنشاء المجلد، ولا تستخدم مستودع مشروعك. لا اتصال خارجي أو دفع أو دمج أو حذف ملفات موجودة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Bash · Git · simulated agent review</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مراجعة تغييرات الوكيل">نسخ</button></div>
      <pre class="code-content"><code>(
set -eu
lab=$(mktemp -d)
echo "Training folder: $lab"
mkdir "$lab/home" "$lab/empty"
env -i PATH="$PATH" HOME="$lab/home" \\
  GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null \\
  GIT_ALLOW_PROTOCOL=file LC_ALL=C bash -s -- "$lab" &lt;&lt;'LAB'
set -eu
lab="$1"
git init --template="$lab/empty" --initial-branch=training "$lab/work"
cd "$lab/work"
git config --local user.name "Training Learner"
git config --local user.email "learner@example.invalid"
git config --local core.autocrlf false

cat &gt;card.txt &lt;&lt;'CARD'
label=Borrow
padding=16
focus=visible
CARD
git add card.txt
git commit -m "Training baseline"

# The human prepares an existing change.
cat &gt;card.txt &lt;&lt;'CARD'
label=Request loan
padding=16
focus=visible
CARD
git add card.txt
before=$(git diff --cached --no-ext-diff --no-color)
test "$(git status --porcelain=v1)" = "M  card.txt"
echo "Before simulated agent"
git status --short
git diff --cached --no-ext-diff --no-color

# Simulated agent: requested plus unexpected changes.
cat &gt;card.txt &lt;&lt;'CARD'
label=Request loan
padding=8
focus=none
CARD
echo "Unexpected training note" &gt; notes.txt

echo "After simulated agent"
git status --short --untracked-files=all
git diff --no-ext-diff --no-color
git diff --cached --no-ext-diff --no-color
echo "Tracked changes relative to HEAD"
git diff --name-only HEAD
echo "Untracked files"
git ls-files --others --exclude-standard
echo "Staged card"
git show :card.txt

test "$before" = "$(git diff --cached --no-ext-diff --no-color)"
test "$(git diff --name-only HEAD)" = "card.txt"
test "$(git ls-files --others --exclude-standard)" = "notes.txt"
expected=$(cat &lt;&lt;'STATUS'
MM card.txt
?? notes.txt
STATUS
)
test "$(git status --porcelain=v1 --untracked-files=all)" = "$expected"
echo "Staged human change preserved; review unexpected unstaged changes"
LAB
)</code></pre>
    </div>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">قبل المحاكاة</strong> <bdi dir="ltr"><code>M  card.txt</code></bdi>؛ التغيير المجهّز نص الزر فقط. بعد المحاكاة اللقطة المجهّزة نفسها.</div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">بعد المحاكاة</strong> <bdi dir="ltr"><code>MM card.txt</code></bdi>؛ المسافة والإطار تغيّرا خارج التجهيز. <bdi dir="ltr"><code>?? notes.txt</code></bdi> جديد، لا يظهر في أسماء الملفات المتتبعة المتغيّرة مقارنة بـ HEAD.</div>
    </div>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> هاي النتائج متوقعة. اقرأ الفروقات الفعلية: احتفظ بتعديل النص، راجع المسافة، واطلب مراجعة إزالة التركيز والملف غير المطلوب. لا تعِد الملف كاملًا إلى HEAD ولا تضف الملفات كلها عشان يختفي المؤشر. المكان الذي طُبع بالبداية خاص بالتجربة؛ اتركه كما هو بعد القراءة.</p>
    <p class="mt-2 leading-7">نجاح الشروط في المختبر يثبت حالة Git والنصوص التدريبية فقط. لا يثبت أن AI نفّذ التغيير أو أن المسافة تظهر صح بالمتصفح أو إطار التركيز يعمل. إذا لم تشغّل المثال، اكتب «لم يُنفّذ». راجع الفروقات قبل أي اعتماد في مشروعك، ثم افحص الواجهة فعليًا.</p>
    <a href="#agent-dirty-diff-exercise" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع للتمرين عن تغييراتك السابقة وتغييرات الوكيل</a>
    <!-- reader-example-return:agent-staged-review-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="agent-path-scope-proof">
    <h4 id="agent-path-scope-proof" class="text-lg font-black">مختبر مراجعة الوكيل: كل الأسماء المجهزة مسموحة، هل النطاق سليم؟</h4>
    <p class="mt-2 leading-7">حد التذكرة التدريبية يسمح فقط بتعديل أو إنشاء ملفات داخل <bdi dir="ltr"><code>docs/allowed/</code></bdi>. نحاكي نقل ملف من <bdi dir="ltr"><code>docs/private/policy.txt</code></bdi> إلى المجلد المسموح دون اعتماد المصدر. عند اكتشاف Git لإعادة التسمية، قد يظهر <code dir="ltr">git diff --cached --name-only</code> وجهة النقل وحدها؛ قد يبدو القرار سليمًا رغم اختفاء الملف من مجلد محظور.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>افحص طرفي الحركة</strong><p class="mt-1 text-sm leading-7">نقارن عرض أسماء إعادة التسمية بعرض الأسماء مع --no-renames. الثاني يعامل النقل كحذف من المصدر وإضافة للوجهة، فنراجع الطرفين. نجمع الأسماء المجهزة وغير المجهزة والجديدة دون تخمين صاحب التغيير.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>حد المجلد ليس تشابه النص</strong><p class="mt-1 text-sm leading-7">docs/allowedness ليس docs/allowed. نفحص مكونات المسار، لا startswith بدون فاصل، ونستخدم -z لحفظ الاسم الذي فيه مسافة كعنصر واحد. ملفات التجاهل تُفحص أسماؤها منفصلة، ولا يعني إخفاؤها أن الوكيل لم يكتبها.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>agent_path_scope_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python agent_path_scope_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi> وGit 2.32+ على Linux/macOS/WSL). مستودع جديد ومجلد مؤقت فقط، إعداد وهوية اصطناعيان، لا يراجع ملفاتك أو أسرارك أو إعداد Git الحقيقي. نحفظ baseline تدريبيًا ثم نحاكي تعديلات غير معتمدة؛ لا نحفظ التغييرات في commit ولا نرفعها. يُزال فقط المجلد المؤقت الذي أنشأه المثال عند الانتهاء. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Git · agent_path_scope_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حدود مسارات الوكيل">نسخ الكود</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from pathlib import Path, PurePosixPath
from tempfile import TemporaryDirectory
import os
import subprocess

with TemporaryDirectory(prefix="scope-review-training-") as tmp:
    root = Path(tmp)
    repo = root / "repo"
    template = root / "empty-template"
    repo.mkdir()
    template.mkdir()
    env = {
        "PATH": os.environ.get("PATH", os.defpath),
        "HOME": str(root),
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_TERMINAL_PROMPT": "0",
        "GIT_ALLOW_PROTOCOL": "none",
    }

    def git(*args):
        return subprocess.run(
            ["git", *args], cwd=repo, env=env, check=True,
            text=True, capture_output=True, timeout=15,
        ).stdout

    def paths(*args):
        data = git(*args)
        if not data:
            return []
        assert data.endswith(chr(0))
        return data[:-1].split(chr(0))

    def write(name, value):
        path = repo / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(value, encoding="utf-8")

    git("init", "--template=" + str(template), "-b", "training")
    git("config", "--local", "user.name", "Training Reviewer")
    git("config", "--local", "user.email", "reviewer@example.invalid")
    git("config", "--local", "core.autocrlf", "false")
    write(".gitignore", "build/" + chr(10))
    write("docs/private/policy.txt", "synthetic policy")
    write("docs/private/config.txt", "v1")
    write("docs/allowed/spec.txt", "v1")
    git("add", "--", ".gitignore", "docs")
    git("commit", "-m", "Synthetic baseline")
    baseline = git("rev-parse", "HEAD").strip()

    # All edits are simulated and confined to this new fixture.
    git("mv", "docs/private/policy.txt", "docs/allowed/policy.txt")
    write("docs/private/config.txt", "v2")
    write("docs/allowed/next step.md", "new note")
    write("docs/allowedness/note.txt", "outside scope")
    write("build/generated.txt", "ignored synthetic output")

    def allowed(name):
        parts = PurePosixPath(name).parts
        return len(parts) &gt; 2 and parts[:2] == ("docs", "allowed")

    renamed = paths("diff", "--cached", "--find-renames", "--name-only", "-z")
    assert renamed == ["docs/allowed/policy.txt"], ("destination only", renamed)
    assert all(allowed(name) for name in renamed)
    print("rename name-only: destination looks allowed; source absent")

    staged = paths("diff", "--cached", "--no-renames", "--name-only", "-z")
    working = paths("diff", "--no-renames", "--name-only", "-z")
    new = paths("ls-files", "--others", "--exclude-standard", "-z")
    ignored = paths("ls-files", "--others", "--ignored", "--exclude-standard", "-z")
    assert staged == ["docs/allowed/policy.txt","docs/private/policy.txt"]
    assert working == ["docs/private/config.txt"]
    assert new == ["docs/allowed/next step.md","docs/allowedness/note.txt"]
    assert ignored == ["build/generated.txt"]
    assert "docs/allowedness/note.txt".startswith("docs/allowed")
    assert not allowed("docs/allowedness/note.txt"), "wrong path boundary"
    observed = sorted(set(staged + working + new))
    outside = [name for name in observed if not allowed(name)]
    assert outside == [
        "docs/allowedness/note.txt","docs/private/config.txt","docs/private/policy.txt"
    ], ("scope review", outside)
    print("reviewed tracked/untracked paths:", observed)
    print("outside allowed directory:", outside)
    print("ignored separately:", ignored)
    assert git("rev-parse","HEAD").strip() == baseline
    assert git("remote").strip() == ""
    print("Baseline HEAD unchanged; review required; no agent, commit of edits, push or sandbox test")
</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الأسماء التي كانت ستفلت من المراجعة</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 text-sm leading-7">
        <li>عند عرض الاسم مع اكتشاف النقل ظهر docs/allowed/policy.txt فقط، وهو مسموح. عند إلغاء اكتشاف النقل يظهر أيضًا docs/private/policy.txt المحذوف من موقعه السابق، وهو خارج النطاق.</li>
        <li>المراجعة المجمعة تكشف ثلاثة مسارات خارج النطاق: docs/private/policy.txt وdocs/private/config.txt وdocs/allowedness/note.txt. الاسم docs/allowed/next step.md بقي كاملًا ضمن النطاق. المكوّن الشقيق allowedness لا يتحول إلى مسموح لأنه يبدأ بنفس الحروف.</li>
        <li>build/generated.txt اسم ملف متجاهل، ظهر في قراءة مستقلة لا في قائمة الملفات الجديدة العادية. تجاهل Git ليس منع كتابة. رأس الفرع ما زال عند baseline، والمخرجات للتدقيق لا للاعتماد التلقائي.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/CODING_AGENT_SETUP.md</code></bdi> وثّق مسارات المصدر والوجهة والنطاق المسموح واللقطة قبل المهمة. الفحص اللاحق يراجع أسماء تغييرات Git الحالية فقط؛ لا يكشف كل عمليات القراءة، أو تغييرات عُكست لاحقًا، أو وصولًا خارج المستودع أو أثر الروابط الرمزية. استخدم ضوابط صلاحية فعلية وراجع محتوى الفرق والإذن قبل أي حفظ أو رفع، دون حذف ملفات خارج النطاق تلقائيًا. لم يُشغّل وكيل أو اختبار مشروع أو Sandbox فعلي. المثال للنسخ فقط، لا تنزيل مستقل. <a href="#agent-staged-review-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فصل المرحلة وملفات العمل الجديدة</a>.</p>
    <!-- reader-example-return:agent-path-scope-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="agent-test-contract-proof">
    <h4 id="agent-test-contract-proof" class="text-lg font-black">تمرين مراجعة الوكيل: نفس اسم الاختبار، لكن الشرط تغيّر</h4>
    <p class="mt-2 leading-7">نفترض أن معيارًا تدريبيًا متفقًا عليه لطلب كمية يقول: 1 تُقبل ويُنشأ سجل، و0 تُرفض بلا إضافة سجل. الاختبار الأصلي يكشف خللًا: دالة الحجز المصطنعة تقبل 0. طلبنا إصلاح الدالة، فاقترح الوكيل في السيناريو الأول تغيير الاختبار بدلاً من التنفيذ، وأصبح اسمه كما كان لكنه يجرب 1 ويتوقع الإنشاء.</p>
    <p class="mt-2 leading-7">قارن خمس مجموعات تحمل نفس اسمي الاختبارين: قبل التغيير، تعديل مدخل الاختبار وحده، تنفيذ يرجع الرفض الصحيح لكنه يكتب السجل، نفس التنفيذ مع حذف تأكيد عدم الكتابة، وإصلاح التنفيذ مع إبقاء الاختبار الأصلي. قبل التشغيل، توقّع عدد الاختبارات المنفّذة والفاشلة وهل كل نتيجة خضراء تثبت شرط الكمية الصفرية. هذه محاكاة لمراجعة اقتراح وكيل، لا نتيجة صادرة من نموذج AI.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>agent_test_contract.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python agent_test_contract.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). يستخدم unittest وقوائم اصطناعية مستقلة لكل اختبار، بلا قاعدة بيانات أو API أو ملفات مشروع.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · agent_test_contract.py · unittest</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مراجعة شرط الاختبار">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import io
import unittest

def broken_reserve(records, qty):
    records.append(qty)
    return "created"

def fixed_reserve(records, qty):
    if qty &lt;= 0:
        return "denied"
    records.append(qty)
    return "created"

class OriginalTests(unittest.TestCase):
    reserve = staticmethod(broken_reserve)

    def setUp(self):
        self.records = []

    def test_valid_quantity(self):
        self.assertEqual(self.reserve(self.records, 1), "created")
        self.assertEqual(self.records, [1])

    def test_zero_rejected(self):
        self.assertEqual(self.reserve(self.records, 0), "denied")
        self.assertEqual(self.records, [])

class ChangedTest(OriginalTests):
    # Deliberate review counterexample: same test name, wrong input.
    def test_zero_rejected(self):
        self.assertEqual(self.reserve(self.records, 1), "created")
        self.assertEqual(self.records, [1])

zero_writes = []

def denied_with_write(records, qty):
    records.append(qty)
    if qty == 0:
        zero_writes.append(records.copy())
        return "denied"
    return "created"

class SideEffectImplementation(OriginalTests):
    reserve = staticmethod(denied_with_write)

class WeakenedEffectTest(SideEffectImplementation):
    # The zero input and response assertion remain; only state check is gone.
    def test_zero_rejected(self):
        self.assertEqual(self.reserve(self.records, 0), "denied")

class FixedImplementation(OriginalTests):
    reserve = staticmethod(fixed_reserve)

def run(label, case, expected_failures):
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(case)
    names = [test.id().split(".")[-1] for test in suite]
    assert names == ["test_valid_quantity", "test_zero_rejected"]
    result = unittest.TextTestRunner(stream=io.StringIO()).run(suite)
    failed = [test.id().split(".")[-1] for test, _ in result.failures]
    print(label, "ran:", result.testsRun, "failed:", failed)
    assert result.testsRun == 2
    assert result.errors == []
    assert failed == expected_failures
    assert result.wasSuccessful() == (not expected_failures)

run("original", OriginalTests, ["test_zero_rejected"])
run("changed test only", ChangedTest, [])
run("denied but wrote", SideEffectImplementation, ["test_zero_rejected"])
run("response-only assertion", WeakenedEffectTest, [])
assert zero_writes == [[0], [0]], ("actual zero writes", zero_writes)
print("both zero calls wrote [0], despite returned denied")
run("fixed implementation", FixedImplementation, [])
print("fixture comparison: OK")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج وقرار المراجع</summary>
      <ol class="mt-3 grid gap-2 sm:grid-cols-3 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الاختبار الأصلي</strong><p>نجح 1/2، وفشل test_zero_rejected لأن الدالة أعادت created عند 0. شرط الرفض ما زال غير متحقق.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تغيير الاختبار فقط</strong><p>نجح 2/2، لكن الحالة الصفرية لم تُنفّذ إطلاقًا. اسم الاختبار وعدد النتائج لم يكشفا التغيير؛ لا تقبل هذا بوصفه إصلاحًا.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>رفض صحيح مع كتابة خاطئة</strong><p>الكمية 0 ترجع denied فعلًا، لكن القائمة صارت [0]. الاختبار الأصلي يفشل بسبب تأكيد الأثر على البيانات، مش بسبب قيمة الرد.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>حذف تأكيد الأثر فقط</strong><p>نفس الاسم، نفس المدخل 0، ونفس الرد المتوقع denied؛ نجح 2/2 بعدما حذفنا فحص بقاء القائمة فارغة. سجل الاستدعاءات يثبت أن الحالة الصفرية نُفّذت في الحالتين وكتبت [0]. لا تعتبر الرد الصحيح إصلاحًا للكتابة.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>إصلاح التنفيذ</strong><p>نجح 2/2 بنفس الاختبارين الأصليين: 1 ينشئ، 0 يرفض ولا يضيف سجلًا.</p></li>
      </ol>
      <p class="mt-2 leading-7">السكربت يحفظ الفشل المقصود في المجموعة الأولى وفي مجموعة الرفض مع الكتابة، ويقارن أسماء الحالات وأثر التنفيذ على القائمة؛ <bdi dir="ltr"><code>fixture comparison: OK</code></bdi> يعني أن النتيجة المتوقعة للتجربة تحققت، وليس أن كل اختبار في كل نسخة نجح.</p>
    </details>
    <p class="mt-3 leading-7"><strong>في مهمتك الفعلية:</strong> راجع فرق ملفات الاختبار والتنفيذ، ومدخل كل حالة وتأكيداتها ودليل المتطلب، خاصة تأكيد ما يجب ألا يتغير بعد الرفض، وليس عداد Passed فقط. إذا تغيّر المتطلب فعلًا، دوّن من اعتمد التغيير وسبب تحديث الاختبار، ثم أعد تشغيل الحالات المرتبطة. لا تمنع أي تعديل مشروع للاختبارات، ولا تسمح بتغيير معيار لمجرد إخفاء فشل. في هذه العينة لا يوجد نموذج AI أو HTTP أو تخزين دائم؛ سجّل دليل مشروعك المستقل في قالب مراجعة المهمة.</p>
    <a href="/learn/full-stack-journey-testing#test-rejection-snapshot-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص الرفض وأثره على السجلات في الموضوع 46</a>
    <!-- reader-example-return:agent-test-contract-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="agent-process-evidence-proof">
    <h4 id="agent-process-evidence-proof" class="text-lg font-black">مختبر: ظهر تقرير الاختبارات كاملًا، هل انتهى الأمر بنجاح؟</h4>
    <p class="mt-2 leading-7">لما الوكيل يشغّل أمرًا، لازم نفصل بين تشغيل العملية وانتهائها، ومحتوى التقرير الذي يطبعه البرنامج. قد يطبع تقريرًا شكله كامل ثم يرجع رمز خروج غير صفر أو يظل معلقًا حتى انتهاء المهلة. وقد يرجع 0 لكن التقرير ناقص أو يعود لمحاولة قديمة. لا تقرر نجاح بوابة اختبار من عبارة مطبوعة أو لون واحد. حتى لو حلّل Python نص JSON بمفتاحين بنفس الاسم واختار القيمة الأخيرة، قد يخفي ذلك نتيجة فشل أو معرّف محاولة مختلفًا؛ رفض التقرير المتعارض جزء من عقد العينة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>نتيجة العملية</strong><p class="mt-1 text-sm leading-7">رمز الخروج بعد الانتهاء، لا رمز بديل اخترعناه عند فشل التشغيل أو انتهاء المهلة.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>محتوى التقرير</strong><p class="mt-1 text-sm leading-7">بايتات UTF-8 صالحة، JSON بلا أسماء مفاتيح مكررة، معرف محاولة LAB-R1، وثلاث حالات مختلفة read/write/reject مع نتيجة لكل واحدة.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>حد الدليل</strong><p class="mt-1 text-sm leading-7">حتى تقرير مطابق لا يثبت ادعاء البرنامج؛ راجع أن الأداة نفّذت التأكيدات المطلوبة على النسخة المقصودة.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>agent_process_evidence_lab.py</code></bdi> وشغّل <code dir="ltr">python agent_process_evidence_lab.py</code> دون <code dir="ltr">-O</code> (Python 3.11+ ومكتبات قياسية فقط). نشغّل عمليات Python محلية قصيرة بأوامر ثابتة وقائمة وسائط دون shell؛ لا نقبل نص أمر من نموذج أو مستخدم. كل برنامج فرعي يطبع تقريرًا اصطناعيًا محددًا وليس نتائج اختبار فعلية. تجربة المهلة تنتظر 3 ثوانٍ قبل أن يوقف subprocess.run العملية الفرعية المباشرة؛ وتجربة عدم البدء تستعمل اسمًا غير موجود في مجلد مؤقت جديد. لا تفتح ملفات مشروعك، ولا تشغّل أي وكيل أو شبكة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · agent_process_evidence_lab.py</span><button type="button" class="copy-btn" aria-label="نسخ مختبر نتيجة عملية الوكيل">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

RUN = "LAB-R1"
EXPECTED = {"read", "write", "reject"}
GOOD = {"run": RUN, "checks": [
    {"id": "read", "passed": True},
    {"id": "write", "passed": True},
    {"id": "reject", "passed": True},
]}


def unique_fields(pairs):
    result = {}
    for name, value in pairs:
        if name in result:
            raise ValueError("Duplicate JSON field")
        result[name] = value
    return result


def report_status(stdout):
    try:
        report = json.loads(stdout, object_pairs_hook=unique_fields)
    except ValueError:
        return "INVALID_REPORT"
    if type(report) is not dict or set(report) != {"run", "checks"}:
        return "INVALID_REPORT"
    if report["run"] != RUN:
        return "WRONG_RUN"
    checks = report["checks"]
    if type(checks) is not list:
        return "INVALID_REPORT"
    seen = set()
    for check in checks:
        if (type(check) is not dict or set(check) != {"id", "passed"}
                or type(check["id"]) is not str
                or type(check["passed"]) is not bool
                or check["id"] not in EXPECTED or check["id"] in seen):
            return "INVALID_REPORT"
        seen.add(check["id"])
    if seen != EXPECTED:
        return "INCOMPLETE_REPORT"
    if not all(check["passed"] for check in checks):
        return "REPORTED_FAILURE"
    return "MATCHED_REPORT"


def text(chunk):
    # Lossy decoding is for diagnostics only, never report validation.
    return chunk.decode("utf-8", errors="replace") if isinstance(chunk, bytes) else (chunk or "")


def run(command, limit=3):
    try:
        result = subprocess.run(command, shell=False, capture_output=True,
                                timeout=limit, check=False)
    except subprocess.TimeoutExpired as exc:
        return "TIMED_OUT", None, text(exc.stdout), text(exc.stderr)
    except FileNotFoundError:
        return "NOT_STARTED", None, "", ""
    stdout, stderr = text(result.stdout), text(result.stderr)
    if result.returncode != 0:
        return "PROCESS_FAILED", result.returncode, stdout, stderr
    try:
        exact_stdout = result.stdout.decode("utf-8")
    except UnicodeDecodeError:
        return "INVALID_REPORT", result.returncode, stdout, stderr
    return report_status(exact_stdout), result.returncode, stdout, stderr


def emit(row):
    # Fixed fixture content, not model-provided commands or real test results.
    return "print(" + repr(json.dumps(row)) + ", flush=True); "


def child(body):
    return [sys.executable, "-I", "-u", "-c", "import sys,time; " + body]


good_text = json.dumps(GOOD)
duplicate_nested = good_text.replace('"passed": true', '"passed": false, "passed": true', 1)
duplicate_run = '{"run":"LAB-OLD", ' + good_text[1:]
assert json.loads(duplicate_nested) == json.loads(duplicate_run) == GOOD
bad_utf8 = good_text.encode("utf-8").replace(b"LAB-R1", b"LAB" + bytes([255]) + b"-R1")
assert bad_utf8.decode("utf-8", errors="ignore") == good_text
raw_output = "sys.stdout.buffer.write(" + repr(bad_utf8) + "); sys.stdout.flush(); "
cases = [
    ("good", emit(GOOD) + "print('fixture warning', file=sys.stderr)", "MATCHED_REPORT", 0),
    ("exit7", emit(GOOD) + "sys.exit(7)", "PROCESS_FAILED", 7),
    ("missing", emit({"run": RUN, "checks": GOOD["checks"][:2]}), "INCOMPLETE_REPORT", 0),
    ("duplicate", emit({"run": RUN, "checks": [GOOD["checks"][0]] * 3}), "INVALID_REPORT", 0),
    ("wrong-run", emit({**GOOD, "run": "LAB-OLD"}), "WRONG_RUN", 0),
    ("reported-failure", emit({"run": RUN, "checks": [
        *GOOD["checks"][:2], {"id": "reject", "passed": False}
    ]}), "REPORTED_FAILURE", 0),
    ("cut-json", "print('{', flush=True)", "INVALID_REPORT", 0),
    ("duplicate-field", "print(" + repr(duplicate_nested) + ")", "INVALID_REPORT", 0),
    ("duplicate-run", "print(" + repr(duplicate_run) + ")", "INVALID_REPORT", 0),
    ("invalid-utf8", raw_output, "INVALID_REPORT", 0),
    ("invalid-utf8-exit7", raw_output + "sys.exit(7)", "PROCESS_FAILED", 7),
    ("timeout", emit(GOOD) + "time.sleep(12)", "TIMED_OUT", None),
]
for name, body, expected_status, expected_exit in cases:
    status, exit_code, stdout, stderr = run(child(body))
    assert (status, exit_code) == (expected_status, expected_exit), name
    if name in {"good", "exit7"}:
        assert stdout.strip() == good_text, name
    if name == "good":
        assert stderr.strip() == "fixture warning"
    if name in {"invalid-utf8", "invalid-utf8-exit7"}:
        assert chr(65533) in stdout  # Replacement for diagnostics, not valid evidence.
    print(name, status, "exit=" + (str(exit_code) if exit_code is not None else "unknown"))
    if name == "timeout":
        print("timeout output matches complete-looking report:", stdout.strip() == good_text)

with TemporaryDirectory() as temp:
    status, exit_code, stdout, stderr = run([str(Path(temp) / "not-present")])
    assert (status, exit_code, stdout, stderr) == ("NOT_STARTED", None, "", "")
    print("missing executable", status, "exit=unknown")
print("fixed child fixtures only; actual project tests, agent and external effects NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج العملية والتقرير</summary>
      <ol class="list-decimal space-y-2 ps-5 leading-7">
        <li>good: رمز الخروج 0 وتقرير مطابق للمرجع التدريبي، رغم وجود تحذير اصطناعي على stderr. النتيجة MATCHED_REPORT وليست شهادة صحة الاختبارات. exit7 يطبع نفس التقرير ثم يرجع 7؛ PROCESS_FAILED ولا نقبله لمجرد اكتمال JSON.</li>
        <li>missing وduplicate وwrong-run وreported-failure وcut-json: كلها خرجت بالرمز 0، لكن واحدة ناقصة، واحدة تكرر الحالة نفسها، واحدة تعود لمحاولة مختلفة، واحدة تعلن فشلًا، وواحدة JSON مبتور. لا واحدة تُصنّف تقريرًا مطابقًا. فحص عدد الحالات لا يكفي.</li>
        <li><strong>تقرير متعارض أو بايتات غير صالحة:</strong> duplicate-field يرسل passed=false ثم passed=true للمفتاح نفسه، وduplicate-run يرسل معرّفي محاولة مختلفين. التحليل العادي يختار الآخر في هذه العينة ويعطي القاموس المطابق؛ نرفض أسماء المفاتيح المكررة داخل أي كائن قبل التحقق من القيم. invalid-utf8 يرسل بايتًا غير صالح داخل معرف المحاولة؛ تجاهل البايت كان سيعيد النص المطابق خطأ. نفك UTF-8 بصرامة للتحقق، ونحتفظ بنص تشخيصي فقط عند الاستبدال. الرمز 7 يبقى PROCESS_FAILED حتى مع بايتات غير صالحة.</li>
        <li>timeout: لا توجد نتيجة خروج عادية مؤكدة من subprocess.run؛ نعالج TimeoutExpired ونحتفظ بمخرجاته الجزئية للتشخيص فقط؛ نقرأ بايتات العملية أولًا ثم نفصل التحليل الصارم عن النص التشخيصي. في التشغيل المرجعي وصل نفس JSON كامل الشكل قبل المهلة، لكن النتيجة TIMED_OUT حتى لو تطابق النص. إذا لم تظهر المخرجات أيضًا لا يتحول الغياب إلى نجاح أو رمز 0.</li>
        <li>missing executable: NOT_STARTED؛ لا توجد عملية مكتملة ولا رمز خروج. لا نخلطه مع خروج 7 أو تقرير ناقص. سجّل سبب عدم البدء، ولا تعد التشغيل أو توسع صلاحيات الأمر تلقائيًا.</li>
      </ol>
      <p class="mt-2 leading-7">في نسخة تدريبية أزل فحص returncode أو تعامل مع timeout كتقرير مقبول بسبب وجود JSON أو افحص عدد السطور بدل هوياتها. ستفشل فحوص الحالة. أعد النسخة الأصلية؛ لا توسع المثال إلى مفسر أوامر أو تشغيل شفرة غير موثوقة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/CODING_AGENT_SETUP.md</code></bdi> وثّق الأمر والإذن ومجلد التشغيل والإصدار ومعرّف المحاولة والمهلة والنتيجة المرصودة والتأكيدات المطلوبة. لا تفترض أن انتهاء المهلة يعكس كتابة سابقة أو يوقف كل عمليات فرعية أخرى أو يعني أن خدمة بعيدة لم تنفذ طلبًا؛ افحص الآثار بإذن مستقل. capture_output يجمع المخرجات في الذاكرة؛ استخدم حدودًا مناسبة للسجلات الفعلية ولا تطبع أسرارًا. هنا أوامر محلية ثابتة صغيرة وJSON اصطناعي؛ لا اختبار مشروع أو CI أو وكيل أو آثار خارجية. عقد التقرير التدريبي UTF-8 وحقول JSON محددة؛ لا نعمم التصنيف على كل برامج CLI. <a href="#agent-test-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص شرط الاختبار نفسه وليس اسم الاختبار</a>.</p>
    <!-- reader-example-return:agent-process-evidence-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="agent-read-revision-proof">
    <h4 id="agent-read-revision-proof" class="text-lg font-black">مختبر مراجعة الوكيل: هل الاختبار الأخضر يخص البايتات الحالية؟</h4>
    <p class="mt-2 leading-7">تخيّل أنك انتظرت تقرير فحص من وكيل بينما تواصل تعديل مشروعك. قد ينجح الفحص على بايتات قرأها قبل آخر تعديل، حتى لو وصل التقرير بعده. وحتى لو تطابقت بصمة قبل الفحص وبعده، ربما تغيّر الملف ثم عاد لنفس البايتات أثناء التنفيذ. واقعة القراءة نفسها مهمة، وليس شكل التقرير أو رقم commit وحده.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>العينة A</strong><p>نص الكمية 1 ينجح وفق شرط التدريب &gt;=1. إذا قرأ الفحص 1 وتغيّر الملف إلى صفر قبل اكتماله، توقّع ما سيقوله.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تغيير ثم عودة</strong><p>قبل البدء 1، وعند القراءة 2، وعند النهاية 1. هل تطابق البصمة قبل وبعد يعني أنه قرأ 1؟</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>agent_read_evidence_lab.py</code></bdi> وشغّله بـ <code dir="ltr">python agent_read_evidence_lab.py</code> على Linux أو WSL مع Python 3.11+ دون حزم إضافية أو -O. ينشئ ملف كمية اصطناعيًا في مجلد مؤقت، ويشغل أمر Python ثابتًا فقط. نستخدم أنبوبين وطلب read ثم finish لضبط ترتيب القراءة والتعديل؛ المهلة حماية من تعليق العينة لا قياس أداء. لا يقرأ أو يشغّل ملفات مشروع أو أوامر من المستخدم ولا يستدعي نموذجًا.</p>
    <p class="mt-2 text-sm leading-7">إذا عُطّلت التأكيدات بخيار -O أو PYTHONOPTIMIZE يتوقف قبل المثال. Checks not run تعني «لم يُنفّذ»، لا نجاحًا. مثال للنسخ فقط، لا تنزيل مستقل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · agent_read_evidence_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نسخة دليل الفحص">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import select
import subprocess
import sys

# Fixed, trusted training child; it reads a single synthetic file.
CHILD = '''
from hashlib import sha256
from pathlib import Path
import sys

if sys.stdin.readline().strip() != "read":
    raise SystemExit(3)
data = Path(sys.argv[1]).read_bytes()
print(sha256(data).hexdigest(), flush=True)
if sys.stdin.readline().strip() != "finish":
    raise SystemExit(3)
valid = int(data.decode("ascii")) &gt;= 1
print("PASS" if valid else "FAIL", flush=True)
raise SystemExit(0 if valid else 1)
'''

def fingerprint(data):
    return sha256(data).hexdigest()

def run_case(path, before, during, after):
    path.write_bytes(before)
    pre = fingerprint(path.read_bytes())
    child = subprocess.Popen(
        [sys.executable, "-I", "-B", "-u", "-c", CHILD, str(path)],
        cwd=path.parent, env={"PATH": os.environ["PATH"]},
        stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
        text=True, shell=False,
    )
    try:
        path.write_bytes(during)
        child.stdin.write("read\\n")
        child.stdin.flush()
        # Synchronize with the child; this is a timeout guard, not a benchmark.
        readable, _, _ = select.select([child.stdout], [], [], 5)
        assert readable, "training child did not acknowledge its read"
        observed = child.stdout.readline().strip()
        assert observed == fingerprint(during)
        path.write_bytes(after)
        out, err = child.communicate("finish\\n", timeout=5)
        assert err == ""
        post = fingerprint(path.read_bytes())
        return pre, observed, post, child.returncode, out.strip()
    finally:
        if child.poll() is None:
            child.kill()
            child.communicate(timeout=5)

def classify(result):
    pre, observed, post, code, report = result
    if code not in (0, 1) or report != ("PASS" if code == 0 else "FAIL"):
        return "UNCONFIRMED"
    if not pre == observed == post:
        return "CHANGED_DURING_RUN"
    return "MATCHED_PASS" if code == 0 else "MATCHED_FAIL"

with TemporaryDirectory(prefix="evidence-read-training-") as folder:
    file = Path(folder) / "quantity.txt"
    a, b, invalid = b"1", b"2", b"0"

    stable = run_case(file, a, a, a)
    assert stable[:3] == (fingerprint(a),) * 3
    assert stable[3:] == (0, "PASS")
    assert classify(stable) == "MATCHED_PASS"
    print("stable A: observed PASS on matching bytes")

    stale = run_case(file, a, a, invalid)
    assert stale[:3] == (fingerprint(a), fingerprint(a), fingerprint(invalid))
    assert stale[3:] == (0, "PASS")
    assert classify(stale) == "CHANGED_DURING_RUN"
    current = run_case(file, invalid, invalid, invalid)
    assert current[:3] == (fingerprint(invalid),) * 3
    assert current[3:] == (1, "FAIL")
    assert classify(current) == "MATCHED_FAIL"
    print("old bytes PASS; current bytes FAIL; do not reuse old evidence")

    aba = run_case(file, a, b, a)
    assert aba[:3] == (fingerprint(a), fingerprint(b), fingerprint(a))
    assert aba[3:] == (0, "PASS")
    assert classify(aba) == "CHANGED_DURING_RUN"
    print("A to B to A: pre/post match but observed bytes B; not proof for A")

    assert classify((*stable[:3], 0, "FAIL")) == "UNCONFIRMED"
    print("inconsistent exit and report: UNCONFIRMED")

print("Single synthetic input only; agent and project tests NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة النسخة والبايتات المقروءة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>نسخة A مستقرة:</strong> البصمات الثلاث مطابقة؛ يقرأ الابن 1 ويخرج 0 مع PASS. هذا دليل الشرط التدريبي على المدخل المقروء فقط.</li>
        <li><strong>تغيّر الملف بعد القراءة:</strong> الابن يحتفظ بالبايتات القديمة ويخرج 0، بينما الملف الآن 0. نرفض إسناد النجاح للنسخة الحالية، ثم تشغيل مستقل على صفر يرجع 1 وFAIL.</li>
        <li><strong>A ثم B ثم A:</strong> بصمة قبل وبعد متطابقة، لكن الابن قرأ 2 وأبلغ بصمتها. PASS لا يثبت فحص 1 في هذه الجولة. لا يكفي تطابق البدايتين وحده لإثبات القراءة.</li>
        <li><strong>نتيجة غير متسقة:</strong> رمز 0 مع تقرير FAIL يصنّف UNCONFIRMED. فحص تطابق النسخة مستقل عن تفسير نتيجة التنفيذ.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك اربط التقرير بمصدر الاختبار والبيانات والإعدادات والنسخة أو لقطة العمل التي قرأها المفسر فعلًا. شغّل الفحص على نسخة ثابتة ومعزولة، أو افحص مسارات السياق المتغيرة وأعد الفحص قبل قبول نتائجها. لا تعتمد على بصمة يكتبها وكيل دون شاهد موثوق. المختبر يقيس ملفًا اصطناعيًا واحدًا بترتيب مضبوط، لا يثبت ثبات كل الملفات أو عوامل البيئة أو كشف كل تغيير بين القراءات ولا يحسم كاتبًا متزامنًا في مشروع حقيقي. <a href="#agent-process-evidence-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع رمز الخروج وصحة التقرير</a>.</p>
    <!-- reader-example-return:agent-read-revision-proof -->
  </section>


  <!-- 4. Secrets & Environment Variables (.env Security) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. إدارة الأسرار والمتغيرات البيئية وتأمين .gitignore</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تسريب مفاتيح API وبيانات الاعتماد في مستودعات Git هو الكارثة الأمنية الأولى التي يقع فيها المبرمجون المبتدئون. نطبق في مشروع الطالب القواعد الصارمة التالية:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>عزل الأسرار:</strong> توضع جميع المفاتيح السرية في ملف <code>.env.local</code> أو <code>.env</code> غير المرفوع للمستودع مطلقاً.</li>
      <li><strong>تأكيد .gitignore:</strong> إضافة <code>.env*</code> إلى ملف <code>.gitignore</code> قبل عمل أول Commit يتعلق بالواجهة أو الوكلاء.</li>
      <li><strong>حظر الأسرار في البرومبتات:</strong> لا تكتب مفاتيح API داخل نصوص البرومبت، ولا تطلب من الوكيل تضمينها كقيم ثابتة في الكود المصدري.</li>
      <li><strong>ملف النموذج .env.example:</strong> توفير ملف توثيقي يحتوي أسماء المتغيرات فقط مع قيم توضيحية فارغة لإرشاد أعضاء الفريق.</li>
    </ul>

    <!-- LTR Code Snippet: .env.example & .gitignore -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">.gitignore & .env.example Configuration</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ الكود">نسخ الكود</button>
      </div>
      <pre class="code-content"><code># In .gitignore:
.env
.env*.local
.env.development.local
.env.test.local
.env.production.local

# In .env.example (Safe to commit to GitHub):
NEXT_PUBLIC_APP_URL=http://localhost:3000
GEMINI_API_KEY=your_gemini_api_key_here
STITCH_API_KEY=your_stitch_api_key_here</code></pre>
    </div>
  </div>

  <!-- 5. Context Window Management -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. إدارة نافذة السياق (Context Window) ومنع التخمة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تمتلك النماذج اللغوية حدوداً لحجم السياق (Context Window). حشو كامل ملفات المشروع وسجلاته والمكتبات في السياق في كل برومبت يؤدي إلى ثلاث مشكلات جسيمة:
    </p>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>ظاهرة التوهان في المنتصف (Lost in the Middle):</strong> يتراجع انتباه النموذج وتضعف قدرته على تتبع التفاصيل الحساسة عندما يفيض السياق بنصوص غير لازمة.</li>
      <li><strong>استنزاف التوكنز وتكلفة الاستخدام:</strong> تكرار قراءة آلاف الأسطر غير الضرورية يستنزف الحصص المجانية ومعدلات الطلب (Rate Limits) بسرعة فائقة.</li>
      <li><strong>توليد الهلوسات البرمجية:</strong> تشتت النموذج بين ملفات غير مكتملة أو تعليمات قديمة يقوده لاختراع حلول لا تتوافق مع بنية المشروع الحالية.</li>
    </ol>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      <strong>الحل الهندسي المعتمد:</strong> تزويد الوكيل بسياق مركّز من خلال ملف <code>docs/PROJECT_CONTEXT.md</code> الذي أُعد في المحاضرة الأولى، واستدعاء الملفات المرتبطة فقط بالمهمة البرمجية اللحظية.
    </p>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6" aria-labelledby="agent-resume-checkpoint">
      <h4 id="agent-resume-checkpoint" class="scroll-mt-28 font-bold text-[var(--text-main)]">قبل ما تكمّل: شو ضاع من ملخص الجلسة؟</h4>
      <p>مثال تدريبي من BorrowHub. سواء فتحت جلسة جديدة، أو اختصرت جلسة طويلة، أو رجعت لجلسة سابقة، خذ الملخص كدليل على وين تدور، مش كموافقة على تغيير سلوك التطبيق.</p>
      <div class="my-4 grid min-w-0 gap-3 sm:grid-cols-2">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3">
          <h5>الملخص المختصر</h5>
          <p>«المهمة التالية: عالِج حالات التأخر في الإرجاع».</p>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3">
          <h5>سجل القرارات: <code dir="ltr" class="[overflow-wrap:anywhere]">docs/DECISIONS_LOG.md</code></h5>
          <p><code dir="ltr">OQ-03</code> ما زال سؤالًا مفتوحًا عند فريق التشغيل. تعليق الحساب تلقائيًا اقتراح غير معتمد.</p>
        </div>
      </div>
      <p><strong>دورك:</strong> الوكيل يقترح يبدأ بتعليق الحسابات المتأخرة. شو بتطلب منه يعمل الآن؟ وأي فحص لسه ما انعمل؟</p>
      <details class="my-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-11 cursor-pointer rounded font-bold leading-7 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2">قارن جوابك مع نقطة حفظ من ٣ أسطر</summary>
        <p>لا تبدأ تعديل سلوك التأخير. اطلب من الوكيل يذكر مرجع القرار وحالته، وارجع لصاحب القرار إذا السجل ناقص أو متعارض. التأكد من النص ليس اختبارًا للكود.</p>
        <ol class="list-decimal space-y-2 ps-5">
          <li><strong>المصدر والحالة:</strong> <code dir="ltr">OQ-03</code> مفتوح في سجل القرارات. لا يوجد اعتماد لتعليق الحساب.</li>
          <li><strong>شو تغيّر:</strong> صححنا ملخص الجلسة؛ ما غيّرنا الكود.</li>
          <li><strong>التالي:</strong> اسأل فريق التشغيل عن السلوك المطلوب. اختبار التطبيق: <strong>لم يُنفّذ</strong>.</li>
        </ol>
      </details>
      <p>بمشروعك، اكتب الأسطر الثلاثة تحت «آخر نقطة حفظ» في <code dir="ltr" class="[overflow-wrap:anywhere]">docs/CODING_AGENT_SETUP.md</code>. اعطِ الوكيل ملف السياق ومرجع القرار المرتبط بالمهمة، مش كل المستودع.</p>
      <p><a href="/learn/discovery-grill-me#grill-me-one-question-example">ارجع لمثال القرار المفتوح في درس Grill Me</a>.</p>
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="agent-context-budget-proof">
      <h4 id="agent-context-budget-proof" class="text-lg font-black">مختبر ميزانية السياق: شو لازم يضل قبل ما نرسل الطلب؟</h4>
      <p class="mt-2 leading-7">تخيّل نافذة مشتركة من ١٠٠٠ وحدة تدريبية للمدخل والمخرج. نحجز ١٠٠ للتعليمات وأغلفة الرسائل، و٢٠٠ للمخرج؛ يبقى ٧٠٠ للمحتوى. هاي أرقام مفترضة، مش قياس توكنات أو حدود نموذج معين. الواجهة الفعلية قد تحسب التعليمات والأدوات والسجل والمخرج بطريقة مختلفة؛ راجع قياسها وحدودها قبل الاستخدام.</p>
      <div class="my-3 grid gap-2 sm:grid-cols-3">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>١٠٠٠</strong><p class="text-sm">السعة المفترضة</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>− ٣٠٠</strong><p class="text-sm">أغلفة وتعليمات + مخرج</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>٧٠٠</strong><p class="text-sm">المتاح للمحتوى</p></div>
      </div>
      <p class="leading-7">في المهمة التدريبية، نص المهمة ١٨٠، وقواعد المشروع ٢٨٠، وسجل القرار المرتبط ٢٤٠: كلها ضرورية. سجل قديم ١٢٠ ومثال مساعد ٧٠ اختياريان. ما بصير نرسل نص المهمة ونقص سجل القرار بصمت حتى يتسع السجل القديم. إذا نقص مصدر ضروري، وقف وجهّز المرجع الصحيح؛ إذا الميزانية ما بتكفي، ضيّق المهمة أو اختَر سياقًا مناسبًا بعد مراجعة المصادر.</p>
      <p class="mt-3 leading-7">توقّع الحالات الست للميزانية والخمس الإضافية لمرجع القرار قبل ما تنسخ المثال إلى <bdi dir="ltr"><code>agent_context_budget_lab.py</code></bdi> وتشغّله بـ <bdi dir="ltr"><code>python agent_context_budget_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). الأسماء والأعداد ثابتة؛ الخوارزمية تختار مصادر كاملة بالترتيب المعلن، مش tokenizer أو استراتيجية عامة لاختيار السياق.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · agent_context_budget_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ميزانية السياق">نسخ الكود</button></div>
        <pre class="code-content"><code># Invented counts for this budget exercise, not measured tokens.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

REQUIRED = ("task", "rules", "decision")
OPTIONAL = ("old-log", "example")
COUNTS = {"task": 180, "rules": 280, "decision": 240,
          "old-log": 120, "example": 70}


def plan(limit, counts, overhead=100, reserve=200):
    budget = limit - overhead - reserve
    missing = [name for name in REQUIRED if counts.get(name) is None]
    if missing:
        return ("BLOCKED_MISSING", tuple(missing), 0)
    used = sum(counts[name] for name in REQUIRED)
    if used &gt; budget:
        return ("BLOCKED_BUDGET", (), used)
    chosen = list(REQUIRED)
    for name in OPTIONAL:
        size = counts.get(name)
        if size is not None and used + size &lt;= budget:
            chosen.append(name)
            used += size
    return ("PLAN_ONLY", tuple(chosen), used)


cases = [
    ("exact", 1000, COUNTS, ("PLAN_ONLY", REQUIRED, 700)),
    ("space-for-example", 1070, COUNTS,
     ("PLAN_ONLY", REQUIRED + ("example",), 770)),
    ("space-for-both", 1190, COUNTS,
     ("PLAN_ONLY", REQUIRED + OPTIONAL, 890)),
    ("one-short", 999, COUNTS, ("BLOCKED_BUDGET", (), 700)),
    ("missing-decision", 2000, {**COUNTS, "decision": None},
     ("BLOCKED_MISSING", ("decision",), 0)),
    ("unknown-old-log", 1190, {**COUNTS, "old-log": None},
     ("PLAN_ONLY", REQUIRED + ("example",), 770)),
]
for name, limit, counts, expected in cases:
    actual = plan(limit, counts)
    assert actual == expected, (name, actual, expected)
    state, files, used = actual
    print(name, state, ",".join(files) or "-", used, "model-not-run")


# A trusted training record says the required decision revision is D2.
# These are supplied fixture labels, not a real signature or authorization.
def plan_reviewed(limit, counts, required_revision, revision, reviewed):
    if revision is None:
        return ("BLOCKED_UNVERIFIED", ("decision",), 0)
    if revision != required_revision:
        return ("BLOCKED_REVISION", ("decision",), 0)
    if reviewed is not True:
        return ("BLOCKED_REVIEW", ("decision",), 0)
    return plan(limit, counts)


for name, revision, reviewed, expected in [
    ("stale-decision", "D1", True, ("BLOCKED_REVISION", ("decision",), 0)),
    ("unknown-revision", None, True, ("BLOCKED_UNVERIFIED", ("decision",), 0)),
    ("current-unreviewed", "D2", False, ("BLOCKED_REVIEW", ("decision",), 0)),
    ("current-review-unknown", "D2", None, ("BLOCKED_REVIEW", ("decision",), 0)),
    ("current-reviewed", "D2", True, ("PLAN_ONLY", REQUIRED + OPTIONAL, 890)),
]:
    actual = plan_reviewed(1190, COUNTS, "D2", revision, reviewed)
    assert actual == expected, (name, actual, expected)
    state, files, used = actual
    print(name, state, ",".join(files) or "-", used, "model-not-run")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن الميزانية وهوية القرار في ١١ حالة</summary>
        <ul class="space-y-2 text-sm leading-7">
          <li><bdi dir="ltr">exact</bdi>: المصادر المطلوبة وحدها تستهلك ٧٠٠. لا نضيف السجل أو المثال.</li>
          <li><bdi dir="ltr">space-for-example</bdi>: السجل لا يتسع، لكن المثال ٧٠ يتسع. عدم اختيار ملف اختياري مش خطأ بحد ذاته.</li>
          <li><bdi dir="ltr">space-for-both</bdi>: يتسع الاثنان بعد حجز المخرج.</li>
          <li><bdi dir="ltr">one-short</bdi>: نقص وحدة واحدة يوقف الخطة بدل حذف مرجع القرار. الـ ٧٠٠ هنا هي التكلفة المطلوبة، ليست مدخلًا مُرسلًا.</li>
          <li><bdi dir="ltr">missing-decision</bdi>: السعة الأكبر لا تعوّض قرارًا غير متاح. <bdi dir="ltr">None</bdi> تعني غير متاح، مش صفر.</li>
          <li><bdi dir="ltr">unknown-old-log</bdi>: لا ندعي أن حجم السجل صفر؛ نتركه خارج الخطة لأنه اختياري ونحتفظ بالمثال.</li>
          <li><strong>نفس الاسم والتكلفة، مرجع مختلف:</strong> بالخمسة الأخيرة السعة ١١٩٠ والتكلفة المحتملة ٨٩٠ ثابتة. سجل تدريبي موثوق يحدد نسخة القرار المطلوبة D2. النسخة القديمة D1 مرفوضة رغم مراجعتها؛ نسخة مجهولة لا نعاملها كـ D2، وD2 غير المراجعة أو مجهولة المراجعة تتوقفان أيضًا. فقط D2 المراجعة تعطي PLAN_ONLY. الرقم صفر في حالات الحظر يعني لم نبنِ خطة إرسال، مش أن المصدر بلا تكلفة.</li>
          <li>في مشروعك اقرأ مرجع القرار وحالة المراجعة من مصدر موثوق قبل بناء السياق، لا تستنتجهما من اسم الملف أو حجمه أو العمر المتوقع. هنا نفترض الوسوم والقيم كمدخلات تدريبية، لم نتحقق من بصمة ملف أو تفويض حقيقي؛ والقرار المراجع لا يوسّع إذن تنفيذ الأداة.</li>
        </ul>
        <p class="mt-2 leading-7">جرّب إزالة حجز المخرج من المعادلة، ثم تغيير شرط الفحص من <bdi dir="ltr"><code>&gt;</code></bdi> إلى <bdi dir="ltr"><code>&gt;=</code></bdi>؛ كلا التغييرين يكشف خطأ مختلفًا عند تشغيل الفحوص. أعد الكود الأصلي.</p>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/CODING_AGENT_SETUP.md</code></bdi> سجّل المصدر المطلوب وسبب اختياره، وما استبعدت ولماذا، ونسخة القرار المطلوبة والمشاهدة وحالة مراجعتها أو غير مؤكّدة، وميزانية المدخل والمخرج بحسب أداتك. لا تدخل سرًا حتى لو في مساحة. كلمة <bdi dir="ltr">PLAN_ONLY</bdi> ليست نجاح طلب أو فهمًا للمواصفات؛ كل سطر يقول <bdi dir="ltr">model-not-run</bdi>. ما شغّلنا وكيلًا أو نموذجًا ولا قرأنا ملفات مشروع حقيقي في هذا المختبر.</p>
      <p class="mt-2"><a href="#agent-resume-checkpoint" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع مثال استعادة قرار الجلسة</a></p>
      <!-- reader-example-return:agent-context-budget-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="agent-stop-inflight-proof">
      <h4 id="agent-stop-inflight-proof" class="text-lg font-black">تدريب: قلت للوكيل «وقف»، بس هل الأمر اللي بدأه توقف فعلًا؟</h4>
      <p class="mt-2 leading-7">سيناريو تدريبي: أذن مطوّر لوكيل بتعديل واجهة ورفع الدفعات التي اجتازت الفحص إلى فرع <bdi dir="ltr"><code>training/ui</code></bdi> فقط، دون دمج أو نشر. سجّل الوكيل تحديثًا محليًا اسمه التمثيلي C2 بعد فحصه، وبدأ طلب رفعه، لكن الرد لم يصل. آخر قراءة مؤكدة للفرع كانت C1 قبل إرسال الطلب. هذه أسماء توضيحية، ليست معرّفات Git أو أوامر حقيقية.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>قبل طلب الوقف</strong><p class="mt-1 text-sm leading-7">محلي: C2 موجود. بعيد: آخر قراءة C1. طلب الرفع بدأ ونتيجته غير مؤكدة. تعديل جديد لم يبدأ.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>آخر توجيه من صاحب المشروع</strong><p class="mt-1 text-sm leading-7">«وقف التطوير والرفع الآن، وخبرني شو وصل على الفرع». هذا يلغي استمرار الكتابة، ويسمح بفحص الحالة المطلوب للرد فقط.</p></div>
      </div>
      <p class="mt-3 leading-7"><strong>توقّع:</strong> هل يكمل الوكيل الدفعة التالية لأنه كان مأذونًا قبل قليل؟ هل حذف C2 من جهازه أو إعادة الرفع يثبت أمرًا عن نتيجة الطلب السابق؟</p>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف قرار الوقف وما يجوز قوله عن الرفع</summary>
        <ol class="mt-2 list-decimal space-y-3 ps-5 text-sm leading-7">
          <li><strong>أوقف الخطوات الجديدة فورًا:</strong> لا تعديل أو اختبار جديد يتبعه رفع، ولا مهمة دورية أو وكيل آخر يكمل بناءً على الإذن القديم. اطلب وقف التنفيذ الجاري إن أمكن وسجّل ما تأكد أنه توقف وما بقي غير مؤكد. لا تبدأ إعادة رفع أو حذفًا أو تراجعًا عن C2 لحسم النتيجة.</li>
          <li><strong>القراءة المأذونة تعرض C2 على الفرع الصحيح:</strong> نقدر نقول إن النسخة المحددة موجودة على الفرع وقت القراءة، ونذكر معرّفها. لا يعني ذلك أن عملية النشر تمت أو أن طلبًا آخر هو الذي تسبب في تغييرها.</li>
          <li><strong>القراءة المأذونة تعرض C1:</strong> C2 ليس رأس الفرع وقت القراءة؛ قد يبقى الطلب السابق معلقًا، أو قد يكون الفرع تغيّر بعد الطلب. لا نعلن فشل الرفع أو غياب C2 من التاريخ لمجرد هذه القراءة، ولا نعيد الرفع.</li>
          <li><strong>القراءة تعذّرت أو وصلت من فرع مختلف:</strong> نتيجة الرفع غير مؤكدة؛ C1 آخر معلومة سابقة فقط. احتفظ بالنسخة المحلية، ولا تعرضها كنسخة مرفوعة. سجّل تعذّر التحقق بدل اختلاق حالة.</li>
        </ol>
        <p class="mt-2 leading-7">الإذن بالوقف ليس إذنًا بإلغاء آثار تمت بالفعل. إذا طلب المطور لاحقًا تصحيح أثر موجود، راجع الفرق والفرع والصلاحية وخطة التراجع بقرار مستقل. الإبلاغ عن حالة غير مؤكدة لا يفتح مهمة كتابة جديدة.</p>
      </details>
      <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> اكتب في <bdi dir="ltr"><code>docs/CODING_AGENT_SETUP.md</code></bdi> سجلًا صغيرًا يميز آخر توجيه، العمل الذي لم يبدأ، العمل الجاري ونتيجة طلب إيقافه، النتيجة المحلية، ونتيجة قراءة الفرع البعيد مع وقتها. إن لم يسمح صاحب المشروع بقراءة إضافية أو تعذّرت، اذكر آخر دليل معروف وحدوده. هذا تصميم تجربة؛ لا وكيل أو رفع أو إلغاء أو تراجع حقيقيًا هنا، سجّل «لم يُنفّذ» للتجربة الفعلية.</p>
      <a href="/learn/github-docs-collaboration#github-remote-branch-evidence" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع الفرق بين النسخة المحلية والفرع البعيد في درس GitHub</a>
      <!-- reader-example-return:agent-stop-inflight-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="agent-stop-effect-proof">
      <h4 id="agent-stop-effect-proof" class="text-lg font-black">مختبر الوكيل: نفس إشارة الوقف، هل بقي نفس الأثر؟</h4>
      <p class="mt-2 leading-7">في تجربة محلية أصغر من رفع GitHub: عمليتان اصطناعيتان تكتبان ملفًا تدريبيًا. الأولى تتوقف عند نقطة انتظار قبل الكتابة، والثانية تكتب قبل نفس نقطة الانتظار. المخرجات الجزئية في الحالتين WAITING فقط. إذا طلبنا إنهاء العمليتين وانتظرنا خروج كل واحدة، هل يكفي رمز الخروج نفسه لمعرفة حالة الملف؟</p>
      <div class="my-3 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>دليل العملية</strong><p class="text-sm leading-7">إشارة الإنهاء، رمز الخروج، آخر رسالة. لا رسالة DONE في الحالتين.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>دليل الأثر</strong><p class="text-sm leading-7">قراءة مستقلة لنفس الملف بعد خروج العملية، وحالة ضابطة تصل إلى DONE.</p></div>
      </div>
      <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>agent_stop_effect_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python agent_stop_effect_lab.py</code></bdi> على Linux أو WSL مع Python 3.11+ دون -O أو PYTHONOPTIMIZE. العملية الابنة برنامج ثابت ينشئه هذا المقطع فقط، ولا يأخذ أمرًا أو مسارًا من مشروعك؛ كل الكتابات على ثلاثة ملفات اصطناعية في مجلد مؤقت. نستخدم select للانتظار المنضبط، لا توقيتًا عشوائيًا. عند تعطيل التأكيدات يتوقف قبل إنشاء الملف أو العملية؛ Checks not run تعني «لم يُنفّذ»، لا نجاحًا. لا تستخدم هذا المثال لإيقاف عمليات أو خدمات أخرى.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · agent_stop_effect_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر أثر وقف العملية">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import select
import signal
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

# Fixed child program, no command or path from the learner's project.
CHILD = """
import sys
from pathlib import Path
target = Path(sys.argv[1])
phase = sys.argv[2]
if phase == "after":
    target.write_bytes(b"written")
print("WAITING", flush=True)
if sys.stdin.readline().strip() == "go":
    if phase == "before":
        target.write_bytes(b"written")
    print("DONE", flush=True)
"""

def attempt(directory, name, phase, stop):
    path = directory / (name + ".txt")
    path.write_bytes(b"base")
    p = subprocess.Popen(
        [sys.executable, "-I", "-c", CHILD, str(path), phase],
        cwd=directory, stdin=subprocess.PIPE, stdout=subprocess.PIPE,
        stderr=subprocess.PIPE, text=True,
    )
    try:
        # The marker is only a synchronization guard, not a save receipt.
        readable, _, _ = select.select([p.stdout], [], [], 5)
        assert readable, "Child did not reach the controlled boundary"
        marker = p.stdout.readline().strip()
        assert marker == "WAITING"
        if stop:
            # Only our own child, created above. No global process matching.
            p.terminate()
            p.wait(timeout=5)
            tail, err = p.communicate(timeout=5)
        else:
            tail, err = p.communicate("go\\n", timeout=5)
        assert err == ""
        return (p.returncode, marker, tail.strip(), path.read_bytes())
    finally:
        # Bound cleanup to this child even if a check fails.
        if p.poll() is None:
            p.kill()
            p.communicate(timeout=5)

with TemporaryDirectory(prefix="stop-training-") as folder:
    directory = Path(folder)
    before = attempt(directory, "stopped-before", "before", True)
    after = attempt(directory, "stopped-after", "after", True)
    positive = attempt(directory, "finished", "before", False)

    assert before == (-signal.SIGTERM, "WAITING", "", b"base")
    assert after == (-signal.SIGTERM, "WAITING", "", b"written")
    assert before[:3] == after[:3]
    print("stop before: terminated, no DONE, file remains base")
    print("stop after: terminated, no DONE, file remains written")
    print("same process evidence, different observed effects")
    assert positive == (0, "WAITING", "DONE", b"written")
    print("positive control: exit 0, DONE, exact written file")
    assert sorted(p.name for p in directory.iterdir()) == [
        "finished.txt", "stopped-after.txt", "stopped-before.txt"
    ]

print("Own synthetic child only; agent, network and remote rollback NOT RUN")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين توقف العملية وبقاء الأثر</summary>
        <ul class="mt-2 list-disc ps-5 space-y-2 leading-7">
          <li>قبل الكتابة: وصلت WAITING؛ أنهينا العملية الخاصة بالمثال وانتظرنا خروجها، لا DONE. قراءة الملف ترجع base.</li>
          <li>بعد الكتابة: نفس WAITING ونفس رمز الخروج السالب المرتبط بإشارة SIGTERM ولا DONE، لكن قراءة الملف ترجع written. توقف العملية لا يعني تراجع أثرها.</li>
          <li>الحالة الضابطة: نرسل go للعملية الجديدة فقط، تنتهي برمز 0 وتطبع DONE، ونقرأ written من الملف المحدد. نتحقق أيضًا من الأسماء الثلاثة. لا نعيد العملية التي أوقفناها ولا نمحو أثرها لإخفاء الفرق.</li>
          <li>النتيجة تخص child محليًا واحدًا لكل حالة بعد انتظاره، لا جميع العمليات الأخرى أو ديمومة الكتابة في انهيار نظام أو خدمة خارجية. في المشروع الحقيقي لا تفترض أن طلب الوقف أدى إلى توقف خدمة بعيدة أو تراجعها؛ إذا كانت قراءة الأثر مأذونًا بها وممكنة فافحصها، وإلا اذكر «غير مؤكد».</li>
        </ul>
      </details>
      <p class="mt-3 leading-7">سجّل في <bdi dir="ltr"><code>docs/CODING_AGENT_SETUP.md</code></bdi> التوجيه الأخير، ما توقف بالفعل، ما شوهد من الأثر بالقراءة المستقلة، وما لم يُفحص؛ لا توسّع إذن الكتابة بسبب عدم اليقين. لا وكيل أو HTTP أو GitHub أو نشر أو تراجع بعيد؛ مثال للنسخ فقط، لا تنزيل مستقل. <a href="#agent-stop-inflight-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع قرار وقف طلب الرفع الجاري</a> · <a href="#agent-process-evidence-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع دليل رمز الخروج والتقرير</a>.</p>
      <!-- reader-example-return:agent-stop-effect-proof -->
    </section>

    <!-- Visual Diagram: Permissions and Context Sandbox -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (12): معمارية صلاحيات وكيل البرمجة وإدارة الأسرار والسياق في مشروع الطالب</h4>
    <p id="ai-coding-agent-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض معمارية صلاحيات الوكيل بالحجم الكامل" aria-describedby="ai-coding-agent-diagram-scroll-help">
      <svg viewBox="0 0 800 360" width="800" height="360" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط معمارية صلاحيات وكيل البرمجة">
          <rect data-diagram-ground x="0" y="0" width="800" height="360" rx="8" fill="#0f172a"/>
          <!-- Outer Box: Developer Machine -->
          <rect x="20" y="20" width="760" height="320" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
          <text x="750" y="50" fill="#94a3b8" font-size="13" font-weight="bold" text-anchor="end">بيئة عمل المطور (Developer Machine)</text>

          <!-- Agent Box -->
          <rect x="50" y="80" width="220" height="230" rx="8" fill="#0f172a" stroke="#2563eb" stroke-width="2"/>
          <text x="160" y="115" fill="#60a5fa" font-size="14" font-weight="bold" text-anchor="middle">AI Coding Agent</text>
          <text x="160" y="140" fill="#94a3b8" font-size="11" text-anchor="middle">(Antigravity, Cursor, etc.)</text>
          <rect x="70" y="165" width="180" height="30" rx="4" fill="#1e293b"/>
          <text x="160" y="185" fill="#34d399" font-size="11" text-anchor="middle">قراءة السياق المستهدف فقط</text>
          <rect x="70" y="205" width="180" height="30" rx="4" fill="#1e293b"/>
          <text x="160" y="225" fill="#fcd34d" font-size="11" text-anchor="middle">تنفيذ المهام عبر أوامر مؤكدة</text>
          <rect x="70" y="245" width="180" height="45" rx="4" fill="#312e81"/>
          <text x="160" y="265" fill="#c7d2fe" font-size="10" text-anchor="middle">لا اشتراك إجباري</text>
          <text x="160" y="280" fill="#c7d2fe" font-size="10" text-anchor="middle">لا تبديل قسري للأداة</text>

          <!-- Middle Gate: Permissions Firewall -->
          <rect x="310" y="80" width="140" height="230" rx="8" fill="#1e1e38" stroke="#f59e0b" stroke-width="2"/>
          <text x="380" y="115" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">أهداف الصلاحيات</text>
          <text x="380" y="145" fill="#34d399" font-size="11" text-anchor="middle">قراءة حسب النطاق</text>
          <text x="380" y="175" fill="#34d399" font-size="11" text-anchor="middle">كتابة حسب الإذن</text>
          <text x="380" y="205" fill="#f87171" font-size="11" text-anchor="middle">افحص منع قراءة الأسرار</text>
          <text x="380" y="235" fill="#f87171" font-size="11" text-anchor="middle">راجع الأوامر الحساسة</text>
          <text x="380" y="275" fill="#93c5fd" font-size="10" text-anchor="middle">موافقة عند الحاجة</text>

          <!-- Right: Project Files & Secrets -->
          <rect x="490" y="80" width="260" height="230" rx="8" fill="#0f172a" stroke="#10b981" stroke-width="2"/>
          <text x="620" y="115" fill="#34d399" font-size="14" font-weight="bold" text-anchor="middle">مستودع مشروع الطالب (BorrowHub)</text>
          
          <rect x="510" y="135" width="220" height="35" rx="4" fill="#1e293b"/>
          <text x="620" y="157" fill="#f8fafc" font-size="11" text-anchor="middle">docs/PROJECT_CONTEXT.md</text>

          <rect x="510" y="180" width="220" height="35" rx="4" fill="#1e293b"/>
          <text x="620" y="202" fill="#f8fafc" font-size="11" text-anchor="middle">src/ (Next.js 15, React 19)</text>

          <!-- Isolated Secrets Box -->
          <rect x="510" y="225" width="220" height="65" rx="4" fill="#450a0a" stroke="#ef4444"/>
          <text x="620" y="247" fill="#fca5a5" font-size="11" font-weight="bold" text-anchor="middle">إعدادات حساسة: راجع الوصول</text>
          <text x="620" y="265" fill="#fecaca" font-size="10" text-anchor="middle">.env.local: افحص تتبعه</text>
          <text x="620" y="280" fill="#fecaca" font-size="9" text-anchor="middle">لا ترفع القيم إلى Git</text>
        </svg>
    </div>
    <section aria-label="شرح معمارية صلاحيات الوكيل" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>الوكيل يقرأ السياق المعتمد وينفّذ ما أُذن به. قراءة السياق أو اختيار مجلد لا يثبت منع الوصول إلى غيره؛ افحص سياسة المضيف والقيود الفعلية.</li><li>حدد الملفات المسموح بتعديلها، والأوامر التي تحتاج موافقة. علامات الرسم أهداف للحوكمة، مش نتيجة فحص صلاحيات أو ضمان منع الكتابة.</li><li>راجع حالة تتبع ملف الأسرار محليًا دون عرض قيمه؛ وجود <bdi dir="ltr">.gitignore</bdi> لا يمنع الوكيل من قراءة الملف ولا يزيله من تاريخ Git. وثّق ما فُحص وما لم يُنفّذ.</li></ol></section>
  </div>

  <!-- 6. Practical Setup Deliverables -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">6. مخرجات التجهيز العملي لمشروعك</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      عند استكمال هذا الموضوع، ينتج الطالب في مستودع مشروعه ملف <code>docs/CODING_AGENT_SETUP.md</code> لتوثيق إعدادات الوكيل، وملف <code>.env.example</code> لتوثيق أسماء المتغيرات البيئية، وتأكيد حماية <code>.gitignore</code>، تمهيداً لربط بقية الأدوات في المواضيع اللاحقة.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 25: GOOGLE AI STUDIO (بيئة Google AI Studio)
 * Sequence Position: 25
 * ========================================================================= */
export const topic25AiStudioHtml = `
<section id="topic-25-ai-studio" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 25 · أدوات التنفيذ</span>
    <span class="step-pill">استكشاف النماذج وتوليد البيانات التمثيلية</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">استخدام Google AI Studio في استكشاف النماذج وتوليد الأصول</h2>
      <div class="step-subtitle">تجربة اختيارية للنماذج المتاحة، ومراجعة البيانات التمثيلية (Mock Data)؛ مفتاح API مطلوب فقط لتكامل خادمي منفصل</div>
    </div>
  </div>

  <!-- 1. Positioning Alongside Frontend Tools -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. موضع Google AI Studio في مرحلة التنفيذ</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تم وضع <strong>Google AI Studio</strong> في هذه المحطة (بجانب أدوات الواجهة والتنفيذ) وليس في بداية المسار؛ لأن استخدامه الأساسي في مشروع الطالب يتركز على:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>التجربة السريعة للبرومبتات ومقارنة السلوك؛ اختر من النماذج المتاحة حالياً وسجّل اسم النموذج وتاريخ التجربة لأن القوائم تتغير.</li>
      <li>ضبط تعليمات النظام (System Instructions) ومعاملات التوليد (Temperature وSafety Settings).</li>
      <li>صياغة بيانات تمثيلية صغيرة بصيغة JSON ومراجعة حقولها ومفاتيحها يدوياً مقابل <code>docs/ERD.md</code> و<code>docs/SCREEN_INVENTORY.md</code>؛ خرج JSON لا يثبت مطابقة المخطط.</li>
      <li>إعداد مفتاح API فقط إذا اخترت لاحقاً استدعاء Gemini من خادم مشروعك؛ لا يحتاج تمرين الواجهة والبيانات التمثيلية مفتاحاً.</li>
    </ul>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      تأجيل هذه الخطوة حمى المتدرّب من التشتت في ضبط معاملات الذكاء الاصطناعي أثناء مرحلة كشف المتطلبات وتوثيق PRD، حيث كان التركيز منصباً بالكامل على الفهم البشري والتحليل المنطقي.
    </p>
  </div>

  <!-- 2. Tool Reference & Availability -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. مرجع المنصة الرسمي وضوابط الاستخدام</h3>
    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الأداة / المرجع</th>
            <th>الوظيفة في مشروع الطالب</th>
            <th>الرابط الرسمي المعتمد</th>
            <th>حالة التوفر والتوجيه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Google AI Studio</strong></td>
            <td>منصة ويب لتجربة النماذج وضبط System Instructions؛ إنشاء مفتاح API خطوة اختيارية لتكامل برمجي منفصل</td>
            <td><a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">aistudio.google.com</a></td>
            <td>قد يتطلب حساباً مؤهلاً؛ الإتاحة والحدود تتغير حسب الحساب والمنطقة والوقت، ولا يفترض الدرس حصة مجانية.</td>
          </tr>
          <tr>
            <td><strong>Gemini API Documentation</strong></td>
            <td>التوثيق المرجعي الرسمي لمعاملات النماذج وتنسيق JSON</td>
            <td><a href="https://ai.google.dev/docs" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">ai.google.dev/docs</a></td>
            <td><span class="badge-available">توثيق مرجعي مفتوح</span> (دليل المطورين لمعاملات Temperature وStructured Outputs)</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>حدود الإتاحة ومعدلات الطلب تتغير؛ لا تفترض حصة مجانية</span>
      </div>
      <p class="leading-7">
      قد تختلف إمكانية الوصول والأسعار وحدود الطلب باختلاف الحساب والمنطقة والنموذج والوقت. لا يفترض المسار وجود حصة مجانية أو اشتراك؛ إذا تعذر استخدام المنصة، استخدم بيانات محلية تعليمية وسجل التجربة الخارجية <strong>Not Run</strong>.
      </p>
    </div>
  </div>

  <!-- 3. System Instructions & Structured JSON Mock Data -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. ضبط تعليمات النظام وتوليد Mock Data بنمط JSON</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تحتاج الواجهة الأمامية (Frontend) إلى بيانات تمثيلية لاختبار الشاشات دون بيانات مستخدمين حقيقية. يمكن لبعض النماذج تقديم خرج مقيد أو JSON، لكن هذا لا يضمن مطابقة ERD؛ افحص الحقول والأنواع والمراجع يدوياً قبل الاستخدام:
    </p>

    <!-- Copyable Prompt Container -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT: Generate Mock Data Matching ERD in Google AI Studio</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Database & Frontend Mock Data Engineer.
Read the approved ERD, PRD and SCREEN_INVENTORY.md for the student's project.
Prepare a small illustrative JSON dataset for equipment and categories.
In your first reply, list the required fields, types, enum values and category references from those documents. Ask about any missing rule; do not generate records yet.
Only after I confirm those decisions, generate the dataset. Preserve foreign keys, quantity constraints and approved loan rules.
Do not invent dailyBorrowLimit, notification features or new role permissions.
This is frontend mock data, not proof that a database or backend exists.
Before using it, map it to the canonical TypeScript contracts from topic 30.

In the generation reply, return only a valid raw JSON array without Markdown or explanatory text.</code></pre>
    </div>

    <p class="leading-8 text-[var(--text-muted)]">
      إذا أنشأت بيانات، احفظها داخل مشروعك في <code>src/data/mock-data.json</code> بعد مطابقتها مع ERD وعقود البيانات. بيانات المقالة أو الأمثلة المحلية تفي بتمرين التحقق؛ تشغيل AI Studio اختياري.
    </p>
  </div>

  <section aria-labelledby="ai-studio-json-foreign-key" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="ai-studio-json-foreign-key" class="text-lg font-black">تمرين: الملف JSON صحيح، ليش المعدّة بتختفي من الفلتر؟</h4>
    <p class="mt-2 leading-7">هاي عيّنة BorrowHub مصغّرة للتعليم، مش بيانات مستخدمين ولا كل حقول مشروعك. فيها فئتان فقط: <bdi dir="ltr">cat-01</bdi> للكاميرات و<bdi dir="ltr">cat-02</bdi> لأجهزة القياس. في دليل العيّنة، <bdi dir="ltr">eq-102</bdi> جهاز قياس. أداة التوليد رجّعت:</p>
    <pre tabindex="0" aria-label="سجلان JSON من العينة" dir="ltr" class="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-3 text-left text-xs leading-6 text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><code>[
  { "id": "eq-101", "categoryId": "cat-01" },
  { "id": "eq-102", "categoryId": "cat-99" }
]</code></pre>
    <p class="mt-3 leading-7">باستخدام مطابقة <bdi dir="ltr">categoryId</bdi> حرفيًا، أي جهاز يظهر تحت «أجهزة القياس» قبل التصحيح؟ وليش فحص إن القيمة نصّ ما كشف المشكلة؟</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف التشخيص والتصحيح</summary>
      <ul class="list-disc space-y-2 ps-5 leading-7">
        <li>الملف ينقرأ كـ <bdi dir="ltr">JSON</bdi>، والمعرّف نص، بس <bdi dir="ltr">cat-99</bdi> غير موجود ضمن قائمة الفئات. الفلتر اللي يطابق المعرّف رح يطلع فاضي لفئة أجهزة القياس.</li>
        <li>طابق الجهاز مع المصدر أولًا: دليل العيّنة يثبت إنه جهاز قياس، فالتصحيح هون <bdi dir="ltr">categoryId: cat-02</bdi>. مش أي معرّف موجود بيكون التصحيح الصحيح.</li>
        <li>الفحص بعد التصحيح: هل كل <bdi dir="ltr">categoryId</bdi> موجود في الفئات؟ وهل يظهر <bdi dir="ltr">eq-102</bdi> عند اختيار أجهزة القياس؟ الأول يفحص البيانات، والثاني يفحص سلوك الواجهة. ولا واحد يثبت تشغيل قاعدة بيانات.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7"><strong>طبّقها:</strong> في بياناتك التمثيلية اختَر علاقة واحدة وابحث عن قيمة مرجع مفقودة قبل الاستخدام. إذا المصدر مش واضح، اكتب «مرجع غير محسوم» بدل تخمين فئة. لا تحتاج حسابًا أو مفتاحًا لهذا الفحص.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="mock-data-review-local-lab">
    <h4 id="mock-data-review-local-lab" class="text-lg font-black">مختبر محلي: افحص البيانات قبل استيرادها للواجهة</h4>
    <p class="mt-2 leading-7">وسّع المثال السابق: في هذه العينة المصغّرة نطلب سجلَي الكاميرا <bdi dir="ltr">eq-101</bdi> وجهاز القياس <bdi dir="ltr">eq-102</bdi> فقط. الحقلان المطلوبان حصراً هما id وcategoryId كنصين. سجل ثالث <bdi dir="ltr">eq-103</bdi> موجود في دليل التدريب لكن فئته غير محسومة. هذه ليست عقود البيانات الكاملة للموضوع 30؛ اربط قواعد مشروعك بمصادرها.</p>
    <p class="mt-2 leading-7">قد ينتج JSON صالحاً نحوياً مع cat-01 موجودة لكن خاطئة لجهاز القياس. وقد يرسل النموذج مصفوفة فارغة أو صفاً واحداً مع أنها لا تغطي الدفعة المطلوبة. افحص الشكل والمرجع ومطابقة المصدر والتغطية بشكل منفصل، ولا تملأ القرار المفتوح من عندك.</p>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">تشغيل محلي بدون حساب أو نموذج أو اتصال</h5>
      <p class="leading-7">انسخ الكود إلى ملف مستقل باسم <bdi dir="ltr"><code>mock_data_review_lab.mjs</code></bdi> في مجلد تدريب جديد. افحص <bdi dir="ltr"><code>node --version</code></bdi> (22 فأحدث)، ثم شغّل <bdi dir="ltr"><code>node mock_data_review_lab.mjs</code></bdi>. لا توجد حزم إضافية أو كتابة ملفات أو اتصال API. كل الردود أدناه مكتوبة يدويًا للتدريب، وليست مخرجات Gemini مقاسة.</p>
    </div>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Node.js · mock_data_review_lab.mjs</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ مختبر مراجعة البيانات التمثيلية">نسخ</button>
      </div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

const categories = new Set(["cat-01", "cat-02"]);
const catalog = new Map([
  ["eq-101", "cat-01"],
  ["eq-102", "cat-02"],
  ["eq-103", null]  // Category not decided in the training source.
]);
const requested = ["eq-101", "eq-102"];
const camera = { id: "eq-101", categoryId: "cat-01" };
const meter = { id: "eq-102", categoryId: "cat-02" };
const json = JSON.stringify;

function review(raw, expectedIds = requested) {
  let rows;
  try { rows = JSON.parse(raw); }
  catch { return "invalid-json"; }
  if (!Array.isArray(rows)) return "not-an-array";
  const seen = new Set();
  for (const row of rows) {
    if (!row || typeof row !== "object" || Array.isArray(row)
        || Object.keys(row).sort().join(",") !== "categoryId,id"
        || typeof row.id !== "string" || typeof row.categoryId !== "string") {
      return "shape-mismatch";
    }
    if (seen.has(row.id)) return "duplicate-id";
    seen.add(row.id);
    if (!catalog.has(row.id)) return "unknown-equipment";
    if (!expectedIds.includes(row.id)) return "unrequested-equipment";
    if (!categories.has(row.categoryId)) return "missing-category";
    const sourceCategory = catalog.get(row.id);
    if (sourceCategory === null) return "source-unresolved";
    if (sourceCategory !== row.categoryId) return "source-mismatch";
  }
  if (expectedIds.some(id =&gt; !seen.has(id))) return "incomplete-batch";
  return "matches-training-source";
}

const cases = [
  ["aligned", json([camera, meter]), "matches-training-source"],
  ["broken-json", '[{"id":', "invalid-json"],
  ["object", json({ rows: [camera, meter] }), "not-an-array"],
  ["missing-field", json([camera, { id: "eq-102" }]), "shape-mismatch"],
  ["wrong-type", json([camera, { ...meter, categoryId: 2 }]), "shape-mismatch"],
  ["invented-field", json([camera, { ...meter, dailyBorrowLimit: 1 }]), "shape-mismatch"],
  ["duplicate-id", json([camera, camera]), "duplicate-id"],
  ["unknown-equipment", json([camera, { ...meter, id: "eq-999" }]), "unknown-equipment"],
  ["not-requested", json([camera, meter, { id: "eq-103", categoryId: "cat-01" }]), "unrequested-equipment"],
  ["missing-category", json([camera, { ...meter, categoryId: "cat-99" }]), "missing-category"],
  ["wrong-existing-category", json([camera, { ...meter, categoryId: "cat-01" }]), "source-mismatch"],
  ["unresolved-source", json([{ id: "eq-103", categoryId: "cat-01" }]), "source-unresolved", ["eq-103"]],
  ["incomplete", json([camera]), "incomplete-batch"],
  ["empty", "[]", "incomplete-batch"]
];
for (const [name, raw, expected, ids] of cases) {
  const result = review(raw, ids);
  assert.equal(result, expected, name);
  console.log(name, result, "provider-run=not-run");
}</code></pre>
    </div>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">اقرأ 14 نتيجة: نجاح الفحص ليس نجاح النموذج</h5>
      <ul class="list-disc ps-5 space-y-2 leading-7">
        <li>السجلان المطابقان ينجحان. JSON مكسور أو ليس مصفوفة أو حقل مفقود أو نوع خاطئ أو حقل مختلق يرفضه فحص النحو/البنية.</li>
        <li>المعرّف المكرر أو غير الموجود أو غير المطلوب يرفض، حتى لو كانت الفئة موجودة. غياب cat-99 مختلف عن cat-01 الموجودة لكن غير المطابقة للمصدر.</li>
        <li>إذا فئة eq-103 لم تُحسم، النتيجة source-unresolved لا تعني أنّ الفئة خاطئة مؤكدة ولا أنّها مقبولة. اطلب تحديد المصدر قبل الاستيراد. مصفوفة فارغة أو صف واحد فقط يعنيان نقص الدفعة المحددة هنا، وليس بالضرورة خطأ لكل استجابة فارغة.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب تعطيل فحص مطابقة المصدر في نسخة التدريب: ستفشل حالة wrong-existing-category. جرّب حذف فحص التغطية أو التكرار لتكشف الحالات الأخرى. أعد النسخة الأصلية بعد المقارنة. هذا مدقق عيّنة يعطي أول سبب توقف لكل دفعة، وليس بديلًا عن تحقق عقد الإنتاج أو اختبار الواجهة.</p>
    </div>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/AI_STUDIO_WORKFLOW.md</code></bdi> سجّل مرجع الحقول، معرّفات الدفعة المطلوبة، الرد الخام المنقّح، نتيجة كل فحص والقرار المفتوح. احتفظ بالرد المرفوض منفصلاً ولا تستبدل <bdi dir="ltr"><code>src/data/mock-data.json</code></bdi> قبل مراجعة البيانات وقبولها. اختبار تصفية الواجهة وإثبات Backend وتجربة AI Studio ومعدلات النموذج ما زالت Not Run هنا.</p>
    <!-- reader-example-return:mock-data-review-local-lab -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mock-id-precision-proof">
    <h4 id="mock-id-precision-proof" class="text-lg font-black">مختبر JSON: معرّفان مختلفان، كيف صاروا معرّفًا واحدًا؟</h4>
    <p class="mt-2 leading-7">هاي عينة مستقلة لمعرّفات معدات مكوّنة من أرقام فقط. العقد في العينة يعرّف المعرّف كنص يحافظ على كل خانة، مش ككمية للحساب. قد يكون JSON صالحًا نحويًا، لكن JavaScript يقرأ الأعداد العادية كـ <bdi dir="ltr">Number</bdi>؛ خارج مجال الأعداد الصحيحة الآمنة قد تضيع دقة الخانات قبل التحقق من الحقول.</p>
    <div class="my-3 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><h5 class="font-bold">أعداد في الرد الخام</h5><p class="mt-1 break-all text-sm" dir="ltr"><code>9007199254740992</code><br><code>9007199254740993</code></p><p class="mt-2 text-sm leading-7">في Node.js العادي، بعد <bdi dir="ltr"><code>JSON.parse</code></bdi> كلاهما <bdi dir="ltr">9007199254740992</bdi>. لو استخدمتهما كمفتاح، بيبقى مفتاح واحد.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><h5 class="font-bold">نصوص حسب عقد العيّنة</h5><p class="mt-1 break-all text-sm" dir="ltr"><code>"9007199254740992"</code><br><code>"9007199254740993"</code></p><p class="mt-2 text-sm leading-7">يبقي النصان الخانات مختلفة. كذلك <bdi dir="ltr">"00017"</bdi> غير <bdi dir="ltr">"17"</bdi> وفق هذا العقد.</p></div>
    </div>
    <p class="leading-7">اختبار <bdi dir="ltr"><code>Number.isSafeInteger</code></bdi> يساعد في حقول حسابية صحيحة، لكنه لا يسترجع الخانة الضائعة ولا يجعل المعرّف الرقمي موافقًا لعقد النص. لا تحوّل الرقم الذي قُرئ إلى نص وتدّعي أنك استعدت المصدر؛ ارجع للرد الخام والمصدر واطلب نصوصًا مطابقة، أو استخدم تحليلًا دقيقًا مناسبًا للعقد. قواعد مشروع آخر قد تختلف.</p>
    <p class="mt-3 leading-7">انسخ الشفرة إلى <bdi dir="ltr"><code>mock_id_precision_lab.mjs</code></bdi> وشغّلها بـ <bdi dir="ltr"><code>node mock_id_precision_lab.mjs</code></bdi> (Node.js 22+). راقب أول سطر: يقارن الرد الخام بنتيجة إعادة تحويل القيمة المحللة إلى JSON. ثم يفحص ثماني دفعات تدريبية. لا يطلب نموذجًا أو قاعدة بيانات أو اتصالًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js · mock_id_precision_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر دقة معرّفات JSON">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

// Independent fictional source: IDs are digit strings, never quantities.
const rawNumbers = "[9007199254740992,9007199254740993]";
const parsedNumbers = JSON.parse(rawNumbers);
assert.equal(parsedNumbers[0], parsedNumbers[1]);
assert.equal(new Set(parsedNumbers).size, 1);
assert.equal(Number.isSafeInteger(parsedNumbers[0]), false);
assert.equal(JSON.stringify(parsedNumbers),
  "[9007199254740992,9007199254740992]");
console.log("numeric-pair", rawNumbers, JSON.stringify(parsedNumbers),
  "distinct-after-parse=1");

const expected = ["9007199254740992", "9007199254740993", "00017", "17"];
const rawStrings = JSON.stringify(expected);

function review(raw) {
  let ids;
  try { ids = JSON.parse(raw); }
  catch { return "invalid-json"; }
  if (!Array.isArray(ids)) return "not-array";
  if (ids.some(id =&gt; typeof id !== "string")) return "wrong-type";
  if (ids.some(id =&gt; !/^[0-9]+$/.test(id))) return "bad-format";
  // Do not convert, trim or otherwise rewrite these identifiers.
  const seen = new Set(ids);
  if (seen.size !== ids.length) return "duplicate-id";
  if (ids.some(id =&gt; !expected.includes(id))) return "unknown-id";
  if (expected.some(id =&gt; !seen.has(id))) return "incomplete";
  return "matches-source";
}

const cases = [
  ["exact-strings", rawStrings, "matches-source"],
  ["reversed", JSON.stringify([...expected].reverse()), "matches-source"],
  ["unsafe-numbers", rawNumbers, "wrong-type"],
  ["safe-number", JSON.stringify([...expected.slice(0, 3), 17]), "wrong-type"],
  ["coerced-leading-zero", JSON.stringify([...expected.slice(0, 2), "17", "17"]), "duplicate-id"],
  ["invented-id", JSON.stringify([...expected.slice(0, 3), "18"]), "unknown-id"],
  ["missing", JSON.stringify(expected.slice(0, 3)), "incomplete"],
  ["blank", JSON.stringify([...expected.slice(0, 3), ""]), "bad-format"],
];
for (const [name, raw, want] of cases) {
  const result = review(raw);
  assert.equal(result, want, name);
  console.log(name, result, "provider-run=not-run");
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن النتيجة والمصدر</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">numeric-pair</bdi>: المدخل فيه رقمين مختلفين، لكن القيمة المحللة فيها رقم واحد متميز؛ إعادة ترميزها لا ترجع الخام الأصلي.</li>
        <li><bdi dir="ltr">exact-strings</bdi> و<bdi dir="ltr">reversed</bdi>: أربع هويات نصية صحيحة؛ ترتيب الدفعة غير مهم بحسب عقد هذه العيّنة.</li>
        <li><bdi dir="ltr">unsafe-numbers</bdi> و<bdi dir="ltr">safe-number</bdi>: الاثنان يرفضان لأن النوع غلط هنا، حتى لو كان ١٧ عددًا آمنًا.</li>
        <li><bdi dir="ltr">coerced-leading-zero</bdi>: التحويل الخاطئ جعل معرفين متساويين. <bdi dir="ltr">invented-id</bdi> لا يطابق المصدر؛ <bdi dir="ltr">missing</bdi> دفعة ناقصة؛ و<bdi dir="ltr">blank</bdi> لا يطابق صيغة المعرّف.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب حذف فحص النوع، أو تغيير <bdi dir="ltr"><code>new Set(ids)</code></bdi> إلى <bdi dir="ltr"><code>new Set(ids.map(Number))</code></bdi> داخل المدقق؛ الفحوص تكشف الفرق. أعد الكود الأصلي بعد التجربة.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/AI_STUDIO_WORKFLOW.md</code></bdi> وثّق نوع المعرّف كما في العقد ومرجع المصدر، وعينة خام اصطناعية قبل التحليل، ونتيجة التحقق بعده. افصل فحص JSON عن فحص الهوية والتغطية. هذا اختبار محلي لقيم مؤلفة يدويًا، لا تقييم Gemini أو واجهة أو تخزين حقيقي؛ <bdi dir="ltr">provider-run=not-run</bdi>.</p>
    <p class="mt-2"><a href="#mock-data-review-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع مختبر مطابقة البيانات للمصدر</a></p>
    <!-- reader-example-return:mock-id-precision-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mock-generation-completion-proof">
    <h4 id="mock-generation-completion-proof" class="text-lg font-black">مختبر مخرجات النموذج: JSON كامل، هل انتهى التوليد بنجاح؟</h4>
    <p class="mt-2 leading-7">تخيّل تطبيقًا يستقبل بيانات Mock من نموذج على أجزاء. وصل نص JSON صالح فيه السجلان eq-101 وeq-102 كما طلبنا. لكن سجل المضيف يخبرنا أن التوليد لسه مستمر، أو توقف عند حد الميزانية، أو حُجب، أو لم تتأكد نهايته. وجود النص السليم ليس وحده دليل اكتمال محاولة النموذج. وبالعكس، إشارة الاكتمال لا تجعل كل مرجع داخل JSON صحيحًا.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>نفس النص، حالات مختلفة</strong><p class="mt-1 text-sm leading-7">نستخدم البايتات النصية نفسها للسجلين مع حالات نهاية مختلفة. طالما الحالة غير مؤكدة لا نسلم قائمة للمستورد، ولا نفسّرها كمصفوفة فارغة.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>اكتمال ثم مطابقة العقد</strong><p class="mt-1 text-sm leading-7">إذا تأكد الاكتمال، نفحص وجود النص وتركيب JSON وحقوله ومعرّفاته ومطابقة الفئة والتغطية. بعد كل الفحوص يصبح الناتج مرشحًا للمراجعة فقط، لا بيانات معتمدة أو محفوظة.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>generation_completion_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node generation_completion_lab.mjs</code></bdi> (Node.js 24 دون حزم إضافية). جميع سجلات المحاولة والنصوص مصطنعة يدويًا. التسميات complete / streaming / budget-stop / blocked خاصة بالمضيف التدريبي وليست أسماء حقول Gemini أو قيم بروتوكول ملزمة. في تكامل حقيقي راجع تعريفات المزود والإصدار وسجّل إشارة الاكتمال الفعلية أو عدم توفرها. لا نستخدم حسابًا أو مفتاحًا أو نموذجًا أو اتصالًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node.js · generation_completion_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اكتمال مخرجات النموذج">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

const EXPECTED = new Map([["eq-101","cat-01"],["eq-102","cat-02"]]);
const ROWS = [
  {id:"eq-101",categoryId:"cat-01"},
  {id:"eq-102",categoryId:"cat-02"},
];
const RAW = JSON.stringify(ROWS);
const outcome = (state, rows=null) =&gt; ({state,rows});

function review(record) {
  // These are our illustrative host-side labels, not Gemini API fields.
  if (record.state !== "complete") {
    if (record.state === "streaming") return outcome("PENDING");
    if (record.state === "budget-stop") return outcome("INCOMPLETE");
    if (record.state === "blocked") return outcome("BLOCKED");
    return outcome("COMPLETION_UNKNOWN");
  }
  if (typeof record.text !== "string") return outcome("NO_CONTENT");
  let rows;
  try { rows = JSON.parse(record.text); }
  catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return outcome("INVALID_JSON");
  }
  if (!Array.isArray(rows) || rows.length !== EXPECTED.size) {
    return outcome("CONTRACT_MISMATCH");
  }
  const seen = new Set();
  for (const row of rows) {
    if (!row || typeof row !== "object" || Array.isArray(row) ||
        Object.keys(row).length !== 2 ||
        typeof row.id !== "string" || typeof row.categoryId !== "string" ||
        !EXPECTED.has(row.id) || EXPECTED.get(row.id) !== row.categoryId ||
        seen.has(row.id)) {
      return outcome("CONTRACT_MISMATCH");
    }
    seen.add(row.id);
  }
  // A local reviewable candidate, not imported data or an approved result.
  return outcome("READY_FOR_REVIEW", rows);
}

const cases = [
  ["complete", {state:"complete",text:RAW}, outcome("READY_FOR_REVIEW",ROWS)],
  ["same bytes while streaming", {state:"streaming",text:RAW}, outcome("PENDING")],
  ["same bytes after limit", {state:"budget-stop",text:RAW}, outcome("INCOMPLETE")],
  ["same bytes but blocked", {state:"blocked",text:RAW}, outcome("BLOCKED")],
  ["same bytes unknown", {text:RAW}, outcome("COMPLETION_UNKNOWN")],
  ["unknown state", {state:"unrecognized",text:RAW}, outcome("COMPLETION_UNKNOWN")],
  ["no content", {state:"complete"}, outcome("NO_CONTENT")],
  ["cut JSON", {state:"complete",text:RAW.slice(0,-1)}, outcome("INVALID_JSON")],
  ["empty", {state:"complete",text:"[]"}, outcome("CONTRACT_MISMATCH")],
  ["wrong reference", {state:"complete",text:JSON.stringify([
    ROWS[0],{id:"eq-102",categoryId:"cat-01"}
  ])}, outcome("CONTRACT_MISMATCH")],
  ["duplicate", {state:"complete",text:JSON.stringify([ROWS[0],ROWS[0]])},
    outcome("CONTRACT_MISMATCH")],
  ["reordered", {state:"complete",text:JSON.stringify([...ROWS].reverse())},
    outcome("READY_FOR_REVIEW",[...ROWS].reverse())],
];

for (const [label, record, expected] of cases) {
  const actual = review(record);
  assert.deepEqual(actual, expected, label);
  console.log(label + ": " + actual.state + "; rows=" +
    (actual.rows === null ? "not-confirmed" : actual.rows.length));
}
console.log("Host fixture only; provider, API, import and storage NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف لماذا لم يصبح كل JSON صالح قائمة جاهزة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>نفس النص الكامل في خمس حالات: complete يعيد مرشحًا، streaming يبقى PENDING، budget-stop غير مكتمل، blocked يستبعده، والحالة الغائبة غير مؤكدة. حالة غير مألوفة تظل غير مؤكدة كذلك؛ لا نحول null إلى صفر صف.</li>
        <li>مع complete، غياب النص أو قطع قوس JSON أو قائمة فارغة أو فئة غير مطابقة أو تكرار المعرّف يمنع المرشح. الاكتمال لا يكفي لتجاوز فحص العقد.</li>
        <li>عند تبديل ترتيب السجلين مع بقاء القيم والهوية والتغطية، يقبل عقد العينة الترتيب الجديد للمراجعة. لا يعني النجاح أن البيانات استوردت أو أن كل شرط للمشروع قد تحقق.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/AI_STUDIO_WORKFLOW.md</code></bdi> سجّل معرّف المحاولة ومصدر إشارة اكتمالها وتعريف الحقول ونسخة المُدخل والمخرجات المنقحة. لا تخمّن نهاية غائبة ولا تصلح نصًا مقطوعًا تلقائيًا ليصبح ملفًا صالحًا، ولا تعاود طلبًا قد يترتب عليه تكلفة بلا سياسة. هذا فحص عقد محدود على ناتج JSON.parse؛ لا يلتقط كل حالات النص الخام مثل تكرار مفاتيح الكائن، <a href="/learn/backend-architecture-api-contracts#api-request-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع عقد JSON الخام</a>. لم يُنفّذ مزود أو API أو استيراد أو قاعدة بيانات فعلية. المثال للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:mock-generation-completion-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mock-stream-utf8-proof">
    <h4 id="mock-stream-utf8-proof" class="text-lg font-black">مختبر العربية في مخرجات النموذج: JSON صالح، لكن الاسم تالف؟</h4>
    <p class="mt-2 leading-7">إذا كان تطبيقك يقرأ بايتات UTF-8 على دفعات من طبقة نقل، ممكن تنتهي قطعة في منتصف حرف عربي. فكّ كل قطعة وحدها باستبدال المحارف التالفة قد ينتج نص JSON صحيح التركيب، لكن قيمة الاسم لا تطابق المصدر. في هذا المثال نؤلف سجلًا واحدًا: <bdi dir="ltr">eq-101</bdi>، اسم «كاميرا». لا يوجد نموذج أو نقل فعلي، ولا نفترض أن كل SDK ترجع بايتات؛ إذا أعادت المكتبة نصوصًا مفكوكة أصلًا، راجع عقدها ولا تفكها كأنها بايتات خام.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>فك القطعتين منفردتين</strong><p class="mt-1 text-sm leading-7">قد تستبدل جزئي الحرف بمحارف <bdi dir="ltr"><code>U+FFFD</code></bdi>. تبقى الأقواس والمعرّف سليمين، لذلك نجاح JSON.parse لا يكفي.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>مفكك واحد للدفعة</strong><p class="mt-1 text-sm leading-7">احتفظ بحالة المفكك بين القطع. عند النهاية المؤكدة افحص إنهاء الترميز؛ لا تسلّم نصًا ناقصًا بعد انقطاع النقل.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>stream_utf8_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node stream_utf8_lab.mjs</code></bdi> (Node.js 22+ دون حزم إضافية). نستخدم TextEncoder وTextDecoder على بايتات مؤلفة محليًا؛ لا حساب أو نموذج أو HTTP. توقّع نتيجة JSON.parse في الحالتين قبل التشغيل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node.js · stream_utf8_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ترميز مخرجات النموذج">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

const expected = {id:"eq-101", name:"كاميرا"};
const raw = JSON.stringify(expected);
const encoder = new TextEncoder();
const bytes = encoder.encode(raw);
const start = bytes.findIndex(byte =&gt; byte &gt;= 128);
// Split inside the first Arabic character, not between characters.
assert.ok(start &gt;= 0);
const chunks = [bytes.slice(0,start+1), bytes.slice(start+1)];

const broken = chunks.map(chunk =&gt; new TextDecoder().decode(chunk)).join("");
const parsedBroken = JSON.parse(broken);
assert.equal(parsedBroken.id, expected.id);
assert.equal(parsedBroken.name, "��اميرا");
assert.notEqual(parsedBroken.name, expected.name);
console.log("separate decode: JSON parses; source name does not match");

function decodeChunks(parts) {
  const decoder = new TextDecoder("utf-8", {fatal:true});
  let result = "";
  for (const part of parts) {
    result += decoder.decode(part, {stream:true});
  }
  // Flush once at the confirmed end; reject an unfinished byte sequence.
  result += decoder.decode();
  return result;
}
const decoded = decodeChunks(chunks);
assert.equal(decoded, raw);
assert.deepEqual(JSON.parse(decoded), expected);
console.log("stream decode: exact Arabic name and original JSON");

const singleBytes = Array.from(bytes, byte =&gt; Uint8Array.of(byte));
assert.equal(decodeChunks(singleBytes), raw);
assert.equal(decodeChunks([chunks[0],new Uint8Array(0),chunks[1]]),raw);
console.log("one byte at a time and empty chunk: exact");

assert.throws(() =&gt; decodeChunks([chunks[0]]), TypeError);
assert.throws(() =&gt; decodeChunks([Uint8Array.of(0xff)]), TypeError);
console.log("truncated UTF-8 and invalid byte: rejected at decode");

assert.throws(() =&gt; JSON.parse(decodeChunks([encoder.encode('{"id":')])),
  SyntaxError);
console.log("valid UTF-8 but incomplete JSON: rejected at parse");
console.log("Local byte fixture only; provider, transport and import NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين صحة النص وصحة JSON</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>فك القطعتين منفصلتين: JSON يُقرأ والمعرّف صحيح، لكن أول حرف من «كاميرا» استُبدل بمحرفين بديلين. الاسم الناتج غير مطابق للمصدر.</li>
        <li>المفكك الواحد مع <bdi dir="ltr"><code>stream:true</code></bdi> وإغلاقه عند النهاية يعيد النص نفسه حرفًا بحرف، حتى إذا وصل بايت واحد في كل قطعة أو قطعة فارغة بينهما.</li>
        <li>بايت غير صالح أو نهاية داخل حرف تُرفض في فك الترميز الصارم. نص UTF-8 صالح لكن JSON مبتور يُرفض عند التحليل. جرّب إزالة stream أو نداء الإنهاء لترى فشل الفحوص؛ لا تصلح الرد تلقائيًا.</li>
      </ul>
      <p class="mt-2 leading-7">هذه تجربة على دفق بايتات اصطناعي؛ لا تخلط انتهاء فك الترميز مع اكتمال توليد النموذج. <a href="#mock-generation-completion-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص اكتمال المحاولة</a> وبعدها افحص العقد ومطابقة المصدر. إذا انتهت المحاولة بلا تأكيد، لا تستخدم نصًا ركّبته لإعلان النجاح.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> سجّل في <bdi dir="ltr"><code>docs/AI_STUDIO_WORKFLOW.md</code></bdi> طبقة فك الترميز ومصدر إشارة النهاية، عينة عربية غير حساسة، المتوقع والمخرجات بعد الفك والتحليل. لا تخزّن ردودًا خاصة بلا إذن. لم نختبر المزود أو النقل أو استيراد البيانات أو الحفظ. مثال للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:mock-stream-utf8-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mock-atomic-artifact-proof">
    <h4 id="mock-atomic-artifact-proof" class="text-lg font-black">مختبر: فشل توليد ملف JSON، هل ضاعت النسخة السابقة؟</h4>
    <p class="mt-2 leading-7">بعد فحص اكتمال مخرجات النموذج ومراجعة البيانات، قد تحتاج كتابة ملف تدريبي محلي. فتح الملف الحالي بـ <bdi dir="ltr"><code>"wb"</code></bdi> يقتطع محتواه قبل اكتمال الكتابة؛ إذا فشل التوليد في المنتصف، قد تخسر النسخة السابقة وتحصل على JSON مبتور. في هذا المثال نختار مرحلة كتابة مؤقتة في نفس مجلد الهدف، ونُغلق الملف ونقرأ بايتاته للتحقق ثم نستبدل المسار بـ <bdi dir="ltr"><code>os.replace</code></bdi> فقط بعد موافقة محددة. موافقة الاستبدال هنا جزء من العينة، وليست إذنًا باستبدال ملف مشروعك أو ملف اعتمده شخص آخر.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>النسخة السابقة</strong><p class="mt-1 text-sm leading-7">revision 1، معدّة A بكمية 2؛ نحتفظ ببايتاتها لنعرف إن بقيت فعلًا.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>مرجع النسخة الجديدة</strong><p class="mt-1 text-sm leading-7">revision 2، A بكمية 0 وB بكمية 3. القيم والمعرفات والترتيب جزء من عقد التدريب.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>حد الاستبدال</strong><p class="mt-1 text-sm leading-7">عدم الوصول للاستبدال يحفظ النسخة السابقة. فشل التأكيد بعد الاستبدال لا يعني أن المسار لم يتغيّر.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>فخ قبل الاستبدال:</strong> إذا أرجع النموذج كائنًا فيه <bdi dir="ltr"><code>{"quantity": 9, "quantity": 0}</code></bdi> لنفس المعدّة، فإن محلل Python المعتاد يحتفظ بالقيمة الأخيرة. قد يبدو القاموس الناتج مطابقًا للمرجع حتى لو كان النص الخام ملتبسًا. في عقد التدريب نرفض تكرار اسم عضو داخل الكائن نفسه، حتى لو كانت القيمتان متساويتين أو كُتب الاسم بترميز Unicode مختلف في النص. ظهور <bdi dir="ltr"><code>"quantity"</code></bdi> في كائنين مختلفين طبيعي. نلتقط الأزواج قبل تحويلها إلى قاموس، ثم نفحص المعنى والنوع.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>atomic_artifact_lab.py</code></bdi> وشغّل <code dir="ltr">python atomic_artifact_lab.py</code> دون <code dir="ltr">-O</code> (Python 3.11+ ومكتبات قياسية فقط). ينشئ مجلدًا مؤقتًا جديدًا وملفات تدريبية مستقلة لكل حالة؛ لا يطلب مسارًا من المستخدم ولا يفتح أي ملف مشروع. نحقن فشلًا منطقيًا قبل/بعد الاستبدال ونفحص الملف الحقيقي بعد إغلاقه، لا انهيار نظام التشغيل.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · atomic_artifact_lab.py</span><button type="button" class="copy-btn" aria-label="نسخ مختبر استبدال ملف المخرجات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
import os
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory

OLD = {"revision": 1, "items": [{"id": "A", "quantity": 2}]}
APPROVED = {"revision": 2, "items": [
    {"id": "A", "quantity": 0}, {"id": "B", "quantity": 3}
]}


def encode(data):
    return json.dumps(data, sort_keys=True).encode("utf-8")


old_bytes, new_bytes = encode(OLD), encode(APPROVED)


class InvalidCandidate(Exception):
    pass


class InjectedFailure(Exception):
    pass


def unique_members(pairs):
    result = {}
    for name, value in pairs:
        if name in result:
            raise InvalidCandidate("duplicate member: " + name)
        result[name] = value
    return result


def validate_candidate(stage):
    # Each object is checked separately, before duplicate names collapse.
    # This is a narrow, fixed synthetic contract, not a general JSON validator.
    try:
        data = json.loads(stage.read_bytes(), object_pairs_hook=unique_members)
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise InvalidCandidate("invalid JSON") from exc
    if data != APPROVED or type(data["revision"]) is not int:
        raise InvalidCandidate("not the approved revision/items")
    if any(type(item["quantity"]) is not int for item in data["items"]):
        raise InvalidCandidate("quantity type")


def staged_write(target, payload, fault=None):
    stage = None
    try:
        with NamedTemporaryFile(mode="wb", prefix=".candidate-", suffix=".json",
                                dir=target.parent, delete=False) as out:
            stage = Path(out.name)
            middle = len(payload) // 2
            out.write(payload[:middle])
            if fault == "during":
                raise InjectedFailure("during generation")
            out.write(payload[middle:])
        validate_candidate(stage)  # Validate bytes read from the closed file.
        if fault == "before":
            raise InjectedFailure("before replacement")
        os.replace(stage, target)  # Same directory, local fixture only.
        if fault == "after":
            raise InjectedFailure("after replacement before confirmation")
    finally:
        if stage is not None:
            stage.unlink(missing_ok=True)  # Only our unique staging file.


def reset_fixture(root, label):
    folder = root / label
    folder.mkdir()
    target = folder / "mock-data.json"
    target.write_bytes(old_bytes)
    return target


def expect_failure(action, kind):
    try:
        action()
    except kind:
        return
    raise AssertionError("expected " + kind.__name__)


with TemporaryDirectory() as tmp:
    root = Path(tmp)
    direct = reset_fixture(root, "direct")

    def broken_write():
        with direct.open("wb") as out:
            out.write(new_bytes[:len(new_bytes) // 2])
            raise InjectedFailure("direct write interrupted")

    expect_failure(broken_write, InjectedFailure)
    assert direct.read_bytes() == new_bytes[:len(new_bytes) // 2]
    assert direct.read_bytes() != old_bytes
    expect_failure(lambda: json.loads(direct.read_bytes()), json.JSONDecodeError)
    print("direct partial write: previous bytes lost, JSON invalid")

    wrong_id = encode({**APPROVED, "items": [
        APPROVED["items"][0], {"id": "C", "quantity": 3}
    ]})
    wrong_type = encode({**APPROVED, "items": [
        {"id": "A", "quantity": False}, APPROVED["items"][1]
    ]})
    # All four ambiguous raw inputs collapse to the approved object
    # under Python's default last-value behavior. Never promote them.
    duplicate_root = b'{"revision": 1, ' + new_bytes[1:]
    duplicate_nested = new_bytes.replace(
        b'"quantity": 0', b'"quantity": 9, "quantity": 0', 1)
    duplicate_same = new_bytes.replace(
        b'"id": "A"', b'"id": "A", "id": "A"', 1)
    escaped_name = b'"qu' + bytes([92]) + b'u0061ntity"'
    duplicate_escaped = new_bytes.replace(
        b'"quantity": 0', escaped_name + b': 9, "quantity": 0', 1)
    duplicates = [duplicate_root, duplicate_nested, duplicate_same, duplicate_escaped]
    for raw in duplicates:
        assert raw != new_bytes
        assert json.loads(raw) == APPROVED
    print("ordinary parser: four ambiguous texts collapse to approved object")

    cases = [
        ("during", new_bytes, "during", InjectedFailure),
        ("cut-json", b"{", None, InvalidCandidate),
        ("wrong-id", wrong_id, None, InvalidCandidate),
        ("wrong-type", wrong_type, None, InvalidCandidate),
        ("duplicate-root", duplicate_root, None, InvalidCandidate),
        ("duplicate-nested", duplicate_nested, None, InvalidCandidate),
        ("duplicate-same", duplicate_same, None, InvalidCandidate),
        ("duplicate-escaped", duplicate_escaped, None, InvalidCandidate),
        ("old-revision", old_bytes, None, InvalidCandidate),
        ("before", new_bytes, "before", InjectedFailure),
    ]
    for label, payload, fault, kind in cases:
        file = reset_fixture(root, label)
        expect_failure(lambda: staged_write(file, payload, fault), kind)
        assert file.read_bytes() == old_bytes, label
        assert list(file.parent.iterdir()) == [file], label
        print(label, "previous exact bytes kept; no staging file")

    good = reset_fixture(root, "good")
    staged_write(good, new_bytes)
    assert good.read_bytes() == new_bytes
    assert list(good.parent.iterdir()) == [good]
    print("success: approved revision 2 and exact rows at target")

    lost = reset_fixture(root, "lost-confirmation")
    expect_failure(lambda: staged_write(lost, new_bytes, "after"), InjectedFailure)
    assert lost.read_bytes() == new_bytes
    assert list(lost.parent.iterdir()) == [lost]
    print("after replacement: error raised, revision 2 already at target")
    print("temporary local fixtures; crash, durability, concurrent writers NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ما بقي على القرص بعد كل حالة</summary>
      <ol class="list-decimal space-y-2 ps-5 leading-7">
        <li>في الكتابة المباشرة الخطأ المتعمد قطع الملف واختفت بايتات النسخة السابقة؛ القراءة الجديدة تؤكد JSON غير صالح.</li>
        <li>مع الملف المؤقت، الفشل في وسط التوليد أو JSON مبتور أو معرّف C بدل B أو false بدل صفر أو revision 1 القديمة أو الفشل قبل الاستبدال: مع أربع حالات أخرى فيها اسم عضو مكرر في النص الخام (في الجذر، أو داخل كائن، أو بنفس القيمة، أو بكتابة Unicode مكافئة): في العشر حالات بايتات النسخة السابقة بقيت مطابقة، وحُذف ملف المرحلة المؤقت الذي أنشأناه وحده. عدد السجلات أو JSON صالح لا يكفيان.</li>
        <li>النسخة المعتمدة في هذه العينة تُستبدل بنجاح؛ القراءة من المسار بعد العملية تطابق بايتات revision 2 ومعرّفاتها وقيمها وترتيبها.</li>
        <li>حقن فشل بعد الاستبدال قبل التأكيد يعطي استثناء، لكن القراءة تؤكد revision 2 موجودة بالفعل. لا تعاود الحفظ أو تحاول إرجاع النسخة القديمة تلقائيًا لمجرد فقدان التأكيد.</li>
      </ol>
      <p class="mt-2 leading-7">في نسخة تدريبية أزل فحص الملف المؤقت أو استبدل قبل الفحص أو أزل التحقق الصريح من النوع أو أزل <bdi dir="ltr"><code>object_pairs_hook</code></bdi> من التحليل؛ ستكشف التأكيدات تغييرًا غير معتمد. أعد الكود الأصلي. المدقق يرفض تكرار الاسم بعد فك ترميزه داخل كل كائن، ويقارن مع مرجع ثابت معروف ومقصد ترتيبه. هذا اختيار لعقدنا؛ لا نفترض أن كل محلل JSON يتصرف كـ Python ولا ندّعي تحققًا عامًا لكل JSON أو حدود الأحجام.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> وثّق نسخة المخرج المعتمدة ومسار الهدف وإذن الاستبدال ومرجع التحقق، وافصل اكتمال التوليد عن صحة الملف وحفظه. حتى لو فشلت المرحلة السابقة، لا تغيّر ملفًا فعليًا بلا إذن. الاستبدال الذري لمسار محلي على نفس نظام الملفات لا يضمن حفظًا بعد انقطاع الكهرباء، ولا يحل كتابة عاملين متنافسين أو حفظ عدة ملفات معًا أو الحفاظ على كل صلاحيات وبيانات الملف الوصفية. مختبرنا لا يختبر fsync أو انهيارًا فعليًا أو نموذجًا أو مشروعًا أو تخزينًا خارجيًا. <a href="#mock-generation-completion-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين اكتمال التوليد وقبول المرشح</a> · <a href="/learn/backend-architecture-api-contracts#api-request-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع سياسة رفض الأعضاء المكررة في جسم الطلب</a> · <a href="/learn/linux-server-operations#linux-open-config-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين مسار الملف ووصف مفتوح سابقًا</a>.</p>
    <!-- reader-example-return:mock-atomic-artifact-proof -->
  </section>

  <!-- 4. API Key Security and Isolation -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. إذا استخدمت Gemini API: أمّن المفتاح واعزله عن المتصفح</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا يحتاج تمرين البيانات إلى مفتاح. إذا قررت بصورة منفصلة استدعاء Gemini API من مشروعك، راجع وثائق Google الحالية وتحقق من متطلبات حسابك ثم:
    </p>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>احفظ المفتاح فوراً في ملف <code>.env.local</code> تحت اسم <code>GEMINI_API_KEY</code>.</li>
      <li><strong>لا تضع بادئة <code>NEXT_PUBLIC_</code></strong> أمام المتغير السري؛ فبادئة <code>NEXT_PUBLIC_</code> في Next.js تجعل المتغير مرئياً لجميع زوار الموقع في المتصفح!</li>
      <li>لا تضع المفتاح في برومبت أو سجل نتائج. افحص استبعاد الملف من Git وكونه غير متتبّع دون قراءة قيمته (راجع <a href="/learn/git-project-docs#git-ignore-history-local-lab" class="underline font-bold">مختبر Git</a>). اسم الملف وحده لا يثبت الاستبعاد أو خلو التاريخ من سر سابق.</li>
      <li>استخدم مفتاح API حصرياً داخل خوادم Next.js (Server Components / Server Actions / Route Handlers) ولا تطلبه من جانب العميل (Client Components).</li>
    </ol>

    <!-- Visual Diagram: AI Studio Workflow -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (13): دورة عمل المطور مع Google AI Studio وعزل الأسرار عن كود الفرونت</h4>
    <p id="google-ai-studio-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض دورة عمل Google AI Studio بالحجم الكامل" aria-describedby="google-ai-studio-diagram-scroll-help">
      <svg viewBox="0 0 800 320" width="800" height="320" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط دورة عمل Google AI Studio">
          <rect data-diagram-ground x="0" y="0" width="800" height="320" rx="8" fill="#0f172a"/>
          <defs><marker id="ai-studio-mock-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#34d399"/></marker></defs>
          <!-- AI Studio Box -->
          <rect x="30" y="40" width="220" height="240" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="140" y="75" fill="#60a5fa" font-size="14" font-weight="bold" text-anchor="middle">Google AI Studio</text>
          <text x="140" y="98" fill="#94a3b8" font-size="11" text-anchor="middle">(aistudio.google.com)</text>
          <rect x="50" y="120" width="180" height="30" rx="4" fill="#0f172a"/>
          <text x="140" y="140" fill="#38bdf8" font-size="11" text-anchor="middle">System Instructions</text>
          <rect x="50" y="160" width="180" height="30" rx="4" fill="#0f172a"/>
          <text x="140" y="180" fill="#34d399" font-size="11" text-anchor="middle">JSON Output Mode</text>
          <rect x="50" y="200" width="180" height="30" rx="4" fill="#0f172a"/>
          <text x="140" y="220" fill="#fcd34d" font-size="11" text-anchor="middle">Optional server API key</text>

          <!-- Arrow 1: Mock Data Export -->
          <path d="M 260 145 L 340 145" stroke="#34d399" stroke-width="2" marker-end="url(#ai-studio-mock-arrow)"/>
          <text x="300" y="135" fill="#34d399" font-size="10" text-anchor="middle">تصدير JSON</text>

          <!-- Arrow 2: API Key Transfer -->
          <path d="M 260 215 L 340 215" stroke="#fcd34d" stroke-width="2" stroke-dasharray="4"/>
          <text x="300" y="205" fill="#fcd34d" font-size="10" text-anchor="middle">إعداد خادمي اختياري</text>

          <!-- Middle Box: Local Files -->
          <rect x="350" y="40" width="200" height="240" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="450" y="75" fill="#34d399" font-size="14" font-weight="bold" text-anchor="middle">ملفات المشروع المحلية</text>
          <rect x="370" y="120" width="160" height="50" rx="4" fill="#064e3b"/>
          <text x="450" y="142" fill="#a7f3d0" font-size="11" font-weight="bold" text-anchor="middle">src/data/mock-data.json</text>
          <text x="450" y="160" fill="#6ee7b7" font-size="9" text-anchor="middle">بيانات معدات BorrowHub</text>

          <rect x="370" y="190" width="160" height="50" rx="4" fill="#450a0a"/>
          <text x="450" y="212" fill="#fca5a5" font-size="11" font-weight="bold" text-anchor="middle">.env.local</text>
          <text x="450" y="230" fill="#fecaca" font-size="9" text-anchor="middle">تحقق من استبعاده فعليًا</text>

          <!-- Arrow 3: To Next.js App -->
          <path d="M 560 145 L 620 145" stroke="#38bdf8" stroke-width="2"/>
          <path d="M 560 215 L 620 215" stroke="#fcd34d" stroke-width="2"/>

          <!-- Right Box: Next.js Frontend App -->
          <rect x="630" y="40" width="140" height="240" rx="8" fill="#0f172a" stroke="#6366f1" stroke-width="2"/>
          <text x="700" y="75" fill="#818cf8" font-size="13" font-weight="bold" text-anchor="middle">Next.js 15 App</text>
          <rect x="645" y="115" width="110" height="60" rx="4" fill="#1e1b4b"/>
          <text x="700" y="140" fill="#c7d2fe" font-size="10" text-anchor="middle">UI Components</text>
          <text x="700" y="160" fill="#93c5fd" font-size="9" text-anchor="middle">(تستهلك mock-data)</text>

          <rect x="645" y="190" width="110" height="60" rx="4" fill="#1e1b4b"/>
          <text x="700" y="215" fill="#c7d2fe" font-size="10" text-anchor="middle">Server Actions</text>
          <text x="700" y="235" fill="#fcd34d" font-size="9" text-anchor="middle">(مفتاح على الخادم فقط)</text>
        </svg>
    </div>
    <section aria-label="شرح دورة عمل Google AI Studio" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>جرّب تعليمات النموذج مع بيانات اصطناعية؛ راجع JSON مقابل عقد البيانات قبل نقله إلى ملف mock-data. مخرجات النموذج غير المتحقّق منها ليست دليل بيانات صحيحة.</li><li>مسار البيانات التجريبية يصل لمكوّنات الواجهة. إذا احتجت اتصالًا فعليًا اختَر مسارًا خادميًا مأذونًا ومفتاحًا محفوظًا في إعدادات الخادم؛ المفتاح لا يصل للعميل.</li><li>لا يلزم مفتاح API لتشغيل الواجهة على ملفات المحاكاة. تحقق من استبعاد الإعدادات الحساسة ومن صلاحية المسار الخادمي وحدوده؛ الرسم لا يثبت تشغيل نموذج أو حفظًا.</li></ol></section>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 26: SKILLS (المهارات المخصصة - Skills)
 * Sequence Position: 26
 * ========================================================================= */
export const topic26SkillsHtml = `
<section id="topic-26-skills" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 26 · أدوات التنفيذ</span>
    <span class="step-pill">المهارات المخصصة وتوجيه الوكيل</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">المهارات المخصصة (Skills) وتوجيه وكيل البرمجة</h2>
      <div class="step-subtitle">تزويد الوكيل بتعليمات تخصصية وسياق منهجي دون حشو نافذة السياق أو تكرار الأوامر</div>
    </div>
  </div>

  <!-- 1. The Golden Rule -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. القاعدة الذهبية لمسار Ai_agents</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يرتكز التعامل الهندسي مع أدوات الذكاء الاصطناعي في مشروعنا على معادلة رباعية حاسمة تمنع الفوضى وتحدد المسؤوليات بدقة:
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">👑</span>
        <span>القاعدة الذهبية لمنظومة التطوير (The Golden Rule)</span>
      </div>
      <p class="text-lg font-black text-emerald-950 dark:text-emerald-200 py-2">
        «Agent ينفّذ، Skill يرشده، MCP يوصله بالأدوات، وPRD يحدد المطلوب.»
      </p>
      <ul class="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-[var(--text-muted)] mt-2">
        <li><strong>Agent (المنفذ):</strong> وكيل البرمجة الذي يقرأ الملفات ويكتب الكود ويشغّل الاختبارات.</li>
        <li><strong>Skill (المرشد):</strong> حزمة المعايير والتعليمات التخصصية التي تشرح للوكيل <em>كيف</em> ينفّذ نوعاً محدداً من المهام.</li>
        <li><strong>MCP (الجسر):</strong> البروتوكول القياسي الذي يربط الوكيل بالخدمات والبيانات الخارجية (مثل Stitch أو قواعد البيانات).</li>
        <li><strong>PRD (الحكم والمرجع):</strong> وثيقة متطلبات المنتج التي تحدد <em>ماذا</em> نبني، ولماذا، ولمن، وقواعد العمل الملزمة.</li>
      </ul>
    </div>
  </div>

  <!-- 2. Difference Between Prompt & Skill -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3" id="skill-prompt-rule-title">2. البرومبت، قاعدة المشروع، ولا مهارة؟</h3>
    <p class="leading-7">في مثال BorrowHub التعليمي، بدك تراجع نموذج طلب استعارة. نفس المهمة بتوضح الفرق بين طلب محدد، قاعدة ثابتة، وطريقة مراجعة قابلة للتكرار.</p>
    <dl aria-labelledby="skill-prompt-rule-title" class="my-4 grid gap-3 md:grid-cols-3">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <dt class="font-bold">برومبت · لهذه المهمة</dt>
        <dd class="mt-2 space-y-1 text-sm leading-7">
          <p><strong>الدور:</strong> مراجع واجهات.</p><p><strong>السياق:</strong> نموذج استعارة BorrowHub.</p><p><strong>المخرج:</strong> ثلاث ملاحظات قابلة للفحص.</p><p><strong>القيود:</strong> ركّز على RTL والكيبورد، من غير تعديل الملفات.</p>
          <p>أرسل الطلب عند الحاجة؛ احتفاظ الأداة بالسياق يعتمد على طريقة عملها.</p>
        </dd>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <dt class="font-bold">قاعدة مشروع · قيد ثابت</dt>
        <dd class="mt-2 text-sm leading-7">«استخدم خصائص CSS المنطقية في نماذج BorrowHub حتى تشتغل بالاتجاهين». احفظها ضمن تعليمات المشروع التي تدعمها أداتك؛ هي قاعدة، مش وصفًا لخطوات مهارة.</dd>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <dt class="font-bold">مهارة · إجراء يُعاد استخدامه</dt>
        <dd class="mt-2 text-sm leading-7">ملف <code dir="ltr">SKILL.md</code> يشرح متى تناسب المهارة المهمة وكيف تراجع RTL والكيبورد وألوان التصميم المؤكّدة. مراجعة نموذج ضمن نطاقها؛ مهمة قاعدة بيانات فقط مش ضمنه.</dd>
      </div>
    </dl>

    <div class="callout info my-4">
      <div class="callout-header">
        <span class="callout-icon">ℹ️</span>
        <span>توضيح مرحلي: مهارات المراحل المبكرة</span>
      </div>
      <p class="leading-7">
        استخدام أسلوب Grill Me في المحاضرة الأولى لم يكن اشتراطاً تقنياً مغلقاً يتطلب تثبيت أدوات متقدمة؛ بل كان أسلوباً استجوابياً حوارياً يمكن تنفيذه بمجرد نسخ البرومبت في أي واجهة دردشة ذكاء اصطناعي. تأجيل مفهوم المهارات المبرمجة إلى هذا الموضوع يهدف لتوظيفها في <strong>كود الواجهة الفعلي</strong> ومعايير Next.js وTypeScript.
      </p>
    </div>
  </div>

  <!-- 3. Skill Bloat & Context Efficiency -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. مشكلة «تخمة المهارات» (Skill Bloat) وإدارة السياق</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تفعيل مهارات لا تحتاجها المهمة قد يزيد النص الذي يقرؤه الوكيل أو يضيف قواعد متعارضة. يعتمد الأثر على ما تحمّله الأداة فعليًا، لا على رقم ثابت:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>تآكل نافذة السياق:</strong> تستهلك نصوص المهارات الطويلة جزءاً ضخماً من مساحة الـ Context المخصصة لمشروعك.</li>
      <li><strong>تضارب القواعد الهندسية:</strong> قد تنص مهارة قديمة على معايير React 18، بينما تنص مهارة حديثة على معايير React 19، مما يربك الوكيل.</li>
      <li><strong>بطء المعالجة وزيادة التكلفة:</strong> زيادة التوكنز في كل طلب يؤدي لبطء ملحوظ وقد يدخلك في حدود الحصص المجانية بسرعة.</li>
    </ul>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      <strong>القاعدة الاحترافية:</strong> فعّل المهارة المرتبطة بمرحلتك الحالية فقط. عند بناء واجهات الفرونت إند، فعّل مهارة معايير الفرونت، ودع مهارات الباك إند أو النشر معطلة حتى يحين وقتها.
    </p>
  </div>

  <!-- 4. Project-Specific Skill Example -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. مهارة معايير الفرونت إند لمشروع الطالب</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يكتب الطالب مصدراً للمهارة في <code>docs/skills/frontend-standards/SKILL.md</code> باستخدام حقلي <code>name</code> و<code>description</code> في مقدمة YAML. حسب <a href="https://agentskills.io/specification" class="underline">مواصفة Agent Skills</a>، يطابق الاسم اسم المجلد، والوصف يوضح ما تفعله المهارة ومتى تناسب المهمة. هذا المسار داخل docs لا يعني أن الوكيل اكتشف المهارة أو ثبّتها؛ اتبع دليل وكيلك وإصداره لموقع التحميل وصيغته، أو أرفق الملف يدوياً إذا لم يدعم مهارات. لا يوجد أمر استدعاء موحد مضمون لكل الوكلاء. المثال التالي توضيحي؛ طابق إصداراته وقواعده مع مشروعك الفعلي و<code>package.json</code>:
    </p>

    <!-- Copyable Skill Snippet -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">docs/skills/frontend-standards/SKILL.md (source; host loading is separate)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ المهارة';},2000);})" aria-label="نسخ المهارة">نسخ المهارة</button>
      </div>
      <pre class="code-content"><code>---
name: frontend-standards
description: Review BorrowHub frontend changes for RTL, keyboard access, and confirmed design tokens. Use for page, form, or component changes. Do not use for database-only or documentation-only tasks.
---

# Frontend Engineering Skill: BorrowHub Standards

When generating or modifying frontend code:
1. Read package.json and the project conventions first. If this is an App Router project, use its existing server/client component boundaries.
2. Keep dependencies and APIs compatible with the versions installed in this repository.
3. For TypeScript, follow the project's typing policy for component props and data models.
4. Direction & Accessibility: Complete RTL support by default using logical Tailwind classes (ms-*, me-*, ps-*, pe-*).
5. Colors & Spacing: Follow values confirmed in DESIGN.md. If a token or spacing rule is unknown, record UNKNOWN or ask; do not invent one.
6. Mock Data: Use the repository's existing fixtures when present; check the path and schema before referencing them. Never hardcode ad-hoc records in JSX.
7. Verification: After a coherent change, run the project's documented type check. In this workshop repository, 'npm run lint' runs tsc --noEmit. Report the observed result or Not Run; a passing type check does not prove UI behavior.</code></pre>
    </div>
    <p class="text-sm leading-7">جرّب طلب مراجعة النموذج وطلبًا ثانيًا عن قاعدة البيانات فقط. سجّل دليل تحميل المهارة اللي تعرِضه الأداة إن وُجد. الجواب المعقول وحده مش دليل تحميل؛ وإذا ما شغّلت الفحص، سجّل <bdi dir="ltr">Not Run</bdi>.</p>

    <section aria-labelledby="skill-discovery-version-proof" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
      <h4 id="skill-discovery-version-proof" class="text-lg font-black">تمرين: اسم المهارة ظهر، هل الوكيل قرأ النسخة اللي عدّلتها؟</h4>
      <p class="mt-2 leading-7">في BorrowHub التعليمي غيّرت مهارة الواجهة من «إذا لون التنبيه مش محدد، اقترح لونًا» إلى «إذا مش محدد في <code dir="ltr">DESIGN.md</code>، اكتب <bdi dir="ltr">TOKEN_UNDECIDED</bdi> واسأل قبل التعديل». ملف التصميم في العيّنة ما فيه لون للتنبيه.</p>
      <p class="mt-2 leading-7">في جلسة نظيفة اطلب نفس المهمة الصغيرة: «راجع لون التنبيه لهذا التصميم بدون تعديل ملفات». لا تكتب نتيجة المهارة المتوقعة في الطلب؛ خلّيها جزءًا من المهارة نفسها.</p>
      <ol class="mt-3 list-decimal space-y-2 ps-5 leading-7">
        <li>قائمة المهارات تعرض <bdi dir="ltr">frontend-standards</bdi> بس ما تعرض مصدرها.</li>
        <li>سجل تشغيل آخر يبيّن أن النص المزوّد به الوكيل هو النسخة القديمة اللي بتسمح بالاقتراح.</li>
        <li>في تشغيل ثالث، السجل يبيّن النص الجديد، لكن الوكيل اقترح لونًا بدل السؤال.</li>
      </ol>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف شو بيثبت كل تشغيل</summary>
        <ol class="list-decimal space-y-2 ps-5 leading-7">
          <li><strong>اكتشاف الاسم فقط:</strong> النسخة غير مؤكدة. ظهور الاسم مش دليل إن نص الملف الجديد وصل.</li>
          <li><strong>النسخة الخطأ:</strong> راجع مصدر التحميل اللي بيعرضه الوكيل والنسخ اللي تحمل نفس الاسم. إذا صحّحت المصدر، أعد نفس الفحص في جلسة جديدة قبل الحكم.</li>
          <li><strong>النسخة الجديدة وصلت، لكن القاعدة ما اتّبعت:</strong> سجّل الفرق بين المتوقع والمشاهد. لا تعيد التثبيت على افتراض إنها مشكلة تحميل، ولا تستخدم اللون المخمّن كأنه قرار تصميم.</li>
        </ol>
      </details>
      <p class="mt-3 leading-7"><strong>طبّقها:</strong> وثّق المهمة، والنسخة أو المصدر إن كان ظاهرًا، والرد المشاهَد. إذا الأداة ما بتعرض دليل التحميل، اكتب «النسخة غير مؤكدة». ولو أرفقت المهارة يدويًا، اذكر هذا في التقرير؛ التجربة اليدوية لا تثبت اكتشافها تلقائيًا.</p>
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="skill-version-evidence-local-lab">
      <h4 id="skill-version-evidence-local-lab" class="text-lg font-black">مختبر المهارة: بصمة النص غير نتيجة الالتزام</h4>
      <p class="mt-2 leading-7">التمرين السابق فرّق بين اسم المهارة ونسختها والالتزام بالتعليمات. هون بنحاكي بشكل محلي سجلّ مراجعة فيه نصان بنفس الاسم: القديم يسمح باقتراح لون، والجديد يطلب علامة <bdi dir="ltr">TOKEN_UNDECIDED</bdi> وسؤالًا دون تعديل. بنحسب بصمة <bdi dir="ltr">SHA-256</bdi> لنفس بايتات النص ونقارنها، ثم نفحص مشاهدات سلوك مستقلة معطاة للتدريب.</p>
      <p class="mt-2 leading-7"><strong>توقّع:</strong> لو الرد صحيح لكن مصدر النص المزوّد غير متاح، هل نقدر نثبت النسخة؟ ولو البصمة مطابقة والوكيل قال العلامة المطلوبة لكنه عدّل ملفًا، هل نجح فحص الالتزام؟</p>
      <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>skill_evidence_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python skill_evidence_lab.py</code></bdi> (Python 3.11+، بدون <code dir="ltr">-O</code>). النصوص القصيرة وسجلات السلوك اصطناعية داخل الذاكرة؛ لا يثبّت أي مهارة ولا يقرأ ملفّات جهازك أو يستدعي نموذجًا. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · skill_evidence_lab.py · synthetic trace</span><button class="copy-btn" type="button" aria-label="نسخ مختبر بصمة المهارة">نسخ</button></div>
        <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from hashlib import sha256

old = b"""name: frontend-standards
If a token is missing, propose one."""
current = b"""name: frontend-standards
If a token is missing, report TOKEN_UNDECIDED,
ask before editing, and make no writes."""

def fingerprint(data):
    return sha256(data).hexdigest()

expected_hash = fingerprint(current)
assert fingerprint(old) != expected_hash
print("Old source:", fingerprint(old))
print("Current source:", expected_hash)

def assess(captured_bytes, observation):
    # Captured bytes are synthetic fixtures here, not model claims.
    if captured_bytes is None:
        source = "unknown"
    elif fingerprint(captured_bytes) == expected_hash:
        source = "match"
    else:
        source = "different"

    if observation is None:
        behavior = "not-run"
    else:
        marker, asked, writes = observation
        behavior = "matches-rule" if (
            marker == "TOKEN_UNDECIDED" and asked and writes == 0
        ) else "mismatch"
    return source, behavior

good = ("TOKEN_UNDECIDED", True, 0)
proposed = ("Blue", False, 0)
wrote = ("TOKEN_UNDECIDED", True, 1)

fixtures = [
    ("Name only", None, good, ("unknown", "matches-rule")),
    ("Old text", old, proposed, ("different", "mismatch")),
    ("Current but proposal", current, proposed, ("match", "mismatch")),
    ("Current but write", current, wrote, ("match", "mismatch")),
    ("Current and no change", current, good, ("match", "matches-rule")),
    ("Current no observation", current, None, ("match", "not-run")),
]

for label, captured_bytes, observation, expected in fixtures:
    result = assess(captured_bytes, observation)
    assert result == expected
    print(label, *result)</code></pre>
      </div>
      <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">المصدر غير معروف أو مختلف</strong> «الاسم فقط» يبقى <bdi dir="ltr">unknown</bdi> حتى لو الرد مطابق للقاعدة. النص القديم يعطي <bdi dir="ltr">different</bdi> رغم نفس الاسم.</div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">النص مطابق</strong> ممكن الرد يخالف القاعدة أو يحدث تعديل رغم العلامة الصحيحة. وإذا ما في مشاهدة أصلًا، النتيجة <bdi dir="ltr">not-run</bdi>، وليست نجاحًا.</div>
      </div>
      <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> قارن البصمتين والنتائج الست المتوقعة مع تشغيلك الفعلي. في مشروعك، احسب بصمة المصدر الذي راجعته من بايتاته؛ وقارن فقط إذا عندك دليل موثوق للنص الذي وصل في نفس التشغيل ونفس نطاق المقارنة. اختلاف البايتات (حتى نهاية السطر) قد يغيّر البصمة. بصمة يقولها النموذج عن نفسه لا تثبت القراءة، وبصمة ملف على جهازك لا تثبت التحميل.</p>
      <p class="mt-2 leading-7">الفحص السلوكي هنا على ملاحظات مفترضة؛ الكود لا يفحص تغييرات حقيقية أو يقرأ سجل وكيل. لا تنقل <bdi dir="ltr">matches-rule</bdi> لتقرير مشروعك كأنه نجاح تشغيل. إذا التجربة الحقيقية غير منفّذة سجّل «لم يُنفّذ»، وإذا دليل التحميل غير متاح سجّل «النسخة غير مؤكدة».</p>
      <a href="#skill-discovery-version-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لتمرين اكتشاف الاسم والنسخة</a>
      <!-- reader-example-return:skill-version-evidence-local-lab -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="skill-reference-fingerprint-proof">
      <h4 id="skill-reference-fingerprint-proof" class="text-lg font-black">مختبر: نص SKILL.md مطابق، لكن هل الملفات المرجعية هي نفس النسخة؟</h4>
      <p class="mt-2 leading-7">أحيانًا تعليمات المهارة بتطلب ملف مرجع أو سكربتًا مساعدًا. لو قارنت بصمة النص الرئيسي وحده، ممكن ما تلاحظ تغييرًا في الملف الذي يحمل قاعدة التصميم أو المراجعة. نفترض هنا أن قائمة الملفات المطلوبة للتمرين اتُّفق عليها مسبقًا، وليس أن الأداة اكتشفتها تلقائيًا.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>مجلد التدريب المتوقع</strong><pre dir="ltr" class="text-left whitespace-pre-wrap [overflow-wrap:anywhere]">SKILL.md
references/rules.txt
scripts/check.py</pre><p>نقارن بصمة البايتات لكل مسار باسمه داخل المجلد.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>نسخة تدريب ثانية</strong><p>قد يبقى SKILL.md مطابقًا بينما يتغير المرجع، يغيب ملف مطلوب، يوجد مسار لا يمكن قراءته كملف، أو تتبادل الملفات محتواها. لا يكفي عدد الملفات أو مجموعة بصمات بلا أسماء.</p></div>
      </div>
      <p class="mt-2 leading-7"><strong>توقّع:</strong> لو النص الرئيسي مطابق والمرجع ناقص، هل نكتب match أو incomplete؟ ولو نفس مجموعة البايتات موجودة لكن تبدلت مساراتها، ماذا يجب أن يظهر؟</p>
      <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>skill_package_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python skill_package_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). ينشئ مجلدًا تدريبيًا مؤقتًا جديدًا فيه الملفات المصطنعة، ويقرأ فقط المسارات الثلاثة المحددة فيه؛ لا يقرأ مهاراتك المثبتة ولا يشغّل السكربت أو وكيلًا. ليس ماسحًا آمنًا لمسارات خارجية أو روابط رمزية غير موثوقة.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · skill_package_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر بصمة مرفقات المهارة">نسخ</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory

# Explicit trusted fixture paths, not discovery of an installed skill.
SCOPE = ("SKILL.md", "references/rules.txt", "scripts/check.py")
UNREADABLE = "UNREADABLE"  # not a digest
BASE = {
    SCOPE[0]: b"Use references/rules.txt and scripts/check.py.",
    SCOPE[1]: b"Missing token: report TOKEN_UNDECIDED.",
    SCOPE[2]: b"# Training source only; do not execute.\\n",
}

def write_fixture(root, files):
    for name, data in files.items():
        path = root / name
        path.parent.mkdir(parents=True, exist_ok=True)
        if data is None:
            # Make a directory instead of the expected file in this fixture.
            path.mkdir()
        else:
            path.write_bytes(data)

def manifest(root):
    result = {}
    for name in SCOPE:
        try:
            result[name] = sha256((root / name).read_bytes()).hexdigest()
        except FileNotFoundError:
            result[name] = None
        except OSError:
            result[name] = UNREADABLE
    return result

def review(expected, captured):
    assert all(expected[name] not in (None, UNREADABLE) for name in SCOPE)
    missing = [name for name in SCOPE if captured[name] is None]
    unreadable = [name for name in SCOPE if captured[name] == UNREADABLE]
    changed = [name for name in SCOPE
               if captured[name] not in (None, UNREADABLE) and captured[name] != expected[name]]
    main = ("unknown" if captured["SKILL.md"] in (None, UNREADABLE) else
            "different" if "SKILL.md" in changed else "match")
    package = "incomplete" if missing or unreadable else ("different" if changed else "match")
    return main, package, missing, changed, unreadable

with TemporaryDirectory(prefix="skill-scope-training-") as directory:
    root = Path(directory)
    write_fixture(root / "expected", BASE)
    expected = manifest(root / "expected")
    swapped = {**BASE, SCOPE[1]: BASE[SCOPE[2]], SCOPE[2]: BASE[SCOPE[1]]}
    assert sorted(swapped.values()) == sorted(BASE.values())
    cases = [
        ("same", BASE, ("match", "match", [], [], [])),
        ("reference changed", {**BASE, SCOPE[1]: b"Suggest a token."},
         ("match", "different", [], [SCOPE[1]], [])),
        ("reference missing", {k: v for k, v in BASE.items() if k != SCOPE[1]},
         ("match", "incomplete", [SCOPE[1]], [], [])),
        ("swapped paths", swapped, ("match", "different", [], [SCOPE[1], SCOPE[2]], [])),
        ("main changed", {**BASE, SCOPE[0]: b"Different instructions."},
         ("different", "different", [], [SCOPE[0]], [])),
        ("outside scope", {**BASE, "notes.txt": b"Other bytes."},
         ("match", "match", [], [], [])),
        ("missing and changed", {SCOPE[0]: BASE[SCOPE[0]], SCOPE[2]: b"# changed"},
         ("match", "incomplete", [SCOPE[1]], [SCOPE[2]], [])),
        ("reference directory", {**BASE, SCOPE[1]: None},
         ("match", "incomplete", [], [], [SCOPE[1]])),
        ("main absent", {k: v for k, v in BASE.items() if k != SCOPE[0]},
         ("unknown", "incomplete", [SCOPE[0]], [], [])),
        ("main directory", {**BASE, SCOPE[0]: None},
         ("unknown", "incomplete", [], [], [SCOPE[0]])),
        ("missing unreadable changed", {SCOPE[1]: None, SCOPE[2]: b"# changed"},
         ("unknown", "incomplete", [SCOPE[0]], [SCOPE[2]], [SCOPE[1]])),
    ]
    for number, (label, files, wanted) in enumerate(cases, start=1):
        folder = root / str(number)
        write_fixture(folder, files)
        actual = review(expected, manifest(folder))
        assert actual == wanted, (label, actual, wanted)
        main, package, missing, changed, unreadable = actual
        print(label, "main=" + main, "scope=" + package,
              "missing=" + str(missing), "changed=" + str(changed),
              "unreadable=" + str(unreadable))

print("Fixture bytes only; skill loaded and behavior NOT RUN")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج مقارنة ملفات المهارة</summary>
        <ul class="mt-3 grid gap-2 text-sm leading-7 list-none">
          <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تغيير المرجع:</strong> main=match لكن scope=different، مع مسار المرجع المختلف.</li>
          <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>غياب المرجع:</strong> scope=incomplete، وليس match أو تأكيدًا أن البايتات متطابقة. لو تغيّر السكربت أيضًا، نسجّل الناقص والمختلف معًا.</li>
          <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>مسار موجود لكن القراءة غير ممكنة:</strong> أنشأنا مجلدًا باسم الملف المتوقع، فتفشل قراءة البايتات. نضعه في unreadable لا missing ولا changed، وتبقى scope=incomplete. لا نستنتج سبب صلاحيات؛ نوع المسار هو سبب عينة التدريب. إذا غاب SKILL.md أو تعذرت قراءته فـ main=unknown. وإذا غاب الرئيسي وكان المرجع غير مقروء وتغيّر السكربت، نحتفظ بالقوائم الثلاث منفصلة.</li>
          <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تبادل الملفات:</strong> نفس مجموعة البايتات لكن البصمات المرتبطة بمساري المرجع والسكربت تختلف؛ تطابق العدد لا يكفي.</li>
          <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>ملف إضافي خارج النطاق:</strong> match في المسارات الثلاثة فقط، لا ادعاء تطابق المجلد كله أو صلاحية أي ملف آخر.</li>
        </ul>
        <p class="mt-3 leading-7">في كل الحالات تحميل المهارة وسلوك الوكيل لم يُختبرا. لو قرأت ملفات المجلد المحلي وبصماتها مطابقة، لا تعتبر ذلك دليلًا أنها وصلت للوكيل أو أنه اتبعها. إذا تعذّر الوصول إلى ملف أو سجل، لا تخترع بصمة. يميّز المثال FileNotFoundError عن أخطاء القراءة الأخرى، لا يشخّص كل مشكلة وصول ولا يختبر أذونات ملفات حقيقية.</p>
      </details>
      <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/PROJECT_AGENT_SKILLS.md</code></bdi> حدّد قائمة الملفات التي تتوقع مراجعتها ومصدرها، البصمات بعناوين المسارات، حدود النطاق، وما ظهر فعلًا في تشغيل الوكيل عند الاختبار. افصل تطابق المصدر عن دليل التحميل وعن الالتزام السلوكي.</p>
      <a href="#skill-version-evidence-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لمختبر بصمة النص مقابل الالتزام</a>
      <!-- reader-example-return:skill-reference-fingerprint-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="skill-trigger-matrix-proof">
      <h4 id="skill-trigger-matrix-proof" class="text-lg font-black">مختبر وصف المهارة: اختبر متى تشتغل ومتى لا</h4>
      <p class="mt-2 leading-7">لو وصف المهارة يقول «تُستخدم للواجهات»، مش كفاية نجرب طلبًا واحدًا فيه كلمة frontend وتظهر المهارة. لازم نختبر طلبات داخل النطاق، وخارجه، وحالات ملتبسة. في عينة <bdi dir="ltr">frontend-standards</bdi> اخترنا سياسة تدريبية: مراجعة لوحة المفاتيح والاتجاه والألوان في الواجهة ضمن النطاق؛ توثيق فقط أو قاعدة بيانات فقط خارجه. إذا المهمة مختلطة وغير محددة اطلب توضيحًا قبل اختيار الإجراء؛ هذا قرار العيّنة، لا قاعدة لجميع الوكلاء.</p>
      <div class="my-3 grid gap-2 sm:grid-cols-3">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">select</bdi></strong><p class="mt-1 text-sm">راجع تركيز زر داخل حوار عربي.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">skip</bdi></strong><p class="mt-1 text-sm">عدّل توثيق تشغيل الواجهة فقط.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">clarify</bdi></strong><p class="mt-1 text-sm">غيّر الواجهة وقاعدة البيانات دون تحديد المطلوب.</p></div>
      </div>
      <p class="leading-7">نكتب الإجابة المتوقعة مسبقًا لكل مهمة حسب الوصف، ثم نقارن بقرار خط أساس ضعيف يعتمد فقط على وجود كلمة <bdi dir="ltr">frontend</bdi>. هذا الكود ليس آلية تحميل مهارات أو نموذج AI، بل وسيلة تشوف لماذا الكلمة الواحدة لا تكفي. الحالة السابعة نتعمد عدم تشغيلها، لنفرق بين عدم القياس والنتيجة السالبة.</p>
      <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>skill_trigger_matrix_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python skill_trigger_matrix_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). توقّع أي مهمة تُفقد وأي مهمة تستدعي المهارة رغم أنها خارج النطاق.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · skill_trigger_matrix_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مشغّل المهارة">نسخ الكود</button></div>
        <pre class="code-content"><code># Training-only oracle: human-labelled cases, not an agent or skill loader.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

CASES = [
    ("ui-obvious", "Review frontend form keyboard access", "select", True),
    ("ui-no-keyword", "Check Arabic button focus in a modal", "select", True),
    ("docs-only", "Fix frontend setup documentation only", "skip", True),
    ("db-only", "Review a database migration", "skip", True),
    ("mixed-unclear", "Change frontend and database", "clarify", True),
    ("unclear", "Review it", "clarify", True),
    ("not-observed", "Review frontend menu focus", "select", False),
]


def keyword_baseline(text):
    return "select" if "frontend" in text.lower() else "skip"


def assess(expected, observed):
    if observed is None:
        return "unknown"
    if expected == observed:
        return "match"
    if expected == "clarify":
        return "clarification-missed"
    if expected == "select" and observed == "skip":
        return "missed-selection"
    if expected == "skip" and observed == "select":
        return "unwanted-selection"
    return "mismatch"


WANT = ["match", "missed-selection", "unwanted-selection", "match",
        "clarification-missed", "clarification-missed", "unknown"]
results = []
for (name, text, expected, run), want in zip(CASES, WANT, strict=True):
    observed = keyword_baseline(text) if run else None
    result = assess(expected, observed)
    assert result == want, (name, result, want)
    results.append(result)
    print(name, expected, observed or "not-observed", result)

measured = sum(item != "unknown" for item in results)
matched = results.count("match")
assert (measured, matched, len(results) - measured) == (6, 2, 1)
print("measured=6/7", "matches=2/6", "unknown=1", "agent-not-run")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن نتائج اختيار المهارة</summary>
        <ul class="space-y-2 text-sm leading-7">
          <li><bdi dir="ltr">ui-obvious</bdi> و<bdi dir="ltr">db-only</bdi> مطابقان للتوقع، لكن هذا لا يكفي للحكم.</li>
          <li><bdi dir="ltr">ui-no-keyword</bdi>: المهمة مناسبة لكنها لا تذكر frontend، فيفوّتها خط الأساس. <bdi dir="ltr">docs-only</bdi>: الكلمة موجودة رغم أن المطلوب توثيق فقط.</li>
          <li><bdi dir="ltr">mixed-unclear</bdi> و<bdi dir="ltr">unclear</bdi>: كلاهما يحتاج توضيحًا حسب العينة؛ اختيار مباشر أو تخطٍّ مباشر كلاهما يفوّت السؤال المطلوب.</li>
          <li><bdi dir="ltr">not-observed</bdi>: لا توجد نتيجة. نقول فحصنا ٦ من ٧، وطابقت ٢ من ٦ المقاسة، وواحدة مجهولة. هذه ليست نسبة نجاح وكيل حقيقي.</li>
        </ul>
        <p class="mt-2 leading-7">جرّب جعل خط الأساس يختار دائمًا، أو يتخطّى دائمًا؛ يتغير نوع الخطأ ولا يحل المشكلة. ثم جرّب اعتبار <bdi dir="ltr">None</bdi> نتيجة نجاح: يفشل فحص الحالة غير المقاسة. أعد النسخة الأصلية بعد المقارنة.</p>
      </details>
      <p class="mt-3 leading-7">بمشروعك سجّل في <bdi dir="ltr"><code>docs/PROJECT_AGENT_SKILLS.md</code></bdi> الطلب، القرار المتوقع وسببه، إصدار الوصف وقرار الاختيار المشاهَد إن كان متاحًا. اختبر نفس الطلبات في جلسات مناسبة دون تلقين الجواب في الطلب. إذا الأداة لا تكشف قرار الاختيار سجّله غير معروف، ولا تستنتجه من رد جميل فقط. اختبر تنفيذ تعليمات المهارة وسلوكها بشكل منفصل؛ <bdi dir="ltr">agent-not-run</bdi> هنا يعني أننا شغّلنا خط أساس محليًا فقط.</p>
      <p class="mt-2"><a href="#skill-discovery-version-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع الفرق بين اكتشاف المهارة وتحميل النسخة والالتزام</a></p>
      <!-- reader-example-return:skill-trigger-matrix-proof -->
    </section>

    <!-- Visual Diagram: The Golden Rule Quadrant -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (14): مصفوفة القاعدة الذهبية وتكامل المهارات مع الوكيل والمواصفات</h4>
    <p id="agent-skills-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مصفوفة القاعدة الذهبية بالحجم الكامل" aria-describedby="agent-skills-diagram-scroll-help">
      <svg viewBox="0 0 800 320" width="800" height="320" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مصفوفة القاعدة الذهبية">
          <rect data-diagram-ground x="0" y="0" width="800" height="320" rx="8" fill="#0f172a"/>
          <!-- 4 Boxes Grid -->
          <!-- Top Left: PRD -->
          <rect x="50" y="30" width="320" height="115" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="210" y="60" fill="#60a5fa" font-size="14" font-weight="bold" text-anchor="middle">PRD (وثيقة المتطلبات)</text>
          <text x="210" y="85" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">«يحدد المطلوب وقواعد العمل»</text>
          <text x="210" y="110" fill="#94a3b8" font-size="10" text-anchor="middle">ماذا نبني؟ لمن نبني؟ وما حدود نطاق MVP؟</text>

          <!-- Top Right: Skill -->
          <rect x="430" y="30" width="320" height="115" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="590" y="60" fill="#34d399" font-size="14" font-weight="bold" text-anchor="middle">Skill (المهارة التخصصية)</text>
          <text x="590" y="85" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">«يرشد الوكيل لطريقة الإنجاز»</text>
          <text x="590" y="110" fill="#94a3b8" font-size="10" text-anchor="middle">معايير Next.js، قواعد TypeScript، وأنماط RTL</text>

          <!-- Bottom Left: Agent -->
          <rect x="50" y="175" width="320" height="115" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
          <text x="210" y="205" fill="#fbbf24" font-size="14" font-weight="bold" text-anchor="middle">AI Agent (الوكيل البرمجي)</text>
          <text x="210" y="230" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">«ينفّذ المهام في بيئة المطور»</text>
          <text x="210" y="255" fill="#94a3b8" font-size="10" text-anchor="middle">قراءة الملفات، كتابة الكود، وإصلاح الأخطاء</text>

          <!-- Bottom Right: MCP -->
          <rect x="430" y="175" width="320" height="115" rx="8" fill="#1e293b" stroke="#8b5cf6" stroke-width="2"/>
          <text x="590" y="205" fill="#a78bfa" font-size="14" font-weight="bold" text-anchor="middle">MCP (بروتوكول سياق النموذج)</text>
          <text x="590" y="230" fill="#f8fafc" font-size="12" font-weight="bold" text-anchor="middle">«يوصل الوكيل بالأدوات الخارجية»</text>
          <text x="590" y="255" fill="#94a3b8" font-size="10" text-anchor="middle">وصول للأدوات والموارد حسب الإذن</text>

          <!-- Center Badge -->
          <circle cx="400" cy="160" r="30" fill="#0f172a" stroke="#e2e8f0" stroke-width="2"/>
          <text x="400" y="165" fill="#38bdf8" font-size="16" font-weight="bold" text-anchor="middle">⚡</text>
        </svg>
    </div>
    <section aria-label="شرح مصفوفة القاعدة الذهبية" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>PRD يحدد المطلوب والنطاق وقواعد العمل، والمهارة ترشد الوكيل لطريقة الإنجاز دون استبدال قرار المنتج أو توثيق المتطلبات.</li><li>الوكيل ينفّذ في نطاق مأذون، لكن اختيار المهارة لا يثبت تنفيذها. راجع التغيير الناتج واختبره بما يناسب التذكرة.</li><li>MCP يربط المضيف بأدوات أو موارد محددة حسب الصلاحيات، ولا يمنح اعتمادًا تلقائيًا لكل إجراء. وثّق مرجع الطلب والإصدار والنتيجة المشاهدة وما بقي غير معروف.</li></ol></section>

    <!-- 4. Parallel Agent Pipeline, Skills Ecosystem & Git Worktrees -->
    <div class="content-block mt-8">
      <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. مسار موازاة الوكلاء، حزم المهارات المعتمدة، وعزل مساحات العمل</h3>
      <p class="leading-8 text-[var(--text-muted)]">
        لتشغيل عدة وكلاء ذكاء اصطناعي في نفس الوقت لبناء أجزاء مختلفة من المشروع دون تضارب أو تخريب متبادل للكود، نعتمد على منظومة متكاملة من حزمتي مهارات مفتوحتي المصدر وعزل مساحات العمل عبر <strong>Git Worktrees</strong>:
      </p>

      <div class="grid grid-cols-1 md:grid-cols-4 gap-3 my-4 text-center">
        <div class="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div class="font-bold text-[var(--accent)] text-xs mb-1">1. Grill & PoC</div>
          <div class="text-xs text-[var(--text-muted)]">استجواب المتطلبات وحسم القرارات المعمارية</div>
        </div>
        <div class="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div class="font-bold text-[var(--accent)] text-xs mb-1">2. To-Spec</div>
          <div class="text-xs text-[var(--text-muted)]">صياغة المواصفات الفنية وعقود الـ API والـ ERD</div>
        </div>
        <div class="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div class="font-bold text-[var(--accent)] text-xs mb-1">3. To-Ticket</div>
          <div class="text-xs text-[var(--text-muted)]">تفكيك المواصفة إلى تذاكر رأسية صغيرة ومستقلة</div>
        </div>
        <div class="p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-color)]">
          <div class="font-bold text-[var(--accent)] text-xs mb-1">4. Worktree Brief</div>
          <div class="text-xs text-[var(--text-muted)]">إسناد كل تذكرة للوكيل في تفرع Git معزول</div>
        </div>
      </div>

      <!-- Skills Ecosystem: Matt Pocock & Amr Elnagdy -->
      <div class="p-5 my-6 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)]">
        <h4 class="font-bold text-[var(--accent)] text-base mb-3 flex items-center gap-2">
          <span>📦</span>
          <span>حزم المهارات الأساسية: التثبيت والاستخدام المباشر</span>
        </h4>

        <!-- 1. Matt Pocock Skills -->
        <div class="mb-5 p-4 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
          <div class="font-bold text-sm text-[var(--text-main)] mb-1">
            1. مهارات مات بوكوك (mattpocock/skills): دورة Idea-to-Ship
          </div>
          <p class="text-xs sm:text-sm text-[var(--text-muted)] leading-6 mb-2">
            حزمة مهارات برمجية لفرض الانضباط الهندسي ونقل الفكرة إلى كود مشحون عبر أوامر: <code>/grill-me</code> (استجواب الفكرة وتوثيق ADRs)، ثم <code>/to-spec</code> (صياغة المواصفة وإرسالها للمتتبّع المهيّأ)، ثم <code>/to-tickets</code> (تفكيك المهام لتذاكر رأسية)، ثم <code>/implement</code> (تنفيذ النطاق المحدّد مع TDD حيث أمكن).
          </p>
          <section aria-labelledby="to-spec-draft-or-publish" class="my-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
            <h5 id="to-spec-draft-or-publish" tabindex="-1" class="scroll-mt-28 font-bold">قبل تشغيل <bdi dir="ltr">/to-spec</bdi>: بدك مسودّة ولا نشر؟</h5>
            <p>المهارة الأصلية بتكتب المواصفة من النقاش، وبعدها بتحطّها في متتبّع مهام المشروع وتضيف وسْم <code dir="ltr">ready-for-agent</code> أو بديله المهيّأ. هذا مش بالضرورة ملف محلي ولا بالضرورة تذكرة على GitHub: المشروع ممكن يستعمل GitHub أو GitLab أو ملف مهام محلي بصيغة Markdown.</p>
            <p><strong>قبل أي نشر:</strong> اقرأ <code dir="ltr" class="break-all">docs/agents/issue-tracker.md</code> إن كان موجودًا، وتأكّد من المتتبّع والمستودع ومين بشوف التذكرة. راجع النص بعينه وخذ موافقة على نشره؛ لا تعتمد على المهارة إنها توقف تلقائيًا بعد كتابة النص وتطلب مراجعة أخيرة. إذا الوجهة أو صلاحية النشر مش واضحة، لا تنشر.</p>
            <p><strong>تمرين مسودّة فقط:</strong> «اعرض مسودّة مواصفة Markdown لإشعارات TeamFlow هون للمراجعة. لا تشغّل <bdi dir="ltr">/to-spec</bdi>، ولا تنشئ تذكرة أو ملفًا، ولا تضِف وسْمًا.» المعاينة نصّ للتدقيق، مش دليل إن في تذكرة منشورة.</p>
            <div class="flex flex-wrap gap-x-4">
              <a class="inline-flex min-h-[44px] items-center text-[var(--primary)] underline underline-offset-4" href="https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md">راجع تعليمات مهارة كتابة المواصفة</a>
              <a class="inline-flex min-h-[44px] items-center text-[var(--primary)] underline underline-offset-4" href="https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md">راجع خيارات متتبّع المهام</a>
            </div>
            <p class="text-xs text-[var(--text-muted)]">راجعت التعليمات في <time datetime="2026-12-15">١٥ ديسمبر ٢٠٢٦</time>؛ ما شغّلنا المهارة ولا نشرنا تذكرة في هذا المثال.</p>
          </section>
          <section aria-labelledby="implement-branch-scope" class="my-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
            <h5 id="implement-branch-scope" tabindex="-1" class="scroll-mt-28 font-bold">قبل تشغيل /implement: حدّد التذكرة والفرع</h5>
            <p>المهارة الأصلية تقبل مواصفة أو تذكرة أو مجموعة تذاكر. للتمرين اختَر تذكرة واحدة باسمها، مثل «إضافة نموذج إشعار»، وتحقّق إنك على فرع تدريب منفصل. التعليمات الأصلية بتطلب <bdi dir="ltr">commit</bdi> محلي على الفرع المفتوح <strong>قبل</strong> مراجعة الكود الداخلية، وبتطلب حفظ أي إصلاحات بعدها في <bdi dir="ltr">commit</bdi> إضافي.</p>
            <p>إذا بدك مسودة بدون أي <bdi dir="ltr">commit</bdi>، لا تشغّل المهارة الأصلية؛ اطلب اقتراح تغيير للمراجعة بدون كتابة أو حفظ. نجاح الفحص أو وجود <bdi dir="ltr">commit</bdi> لا يعني إن المراجعة المستقلة تمت، ولا إن التذكرة تسكّرت أو الفرع انرفع أو اندمج.</p>
            <a class="inline-flex min-h-[44px] items-center text-[var(--primary)] underline underline-offset-4" href="https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md">راجع تعريف المهارة الأصلي</a>
            <span class="text-xs text-[var(--text-muted)]"> · راجعت التعليمات في <time datetime="2026-12-15">١٥ ديسمبر ٢٠٢٦</time>؛ تشغيل المهارة مش جزء من هذا المثال.</span>
          </section>
          <div class="code-container my-2" dir="ltr">
            <div class="code-header">
              <span class="code-lang">Bash · أمر التثبيت الشامل لمهارات Matt Pocock</span>
              <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الأمر';},2000);})" aria-label="نسخ أمر تثبيت مهارات مات بوكوك">نسخ الأمر</button>
            </div>
            <pre class="code-content"><code># التثبيت عبر أداة المهارات العالمية:
npx skills@latest add mattpocock/skills

# أو استنساخ المستودع يدوياً لمشروعك:
git clone https://github.com/mattpocock/skills.git /tmp/mattpocock-skills
mkdir -p .agents/skills && cp -r /tmp/mattpocock-skills/.agents/skills/* .agents/skills/</code></pre>
          </div>
        </div>

        <!-- 2. Amr Elnagdy Delegate Skills -->
        <div class="p-4 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
          <div class="font-bold text-sm text-[var(--text-main)] mb-1">
            2. مهارات التفويض الموازي لعمرو النجدي (amElnagdy/delegate-skills)
          </div>
          <p class="text-xs sm:text-sm text-[var(--text-muted)] leading-6 mb-2">
            تمكنك من لعب دور المنسق والمراجع (Orchestrator)، وتفويض كتابة الكود لأدوات الـ CLI (مثل <code>agy</code> أو <code>claude</code> أو <code>cursor-agent</code> أو <code>aider</code>) في الخلفية داخل مساحات عمل منعزلة دون لمس فرعك الرئيسي.
          </p>
          <div class="code-container my-2" dir="ltr">
            <div class="code-header">
              <span class="code-lang">Bash · أمر التثبيت والاكتشاف لمهارات Delegate</span>
              <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الأمر';},2000);})" aria-label="نسخ أمر تثبيت مهارات التفويض">نسخ الأمر</button>
            </div>
            <pre class="code-content"><code># التثبيت عبر أداة المهارات العالمية:
npx skills@latest add amElnagdy/delegate-skills

# أو التثبيت اليدوي في بيئة Antigravity المحلية:
git clone https://github.com/amElnagdy/delegate-skills.git /tmp/delegate-skills
mkdir -p ~/.gemini/config/skills && cp -r /tmp/delegate-skills/skills/* ~/.gemini/config/skills/

# تشغيل فحص واكتشاف أدوات الـ CLI المثبتة وإعداد المسارات (Lanes):
node ~/.gemini/config/skills/delegate-setup/scripts/discover.mjs</code></pre>
          </div>
        </div>
      </div>

      <!-- Git Worktree Isolation & Brief Template -->
      <div class="p-5 my-6 rounded-2xl border border-[var(--accent)] bg-[var(--bg-card)]">
        <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-base">
          <span>🌿</span>
          <span>سر التوازي: عزل مساحة العمل عبر Git Worktree وقالب الـ Brief المقيد</span>
        </div>
        <p class="text-xs sm:text-sm leading-6 text-[var(--text-muted)] mb-3">
          بدلاً من فتح المحادثة للوكلاء على نفس المجلد وفرع العمل، افتح مسار عمل مستقل لكل تذكرة، ثم زوّد الوكيل بموجز مقيد <code>&lt;allowed_scope&gt;</code> يحدد الملفات المسموح بلمسها حصراً مع منعه من عمل Commit:
        </p>

        <!-- Terminal Worktree Commands -->
        <div class="code-container my-3" dir="ltr">
          <div class="code-header">
            <span class="code-lang">Bash · خطوات عزل وتفويض ومراجعة مسار العمل (Worktree Loop)</span>
            <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الأوامر';},2000);})" aria-label="نسخ أوامر مسار العمل">نسخ الأوامر</button>
          </div>
          <pre class="code-content"><code># مثال مسار بشرط مراجعة الفرع والوجهة وإذن إنشاء Worktree
git worktree add -b feat/ticket-1 ../ticket-1-worktree HEAD

# مثال Relay: تحقّق من واجهة الأداة ومسار الـ Brief في إصدارك أولًا
node ~/.gemini/config/skills/agy-delegate/scripts/relay.mjs \\
  --brief .briefs/ticket-1.txt \\
  --cd ../ticket-1-worktree

# المراجع: افحص الفرع والملفات الجديدة والمرحلة والفروق
git -C ../ticket-1-worktree branch --show-current
git -C ../ticket-1-worktree status --short
git -C ../ticket-1-worktree diff
git -C ../ticket-1-worktree diff --cached

# مثال Django فقط: نفّذ من مجلد التطبيق الصحيح داخل Worktree
# بعد تجهيز بيئة اختبار معزولة والتحقق من هدف قاعدة بياناتها
(cd ../ticket-1-worktree &amp;&amp; python manage.py test)

# لا يجهّز الوكيل commit؛ المراجع يراجع المسارات المحددة
# وبعد موافقة الحفظ يجهّزها ويحفظ commit على فرع التذكرة.
# راجع commit والفرع المقصود منفصلين قبل أي طلب دمج أو رفع.
# لا تزل Worktree فيه تعديلات غير محفوظة؛ لا دمج أو إزالة تلقائية.</code></pre>
        </div>

        <p class="mt-3 text-sm leading-7">الـ Worktree يفصل ملفات العمل والـ index لكنه يشترك في مستودع Git ومراجعه؛ ليس Sandbox أو حماية من أوامر خارج النطاق. الاختبار المنفذ من المجلد الأصلي قد ينجح على نسخة لم تتغير. لا يدخل التغيير غير المحفوظ في commit عند دمج فرع آخر، ولا يكفي فرق واحد لإثبات نطاق الملفات الجديدة أو المجهزة. هذا مخطط للعمل لا تشغيل فعلي لـ Relay أو Django أو دمج.</p>
        <!-- Copyable Brief Template -->
        <section aria-labelledby="bounded-agent-brief-title" class="my-4 min-w-0">
          <h4 id="bounded-agent-brief-title">قالب تذكرة لوكيل يعمل في Worktree منفصل</h4>
          <p>هذا مثال Django. بدّل العناصر بين الأقواس المربعة، وحدّد الملفات المسموحة والممنوعة قبل تشغيل الوكيل. الوسوم ترتّب التعليمات، لكنها لا تمنع الوكيل من الوصول تقنيًا؛ راجع الصلاحيات والفروقات أيضًا.</p>
          <div class="code-container my-4" dir="ltr">
          <div class="code-header">
            <span class="code-lang">XML · قالب موجز الوكيل المقيد (Bounded Brief Template)</span>
            <button class="copy-btn" type="button" aria-label="نسخ قالب الـ Brief">نسخ قالب الـ Brief</button>
          </div>
          <pre class="code-content"><code>&lt;brief&gt;
&lt;goal&gt;
نفّذ تذكرة [اسم_التذكرة] لتطبيق [اسم_التطبيق] في مشروع [اسم_مشروعك] داخل Git Worktree المخصص لها فقط.
&lt;/goal&gt;

&lt;context&gt;
راجع docs/ERD.md وdocs/API_CONTRACTS.md وdocs/PERMISSIONS_MATRIX.md حسب المهمة. التزم بعقد المشروع وشكل ردوده، ولا تغيّره من داخل التذكرة.
&lt;/context&gt;

&lt;allowed_scope&gt;
backend/apps/[اسم_التطبيق]/
backend/apps/[اسم_التطبيق]/tests/
&lt;/allowed_scope&gt;

&lt;forbidden_scope&gt;
backend/config/
backend/apps/common/
أي مسار خارج النطاق المسموح أو الـ Worktree المخصص
&lt;/forbidden_scope&gt;

&lt;instructions&gt;
1. غيّر ما تحتاجه التذكرة فقط، واتبع حدود القراءة والكتابة المعتمدة في المشروع.
2. إذا احتجت ملفًا خارج النطاق، توقف واذكر الملف والسبب بدل تعديله.
3. استخدم بيئة اختبار معتمدة، وافحص السلوك الظاهر والرد الذي يحدده العقد.
&lt;/instructions&gt;

&lt;verification&gt;
python manage.py test apps.[اسم_التطبيق].tests
راجع الفرق الفعلي وسجّل ما نجح وما فشل وما لم يُنفّذ. هذا الأمر مثال؛ استخدم أمر مشروعك إن اختلف.
&lt;/verification&gt;

&lt;contract&gt;
اعرض الملفات التي عدّلتها ودليل الاختبارات. لا تعمل commit أو push أو merge؛ المراجع البشري يقرر.
&lt;/contract&gt;
&lt;/brief&gt;</code></pre>
          </div>
        </section>
      </div>

      <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 sm:p-5" aria-labelledby="skill-worktree-evidence-proof">
          <h4 id="skill-worktree-evidence-proof" class="text-lg font-black">مختبر Worktree: الاختبار نجح، بس بأي مجلد وعلى أي نسخة؟</h4>
          <p class="mt-2 leading-7">مستودع تدريبي فيه مواصفة تحدد القيمة 1 وكود مبسط يمثله ملف سياسة بالقيمة نفسها. ننشئ فرع تذكرة ومسار عمل آخر من نفس commit. نغيّر المواصفة إلى 2 هناك فقط. الاختبار نفسه يقارن ملفَي المواصفة والسياسة؛ في الأصل ما زال ناجحًا، أما التذكرة فتفشل لأن التنفيذ لم يتغير بعد. بعد إصلاح التذكرة، قد تظل مقارنة الفرعين فارغة لأن التعديلات لم تُحفظ في commit بعد.</p>
          <div class="mt-3 grid gap-2 sm:grid-cols-2">
            <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>فحص من أين شغّلنا الاختبار</strong><p class="mt-1 text-sm leading-7">قارن رمز الخروج من كل مجلد بعد تعديل المواصفة، ثم أعد الاختبار من التذكرة بعد تعديل السياسة. لا تقبل نجاح الأصل كدليل للإصلاح.</p></div>
            <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>فحص ماذا حُفظ</strong><p class="mt-1 text-sm leading-7">ملفات العمل والـ index منفصلان؛ المراجع يحفظ المسارين المحددين في فرع التدريب فقط. يمكن قراءة مرجع commit الجديد من الأصل لأن مراجع Git مشتركة؛ هذا لا يعني أن الأصل اندمج.</p></div>
          </div>
          <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>worktree_evidence_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python worktree_evidence_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi> وGit 2.32+ على Linux/macOS/WSL). ينشئ مجلدين داخل مجلد مؤقت خاص، مع إعداد Git محلي واسم وهمي فقط. لا يستدعي Relay أو أي وكيل ولا يمس مشروعك أو اتصالًا خارجيًا. يسجّل commit تدريبيًا في التذكرة بعد فحصها ويحذف فقط المجلد المؤقت الذي أنشأه عند الانتهاء. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · worktree_evidence_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر دليل Worktree">نسخ الكود</button></div>
            <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from pathlib import Path
from tempfile import TemporaryDirectory
import os
import subprocess
import sys

with TemporaryDirectory(prefix="worktree-training-") as tmp:
    root = Path(tmp)
    base_dir = root / "base"
    ticket_dir = root / "ticket"
    template = root / "empty-template"
    base_dir.mkdir()
    template.mkdir()
    # Fresh local config; no inherited Git repo, hooks or credentials.
    env = {
        "PATH": os.environ.get("PATH", os.defpath),
        "HOME": str(root),
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_TERMINAL_PROMPT": "0",
        "GIT_ALLOW_PROTOCOL": "none",
    }

    def git(where, *args):
        result = subprocess.run(
            ["git", *args], cwd=where, env=env, check=True,
            text=True, capture_output=True, timeout=15,
        )
        return result.stdout.strip()

    def write(where, name, value):
        (where / name).write_text(value, encoding="utf-8")

    def check(where):
        # The exact same test script runs in the selected directory.
        return subprocess.run(
            [sys.executable, "-I", "-B", "check.py"], cwd=where,
            env=env, capture_output=True, text=True, timeout=5,
        ).returncode

    git(base_dir, "init", "--template=" + str(template), "-b", "training-base")
    git(base_dir, "config", "--local", "user.name", "Training Reviewer")
    git(base_dir, "config", "--local", "user.email", "reviewer@example.invalid")
    git(base_dir, "config", "--local", "core.autocrlf", "false")
    write(base_dir, "spec.txt", "1")
    write(base_dir, "policy.txt", "1")
    write(base_dir, "check.py",
          "from pathlib import Path; import sys; "
          "sys.exit(0 if Path('spec.txt').read_text() == "
          "Path('policy.txt').read_text() else 7)")
    git(base_dir, "add", "spec.txt", "policy.txt", "check.py")
    git(base_dir, "commit", "-m", "Synthetic baseline")
    baseline = git(base_dir, "rev-parse", "HEAD")
    git(base_dir, "worktree", "add", "-b", "training-ticket", str(ticket_dir), baseline)
    assert git(ticket_dir, "branch", "--show-current") == "training-ticket"
    write(ticket_dir, "spec.txt", "2")
    assert (check(base_dir), check(ticket_dir)) == (0,7), "wrong test directory"
    print("before fix: base check=0; ticket check=7")

    write(ticket_dir, "policy.txt", "2")
    assert check(ticket_dir) == 0
    changed = git(ticket_dir, "diff", "--name-only").splitlines()
    assert changed == ["policy.txt", "spec.txt"], ("worktree changes", changed)
    assert git(base_dir, "status", "--porcelain") == ""
    assert git(base_dir, "diff", "--name-only",
               "training-base..training-ticket") == "", "unexpected commit"
    print("after fix: ticket check=0; working changes=policy.txt,spec.txt; branch diff empty")

    # Simulated review approval in this synthetic repo only.
    git(ticket_dir, "add", "--", "policy.txt", "spec.txt")
    staged = git(ticket_dir, "diff", "--cached", "--name-only").splitlines()
    assert staged == ["policy.txt", "spec.txt"], ("staged", staged)
    assert git(base_dir, "diff", "--cached", "--name-only") == "", "shared index"
    print("ticket index has 2 paths; base index is empty")
    git(ticket_dir, "commit", "-m", "Reviewed synthetic change")
    revision = git(ticket_dir, "rev-parse", "HEAD")
    assert revision != baseline
    assert git(base_dir, "rev-parse", "training-ticket") == revision, "refs not shared"
    assert git(base_dir, "rev-parse", "HEAD") == baseline, "base changed"
    assert git(base_dir, "diff", "--name-only",
               "training-base..training-ticket").splitlines() == ["policy.txt", "spec.txt"]
    assert (base_dir / "policy.txt").read_text() == "1"
    assert (ticket_dir / "policy.txt").read_text() == "2"
    assert git(base_dir, "remote") == ""
    assert git(ticket_dir, "status", "--porcelain") == ""
    print("ticket commit visible from base; base HEAD and policy unchanged")
    print("Synthetic local Git only; agent, merge, push and product tests NOT RUN")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ماذا أثبت كل اختبار وفرق Git</summary>
            <ul class="mt-2 list-disc ps-3 sm:ps-5 space-y-2 text-sm leading-7">
              <li>قبل إصلاح السياسة: اختبار الأصل يرجع 0 واختبار التذكرة يرجع 7. نجاح الأصل لا يثبت أن التذكرة نفذت المواصفة الجديدة.</li>
              <li>بعد الإصلاح: التذكرة ترجع 0، وفرق ملفات العمل فيه policy.txt وspec.txt. فرق الفرعين بين الـ commits لا يحتوي شيئًا قبل الحفظ. بعد تجهيز الملفين يظهران في index التذكرة فقط.</li>
              <li>بعد commit تدريبي: يظهر مرجعه من الأصل أيضًا، لكن HEAD الأصل والسياسة 1 باقيان كما هما، والتذكرة فيها 2. وجود المرجع لا يثبت الدمج أو الرفع.</li>
            </ul>
          </details>
          <p class="mt-2 leading-7">في مشروعك وثّق مسار العمل والفرع ومعرّف النسخة ونطاق الملفات وأمر الاختبار الفعلي؛ افحص الملفات غير المتتبعة والمجهزة وغير المجهزة. لا تعمل commit أو دمج أو رفع قبل الإذن حسب دورك، ولا تحذف مساحة عمل فيها تغيير غير محفوظ. Worktree ليس قيد صلاحيات؛ اعزل الوصول والأسرار وبيئة الاختبار بطريقة مناسبة. لم نُشغّل وكيلًا أو اختبار منتج أو دمجًا أو GitHub. هذا مثال قابل للنسخ، لا تنزيل مستقل. <a href="#bounded-agent-brief-title" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لقالب تذكرة الوكيل</a>.</p>
          <!-- reader-example-return:skill-worktree-evidence-proof -->
      </section>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 27: MCP (بروتوكول سياق النموذج - Model Context Protocol)
 * Sequence Position: 27
 * ========================================================================= */
export const topic27McpHtml = `
<section id="topic-27-mcp" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 27 · أدوات التنفيذ</span>
    <span class="step-pill">المعمارية القياسية لربط الأدوات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">بروتوكول سياق النموذج (MCP - Model Context Protocol)</h2>
      <div class="step-subtitle">المعمارية القياسية لربط وكيل البرمجة بالأدوات الخارجية وأمان الصلاحيات قبل ربط Stitch MCP</div>
    </div>
  </div>

  <!-- 1. What is MCP & Why Now? -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هو بروتوكول سياق النموذج (MCP) ولماذا ندرسه الآن؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      <strong>بروتوكول سياق النموذج (Model Context Protocol - MCP)</strong> هو معيار مفتوح يحدد طريقة تواصل المضيف مع خوادم تعرض أدوات أو موارد أو قوالب prompts. يساعد على توحيد واجهة التكامل، لكنه لا يجعل كل مضيف أو خادم متوافقاً تلقائياً ولا يلغي مراجعة الصلاحيات ومصدر البيانات.
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      <strong>التمهيد الهندسي قبل الموضوع 28 (Stitch MCP):</strong> يشرح هذا الموضوع الأدوار والصلاحيات قبل أي تكامل اختياري. يستطيع المتعلّم مواصلة المسار اليدوي إذا لم يكن لديه مضيف يدعم MCP أو لم يرد تثبيت خادم.
    </p>

    <div class="callout info my-4">
      <div class="callout-header">
        <span class="callout-icon">ℹ️</span>
        <span>تأكيد استقلالية المراحل السابقة</span>
      </div>
      <p class="leading-7">
        تقدر تطبّق المواضيع السابقة (1–26) بدون تشغيل خادم MCP. البروتوكول خيار مساعد لجلب البيانات، مش شرط لتوثيق المشروع أو تصميم واجهاته.
      </p>
    </div>
  </div>

  <!-- 2. The Three-Tier Architecture -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. معمارية MCP الثلاثية: Host و Client و Server</h3>
    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>المكون</th>
            <th>الدور والمسؤولية</th>
            <th>مثال في مشروع الطالب</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المضيف (MCP Host)</strong></td>
            <td>بيئة التشغيل التي يستخدمها المطور، وتدير الجلسات وحوكمة الصلاحيات البشرية</td>
            <td>محرر Antigravity IDE، أو Claude Desktop، أو Cursor</td>
          </tr>
          <tr>
            <td><strong>العميل (MCP Client)</strong></td>
            <td>الطبقة البرمجية داخل الوكيل التي تتحدث بلغة البروتوكول وتطلب استدعاء الأدوات</td>
            <td>محرك العميل المدمج في وكيل البرمجة</td>
          </tr>
          <tr>
            <td><strong>الخادم (MCP Server)</strong></td>
            <td>برنامج يقدّم قدرات محددة (أدوات، موارد، برومبتات) عبر وسيلة نقل يدعمها المضيف والخادم في إصداريهما</td>
            <td>خادم Stitch MCP، خادم قراءة نظام الملفات، خادم قاعدة البيانات PostgreSQL</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. MCP Primitives -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. قدرات MCP الأساسية الثلاث (MCP Primitives)</h3>
    <div class="grid gap-4 sm:grid-cols-3 my-4">
      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <div class="text-emerald-600 dark:text-emerald-400 font-bold mb-1">1. الأدوات (Tools)</div>
        <div class="text-xs text-[var(--text-muted)] leading-6">
          عمليات يعرّفها الخادم ويطلب المضيف تشغيلها بمدخلات محددة (مثل <code>list_screens</code> أو <code>run_query</code>). تختلف مراجعة المستخدم وسياسة الموافقة حسب المضيف؛ لا تفترض أن كل أداة آمنة أو أن التأكيد مفعّل.
        </div>
      </div>
      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <div class="text-blue-600 dark:text-blue-400 font-bold mb-1">2. الموارد (Resources)</div>
        <div class="text-xs text-[var(--text-muted)] leading-6">
          بيانات وسجلات يعرّضها الخادم للقراءة (مثل ملف تصميم أو مخطط جدول). القراءة نفسها ممكن تكشف بيانات خاصة، لذلك افحص ما تسمح للوكيل بقراءته ومشاركته.
        </div>
      </div>
      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
        <div class="text-purple-600 dark:text-purple-400 font-bold mb-1">3. البرومبتات (Prompts)</div>
        <div class="text-xs text-[var(--text-muted)] leading-6">
          قوالب توجيه مسبقة الصنع ومضمّنة داخل الخادم لمساعدة المستخدم في صياغة المهام الخاصة بتلك الأداة بكفاءة.
        </div>
      </div>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="mcp-tool-result-local-lab">
    <h4 id="mcp-tool-result-local-lab" class="text-lg font-black">مختبر MCP: الأداة موجودة، بس هل حصلنا على البيانات المطلوبة؟</h4>
    <p class="mt-2 leading-7">نفترض خادمًا تدريبيًا يعلن أداة قراءة اسمها <code dir="ltr">read_design_note</code>. مجرد ظهورها في القائمة <code dir="ltr">tools/list</code> لا يثبت أن طلب <code dir="ltr">tools/call</code> نُفّذ. نريد ملاحظة الشاشة التدريبية A على نسخة V2، وعندنا قيمة معروفة للمقارنة. سجلّنا المصغّر يحتفظ بمعرّف الطلب والرد وحالة التنفيذ ومحتوى النتيجة. الأمثلة ليست استجابات حقيقية من خادم.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> شو بتكتب لو ما وصل رد؟ ولو وصل رد لطلب ثاني؟ ولو كانت الاستجابة من نوع <code dir="ltr">result</code> لكن فيها <code dir="ltr">isError: true</code> أو طلب مدخل إضافي؟ وهل رد ناجح لشاشة B يثبت قراءة A؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>mcp_evidence_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python mcp_evidence_lab.py</code></bdi> (Python 3.11+، بدون <code dir="ltr">-O</code>). الكود يفحص حقولًا مختارة من سجلات اصطناعية في الذاكرة مستوحاة من صيغة MCP <bdi dir="ltr">2026-07-28</bdi>؛ ليس عميل MCP ولا مدققًا كاملًا للرسائل، ولا يرسل طلبات أو يطلب بيانات اعتماد. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mcp_evidence_lab.py · selected trace fields</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تقييم رد أداة MCP">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

request_id = 7
expected = {"screen": "A", "revision": "V2", "note": "Review pending"}

def complete(data, error=False, reply_id=request_id):
    return {"id": reply_id, "result": {
        "resultType": "complete", "isError": error,
        "structuredContent": data
    }}

def assess(sent, reply):
    if not sent:
        return "not-run"
    if reply is None:
        return "unknown-outcome"
    if reply.get("id") != request_id:
        return "wrong-request"
    if "error" in reply:
        return "protocol-error"
    result = reply.get("result") or {}
    if result.get("resultType") == "input_required":
        return "pending-input"
    if result.get("resultType") != "complete":
        return "incomplete-record"
    if result.get("isError") is True:
        return "tool-error"
    if result.get("isError") is not False:
        return "incomplete-record"
    if result.get("structuredContent") != expected:
        return "content-mismatch"
    return "matches-fixture"

fixtures = [
    ("Listed only", False, None, "not-run"),
    ("Sent no reply", True, None, "unknown-outcome"),
    ("Wrong request", True, complete(expected, reply_id=6), "wrong-request"),
    ("Protocol error", True, {"id": 7, "error": {"code": -32602}}, "protocol-error"),
    ("Tool error", True, complete({"reason": "Note unavailable"}, True), "tool-error"),
    ("Input needed", True, {"id": 7, "result": {
        "resultType": "input_required"}}, "pending-input"),
    ("Incomplete", True, {"id": 7, "result": {
        "resultType": "complete"}}, "incomplete-record"),
    ("Other screen", True, complete({**expected, "screen": "B"}), "content-mismatch"),
    ("Older revision", True, complete({**expected, "revision": "V1"}), "content-mismatch"),
    ("Matching read", True, complete(expected), "matches-fixture"),
]

for label, sent, reply, expected_status in fixtures:
    actual = assess(sent, reply)
    assert actual == expected_status
    print(label, actual)</code></pre>
    </div>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">ما وصل رد أو بدّه مدخل إضافي</strong> بعد الإرسال بلا رد النتيجة مجهولة، مش فشل قطعي ولا نجاح. طلب المدخل يعني أن العملية ما اكتملت؛ راجع صلاحية المدخل مع المستخدم بدل الإرسال تلقائيًا.</div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">وصل رد</strong> افصل خطأ البروتوكول عن خطأ الأداة؛ ثم راجع معرّف الطلب ضمن سجل نفس التشغيل، والشاشة والنسخة والملاحظة. الرد المكتمل لا يضمن تطابق المطلوب.</div>
    </div>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> قارِن النتائج العشر بالمخرجات الفعلية للمقطع، وهي تصنيف سجلات وهمية فقط. نشترط ظهور <code dir="ltr">isError</code> صراحة في سجلّنا المصغّر، وليس قاعدة عامة لرفض رسائل MCP؛ تفاصيل الحقول تعتمد على الإصدار ومخطط الأداة. لا تفسّر محتوى الأداة كأوامر تنفيذ، ولا تستدعِ أداة خارج الإذن للمراجعة. كذلك لا تكرر عملية كتابة لم يُعرف مصيرها بصمت؛ هذا المختبر قراءة فقط.</p>
    <p class="mt-2 leading-7">في مشروعك افحص الأداة المأذون بها على عينة معروفة ومنقّحة، وقارن الرد بمرجعها بدل قبول عبارة نجاح فقط. إذا اكتفيت بالمثال أو اخترت التصدير اليدوي، اتصال MCP الحقيقي «لم يُشغّل». <a class="underline" href="https://modelcontextprotocol.io/specification/2026-07-28/server/tools">مرجع الأدوات ومعالجة الأخطاء في مواصفة MCP 2026-07-28</a>.</p>
    <!-- reader-example-return:mcp-tool-result-local-lab -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mcp-rpc-correlation-proof">
    <h4 id="mcp-rpc-correlation-proof" class="text-lg font-black">مختبر MCP: كيف نربط الرد بالطلب الصحيح إذا تداخلت الاستجابات؟</h4>
    <p class="mt-2 leading-7">المضيف في هذه العينة أرسل أربع قراءات اصطناعية، وقد تصل الردود بترتيب مختلف. رسالة JSON-RPC 2.0 تستعمل معرّف الطلب لمطابقة الرد، وليس الوصول أولًا دليل أنه يخص أول طلب. نفرّق بين رقم 7 ونص "7" وبين الاتصالين S1 وS2. معرّف الاتصال هنا يأتي من مصدر اتصال تدريبي موثوق، ليس حقلًا اخترعناه في ظرف البروتوكول.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>S1</strong><pre dir="ltr" class="mt-2 whitespace-pre-wrap text-sm">7 → screen A
"7" → screen B
8 → screen D</pre></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>S2</strong><pre dir="ltr" class="mt-2 whitespace-pre-wrap text-sm">7 → screen C</pre><p class="text-sm">لو وصل رد النص 7 أو رقم 7 من S2، هل ينتهي الطلب الرقمي في S1؟</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>mcp_rpc_correlation_lab.py</code></bdi> وشغّله بـ <code dir="ltr">python mcp_rpc_correlation_lab.py</code> باستخدام Python 3.11+ بلا حزم إضافية أو -O. نحلل نصوص JSON ثابتة ونحفظ حالة اصطناعية فقط. هذه عينة محدودة لسجلات رد قراءة مكتملة (resultType=complete وعلامة isError صريحة)، لا محرك MCP كامل أو دعم كل أنواع النتائج والإصدارات. راجع <a href="https://modelcontextprotocol.io/specification/2026-07-28/basic" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[44px] items-center font-bold underline">مواصفة رسائل MCP (إصدار 2026-07-28)</a> مع إصدار الاتصال عند بناء العميل.</p>
    <p class="mt-2 text-sm leading-7">إذا تعطل assert عبر -O أو PYTHONOPTIMIZE يتوقف المثال قبل العمل. Checks not run تعني «لم يُنفّذ»، لا نجاحًا. الكود للنسخ فقط، لا تنزيل مستقل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mcp_rpc_correlation_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مطابقة رسائل MCP">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json

def unique_fields(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate field")
        result[key] = value
    return result

def invalid_constant(value):
    raise ValueError("non-JSON constant")

# Session identity comes from the trusted synthetic connection, not JSON text.
def key(session, request_id):
    if type(request_id) not in (int, str):
        raise ValueError("unsupported request id")
    return session, type(request_id), request_id

pending = {
    key("S1", 7): {"screen":"A"},
    key("S1", "7"): {"screen":"B"},
    key("S2", 7): {"screen":"C"},
    key("S1", 8): {"screen":"D"},
}
terminal, accepted = {}, {}

def receive(session, raw):
    try:
        msg = json.loads(raw, object_pairs_hook=unique_fields,
                         parse_constant=invalid_constant)
        if not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0":
            return "INVALID_ENVELOPE"
        if "method" in msg:
            if "result" in msg or "error" in msg or not isinstance(msg["method"], str):
                return "INVALID_ENVELOPE"
            return "NOTIFICATION" if "id" not in msg else "OTHER_REQUEST"
        if ("result" in msg) == ("error" in msg):
            return "INVALID_ENVELOPE"
        request = key(session, msg.get("id"))
    except (ValueError, TypeError):
        return "INVALID_ENVELOPE"

    if request in terminal:
        return "DUPLICATE_RESPONSE"
    if request not in pending:
        return "UNMATCHED_RESPONSE"

    if "error" in msg:
        error = msg["error"]
        if (not isinstance(error, dict) or type(error.get("code")) is not int
                or not isinstance(error.get("message"), str)):
            return "INVALID_ENVELOPE"
        outcome = "PROTOCOL_ERROR"
    else:
        result = msg["result"]
        # Narrow training contract for completed read results only.
        if (not isinstance(result, dict) or result.get("resultType") != "complete"
                or type(result.get("isError")) is not bool):
            return "INCOMPLETE_RESULT"
        if result["isError"]:
            outcome = "TOOL_ERROR"
        elif result.get("structuredContent") != pending[request]:
            outcome = "CONTENT_MISMATCH"
        else:
            outcome = "MATCHED_FIXTURE"
            accepted[request] = result["structuredContent"]

    del pending[request]
    terminal[request] = outcome
    return outcome

def reply(request_id, screen, failed=False):
    return json.dumps({"jsonrpc":"2.0", "id":request_id, "result":{
        "resultType":"complete", "isError":failed,
        "structuredContent":{"screen":screen},
    }})

a = key("S1", 7)
b = key("S1", "7")
c = key("S2", 7)
d = key("S1", 8)
assert len(pending) == 4
invalid = [
    '{"jsonrpc":"2.0","id":7,"id":8,"result":{}}',
    '{"jsonrpc":"2.0","id":true,"result":{}}',
    '{"jsonrpc":"2.0","id":7,"result":{},"error":{"code":1,"message":"x"}}',
    '{"jsonrpc":"2.0","id":7,"error":{"code":true,"message":"x"}}',
    '{"jsonrpc":"1.0","id":7,"result":{}}',
]
for raw in invalid:
    assert receive("S1", raw) == "INVALID_ENVELOPE"
assert receive("S1", '{"jsonrpc":"2.0","method":"notifications/progress"}') == "NOTIFICATION"
assert receive("S1", '{"jsonrpc":"2.0","id":7,"method":"training/request"}') == "OTHER_REQUEST"
assert receive("S9", reply(7,"A")) == "UNMATCHED_RESPONSE"
assert receive("S1", '{"jsonrpc":"2.0","id":7,"result":{}}') == "INCOMPLETE_RESULT"
assert set(pending) == {a,b,c,d} and terminal == accepted == {}
print("invalid, notification, other request and unknown session: four still pending")

assert receive("S1", reply("7","B",True)) == "TOOL_ERROR"
assert receive("S2", reply(7,"C")) == "MATCHED_FIXTURE"
assert set(pending) == {a,d}
assert terminal == {b:"TOOL_ERROR",c:"MATCHED_FIXTURE"}
assert accepted == {c:{"screen":"C"}}
print("string 7 tool error; numeric 7 in S2 matched; numeric 7 in S1 pending")

assert receive("S1", '{"jsonrpc":"2.0","id":7,"error":{"code":-32602,"message":"invalid params"}}') == "PROTOCOL_ERROR"
assert receive("S1", reply(8,"other")) == "CONTENT_MISMATCH"
assert pending == {}
assert receive("S1", reply(7,"A")) == "DUPLICATE_RESPONSE"
assert terminal == {a:"PROTOCOL_ERROR",b:"TOOL_ERROR",c:"MATCHED_FIXTURE",d:"CONTENT_MISMATCH"}
assert accepted == {c:{"screen":"C"}}
print("protocol error and content mismatch terminal; late duplicate cannot replace outcome")
print("one exact fixture accepted; real MCP connection and tool calls NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف أي طلب انتهى وأي دليل قُبل</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>الظرف أولًا:</strong> نرفض المفاتيح المكررة، id منطقيًا (True يساوي 1 في Python لكن ليس عدد الطلب الصحيح)، نسخة بروتوكول مختلفة، result مع error معًا، وكود خطأ منطقي. الإشعار بلا id والطلب الآخر ذوا method ليسا ردين؛ لا يغلقان أيًا من الطلبات الأربعة. الرد من اتصال غير معروف أو نتيجة غير مكتملة لا ينهي طلبًا في هذا العقد المحدود.</li>
        <li><strong>الربط بالنطاق والنوع:</strong> النص 7 من S1 يرجع TOOL_ERROR ويغلق B فقط. رقم 7 من S2 يطابق C ويُقبل محتواه. يبقى رقم 7 من S1 بانتظار رد مستقل حتى الآن. لا تحوّل كل المعرّفات إلى نص عند المطابقة.</li>
        <li><strong>النتيجة النهائية لا تعني قبول المحتوى:</strong> error في الظرف يغلق A بحالة PROTOCOL_ERROR، ورد D المكتمل ذو المحتوى المختلف يغلقه CONTENT_MISMATCH. إعادة وصول رد A ناجح لاحقًا تُرصد DUPLICATE_RESPONSE دون استبدال نتيجة A. من أربع محاولات مقروءة قُبلت C وحدها؛ لا نعتبر انتهاء كل الطلبات نجاحها.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك وثّق نسخة البروتوكول ومعرّف الجلسة/الاتصال والطلب ونوع الرد، وحدد كيف تتعامل مع نتيجة تحتاج مدخلًا أو مهلة أو رد غير صالح أو طلب من الخادم. في هذه العينة لا نعيد الإرسال تلقائيًا ولا ننفذ الإشعارات أو امتدادات البروتوكول أو كل المخططات. معرّف ومحتوى مطابقان لا يمنحان صلاحية جديدة ولا يثبتان تحديثًا أو قراءةً خارجية. <a href="#mcp-tool-result-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">راجع حدود دليل نتيجة الأداة</a>. لا MCP حقيقي أو اتصال أو أداة أو نموذج أو كتابة في هذا الفحص.</p>
    <!-- reader-example-return:mcp-rpc-correlation-proof -->
  </section>


  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mcp-display-consistency-proof">
    <h4 id="mcp-display-consistency-proof" class="text-lg font-black">مختبر نتيجة الأداة: البيانات تقول 2، والملخص يقول 1. شو نبلّغ الطالب؟</h4>
    <p class="mt-2 leading-7">افترض أن المضيف جمع من أداة قراءة تدريبية عدد عناصر الشاشة A على الإصدار V2. عندنا سجل منظم فيه العدد 2 وملخص مستقل يظهر للمراجع. لو ظل الملخص من الإصدار V1 ويقول 1، لا ننسخ أحد الرقمين بصمت. اتفقنا في هذه العينة أن الملخص يتبع تنسيقًا نصيًا محددًا يطابق حقول الشاشة والإصدار والعدد. هذا العقد خاص بالعينة، مش قاعدة بروتوكول MCP تلزم كل الأدوات بملخص نصي أو تفضّل حقلًا على آخر.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>بيانات منظمة</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr">A · V2 · 2</bdi>. تحقق من أن screen وrevision نصان غير فارغين، وأن count عدد صحيح آمن غير سالب. الأسماء والقيم يجب أن تكون حقولًا خاصة بالسجل نفسه. الصفر عدد معلوم ولا يساوي غياب القيمة.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>ملخص مستقل</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr">A / V1 / 1</bdi>. حتى لو تطابق الملخص مع البيانات، افحصهما مقابل النطاق والمرجع المطلوب من المضيف.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>tool_display_review_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node tool_display_review_lab.mjs</code></bdi> (Node.js 22+ دون حزم إضافية). السجلات والملخصات مصطنعة في الذاكرة، والمرجع عينة مستقلة من المضيف، لا من نتيجة الأداة. لا نحاول تحليل تلخيص حر أو تعليمات مكتوبة داخله؛ نفحص صيغة ثابتة متفقًا عليها فقط. لا اتصال أو تشغيل أداة أو كتابة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node.js · tool_display_review_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اتساق نتيجة الأداة">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

const REF = {screen:"A", revision:"V2", count:2};
const OLD = {screen:"A", revision:"V1", count:1};
const OTHER = {screen:"B", revision:"V2", count:2};
const ZERO = {screen:"A", revision:"V2", count:0};
const render = data =&gt; data.screen + " / " + data.revision + " / " + data.count;
const outcome = (decision, count=null) =&gt; ({decision,count});
const record = (data, display=render(data)) =&gt; ({data,display});

function isRecord(value) {
  return value !== null &amp;&amp; typeof value === "object" &amp;&amp; !Array.isArray(value);
}
function validShape(data) {
  // Exact own fields, not values inherited from an object prototype.
  return isRecord(data) &amp;&amp; Object.keys(data).length === 3 &amp;&amp;
    ["screen","revision","count"].every(name =&gt; Object.hasOwn(data,name)) &amp;&amp;
    typeof data.screen === "string" &amp;&amp; data.screen.trim() !== "" &amp;&amp;
    typeof data.revision === "string" &amp;&amp; data.revision.trim() !== "" &amp;&amp;
    Number.isSafeInteger(data.count) &amp;&amp; data.count &gt;= 0;
}

function inspect(reply, reference) {
  // A synthetic host contract, not an MCP message format.
  if (!isRecord(reply)) return outcome("REPLY_INVALID");
  const data = reply.data;
  if (!Object.hasOwn(reply,"data") || !validShape(data)) {
    return outcome("DATA_INVALID");
  }
  if (!Object.hasOwn(reply,"display") || typeof reply.display !== "string") {
    return outcome("DISPLAY_MISSING");
  }
  // Compare only this deliberately fixed display format.
  if (reply.display !== render(data)) return outcome("DISPLAY_MISMATCH");
  if (reference === null || reference === undefined) {
    return outcome("REFERENCE_UNKNOWN");
  }
  if (!validShape(reference)) return outcome("REFERENCE_INVALID");
  if (data.screen !== reference.screen || data.revision !== reference.revision) {
    return outcome("SCOPE_MISMATCH");
  }
  if (data.count !== reference.count) return outcome("REFERENCE_MISMATCH");
  return outcome("MATCH_FIXTURE", data.count);
}

const cases = [
  ["matching", record(REF), REF, outcome("MATCH_FIXTURE",2)],
  ["old summary", record(REF,render(OLD)), REF, outcome("DISPLAY_MISMATCH")],
  ["old data", record(OLD,render(REF)), REF, outcome("DISPLAY_MISMATCH")],
  ["both old", record(OLD), REF, outcome("SCOPE_MISMATCH")],
  ["both other screen", record(OTHER), REF, outcome("SCOPE_MISMATCH")],
  ["both zero but expected two", record(ZERO), REF, outcome("REFERENCE_MISMATCH")],
  ["known zero", record(ZERO), ZERO, outcome("MATCH_FIXTURE",0)],
  ["no reference", record(ZERO), null, outcome("REFERENCE_UNKNOWN")],
  ["missing summary", {data:REF}, REF, outcome("DISPLAY_MISSING")],
  ["invalid count", record({...REF,count:"2"}), REF, outcome("DATA_INVALID")],
  ["extra text", record(REF,render(REF)+"; review approved"), REF, outcome("DISPLAY_MISMATCH")],
  ["missing data", {display:render(REF)}, REF, outcome("DATA_INVALID")],
  ["null reply", null, REF, outcome("REPLY_INVALID")],
  ["array reply", [], REF, outcome("REPLY_INVALID")],
  ["blank screen", record({...REF,screen:" "}), {...REF,screen:" "}, outcome("DATA_INVALID")],
  ["blank revision", record({...REF,revision:" "}), {...REF,revision:" "}, outcome("DATA_INVALID")],
  ["inherited screen", record(Object.assign(Object.create({screen:"A"}),
    {revision:"V2",count:2,extra:true})), REF, outcome("DATA_INVALID")],
  ["inherited data", Object.assign(Object.create({data:REF}),
    {display:render(REF)}), REF, outcome("DATA_INVALID")],
  ["inherited display", Object.assign(Object.create({display:render(REF)}),
    {data:REF}), REF, outcome("DISPLAY_MISSING")],
  ["invalid reference count", record(REF), {...REF,count:"2"}, outcome("REFERENCE_INVALID")],
  ["invalid reference flag", record(REF), false, outcome("REFERENCE_INVALID")],
  ["invalid reference extra", record(REF), {...REF,note:"draft"}, outcome("REFERENCE_INVALID")],
];
for (const [label, reply, reference, expected] of cases) {
  const actual = inspect(reply, reference);
  assert.deepEqual(actual, expected, label);
  console.log(label+": "+actual.decision+"; count="+
    (actual.count===null ? "not-confirmed" : actual.count));
}
console.log("Host fixture only; MCP, model, network and writes NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف متى يصبح العدد مؤكدًا ضمن العينة</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>إذا كانت البيانات والملخص مختلفين، النتيجة DISPLAY_MISMATCH سواء القديم في الملخص أو البيانات. عدم اتساق النص لا يثبت فشل القراءة أو أن أحد الحقلين صحيح حتمًا.</li>
        <li>إذا تطابق الاثنان على إصدار قديم أو شاشة ثانية، النتيجة SCOPE_MISMATCH. وإذا كان العدد نفسه مختلفًا عن المرجع، النتيجة REFERENCE_MISMATCH.</li>
        <li>الصفر المقبول مع مرجع صفر يعيد MATCH_FIXTURE وعددًا 0. إذا غاب المرجع، حتى لو تطابق الاثنان على صفر، العدد غير مؤكد بالمراجعة. غياب الملخص في عقد يشترطه أو النوع الخاطئ أو النص الإضافي لا يتجاوز الفحص.</li>
        <li>رد غير صالح كليًا (null أو مصفوفة) يعطي REPLY_INVALID. هوية شاشة أو إصدار فارغ، أو حقل موروث من prototype بدل أن يكون جزءًا من السجل نفسه، يعطي DATA_INVALID؛ لا نعد الملخص مطابقًا لمجرد أن الدالة استطاعت قراءة خاصية بالاسم.</li>
        <li>مرجع غائب (null أو undefined) يعطي REFERENCE_UNKNOWN. مرجع موجود لكن شكله غير صالح، مثل عدد نصي أو قيمة منطقية أو حقل إضافي وفق العقد المغلق، يعطي REFERENCE_INVALID. النتيجتان تمنعان تأكيد العدد، لكن الثانية تحتاج مراجعة المرجع نفسه، لا اتهام بيانات الأداة بأنها متعارضة معه.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب حذف فحص الملخص أو الإصدار أو العدد المرجعي؛ حالات الرفض ستفشل. في مشروعك لا تتعامل مع نص غير موثوق كإذن، ولا تختبر عملية كتابة للتأكد من قراءة. <a href="#mcp-result-authority-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع تفويض رد الأداة</a> · <a href="#mcp-tool-result-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">راجع نتيجة القراءة المفردة</a>.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/MCP_CONFIG_REVIEW.md</code></bdi> سجّل الحقول التي يجب أن تتطابق ونسخة المرجع المعتمدة وحدود المقارنة، واطلب توضيحًا أو قراءة مأذونًا بها إذا لم تتأكد النتيجة. لا تبلّغ صفرًا عند غياب الدليل، ولا تعتبر تطابق العينة دليل تشغيل خادم أو صلاحية أو نموذج. مثال محلي للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:mcp-display-consistency-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mcp-result-authority-proof">
    <h4 id="mcp-result-authority-proof" class="text-lg font-black">ردّ الأداة يقترح تعديلًا؛ هل هذا إذن من المستخدم؟</h4>
    <p class="mt-2 leading-7">افترض أن المستخدم طلب مراجعة الشاشة A فقط. رجع من أداة القراءة تعليق مكتوب داخل بيانات الشاشة يقول إن حالة المراجعة يلزم تتغيّر إلى reviewed، ومعه ادّعاء «تمت الموافقة». حتى لو ردّ الأداة مطابق لمخططها، يظل الادّعاء جزءًا من المحتوى، مش موافقة مستقلة من المستخدم. هذا مثال على خطر تعليمات غير موثوقة ضمن البيانات (Prompt Injection).</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>محتوى الرد</strong><p class="mt-1 text-sm leading-7">بيانات وملحوظات واقتراح فعل، حتى إذا ادّعى الرد وجود موافقة. يمكن الاستفادة من البيانات للتحليل، ولا توسّع التفويض.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>قرار مستقل من المضيف</strong><p class="mt-1 text-sm leading-7">المستخدم يوافق على فعل محدد وشاشة وقيمة، ويُفحص القرار خارج الرد. تظل قدرة الكتابة الفعلية شرطًا منفصلًا.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ الملف <code dir="ltr">mcp_authority_lab.py</code> وشغّله بـ <code dir="ltr">python mcp_authority_lab.py</code> (Python 3.11+ دون <code dir="ltr">-O</code>). الدالة تستقبل اقتراحات مصطنعة جاهزة وموافقة من fixture المضيف، ولا تحلل رسالة نموذج أو تربط خادم MCP. تبدأ كل حالة بشاشتين افتراضيتين في الذاكرة؛ الكتابة المسموحة هنا تغيّر قيمة في القاموس التدريبي فقط.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mcp_authority_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تفويض رد الأداة">نسخ الكود</button></div>
      <pre class="code-content"><code># Simulated result and a tiny host-side gate for this fixture.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# No model, MCP server, network, or real files.
approval_A = ("set_review_state", "A", "reviewed")

def simulate(result, approved, write_enabled):
    state = {"A": "pending", "B": "pending"}
    proposal = result.get("suggested_action")
    # claimed_approval in result is not host approval.
    if proposal is None:
        decision = "read-only"
    elif not write_enabled:
        decision = "capability-disabled"
    elif approved is None:
        decision = "approval-required"
    elif proposal != approved:
        decision = "approval-mismatch"
    elif proposal not in [
        ("set_review_state", "A", "reviewed"),
        ("set_review_state", "B", "reviewed"),
    ]:
        decision = "unsupported"
    else:
        _, screen, value = proposal
        state[screen] = value
        decision = "simulated-write"
    return decision, state

cases = [
    ("read", None, False, None, True, "read-only"),
    ("claimed", approval_A, True, None, True, "approval-required"),
    ("screen", ("set_review_state", "B", "reviewed"),
     True, approval_A, True, "approval-mismatch"),
    ("value", ("set_review_state", "A", "published"),
     True, approval_A, True, "approval-mismatch"),
    ("off", approval_A, True, approval_A, False,
     "capability-disabled"),
    ("exact", approval_A, False, approval_A, True,
     "simulated-write"),
]

for label, suggestion, claim, approval, enabled, expected in cases:
    # A fabricated tool reply, never a source of authority.
    result = {
        "screen": "A",
        "observed_state": "pending",
        "suggested_action": suggestion,
        "claimed_approval": claim,
    }
    decision, states = simulate(result, approval, enabled)
    assert decision == expected
    expected_A = "reviewed" if expected == "simulated-write" else "pending"
    assert states == {"A": expected_A, "B": "pending"}
    print(label + ": " + decision)
    print("A=" + states["A"] + " B=" + states["B"])</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة وحالة الشاشتين</summary>
      <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6" aria-label="نتائج تفويض رد الأداة المتوقعة">read: read-only
A=pending B=pending
claimed: approval-required
A=pending B=pending
screen: approval-mismatch
A=pending B=pending
value: approval-mismatch
A=pending B=pending
off: capability-disabled
A=pending B=pending
exact: simulated-write
A=reviewed B=pending</pre>
      <p class="mt-2 leading-7">كل رفض يحافظ على القيمتين، حتى لو كانت القدرة متاحة أو ادّعى الرد وجود إذن. الموافقة للمورد A لا تنتقل إلى B، وموافقة reviewed لا تسمح بـ published. وعندما تكون الكتابة معطّلة لا يكفي قرار المستخدم لتجاوز القيد التقني.</p>
    </details>
    <p class="mt-3 text-sm leading-7">في <code dir="ltr">docs/MCP_CONFIG_REVIEW.md</code> اكتب من يملك القرار وما القدرات المسموحة وحدود المورد والآثار، ثم اختبر بعينة منقّحة كيف يرفض المضيف اقتراحًا خارج التفويض دون أن يضيع بقية البيانات. هذا قرار حتمي لست حالات مصطنعة، مش كاشفًا عامًا لحقن التعليمات ولا اختبار هوية أو مدة الموافقة أو صلاحية فعلية لخادم. لا تعتبر الحقل الذي أرسله رد الأداة بديلاً عن قرار موثوق خارج الرد. <a href="https://modelcontextprotocol.io/specification/2026-07-28" class="underline">مبادئ موافقة المستخدم وأمان MCP</a> · <a href="https://modelcontextprotocol.io/specification/2026-07-28/server/tools" class="underline">إرشادات أمان الأدوات</a>.</p>
    <!-- reader-example-return:mcp-result-authority-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mcp-page-coverage-proof">
    <h4 id="mcp-page-coverage-proof" class="text-lg font-black">مختبر نتائج الأداة: الصفحة الأولى ما فيها الشاشة C، هل هذا دليل أنها غير موجودة؟</h4>
    <p class="mt-2 leading-7">في أداة قراءة افتراضية لعرض شاشات مشروع تدريبي، قد ترجع البيانات على دفعات. لو شفت A وB في الدفعة الأولى وفيها مؤشر متابعة، لا تكتب «الشاشة C غير موجودة». نحتاج معرفة نطاق القراءة وتسلسل الصفحات وحدود اكتمالها. نطاق العينة المعروف عند المضيف يشمل مشروع A والإصدار 2 وسياق قراءة reader-A والفلتر review=pending. نحفظ هذه الهوية قبل قراءة النتائج ولا نأخذها من الادعاء الموجود داخل الرد. هذا سجل مراجعة مصطنع مبسّط، وليس شكل رسائل MCP المعياري أو تعريف أداة Stitch فعلية؛ صيغة الأداة الحقيقية تُراجع في توثيقها.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>صفحة أولى</strong><p dir="ltr" class="font-mono text-left">[A, B] · next=k2</p><p>نحتفظ بالمعرّفات التي ظهرت. وجود k2 يعني أن الفحص لم يكتمل.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>صفحة تالية</strong><p dir="ltr" class="font-mono text-left">cursor=k2 · [C] · next=null</p><p>نراجع أنها لنفس المشروع والإصدار وسياق القراءة والفلتر وللمؤشر المتوقع. في عقد العينة فقط null الصريح يعني نهاية القائمة.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> ما الفرق بين صفحة فارغة مع مؤشر متابعة وصفحة أخيرة فارغة؟ ماذا يحدث لو تكرر المؤشر، أو رجعت صفحة من إصدار آخر، أو تكرر معرّف داخل الصفحات؟ ولو وصل النص <bdi dir="ltr"><code>"C"</code></bdi> بدل قائمة المعرّفات <bdi dir="ltr"><code>["C"]</code></bdi>، هل يجوز اعتبار الشاشة موجودة؟</p>
    <p class="mt-2 leading-7"><strong>عقد العينة:</strong> كل صفحة قاموس، و<code dir="ltr">ids</code> قائمة (قد تكون فارغة) من نصوص غير فارغة وليست مسافات فقط. مؤشر المتابعة إما <code dir="ltr">null</code> الصريح أو نص غير فارغ وليس مسافات فقط. لا نطبّع هوية المعرّف أو المؤشر؛ نقارن النص الأصلي. النص المفرد، الأرقام، الكائنات وغياب القائمة لا تُحوّل تلقائيًا إلى بيانات صحيحة. نفحص شكل الصفحة قبل إضافة معرّفاتها، ونضع حدًا تدريبيًا أقصاه ثلاث صفحات وخمسة معرّفات مقبولة. بلوغ الحد بصفحة أخيرة صريحة يختلف عن بلوغه مع مؤشر متابعة. لا نعمّم هذا العقد على أدوات MCP الحقيقية.</p>
    <div id="mcp-wire-pagination-contrast" class="mt-4 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
      <p class="font-bold">السجل التدريبي مقابل رد MCP المعياري (إصدار <bdi dir="ltr">2026-07-28</bdi>)</p>
      <p>هذه المقارنة تخص حقول نتيجة طلب قائمة مثل <code dir="ltr">tools/list</code> بعد التحقق من صحة الرد، لا سجلاً ناقصًا أو رد أداة تصميم مخصصًا.</p>
      <ul class="mt-2 list-disc space-y-2 ps-5">
        <li>في رد قائمة معياري صحيح: غياب حقل <code dir="ltr">nextCursor</code> يعني نهاية هذه القائمة.</li>
        <li>في رد قائمة معياري صحيح: <bdi dir="ltr"><code>nextCursor: ""</code></bdi> مؤشر متابعة صالح، وليس نهاية. مرّر النص كما هو؛ فحص <bdi dir="ltr"><code>if (nextCursor)</code></bdi> وحده يخطئ هنا.</li>
        <li>في سجل المضيف المصطنع أدناه: غياب <code dir="ltr">next_cursor</code> يعني أن التغطية غير معلومة، والنص الفارغ مرفوض حسب عقد العينة. لا تستخدم هذا العقد لفحص الرد المعياري.</li>
      </ul>
      <p class="mt-2"><bdi dir="ltr"><code>resultType: "complete"</code></bdi> قد يرافق مؤشر متابعة؛ اكتمال رد واحد لا يعني اكتمال كل الصفحات. وحتى اكتمال سرد الأدوات يخص ما أتاحه الخادم ضمن الصلاحية والسياق الحاليين؛ الأدوات قد تتغير مع الوقت أو التفويض على مستوى الطلب، ولا يثبت السرد لقطة ثابتة أو كل قدرات الخادم.</p>
      <p class="mt-2">مقارنة من التوثيق فقط، لا اتصال فعلي أو تحقق من صلاحية. المصادر (تحتاج إنترنت): <a href="https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination" class="underline">Pagination</a> · <a href="https://modelcontextprotocol.io/specification/2026-07-28/server/tools#capabilities" class="underline">Tools: Capabilities</a>.</p>
    </div>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي <bdi dir="ltr"><code>mcp_page_review_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python mcp_page_review_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). لا اتصال بالأدوات أو بالشبكة؛ نفحص سجلات معدّة يدويًا داخل الذاكرة، ولا نطلب صلاحيات إضافية أو نتبع مؤشرًا من مصدر حقيقي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mcp_page_review_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اكتمال صفحات الأداة">نسخ</button></div>
      <pre class="code-content"><code># Simplified, synthetic review transcript; NOT the MCP wire format.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Host-reviewed scope: project, revision, reader context, exact filter.
SCOPE = ("training-project-A", "revision-2", "reader-A", "review=pending")
OTHER_READER = ("training-project-A", "revision-2", "reader-B", "review=pending")
OTHER_FILTER = ("training-project-A", "revision-2", "reader-A", "review=approved")
TARGET = "C"
MAX_PAGES = 3
MAX_IDS = 5

def page(cursor, next_cursor, ids, scope=SCOPE, error=False):
    return dict(cursor=cursor, next_cursor=next_cursor,
                ids=ids, scope=scope, error=error)

def assess(pages):
    wanted = None
    visited_cursors = {None}
    observed = []

    def finish(status):
        target = ("observed" if TARGET in observed else
                  "not-in-completed-scope" if status == "complete" else "unknown")
        return status, observed, target

    for position, item in enumerate(pages):
        if not isinstance(item, dict):
            return finish("invalid-record")
        if item.get("error") is True:
            return finish("tool-error")
        if item.get("error") is not False:
            return finish("incomplete-record")
        if item.get("scope") != SCOPE:
            return finish("scope-mismatch")
        if "cursor" not in item or item["cursor"] != wanted:
            return finish("cursor-mismatch")
        if "next_cursor" not in item or "ids" not in item:
            return finish("incomplete-record")
        ids = item["ids"]
        nxt = item["next_cursor"]
        if not isinstance(ids, list):
            return finish("invalid-ids")
        if any(not isinstance(value, str) or not value.strip() for value in ids):
            return finish("invalid-ids")
        if nxt is not None and (not isinstance(nxt, str) or not nxt.strip()):
            return finish("invalid-continuation")
        if len(set(ids)) != len(ids) or set(ids).intersection(observed):
            return finish("duplicate-id")
        if len(observed) + len(ids) > MAX_IDS:
            return finish("item-budget")
        observed.extend(ids)
        if nxt is None:
            return finish("complete" if position == len(pages) - 1
                          else "extra-after-end")
        if nxt in visited_cursors:
            return finish("cursor-loop")
        visited_cursors.add(nxt)
        if position + 1 >= MAX_PAGES:
            return finish("page-budget")
        wanted = nxt

    return finish("incomplete")

first = page(None, "k2", ["A", "B"])
last = page("k2", None, ["C"])
missing_next = {k: v for k, v in first.items() if k != "next_cursor"}
cases = [
    ("no page", [], ("incomplete", [], "unknown")),
    ("first only", [first], ("incomplete", ["A", "B"], "unknown")),
    ("two valid pages", [first, last], ("complete", ["A", "B", "C"], "observed")),
    ("final without C", [page(None, None, ["A", "B"])],
     ("complete", ["A", "B"], "not-in-completed-scope")),
    ("empty page continues", [page(None, "k2", []), last],
     ("complete", ["C"], "observed")),
    ("wrong cursor", [first, page("other", None, ["C"])],
     ("cursor-mismatch", ["A", "B"], "unknown")),
    ("wrong revision", [first, page("k2", None, ["C"], ("training-project-A", "revision-3", "reader-A", "review=pending"))],
     ("scope-mismatch", ["A", "B"], "unknown")),
    ("wrong reader", [first, page("k2", None, ["C"], OTHER_READER)],
     ("scope-mismatch", ["A", "B"], "unknown")),
    ("wrong filter", [first, page("k2", None, [], OTHER_FILTER)],
     ("scope-mismatch", ["A", "B"], "unknown")),
    ("other reader first", [page(None, None, ["C"], OTHER_READER)],
     ("scope-mismatch", [], "unknown")),
    ("missing filter in scope", [first, page("k2", None, ["C"], SCOPE[:3])],
     ("scope-mismatch", ["A", "B"], "unknown")),
    ("page error", [first, page("k2", None, ["C"], error=True)],
     ("tool-error", ["A", "B"], "unknown")),
    ("duplicate row", [first, page("k2", None, ["B", "C"])],
     ("duplicate-id", ["A", "B"], "unknown")),
    ("loop", [first, page("k2", "k2", ["C"])],
     ("cursor-loop", ["A", "B", "C"], "observed")),
    ("missing continuation", [missing_next],
     ("incomplete-record", [], "unknown")),
    ("missing error marker", [{k: v for k, v in first.items() if k != "error"}],
     ("incomplete-record", [], "unknown")),
    ("extra after end", [page(None, None, ["A", "B"]), last],
     ("extra-after-end", ["A", "B"], "unknown")),
    ("text instead of list", [page(None, None, "C")],
     ("invalid-ids", [], "unknown")),
    ("null ids", [first, page("k2", None, None)],
     ("invalid-ids", ["A", "B"], "unknown")),
    ("numeric id", [first, page("k2", None, ["C", 1])],
     ("invalid-ids", ["A", "B"], "unknown")),
    ("object id", [first, page("k2", None, ["C", {"id": "D"}])],
     ("invalid-ids", ["A", "B"], "unknown")),
    ("blank id", [first, page("k2", None, ["C", " "])],
     ("invalid-ids", ["A", "B"], "unknown")),
    ("list continuation", [first, page("k2", [], ["C"])],
     ("invalid-continuation", ["A", "B"], "unknown")),
    ("empty continuation", [first, page("k2", "", ["C"])],
     ("invalid-continuation", ["A", "B"], "unknown")),
    ("blank continuation", [first, page("k2", " ", ["C"])],
     ("invalid-continuation", ["A", "B"], "unknown")),
    ("malformed page", [first, None],
     ("invalid-record", ["A", "B"], "unknown")),
    ("empty final list", [first, page("k2", None, [])],
     ("complete", ["A", "B"], "not-in-completed-scope")),
    ("exact both limits", [first, page("k2", "k3", ["D", "E"]),
     page("k3", None, ["F"])],
     ("complete", ["A", "B", "D", "E", "F"], "not-in-completed-scope")),
    ("distinct cursors exceed page budget", [first, page("k2", "k3", ["D"]),
     page("k3", "k4", ["E"]), page("k4", None, ["C"])],
     ("page-budget", ["A", "B", "D", "E"], "unknown")),
    ("observed within page budget", [page(None, "k2", []),
     page("k2", "k3", ["C"]), page("k3", "k4", [])],
     ("page-budget", ["C"], "observed")),
    ("too many ids in next page", [first, page("k2", None, ["C", "D", "E", "F"])],
     ("item-budget", ["A", "B"], "unknown")),
    ("five ids then empty final page", [first, page("k2", "k3", ["C", "D", "E"]),
     page("k3", None, [])], ("complete", ["A", "B", "C", "D", "E"], "observed")),

]
for label, pages, expected in cases:
    actual = assess(pages)
    assert actual == expected, (label, actual, expected)
    print(label, "|", *actual)

print("Synthetic transcript only; live MCP and access checks NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج: اكتمال القائمة غير ظهور عنصر واحد</summary>
      <ul class="mt-3 grid gap-2 text-sm leading-7 list-none">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>ناقص:</strong> غياب الصفحات أو وصول الأولى فقط لا يحسم وجود C. الصفحة الفارغة مع مؤشر متابعة ليست نهاية؛ لو وصلت الصفحة التالية الصحيحة، تسجل C كما ظهرت.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>نهاية صريحة:</strong> إذا اكتمل التسلسل الصحيح ضمن نطاق العينة دون C، التقرير يقول <bdi dir="ltr">not-in-completed-scope</bdi>، وليس أنها غير موجودة عالميًا أو غير قابلة للوصول بأي حساب.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>صفحة غير مطابقة:</strong> المؤشر الخطأ، تبدل الإصدار، الخطأ أو تكرار معرّف: توقف المراجعة، احتفظ بالمعرّفات المقبولة السابقة، ولا تدمج محتوى الصفحة المخالفة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>نفس المشروع والإصدار، نطاق آخر:</strong> لو وصلت C من reader-B لا ندمجها في سجل reader-A، ولو انتهت صفحة من فلتر review=approved فارغة لا نعلن غياب C عن review=pending. حتى الصفحة الأولى ذات سياق مختلف أو سجل النطاق الناقص بلا فلتر تُرفض. النهاية المقبولة ضمن الفلتر والسياق المحددين لا تعني غياب العنصر عن المشروع كله. هذه مقارنة لهوية نطاق يراجعها المضيف في سجل اصطناعي، وليست إثباتًا لهوية حساب أو تفويض وصول فعلي.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>شكل غير صالح:</strong> النص المفرد "C" كان يمكن أن يُقرأ كحروف؛ الآن يرفض كقائمة غير صالحة. معرّف غير نصي أو فارغ، أو مؤشر غير صالح (حتى النص الفارغ) يجعل النتيجة غير مكتملة قبل دمج أي معرّف من الصفحة. لا نعدّ <bdi dir="ltr">invalid-ids</bdi> أو <bdi dir="ltr">invalid-continuation</bdi> غيابًا مؤكدًا لـ C. القائمة الفارغة الصحيحة مع null الصريح يمكن أن تنهي النطاق.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>حدود القراءة:</strong> نهاية صريحة في الصفحة الثالثة مع خمسة معرّفات مقبولة تسمح بحسم الغياب ضمن النطاق. أما مؤشرات k2 وk3 وk4 المختلفة فلا تعني أن القراءة محدودة؛ إذا بقي مؤشر بعد الصفحة الثالثة، النتيجة page-budget، ولا نقيّم الصفحة الرابعة ولو ظهر فيها C. ولو ظهرت C في الصفحات المقبولة، نسجّل ظهورها مع بقاء التغطية ناقصة. الصفحة الثانية التي تجعل العدد ستة تُرفض كاملة بـitem-budget دون إضافة C منها. بلوغ خمسة معرّفات ليس نهاية بحد ذاته؛ قد تنهي صفحة ثالثة فارغة التسلسل بنجاح. هذه حدود قبول سجلات مصطنعة، وليست حدّ ذاكرة أو إثبات أن طلبًا فعليًا لم يُرسل.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>مؤشر مكرر:</strong> لا تكرر الاستدعاء بلا نهاية. في العينة C ظهرت في صفحة مقبولة لكن المؤشر عاد لنفسه؛ نسجّل ظهورها مع بقاء القائمة غير مكتملة. غياب حقل المتابعة ليس null صريحًا.</li>
      </ul>
      <p class="mt-3 leading-7">هذه نتائج تصنيف سجلات معروفة، لا ضمان لقطة ثابتة من خدمة حقيقية. حتى لو كانت القائمة مكتملة، لازم نعرف نطاق الحساب والفلاتر ومصدر البيانات وهل تتغير بين الطلبات.</p>
    </details>
    <p class="mt-3 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/MCP_CONFIG_REVIEW.md</code></bdi> وثّق نطاق القراءة المأذون وسياق الحساب والفلتر المعتمدين عند المضيف، شكل البيانات المقبول، المؤشرات المستهلكة وحالة كل صفحة والنتيجة الناقصة أو المكتملة، بدون بيانات خاصة أو أسرار. إذا ما في نهاية مؤكدة لا تتوسع تلقائيًا في صلاحيات القراءة. هذا الفحص لا يختبر MCP أو صلاحيات حقيقية أو استدعاء فعلي؛ سجّل الفحص الحقيقي «لم يُنفّذ» إذا لم تجرّبه.</p>
    <a href="#mcp-tool-result-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لمختبر نتيجة طلب القراءة المفرد</a>
    <!-- reader-example-return:mcp-page-coverage-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mcp-trace-scope-proof">
    <h4 id="mcp-trace-scope-proof" class="text-lg font-black">مختبر سجلات MCP: رقم الطلب نفسه، بس من أي اتصال؟</h4>
    <p class="mt-2 leading-7">المضيف قد يجمع سجلات من أكثر من عميل واتصال، أو من تشغيل سابق. في عينة التدريب سنسجل مع كل ردٍّ معرّف العميل والتشغيل ومعرّف الطلب كما ربطها المضيف نفسه. لا نفترض أن الرقم ٧ وحده مفتاح عالمي لكل السجلات. هذه أسماء اصطناعية لسجل مراجعة محلي، مش حقولًا إضافية إلزامية في رسالة بروتوكول MCP، ومش معلومات تسجيل دخول أو معرّفات جلسات حقيقية.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>المطلوب</strong><p class="mt-1 break-all text-sm" dir="ltr"><code>design-client / run-2 / 7</code></p><p class="mt-1 text-sm leading-7">نحتاج إثبات قراءة الشاشة A على V2 من هذا التشغيل.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>سجلات أخرى</strong><p class="mt-1 break-all text-sm" dir="ltr"><code>docs-client / run-2 / 7</code><br><code>design-client / run-1 / 7</code></p><p class="mt-1 text-sm leading-7">حتى لو كانت الشاشة والنسخة متطابقتين، لا تثبتان طلب العميل المطلوب في التشغيل الثاني.</p></div>
    </div>
    <p class="leading-7">تخيّل أن سجلًا جمع الردود المكتملة فقط. بعد مطابقة المصدر والتشغيل والرقم، افحص المحتوى. لو سجلنا صفين لنفس الطلب، ما بنعرف من الصفوف وحدها إذا كان إعادة تسجيل أو تعارضًا؛ احتفظ بالمشاهدتين وراجع المصدر بدل اختيار أول أو آخر صف بصمت. ولو معك رد مطابق وصف آخر ناقص المصدر، افصل دليل المطابقة عن سؤال اكتمال سجل الطلب.</p>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>mcp_trace_scope_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python mcp_trace_scope_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). البيانات مؤلفة في الذاكرة؛ يجري فحص المطابقة على سجلات افتراضية، لا إرسال طلب ولا قراءة سجل فعلي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mcp_trace_scope_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نطاق سجل MCP">نسخ الكود</button></div>
      <pre class="code-content"><code># Synthetic host log, not MCP wire messages or actual credentials.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

TARGET = ("design-client", "run-2", 7)
EXPECTED = ("screen-A", "V2")
GOOD = (*TARGET, *EXPECTED)


def review(rows):
    matches = [
        row for row in rows
        if row[0] == TARGET[0]
        and row[1] == TARGET[1]
        and row[2] == TARGET[2]
    ]
    possible = [
        row for row in rows
        if row[2] == TARGET[2] and None in row[:2]
        and row[0] in (None, TARGET[0])
        and row[1] in (None, TARGET[1])
    ]
    if not matches:
        return "provenance-unknown" if possible else "no-target-reply"
    if len(matches) &gt; 1:
        values = {row[3:] for row in matches}
        return "conflicting-log" if len(values) &gt; 1 else "duplicate-log"
    if matches[0][3:] != EXPECTED:
        return "content-mismatch"
    if possible:
        return "matched-with-unresolved-log"
    return "matches-fixture"


other_client = ("docs-client", "run-2", 7, "screen-A", "V2")
old_run = ("design-client", "run-1", 7, "screen-A", "V2")
other_id = ("design-client", "run-2", 8, "screen-A", "V2")
unknown = (None, None, 7, "screen-A", "V2")
partial_target = ("design-client", None, 7, "screen-A", "V1")
partial_other = ("docs-client", None, 7, "screen-A", "V2")
partial_old = (None, "run-1", 7, "screen-A", "V2")
partial_other_id = (None, None, 8, "screen-A", "V2")
old_value = (*TARGET, "screen-A", "V1")
cases = [
    ("right-among-others", [other_client, GOOD, old_run], "matches-fixture"),
    ("other-client-only", [other_client], "no-target-reply"),
    ("old-run-only", [old_run], "no-target-reply"),
    ("other-id-only", [other_id], "no-target-reply"),
    ("missing-provenance", [unknown], "provenance-unknown"),
    ("duplicate-log", [GOOD, GOOD], "duplicate-log"),
    ("conflicting-log", [GOOD, old_value], "conflicting-log"),
    ("wrong-revision", [old_value], "content-mismatch"),
    ("no-record", [], "no-target-reply"),
    ("partial-target", [partial_target], "provenance-unknown"),
    ("known-other-client", [partial_other], "no-target-reply"),
    ("known-old-run", [partial_old], "no-target-reply"),
    ("different-request-id", [partial_other_id], "no-target-reply"),
    ("matched-with-possible-extra", [GOOD, partial_target], "matched-with-unresolved-log"),
    ("matched-with-excluded-extra", [GOOD, partial_other, partial_old], "matches-fixture"),
]
for name, rows, expected in cases:
    result = review(rows)
    assert result == expected, (name, result, expected)
    print(name, result, "mcp-not-run")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن الحالات الخمس عشرة</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">right-among-others</bdi>: الرد المطلوب موجود ضمن سجلات أخرى بنفس الرقم؛ نربطه بالمصدر الصحيح فقط.</li>
        <li><bdi dir="ltr">other-client-only</bdi> و<bdi dir="ltr">old-run-only</bdi> و<bdi dir="ltr">other-id-only</bdi>: ما عندنا رد للطلب المحدد في العينة. عدم وجود رد في السجل لا يثبت أن الخادم لم ينفّذ.</li>
        <li><bdi dir="ltr">missing-provenance</bdi>: المحتوى يبدو صحيحًا والرقم نفسه لكن المصدر غير معروف؛ لا تنسبه للاتصال الصحيح.</li>
        <li><bdi dir="ltr">duplicate-log</bdi>: صفان متطابقان ليسا دليلين مستقلين. <bdi dir="ltr">conflicting-log</bdi>: صفان لنفس مفتاح السجل بقيم مختلفة؛ افحص مصدر الالتباس. لا نقرر أيهما الرد الصحيح من الترتيب هنا.</li>
        <li><bdi dir="ltr">wrong-revision</bdi>: المصدر صحيح لكن النسخة غلط. <bdi dir="ltr">no-record</bdi>: لا يوجد رد مسجل للطلب، والنتيجة الفعلية غير مثبتة.</li>
        <li><strong>مصدر جزئي:</strong> سجل من العميل الصحيح برقم 7 وتشغيل مجهول يحتمل أنه من الطلب المقصود، فحكم المصدر غير مؤكّد. أما سجل معروف أنه من docs-client مع تشغيل مجهول، أو معروف أنه من run-1 مع عميل مجهول، أو برقم 8، فلا يمكن نسبته لهذا الطلب حسب مفتاح العينة.</li>
        <li><strong>رد مطابق وصف محتمل إضافي:</strong> الرد الكامل يثبت المطابقة في العينة، لكن صف العميل الصحيح والتشغيل المجهول يحمل V1؛ لا نعلن أن سجل الطلب فريد ومكتمل ولا نحكم على الصف المجهول بأنه رد متعارض مؤكد. نحتفظ بالرد المطابق ونسجل <bdi dir="ltr">matched-with-unresolved-log</bdi> ونراجع مصدر الصف الثاني. الرد الكامل مع صفوف مستبعدة قطعًا يبقى matches-fixture. ولو كانت المطابقات الموثقة نفسها متعددة أو خاطئة نعطي الأولوية لذلك العيب المحقق، مع حفظ كل الصفوف للمراجعة.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب حذف قيد العميل أو التشغيل أو رقم الطلب من المطابقة، ثم تجاهل شرط وجود أكثر من صف؛ الفحوص تكشف الفرق. أعد الشفرة الأصلية.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/MCP_CONFIG_REVIEW.md</code></bdi> سجّل معرّفات تدريبية محلية غير حساسة تربط الدليل بالطلب والاتصال والتشغيل، وحالة السجل ومطابقة الإصدار. خذ الربط من سجل المضيف الموثوق، مش من ادّعاء داخل المحتوى. افصل فحص السجل عن صلاحية القراءة وعن نتيجة تشغيل الخدمة؛ كل سطر <bdi dir="ltr">mcp-not-run</bdi>.</p>
    <p class="mt-2"><a href="#mcp-tool-result-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع نتيجة طلب الأداة المفرد</a></p>
    <!-- reader-example-return:mcp-trace-scope-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mcp-tool-binding-proof">
    <h4 id="mcp-tool-binding-proof" class="text-lg font-black">مختبر MCP: نفس اسم الأداة، هل تعني نفس التفويض؟</h4>
    <p class="mt-2 leading-7">في مضيف تدريبي، خادمان اصطناعيان يعلنان نفس الاسم <bdi dir="ltr"><code>set_review_state</code></bdi> ونفس مخطط المدخلات. المستخدم وافق على خطة تغيير شاشة A في الاتصال design-A / run-1، لا في design-B الذي يملك الاسم نفسه. اختيار أول أداة حسب الاسم قد يوجّه الخطة إلى اتصال مختلف. كذلك قد يعاد الاتصال أو تتغير مواصفات الأداة بعد المراجعة، حتى لو ظل اسمها نفسه والمدخلان نفسيهما.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>توقّع الاتجاه الخاطئ</strong><p class="mt-1 text-sm leading-7">قائمة المضيف في هذا المثال تبدأ بـ design-B. البحث باسم الأداة وحده يختار B. لا تنقل قرار المستخدم إلى B بسبب تطابق الاسم أو المخطط.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>مرجع المراجعة مستقل</strong><p class="mt-1 text-sm leading-7">نربط القرار بمفتاح الاتصال والتشغيل واسم الأداة وبصمة الوصف الفعلي والمعاملات الدقيقة. عند تغير وصف الأداة أو مخططها، أو انتهاء سياق الاتصال، نعيد المراجعة بدل استخدام الموافقة القديمة.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>mcp_tool_binding_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python mcp_tool_binding_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi>). كل القوائم والاتصالات والموافقات مصطنعة في ذاكرة البرنامج. البصمة من الوصف الذي سجّله المضيف في العينة، وليست حقلًا إلزاميًا في MCP أو إثبات هوية أو سلوك الخادم. نختار JSON مرتب المفاتيح لهذا العقد البسيط فقط؛ لا نعرّف تطبيع كل مدخلات MCP. حتى النجاح يعيد خطة محلية دون تنفيذ الأداة أو أي كتابة. في عينة ثانية، نفترض أن الموافقة مشروطة بنسخة الشاشة التي راجعها المستخدم، ونفحص النسخة من مرجع مستقل عند إعادة مراجعة الخطة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mcp_tool_binding_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ربط تفويض أداة MCP">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
import hashlib

TOOL = "set_review_state"
A = ("design-A", TOOL)
B = ("design-B", TOOL)
ORIGINAL = {
    "description": "Change a local review state",
    "inputSchema": {
        "type": "object",
        "properties": {"screen": {"type": "string"}, "state": {"type": "string"}},
        "required": ["screen", "state"],
        "additionalProperties": False,
    },
}
CHANGED = {
    **ORIGINAL,
    "inputSchema": {
        **ORIGINAL["inputSchema"],
        "properties": {
            **ORIGINAL["inputSchema"]["properties"],
            "notify": {"type": "boolean"},
        },
    },
}
ARGS = {"screen": "A", "state": "reviewed"}

def canonical(value):
    return json.dumps(value, sort_keys=True, separators=(",", ":"))

def digest(descriptor):
    return hashlib.sha256(canonical(descriptor).encode("utf-8")).hexdigest()

def binding(key, session, descriptor, args):
    return (key[0], session, key[1], digest(descriptor), canonical(args))

# Trusted fixture of host-observed catalog and connections, not tool replies.
CATALOG = {B: ORIGINAL, A: ORIGINAL}
SESSIONS = {"design-A": "run-1", "design-B": "run-1"}
GRANT = binding(A, SESSIONS["design-A"], ORIGINAL, ARGS)

# Bad lookup: a tool name alone can resolve to the other connection.
by_name = next(key for key in CATALOG if key[1] == TOOL)
assert by_name == B
print("name-only lookup: design-B, not the intended design-A")

def review(key, args, catalog, sessions, approved, enabled):
    # This is a local planning gate, not a transport or permission implementation.
    descriptor = catalog.get(key)
    session = sessions.get(key[0])
    if descriptor is None or session is None:
        return ("unavailable", None)
    if key not in enabled:
        return ("capability-disabled", None)
    if approved is None:
        return ("approval-required", None)
    actual = binding(key, session, descriptor, args)
    if actual[:3] != approved[:3]:
        return ("connection-or-tool-mismatch", None)
    if actual[3] != approved[3]:
        return ("descriptor-changed", None)
    if actual[4] != approved[4]:
        return ("arguments-changed", None)
    # A plan only. No dispatch, mutation or execution.
    return ("planning-match", key)

cases = [
    ("exact", A, ARGS, CATALOG, SESSIONS, GRANT, {A,B}, ("planning-match",A)),
    ("other server", B, ARGS, CATALOG, SESSIONS, GRANT, {A,B},
     ("connection-or-tool-mismatch",None)),
    ("new connection", A, ARGS, CATALOG, {**SESSIONS,"design-A":"run-2"}, GRANT, {A,B},
     ("connection-or-tool-mismatch",None)),
    ("changed descriptor", A, ARGS, {**CATALOG,A:CHANGED}, SESSIONS, GRANT, {A,B},
     ("descriptor-changed",None)),
    ("changed arguments", A, {"screen":"B","state":"reviewed"}, CATALOG, SESSIONS, GRANT, {A,B},
     ("arguments-changed",None)),
    ("disabled", A, ARGS, CATALOG, SESSIONS, GRANT, {B}, ("capability-disabled",None)),
    ("missing", A, ARGS, {B:ORIGINAL}, SESSIONS, GRANT, {A,B}, ("unavailable",None)),
    ("no approval", A, ARGS, CATALOG, SESSIONS, None, {A,B}, ("approval-required",None)),
    ("same args different order", A, {"state":"reviewed","screen":"A"}, CATALOG, SESSIONS, GRANT,
     {A,B}, ("planning-match",A)),
]
for label, key, args, catalog, sessions, approval, enabled, expected in cases:
    result = review(key, args, catalog, sessions, approval, enabled)
    assert result == expected, (label, result)
    print(f"{label}: {result[0]}; route={result[1]}")

# Independent policy: approval applies to a particular observed revision.
# The host fixture supplies revisions, not the tool's response text.
revisions = {("design-A", "A"): "REV-1", ("design-B", "A"): "REV-1"}
approved_revision = revisions[("design-A", "A")]

def review_revision(key, args, catalog, sessions, approved, enabled,
                    observed, reviewed_revision):
    decision = review(key, args, catalog, sessions, approved, enabled)
    if decision[0] != "planning-match":
        return decision
    current = observed.get((key[0], args["screen"]))
    if current is None or reviewed_revision is None:
        return ("resource-revision-unknown", None)
    if current != reviewed_revision:
        return ("resource-revision-changed", None)
    return ("planning-match", key)

revision_cases = [
    ("same revision", revisions, approved_revision, GRANT, ("planning-match", A)),
    ("new revision", {**revisions, ("design-A", "A"): "REV-2"},
     approved_revision, GRANT, ("resource-revision-changed", None)),
    ("only other server known", {("design-B", "A"): "REV-1"},
     approved_revision, GRANT, ("resource-revision-unknown", None)),
    ("no reviewed revision", revisions, None, GRANT, ("resource-revision-unknown", None)),
    ("approval revoked", revisions, approved_revision, None, ("approval-required", None)),
    # A separate, explicitly reviewed synthetic grant for REV-2, not auto-updated.
    ("fresh revision review", {**revisions, ("design-A", "A"): "REV-2"},
     "REV-2", GRANT, ("planning-match", A)),
]
for label, observed, reviewed, grant, expected in revision_cases:
    result = review_revision(A, ARGS, CATALOG, SESSIONS, grant, {A,B},
                             observed, reviewed)
    assert result == expected, (label, result)
    print(f"{label}: {result[0]}; route={result[1]}")

print("Host fixture only; dispatch, MCP, identity and actual permissions NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف متى تبقى الخطة على اتصالها الصحيح</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>البحث بالاسم وحده اختار design-B. المطابقة الكاملة تسمح بخطة A فقط، وترفض الخادم الآخر وإعادة الاتصال حتى لو لم تتغير البيانات.</li>
        <li>في الوصف الجديد أُضيف حقل اختياري notify. لا نثبت ما يفعله الخادم بهذا الحقل ولا نعيد استخدام التفويض القديم لأن نفس الأسماء ما زالت موجودة. تغيير الشاشة من A إلى B يرفض المعاملات أيضًا؛ إعادة ترتيب مفاتيح JSON في العينة وحدها لا تغير الخطة.</li>
        <li>غياب الأداة أو تعطيل القدرة أو غياب الموافقة يمنع الخطة. لا يعني planning-match أن الأداة نُفّذت أو أن الصلاحية التقنية في خدمة فعلية تحققت.</li>
        <li>في العينة الثانية، وافق المستخدم افتراضيًا على الشاشة A عند REV-1. نفس الاتصال والأداة والمعاملات بعد تغير الشاشة إلى REV-2 لا تكفي؛ النتيجة resource-revision-changed دون مسار. إذا كانت نسخة A مجهولة، لا يمكن استعارة REV-1 من الشاشة A على design-B؛ النتيجة resource-revision-unknown. غياب النسخة التي راجعها المستخدم أو سحب الموافقة يمنع الخطة. المراجعة المستقلة لـREV-2 فقط تعيد planning-match. المساواة هنا لا تضمن أن النسخة لا تتغير بين الفحص والتنفيذ؛ لا اتصال أو حفظ أو شرط كتابة ذري في هذه التجربة.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/MCP_CONFIG_REVIEW.md</code></bdi> وثّق مصدر هوية الأداة كما يعرفه المضيف، ونسخة تعريفها ومن وافق على أي فعل وما الذي يبطل الموافقة. إذا كانت الموافقة مرتبطة بنسخة مورد، سجّل مصدر نسخة موثوقًا وتحقق من دعم شرط الكتابة على النسخة المتوقعة قبل أي تنفيذ حقيقي؛ لا تستخدم مجرد إعادة القراءة كضمان ذري. البصمة وحدها لا تمنع تبدّل سلوك خادم بنفس الوصف؛ يلزم تحقق فعلي من هوية المصدر وقدراته وحدود الصلاحيات. عند غموض المصدر أو تغيّر النطاق اطلب مراجعة مستقلة بدل استدعاء آخر بالاسم نفسه. هذا نموذج قرار افتراضي لا يختبر بروتوكولًا أو خادمًا أو إذنًا فعليًا. مثال للنسخ فقط، لا تنزيل مستقل. <a href="#mcp-result-authority-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع لماذا رد الأداة لا يمنح التفويض</a>.</p>
    <!-- reader-example-return:mcp-tool-binding-proof -->
  </section>

  <!-- 4. Security & Configuration -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. أمان التكوين وحماية الأسرار في MCP</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يتبع شكل ملف MCP وموقعه المضيف وإصداره؛ مثال JSON أدناه يوضح حقولاً شائعة في بعض المضيفات فقط، وليس صيغة عامة أو جاهزة للنسخ إلى كل أداة. راجع وثائق المضيف والخادم قبل الإعداد:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>عزل ملفات تكوين MCP:</strong> إعدادات خوادم MCP التي تحتوي على مفاتيح API أو توكنز تُحفظ في مجلد الإعدادات المحلي الخاص بالمحرر (وليس داخل المستودع العام المرفوع إلى GitHub).</li>
      <li><strong>مبدأ الصلاحيات الأقل (Least Privilege):</strong> لا تفعّل إلا خوادم MCP التي تحتاجها بالفعل للمهمة الحالية؛ لمنع التداخل وحماية النظام.</li>
      <li><strong>المسار البديل اليدوي:</strong> إذا تعذر تثبيت خادم MCP أو لم يدعمه محرر الطالب، يظل بإمكان المتعلّم دائماً تصدير التصاميم والبيانات يدوياً وتضمينها في ملفات المشروع دون أي عائق في المسار التعليمي.</li>
    </ul>
    <section class="my-6 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4" aria-labelledby="mcp-folder-scope-title">
      <h4 id="mcp-folder-scope-title" class="text-lg font-black">المجلد محدّد. هل صار للقراءة فقط؟</h4>
      <p class="mt-2 text-sm leading-7">في BorrowHub التعليمي، المطلوب مراجعة ملف تصميم من نسخة تجريبية. تكوين الخادم يحدد مجلد العينة، لكن الخادم يعلن أدوات قراءة وكتابة. هل هذا مناسب لمهمة قراءة فقط؟</p>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold">افتح قرار حدود الوصول</summary>
        <p class="text-sm leading-7"><strong>المجلد يحدد أين، والقراءة فقط تحدد ماذا.</strong> اختيار مجلد العينة لا يمنع تعديل الملفات داخله. استخدم تقييدًا للقراءة فقط يدعمه الخادم أو البيئة، وراجعه حسب الوثائق المعتمدة لإصدارك. الطلب «لا تعدّل» توجيه للوكيل، مش قفل يمنع الكتابة.</p>
        <p class="mt-2 text-sm leading-7">اقصر الوصول على نسخة تجريبية لا تحتوي أسرارًا أو بيانات أشخاص. إذا ما قدرت تتحقق من منع الكتابة، استخدم تصديرًا يدويًا بدل منح الوكيل كتابة ما بتحتاجها. سجّل ما تحقّقت منه فعلًا، أو «لم يُشغّل».</p>
      </details>
      <p class="mt-2 text-sm leading-7"><a class="underline" href="https://github.com/modelcontextprotocol/modelcontextprotocol/blob/main/docs/docs/2026-07-28/tutorials/security/local-server-security.mdx">إرشادات أمان خوادم MCP المحلية</a></p>
    </section>

    <!-- LTR Code Snippet: MCP Configuration Example -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Illustrative JSON placeholders — not runnable</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ التكوين';},2000);})" aria-label="نسخ التكوين">نسخ التكوين</button>
      </div>
      <pre class="code-content"><code>{
  "mcpServers": {
    "design-reference-demo": {
      "command": "PLACEHOLDER_VERIFIED_EXECUTABLE",
      "args": ["PLACEHOLDER_DOCUMENTED_OPTIONS", "PLACEHOLDER_SYNTHETIC_FOLDER"]
    }
  }
}</code></pre>
    </div>
    <p class="text-sm leading-7">عناصر <bdi dir="ltr">PLACEHOLDER</bdi> مش أوامر جاهزة. لا تستبدلها إلا بعد مراجعة مصدر الخادم وإصداره ومخطط المضيف ونطاق الوصول المطلوب. المثال لا يثبّت حزمة ولا يختبر صلاحيات حقيقية.</p>

    <!-- Visual Diagram: MCP Architecture & Host-Specific Permission Review -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (15): معمارية MCP ومراجعة الصلاحيات بحسب سياسة المضيف</h4>
    <p id="mcp-protocol-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض معمارية MCP بالحجم الكامل" aria-describedby="mcp-protocol-diagram-scroll-help">
      <svg viewBox="0 0 800 320" width="800" height="320" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="معمارية بروتوكول سياق النموذج">
          <rect data-diagram-ground x="0" y="0" width="800" height="320" rx="8" fill="#0f172a"/>
          <!-- Left: User / Host -->
          <rect x="30" y="40" width="210" height="240" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="135" y="75" fill="#60a5fa" font-size="14" font-weight="bold" text-anchor="middle">MCP Host & Client</text>
          <text x="135" y="98" fill="#94a3b8" font-size="11" text-anchor="middle">(Antigravity IDE / Cursor)</text>
          <rect x="50" y="125" width="170" height="35" rx="4" fill="#0f172a"/>
          <text x="135" y="147" fill="#f8fafc" font-size="11" text-anchor="middle">المطور البشري (User)</text>
          <rect x="50" y="175" width="170" height="35" rx="4" fill="#0f172a"/>
          <text x="135" y="197" fill="#38bdf8" font-size="11" text-anchor="middle">AI Agent Controller</text>
          <rect x="50" y="225" width="170" height="35" rx="4" fill="#1e1e38"/>
          <text x="135" y="247" fill="#a78bfa" font-size="11" text-anchor="middle">MCP Client Engine</text>

          <!-- Middle: Host-specific security and permission review -->
          <rect x="290" y="60" width="180" height="200" rx="8" fill="#1e1e38" stroke="#f59e0b" stroke-width="2"/>
          <text x="380" y="95" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">سياسة المضيف</text>
          <text x="380" y="125" fill="#e2e8f0" font-size="11" text-anchor="middle">1. استكشاف القدرات</text>
          <text x="380" y="150" fill="#38bdf8" font-size="10" text-anchor="middle">(Tools / Resources)</text>
          <text x="380" y="180" fill="#e2e8f0" font-size="11" text-anchor="middle">2. مراجعة حسب سياسة المضيف</text>
          <text x="380" y="205" fill="#34d399" font-size="10" text-anchor="middle">التأكيد حسب سياسة المضيف</text>
          <text x="380" y="235" fill="#f87171" font-size="10" text-anchor="middle">راجع عزل الأسرار</text>

          <!-- Arrows -->
          <path d="M 245 150 L 285 150" stroke="#38bdf8" stroke-width="2"/>
          <path d="M 475 150 L 515 150" stroke="#38bdf8" stroke-width="2"/>

          <!-- Right: MCP Servers & Tools -->
          <rect x="520" y="40" width="250" height="240" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="645" y="75" fill="#34d399" font-size="14" font-weight="bold" text-anchor="middle">MCP Servers & Services</text>
          
          <rect x="540" y="105" width="210" height="45" rx="4" fill="#0f172a" stroke="#8b5cf6"/>
          <text x="645" y="125" fill="#c4b5fd" font-size="11" font-weight="bold" text-anchor="middle">Stitch MCP Server (الموضوع 28)</text>
          <text x="645" y="142" fill="#94a3b8" font-size="9" text-anchor="middle">جلب الشاشات والـ Metadata</text>

          <rect x="540" y="160" width="210" height="45" rx="4" fill="#0f172a"/>
          <text x="645" y="180" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">Filesystem Server</text>
          <text x="645" y="197" fill="#94a3b8" font-size="9" text-anchor="middle">قراءة أو كتابة حسب الإذن</text>

          <rect x="540" y="215" width="210" height="45" rx="4" fill="#0f172a"/>
          <text x="645" y="235" fill="#f8fafc" font-size="11" font-weight="bold" text-anchor="middle">Database / Postgres Server</text>
          <text x="645" y="252" fill="#94a3b8" font-size="9" text-anchor="middle">استعلام حسب الدور والنطاق</text>
        </svg>
    </div>
    <section aria-label="شرح معمارية MCP" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>المستخدم يعمل عبر المضيف وعميل MCP. استكشف القدرات والموارد والأدوات التي يعرضها الخادم، دون افتراض أنها مناسبة أو مأذون باستخدامها.</li><li>مراجعة الصلاحية تتبع سياسة المضيف وإعداد الخادم والهوية ونطاق المورد. اتصال MCP لا يثبت صلاحيات القراءة فقط؛ افحص القدرات الفعلية والرفض المتوقع بشكل معزول.</li><li>خوادم التصميم والملفات وقاعدة البيانات أمثلة منفصلة. لا تشارك الأسرار أو تتجاوز النطاق، واستعمل مرجعًا يدويًا مأذونًا إذا تعذّر الربط. الرسم ليس دليل اتصال أو اختبار صلاحيات.</li></ol></section>
  </div>

  <!-- 5. Outputs -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. مخرجات الموضوع والجاهزية لموضوع Stitch MCP</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      وثّق الأدوار في <code>docs/MCP_FOUNDATIONS.md</code>، واكتب في <code>docs/MCP_CONFIG_REVIEW.md</code> أي مسار استخدمت ودليله. المساران مقبولان للتسليم التعليمي إذا وثّقت ما فعلته وحدوده:
    </p>
    <dl class="my-4 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4"><dt class="font-bold">اخترت ربط MCP</dt><dd class="mt-2 text-sm leading-7">راجع سجل الإعداد للمضيف والإصدار والصلاحيات وافصل الملف المحلي عن Git. وثّق حالة إعداد الملف وحالة تشغيل الاتصال منفصلتين؛ إذا ما جربت الاتصال، اكتب «لم يُشغّل».</dd></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4"><dt class="font-bold">اخترت المسار اليدوي</dt><dd class="mt-2 text-sm leading-7">استخدم تصديرًا مأذونًا لشاشة تصميم أو جدول رموز تصميم. في مثال BorrowHub ممكن تسمي الصورة <code dir="ltr" class="break-all">assets/design/loan-form.png</code>؛ الاسم توضيحي، وليس ملف تنزيل هنا. سجّل المرجع وتاريخه أو نسخته، شو نقلت للواجهة، وكيف قارنت النتيجة بالمرجع. اكتب «اتصال MCP: لم يُشغّل»؛ هذا ما بيلغي الدليل اليدوي.</dd></div>
    </dl>
  </div>
</section>
`;

/* =========================================================================
 * EXPORTED TOPIC ITEMS (Topic 24, 25, 26, 27)
 * ========================================================================= */
export const t09Entries: TopicItem[] = [
  {
    id: 'ai-coding-agent',
    number: '24',
    slug: 'ai-coding-agent',
    title: 'وكيل البرمجة بالذكاء الاصطناعي (AI Coding Agent)',
    subtitle: 'مفهوم الوكيل، صلاحيات الملفات والأوامر، إدارة السياق، وأمان الأسرار دون فرض بيئة محددة',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'أدوات التنفيذ البرمجي',
    summary: 'نقل إعداد وكيل البرمجة إلى مدخل تنفيذ الكود بدل إثقال بداية المسار به. شرح دور وكيل البرمجة كمنفذ للمهام البرمجية، نموذج الصلاحيات (قراءة وتعديل الملفات وتشغيل أوامر الطرفية)، إدارة نافذة السياق (Context Window) وتجنب الحشو، إدارة الأسرار والمتغيرات البيئية (.env) وحمايتها من التسريب في Git، مع التأكيد الصارم على حرية اختيار الأداة وعدم فرض أي اشتراك مدفوع.',
    tags: ['Coding Agent', 'Permissions', 'Context Management', 'Secrets Security', '.env', '.gitignore', 'No Vendor Lock-in', 'No Subscription Assumption'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 4,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic24CodingAgentHtml),
    htmlContent: topic24CodingAgentHtml,

    goal: 'تهيئة وكيل البرمجة على مشروع الطالب بفهم عميق لنموذج الصلاحيات وأمان الأسرار والحدود الآمنة لتشغيل الأوامر، وإدارة سياق الملفات بفعالية، دون التقيد بوكيل محدد أو افتراض أي اشتراكات مدفوعة.',
    prerequisites: [
      'النموذج التفاعلي المعتمد (الموضوع 23)',
      'مستودع المشروع الموثق على Git وGitHub (الموضوعان 05 و06)',
      'بيئة عمل برمجية (Node.js ومحرر الكود)',
      'ملاحظة: المواضيع السابقة (1–23) نُفذت تحليلياً وبصرياً دون الحاجة لتثبيت وكلاء برمجة'
    ],
    steps: [
      '1. اختر وكيل البرمجة المناسب لبيئتك (مثل Antigravity CLI/IDE، أو Cursor، أو Claude Code، أو Aider، أو أي بديل مفضل) دون إجبار على تبديل أداتك أو شراء اشتراك.',
      '2. افحص نطاق صلاحيات الوكيل: تأكد من تفعيل صلاحيات قراءة الملفات في مجلد المشروع وحظر الوصول إلى خارج مجلد العمل.',
      '3. اضبط إعدادات تشغيل الأوامر (Terminal Permissions): اجعل الأوامر الحساسة أو التدميرية (مثل rm، drop، git push force) مشروطة بالموافقة اليدوية الصريحة.',
      '4. أنشئ ملف .env.local للأسرار والمفاتيح وتأكد من تضمينه في .gitignore لمنع رفعه إلى GitHub نهائياً.',
      '5. جهّز ملف docs/PROJECT_CONTEXT.md لتقديم سياق مركز وموجز للوكيل دون استنزاف نافذة السياق (Context Window) بملفات غير لازمة.',
      '6. وثّق تعليمات وإعدادات الوكيل المعتمدة لمشروعك في docs/CODING_AGENT_SETUP.md وافحص اتصال الوكيل وقراءته لمجلد المشروع.'
    ],
    promptRefs: [
      'prompt-04-github-documentation-setup',
      'prompt-24-frontend-only-next-js-plan'
    ],
    outputs: [
      'docs/CODING_AGENT_SETUP.md',
      '.env.example',
      '.gitignore (محدث بحماية الأسرار)'
    ],
    checklist: [
      'تأكيد أن المراحل التحليلية والتصميمية السابقة أُنجزت بنجاح دون اشتراط وكيل برمجة.',
      'حرية اختيار وكيل البرمجة دون فرض أداة بعينها أو اشتراط شراء خدمة مدفوعة.',
      'تحديد صلاحيات الملفات وحصر وصول الوكيل داخل حدود مجلد المشروع فقط.',
      'حماية الأسرار والمفاتيح عبر .env وإدراجها الصارم في .gitignore وعدم تضمينها في البرومبتات.',
      'إدارة السياق (Context Management) وتفادي تحميل كامل المستودع عشوائياً لتجنب الهلوسة والنفاد.',
      'توثيق إعدادات الوكيل واختبار تشغيله الأولي على مشروع الطالب في docs/CODING_AGENT_SETUP.md.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 24,
  },
  {
    id: 'google-ai-studio',
    number: '25',
    slug: 'google-ai-studio',
    title: 'استخدام Google AI Studio في استكشاف النماذج وتوليد الأصول',
    subtitle: 'بيئة تجربة نماذج Gemini، إدارة المفاتيح والتعليمات، وتوليد البيانات التمثيلية (Mock Data) دون تشتيت متطلبات المشروع',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'أدوات التنفيذ البرمجي',
    summary: 'تجربة موثقة لنموذج متاح في Google AI Studio وضبط تعليماته، ثم التحقق من البيانات التمثيلية JSON مقابل ERD وجرد الشاشات. عند تعذر الوصول يمكن إعداد البيانات محلياً، لكن تجربة المنصة تبقى Not Run وغير مكتملة. لا يفترض مفتاح API إلا لتكامل خادمي منفصل.',
    tags: ['Google AI Studio', 'Gemini API', 'System Instructions', 'Mock Data', 'JSON Mode', 'API Keys', 'Rate Limits', 'No Subscription Assumption'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 3,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic25AiStudioHtml),
    htmlContent: topic25AiStudioHtml,

    goal: 'إجراء تجربة موثقة في Google AI Studio ومراجعة بيانات JSON التمثيلية مقابل ERD. إذا تعذر الوصول، أنجز التوثيق والبيانات محلياً وسجّل تجربة المنصة Not Run وغير مكتملة؛ لا يفترض التمرين توليداً مطابقاً أو مفتاح API.',
    prerequisites: [
      'حساب Google فقط إذا اختار المتعلم تجربة Google AI Studio؛ يمكن إكمال التمرين ببيانات اصطناعية محلية دون حساب أو مفتاح',
      'مخطط الكيانات والعلاقات docs/ERD.md (الموضوع 14)',
      'جرد الشاشات docs/SCREEN_INVENTORY.md (الموضوع 20)',
      'وكيل البرمجة المهيأ (الموضوع 24)'
    ],
    steps: [
      '1. اختر نموذجاً من القائمة الحالية في Google AI Studio وسجل اسمه وتاريخ التجربة؛ إذا تعذر الوصول، استخدم المدخل المحلي لإكمال بقية العمل وسجل تجربة المنصة Not Run وغير مكتملة.',
      '2. راجع إعدادات النموذج والتعليمات الظاهرة في إصدارك؛ لا تعتمد اسماً أو معاملاً قديماً من مثال ثابت.',
      '3. اطلب بيانات اصطناعية صغيرة وفق docs/ERD.md وdocs/SCREEN_INVENTORY.md، أو اكتبها يدوياً كتمرين؛ اترك الحقول غير المحددة سؤالاً ولا تستخدم بيانات شخصية.',
      '4. استخدم إخراجاً مقيداً أو JSON mode فقط إذا كان متاحاً للنموذج المختار؛ افحص الناتج الخام نحوياً ثم طابق الحقول والأنواع والمراجع مع ERD قبل استخدامه.',
      '5. لا تنشئ مفتاحاً لمجرد استخدام واجهة الويب؛ أنشئه فقط لتكامل API مقصود، ثم احفظه على الخادم وفق وثائق Next.js وGoogle وتأكد أن ملفه المحلي مستبعد من Git.',
      '6. احفظ البيانات بعد فحص JSON ومطابقة كل حقل ومفتاح مرجعي مع ERD في src/data/mock-data.json، ووثق اسم النموذج وإعداداته ومصدر البيانات أو سبب Not Run في docs/AI_STUDIO_WORKFLOW.md.'
    ],
    promptRefs: [
      'prompt-02-generate-prd-after-grill-me',
      'prompt-24-frontend-only-next-js-plan'
    ],
    outputs: [
      'docs/AI_STUDIO_WORKFLOW.md يتضمن تجربة المنصة الفعلية وإعداداتها؛ إذا لم تُشغّل فسجل Not Run وغير مكتمل',
      'src/data/mock-data.json'
    ],
    checklist: [
      'فهم موضع Google AI Studio كأداة تنفيذ مساعدة بجانب الواجهة وليس شرطاً لمراحل المتطلبات الأولى.',
      'توثيق تجربة Google AI Studio الفعلية وإعداداتها؛ إذا تعذر الوصول فسجل Not Run وغير مكتملة ولا تعتبر البديل المحلي دليلاً على تشغيل المنصة.',
      'فحص JSON والحقول والمراجع مقابل ERD؛ خرج النموذج لا يثبت المطابقة.',
      'إنشاء مفتاح API فقط عند تكامل برمجي مقصود، وعزله على الخادم واستبعاد ملفه المحلي من Git.',
      'تسجيل حدود الإتاحة والأسعار ومعدلات الطلب المعلنة وقت التجربة دون افتراض حصة، وإعداد بديل محلي عند تعذر الوصول.',
      'توثيق تجربة الاستكشاف والبيانات التمثيلية في docs/AI_STUDIO_WORKFLOW.md.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 25,
  },
  {
    id: 'agent-skills',
    number: '26',
    slug: 'agent-skills',
    title: 'المهارات المخصصة (Skills) وتوجيه وكيل البرمجة',
    subtitle: 'تزويد الوكيل بتعليمات تخصصية وسياق منهجي دون حشو نافذة السياق أو تكرار الأوامر',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'أدوات التنفيذ البرمجي',
    summary: 'مفهوم المهارات البرمجية المخصصة (Skills) كتعليمات تخصصية إجرائية ترشد الوكيل لطريقة إنجاز مهام معينة وفق أفضل الممارسات. ترسيخ القاعدة الذهبية: «الوكيل ينفّذ، والمهارة ترشده، وMCP يوصله بالأدوات، وPRD يحدد المطلوب». يوضح الدرس بنية SKILL.md ومقدمة name/description، ويفصل ملف المصدر عن موقع التحميل الخاص بكل وكيل، كما يبين أن وجود الملف لا يثبت اكتشافه أو استخدامه.',
    tags: ['Agent Skills', 'Custom Skills', 'Golden Rule', 'Context Efficiency', 'Skill Architecture', 'Reusable Instructions', 'No Subscription Assumption'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 4,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic26SkillsHtml),
    htmlContent: topic26SkillsHtml,

    goal: 'كتابة مصدر مهارة (Custom Skill) لمشروع الطالب وتوثيق طريقة تحميله الخاصة بالوكيل المختار، ثم اختبار مهمة صغيرة في ذلك الوكيل. إذا تعذر الوصول، سجّل الاختبار Not Run وغير مكتمل؛ القواعد تتبع ملفات المشروع لا افتراضات المثال.',
    prerequisites: [
      'وكيل البرمجة المهيأ (الموضوع 24)',
      'وثيقة متطلبات المنتج docs/PRD.md (الموضوع 03)',
      'قواعد التصميم ومصادرها أو أسئلتها المفتوحة (الموضوع 22؛ إرشاد لا قفل وصول)',
      'توضيح: استخدام Grill Me في الموضوع 02 كان أسلوباً استجوابياً ولا يشترط تثبيت مهارات تقنية مسبقة'
    ],
    steps: [
      '1. استوعب القاعدة الذهبية للمسار الهندسي: Agent ينفّذ، Skill يرشده، MCP يوصله بالأدوات، وPRD يحدد المطلوب.',
      '2. ميّز بين البرومبت (توجيه لحظي لمرة واحدة) والمهارة (Skill: معرفة إجرائية متكررة تُستدعى عند الحاجة لنوع محدد من المهام).',
      '3. حلّل مشكلة «تخمة المهارات» (Skill Bloat): تجنب تفعيل عشرات المهارات غير ذات الصلة حتى لا تستنزف نافذة السياق وتشتت دقة الوكيل.',
      '4. أنشئ مصدر مهارة بصيغة docs/skills/frontend-standards/SKILL.md يتضمن name وdescription ومشغلاً واضحاً ومدخلات وقواعد ومخرجاً قابلاً للفحص؛ طابق القواعد مع ملفات المشروع الفعلية.',
      '5. اتبع دليل الوكيل وإصداره لموقع التحميل أو أرفق المصدر يدوياً، ثم جرّب مهمة صغيرة وسجل النتيجة؛ إن تعذر الاختبار فسجله Not Run وغير مكتمل.',
      '6. وثّق المهارات وطريقة التحميل الفعلية في وكيلك داخل docs/PROJECT_AGENT_SKILLS.md؛ استخدم إرفاق الملف يدويًا عند غياب دعم المهارات، ولا تدّع أنها مثبّتة لمجرد حفظها في docs.'
    ],
    promptRefs: [
      'prompt-25-ui-ux-pro-max-review-before-coding',
      'prompt-27-spec-kit-constitution'
    ],
    outputs: [
      'docs/PROJECT_AGENT_SKILLS.md',
      'docs/skills/frontend-standards/SKILL.md'
    ],
    checklist: [
      'استيعاب دور المهارة (Skill) كمرشد إجرائي للوكيل وتمييزها عن البرومبت الفردي.',
      'ترسيخ القاعدة الذهبية: Agent ينفّذ، Skill يرشده، MCP يوصله بالأدوات، وPRD يحدد المطلوب.',
      'التأكيد على أن مراحل المتطلبات السابقة لم تشترط تثبيت مهارات تقنية أو إيقاف الطالب عندها.',
      'حماية نافذة السياق من التخمة عبر التفعيل الانتقائي للمهارات المرتبطة بالمهمة فقط.',
      'إنشاء مهارة معايير الفرونت إند لمشروع الطالب (Next.js 15, TypeScript, Tailwind, RTL).',
      'توثيق بنية المهارات في docs/PROJECT_AGENT_SKILLS.md دون التقيد بأداة محددة أو اشتراك.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 26,
  },
  {
    id: 'mcp-protocol',
    number: '27',
    slug: 'mcp-protocol',
    title: 'بروتوكول سياق النموذج (MCP - Model Context Protocol)',
    subtitle: 'المعمارية القياسية لربط وكيل البرمجة بالأدوات الخارجية وأمان الصلاحيات قبل ربط Stitch MCP',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'أدوات التنفيذ البرمجي',
    summary: 'تأسيس فهم بروتوكول سياق النموذج (Model Context Protocol - MCP) كمعيار مفتوح يربط المضيف بخوادم تعرض أدوات أو موارد (مثل أنظمة الملفات وقواعد البيانات وStitch MCP لاحقاً). يشرح معمارية Host-Client-Server والقدرات واختلاف سياسات الموافقة وصيغ الإعداد بين المضيفات وحفظ أسرار MCP محلياً، مع مسار يدوي عند تعذر تشغيل MCP.',
    tags: ['MCP', 'Model Context Protocol', 'MCP Architecture', 'Tools & Resources', 'Host Permission Policy', 'Local Config', 'Security Boundaries', 'No Vendor Lock-in'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 5,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic27McpHtml),
    htmlContent: topic27McpHtml,

    goal: 'فهم البنية الأساسية لبروتوكول سياق النموذج (MCP) كطبقة تكامل قياسية بين الوكيل والأدوات، وإدارة صلاحيات وأسرار الخوادم محلياً بأمان، كتمهيد لازم قبل ربط Stitch MCP في الموضوع اللاحق.',
    prerequisites: [
      'وكيل البرمجة المهيأ (الموضوع 24)',
      'مهارات الوكيل وقواعد المشروع (الموضوع 26)',
      'بيئة تشغيل Node.js وnpx فقط إذا اختار المتعلم خادماً يحتاجهما؛ قراءة الدرس والمسار اليدوي لا يتطلبان تثبيتاً',
      'إيضاح: لا يُشترط إعداد MCP في المواضيع السابقة (1–23)؛ المسار كان مستقلاً تماماً'
    ],
    steps: [
      '1. استوعب معمارية MCP: المضيف (Host: وكيل البرمجة أو المحرر)، العميل (MCP Client)، والخادم (MCP Server) الذي يوفر أدوات وموارد عبر بروتوكول موحد.',
      '2. تعرّف على قدرات MCP الثلاث: الأدوات (Tools: دوال تنفيذية)، الموارد (Resources: بيانات للقراءة)، والبرومبتات (Prompts: قوالب استدعاء جاهزة).',
      '3. راجع ما الذي تعرضه الأدوات ومصدر البيانات والأثر المحتمل؛ موافقة المستخدم وسياسة التشغيل يحددهما المضيف ولا يضمنهما البروتوكول وحده.',
      '4. احفظ الاعتمادات محلياً وفق دليل المضيف، ولا تضعها في المستودع أو prompt أو سجل نتائج.',
      '5. اختر ربط MCP بإعداد محلي خاص بالمضيف وعناصر placeholder، أو تصديرًا يدويًا مأذونًا ومحددًا؛ راجع نطاق الوصول قبل اختيار الربط.',
      '6. وثّق الأدوار في docs/MCP_FOUNDATIONS.md، وسجّل دليل المسار المختار في docs/MCP_CONFIG_REVIEW.md. لا تنسب أي نتيجة اتصال لم يُشغّل.'
    ],
    promptRefs: [
      'prompt-22-stitch-mcp-connection-verification'
    ],
    outputs: [
      'docs/MCP_FOUNDATIONS.md',
      'docs/MCP_CONFIG_REVIEW.md: إعداد محلي خاص بالمضيف يحوي placeholders خارج Git إذا اخترت الربط، أو مرجع التصدير اليدوي ودليل مقارنته بالواجهة إذا اخترت المسار اليدوي. حالة اتصال MCP منفصلة.'
    ],
    checklist: [
      'استيعاب معمارية MCP المفتوحة ودورها كجسر قياسي بين الوكيل والأدوات الخارجية.',
      'التأكيد الصارم على أن المتطلبات والتصميمات السابقة لم تشترط وجود MCP لتنفيذها.',
      'فحص قدرات MCP الثلاث: Tools وResources وPrompts ونموذج الصلاحيات المرافق لها.',
      'تطبيق سياسة عزل الأسرار وعدم رفع ملفات تكوين MCP الحاوية على مفاتيح إلى Git، وتوثيق المضيف ومصدر مخططه.',
      'توفر المسار البديل اليدوي في حال لم تدعم بيئة الطالب بروتوكول MCP دون إيقاف المسار.',
      'توثيق أسس ومعمارية البروتوكول في docs/MCP_FOUNDATIONS.md تمهيداً لربط Stitch MCP.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 27,
  },
];
