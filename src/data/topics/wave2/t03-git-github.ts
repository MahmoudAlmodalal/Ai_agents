import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

export const topic05GitHtml = `
      <!-- ==================== TOPIC 05: GIT FOR PROJECT DOCS ==================== -->
      <section id="topic-05-git" class="topic-section">
        <div class="step-badge-group">
          <span class="stage-tag">الموضوع 05</span>
          <span class="step-pill">إدارة النسخ وتوثيق المشروع</span>
          <span class="status-pill verified">أوامر محققة: git-scm.com</span>
        </div>

        <div class="step-header">
          <div class="step-title-wrap">
            <h2 class="step-title">Git: حفظ وثائق المشروع وتتبع النسخ محلياً</h2>
            <div class="step-subtitle">تأسيس المستودع المحلي، حماية الأسرار عبر .gitignore، وتوثيق سجل التغييرات والفروع الآمنة للوثائق</div>
          </div>
        </div>

        <!-- Section Intro Callout -->
        <div class="callout tip">
          <div class="callout-header">
            <span class="callout-icon">💡</span>
            <span>لماذا نبدأ بـ Git لحفظ الوثائق قبل كتابة أي كود؟</span>
          </div>
          <p>
            تتطور متطلبات المشروع وقراراته الهندسية باستمرار خلال مرحلة التحليل والتصميم. إذا قمت بتعديل وثيقة المتطلبات <code>docs/PRD.md</code> أو مواصفات النظام <code>docs/SRS.md</code> دون نظام إدارة نسخ، فلن تتمكن من معرفة <em>لماذا</em> تم تغيير قاعدة عمل معينة، أو الرجوع إلى قرار سابق عند اكتشاف ثغرة، أو التعاون بأمان مع فريقك.
          </p>
          <p>
            <strong>القاعدة الأساسية:</strong> Git ليس مخصصاً للأكواد البرمجية فحسب، بل هو الحافظ الأمين لقراراتك الهندسية وتاريخ وثائق مشروعك منذ اليوم الأول، مع حماية أسرارك وملفاتك الخاصة قبل أن تبدأ.
          </p>
        </div>

        <h3>1. التحقق من البيئة وضبط هوية المطوّر</h3>
        <p>
          تحقق من تثبيت Git. بعد تهيئة المستودع، يمكنك ضبط اسمك وبريدك الإلكتروني لهذا المشروع فقط؛ هذه البيانات تُسجل في كل نقطة حفظ (Commit). لا تستخدم الإعداد العام إلا إذا أردت الهوية نفسها في كل مستودعاتك.
        </p>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">BASH — التحقق والتهيئة [مرجع Git الرسمي: git-scm.com/docs/git-config]</span>
            <button class="copy-btn" type="button" aria-label="نسخ أوامر ضبط هوية Git">نسخ</button>
          </div>
          <pre class="code-content"><code># تحقق من وجود Git وإصداره (يتطلب الإصدار 2.23+ لدعم الأوامر الحديثة)
git --version</code></pre>
        </div>

        <h3>2. تهيئة المستودع وتنظيم هيكل مجلد الوثائق</h3>
        <p>
          انتقل إلى المجلد الرئيسي لمشروعك وقم بتشغيل أمر <code>git init</code>. ينشئ هذا الأمر مجلداً مخفياً باسم <code>.git</code> يحتوي على قاعدة بيانات التتبع المحلية للمشروع.
        </p>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">BASH — تهيئة المستودع [مرجع Git الرسمي: git-scm.com/docs/git-init]</span>
            <button class="copy-btn" type="button" aria-label="نسخ أوامر تهيئة المستودع">نسخ</button>
          </div>
          <pre class="code-content"><code># الدخول إلى مجلد المشروع وتهيئة مستودع Git محلي
cd my-project
git init

# ضبط هوية هذا المستودع فقط بعد تهيئته
git config --local user.name "Your Name"
git config --local user.email "your.email@example.com"
git config --local --get user.name
git config --local --get user.email

# التأكد من وجود مجلد docs/ ووضع وثائق المشروع الأولية داخله
mkdir -p docs
ls -la docs/
# الملفات المتوقعة: docs/PROJECT_CONTEXT.md و docs/PRD.md و docs/SRS.md</code></pre>
        </div>

        <h3>3. حماية الأسرار مبكراً: إعداد ملف .gitignore الصارم</h3>
        <div class="callout warning">
          <div class="callout-header">
            <span class="callout-icon">🛡️</span>
            <span>قاعدة أمنية إلزامية: أنشئ .gitignore قبل أول Commit</span>
          </div>
          <p>
            الملف الذي يدخل سجل Git يصعب مسحه بالكامل لاحقاً لأن تاريخ Git يحتفظ بكل النسخ السابقة. لذلك يجب تجهيز قواعد تجاهل ملفات البيئة (<code>.env</code>) قبل إضافتها، ثم فحص ما يتتبعه Git. وجود <code>.gitignore</code> لا يوقف تتبّع ملف موجود مسبقًا ولا يمحو نسخة من التاريخ.
          </p>
        </div>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">GITIGNORE — نموذج حماية الأسرار وملفات التوثيق</span>
            <button class="copy-btn" type="button" aria-label="نسخ محتوى gitignore">نسخ</button>
          </div>
          <pre class="code-content"><code># Ignore local environment variants; keep only a reviewed placeholder example
.env
.env.*
!.env.example
*.env
*.key
*.pem
*.token

# System & OS Files
.DS_Store
Thumbs.db

# IDE & Editor specific files
.idea/
.vscode/
*.swp
*.swo

# Temporary & Output artifacts
dist/
build/
*.tmp
*.log

# Dependencies (عند البدء بتطوير الكود لاحقاً)
node_modules/</code></pre>
        </div>

        <p class="text-sm" style="color: var(--text-muted); line-height: 1.8;">
          <strong>ملاحظة للمشروع:</strong> لحفظ قوالب الإعدادات بأمان دون إفشاء الأسرار، أنشئ ملفاً باسم <code>.env.example</code> يحتوي على أسماء المفاتيح فقط بقيم وهمية (مثل: <code>DATABASE_URL=&lt;LOCAL_CONNECT_STRING&gt;</code>) وضعه داخل المستودع ليكون دليلاً لمن يعمل معك.
        </p>

        <section aria-labelledby="git-ignore-tracked-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
          <h4 id="git-ignore-tracked-title" class="text-lg font-black">ضفت ‎.gitignore‎، بس هل الملف صار خارج Git؟</h4>
          <p class="mt-2 leading-7">بمستودع تدريبي محلي، <bdi dir="ltr">.env.local</bdi> جديد، و<bdi dir="ltr">.env.production</bdi> أضفناه قبل كتابة قاعدة التجاهل. القاعدة تنطبق على الاسمَين، لكن الملف الثاني يظلّ متتبَّعًا. افحص الأسماء دون فتح الملفات أو طباعة أي قيم:</p>
          <div class="code-container my-4" dir="ltr">
            <div class="code-header"><span class="code-lang">Git · فحص الأسماء فقط</span><button class="copy-btn" type="button" aria-label="نسخ أوامر فحص أسماء ملفات البيئة">نسخ</button></div>
            <pre class="code-content"><code>git ls-files -- .env.local .env.production
git status --short --ignored -- .env.local .env.production</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-11 cursor-pointer py-2 font-bold">إذا ظهر ‎.env.production‎ مع ‎ls-files‎، شو معناها؟</summary>
            <p class="leading-7">Git يتتبّع الملف. لو كان متتبَّعًا وما تغير، ممكن ما يظهر مع <code dir="ltr">git status</code>. ظهور <code dir="ltr">!! .env.local</code> يعني أن هذا الملف غير المتتبَّع متجاهَل، مش إن كل ملفات البيئة آمنة.</p>
            <p class="mt-2 leading-7">إذا وجدت ملفًا حساسًا متتبَّعًا، أوقف الحفظ أو الرفع إلى أن تعالجه. إذا سُجّل مفتاح حقيقي أو انكشف، أبطله أو دوّره أولًا عبر مزوّد الخدمة؛ حذف الملف أو تجاهله لا يمحو النسخ السابقة. لا تطبع المفتاح أو تنقله إلى محادثة.</p>
          </details>
          <p class="mt-3 text-sm leading-7"><a href="https://git-scm.com/docs/gitignore" target="_blank" rel="noopener noreferrer" class="font-bold underline">قواعد التجاهل في توثيق Git</a> · <a href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener noreferrer" class="font-bold underline">معالجة البيانات الحساسة في GitHub</a>.</p>
          <p class="mt-3"><a href="#git-ignore-history-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">جرّب الفرق في مستودع محلي جديد</a></p>
        </section>

        <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="git-ignore-history-local-lab">
          <h4 id="git-ignore-history-local-lab" class="text-lg font-black">مختبر محلي: التجاهل والتتبع والتاريخ ثلاث حالات مختلفة</h4>
          <p class="mt-2 leading-7">جرّب في مستودع مؤقت جديد فقط: ملف <bdi dir="ltr">.env.production</bdi> فيه نص وهمي عادي، ونسجّله أولًا عمدًا، ثم نضيف قاعدة التجاهل وملفًا جديدًا <bdi dir="ltr">.env.local</bdi> وقالبًا عامًا <bdi dir="ltr">.env.example</bdi>. قبل التشغيل توقّع أي اسم يظهر في الفهرس وأي اسم يبقى في النسخة القديمة. في مستودع مستقل آخر نختبر استثناء README داخل مجلد generated: هل تنجح قاعدة الاستثناء إذا كان المجلد كله متجاهَلًا؟</p>
          <p class="mt-2 leading-7">يحتاج Bash وGit 2.32+. احفظ المقطع الكامل في ملف تدريبي <bdi dir="ltr"><code>git_ignore_history_lab.sh</code></bdi> وشغّله بـ <bdi dir="ltr"><code>bash git_ignore_history_lab.sh</code></bdi>: ينشئ <code dir="ltr">mktemp -d</code> مجلدًا خاصًا، ويعزل إعدادات Git وبيئة العملية، ولا يدخل مجلد مشروعك أو يقرأ ملفاته أو يرفع أي شيء. لا تشغّل الأوامر منفردة في مشروع حقيقي. محتويات الملفات في التجربة كلمات وهمية فقط، ولا تُطبع قيمها. المجلد يبقى للفحص بعد التشغيل.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">BASH · git_ignore_history_lab.sh · مستودع تدريبي فقط</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تجاهل ملفات Git وتاريخها">نسخ</button></div>
            <pre class="code-content"><code>(
set -eu
lab=$(mktemp -d)
printf 'Training folder: %s\\n' "$lab"
mkdir "$lab/home" "$lab/empty"
env -i PATH="$PATH" HOME="$lab/home" \\
  GIT_CONFIG_NOSYSTEM=1 GIT_CONFIG_GLOBAL=/dev/null \\
  bash -s -- "$lab" &lt;&lt;'LAB'
set -eu
cd "$1"
git init -q --initial-branch=training --template=empty work
cd work
git config --local user.name "Training Learner"
git config --local user.email "learner@example.invalid"

# All contents are synthetic words, never real secrets.
echo "synthetic old placeholder" &gt; .env.production
git add -- .env.production
git commit -qm "Training snapshot A"
old=$(git rev-parse HEAD)

printf '%s\\n' '.env.*' '!.env.example' &gt; .gitignore
echo "synthetic local placeholder" &gt; .env.local
echo "synthetic template" &gt; .env.example
test "$(git ls-files -- .env.production)" = ".env.production"
test "$(git ls-files -- .env.local)" = ""
test "$(git status --short --ignored -- .env.local)" = "!! .env.local"
test "$(git check-ignore --no-index -- .env.production)" = ".env.production"
echo "A: old file tracked; new file ignored"

# Only in this freshly created training repo:
git rm -q --cached -- .env.production
test -f .env.production
test "$(git ls-files -- .env.production)" = ""
test "$(git status --short --ignored -- .env.local)" = "!! .env.local"
echo "B: old file now untracked; working file still present"

git add -- .gitignore .env.example
test "$(git ls-files -- .env.local .env.production)" = ""
test "$(git ls-files -- .env.example)" = ".env.example"
git diff --cached --name-status
git commit -qm "Training snapshot B"
test "$(git ls-tree --name-only "$old" -- .env.production)" = ".env.production"
test "$(git ls-tree --name-only HEAD -- .env.production)" = ""
test "$(git remote)" = ""
echo "C: old snapshot still contains the filename"

# Separate fixture: an exclusion of the entire parent hides its descendants.
cd "$1"
git init -q --initial-branch=training --template=empty rule-test
cd rule-test
mkdir generated
echo "synthetic public instructions" &gt; generated/README.md
echo "synthetic temporary output" &gt; generated/cache.txt
printf '%s\\n' 'generated/' '!generated/README.md' &gt; .gitignore
git check-ignore -q -- generated/README.md
git check-ignore -q -- generated/cache.txt
test "$(git ls-files -- generated)" = ""
echo "D: excluding parent hides README despite file exception"

# Ignore children instead of excluding the parent directory itself.
printf '%s\\n' 'generated/*' '!generated/README.md' &gt; .gitignore
if git check-ignore -q -- generated/README.md; then
  echo "README unexpectedly ignored" &gt;&amp;2
  exit 1
else
  test "$?" -eq 1
fi
git check-ignore -q -- generated/cache.txt

# Verbose matches include a negated rule even when the path is not ignored.
readme_rule=$(git check-ignore -v -- generated/README.md)
cache_rule=$(git check-ignore -v -- generated/cache.txt)
test "$readme_rule" = "$(printf '.gitignore:2:!generated/README.md\\tgenerated/README.md')"
test "$cache_rule" = "$(printf '.gitignore:1:generated/*\\tgenerated/cache.txt')"
echo "E1: verbose both exit 0; quiet README=1, cache=0"
git add -- .gitignore generated/README.md
test "$(git ls-files -- generated)" = "generated/README.md"
test "$(git status --short --ignored -- generated/cache.txt)" = "!! generated/cache.txt"
test "$(git remote)" = ""
echo "E: ignore children; only README staged, cache still ignored"

# A tracked path is omitted by default; --no-index asks about rules.
if git check-ignore -v -- generated/README.md; then
  echo "tracked README unexpectedly reported" &gt;&amp;2
  exit 1
else
  test "$?" -eq 1
fi
tracked_rule=$(git check-ignore -v --no-index -- generated/README.md)
test "$tracked_rule" = "$readme_rule"
test "$(git ls-files -- generated/README.md)" = "generated/README.md"
echo "F: tracked README verbose=1; no-index verbose=0, same exception"
echo "No remote; no real project or credentials checked"
LAB
)</code></pre>
          </div>
          <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">
            <li><strong>A:</strong> ملف جديد متجاهَل، والقديم متتبّع حتى لو طابقت قاعدة التجاهل اسمه. <code dir="ltr">check-ignore --no-index</code> يفحص مطابقة القاعدة، وليس حالة التتبع.</li>
            <li><strong>B:</strong> في المختبر فقط، إزالة اسم الملف من الفهرس باستخدام <code dir="ltr">git rm --cached</code> تبقي الملف نفسه على القرص. راجع أسماء الملفات المرحلية؛ سترى حذفًا من الفهرس وإضافة القاعدة والقالب.</li>
            <li><strong>C:</strong> آخر نسخة لا تحتوي الاسم القديم، لكن معرّف النسخة A ما زال يشير إليه. نتحقق بالأسماء لا بطباعة محتويات ملف البيئة. هذا لا يمحو التاريخ.</li>
            <li><strong>D:</strong> في المجلد التدريبي الثاني، قاعدة <bdi dir="ltr">generated/</bdi> تستبعد الدليل بأكمله؛ حتى <bdi dir="ltr">!generated/README.md</bdi> لا تعيد إدراج الملف. فحصنا أن الاسمين متجاهلان ولا شيء منهما متتبّع.</li>
            <li><strong>E:</strong> القاعدة <bdi dir="ltr">generated/*</bdi> تستبعد العناصر داخله دون استبعاد الدليل نفسه. الاستثناء يجعل README قابلًا للتجهيز بشكل عادي؛ اخترناه بالاسم وفحصنا الفهرس، وبقي cache.txt متجاهَلًا. هذا لا يعني أن كل اسم مستثنى آمن للمشاركة؛ افحص المحتوى المسموح قبل التجهيز ولا تستخدم git add -f لتجاوز قرار غير مفهوم.</li>
            <li><strong>E1:</strong> قبل التجهيز، <bdi dir="ltr"><code>git check-ignore -v</code></bdi> يرجع 0 للاسمين، لكنه يعرض سطر الاستثناء <bdi dir="ltr"><code>!generated/README.md</code></bdi> لـREADME وقاعدة التجاهل لـcache. رقم 0 مع -v هنا يعني أن هناك قاعدة مطابقة يمكن تشخيصها، مش إن الملفين متجاهلان. مع <bdi dir="ltr"><code>git check-ignore -q</code></bdi> لمسار واحد، README يرجع 1 (غير متجاهَل)، وcache يرجع 0. رمز غير 0 أو 1 خطأ، وليس دليلًا على أن الملف قابل للتجهيز.</li>
            <li><strong>F:</strong> بعد تجهيز README، الوضع الافتراضي لـ-v لا يعرض الملف المتتبَّع ويرجع 1. مع <bdi dir="ltr"><code>--no-index</code></bdi> يرجع 0 ويعرض نفس الاستثناء، بينما <bdi dir="ltr"><code>git ls-files</code></bdi> يثبت أنه في الفهرس. افصل تشخيص القاعدة عن حالة التتبع وعن أمان المحتوى، ولا تعتبر نجاح الأمر وحده فحصًا للأسرار.</li>
          </ol>
          <p class="mt-2 leading-7">إذا انكشف سر حقيقي، تدوير المفتاح أو إبطاله أولًا ثم معالجة التاريخ والصلاحيات مع مسؤول المستودع؛ لا تعتمد على هذا المختبر لتنظيف تاريخ مشروعك ولا تطبع قيمة المفتاح. في مشروعك راجع <code dir="ltr">git ls-files</code> و<code dir="ltr">git diff --cached --name-status</code> للملفات المقصودة، وتحقق محليًا من أن قالب الإعداد لا يحتوي بيانات حساسة قبل الحفظ. اكتب أسماء الملفات وحالة التتبع والدليل فقط، وليس قيمها. نجاح التدريب لا يعني أن مشروعك خالٍ من الأسرار.</p>
          <p class="mt-2"><a href="#git-ignore-tracked-title" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى شرح الملفات المتجاهلة والمتتبّعة</a></p>
          <!-- reader-example-return:git-ignore-history-local-lab -->
        </section>

        <h3>4. إضافة الوثائق وتسجيل أول نقطة حفظ (First Commit)</h3>
        <p>
          تمر ملفاتك بثلاث مراحل في Git:
          <strong>Working Directory</strong> (المجلد الحالي)، ثم <strong>Staging Area</strong> (المنطقة المرحلية عبر <code>git add</code>)، ثم <strong>Repository History</strong> (السجل الدائم عبر <code>git commit</code>).
        </p>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">BASH — الحفظ الدلالي للوثائق [مرجع: git-scm.com/docs/git-commit]</span>
            <button class="copy-btn" type="button" aria-label="نسخ أوامر مرحلة الحفظ">نسخ</button>
          </div>
          <pre class="code-content"><code># 1. معاينة حالة الملفات غير المتتبعة
git status

# 2. إضافة ملف .gitignore بعد التأكد أن الملفات السرية غير متتبعة
git add .gitignore

# 3. إضافة مجلد الوثائق والملفات التعريفية
git add docs/ README.md

# 4. تسجيل أول نقطة حفظ برسالة واضحة بمعيار Conventional Commits
git commit -m "docs: initialize repository with project context and PRD requirements"

# 5. عرض سجل الحفظ المختصر للتحقق
git log --oneline</code></pre>
        </div>

        <h3>5. الفروع الآمنة (Branches) والتراجع غير التدميري</h3>
        <p>
          عندما تريد كتابة مواصفة تفصيلية جديدة مثل <code>docs/SRS.md</code> أو تحديث ميزة في الـ PRD، لا تعدّل الفرع الرئيسي <code>main</code> مباشرة؛ بل أنشئ فرع عمل مخصصاً، وافحص الفروقات قبل الاعتماد:
        </p>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">BASH — الفروع ومراجعة الفروقات [مرجع: git-scm.com/docs/git-switch]</span>
            <button class="copy-btn" type="button" aria-label="نسخ أوامر الفروع والفروقات">نسخ</button>
          </div>
          <pre class="code-content"><code># إنشاء فرع عمل مخصص لتحديث الوثائق والانتقال إليه
# (git switch -c أمر حديث محقق في Git 2.23+، والبديل التقليدي هو git checkout -b)
git switch -c docs/srs-specification

# اعرف أولًا إن كان الملف جديدًا أو معدّلًا:
git status --short

# الفرق غير المجهز لملف متتبع (الملف الجديد راجعه في المحرر):
git diff -- docs/SRS.md

# جهّز الملف المقصود، ثم راجع كل ما سيدخل في الحفظ:
git add -- docs/SRS.md
git diff --staged
git commit -m "docs: add SRS system requirements specification"

# عند انتهاء العمل، ارجع إلى الفرع الرئيسي؛ لا تجبر التبديل إذا رفض Git:
git switch main</code></pre>
        </div>

        <section class="callout note" aria-labelledby="git-staged-snapshot-example">
          <h4 id="git-staged-snapshot-example">مثال: عدّلت نفس الملف بعد git add. شو اللي بينحفظ؟</h4>
          <p>تخيّل أنك تشتغل على <code dir="ltr">docs/SRS.md</code> في مشروع BorrowHub تعليمي. الملف متتبّع أصلًا وفيه عنوان المتطلبات.</p>
          <ol class="list-decimal space-y-2 ps-5">
            <li><strong>التعديل A:</strong> أضفت «عرض الطلبات المحفوظة»، ثم جهّزت الملف بـ <code dir="ltr">git add -- docs/SRS.md</code>.</li>
            <li><strong>التعديل B:</strong> أضفت «إشعارات البريد» لنفس الملف، لكن لم تشغّل <code dir="ltr">git add</code> مرة ثانية.</li>
          </ol>
          <div class="code-container" dir="ltr">
            <div class="code-header">
              <span class="code-lang">BASH — مقارنة التعديلين</span>
              <button class="copy-btn" type="button" aria-label="نسخ أوامر مقارنة التعديلين">نسخ</button>
            </div>
            <pre class="code-content"><code>git status --short -- docs/SRS.md
git diff -- docs/SRS.md
git diff --staged -- docs/SRS.md</code></pre>
          </div>
          <ul class="list-disc space-y-2 ps-5">
            <li><code dir="ltr">MM docs/SRS.md</code>: الحرف الأول يعني تعديلًا مجهزًا، والثاني يعني تعديلًا إضافيًا في الملف الحالي.</li>
            <li><code dir="ltr">git diff</code> يعرض <strong>B فقط</strong>، لأنه يقارن الملف الحالي بالنسخة المرحلية.</li>
            <li><code dir="ltr">git diff --staged</code> يعرض <strong>A فقط</strong>، لأنه يقارن النسخة المرحلية بآخر commit.</li>
          </ul>
          <p><strong>توقّع النتيجة قبل الحفظ:</strong> إذا نفّذت <code dir="ltr">git commit -m "docs: show saved requests"</code>، يدخل A في السجل المحلي ويبقى B في الملف دون حذف أو رفع. بعد الحفظ، اقرأ النسخة المحفوظة بـ <code dir="ltr">git show HEAD:docs/SRS.md</code>، وقارنها بالملف المفتوح عندك.</p>
          <p>إذا كنت تقصد حفظ التعديلين معًا، جهّز الملف مرة ثانية وراجع <code dir="ltr">git diff --staged</code> قبل الحفظ. أما إذا كان B غير جاهز فخليه للـ commit التالي.</p>
        </section>

        <!-- Supplemental Prompt Section -->
        <section class="supplemental-content">
          <span class="supplemental-label">برومبت معتمد — مساعد تنظيم مستودع الوثائق</span>
          <h3>PROMPT 04: تهيئة مستودع توثيق المشروع</h3>
          <p>
            استخدم هذا البرومبت لتوجيه مساعد الذكاء الاصطناعي لفحص مجلد مشروعك واقتراح بنية منظمة لملف <code>README.md</code> ومجلد <code>docs/</code> دون تنفيذ أي أوامر تدميرية أو تسريب أسرار.
          </p>
          <div class="code-container" dir="ltr">
            <div class="code-header">
              <span class="code-lang">PROMPT 04 — GitHub Documentation Setup</span>
              <button class="copy-btn" type="button" aria-label="نسخ PROMPT 04">نسخ</button>
            </div>
            <pre class="code-content"><code>Act as a Git and GitHub documentation mentor.
Inspect my project directory. Propose a clear README.md and docs/ layout
that preserves all existing files. Explain how to initialize a Git repository,
commit documentation, create a branch, push and open a Pull Request.
Do not run destructive commands or publish secrets.
Ask before changing the remote repository.
Output a concise student checklist in Arabic.</code></pre>
          </div>
        </section>

        <!-- Official References Notice -->
        <div class="callout note" style="margin-top: 1.5rem;">
          <div class="callout-header">
            <span class="callout-icon">📖</span>
            <span>المراجع الرسمية المعتمدة لأوامر هذا الموضوع</span>
          </div>
          <ul style="margin: 0.5rem 0 0.5rem 1.5rem; line-height: 1.8;">
            <li><strong>Git Official Documentation:</strong> <a href="https://git-scm.com/doc" target="_blank" rel="noopener noreferrer" style="color: var(--brand-primary); text-decoration: underline;">https://git-scm.com/doc</a> (تمت مراجعة وتحقيق كافة أوامر: <code>git init</code>, <code>git config</code>, <code>git add</code>, <code>git commit</code>, <code>git switch</code>, <code>git diff</code>, <code>git log</code>).</li>
            <li><strong>الحدود التعليمية:</strong> لا يتطلب هذا الموضوع تثبيت أدوات كود الفرونت إند أو وكلاء البرمجة الذاتية؛ التركيز محصور في حفظ ومراجعة وثائق المشروع التأسيسية.</li>
          </ul>
        </div>
      </section>
`;

export const topic06GitHubHtml = `
      <!-- ==================== TOPIC 06: GITHUB COLLABORATION & SECRETS ==================== -->
      <section id="topic-06-github" class="topic-section">
        <div class="step-badge-group">
          <span class="stage-tag">الموضوع 06</span>
          <span class="step-pill">المستودع البعيد والمراجعة</span>
          <span class="status-pill verified">أوامر محققة: docs.github.com</span>
        </div>

        <div class="step-header">
          <div class="step-title-wrap">
            <h2 class="step-title">GitHub: المستودع البعيد والمراجعة والتعاون وحماية الأسرار</h2>
            <div class="step-subtitle">مزامنة الوثائق ومراجعة التغييرات عبر Pull Requests وتأمين الأسرار والتعاون الهندسي</div>
          </div>
        </div>

        <!-- Section Intro Callout -->
        <div class="callout tip">
          <div class="callout-header">
            <span class="callout-icon">💡</span>
            <span>ما دور GitHub في مرحلة توثيق المشروع؟</span>
          </div>
          <p>
            بينما يعمل <strong>Git</strong> محلياً على جهازك لتسجيل التغييرات، تُعد منصة <strong>GitHub</strong> مساحة التعاون الهندسية السحابية التي تتيح لك حفظ نسخة احتياطية آمنة من وثائق مشروعك، ومراجعة التعديلات عبر طلبات الدمج (Pull Requests)، ومناقشة قرارات المتطلبات مع زملائك والمشرفين قبل البدء بأي خطوة تنفيذية.
          </p>
          <p>
            <strong>تنبيه هام:</strong> نستخدم GitHub هنا كمنصة لحفظ ومراجعة الوثائق وتأمين الأسرار، ولا نطلب نشراً عاماً غير مصرح به أو استضافة سحابية مبكرة لم ينضج كودها بعد.
          </p>
        </div>

        <h3>1. إنشاء المستودع البعيد والمصادقة الآمنة</h3>
        <p>
          سجّل الدخول إلى حسابك على GitHub (حساب مجاني عادي) وأنشئ مستودعاً جديداً (New Repository) يحمل اسم مشروعك:
        </p>
        <ul style="margin: 0.5rem 0 0.5rem 1.5rem; line-height: 1.8;">
          <li>اختر نوع المستودع: <strong>Private</strong> إذا كان مشروعك خاصاً، أو <strong>Public</strong> إذا كنت تشاركه مفتوح المصدر.</li>
          <li><strong>تحذير هام:</strong> لا تختر خيارات إضافة README أو .gitignore أو License من واجهة الموقع إن كنت قد أنشأتها محلياً في الموضوع السابق؛ لتجنب تضارب التواريخ (Merge Conflicts).</li>
          <li><strong>المصادقة الآمنة:</strong> استخدم مفاتيح SSH الموثقة أو GitHub Personal Access Token (PAT). لم تعد GitHub تقبل كلمات المرور الصريحة لعمليات الرفع (Push).</li>
        </ul>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">BASH — ربط المستودع والرفع الأولي [مرجع: docs.github.com/get-started]</span>
            <button class="copy-btn" type="button" aria-label="نسخ أوامر ربط المستودع">نسخ</button>
          </div>
          <pre class="code-content"><code># 1. ضبط اسم الفرع الافتراضي إلى main (معيار Git وGitHub الحديث)
git branch -M main

# 2. ربط المستودع المحلي بمستودعك البعيد على GitHub (استبدل username و repo باسمك الفعلي)
# خيار HTTPS:
git remote add origin https://github.com/USERNAME/MY-PROJECT.git
# أو خيار SSH (الموصى به أمنياً):
# git remote add origin git@github.com:USERNAME/MY-PROJECT.git

# 3. التحقق من صحة رابط المستودع البعيد
git remote -v

# 4. رفع الفرع الرئيسي وتثبيت المرجع التتبعي (-u تعني --set-upstream)
git push -u origin main</code></pre>
        </div>

        <h3>2. صياغة README.md احترافي لمشروعك</h3>
        <p>
          ملف <code>README.md</code> هو واجهة مشروعك الأولى على GitHub. يجب أن يشرح بوضوح بيان المشكلة، الفئة المستهدفة، روابط وثائق المشروع المعتمدة في مجلد <code>docs/</code>، وحالة التقدم الحالية.
        </p>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">MARKDOWN — قالب README.md المعتمد لتوثيق مشروع الطالب</span>
            <button class="copy-btn" type="button" aria-label="نسخ قالب README">نسخ</button>
          </div>
          <pre class="code-content"><code># اسم المشروع (Project Name)

> وصف موجز في سطر واحد: حل برمجي موثق مبني بالذكاء الاصطناعي لحل [المشكلة الواقعية].

## 📌 نبذة عن المشروع وبيان المشكلة
- **المشكلة:** [صياغة المشكلة المستفادة من docs/PROJECT_CONTEXT.md].
- **المستخدم المستهدف:** [الطلاب / الإداريون / الزوار].
- **نطاق النسخة الأولى (MVP):** [أهم 3 ميزات أساسية حُسمت في PRD].

## 📂 وثائق المشروع المعتمدة (Single Source of Truth)
جميع قرارات المشروع ومواصفاته موثقة داخل مجلد \`docs/\`:
- [سياق المشروع والفكرة](docs/PROJECT_CONTEXT.md)
- [وثيقة متطلبات المنتج الكاملة (PRD)](docs/PRD.md)
- [مواصفات النظام وقواعد العمل (SRS)](docs/SRS.md)

## 🛡️ سياسة الأمان والأسرار
- لا نشارك ملفات الإعداد الفعلية أو قيم المفاتيح. راجع \`.env.example\` لمعرفة الأسماء دون قيم حقيقية.
- الفرع والوجهة التي شملها الفحص: [المرجع الذي راجعناه، أو لم يُفحص].
- فحص أسماء ملفات البيئة المتتبَّعة وسجل التغييرات: [النتيجة وما لم يُفحص].
- لا تكتب «خالٍ من الأسرار» لمجرد وجود \`.gitignore\` أو نجاح الرفع.

## 🚦 حالة المشروع الحالية
- المرحلة: **تحليل المتطلبات وهندسة الوثائق** (Requirements & Documentation Phase).</code></pre>
        </div>

        <h3>3. حماية الأسرار وميزة GitHub Secret Scanning</h3>
        <div class="callout warning">
          <div class="callout-header">
            <span class="callout-icon">⚠️</span>
            <span>فحص الأسرار قبل Push وميزة Push Protection</span>
          </div>
          <p>
            تتوفر ميزتا <strong>Secret Scanning</strong> و<strong>Push Protection</strong> لبعض المستودعات والحسابات بحسب إعدادات GitHub ونوع السر. وقد يحظر Push Protection بعض الأسرار المكتشفة عند تفعيله؛ لا يغطي كل الأسرار ولا يضمن خلو المستودع منها. استخدمهما كطبقة إضافية إذا كانتا متاحتين، وافحص تغييراتك محلياً دائماً.
          </p>
          <p>
            <strong>الإجراء الوقائي:</strong> تحقق من الفرع ووجهة الدفع قبل مراجعة السجل. إذا تأكدت أن <code>upstream</code> يطابق الفرع المقصود وأن مرجعه المحلي حديث، اعرض أسماء الملفات في كل commit ضمن النطاق بـ<code dir="ltr">git log --name-status @{u}..HEAD</code>. في أول دفع بلا upstream، ابدأ بقائمة أسماء ملفات تاريخ الفرع بـ<code dir="ltr">git log --root --name-status HEAD</code>. أسماء الملفات بداية وليست فحصاً للمحتوى: راجع التغييرات محليًا ولا تلصق ما قد يحتوي سراً في محادثة أو تقرير. إذا دخل سر إلى أي commit، أبطله أو دوّره؛ نجاح الدفع أو فحص المنصة لا يثبتان خلو التاريخ.
          </p>
        </div>

        <p class="my-4 text-sm leading-7"><a href="/learn/git-project-docs#git-ignore-tracked-title" class="font-bold underline">راجع الفرق بين قاعدة التجاهل والتتبّع</a> · <a href="https://git-scm.com/docs/git-push" target="_blank" rel="noopener noreferrer" class="font-bold underline">توثيق Git لاختيار وجهة الدفع</a>.</p>

        <h3>4. دورة المراجعة الهندسية عبر طلبات الدمج (Pull Requests)</h3>
        <p>
          العمل الاحترافي يقتضي ألا يدفع المطور تعديلاته إلى <code>main</code> مباشرة، بل يعتمد دورة المراجعة:
        </p>

        <div class="code-container" dir="ltr">
          <div class="code-header">
            <span class="code-lang">BASH — رفع فرع الوثائق وفتح PR [مرجع: docs.github.com/pull-requests]</span>
            <button class="copy-btn" type="button" aria-label="نسخ أوامر رفع الفرع وتحديث main">نسخ</button>
          </div>
          <pre class="code-content"><code># 1. الانتقال إلى فرع التوثيق الذي أنشأته
git switch docs/srs-specification

# 2. رفع الفرع إلى المستودع البعيد
git push -u origin docs/srs-specification

# 3. بعد مراجعة Pull Request ودمجه، حدّث main المحلي دون إنشاء merge إضافي:
git switch main
git pull --ff-only origin main</code></pre>
        </div>
        <p>إذا رفض Git التحديث لأن التاريخين تفرّعا، راجع الفرق بين الفرعين قبل أي إجراء. لا تحتاج إلى حذف فرع الوثائق لتكمل الدرس.</p>

        <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="github-remote-branch-evidence">
          <h4 id="github-remote-branch-evidence" class="text-lg font-black">مثال: حفظت commit، بس وين الفرع على GitHub؟</h4>
          <p class="mt-2 leading-7">في BorrowHub التدريبي، حفظت تعديل <code dir="ltr">docs/SRS.md</code> على فرع <code dir="ltr">docs/srs-specification</code>. نجاح الحفظ محليًا ما بيثبت أن نفس الفرع أو نفس النسخة وصلوا إلى المستودع البعيد.</p>
          <div class="code-container my-4" dir="ltr">
            <div class="code-header">
              <span class="code-lang">BASH — قراءة المرجع فقط، بدون رفع</span>
              <button class="copy-btn" type="button" aria-label="نسخ أوامر التحقق من الفرع البعيد">نسخ</button>
            </div>
            <pre class="code-content"><code>git branch --show-current
git rev-parse HEAD
git ls-remote --exit-code origin refs/heads/docs/srs-specification</code></pre>
          </div>
          <p class="leading-7">تأكّد أولًا أن <code dir="ltr">origin</code> هو مستودعك المقصود وأن الفرع المحلي هو فرع الوثائق. أول أمرين محليان؛ الثالث يحتاج اتصالًا بالمستودع وصلاحية قراءة، ولا يرفع شيئًا.</p>
          <ul class="mt-3 list-disc space-y-2 ps-5 leading-7">
            <li><strong>ظهر المرجع وبنفس معرّف الـcommit المحلي:</strong> هاي النسخة موجودة على الفرع البعيد وقت الفحص. هذا لا يعني أنها اندمجت في <code dir="ltr">main</code> أو أن الموقع نُشر.</li>
            <li><strong>ظهر المرجع بمعرّف مختلف:</strong> الفرع موجود، لكن رأسه مش نفس النسخة المحلية. راجع الفرق قبل أي إجراء؛ لا تستخدم رفعًا إجباريًا.</li>
            <li><strong>لا يوجد سطر والنتيجة <code dir="ltr">2</code>:</strong> الأمر وصل للمستودع لكنه لم يجد مرجعًا مطابقًا على هذه الوجهة.</li>
            <li><strong>رسالة اتصال أو صلاحيات:</strong> لا تستنتج وجود الفرع أو غيابه. سجّل «لم يُتحقق» وأعد الفحص من الوصول الصحيح.</li>
          </ul>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold">شو بكتب في التسليم إذا الفرع مش مؤكد؟</summary>
            <p class="leading-7">«الـcommit محفوظ محليًا. حالة الفرع البعيد: لم يُتحقق منها بسبب صلاحية القراءة». اكتب اسم المستودع والفرع فقط، بدون مشاركة رابط فيه رمز وصول أو لصق بيانات المصادقة.</p>
          </details>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
            <summary id="github-after-merge-snapshot" class="min-h-[44px] cursor-pointer scroll-mt-28 rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الـPR اندمج. هل شمل تعديل اليوم؟</summary>
            <p class="leading-7">في نفس المثال، طلب المراجعة اندمج لما آخر تعديل على فرع الوثائق كان <code dir="ltr">A</code>. بعد الدمج أضفت <code dir="ltr">B</code> ورفعته على نفس الفرع. <strong>الدمج السابق لا يشمل <code dir="ltr">B</code></strong>، حتى لو اسم الفرع ما تغيّر.</p>
            <p class="mt-2 leading-7">افتح طلب المراجعة وشوف النسخة وقت الدمج والفرع الهدف، ثم قارِنها بالإصدار اللي بدك تسلّمه اليوم. إذا كان الدمج بطريقة <bdi dir="ltr">Squash</bdi>، المعرّفات ممكن تختلف رغم وجود التغيير: راجع محتوى النتيجة على الفرع الهدف بدل الاكتفاء بالمعرّفات.</p>
            <p class="mt-2 leading-7">صيغة تسليم المثال: «تعديل A اندمج. تعديل B مرفوع على فرع الوثائق، ولسّه ما اندمج». لا تعتبر الدمج دليلًا على نشر الموقع.</p>
          </details>
          <p class="mt-2 leading-7"><strong>انتبه لمستودع القراءة والدفع:</strong> اسم <bdi dir="ltr">origin</bdi> وحده لا يحدد الوجهة التي استقبلت الدفع. افحص <bdi dir="ltr"><code>git remote get-url --all origin</code></bdi> و<bdi dir="ltr"><code>git remote get-url --push --all origin</code></bdi> محليًا دون مشاركة العناوين التي تحتوي بيانات اعتماد. إذا اختلفت المستودعات المقصودة، لا تدفع قبل مراجعتها. قراءة <bdi dir="ltr"><code>ls-remote origin</code></bdi> تقرأ وجهة القراءة؛ تحقق من مرجع وجهة الدفع المعتمدة نفسها بعد التأكد منها. لو في أكثر من وجهة دفع، لا تعمم نتيجة واحدة عليها كلها. افصل المستودعات المقصودة بأسماء remote واضحة.</p>
          <a href="#github-local-remote-lab" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">جرّب الفرق بمستودع محلي معزول</a>
        </section>

        <section class="callout note" aria-labelledby="github-local-remote-lab">
          <h4 id="github-local-remote-lab" class="text-lg font-black">جرّب الفرق بين Commit وPush بدون حساب GitHub</h4>
          <p class="mt-2 leading-7">إذا بدك تشوف الفرق بنفسك قبل ما ترفع مشروعك، هاي تجربة في مجلّد مؤقت جديد. مستودع <bdi dir="ltr"><code>remote.git</code></bdi> على نفس الجهاز يمثّل الطرف البعيد. في آخر خطوة ننشئ طرفًا محليًا ثانيًا مختلفًا عمدًا لنكشف خطر التباس وجهتَي القراءة والدفع؛ ليس إعدادًا ننصح بنقله لمشروعك. ما في اتصال بـ GitHub أو تغيير لمستودع مشروعك. استخدم Bash (مثل Git Bash) وGit إصدار 2.32 أو أحدث. احفظ المقطع كاملًا في ملف تدريب <bdi dir="ltr"><code>git_local_lab.sh</code></bdi> وشغّله بــ <bdi dir="ltr"><code>bash git_local_lab.sh</code></bdi>، مش أوامر الدفع مفصولة عنه. يستخدم بيئة Git جديدة وقالبًا فارغًا بدل إعداداتك وملفات hooks الشخصية، ويجيز نقل Git عبر ملفات محلية فقط.</p>
          <p class="mt-2 leading-7"><strong>قبل التشغيل، توقّع:</strong> أول Commit يحفظ محليًا فقط. بعد الدفع المحلي، الطرف التجريبي فيه النسخة A. بعد Commit النسخة B بدون دفع جديد، شو بيعطي كل مرجع؟ ولو غيّرنا وجهة الدفع وحدها في العينة، هل قراءة origin تبين النسخة التي وصلَت لوجهة الدفع الثانية؟</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header">
              <span class="code-lang">BASH · تمرين محلي معزول · لا يرفع إلى GitHub</span>
              <button class="copy-btn" type="button" aria-label="نسخ تمرين Git المحلي المعزول">نسخ</button>
            </div>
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
git init --bare --initial-branch=main --template="$lab/empty" "$lab/remote.git"
git init --initial-branch=docs/srs-specification --template="$lab/empty" "$lab/work"
git -C "$lab/work" config --local user.name "Training Learner"
git -C "$lab/work" config --local user.email "learner@example.invalid"
git -C "$lab/work" remote add origin "$lab/remote.git"
mkdir "$lab/work/docs"
echo "Decision A" &gt; "$lab/work/docs/SRS.md"
git -C "$lab/work" add docs/SRS.md
git -C "$lab/work" commit -m "Decision A"

echo "1. Local commit A; remote branch is still absent"
commit_a=$(git -C "$lab/work" rev-parse HEAD)
echo "$commit_a"
if git -C "$lab/work" ls-remote --exit-code origin refs/heads/docs/srs-specification; then
  echo "Unexpected remote branch"
  exit 1
else
  code=$?
  test "$code" -eq 2
  echo "No matching ref (exit 2)"
fi

echo "2. Send A to the local training remote"
git -C "$lab/work" push -u origin docs/srs-specification
git -C "$lab/work" rev-parse HEAD
git -C "$lab/work" ls-remote --exit-code origin refs/heads/docs/srs-specification

echo "Decision B" &gt;&gt; "$lab/work/docs/SRS.md"
git -C "$lab/work" add docs/SRS.md
git -C "$lab/work" commit -m "Decision B"

echo "3. Local commit B; training remote still has A"
commit_b=$(git -C "$lab/work" rev-parse HEAD)
echo "$commit_b"
test "$commit_a" != "$commit_b"
git -C "$lab/work" ls-remote --exit-code origin refs/heads/docs/srs-specification

# Deliberately different local read and push repositories for the exercise.
echo "4. Push destination differs from read destination"
git init --bare --initial-branch=main --template="$lab/empty" "$lab/push-only.git"
git -C "$lab/work" remote set-url --push origin "$lab/push-only.git"
fetch_url=$(git -C "$lab/work" remote get-url --all origin)
push_url=$(git -C "$lab/work" remote get-url --push --all origin)
test "$fetch_url" = "$lab/remote.git"
test "$push_url" = "$lab/push-only.git"
ref=refs/heads/docs/srs-specification
# Only the explicitly verified training path is written, no force.
git -C "$lab/work" push origin "$ref:$ref"
fetch_read=$(git -C "$lab/work" ls-remote --exit-code origin "$ref")
push_read=$(git -C "$lab/work" ls-remote --exit-code "$push_url" "$ref")
tracking=$(git -C "$lab/work" rev-parse refs/remotes/origin/docs/srs-specification)
test "$fetch_read" = "$(printf '%s\\t%s' "$commit_a" "$ref")"
test "$push_read" = "$(printf '%s\\t%s' "$commit_b" "$ref")"
test "$tracking" = "$commit_b"
test "$(git --git-dir="$lab/remote.git" show "$ref:docs/SRS.md")" = "Decision A"
test "$(git --git-dir="$lab/push-only.git" show "$ref:docs/SRS.md")" = "$(printf '%s\\n' "Decision A" "Decision B")"
echo "Read origin (fetch): $fetch_read"
echo "Verified push destination: $push_read"
echo "Local tracking ref: $tracking"
echo "Both remote paths and file contents checked"
echo "End of local exercise; no GitHub upload"
LAB
)</code></pre>
          </div>
          <dl class="grid gap-2 mt-3 text-sm leading-7">
            <div class="rounded-lg border border-[var(--border-color)] p-3"><dt class="font-bold">١. قبل الدفع</dt><dd>معرّف A موجود محليًا. الطرف التجريبي ما عنده الفرع المطلوب؛ النتيجة المتوقّعة للأمر هي 2.</dd></div>
            <div class="rounded-lg border border-[var(--border-color)] p-3"><dt class="font-bold">٢. بعد دفع A</dt><dd>معرّف رأس الفرع المحلي يطابق معرّف مرجع الفرع في المستودع التجريبي.</dd></div>
            <div class="rounded-lg border border-[var(--border-color)] p-3"><dt class="font-bold">٣. بعد حفظ B محليًا</dt><dd>رأس الفرع المحلي أصبح B، ومرجع الطرف التجريبي ما زال A. وجود اسم الفرع في الطرف الثاني مش دليل وصول B.</dd></div>
            <div class="rounded-lg border border-[var(--border-color)] p-3"><dt class="font-bold">٤. بعد دفع B إلى وجهة الدفع الثانية</dt><dd>الدفع نجح للمستودع المحلي الثاني، لكن قراءة <bdi dir="ltr">origin</bdi> أعطت A من وجهة القراءة الأولى. مرجع التتبع المحلي صار B بعد الدفع في هذه العينة، وهو أيضًا مش قراءة حيّة. نقرأ المرجع من الوجهة الثانية مباشرة، ونقارن محتوى SRS في المستودعين: الأول فيه A فقط، والثاني فيه A وB. لا تقل إن الدفع فشل لمجرد قراءة A من الوجهة الأخرى، ولا تعتبر الوصول لمستودع مختلف تسليمًا ناجحًا للوجهة المعتمدة.</dd></div>
          </dl>
          <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> اكتب قراءات الخطوات الأربع ومعرّفاتك الفعلية بدل الحروف A وB، وميّز وجهة القراءة عن وجهة الدفع. إذا توقّفت التجربة، سجّل آخر أمر وصلته ولا تنقل النتائج المتوقّعة كتجربة ناجحة. المجلّد المطبوع في البداية للتجربة فقط؛ المقطع لا يحذف ملفات ولا يدمج إلى main. إعدادات Git المعزولة ضمن المقطع فقط. نجاح هذا التمرين لا يثبت صلاحية حسابك على GitHub أو رفع النسخة إليه أو نشر الموقع.</p>
          <a href="#github-remote-branch-evidence" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع للتحقّق من فرعك على GitHub</a>
          <!-- reader-example-return:github-local-remote-lab -->
        </section>
        <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="github-stale-remote-proof">
          <h4 id="github-stale-remote-proof" class="text-lg font-black">مختبر: ليش رفض Git الرفع مع إن origin يبدو قديمًا؟</h4>
          <p class="mt-2 leading-7">نسختان من نفس مستودع BorrowHub التدريبي بدأتَا من النسخة A. زميلك رفع تعديل B على الطرف البعيد، وأنت حفظت تعديل C من A دون جلب B. المرجع المحلي <bdi dir="ltr"><code>origin/training</code></bdi> ما زال A: هو آخر قراءة معروفة في نسختك، وليس قراءة حيّة للطرف البعيد.</p>
          <p class="mt-2 leading-7">قبل التشغيل توقّع: هل يكفي أن يكون C امتدادًا لـ A؟ ماذا يحدث لنسختَي B وC لو رفض الطرف البعيد الدفع؟ وهل <bdi dir="ltr"><code>git fetch</code></bdi> يدمج التغييرات داخل فرع عملك؟ بعد حفظ التعديلين، نجرب وجهة مراجعة جديدة داخل نفس الطرف المحلي: هل نجاح dry-run يعني أن مرجعها أصبح موجودًا؟</p>
          <p class="mt-2 leading-7">احفظ المقطع الكامل باسم <bdi dir="ltr"><code>remote_tracking_lab.py</code></bdi> وشغّله باستخدام <bdi dir="ltr"><code>python3 remote_tracking_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> على Linux أو WSL (Python 3.11+ وGit 2.32+). ينشئ طرفًا بعيدًا محليًا ونسختين داخل مجلد مؤقت مع إعدادات Git معزولة وملفات اصطناعية، ثم ينظف مجلده الخاص. لا يدخل مشروعك أو يتصل بـ GitHub. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · remote_tracking_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المرجع البعيد القديم">نسخ الكود</button></div>
            <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="git-remote-training-") as folder:
    root = Path(folder)
    home, template = root / "home", root / "empty"
    home.mkdir()
    template.mkdir()
    remote, alice, bob = [root / name for name in ("remote.git", "alice", "bob")]
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def run(where, *args, check=True):
        return subprocess.run(
            ["git", *args], cwd=where, env=env,
            capture_output=True, text=True, check=check, timeout=15,
        )

    def git(where, *args):
        return run(where, *args).stdout.strip()

    def identity(repo):
        git(repo, "config", "--local", "user.name", "Training Learner")
        git(repo, "config", "--local", "user.email", "learner@example.invalid")

    def commit(repo, filename, body):
        (repo / filename).write_text(body, encoding="utf-8")
        git(repo, "add", "--", filename)
        git(repo, "commit", "-m", filename)
        return git(repo, "rev-parse", "HEAD")

    git(root, "init", "--bare", "--initial-branch=training",
        "--template=" + str(template), str(remote))
    git(root, "clone", "--template=" + str(template), str(remote), str(alice))
    identity(alice)
    base = commit(alice, "README.md", "Synthetic starting point")
    git(alice, "push", "-u", "origin", "training")
    git(root, "clone", "--template=" + str(template), str(remote), str(bob))
    identity(bob)
    reference = "refs/heads/training"
    bob_tip = commit(bob, "PRD.md", "Synthetic product decision")
    git(bob, "push", "origin", "training")
    alice_tip = commit(alice, "SRS.md", "Synthetic requirement")

    def actual_remote():
        return git(alice, "ls-remote", "--exit-code", "origin", reference).split()[0]

    assert git(alice, "rev-parse", "origin/training") == base
    assert actual_remote() == bob_tip
    print("Before fetch: cached A; remote B; local C")

    rejected = run(alice, "push", "origin", "training", check=False)
    assert rejected.returncode != 0
    assert "[rejected]" in rejected.stderr
    assert "fetch first" in rejected.stderr or "non-fast-forward" in rejected.stderr
    assert actual_remote() == bob_tip
    assert git(alice, "rev-parse", "HEAD") == alice_tip
    print("Push rejected: remote B and local C preserved")

    git(alice, "fetch", "origin")
    assert git(alice, "rev-parse", "origin/training") == bob_tip
    assert git(alice, "rev-parse", "HEAD") == alice_tip
    counts = git(alice, "rev-list", "--left-right", "--count",
                 "HEAD...origin/training").split()
    assert counts == ["1", "1"]
    assert git(alice, "merge-base", "HEAD", "origin/training") == base
    assert git(alice, "show", "HEAD:SRS.md") == "Synthetic requirement"
    assert git(alice, "show", "origin/training:PRD.md") == "Synthetic product decision"
    assert git(alice, "status", "--porcelain") == ""
    print("After fetch: local only 1; remote only 1")
    print("Both changes inspectable; no merge or force push")

    # Separate, explicitly named training review branch. Never overwrite B.
    review = "refs/heads/training-review"
    def review_ref():
        return run(alice, "ls-remote", "--exit-code", "origin", review, check=False)

    absent = review_ref()
    assert absent.returncode == 2 and absent.stdout.strip() == ""
    dry = run(alice, "push", "--dry-run", "origin", "HEAD:" + review)
    assert dry.returncode == 0
    after_dry = review_ref()
    assert after_dry.returncode == 2 and after_dry.stdout.strip() == "", "dry run wrote ref"
    assert actual_remote() == bob_tip
    print("Dry-run exit 0: review ref absent; remote training still B")

    # Actual write is only to this new local bare repository branch.
    git(alice, "push", "origin", "HEAD:" + review)
    observed = review_ref()
    assert observed.returncode == 0
    assert observed.stdout.strip().split() == [alice_tip, review], "review ref mismatch"
    assert git(remote, "show", review + ":SRS.md") == "Synthetic requirement"
    assert actual_remote() == bob_tip
    assert git(alice, "rev-parse", "HEAD") == alice_tip
    assert git(alice, "symbolic-ref", "--short", "HEAD") == "training"
    print("Explicit local push: review ref C; SRS verified; training still B")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القراءات الثلاث وسبب الرفض</summary>
            <ol class="mt-3 grid gap-2 text-sm leading-7">
              <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>قبل الجلب:</strong> المرجع المحلي A، القراءة المباشرة للطرف البعيد B، ورأس فرعك C. لا تستنتج حالة الطرف البعيد من المرجع المخزن وحده.</li>
              <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>بعد رفض الدفع:</strong> الطرف البعيد لا يزال B، والنسخة المحلية لا تزال C. الرفض يحمي التاريخ من استبدال B بدفعة ليست امتدادًا له.</li>
              <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>بعد الجلب:</strong> تحدّث المرجع المحلي إلى B، لكن HEAD بقي C. العد مع <bdi dir="ltr"><code>HEAD...origin/training</code></bdi> يعرض <bdi dir="ltr">1 1</bdi>: تعديل واحد حصري في كل جهة، وأصلهما المشترك A. تحقق المقطع من محتوى الملفين كلٌ في نسخته، وليس من العد فقط.</li>
              <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>معاينة ثم تنفيذ منفصل:</strong> بعد الجلب، نجاح <bdi dir="ltr"><code>git push --dry-run</code></bdi> لفرع مراجعة جديد لا ينشئ مرجعًا؛ قراءة <bdi dir="ltr"><code>ls-remote --exit-code</code></bdi> تعيد 2 بلا تطابق. في العينة فقط ننفّذ بعدها رفعًا محليًا صريحًا إلى <bdi dir="ltr"><code>training-review</code></bdi>، لا الفرع المتفرّع. نقرأ مرجع المراجعة ونجد C ونفحص SRS من الطرف البعيد؛ training ظل B والفرع المحلي لم يتغيّر. إذا لم يُعتمد إنشاء فرع في مشروعك، لا تنشئه لمجرد أن المعاينة نجحت.</li>
            </ol>
            <p class="mt-3 leading-7">في مشروعك، افحص الوجهة والفرع ثم اقرأ آخر رأس فعلي، واحفظ معرّفاتك وفروق الفرعين بعد الجلب. اتفق على طريقة دمج التعديلات ومراجعتها بدل رفع إجباري أو إعادة دفع عمياء. لا يفترض المثال أن التعديلين متوافقان لمجرد أنهما في ملفين مختلفين.</p>
          </details>
          <p class="mt-3 leading-7">هذا تشغيل Git فعلي على ملفات محلية فقط، وليس اختبارًا لصلاحيات GitHub أو حماية الفرع أو الشبكة أو الدمج أو النشر. إذا فشل اتصال مشروعك الحقيقي، سجّل ما أمكن التحقق منه دون افتراض أن الطرف البعيد لم يتغير. نتيجة dry-run ليست تأكيد رفع؛ ورمز الخروج 2 من ls-remote في هذه القراءة يعني لا مرجع مطابق، لا يعني أن الشبكة أو الصلاحيات سليمة دائمًا. <a href="#github-remote-branch-evidence" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لفحص الفرع البعيد الصحيح</a>.</p>
          <!-- reader-example-return:github-stale-remote-proof -->
        </section>

        <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-detached-commit-proof">
          <h4 id="github-detached-commit-proof" class="text-lg font-black">مختبر Git: حفظت commit وحالة العمل نظيفة، ليش ما عندي فرع؟</h4>
          <p class="mt-2 leading-7">أحيانًا تفتح نسخة محددة بمعرّف commit حتى تراجعها. في حالة <bdi dir="ltr"><code>detached HEAD</code></bdi> يشير HEAD مباشرةً إلى commit بدل اسم فرع. قراءة نسخة محددة تصرف مناسب للمراجعة؛ لكن لو أدخلت تعديلًا وحفظته في هذه الحالة، يمكن أن يوجد commit فعلي دون تحريك رأس أي فرع مسمّى.</p>
          <div class="mt-3 grid gap-2 sm:grid-cols-2">
            <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>الاسم غير موجود</strong><p class="mt-1 text-sm leading-7">قبل الانتقال: main عند A؛ HEAD المنفصل يتحرك إلى B بعد الحفظ. الفرع main ما زال A رغم أن git status نظيف.</p></div>
            <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>مرجع جديد مقصود</strong><p class="mt-1 text-sm leading-7">أنشئ فرعًا جديدًا يشير إلى معرّف B بعد مراجعته. إنشاء الفرع وحده لا يبدّل HEAD إليه؛ افحص التبديل أيضًا.</p></div>
          </div>
          <p class="mt-3 leading-7"><strong>توقّع:</strong> بعد حفظ B، ماذا يرجع <bdi dir="ltr"><code>git branch --show-current</code></bdi>؟ هل اختفى B؟ ماذا يشير إليه main؟ وهل يكفي إنشاء اسم فرع حتى تصبح كل كتابة لاحقة عليه؟ في الجزء الثاني، سنجهّز تعديل README ونترك تعديل SRS وملفًا جديدًا دون تجهيز. هل الانتقال إلى اسم فرع آخر عند نفس الـcommit يعزل هذه التعديلات؟ وهل يقبل Git الانتقال إذا كان ذلك سيزيل ملف SRS المعدّل؟</p>
          <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>detached_commit_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python3 detached_commit_lab.py</code></bdi> (Python 3.11+ وGit 2.32+ على Linux أو WSL بدون -O ومع تعطيل متغير PYTHONOPTIMIZE إن كان مفعّلًا). إذا عطّلت Python فحوص assert، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ؛ لا تسجّل نجاحًا في هذه الحالة. ينشئ مستودعًا وملفات اصطناعية في مجلد مؤقت بإعدادات Git معزولة، بدون طرف بعيد. لا تنفّذ أوامر التبديل منفصلة في مشروعك؛ لا يوجد reset أو حذف فرع أو رفع في المثال.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · detached_commit_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر commit بلا فرع">نسخ الكود</button></div>
            <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="git-detached-training-") as folder:
    root = Path(folder)
    repo, home, template = root / "repo", root / "home", root / "empty"
    for path in (repo, home, template):
        path.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def run(*args, check=True):
        return subprocess.run(["git", *args], cwd=repo, env=env,
            capture_output=True, text=True, check=check, timeout=15)

    def git(*args):
        return run(*args).stdout.strip()

    def named_branches_containing(commit):
        return git("for-each-ref", "--contains=" + commit,
                   "--format=%(refname)", "refs/heads/").splitlines()

    git("init", "--initial-branch=main", "--template=" + str(template))
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    (repo / "README.md").write_text("Synthetic base", encoding="utf-8")
    git("add", "--", "README.md")
    git("commit", "-m", "Training base")
    base = git("rev-parse", "HEAD")
    assert git("branch", "--show-current") == "main"

    # Inspect an exact revision rather than switching to a named branch.
    git("switch", "--detach", base)
    assert git("rev-parse", "HEAD") == base
    assert git("branch", "--show-current") == ""
    assert run("symbolic-ref", "-q", "HEAD", check=False).returncode == 1
    print("exact revision checkout: detached, main unchanged")

    (repo / "SRS.md").write_text("Synthetic requirement", encoding="utf-8")
    git("add", "--", "SRS.md")
    git("commit", "-m", "Training change")
    saved = git("rev-parse", "HEAD")
    assert saved != base
    assert git("rev-parse", "HEAD^") == base
    assert git("status", "--porcelain") == ""
    assert git("branch", "--show-current") == ""
    assert git("rev-parse", "main") == base
    assert git("show", saved + ":SRS.md") == "Synthetic requirement"
    assert named_branches_containing(saved) == []
    print("commit exists and worktree clean; no named branch contains it")

    # Create a NEW named reference to the exact inspected commit.
    git("branch", "recovery-training", saved)
    assert git("rev-parse", "recovery-training") == saved
    assert named_branches_containing(saved) == ["refs/heads/recovery-training"]
    assert git("branch", "--show-current") == ""
    print("new branch holds exact commit; HEAD still detached")

    git("switch", "recovery-training")
    assert git("branch", "--show-current") == "recovery-training"
    assert git("rev-parse", "HEAD") == saved
    assert git("rev-parse", "main") == base
    assert git("diff", "--name-only", "main...recovery-training") == "SRS.md"
    assert git("show", "HEAD:SRS.md") == "Synthetic requirement"
    assert git("status", "--porcelain") == ""
    assert git("remote") == ""
    print("attached to new branch; main unchanged; exact SRS present")
    # A new branch at the same revision does not create a new worktree.
    git("switch", "-c", "draft-training")
    (repo / "README.md").write_text("Staged README", encoding="utf-8")
    git("add", "--", "README.md")
    (repo / "SRS.md").write_text("Unstaged SRS", encoding="utf-8")
    (repo / "draft.txt").write_text("Untracked note", encoding="utf-8")

    def check_dirty_workspace():
        assert git("rev-parse", "HEAD") == saved
        assert git("status", "--porcelain", "-uall").splitlines() == [
            "M  README.md", " M SRS.md", "?? draft.txt",
        ]
        assert git("diff", "--cached", "--name-only") == "README.md"
        assert git("diff", "--name-only") == "SRS.md"
        assert git("show", "HEAD:README.md") == "Synthetic base"
        assert git("show", ":README.md") == "Staged README"
        assert git("show", "HEAD:SRS.md") == "Synthetic requirement"
        assert git("show", ":SRS.md") == "Synthetic requirement"
        assert (repo / "README.md").read_text(encoding="utf-8") == "Staged README"
        assert (repo / "SRS.md").read_text(encoding="utf-8") == "Unstaged SRS"
        assert (repo / "draft.txt").read_text(encoding="utf-8") == "Untracked note"
        assert not git("ls-files", "--", "draft.txt")
        assert git("rev-parse", "main") == base
        assert git("rev-parse", "draft-training") == saved

    check_dirty_workspace()
    git("switch", "-c", "parallel-training")
    assert git("branch", "--show-current") == "parallel-training"
    assert git("rev-parse", "parallel-training") == saved
    check_dirty_workspace()
    print("compatible switch: staged, unstaged and untracked bytes followed")

    # main lacks SRS.md; a non-forced switch would overwrite the local edit.
    refused = run("switch", "main", check=False)
    assert refused.returncode != 0
    assert "would be overwritten" in refused.stderr and "SRS.md" in refused.stderr
    assert git("branch", "--show-current") == "parallel-training"
    check_dirty_workspace()
    assert git("rev-parse", "parallel-training") == saved
    assert git("remote") == ""
    print("conflicting switch refused: same branch, index and working bytes")
    print("no remote, no push, no deployment")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف أين بقي الـcommit وكيف يختلف HEAD عن اسم الفرع</summary>
            <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
              <li>عند اختيار A مباشرة نرى نفس المعرّف الذي يحمله main، لكن اسم الفرع الحالي فارغ. فحص symbolic-ref يؤكد أن HEAD غير مرتبط باسم فرع؛ تطابق معرّف commit وحده ليس دليلًا على اسم الفرع الحالي.</li>
              <li>بعد حفظ B: حالة الملفات نظيفة، معرّف B مختلف وأصله A، ومحتوى SRS موجود فعلًا في B. لا يوجد فرع محلي مسمّى يحتوي B. الـcommit لا يختفي فورًا، لكنه غير مثبت بفرع محلي في العينة؛ حافظ عليه قبل الانتقال إذا تقصد تسليمه.</li>
              <li>إنشاء recovery-training عند B يثبت معرّف B في المرجع الجديد. HEAD لسه منفصل حتى نبدّل إلى الاسم الجديد. بعد التبديل، الاسم ومعرّف الرأس ومحتوى SRS والفارق مع main كلها مطابقة. main لم يتغيّر، ولا طرف بعيد أصلًا.</li>
              <li>في الجزء الثاني، أنشأنا draft-training وجهزنا README، وعدلنا SRS دون تجهيز، وأنشأنا draft.txt غير متتبّع. بعد التبديل إلى parallel-training عند B نفسه، الحالة ما زالت M في عمود المرحلة لـ README، وM في عمود العمل لـ SRS، و?? لـ draft.txt، وفحص البايتات يثبت أن التعديلات الثلاثة انتقلت معنا في نفس مساحة العمل. لم تتحرك رؤوس الفروع حتى الآن، ولا تظهر التعديلات في نسخة HEAD.</li>
              <li>محاولة التبديل العادي إلى main الذي لا يحتوي SRS ترفض لحماية التعديل المحلي في هذا الملف. نتحقق من استمرار HEAD على parallel-training، ومن نفس الحالة والمرحلة ومحتوى الملفات الثلاثة. لا نستخدم force أو reset أو نحذف شيئًا من مشروع حقيقي.</li>
            </ol>
          </details>
          <p class="mt-3 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> في نسخة التدريب، أنشئ الفرع الجديد عند A بدل B، أو احذف التبديل النهائي؛ يكتشف الاختبار فرق المعرّف أو بقاء HEAD منفصلًا. في مشروعك، اقرأ الفرع الحالي ومعرّف HEAD وحالة الملفات أولًا. إنشاء اسم فرع ليس نسخًا مستقلًا لمجلد العمل أو المرحلة؛ إذا بدك تسلّم تعديلات تخص فرعًا واحدًا، افحص التغييرات المجهزة وغير المجهزة والجديدة قبل كل تبديل وحفظ. إذا رفض Git التبديل، راجع الملفات والقرار المطلوب بدل إجباره. عند الحاجة إلى مجلد عمل مستقل <a href="/learn/agent-skills#skill-worktree-evidence-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مختبر Worktree في درس Skills</a>. عند وجود تعديل محفوظ غير مرتبط باسم، راجع محتواه ثم اختر اسمًا جديدًا مقصودًا دون استبدال فرع موجود أو إعادة كتابة تاريخ. لا تعتمد على بقاء commit بلا مرجع إلى أجل غير محدد. هذا دليل محلي اصطناعي وليس فحصًا لرفع GitHub أو PR أو نشر أو صلاحيات. <a href="#github-remote-branch-evidence" class="inline-flex min-h-[44px] items-center font-bold underline">راجع التحقق من الفرع البعيد بعد اختيار الفرع المقصود</a>. مثال للنسخ، لا ملف تنزيل مستقل.</p>
          <!-- reader-example-return:github-detached-commit-proof -->
        </section>

        <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-squash-snapshot-proof">
          <h4 id="github-squash-snapshot-proof" class="text-lg font-black">مختبر Git: هل Squash يجمع التعديلات دون نفس معرّفات commit؟</h4>
          <p class="mt-2 leading-7">عند مراجعة Pull Request، رقم commit المعروض وسجل الموافقات يرجعان لنسخة معينة. إذا جُمعت تغييرات الفرع في commit واحد بطريقة Squash، قد تتطابق لقطة الملفات المتتبّعة مع النسخة التي راجعتها، دون أن تصبح معرّفات commits الأصلية أسلافًا في التاريخ الجديد. افصل محتوى اللقطة عن معرّفها وتاريخها.</p>
          <p class="mt-2 leading-7">نتدرّب على فرع feature يحفظ قرار A في SRS ثم ملاحظة B في TEST_RESULTS. فرع squash-target من الأب نفسه يجهز التغييرات بتجربة Git محلية فقط ثم يحفظها في commit جديد. من بعدها يضيف feature تعديل C مستقلًا. توقّع: هل تحرك HEAD بمجرد التجهيز؟ وهل اختفاء فرق الملفات يثبت وجود معرّف commit الأصلي في التاريخ؟ وهل وصل C للهدف؟</p>
          <p class="mt-2 leading-7">احفظ المقطع الكامل باسم <bdi dir="ltr"><code>squash_snapshot_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python3 squash_snapshot_lab.py</code></bdi> داخل بيئة تدريب منفصلة (Python 3.11+ وGit 2.32+، Linux أو WSL). ينشئ مستودعًا اصطناعيًا مؤقتًا ببيئة Git معزولة وقالب فارغ، ويجمع التغييرات في squash-target فقط. لا تنفّذ الأوامر مفصولة في مشروعك؛ لا طرف بعيد أو اتصال GitHub أو دمج فرع main الحقيقي. مثال للنسخ، لا تنزيل مستقل.</p>
          <p class="mt-2 text-sm leading-7">إذا عُطلت تأكيدات Python بخيار <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف قبل إنشاء المستودع. رسالة Checks not run تعني أن الفحوص لم تُنفّذ، لا نجاحًا.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · squash_snapshot_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر لقطة Squash في Git">نسخ الكود</button></div>
            <pre class="code-content"><code># Isolated synthetic Git repository; no remote or project checkout.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="git-squash-training-") as folder:
    root = Path(folder)
    repo, home, empty = (root / name for name in ("repo", "home", "empty"))
    for directory in (repo, home, empty):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
        "GIT_AUTHOR_DATE": "2026-01-01T00:00:00Z",
        "GIT_COMMITTER_DATE": "2026-01-01T00:00:00Z",
    }

    def run(*args, check=True):
        return subprocess.run(
            ["git", *args], cwd=repo, env=env, check=check,
            capture_output=True, text=True, timeout=15
        )

    def git(*args):
        return run(*args).stdout.strip()

    def commit(filename, contents, message):
        (repo / filename).write_text(contents + "\\n", encoding="utf-8")
        git("add", "--", filename)
        git("commit", "-m", message)
        return git("rev-parse", "HEAD")

    git("init", "--initial-branch=main", "--template=" + str(empty))
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    base = commit("README.md", "Training only", "Base")
    git("switch", "-c", "feature")
    first = commit("SRS.md", "Decision A", "First reviewed change")
    reviewed = commit("TEST_RESULTS.md", "Synthetic observation B", "Second reviewed change")
    assert git("rev-parse", reviewed + "^") == first

    # The target is an independent training branch, not main.
    git("switch", "-c", "squash-target", base)
    git("merge", "--squash", reviewed)
    assert git("rev-parse", "HEAD") == base
    assert git("diff", "--cached", "--name-only").splitlines() == ["SRS.md", "TEST_RESULTS.md"]
    staged_tree = git("write-tree")
    assert staged_tree == git("rev-parse", reviewed + "^{tree}")
    merge_head = run("rev-parse", "--verify", "MERGE_HEAD", check=False)
    assert merge_head.returncode != 0
    print("squash staged both files; target HEAD still base; no MERGE_HEAD")

    git("commit", "-m", "Reviewed changes combined")
    squashed = git("rev-parse", "HEAD")
    assert squashed != reviewed
    assert git("rev-parse", squashed + "^") == base
    assert git("rev-parse", squashed + "^{tree}") == git("rev-parse", reviewed + "^{tree}")
    diff = run("diff", "--exit-code", reviewed, squashed, check=False)
    assert diff.returncode == 0 and diff.stdout == ""
    for commit_id in (first, reviewed):
        ancestry = run("merge-base", "--is-ancestor", commit_id, squashed, check=False)
        assert ancestry.returncode == 1
    assert git("show", squashed + ":SRS.md") == "Decision A"
    assert git("show", squashed + ":TEST_RESULTS.md") == "Synthetic observation B"
    print("squash commit differs; reviewed tree equal; original commits not ancestors")

    # A later feature change is not part of the earlier squash.
    git("switch", "feature")
    later = commit("SRS.md", "Decision C", "Later unreviewed change")
    assert git("rev-parse", "squash-target") == squashed
    assert git("rev-parse", "feature") == later
    assert run("diff", "--exit-code", reviewed, squashed, check=False).returncode == 0
    changed = run("diff", "--exit-code", squashed, later, check=False)
    assert changed.returncode == 1
    assert git("diff", "--name-only", squashed, later) == "SRS.md"
    assert git("show", squashed + ":SRS.md") == "Decision A"
    assert git("show", later + ":SRS.md") == "Decision C"
    print("later feature: SRS differs; prior target still Decision A")
    assert git("rev-parse", "main") == base
    assert git("status", "--porcelain") == ""
    assert git("remote") == ""
    print("synthetic main unchanged; no remote, push or deployment")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف ما جُهّز وما حُفظ وما لم يصل</summary>
            <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
              <li>بعد merge --squash، HEAD للهدف ما زال عند الأب. الملفان موجودان في المرحلة، وشجرة المرحلة تطابق النسخة المراجَعة في هذه العينة. لا MERGE_HEAD؛ لم نحفظ commit الهدف بعد.</li>
              <li>بعد commit، معرّف الهدف الجديد غير معرّف feature المراجَع، والأب ما زال الأب الأصلي. الشجرتان متطابقتان وdiff الكامل يرجع 0، بينما merge-base --is-ancestor يرجع 1 لكل من معرّفي commit الأصليين. نقرأ القرار A والملاحظة B من شجرة الهدف نفسها، لا من الاسم أو التاريخ فقط.</li>
              <li>بعد إضافة C على feature، مرجع squash-target لم يتحرك. المقارنة بين الهدف والنسخة المراجَعة تبقى 0، لكن مقارنته مع رأس feature الجديد ترجع 1 ويختلف SRS فقط؛ في الهدف A وفي الرأس الجديد C. النجاح السابق لا يشمل التعديل اللاحق.</li>
            </ol>
          </details>
          <p class="mt-3 leading-7"><strong>سجّل دليل مشروعك:</strong> حدّد معرّف النسخة المراجَعة ومعرّف الهدف بعد الدمج، وافحص الشجرة أو الملفات المحددة حسب العقد. لا تعمم تطابق الشجرة على دمج هدف كان يحتوي تغييرات مستقلة، ولا تستنتج غياب المحتوى من غياب معرّف commit في الأسلاف فقط. راجع <a href="#github-tree-identity-proof" class="underline">مختبر هوية الشجرة</a> و<a href="#github-after-merge-snapshot" class="underline">حالة التعديل اللاحق للدمج</a>. هذه تجربة محلية لا PR حقيقي أو صلاحيات أو عملية نشر أو رفع خارجي؛ main الاصطناعي بقي كما هو.</p>
          <!-- reader-example-return:github-squash-snapshot-proof -->
        </section>

        <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-tree-identity-proof">
          <h4 id="github-tree-identity-proof" class="text-lg font-black">مختبر Git: نفس الملفات، هل هذا نفس commit؟</h4>
          <p class="mt-2 leading-7">الشجرة <bdi dir="ltr"><code>tree</code></bdi> تمثل لقطة الملفات المتتبّعة وأسمائها وخصائص Git. الـcommit يشير إلى الشجرة ويتضمن أيضًا معلومات مثل الأب والرسالة. عشان هيك فرعان قد يشيران إلى commit مختلفين لكن يحملان نفس الشجرة. لا تعتبر تطابق الملفات إثباتًا أن أحد الفرعين يحتوي تاريخ الآخر أو أن العمل رُفع أو اندمج.</p>
          <div class="mt-3 grid gap-2 sm:grid-cols-2">
            <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>محتوى متطابق</strong><p class="mt-1 text-sm leading-7">لقطة A ولقطة B تحتويان README وSRS متطابقين. المقارنة بين الشجرتين لا تعرض فرقًا.</p></div>
            <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>هوية وتاريخ مختلفان</strong><p class="mt-1 text-sm leading-7">A وB لهما نفس الأب، ورسالتا commit مختلفتان. معرّفاهما مختلفان؛ لا A سلف لـB ولا B سلف لـA.</p></div>
          </div>
          <p class="mt-3 leading-7"><strong>توقّع:</strong> أنشأنا فرعين من main بواحد من نفس التعديلات. ما الذي يقيسه <bdi dir="ltr"><code>git diff A B</code></bdi>؟ وهل نتيجة فارغة تسمح بالقول إن A صار جزءًا من تاريخ B؟</p>
          <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>tree_identity_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python3 tree_identity_lab.py</code></bdi> (Python 3.11+ وGit 2.32+ على Linux أو WSL بدون -O ومع تعطيل متغير PYTHONOPTIMIZE إن كان مفعّلًا). إذا عطّلت Python فحوص assert، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ؛ لا تسجّل نجاحًا في هذه الحالة. كل العمليات في مستودع اصطناعي مؤقت جديد بإعدادات معزولة، ولا يوجد طرف بعيد أو رفع أو دمج أو إعادة كتابة للتاريخ. التاريخ الاصطناعي ثابت لجعل فرق رسالة commit واضحًا. في حالة C الإضافية من نفس الأب، يبقى SRS مطابقًا لـ A لكن يتغير README؛ توقّع نتيجة المقارنة المحدودة إلى SRS مقارنة بفحص الشجرتين بالكامل.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · tree_identity_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر هوية الشجرة وcommit">نسخ الكود</button></div>
            <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="git-tree-training-") as folder:
    root = Path(folder)
    repo, home, template = root / "repo", root / "home", root / "empty"
    for path in (repo, home, template):
        path.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
        "GIT_AUTHOR_DATE": "2026-01-01T12:00:00+00:00",
        "GIT_COMMITTER_DATE": "2026-01-01T12:00:00+00:00",
    }

    def run(*args, check=True):
        return subprocess.run(["git", *args], cwd=repo, env=env,
            capture_output=True, text=True, check=check, timeout=15)

    def git(*args):
        return run(*args).stdout.strip()

    git("init", "--initial-branch=main", "--template=" + str(template))
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    (repo / "README.md").write_text("Synthetic base", encoding="utf-8")
    git("add", "--", "README.md")
    git("commit", "-m", "Training base")
    base = git("rev-parse", "HEAD")

    def make_branch(name, message, content="Synthetic requirement", readme=None):
        git("switch", "main")
        git("switch", "-c", name)
        (repo / "SRS.md").write_text(content, encoding="utf-8")
        git("add", "--", "SRS.md")
        if readme is not None:
            (repo / "README.md").write_text(readme, encoding="utf-8")
            git("add", "--", "README.md")
        git("commit", "-m", message)
        assert git("status", "--porcelain") == ""
        return git("rev-parse", "HEAD")

    a = make_branch("review-a", "Review A")
    b = make_branch("review-b", "Review B")
    assert a != b
    assert git("rev-parse", a + "^") == base
    assert git("rev-parse", b + "^") == base
    assert git("rev-parse", "review-a") == a
    assert git("rev-parse", "review-b") == b
    assert git("show", "-s", "--format=%s", a) == "Review A"
    assert git("show", "-s", "--format=%s", b) == "Review B"
    print("distinct commits; same parent; different messages")

    tree_a = git("rev-parse", a + "^{tree}")
    tree_b = git("rev-parse", b + "^{tree}")
    assert tree_a == tree_b
    assert git("show", a + ":SRS.md") == "Synthetic requirement"
    assert git("show", b + ":SRS.md") == "Synthetic requirement"
    comparison = run("diff", "--exit-code", a, b, check=False)
    assert comparison.returncode == 0 and comparison.stdout == ""
    print("same tree and SRS; diff exit 0")

    assert git("merge-base", a, b) == base
    assert run("merge-base", "--is-ancestor", a, b, check=False).returncode == 1
    assert run("merge-base", "--is-ancestor", b, a, check=False).returncode == 1
    assert git("rev-list", "--left-right", "--count", a + "..." + b).split() == ["1", "1"]
    print("neither commit is ancestor; one exclusive commit each")

    c = make_branch("review-c", "Review C", readme="Different setup guide")
    assert git("rev-parse", c + "^") == base
    assert git("show", c + ":SRS.md") == "Synthetic requirement"
    assert git("show", a + ":README.md") == "Synthetic base"
    assert git("show", c + ":README.md") == "Different setup guide"
    scoped = run("diff", "--exit-code", a, c, "--", "SRS.md", check=False)
    assert scoped.returncode == 0 and scoped.stdout == ""
    print("A vs C: SRS-only diff exit 0; SRS bytes match")

    whole = run("diff", "--exit-code", a, c, check=False)
    assert whole.returncode == 1 and whole.stdout
    assert git("diff", "--name-only", a, c) == "README.md"
    assert git("rev-parse", c + "^{tree}") != tree_a
    print("A vs C: whole diff exit 1; README differs; trees differ")

    # A path-limited empty diff is not evidence of an existing file.
    absent_path = "SRS-typo.md"
    absent = run("diff", "--exit-code", a, c, "--", absent_path, check=False)
    assert absent.returncode == 0 and absent.stdout == ""
    for rev in (a, c):
        assert git("ls-tree", "--name-only", rev, "--", absent_path) == ""
        assert git("ls-tree", "--name-only", rev, "--", "SRS.md") == "SRS.md"
    print("missing path on both: diff exit 0; file NOT PRESENT")

    added = run("diff", "--exit-code", base, a, "--", "SRS.md", check=False)
    assert added.returncode == 1 and added.stdout
    assert git("ls-tree", "--name-only", base, "--", "SRS.md") == ""
    assert git("ls-tree", "--name-only", a, "--", "SRS.md") == "SRS.md"
    print("SRS absent in base, present in A: diff exit 1")

    unknown = run("diff", "--exit-code", a, "refs/heads/not-present",
        "--", "SRS.md", check=False)
    assert unknown.returncode not in (0, 1) and unknown.stderr
    print("missing revision: comparison NOT COMPLETED")

    # Independent fixture: indentation changes the Python behavior.
    nested = 'if False:\\n    print("hidden")\\n    print("ready")\\n'
    outside = 'if False:\\n    print("hidden")\\nprint("ready")\\n'

    def script_branch(name, source):
        git("switch", "main")
        git("switch", "-c", name)
        (repo / "example.py").write_text(source, encoding="utf-8")
        git("add", "--", "example.py")
        git("commit", "-m", name)
        assert git("status", "--porcelain") == ""
        return git("rev-parse", "HEAD")

    d = script_branch("review-d", nested)
    e = script_branch("review-e", outside)
    assert git("rev-parse", d + "^") == git("rev-parse", e + "^") == base
    ignored = run("diff", "--exit-code", "-w", d, e,
                  "--", "example.py", check=False)
    assert ignored.returncode == 0 and ignored.stdout == ""
    print("indentation: -w diff exit 0")
    exact = run("diff", "--exit-code", d, e, "--", "example.py", check=False)
    assert exact.returncode == 1 and exact.stdout
    assert git("rev-parse", d + ":example.py") != git("rev-parse", e + ":example.py")
    assert git("rev-parse", d + "^{tree}") != git("rev-parse", e + "^{tree}")
    print("indentation: exact diff exit 1; blobs and trees differ")
    for rev, expected_source, expected_output in (
        (d, nested, ""), (e, outside, "ready\\n")
    ):
        actual_source = run("show", rev + ":example.py").stdout
        assert actual_source == expected_source
        result = subprocess.run(
            [sys.executable, "-I", "-c", actual_source], cwd=repo, env=env,
            capture_output=True, text=True, check=True, timeout=15)
        assert result.stdout == expected_output and result.stderr == ""
    print("synthetic Python: D prints nothing; E prints ready")
    assert git("rev-parse", "review-d") == d
    assert git("rev-parse", "review-e") == e
    git("switch", "review-c")

    assert git("rev-parse", "review-a") == a
    assert git("rev-parse", "review-b") == b
    assert git("rev-parse", "review-c") == c
    assert git("rev-parse", "main") == base
    assert git("branch", "--show-current") == "review-c"
    assert git("remote") == ""
    print("main unchanged; no remote, merge, push or deployment")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين الشجرة والمعرّف وعلاقة التاريخ</summary>
            <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
              <li>الفرعان review-a وreview-b لهما نفس الأب، لكن رسالتا الحفظ مختلفتان. معرّف commit مختلف حتى مع تثبيت بقية البيانات في العينة.</li>
              <li>نفس معرّف الشجرة ونفس محتوى SRS، وفحص diff بين commitين يرجع رمز 0 بلا فرق. هذا يقيس لقطة الملفات المتتبّعة، ولا يعني أن المعرّفين متطابقان.</li>
              <li>merge-base يحدد الأب المشترك، وis-ancestor يرجع 1 في الاتجاهين، أي لا أحد منهما سلف للآخر. عدّ commits الحصرية هو 1 مقابل 1. الفرعان متباعدان تاريخيًا رغم تطابق الشجرتين، وmain ما زال عند الأب.</li>
              <li>حالة A مقابل C: <bdi dir="ltr"><code>git diff --exit-code A C -- SRS.md</code></bdi> يرجع 0 بلا فرق لأن ملف SRS مطابق. لكن بدون محدّد المسار يرجع 1، والملف المختلف هو README.md فقط، ومعرّفا الشجرة مختلفان. سجّل «SRS مطابق» لا «كل الملفات متطابقة». الرمز 1 هنا يعني وجود فرق لا فشل تنفيذ Git؛ أي رمز خطأ آخر يحتاج فحصًا مستقلًا.</li>
              <li>مسار مكتوب بالخطأ SRS-typo.md: المقارنة ترجع 0 أيضًا، لكن <bdi dir="ltr"><code>git ls-tree --name-only REV -- SRS-typo.md</code></bdi> لا يعرض ملفًا في أي من الشجرتين. لا تقل إن الملف موجود ومطابق. الضابط: SRS.md موجود في A وC فعلًا، ولكنه غائب من الأب base، لذلك مقارنة base مع A لهذا المسار ترجع 1. وعند تمرير مرجع فرع غير موجود، المقارنة تفشل برسالة خطأ ورمز غير 0 و1؛ لا تسجّل «متطابق» أو «مختلف» بل إن الفحص لم يكتمل. ثبّت المعرّفات والمسارات قبل الحكم.</li>
              <li>في حالتين مستقلتين D وE، الملف example.py يختلف فقط في المسافة البادئة للسطر الذي يطبع ready. الأمر <bdi dir="ltr"><code>git diff --exit-code -w D E -- example.py</code></bdi> يتجاهل المسافات ويرجع 0 بلا فرق. نفس المقارنة دون -w ترجع 1، ومعرفا blob وtree مختلفان. نقرأ المصدرين من الـcommit المحدد وننفّذ فقط النصين الاصطناعيين المعروفين: D لا يطبع شيئًا وE يطبع ready. لا تنفّذ شيفرة مجهولة من المستودع لفحص فرق شكلي. تجاهل المسافات خيار عرض للمراجعة؛ ليس دليل تطابق الملفات أو السلوك، وخصوصًا عندما تكون المسافات جزءًا من لغة Python.</li>
            </ol>
          </details>
          <p class="mt-3 leading-7"><strong>جرّب كسر العقد:</strong> غيّر ملف SRS في B، أو اجعل رسالة B مطابقة لرسالة A في هذا التمرين المحدد، أو بدّل وجهة فحص السلف، أو احذف تغيير README من C، أو قيّد الفحص الكلي إلى SRS. راقب التأكيد الذي يفشل. في مشروعك دوّن اسم الفرع ومعرّف commit ومعرّف tree الذي فحصته؛ تطابق الشجرة دليل على لقطة الملفات المتتبّعة فقط، ولا يغطي الملفات غير المتتبّعة أو إعدادات التشغيل أو اعتماديات خارجية أو إثبات الاختبار على الجهاز الآخر. راجع التاريخ والطرف البعيد بشكل منفصل؛ لا تستخدم نتيجة diff فارغة لتبرير دمج أو force push. <a href="#github-remote-branch-evidence" class="inline-flex min-h-[44px] items-center font-bold underline">راجع التحقق من الفرع البعيد ومعرّف commit</a>. مثال للنسخ، لا تنزيل مستقل، ولا فحص نشر فعلي.</p>
          <!-- reader-example-return:github-tree-identity-proof -->
        </section>

        <section class="callout note" aria-labelledby="github-pr-base-example">
          <h4 id="github-pr-base-example">مثال: ليش ظهر ملف PRD وأنا عدّلت SRS بس؟</h4>
          <p>في مستودع BorrowHub تجريبي، <code dir="ltr">main</code> فيه <code dir="ltr">docs/PRD.md</code> أصلًا، لكن فرع <code dir="ltr">preview</code> تفرّع قبل إضافته. أنشأت فرع <code dir="ltr">docs/srs-specification</code> من <code dir="ltr">main</code> وأضفت إليه <code dir="ltr">docs/SRS.md</code> فقط. الهدف المتفق عليه هو <code dir="ltr">main</code>.</p>
          <ul class="list-disc space-y-2 ps-5">
            <li><strong>Base = <code dir="ltr">main</code>:</strong> يظهر SRS فقط، لأن PRD موجود أصلًا في التاريخ المشترك.</li>
            <li><strong>Base = <code dir="ltr">preview</code>:</strong> يظهر PRD وSRS؛ في هذا المثال السبب هو اختيار الفرع الهدف الخطأ، لا تعديل جديد على PRD.</li>
          </ul>
          <div class="code-container" dir="ltr">
            <div class="code-header">
              <span class="code-lang">BASH — مقارنة محلية دون تعديل أو رفع</span>
              <button class="copy-btn" type="button" aria-label="نسخ أوامر مقارنة الفرع الهدف">نسخ</button>
            </div>
            <pre class="code-content"><code>git diff --name-only main...docs/srs-specification
git diff --name-only preview...docs/srs-specification</code></pre>
          </div>
          <p>النقاط الثلاث تقارن آخر commit مشترك بنسخة فرع التعديل. استخدم نفس النسخ المحدّثة التي ستراجعها على GitHub حتى تكون المقارنة المحلية مفيدة. <a href="https://docs.github.com/en/pull-requests/reference/branches#three-dot-and-two-dot-git-diff-comparisons" target="_blank" rel="noopener noreferrer">مرجع المقارنة في GitHub</a>.</p>
          <p><strong>قبل الدمج:</strong> تأكّد من الفرع الهدف (Base) وفرع التغيير (Head)، ثم راجع محتوى <span dir="ltr">Files changed</span>، لا الأسماء وحدها. إذا بقي ملف غير مقصود بعد اختيار الهدف الصحيح، راجع تاريخ فرع التغيير. تغيير الهدف لا يزيل أي commit من الفرع نفسه.</p>
        </section>

        <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-diverged-diff-proof">
          <h4 id="github-diverged-diff-proof" class="text-lg font-black">مختبر: الفرع ما حذف PRD، ليش المقارنة بتقول D؟</h4>
          <p class="mt-2 leading-7">نفترض تاريخًا مشتركًا فيه README فقط. فرع التعديل أضاف SRS، وبعد التفرّع أضاف main ملف PRD. قبل مقارنة الفرعين، نعدّل README محليًا على فرع التعديل دون تجهيز أو commit. الطالب يريد فحص التغييرات التي أضافها فرعه للمراجعة، لا وصف الفرق بين شجرتَي الملفات فقط.</p>
          <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>مقارنة الرأسين</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">main..training-feature</pre><p>هل ملف موجود في main وغائب من الشجرة الثانية؟ هذه المقارنة قد تعرضه D.</p></div>
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>مقارنة من الأصل المشترك</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">main...training-feature</pre><p>ما الذي تغيّر على فرع التعديل منذ آخر أصل مشترك؟ الاتجاه مهم.</p></div>
          </div>
          <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>branch_compare_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python branch_compare_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+ وGit 2.32+). ينشئ مستودعًا محليًا جديدًا داخل مجلد مؤقت، ببيئة Git معزولة وقالب فارغ ومخرجات اصطناعية، ثم ينظف مجلده الخاص. لا ينفذ push أو دمجًا أو تغييرًا لمستودع مشروعك. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · branch_compare_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مقارنة الفرعين المتفرعين">نسخ الكود</button></div>
            <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="branch-compare-training-") as folder:
    root = Path(folder)
    home = root / "home"
    template = root / "empty-template"
    repo = root / "repo"
    for directory in (home, template, repo):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def git(*args):
        result = subprocess.run(
            ["git", *args], cwd=repo, env=env,
            capture_output=True, text=True, check=True, timeout=15,
        )
        return result.stdout.strip()

    def changes(*args):
        text = git("diff", "--no-ext-diff", "--no-renames", "--name-status", *args)
        return [" ".join(line.split()) for line in text.splitlines()]

    git("init", "--template=" + str(template), "--initial-branch=main")
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    git("config", "--local", "core.autocrlf", "false")
    (repo / "docs").mkdir()
    (repo / "README.md").write_text("Base training document", encoding="utf-8")
    git("add", "README.md")
    git("commit", "-m", "Common base")
    base = git("rev-parse", "HEAD")

    git("switch", "-c", "training-feature")
    (repo / "docs/SRS.md").write_text("Training requirements", encoding="utf-8")
    git("add", "docs/SRS.md")
    git("commit", "-m", "Feature SRS")

    git("switch", "main")
    (repo / "docs").mkdir(exist_ok=True)
    (repo / "docs/PRD.md").write_text("Training product decision", encoding="utf-8")
    git("add", "docs/PRD.md")
    git("commit", "-m", "Main PRD")
    git("switch", "training-feature")
    (repo / "README.md").write_text("Uncommitted training edit", encoding="utf-8")

    assert git("merge-base", "main", "training-feature") == base
    tips = changes("main..training-feature")
    proposed = changes("main...training-feature")
    reverse = changes("training-feature...main")
    working = changes()
    print("tip difference:", tips)
    print("feature since base:", proposed)
    print("main since base:", reverse)
    print("unstaged:", working)
    assert tips == ["D docs/PRD.md", "A docs/SRS.md"]
    assert proposed == ["A docs/SRS.md"]
    assert reverse == ["A docs/PRD.md"]
    assert working == ["M README.md"]</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق حسب المرجع والاتجاه</summary>
            <ul class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
              <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">main..training-feature</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">D docs/PRD.md
A docs/SRS.md</pre><p>غياب PRD من رأس فرع التعديل لا يثبت أنه حذفه؛ لم يضفه التاريخ المشترك أصلًا.</p></li>
              <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">main...training-feature</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">A docs/SRS.md</pre><p>التغيير على فرع المهمة منذ الأصل المشترك.</p></li>
              <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">training-feature...main</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">A docs/PRD.md</pre><p>عكس الاتجاه يعرض تغيير main منذ الأصل المشترك.</p></li>
              <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">git diff (unstaged)</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">M README.md</pre><p>هذا تعديل محلي غير مجهّز، لا يظهر في مقارنة الـ commits.</p></li>
            </ul>
            <p class="mt-3 leading-7">المقارنة الثلاثية ليست محاكاة نتيجة الدمج أو إثبات عدم وجود تعارض. في هذا التاريخ يوجد أصل مشترك واحد محدد. افحص الملفات والمحتوى والاختبارات على المراجع الفعلية المحدثة قبل قبول طلب مراجعة.</p>
          </details>
          <p class="mt-3 leading-7">في مشروعك سجّل Base وHead ومعرّفيهما وقت الفحص، ثم قارن التغييرات المقصودة من الأصل المشترك وافحص المجهز وغير المجهز والملفات الجديدة بشكل مستقل. هذه التجربة تشغّل Git فعليًا داخل مستودع محلي اصطناعي فقط، لا تثبت رفعًا أو دمجًا أو صلاحية حساب أو نشرًا على GitHub. <a href="#github-pr-base-example" class="inline-flex min-h-[44px] items-center font-bold underline">راجع اختيار الفرع الهدف</a>.</p>
          <!-- reader-example-return:github-diverged-diff-proof -->
        </section>

        <section id="github-pr-conflict-example" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="github-pr-conflict-title">
          <h4 id="github-pr-conflict-title" class="text-lg font-black">مثال: شلت علامات التعارض، بس هل حُلّ الخلاف؟</h4>
          <p class="mt-2 leading-7">في مستودع تدريبي فقط: فرع الوثائق كتب «إشعاران قبل موعد التسليم»، وفرع آخر كتب «بدون إشعار». الفريق وافق وسجّل في <code dir="ltr">DEC-014</code>: «إشعار واحد قبل موعد التسليم». Git شايف تغييرات على نفس السطر، لكنه ما بعرف القرار الصحيح.</p>
          <div class="code-container my-4" dir="ltr">
            <div class="code-header"><span class="code-lang">مثال علامات تعارض · مش أوامر للتشغيل</span></div>
            <pre class="code-content"><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
إشعاران قبل موعد التسليم
&#61;&#61;&#61;&#61;&#61;&#61;&#61;
بدون إشعار
&gt;&gt;&gt;&gt;&gt;&gt;&gt; main</code></pre>
          </div>
          <ol class="list-decimal space-y-2 ps-5 leading-7">
            <li>أثناء الدمج في فرع عملك، شغّل <code dir="ltr">git status</code> لمعرفة الملفات اللي فيها تعارض. راجع سجل القرارات، ولا تختار طرفًا فقط لأنه ظهر أولًا أو اتعدّل مؤخرًا.</li>
            <li>اكتب النص المعتمد «إشعار واحد قبل موعد التسليم» بدل الطرفين والعلامات. إذا ما في قرار معتمد، سجّل السؤال وارجع لصاحب القرار بدل تخمين قاعدة.</li>
            <li>راجع النص وحالة القبول المرتبطة به، ثم أضف الملف بعد مراجعته. <code dir="ltr">git diff --cached --check</code> يساعد على كشف علامات بقيت في التغيير، لكنه لا يختبر صحة القاعدة.</li>
          </ol>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold">ليش ما نخلي الجملتين ونكمل؟</summary>
            <p class="leading-7">إزالة العلامات قد ترضي Git، لكن «إشعاران» و«بدون إشعار» تعليمات متناقضة. اربط المراجعة بقرار <code dir="ltr">DEC-014</code>، وتأكد أن اختبار القبول يتوقع إشعارًا واحدًا لا أكثر. لا تدمج أو ترفع شيئًا من هذا المثال إلى مستودع حقيقي.</p>
          </details>
        </section>


        <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-conflict-review-proof">
          <h4 id="github-conflict-review-proof" class="text-lg font-black">مختبر Git: التعارض اختفى، بس هل النسخة المجهّزة تطابق القرار؟</h4>
          <p class="mt-2 leading-7">نكمل المثال السابق بمستودع تدريبي جديد: القرار المستقل <bdi dir="ltr">DEC-014.txt</bdi> يقول إشعارًا واحدًا، بينما فرعا الوثيقة كتبا 2 و0. نسخة SRS القديمة لم تكن محسومة. نُحدث تعارضًا حقيقيًا في نفس السطر، ثم نراجع النسخة المجهّزة التي ستدخل الحفظ، لا الملف المفتوح في المحرر فقط.</p>
          <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا أبقينا 2 و0 ووضعنا السطر المعتمد 1 معهم، هل نجاح فحص Git يعني قرارًا واحدًا؟ وإذا عدّلنا ملف العمل بعدها لكن لم ننفذ <bdi dir="ltr">git add</bdi> مرة ثانية، أي نص سيبقى في المرحلة؟</p>
          <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>conflict_review_lab.py</code></bdi> وشغّله بـ Python 3.11+ وGit 2.32+ دون <code dir="ltr">-O</code>. ينشئ مستودعًا اصطناعيًا في مجلد مؤقت وبيئة Git معزولة وقالب فارغ، ثم يحذف مجلده الخاص فقط. ينفذ محاولة دمج محلية داخل التجربة، ولا ينشئ merge commit أو يتصل بمستودع بعيد أو يغير ملفات مشروعك. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · conflict_review_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مراجعة التعارض">نسخ الكود</button></div>
            <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="conflict-review-training-") as folder:
    root = Path(folder)
    home, template, repo = [root / name for name in ("home", "template", "repo")]
    for directory in (home, template, repo):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def git(*args, check=True):
        return subprocess.run(
            ["git", *args], cwd=repo, env=env, capture_output=True,
            text=True, check=check, timeout=15,
        )

    def write(path, lines):
        path.write_text(chr(10).join(lines) + chr(10), encoding="utf-8")

    git("init", "--template=" + str(template), "--initial-branch=main")
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    git("config", "--local", "core.autocrlf", "false")
    (repo / "docs").mkdir()
    srs = repo / "docs/SRS.md"
    decision = repo / "docs/DEC-014.txt"
    write(srs, ["Reminder count: undecided"])
    write(decision, ["Reminder count: 1"])
    git("add", "docs")
    git("commit", "-m", "Synthetic approved decision and old draft")
    base = git("rev-parse", "HEAD").stdout.strip()
    approved = git("show", base + ":docs/DEC-014.txt").stdout.splitlines()
    assert approved == ["Reminder count: 1"]

    git("switch", "-c", "training-feature")
    write(srs, ["Reminder count: 2"])
    git("add", "docs/SRS.md")
    git("commit", "-m", "Conflicting draft A")
    feature = git("rev-parse", "HEAD").stdout.strip()

    git("switch", "main")
    write(srs, ["Reminder count: 0"])
    git("add", "docs/SRS.md")
    git("commit", "-m", "Conflicting draft B")
    main = git("rev-parse", "HEAD").stdout.strip()
    git("switch", "training-feature")

    conflict = git("merge", "--no-commit", "--no-edit", "main", check=False)
    stages = sorted(int(line.split()[2]) for line in
                    git("ls-files", "-u", "--", "docs/SRS.md").stdout.splitlines())
    assert conflict.returncode == 1 and stages == [1, 2, 3]
    print("merge exit:", conflict.returncode, "unmerged stages:", stages)

    def report(label, expected_staged, expected_worktree):
        unmerged = git("ls-files", "-u").stdout.splitlines()
        syntax = git("diff", "--cached", "--check", check=False).returncode
        staged = git("show", ":docs/SRS.md").stdout.splitlines()
        working = srs.read_text(encoding="utf-8").splitlines()
        valid = staged == approved
        assert not unmerged and syntax == 0
        assert valid == expected_staged, (label, staged)
        assert (working == approved) == expected_worktree
        print(label, "unmerged=0 diff-check=0",
              "staged-decision=" + ("PASS" if valid else "FAIL"),
              "working-decision=" + ("PASS" if working == approved else "FAIL"))

    # Keeping every proposed line is not a decision, even with the right line.
    write(srs, ["Reminder count: 2", "Reminder count: 0", *approved])
    git("add", "docs/SRS.md")
    report("contradictory resolution:", False, False)
    write(srs, approved)
    report("working copy corrected:", False, True)
    git("add", "docs/SRS.md")
    report("reviewed and restaged:", True, True)

    assert git("rev-parse", "HEAD").stdout.strip() == feature
    assert git("rev-parse", "MERGE_HEAD").stdout.strip() == main
    assert git("remote").stdout.strip() == ""
    print("merge commit=NOT CREATED; push=NOT RUN; product tests=NOT RUN")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الفحص قبل وبعد إعادة التجهيز</summary>
            <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
              <li>محاولة الدمج الأولى ترجع 1، ويُظهر <bdi dir="ltr">git ls-files -u</bdi> ثلاث مراحل للملف (الأصل والطرفان). التعارض حقيقي وليس صورة.</li>
              <li>أزلنا العلامات وجهزنا ثلاثة أسطر متناقضة. لا يوجد ملف غير مدمج ونجح <bdi dir="ltr">git diff --cached --check</bdi>، لكن فحص القرار على المرحلة يفشل. وجود السطر الصحيح بين نصوص متناقضة لا يكفي.</li>
              <li>صححنا ملف العمل فقط؛ ينجح فحص الملف المفتوح، لكن <bdi dir="ltr">git show :docs/SRS.md</bdi> لا يزال يقرأ النص المجهز القديم ويفشل. بعد إعادة التجهيز ينجح فحص المرحلة والملف معًا.</li>
            </ul>
            <p class="mt-2 leading-7">القرار قارناه بنسخته من الأصل المشترك، ولم نغيره ليطابق SRS. الفحص التدريبي البسيط يتوقع محتوى مطابقًا لسطر واحد؛ وثائق مشروعك تحتاج مراجعة معنى المتطلبات ومعايير القبول، وليس بحثًا عن كلمة أو رقم فقط.</p>
          </details>
          <p class="mt-3 leading-7">وثّق في مراجعة PR مصدر قرارك، فرق النص المجهّز ونتيجة اختبار القبول الفعلية أو Not Run. لا تعتمد على إزالة علامات التعارض أو فحص whitespace وحده. المثال لا ينشئ merge commit، ولا يثبت مراجعة GitHub أو صلاحية دمج أو نشرًا أو اختبار سلوك الإشعارات. <a href="#github-pr-conflict-title" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مثال قرار DEC-014 قبل المختبر</a>.</p>
          <!-- reader-example-return:github-conflict-review-proof -->
        </section>

        <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-revert-scope-proof">
          <h4 id="github-revert-scope-proof" class="text-lg font-black">مختبر Git: ألغي تعديلًا غير معتمد، كيف أحافظ على شغل الفريق اللي بعده؟</h4>
          <p class="mt-2 leading-7">افترض تاريخًا تدريبيًا من ثلاث نسخ: الأصل قرر إشعارًا واحدًا، تعديل لاحق جعله إشعارين دون اعتماد، وبعده جاء قرار مستقل ومعتمد في PRD لتصفية الكتالوج. لو استعدنا نسخة الأصل كاملة هنرجع الإشعار الصحيح لكن هنفقد القرار اللاحق أيضًا. عند الحاجة لعكس تغيير محدد في تاريخ مشترك، <bdi dir="ltr"><code>git revert</code></bdi> ينشئ commit جديدًا بعكس التغيير بدل محو commits السابقة. إذا تغيّر نفس الموضع في نسخ لاحقة قد يحدث تعارض، فلا تعتمد التراجع الآلي من غير مراجعة. ثم نتساءل: إذا عكسنا merge commit بدل commit عادي، هل إعادة دمج نفس الفرع تعيد التغيير المعكوس؟</p>
          <p class="mt-2 leading-7">انسخ إلى ملف تدريبي <bdi dir="ltr"><code>revert_scope_lab.py</code></bdi> وشغّل بـ Python 3.11+ وGit 2.32+ دون <code dir="ltr">-O</code>. ينشئ مستودعًا جديدًا مستقلًا في مجلد مؤقت وبيئة Git معزولة وقالبًا فارغًا، ويعمل على فرعي <bdi dir="ltr">training-review</bdi> و<bdi dir="ltr">training-feature</bdi> داخل العينة فقط. الجزء الثاني ينفّذ دمجًا تدريبيًا وعكسه ليفصل الأثر عن التاريخ. لا ينفذ reset أو push ولا يقرأ مستودع مشروعك. المعرّفات والقرارات اصطناعية للتجربة وليست قواعد BorrowHub المعتمدة. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · revert_scope_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عكس تغيير Git">نسخ الكود</button></div>
            <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="revert-training-") as folder:
    root = Path(folder)
    home, template, repo = [root / n for n in ("home", "template", "repo")]
    for directory in (home, template, repo):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def git(*args):
        return subprocess.run(
            ["git", *args], cwd=repo, env=env, capture_output=True,
            text=True, check=True, timeout=15,
        ).stdout.strip()

    def write(name, text):
        (repo / "docs" / name).write_text(text + chr(10), encoding="utf-8")

    def commit(message):
        git("add", "docs")
        git("commit", "-m", message)
        return git("rev-parse", "HEAD")

    def stored(revision, name):
        return git("show", revision + ":docs/" + name)

    git("init", "--template=" + str(template), "--initial-branch=training-review")
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    git("config", "--local", "core.autocrlf", "false")
    (repo / "docs").mkdir()

    write("SRS.md", "Reminder count: 1")
    write("PRD.md", "Catalog filter: unresolved")
    base = commit("Synthetic baseline")
    write("SRS.md", "Reminder count: 2")
    bad = commit("Unapproved reminder change")
    write("PRD.md", "Catalog filter: approved")
    later = commit("Independent approved catalog decision")
    assert stored(later, "SRS.md") == "Reminder count: 2"
    assert stored(later, "PRD.md") == "Catalog filter: approved"
    assert stored(base, "PRD.md") == "Catalog filter: unresolved"
    print("before: reminder=2 catalog=approved; old snapshot catalog=unresolved")

    git("revert", "--no-edit", bad)
    head = git("rev-parse", "HEAD")
    assert stored(head, "SRS.md") == "Reminder count: 1", "SRS not restored"
    assert stored(head, "PRD.md") == "Catalog filter: approved", "later decision lost"
    changed = git("diff", "--name-only", later, head).splitlines()
    assert changed == ["docs/SRS.md"], ("changed", changed)
    assert git("rev-parse", "HEAD^") == later
    git("merge-base", "--is-ancestor", bad, head)
    assert stored(bad, "SRS.md") == "Reminder count: 2"
    assert git("rev-list", "--count", "HEAD") == "4"
    assert git("status", "--porcelain") == ""
    assert git("remote") == ""
    print("after: reminder=1 catalog=approved; changed=docs/SRS.md")
    print("history: 4 commits; bad commit still reachable; parent=previous HEAD")
    # Separate scenario on the same synthetic repository: revert a merge,
    # preserving an independent target file and the merge ancestry.
    git("switch", "-c", "training-feature")
    write("FEATURE.md", "Feature: enabled")
    feature = commit("Synthetic feature")
    git("switch", "training-review")
    write("RELEASE.md", "Release note: retained")
    target = commit("Independent target note")
    git("merge", "--no-ff", "--no-edit", "training-feature")
    merged = git("rev-parse", "HEAD")
    assert git("rev-list", "--parents", "-n", "1", merged).split() == [
        merged, target, feature
    ], "merge parent order"
    assert stored(merged, "FEATURE.md") == "Feature: enabled"
    assert stored(merged, "RELEASE.md") == "Release note: retained"
    print("merge: two parents, feature and independent note present")

    def paths(revision):
        return git("ls-tree", "--name-only", revision + ":docs").splitlines()

    git("revert", "--no-edit", "-m", "1", merged)
    rolled = git("rev-parse", "HEAD")
    assert paths(rolled) == ["PRD.md", "RELEASE.md", "SRS.md"], "wrong mainline"
    assert stored(rolled, "RELEASE.md") == "Release note: retained"
    assert git("diff", "--name-only", merged, rolled) == "docs/FEATURE.md"
    git("merge-base", "--is-ancestor", feature, rolled)
    git("merge-base", "--is-ancestor", merged, rolled)
    print("revert -m 1: feature absent, note retained, merge ancestry remains")

    git("merge", "--no-edit", "training-feature")
    assert git("rev-parse", "HEAD") == rolled, "same branch is already merged"
    assert "FEATURE.md" not in paths(rolled)
    print("merge unchanged feature: HEAD unchanged, feature still absent")

    git("switch", "training-feature")
    write("FOLLOWUP.md", "Independent follow-up: enabled")
    followup = commit("Synthetic independent follow-up")
    git("switch", "training-review")
    git("merge", "--no-ff", "--no-edit", "training-feature")
    next_merge = git("rev-parse", "HEAD")
    assert paths(next_merge) == [
        "FOLLOWUP.md", "PRD.md", "RELEASE.md", "SRS.md"
    ], "later merge scope"
    assert stored(next_merge, "FOLLOWUP.md") == "Independent follow-up: enabled"
    assert stored(next_merge, "RELEASE.md") == "Release note: retained"
    assert git("diff", "--name-only", rolled, next_merge) == "docs/FOLLOWUP.md"
    git("merge-base", "--is-ancestor", followup, next_merge)
    print("later merge: follow-up present, original feature still absent")

    # In this conflict-free fixture only, a separately approved restoration
    # can reverse the revert. Verify the current tree, not just the history.
    git("revert", "--no-edit", rolled)
    restored = git("rev-parse", "HEAD")
    assert paths(restored) == [
        "FEATURE.md", "FOLLOWUP.md", "PRD.md", "RELEASE.md", "SRS.md"
    ], "restoration scope"
    assert git("diff", "--name-only", next_merge, restored) == "docs/FEATURE.md"
    assert stored(restored, "FEATURE.md") == "Feature: enabled"
    assert stored(restored, "FOLLOWUP.md") == "Independent follow-up: enabled"
    assert stored(restored, "RELEASE.md") == "Release note: retained"
    assert stored(restored, "SRS.md") == "Reminder count: 1"
    assert stored(restored, "PRD.md") == "Catalog filter: approved"
    assert git("rev-parse", restored + "^") == next_merge
    git("merge-base", "--is-ancestor", rolled, restored)
    assert git("status", "--porcelain") == ""
    assert git("remote") == ""
    print("revert of revert: feature restored, follow-up and note still present")
    print("Local revert and synthetic merges only; push, deployment and product tests NOT RUN")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف التغيير والتاريخ بعد عكسه</summary>
            <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
              <li>قبل العكس: <bdi dir="ltr">reminder=2 catalog=approved</bdi>. النسخة الأصلية وحدها فيها <bdi dir="ltr">catalog=unresolved</bdi>.</li>
              <li>بعد العكس: <bdi dir="ltr">reminder=1 catalog=approved</bdi>، وفرق آخر نسختين هو <bdi dir="ltr">docs/SRS.md</bdi> فقط. لم نرجع كل الشجرة إلى الأصل.</li>
              <li>أصبح التاريخ أربع نسخ؛ أب النسخة الأخيرة هو رأس الفرع السابق، والـcommit غير المعتمد ما زال في التاريخ ويحتوي نص إشعارين. عكس التغيير ليس حذفًا للتاريخ ولا طريقة لإزالة سر سبق تسجيله.</li>
              <li><strong>عكس الدمج:</strong> الدمج المحلي التدريبي له أب أول هو رأس الهدف الذي يحتوي RELEASE، وأب ثان من training-feature يحتوي FEATURE. الخيار <bdi dir="ltr"><code>git revert -m 1</code></bdi> يعني تحديد الأب الأول كأساس للعكس، لا اختيار الفرع المراد حذفه. تغيب FEATURE ويبقى RELEASE، وتظل نسخة الدمج ونسخة feature أسلافًا للرأس الجديد. استخدام الأب الثاني يغيّر نطاق العكس؛ لا تخمّن رقم الأب.</li>
              <li><strong>إعادة الدمج لا تستعيد الأثر المعكوس:</strong> إعادة دمج نفس training-feature دون تغيير لا تحرّك HEAD، وتبقى FEATURE غائبة. بعد إضافة FOLLOWUP المستقلة على فرع الميزة ودمجه، يظهر FOLLOWUP فقط وتظل FEATURE غائبة؛ تاريخ الدمج السابق ما زال موجودًا. في هذه العينة الخالية من التعارض، بعد قرار استعادة منفصل، عكس commit العكس يعيد FEATURE وحدها ويحافظ على FOLLOWUP وRELEASE والقرارين السابقين. لا تستخدم عكس العكس تلقائيًا لو تغيّر المتطلب أو ظهرت تعارضات؛ راجع الشجرة والاختبارات والهدف من الاستعادة.</li>
            </ul>
          </details>
          <p class="mt-3 leading-7"><strong>جرّب تغييرًا مقصودًا في المستودع التدريبي فقط:</strong> اختر معرّف commit القرار اللاحق بدل التغيير غير المعتمد؛ سيفشل فحص SRS. قارن قيمة PRD في الأصل مع نسخته بعد العكس؛ استعادة كل الملفات من الأصل كانت ستفقد القرار المستقل. في مشروعك سجّل معرّف التغيير المراد عكسه وسبب القرار والملفات التي يجب ألا تتغير، راجع فرق commit الجديد ونتيجة الاختبارات، واطلب المراجعة قبل دمجه أو رفعه إلى هدف آخر. لا تستخدم التراجع وسيلة لمسح أسرار مسرّبة؛ يلزم التعامل مع حادث السر وما بقي في التاريخ بشكل منفصل وفق الصلاحيات.</p>
          <p class="mt-2 leading-7">التجربة تنفذ revert ودمجًا محليين حقيقيين في مستودع اصطناعي فقط؛ لا تثبت مراجعة GitHub أو التراجع عن نشر أو تغيير قاعدة بيانات أو نجاح اختبار المنتج.</p>
          <a href="#github-conflict-review-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">راجع فحص القرار عند تعارض النص</a>
          <!-- reader-example-return:github-revert-scope-proof -->
        </section>

        <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-bisect-skip-proof">
          <h4 id="github-bisect-skip-proof" class="text-lg font-black">مختبر Git: هل فشل بيئة الاختبار يحدد أول commit معطوب؟</h4>
          <p class="mt-2 leading-7">إذا ظهرت مشكلة بعد عدة commits، يساعد <bdi dir="ltr"><code>git bisect</code></bdi> في تحديد الحد بين نسخة تحقق شرطًا معلومًا ونسخة تخالفه. يعتمد الحكم على الاختبار: إذا لم يتوفر ملف التجهيز في نسخة قديمة، فلا تضع النتيجة bad لمجرد أن الاختبار تعذّر تشغيله. في git bisect run، 0 تعني good، 125 تعني skip، و1 مثلًا تعني bad. لا تستخدم أي رمز خطأ من أداة التجهيز باعتباره فشل متطلب المنتج.</p>
          <div class="my-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>A وB</strong><p>A عدد التذكيرات 1 والتجهيز حاضر. B العدد نفسه لكن ملف التجهيز غائب.</p></div>
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>C وD</strong><p>C عدد التذكيرات 2 وD يغيّره إلى 3. شرط التدريب هو 1 بالضبط. التجهيز موجود في الاثنين.</p></div>
          </div>
          <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>git_bisect_skip_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python3 git_bisect_skip_lab.py</code></bdi> مع Python 3.11+ وGit 2.32+ على Linux في مجلد تدريبي مستقل دون -O أو PYTHONOPTIMIZE. يتوقف قبل العمل عند تعطيل assert ويخبرك أن الفحوص لم تُنفّذ. ينشئ مستودعًا اصطناعيًا جديدًا في مجلد مؤقت، ببيئة Git وقالب فارغ؛ لا يتصل بـ GitHub أو يبدل فرع مشروعك. الأمر bisect reset هنا ينهي جلسة bisect داخل النسخة التدريبية ويرجع إلى الفرع التدريبي السابق، لا reset --hard.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · git_bisect_skip_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر Git bisect">نسخ الكود</button></div>
            <pre class="code-content"><code># Execute only in the fresh synthetic repository.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="bisect-training-") as folder:
    root = Path(folder)
    home, template, repo = [root / n for n in ("home", "template", "repo")]
    for directory in (home, template, repo):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def command(*args):
        return subprocess.run(
            ["git", *args], cwd=repo, env=env, capture_output=True,
            text=True, timeout=15,
        )

    def git(*args):
        result = command(*args)
        assert result.returncode == 0, (args, result.stdout, result.stderr)
        return result.stdout.strip()

    def commit(message, value, fixture):
        (repo / "reminders.txt").write_text(str(value), encoding="utf-8")
        marker = repo / "fixture.txt"
        if fixture:
            marker.write_text("ready", encoding="utf-8")
        elif marker.exists():
            marker.unlink()
        git("add", "-A")
        git("commit", "-m", message)
        return git("rev-parse", "HEAD")

    git("init", "--template=" + str(template), "--initial-branch=training-review")
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    git("config", "--local", "core.autocrlf", "false")
    a = commit("A known-good", 1, True)
    b = commit("B fixture absent", 1, False)
    c = commit("C wrong reminder count", 2, True)
    d = commit("D later still wrong", 3, True)
    expected_history = [a, b, c, d]
    assert git("show", a + ":reminders.txt") == "1"
    assert git("show", d + ":reminders.txt") == "3"
    assert git("show", a + ":fixture.txt") == git("show", d + ":fixture.txt") == "ready"

    # The test driver is outside the repo and does not change history.
    probe = root / "probe.py"
    probe.write_text(
        "import sys\\n"
        "from pathlib import Path\\n"
        "mode = sys.argv[1]\\n"
        "if mode != 'independent' and not Path('fixture.txt').is_file():\\n"
        "    sys.exit(125 if mode == 'skip' else 1)\\n"
        "sys.exit(0 if Path('reminders.txt').read_text() == '1' else 1)\\n",
        encoding="utf-8",
    )

    def restored():
        assert git("symbolic-ref", "--short", "HEAD") == "training-review"
        assert git("rev-parse", "HEAD") == d
        assert git("rev-list", "--reverse", "HEAD").splitlines() == expected_history
        assert git("status", "--porcelain") == ""
        assert git("remote") == ""

    # Verify the test contract on known endpoints before bisect starts.
    for revision, expected in [(a, 0), (d, 1)]:
        git("switch", "--detach", revision)
        outcome = subprocess.run(
            [sys.executable, str(probe), "skip"], cwd=repo, env=env,
            capture_output=True, text=True, timeout=15,
        )
        assert outcome.returncode == expected, (revision, outcome.returncode)
    git("switch", "training-review")
    restored()
    print("endpoints verified: A good, D bad")

    def bisect(mode):
        git("bisect", "start", d, a)
        try:
            result = command("bisect", "run", sys.executable, str(probe), mode)
            return result.returncode, (result.stdout + result.stderr).replace("\\'bad\\'", "bad")
        finally:
            git("bisect", "reset")
            restored()

    status, output = bisect("wrong")
    assert status == 0 and b + " is the first bad commit" in output
    print("fixture absence treated as failure: B incorrectly identified")

    status, output = bisect("skip")
    assert status != 0
    assert "The first bad commit could be any of:" in output
    candidates = output.split("The first bad commit could be any of:", 1)[1]
    found = set(candidates.splitlines()) &amp; set(expected_history)
    assert found == {b, c}, found
    print("exit 125: B or C possible; first bad undetermined")

    status, output = bisect("independent")
    assert status == 0 and c + " is the first bad commit" in output
    print("independent stable test: C first bad")
    restored()
    print("original branch and four commits unchanged; no remote")
    print("Synthetic linear history only; project tests and deployment NOT RUN")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الاختبار والتاريخ</summary>
            <ol class="list-decimal ps-5 mt-2 space-y-2 text-sm leading-7">
              <li>نشغّل نفس الفحص المقصود على A وD قبل bisect: A ترجع 0 وD ترجع 1. ثم اختبار غير صحيح يعامل غياب التجهيز في B كفشل، فيعلن Git أن B أول bad رغم بقاء العدد 1.</li>
              <li>مع إرجاع 125 عند غياب التجهيز، تبقى B وC مرشحتين ويعود الأمر بحالة غير ناجحة؛ لا يمكن تحديد أول تغيير خاطئ بهذه الجولة. النتيجة «غير محسومة»، مش أن B صحيحة أو C مسؤولة يقينًا.</li>
              <li>عندما نستعمل اختبارًا مستقلًا معلوم الشرط لا يحتاج ملف التجهيز القديم، نقرأ نفس القيمة من كل نسخة ويحدد Git النسخة C. هذا دليل على الشرط المحدد في تاريخ تدريبي خطي، لا تشخيص عام لمنتج كامل.</li>
              <li>كل جولة تنتهي بـ bisect reset داخل المجلد المؤقت. نراجع اسم الفرع، رأسه D، معرّفات commits الأربعة بالترتيب وحالة العمل النظيفة وعدم وجود remote؛ لم تُكتب إصلاحات على التاريخ أو تُرفع تغييرات.</li>
            </ol>
          </details>
          <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> جعل skip يعيد 1 بدل 125، أو تبديل توقع العدد المعروف دون مراجعة، أو تعطيل ملف التجهيز في النسخة C. النتيجة قد تتغير أو تصبح غير محسومة؛ لا تسجّل أول commit مخطئ إن لم تستطع إثباته.</p>
          <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> قبل تشغيل bisect جهّز نسخة عمل معزولة ومسموح بها، وحدد اختبارًا ثابتًا ونسختين معروفتين، وسجّل البيئة والرموز والتغييرات التي تعذر فحصها. قد يكون الاختبار متذبذبًا أو التاريخ غير خطي أو المشكلة أكثر من تغيير؛ لا تستنتج سببًا مؤكدًا أو صلاحية رفع أو تراجع منتج من هذه العينة. <a href="#github-revert-scope-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع كيف تعكس التغيير المحدد بعد إثباته</a>.</p>
          <!-- reader-example-return:github-bisect-skip-proof -->
        </section>

        <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-cherry-pick-history-proof">
          <h4 id="github-cherry-pick-history-proof" class="text-lg font-black">مختبر Git: هل وجود التعديل في التاريخ يعني أن أثره ما زال موجودًا؟</h4>
          <p class="mt-2 leading-7">في مشروع BorrowHub الاصطناعي، فرع التذكرة يغير حدًا تدريبيًا من 1 إلى 2، وفرع الهدف يضيف ملاحظة مستقلة في README. لا نريد دمج تاريخ الفرع كله؛ نريد نقل هذا التعديل فقط. <bdi dir="ltr"><code>git cherry-pick</code></bdi> يطبق التغيير الذي قدمه commit على الفرع الحالي ويُنشئ commit جديدًا في هذه العينة؛ لا ينقل معرّف commit الأصلي نفسه.</p>
          <div class="my-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>قبل النقل</strong><p>feature يحتوي الحد 2؛ target يحتوي الحد 1 وملاحظة مستقلة. توقّع إشارة git cherry للـcommit الأصلي.</p></div>
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>بعد النقل والعكس</strong><p>هل ستتغير الإشارة بعد revert؟ وهل الحد الحالي يظل 2؟ افحص التاريخ ثم البايتات الحالية.</p></div>
          </div>
          <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>cherry_pick_history_lab.py</code></bdi> وشغّله مع Python 3.11+ وGit 2.32+ على Linux في مجلد مستقل دون -O أو PYTHONOPTIMIZE. إذا عُطّلت التأكيدات يتوقف قبل إنشاء المستودع، أي أن الفحوص لم تُنفّذ. الأوامر تعمل فقط على مستودع اصطناعي جديد مؤقت وقالب فارغ، والـrevert يخص commit أنشأته العينة للتو؛ لا تنفّذ الأوامر منفصلة على مشروعك. مثال نسخ كامل دون تنزيل مستقل.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · cherry_pick_history_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تاريخ cherry-pick">نسخ الكود</button></div>
            <pre class="code-content"><code># Execute only in the fresh synthetic repository.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="cherry-training-") as folder:
    root = Path(folder)
    home, template, repo = [root / n for n in ("home", "template", "repo")]
    for directory in (home, template, repo):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def command(*args):
        return subprocess.run(
            ["git", *args], cwd=repo, env=env, capture_output=True,
            text=True, timeout=15,
        )

    def git(*args):
        result = command(*args)
        assert result.returncode == 0, (args, result.stdout, result.stderr)
        return result.stdout.strip()

    def commit(filename, value, message):
        (repo / filename).write_text(value + "\\n", encoding="utf-8")
        git("add", "--", filename)
        git("commit", "-m", message)
        return git("rev-parse", "HEAD")

    git("init", "--template=" + str(template), "--initial-branch=training-base")
    git("config", "user.name", "Training Author")
    git("config", "user.email", "training@example.invalid")
    git("config", "commit.gpgsign", "false")
    base = commit("limit.txt", "1", "initial rule")

    git("switch", "-c", "training-feature")
    feature = commit("limit.txt", "2", "reviewed rule")
    git("switch", "-c", "training-target", base)
    target = commit("README.md", "independent note", "target note")
    assert git("cherry", "training-target", "training-feature") == "+ " + feature

    git("cherry-pick", feature)
    picked = git("rev-parse", "HEAD")
    assert picked != feature
    assert git("rev-parse", picked + "^") == target
    assert command("merge-base", "--is-ancestor", feature, picked).returncode == 1
    assert git("rev-parse", feature + "^{tree}") != git("rev-parse", picked + "^{tree}")
    assert git("cherry", "training-target", "training-feature") == "- " + feature
    assert git("show", "HEAD:limit.txt") == "2"
    assert git("show", "HEAD:README.md") == "independent note"
    print("cherry-pick: new commit, equivalent patch, target note retained")

    git("revert", "--no-edit", picked)
    reverted = git("rev-parse", "HEAD")
    assert reverted not in (target, picked, feature)
    assert command("merge-base", "--is-ancestor", picked, reverted).returncode == 0
    assert git("cherry", "training-target", "training-feature") == "- " + feature
    assert git("show", "HEAD:limit.txt") == "1"
    assert git("show", "HEAD:README.md") == "independent note"
    assert git("rev-parse", target + "^{tree}") == git("rev-parse", reverted + "^{tree}")
    print("after revert: equivalent patch in history, current rule restored to 1")
    assert git("rev-parse", "training-base") == base
    assert git("rev-parse", "training-feature") == feature
    assert git("show", "training-feature:limit.txt") == "2"
    assert git("status", "--porcelain") == ""
    assert git("remote") == ""
    print("base and feature unchanged; clean target; no remote")

print("Synthetic Git history only; project integration and deployment NOT RUN")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة التاريخ ومحتوى الفرع</summary>
            <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
              <li><strong>قبل النقل:</strong> git cherry target feature يعرض + لمعرّف commit الأصلي: لم يجد تغييرًا مكافئًا في تاريخ الهدف مقارنة بالسلف المشترك.</li>
              <li><strong>بعد النقل:</strong> يظهر - لمعرّف feature بسبب وجود patch مكافئ بالتاريخ؛ commit الجديد مختلف وأبوه commit الهدف المستقل. الأصل ليس سلفًا للهدف والشجرتان مختلفتان لأن README موجود في الهدف فقط. نقرأ الحد 2 والملاحظة من HEAD.</li>
              <li><strong>بعد العكس:</strong> revert ينشئ commit آخر، ويظل commit النقل سلفًا. تظل إشارة git cherry سالبة رغم عودة الحد الحالي إلى 1، وتطابق شجرة الهدف قبل النقل وبعد العكس. إشارة التاريخ ليست دليلًا على المحتوى الحالي.</li>
              <li><strong>حدود المقارنة:</strong> git cherry يعتمد مكافأة patch مع تجاهل بعض الفروق كالمسافات وأرقام الأسطر، لا يختبر لقطة ملفات كاملة أو سلوك التطبيق أو صحة قاعدة العمل. افحص commit والفرع والملفات والاختبار المناسب بدل تكرار النقل تلقائيًا.</li>
            </ul>
          </details>
          <p class="mt-3 leading-7">في مشروعك سجّل معرّف المصدر والهدف الذي وافقت على تغييره، وافحص الملف والاختبارات بعد النقل؛ في حال التعارض اطلب قرارًا واضحًا بدل حسم القاعدة بالتخمين. لا GitHub أو PR أو push أو نشر أو اختبار منتج في هذه العينة. <a href="#github-revert-scope-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع حدود عكس التعديل</a>.</p>
          <!-- reader-example-return:github-cherry-pick-history-proof -->
        </section>


        <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="github-stash-scope-proof">
          <h4 id="github-stash-scope-proof" class="text-lg font-black">مختبر Git: هل stash حفظ كل شيء وأعاد الملف المجهّز؟</h4>
          <p class="mt-2 leading-7">قبل أن يبدأ وكيل البرمجة تذكرة أخرى، قد يجد ملفات غير محفوظة من عملك أنت. لا يحق له أن ينقلها أو يمسحها لمجرد تنظيف الحالة. في هذه العينة فقط، ملف plan.txt له ثلاث قيم: <bdi dir="ltr"><code>HEAD=base, index=reviewed, worktree=draft</code></bdi>. وملف note.txt جديد غير متتبّع وcache.txt متجاهَل. <bdi dir="ltr"><code>git stash push</code></bdi> الافتراضي يحفظ تغييرات الملفات المتتبعة في سجل stash محلي، لا كل ملفات المجلد؛ وسلوك إعادة المرحلة يحتاج فحصًا منفصلًا.</p>
          <div class="my-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>توقّع</strong><p>أي ملفين يبقيان بعد stash الافتراضي؟ لو عاد نص draft هل عاد reviewed إلى المرحلة؟</p></div>
            <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>دليل مستقل</strong><p>اقرأ HEAD والمرحلة والملف الفعلي، والملفات الجديدة والمتجاهلة. قارن apply وapply --index ثم -u.</p></div>
          </div>
          <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>stash_scope_lab.py</code></bdi> وشغّله مع Python 3.11+ وGit 2.32+ على Linux أو WSL في مجلد مستقل دون -O أو PYTHONOPTIMIZE. عند تعطيل التأكيدات يتوقف قبل إنشاء أي مستودع، أي أن الفحوص لم تُنفّذ. كل الملفات اصطناعية داخل مجلد مؤقت، وفي تجربة pathspec الإضافية فُحص Git 2.56.1؛ افحص نسختك بدل تعميم شكل اللقطة، وإعادة plan.txt إلى HEAD بين التجربتين تخص هذا الملف فقط داخل العينة. لا تنفّذ أوامر التنظيف أو stash منفصلة على مشروعك، ولا تفترض موافقة مالك الملفات. لا تنزيل مستقل.</p>
          <div class="code-container my-3" dir="ltr">
            <div class="code-header"><span class="code-lang">Python / Git · stash_scope_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نطاق stash">نسخ الكود</button></div>
            <pre class="code-content"><code># Execute only in the new synthetic repository.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="stash-training-") as folder:
    root = Path(folder)
    home, template, repo = [root / name for name in ("home", "template", "repo")]
    for directory in (home, template, repo):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "LC_ALL": "C",
    }

    def command(*args):
        return subprocess.run(
            ["git", *args], cwd=repo, env=env, capture_output=True,
            text=True, timeout=15,
        )

    def git(*args):
        result = command(*args)
        assert result.returncode == 0, (args, result.stdout, result.stderr)
        return result.stdout.strip()

    def write(name, value):
        (repo / name).write_text(value + "\\n", encoding="utf-8")

    def read(name):
        return (repo / name).read_text(encoding="utf-8").strip()

    def state():
        # The committed version, index version and working file differ.
        return (git("show", "HEAD:plan.txt"), git("show", ":plan.txt"), read("plan.txt"))

    git("init", "--template=" + str(template), "--initial-branch=training")
    git("config", "user.name", "Training Author")
    git("config", "user.email", "training@example.invalid")
    git("config", "commit.gpgsign", "false")
    git("config", "stash.index", "false")
    write(".gitignore", "cache.txt")
    write("plan.txt", "base")
    write("other.txt", "base")
    write("later.txt", "base")
    git("add", "--", ".gitignore", "plan.txt", "other.txt", "later.txt")
    git("commit", "-m", "synthetic baseline")
    base = git("rev-parse", "HEAD")

    write("plan.txt", "reviewed")
    git("add", "--", "plan.txt")
    write("plan.txt", "draft")
    write("note.txt", "new note")
    write("cache.txt", "dummy ignored cache")
    assert state() == ("base", "reviewed", "draft")
    assert git("ls-files", "--others", "--exclude-standard") == "note.txt"
    assert git("ls-files", "--others", "--ignored", "--exclude-standard") == "cache.txt"

    git("stash", "push", "-m", "tracked only")
    first = git("rev-parse", "refs/stash")
    assert state() == ("base", "base", "base")
    assert (repo / "note.txt").is_file() and (repo / "cache.txt").is_file()
    assert read("note.txt") == "new note" and read("cache.txt") == "dummy ignored cache"
    assert git("show", first + ":plan.txt") == "draft"
    assert git("show", first + "^2:plan.txt") == "reviewed"
    assert command("rev-parse", "--verify", first + "^3").returncode != 0
    print("default stash: tracked removed; untracked and ignored remain")

    git("stash", "apply", first)
    assert state() == ("base", "base", "draft")
    assert git("diff", "--cached", "--name-only") == ""
    assert git("diff", "--name-only") == "plan.txt"
    assert git("rev-parse", "refs/stash") == first
    print("apply: final text restored, staged boundary not restored")

    # Controlled reset of our own synthetic tracked path ONLY,
    # so we can run the alternative from the identical clean baseline.
    git("restore", "--source=HEAD", "--staged", "--worktree", "--", "plan.txt")
    assert state() == ("base", "base", "base")
    git("stash", "apply", "--index", first)
    assert state() == ("base", "reviewed", "draft")
    assert git("diff", "--cached", "--name-only") == "plan.txt"
    assert git("diff", "--name-only") == "plan.txt"
    print("apply --index: reviewed index and later draft restored separately")

    git("stash", "push", "-u", "-m", "tracked plus untracked")
    second = git("rev-parse", "refs/stash")
    assert second != first
    assert state() == ("base", "base", "base")
    assert not (repo / "note.txt").exists()
    assert (repo / "cache.txt").is_file()
    assert read("cache.txt") == "dummy ignored cache"
    assert git("ls-tree", "--name-only", second + "^3") == "note.txt"
    assert git("show", second + "^3:note.txt") == "new note"
    print("stash -u: new note captured, ignored cache stays outside")

    git("stash", "apply", "--index", second)
    assert state() == ("base", "reviewed", "draft")
    assert read("note.txt") == "new note"
    assert read("cache.txt") == "dummy ignored cache"
    assert git("stash", "list", "--format=%H").splitlines() == [second, first]
    assert git("rev-parse", "HEAD") == base
    assert git("branch", "--show-current") == "training"
    assert git("remote") == ""
    print("restored exact values and two stash entries; HEAD unchanged")

    # Scope of cleanup is distinct from contents of the stash object.
    # Only synthetic files; inspect, but do not apply this third stash.
    write("other.txt", "other-stage")
    git("add", "--", "other.txt")
    write("other.txt", "other-draft")
    write("later.txt", "later-draft")
    assert git("show", ":other.txt") == "other-stage"
    assert git("show", ":later.txt") == "base"
    git("stash", "push", "-m", "plan path only", "--", "plan.txt")
    third = git("rev-parse", "refs/stash")
    assert third not in (first, second)
    assert state() == ("base", "base", "base")
    assert git("show", ":other.txt") == "other-stage"
    assert read("other.txt") == "other-draft"
    assert git("show", ":later.txt") == "base"
    assert read("later.txt") == "later-draft"
    assert git("diff", "--cached", "--name-only").splitlines() == ["other.txt"]
    assert git("diff", "--name-only").splitlines() == ["later.txt", "other.txt"]
    assert git("show", third + ":plan.txt") == "draft"
    assert git("show", third + "^2:plan.txt") == "reviewed"
    assert git("show", third + ":other.txt") == "other-stage"
    assert git("show", third + "^2:other.txt") == "other-stage"
    assert git("show", third + ":later.txt") == "base"
    assert git("show", third + "^2:later.txt") == "base"
    assert git("diff", "--name-only", base, third).splitlines() == ["other.txt", "plan.txt"]
    assert git("diff", "--name-only", base, third + "^2").splitlines() == ["other.txt", "plan.txt"]
    assert read("note.txt") == "new note"
    assert read("cache.txt") == "dummy ignored cache"
    assert command("rev-parse", "--verify", third + "^3").returncode != 0
    assert git("stash", "list", "--format=%H").splitlines() == [third, second, first]
    assert git("rev-parse", "HEAD") == base
    assert git("branch", "--show-current") == "training"
    assert git("remote") == ""
    print("pathspec: plan reset; other index and working drafts untouched")
    print("stash trees: other staged value included, unrelated unstaged value absent")
    print("three entries; third inspected only, not applied")

print("Synthetic Git only; conflict recovery, remote and deployment NOT RUN")</code></pre>
          </div>
          <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ما حُفظ وما عاد بالفعل</summary>
            <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
              <li><strong>stash الافتراضي:</strong> يعود الملف المتتبع والمرحلة إلى base لكن note.txt وcache.txt باقيان. نقرأ draft من لقطة stash وreviewed من أب المرحلة. لا يعني هذا snapshot كاملًا لمجلد العمل.</li>
              <li><strong>apply العادي:</strong> يعود الملف draft، لكن المرحلة base؛ الفارق المجهز فارغ. الملف عاد، لكن المرحلة لم تعد. لا تجهّز كل شيء تلقائيًا لأنها قد تخلط قرارا راجعه صاحبه مع مسودة لاحقة.</li>
              <li><strong>apply --index:</strong> في التجربة المستقلة من نفس البداية بلا تعارض ترجع المرحلة reviewed والملف draft. افحص كلًا منهما قبل commit. يحتفظ apply بالسجل، بخلاف حذف السجل بعد pop ناجح. الاستعادة في فرع تغيّر أساسه قد تتعارض؛ لم نختبر ذلك ولم نستخدم pop أو drop.</li>
              <li><strong>stash -u:</strong> يسجل note.txt الجديد أيضًا ويزيله مؤقتًا من العمل، لكن cache.txt المتجاهَل يبقى خارجه. القيم الثلاث تعود بعد apply --index، ويعود note.txt؛ سجلّا stash موجودان وHEAD والفرع ثابتان. لا تستخدم -a لتجاوز ذلك عشوائيًا؛ يمكن أن يشمل ملفات متجاهلة حساسة. stash ليس نسخة احتياطية كاملة أو نقلًا إلى GitHub.</li>
              <li><strong>تحديد المسار لا يثبت عزل محتوى اللقطة:</strong> في Git 2.56.1، نجهّز other.txt بقيمة other-stage ثم نعدّله إلى other-draft ونعدّل later.txt دون تجهيز. الأمر <bdi dir="ltr"><code>git stash push -m "plan path only" -- plan.txt</code></bdi> يعيد plan فقط إلى base، ويُبقي مرحلة other والعمل فيه وفي later دون تغيير. لكن قراءة الشجرتين المحفوظتين تُظهر other-stage في كلتيهما، لا other-draft؛ later يعود إلى base في الشجرتين. فرق كل شجرة عن HEAD يشمل other.txt وplan.txt، رغم أن الملف المتراجع حيًا هو plan.txt وحده. راجع محتوى الأبوين والشجرة بدل اعتبار اسم الرسالة أو المسار المتراجع دليلًا أن السجل لا يحتوي عملًا آخر.</li>
              <li>لا نشارك اللقطة ولا نطبّق stash الثالث. بقاء الملفات الأخرى في مكانها ليس إثباتًا أنها خارج السجل، ولا أن الاستعادة لن تمسها. فُحصت القيم الدقيقة للمرحلة والعمل واللقطتين، وثلاثة سجلات، والفرع وHEAD ثابتان.</li>
            </ul>
          </details>
          <p class="mt-3 leading-7">في مشروعك راجع نطاق الملفات قبل أي عملية واسأل صاحب العمل قبل نقل تغييرات لا تخص التذكرة. سجّل الفرع وHEAD وفروق المرحلة والعمل والملفات غير المتتبعة، دون عرض بيانات حساسة. قارِن بعدها القيم والنطاق الذي أُعيد، ولا تدّعِ نجاح استعادة متعارضة أو رفعًا أو نشرًا. <a href="#github-detached-commit-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع أثر تبديل الفرع على مساحة العمل</a> · <a href="https://git-scm.com/docs/git-stash" class="underline">مرجع Git: خيارات stash وapply</a>.</p>
          <!-- reader-example-return:github-stash-scope-proof -->
        </section>

        <!-- Supplemental Review Prompt -->
        <section class="supplemental-content">
          <span class="supplemental-label">برومبت مراجعة هندسية — مراجعة Pull Request للوثائق</span>
          <h3>مراجعة وثائق المشروع قبل الدمج (Documentation PR Review)</h3>
          <p>
            انسخ هذا البرومبت واطلب من الذكاء الاصطناعي أو الزميل مراجعة وثائق المشروع نقدياً داخل الـ Pull Request للكشف عن أي غموض أو تعارض في المتطلبات.
          </p>
          <div class="code-container" dir="ltr">
            <div class="code-header">
              <span class="code-lang">PROMPT — Documentation Pull Request Review</span>
              <button class="copy-btn" type="button" aria-label="نسخ برومبت مراجعة الوثائق">نسخ</button>
            </div>
            <pre class="code-content"><code>Act as a Senior Software Architect reviewing a documentation Pull Request.
Inspect the changes in docs/PRD.md and docs/SRS.md against docs/PROJECT_CONTEXT.md.
Check for:
1. Contradictions between the MVP scope and detailed functional requirements.
2. Unclear edge cases or missing business rules.
3. Unverified secrets, tokens or environment variables accidentally documented.
4. Feasibility of requirements before advancing to architecture and diagramming.
Provide structured feedback in Arabic with suggested corrections.</code></pre>
          </div>
        </section>

        <!-- Official References Notice -->
        <div class="callout note" style="margin-top: 1.5rem;">
          <div class="callout-header">
            <span class="callout-icon">📖</span>
            <span>المراجع الرسمية وضوابط المنصة</span>
          </div>
          <ul style="margin: 0.5rem 0 0.5rem 1.5rem; line-height: 1.8;">
            <li><strong>GitHub Official Documentation:</strong> <a href="https://docs.github.com" target="_blank" rel="noopener noreferrer" style="color: var(--brand-primary); text-decoration: underline;">https://docs.github.com</a> (إرشادات المستودعات، المصادقة، والـ Pull Requests).</li>
            <li><strong>GitHub Secret Scanning:</strong> <a href="https://docs.github.com/code-security/secret-scanning" target="_blank" rel="noopener noreferrer" style="color: var(--brand-primary); text-decoration: underline;">docs.github.com/code-security/secret-scanning</a>.</li>
            <li><strong>حساب المنصة:</strong> التسجيل مجاني تماماً على <a href="https://github.com" target="_blank" rel="noopener noreferrer" style="color: var(--brand-primary); text-decoration: underline;">github.com</a>، ولا توجد روابط تنزيل تجارية أو وهمية.</li>
          </ul>
        </div>
      </section>
`;

export const topic05Git: TopicItem = {
  id: 'topic-05-git',
  number: '05',
  slug: 'git-project-docs',
  title: 'Git: حفظ وثائق المشروع وتتبع النسخ محلياً',
  subtitle: 'تأسيس المستودع، حماية الأسرار عبر .gitignore، وتوثيق سجل التغييرات والفروع الآمنة',
  category: 'foundations',
  categoryName: 'المرحلة التأسيسية',
  stageTag: 'إدارة النسخ وتوثيق المشروع',
  summary: 'تهيئة مستودع Git محلي لحفظ وثائق مشروع الطالب (PROJECT_CONTEXT.md، PRD.md، SRS.md)، إعداد .gitignore لحماية الأسرار وملفات البيئة، تسجيل نقاط الحفظ عبر commits واضحة، وإنشاء فروع توثيق آمنة ومراجعة التغييرات والتراجع الآمن.',
  tags: ['Git', 'Version Control', '.gitignore', 'Commit', 'Branch', 'docs', 'Secrets Protection'],
  contentTypes: ['code', 'checklist', 'prompt'],
  diagramCount: 0,
  promptCount: 1,
  codeSnippetCount: 5,
  checklistCount: 5,
  readingTimeMinutes: calculateReadingTime(topic05GitHtml),
  htmlContent: topic05GitHtml,

  // Unified contract fields
  goal: 'تأسيس مستودع Git محلي لمشروع الطالب، وتطبيق حماية الأسرار عبر .gitignore، وحفظ وثائق المتطلبات الأولية بسجل commits منضبط، وإدارة فروع العمل للوثائق ومراجعة الفروقات محلياً.',
  prerequisites: [
    'إكمال وثائق الفكرة والمتطلبات الأولية (docs/PROJECT_CONTEXT.md أو docs/PRD.md).',
    'تثبيت Git على نظام التشغيل والتأكد من عمله عبر الطرفية (Terminal).',
  ],
  steps: [
    '1. تحقق من تثبيت Git واضبط هوية المطور محلياً (user.name و user.email) لتسجيل مساهماتك بوضوح.',
    '2. هيّئ المستودع في مجلد مشروع الطالب عبر أمر git init وتأكد من تنظيم مجلد docs/.',
    '3. أنشئ ملف .gitignore لحماية الأسرار وملفات البيئة والمفاتيح المؤقتة من التتبع قبل إضافة أي ملف.',
    '4. أضف وثائق المشروع الأولية للمنطقة المرحلية (Staging Area) عبر git add وافحص الحالة بـ git status.',
    '5. سجّل أول نقطة حفظ للوثائق عبر git commit برسالة معيارية واضحة تصف ما تم توثيقه.',
    '6. أنشئ فرع عمل جديد لتوثيق المواصفات التفصيلية (git switch -c docs/srs-spec) وراجع الفروقات بـ git diff.',
  ],
  promptRefs: ['prompt-04-github-documentation-setup'],
  outputs: [
    'مستودع Git محلي مهيأ (.git)',
    '.gitignore لحماية الأسرار والملفات المحلية',
    'commit أولي موثق يحفظ docs/ و README.md',
  ],
  checklist: [
    'تم ضبط اسم المطور وبريده الإلكتروني في إعدادات Git بنجاح.',
    'تم تهيئة المستودع المحلي بالأمر git init في المجلد الرئيسي لمشروع الطالب.',
    'تم إنشاء ملف .gitignore واستبعاد ملفات .env والمفاتيح المؤقتة وملفات النظام.',
    'تمت إضافة وثائق المتطلبات وحفظ أول commit برسالة توثيق دلالية واضحة.',
    'تم إنشاء فرع عمل مخصص لتعديل الوثائق والتحقق من عمل git diff و git log.',
  ],
  publicationStatus: 'unified-complete',
  sequencePosition: 5,
};

export const topic06GitHub: TopicItem = {
  id: 'topic-06-github',
  number: '06',
  slug: 'github-docs-collaboration',
  title: 'GitHub: المستودع البعيد والمراجعة والتعاون وحماية الأسرار',
  subtitle: 'مزامنة الوثائق ومراجعة التغييرات عبر Pull Requests وتأمين الأسرار والتعاون الهندسي',
  category: 'foundations',
  categoryName: 'المرحلة التأسيسية',
  stageTag: 'المستودع البعيد والمراجعة',
  summary: 'ربط مستودع وثائق مشروع الطالب بمنصة GitHub، صياغة ملف README.md تعريفي بمشروع الطالب، رفع التغييرات بأمان عبر SSH أو Personal Access Token، فتح Pull Request لمراجعة الوثائق، وتأمين الأسرار وفحص السجل قبل النشر.',
  tags: ['GitHub', 'Remote Repository', 'README.md', 'Pull Request', 'Code Review', 'Secrets Protection', 'Collaboration'],
  contentTypes: ['code', 'checklist', 'prompt'],
  diagramCount: 0,
  promptCount: 1,
  codeSnippetCount: 10,
  checklistCount: 5,
  readingTimeMinutes: calculateReadingTime(topic06GitHubHtml),
  htmlContent: topic06GitHubHtml,

  // Unified contract fields
  goal: 'ربط المستودع المحلي بمستودع بعيد على GitHub، ونشر الوثائق بملف README احترافي، وتطبيق دورة المراجعة الهندسية عبر Pull Requests، وفحص الأسرار قبل النشر مع استخدام ضوابط المنصة المتاحة كطبقة إضافية.',
  prerequisites: [
    'مستودع Git محلي مهيأ يحتوي على وثائق المشروع و.gitignore (الموضوع 05).',
    'حساب شخصي مفعّل ومجاني على منصة GitHub ووسيلة مصادقة آمنة (SSH Key أو Personal Access Token).',
  ],
  steps: [
    '1. أنشئ مستودعاً جديداً على GitHub باسم مشروعك (اختر Private للعمل الشخصي أو Public) دون إضافة ملفات افتراضية تتعارض مع ملفاتك المحلية.',
    '2. اضبط المصادقة الآمنة مع GitHub عبر مفاتيح SSH أو GitHub Personal Access Token وتجنب استخدام كلمات المرور.',
    '3. اربط المستودع البعيد كمصدر رئيسي (origin) وتأكد من تسمية الفرع main ثم ادفع عبر git push -u origin main.',
    '4. أنشئ ملف README.md احترافي يعرّف بفكرة مشروعك، وأهدافه، وهيكل مجلد docs/، وروابط الوثائق المعتمدة.',
    '5. ارفع فرع وثائق جديد وافتح طلب دمج (Pull Request) لمراجعة وثائق المشروع نقدياً مع الزملاء أو المشرف.',
    '6. راجع كل التغييرات والـcommits الخارجة قبل الدفع أو الدمج، واستخدم Secret Scanning أو Push Protection إذا كانا متاحين كطبقة إضافية لا كضمان.',
  ],
  promptRefs: ['prompt-04-github-documentation-setup'],
  outputs: [
    'مستودع GitHub بعيد مرتبط بالمشروع',
    'README.md تعريفي يحتوي ملخص الفكرة وهيكل docs/',
    'Pull Request مكتمل لمراجعة وثائق المشروع',
  ],
  checklist: [
    'تم إنشاء المستودع على GitHub دون توليد ملفات افتراضية مسببة للتعارض.',
    'تم ربط origin بنجاح ودفع الفرع الرئيسي بأمان دون أخطاء مصادقة.',
    'تم توثيق README.md ليوضح فكرة المشروع وروابط وثائقه في docs/.',
    'تم رفع فرع توثيق وفتح Pull Request وإجراء مراجعة وثائق حقيقية.',
    'رُوجعت كل التغييرات والـcommits الخارجة قبل الدفع أو الدمج، واستُخدمت ضوابط Secret Scanning أو Push Protection إن كانت متاحة كطبقة إضافية لا كضمان.',
  ],
  publicationStatus: 'unified-complete',
  sequencePosition: 6,
};

export const t03Entries: TopicItem[] = [topic05Git, topic06GitHub];
