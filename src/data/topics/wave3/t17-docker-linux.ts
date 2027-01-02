import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 50: DOCKER — OPTIONAL REPEATABLE CONTAINER RUN PATH
 * Sequence Position: 50
 * ========================================================================= */
export const topic50DockerHtml = `
<section id="topic-50-docker" class="topic-section">
  <div class="step-badge-group"><span class="stage-tag">مسار التشغيل · عند الحاجة</span><span class="step-pill">Docker · صورة قابلة لإعادة التشغيل</span></div>
  <div class="step-header"><div class="step-title-wrap"><h2 class="step-title">Docker: بناء صورة تشغيل لمشروعك عند الحاجة</h2><div class="step-subtitle">افهم الصورة والحاوية، واربط البناء والتشغيل بإطار مشروعك ومنصة النشر المختارة</div></div></div>

  <div class="callout tip my-6">
    <div class="callout-header"><span class="callout-icon">🧭</span><span>قرار أولًا: هل يحتاج مشروعك Docker؟</span></div>
    <p class="leading-7">Docker يغلّف التطبيق واعتماديات التشغيل في صورة، ثم يشغّل منها حاوية. تحتاج هذا المسار إذا كان هدف النشر يطلب صورة OCI أو إذا احتاج الفريق بيئة متقاربة بين التطوير وCI والخادم. إذا كانت منصة الواجهة تبني Next.js مباشرة من Git، أو كانت منصة الخادم تدير Python نيابة عنك، فاتبع مسارها وتجاوز بناء الصور. لا تُعدّ PostgreSQL حاويةً إلزامية؛ يمكن أن تكون قاعدة بيانات مُدارة.</p>
  </div>

  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. مفردات البناء والتشغيل</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>Dockerfile:</strong> وصف خطوات بناء الصورة واختيار صورة الأساس ونسخ الملفات وتثبيت الاعتماديات.</li>
      <li><strong>Image (صورة):</strong> ناتج البناء الذي يمكن حفظه في سجل صور ثم تشغيله. البناء لا يشغّل التطبيق.</li>
      <li><strong>Container (حاوية):</strong> عملية تطبيق أُنشئت من صورة مع إعدادات شبكة وبيئة وموارد.</li>
      <li><strong>Build context:</strong> الملفات المتاحة للبناء؛ قلّصها بملف <code>.dockerignore</code> كي لا ترسل أسرارًا أو ملفات محلية.</li>
      <li><strong>Compose:</strong> وصف اختياري لخدمات محلية مترابطة، مثل API وقاعدة بيانات تطويرية؛ لا تضفه لمجرد أن المشروع يحوي أكثر من مجلد.</li>
    </ul>
  </div>

  <section aria-labelledby="docker-build-vs-running" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="docker-build-vs-running" class="text-lg font-black">مثال: الصورة الجديدة انبنت، ليش الحاوية بتعرض القديم؟</h3>
    <p class="mt-2 text-sm leading-7">في مثال BorrowHub المحلي، بنيت صورة ثانية تحت وسم <code dir="ltr">learner-api:dev</code>. الوسم صار يشير للصورة الجديدة، لكن الحاوية اللي شغّلتها قبل البناء ما تبدّلت تلقائيًا. الأرقام الآتية للتوضيح، مش مخرجات تشغيل.</p>
    <dl class="mt-3 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">الصورة التي يشير إليها الوسم الآن</dt><dd class="mt-1 text-sm"><bdi dir="ltr">sha256:b2…</bdi></dd></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">الصورة التي شُغّلت منها الحاوية الحالية</dt><dd class="mt-1 text-sm"><bdi dir="ltr">sha256:a1…</bdi></dd></div>
    </dl>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">البناء نجح. هل هذا دليل إن النسخة الجديدة اشتغلت؟</summary>
      <p class="mt-1">لا. قارن معرّف الصورة المرتبطة بالوسم بمعرّف الصورة التي بدأت منها الحاوية، مش اسم الوسم وحده. سجّل <bdi dir="ltr">Build: Passed</bdi> و<bdi dir="ltr">New runtime: Not Run</bdi> إذا لم تشغّل الجديدة. بعد مراجعة التخزين والإعداد، جرّب الصورة المطلوبة في بيئة محلية منفصلة وافحص سلوكًا واحدًا يميّزها عن القديمة.</p>
      <p class="mt-1">هذا فحص لهوية النسخة، وليس إذنًا لإيقاف حاوية مشتركة أو حذف وحدة تخزين. حتى تطابق المعرّف ما بيثبت نجاح التطبيق؛ افحص الرحلة نفسها.</p>
    </details>
    <p class="mt-2 text-sm leading-7"><a href="https://docs.docker.com/learn/content/what-is-a-container/" class="underline">مرجع Docker: الصورة والحاوية والوسم</a></p>
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. مثال خادم Python وفق اختيارك السابق</h3>
    <p class="leading-8 text-[var(--text-muted)]">يفترض المثال أن <code>backend/</code> هو build context وفيه <code>requirements.txt</code>. يطابق الهيكل FastAPI أو Django بعد اختيار إطار واحد فقط من الموضوعين 41–42. يحتاج FastAPI عادةً Uvicorn، ويحتاج Django هنا Gunicorn واسم حزمة WSGI الصحيح؛ خادم التطوير مع <code>--reload</code> ليس خادم إنتاج.</p>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">Dockerfile · backend/Dockerfile · مثال تعليمي</span><button class="copy-btn" type="button" aria-label="نسخ مثال Dockerfile">نسخ الكود</button></div>
      <pre class="code-content"><code>FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1
WORKDIR /app
RUN addgroup --system app && adduser --system --ingroup app app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY --chown=app:app . .
USER app
EXPOSE 8000
# FastAPI example. Use your selected production-ready ASGI command.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">لـ Django، استبدل <code>CMD</code> بأمر Gunicorn المطابق لحزمة إعدادات مشروعك، مثل <code>gunicorn config.wsgi:application --bind 0.0.0.0:8000</code>، وأضف Gunicorn للاعتماديات. الاسم <code>config</code> مجرد مثال؛ راجع إعداد static files وreverse proxy وموثوقية المضيف. طابق نسخة Python وملف الاعتماديات/القفل مع مشروعك. وسم <code>python:3.12-slim</code> تعليمي؛ ثبّت نسخة صورة الأساس أو digest للإنتاج وفق سياسة تحديث واضحة.</p>
    <div class="callout warning my-5">
      <div class="callout-header"><span class="callout-icon">🔐</span><span>لا تضع أسرارًا في الصورة</span></div>
      <p class="leading-7">لا تستخدم <code>COPY .env</code> أو <code>ARG SECRET</code> أو <code>ENV SECRET</code> لتضمين سر في طبقة الصورة؛ قد يبقى في تاريخ الطبقات أو metadata. لأسرار البناء مثل اعتماد مستودع حزم، استخدم BuildKit secret mount. لأسرار تشغيل التطبيق، استخدم مدير أسرار منصة النشر.</p>
    </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="docker-layer-removal-proof">
    <h4 id="docker-layer-removal-proof" class="text-lg font-black">مختبر طبقات الصورة: الملف اختفى، هل اختفت بياناته من الطبقة القديمة؟</h4>
    <p class="mt-2 leading-7">تخيّل بناءً نسخ ملفًا مؤقتًا ثم أزاله في خطوة لاحقة. قد تكون نتيجة نظام الملفات الظاهر في الحاوية مطابقة لصورة لم يُنسخ الملف إليها أصلًا، لكن الطبقة السفلى لا تُعاد كتابتها لمجرد إضافة طبقة إزالة. وفق صيغة طبقات OCI، ملف فارغ اسمه يبدأ بـ <code dir="ltr">.wh.</code> يمثّل إزالة مسار من الطبقات الأقدم (whiteout)، وليس مسح محتوى أرشيفها.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>oci_layer_lab.py</code></bdi> وشغّله بـ Python 3.11+ دون <code dir="ltr">-O</code>. نص <bdi dir="ltr">TRAINING_ONLY</bdi> علامة تدريب غير سرية. نبني أرشيفات tar فعلية بالذاكرة، ونطبّق فقط قاعدة الملفات العادية المسطّحة التي أنشأناها نحن. لا فتح أرشيف خارجي أو استخراج ملفات إلى الجهاز أو الاتصال بـ Docker أو registry.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · oci_layer_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر إزالة ملف من طبقة الصورة">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from hashlib import sha256
from io import BytesIO
from tarfile import TarInfo, open as tar_open

# Synthetic marker, NOT a credential. Only flat regular files.
MARKER = b"TRAINING_ONLY"
NAME = "training-note.txt"
WHITEOUT = ".wh." + NAME
APP = ("app.txt", b"BorrowHub demo")


def layer(entries):
    buffer = BytesIO()
    with tar_open(fileobj=buffer, mode="w") as archive:
        for name, data in entries:
            info = TarInfo(name)
            info.size = len(data)
            archive.addfile(info, BytesIO(data))
    return buffer.getvalue()


def files(blob):
    # Read only our own generated regular entries; nothing extracted.
    with tar_open(fileobj=BytesIO(blob), mode="r:") as archive:
        return {
            member.name: archive.extractfile(member).read()
            for member in archive
        }


def merged(layers):
    visible = {}
    for blob in layers:
        entries = files(blob)
        # Whiteouts only hide files in earlier layers.
        for name in entries:
            if name.startswith(".wh."):
                visible.pop(name[4:], None)
        for name, data in entries.items():
            if not name.startswith(".wh."):
                visible[name] = data
    return visible


def marker_layers(layers):
    return [
        i for i, blob in enumerate(layers, 1)
        if MARKER in files(blob).values()
    ]


lower = layer([APP, (NAME, MARKER)])
original_digest = sha256(lower).hexdigest()
upper = layer([(WHITEOUT, b"")])
removed = [lower, upper]
clean = [layer([APP])]

assert files(upper) == {WHITEOUT: b""}
assert merged(removed) == merged(clean) == dict([APP])
assert files(lower)[NAME] == MARKER
assert sha256(lower).hexdigest() == original_digest
assert marker_layers(removed) == [1]
assert marker_layers(clean) == []
print("removed: visible app.txt only; marker layers=[1]")
print("clean: visible app.txt only; marker layers=[]")
print("lower tar digest unchanged:", original_digest)

# The marker affects lower layers, not a new file in its own layer.
for entries in (
    [(WHITEOUT, b""), (NAME, b"public example")],
    [(NAME, b"public example"), (WHITEOUT, b"")],
):
    replacement = [lower, layer(entries)]
    assert merged(replacement) == dict([APP, (NAME, b"public example")])
    assert marker_layers(replacement) == [1]
print("replacement: both entry orders keep new file; old marker remains")
print("Generated tar bytes only; no Docker, real image, or credential checked")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">قارن العرض النهائي مع الأرشيفات الأصلية</summary>
      <ul class="list-disc ps-5 space-y-2">
        <li>البناء الأول: الطبقة الثانية تخفي training-note.txt؛ العرض النهائي يحتوي app.txt فقط. قراءة الطبقة الأولى تكشف أن علامة التدريب لا تزال فيها.</li>
        <li>البناء المقارن: لم نضع training-note.txt في أي طبقة. العرض النهائي مطابق، لكن قائمة الطبقات المحتوية على العلامة فارغة.</li>
        <li>نحسب SHA-256 لأرشيف الطبقة السفلى قبل تطبيق النموذج وبعده؛ القيمة نفسها، لأننا لم نُعد كتابة الأرشيف.</li>
        <li>إذا وضعت الطبقة الجديدة ملفًا بديلًا بالاسم نفسه، فالملف الجديد يبقى ظاهرًا في الحالتين، حتى لو جاءت علامة whiteout بعده داخل الأرشيف؛ الإزالة تستهدف الطبقات السابقة. العلامة القديمة ما زالت في الطبقة الأولى.</li>
      </ul>
      <p class="mt-2">المخرجات المتوقعة لهذه العينة: <bdi dir="ltr">marker layers=[1]</bdi> في الحالة الأولى و<bdi dir="ltr">marker layers=[]</bdi> في البناء المقارن. احفظ القيمة الفعلية للـ SHA-256 في سجلك. مطابقة الملفات الظاهرة وحدها ليست فحص طبقات.</p>
    </details>
    <p class="mt-3 leading-7">في مشروعك، لا تضف سرًا للبناء ولا تحاول إصلاح التسريب بحذف الملف فقط في طبقة لاحقة. استخدم BuildKit secret mount عندما يلزم السر للبناء، ولا تنسخه أو تطبعه. لو تسرّب اعتماد فعلي تعامل معه كحادث: اتبع سياسة الإبطال والتدوير ومراجعة النسخ والأرشيفات مع المسؤول، لا تعتبر إعادة البناء وحدها معالجة كاملة. في <bdi dir="ltr"><code>docs/DOCKER_DECISION.md</code></bdi> سجّل ما فحصته ونسخة الدليل والحدود. هذه ليست أداة تدقيق صور OCI كاملة: لم نفحص المجلدات أو الروابط أو metadata أو cache أو أي صورة Docker حقيقية، ولا تمثل قائمة العلامات مسحًا للأسرار. <a href="https://github.com/opencontainers/image-spec/blob/main/layer.md#whiteouts" class="underline">مواصفة OCI للطبقات وعلامات الإزالة</a> · <a href="https://docs.docker.com/build/building/secrets/" class="underline">مرجع Docker لأسرار البناء</a>.</p>
    <!-- reader-example-return:docker-layer-removal-proof -->
  </section>

    <!-- AI Agent Docker, Supabase & Prompt 4 Deep Section -->
    <div class="p-5 my-6 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)]">
      <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-base">
        <span>🐳</span>
        <span>توجيه الوكيل: توليد Docker Compose و .env.example للبيئة المحلية والمُدارة</span>
      </div>
      <p class="text-sm leading-7 text-[var(--text-main)] mb-3">
        إذا اختار الفريق Docker، صمّم إعدادًا قابلًا لإعادة التشغيل وفق الخدمات المطلوبة فعلًا. قاعدة PostgreSQL مُدارة أو محلية خياران بحسب المتطلبات، وRedis يبقى مشروطًا بقرار الموضوع 48:
      </p>

      <ul class="list-disc list-inside space-y-1.5 text-xs sm:text-sm text-[var(--text-muted)] leading-6 mb-3 pr-2">
        <li><strong>خدمات محلية عند الحاجة:</strong> اقترح Compose لقاعدة تطوير معزولة إذا تطلّب المشروع ذلك؛ لا تضف Redis إلا إذا برّرته القياسات أو المهام الموثقة.</li>
        <li><strong>هدف قاعدة البيانات:</strong> إن اخترت Django مع PostgreSQL، وثّق إعداد <code>DATABASE_URL</code> وفق أداة الربط المختارة، وميّز الهدف المحلي عن المُدار مثل Supabase. لا توصل اختبارات الكتابة بقاعدة الإنتاج.</li>
        <li><strong>حماية الأسرار و .gitignore:</strong> إبقاء <code>.env.example</code> كقالب نظيف وموثق داخل المستودع، وحظر رفع ملف <code>.env</code> الحقيقي أو مساحات العمل المؤقتة (<code>.worktrees/</code>).</li>
      </ul>

      <!-- Copyable Prompt 4 Box -->
      <div class="code-container my-4" dir="ltr">
        <div class="code-header">
          <span class="code-lang">Prompt 4 · تجهيز بيئة التشغيل والأسرار (Docker & Supabase & .env)</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
        </div>
        <pre class="code-content"><code>أنت DevOps Engineer لمشروع [اسم_مشروعك] المبني بـ Django و PostgreSQL:
1. راجع قرار Docker وإعداد قاعدة الاختبار. اقترح compose.yaml لخدمات التطوير اللازمة فقط؛ لا تضف Redis إلا إذا اعتمدنا قرار الموضوع 48. لا تنفّذ تشغيلًا أو تغييرًا على قاعدة فعلية.
2. اقترح .env.example بأسماء مفاتيح وإعدادات تدريبية فقط، ووضّح هدف قاعدة الاختبار المحلية أو المُدارة وآلية المصادقة المعتمدة. لا تضع أي أسرار حقيقية أو تفترض Supabase أو JWT إذا لم يخترهما المشروع.
3. اقترح .gitignore و.dockerignore، وافحص نطاق سياق البناء والملفات المطلوبة. لا تعدّل ملفات أو تطبع أسرارًا أو تشغّل Compose قبل مراجعة المسودة.</code></pre>
      </div>
      <p class="text-xs text-[var(--text-muted)]">
        💡 <strong>نصيحة للطالب:</strong> استخدم قالب <code>.env.example</code> لإنشاء إعداد تطوير محلي مستثنى من Git عند الحاجة؛ تحقق أن الهدف معزول، ولا تنقل أسرار الإنتاج أو ترفع ملف البيئة الحقيقي.
      </p>
    </div>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">.dockerignore · backend/.dockerignore</span><button class="copy-btn" type="button" aria-label="نسخ مثال dockerignore">نسخ النص</button></div>
      <pre class="code-content"><code>.git
.env
.env.*
.venv/
__pycache__/
.pytest_cache/
*.py[cod]</code></pre>
    </div>
    <p class="text-sm leading-7 text-[var(--text-muted)]">أبقِ <code>.env.example</code> في Git للتوثيق عند الحاجة، لكن لا تنقله لصورة التشغيل. أضف <code>backend/.env.local</code> إلى <code>.gitignore</code> أيضًا. أضف استثناءات سياق مشروعك بعد فحصها، ولا تتجاهل ملفات يحتاجها البناء.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. بناء وتشغيل محلي محدود إلى جهازك</h3>
    <p class="leading-8 text-[var(--text-muted)]">هذه أمثلة للمراجعة؛ شغّلها أنت فقط إذا اخترت Docker وجهّزت إعدادات مشروعك. الموقع لا يثبت Docker ولا يبني صورة ولا يشغّل حاوية. المثال يربط منفذ التطوير بواجهة loopback كي لا يعلن الخدمة على كل واجهات الشبكة.</p>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">Shell · أمثلة تعليمية، لا تُنفذ تلقائيًا</span><button class="copy-btn" type="button" aria-label="نسخ أوامر بناء وتشغيل Docker">نسخ الأوامر</button></div>
      <pre class="code-content"><code>docker build -f backend/Dockerfile -t learner-api:dev backend

# Local development only; create this ignored file yourself with local values.
# The database host must be reachable from the container, not localhost by default.
docker run --rm --name learner-api \\
  -p 127.0.0.1:8000:8000 \\
  --env-file backend/.env.local \\
  learner-api:dev

# Only if Next.js is containerized and its Dockerfile lives under frontend/:
docker build -f frontend/Dockerfile -t learner-web:dev frontend
docker run --rm -p 127.0.0.1:3000:3000 learner-web:dev</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">لا تُنشئ ملف الأسرار من المثال ولا تضع فيه سرًا حقيقيًا قبل فهم مكان تخزينه وصلاحيات Docker daemon. قيم البيئة داخل الحاوية متاحة للعملية وصاحب صلاحية Docker وقد تظهر في بيانات فحص الحاوية؛ لا تمرّر سرًا بسطر الأوامر. استخدم ملفًا محليًا مستثنى من Git بقيم تطوير قابلة للتدوير فقط، ولا تنسخ بيانات إنتاج. في الإنتاج، حقن الأسرار من مدير أسرار المنصة هو المسار المعتاد.</p>
    <p class="leading-7 text-[var(--text-muted)]">إذا احتجت API وقاعدة بيانات محلية معًا، يمكن أن يسهل <code>compose.yaml</code> تشغيل الخدمات على شبكة داخلية مع فحص جاهزية القاعدة. Compose وقاعدة بيانات داخل حاوية ليسا مطلوبين لكل مشروع. بيانات الحاوية المؤقتة ليست تخزينًا دائمًا؛ استخدم Volume أو تخزينًا خارجيًا عند وجود حاجة محددة.</p>
    <section id="docker-volume-restart" aria-labelledby="docker-volume-restart-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
      <h4 id="docker-volume-restart-title" class="text-lg font-black">مثال: بدنا نعيد التشغيل، مش نمسح بيانات الاختبار</h4>
      <p class="mt-2 text-sm leading-7">بمثال BorrowHub الافتراضي، قاعدة الاختبار تحفظ طلب إعارة مميز في وحدة تخزين Compose باسم <bdi dir="ltr">demo_db</bdi>. زميل اقترح خيار إزالة وحدات التخزين عشان يبدأ «من الصفر». هل هاي نفس تجربة إعادة التشغيل؟</p>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold">راجع قرار إعادة التشغيل</summary>
        <p class="text-sm leading-7"><strong>لا، حذف وحدة التخزين يمسح البيانات الموجودة فيها.</strong> خيار <code dir="ltr">--volumes</code> مع <code dir="ltr">docker compose down</code> يزيل وحدات التخزين المسماة المعلنة للمشروع والوحدات المجهولة المرتبطة بالحاويات، ولا يزيل الوحدات المعرّفة كخارجية. لا تضفه لفحص بقاء البيانات.</p>
        <p class="mt-2 text-sm leading-7">في بيئة اختبار تملكها، أعد تشغيل الخدمة المقصودة مع الإبقاء على نفس وحدة التخزين. تحقّق من الطلب التجريبي نفسه وسجّل أي خدمة أعدت تشغيلها. إذا بقي السجل، هذا دليل على التجربة المحددة، مش دليل على إمكانية استعادته من نسخة احتياطية.</p>
        <p class="mt-2 text-sm leading-7">إذا كان الهدف اختبار أول تشغيل من بيئة فاضية، خُذ بيئة اختبار منفصلة ببيانات اصطناعية بدل مسح وحدة موجودة. لا تستخدم تنظيف بيئة مشتركة أو إنتاجية لاختبار درس.</p>
      </details>
      <p class="mt-2 text-sm leading-7"><a href="https://docs.docker.com/reference/cli/docker/compose/down/" class="underline">مرجع Docker: ماذا يزيل Compose؟</a> · <a href="https://docs.docker.com/engine/storage/volumes/" class="underline">كيف تبقى البيانات بعد حذف الحاوية؟</a></p>
    </section>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="docker-compose-config-proof">
    <h4 id="docker-compose-config-proof" class="text-lg font-black">مختبر Compose: متغير استبدال القالب مش بالضرورة متغير داخل الحاوية</h4>
    <p class="mt-2 leading-7">في Compose عندنا مصدران مختلفان: ملف <bdi dir="ltr"><code>--env-file</code></bdi> يزوّد قيم استبدال المتغيرات في تعريف الخدمات؛ أما <bdi dir="ltr"><code>env_file:</code></bdi> داخل الخدمة فيحدد متغيرات بيئة الحاوية. في المثال اخترنا منفذ المضيف من LAB_PORT، وقيمة LAB_MODE من داخل الخدمة تتغلب على القيمة الموجودة في ملف بيئة الحاوية.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا كان LAB_PORT في ملف الاستبدال 8081 وفي بيئة أمر Compose نفسه 8181، أي منفذ يظهر في النموذج؟ وهل LAB_INTERPOLATION_ONLY موجود تلقائيًا داخل الحاوية؟</p>
    <p class="mt-2 leading-7">هذا مختبر إعداد فقط. تحتاج Python 3.11+ وDocker Compose مثبتًا على Linux/macOS/WSL. انسخ الملف باسم <bdi dir="ltr"><code>compose_config_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python compose_config_lab.py</code></bdi> دون <code dir="ltr">-O</code>. نعزل HOME وإعداد Docker في مجلد التدريب؛ لذلك قد لا يظهر ملحق Compose المثبّت لحسابك فقط. إذا لديك CLI مستقل رسمي موثوق ومثبت بالفعل، يمكن تمرير مساره المطلق كوسيط واحد. إذا لم تتوفر الأداة في البيئة المعزولة، سجّل «لم يُنفّذ» بدل استخدام إعدادات مشروعك. الملفات الأربعة تدريبية داخل مجلد مؤقت خاص بالمختبر، والصورة باسم نطاق غير صالح للاستخدام الحقيقي. ننفّذ <code dir="ltr">config</code> فقط، لا build ولا pull ولا up ولا حاجة لتشغيل محرك الحاويات.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · compose_config_lab.py · config only</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تحقق Compose">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

# System-installed plugin, or an explicitly trusted existing CLI.
if len(sys.argv) == 1:
    cli = ["docker", "compose"]
elif len(sys.argv) == 2 and Path(sys.argv[1]).is_absolute() and Path(sys.argv[1]).is_file():
    cli = [sys.argv[1]]
else:
    raise SystemExit("Supply the absolute path of a trusted Compose CLI")

with TemporaryDirectory(prefix="compose-config-lab-") as folder:
    root = Path(folder)
    (root / "compose.yaml").write_text("""services:
  app:
    image: example.invalid/learner:demo
    env_file: [container.env]
    environment:
      LAB_MODE: service
    ports:
      - "127.0.0.1:\${LAB_PORT:?set LAB_PORT}:8000"
""", encoding="utf-8")
    (root / "compose-input.env").write_text(
        "LAB_PORT=8081\\nLAB_INTERPOLATION_ONLY=fixture\\n",
        encoding="utf-8",
    )
    (root / "container.env").write_text(
        "LAB_MODE=from-file\\nLAB_RUNTIME_ONLY=fixture\\n",
        encoding="utf-8",
    )
    (root / "missing.env").write_text(
        "LAB_INTERPOLATION_ONLY=fixture\\n", encoding="utf-8"
    )
    # Do not inherit Docker contexts, config, HOME or project env.
    home = root / "home"
    docker_config = root / "docker-config"
    home.mkdir()
    docker_config.mkdir()
    env = {
        "PATH": os.environ["PATH"],
        "HOME": str(home),
        "DOCKER_CONFIG": str(docker_config),
    }

    def config(env_file, *flags, override=None):
        active = {**env, **(override or {})}
        return subprocess.run(
            [*cli, "-p", "course-config-lab", "--env-file", env_file,
             "-f", "compose.yaml", "config", *flags],
            cwd=root, env=active, capture_output=True,
            text=True, timeout=15,
        )

    def model(label, expected_port, override=None):
        result = config("compose-input.env", "--format", "json", override=override)
        result.check_returncode()
        app = json.loads(result.stdout)["services"]["app"]
        port = app["ports"][0]
        assert port["host_ip"] == "127.0.0.1"
        assert str(port["published"]) == expected_port and port["target"] == 8000
        assert app["environment"] == {
            "LAB_MODE": "service", "LAB_RUNTIME_ONLY": "fixture"
        }
        print(label + ": " + expected_port)
        print("container env:", json.dumps(app["environment"], sort_keys=True))

    config("compose-input.env", "--quiet").check_returncode()
    model("file port", "8081")
    model("shell port", "8181", {"LAB_PORT": "8181"})
    missing = config("missing.env", "--quiet")
    assert missing.returncode != 0 and "LAB_PORT" in missing.stderr
    print("missing required port: rejected")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اقرأ نتيجة النموذج قبل أي تشغيل</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li>القالب مع ملف الاستبدال وحده: المضيف 8081، المنفذ داخل الحاوية 8000.</li>
        <li>مع LAB_PORT في بيئة الأمر: المضيف 8181 بدل 8081، والمنفذ الداخلي ثابت.</li>
        <li>بيئة الخدمة المحلولة تحتوي LAB_MODE=service من <code>environment</code> وLAB_RUNTIME_ONLY من <code>env_file</code>؛ LAB_INTERPOLATION_ONLY غير محقون تلقائيًا.</li>
        <li>إذا غاب LAB_PORT المطلوب، يفشل التحقق من القالب قبل التشغيل بدل افتراض منفذ.</li>
      </ol>
      <p class="mt-2 leading-7">هذه نتائج متوقعة قبل التنفيذ. سجّل إصدار Compose ومخرجات التجربة الفعلية، أو اكتب «لم يُنفّذ» إذا الأداة غير متاحة. نجاح <code dir="ltr">config --quiet</code> يعني قبول نموذج الإعداد، لا أن منفذ المضيف متاح أو أن الصورة موجودة أو أن التطبيق اتصل بقاعدة البيانات.</p>
    </details>
    <p class="mt-3 leading-7"><strong>تنبيه:</strong> شغّل <code dir="ltr">config</code> على تعريفات موثوقة راجعت الملفات التي تشير إليها. الإخراج الكامل قد يكشف متغيرات وأسرارًا؛ نطبعه جزئيًا فقط لأن المدخلات هنا اصطناعية. في مشروعك استخدم <code dir="ltr">config --quiet</code> للتحقق دون طباعة النموذج، ولا ترفع إخراج إعداد حقيقي إلى تقرير أو Git قبل تنقيحه. <a href="https://docs.docker.com/reference/cli/docker/compose/config/" class="underline">مرجع config</a> · <a href="https://docs.docker.com/compose/how-tos/environment-variables/variable-interpolation/" class="underline">مرجع استبدال المتغيرات</a> · <a href="https://docs.docker.com/compose/how-tos/environment-variables/envvars-precedence/" class="underline">مرجع أولوية بيئة الخدمة</a>.</p>
    <!-- reader-example-return:docker-compose-config-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="docker-compose-network-proof">
    <h4 id="docker-compose-network-proof" class="text-lg font-black">مختبر Compose: أي عنوان تستخدمه خدمة API للوصول للقاعدة؟</h4>
    <p class="mt-2 leading-7">في BorrowHub نفترض خدمتين داخل شبكة Compose عادية، اسم القاعدة <bdi dir="ltr">db</bdi> ومنفذها الداخلي 5432. ربط <bdi dir="ltr">127.0.0.1:15432:5432</bdi> مخصص للوصول من المضيف المحلي؛ من حاوية API نفسها، <bdi dir="ltr">localhost</bdi> يشير للحاوية نفسها، وليس للقاعدة. إذا اشتركت الخدمتان في الشبكة فالوجهة المتوقعة هنا <bdi dir="ltr">db:5432</bdi>، مش منفذ المضيف. لا نحتاج نشر منفذ القاعدة أصلًا إذا كان الوصول المطلوب داخليًا فقط.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل الفحص:</strong> هل يقبل Compose عنوانًا خاطئًا داخل متغير بيئة التطبيق؟ وهل يكفي كتابة اسم الخدمة إذا لم تشترك الخدمتان في شبكة؟</p>
    <p class="mt-2 leading-7">انسخ الكود باسم <bdi dir="ltr">compose_network_lab.py</bdi> وشغّله بـ Python 3.11+ دون <code dir="ltr">-O</code> وبنفس شروط <a href="#docker-compose-config-proof" class="inline-flex min-h-11 items-center underline">مختبر الإعداد السابق</a>، مع CLI موثوق متوفر. المجلد وملف الإعداد وقيمه اصطناعية ومعزولة؛ نستخدم JSON المقبول كـ YAML. لا تُستخدم بيانات مشروعك، ولا تُنشأ شبكة أو حاوية أو اتصال فعلي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · compose_network_lab.py · config only</span><button class="copy-btn" type="button" aria-label="نسخ مختبر شبكة Compose">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
import os
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

if len(sys.argv) == 1:
    cli = ["docker", "compose"]
elif len(sys.argv) == 2 and Path(sys.argv[1]).is_absolute() and Path(sys.argv[1]).is_file():
    cli = [sys.argv[1]]
else:
    raise SystemExit("Supply the absolute path of a trusted Compose CLI")

cases = [
    ("loopback", "localhost:15432", "shared", False),
    ("published", "db:15432", "shared", False),
    ("internal", "db:5432", "shared", True),
    ("isolated", "db:5432", "separate", False),
]
with TemporaryDirectory(prefix="course-compose-net-") as folder:
    root = Path(folder)
    (root / "home").mkdir()
    (root / "docker-config").mkdir()
    env = {"PATH": os.environ["PATH"], "HOME": str(root / "home"),
           "DOCKER_CONFIG": str(root / "docker-config")}
    for label, target, network, expected in cases:
        # JSON is valid Compose YAML; all values below are synthetic.
        model = {
            "services": {
                "api": {"image": "example.invalid/api:demo",
                        "environment": {"DB_TARGET": target},
                        "networks": [network]},
                "db": {"image": "example.invalid/db:demo",
                       "ports": ["127.0.0.1:15432:5432"],
                       "networks": ["shared"]},
            },
            "networks": {"shared": {}, "separate": {}},
        }
        (root / "compose.yaml").write_text(json.dumps(model), encoding="utf-8")
        result = subprocess.run(
            [*cli, "-p", "course-net-lab", "-f", "compose.yaml",
             "config", "--format", "json"],
            cwd=root, env=env, capture_output=True, text=True, timeout=15,
        )
        result.check_returncode()
        services = json.loads(result.stdout)["services"]
        api, db = services["api"], services["db"]
        port = db["ports"][0]
        assert port["host_ip"] == "127.0.0.1"
        assert str(port["published"]) == "15432" and port["target"] == 5432
        shared = set(api["networks"]) &amp; set(db["networks"])
        endpoint = api["environment"]["DB_TARGET"]
        # A narrow static check for THIS fixture, not a connectivity probe.
        matches = endpoint == "db:5432" and bool(shared)
        assert endpoint == target and matches == expected
        print(label, "config=accepted", endpoint,
              "shared=" + (",".join(sorted(shared)) or "none"),
              "assumption=" + ("matches" if matches else "mismatch"))
    print("runtime connection: NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">قارن الإعداد المقبول بالعنوان المتوقع</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">localhost:15432</bdi> مع شبكة مشتركة: النموذج مقبول، لكن العنوان يشير إلى API نفسه في هذا التصميم.</li>
        <li><bdi dir="ltr">db:15432</bdi> مع شبكة مشتركة: النموذج مقبول، لكن منفذ المضيف ليس منفذ القاعدة الداخلي.</li>
        <li><bdi dir="ltr">db:5432</bdi> مع شبكة مشتركة: النموذج مقبول والفرضية المحددة للمثال متطابقة؛ الاتصال لم يُختبر.</li>
        <li><bdi dir="ltr">db:5432</bdi> دون شبكة مشتركة: النموذج مقبول لكن شرط الشبكة لا يتحقق.</li>
      </ol>
      <p class="mt-2 leading-7">افصل نتيجتين: قبول نموذج <bdi dir="ltr">config</bdi> وفحصنا الساكن للعنوان والشبكة في هذه الحالات فقط. لا يثبت أي منهما DNS أو توفر المنفذ أو جاهزية القاعدة أو المصادقة أو حفظ سجل. سجّل إصدار CLI ومخرجاتك الفعلية، واحتفظ بـ <bdi dir="ltr">Runtime connection: Not Run</bdi> إلى أن تختبر اتصالًا ورحلة حفظ وقراءة في بيئة تدريب معتمدة. لا تغيّر شبكات أو منافذ مشروع مشترك لهذا التمرين.</p>
    </details>
    <p class="mt-2 text-sm leading-7"><a href="https://docs.docker.com/compose/how-tos/networking/" class="underline">مرجع Docker الرسمي: اسم الخدمة والمنفذ الداخلي وشبكات Compose</a>. هذا المثال الإضافي قابل للنسخ من الدرس، وليس ملف تنزيل مستقلًا.</p>
    <!-- reader-example-return:docker-compose-network-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="docker-readiness-budget-proof">
    <h4 id="docker-readiness-budget-proof" class="text-lg font-black">مختبر الجاهزية: مهلة كل محاولة مش مهلة الانتظار كاملة</h4>
    <p class="mt-2 leading-7">نفترض أن تطبيقًا تدريبيًا ينتظر خدمة اختبار محلية قبل بدء رحلة المستخدم. عقدنا هنا يتيح خمس ثوانٍ إجمالًا للتحقق بالقراءة فقط، حتى محاولات متعددة: حد كل قراءة ثانيتان، وانتظار ثانية بين المحاولات. الجاهزية تُقبل إن وصل رد ready عند حد المحاولة وحد الميزانية الإجمالية أو قبلهما، ولا نبدأ قراءة جديدة عند الحد الإجمالي نفسه. إذا لم تحترم القراءة سقفها، نحتفظ بالرد الفعلي لكن نوقف قرار الجاهزية في هذه العينة بدل تمديد السقف بصمت. هذه الأرقام للتدريب، وليست إعدادات Docker الافتراضية أو وصفة إنتاج عامة. حسب عقد ردّ القراءة في العينة، not_ready وtimeout فقط يسمحان بمحاولة لاحقة ضمن الميزانية؛ رفض الوصول أو رد غير معروف يوقفانها، حتى لو بقي وقت.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>مهلة لكل طلب فقط</strong><p>قراءتان تستنفدان ثانيتين لكل واحدة، وانتظار ثانية بعد كل منهما. تبدأ الثالثة عند 6000ms وترجع ready عند 6500ms. النتيجة خارج مهلة الخمس ثوانٍ.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>موعد نهائي واحد</strong><p>نحسب الباقي قبل كل قراءة وانتظار. إذا بقي 500ms، سقف القراءة 500ms، مش ثانيتين كاملتين. عند انتهاء الميزانية دون رد ready مناسب نسجل عدم تحقق الجاهزية خلال المهلة، وليس أن الخدمة ستبقى معطلة.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>readiness_budget_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python readiness_budget_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). نستخدم ساعة رتيبة تدريبية بالميلي ثانية بدل الساعة الفعلية. مدة القراءة والرد واحترام المهلة قيم مصطنعة من جدول الحالات. ونفحص ميزانية بدء واحدة عبر فحص خدمتين منطقيتين، القاعدة والطابور، بالتسلسل؛ ولا نبدأ ميزانية جديدة لكل تبعية. في التطبيق الحقيقي قِس من ساعة رتيبة مثل <code dir="ltr">time.monotonic()</code>، ولا تقارن وقت التقويم بعد تغييره.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · readiness_budget_lab.py · simulated clock</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ميزانية الجاهزية">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

BUDGET = 5000
PER_TRY = 2000
PAUSE = 1000

def run(probes, bounded, budget=BUDGET):
    now = 0  # Simulated monotonic clock, milliseconds
    trace = []
    for index, (duration, reply, honors_timeout) in enumerate(probes):
        remaining = budget - now
        if bounded and remaining &lt;= 0:
            break
        limit = min(PER_TRY, remaining) if bounded else PER_TRY
        start = now
        if honors_timeout and duration &gt; limit:
            now += limit
            observed = "timeout"
        else:
            now += duration
            observed = reply
        trace.append((start, limit, now, observed))
        if bounded and now &gt; budget:
            return "late", now, trace
        if now - start &gt; limit:
            return "attempt_late", now, trace
        if observed == "ready":
            return "ready", now, trace
        if observed == "access_denied":
            return "access_denied", now, trace
        if observed not in ("not_ready", "timeout"):
            return "invalid_reply", now, trace
        if index + 1 &lt; len(probes):
            delay = min(PAUSE, max(0, budget - now)) if bounded else PAUSE
            now += delay
    return "not_ready", now, trace

# Each probe is (duration, reply, honors the timeout cap).
slow = [(3000, "ready", True), (3000, "ready", True),
        (500, "ready", True)]
edge = [(500, "not_ready", True), (2000, "not_ready", True),
        (500, "ready", True)]
beyond = edge[:2] + [(501, "ready", True)]
uncooperative = [(5500, "ready", False)]

cases = [
    ("per try only", slow, False, ("ready", 6500, [
        (0, 2000, 2000, "timeout"), (3000, 2000, 5000, "timeout"),
        (6000, 2000, 6500, "ready")])),
    ("overall limit", slow, True, ("not_ready", 5000, [
        (0, 2000, 2000, "timeout"), (3000, 2000, 5000, "timeout")])),
    ("exact deadline", edge, True, ("ready", 5000, [
        (0, 2000, 500, "not_ready"), (1500, 2000, 3500, "not_ready"),
        (4500, 500, 5000, "ready")])),
    ("beyond deadline", beyond, True, ("not_ready", 5000, [
        (0, 2000, 500, "not_ready"), (1500, 2000, 3500, "not_ready"),
        (4500, 500, 5000, "timeout")])),
    ("exact attempt cap", [(2000, "ready", True)], True, ("ready", 2000, [
        (0, 2000, 2000, "ready")])),
    ("ignored attempt cap", [(2500, "ready", False)], True, ("attempt_late", 2500, [
        (0, 2000, 2500, "ready")])),
    ("ignored cap with not ready", [(2500, "not_ready", False)], True, ("attempt_late", 2500, [
        (0, 2000, 2500, "not_ready")])),
    ("ignored timeout", uncooperative, True, ("late", 5500, [
        (0, 2000, 5500, "ready")])),
    # Later ready replies are available in the script but MUST NOT be read.
    ("denied first", [(200, "access_denied", True), (100, "ready", True)],
     True, ("access_denied", 200, [(0, 2000, 200, "access_denied")])),
    ("unknown reply", [(100, "unexpected", True), (100, "ready", True)],
     True, ("invalid_reply", 100, [(0, 2000, 100, "unexpected")])),
    ("timeout then denied", [(2500, "ready", True),
      (250, "access_denied", True), (100, "ready", True)], True,
     ("access_denied", 3250, [(0, 2000, 2000, "timeout"),
                              (3000, 2000, 3250, "access_denied")])),
    ("late denied", [(2500, "access_denied", False)], True,
     ("attempt_late", 2500, [(0, 2000, 2500, "access_denied")])),
]
for label, probes, bounded, expected in cases:
    actual = run(probes, bounded)
    assert actual == expected, (label, actual)
    print(label + ":", actual[0], str(actual[1]) + "ms")
    for start, cap, end, result in actual[2]:
        print(f"  {start} + cap {cap} -&gt; {end}: {result}")

# Two sequential dependency checks share a start-up budget in this contract.
# Relative probe clocks start from zero; the caller carries elapsed time.
def chain(services, shared):
    elapsed = 0
    results = []
    for name, probes in services:
        left = BUDGET - elapsed if shared else BUDGET
        if left &lt;= 0:
            return "not_ready", elapsed, results
        status, used, rows = run(probes, True, left)
        results.append((name, left, status, elapsed + used,
                        [(elapsed + start, cap, elapsed + end, reply)
                         for start, cap, end, reply in rows]))
        elapsed += used
        if status != "ready":
            return status, elapsed, results
    return "ready", elapsed, results

db = [(2500, "ready", True), (500, "ready", True)]
queue = [(1800, "ready", True)]
ready_at_edge = [(1500, "ready", True)]
reset_each = chain([("db", db), ("queue", queue)], False)
shared_late = chain([("db", db), ("queue", queue)], True)
shared_edge = chain([("db", db), ("queue", ready_at_edge)], True)
shared_denied = chain([("db", [(100, "access_denied", True)]),
                       ("queue", queue)], True)
shared_zero = chain([("db", edge), ("queue", queue)], True)
assert reset_each[:2] == ("ready", 5300), "chain reset"
assert reset_each[2][1] == ("queue", 5000, "ready", 5300, [(3500, 2000, 5300, "ready")])
assert shared_late[:2] == ("not_ready", 5000), "chain limit"
assert shared_late[2][1] == ("queue", 1500, "not_ready", 5000, [(3500, 1500, 5000, "timeout")])
assert shared_edge[:2] == ("ready", 5000), "chain edge"
assert shared_edge[2][1] == ("queue", 1500, "ready", 5000, [(3500, 1500, 5000, "ready")])
assert shared_denied == ("access_denied", 100,
                         [("db", 5000, "access_denied", 100, [(0, 2000, 100, "access_denied")])]), "chain stop"
print("chain reset: ready 5300ms; queue cap 2000")
print("chain shared: not_ready 5000ms; queue cap 1500")
print("chain edge: ready 5000ms; queue cap 1500")
print("chain denied: access_denied 100ms; queue NOT RUN")
assert shared_zero[:2] == ("not_ready", 5000) and len(shared_zero[2]) == 1, "chain no budget"
print("chain exhausted: not_ready 5000ms; queue NOT RUN")

# A separate hypothetical policy: the last observed response from
# each dependency must be no more than 1000ms old at the decision.
# Response age is NOT the age of its source measurement.
def recent_evidence(chain_result, max_age=1000):
    status, elapsed, rows = chain_result
    if elapsed &gt; BUDGET:
        return "deadline_exceeded", []
    if status != "ready":
        return status, []
    if [name for name, _, _, _, _ in rows] != ["db", "queue"]:
        return "incomplete_evidence", []
    ages = [(name, elapsed - end) for name, _, _, end, _ in rows]
    if any(age &lt; 0 for _, age in ages):
        return "invalid_observation", ages
    if any(age &gt; max_age for _, age in ages):
        return "stale_observation", ages
    return "recent_observations", ages

def short_chain(queue_delay):
    return chain([("db", [(100, "ready", True)]),
                  ("queue", [(queue_delay, "ready", True)])], True)

freshness_cases = [
    ("fresh within", short_chain(999), ("recent_observations", [("db", 999), ("queue", 0)])),
    ("fresh boundary", short_chain(1000), ("recent_observations", [("db", 1000), ("queue", 0)])),
    ("fresh expired", short_chain(1001), ("stale_observation", [("db", 1001), ("queue", 0)])),
    ("old at deadline", shared_edge, ("stale_observation", [("db", 1500), ("queue", 0)])),
    ("reset exceeded", reset_each, ("deadline_exceeded", [])),
    ("queue timeout", shared_late, ("not_ready", [])),
    ("queue never checked", shared_denied, ("access_denied", [])),
]
for label, result, expected in freshness_cases:
    actual = recent_evidence(result)
    assert actual == expected, (label, actual)
    print(label + ": " + actual[0] + "; ages " +
          (", ".join(name + "=" + str(age) for name, age in actual[1]) or "NOT EVALUATED"))
</code></pre>
    </div>
    <details class="mt-3 -mx-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:mx-0 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف بدايات المحاولات وحدودها والنتيجة</summary>
      <pre dir="ltr" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="مخرجات ميزانية الجاهزية المتوقعة">per try only: ready 6500ms
  0 + cap 2000 -&gt; 2000: timeout
  3000 + cap 2000 -&gt; 5000: timeout
  6000 + cap 2000 -&gt; 6500: ready
overall limit: not_ready 5000ms
  0 + cap 2000 -&gt; 2000: timeout
  3000 + cap 2000 -&gt; 5000: timeout
exact deadline: ready 5000ms
  0 + cap 2000 -&gt; 500: not_ready
  1500 + cap 2000 -&gt; 3500: not_ready
  4500 + cap 500 -&gt; 5000: ready
beyond deadline: not_ready 5000ms
  0 + cap 2000 -&gt; 500: not_ready
  1500 + cap 2000 -&gt; 3500: not_ready
  4500 + cap 500 -&gt; 5000: timeout
exact attempt cap: ready 2000ms
  0 + cap 2000 -&gt; 2000: ready
ignored attempt cap: attempt_late 2500ms
  0 + cap 2000 -&gt; 2500: ready
ignored cap with not ready: attempt_late 2500ms
  0 + cap 2000 -&gt; 2500: not_ready
ignored timeout: late 5500ms
  0 + cap 2000 -&gt; 5500: ready
denied first: access_denied 200ms
  0 + cap 2000 -&gt; 200: access_denied
unknown reply: invalid_reply 100ms
  0 + cap 2000 -&gt; 100: unexpected
timeout then denied: access_denied 3250ms
  0 + cap 2000 -&gt; 2000: timeout
  3000 + cap 2000 -&gt; 3250: access_denied
late denied: attempt_late 2500ms
  0 + cap 2000 -&gt; 2500: access_denied
chain reset: ready 5300ms; queue cap 2000
chain shared: not_ready 5000ms; queue cap 1500
chain edge: ready 5000ms; queue cap 1500
chain denied: access_denied 100ms; queue NOT RUN
chain exhausted: not_ready 5000ms; queue NOT RUN
fresh within: recent_observations; ages db=999, queue=0
fresh boundary: recent_observations; ages db=1000, queue=0
fresh expired: stale_observation; ages db=1001, queue=0
old at deadline: stale_observation; ages db=1500, queue=0
reset exceeded: deadline_exceeded; ages NOT EVALUATED
queue timeout: not_ready; ages NOT EVALUATED
queue never checked: access_denied; ages NOT EVALUATED</pre>
      <p class="mt-2 leading-7">المحاولات عند 4500ms يحصل آخرها على سقف 500ms؛ الرد الجاهز عند 5000 مقبول وفق عقدنا، والرد الذي يحتاج 501ms يصل لخانة timeout عند الالتزام بالسقف. عند بداية التدريب، ready عند 2000ms بالضبط مقبول. أما إذا تجاهل المصدر سقف المحاولة ورجع ready عند 2500ms، فالميزانية الإجمالية لم تنتهِ بعد لكن المحاولة تجاوزت عقدها؛ نسجل attempt_late مع الرد الفعلي، ونوقف الفحص في هذه العينة. حتى لو رجع not_ready عند 2500ms فالتجاوز حدث. وإذا تجاهل السقف ووصل ready عند 5500ms، نسجل late للموعد الإجمالي؛ نرفض الدليل المتأخر لكن لا ندّعي أننا أوقفنا ذلك الطلب عند 5000ms.</p>
      <p class="mt-2 leading-7"><strong>نوع الرد يغيّر قرار الإعادة:</strong> access_denied عند 200ms يوقف الفحص رغم توفر وقت ورد ready لاحق في جدول العينة. unexpected عند 100ms يرجع invalid_reply وليس not_ready. وبعد timeout ثم رفض الوصول عند 3250ms نتوقف بعد محاولتين، لا نقرأ الثالثة. وفي الرفض المتأخر عند 2500ms نسجل attempt_late مع الاحتفاظ بالرد access_denied في الأثر؛ لا نخفي تجاوز المهلة. هذه سياسة عقد تدريبي بغض النظر عن رموز HTTP، ولا نفترض أن إعادة المحاولة تصلح الصلاحيات. لا تغيّر بيانات اعتماد أو إذنًا تلقائيًا.</p>
      <p class="mt-2 leading-7"><strong>ميزانية واحدة لخدمتين:</strong> في جزء مستقل من نفس الساعة المصطنعة نقرأ جاهزية القاعدة أولًا (تتحقق عند 3500ms) ثم الطابور. إعطاء الطابور خمس ثوانٍ جديدة يسمح بقراءة مدتها 1800ms وينتهي عند 5300ms؛ تجاوز عقد بدء التشغيل كله رغم قبول كل تبعية لوحدها. نقل الباقي 1500ms يسبب timeout عند 5000، أما رد ready بعد 1500 بالضبط فيقبله العقد. إذا رفضت القاعدة الوصول عند 100ms فلا نقرأ الطابور أصلًا. وإذا استنفدت القاعدة الميزانية عند 5000ms حتى مع رد ready، ما بنبدأ فحص الطابور بلا وقت متبقٍ. فحص تبعيتين بالتسلسل لا يثبت أنهما بقيتا جاهزتين في اللحظة نفسها أو أن رحلة المستخدم نجحت.</p>
      <p class="mt-2 leading-7"><strong>الوقت الإجمالي مقابل حداثة دليل الجاهزية:</strong> نضيف قرارًا تدريبيًا مستقلًا: عمر كل رد مرصود عند اتخاذ القرار لا يتجاوز 1000ms، مع بقاء ميزانية 5000ms نفسها. قراءة القاعدة تكتمل عند 100ms؛ قراءة الطابور بعد 999 أو 1000ms تقبل الدليل الحديث (recent_observations)، وبعد 1001ms يبقى رد القاعدة ready في الأثر لكنه قديم حسب العقد (stale_observation)، لا ندّعي أن القاعدة أصبحت غير جاهزة. عند تحقق الطابور عند 5000 بعد القاعدة عند 3500، عمر رد القاعدة 1500؛ الالتزام بالميزانية لم يحقق شرط الحداثة. نعطي تجاوز الميزانية ورفض الوصول/عدم الجاهزية أولوية على فحص العمر ولا نخترع عمر فحص لم يُنفّذ. سبع حالات من نفس النموذج الاصطناعي، دون إعادة فحص تلقائية أو ساعة جديدة. عمر الرد منذ استلامه لا يثبت عمر القياس عند المصدر؛ ولا تعني recent_observations جاهزية متزامنة أو نجاح رحلة المستخدم. ضع عقد حداثة حقيقيًا إذا احتجته، وسجّل وقت القياس ووقت الاستلام منفصلين إذا كان المصدر يوفرهما.</p>
    </details>
    <p class="mt-3 leading-7">في بيئة تشغيل مأذونة، وثّق تعريف الجاهزية ومصدر الساعة وميزانية الانتظار والمحاولة وحدود الإلغاء، وقرارك عند عدم احترام المهلة (هذا المختبر يتوقف عند تجاوزها)، ثم اختبر الصلاحية الفعلية ونتيجة الرحلة بعد تحققها. نموذجنا لا يشغّل Docker أو HTTP أو قاعدة بيانات ولا يقيس وقتًا حقيقيًا أو يوقف عملية معلقة؛ المهلة الفعلية تحتاج تعاون طبقة الاتصال أو آلية عزل وإلغاء مناسبة. لا تطبّق إعادة المحاولة هذه على طلب كتابة غير مؤكد. <a href="/learn/backend-database-deployment#backend-schema-readiness-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين الاتصال وجاهزية المخطط</a>.</p>
    <!-- reader-example-return:docker-readiness-budget-proof -->
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. Next.js والبدائل</h3>
    <p class="leading-7 text-[var(--text-muted)]">إذا كان هدف النشر يطلب صورة Next.js، أضف <code>output: 'standalone'</code> إلى إعداد Next الفعلي. الهيكل التالي يفترض npm و<code>package-lock.json</code> ونسخة Node متوافقة؛ غيّرها حسب مشروعك، وانسخ مجلد <code>public/</code> فقط إن كان موجودًا. كثير من منصات الواجهة تبني من Git دون أن تدير Docker بنفسك.</p>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">Dockerfile · Next.js standalone · قابل للمواءمة</span><button class="copy-btn" type="button" aria-label="نسخ Dockerfile لـ Next.js">نسخ الكود</button></div>
      <pre class="code-content"><code>FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:24-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:24-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup --system app && adduser --system --ingroup app app
COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static
# If public/ exists, copy it too:
# COPY --from=build --chown=app:app /app/public ./public
USER app
EXPOSE 3000
CMD ["node", "server.js"]</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">لا تستخدم <code>NEXT_PUBLIC_*</code> للأسرار؛ القيم بهذا البادئة مخصصة للمتصفح وقد تدخل حزمة الواجهة. بدائل Docker تشمل نشر المصدر على PaaS أو Runtime مُدار أو serverless إذا كان الإطار والمتطلبات يدعمانه. راجع متطلبات Python والمهام الخلفية والتخزين والشبكة لدى المزود. بناء صورة لا ينشرها على الإنترنت.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. صلاحيات الحاوية</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>شغّل التطبيق داخل الحاوية بمستخدم غير root؛ افحص أن الملفات مقروءة ومجلدات الكتابة محصورة بما يحتاجه التطبيق.</li>
      <li>تجنب <code>--privileged</code> وربط مقبس Docker أو مجلدات المضيف الحساسة دون حاجة موثقة.</li>
      <li>مجموعة <code>docker</code> على Linux تمنح صلاحيات واسعة تقارب root؛ لا تضف حسابًا لها لمجرد إزالة <code>sudo</code>. راجع Docker rootless إذا كان مناسبًا للمضيف.</li>
    </ul>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">طلب مراجعة آمن قبل التطبيق</h3>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">Prompt · مراجعة فقط</span><button class="copy-btn" type="button" aria-label="نسخ طلب مراجعة Docker الآمن">نسخ الطلب</button></div>
      <pre class="code-content"><code>راجع package.json وملف القفل وبنية مشروع الخادم المختار فقط.
اقترح Dockerfile و.dockerignore متوافقين مع إصدارات المشروع الحالية، واذكر
افتراضات build context وأمر التشغيل الإنتاجي ومتغيرات البيئة المطلوبة.
لا تعدّل الملفات ولا تثبّت حزمًا ولا تشغّل build أو container.
لا تخترع قيم أسرار. أظهر المسودات والمخاطر والأسئلة المفتوحة للمراجعة البشرية.</code></pre>
    </div>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">مراجع Docker وNext.js الرسمية</h3>
    <ul class="list-disc list-inside space-y-2 text-sm leading-7 text-[var(--text-muted)] pr-4">
      <li><a href="https://docs.docker.com/reference/dockerfile/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Dockerfile reference</a></li>
      <li><a href="https://docs.docker.com/build/building/best-practices/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Docker build best practices</a></li>
      <li><a href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Build secrets</a></li>
      <li><a href="https://docs.docker.com/reference/cli/docker/container/run/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">docker run reference</a></li>
      <li><a href="https://docs.docker.com/compose/how-tos/environment-variables/set-environment-variables/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Compose environment variables</a></li>
      <li><a href="https://docs.docker.com/engine/security/rootless/" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Docker rootless mode</a> · <a href="https://docs.docker.com/engine/install/linux-postinstall/#manage-docker-as-a-non-root-user" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Docker group security</a></li>
      <li><a href="https://nextjs.org/docs/app/api-reference/config/next-config-js/output" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Next.js standalone output</a></li>
    </ul>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 51: LINUX — CONDITIONAL SERVER OPERATIONS
 * Sequence Position: 51
 * ========================================================================= */
export const topic51LinuxHtml = `
<section id="topic-51-linux" class="topic-section">
  <div class="step-badge-group"><span class="stage-tag">مسار التشغيل · عند الحاجة</span><span class="step-pill">Linux · تشغيل وصلاحيات الخادم</span></div>
  <div class="step-header"><div class="step-title-wrap"><h2 class="step-title">Linux: تشغيل آمن عند اختيار خادم Linux</h2><div class="step-subtitle">افهم هوية العملية وملكية الملفات وأقل صلاحية لازمة لتطبيق Django أو FastAPI</div></div></div>

  <div class="callout tip my-6">
    <div class="callout-header"><span class="callout-icon">🧭</span><span>متى تتعلم تشغيل Linux؟</span></div>
    <p class="leading-7">تحتاج هذا الموضوع إذا اخترت مسؤولية تشغيل Backend على آلة Linux أو مضيف حاويات يمنحك صلاحيات النظام، أو إذا احتجت تشخيص ملكية ملف أو حساب خدمة. إذا كانت المنصة تدير Django أو FastAPI أو Next.js نيابة عنك، فتجاوز الإدارة اليدوية واتبع دليل المزود. تشغيل التطبيق في حاوية Linux لا يعني أنك تدير مضيف الحاوية؛ قد يتولى ذلك المزود. لا يفرض الدرس خادمًا أو توزيعة أو إعداد <code>sudo</code>.</p>
  </div>

  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. افحص قبل أن تغيّر</h3>
    <p class="leading-8 text-[var(--text-muted)]">كل عملية Linux تعمل بهوية مستخدم ومجموعات، ولكل مسار مالك ومجموعة وبتات صلاحية. في <code>ls -l</code> تحدد خانات <code>rwx</code> ما يمكن للمالك والمجموعة والآخرين فعله؛ وعلى المجلد تعني <code>x</code> إمكان العبور إليه. اقرأ الهوية والمالك قبل أي تعديل. هذه أوامر فحص للقراءة فقط، ولا تحتاج إلى تشغيلها لتصفح الدرس.</p>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">Linux shell · قراءة فقط · عدّل المسار قبل الاستخدام</span><button class="copy-btn" type="button" aria-label="نسخ أوامر فحص Linux للقراءة">نسخ الأوامر</button></div>
      <pre class="code-content"><code>id
ls -ld /srv/learner-app
stat -c '%A %U:%G %n' /srv/learner-app/settings.env
namei -l /srv/learner-app/settings.env</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">استبدل المسارات بعد التأكد من وجودها؛ قد لا يتوفر <code>namei</code> في كل توزيعة. إذا ظهر رفض صلاحية، تحقّق من مستخدم الخدمة والمالك والمجموعة وكل مجلد أب قبل توسيع الإذن.</p>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. أقل صلاحية لتطبيقك</h3>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>شغّل Django أو FastAPI بحساب خدمة مخصص غير root، لا بحساب مدير النظام أو حسابك التفاعلي.</li>
      <li>اجعل الكود قابلًا للقراءة لمن يحتاجه، واكتب فقط إلى مجلدات محددة مثل رفع الملفات عند الحاجة.</li>
      <li><code>0640</code> للملف: المالك قراءة وكتابة، المجموعة قراءة، الآخرون لا شيء. <code>0750</code> للمجلد: المالك rwx، المجموعة r-x، والآخرون لا شيء. ليست هذه وصفة عامة لكل ملف.</li>
      <li>تجنّب <code>chmod -R 777</code> أو تغيير ملكية مجلد واسع؛ قد تفتح البيانات لمستخدمين غير مطلوبين وتكسر طريقة التحديث أو التشغيل.</li>
      <li>استخدم <code>sudo</code> فقط مع صلاحية إدارية وفهم للمسار والتأثير وخطة رجوع. لا تغيّر خادمًا مشتركًا أو إنتاجيًا بلا إذن مسؤول النظام.</li>
    </ul>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">Linux shell · مثال توضيحي فقط · صلاحية مسؤول مطلوبة</span><button class="copy-btn" type="button" aria-label="نسخ مثال إذن ملف Linux">نسخ المثال</button></div>
      <pre class="code-content"><code># Illustrative only. Confirm the real service account and path first.
sudo chown root:project-api /etc/project-api/app.env
sudo chmod 0640 /etc/project-api/app.env</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">هذا النمط يجعل الملف مملوكًا لـ <code>root</code> وقابلًا للقراءة من مجموعة الخدمة فقط. إذا كانت المجموعة مختلفة فلن يقرأه التطبيق؛ وقد يقطع أمر على مسار خطأ الإعداد. بديلًا، قد يملك حساب الخدمة ملفًا بصلاحية <code>0600</code>. اختر النمط من إعداد الخدمة الفعلي، لا من المثال.</p>
  </div>

  <section class="callout note my-6" aria-labelledby="linux-umask-local-lab">
    <h4 id="linux-umask-local-lab" class="text-lg font-black">جرّب umask: وضع الملف الجديد مش نفس إذن الوصول الفعلي</h4>
    <p class="mt-2 leading-7">قبل تعديل ملف إعدادات حقيقي، جرّب كيف تؤثر <code dir="ltr">umask</code> على الصلاحيات الافتراضية عند إنشاء الملفات والمجلدات. نستخدم مجلدًا مؤقتًا جديدًا من <code dir="ltr">mktemp -d</code> ونضع نصًا تدريبيًا غير سرّي. ما رح نستخدم <code dir="ltr">sudo</code> أو نغيّر ملكية أو صلاحيات ملف موجود خارج التدريب.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا طلب البرنامج وضع الملف المعتاد <code dir="ltr">0666</code> ووضع المجلد <code dir="ltr">0777</code>، شو ينتج مع <code dir="ltr">077</code> ومع <code dir="ltr">027</code>؟ هل تغيير القناع يغيّر وضع الملف السابق تلقائيًا؟ وهل إعادة كتابة الملف نفسه بعد تغيير القناع تجعله خاصًا؟</p>
    <p class="mt-2 leading-7">احفظ المقطع الكامل في ملف تدريبي <bdi dir="ltr"><code>linux_umask_lab.sh</code></bdi> وشغّله بـ <bdi dir="ltr"><code>bash linux_umask_lab.sh</code></bdi> في Bash على Linux مع أمر <code dir="ltr">stat</code> من GNU coreutils (مثل WSL أو بيئة Linux تدريبية). الأقواس الخارجية تشغّله في عملية فرعية حتى يرجع قناع طرفيتك الأصلية كما كان. الأوامر تغيّر القناع داخل التدريب وتُنشئ ملفات جديدة؛ وتعيد كتابة ملف تدريبي أنشأته بنفسها فقط.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Bash / Linux · مختبر ملفات جديدة</span>
        <button class="copy-btn" type="button" aria-label="نسخ مختبر umask المحلي">نسخ</button>
      </div>
      <pre class="code-content"><code>(
set -eu
umask 077
lab=$(mktemp -d)
echo "Training folder: $lab"

mkdir "$lab/private"
echo "training, not a secret" &gt; "$lab/private/sample.txt"

umask 027
mkdir "$lab/group-read"
echo "training, not a secret" &gt; "$lab/group-read/sample.txt"
restricted=$(mktemp "$lab/group-read/restricted.XXXXXX")

echo "077 directory: $(stat -c '%a' "$lab/private")"
echo "077 file: $(stat -c '%a' "$lab/private/sample.txt")"
echo "027 directory: $(stat -c '%a' "$lab/group-read")"
echo "027 file: $(stat -c '%a' "$lab/group-read/sample.txt")"
echo "027 mktemp file: $(stat -c '%a' "$restricted")"

umask 077
echo "Previously created file: $(stat -c '%a' "$lab/group-read/sample.txt")"
printf '%s\\n' "rewritten training text" &gt; "$lab/group-read/sample.txt"
echo "077 after rewriting existing file: $(stat -c '%a' "$lab/group-read/sample.txt")"

test "$(stat -c '%a' "$lab/private")" = 700
test "$(stat -c '%a' "$lab/private/sample.txt")" = 600
test "$(stat -c '%a' "$lab/group-read")" = 750
test "$(stat -c '%a' "$lab/group-read/sample.txt")" = 640
test "$(stat -c '%a' "$restricted")" = 600
test "$(cat "$lab/group-read/sample.txt")" = "rewritten training text"
echo "Expected creation modes matched"
)</code></pre>
    </div>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">القناع <bdi dir="ltr"><code>077</code></bdi></strong> المجلد 700 والملف 600؛ باقي بتات المجموعة والآخرين غير متاحة.</div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">القناع <bdi dir="ltr"><code>027</code></bdi></strong> المجلد 750 والملف 640؛ القناع الجديد لا يغيّر ملف 600 السابق ولا يتغير الملف 640 عند إعادة القناع 077.</div>
    </div>
    <p class="mt-2 leading-7">لاحظ فرقًا مهمًا: القناع يحذف بتات من الوضع المطلوب عند الإنشاء، ولا يضيف بتات. تحت 027 يبدأ <bdi dir="ltr"><code>mktemp</code></bdi> ملفًا بوضع 600، مش 640. وبعد العودة إلى 077، إعادة كتابة الملف الموجود بالنص التدريبي تستبدل المحتوى لكن وضعه يظل 640. القناع وحده ليس طريقة لحماية ملف موجود؛ ولو كان يحتوي بيانات حساسة، لا تعتبر تغيير القناع إثباتًا بأنه صار خاصًا.</p>
    <p class="mt-2 leading-7">هاي نتائج متوقّعة في نظام ملفات Linux يدعم أوضاع POSIX بدون قواعد ACL افتراضية تغيّر طريقتها. إذا ظهرت نتيجة مختلفة، سجّل الوضع اللي قرأته بدل توسيع الأذونات. المجلد الأب الخاص تحت عنوان التدريب يحدّ العبور؛ ظهور بتّ القراءة للمجموعة في ملف 640 لا يثبت أن مستخدم خدمة آخر يستطيع الوصول إليه.</p>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> انسخ أوضاع الملفات والمجلدات من تشغيلك. ما اختبرنا هوية خدمة مشروعك أو عضوية مجموعتها أو ACL أو سياسة المضيف أو قراءة السر. المقطع يترك المجلد التدريبي المطبوع في البداية، ولا يحذف ملفات. لا تنقل هذه الأوضاع تلقائيًا إلى خادمك.</p>
    <!-- reader-example-return:linux-umask-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="linux-parent-traversal-proof">
    <h4 id="linux-parent-traversal-proof" class="text-lg font-black">مختبر Linux: الملف قابل للقراءة، بس المجلد الأب يمنع الوصول</h4>
    <p class="mt-2 leading-7">بعد ما فهمت قناع الإنشاء، جرّب فتح الملف نفسه بدل الاكتفاء بوضعه. نستخدم ملفًا تدريبيًا ملك نفس الحساب بصلاحية 600. المجلد الأب يتغيّر بين 700 و400 و100. بتّ <code dir="ltr">r</code> للمجلد يتيح قراءة أسماء مدخلاته، وبتّ <code dir="ltr">x</code> للمجلد يعني البحث والعبور للوصول إلى اسم معروف. هذا مختلف عن إذن قراءة محتوى الملف نفسه.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا أزلنا x عن المجلد، هل ظهور اسم sample.txt في القائمة يكفي لفتحه؟ وإذا تركنا x دون r، هل يمكن فتح ملف معروف الاسم رغم منع استعراض القائمة؟</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>path_permission_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python path_permission_lab.py</code></bdi> على Linux (Python 3.11+، بدون <code dir="ltr">-O</code>) بحساب عادي غير root، وليس باستخدام sudo. المقطع يغيّر أذونات ملف ومجلد أنشأهما بنفسه داخل TemporaryDirectory فقط ويعيد وضع المجلد قبل تنظيف التدريب. لا يقرأ أو يعدّل ملف إعداد مشروعك أو ملفات النظام.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Linux · path_permission_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عبور المجلد">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import stat
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

if sys.platform != "linux" or os.geteuid() == 0:
    raise SystemExit("Use an ordinary non-root Linux account.")

with TemporaryDirectory(prefix="path-proof-") as folder:
    parent = Path(folder) / "training"
    parent.mkdir(mode=0o700)
    sample = parent / "sample.txt"
    sample.write_text("training sample", encoding="utf-8")
    sample.chmod(0o600)

    def file_mode():
        return stat.S_IMODE(sample.stat().st_mode)

    def list_names():
        try:
            names = os.listdir(parent)
        except PermissionError:
            return "denied"
        assert names == ["sample.txt"]
        return "ok"

    def read_known_file():
        try:
            text = sample.read_text(encoding="utf-8")
        except PermissionError:
            return "denied"
        assert text == "training sample"
        return "ok"

    before = file_mode()
    print("file before:", format(before, "03o"))
    try:
        for mode, expected in [
            (0o700, ("ok", "ok")),
            (0o400, ("ok", "denied")),
            (0o100, ("denied", "ok")),
        ]:
            # Only the new training directory is changed.
            parent.chmod(mode)
            actual = (list_names(), read_known_file())
            print(f"{mode:03o}: list={actual[0]}, open={actual[1]}")
            assert actual == expected, (mode, actual)
    finally:
        # Restore the training directory before temporary cleanup.
        parent.chmod(0o700)

    after = file_mode()
    assert before == after == 0o600
    assert sample.read_text(encoding="utf-8") == "training sample"
    print("file after:", format(after, "03o"))</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اقرأ الفرق بين استعراض الأسماء وفتح الملف</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><bdi dir="ltr"><code>700: list=ok, open=ok</code></bdi> — المالك يستطيع استعراض الأسماء وفتح الملف المعروف.</li>
        <li><bdi dir="ltr"><code>400: list=ok, open=denied</code></bdi> — يمكن قراءة الاسم، ولكن المجلد يمنع عبور المسار، فيفشل الفتح رغم وضع الملف 600.</li>
        <li><bdi dir="ltr"><code>100: list=denied, open=ok</code></bdi> — ممنوع استعراض الأسماء، لكن الاسم المعروف للملف المملوك قابل للفتح.</li>
      </ul>
      <p class="mt-2 leading-7">نتوقع وضع 600 للملف قبل الفحص وبعده؛ نعيد وضع المجلد أولًا حتى نستطيع فحص الملف. لا تعني قراءة الأسماء مع 400 إمكانية قراءة metadata لكل مدخل. ولا تعني 100 حماية محتوى ملف معروف الاسم. إذا ظهرت قيم مختلفة، سجّلها ولا توسّع الإذن أو تشغّل root للحصول على المتوقع.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> عند ظهور Permission denied، تأكد من هوية عملية الخدمة وافحص كل جزء من المسار مثل <code dir="ltr">namei -l</code> قبل تغيير أي إذن. اختبر فتحًا جديدًا لملف تدريب تحت هوية الخدمة المأذونة، لا تفترض أن نجاح حسابك يثبت نجاحها. المختبر يستخدم حسابًا عاديًا مالكًا للملف ونظام Linux يدعم صلاحيات POSIX؛ لا يفحص ACL أو الصلاحيات الخاصة أو ملفات سبق فتحها أو سياسة مضيف الإنتاج. <a href="https://man7.org/linux/man-pages/man7/path_resolution.7.html" class="underline">مرجع Linux لعبور المسار</a> · <a href="https://man7.org/linux/man-pages/man2/open.2.html" class="underline">مرجع أخطاء فتح الملف</a>.</p>
    <!-- reader-example-return:linux-parent-traversal-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="linux-working-directory-proof">
    <h4 id="linux-working-directory-proof" class="text-lg font-black">مختبر: نفس السكربت، ليش قرأ إعدادًا من مجلد ثاني؟</h4>
    <p class="mt-2 leading-7">التطبيق الذي يعمل من الطرفية قد يفشل عند تشغيله كخدمة أو يقرأ ملفًا آخر يحمل نفس الاسم. تشغيل السكربت بمسار مطلق لا يعني أن المسار النسبي للملفات داخله يبدأ من مجلد السكربت. المسار النسبي يُحل من مجلد العمل الحالي للعملية.</p>
    <p class="mt-2 leading-7">ننشئ ثلاثة مجلدات تدريبية: app يحتوي السكربت والملف المقصود، launcher يحتوي ملفًا اصطناعيًا آخر بالاسم نفسه، وempty لا يحتويه. نشغّل نفس السكربت بكل الحالات، ومجلد العمل هو المتغيّر الوحيد. في هذه العينة نختار ملفًا ملازمًا للسكربت، لذلك نحدد مساره باستخدام <bdi dir="ltr"><code>Path(__file__).resolve().parent</code></bdi> بدل المسار النسبي. ليس هذا الاختيار قاعدة لكل إعداد في الإنتاج.</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>working_directory_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python working_directory_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+ مع Bash وcat في بيئة Linux). يجهّز مجلدًا مؤقتًا مستقلًا وملفات جديدة فقط، ويزيلها عند انتهاء التجربة. لا يقرأ .env أو إعدادات حقيقية ولا يتصل بخادم. ونقارن أيضًا سكربت تحقق صارمًا لهذه العينة: عند قراءة الملف الخاطئ أو الغائب، يخرج برمز غير صفري. ماذا يحدث لو مررنا مخرجات التحقق إلى أمر آخر مثل cat؟ وفي جزء مستقل، نفس القارئ ضمن دالة Bash مع <bdi dir="ltr"><code>set -e</code></bdi>: توقّع هل يوقف الخطأ الدالة إذا استدعيناها مباشرة، أو جعلناها شرط if.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · working_directory_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مجلد العمل">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess
import sys
from shutil import which

bash = which("bash")
cat = which("cat")
if not bash or not cat:
    raise SystemExit("NOT RUN: Bash or cat unavailable")

with TemporaryDirectory(prefix="cwd-training-") as folder:
    root = Path(folder)
    app = root / "app"
    launcher = root / "launcher"
    empty = root / "empty"
    for directory in (app, launcher, empty):
        directory.mkdir()
    (app / "training-config.txt").write_text("APP-TRAINING", encoding="utf-8")
    (launcher / "training-config.txt").write_text("OTHER-TRAINING", encoding="utf-8")

    script = app / "read_config.py"
    script.write_text('''
from pathlib import Path

def read(path):
    try:
        return path.read_text(encoding="utf-8")
    except FileNotFoundError:
        return "MISSING"

relative = Path("training-config.txt")
anchored = Path(__file__).resolve().parent / "training-config.txt"
print("relative=" + read(relative))
print("anchored=" + read(anchored))
''', encoding="utf-8")

    for directory, expected in [
        (app, ["relative=APP-TRAINING", "anchored=APP-TRAINING"]),
        (launcher, ["relative=OTHER-TRAINING", "anchored=APP-TRAINING"]),
        (empty, ["relative=MISSING", "anchored=APP-TRAINING"]),
    ]:
        result = subprocess.run(
            [sys.executable, "-I", str(script.resolve())],
            cwd=directory, capture_output=True, text=True, check=True,
            timeout=10,
        )
        actual = result.stdout.strip().splitlines()
        print(directory.name, *actual)
        assert actual == expected, (directory.name, actual)
        assert not result.stderr
    # A separate strict reader for these synthetic config files only.
    strict = app / "strict_config.py"
    strict.write_text('''
from pathlib import Path
import sys

try:
    value = Path("training-config.txt").read_text(encoding="utf-8")
except FileNotFoundError:
    print("CONFIG_MISSING")
    sys.exit(8)
if value != "APP-TRAINING":
    print("CONFIG_WRONG")
    sys.exit(7)
print("CONFIG_OK")
''', encoding="utf-8")

    # Preserve both aggregate status and PIPESTATUS in the same assignment
    # immediately after the pipe. Any next shell command can change them.
    pipeline = '''
if [ "$3" = on ]; then set -o pipefail; else set +o pipefail; fi
"$1" -I "$2" | "$4"
statuses=("$?" "\${PIPESTATUS[@]}")
echo "pipeline=\${statuses[0]} reader=\${statuses[1]} sink=\${statuses[2]}"
exit "\${statuses[0]}"
'''
    for directory, message, reader_status in [
        (app, "CONFIG_OK", 0),
        (launcher, "CONFIG_WRONG", 7),
        (empty, "CONFIG_MISSING", 8),
    ]:
        for mode in ("off", "on"):
            observed = subprocess.run(
                [bash, "--noprofile", "--norc", "-c", pipeline,
                 "training", sys.executable, str(strict), mode, cat],
                cwd=directory, env={"LANG": "C"}, capture_output=True,
                text=True, timeout=10, check=False,
            )
            aggregate = reader_status if mode == "on" else 0
            expected = [message, f"pipeline={aggregate} reader={reader_status} sink=0"]
            actual = observed.stdout.strip().splitlines()
            assert observed.returncode == aggregate, (directory.name, mode, observed.returncode)
            assert actual == expected and not observed.stderr, (directory.name, mode, actual)
            print(directory.name, mode, *actual)

    # Separate readiness gate: same strict reader, no pipeline.
    # The echo markers are synthetic; they do not start any service.
    unchecked = '''
set -e
check_config() {
    "$1" -I "$2"
    echo STEP_READY
}
'''
    checked = '''
set -e
check_config() {
    "$1" -I "$2" || return "$?"
    echo STEP_READY
}
'''
    direct = unchecked + '''
check_config "$1" "$2"
echo OUTER_READY
'''
    conditional = '''
if check_config "$1" "$2"; then
    echo OUTER_READY
else
    code=$?
    echo "OUTER_BLOCKED=$code"
    exit "$code"
fi
'''
    for directory, message, status in [
        (app, "CONFIG_OK", 0),
        (launcher, "CONFIG_WRONG", 7),
        (empty, "CONFIG_MISSING", 8),
    ]:
        for mode, shell_source in [
            ("direct", direct),
            ("conditional", unchecked + conditional),
            ("checked", checked + conditional),
        ]:
            observed = subprocess.run(
                [bash, "--noprofile", "--norc", "-c", shell_source,
                 "training", sys.executable, str(strict)],
                cwd=directory, env={"LANG": "C"}, capture_output=True,
                text=True, timeout=10, check=False,
            )
            # Independent expectations for this fixed set of shell cases.
            if status == 0 or mode == "conditional":
                expected_lines = [message, "STEP_READY", "OUTER_READY"]
                expected_status = 0
            elif mode == "direct":
                expected_lines = [message]
                expected_status = status
            else:
                expected_lines = [message, "OUTER_BLOCKED=" + str(status)]
                expected_status = status
            actual = observed.stdout.strip().splitlines()
            assert observed.returncode == expected_status, (
                "gate", directory.name, mode, observed.returncode)
            assert actual == expected_lines and not observed.stderr, (
                "gate", directory.name, mode, actual)
            print(directory.name, mode, *actual,
                  "exit=" + str(observed.returncode))</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الملفات التي قُرئت</summary>
      <ol class="mt-3 grid gap-2 sm:grid-cols-3 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">app</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">relative=APP-TRAINING
anchored=APP-TRAINING</pre><p>الطريقتان تقرآن الملف المقصود.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">launcher</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">relative=OTHER-TRAINING
anchored=APP-TRAINING</pre><p>القراءة نجحت لكن الملف النسبي ليس المقصود.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">empty</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">relative=MISSING
anchored=APP-TRAINING</pre><p>المسار النسبي مفقود، والملف الملازم ما زال قابلاً للقراءة.</p></li>
      </ol>
      <p class="mt-3 leading-7">رمز خروج العملية وحده لا يثبت هوية الملف؛ العينة ترجع MISSING عن قصد لتمييز الحالة، لا لتشغيل تطبيق حقيقي بإعداد ناقص. في الإنتاج لا تجعل الإعداد المطلوب المفقود يتحول إلى إعداد افتراضي مجهول دون سياسة متفق عليها.</p>
      <p class="mt-2 leading-7"><strong>تجربة Pipeline مستقلة على نفس المجلدات:</strong> القارئ الصارم يطبع CONFIG_OK ويخرج 0 في app، وCONFIG_WRONG مع 7 في launcher، وCONFIG_MISSING مع 8 في empty. القيم والأرقام اتفاق تدريبي لهذا السكربت وليست رموز Linux عامة. عندما يمرّ الإخراج إلى cat ينجح الأخير (0) في الحالات الثلاث. دون <bdi dir="ltr"><code>pipefail</code></bdi> يكون رمز خروج الخط كله صفرًا حتى في حالتي الخطأ. مع <bdi dir="ltr"><code>set -o pipefail</code></bdi> يبقى الصفر في app، لكن الفشل يرجع 7 أو 8 في الحالات الأخرى. نقرأ <bdi dir="ltr"><code>PIPESTATUS</code></bdi> ورمز الخط في نفس الإسناد مباشرة بعدها، قبل أمر آخر قد يغيّرهما. لو بدا الملف خاطئًا وتم تسجيل رسالته بنجاح، لا يعتبر ذلك تشغيلًا صحيحًا. هذه دلالات Bash في عينة محلية، لا وصفًا لكل shell أو إثباتًا بأن pipefail يصحّح الملف.</p>
      <p class="mt-2 leading-7"><strong>شرط if قد يخفي الخطأ داخل الدالة:</strong> مع Bash و<code dir="ltr">set -e</code>، الاستدعاء المباشر لـ check_config في launcher أو empty يتوقف عند القارئ الصارم بعد CONFIG_WRONG أو CONFIG_MISSING ويخرج 7 أو 8 بلا STEP_READY. لكن حين نستدعي الدالة نفسها كشرط if، يُتجاهل أثر errexit داخل جسم الدالة في هذا السياق؛ يستمر echo الأخير بنجاح، فتظهر STEP_READY ثم OUTER_READY ويكون رمز الخروج صفرًا رغم إخفاق القارئ. نجاح الدالة هنا خطأ مقصود للتشخيص.</p>
      <p class="mt-2 leading-7"><strong>انقل النتيجة صراحةً:</strong> اجعل الأمر الإلزامي في الدالة يتبعه <bdi dir="ltr"><code>|| return "$?"</code></bdi> قبل إعلان الجاهزية. عند الفشل يخرج جسم الدالة فورًا بالرمز 7 أو 8، ويطبع فرع else فقط OUTER_BLOCKED بنفس الرمز ثم يرجعه للمستدعي. في app الصحيحة تظهر علامتا الجاهزية والرمز صفر في المسارات الثلاثة. هذه تسع عمليات Bash متسلسلة محلية على نفس الملفات؛ العلامات نصوص تدريبية وليست بدء خدمة. لا تعتمد على set -e وحده ولا تضف || true لفحص إلزامي.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/LINUX_RUNTIME_NOTES.md</code></bdi> دوّن من أين تبدأ عملية التشغيل، والمسار المقصود لملفات الإعداد، ومن يملكها، دون عرض قيم حساسة. إن كان تشغيل التحقق يمرّر المخرجات عبر Pipeline، سجّل حالة كل أمر والرمز الكلي، ولا تعتمد على نجاح أمر تسجيل الخرج وحده. إذا استُدعيت دالة التحقق داخل if، افحص هل توقفت قبل إعلان الجاهزية وأعادت رمز الخطأ الأصلي، لا هل نفّذ echo الأخير بنجاح. إذا كان الملف إعدادًا خارجيًا للخدمة، استخدم مسارًا صريحًا موثقًا وفق نشر المشروع، لا تنسخه إلى مجلد الكود لمجرد حل الخطأ. هذه تجربة عمليات Python محلية لا تختبر systemd أو Docker أو نشرًا حقيقيًا أو صلاحيات حساب آخر.</p>
    <!-- reader-example-return:linux-working-directory-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="linux-resolved-path-proof">
    <h4 id="linux-resolved-path-proof" class="text-lg font-black">مختبر: اسم المسار داخل المشروع، بس وين يشير الرابط الرمزي؟</h4>
    <p class="mt-2 leading-7">قبل تعديل ملف إعداد أو اقتراح صلاحيات لمجلد، افحص الموقع الذي يشير له المسار فعلًا. الرابط الرمزي <bdi dir="ltr">(symlink)</bdi> يشبه سهمًا إلى مسار آخر. وجود اسم الرابط داخل مجلد المشروع لا يعني أن هدفه هناك. وحتى اسم مجلد مجاور مثل <bdi dir="ltr"><code>project-copy</code></bdi> يبدأ نصيًا بـ <bdi dir="ltr"><code>project</code></bdi> لكنهما مجلدان مختلفان.</p>
    <p class="mt-2 leading-7">في هذه التجربة على Linux نقارن فحص بداية النص مع موقع المسار بعد حل المقاطع النسبية والروابط. ننشئ مجلدين وملفين اصطناعيين وروابط جديدة فقط داخل مجلد مؤقت. انسخ الكود إلى <bdi dir="ltr"><code>path_identity.py</code></bdi> وشغله بـ <bdi dir="ltr"><code>python path_identity.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+، بيئة تدريب Linux تدعم الروابط الرمزية). لا يستخدم ملفات حقيقية أو sudo أو chmod أو اتصالًا بالخادم.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · path_identity.py · temporary fixture</span><button class="copy-btn" type="button" aria-label="نسخ مختبر هوية المسار الفعلي">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from pathlib import Path
from tempfile import TemporaryDirectory

def inspect(path, project):
    textual = str(path).startswith(str(project))
    try:
        actual = path.resolve(strict=True)
    except OSError:
        return textual, "unknown"
    location = "inside" if actual.is_relative_to(project) else "outside"
    return textual, location

with TemporaryDirectory(prefix="path-demo-") as folder:
    root = Path(folder).resolve()
    project = root / "project"
    neighbor = root / "project-copy"
    project.mkdir()
    neighbor.mkdir()
    local = project / "training.txt"
    other = neighbor / "training.txt"
    local.write_text("LOCAL", encoding="utf-8")
    other.write_text("NEIGHBOR", encoding="utf-8")
    (project / "inside-link").symlink_to(local)
    (project / "outside-link").symlink_to(other)
    (project / "broken-link").symlink_to(root / "missing")

    cases = [
        ("regular", local, (True, "inside")),
        ("sibling-prefix", other, (True, "outside")),
        ("parent-segment", project / ".." / neighbor.name / other.name,
         (True, "outside")),
        ("inside-link", project / "inside-link", (True, "inside")),
        ("outside-link", project / "outside-link", (True, "outside")),
        ("broken-link", project / "broken-link", (True, "unknown")),
    ]
    for label, path, expected in cases:
        result = inspect(path, project)
        print(label, "prefix=" + str(result[0]), "location=" + result[1])
        assert result == expected, (label, result, expected)
    print("Path identity only; access permissions NOT TESTED")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف أين يشير كل مسار</summary>
      <p class="mt-2 leading-7">في الحالات الست، النتيجة <bdi dir="ltr">prefix=True</bdi>، لكن الموقع المحلول مختلف:</p>
      <ul class="mt-3 grid gap-2 text-sm leading-7 sm:grid-cols-2">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ملف عادي:</strong> داخل المجلد (<bdi dir="ltr">inside</bdi>).</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>مجلد مجاور:</strong> خارج المجلد (<bdi dir="ltr">outside</bdi>) حتى لو اسمه يبدأ بنفس النص.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>مقطع الأب:</strong> بعد حل <bdi dir="ltr"><code>..</code></bdi> الموقع خارج المجلد (<bdi dir="ltr">outside</bdi>).</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>رابط هدفه داخلي:</strong> <bdi dir="ltr">inside</bdi>؛ الموقع داخل المجلد.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>رابط هدفه مجاور:</strong> <bdi dir="ltr">outside</bdi>؛ لا تغيّر صلاحياته باعتباره ملفًا داخل المشروع.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>رابط مكسور:</strong> <bdi dir="ltr">unknown</bdi>؛ لم نتحقق من وجود الهدف، لا نفترض أنه صالح.</li>
      </ul>
      <p class="mt-3 leading-7">هذا تشخيص للهوية في بنية ثابتة أنت أنشأتها، وليس sandbox أو حاجز صلاحيات. <bdi dir="ltr">inside</bdi> لا يثبت إذن القراءة أو الكتابة. ولو تغيّر الرابط أو المجلد بعد الفحص وقبل الفتح، قد يتغيّر الهدف؛ لا تستخدم هذا المقطع كحماية أمنية لمسارات يدخلها مستخدمون في تطبيق منشور.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/LINUX_RUNTIME_NOTES.md</code></bdi> سجّل المسار المتوقع وموقعه المراجَع بطريقة آمنة وهوية العملية التي تحتاجه. إذا اتضح أنه خارج النطاق أو أن هوية الهدف غير مؤكدة، توقف عن أي تغيير واطلب مراجعة صاحب البيئة. المثال لا يقرأ محتويات الهدف أثناء الفحص ولا يختبر صلاحية حساب الخدمة أو mount namespaces أو تغييرات متزامنة. <a href="#linux-working-directory-proof" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لمختبر مجلد العمل</a>.</p>
    <!-- reader-example-return:linux-resolved-path-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="linux-open-config-proof">
    <h4 id="linux-open-config-proof" class="text-lg font-black">مختبر Linux: الملف على القرص صار جديد، ليش العملية لسه معها القيمة القديمة؟</h4>
    <p class="mt-2 leading-7">تأكدنا من موقع المسار، لكن فتح الملف الآن ليس نفس القراءة من ملف فتحته عملية سابقًا. على Linux، قد يشير الاسم إلى ملف جديد بعد الاستبدال بينما وصف الملف المفتوح <bdi dir="ltr">(file descriptor)</bdi> ما زال يشير إلى الملف القديم. وحتى لو قرأ الوصف المفتوح قيمة جديدة بعد كتابة مباشرة في نفس الملف، فالعملية التي حمّلت القيمة في ذاكرتها سابقًا لن تتغير تلقائيًا. حتى إزالة اسم الملف لا تعني أن الوصف المفتوح توقف عن القراءة؛ نختبر غياب الاسم ثم إعادة إنشائه في مجلد مؤقت مستقل.</p>
    <p class="mt-2 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>open_config_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python open_config_lab.py</code></bdi> (Linux، Python 3.11+ دون <code dir="ltr">-O</code>). نستخدم قيمًا تدريبية <bdi dir="ltr">REV-A</bdi> و<bdi dir="ltr">REV-B</bdi>، ثم <bdi dir="ltr">REV-C</bdi> في حالة إعادة إنشاء الاسم؛ كل حالة في مجلد مؤقت جديد. نقيس هوية الملف بواسطة زوج رقم الجهاز ورقم <bdi dir="ltr">inode</bdi> ونقارن القراءة الجديدة، والملف المفتوح، والقيمة المحمّلة سابقًا. لا نطبع أو نقرأ إعدادات حقيقية، ولا نتصل بخدمة أو نعيد تشغيلها.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · open_config_lab.py · temporary fixture</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ملف الإعداد المفتوح">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from pathlib import Path
from tempfile import TemporaryDirectory
import os
import sys

if not sys.platform.startswith("linux"):
    raise SystemExit("NOT RUN: use a Linux training environment")

def identity(stat):
    return (stat.st_dev, stat.st_ino)

def exercise(mode, expected):
    with TemporaryDirectory(prefix="opened-config-") as directory:
        root = Path(directory)
        path = root / "training-config.txt"
        staged = root / "training-next.txt"
        path.write_bytes(b"REV-A")
        staged.write_bytes(b"REV-B")
        # Unbuffered binary file, seek again before the second read.
        with path.open("rb", buffering=0) as held:
            loaded = held.read().decode("ascii")
            initial = identity(os.fstat(held.fileno()))
            assert loaded == "REV-A"
            assert initial == identity(path.stat())
            if mode == "replace":
                os.replace(staged, path)
            else:
                path.write_bytes(staged.read_bytes())

            held.seek(0)
            held_now = held.read().decode("ascii")
            fresh = path.read_bytes().decode("ascii")
            same = identity(os.fstat(held.fileno())) == identity(path.stat())
            observed = (same, held_now, fresh, loaded)
            assert observed == expected, (mode, observed)
            print(f"{mode}: same-file={same} opened={held_now} "
                  f"new-open={fresh} loaded={loaded}")
        assert path.read_bytes() == b"REV-B"

exercise("replace", (False, "REV-A", "REV-B", "REV-A"))
exercise("in-place", (True, "REV-B", "REV-B", "REV-A"))

# A third, independent fixture: remove only this temporary name.
with TemporaryDirectory(prefix="unlinked-config-") as directory:
    path = Path(directory) / "training-config.txt"
    path.write_bytes(b"REV-A")
    with path.open("rb", buffering=0) as held:
        initial = identity(os.fstat(held.fileno()))
        assert os.fstat(held.fileno()).st_nlink == 1
        path.unlink()
        try:
            path.read_bytes()
        except FileNotFoundError:
            fresh_missing = True
        else:
            fresh_missing = False
        old_links = os.fstat(held.fileno()).st_nlink
        held.seek(0)
        old_value = held.read()
        assert fresh_missing and old_links == 0
        assert old_value == b"REV-A"
        assert identity(os.fstat(held.fileno())) == initial
        print("unlinked: name=MISSING held=REV-A links=0")

        path.write_bytes(b"REV-C")
        held.seek(0)
        old_value = held.read()
        fresh = path.read_bytes()
        same = identity(os.fstat(held.fileno())) == identity(path.stat())
        assert not same and old_value == b"REV-A" and fresh == b"REV-C"
        assert os.fstat(held.fileno()).st_nlink == 0
        assert path.stat().st_nlink == 1
        print("recreated: same-file=False held=REV-A new-open=REV-C")
    assert held.closed and path.read_bytes() == b"REV-C"
    print("Closed old descriptor; new file still REV-C")
print("Sequential local files only; live service reload NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن القراءات الثلاث بعد كل تغيير</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>استبدال اسم المسار بملف جديد</strong><p><bdi dir="ltr"><code>same-file=False</code></bdi>. الفتح الجديد يقرأ <bdi dir="ltr">REV-B</bdi>، بينما الوصف المفتوح سابقًا يقرأ <bdi dir="ltr">REV-A</bdi> حتى بعد الرجوع لأول الملف. القيمة المحمّلة سابقًا تبقى A.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>كتابة مباشرة على نفس الملف</strong><p><bdi dir="ltr"><code>same-file=True</code></bdi>. الفتح الجديد والوصف المفتوح سابقًا يقرآن B بعد انتهاء الكتابة، لكن القيمة المحمّلة سابقًا تبقى A أيضًا.</p></div>
      </div>
      <div class="mt-2 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7"><strong>إزالة اسم الملف المؤقت ثم إنشاء اسم مماثل</strong><p>بعد إزالة الاسم، الفتح الجديد يرفع FileNotFoundError، لكن الوصف المفتوح يقرأ REV-A وعدد الروابط الصلبة للملف القديم يساوي صفرًا. بعد إنشاء الاسم نفسه بـREV-C، هوية الملف الجديد مختلفة، والوصف القديم لا يزال يقرأ A. إغلاق الوصف القديم لا يزيل الملف الجديد. لم نقس مساحة القرص أو توقيت تحرير الموارد، ولا نفترض أن هذه العينة تختبر تدوير سجلات أو حذف ملفات خدمات.</p></div>
      <p class="mt-2 leading-7">الحالات الثلاث متتالية دون قارئ أو كاتب متزامن. تجربة الكتابة المباشرة للمقارنة فقط، ليست نصيحة لتغيير إعدادات خدمة تعمل أو إثباتًا لأمان الكتابة عند توقف العملية أو انقطاع الطاقة.</p>
    </details>
    <p class="mt-2 leading-7"><strong>غيّر شرطًا واحدًا:</strong> بدّل <bdi dir="ltr"><code>os.replace(staged, path)</code></bdi> بكتابة بايتات الملف الجديد إلى المسار الحالي. تختلف هوية الملف والقراءة من الوصف المفتوح ويفشل اختبار حالة الاستبدال. أعده وبدّل قراءة الوصف المفتوح بقراءة المسار من جديد؛ يفشل نفس الفحص لأنك قست مصدرًا آخر.</p>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/LINUX_RUNTIME_NOTES.md</code></bdi> دوّن نسخة الملف التي قُرئت من القرص، وما تعرفه عن طريقة تحميل إعدادات الخدمة وتحديثها. على بيئة اختبار مأذونة استخدم إجراء التحديث الموثق لخدمتك، وافحص أثر القيمة غير الحساسة أو معرّف النسخة من العملية نفسها قبل وبعده. لو لم تستطع قياسها من الخدمة سجّلها غير متحققة. هذا مختبر ملفات Linux متتالية فقط؛ لا يثبت إعادة تحميل تطبيق أو systemd أو Docker أو صلاحيات حساب آخر أو سلامة الاستبدال عند الأعطال.</p>
    <a href="#linux-resolved-path-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">راجع فحص هوية المسار قبل تعديل أي ملف</a>
    <!-- reader-example-return:linux-open-config-proof -->
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. إعدادات التطبيق والأسرار</h3>
    <p class="leading-8 text-[var(--text-muted)]">مفتاح Django وبيانات PostgreSQL وJWT أسرار تخص البيئة، وليست جزءًا من Git أو Docker image أو سجل الأوامر. في التطوير استخدم ملفًا محليًا مستثنى من Git وملف <code>.env.example</code> لقيم وصفية. في الاستضافة خزّن القيم في مدير أسرار المنصة بصلاحية أقل حساب يحتاجها التطبيق. لا تطبع السر في السجلات ولا ترسله إلى Issue. صلاحية الملف تحد من قراءته على القرص لكنها لا تخفيه عن العملية التي تقرأه أو مدير النظام، ولا تحمي النسخ الاحتياطية والسجلات تلقائيًا.</p>
    <p class="leading-7 text-[var(--text-muted)]">إذا احتاج مشروعك رفع ملفات، افصل التخزين الدائم عن مجلد الكود. لا تجعل التطبيق يكتب إلى كل مسارات النظام. قد توفر المنصة المُدارة تخزينًا خارجيًا؛ تحقق من سياستها بدل الاعتماد على قرص مؤقت.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="linux-process-env-proof">
    <h4 id="linux-process-env-proof" class="text-lg font-black">مختبر Linux: إعداد التشغيل تغيّر، هل وصل للعمّال الموجودين؟</h4>
    <p class="mt-2 leading-7">لو غيّرت إعدادًا عند مشغّل التطبيق، لا تفترض أن كل عملية كانت تعمل قبله حصلت تلقائيًا على القيمة الجديدة. العملية الجديدة تُنشأ ببيئة تشغيل معينة، ويمكنها تغيير بيئتها الخاصة؛ تعديل قاموس إعدادات المشغّل بعد بدء عملية لا يُعيد حقن قيمها. هذا مختلف عن ملف إعداد على القرص، الذي قد يعيد التطبيق قراءته إذا صُمم لذلك.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>linux_env_snapshot.py</code></bdi> وشغّل <code dir="ltr">python linux_env_snapshot.py</code> باستخدام Python 3.11+ على Linux (دون <code dir="ltr">-O</code>). المشغّل يمرر قاموسًا اصطناعيًا فيه مفتاح واحد، وليس نسخة من البيئة الحقيقية. نبدأ عملية A تنتظر مدخلًا من البرنامج، ثم نغيّر القاموس إلى B ونبدأ أخرى ونسمح للأولى أن تقرأ قيمتها. لا نستخدم sleep للتنبؤ بالترتيب؛ القراءة لا تحصل قبل أن نبعث المدخل عبر pipe. في جزء ثانٍ يبدأ عامل قديم عملية فرعية بعد تغيير إعداد المشغّل، مرةً بوراثة بيئته ومرةً بإعداد تدريبي صريح. لا نطبع متغيرات جهازك أو نعدّل خدمة أو نقرأ ملف .env.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · linux_env_snapshot.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر بيئة العملية">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
import subprocess
import sys

if not sys.platform.startswith("linux"):
    raise SystemExit("NOT RUN: use a Linux training environment")

# Only this synthetic key is supplied/read, never the real environment.
KEY = "LAB_REVISION"
worker = (
    "import os, sys, json; "
    "sys.stdin.readline(); "
    "print(json.dumps(os.getenv('LAB_REVISION')))"
)
command = [sys.executable, "-I", "-c", worker]


def read_new(values):
    result = subprocess.run(
        command, env=values, input="read",
        text=True, capture_output=True, timeout=5, check=True,
    )
    assert result.stderr == ""
    return json.loads(result.stdout)


launch = {KEY: "REV-A"}
old = subprocess.Popen(
    command, env=launch, stdin=subprocess.PIPE,
    stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True,
)
try:
    # Change the launch configuration before allowing the old child to read.
    launch[KEY] = "REV-B"
    current = read_new(launch)
    out, err = old.communicate("read", timeout=5)
    assert old.returncode == 0 and err == ""
    previous = json.loads(out)
    assert (previous, current) == ("REV-A", "REV-B")
finally:
    if old.poll() is None:
        old.kill()  # Only the synthetic process created above.
        old.communicate()

launch[KEY] = ""
blank = read_new(launch)
del launch[KEY]
missing = read_new(launch)
assert blank == "" and missing is None

print("old process:", previous)
print("new process:", current)
print("explicit empty:", json.dumps(blank))
print("absent:", json.dumps(missing))

# A process launched later by an old worker still inherits that worker.
# The relay itself receives ONLY the synthetic training environment.
relay = """
import json, os, subprocess, sys

KEY = "LAB_REVISION"
requested = sys.stdin.readline().strip()
assert requested == "REV-B"
child = [sys.executable, "-I", "-c",
         "import json, os; print(json.dumps(os.getenv('LAB_REVISION')))"]

def value(command, **options):
    completed = subprocess.run(command, capture_output=True, text=True,
                               timeout=4, check=True, **options)
    assert completed.stderr == ""
    return json.loads(completed.stdout)

before = os.getenv(KEY)
inherited = value(child)
explicit = value(child, env={KEY: requested})
after = os.getenv(KEY)
print(json.dumps([before, inherited, explicit, after]))
"""
relay_config = {KEY: "REV-A"}
relay_process = subprocess.Popen(
    [sys.executable, "-I", "-c", relay], env=relay_config,
    stdin=subprocess.PIPE, stdout=subprocess.PIPE,
    stderr=subprocess.PIPE, text=True,
)
try:
    relay_config[KEY] = "REV-B"
    out, err = relay_process.communicate(relay_config[KEY], timeout=10)
    assert relay_process.returncode == 0 and err == ""
    values = json.loads(out)
    assert values == ["REV-A", "REV-A", "REV-B", "REV-A"], values
finally:
    if relay_process.poll() is None:
        relay_process.kill()  # Only the synthetic relay created above.
        relay_process.communicate()
direct_new = read_new(relay_config)
assert direct_new == "REV-B"
print("old relay, inherited child, explicit child, unchanged relay:", *values)
print("direct new launcher child:", direct_new)
# One more isolated process: Python's mapping and the process environment
# can diverge if code changes the latter directly through putenv/unsetenv.
mapping_probe = """
import json, os, subprocess, sys

KEY = "LAB_REVISION"
child = [sys.executable, "-I", "-c",
         "import json, os; print(json.dumps(os.getenv('LAB_REVISION')))"]

def observe(**options):
    result = subprocess.run(child, capture_output=True, text=True,
                            timeout=4, check=True, **options)
    assert result.stderr == ""
    return json.loads(result.stdout)

initial = os.getenv(KEY)
os.putenv(KEY, "REV-B")
mapped = os.getenv(KEY)
inherited = observe()
explicit = observe(env={KEY: mapped})
os.environ[KEY] = "REV-C"
aligned = [os.getenv(KEY), observe()]
os.unsetenv(KEY)
removed = [os.getenv(KEY), observe()]
del os.environ[KEY]
cleared = [os.getenv(KEY), observe()]
print(json.dumps([initial, mapped, inherited, explicit,
                  aligned, removed, cleared]))
"""
mapping = subprocess.run(
    [sys.executable, "-I", "-c", mapping_probe],
    env={KEY: "REV-A"}, text=True, capture_output=True, timeout=10, check=True,
)
assert mapping.stderr == ""
observed = json.loads(mapping.stdout)
assert observed == [
    "REV-A", "REV-A", "REV-B", "REV-A",
    ["REV-C", "REV-C"], ["REV-C", None], [None, None]
], observed
print("putenv B: mapping A, inherited B, explicit mapped A")
print("environ assignment C: mapping C, inherited C")
print("unsetenv: mapping C, inherited null")
print("del environ: mapping null, inherited null")
print("Local Python processes only; service reload NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">أي قيمة قرأتها كل عملية؟</summary>
      <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="نتائج بيئة العملية المتوقعة">old process: REV-A
new process: REV-B
explicit empty: ""
absent: null
old relay, inherited child, explicit child, unchanged relay: REV-A REV-A REV-B REV-A
direct new launcher child: REV-B
putenv B: mapping A, inherited B, explicit mapped A
environ assignment C: mapping C, inherited C
unsetenv: mapping C, inherited null
del environ: mapping null, inherited null
Local Python processes only; service reload NOT RUN</pre>
      <p class="mt-2 leading-7">حتى لو قرأت العملية القديمة بعد بدء الجديدة، تبقى القيمة A في هذه التجربة. في العملية الثالثة المفتاح موجود بقيمة نصية فارغة؛ في الرابعة المفتاح غير موجود و Python تعيد None، ممثلة بـ JSON null. لا تعتبر الفراغ نجاحًا لمجرد وجود المفتاح، ولا تدمج الحالتين في التقرير إذا كانت متطلبات مشروعك تفرّق بينهما.</p>
      <p class="mt-2 leading-7"><strong>عملية جديدة لا تعني إعدادًا جديدًا:</strong> العامل القديم A يبدأ طفلاً جديدًا بعد أن غيّر المشغّل إعداده إلى B. الطفل الذي يرث بيئة العامل يقرأ REV-A فعليًا. الطفل الثاني يحصل فقط على المفتاح التدريبي B عبر <bdi dir="ltr"><code>env</code></bdi> صريح؛ يقرأ REV-B، بينما العامل نفسه يبقى A. طفل المشغّل الجديد يقرأ B أيضًا. افحص مصدر بيئة كل عملية وقيمتها المقاسة بدل الاستدلال من كونها جديدة فقط. لا تستبدل بيئة تطبيق حقيقي بقاموس مفتاح واحد؛ هنا عامل وطفلان مصطنعان دون أسرار.</p>
      <p class="mt-2 leading-7"><strong>حتى داخل العملية نفسها، مصدر القراءة مهم:</strong> في عملية تدريبية جديدة نبدأ بـ A ونستدعي <bdi dir="ltr"><code>os.putenv(KEY, "REV-B")</code></bdi> مباشرة. في Python 3.12 على Linux، <code dir="ltr">os.getenv</code> يقرأ قاموس Python <code dir="ltr">os.environ</code> الذي بقي A، لكن الطفل الذي يرث البيئة الفعلية يقرأ B. طفل بتهيئة صريحة مأخوذة من القاموس يقرأ A. تعيين <code dir="ltr">os.environ[KEY] = "REV-C"</code> يجعل القاموس والوراثة C معًا. استدعاء <code dir="ltr">os.unsetenv(KEY)</code> يزيل المفتاح من البيئة الفعلية، فيقرأ الطفل null مع بقاء C في القاموس. حذف المفتاح من القاموس يجعل الاثنين null. فحصنا هذه القيم فعليًا في عمليات محلية ببيئة اصطناعية ذات مفتاح واحد، لا نطبع بيئة جهازك ولا نغيّرها. لا تعمّم تفاصيل القاموس على لغات أو إصدارات أخرى، ولا تستعمل putenv لإدارة إعدادات كل عامل في نظام حي. لو كانت مكتبة تغيّر بيئة العملية مباشرة، افحص المصدر الفعلي الذي يستعمله التطبيق أو الطفل بدل الاعتماد على قراءة واحدة.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/LINUX_RUNTIME_NOTES.md</code></bdi> سجّل إصدار الإعداد غير السري المتوقع، وهوية العمليات التي تحققت منها، وطريقة إدخال الإعداد. عند تغيير إعداد نشر حقيقي، ابحث عن آلية إعادة تحميل أو استبدال عمليات موثقة ومصرّح بها، ثم تحقق من إصدار الإعداد عند كل عامل ومن رحلات التطبيق وفق خطة التشغيل. لا تطبع الأسرار ولا تفترض أن عاملاً واحدًا محدث يعني أن البقية محدثة. لا يختبر هذا المثال systemd أو Docker أو توزيع الطلبات أو إعادة تحميل تطبيق حي. <a href="https://docs.python.org/3.12/library/subprocess.html#subprocess.run" class="underline">مرجع Python: بيئة العملية الجديدة</a> · <a href="#linux-open-config-proof" class="inline-flex min-h-[44px] items-center underline">راجع الفرق مع ملف الإعداد المفتوح</a>.</p>
    <!-- reader-example-return:linux-process-env-proof -->
  </section>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. التطبيق على مسار مشروعك</h3>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li>وثّق منصة النشر ومن يدير نظام التشغيل. إذا كانت مُدارة، سجّل «لا أُدير Linux يدويًا» واتبع تعليمات المتغيرات والسجلات لدى المزود.</li>
      <li>إذا كنت تدير خادم Linux، وثّق مستخدم الخدمة ومجلد التطبيق ومجلدات الكتابة ومن يملك صلاحية الإدارة.</li>
      <li>افحص الحالة للقراءة فقط أولًا. اختر بديل الخادم السابق: FastAPI بأمر ASGI المعتمد أو Django بخادم WSGI الإنتاجي؛ لا تعرض خادم التطوير.</li>
      <li>غيّر الصلاحيات فقط بعد التحقق من الهوية والمسار والإذن، وعلى بيئة اختبار أو بخطة رجوع واضحة. لا تنقل بيانات إنتاج إلى التدريب.</li>
      <li>وثّق السجلات والتحديث والاسترداد ومصدر الأسرار في <code>docs/LINUX_RUNTIME_NOTES.md</code>، أو سجّل سبب التجاوز ومرجع المنصة.</li>
    </ol>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">طلب مراجعة صلاحيات دون تغيير النظام</h3>
    <div class="code-container my-5" dir="ltr">
      <div class="code-header"><span class="code-lang">Prompt · تحليل فقط</span><button class="copy-btn" type="button" aria-label="نسخ طلب مراجعة Linux الآمن">نسخ الطلب</button></div>
      <pre class="code-content"><code>راجع خطة نشر تطبيقي Django أو FastAPI وملفات الإعداد المذكورة فيها.
اكتب جدولًا يوضح المستخدم والمجموعة والملفات التي تحتاج قراءة أو كتابة،
واقترح أقل صلاحيات ممكنة مع ذكر الافتراضات والمخاطر.
لا تشغّل أوامر، ولا تستخدم sudo أو chmod أو chown، ولا تطلب أو تعرض
قيم أسرار. اطلب مراجعة مسؤول الخادم قبل أي تغيير فعلي.</code></pre>
    </div>
  </div>

  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">مراجع Linux</h3>
    <p class="leading-7 text-[var(--text-muted)]">هذه صفحات Linux man-pages لأوامر قياسية؛ تفاصيل المستخدمين والمجموعات قد تختلف بين التوزيعات. راجع كذلك دليل التوزيعة ومزوّد الاستضافة.</p>
    <ul class="list-disc list-inside space-y-2 text-sm leading-7 text-[var(--text-muted)] pr-4">
      <li><a href="https://man7.org/linux/man-pages/man1/ls.1.html" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Linux man-pages: ls(1)</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/chmod.1.html" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Linux man-pages: chmod(1)</a></li>
      <li><a href="https://man7.org/linux/man-pages/man1/chown.1.html" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Linux man-pages: chown(1)</a></li>
      <li><a href="https://man7.org/linux/man-pages/man2/umask.2.html" target="_blank" rel="noopener noreferrer" class="text-[var(--accent)] underline">Linux man-pages: umask(2)</a></li>
    </ul>
  </div>
</section>
`;

export const t17Entries: TopicItem[] = [
  {
    id: 'docker-container-workflow',
    number: '50',
    slug: 'docker-container-workflow',
    title: 'Docker: بناء وتشغيل الحاويات لمشروع الطالب عند الحاجة',
    subtitle: 'جهّز صورة تشغيل قابلة لإعادة الإنتاج لـ Next.js أو خادم Python فقط عندما يتطلبها مسار التشغيل',
    category: 'architecture',
    categoryName: 'التشغيل والنشر',
    stageTag: 'مسار التشغيل · اختياري بحسب منصة النشر',
    summary: 'افهم Dockerfile وسياق البناء والصورة والحاوية، ثم طابق build وrun مع Next.js وبديل خادم Django أو FastAPI المختار. يغطي .dockerignore ومستخدم التشغيل غير الجذر وربط المنفذ على loopback والأسرار خارج الصور، ويشرح متى تكفي منصة بناء مُدارة بدل الحاويات.',
    tags: ['Docker', 'Containers', 'Dockerfile', 'Compose', 'BuildKit', 'Secrets', 'Deployment', 'Django', 'FastAPI', 'Next.js'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 0,
    promptCount: 1,
    codeSnippetCount: 9,
    checklistCount: 7,
    readingTimeMinutes: calculateReadingTime(topic50DockerHtml),
    htmlContent: topic50DockerHtml,
    goal: 'اتخاذ قرار موثق حول الحاجة إلى صورة Docker وإعداد ملفات قابلة للمراجعة للمكوّن المختار، مع مستخدم غير root وأسرار خارج الصورة؛ أو توثيق بديل النشر المُدار وسبب تجاوز الحاوية.',
    prerequisites: [
      'اختيار بديل الخادم Django أو FastAPI وأمر تشغيله الإنتاجي (الموضوعان 41 أو 42)',
      'توثيق API وإعداد قاعدة البيانات وخيارات الاتصال الآمن (المواضيع 39–43)',
      'اختيار هدف النشر وتحديد هل يبني من Git أو يطلب OCI image'
    ],
    steps: [
      '1. حدد هل تحتاج صورة Docker لتشغيل Backend أو Next.js، أم أن المنصة تدير البناء من المستودع.',
      '2. دوّن build context وملف القفل وإصدار Runtime المطابق لبنية المشروع.',
      '3. إذا اخترت صورة للخادم، اكتب Dockerfile لإطارك وأمر الإنتاج الصحيح، مع مستخدم غير root.',
      '4. أنشئ .dockerignore يستثني .env وبيئات التطوير، وأبقِ .env.example لقيم وصفية فقط.',
      '5. وثّق build وrun أو Compose التطويري مع ربط على 127.0.0.1، دون أسرار في الأوامر أو الصورة.',
      '6. استخدم مدير أسرار المنصة للتشغيل وBuildKit secret mount لأسرار البناء عند الحاجة.',
      '7. بعد المراجعة، اختبر الجاهزية في بيئة تملكها، وسجّل المتوقع والفعلي أو Not Run في docs/DOCKER_DECISION.md؛ لا تستخدم أسرار إنتاج.'
    ],
    promptRefs: [],
    outputs: ['docs/DOCKER_DECISION.md', 'backend/Dockerfile أو frontend/Dockerfile (اختياري)', '.dockerignore (اختياري)', 'compose.yaml (اختياري للتطوير متعدد الخدمات)'],
    checklist: [
      'يوضح القرار سبب استخدام Docker أو تجاوزه بحسب منصة النشر.',
      'يطابق المثال بنية Next.js أو بديل Django/FastAPI المختار ونسخة runtime وملف القفل.',
      'يميز بين build وrun وبناء الصورة ونشر الخدمة.',
      'يستثني الأسرار والبيئات المحلية من build context ولا يضع الأسرار في الصورة أو سجلات CI.',
      'يستخدم حساب تشغيل غير root ويربط منفذ التطوير على loopback.',
      'لا يفرض Compose أو PostgreSQL أو خدمة إضافية دون حاجة.',
      'يعامل الأوامر كأمثلة؛ المتعلم يختار متى ينفذها في بيئته.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 50,
  },
  {
    id: 'linux-server-operations',
    number: '51',
    slug: 'linux-server-operations',
    title: 'Linux: تشغيل آمن لخادم المشروع عند اختياره',
    subtitle: 'افحص هوية العملية والملكية وأقل صلاحية لازمة لـ Django أو FastAPI',
    category: 'architecture',
    categoryName: 'التشغيل والنشر',
    stageTag: 'مسار التشغيل · اختياري بحسب الاستضافة',
    summary: 'موضوع مستقل لمسار خادم Linux الذي يديره الطالب أو يحتاج تشخيصه. يشرح الهوية والملكية وبتات rwx وأوامر الفحص ومستخدم خدمة غير root وإعدادات الأسرار؛ ويمكن تجاوز الإدارة اليدوية عند اختيار استضافة مُدارة.',
    tags: ['Linux', 'Permissions', 'chmod', 'chown', 'umask', 'Secrets', 'Service User', 'Hosting'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 0,
    promptCount: 1,
    codeSnippetCount: 9,
    checklistCount: 7,
    readingTimeMinutes: calculateReadingTime(topic51LinuxHtml),
    htmlContent: topic51LinuxHtml,
    goal: 'إعداد ملاحظات تشغيل تتبع مسؤولية الاستضافة، وتشرح هوية العملية وصلاحيات الملفات والأسرار بأقل وصول لازم؛ أو توثيق أن المنصة تدير Linux واتباع تعليماتها.',
    prerequisites: [
      'اختيار خادم واحد Django أو FastAPI وتوثيق أمر تشغيله الإنتاجي (الموضوعان 41 أو 42)',
      'اختيار منصة النشر وتحديد من يدير نظام التشغيل',
      'تحديد ملفات الإعداد والأسرار والمجلدات التي يحتاج التطبيق قراءتها أو كتابتها'
    ],
    steps: [
      '1. إذا كانت الاستضافة مُدارة، سجّل قرار تجاوز إدارة Linux اليدوية واتبع وثائق المزود.',
      '2. إن كنت تدير Linux، وثّق حساب الخدمة ومجلد التطبيق ومجلدات الكتابة ومالكها.',
      '3. افحص الحالة بأوامر قراءة فقط قبل أي تغيير، مع مراجعة المجلدات الأب للمسار.',
      '4. اختر أضيق صلاحيات لازمة ولا تشغل عملية Backend بصلاحية root.',
      '5. استخدم مدير أسرار المنصة أو ملف إعداد مقيّد الصلاحية عند الحاجة في بيئة self-managed.',
      '6. لا تنفذ chown أو chmod على الإنتاج قبل التحقق والإذن وخطة الرجوع.',
      '7. وثّق docs/LINUX_RUNTIME_NOTES.md أو سبب التجاوز ومرجع المنصة.'
    ],
    promptRefs: [],
    outputs: ['docs/LINUX_RUNTIME_NOTES.md إذا كانت إدارة Linux ضمن المسار', 'توثيق سبب التجاوز ومرجع المنصة إذا كانت مُدارة'],
    checklist: [
      'يميّز بين وجود Linux كمضيف حاوية وبين إدارته يدويًا.',
      'يوضح owner/group/other ومعنى rwx على الملفات والمجلدات.',
      'يفحص الهوية والملكية قبل اقتراح chmod أو chown ويشترط الإذن للتغييرات الإدارية.',
      'يستخدم مستخدم خدمة غير root ومجلدات كتابة محددة.',
      'يتجنب chmod -R 777 ولا يضع الأسرار في Git أو سجل الأوامر أو السجلات.',
      'يشرح حدود صلاحية الملف ولا يقدّمها كبديل لمدير الأسرار.',
      'يتيح تجاوز أوامر Linux عند استخدام منصة مُدارة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 51,
  },
];
