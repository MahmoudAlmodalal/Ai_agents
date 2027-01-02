import { DJANGO_COMMON_STEPS, DJANGO_FEATURE_STEPS } from '@/src/lib/backendDjangoPrompts';
import { BACKEND_SEED_PROMPT_TITLE, buildBackendSeedPrompt } from '@/src/lib/backendSeedPrompt';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 41: DJANGO BACKEND & MIGRATIONS (بديل مستقل 1)
 * Sequence Position: 41
 * ========================================================================= */
export const topic41DjangoHtml = `
<section id="topic-41-django" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">المرحلة التطبيقية · تطوير الخادم الخلفي</span>
    <span class="step-pill">بديل مستقل 1 · خادم متكامل</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">Django: بناء الخادم والنماذج والتهجيرات (بديل مستقل 1)</h2>
      <div class="step-subtitle">إعداد خادم Django REST Framework، وتطبيق نماذج البيانات المشتقة من ERD، وإدارة التهجيرات الأصلية (Migrations)</div>
    </div>
  </div>

  <!-- Alternative Selection Banner -->
  <div class="callout tip my-6">
    <div class="callout-header">
      <span class="callout-icon">⚖️</span>
      <span>قرار المعمارية: بديلان مستقلان لخادم المشروع (Django أو FastAPI)</span>
    </div>
    <p class="leading-7">
      يمثل <strong>Django</strong> (الموضوع 41) و<strong>FastAPI</strong> (الموضوع 42) بديلين تقنيين مستقلين لتنفيذ خادم مشروعك.
      <strong>يختار الطالب إطار عمل واحد فقط لبناء خادم مشروعه، ولا يلزم إطلاقاً بإعادة بناء الخادم مرتين.</strong>
      إذا كان خيارك المعماري المعتمد هو Django، أكمل هذا الموضوع ثم انتقل مباشرة للمصادقة (الموضوع 43) متجاوزاً تطبيق FastAPI.
      وإذا اخترت FastAPI، يمكنك <a href="/learn/fastapi-backend" class="text-[var(--accent)] underline font-bold">الانتقال مباشرة لموضوع FastAPI (الموضوع 42)</a>.
    </p>
  </div>

  <!-- Deep Architecture Reference Callout -->
  <div class="p-5 my-6 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)]">
    <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-base">
      <span>🚀</span>
      <span>المعمارية النظيفة للباك إند: نمط الطبقات الثمانية (Django 8-Layer Architecture)</span>
    </div>
    <p class="text-sm leading-7 text-[var(--text-main)] mb-3">
      عندما تتجمع استعلامات كثيرة وقواعد عمل داخل <code>views.py</code>، يصعب اختبار القرار وحده، وهو ما نسميه <strong>الواجهات البدينة (Fat Views)</strong>. الطبقات الثمانية نمط تنظيمي للمشروع عند الحاجة، وليست شرطًا في Django أو ضمانًا لصحة الكود الذي يكتبه الوكيل. في تطبيق صغير افصل المسؤولية حين يفيد الفصل الاختبار أو يقلل التكرار.
    </p>

    <!-- Visual Layer Flow -->
    <div class="p-3 bg-[var(--bg-card-subtle)] rounded-xl font-mono text-xs sm:text-sm text-[var(--accent)] text-center mb-4 overflow-x-auto" dir="ltr">
      Models · Policies · Permissions · Selectors · Services · Views · Serializers · URLs
    </div>

    <!-- Analogy Box for Beginners -->
    <div class="p-3 mb-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs sm:text-sm leading-6 text-[var(--text-muted)]">
      <strong class="text-amber-300">💡 تشبيه المطعم لتبسيط الطبقات للمبتدئين:</strong>
      <ul class="list-disc list-inside space-y-1 mt-1 pr-2">
        <li><strong>Views (النحيفة):</strong> مثل كاشير الاستقبال؛ يستلم الطلب ويفحص الصلاحيات ويوجهه للجهة المختصة دون أن يتدخل في الطبخ.</li>
        <li><strong>Selectors (المحددات):</strong> مثل قائمة الطعام (المنيو)؛ استعلامات قراءة فقط خالية من أي تعديل (CQS Read). فصل القراءة لا يحل N+1 وحده؛ قِس أولًا.</li>
        <li><strong>Services (الخدمات):</strong> مثل المطبخ الحقيقي؛ تنسّق تغييرات قاعدة العمل (CQS Write). استخدم <code>transaction.atomic()</code> عندما يجب أن تنجح تغييرات مترابطة معًا، والقفل عندما ينافس طلب آخر على الحالة نفسها.</li>
        <li><strong>Policies (السياسات):</strong> مثل لوائح الإدارة؛ دوال بايثون نقية تجيب بـ نعم/لا على قواعد العمل (مثل: هل يحق للعميل الإلغاء؟).</li>
      </ul>
    </div>

    <section aria-label="اختيار الأداة حسب المشكلة" class="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
      <h3 class="mb-3 font-black">ابدأ بالمشكلة، لا بالطبقة</h3>
      <div class="grid gap-3 sm:grid-cols-3">
        <div class="rounded-xl bg-[var(--bg-card)] p-3"><strong>اسم فريد داخل المؤسسة</strong><p class="mt-1 text-sm leading-7">استخدم قيدًا مركبًا على المؤسسة والاسم وفق المتطلب. فحص الواجهة وحده لا يحمي من كتابتين متزامنتين.</p></div>
        <div class="rounded-xl bg-[var(--bg-card)] p-3"><strong>حجز آخر وحدة</strong><p class="mt-1 text-sm leading-7">غيّر التوفر وسجل الحجز معًا. حين يتنافس طلبان، اختبر أن واحدًا فقط ينجح؛ لا تفترض أن المعاملة وحدها تفصل بينهما.</p></div>
        <div class="rounded-xl bg-[var(--bg-card)] p-3"><strong>قائمة بطيئة</strong><p class="mt-1 text-sm leading-7">قارن عدد الاستعلامات لقائمة صغيرة وأخرى أكبر. إذا ظهر N+1، حمّل العلاقة المناسبة ثم أعد القياس.</p></div>
      </div>
      <p class="mt-3 text-sm leading-7">مراجع Django: <a href="https://docs.djangoproject.com/en/5.2/topics/db/transactions/" class="underline">المعاملات</a> و<a href="https://docs.djangoproject.com/en/5.2/topics/db/optimization/" class="underline">قياس استعلامات قاعدة البيانات</a>.</p>
    </section>

    <!-- Table of 8 Layers -->
    <div class="table-container my-4">
      <table class="data-table text-xs sm:text-sm">
        <thead>
          <tr>
            <th>الطبقة</th>
            <th>الملف</th>
            <th>المسؤولية الإلزامية</th>
            <th>ما يُمنع منعاً باتاً</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Models</strong></td>
            <td><code>models.py</code></td>
            <td>تعريف الجداول والحقول والقيود والمفاتيح الأجنبية</td>
            <td>كتابة استعلامات معقدة أو منطق عمل تجاري</td>
          </tr>
          <tr>
            <td><strong>Policies</strong></td>
            <td><code>policies.py</code></td>
            <td>دوال بايثون نقية تفصل في إمكانية الإجراء منطقياً</td>
            <td>التعامل مع كائنات HTTP Request أو الجلسات</td>
          </tr>
          <tr>
            <td><strong>Permissions</strong></td>
            <td><code>permissions.py</code></td>
            <td>فحص هوية المشغل وصلاحيات الـ HTTP وأدواره</td>
            <td>استبدال سياسات الكيانات بقواعد عامة</td>
          </tr>
          <tr>
            <td><strong>Selectors</strong></td>
            <td><code>selectors.py</code></td>
            <td>استعلامات قراءة؛ حمّل العلاقات اللازمة بحسب القياس</td>
            <td><strong>أي تعديل أو كتابة (Write) إطلاقاً</strong></td>
          </tr>
          <tr>
            <td><strong>Services</strong></td>
            <td><code>services.py</code></td>
            <td>تنسيق الكتابات وقواعد العمل؛ معاملة واحدة عند الحاجة إلى تراجع مشترك</td>
            <td>إرجاع استجابات HTTP أو التعامل مع القوالب</td>
          </tr>
          <tr>
            <td><strong>Views</strong></td>
            <td><code>views.py</code></td>
            <td>تنسيق نحيف (Thin Views) يستدعي Service أو Selector</td>
            <td>كتابة استعلامات ORM أو منطق تحويل بيانات</td>
          </tr>
          <tr>
            <td><strong>Serializers</strong></td>
            <td><code>serializers.py</code></td>
            <td>التحقق من صحة المدخلات وتمثيل البيانات للـ JSON</td>
            <td>إجراء استعلامات ثقيلة أو تعديل قاعدة البيانات</td>
          </tr>
          <tr>
            <td><strong>URLs</strong></td>
            <td><code>urls.py</code></td>
            <td>تسجيل المسارات وتوجيهها للـ Views النحيفة</td>
            <td>احتواء أي منطق برمجي تنفيذي</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Copyable Prompt 5 Box (apps/common) -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Prompt 5 · بناء البنية المشتركة والمعالجة المركزية (apps/common)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>أنت Senior Django Developer لمشروع [اسم_مشروعك]:
${DJANGO_COMMON_STEPS}</code></pre>
    </div>

    <!-- Copyable Prompt 6 Box (apps/[APP_NAME]) -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Prompt 6 · بناء تطبيق محدد بالمعمارية الطبقية الصارمة</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>أنت Senior Django Developer مكلف ببناء التطبيق [اسم_التطبيق] لمشروع [اسم_مشروعك].
${DJANGO_FEATURE_STEPS}</code></pre>
    </div>
    <p class="text-xs text-[var(--text-muted)]">
      💡 <strong>نصيحة للطالب:</strong> طبق البرومبت 5 مرة واحدة لمشروعك، ثم طبق البرومبت 6 لكل تطبيق مستقل (مثل تطبيق الكتالوج، وتطبيق الطلبات).
    </p>
  </div>

  <!-- 1. Why Django: Batteries-Included Philosophy -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. فلسفة Django المتكاملة (Batteries-Included): متى يكون الخيار الأمثل؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يتميز إطار <strong>Django</strong> بفلسفة "البطاريات المدمجة"؛ فهو يوفر منظومة عمل كاملة ومجربة في أكبر المشروعات العالمية منذ أكثر من 15 عاماً. لا تحتاج مع Django للبحث عن مكتبات خارجية للمصادقة، أو أداة مستقلة للتهجيرات، أو كتابة لوحة تحكم إدارية من الصفر:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>محرك ORM العريق:</strong> تحويل مخططات الكيانات والعلاقات إلى كائنات برمجية دون كتابة SQL يدوي، مع نظام متقدم لحماية الاستعلامات ضد ثغرات SQL Injection.</li>
      <li><strong>نظام التهجيرات الأصيل (Native Migrations):</strong> أداة تعقب آلية لفروقات النماذج ومزامنتها لحظياً مع قاعدة بيانات PostgreSQL بدقة متناهية.</li>
      <li><strong>لوحة تحكم المشرف الجاهزة (Django Admin):</strong> توليد فوري لواجهات إدارة البيانات بمجرد تسجيل النماذج، مما يمنحك أداة تحقق فورية من بيانات النظام أثناء التطوير.</li>
      <li><strong>الأمان الافتراضي الصارم:</strong> حماية مدمجة ضد هجمات CSRF و XSS و Clickjacking، ونظام تشفير قياسي لكلمات المرور.</li>
    </ul>
  </div>

  <!-- 2. Project Architecture & Modular Apps -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. معمارية المشروع وتقسيم التطبيقات (Modular Django Apps)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يقسم مشروع Django النظيف إلى مجلد إعدادات مركزي (مثل <code>config/</code>) ومجموعة تطبيقات وظيفية معزولة (Apps) تحقق مبدأ المسؤولية المفردة. في دراسة الحالة المرافقة، نقسم الخادم إلى تطبيقات واضحة:
    </p>
    <div class="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4 my-4 font-mono text-sm leading-6 text-[var(--text-main)]" dir="ltr">
backend/<br />
├── manage.py<br />
├── config/<br />
│   ├── __init__.py<br />
│   ├── settings.py          # إعدادات PostgreSQL، DRF، JWT، والمتغيرات السرية<br />
│   ├── urls.py              # مسارات API المركزية<br />
│   └── wsgi.py<br />
├── apps/<br />
│   ├── users/               # نموذج المستخدم والأدوار والصلاحيات<br />
│   ├── equipment/           # كتالوج الأجهزة والتصنيفات وحالات الصيانة<br />
│   └── loans/               # طلبات الإعارة، منطق التحقق، والمعاملات الذرية<br />
└── requirements.txt
    </div>
  </div>

  <!-- SVG Architecture Diagram: Django Flow -->
  <p class="mt-6 font-bold">مخطط معمارية خادم Django ونظام التهجيرات الأصيل <bdi dir="ltr" class="block text-sm font-normal">Django Backend Architecture</bdi></p>
  <p id="django-backend-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط معمارية Django بالحجم الكامل" aria-describedby="django-backend-diagram-scroll-help">
    <svg viewBox="0 0 800 240" width="800" height="240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Django Architecture Diagram">
      <defs>
        <marker id="arrow-django" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent, #059669)" />
        </marker>
      </defs>
      <!-- Client -->
      <rect x="20" y="80" width="130" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="85" y="115" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">العميل / الواجهة</text>
      <text x="85" y="133" text-anchor="middle" fill="var(--text-muted)" font-size="11">Next.js Client</text>

      <!-- URL Router -->
      <path d="M 150 115 L 200 115" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-django)" />
      <rect x="210" y="80" width="130" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="275" y="115" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">URLs & Views</text>
      <text x="275" y="133" text-anchor="middle" fill="var(--text-muted)" font-size="11">DRF ViewSets</text>

      <!-- Models & Services -->
      <path d="M 340 115 L 390 115" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-django)" />
      <rect x="400" y="80" width="140" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="2" />
      <text x="470" y="112" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">Django Models</text>
      <text x="470" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11">& Native ORM</text>

      <!-- Migrations Engine -->
      <rect x="400" y="170" width="140" height="50" rx="8" fill="var(--bg-card-subtle)" stroke="var(--border-color)" stroke-width="1.5" stroke-dasharray="4" />
      <text x="470" y="193" text-anchor="middle" fill="var(--text-main)" font-size="11" font-weight="bold">makemigrations</text>
      <text x="470" y="209" text-anchor="middle" fill="var(--accent)" font-size="10">migrate · سجل التطبيق</text>
      <path d="M 470 150 L 470 170" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="3" />

      <!-- PostgreSQL Database -->
      <path d="M 540 115 L 590 115" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-django)" />
      <rect x="600" y="80" width="160" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="680" y="112" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">PostgreSQL DB</text>
      <text x="680" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11">جداول ERD + العلاقات</text>

      <!-- Django Admin Tool -->
      <rect x="210" y="15" width="130" height="45" rx="8" fill="var(--bg-card-subtle)" stroke="var(--border-color)" stroke-width="1" />
      <text x="275" y="42" text-anchor="middle" fill="var(--text-muted)" font-size="11">Django Admin Dashboard</text>
      <path d="M 275 60 L 275 80" stroke="var(--border-color)" stroke-width="1.5" />
    </svg>
  </div>
  <section aria-label="شرح مخطط معمارية Django" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>الواجهة ترسل طلبًا إلى URLs وViews/DRF. تحقق من المدخلات والهوية والصلاحية أولًا حسب العقد، بدل الاعتماد على زر الواجهة.</li><li>منطق العمل يستخدم Models وORM للوصول لقاعدة PostgreSQL. قيود قاعدة البيانات ومعاملاتها مستقلة عن فحص المدخل وحده.</li><li><bdi dir="ltr">makemigrations</bdi> يولّد ملفات التهجير، و<bdi dir="ltr">migrate</bdi> يطبّقها على البيئة المحددة ويسجّل التطبيق في سجل django_migrations. راجع التغييرات واختبرها؛ المخطط لا يثبت تطبيقها.</li></ol></section>

  <!-- 3. Converting ERD to Django Models -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. تحويل مخطط ERD إلى نماذج Django Models دقيقة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تترجم كيانات <code>docs/ERD.md</code> إلى فئات ترث من <code>models.Model</code>. نحدد القيود العلائقية وفهارس الأداء والحقول النصية وخيارات النموذج. ليست كل قواعد التحقق في النموذج قيودًا تنفذها قاعدة البيانات، لذلك راجع كل طبقة واختبر الكتابة الفعلية:
    </p>

    <!-- Code Block: Django Models -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python · apps/equipment/models.py & apps/loans/models.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود نماذج Django">نسخ الكود</button>
      </div>
      <pre class="code-content"><code>import uuid
from django.db import models
from django.conf import settings

class EquipmentCategory(models.Model):
    """تصنيفات المعدات المشتقة من ERD"""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120, unique=True, verbose_name="اسم التصنيف")
    slug = models.SlugField(max_length=140, unique=True, db_index=True)
    description = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "equipment_categories"
        verbose_name_plural = "Equipment Categories"

    def __str__(self):
        return self.name

class Equipment(models.Model):
    """الأصول والمعدات القابلة للإعارة"""
    STATUS_CHOICES = [
        ('available', 'متاح'),
        ('borrowed', 'معار'),
        ('maintenance', 'تحت الصيانة'),
        ('retired', 'خارج الخدمة'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    category = models.ForeignKey(EquipmentCategory, on_delete=models.PROTECT, related_name="items")
    name = models.CharField(max_length=200, db_index=True)
    model_number = models.CharField(max_length=100)
    serial_number = models.CharField(max_length=100, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available', db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "equipments"
        indexes = [
            models.Index(fields=['status', 'category']),
        ]
        # Database-level invariant, separate from STATUS_CHOICES.
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=['available', 'borrowed', 'maintenance', 'retired']),
                name="equipment_status_valid",
            ),
        ]

    def __str__(self):
        return f"{self.name} ({self.serial_number})"
</code></pre>
    </div>
  </div>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-delete-policy-proof">
    <h4 id="django-delete-policy-proof" class="text-lg font-black">مختبر Django: هل on_delete يساوي سياسة الحذف في SQL؟</h4>
    <p class="mt-2 leading-7">في Django 5.2، <bdi dir="ltr"><code>on_delete=models.CASCADE</code></bdi> يحدد سلوك حذف العلاقات عبر ORM، وPROTECT يمنع الحذف المرتبط الذي يحميه. لا تفترض أن اختيار أحدهما ولّد نفس إجراء ON DELETE في قاعدة البيانات. إذا كان لمشروعك أكثر من كاتب، راجع الإجراء الموجود في DDL والقيود الفعلية وفحص كل مسار مسموح.</p>
    <p class="mt-2 leading-7">عينة افتراضية لا تحدد سياسة BorrowHub: ثلاث معدات A وB وC، ولكل منها مسودة واحدة؛ B لها إيصال محمي أيضًا. نتوقع أن حذف A عبر ORM يحذف المسودة، بينما حذف B عبر ORM مرفوض ويحافظ على كل الصفوف. هل حذف A مباشرة عبر SQL يعطي النتيجة نفسها؟ وهل مجرد rowcount=1 داخل المعاملة يثبت الالتزام؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>django_delete_policy_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python django_delete_policy_lab.py</code></bdi> في مجلد وبيئة تدريب منفصلة فيها Django 5.2. لا تستخدم shell مشروعك. ينشئ ثلاثة جداول مؤقتة داخل SQLite بالذاكرة فقط؛ لا تتصل بقاعدة مشروعك ولا تنفذ عليها الحذف أو تعطّل قيودها. مثال للنسخ، لا تنزيل مستقل.</p>
    <p class="mt-2 text-sm leading-7">إذا عُطلت تأكيدات Python بخيار <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف قبل الإعداد. رسالة Checks not run تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_delete_policy_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر سياسة الحذف في Django">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone Django 5.2 fixture, not manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.apps import AppConfig
from django.conf import settings
from pathlib import Path

assert django.VERSION[:2] == (5, 2), "Use Django 5.2"

class TrainingConfig(AppConfig):
    name = __name__
    label = "training"
    path = str(Path.cwd())

settings.configure(
    INSTALLED_APPS=[__name__ + ".TrainingConfig"],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()
from django.db import models, connection, transaction, IntegrityError
from django.db.models.deletion import ProtectedError

class Equipment(models.Model):
    code = models.CharField(max_length=8, primary_key=True)

    class Meta:
        app_label = "training"

class Draft(models.Model):
    equipment = models.ForeignKey(Equipment, on_delete=models.CASCADE)

    class Meta:
        app_label = "training"

class Receipt(models.Model):
    equipment = models.ForeignKey(Equipment, on_delete=models.PROTECT)

    class Meta:
        app_label = "training"

def snapshot():
    return (
        list(Equipment.objects.order_by("pk").values_list("pk", flat=True)),
        list(Draft.objects.order_by("pk").values_list("pk", "equipment_id")),
        list(Receipt.objects.order_by("pk").values_list("pk", "equipment_id")),
    )

expected = (["A", "B", "C"], [(1, "A"), (2, "B"), (3, "C")], [(1, "B")])
assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    for model in (Equipment, Draft, Receipt):
        schema.create_model(model)

try:
    for code in ("A", "B", "C"):
        Equipment.objects.create(code=code)
    for pk, code in expected[1]:
        Draft.objects.create(pk=pk, equipment_id=code)
    Receipt.objects.create(pk=1, equipment_id="B")
    assert snapshot() == expected
    with connection.cursor() as cursor:
        cursor.execute("PRAGMA foreign_keys")
        enabled = cursor.fetchone()[0]
        actions = []
        for model in (Draft, Receipt):
            table = connection.ops.quote_name(model._meta.db_table)
            cursor.execute("PRAGMA foreign_key_list(" + table + ")")
            actions.append(cursor.fetchone()[6])
    assert enabled == 1
    assert actions == ["NO ACTION", "NO ACTION"]
    print("database actions:", actions)

    # CASCADE here belongs to Django's deletion collector, not this SQL FK.
    raw_executed = False
    rejected = False
    try:
        with transaction.atomic():
            with connection.cursor() as cursor:
                cursor.execute("DELETE FROM training_equipment WHERE code = %s", ["A"])
                affected = cursor.rowcount
            intermediate = snapshot()
            assert affected == 1
            assert intermediate == (["B", "C"], expected[1], expected[2])
            raw_executed = True
            print("raw inside atomic:", intermediate)
    except IntegrityError:
        rejected = True
    assert raw_executed and rejected
    after_raw = snapshot()
    assert after_raw == expected
    print("raw commit rejected; restored:", after_raw)

    protected = False
    try:
        Equipment.objects.filter(pk="B").delete()
    except ProtectedError:
        protected = True
    assert protected
    after_protect = snapshot()
    assert after_protect == expected
    print("ORM PROTECT; unchanged:", after_protect)

    deleted, per_model = Equipment.objects.filter(pk="A").delete()
    assert deleted == 2
    assert per_model == {"training.Draft": 1, "training.Equipment": 1}
    final = snapshot()
    assert final == (["B", "C"], [(2, "B"), (3, "C")], [(1, "B")])
    print("ORM CASCADE:", final)
    print("Django 5.2 SQLite fixture; production deletion policy NOT RUN")
finally:
    connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف نتيجة كل مسار وأثر المعاملة</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li><strong>افحص قاعدة البيانات أولًا:</strong> المفاتيح الأجنبية مفعّلة، وPRAGMA foreign_key_list يعرض NO ACTION للعلاقتين في هذه العينة، رغم اختلاف on_delete في النموذج.</li>
        <li><strong>SQL داخل atomic:</strong> حذف A يرجع صفًا متأثرًا واحدًا، لكن مسودتها 1 ما زالت تشير إلى A. القيد المؤجل يرفض الالتزام عند خروج المعاملة، فتعود المعدات A وB وC والمسودات الثلاث والإيصال. لا تُسجّل rowcount=1 كحذف ملتزم.</li>
        <li><strong>ORM مع PROTECT:</strong> حذف B يرفع ProtectedError؛ القراءة المستقلة تؤكد بقاء B ومسودتها وإيصالها وكل الصفوف الأخرى.</li>
        <li><strong>ORM مع CASCADE:</strong> حذف A يمر عبر مجمّع الحذف في Django؛ النتيجة صفّان، المعدّة A والمسودة 1. تبقى B وC والمسودتان 2 و3 وإيصال B. اقرأ الهويات، لا العدد فقط.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> افصل سياسة الحذف المطلوبة من ERD عن طريقة تنفيذ ORM وعن قيد SQL الذي تراه في قاعدة الاختبار. راجع <a class="underline" href="/learn/dbml-dbdiagram-io#dbml-delete-history-proof">مختبر سياسات الحذف في SQL</a> للمقارنة. وثّق في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> المتوقع والمرصود والصفوف التي بقيت بعد نجاح أو تراجع العملية. لا يعتبر هذا إثباتًا لصلاحية الحذف أو سياسة الاحتفاظ أو migration أو PostgreSQL أو API أو تزامن في مشروع حقيقي. اختبارات الإنتاج لم تُنفّذ.</p>
    <!-- reader-example-return:django-delete-policy-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="django-choices-constraint-proof">
    <h4 id="django-choices-constraint-proof" class="text-lg font-black">مختبر Django: هل choices وحدها تمنع قيمة غير مسموحة من الحفظ؟</h4>
    <p class="mt-2 leading-7">إذا كانت خيارات حالة المعدّة مضبوطة في <code dir="ltr">choices</code>، فإن فحص النموذج يستطيع رفض حالة غير معرفة. لكن في Django 5.2، <code dir="ltr">save()</code> لا يستدعي <code dir="ltr">full_clean()</code> تلقائيًا. وإذا كتب تطبيق آخر أو مسار تحديث مختلف إلى الجدول، نحتاج قيد قاعدة البيانات للقاعدة التي يجب أن تبقى صحيحة دائمًا. التحقق في النموذج والقيد في التخزين يتكاملان؛ لا يغنيان عن الصلاحيات أو منطق العمل.</p>
    <p class="mt-2 leading-7">المختبر يستخدم حالتين تدريبيتين فقط، وليس إعادة تعريف حالات BorrowHub. إذا اخترت Django، استخدم بيئة تدريبية مستقلة فيها Django 5.2، وانسخ المقطع إلى ملف جديد <code dir="ltr">django_choices_lab.py</code> وشغّله بـ <code dir="ltr">python django_choices_lab.py</code> دون <code dir="ltr">-O</code>، وليس داخل <code dir="ltr">manage.py shell</code>. الإعداد يحدد SQLite بالذاكرة صراحةً، لا يقرأ إعدادات مشروعك ولا يتصل بـ PostgreSQL، ويُنشئ ثلاثة جداول مؤقتة فقط. لا تستخدم schema_editor بهذه الطريقة لترحيلات مشروعك الحقيقي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الملف قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_choices_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر خيارات Django وقيد التخزين">نسخ الكود</button></div>
      <pre class="code-content"><code># New standalone file, not manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()

from django.core.exceptions import ValidationError
from django.db import models, connection, IntegrityError, transaction

allowed = ["available", "maintenance"]
choices = [(value, value) for value in allowed]

class ChoiceOnly(models.Model):
    status = models.CharField(max_length=20, choices=choices)

    class Meta:
        app_label = "training"

class Checked(models.Model):
    status = models.CharField(max_length=20, choices=choices)

    class Meta:
        app_label = "training"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=allowed),
                name="training_status_valid",
            )
        ]

class NullableChecked(models.Model):
    status = models.CharField(max_length=20, choices=choices, null=True)

    class Meta:
        app_label = "training"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(status__in=allowed),
                name="nullable_training_status_valid",
            )
        ]


assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(ChoiceOnly)
    schema.create_model(Checked)
    schema.create_model(NullableChecked)

bad = ChoiceOnly(status="not_defined")
try:
    bad.full_clean()
except ValidationError:
    print("choices full_clean: rejected")
else:
    raise AssertionError("Expected model validation error")

# Intentionally unvalidated fixture; save() does not call full_clean().
bad.save()
assert ChoiceOnly.objects.get(pk=bad.pk).status == "not_defined"
print("choices save: invalid row stored")

try:
    with transaction.atomic():
        Checked(status="not_defined").save()
except IntegrityError:
    print("constraint save: rejected")
else:
    raise AssertionError("Expected database constraint error")
assert Checked.objects.count() == 0

good = Checked(status="available")
good.full_clean()
good.save()
assert list(Checked.objects.values_list("status", flat=True)) == ["available"]
print("constraint valid save: one exact row")

# The IN predicate is UNKNOWN for SQL NULL in this SQLite fixture.
with connection.cursor() as cursor:
    cursor.execute("SELECT NULL IN (%s, %s)", allowed)
    observed = cursor.fetchone()
assert observed == (None,), "NULL predicate unknown"
print("NULL IN allowed: SQL NULL")

# No model validation here: compare the actual storage guarantees.
missing = NullableChecked.objects.create(status=None)
known = NullableChecked.objects.create(status="maintenance")
nullable_rows = list(NullableChecked.objects.order_by("pk").values_list("pk", "status"))
assert nullable_rows == [(missing.pk, None), (known.pk, "maintenance")], "nullable rows"
print("nullable CHECK: NULL and maintenance stored")

try:
    with transaction.atomic():
        NullableChecked.objects.create(status="")
except IntegrityError as exc:
    assert "CHECK constraint failed" in str(exc)
    print("nullable CHECK: empty string rejected")
else:
    raise AssertionError("Expected rejection of empty string")

try:
    with transaction.atomic():
        Checked.objects.create(status=None)
except IntegrityError as exc:
    assert "NOT NULL constraint failed" in str(exc)
    print("NOT NULL: missing status rejected")
else:
    raise AssertionError("Expected NOT NULL rejection")
assert list(Checked.objects.values_list("pk", "status")) == [(good.pk, "available")]
assert list(NullableChecked.objects.order_by("pk").values_list("pk", "status")) == nullable_rows
assert list(ChoiceOnly.objects.values_list("pk", "status")) == [(bad.pk, "not_defined")]
print("all three tables unchanged after rejected writes")
connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة في الجداول المؤقتة</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>النموذج الأول: <code dir="ltr">full_clean()</code> يرفض القيمة غير المعروفة. لكن الحفظ المتعمد بدون الفحص ينجح في الجدول الأول ويعيد نفس القيمة غير الصحيحة.</li>
        <li>النموذج الثاني: <code dir="ltr">CheckConstraint</code> المطبق في الجدول يرفض حفظ نفس القيمة حتى دون فحص النموذج. التقط <code dir="ltr">IntegrityError</code> خارج atomic، وتأكد من أن الجدول لا يحتوي صفًا مرفوضًا.</li>
        <li>الحالة المسموحة بعد الفحص والحفظ: صف واحد وقراءة قيمة <bdi dir="ltr">available</bdi> بالضبط، لا مجرد نجاح الاستدعاء.</li>
        <li>جدول ثالث: نفس شرط القيم المسموحة، لكن الحقل يقبل <bdi dir="ltr"><code>NULL</code></bdi>. الاستعلام الفعلي يعيد NULL عند فحص NULL ضمن القائمة (نتيجة غير معلومة، لا true أو false). قيد CHECK في SQLite يرفض النتيجة false، ولا يرفض UNKNOWN؛ لذلك تُخزَّن القيمة الغائبة، وتُخزَّن maintenance. النص الفارغ قيمة نصية مختلفة عن NULL، ويفشل شرط القائمة.</li>
        <li>عندما يكون الحقل مطلوبًا في عقد مشروعك، يلزم قيد <bdi dir="ltr"><code>NOT NULL</code></bdi> إضافةً إلى قيد القائمة. الحقل في الجدول الثاني غير nullable بالفعل: محاولة تخزين None تُرفض، وتظل قيمة available الأصلية بالهوية نفسها. نقارن الصفوف والمعرّفات في الجداول الثلاثة بعد الرفض. إذا كان الغياب مسموحًا في المتطلبات، وثّق معناه بدل اعتباره حالة معلومة أو قيمة فارغة.</li>
      </ol>
    </details>
    <p class="mt-3 text-sm leading-7">في مشروعك اختر القيد من ERD والمتطلبات، وافحص مدخلات API باستقلال عن قيد الجدول. ولّد migration وراجعه ثم اختبر القيد على قاعدة تطوير معزولة قبل الإصدار؛ نجاح تشغيل هذا المختبر بالذاكرة ليس دليل تطبيق ترحيل PostgreSQL أو حماية من تعارض الحجوزات. سجّل نتائجك الفعلية أو Not Run. <a href="https://docs.djangoproject.com/en/5.2/ref/models/instances/#validating-objects" class="underline">مرجع Django 5.2: التحقق من النماذج</a> · <a href="https://docs.djangoproject.com/en/5.2/ref/models/constraints/#checkconstraint" class="underline">CheckConstraint</a>.</p>
    <!-- reader-example-return:django-choices-constraint-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-update-invariant-proof">
    <h4 id="django-update-invariant-proof" class="text-lg font-black">مختبر Django: هل فحص save يحمي تحديثات QuerySet والدفعة؟</h4>
    <p class="mt-2 leading-7">في تمرين نافذة تدريبية بسيطة، البداية لازم تسبق النهاية. السجل 120–240 صحيح، والتغيير إلى 300–240 يخالف الشرط بين الحقلين. حتى لو خصصنا <bdi dir="ltr"><code>save()</code></bdi> لاستدعاء <bdi dir="ltr"><code>full_clean()</code></bdi>، فإن <bdi dir="ltr"><code>QuerySet.update()</code></bdi> و<bdi dir="ltr"><code>bulk_update()</code></bdi> لا يمران بدالة الحفظ المخصصة. القيد المناسب في قاعدة البيانات يحمي قاعدة السجل حتى عبر مسارات كتابة مختلفة.</p>
    <p class="mt-2 leading-7">نقارن جدولين بنفس قاعدة التحقق في Python؛ الثاني يضيف <bdi dir="ltr"><code>CheckConstraint</code></bdi> على ترتيب البداية والنهاية. لكل جدول صف مستهدف وصف آخر. انسخ <bdi dir="ltr"><code>django_update_invariant_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python django_update_invariant_lab.py</code></bdi> (Django 5.2 وPython 3.11+ في بيئة تدريب مستقلة دون <code dir="ltr">-O</code>). الملف مستقل، لا تشغّله في shell مشروعك. ينشئ جدولين في SQLite بالذاكرة فقط، لا يقرأ إعداداتك أو قاعدة بيانات حقيقية أو migration.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_update_invariant_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر قيد التعديل في Django">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone file, not manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()

from django.core.exceptions import ValidationError
from django.db import models, connection, IntegrityError, transaction

save_calls = []
class WindowBase(models.Model):
    start = models.IntegerField()
    end = models.IntegerField()

    class Meta:
        abstract = True
        app_label = "training"

    def clean(self):
        if self.start is not None and self.end is not None:
            if self.start &gt;= self.end:
                raise ValidationError("start must precede end")

    def save(self, *args, **kwargs):
        save_calls.append(type(self).__name__)
        self.full_clean()
        return super().save(*args, **kwargs)

class AppOnly(WindowBase):
    class Meta:
        app_label = "training"

class CheckedWindow(WindowBase):
    class Meta:
        app_label = "training"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(start__lt=models.F("end")),
                name="training_window_order",
            )
        ]

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(AppOnly)
    schema.create_model(CheckedWindow)

def rows(model):
    return list(model.objects.order_by("pk").values_list("start","end"))

for model in (AppOnly, CheckedWindow):
    model.objects.create(start=120, end=240)
    model.objects.create(start=600, end=660)

# The explicit save override validates, but QuerySet.update bypasses it.
plain = AppOnly.objects.order_by("pk").first()
plain.start = 300
try:
    plain.save()
except ValidationError:
    pass
else:
    raise AssertionError("app save must reject")
assert rows(AppOnly) == [(120,240),(600,660)]
print("app save: rejected, original retained")

save_calls.clear()
affected = AppOnly.objects.filter(pk=plain.pk).update(start=300)
assert affected == 1
assert save_calls == [] and rows(AppOnly) == [(300,240),(600,660)]
print("app-only update: matched=1, invalid row stored")

checked = CheckedWindow.objects.order_by("pk").first()
try:
    with transaction.atomic():
        CheckedWindow.objects.filter(pk=checked.pk).update(start=300)
except IntegrityError:
    pass
else:
    raise AssertionError("database update constraint must reject")
assert save_calls == [] and rows(CheckedWindow) == [(120,240),(600,660)]
print("checked update: rejected, both rows unchanged")

checked.start = 300
try:
    with transaction.atomic():
        CheckedWindow.objects.bulk_update([checked], ["start"])
except IntegrityError:
    pass
else:
    raise AssertionError("database bulk constraint must reject")
assert save_calls == [] and rows(CheckedWindow) == [(120,240),(600,660)]
print("checked bulk_update: rejected, both rows unchanged")

affected = CheckedWindow.objects.filter(pk=checked.pk).update(
    start=300, end=420
)
assert affected == 1
assert save_calls == [] and rows(CheckedWindow) == [(300,420),(600,660)]
print("checked valid update: matched=1, both values correct; other unchanged")
connection.close()
print("Django SQLite fixtures only; PostgreSQL, migration and API NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة كل مسار كتابة والصف الآخر</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>في الجدول الأول، save المخصصة ترفض التغيير وتحفظ الأصل. لكن update تتجاوزها، وترجع عدد الصفوف المطابقة 1 وتخزّن 300–240 غير الصحيحة. لا نستخدم هذا الجدول الخاطئ كمثال للحل.</li>
        <li>في الجدول الثاني، نفس update ونفس bulk_update على البداية وحدها ترفضان بقيد التخزين؛ التقطنا IntegrityError خارج atomic وفحصنا السجلين من قاعدة البيانات. ظلت القيم 120–240 و600–660.</li>
        <li>تحديث البداية والنهاية معًا إلى 300–420 يحقق القيد؛ update ترجع 1 وتثبت القراءة القيم الصحيحة والصف الآخر كما هو. إذا كان العقد يسمح بتغيير الحقلين معًا، لا تنفّذهما كخطوتين تخلقان حالة غير صحيحة بينهما.</li>
      </ul>
      <p class="mt-2 leading-7">عدد الصفوف المطابقة ليس وحده دليل تحقق شرط العمل. هنا القيد يحمي العلاقة بين حقلين غير قابلين لـ NULL في الصف نفسه. قواعد التداخل بين صفوف متعددة أو حجز متزامن تحتاج تصميمًا آخر.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> احذف القيد عن الجدول الثاني، أو بدّل اتجاه المقارنة، أو عدّل كل الصفوف بدل المستهدف في التحديث الصحيح. قارن التأكيدات والقراءة قبل وبعد؛ لا تعتمد على نجاح الاستدعاء أو فحص كائن Python وحده.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> اربط قواعد السجل بمصدرها في ERD و<bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi>، وراجع migration وبيانات السجلات القديمة قبل إضافة القيد. اختبر مسارات API والكتابة وقيد التخزين على قاعدة تطوير معزولة. لم يُنفّذ PostgreSQL أو migration أو صلاحيات أو اختبار تزامن أو API فعلي.</p>
    <div class="flex flex-wrap gap-2">
      <a href="#django-choices-constraint-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين التحقق وقيد قاعدة البيانات</a>
      <a href="/learn/fastapi-backend#fastapi-merged-invariant-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع تحقق السجل بعد PATCH في مسار FastAPI البديل</a>
    </div>
    <!-- reader-example-return:django-update-invariant-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="django-partial-save-proof">
    <h4 id="django-partial-save-proof" class="text-lg font-black">مختبر Django: هل حفظ العنوان يحفظ الحقل المشتق معه؟</h4>
    <p class="mt-2 leading-7">نفترض في تمرين بسيط أن المعدّة تحمل عنوانًا ومفتاح بحث مشتقًا منه بأحرف إنجليزية صغيرة. استبدلنا سلوك <code dir="ltr">save()</code> لحساب المفتاح. لكن عند تحديد <code dir="ltr">update_fields</code> في الحفظ، لا تُكتب الحقول الأخرى حتى لو تغيرت داخل كائن Python. وعند استخدام <code dir="ltr">QuerySet.update()</code> أصلاً، لا يمر التعديل بدالّة الحفظ المخصصة أو إشارات الحفظ.</p>
    <p class="mt-2 leading-7">توقّع الفرق بين قراءة المفتاح من الكائن وبين قراءته من قاعدة البيانات. قيمة عدد الصفوف المطابقة التي يعيدها <code dir="ltr">update()</code> لا تثبت صحة الحقل المشتق. في المثال إصلاح صريح بتحديد الحقلين معًا، دون تغيير حقل عرض المعدّة أو الصف الثاني. هذه قاعدة تدريبية، وليست سياسة بحث كاملة أو قاعدة مفروضة في BorrowHub.</p>
    <p class="mt-2 leading-7">نضيف حقل وقت التعديل <bdi dir="ltr"><code>updated_at = DateTimeField(auto_now=True)</code></bdi>. التحديث التلقائي جزء من مسار حفظ هذا الحقل في Django، وليس شرطًا تفرضه قاعدة البيانات على كل UPDATE. نثبت الفرق بأوقات UTC اصطناعية محددة، لا بانتظار ساعة الجهاز أو قياس الأداء. وفي حالة إضافية، نميّز استدعاء save بقائمة حقول فارغة عن حصول كتابة فعلية.</p>
    <p class="mt-2 leading-7">انسخ إلى ملف مستقل <code dir="ltr">django_partial_save_lab.py</code> وشغّله بـ <code dir="ltr">python django_partial_save_lab.py</code> دون <code dir="ltr">-O</code> في بيئة Django 5.2 منفصلة، لا داخل <code dir="ltr">manage.py shell</code>. الإعداد يصرّح بـ SQLite بالذاكرة وينشئ جدولًا تجريبيًا وصفّين فقط؛ لا يقرأ إعدادات مشروعك ولا يتصل بقاعدة خارجية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_partial_save_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حفظ الحقول في Django">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone file, never inside manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from datetime import datetime, timezone
from unittest.mock import patch
import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
    USE_TZ=True,
)
django.setup()

from django.db import models, connection
from django.db.models.signals import post_save
from django.test.utils import CaptureQueriesContext

calls = []
signals = []

class Equipment(models.Model):
    title = models.CharField(max_length=80)
    lookup_key = models.CharField(max_length=80)
    listed = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        app_label = "training"

    def save(self, *args, **kwargs):
        calls.append(self.title)
        self.lookup_key = self.title.lower()
        return super().save(*args, **kwargs)

def observe_save(sender, instance, **kwargs):
    signals.append(instance.title)

post_save.connect(observe_save, sender=Equipment)

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(Equipment)

item = Equipment.objects.create(title="Camera")
other = Equipment.objects.create(title="Stand")
target = Equipment.objects.filter(pk=item.pk)

def stored():
    return target.values_list("title", "lookup_key", "listed").get()

assert stored() == ("Camera", "camera", True)
print("created: Camera / camera / True")
item.title = "Mic"
item.save()
assert stored() == ("Mic", "mic", True)
print("full save: Mic / mic / True")

# The override computes the key, but the SQL write excludes it.
item.title = "Tripod"
item.listed = False
item.save(update_fields=["title"])
assert item.lookup_key == "tripod"
assert stored() == ("Tripod", "mic", True)
print("partial save: object tripod, stored mic, listed True")

# Deliberately persist the two related fields, not the unrelated flag.
item.save(update_fields=["title", "lookup_key"])
assert stored() == ("Tripod", "tripod", True)
print("explicit fields: Tripod / tripod / True")

before = (calls.copy(), signals.copy())
matched = target.update(title="Light")
assert matched == 1
assert (calls, signals) == before
assert stored() == ("Light", "tripod", True)
print("query update: 1 matched, no save or signal, stored tripod")

# For this ASCII-only exercise, update both together explicitly.
matched = target.update(title="Light", lookup_key="light")
assert matched == 1
assert (calls, signals) == before
assert stored() == ("Light", "light", True)
assert Equipment.objects.filter(pk=other.pk).values_list(
    "title", "lookup_key", "listed"
).get() == ("Stand", "stand", True)
assert Equipment.objects.count() == 2
assert calls == signals == ["Camera", "Stand", "Mic", "Tripod", "Tripod"]
print("explicit query update: Light / light; second row unchanged")

# Fixed UTC times expose which write paths actually update auto_now.
def fixed(hour):
    return datetime(2026, 1, 1, hour, tzinfo=timezone.utc)

def timestamp():
    return target.values_list("updated_at", flat=True).get()

item.refresh_from_db()
other_time = other.updated_at
with patch("django.utils.timezone.now", return_value=fixed(0)):
    item.save(update_fields=["updated_at"])
assert timestamp() == fixed(0)
assert stored() == ("Light", "light", True)

with patch("django.utils.timezone.now", return_value=fixed(1)):
    item.title = "Shelf"
    item.save(update_fields=["title", "lookup_key"])
assert stored() == ("Shelf", "shelf", True)
assert timestamp() == fixed(0)
print("partial fields: Shelf saved; updated_at remains T0")

with patch("django.utils.timezone.now", return_value=fixed(2)):
    item.title = "Lamp"
    item.save(update_fields=["title", "lookup_key", "updated_at"])
assert stored() == ("Lamp", "lamp", True)
assert timestamp() == fixed(2)
print("explicit timestamp field: Lamp saved; updated_at T2")

before = (calls.copy(), signals.copy())
with patch("django.utils.timezone.now", return_value=fixed(3)):
    matched = target.update(title="Book", lookup_key="book")
assert matched == 1 and (calls, signals) == before
assert stored() == ("Book", "book", True)
assert timestamp() == fixed(2)
print("query update at T3: Book saved; updated_at remains T2")

matched = target.update(title="Book", lookup_key="book", updated_at=fixed(3))
assert matched == 1 and (calls, signals) == before
assert stored() == ("Book", "book", True)
assert timestamp() == fixed(3)
assert Equipment.objects.filter(pk=other.pk).values_list(
    "title", "lookup_key", "listed", "updated_at"
).get() == ("Stand", "stand", True, other_time)
print("query explicit timestamp: updated_at T3; second row unchanged")

# Empty field list: the override runs, but Django skips the save.
item.refresh_from_db()
before_calls, before_signals = calls.copy(), signals.copy()
item.title = "Draft"
with patch("django.utils.timezone.now", return_value=fixed(4)):
    with CaptureQueriesContext(connection) as save_queries:
        result = item.save(update_fields=[])
assert result is None
assert len(save_queries) == 0
assert calls == before_calls + ["Draft"]
assert signals == before_signals
assert item.title == "Draft" and item.lookup_key == "draft"
assert item.updated_at == fixed(3)
assert stored() == ("Book", "book", True)
assert timestamp() == fixed(3)
assert Equipment.objects.filter(pk=other.pk).values_list(
    "title", "lookup_key", "listed", "updated_at"
).get() == ("Stand", "stand", True, other_time)
print("empty fields: override ran, signal delta=0, SQL=0")
print("empty fields: object Draft/draft, stored Book/book, time T3")
# Deferred fields are not an explicit list of intended changes.
save_fields = []

def observe_fields(sender, update_fields, **kwargs):
    save_fields.append(update_fields)

post_save.connect(observe_fields, sender=Equipment)

for attempt, mode in enumerate(("unread", "read", "explicit"), 1):
    target.update(title="Book", lookup_key="book", listed=True, updated_at=fixed(3))
    delayed = Equipment.objects.only("title").get(pk=item.pk)
    assert delayed.get_deferred_fields() == {"lookup_key", "listed", "updated_at"}
    if mode != "unread":
        old_listed = delayed.listed
        assert old_listed is True
        assert delayed.get_deferred_fields() == {"lookup_key", "updated_at"}
    matched = target.update(listed=False)
    assert matched == 1 and stored() == ("Book", "book", False)
    delayed.title = "Case"
    with patch("django.utils.timezone.now", return_value=fixed(5)):
        if mode == "explicit":
            delayed.save(update_fields=["title", "lookup_key"])
        else:
            delayed.save()
    expected_fields = {"title", "lookup_key", "listed"} if mode == "read" else {"title", "lookup_key"}
    assert len(save_fields) == attempt
    assert save_fields[-1] == expected_fields, (mode, save_fields)
    assert stored() == ("Case", "case", mode == "read")
    assert timestamp() == fixed(3)
    assert Equipment.objects.filter(pk=other.pk).values_list(
        "title", "lookup_key", "listed", "updated_at"
    ).get() == ("Stand", "stand", True, other_time)
    print(mode, sorted(save_fields[-1]), stored())

connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الحفظ والقراءة الفعلية المتوقعة</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>إنشاء <bdi dir="ltr">Camera</bdi> وحفظ <bdi dir="ltr">Mic</bdi> بالكامل: المفتاح المخزّن يتطابق مع العنوان الجديد.</li>
        <li>حفظ حقل العنوان <bdi dir="ltr">Tripod</bdi> وحده: الكائن يحمل <bdi dir="ltr">tripod</bdi>، لكن القيمة المقروءة من الجدول لا تزال <bdi dir="ltr">mic</bdi>. خيار العرض يبقى true في الجدول رغم تغييره محليًا.</li>
        <li>تحديد العنوان والمفتاح معًا في <code dir="ltr">update_fields</code> يصحح المفتاح ويحافظ على خيار العرض المخزّن؛ لا نستخدم حفظًا كاملًا لاختصار الاختبار.</li>
        <li>مع <code dir="ltr">QuerySet.update(title="Light")</code> صف مطابق واحد، لكن المفتاح يبقى <bdi dir="ltr">tripod</bdi> ولم تحصل استدعاءات حفظ أو إشارة <code dir="ltr">post_save</code> إضافية. تحديد الحقلين في التحديث يصحح المفتاح دون تغيير الصف الثاني.</li>
        <li>في تتمة العينة ثبّتنا الوقت <bdi dir="ltr">T0</bdi> (00:00 UTC). حفظ Shelf عند T1 مع العنوان والمفتاح فقط يغيرهما، لكن <bdi dir="ltr">updated_at</bdi> يبقى T0. حفظ Lamp عند T2 مع تحديد updated_at يغيّر الوقت إلى T2. عند T3 يكتب QuerySet.update عنوان Book ومفتاحه، لكن الوقت يبقى T2؛ تعيين updated_at صراحة في التحديث يغيّره إلى T3. نقرأ من الجدول بعد كل كتابة ونتحقق من غياب إشارات save في التحديثين، وبقاء الصف الثاني كما هو.</li>
        <li>بعد قراءة Book من الجدول، نغيّر العنوان في الذاكرة إلى Draft عند T4 ونستدعي <bdi dir="ltr"><code>save(update_fields=[])</code></bdi>. دالة الحفظ المخصصة تُستدعى وتحسب draft وتعود None، لكن لا يصدر SQL داخل الاستدعاء، ولا تُرسل إشارة post_save جديدة. القراءة المستقلة تؤكد Book/book وT3 والصف الثاني دون تغيير. استدعاء save أو تغير الكائن لا يثبت كتابة؛ لا تمسح مسودة المستخدم بناءً على هذين وحدهما.</li>
        <li>ثلاث محاولات مستقلة تبدأ من Book وlisted=True: نقرأ الكائن باستخدام <code dir="ltr">only("title")</code> ثم يغيّر تحديث آخر خيار العرض المخزّن إلى false قبل الحفظ. في الأولى لا نقرأ listed المؤجل؛ الحفظ العادي لنفس قاعدة البيانات يحدد title وlookup_key (الذي عيّنه override) تلقائيًا، فتبقى false. في الثانية نقرأ listed= true قبل التحديث الآخر، فيصبح الحقل محمّلًا؛ الحفظ العادي يضمّه ويعيد القيمة القديمة true. في الثالثة نقرأه أيضًا لكن نحدد <code dir="ltr">update_fields=["title","lookup_key"]</code> صراحة، فتبقى false. نفحص الحقول المعلنة في post_save والصف المقروء بعد الحفظ، ووقت التعديل T3 والصف الآخر لا يتغيران في المحاولات الثلاث. مجرد القراءة قد توسّع حقول الحفظ؛ <code dir="ltr">only()</code> ليست تصريحًا دائمًا بحقول الكتابة ولا حماية من فقد التحديثات المتزامنة. هذه تجربة متسلسلة في Django 5.2 دون كاتبين متنافسين.</li>
      </ol>
    </details>
    <p class="mt-3 text-sm leading-7">في مشروعك حدّد ما إذا كنت تحتاج حقلًا مشتقًا مخزّنًا أصلًا، ثم راجع كلّ مسارات الكتابة، بما فيها التحديث الجماعي والترحيل. حدد أيضًا هل updated_at يعني آخر تعديل لحقل معيّن أم كل كتابة، وكيف تتعامل مع update_fields والتحديثات الجماعية؛ وقت العينة ثابت لا يثبت وقتًا حقيقيًا أو ترتيب كتّاب متنافسين أو سجل تدقيق. عدّ SQL محصور في استدعاء الحفظ ذي القائمة الفارغة، وليس قياسًا لجميع الاستعلامات أو الأداء. هذا الإصلاح الصريح لا يفرض قيدًا دائمًا على كل كتابة؛ إذا كان الحقل قاعدة تخزين واجبة فصمّم آلية مناسبة لها واختبرها. لم نختبر PostgreSQL أو التنافس أو Unicode أو الترحيلات. سجّل ما قرأته فعليًا وما بقي Not Run. مراجع: <a href="https://docs.djangoproject.com/en/5.2/ref/models/instances/#specifying-which-fields-to-save" class="underline">Django: تحديد الحقول المحفوظة</a> · <a href="https://docs.djangoproject.com/en/5.2/ref/models/querysets/#update" class="underline">Django: تحديث الصفوف</a>.</p>
    <!-- reader-example-return:django-partial-save-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-queryset-cache-proof">
    <h4 id="django-queryset-cache-proof" class="text-lg font-black">مختبر Django: البيانات تغيّرت، ليش القائمة لسه قديمة؟</h4>
    <p class="mt-2 leading-7">في Django، إنشاء QuerySet يصف الاستعلام ولا يعني تشغيله فورًا. بعد تقييمه كاملًا يمكن أن يعيد نفس النتائج المخزنة داخل كائن QuerySet نفسه. إذا تغيّرت بيانات قاعدة البيانات باستعلام آخر، إعادة استعمال المجموعة المقروءة سابقًا قد تعرض قيمًا ومعرّفات قديمة بلا استعلام جديد. هذا ليس cache موزعًا ولا قفلًا أو لقطة معاملات.</p>
    <p class="mt-2 leading-7">تخيّل كتالوج معدات اصطناعيًا يعرض كل صف كميته موجبة. في البداية A=2 وB=0. ننشئ مجموعتي استعلام بالشروط نفسها: نقيم الأولى فقط، ثم نغيّر A إلى 0 وB إلى 3 ونضيف C=5. هل القراءة التالية من كل مجموعة ترجع نفس النتائج؟ وهل تحديث كائن واحد يعيد حساب أعضاء القائمة؟ نفحص مجموعة ثالثة بعمليات exists وcount وقراءة العنصر الأول قبل التعديل؛ هل هذه العمليات تعني أن القائمة كلها مخزنة؟</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>django_queryset_cache_lab.py</code></bdi> في مجلد تدريب مستقل، جهّز Django 5.2 في بيئة افتراضية منفصلة، ثم شغّل <code dir="ltr">python django_queryset_cache_lab.py</code> دون <code dir="ltr">-O</code>. لا تشغّله داخل manage.py shell. الإعداد صريح لـ SQLite بالذاكرة فقط. نستخدم CaptureQueriesContext لقياس استعلامات كل عملية قراءة، لا عدّ الاستعلامات الكلي أو زمن الاستجابة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_queryset_cache_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نتائج QuerySet">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone file, never inside manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()
from django.db import models, connection
from django.test.utils import CaptureQueriesContext

class Equipment(models.Model):
    code = models.CharField(max_length=20, primary_key=True)
    available_count = models.PositiveIntegerField()

    class Meta:
        app_label = "training"

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(Equipment)

def available():
    return Equipment.objects.filter(available_count__gt=0).order_by("code")

def snapshot(queryset):
    return [(item.code, item.available_count) for item in queryset]

try:
    Equipment.objects.create(code="A", available_count=2)
    Equipment.objects.create(code="B", available_count=0)
    with CaptureQueriesContext(connection) as q:
        cached = available()
        delayed = available()
    assert len(q) == 0
    print("construct two querysets: 0 queries")
    with CaptureQueriesContext(connection) as q:
        seen = snapshot(cached)
        assert seen == [("A", 2)]
    assert len(q) == 1
    print("first evaluation: A:2; 1 query")

    # These operations on an unevaluated queryset do not cache all rows.
    probe = available()
    with CaptureQueriesContext(connection) as q:
        present = probe.exists()
    assert present is True and len(q) == 1
    with CaptureQueriesContext(connection) as q:
        total = probe.count()
    assert total == 1 and len(q) == 1
    with CaptureQueriesContext(connection) as q:
        first = probe[0]
    assert (first.code, first.available_count) == ("A", 2) and len(q) == 1
    print("unevaluated probes: exists=True, count=1, first=A:2; 1 query each")

    # Separate querysets perform these serial fixture writes.
    affected = Equipment.objects.filter(code="A").update(available_count=0)
    assert affected == 1
    affected = Equipment.objects.filter(code="B").update(available_count=3)
    assert affected == 1
    Equipment.objects.create(code="C", available_count=5)

    with CaptureQueriesContext(connection) as q:
        seen = snapshot(cached)
        assert seen == [("A", 2)]
        count = cached.count()
        assert count == 1
    assert len(q) == 0
    print("cached after writes: A:2, count=1; 0 queries")

    with CaptureQueriesContext(connection) as q:
        seen = snapshot(delayed)
        assert seen == [("B", 3), ("C", 5)]
    assert len(q) == 1
    print("first evaluation of delayed: B:3,C:5; 1 query")

    with CaptureQueriesContext(connection) as q:
        seen = snapshot(probe)
        assert seen == [("B", 3), ("C", 5)]
        total = probe.count()
        assert total == 2
    assert len(q) == 1
    assert (first.code, first.available_count) == ("A", 2)
    print("probed queryset full read: B:3,C:5, count=2; 1 query; old first=A:2")

    with CaptureQueriesContext(connection) as q:
        cached[0].refresh_from_db()
        seen = snapshot(cached)
        assert seen == [("A", 0)]
        count = cached.count()
        assert count == 1
    assert len(q) == 1
    print("refresh instance: A:0 still in old queryset; 1 query")

    fresh = cached.all()
    with CaptureQueriesContext(connection) as q:
        seen = snapshot(fresh)
        assert seen == [("B", 3), ("C", 5)]
        count = fresh.count()
        assert count == 2
    assert len(q) == 1
    print("fresh clone: B:3,C:5, count=2; 1 query")
    with CaptureQueriesContext(connection) as q:
        streamed = snapshot(cached.iterator())
    assert streamed == [("B", 3), ("C", 5)] and len(q) == 1
    with CaptureQueriesContext(connection) as q:
        old = snapshot(cached)
        old_count = cached.count()
    assert old == [("A", 0)] and old_count == 1 and len(q) == 0
    print("iterator: B:3,C:5; 1 query; original cache A:0,count=1; 0 queries")
    assert list(Equipment.objects.order_by("code").values_list(
        "code", "available_count")) == [("A", 0), ("B", 3), ("C", 5)]
    print("exact database rows; PostgreSQL, API and concurrency NOT RUN")
finally:
    connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الصفوف والاستعلامات بعد كل خطوة</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>إنشاء مجموعتي QuerySet: صفر استعلام. تقييم الأولى: استعلام واحد وA=2. التعديلات اللاحقة فعلًا تغيّر الجدول باستعلامات مستقلة.</li>
        <li>تقييم المجموعة المقروءة سابقًا مرة أخرى مع count يرجع A=2 وعددًا 1 من cache الداخلي، بلا استعلام. المجموعة التي لم تُقرأ سابقًا ترجع B=3 وC=5 عند أول تقييم؛ استعلام واحد.</li>
        <li>تحديث كائن A من قاعدة البيانات بـ <code dir="ltr">refresh_from_db()</code> يقرأ قيمته الحالية A=0 باستعلام واحد، لكنه ما زال ضمن المجموعة القديمة التي كان شرطها الكمية الموجبة. تحديث حقل الكائن لا يعيد تقييم عضوية القائمة.</li>
        <li>قبل التعديل، المجموعة الثالثة غير المقروءة بالكامل تعيد exists=True وcount=1 والعنصر A=2، كل واحدة باستعلام واحد. بعد التعديل، تقييمها الكامل يقرأ B=3 وC=5 باستعلام واحد، ثم count=2 من مخبأ التقييم. كائن first السابق ما زال A=2. لا تساوِ قراءة عنصر واحد أو العدّ أو فحص الوجود بقراءة القائمة كاملةً.</li>
        <li>استعمال <code dir="ltr">cached.all()</code> ثم تقييم المجموعة الجديدة يقرأ B=3 وC=5 ويعطي count=2 باستعلام واحد للقراءة والعدّ المخزّن بعد التقييم. المجموعة السابقة لم تتغير إلى القائمة الجديدة. قراءة الجدول النهائي تثبت A=0 وB=3 وC=5.</li>
        <li>استعمال <code dir="ltr">cached.iterator()</code> على المجموعة المقيّمة سابقًا يقرأ B وC باستعلام جديد، لكنه لا يستبدل مخبأ cached: الرجوع إلى المجموعة الأصلية بعده يعطي A=0 وعددًا 1 بلا استعلام. فحصنا قيم القراءة وعدّ الاستعلامات في نفس المحرك، لا الذاكرة المستعملة أو أداء streaming.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في مشروعك سجّل وقت ومصدر قراءة القائمة بعد عملية تغيير في سجل التدريب، وجرّب فحص المعرّفات والقيم والعدد الفعلي بدل عدّ الاستعلامات وحده. لا تلغِ cache عشوائيًا؛ إعادة القراءة تحتاج أن تتبع عقد الحداثة ونطاق الصلاحية. هذا المثال يقيس QuerySet واحدة كاملة القراءة باستعلامات متسلسلة إلى SQLite، وليس كل أنواع الاستعلام أو تخزين العلاقات أو قاعدة PostgreSQL أو تغيرات متزامنة أو API أو cache التطبيق. سجّل «لم يُنفّذ» للطبقة التي لم تُختبر. مراجع: <a href="https://docs.djangoproject.com/en/5.2/topics/db/queries/#caching-and-querysets" class="underline">Django: تقييم QuerySet والتخزين المؤقت</a> · <a href="https://docs.djangoproject.com/en/5.2/ref/models/querysets/#all" class="underline">all()</a> · <a href="https://docs.djangoproject.com/en/5.2/ref/models/instances/#refreshing-objects-from-database" class="underline">تحديث الكائن من قاعدة البيانات</a>.</p>
    <!-- reader-example-return:django-queryset-cache-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-bulk-conflicts-proof">
    <h4 id="django-bulk-conflicts-proof" class="text-lg font-black">مختبر Django: رجعت ثلاثة كائنات من الدفعة، هل انحفظت كلها؟</h4>
    <p class="mt-2 leading-7">في دفعة تدريبية لاستيراد الكميات، المرجع فريد والكمية لا تقل عن صفر. يبدأ الجدول بسجل A كميته 2. الدفعة تحاول إضافة B بكمية 5، ثم A بكمية 9، ثم C بكمية سالبة. تكرار المرجع مع قيمة مختلفة ليس موافقة على استبدال السجل ولا نجاح استيراد القيمة الجديدة.</p>
    <p class="mt-2 leading-7">قارن <bdi dir="ltr"><code>bulk_create()</code></bdi> العادي و<bdi dir="ltr"><code>bulk_create(ignore_conflicts=True)</code></bdi> بالمحرك نفسه. نحدد batch_size=1 لتجربة أكثر من عبارة إدخال في استدعاء واحد. في Django 5.2 على SQLite، خيار تجاهل التعارض قد يتجاوز صفًا مخالفًا لقيد كمية أيضًا؛ لا تعتمد على هذا السلوك في PostgreSQL أو محرك آخر. ارجع إلى القراءة الفعلية لكل مرجع.</p>
    <p class="mt-2 leading-7">بعد تجربة الإنشاء نستخدم السجلين A وB نفسيهما في أربع تجارب تحديث مستقلة للهوية، ثم أربع تجارب للقيمة وحدود المعاملة. المطلوب التدريبي هو تعديل هويتين مختلفتين موجودتين، وليس مجرد رجوع عدد 2 من <bdi dir="ltr"><code>bulk_update()</code></bdi>. ماذا يحصل إذا كررنا PK نفسه داخل دفعة واحدة، أو قسمنا الكائنين إلى دفعتين، أو مررنا PK غير موجود؟ نعيد نقطة البداية قبل كل مقارنة.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>django_bulk_conflicts_lab.py</code></bdi> إلى مجلد تدريب مستقل مع Python 3.11+ وDjango 5.2، ثم شغّل <bdi dir="ltr"><code>python django_bulk_conflicts_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi>. يجهّز SQLite بالذاكرة ولا يقرأ إعدادات مشروعك أو يتصل بقاعدة خارجية. لا تشغّله داخل manage.py shell.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا عطلت تأكيدات Python بواسطة <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الملف قبل تهيئة المحرك. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_bulk_conflicts_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تجاهل تعارض الدفعة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

assert django.VERSION[:2] == (5, 2), "Use Django 5.2 for this fixture"
settings.configure(
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:",
    }},
    INSTALLED_APPS=[], SECRET_KEY="isolated-training-only",
)
django.setup()
from django.db import models, connection, IntegrityError, transaction

class Entry(models.Model):
    ref = models.CharField(max_length=20, unique=True)
    quantity = models.IntegerField()

    class Meta:
        app_label = "training"
        constraints = [
            models.CheckConstraint(
                condition=models.Q(quantity__gte=0), name="quantity_nonnegative"
            )
        ]

def read_rows():
    return list(Entry.objects.order_by("ref").values_list("ref", "quantity"))

def payload():
    # Valid B first; duplicate A with another value; invalid C.
    return [
        Entry(ref="B", quantity=5),
        Entry(ref="A", quantity=9),
        Entry(ref="C", quantity=-1),
    ]

try:
    with connection.schema_editor() as editor:
        editor.create_model(Entry)
    Entry.objects.create(ref="A", quantity=2)
    before = [("A", 2)]
    assert read_rows() == before

    try:
        Entry.objects.bulk_create(payload(), batch_size=1)
    except IntegrityError:
        pass
    else:
        raise AssertionError("strict duplicate was not rejected")
    assert read_rows() == before, "strict batch did not roll back"
    print("strict: duplicate rejects batch; A=2; B and C absent")

    # Independent negative control for the invalid quantity.
    try:
        Entry.objects.create(ref="C", quantity=-1)
    except IntegrityError:
        pass
    else:
        raise AssertionError("quantity constraint missing")
    assert read_rows() == before
    print("strict C: check constraint rejected")

    result = Entry.objects.bulk_create(
        payload(), batch_size=1, ignore_conflicts=True
    )
    assert len(result) == 3
    assert [item.pk for item in result] == [None, None, None]
    observed = read_rows()
    assert observed == [("A", 2), ("B", 5)], "check actual rows"
    print("ignore: returned 3 objects without PKs; stored A=2, B=5")
    print("C absent; A old value; only B newly stored")
    # Four independent update trials, starting from A=2, B=5.
    a = Entry.objects.get(ref="A")
    b = Entry.objects.get(ref="B")

    def reset():
        Entry.objects.filter(pk=a.pk).update(quantity=2)
        Entry.objects.filter(pk=b.pk).update(quantity=5)
        rows = read_rows()
        assert rows == [("A", 2), ("B", 5)]

    def updates(second_pk):
        return [
            Entry(pk=a.pk, quantity=7),
            Entry(pk=second_pk, quantity=8),
        ]

    count = Entry.objects.bulk_update(updates(a.pk), ["quantity"], batch_size=2)
    rows = read_rows()
    assert count == 1 and rows == [("A", 7), ("B", 5)]
    print("duplicate one batch: count=1; A=7 B=5")

    reset()
    count = Entry.objects.bulk_update(updates(a.pk), ["quantity"], batch_size=1)
    rows = read_rows()
    assert count == 2 and rows == [("A", 8), ("B", 5)]
    print("duplicate two batches: count=2; A=8 B=5")

    reset()
    missing_pk = 9999
    exists = Entry.objects.filter(pk=missing_pk).exists()
    assert not exists
    count = Entry.objects.bulk_update(updates(missing_pk), ["quantity"], batch_size=2)
    exists = Entry.objects.filter(pk=missing_pk).exists()
    rows = read_rows()
    assert count == 1 and not exists and rows == [("A", 7), ("B", 5)]
    print("missing PK: count=1; A=7 B=5; missing row absent")

    reset()
    count = Entry.objects.bulk_update(updates(b.pk), ["quantity"], batch_size=2)
    rows = read_rows()
    assert count == 2 and rows == [("A", 7), ("B", 8)]
    print("distinct existing PKs: count=2; A=7 B=8")

    reset()
    count = Entry.objects.bulk_update([
        Entry(pk=a.pk, quantity=2), Entry(pk=b.pk, quantity=5),
    ], ["quantity"], batch_size=2)
    assert count == 2 and read_rows() == [("A", 2), ("B", 5)], "same values"
    print("same values: count=2; stored quantities unchanged")

    def invalid_updates():
        return [Entry(pk=a.pk, quantity=7), Entry(pk=b.pk, quantity=-1)]

    # Observe statement outcomes without claiming the first write committed.
    statements = []
    def observe(execute, sql, params, many, context):
        if not sql.lstrip().upper().startswith("UPDATE"):
            return execute(sql, params, many, context)
        try:
            result = execute(sql, params, many, context)
        except IntegrityError:
            statements.append("rejected")
            raise
        statements.append("ok")
        return result

    reset()
    items = invalid_updates()
    try:
        with connection.execute_wrapper(observe):
            Entry.objects.bulk_update(items, ["quantity"], batch_size=1)
    except IntegrityError:
        pass
    else:
        raise AssertionError("invalid bulk update accepted")
    assert statements == ["ok", "rejected"], ("statement outcomes", statements)
    assert read_rows() == [("A", 2), ("B", 5)], "one call rolled back"
    assert [item.quantity for item in items] == [7, -1], "Python values"
    print("one call: statements=ok,rejected; A=2 B=5; inputs=7,-1")

    reset()
    items = invalid_updates()
    assert connection.get_autocommit()
    first_count = Entry.objects.bulk_update(items[:1], ["quantity"])
    try:
        Entry.objects.bulk_update(items[1:], ["quantity"])
    except IntegrityError:
        pass
    else:
        raise AssertionError("invalid second call accepted")
    assert first_count == 1 and read_rows() == [("A", 7), ("B", 5)], "separate calls"
    print("separate calls: first count=1; second rejected; A=7 B=5")

    reset()
    items = invalid_updates()
    try:
        with transaction.atomic():
            first_count = Entry.objects.bulk_update(items[:1], ["quantity"])
            Entry.objects.bulk_update(items[1:], ["quantity"])
    except IntegrityError:
        pass
    else:
        raise AssertionError("invalid outer transaction accepted")
    assert first_count == 1 and read_rows() == [("A", 2), ("B", 5)], "outer rollback"
    print("outer atomic: first count=1; second rejected; A=2 B=5")
    print("Django 5.2 SQLite fixture; PostgreSQL, API and concurrency NOT RUN")
finally:
    connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة الدفعة والقراءة المستقلة</summary>
      <ol class="list-decimal ps-5 mt-2 space-y-2 text-sm leading-7">
        <li>الدفعة العادية ترفض التكرار، ولا يبقى B رغم وجوده قبل A في الدفعة. القراءة بعد الخروج من الاستدعاء تجد A=2 فقط. اختبار C وحده يرفض الكمية السالبة؛ لا نفترض وصول الدفعة الأولى إلى C أصلًا.</li>
        <li>مع تجاهل التعارض ترجع قائمة من ثلاثة كائنات في هذه العينة، وكل PK فيها غير معيّن. لا تعتبر طول القائمة عدد الصفوف الجديدة ولا غياب PK دليلًا على عدم حفظ أي صف.</li>
        <li>القراءة الفعلية تعيد A=2 وB=5 فقط، وC غائب. B هو السجل الجديد الوحيد في نقطة البداية المعروفة؛ A ما تغير، وC لم يظهر. عدم ظهور سجل من دفعة مجهولة لا يحدد وحده سبب رفضه؛ نستخدم هنا حالات اختبار معلومة وقيدًا منفصلًا.</li>
        <li>إذا كان العقد يشترط قبول الدفعة كلها أو رفضها كلها، النتيجة الجزئية ليست نجاحًا للشرط. وإذا يسمح بنتائج منفصلة، سجّل هوية كل بند وما أُنشئ أو بقي أو رُفض أو لم يتأكد؛ لا تعِد إرسال الدفعة أو تستبدل تعارضات لم يوافق عليها المستخدم.</li>
        <li>في تجربة التحديث الأولى، نرسل A مرتين بقيمتي 7 و8 في دفعة واحدة: العدد 1، وA=7 وB=5. في دفعتين بحجم 1: العدد 2 لكن A=8 وB=5؛ صف واحد مختلف عن الأصل رغم عدّ تحديثين.</li>
        <li>إذا كان المرجع الثاني PK غير موجود، لا ينشئه bulk_update؛ العدد 1، وA=7 وB=5، والهوية الغائبة ما زالت غائبة. في حالة المقارنة الصحيحة بهويتين موجودتين مختلفتين: العدد 2، وA=7 وB=8.</li>
        <li>نفس العدد 2 لا يثبت تحديث هويتين مختلفتين. إذا كان عقد مشروعك يطلب هويات فريدة، افحصها قبل التنفيذ وحدد سياسة الغائب والتعارض. قارِن الهوية والقيم بقراءة مستقلة، لا طول القائمة أو عدّ التحديث وحده. هذه تجربة متسلسلة لا تثبت معالجة تعديل متزامن.</li>
        <li><strong>أربع تجارب إضافية:</strong> تحديث A=2 وB=5 بنفس القيم يرجع 2، لكن القراءة تؤكد القيم لم تتغير. هذا لا يعني عدم تنفيذ UPDATE أو عدم وجود آثار أخرى. وفي استدعاء bulk_update واحد بحجم دفعة 1، يرصد الحارس أول عبارة UPDATE نجحت والثانية رُفضت بقيد الكمية؛ بعد الخروج يعود A=2 وB=5، رغم بقاء القيم المقترحة في كائنات Python.</li>
        <li>استدعاءان منفصلان في autocommit: الأول يرجع 1 ويحفظ A=7، والثاني يرفض B=-1؛ القراءة A=7 B=5. أما استدعاءان داخل atomic واحدة: الأول يرجع 1 ثم يفشل الثاني، ونلتقط الخطأ خارج atomic؛ القراءة A=2 B=5. حجم الدفعة لا يحدد وحده حد المعاملة. عدد راجع من تحديث داخلي ليس إيصال التزام بالمعاملة.</li>
      </ol>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> أزل unique أو قيد الكمية في نسخة تدريبية ثانية. يجب أن تكشف التأكيدات غياب الضمان. في مشروعك اختر عقد الدفعة من المتطلبات، واختبر المحرك والقيود الفعليين في بيئة مأذونة، اقرأ الهوية والقيمة بعد كل حالة، وسجّل دليلك في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi>. هذه تجربة SQLite متسلسلة، لا ترحيل PostgreSQL أو API أو صلاحيات أو تزامن. <a href="https://docs.djangoproject.com/en/5.2/ref/models/querysets/#bulk-create" class="inline-flex min-h-[44px] items-center underline">مرجع Django 5.2: bulk_create</a> · <a href="https://docs.djangoproject.com/en/5.2/ref/models/querysets/#bulk-update" class="inline-flex min-h-[44px] items-center underline">bulk_update</a>. مثال للنسخ، لا تنزيل مستقل.</p>
    <!-- reader-example-return:django-bulk-conflicts-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-create-or-compare-proof">
    <h4 id="django-create-or-compare-proof" class="text-lg font-black">مختبر Django: رجع get_or_create بدون خطأ، هل تغيّرت الكمية؟</h4>
    <p class="mt-2 leading-7">في سجل تدريبي نفترض أن هوية الطلب هي زوج <bdi dir="ltr"><code>(team, ref)</code></bdi> فريد في قاعدة البيانات، والكمية قيمة منفصلة. عقد الإنشاء في المثال: تكرار نفس الهوية والقيمة يعيد السجل القديم؛ نفس الهوية بقيمة مختلفة تعارض، لا تحديث تلقائي. هذا ليس حكمًا معتمدًا لكل نظام أو تصميمًا كاملًا لمنع تكرار العمليات.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>إنشاء أو قراءة</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>get_or_create</code></bdi> يبحث بالحقول الممرّرة خارج defaults؛ إذا وجد السجل لا يطبق defaults عليه.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>تحديث صريح</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>update_or_create</code></bdi> يحدّث الحقول في defaults للسجل الموجود. لا تستبدل الأولى بالثانية إذا العقد يرفض تغيير البيانات عند التكرار.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> أول طلب A/R1 كميته 2. طلب ثانٍ بنفس الهوية ولكن كمية 3. هل <bdi dir="ltr"><code>created=False</code></bdi> يعني وصول القيمة الجديدة؟ وماذا إذا جعلنا الكمية جزءًا من البحث بدل defaults، مع أن القيد الفريد لا يشملها؟ وهل استدعاء دالة تحسب القيمة الافتراضية داخل معاملة يثبت أن الصف التزم؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>django_create_or_compare_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python django_create_or_compare_lab.py</code></bdi> في بيئة تدريب منفصلة فيها Django 5.2 ودون <bdi dir="ltr">-O</bdi>. قاعدة SQLite جديدة بالذاكرة، لا تشغّل الكود في shell مشروعك. نقارن القراءة الفعلية لكل صف بعد العمليات المتسلسلة، لا قيمة created فقط.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_create_or_compare_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الإنشاء أو المقارنة">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone file, never inside manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()
from django.db import models, connection, IntegrityError, transaction

class Entry(models.Model):
    team = models.CharField(max_length=10)
    ref = models.CharField(max_length=10)
    quantity = models.PositiveIntegerField()

    class Meta:
        app_label = "training"
        constraints = [
            models.UniqueConstraint(
                fields=["team", "ref"], name="unique_team_ref"
            )
        ]

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(Entry)

def rows():
    return list(Entry.objects.order_by("team", "ref").values_list(
        "team", "ref", "quantity"
    ))

def create_or_compare(team, ref, quantity):
    obj, created = Entry.objects.get_or_create(
        team=team, ref=ref, defaults={"quantity": quantity}
    )
    if created:
        return "CREATED", obj.pk
    if obj.quantity == quantity:
        return "SAME", obj.pk
    return "CONFLICT", obj.pk

try:
    status, first = create_or_compare("A", "R1", 2)
    assert status == "CREATED"
    assert rows() == [("A", "R1", 2)]
    print("first: CREATED, A/R1=2")

    observed = create_or_compare("A", "R1", 2)
    assert observed == ("SAME", first)
    observed = create_or_compare("A", "R1", 3)
    assert observed == ("CONFLICT", first)
    assert rows() == [("A", "R1", 2)]
    print("repeat: SAME; changed input: CONFLICT; A/R1 still 2")

    obj, created = Entry.objects.get_or_create(
        team="A", ref="R1", defaults={"quantity": 3}
    )
    assert not created and obj.pk == first and obj.quantity == 2
    assert rows() == [("A", "R1", 2)]
    print("defaults are not updates: created=False, stored=2")

    try:
        with transaction.atomic():
            Entry.objects.get_or_create(team="A", ref="R1", quantity=3)
    except IntegrityError:
        assert rows() == [("A", "R1", 2)]
        print("quantity in lookup: duplicate rejected; original remains")
    else:
        raise AssertionError("expected unique constraint rejection")

    status, second = create_or_compare("B", "R1", 5)
    assert status == "CREATED" and second != first
    assert rows() == [("A", "R1", 2), ("B", "R1", 5)]
    print("same ref in another team: new row, B/R1=5")

    # A separate, deliberately chosen UPDATE contract, not a retry.
    obj, created = Entry.objects.update_or_create(
        team="A", ref="R1", defaults={"quantity": 3}
    )
    assert not created and obj.pk == first
    assert rows() == [("A", "R1", 3), ("B", "R1", 5)]
    print("explicit update: created=False, A/R1=3; B/R1 unchanged")
    # Record when a callable runs; only local in-memory markers.
    called = []
    committed = []
    def record(label, quantity):
        def evaluate():
            called.append(label)
            return quantity
        return evaluate

    obj, created = Entry.objects.get_or_create(
        team="A", ref="R1", defaults={"quantity": record("unused", 99)}
    )
    assert not created and obj.quantity == 3 and called == []
    obj, created = Entry.objects.get_or_create(
        team="C", ref="R2", defaults={"quantity": record("get-create", 6)}
    )
    assert created and obj.quantity == 6 and called == ["get-create"]
    obj, created = Entry.objects.get_or_create(
        team="C", ref="R2", defaults={"quantity": record("get-repeat", 8)}
    )
    assert not created and obj.quantity == 6 and called == ["get-create"]
    print("callable defaults: existing skipped; C/R2 created=6; replay skipped")

    # This is a distinct, explicitly chosen create/update contract.
    def create_or_update():
        return Entry.objects.update_or_create(
            team="D", ref="R3",
            defaults={"quantity": record("update", 9)},
            create_defaults={"quantity": record("create", 4)}
        )
    obj, created = create_or_update()
    assert created and obj.quantity == 4
    d_id = obj.pk
    assert called == ["get-create", "create"]
    obj, created = create_or_update()
    assert not created and obj.pk == d_id and obj.quantity == 9
    assert called == ["get-create", "create", "update"]
    baseline = [("A","R1",3), ("B","R1",5), ("C","R2",6), ("D","R3",9)]
    assert rows() == baseline
    print("create_defaults and defaults: D/R3 created=4, updated=9; separate calls")

    try:
        with transaction.atomic():
            obj, created = Entry.objects.get_or_create(
                team="E", ref="R4", defaults={"quantity": record("rolled", 7)}
            )
            assert created and obj.quantity == 7
            assert rows() == baseline + [("E","R4",7)]
            transaction.on_commit(lambda: committed.append("rolled"))
            assert committed == []
            raise ValueError("synthetic rollback")
    except ValueError as exc:
        assert str(exc) == "synthetic rollback"
    else:
        raise AssertionError("expected rollback")
    assert rows() == baseline
    assert called == ["get-create", "create", "update", "rolled"]
    assert committed == []
    print("outer rollback: callable ran; created row absent; on_commit not called")

    with transaction.atomic():
        obj, created = Entry.objects.get_or_create(
            team="E", ref="R4", defaults={"quantity": record("retry-create", 8)}
        )
        assert created and obj.quantity == 8
        transaction.on_commit(lambda: committed.append("E/R4"))
        assert committed == []
    assert rows() == baseline + [("E","R4",8)]
    assert called == ["get-create", "create", "update", "rolled", "retry-create"]
    assert committed == ["E/R4"]
    print("outer commit: E/R4=8; five exact rows; one on_commit marker")
    print("SQLite fixture; permissions, concurrency, API and PostgreSQL NOT RUN")
finally:
    connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف معنى created ونتيجة القراءة بعد كل محاولة</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>أول إنشاء A/R1 بكمية 2 يعطي CREATED. نفس القيمة تعيد SAME، وتغييرها إلى 3 يعطي CONFLICT في دالة المقارنة. المعرّف والصف المخزّن لم يتغيّرا.</li>
        <li>استدعاء get_or_create مباشرةً مع defaults لكمية 3 يعيد created=False وكمية 2 من السجل. created=False لا يثبت توافق البيانات الجديدة مع المخزّنة. وضع الكمية في شروط البحث يجعل محاولة الإنشاء تتعارض مع القيد الفريد؛ لا نعتبر الخطأ تحديثًا، ونلتقطه خارج المعاملة.</li>
        <li>نفس المرجع R1 للفريق B مسموح في هذا العقد ويعطي صفًا منفصلًا بقيمة 5. إزالة team من نطاق المقارنة تكسر هذا السلوك. وجود القيد هنا لا يثبت أن طالبًا مخوّل بالكتابة للفريق.</li>
        <li>في مسار تحديث صريح منفصل، update_or_create يعيد created=False أيضًا، لكن قراءة A/R1 تعطي 3، وB/R1 تبقى 5. نفس العلامة تحمل معنى مختلفًا بحسب العملية واختبار القيمة الفعلية.</li>
        <li><strong>قيمة افتراضية قابلة للاستدعاء:</strong> عند وجود A/R1 أو إعادة قراءة C/R2 لا تُستدعى دالة defaults في get_or_create حسب هذه الحالات؛ عند إنشاء C/R2 تُستدعى مرة وتخزن 6. في Django 5.2، عند تمرير create_defaults وdefaults منفصلين في update_or_create، ينشأ D/R3 بكمية 4 من الأولى، ثم يتغير إلى 9 من الثانية بنفس المعرّف. نقرأ الصفوف الأربعة ونقارن سجل استدعاء الدوال أيضًا.</li>
        <li><strong>استدعاء الدالة ليس التزامًا:</strong> ننشئ E/R4 بكمية 7 داخل atomic، فتعمل دالة القيمة ويظهر created=True، لكن رفع الاستثناء داخل atomic والتقاطه خارجها يلغي الصف؛ علامة الدالة في قائمة Python تبقى، وon_commit لا يعمل. في محاولة تدريبية جديدة صريحة بكمية 8 يلتزم الصف، ثم تظهر علامة on_commit واحدة بعد الالتزام، ونقرأ خمسة صفوف بالقيم الصحيحة. القائمة في الذاكرة ليست إرسالًا أو ضمان تنفيذ مرة واحدة؛ لا تضع آثارًا خارجية غير قابلة للعكس داخل دالة defaults. on_commit ليس طابورًا دائمًا ولا دليلًا على وصول إشعار.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>جرّب كسر العقد:</strong> قارن created وحده بدل مقارنة الكمية، أو استبدل get_or_create في دالة الإنشاء بـ update_or_create، أو احذف القيد الفريد، أو احذف team من نطاق البحث. افحص أن التأكيدات تكشف التعارض أو الكتابة غير المطلوبة. في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل الهوية والحقول التي تُقارن وحدود التفرد ونتيجة القراءة، وحدّد إذا المطلوب إنشاء أو تعديل معتمد. هذه تجربة ORM متسلسلة على مدخلات صحيحة الشكل، لا قفل أو اختبار تزامن أو صلاحيات أو ترحيل PostgreSQL أو API. لا تعتمدها كضمان إعادة محاولة عملية لها آثار جانبية. <a href="https://docs.djangoproject.com/en/5.2/ref/models/querysets/#update-or-create" class="underline">توثيق update_or_create في Django 5.2</a> · <a href="https://docs.djangoproject.com/en/5.2/topics/db/transactions/#performing-actions-after-commit" class="underline">توثيق on_commit</a> (تحتاج إنترنت). <a href="/learn/backend-architecture-api-contracts#api-replay-body-meaning-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مقارنة معنى مدخل إعادة المحاولة في عقد API</a>. مثال للنسخ، لا ملف تنزيل مستقل.</p>
    <!-- reader-example-return:django-create-or-compare-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-f-expression-proof">
    <h4 id="django-f-expression-proof" class="text-lg font-black">مختبر Django 5.2: عدّلت العنوان، ليش زادت الكمية مرة ثانية؟</h4>
    <p class="mt-2 leading-7">في Django 5.2، تعيين <bdi dir="ltr"><code>F("quantity") + 1</code></bdi> على كائن نموذج لا يحسب العدد في Python؛ قاعدة البيانات تنفّذ التعبير عند الحفظ. التعبير يبقى على الكائن بعد الحفظ في هذا الإصدار، وقد يُطبّق مرة ثانية عند حفظ نفس الكائن. لا تعمّم السلوك على إصدار آخر دون اختبار.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>الحالة المخزّنة</strong><p class="mt-1 text-sm leading-7">الكمية 10 ثم 11، وبعد حفظ عام لتعديل العنوان تصبح 12 رغم عدم طلب زيادة ثانية.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>إعادة القراءة وحدود التحديث</strong><p class="mt-1 text-sm leading-7">إعادة القراءة تستبدل التعبير بالقيمة المحفوظة. تحديث العنوان وحده يستبعد الكمية من عملية الكتابة المحددة، لكنه لا يزيل التعبير من الكائن القديم.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> سبعة سجلات تدريبية تبدأ بكمية 10. أيها يتغير إلى 12؟ وهل قراءة قيمة محدثة من قاعدة البيانات تعني أن كل نسخة من الكائن في Python أصبحت حديثة؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>django_f_expression_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python django_f_expression_lab.py</code></bdi> في بيئة تدريب منفصلة فيها Django 5.2 ودون <bdi dir="ltr">-O</bdi>. ينشئ جدولًا بقاعدة SQLite جديدة بالذاكرة، مع فحص نسخة الإطار صراحة. لا تستخدم shell مشروعك.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_f_expression_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تعبير F بعد الحفظ">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone Django 5.2 fixture, not manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

assert django.VERSION[:2] == (5, 2), "Use Django 5.2 for this fixture"
settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()
from django.db import models, connection
from django.db.models import F

class Item(models.Model):
    ref = models.CharField(max_length=10, unique=True)
    title = models.CharField(max_length=30)
    quantity = models.PositiveIntegerField()

    class Meta:
        app_label = "training"

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(Item)

def new(ref):
    return Item.objects.create(ref=ref, title="old", quantity=10)

def read(ref):
    return Item.objects.values_list("title", "quantity").get(ref=ref)

def increment(obj):
    obj.quantity = F("quantity") + 1
    obj.save(update_fields=["quantity"])
    assert read(obj.ref) == ("old", 11)
    assert not isinstance(obj.quantity, int)

try:
    a, b, c, d, e, f, g = [new(ref) for ref in "ABCDEFG"]

    increment(a)
    a.title = "new"
    a.save()
    assert read("A") == ("new", 12)
    print("A: second general save reapplies F; stored=12")

    increment(b)
    b.refresh_from_db()
    assert b.quantity == 11
    b.title = "new"
    b.save()
    assert read("B") == ("new", 11)
    print("B: refresh then save; stored=11")

    increment(c)
    c.title = "new"
    c.save(update_fields=["title"])
    assert read("C") == ("new", 11)
    assert not isinstance(c.quantity, int)
    print("C: title-only save; stored=11, expression remains")
    c.save()
    assert read("C") == ("new", 12)
    print("C: later general save reapplies F; stored=12")

    affected = Item.objects.filter(pk=d.pk).update(quantity=F("quantity") + 1)
    assert affected == 1 and read("D") == ("old", 11)
    assert d.quantity == 10
    d.title = "new"
    d.save(update_fields=["title"])
    assert read("D") == ("new", 11)
    print("D: separate update; stale object=10; title-only save preserves 11")
    d.refresh_from_db()
    assert d.quantity == 11

    increment(e)
    e.refresh_from_db(fields=["title"])
    assert e.title == "old" and not isinstance(e.quantity, int)
    e.title = "new"
    e.save()
    assert read("E") == ("new", 12)
    print("E: refresh title only; F remains; general save=12")

    increment(f)
    f.title = "new"
    f.refresh_from_db(fields=["quantity"])
    assert f.title == "new" and f.quantity == 11
    assert read("F") == ("old", 11)
    f.save(update_fields=["title"])
    assert read("F") == ("new", 11)
    print("F: refresh quantity only; local title retained; stored=11")

    affected = Item.objects.filter(pk=g.pk).update(quantity=F("quantity") + 1)
    assert affected == 1 and read("G") == ("old", 11)
    assert g.quantity == 10
    g.title = "new"
    g.save()
    assert read("G") == ("new", 10)
    print("G: stale integer saved generally; stored reverted to 10")

    assert list(Item.objects.order_by("ref").values_list(
        "ref", "title", "quantity"
    )) == [
        ("A", "new", 12), ("B", "new", 11),
        ("C", "new", 12), ("D", "new", 11),
        ("E", "new", 12), ("F", "new", 11), ("G", "new", 10),
    ]
    print("Django 5.2 SQLite fixture; concurrency, API and PostgreSQL NOT RUN")
finally:
    connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ترتيب الكتابات ونتيجة القراءة</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>A: الحفظ الأول يعطي 11. الكائن لا يزال يحمل التعبير، لذا الحفظ العام التالي يحدّث العنوان ويزيد الكمية إلى 12، رغم أن النية تعديل العنوان فقط.</li>
        <li>B: بعد الحفظ الأول استدعينا refresh_from_db فصار حقل الكائن 11. الحفظ التالي يغير العنوان وتبقى الكمية 11 في هذه العينة المتسلسلة.</li>
        <li>C: حفظ العنوان فقط بـ update_fields لا يكتب الكمية، لكنه لا يزيل التعبير المتبقي. حفظ عام لاحق يعيد تطبيقه فتصل الكمية إلى 12.</li>
        <li>D: update ينفذ الزيادة في قاعدة البيانات، والكائن القديم ما زال يحمل 10. حفظ العنوان وحده يحمي الكمية 11 في العملية المحددة؛ ثم إعادة القراءة تعرض 11. لا تستخدم الكائن القديم كأنه نسخة حديثة.</li>
        <li>E: إعادة قراءة العنوان فقط بـ <bdi dir="ltr"><code>refresh_from_db(fields=["title"])</code></bdi> لا تستبدل تعبير F المخزّن في حقل الكمية داخل الكائن. الحفظ العام التالي يعيد تطبيقه فتصل الكمية إلى 12. نجاح إعادة القراءة الجزئية لا يعني أن كل الحقول حديثة.</li>
        <li>F: عدّلنا العنوان محليًا إلى new، ثم أعدنا قراءة الكمية فقط. الكائن صار يحمل كمية 11 وعنوان new، لكن القراءة المستقلة من الجدول تؤكد أن العنوان ما زال old. حفظ العنوان فقط يثبّت new دون زيادة الكمية مجددًا. إعادة القراءة الكاملة في هذه اللحظة كانت ستستبدل المسودة المحلية أيضًا؛ اختر حدود القراءة والكتابة حسب العمل المطلوب.</li>
        <li>G: تحديث QuerySet يغيّر الكمية إلى 11، لكن الكائن السابق يحمل العدد القديم 10 (ليس تعبيرًا). حفظه العام لتعديل العنوان يعيد الكمية إلى 10 رغم نجاح الزيادة السابقة. قارِن D مع G؛ المشكلة هنا كتابة قيمة قديمة لا تكرار F. لا نستنتج من هذا المثال المتسلسل منع فقد التحديثات عند التزامن.</li>
      </ol>
    </details>
    <div class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <h5 class="font-black">ليش النتيجة ممكن تختلف في Django 6.0؟</h5>
      <p class="mt-2 text-sm leading-7">بحسب <a href="https://docs.djangoproject.com/en/6.0/ref/models/expressions/#f-assignments-are-refreshed-after-model-save" class="underline">توثيق Django 6.0 الرسمي</a>، تغيّر سلوك الحقل الذي حُفظ بتعبير F: في SQLite وPostgreSQL وOracle يسترجع Django قيمة الحقل بعد الحفظ، بينما يؤجّل قراءتها في MySQL وMariaDB. لذلك لا تتوقع تكرار الزيادة من نفس الكائن بنفس الطريقة في 6.0. لكن هذا لا يجعل كائنًا قديمًا آخر حديثًا بعد QuerySet.update.</p>
      <p class="mt-2 text-sm leading-7"><strong>مقارنة منفصلة على SQLite:</strong> في نسختين تدريبيتين معزولتين من الملف أعلاه، استخدم 5.2 في واحدة و6.0 في الأخرى، بدون تغيير اعتماد مشروعك. غيّر تأكيد النسخة فقط إلى <bdi dir="ltr"><code>assert django.VERSION[:2] in ((5, 2), (6, 0))</code></bdi>، وأبقِ الإعداد وتعريفي new وread. استبدل كل شيء بدءًا من <bdi dir="ltr"><code>def increment</code></bdi> إلى نهاية الملف بالمقطع التالي. ليس ملف تنزيل مستقلًا.</p>
      <pre data-django-f-version-probe dir="ltr" aria-label="مقطع مقارنة إصدار Django" class="mt-2 max-w-full overflow-x-auto whitespace-pre text-left text-xs leading-6">try:
    a = new("A")
    a.quantity = F("quantity") + 1
    a.save(update_fields=["quantity"])
    is_six = django.VERSION[:2] == (6, 0)
    assert read("A") == ("old", 11)
    assert isinstance(a.quantity, int) == is_six
    if is_six:
        assert a.quantity == 11
    a.title = "new"
    a.save()
    expected = 11 if is_six else 12
    assert read("A") == ("new", expected)
    print("instance F:", "number" if is_six else "expression", expected)

    b = new("B")
    assert b.quantity == 10
    affected = Item.objects.filter(pk=b.pk).update(quantity=F("quantity") + 1)
    assert affected == 1 and read("B") == ("old", 11)
    assert b.quantity == 10
    b.title = "new"
    b.save()
    assert read("B") == ("new", 10)
    print("separate stale object:", read("B")[1])
finally:
    connection.close()</pre>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <p class="min-w-0 rounded-lg border border-[var(--border-color)] p-2"><strong>Django 5.2.20 + SQLite:</strong> حقل الكائن A يبقى تعبيرًا، وبعد حفظ العنوان يصل المخزّن إلى 12. كائن B القديم يعيد الكمية إلى 10.</p>
        <p class="min-w-0 rounded-lg border border-[var(--border-color)] p-2"><strong>Django 6.0 + SQLite:</strong> حقل A يرجع عددًا 11 بعد الحفظ، وحفظ العنوان يبقي 11. كائن B القديم يعيد الكمية إلى 10 أيضًا.</p>
      </div>
      <p class="mt-2 text-xs leading-6 text-[var(--text-muted)]">المشاهدات لحالتين متسلسلتين في كل بيئة تدريبية مع SQLite بالذاكرة. محركات قواعد البيانات الأخرى مذكورة حسب التوثيق فقط ولم تُشغّل هنا. لا فحص API أو تزامن أو مشروع حقيقي.</p>
    </div>
    <p class="mt-3 leading-7"><strong>جرّب كسر العقد:</strong> احذف إعادة القراءة في B، أو اجعل حفظ العنوان في C عامًا، أو احذف update_fields في حفظ D. راقب التأكيد الذي يكشف قيمة مغايرة. في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل إصدار Django، الحقل المُراد تغييره، القيم المقروءة بعد كل كتابة وما بقي في الكائن. تحديد الحقول وإعادة القراءة ليسا حلًا عامًا للتزامن أو إعادة طلب مكرر. هذه عينة متسلسلة على Django 5.2 وSQLite فقط، بلا API أو قفل أو PostgreSQL أو مخزون حقيقي. <a href="/learn/django-backend#django-queryset-cache-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين الكائن والمجموعة المقروءة سابقًا</a>. مثال للنسخ، لا تنزيل مستقل.</p>
    <!-- reader-example-return:django-f-expression-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-related-filter-proof">
    <h4 id="django-related-filter-proof" class="text-lg font-black">مختبر Django: شرطا فلترة، هل لازم يطابقهما نفس الطلب؟</h4>
    <p class="mt-2 leading-7">في تقرير BorrowHub التدريبي، نريد المعدّات التي لها <strong>طلب واحد على الأقل</strong> معلّق وكميته 2 أو أكثر في الطلب نفسه. ليست قاعدة توفر أو صلاحية معتمدة. العلاقة من المعدّة إلى الطلبات متعددة، لذلك وضع الشرطين في استدعاء filter واحد غير توزيع الشرطين على استدعاءين متتابعين.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>المعدّة A</strong><p>طلب معلّق بكمية 1 وطلب معتمد بكمية 3. كل شرط يتحقق في طلب مختلف، لكن لا يوجد طلب واحد يحقق الشرطين.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>المعدّة B</strong><p>طلبان معلّقان بكميتين 2 و3. كلاهما يحقق الشرطين؛ المطلوب في التقرير ظهور المعدّة نفسها مرة واحدة.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>C وD</strong><p>C لديها طلب معتمد بكمية 4، وD بلا طلبات.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>E</strong><p>طلب معلّق واحد بكمية 2. يحقق الشرط عند الحد تمامًا.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> هل <bdi dir="ltr"><code>distinct()</code></bdi> يكفي إذا كانت المعدّة A ضمن النتيجة الخطأ؟ ماذا يرجع استعلام وجود طلب مطابق أو عدم وجوده؟ وهل استدعاء exclude بالشرطين هو فعلًا متمم فلتر واحد بهما؟ بعدها نغيّر سؤال التقرير: بدنا عدد الطلبات المعلّقة فقط لكل معدّة، حتى لو العدد صفر، بغضّ النظر عن الكمية. هل العد قبل تطبيق الفلتر أو بعده يعطي نفس العدد؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>django_related_filter_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python django_related_filter_lab.py</code></bdi> داخل مجلد وبيئة Python منفصلين فيها Django 5.2. لا تستخدم shell مشروعك؛ يعرّف AppConfig تدريبيًا صغيرًا وينشئ جدولين في SQLite بالذاكرة فقط، مع قياس معرّفات النتائج المرتبة. مثال للنسخ، لا تنزيل مستقل.</p>
    <p class="mt-2 text-sm leading-7">إذا عُطلت تأكيدات Python بخيار <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف قبل الإعداد. رسالة Checks not run تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_related_filter_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر شروط العلاقة في Django">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone Django 5.2 fixture, not manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.apps import AppConfig
from django.conf import settings
from pathlib import Path

assert django.VERSION[:2] == (5, 2), "Use Django 5.2 for this fixture"

class TrainingConfig(AppConfig):
    name = __name__
    label = "training"
    path = str(Path.cwd())

settings.configure(
    INSTALLED_APPS=[__name__ + ".TrainingConfig"],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()
from django.db import models, connection
from django.db.models import Count, Exists, Min, OuterRef, Q

class Equipment(models.Model):
    code = models.CharField(max_length=8, primary_key=True)

    class Meta:
        app_label = "training"

class Request(models.Model):
    equipment = models.ForeignKey(
        Equipment, related_name="requests", on_delete=models.CASCADE
    )
    status = models.CharField(max_length=12)
    qty = models.PositiveIntegerField()

    class Meta:
        app_label = "training"

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(Equipment)
    schema.create_model(Request)

try:
    Equipment.objects.bulk_create([Equipment(code=x) for x in "ABCDE"])
    Request.objects.bulk_create([
        Request(equipment_id=code, status=status, qty=qty)
        for code, status, qty in [
            ("A", "pending", 1), ("A", "approved", 3),
            ("B", "pending", 2), ("B", "pending", 3),
            ("C", "approved", 4), ("E", "pending", 2),
        ]
    ])
    same = Equipment.objects.filter(
        requests__status="pending", requests__qty__gte=2
    )
    split = Equipment.objects.filter(requests__status="pending").filter(
        requests__qty__gte=2
    )
    matching_request = Request.objects.filter(
        equipment_id=OuterRef("pk"), status="pending", qty__gte=2
    )

    def check(label, query, expected):
        ids = list(query.order_by("code").values_list("code", flat=True))
        assert ids == expected, (label, ids)
        print(label + ":", ids)

    check("same raw", same, ["B", "B", "E"])
    check("split raw", split, ["A", "B", "B", "B", "B", "E"])
    check("same distinct", same.distinct(), ["B", "E"])
    check("split distinct", split.distinct(), ["A", "B", "E"])
    check("exists", Equipment.objects.filter(Exists(matching_request)),
          ["B", "E"])
    check("not exists", Equipment.objects.filter(~Exists(matching_request)),
          ["A", "C", "D"])
    # A has both conditions, but on different related rows.
    matching_rows = Request.objects.filter(status="pending", qty__gte=2)
    check("exclude two conditions", Equipment.objects.exclude(
        requests__status="pending", requests__qty__gte=2
    ), ["C", "D"])
    check("exclude matching rows", Equipment.objects.exclude(
        requests__in=matching_rows
    ), ["A", "C", "D"])
    # New report question: count all pending requests per equipment,
    # with zero for equipment that has no pending request.
    def check_counts(label, query, expected):
        counts = list(query.order_by("code").values_list("code", "total"))
        assert counts == expected, (label, counts)
        print(label + ":", counts)

    check_counts("filter before count",
        Equipment.objects.filter(requests__status="pending").annotate(
            total=Count("requests")),
        [("A", 1), ("B", 2), ("E", 1)])
    check_counts("count before filter",
        Equipment.objects.annotate(total=Count("requests")).filter(
            requests__status="pending"),
        [("A", 2), ("B", 4), ("E", 1)])
    check_counts("distinct count before filter",
        Equipment.objects.annotate(total=Count("requests", distinct=True)).filter(
            requests__status="pending"),
        [("A", 2), ("B", 2), ("E", 1)])
    check_counts("conditional count, all equipment",
        Equipment.objects.annotate(total=Count(
            "requests", filter=Q(requests__status="pending"))),
        [("A", 1), ("B", 2), ("C", 0), ("D", 0), ("E", 1)])

    # New ordering contract: one row per matching equipment, ordered by
    # the smallest qualifying quantity, then code for a stable tie.
    related_order = same.order_by("requests__qty", "code").values_list(
        "code", flat=True).distinct()
    related_ids = list(related_order)
    assert related_ids == ["B", "E", "B"], related_ids
    select_sql = str(related_order.query).split(" FROM ", 1)[0]
    assert '"training_request"."qty"' in select_sql
    print("distinct with related order:", related_ids)

    # Merely removing the related order changes the report's sort contract.
    single_key = same.order_by("code").values_list("code", flat=True).distinct()
    assert list(single_key) == ["B", "E"]
    ordered = Equipment.objects.annotate(
        min_qty=Min("requests__qty", filter=Q(
            requests__status="pending", requests__qty__gte=2))
    ).filter(min_qty__isnull=False).order_by(
        "min_qty", "code").values_list("code", "min_qty")
    observed = list(ordered)
    assert observed == [("B", 2), ("E", 2)], observed
    print("one sort value per equipment:", observed)

    # Another contract: count requests by status, not status AND quantity.
    # An explicit order_by on a non-group field changes this grouping.
    split_groups = list(Request.objects.order_by("qty", "status")
        .values("status").annotate(n=Count("id")).values_list("status", "n"))
    assert split_groups == [("pending", 1), ("pending", 2),
        ("approved", 1), ("pending", 1), ("approved", 1)], split_groups
    assert sum(n for _, n in split_groups) == 6
    print("groups with quantity order:", split_groups)

    correct_groups = list(Request.objects.order_by("status")
        .values("status").annotate(n=Count("id")).values_list("status", "n"))
    assert correct_groups == [("approved", 2), ("pending", 4)], correct_groups
    assert sum(n for _, n in correct_groups) == 6
    print("groups by status only:", correct_groups)

    actual_rows = list(Request.objects.order_by("equipment_id", "id")
                       .values_list("equipment_id", "status", "qty"))
    assert actual_rows == [
        ("A", "pending", 1), ("A", "approved", 3),
        ("B", "pending", 2), ("B", "pending", 3),
        ("C", "approved", 4), ("E", "pending", 2),
    ], actual_rows
    print("six request rows unchanged")
    print("Django 5.2 SQLite fixture; API, authorization and PostgreSQL NOT RUN")
finally:
    connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف معرّفات النتيجة المتوقعة</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li><strong>فلتر واحد:</strong> <bdi dir="ltr">B, B, E</bdi>؛ الشرطان على نفس الطلب. B تظهر مرتين لأن طلبين يطابقان.</li>
        <li><strong>فلتران متتابعان:</strong> <bdi dir="ltr">A, B, B, B, B, E</bdi>؛ يمكن أن يطابق الشرط الأول طلبًا والثاني طلبًا آخر. A دخلت خطأً حسب عقد التقرير، وB لها أربع تركيبات من المطابقات.</li>
        <li><strong>distinct:</strong> يرجع <bdi dir="ltr">B, E</bdi> للأول و<bdi dir="ltr">A, B, E</bdi> للثاني. distinct يزيل التكرار، لكنه لا يصلح عضوية النتيجة الخاطئة.</li>
        <li><strong>Exists مرتبط بالمعدّة:</strong> طلب واحد يحقق الشرطين ويرتبط بمعرّف المعدّة الحالية، فيرجع <bdi dir="ltr">B, E</bdi>. نفي Exists يرجع <bdi dir="ltr">A, C, D</bdi>، أي لا يوجد طلب مطابق في هذه العينة. لا نفترض أن نفي فلترين آخرين له نفس المعنى.</li>
        <li><strong>exclude بالشرطين في استدعاء واحد:</strong> <bdi dir="ltr">C, D</bdi>. اختفت A لأن لديها طلبًا معلّقًا وطلبًا آخر كميته 3؛ الاستبعاد هنا ليس متمم الفلتر الذي يشترط طلبًا واحدًا. إذا كان المطلوب «لا يوجد طلب واحد مطابق»، فإن <bdi dir="ltr"><code>exclude(requests__in=matching_rows)</code></bdi> يرجع <bdi dir="ltr">A, C, D</bdi> مثل نفي Exists في هذه العينة. كل الاستعلامات قراءة، والطلبات الستة بقيت كما هي.</li>
        <li><strong>العدّ قبل الفلترة وبعدها:</strong> للسؤال الجديد، filter على pending ثم annotate بالعد يعطي A=1 وB=2 وE=1، لكنه يستبعد C وD. annotate بالعد ثم filter على pending هنا ينشئ ربطًا إضافيًا بالعلاقة؛ يعدّ A=2 بدل 1 ويضاعف B إلى 4 بسبب تركيبات الصفوف. Count مع distinct=True في الترتيب الثاني يزيل التكرار في B لكنه يبقي A=2 لأنه يعدّ طلباتها كلها، وليس طلبها المعلّق فقط.</li>
        <li><strong>عدّ مشروط يحافظ على كل المعدات:</strong> <bdi dir="ltr"><code>Count("requests", filter=Q(requests__status="pending"))</code></bdi> داخل annotate دون filter خارجي على العلاقة يرجع A=1 وB=2 وC=0 وD=0 وE=1. C عندها طلب معتمد فقط، وD بلا طلبات أصلًا. صفر هنا عدد الطلبات المعلقة، لا حكم على توافر المعدّة أو طلباتها الأخرى. اقرأ كل المعرّفات والأعداد ثم تأكد من بقاء نفس الطلبات الستة.</li>
        <li><strong>distinct مع ترتيب حقل مرتبط:</strong> بعد ترتيب الفلتر الصحيح بحسب كمية الطلب ثم رمز المعدّة، ترجع قائمة المعرّفات B,E,B رغم distinct وvalues_list للرمز وحده. قرأنا SQL الفعلي ووجدنا qty ضمن أعمدة SELECT اللازمة للترتيب، فيختلف صف B ذو الكمية 2 عن صف B ذو الكمية 3. ليست مشكلة تكرار في المفتاح الأساسي نفسه. ترتيب الرمز وحده يعيد B,E، لكنه يغيّر عقد ترتيب الكمية. عند طلب أقل كمية مطابقة لكل معدّة نستخدم قيمة تجميع Min مشروطة، نستبعد NULL لعدم وجود كمية مطابقة، ثم نفرز بها والرمز لكسر التعادل؛ النتيجة (B,2)،(E,2).</li>
        <li><strong>التجميع والترتيب:</strong> عند طلب عدد الطلبات لكل حالة، إضافة ترتيب qty غير المطلوب تقسّم الحالات بحسب الكمية أيضًا. نرى خمس مجموعات، مجموع الأعداد 6 في الحالتين، لكن عقد التقرير يطلب مجموعتين فقط approved=2 وpending=4. نرتب بحقل التجميع status ونفحص كل مجموعة وعددها؛ ليس مجرد المجموع. لم نختبر زمن التنفيذ أو PostgreSQL.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> حدّد في العقد هل الشروط لازم تكون على الصف المرتبط نفسه أم قد تكون على صفوف مختلفة. افحص معرّفات النتيجة بلا تكرار، لا عدد الصفوف فقط. في تقرير العدّ افصل العضوية المطلوبة عن شرط العدّ: هل تظهر المعدات بلا طلبات مطابقة؟ وهل العدد يخص الطلبات المطابقة أم كلها؟ جرّب استخدام distinct على الفلتر الخطأ أو إزالة شرط ربط OuterRef أو عكس Exists، أو استبدال استبعاد الصف المطابق باستبعاد الشرطين؛ يجب أن تفشل التأكيدات. ميّز عقد «لا طلب يجمع الشرطين» عن «غياب الشرطين على مستوى مجموعة الطلبات»، ولا تستنتج المتمم من تشابه تركيب filter وexclude. اكتُب في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> البيانات الاصطناعية، النتيجة المتوقعة والمرصودة أو «لم يُنفّذ». هذا ليس اختبار صلاحيات، API، تزامن، أداء أو PostgreSQL. <a href="https://docs.djangoproject.com/en/5.2/topics/db/queries/#spanning-multi-valued-relationships" class="underline">مرجع Django 5.2 لعلاقات متعددة القيم</a> · <a href="https://docs.djangoproject.com/en/5.2/ref/models/querysets/#distinct" class="underline">مرجع distinct والترتيب</a> · <a href="https://docs.djangoproject.com/en/5.2/topics/db/aggregation/#interaction-with-order-by" class="underline">التجميع مع order_by</a>.</p>
    <!-- reader-example-return:django-related-filter-proof -->
  </section>

  <!-- 4. Native Migrations Mechanism -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. آلية التهجيرات الأصلية (Django Native Migrations)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا تحتاج في Django لأي أداة إضافية للتهجيرات؛ فنظام Migrations مدمج أصيل في نواة الإطار، ويعمل عبر مرحلتين حاسمتين:
    </p>
    <div class="space-y-4 my-4">
      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-1">المرحلة الأولى: توليد ملفات التهجير (makemigrations)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          يقارن Django النماذج المكتوبة بالشيفرة مع حالة ملفات التهجيرات السابقة، ويولد ملفات Python نقية داخل مجلد <code>migrations/</code> تحتوي على عمليات صريحة (مثل <code>CreateModel</code> أو <code>AddField</code>).
        </p>
        <code class="block mt-2 text-xs bg-[var(--bg-main)] p-2 rounded text-[var(--accent)] font-mono" dir="ltr">python manage.py makemigrations</code>
      </div>
      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-1">المرحلة الثانية: تطبيق التهجيرات على PostgreSQL (migrate)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          يترجم Django ملفات التهجيرات إلى أوامر SQL قياسية (DDL) وينفذها داخل معاملات ذرية على PostgreSQL افتراضيًا عند قابلية العمليات لذلك، إلا إذا غُيّر إعداد atomic؛ لا تفترض ذرية كل ترحيل. يسجل كل ملف تم تطبيقه في جدول النظام <code>django_migrations</code> لمنع تكرار التنفيذ.
        </p>
        <code class="block mt-2 text-xs bg-[var(--bg-main)] p-2 rounded text-[var(--accent)] font-mono" dir="ltr">python manage.py migrate</code>
      </div>
    </div>

    <div class="callout warning my-6">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>القاعدة الذهبية لإدارة التهجيرات في Django</span>
      </div>
      <p class="leading-7">
        لا تعدل أبداً ملفات التهجيرات التي طُبقت بالفعل على بيئة الإنتاج أو شاركها زملاؤك في الفريق؛ إذا أردت تعديل حقل، أجرِ التعديل في النموذج البرمجي (Model) وولّد تهجيراً جديداً تالياً. احفظ كافة ملفات <code>migrations/*.py</code> في مستودع Git وتجاهل فقط ملفات التخزين المؤقت <code>__pycache__</code>.
      </p>
    </div>
  </div>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="django-historical-model-proof">
      <h4 id="django-historical-model-proof" class="text-lg font-black">مختبر Django: لماذا يفشل Model الحالي داخل ترحيل قديم؟</h4>
      <p class="mt-2 leading-7">عند تشغيل ترحيل بيانات قديم من مشروع جديد، قد يكون كود Model الحالي سبق مخطط قاعدة البيانات. في العينة لدينا عمود legacy_code في الحالة 0001؛ الترحيل 0002 يملأ display من القيمة الأصلية ثم يعيد تسمية العمود إلى item_code. لا تستخدم نموذج اليوم على افتراض أن اسمه وحقوله موجودة عند كل خطوة. داخل RunPython نعتمد النموذج التاريخي من <bdi dir="ltr"><code>apps.get_model("training", "Item")</code></bdi> ونختار اتصال محرّر المخطط نفسه.</p>
      <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>django_historical_model_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python django_historical_model_lab.py</code></bdi> في مجلد Python 3.11+ وDjango 5.2 منفصل مع SQLite بالذاكرة. لا تستعمل manage.py أو إعدادات مشروع حقيقي؛ العمليات هنا من Django Migration وProjectState الفعليتين، وليست محاكاة نصية. لا ملفات ترحيل أو سجل django_migrations أو خادم خارجي. شغّل دون -O ودون PYTHONOPTIMIZE؛ رسالة Checks not run تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_historical_model_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر النموذج التاريخي">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from pathlib import Path
from django.apps import AppConfig
from django.conf import settings

assert django.VERSION[:2] == (5, 2), "Use Django 5.2 for this fixture"

class TrainingConfig(AppConfig):
    name = __name__
    label = "training"
    path = str(Path.cwd())

settings.configure(
    INSTALLED_APPS=[__name__ + ".TrainingConfig"],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()
from django.db import connection, models, migrations, OperationalError
from django.db.migrations.state import ProjectState
from django.db.migrations.exceptions import IrreversibleError

# Today's model: not the historical model during the data migration.
class Item(models.Model):
    item_code = models.CharField(max_length=20)
    display = models.CharField(max_length=20, default="")

    class Meta:
        app_label = "training"

first = migrations.Migration("0001_fixture", "training")
first.operations = [migrations.CreateModel(
    name="Item",
    fields=[
        ("id", models.AutoField(primary_key=True)),
        ("legacy_code", models.CharField(max_length=20)),
        ("display", models.CharField(max_length=20, default="")),
    ],
)]
assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
try:
    with connection.schema_editor() as editor:
        old_state = first.apply(ProjectState(), editor)
    OldItem = old_state.apps.get_model("training", "Item")
    OldItem.objects.bulk_create([
        OldItem(id=1, legacy_code="cam-1"),
        OldItem(id=2, legacy_code="mic-2"),
    ])
    before = [(1,"cam-1",""),(2,"mic-2","")]
    assert list(OldItem.objects.order_by("id").values_list(
        "id","legacy_code","display")) == before
    # Independent read before migration, not a swallowed migration error.
    try:
        list(Item.objects.all())
    except OperationalError as error:
        assert "item_code" in str(error)
    else:
        raise AssertionError("current model unexpectedly read old schema")
    print("before: historical rows readable; current model missing item_code")

    seen = []
    def fill_display(apps, schema_editor):
        Historical = apps.get_model("training", "Item")
        alias = schema_editor.connection.alias
        assert Historical is not Item
        for row in Historical.objects.using(alias).order_by("id"):
            seen.append((row.id,row.legacy_code))
            row.display = row.legacy_code.upper()
            row.save(using=alias,update_fields=["display"])
    second = migrations.Migration("0002_fill_rename", "training")
    second.operations = [
        migrations.RunPython(fill_display),
        migrations.RenameField("Item","legacy_code","item_code"),
    ]
    # Keep the prior historical state for testing the unapply plan.
    with connection.schema_editor() as editor:
        new_state = second.apply(old_state.clone(), editor)
    assert seen == [(1,"cam-1"),(2,"mic-2")]
    expected = [(1,"cam-1","CAM-1"),(2,"mic-2","MIC-2")]
    def rows(model):
        return list(model.objects.order_by("id").values_list(
            "id","item_code","display"))
    assert rows(new_state.apps.get_model("training","Item")) == expected
    assert rows(Item) == expected
    print("after: historical backfill then rename; exact rows 1 CAM-1, 2 MIC-2")

    try:
        with connection.schema_editor() as editor:
            second.unapply(old_state.clone(), editor)
    except IrreversibleError:
        pass
    else:
        raise AssertionError("missing irreversible migration error")
    assert rows(Item) == expected
    print("unapply refused: RunPython has no reverse; final schema and rows intact")
    print("Django 5.2 in-memory migration operations; project migrate NOT RUN")
finally:
    connection.close()</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف فحص النموذج والترحيل والتراجع</summary>
        <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
          <li>بعد 0001 نقرأ المعرفين 1 و2 وقيم legacy_code الأصلية وdisplay الفارغ. قراءة نموذج اليوم قبل تنفيذ الترحيل تفشل لأن item_code غير موجود؛ هذه محاولة مستقلة خارج الترحيل وليست ابتلاع خطأ migration.</li>
          <li>RunPython يتعامل مع الحالة التاريخية عند تلك الخطوة قبل إعادة التسمية، ويملأ CAM-1 وMIC-2. RenameField ينقل اسم العمود إلى item_code. نقرأ الصفين بالهويتين والقيم الدقيقة من الحالة الجديدة ونموذج اليوم؛ لم يتغير المعرّف أو رمز المعدّة.</li>
          <li>محاولة unapply للترحيل الثاني ترفض IrreversibleError قبل عكس العمليات، لأن RunPython بلا reverse_code، رغم أن RenameField قابل للعكس. نقرأ القيم والمخطط النهائي مجددًا. لا تستخدم reverse_code فارغًا لمجرد إخفاء المشكلة؛ يجب أن يطابق عكس البيانات العقد المعتمد.</li>
        </ol>
        <p class="mt-2 leading-7">النماذج التاريخية تمثل الحقول والعلاقات المعروفة عند العملية؛ لا تفترض وجود دوال Model المخصصة الحالية فيها. هذا التمرين لا يقيس زمن الترحيل ولا يثبت أن كل ترحيل ذري أو آمن في مشروعك.</p>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> بدّل استخدام النموذج التاريخي بنموذج اليوم، أو غيّر ترتيب RunPython وRenameField، أو اجعل backfill يكتب أحرفًا صغيرة، أو اضبط reverse_code إلى noop بلا عكس البيانات. يجب أن تختلف النتيجة عن العقد؛ لا تنفذ هذه التجارب على قاعدة مشتركة.</p>
      <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/POSTGRES_SETUP.md</code></bdi> وثّق حالة المخطط قبل كل عملية، بيانات الاختبار المعلومة، اتصال الترحيل، القراءة بعده وقابلية عكس البيانات أو خطة استعادة معتمدة. اختبر المسار من قاعدة تطوير فارغة ومن نسخة اصطناعية من الحالة السابقة؛ لم نشغّل MigrationExecutor أو migrate أو سجل تاريخ الترحيلات أو PostgreSQL أو استعادة مشروع حقيقية. <a href="/learn/postgresql-database-setup#migration-default-unknown-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مثال القيم القديمة المجهولة</a>.</p>
      <!-- reader-example-return:django-historical-model-proof -->
    </section>

  <!-- 5. BorrowHub Boundary Note -->
  <div class="callout info my-6">
    <div class="callout-header">
      <span class="callout-icon">📌</span>
      <span>تنبيه منهجي: قواعد BorrowHub دراسة حالة إرشادية وليست قيوداً لمشروعك</span>
    </div>
    <p class="leading-7">
      نماذج الأجهزة وفئات التصنيف المعروضة أعلاه مأخوذة من دراسة حالة نظام BorrowHub لإعارة المعدات الجامعية.
      <strong>هذه القواعد والحقول ليست متطلبات إلزامية لمشروع الطالب الشخصي.</strong>
      عليك استخراج نماذج خادم مشروعك وحقولها وعلاقاتها مباشرة من وثيقة <code>docs/ERD.md</code> ومواصفة SRS الخاصة بفكرتك المعتمدة.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 42: FASTAPI BACKEND & ALEMBIC MIGRATIONS (بديل مستقل 2)
 * Sequence Position: 42
 * ========================================================================= */
export const topic42FastApiHtml = `
<section id="topic-42-fastapi" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">المرحلة التطبيقية · تطوير الخادم الخلفي</span>
    <span class="step-pill">بديل مستقل 2 · خادم فائق السرعة وغير متزامن</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">FastAPI: بناء الخادم ونماذج البيانات والتهجيرات مع Alembic (بديل مستقل 2)</h2>
      <div class="step-subtitle">إعداد خادم غير متزامن (Async)، وتحديد مخططات Pydantic ونماذج SQLAlchemy، وإدارة التهجيرات باستخدام Alembic</div>
    </div>
  </div>

  <!-- Alternative Selection Banner -->
  <div class="callout tip my-6">
    <div class="callout-header">
      <span class="callout-icon">⚖️</span>
      <span>قرار المعمارية: بديلان مستقلان لخادم المشروع (FastAPI أو Django)</span>
    </div>
    <p class="leading-7">
      يمثل <strong>FastAPI</strong> البديل التقني الثاني المستقل لبناء خادم مشروعك.
      <strong>إذا اخترت FastAPI، فهذا هو مسارك البرمجي؛ لست بحاجة لبناء الخادم بـ Django في الموضوع 41 ولن تبني الخادم مرتين.</strong>
      بمجرد إنجاز هذا الموضوع، انتقل مباشرة إلى المصادقة والصلاحيات (الموضوع 43).
      وإذا كنت قد نفذت خادمك بالفعل بـ Django في الموضوع السابق، يمكنك <a href="/learn/auth-permissions" class="text-[var(--accent)] underline font-bold">الانتقال مباشرة إلى موضوع المصادقة (الموضوع 43)</a>.
    </p>
  </div>

  <!-- 1. Why FastAPI: Async Performance & OpenAPI -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. فلسفة FastAPI الحديثة: الأداء غير المتزامن وتوثيق OpenAPI التلقائي</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يعد <strong>FastAPI</strong> إطاراً حديثاً مبنياً على معيار ASGI السريع، ومصمماً للاستفادة الكاملة من تلميحات الأنواع في بايثون (Python Type Hints). يتميز بثلاث ركائز هندسية قوية:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>الأداء غير المتزامن الأصيل (Native Async I/O):</strong> كفاءة فائقة في معالجة آلاف الطلبات المتزامنة (Concurrent Requests) دون حجب خيوط المعالجة، بفضل محرك Starlette و <code>async/await</code>.</li>
      <li><strong>التحقق عبر Pydantic:</strong> فحص بنية الطلب وتحويل بعض الأنواع افتراضيًا؛ حدّد الصرامة وسياسة الحقول الإضافية وفق العقد واختبر أخطاء الاستجابة.</li>
      <li><strong>التوثيق التفاعلي الحي (Interactive API Docs):</strong> توليد فوري لمعياري OpenAPI و JSON Schema مع واجهتي Swagger UI و ReDoc بمجرد كتابة المسارات، دون أي إعداد يدوي.</li>
    </ul>
  </div>

  <!-- 2. Pydantic Schemas vs SQLAlchemy Models -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. الفصل المعماري الحاسم: مخططات Pydantic مقابل نماذج SQLAlchemy</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في FastAPI، من الضروري هندسياً الفصل التام بين طبقتين مختلفتين للبيانات:
    </p>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-2 flex items-center gap-2">
          <span class="text-base">📋</span>
          <span>مخططات التحقق (Pydantic Schemas)</span>
        </h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          تعرف شكل عقود طلبات الـ HTTP (Request Body) واستجاباتها (Response DTOs). مسؤولة عن التحقق من صحة الإدخال، حجب الحقول الحساسة (مثل كلمات المرور)، والتحويل بين JSON وكائنات بايثون.
        </p>
      </div>
      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-2 flex items-center gap-2">
          <span class="text-base">🗄️</span>
          <span>نماذج قاعدة البيانات (SQLAlchemy ORM)</span>
        </h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          تعرف جداول PostgreSQL الفعلية، وأنواع الأعمدة، والمفاتيح الأساسية والأجنبية، والقيود الفهارس. تمثل الحالة الدائمة المخزنة في قاعدة البيانات.
        </p>
      </div>
    </div>

    <!-- Code Block: FastAPI Schemas & Models -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python · app/schemas/equipment.py & app/models/equipment.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود FastAPI">نسخ الكود</button>
      </div>
      <pre class="code-content"><code>import uuid
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict
from sqlalchemy import Column, String, ForeignKey, DateTime, Index
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship, declarative_base

Base = declarative_base()

# ============================================================================
# 1. SQLAlchemy ORM Model (Database Representation)
# ============================================================================
class EquipmentModel(Base):
    __tablename__ = "equipments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(200), nullable=False, index=True)
    serial_number = Column(String(100), unique=True, nullable=False)
    status = Column(String(20), default="available", nullable=False, index=True)
    category_id = Column(UUID(as_uuid=True), ForeignKey("equipment_categories.id", ondelete="RESTRICT"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    __table_args__ = (
        Index("ix_equipments_status_category", "status", "category_id"),
    )

# ============================================================================
# 2. Pydantic Schemas (API Data Contract Validation)
# ============================================================================
class EquipmentCreateSchema(BaseModel):
    # This illustrative create contract rejects additional input fields.
    model_config = ConfigDict(extra='forbid')
    name: str = Field(..., min_length=3, max_length=200)
    serial_number: str = Field(..., min_length=2, max_length=100)
    category_id: uuid.UUID

class EquipmentResponseSchema(BaseModel):
    id: uuid.UUID
    name: str
    serial_number: str
    status: str
    category_id: uuid.UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
</code></pre>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="fastapi-strict-contract-proof">
    <h4 id="fastapi-strict-contract-proof" class="text-lg font-black">مختبر FastAPI: هل النص "2" والعدد 2 نفس الطلب؟</h4>
    <p class="mt-2 leading-7">في Pydantic v2، الإعداد الافتراضي قد يحوّل قيمة إلى النوع المطلوب ويتجاهل حقولًا إضافية. هذا مفيد أحيانًا، لكن إذا كان عقدك يتطلب عددًا صحيحًا بصيغة JSON ولا يسمح بحقول زائدة، فعليك تحديد ذلك صراحة. المثال التالي معاينة تدريبية لكمية موجبة فقط، وليس قاعدة BorrowHub أو مسار حجز حقيقي.</p>
    <p class="mt-2 leading-7">قارن مسارين في التطبيق المصطنع نفسه: الأول بالإعداد المرن، والثاني يستخدم <code dir="ltr">Field(strict=True)</code> للكمية و<code dir="ltr">ConfigDict(extra="forbid")</code> للحقول. كلاهما يحدد نموذج استجابة مستقلًا؛ لا يظهر الحقل الداخلي التجريبي في الرد المقبول. لا تعتمد على ذلك لحماية السجلات أو الردود المخصصة خارج هذا النموذج.</p>
    <p class="mt-2 leading-7">انسخ المقطع لملف <code dir="ltr">fastapi_contract_lab.py</code> وشغّله بـ <code dir="ltr">python fastapi_contract_lab.py</code> دون <code dir="ltr">-O</code> في بيئة تدريبية منفصلة فيها FastAPI المتوافق مع Pydantic v2 وhttpx. يستخدم TestClient تطبيق ASGI داخل العملية دون تشغيل خادم شبكة، ولا يقرأ مشروعك أو يحفظ سجلات.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الملف قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · fastapi_contract_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI()
called = []

class FlexibleInput(BaseModel):
    quantity: int = Field(ge=1)

class StrictInput(BaseModel):
    model_config = ConfigDict(extra="forbid")
    quantity: int = Field(strict=True, ge=1)

class PreviewOut(BaseModel):
    quantity: int

@app.post("/flexible", response_model=PreviewOut)
def flexible(body: FlexibleInput):
    called.append("flexible")
    return {"quantity": body.quantity, "internalTag": "fixture-only"}

@app.post("/strict", response_model=PreviewOut)
def strict(body: StrictInput):
    called.append("strict")
    return {"quantity": body.quantity, "internalTag": "fixture-only"}

cases = [
    ("number", {"quantity": 2}, 200, 200),
    ("numeric-string", {"quantity": "2"}, 200, 422),
    ("boolean", {"quantity": True}, 200, 422),
    ("extra", {"quantity": 2, "status": "approved"}, 200, 422),
    ("zero", {"quantity": 0}, 422, 422),
    ("fraction", {"quantity": 2.5}, 422, 422),
    ("missing", {}, 422, 422),
]
with TestClient(app) as client:
    for label, payload, flex_expected, strict_expected in cases:
        before = len(called)
        flex = client.post("/flexible", json=payload)
        strict = client.post("/strict", json=payload)
        assert (flex.status_code, strict.status_code) == (
            flex_expected, strict_expected
        ), label
        assert called[before:] == (
            (["flexible"] if flex_expected == 200 else [])
            + (["strict"] if strict_expected == 200 else [])
        )
        for response in (flex, strict):
            if response.status_code == 200:
                expected = 1 if label == "boolean" else 2
                assert response.json() == {"quantity": expected}
            else:
                assert response.json()["detail"]
        print(label, flex.status_code, strict.status_code)
print("accepted responses: exact public fields")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج المسارين المتوقعة</summary>
      <ul class="list-disc ps-6 space-y-2 leading-7">
        <li>العدد 2: كلاهما 200. النص "2" وtrue وحقل status الإضافي: المرن 200، والصارم 422. المرن يحوّل true إلى 1 في هذا المثال، وليس في كل نوع.</li>
        <li>الصفر والكسر والحقل الغائب: كلاهما 422. تحققنا أن المسار المرفوض لم يستدعِ دالة المعاينة، وأن كل رد مقبول يحوي الكمية وحدها، وليس مجرد رمز نجاح.</li>
        <li>اختر سياسة التحويل بحسب نوع الحقل: UUID في JSON قد يحتاج نصًا، فلا تجعل كل أنواع العقد صارمة دون اختبار. نموذج الرد يحدّد الحقول المعادة في هذا المسار فقط؛ لا يثبت الصلاحيات أو حماية قاعدة البيانات.</li>
      </ul>
    </details>
    <p class="mt-3 text-sm leading-7">في مشروعك وثّق سياسة كل نوع وحقول الكتابة والرد في <code dir="ltr">docs/API_CONTRACTS.md</code>، وسجل الإصدار والطلب والرمز والجسم الفعلي. <a href="/learn/backend-architecture-api-contracts#api-request-contract-proof" class="underline">راجع التحقق من الجسم الخام في الموضوع 40</a>؛ هذا المختبر لا يختبر مفاتيح JSON المكررة أو قاعدة البيانات أو توثيق المستخدم. مراجع: <a href="https://docs.pydantic.dev/latest/concepts/strict_mode/" class="underline">Pydantic: الوضع الصارم</a> · <a href="https://fastapi.tiangolo.com/tutorial/testing/" class="underline">FastAPI TestClient</a> · <a href="https://fastapi.tiangolo.com/tutorial/response-model/" class="underline">نموذج الرد</a>.</p>
    <!-- reader-example-return:fastapi-strict-contract-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="fastapi-response-boundary-proof">
    <h4 id="fastapi-response-boundary-proof" class="text-lg font-black">مختبر FastAPI: هل response_model يحمي أي رد نرجعه للعميل؟</h4>
    <p class="mt-2 leading-7">في عقد تدريب مستقل نسمح بإرجاع code نصيًا وavailable عددًا صحيحًا غير سالب؛ الصفر صحيح. السجل الداخلي الاصطناعي يحتوي أيضًا internal_note غير مسموح في الرد العام. عندما يُرجع المعالج قاموسًا عاديًا، يفحص FastAPI الخرج وفق <bdi dir="ltr"><code>response_model</code></bdi> ويعيد الحقول العامة. لكن عند إرجاع كائن <bdi dir="ltr"><code>JSONResponse</code></bdi> مباشرة، لا يمر جسم الرد بنفس مسار التحقق والتصفية التلقائي. وجود نموذج في تعريف المسار أو OpenAPI ليس ضمانًا لكل طريقة إرجاع.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>الرد المعتاد</strong><p class="mt-1 text-sm leading-7">أرجع البيانات العادية ودع النموذج العام يتحقق من الخرج ويصفّيه في المسار المعتاد.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>خطأ تدريبي متعمّد</strong><p class="mt-1 text-sm leading-7">JSONResponse من السجل مباشرة: قد يعيد الحقول الداخلية وقيمًا مخالفة رغم تعريف النموذج.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>رد مخصص عند الحاجة</strong><p class="mt-1 text-sm leading-7">تحقق صراحة من نموذج عام ثم حوّله إلى جسم JSON. إذا لم تحتج ردًا مخصصًا فالمسار المعتاد أبسط.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>fastapi_response_boundary_lab.py</code></bdi> في مجلد تدريب جديد مع FastAPI وPydantic v2 وTestClient متوافقة، وشغّل <code dir="ltr">python fastapi_response_boundary_lab.py</code> دون <code dir="ltr">-O</code>. يقارن أربع لقطات اصطناعية في ثلاثة مسارات ASGI داخل العملية. آخر مسار اختبار محلي يعرض موقع خلل التحقق فقط، لا بيانات خطأ خامًا. ونضيف عينة كتابة منفصلة في الذاكرة: نميّز رفض المدخل من رفض الخرج بعد تغير الحالة. لا تضع المسار الخاطئ في مشروع أو تستعمل بيانات حقيقية، ولا تشغّل خادم شبكة. وفي تجربة عرض مستقلة نقارن أربعة خيارات لإخراج الحقول الاختيارية، مع أربع لقطات لها نفس العقد المعلن؛ قد تتغيّر مفاتيح JSON الفعلية رغم نجاح كل الردود.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · fastapi_response_boundary_lab.py</span><button type="button" class="copy-btn" aria-label="نسخ مختبر حدود نموذج استجابة FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from typing import Literal
from fastapi import FastAPI
from fastapi.exceptions import ResponseValidationError
from fastapi.responses import JSONResponse
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict, Field

app = FastAPI(debug=False)
called = []
Case = Literal["good", "text", "missing", "negative"]


class PublicItem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    code: str
    available: int = Field(strict=True, ge=0)


def fixture(case: Case):
    row = {"code": "CAM-1", "available": 0, "internal_note": "fixture-only"}
    if case == "text":
        row["available"] = "0"
    elif case == "missing":
        del row["available"]
    elif case == "negative":
        row["available"] = -1
    return row


@app.get("/normal/{case}", response_model=PublicItem)
def normal(case: Case):
    called.append(("normal", case))
    return fixture(case)


# Deliberately incorrect, for local synthetic comparison only.
@app.get("/raw/{case}", response_model=PublicItem)
def raw(case: Case):
    called.append(("raw", case))
    return JSONResponse(content=fixture(case))


@app.get("/validated/{case}", response_model=PublicItem)
def validated(case: Case):
    called.append(("validated", case))
    public = PublicItem.model_validate(fixture(case))
    return JSONResponse(content=public.model_dump(mode="json"))


with TestClient(app, raise_server_exceptions=False) as client:
    public_good = {"code": "CAM-1", "available": 0}
    for case in ("good", "text", "missing", "negative"):
        before = len(called)
        normal_result = client.get("/normal/" + case)
        raw_result = client.get("/raw/" + case)
        validated_result = client.get("/validated/" + case)
        assert called[before:] == [(route, case) for route in ("normal", "raw", "validated")]
        status = 200 if case == "good" else 500
        assert (normal_result.status_code, raw_result.status_code, validated_result.status_code) == (
            status, 200, status
        ), case
        assert raw_result.json() == fixture(case)
        if "available" in fixture(case):
            assert type(raw_result.json()["available"]) is type(fixture(case)["available"])
        for result in (normal_result, validated_result):
            assert "internal_note" not in result.text and "fixture-only" not in result.text
            if case == "good":
                assert result.json() == public_good
                assert type(result.json()["available"]) is int
            else:
                assert result.text == "Internal Server Error"
        print(case, status, raw_result.status_code, status)

    before = len(called)
    invalid_path = client.get("/normal/unknown")
    assert invalid_path.status_code == 422 and len(called) == before
    print("invalid path: 422 before handler; invalid output: 500 after handler")

    schema = client.get("/openapi.json").json()
    assert set(schema["components"]["schemas"]["PublicItem"]["properties"]) == {"code", "available"}
    for route in ("normal", "raw", "validated"):
        declared = schema["paths"]["/" + route + "/{case}"]["get"]["responses"]["200"]
        assert declared["content"]["application/json"]["schema"]["$ref"] == "#/components/schemas/PublicItem"
    print("same declared schema; raw response still has internal field and invalid values")

with TestClient(app) as client:
    try:
        client.get("/normal/text")
    except ResponseValidationError as exc:
        assert exc.errors()[0]["loc"] == ("response", "available")
        print("developer test: ResponseValidationError at response.available")
    else:
        raise AssertionError("expected response validation exception")

# Independent write/read fixture, no database or transaction.
saved = {}
write_calls = []

@app.post("/training/save/{case}", response_model=PublicItem, status_code=201)
def save(case: Literal["good", "text"], body: PublicItem):
    row = body.model_dump()
    saved[body.code] = row.copy()
    write_calls.append(body.code)
    # Deliberately broken response, after the memory write.
    if case == "text":
        row["available"] = str(row["available"])
    return row

@app.get("/training/saved/{code}", response_model=PublicItem)
def read_saved(code: Literal["SAVE-1", "SAVE-2"]):
    return saved[code]

with TestClient(app, raise_server_exceptions=False) as client:
    bad_input = client.post("/training/save/text",
                            json={"code": "SAVE-1", "available": "0"})
    assert bad_input.status_code == 422
    assert saved == {} and write_calls == []
    print("invalid request: 422, writes=0")

    first = {"code": "SAVE-1", "available": 0}
    broken = client.post("/training/save/text", json=first)
    assert broken.status_code == 500 and broken.text == "Internal Server Error"
    assert saved == {"SAVE-1": first} and write_calls == ["SAVE-1"]
    print("invalid response: 500, writes=1")
    readback = client.get("/training/saved/SAVE-1")
    assert readback.status_code == 200 and readback.json() == first
    assert type(readback.json()["available"]) is int
    assert write_calls == ["SAVE-1"]
    print("read after response failure: SAVE-1 / 0, writes=1")

    second = {"code": "SAVE-2", "available": 2}
    accepted = client.post("/training/save/good", json=second)
    assert accepted.status_code == 201 and accepted.json() == second
    assert saved == {"SAVE-1": first, "SAVE-2": second}
    assert write_calls == ["SAVE-1", "SAVE-2"]
    print("valid response: 201, two exact memory records")
# Independent response-projection fixture.
class PublicHint(BaseModel):
    code: str
    hint: str | None = None
    show_hint: bool = False


def response_row(case: Literal["absent", "explicit", "changed", "materialized"]):
    row = {"code": "CAM-1"}
    if case == "explicit":
        row.update(hint=None, show_hint=False)
    elif case == "changed":
        row.update(hint="", show_hint=True)
    elif case == "materialized":
        # A full dump has already inserted the defaults.
        return PublicHint.model_validate(row).model_dump()
    return row


@app.get("/projection/full/{case}", response_model=PublicHint)
def projection_full(case: Literal["absent", "explicit", "changed", "materialized"]):
    return response_row(case)


@app.get("/projection/unset/{case}", response_model=PublicHint,
         response_model_exclude_unset=True)
def projection_unset(case: Literal["absent", "explicit", "changed", "materialized"]):
    return response_row(case)


@app.get("/projection/none/{case}", response_model=PublicHint,
         response_model_exclude_none=True)
def projection_none(case: Literal["absent", "explicit", "changed", "materialized"]):
    return response_row(case)


@app.get("/projection/defaults/{case}", response_model=PublicHint,
         response_model_exclude_defaults=True)
def projection_defaults(case: Literal["absent", "explicit", "changed", "materialized"]):
    return response_row(case)


only_code = {"code": "CAM-1"}
full_default = {**only_code, "hint": None, "show_hint": False}
without_null = {**only_code, "show_hint": False}
changed = {**only_code, "hint": "", "show_hint": True}
expected = {
    "absent": (full_default, only_code, without_null, only_code),
    "explicit": (full_default, full_default, without_null, only_code),
    "changed": (changed, changed, changed, changed),
    "materialized": (full_default, full_default, without_null, only_code),
}
modes = ("full", "unset", "none", "defaults")

with TestClient(app) as client:
    for case, bodies in expected.items():
        for mode, body in zip(modes, bodies):
            result = client.get("/projection/" + mode + "/" + case)
            assert result.status_code == 200 and result.json() == body, (case, mode)
            if "show_hint" in body:
                assert type(result.json()["show_hint"]) is bool
        print("projection", case, [len(body) for body in bodies])

    schema = client.get("/openapi.json").json()
    for mode in modes:
        declared = schema["paths"]["/projection/" + mode + "/{case}"]["get"]["responses"]["200"]
        assert declared["content"]["application/json"]["schema"]["$ref"] == "#/components/schemas/PublicHint"
    print("same declared PublicHint schema; four projection policies")
print("ASGI fixtures only: no database, authentication or external server")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة للردود الثلاثة</summary>
      <ol class="list-decimal space-y-2 ps-5 leading-7">
        <li>اللقطة الصحيحة: 200 في الطرق الثلاث. المعتاد والمخصص بعد التحقق يعيدان code وavailable=0 فقط. المسار الخاطئ يعيد internal_note الاصطناعي كذلك. افحص الحقول لا رمز النجاح وحده.</li>
        <li>العدد كنص "0" أو الحقل الغائب أو العدد السالب: المعتاد والمخصص بعد التحقق يفشلان بخطأ خادم 500 في هذا الإعداد الافتراضي، بعد دخول المعالج. الخاطئ يعيد 200 وجسمًا مخالفًا. لا نحول خطأ الخرج إلى 422 يوحي بأن خطأ الخادم كان من مدخل المستخدم.</li>
        <li>قيمة مسار غير مسموحة: 422 قبل دخول المعالج. وفي اختبار المطور بالإعداد المعتاد الذي يرفع استثناء الخادم بدل تمثيل رده، فشل نموذج الخرج يعطي ResponseValidationError عند response.available. لا ترجع تفاصيل الاستثناء أو السجل الداخلي للعميل.</li>
        <li>الثلاث لها نفس مرجع PublicItem في OpenAPI، لكن JSONResponse المباشر لا يلتزم به تلقائيًا. لذلك اختبار الوثيقة وحدها لا يثبت الرد الحقيقي. قارننا 12 ردًا أساسيًا، وطلب مسار غير صالح، ووثيقة OpenAPI، وطلب اختبار استثناء منفصل.</li>
        <li>عينة كتابة مستقلة: POST بجسم available كنص يرجع 422 قبل الكتابة. جسم صحيح يحفظ SAVE-1 في الذاكرة، لكن الخرج المخالف يرجع 500؛ القراءة التالية من مسار مستقل ترجع 200 وSAVE-1 بقيمة صفر فعلية، وسجل الكتابة يبقى واحدًا. طلب صالح آخر يحفظ SAVE-2 ويرجع 201. الحالة 500 لا تثبت عدم الكتابة، فلا تعد الطلب تلقائيًا دون معرفة نتيجته وسياسة الإعادة. هذه أربع طلبات محلية ولا تثبت التزام transaction أو تراجعه في قاعدة بيانات.</li>
        <li>عينة عرض مستقلة: <bdi dir="ltr"><code>hint</code></bdi> افتراضيًا null و<bdi dir="ltr"><code>show_hint</code></bdi> افتراضيًا false. الرد الكامل يضيفهما حتى إذا غابا، و<bdi dir="ltr"><code>response_model_exclude_unset</code></bdi> يحذف الحقول التي لم تُحدّد عند بناء نموذج الرد، لكنه يحتفظ بـ null وfalse الصريحين. استبعاد null وحده يحذف hint ويُبقي false، واستبعاد القيم الافتراضية يحذف القيمتين حتى إذا حُدّدتا صراحة. النص الفارغ والخيار true يبقيان في الحالات الأربع لأنهما محدّدان ومختلفان عن الافتراضيات. إذا حوّلت النموذج إلى قاموس كامل أولًا، صارت الافتراضيات مفاتيح صريحة في القاموس، فلا يستطيع استبعاد غير المحدّد استعادة الغياب الأصلي. في التجربة كل الردود الستة عشر 200، ونختبر الجسم الكامل لكل رد ونقارن نفس مرجع PublicHint في OpenAPI؛ لا يعدّ عدد المفاتيح وحده دليلًا على معناها. اختر سياسة الغياب وnull والقيمة الافتراضية بما يتفق مع العميل، لا بهدف تقليل حجم الرد فقط.</li>
      </ol>
      <p class="mt-2 leading-7">في نسخة تدريبية استبدل public.model_dump باللقطة الخام، أو أزل صرامة available أو شرط مجالها. يفشل فحص الجسم أو الرموز. أعد الكود الأصلي بعد المقارنة. إن كانت سياسة مشروعك تسمح بتحويل محدد للنوع، وثّقه واختبره بدل نسخ سياسة الأعداد التدريبية حرفيًا.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/FASTAPI_BACKEND_SETUP.md</code></bdi> و<bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> راجع المسارات التي تعيد dict أو ردًا مخصصًا، واختبر حالة صالحة مع حقل داخلي اصطناعي، وخطأ مدخل وخطأ خرج، ثم راجع رد العميل الفعلي دون كشف أسرار. في مسار كتابة اختبر أيضًا حالة السجل من مصدر قراءة مستقل ومأذون بعد خطأ الخرج، ولا تخلط أثر الذاكرة في العينة مع التزام قاعدة بيانات حقيقية. في مسار القراءة الذي يحذف حقولًا اختبر جسم الرد للمفتاح الغائب وnull والقيمة الافتراضية الصريحة وبعد تحويل النموذج إلى قاموس، ولا تستنتج أن الخادم حذف بيانات من مخزنها لأن مفتاحًا غاب عن JSON. لا يثبت النموذج إذن الوصول للسجل أو الحقول المسموحة لكل دور. لم نفحص قاعدة بيانات أو مصادقة أو تفويضًا أو خادم HTTP خارجيًا أو معالج أخطاء مخصصًا. إذا تعذر تشغيل البيئة سجّل «لم يُنفّذ». <a href="#fastapi-strict-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قارن مع فحص عقد الطلب الصارم</a>.</p>
    <!-- reader-example-return:fastapi-response-boundary-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="fastapi-partial-patch-proof">
    <h4 id="fastapi-partial-patch-proof" class="text-lg font-black">مختبر FastAPI: غياب الحقل وnull والقيمة الافتراضية في PATCH</h4>
    <p class="mt-2 leading-7">لنفترض عقد تعديل جزئي لمعدّة اصطناعية. إذا غاب حقل ملاحظة الاستلام، احتفظ بالقيمة القديمة؛ إذا أرسل العميل <code dir="ltr">null</code> امسحها، وإذا أرسل <code dir="ltr">""</code> احتفظ بالنص الفارغ كقيمة مختلفة. خيار إظهار التلميح يبدأ في السجل <code dir="ltr">true</code>، بينما قيمته الافتراضية في نموذج الطلب <code dir="ltr">false</code>. هل الغياب يعني تغيير الخيار؟ لا، هذا العقد هو الذي يحدد المعنى، وليس اسم الطريقة وحده.</p>
    <p class="mt-2 leading-7"><code dir="ltr">model_dump(exclude_unset=True)</code> يختار الحقول التي أُرسلت فعلًا عند إنشاء النموذج، حتى لو ساوت قيمها الافتراضية. أما <code dir="ltr">exclude_none=True</code> فيحذف null الصريح، و<code dir="ltr">exclude_defaults=True</code> قد يحذف false الصريح. وبدون استبعاد الحقول الغائبة، تتسرّب قيم النموذج الافتراضية إلى السجل القديم. من <a href="/learn/fastapi-backend#fastapi-strict-contract-proof" class="underline">اختبار عقد الطلب الصارم</a> نضيف منع الحقول الزائدة والأنواع غير المطابقة.</p>
    <p class="mt-2 leading-7">انسخ إلى <code dir="ltr">fastapi_patch_lab.py</code> وشغّل <code dir="ltr">python fastapi_patch_lab.py</code> بلا <code dir="ltr">-O</code> في بيئة تدريبية فيها FastAPI وPydantic v2 وعميل TestClient متوافق. كل حالة تعيد السجل الخيالي لنفس القيمة الابتدائية؛ ثم ترسل PATCH وتقرأ السجل بطلب GET مستقل. لا توجد قاعدة بيانات أو خادم شبكة أو بيانات مشروع.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · fastapi_patch_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التعديل الجزئي في FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict

app = FastAPI()
initial = {"id": "EQ-1", "pickup_note": "Bring bag", "show_hint": True}
record = initial.copy()
applied = []

class ItemPatch(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    pickup_note: str | None = None
    show_hint: bool = False

class ItemView(BaseModel):
    id: str
    pickup_note: str | None
    show_hint: bool

@app.patch("/demo/item", response_model=ItemView)
def patch_item(body: ItemPatch):
    changes = body.model_dump(exclude_unset=True)
    applied.append(changes.copy())
    record.update(changes)
    return record.copy()

@app.get("/demo/item", response_model=ItemView)
def read_item():
    return record.copy()

# Each case starts from the same fictional record.
# name, JSON, status, exact expected note, exact expected flag
cases = [
    ("omitted", {}, 200, "Bring bag", True),
    ("null", {"pickup_note": None}, 200, None, True),
    ("empty", {"pickup_note": ""}, 200, "", True),
    ("false", {"show_hint": False}, 200, "Bring bag", False),
    ("both", {"pickup_note": None, "show_hint": False}, 200, None, False),
    ("invalid-null", {"show_hint": None}, 422, "Bring bag", True),
    ("invalid-type", {"show_hint": "false"}, 422, "Bring bag", True),
    ("extra", {"id": "EQ-2"}, 422, "Bring bag", True),
]
with TestClient(app) as client:
    for name, payload, status, note, hint in cases:
        record.clear()
        record.update(initial)
        applied.clear()
        reply = client.patch("/demo/item", json=payload)
        assert reply.status_code == status, name
        expected = {"id": "EQ-1", "pickup_note": note, "show_hint": hint}
        if status == 200:
            assert reply.json() == expected, name
            assert applied == [payload], name
        else:
            assert applied == [], name
        readback = client.get("/demo/item")
        assert readback.status_code == 200
        assert readback.json() == record == expected, name
        print(name, status, "GET:", repr(note), hint)
print("8 PATCH + 8 GET; exact in-memory readback")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف المقارنة بين الطلبات ونتائج القراءة</summary>
      <ul class="list-disc ps-6 space-y-2 leading-7">
        <li>الطلب الفارغ <code dir="ltr">{}</code> يرجع 200 ويحافظ على الملاحظة والتلميح القديمين؛ الدالة اشتغلت لكن قائمة الحقول المرسلة فارغة.</li>
        <li><code dir="ltr">pickup_note: null</code> يمسح الملاحظة، والنص الفارغ <code dir="ltr">""</code> يبقى نصًا فارغًا، دون تغيير خيار التلميح.</li>
        <li><code dir="ltr">show_hint: false</code> يغيّر التلميح رغم أن false هي القيمة الافتراضية لنموذج الطلب. أرسل الحقلين معًا لتختبر التغييرين في الطلب نفسه.</li>
        <li>قيمة null للتلميح، النص "false"، ومحاولة تغيير المعرّف: 422 ولا يدخل الطلب المرفوض دالة التعديل. القراءة بعد كل حالة تؤكد السجل الكامل، وليس الرمز وحده.</li>
      </ul>
    </details>
    <p class="mt-3 text-sm leading-7">في مشروعك حدّد معنى الغياب وnull والقيم الفارغة لكل حقل في عقد API واختبر القراءة بعد التعديل. المختبر ينفذ ثمانية طلبات PATCH وثمانية GET عبر ASGI داخل العملية: لا يثبت حفظًا في PostgreSQL أو صلاحيات مستخدم أو تزامنًا أو نجاح اتصال HTTP خارجيًا. لو تعذر تشغيل الحزم لديك سجّل «لم يُنفّذ». مراجع: <a href="https://fastapi.tiangolo.com/tutorial/body-updates/" class="underline">FastAPI: التعديل الجزئي</a> · <a href="https://docs.pydantic.dev/latest/concepts/serialization/" class="underline">Pydantic: استبعاد الحقول عند إخراج البيانات</a>.</p>
    <!-- reader-example-return:fastapi-partial-patch-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="fastapi-merged-invariant-proof">
    <h4 id="fastapi-merged-invariant-proof" class="text-lg font-black">مختبر FastAPI: حقل التعديل صحيح، لكن السجل بعد الدمج غلط؟</h4>
    <p class="mt-2 leading-7">نفترض نافذة تدريبية ضمن يوم واحد: الحقلان start وend يمثلان دقائق بين 0 و1440، والشرط أن البداية قبل النهاية. السجل الحالي 120–240. الطلب الجزئي <bdi dir="ltr"><code>{"start":300}</code></bdi> يمر بفحص نوع الحقل ونطاقه، لكنه بعد الدمج يعطي 300–240؛ يخالف قاعدة السجل الكامل. هذه قاعدة تدريبية، مش عقد موعد حقيقي.</p>
    <p class="mt-2 leading-7">في Pydantic v2، <bdi dir="ltr"><code>model_copy(update=...)</code></bdi> لا يعيد التحقق من البيانات الجديدة تلقائيًا. نقارن نسخة غير متحققة محليًا مع بناء قاموس المرشح من السجل الحالي والحقول المرسلة فعلًا، ثم <bdi dir="ltr"><code>Window.model_validate(merged)</code></bdi> قبل استبدال السجل. نمرّر قاموسًا جديدًا للفحص، لا نفترض أن تمرير كائن model موجود يعيد كل الفحوص.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>fastapi_merged_invariant_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python fastapi_merged_invariant_lab.py</code></bdi> (Python 3.11+، FastAPI وPydantic v2 وTestClient متوافقان، دون <code dir="ltr">-O</code>). كل حالة تبدأ من سجل ذاكرة مستقل في قيمته الابتدائية. الطلبات عبر ASGI داخل العملية، لا شبكة أو قاعدة بيانات. قيمتا default في نموذج PATCH لا تُطبّقان عند غياب الحقل بسبب exclude_unset.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · fastapi_merged_invariant_lab.py · FastAPI TestClient</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التحقق بعد دمج التعديل">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict, Field, ValidationError, model_validator

# Synthetic window: minutes in one day, start strictly before end.
class Window(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    start: int = Field(ge=0, le=1440)
    end: int = Field(ge=0, le=1440)

    @model_validator(mode="after")
    def ordered(self):
        if self.start &gt;= self.end:
            raise ValueError("start must precede end")
        return self

class WindowPatch(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    start: int = Field(default=0, ge=0, le=1440)
    end: int = Field(default=1440, ge=0, le=1440)

initial = Window(start=120, end=240)
draft = WindowPatch(start=300).model_dump(exclude_unset=True)
unchecked = initial.model_copy(update=draft)
assert unchecked.model_dump() == {"start":300, "end":240}
assert initial.model_dump() == {"start":120, "end":240}
print("unchecked copy: start=300 end=240; invalid")

app = FastAPI()
state = {"window": initial}
applied = []

@app.patch("/demo/window")
def patch_window(body: WindowPatch):
    changes = body.model_dump(exclude_unset=True)
    merged = {**state["window"].model_dump(), **changes}
    try:
        candidate = Window.model_validate(merged)
    except ValidationError:
        raise HTTPException(422, detail="WINDOW_CONFLICT")
    # Replace only after the entire candidate was validated.
    state["window"] = candidate
    applied.append(changes.copy())
    return candidate.model_dump()

@app.get("/demo/window")
def read_window():
    return state["window"].model_dump()

cases = [
    ("omitted", {}, 200, 120, 240, False),
    ("only-start-invalid", {"start":300}, 422, 120, 240, True),
    ("only-end-invalid", {"end":100}, 422, 120, 240, True),
    ("equal", {"start":240}, 422, 120, 240, True),
    ("both-valid", {"start":300,"end":420}, 200, 300, 420, False),
    ("explicit-default", {"start":0}, 200, 0, 240, False),
    ("null", {"start":None}, 422, 120, 240, False),
    ("wrong-type", {"start":"60"}, 422, 120, 240, False),
    ("out-of-range", {"end":1441}, 422, 120, 240, False),
    ("extra-field", {"id":"OTHER"}, 422, 120, 240, False),
]
with TestClient(app) as client:
    for label, payload, status, start, end, merged_conflict in cases:
        state["window"] = initial
        applied.clear()
        response = client.patch("/demo/window", json=payload)
        assert response.status_code == status, label + " status"
        expected = {"start":start, "end":end}
        if status == 200:
            assert response.json() == expected, label + " body"
            assert applied == [payload], label + " changes"
        else:
            assert applied == [], label + " no write"
            if merged_conflict:
                assert response.json() == {"detail":"WINDOW_CONFLICT"}, label
            else:
                assert response.json()["detail"] != "WINDOW_CONFLICT", label
        readback = client.get("/demo/window")
        assert readback.status_code == 200
        assert readback.json() == expected == state["window"].model_dump(), label
        print(label, status, "GET:", start, end)

print("10 PATCH + 10 GET; in-memory ASGI only; database NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين تحقق الحقل والسجل الكامل</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>نسخة model_copy غير المتحققة تطبع البداية 300 والنهاية 240؛ السجل الأولي بقي 120–240. هذه ليست عملية حفظ ناجحة.</li>
        <li>في المسار المتحقق، تغيير البداية 300 أو النهاية 100 وحدها أو جعل البداية مساوية للنهاية يرجع 422 بسبب قاعدة السجل بعد الدمج. قراءة GET مستقلة تؤكد أن السجل بقي 120–240 دون تطبيق التعديل.</li>
        <li>تغيير الحقلين إلى 300–420 ينجح. الطلب الفارغ يبقي الأصل، وإرسال البداية 0 صراحةً يقبلها رغم أنها default في نموذج الطلب.</li>
        <li>null والنص بدل الرقم والقيمة خارج النطاق أو الحقل الزائد ترفض قبل الدمج وفق عقد المدخل. نفس الرمز 422 لا يعني نفس سبب الرفض؛ لا تعرض تفاصيل تحقق داخلية للمستخدم من دون عقد خطأ متفق عليه.</li>
      </ul>
      <p class="mt-2 leading-7">نختبر 10 طلبات PATCH و10 قراءات GET متسلسلة، ونطابق القيم الكاملة وعدد التعديلات المطبقة. لا نحسب سجل القراءة أو body وحده إثبات حفظ دائم. القيمة الافتراضية غير المرسلة والقيمة الصريحة تحتاجان سياسة مختلفة.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب كسر النموذج:</strong> استخدم model_copy بدل فحص القاموس بعد الدمج، أو احذف شرط ترتيب البداية والنهاية، أو استخدم dump دون exclude_unset. فحوص الحالة الكاملة لازم تكشف الفرق حتى لو وافق مترجم أو Schema على الطلب الجزئي.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> وثّق قواعد الحقول والقواعد بين الحقول في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi>، واختبر التعديل حتى مع حالة سابقة صحيحة. في قاعدة فعلية قد يصل تعديل آخر أثناء القراءة والكتابة؛ تحتاج عقد تزامن ومعاملة أو شرط نسخة وقيود مناسبة، ودليل منفصل. لم يُنفّذ PostgreSQL أو صلاحيات أو اختبار تزامن أو اتصال شبكة حقيقي.</p>
    <a href="#fastapi-partial-patch-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الحقول المرسلة فعلًا في PATCH</a>
    <!-- reader-example-return:fastapi-merged-invariant-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="fastapi-dependency-cleanup-proof">
    <h4 id="fastapi-dependency-cleanup-proof" class="text-lg font-black">مختبر FastAPI: هل ينغلق مورد الطلب عند الفشل أيضًا؟</h4>
    <p class="mt-2 leading-7">في FastAPI يمكن لتبعية <code dir="ltr">Depends()</code> أن تهيّئ موردًا وتسلّمه إلى دالّة الطلب عبر <code dir="ltr">yield</code> ثم تنظّفه في <code dir="ltr">finally</code>. تخيّل اتصالًا أو ملفًا يحتاج إغلاقًا. بدل الاتصال بقاعدة بيانات هنا، نستخدم مورد <code dir="ltr">BytesIO</code> حقيقيًا في الذاكرة ونفحص خاصية الإغلاق لكل كائن منفصل؛ سجلّ كلمة close وحده ليس دليلًا على أن الإغلاق حصل.</p>
    <p class="mt-2 leading-7">توقّع ترتيب الأحداث: فتح المورد، دخول دالّة الطلب (إذا وصلت إليها)، ثم الإغلاق. إذا فشل إعداد المورد بعد إنشائه وقبل yield، ضَع التجهيز داخل منطقة try المحمية أيضًا. لا تبتلع الخطأ لتظهر استجابة ناجحة؛ الإغلاق شيء ونتيجة الطلب أو المعاملة شيء آخر.</p>
    <p class="mt-2 leading-7">الجزء الثاني فيه مستهلكان لنفس التبعية في الطلب الواحد. استخدام المورد نفسه يعني أن قراءة المستهلك الأول تقدّم مؤشر BytesIO للمستهلك الثاني؛ توقّع النص الذي يرجعه كل واحد. نقارن التبعية الافتراضية مع <bdi dir="ltr"><code>use_cache=False</code></bdi> للمستهلك الثاني تحديدًا، ثم نرفض طلبًا بعد فتح الموردين ونعيد طلبًا جديدًا. ثم اعكس ترتيب use_cache=False، وجرّب ثلاثة مستهلكين بينهم واحد لا يعيد استخدام القيمة المخزنة. هل يمنع الخيار مشاركة القيمة مع كل المستهلكين؟ هذه قراءة محلية للهوية والقيم والإغلاق، مش نصيحة بفتح اتصال قاعدة مستقل لكل تبعية.</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <code dir="ltr">fastapi_dependency_lab.py</code> وشغّل <code dir="ltr">python fastapi_dependency_lab.py</code> بلا <code dir="ltr">-O</code> في بيئة FastAPI المتوافقة مع Pydantic v2 وTestClient. السجل وقائمة الموارد للتجربة فقط، لا تحتفظ بموارد الطلبات السابقة في تطبيقك الحقيقي. لهذا المختبر ترتيب مرصود في الإصدار <bdi dir="ltr">FastAPI 0.141.1</bdi> باستخدام طلبات JSON وقراءات StreamingResponse صغيرة متتالية داخل ASGI؛ افحصه على إصدار مشروعك بدل تعميم ترتيب التحقق في كل إصدار أو كل نوع طلب.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · fastapi_dependency_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر إغلاق تبعيات FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from io import BytesIO
from typing import Annotated, Literal

from fastapi import Depends, FastAPI, HTTPException
from fastapi.testclient import TestClient
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

app = FastAPI()
resources = []  # Retained only to inspect closure in this exercise.
events = []

async def open_resource(fail_setup: bool = False):
    handle = BytesIO(b"fixture")
    resources.append(handle)
    number = len(resources)
    events.append(("open", number))
    try:
        if fail_setup:
            events.append(("setup-failed", number))
            raise HTTPException(status_code=503, detail="demo setup")
        yield (number, handle)
    finally:
        handle.close()
        events.append(("close", number))

class DemoBody(BaseModel):
    quantity: int = Field(gt=0, strict=True)

@app.post("/demo")
async def demo(
    body: DemoBody,
    resource: Annotated[tuple[int, BytesIO], Depends(open_resource)],
    mode: Literal["ok", "reject", "unexpected"] = "ok",
):
    number, handle = resource
    events.append(("handler", number))
    assert not handle.closed
    contents = handle.read()
    assert contents == b"fixture"
    if mode == "reject":
        raise HTTPException(status_code=409, detail="demo rejection")
    if mode == "unexpected":
        raise RuntimeError("synthetic failure")
    return {"quantity": body.quantity, "resource": number}

# A second fixture: two consumers in the same request.
def read_pair(left, right):
    left_id, first = left
    right_id, second = right
    assert not first.closed and not second.closed
    events.append(("read-left", left_id))
    first_value = first.read().decode()
    events.append(("read-right", right_id))
    second_value = second.read().decode()
    return {"ids": [left_id, right_id], "same": first is second,
            "first": first_value, "second": second_value}

@app.get("/shared")
async def shared(
    left: Annotated[tuple[int, BytesIO], Depends(open_resource)],
    right: Annotated[tuple[int, BytesIO], Depends(open_resource)],
):
    return read_pair(left, right)

@app.get("/separate")
async def separate(
    left: Annotated[tuple[int, BytesIO], Depends(open_resource)],
    right: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],
    reject: bool = False,
):
    result = read_pair(left, right)
    if reject:
        raise HTTPException(status_code=409, detail="pair rejected")
    return result

@app.get("/uncached-first")
async def uncached_first(
    first: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],
    next_cached: Annotated[tuple[int, BytesIO], Depends(open_resource)],
):
    return read_pair(first, next_cached)

@app.get("/uncached-middle")
async def uncached_middle(
    first: Annotated[tuple[int, BytesIO], Depends(open_resource)],
    middle: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],
    last: Annotated[tuple[int, BytesIO], Depends(open_resource)],
):
    values = []
    for label, (number, handle) in zip(("first", "middle", "last"),
                                        (first, middle, last)):
        assert not handle.closed
        events.append(("read-" + label, number))
        values.append(handle.read().decode())
    return {"ids": [first[0], middle[0], last[0]], "values": values,
            "firstIsLast": first[1] is last[1],
            "firstIsMiddle": first[1] is middle[1]}

# A child acquires its own resource while its parent is still open.
async def open_child(
    parent: Annotated[tuple[int, BytesIO], Depends(open_resource)],
    fail_child: bool = False,
):
    parent_id, parent_handle = parent
    assert not parent_handle.closed
    child_handle = BytesIO(b"fixture")
    resources.append(child_handle)
    number = len(resources)
    events.append(("open-child", number))
    try:
        if fail_child:
            events.append(("setup-failed-child", number))
            raise HTTPException(status_code=503, detail="child setup")
        yield (number, child_handle)
    finally:
        child_handle.close()
        events.append(("close-child", number))
        assert not parent_handle.closed
        events.append(("parent-still-open", parent_id))

@app.get("/nested")
async def nested(
    child: Annotated[tuple[int, BytesIO], Depends(open_child)],
    tail: Annotated[tuple[int, BytesIO], Depends(open_resource, use_cache=False)],
):
    return read_pair(child, tail)

def lazy_stream(resource):
    number, handle = resource
    assert not handle.closed
    events.append(("handler", number))

    async def chunks():
        try:
            contents = handle.read()
        except ValueError:
            assert handle.closed
            events.append(("stream-read-closed", number))
            # Diagnostic fixture only. Do not send 200 for a failed export.
            yield b"fixture-closed"
        else:
            assert not handle.closed
            assert handle.tell() == len(contents) == 7
            events.append(("stream-read-open", number))
            yield contents

    return StreamingResponse(chunks(), media_type="text/plain")

@app.get("/stream-request")
async def stream_request(
    resource: Annotated[tuple[int, BytesIO], Depends(open_resource, scope="request")],
):
    return lazy_stream(resource)

@app.get("/stream-function")
async def stream_function(
    resource: Annotated[tuple[int, BytesIO], Depends(open_resource, scope="function")],
):
    return lazy_stream(resource)

@app.get("/stream-copied")
async def stream_copied(
    resource: Annotated[tuple[int, BytesIO], Depends(open_resource, scope="function")],
):
    number, handle = resource
    assert not handle.closed
    events.append(("handler", number))
    contents = handle.read()  # small fixture only, not general buffering advice
    assert handle.tell() == len(contents) == 7
    events.append(("materialized", number))

    async def chunks():
        assert handle.closed
        events.append(("stream-copied", number))
        yield contents

    return StreamingResponse(chunks(), media_type="text/plain")


# TestClient converts the deliberately unhandled exception to HTTP 500.
cases = [
    ("ok", "", {"quantity": 1}, 200, ["open", "handler", "close"]),
    ("reject", "?mode=reject", {"quantity": 1}, 409, ["open", "handler", "close"]),
    ("invalid", "", {"quantity": 0}, 422, ["open", "close"]),
    ("unexpected", "?mode=unexpected", {"quantity": 1}, 500, ["open", "handler", "close"]),
    ("setup-failed", "?fail_setup=true", {"quantity": 1}, 503, ["open", "setup-failed", "close"]),
    ("ok-again", "", {"quantity": 2}, 200, ["open", "handler", "close"]),
]
with TestClient(app, raise_server_exceptions=False) as client:
    for number, (name, suffix, payload, status, expected) in enumerate(cases, 1):
        before = len(events)
        reply = client.post("/demo" + suffix, json=payload)
        assert reply.status_code == status, name
        assert events[before:] == [(event, number) for event in expected], name
        assert len(resources) == number and all(h.closed for h in resources), name
        assert len({id(h) for h in resources}) == number, name
        if status == 200:
            assert reply.json() == {"quantity": payload["quantity"], "resource": number}
        print(name, status, "-&gt;".join(expected), "closed")
    print("6 distinct memory resources closed")

    # IDs and exact lifecycle verify reuse and closure, not only status.
    pair_cases = [
        ("/shared", 200, {"ids": [7, 7], "same": True,
          "first": "fixture", "second": ""},
         [("open", 7), ("read-left", 7), ("read-right", 7), ("close", 7)], 7),
        ("/separate", 200, {"ids": [8, 9], "same": False,
          "first": "fixture", "second": "fixture"},
         [("open", 8), ("open", 9), ("read-left", 8), ("read-right", 9),
          ("close", 9), ("close", 8)], 9),
        ("/separate?reject=true", 409, {"detail": "pair rejected"},
         [("open", 10), ("open", 11), ("read-left", 10), ("read-right", 11),
          ("close", 11), ("close", 10)], 11),
        ("/shared", 200, {"ids": [12, 12], "same": True,
          "first": "fixture", "second": ""},
         [("open", 12), ("read-left", 12), ("read-right", 12), ("close", 12)], 12),
        ("/uncached-first", 200, {"ids": [13, 13], "same": True,
          "first": "fixture", "second": ""},
         [("open", 13), ("read-left", 13), ("read-right", 13), ("close", 13)], 13),
        ("/uncached-middle", 200, {"ids": [14, 15, 14],
          "values": ["fixture", "fixture", ""], "firstIsLast": True,
          "firstIsMiddle": False},
         [("open", 14), ("open", 15), ("read-first", 14), ("read-middle", 15),
          ("read-last", 14), ("close", 15), ("close", 14)], 15),
    ]
    for path, status, expected_body, trace, count in pair_cases:
        before = len(events)
        reply = client.get(path)
        assert reply.status_code == status, path
        assert reply.json() == expected_body, path
        assert events[before:] == trace, path
        assert len(resources) == count, path
        assert all(h.closed for h in resources), path
        assert len({id(h) for h in resources}) == count, path
        print(path, status, reply.json())
        print("events:", events[before:])
    print("15 distinct memory resources closed; no reuse across requests")

    nested_cases = [
        ("/nested?fail_child=true", 503, {"detail": "child setup"},
         [("open", 16), ("open-child", 17), ("setup-failed-child", 17),
          ("close-child", 17), ("parent-still-open", 16), ("close", 16)], 17),
        ("/nested", 200, {"ids": [19, 20], "same": False,
          "first": "fixture", "second": "fixture"},
         [("open", 18), ("open-child", 19), ("open", 20),
          ("read-left", 19), ("read-right", 20), ("close", 20),
          ("close-child", 19), ("parent-still-open", 18), ("close", 18)], 20),
    ]
    for path, status, expected_body, trace, count in nested_cases:
        before = len(events)
        reply = client.get(path)
        assert reply.status_code == status and reply.json() == expected_body, path
        assert events[before:] == trace, path
        assert len(resources) == count and all(h.closed for h in resources), path
        assert len({id(h) for h in resources}) == count, path
        print(path, status, reply.json())
        print("events:", events[before:])
    print("20 distinct memory resources closed; failed child did not open tail")
    stream_cases = [
        ("/stream-request", b"fixture",
         [("open", 21), ("handler", 21), ("stream-read-open", 21), ("close", 21)], 21),
        ("/stream-function", b"fixture-closed",
         [("open", 22), ("handler", 22), ("close", 22), ("stream-read-closed", 22)], 22),
        ("/stream-copied", b"fixture",
         [("open", 23), ("handler", 23), ("materialized", 23), ("close", 23),
          ("stream-copied", 23)], 23),
    ]
    for path, expected_bytes, trace, count in stream_cases:
        before = len(events)
        reply = client.get(path)
        # The diagnostic path deliberately returns a readable error marker
        # with 200 to demonstrate that status alone is not enough.
        assert reply.status_code == 200 and reply.content == expected_bytes, path
        assert reply.headers["content-type"].split(";")[0] == "text/plain", path
        assert events[before:] == trace, path
        assert len(resources) == count and all(h.closed for h in resources), path
        assert len({id(h) for h in resources}) == count, path
        print(path, reply.status_code, reply.content)
        print("events:", events[before:])
print("23 distinct memory resources closed; response bytes and lifecycle checked")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ترتيب الأحداث وحالة المورد بعد الطلب</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>النجاح 200 والرفض المقصود 409: دخلنا دالّة الطلب بعد الفتح، ثم أُغلق نفس المورد في الحالتين.</li>
        <li>جسم غير صالح 422: في هذا التشغيل فُتح المورد وأُغلق دون دخول دالّة الطلب. رفض الجسم لا يعني بالضرورة أن كل تبعية لم تُستدعَ.</li>
        <li>خطأ غير متوقع 500: نستخدم إعداد TestClient الخاص بالاختبار لنقرأ رمز الرد؛ الخطأ ليس نجاحًا والمورد أُغلق. لا تكتم الاستثناء في التطبيق الحقيقي.</li>
        <li>فشل تجهيز 503 قبل yield: فتحنا المورد ثم فشل التجهيز داخل try، فتم الإغلاق ولم تدخل دالّة الطلب. الطلب الناجح التالي يستخدم موردًا جديدًا، وكل الموارد الستة المغلقة فُحصت فعليًا.</li>
      </ol>
      <div class="mt-3 min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7">
        <h5 class="font-bold">هل كل مستهلك يملك موردًا مستقلًا؟</h5>
        <p>في <bdi dir="ltr">/shared</bdi> يفتح مورد 7 واحد للطلب؛ كلا المستهلكين يرى نفس الهوية، الأول يقرأ fixture والثاني نصًا فارغًا لأن المؤشر بلغ النهاية. النص الفارغ لا يثبت غياب البيانات من المصدر. يغلق المورد مرة واحدة.</p>
        <p>في <bdi dir="ltr">/separate</bdi>، التبعية الثانية لا تعيد استخدام المورد الأول في هذا الترتيب، فتفتح 8 و9. كلاهما يقرأ fixture، والإغلاق بالترتيب 9 ثم 8. الرفض المقصود 409 بعد القراءتين يغلق 11 ثم 10 أيضًا.</p>
        <p>طلب <bdi dir="ltr">/shared</bdi> اللاحق يستخدم موردًا جديدًا 12 مرة واحدة للطلب، لا المورد 7 المغلق. في أول أربع حالات للمستهلكين فحصنا الموارد حتى 12. في /uncached-first، أول مستهلك مع use_cache=False يفتح 13؛ المستهلك الافتراضي التالي يرى نفس المورد 13 ويقرأ نصًا فارغًا. في /uncached-middle، الأول يفتح 14، والثاني مع use_cache=False يفتح 15، والثالث الافتراضي يرجع إلى المورد 14 لا 15؛ قِيم القراءات fixture وfixture ونص فارغ، ثم يغلق 15 قبل 14. فحصنا فعليًا إغلاق جميع الموارد الخمسة عشر. في إصدار العينة use_cache=False يتجاوز إعادة استعمال قيمة موجودة لذلك المستهلك، لكنه لا يعني أن التبعية كلها لا تشارك نتيجةً في نفس الطلب. راعينا ترتيب المعاملات في التوقيع والإصدار المحدد. اشتراك مورد Stateful له أثر على القراءة، فحدد مالك المورد وعقده ولا تعمّم أن كل تبعية تحتاج موردًا جديدًا أو أن هذا مخبأ بين الطلبات.</p>
      </div>
      <div class="mt-3 min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7">
        <h5 class="font-bold">ماذا لو فشلت تبعية الطفل قبل تسليم موردها؟</h5>
        <p>في <bdi dir="ltr">/nested?fail_child=true</bdi> تُفتح التبعية الأب 16 ثم الطفل 17، لكن تجهيز الطفل يفشل قبل yield. يفحص finally إغلاق 17 بينما الأب ما زال مفتوحًا، ثم يغلق إطار العمل 16. التبعية التالية tail لم تُفتح أصلًا؛ ولا دخلنا دالة الطلب أو قرأنا الموردين. الرد 503 وليس نجاحًا.</p>
        <p>في الطلب التالي الناجح تُفتح موارد جديدة 18 و19 و20؛ يقرأ المعالج 19 و20، ثم يغلق 20 فالطفل 19 بينما الأب 18 لا يزال مفتوحًا، ثم يغلق الأب. فحصنا عشرين كائن ذاكرة مميزًا ووجدناها مغلقة بعد الطلبات. سجل الإغلاق وحده أو رمز الرد وحده لا يثبت ترتيب الإغلاق أو أن المورد الذي لم يُكتسب قد أُغلق.</p>
      </div>
      <div class="mt-3 min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7">
        <h5 class="font-bold">هل القراءة المؤجلة تتم قبل إغلاق المورد؟</h5>
        <p>في ثلاث قراءات إضافية بنفس FastAPI 0.141.1، نُرجع <code dir="ltr">StreamingResponse</code> من دالة الطلب. مع <code dir="ltr">scope="request"</code> يقرأ المولّد المؤجل المورد 21 وهو مفتوح ويرجع بايتات fixture، ثم يغلق finally المورد. مع <code dir="ltr">scope="function"</code> يغلق المورد 22 عند انتهاء الدالة وقبل أن يحاول المولّد قراءة البايتات. القراءة من BytesIO مغلق ترفع ValueError؛ هذه العينة وحدها تلتقطه لتُرجع علامة تشخيصية fixture-closed مع 200 حتى لا نخلط رمز HTTP بصحة محتوى الرد. لا ترجع 200 لفشل تصدير فعلي.</p>
        <p>في الطلب الثالث نقرأ السبعة بايتات الصغيرة من المورد 23 داخل دالة الطلب ونحتفظ بنسخة مستقلة؛ ثم يغلق المورد ويستخدم المولّد النسخة لا المورد، ويرجع fixture. نجح فحص الهوية والإغلاق الفعلي للموارد الـ23 والبايتات وترتيب الأحداث، لكن لا يعني ذلك تخزين كل ملف ضخم في الذاكرة أو اختيار scope واحد لكل مورد. TestClient يجمّع الرد داخل العملية؛ لم نختبر الشبكة أو انقطاع العميل أو سرعة أو ضغط streaming أو ذاكرة كبيرة.</p>
      </div>
    </details>
    <p class="mt-3 text-sm leading-7">في مشروعك وثّق أين يُكتسب المورد ومن يملكه ومتى يُغلق، واختبر مساري النجاح والفشل في بيئة معزولة. فتح وإغلاق مورد ذاكرة لا يثبت <code dir="ltr">commit</code> أو <code dir="ltr">rollback</code> أو إطلاق اتصالات من pool أو سلوك streaming على شبكة فعلية أو إلغاء الشبكة أو العمل المتزامن. لم نستعمل SQLAlchemy أو PostgreSQL أو خادم شبكة. راجع <a href="https://fastapi.tiangolo.com/tutorial/dependencies/dependencies-with-yield/" class="underline">المرجع الرسمي: التبعيات مع yield وfinally</a>؛ لو تعذّر التشغيل سجّل «لم يُنفّذ».</p>
    <!-- reader-example-return:fastapi-dependency-cleanup-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="fastapi-lifespan-proof">
    <h4 id="fastapi-lifespan-proof" class="text-lg font-black">مختبر FastAPI: هل نجاح TestClient يعني أن تهيئة التطبيق اشتغلت؟</h4>
    <p class="mt-2 leading-7">في درس التبعيات أغلقنا موردًا عند نهاية الطلب. أحيانًا توجد موارد تُهيّأ عند بدء التطبيق وتُنظّف عند إيقافه. <bdi dir="ltr"><code>lifespan</code></bdi> يحدد هذه الدورة في تطبيق ASGI. لكن تشغيل route مع TestClient وحده لا يثبت أن startup حدث. كذلك نسخ خريطة حالة الطلب لا ينسخ الكائنات المتغيرة الموجودة فيها.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>fastapi_lifespan_lab.py</code></bdi> وشغّل <code dir="ltr">python fastapi_lifespan_lab.py</code> في بيئة تدريب FastAPI مع Pydantic v2 وTestClient؛ افحص إصدارك (العينة مرصودة مع FastAPI 0.141.1). نستخدم BytesIO يحتوي AB، ونقارن حالة عميل دون with، وطلبين داخل سياق واحد، وسياق جديد مع فشل المستدعي، وفشل بدء قبل yield.</p>
    <p class="mt-2 text-sm leading-7">إذا تعطلت التأكيدات بخيار -O أو PYTHONOPTIMIZE يتوقف الكود قبل العمل. Checks not run تعني «لم يُنفّذ»، لا نجاحًا. مثال كامل للنسخ، وليس ملف تنزيل مستقلًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · fastapi_lifespan_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر دورة حياة FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from contextlib import asynccontextmanager
from io import BytesIO
from fastapi import FastAPI, HTTPException, Request
from fastapi.testclient import TestClient

def fixture(fail=False):
    events, resources = [], []

    @asynccontextmanager
    async def lifespan(app):
        resource = BytesIO(b"AB")
        resources.append(resource)
        events.append("open")
        try:
            if fail:
                raise RuntimeError("synthetic startup failure")
            events.append("ready")
            yield {"resource": resource, "label": "initial"}
        finally:
            resource.close()
            events.append("close")

    app = FastAPI(lifespan=lifespan)

    @app.get("/read")
    async def read(request: Request):
        resource = getattr(request.state, "resource", None)
        if resource is None or resource.closed:
            raise HTTPException(status_code=503, detail="not ready")
        previous = request.state.label
        request.state.label = "changed"
        value = resource.read(1).decode("ascii")
        events.append("read:" + value)
        return {"label_before": previous, "value": value}

    return app, events, resources

app, events, resources = fixture()
client = TestClient(app)
try:
    absent = client.get("/read")
    assert absent.status_code == 503
    assert absent.json() == {"detail": "not ready"}
    assert events == [] and resources == []
finally:
    client.close()
print("TestClient without context: route runs, lifespan NOT RUN, read 503")

with TestClient(app) as client:
    assert events == ["open", "ready"]
    assert len(resources) == 1 and not resources[0].closed
    first = client.get("/read")
    second = client.get("/read")
    assert first.status_code == second.status_code == 200
    assert first.json() == {"label_before": "initial", "value": "A"}
    assert second.json() == {"label_before": "initial", "value": "B"}
    assert events == ["open", "ready", "read:A", "read:B"]
assert resources[0].closed
assert events == ["open", "ready", "read:A", "read:B", "close"]
print("context: two reads A/B, request label initial twice; one shared resource closed")

try:
    with TestClient(app) as client:
        assert len(resources) == 2 and resources[1] is not resources[0]
        assert not resources[1].closed
        fresh = client.get("/read")
        assert fresh.status_code == 200
        assert fresh.json() == {"label_before": "initial", "value": "A"}
        raise ValueError("caller failure")
except ValueError as exc:
    assert str(exc) == "caller failure"
assert all(resource.closed for resource in resources)
assert events[-4:] == ["open", "ready", "read:A", "close"]
print("new context: fresh A; caller failure still closes second resource")

broken, broken_events, broken_resources = fixture(fail=True)
entered = False
try:
    with TestClient(broken):
        entered = True
except RuntimeError as exc:
    assert str(exc) == "synthetic startup failure"
else:
    raise AssertionError("startup failure was not propagated")
assert not entered
assert broken_events == ["open", "close"]
assert len(broken_resources) == 1 and broken_resources[0].closed
print("startup failure: context not entered; partial resource closed")
print("ASGI memory only; external server, DB and worker isolation NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة التهيئة والطلب والإغلاق</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>بدون سياق with:</strong> ينفذ المعالج ويرجع 503 وdetail=not ready وفق عقد العينة، لكن لا مورد ولا سجل بدء. نجاح إنشاء TestClient لا يثبت تنفيذ lifespan.</li>
        <li><strong>داخل سياق واحد:</strong> أول طلب يقرأ A والثاني B من المورد نفسه؛ تغيير label داخل الطلب الأول لا ينتقل للثاني (initial مرتين)، لكن مؤشر BytesIO يتغير لأن كائن المورد مشترك. خريطة حالة الطلب منسوخة سطحيًا، لا عزل للكائن المتغير.</li>
        <li><strong>بعد نهاية السياق:</strong> نفحص closed للقيمة نفسها، لا مجرد رسالة close. في سياق جديد ينشأ مورد جديد ويبدأ بـ A، وفشل المستدعي لا يمنع الإغلاق.</li>
        <li><strong>فشل startup قبل yield:</strong> لا يدخل سياق العميل، ويخرج الخطأ الأصلي؛ لأن التجهيز بعد فتح المورد داخل try محمية، ينفذ finally ويثبت الإغلاق حتى لو لم يُعلن ready.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في تطبيقك حدّد عمر كل مورد: قد تكون التهيئة طويلة العمر لمجمّع اتصالات، بينما جلسة المعاملة تخص الطلب. لا تشارك BytesIO أو جلسة متغيرة بين الطلبات اعتمادًا على نسخ الحالة. افحص التهيئة والفشل والإغلاق في بيئة فعلية منفصلة. عيّنتنا ASGI بذاكرة وطلبات متسلسلة؛ لا خادم شبكة أو DB أو عدة workers أو اختبار جاهزية إنتاج. <a href="#fastapi-dependency-cleanup-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فرق مورد الطلب وتبعيته</a>.</p>
    <!-- reader-example-return:fastapi-lifespan-proof -->
  </section>


  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="fastapi-alias-contract-proof">
    <h4 id="fastapi-alias-contract-proof" class="text-lg font-black">مختبر FastAPI: هل اسم الحقل في schema يطابق الطلب والرد الفعلي؟</h4>
    <p class="mt-2 leading-7">في عقد BorrowHub تدريبي مستقل، اسم معرّف المعدّة العام هو <bdi dir="ltr"><code>equipmentCode</code></bdi> بينما الاسم الداخلي code. نفترض قرار توافق مؤقت مع عميل قديم يرسل legacyCode فقط. حدد سياسة التضارب: نرفض إرسال الاسمين معًا حتى لو تساوت القيمة، ونمنع أي حقل زائد. هذه سياسة العينة لا قاعدة عامة لكل API.</p>
    <p class="mt-2 leading-7">في Pydantic v2، <bdi dir="ltr"><code>validation_alias</code></bdi> يحدد أسماء المدخلات، و<bdi dir="ltr"><code>serialization_alias</code></bdi> يُستخدم عند إخراج الأسماء البديلة. افصل الطلب المقروء، القاموس الداخلي، الرد على العميل، والمواصفة المولّدة. مسار debug-training أدناه خطأ مقصود للتشخيص، لا تضفه إلى تطبيق فعلي.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>fastapi_alias_contract_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python fastapi_alias_contract_lab.py</code></bdi> في بيئة تدريب منفصلة فيها FastAPI وPydantic v2 وTestClient. النطاق المقاس FastAPI 0.141.1 وPydantic 2.13.4، بلا خادم شبكة أو قاعدة بيانات. إذا كانت التأكيدات معطلة مع -O أو PYTHONOPTIMIZE يتوقف المثال قبل الإعداد. Checks not run تعني «لم يُنفّذ»، لا نجاحًا. مثال كامل للنسخ، لا تنزيل مستقل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · FastAPI · fastapi_alias_contract_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر أسماء الحقول في FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.testclient import TestClient
from pydantic import AliasChoices, BaseModel, ConfigDict, Field

app = FastAPI(debug=False)
observed = []

class PreviewIn(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    code: str = Field(validation_alias=AliasChoices("equipmentCode", "legacyCode"))
    quantity: int = Field(gt=0)

class PublicOut(BaseModel):
    code: str = Field(serialization_alias="equipmentCode")
    quantity: int

@app.post("/preview", response_model=PublicOut)
def preview(body: PreviewIn):
    value = body.model_dump()
    observed.append(value)
    return value

@app.post("/debug-training", response_model=PublicOut, response_model_by_alias=False)
def debug_training(body: PreviewIn):
    value = body.model_dump()
    observed.append(value)
    return value

class DuplicateName(ValueError):
    pass

def unique_pairs(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise DuplicateName(key)
        result[key] = value
    return result

async def reject_duplicate_names(request: Request):
    # Only the small synthetic, well-formed JSON bodies in this lab.
    try:
        json.loads(await request.body(), object_pairs_hook=unique_pairs)
    except DuplicateName:
        raise HTTPException(status_code=400, detail="duplicate JSON name")

@app.post("/unique-preview", response_model=PublicOut,
          dependencies=[Depends(reject_duplicate_names)],
          responses={400: {"description": "Duplicate JSON name"}})
def unique_preview(body: PreviewIn):
    value = body.model_dump()
    observed.append(value)
    return value

with TestClient(app) as client:
    for supplied in [
        {"equipmentCode": "BH-A", "quantity": 2},
        {"legacyCode": "BH-A", "quantity": 2},
    ]:
        result = client.post("/preview", json=supplied)
        assert result.status_code == 200
        assert result.json() == {"equipmentCode": "BH-A", "quantity": 2}
    assert observed == [{"code": "BH-A", "quantity": 2}] * 2
    print("canonical and legacy: same public reply and internal fields")

    bad_cases = [
        ({"equipmentCode": "BH-A", "legacyCode": "BH-B", "quantity": 2},
         {("legacyCode", "extra_forbidden")}),
        ({"equipmentCode": "BH-A", "legacyCode": "BH-A", "quantity": 2},
         {("legacyCode", "extra_forbidden")}),
        ({"code": "BH-A", "quantity": 2},
         {("code", "extra_forbidden"), ("equipmentCode", "missing")}),
        ({"equipmentCode": "BH-A", "quantity": "2"},
         {("quantity", "int_type")}),
    ]
    for payload, expected in bad_cases:
        result = client.post("/preview", json=payload)
        assert result.status_code == 422
        errors = {(item["loc"][-1], item["type"]) for item in result.json()["detail"]}
        assert errors == expected
    assert len(observed) == 2
    print("4 rejected requests: handler not entered")

    result = client.post("/debug-training", json={"equipmentCode": "BH-B", "quantity": 1})
    assert result.status_code == 200
    assert result.json() == {"code": "BH-B", "quantity": 1}
    assert observed[-1] == {"code": "BH-B", "quantity": 1}
    spec_reply = client.get("/openapi.json")
    assert spec_reply.status_code == 200
    spec = spec_reply.json()
    def schema(path, direction):
        operation = spec["paths"][path]["post"]
        if direction == "request":
            content = operation["requestBody"]["content"]
        else:
            content = operation["responses"]["200"]["content"]
        ref = content["application/json"]["schema"]["$ref"]
        return spec["components"]["schemas"][ref.split("/")[-1]]
    for path in ["/preview", "/debug-training"]:
        assert set(schema(path, "request")["properties"]) == {"equipmentCode", "quantity"}
        assert set(schema(path, "response")["properties"]) == {"equipmentCode", "quantity"}
    assert observed == [
        {"code": "BH-A", "quantity": 2},
        {"code": "BH-A", "quantity": 2},
        {"code": "BH-B", "quantity": 1},
    ]
    print("same advertised fields; debug-training actually returns code")
    print("legacyCode accepted but absent from generated request properties")

    # json= with a dict cannot preserve duplicate names; send raw bytes.
    raw_cases = [
        (b'{"equipmentCode":"BH-A","equipmentCode":"BH-B","quantity":2}',
         {"equipmentCode": "BH-B", "quantity": 2}),
        (b'{"equipmentCode":"BH-A","equipmentCode":"BH-A","quantity":2}',
         {"equipmentCode": "BH-A", "quantity": 2}),
        (br'{"equipmentCode":"BH-A","\\u0065quipmentCode":"BH-B","quantity":2}',
         {"equipmentCode": "BH-B", "quantity": 2}),
        (b'{"equipmentCode":"BH-A","quantity":"bad","quantity":2}',
         {"equipmentCode": "BH-A", "quantity": 2}),
    ]
    headers = {"content-type": "application/json"}
    for raw, expected in raw_cases:
        before = list(observed)
        collapsed = client.post("/preview", content=raw, headers=headers)
        assert collapsed.status_code == 200
        assert collapsed.json() == expected
        assert observed == before + [
            {"code": expected["equipmentCode"], "quantity": expected["quantity"]}
        ]
        before = list(observed)
        rejected = client.post("/unique-preview", content=raw, headers=headers)
        assert rejected.status_code == 400
        assert rejected.json() == {"detail": "duplicate JSON name"}
        assert observed == before
    print("4 raw duplicates: baseline 200; explicit guard 400, no entry")

    before = list(observed)
    valid = client.post("/unique-preview", json={"legacyCode": "BH-C", "quantity": 1})
    assert valid.status_code == 200
    assert valid.json() == {"equipmentCode": "BH-C", "quantity": 1}
    assert observed == before + [{"code": "BH-C", "quantity": 1}]
    before = list(observed)
    distinct = client.post("/unique-preview", json={
        "equipmentCode": "BH-A", "legacyCode": "BH-B", "quantity": 2
    })
    assert distinct.status_code == 422
    assert {(item["loc"][-1], item["type"])
            for item in distinct.json()["detail"]} == {("legacyCode", "extra_forbidden")}
    assert observed == before
    assert "400" in spec["paths"]["/unique-preview"]["post"]["responses"]
    assert len(observed) == 8
    print("unique legacy accepted; distinct aliases still 422; 8 handler entries")

print("ASGI preview only; no database, authentication or external HTTP")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين أسماء الطلب والرد والتوثيق</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>طلب باسم equipmentCode أو legacyCode وحده ينجح 200 بنفس القيم. قاموس model_dump الداخلي يحوي code، بينما الرد العام يحتوي equipmentCode. فحصنا القيم والأسماء وليس العدد فقط.</li>
        <li>إرسال الاسمين بقيمتين مختلفتين أو بالقيمة نفسها يرفض 422 لأن legacyCode حقل زائد في هذا العقد؛ الاسم الداخلي code يرفض أيضًا، والكمية النصية مرفوضة بسبب الصرامة. سجل دخول المعالج لم يزد في الحالات الأربع، فنعرف أن التنفيذ لم يصل إلى المعاينة.</li>
        <li>المسار التشخيصي يرجع 200 بنفس القيم لكنه يستخدم code بدل equipmentCode عند response_model_by_alias=False. مع ذلك، مواصفة OpenAPI المعروضة لكلا المسارين تصف equipmentCode. نفس المواصفة لا تثبت تطابق الرد الفعلي.</li>
        <li>المواصفة المتولدة في الإصدار المقاس تعرض equipmentCode وquantity في الطلب ولا تعرض legacyCode كخاصية، رغم قبوله بالفعل كاسم بديل. إذا قرر مشروعك التوافق مع عميل قديم، وثّق القرار وسلوك التضارب والمدة واختباراته صراحةً، ولا تعتمد على الاستنتاج من OpenAPI وحده.</li>
        <li>إرسال JSON خام فيه الاسم نفسه مرتين ليس كإرسال equipmentCode وlegacyCode المختلفين. في أربع عينات TestClient باسم مكرر (حتى لو كانت القيم متساوية، أو كان الاسم الثاني مكتوبًا بـ Unicode escape، أو كان أول quantity نصًا غير صالح)، يقبل المسار المعتاد 200 بعد اختزال الاسم إلى القيمة الأخيرة وقبل تحقق النموذج. extra=forbid لا يستعيد اسمًا فقده المحلل.</li>
        <li>في المسار التدريبي unique-preview نعيد تحليل البايتات الصغيرة المعطاة مع object_pairs_hook ونرفض الاسم المكرر بعد فك ترميزه بـ 400؛ لا دخول للمعالج. الاسم القديم الوحيد ينجح 200، والاسمان المختلفان ما زالا يرفضان 422. 17 طلب معاينة إجمالًا وقراءة مواصفة، وثمانية إدخالات بالذاكرة. لا نحكم على نص JSON بواسطة dict أو البحث النصي عن الاسم.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك حدّد الأسماء العامة والداخلية وأي توافق قديم قبل تنفيذ التعديل، واختبر الشكل الدقيق للطلب والرد وحالات الأسماء المكررة على نسخة الإطار المعتمدة. افصل معاينة الرد عن الحفظ؛ observed هنا قائمة دخول اصطناعية في الذاكرة، لا سجل دائم أو تفويض. لم نفحص مصادقة أو قاعدة بيانات أو عميلًا خارجيًا أو نقل بيانات فعلية. فحص التكرار هنا يخص أجسام JSON صغيرة وصحيحة نحويًا وذات نوع محتوى application/json في النسخة المقاسة؛ لا تنسخ إعادة التحليل كحل إنتاجي عام دون عقد لحجم الجسم والتشفير والأخطاء وحدود الموارد والترتيب. راجع <a href="https://docs.python.org/3.12/library/json.html#repeated-names-within-an-object" class="underline">توثيق Python للأسماء المكررة</a> و<a href="/learn/backend-architecture-api-contracts#api-json-id-precision-proof" class="inline-flex min-h-[44px] items-center underline">فصل بايتات JSON عن القيم بعد التحليل</a>. <a href="#fastapi-response-boundary-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع حالات حدود نموذج الاستجابة</a>.</p>
    <!-- reader-example-return:fastapi-alias-contract-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="fastapi-background-proof">
    <h4 id="fastapi-background-proof" class="text-lg font-black">مختبر FastAPI: هل 202 يعني أن المهمة الخلفية انتهت؟</h4>
    <p class="mt-2 leading-7">تخيّل طلب تجهيز تقرير تدريبي. يستخدم الخادم <bdi dir="ltr"><code>BackgroundTasks</code></bdi> لتنفيذ عمل بعد إرسال رسائل الاستجابة في تطبيق ASGI. رمز 202 وقيمة accepted يعنيان قبول الطلب في عقد العينة، لا اكتمال العمل أو وصول إشعار. هذا ليس طابورًا دائمًا ولا ضمان تنفيذ عند توقف العملية.</p>
    <p class="mt-2 leading-7">نجرب ثلاث هويات اصطناعية: J1 ينجح عملها، J2 يفشل، وJ3 يفشل مع TestClient الذي يرفع استثناء التطبيق للمطور. نراقب رسائل بدء الرد ونهاية جسمه، ثم تنفيذ العمل والمحاولة التالية، ونقرأ الحالة من مسار GET مستقل. هل ينفّذ الإشعار التالي إذا رفعت المهمة الأولى استثناءً؟ وهل استثناء عميل الاختبار يعني أن الرد 202 لم يبدأ؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>fastapi_background_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python fastapi_background_lab.py</code></bdi> في بيئة تدريب منفصلة فيها FastAPI وPydantic v2 وTestClient. المثال الفعلي بالنطاق المقاس FastAPI 0.141.1، دون خادم شبكة أو قاعدة بيانات؛ الحالات والإشعار قائمة وقاموس في الذاكرة، وليس إرسال بريد. مثال للنسخ، لا تنزيل مستقل.</p>
    <p class="mt-2 text-sm leading-7">إذا عُطلت تأكيدات Python بخيار <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف قبل الإعداد. رسالة Checks not run تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · fastapi_background_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المهمة الخلفية في FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code># Isolated ASGI exercise; no real job queue or network.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from typing import Literal
from fastapi import FastAPI, BackgroundTasks, HTTPException
from fastapi.testclient import TestClient

app = FastAPI()
jobs = {}
events = []
notices = []

def generate(job_id, mode):
    events.append(("work", job_id))
    if mode == "fail":
        jobs[job_id] = "failed"
        raise RuntimeError("synthetic background failure")
    jobs[job_id] = "finished"

def add_notice(job_id):
    events.append(("notice", job_id))
    notices.append(job_id)

@app.post("/jobs/{job_id}", status_code=202)
def submit(job_id: str, mode: Literal["ok", "fail"], tasks: BackgroundTasks):
    if job_id in jobs:
        raise HTTPException(409, "already exists")
    jobs[job_id] = "accepted"
    tasks.add_task(generate, job_id, mode)
    tasks.add_task(add_notice, job_id)
    return {"id": job_id, "status": "accepted"}

@app.get("/jobs/{job_id}")
def read(job_id: str):
    if job_id not in jobs:
        raise HTTPException(404, "not found")
    return {"id": job_id, "status": jobs[job_id]}

# Record only synthetic POST response messages at the ASGI boundary.
async def observed_app(scope, receive, send):
    job_id = scope["path"].split("/")[-1] if scope["type"] == "http" and scope["method"] == "POST" else None
    async def observed_send(message):
        if job_id and message["type"] == "http.response.start":
            events.append(("response", job_id, message["status"]))
        if job_id and message["type"] == "http.response.body" and not message.get("more_body", False):
            events.append(("body-end", job_id))
        await send(message)
    await app(scope, receive, observed_send)

with TestClient(observed_app, raise_server_exceptions=False) as client:
    for job_id, mode, expected in (("J1", "ok", "finished"), ("J2", "fail", "failed")):
        before = len(events)
        response = client.post("/jobs/" + job_id, params={"mode": mode})
        actual = events[before:]
        assert response.status_code == 202
        assert response.json() == {"id": job_id, "status": "accepted"}
        expected_events = [("response", job_id, 202), ("body-end", job_id), ("work", job_id)]
        if mode == "ok":
            expected_events.append(("notice", job_id))
        assert actual == expected_events, actual
        observed = client.get("/jobs/" + job_id)
        assert observed.status_code == 200
        assert observed.json() == {"id": job_id, "status": expected}
        print(job_id, response.json(), observed.json(), actual)

# A test client that raises application exceptions exposes the failure,
# even though the ASGI response messages were already emitted.
with TestClient(observed_app) as developer:
    before = len(events)
    raised = False
    try:
        developer.post("/jobs/J3", params={"mode": "fail"})
    except RuntimeError as exc:
        raised = str(exc) == "synthetic background failure"
    assert raised
    actual = events[before:]
    assert actual == [("response", "J3", 202), ("body-end", "J3"), ("work", "J3")]
    observed = developer.get("/jobs/J3")
    assert observed.status_code == 200
    assert observed.json() == {"id": "J3", "status": "failed"}
    print("developer exception:", raised, actual, observed.json())

assert jobs == {"J1": "finished", "J2": "failed", "J3": "failed"}
assert notices == ["J1"]
print("notices:", notices)
print("in-memory ASGI fixture; durable queue, process loss and delivery NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف حالة القبول والعمل والإشعار</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li><strong>J1:</strong> نرصد response 202 ثم body-end ثم work ثم notice. جسم الرد accepted، لكن قراءة GET اللاحقة ترجع finished.</li>
        <li><strong>J2:</strong> نفس رمز 202 وجسم accepted، لكن work يرفع استثناءً بعد نهاية رسائل جسم الرد. لا تُنفّذ notice التالية، وتعيد GET حالة failed. لذلك لا تسجّل نجاح المهمة من رمز 202.</li>
        <li><strong>J3:</strong> TestClient الافتراضي يرفع الاستثناء للمطور؛ مع ذلك سجلنا رسالة response 202 وbody-end قبل الفشل. GET ترجع failed، وقائمة notice النهائية تضم J1 فقط.</li>
        <li><strong>حد الدليل:</strong> TestClient ينتظر انتهاء التطبيق داخل العملية في هذا الفحص، ولا يقيس زمن وصول الرد الفعلي إلى متصفح أو تنفيذ طابور موزع. حالة failed كتبها كود العينة صراحة، لا تُستنتج تلقائيًا من BackgroundTasks.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> إذا كان العقد يعتمد على مهمة غير متزامنة، افصل هوية الطلب المقبول عن حالة العمل النهائية ودليل وصول أثره. حدّد هل يلزم تخزين دائم وطابور قابل للاستئناف وحماية من تكرار الأثر، وافحص النجاح والفشل وإعادة القراءة وفقد العملية في بيئة معتمدة؛ لا تعيد تشغيل مهمة مجهولة النتيجة تلقائيًا. راجع <a href="/learn/sequence-diagram-modeling#sequence-accepted-vs-finished" class="underline">الفرق بين القبول واكتمال العمل في Sequence</a>. هذا ليس اختبار قاعدة بيانات أو صلاحيات أو تسليم إشعار أو تعطل عملية أو أداء خارجي.</p>
    <!-- reader-example-return:fastapi-background-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="fastapi-query-cardinality-proof">
    <h4 id="fastapi-query-cardinality-proof" class="text-lg font-black">مختبر FastAPI: معامل query تكرر مرتين، هل هذا مسموح؟</h4>
    <p class="mt-2 leading-7">في عقد تصفية كتالوج تدريبي، <code dir="ltr">category</code> قائمة تسمح بمعامل متكرر لكل فئة، لكن <code dir="ltr">limit</code> قيمة واحدة من 1 إلى 5. غياب الفئة يعني عدم تحديدها (None)، وليس نصًا فارغًا أو قائمة اختيرت تلقائيًا. تكرار معامل واحد قد يكون طبيعيًا للقائمة، لكنه يجعل الحد الأحادي ملتبسًا إذا ضاعت قيمة أثناء التحويل.</p>
    <p class="mt-2 leading-7">افحص مسارين بنفس تعريف الأنواع: baseline يترك سلوك التحويل الافتراضي في الإصدار المفحوص، وcontract يقرأ القيم المتكررة للحد عبر <code dir="ltr">request.query_params.getlist("limit")</code> قبل قبول المدخل الأحادي. العقد هنا يرفض أكثر من قيمة للحد حتى لو متساويتان، ويسمح بتكرار فئات القائمة بالترتيب إلى طبقة المعاينة؛ سياسة إزالة التكرار أو دمج نتائج المعدات قرار آخر وليس جزءًا من المثال.</p>
    <p class="mt-2 leading-7">نضيف قرارًا مستقلًا في عقد العينة: قبول الاسمين category وlimit فقط بحروفهما المحددة بعد فك ترميز أسماء المعاملات. لو كتب الطالب limt بدل limit، لا نريد اختيار القيمة الافتراضية بصمت. بعض الواجهات تختار تجاهل الأسماء الزائدة للتوافق مع عملاء آخرين؛ اختر السياسة واختبرها قبل الاعتماد. في هذه العينة نرفض تكرار limit أولًا ثم الاسم غير المسموح، ولا نعيد الاسم أو القيمة المدخلة للمستخدم.</p>
    <p class="mt-2 leading-7">انسخ الملف الكامل <bdi dir="ltr"><code>fastapi_query_cardinality_lab.py</code></bdi> في مجلد تدريب مستقل مع Python 3.12.16 وبيئة افتراضية فيها FastAPI 0.141.1 وStarlette 1.6.0 وPydantic 2.13.4 وhttpx 0.28.1، ثم شغّل <code dir="ltr">python fastapi_query_cardinality_lab.py</code> دون <code dir="ltr">-O</code>. يستخدم TestClient داخل عملية Python، لا يشغّل خادم شبكة ولا قاعدة خارجية. الإصدارات المذكورة هي التي فُحصت. ظهر تحذير إهمال اعتماد httpx من Starlette لكنه لم يمنع تنفيذ الحالات؛ عند تغيير الاعتمادية أعد الفحص، ولا تغير تبعيات مشروعك لمجرد مطابقة هذا المختبر.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / FastAPI · fastapi_query_cardinality_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر معاملات query في FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from typing import Annotated, Literal
from fastapi import Depends, FastAPI, HTTPException, Query, Request
from fastapi.testclient import TestClient

app = FastAPI()
called = []

def single_limit(request: Request):
    if len(request.query_params.getlist("limit")) &gt; 1:
        raise HTTPException(400, detail={"code": "LIMIT_REPEATED"})
    if set(request.query_params.keys()) - {"category", "limit"}:
        raise HTTPException(400, detail={"code": "UNKNOWN_QUERY_PARAMETER"})

@app.get("/baseline")
@app.get("/contract", dependencies=[Depends(single_limit)],
         responses={400: {"description": "Repeated scalar limit or unknown parameter"}})
def preview(
    category: Annotated[list[Literal["camera", "mic"]] | None, Query()] = None,
    limit: Annotated[int, Query(ge=1, le=5)] = 2,
):
    called.append(True)
    return {"category": category, "limit": limit}

def expected(category, limit=2):
    called.append(True)
    return {"category": category, "limit": limit}

CASES = [
    ("absent", "/contract", 200, expected(None)),
    ("two categories", "/contract?category=camera&amp;category=mic", 200,
     expected(["camera", "mic"])),
    ("reverse categories", "/contract?category=mic&amp;category=camera", 200,
     expected(["mic", "camera"])),
    ("same category twice", "/contract?category=camera&amp;category=camera", 200,
     expected(["camera", "camera"])),
    ("empty category", "/contract?category=", 422, ["query", "category", 0]),
    ("comma category", "/contract?category=camera,mic", 422, ["query", "category", 0]),
    ("unknown category", "/contract?category=unknown", 422, ["query", "category", 0]),
    ("empty limit", "/contract?limit=", 422, ["query", "limit"]),
    ("baseline 0 then 3", "/baseline?limit=0&amp;limit=3", 200, expected(None, 3)),
    ("baseline 3 then 0", "/baseline?limit=3&amp;limit=0", 422, ["query", "limit"]),
    ("contract 0 then 3", "/contract?limit=0&amp;limit=3", 400, "LIMIT_REPEATED"),
    ("contract 3 then 0", "/contract?limit=3&amp;limit=0", 400, "LIMIT_REPEATED"),
    ("contract equal limits", "/contract?limit=2&amp;limit=2", 400, "LIMIT_REPEATED"),
    ("single limit", "/contract?category=mic&amp;limit=3", 200, expected(["mic"], 3)),
    ("baseline typo", "/baseline?limt=3", 200, expected(None)),
    ("contract typo", "/contract?limt=3", 400, "UNKNOWN_QUERY_PARAMETER"),
    ("contract known plus unknown", "/contract?category=mic&amp;limit=3&amp;unknown=1",
     400, "UNKNOWN_QUERY_PARAMETER"),
    ("encoded scalar repeated", "/contract?limit=1&amp;%6cimit=3", 400, "LIMIT_REPEATED"),
    ("encoded scalar single", "/contract?%6cimit=3", 200, expected(None, 3)),
    ("encoded list name", "/contract?category=camera&amp;cate%67ory=mic", 200,
     expected(["camera", "mic"])),
    ("capital name", "/contract?Limit=3", 400, "UNKNOWN_QUERY_PARAMETER"),
    ("repeated and unknown", "/contract?limit=2&amp;limit=3&amp;limt=4",
     400, "LIMIT_REPEATED"),
]

with TestClient(app) as client:
    for name, path, status, want in CASES:
        before = len(called)
        response = client.get(path)
        assert response.status_code == status, name
        assert len(called) == before + (status == 200), name
        body = response.json()
        if status == 200:
            assert body == want, name
        elif status == 400:
            assert body == {"detail": {"code": want}}, name
        else:
            assert body["detail"][0]["loc"] == want, name
        print(name + ": " + str(status))
    spec = client.get("/openapi.json").json()
    assert "400" in spec["paths"]["/contract"]["get"]["responses"]
    assert "400" not in spec["paths"]["/baseline"]["get"]["responses"]
    print("400 documented explicitly for contract, not baseline")
print("ASGI TestClient only; no external server, database or project API")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج 22 طلبًا ومواصفة الخطأ</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>غياب category يرجع None، وتكرارها يعيد القيم بالترتيب المرسل، حتى فئتين متساويتين في هذا العقد. النص الفارغ أو camera,mic كقيمة واحدة أو اسم غير معروف يرجع 422؛ الفاصلة ليست تلقائيًا فاصل قائمة. الحد الفارغ أيضًا 422.</li>
        <li>مسار baseline في النسخة المفحوصة: limit=0 ثم limit=3 يرجع 200 وحدًا 3، رغم وجود قيمة صفر غير صالحة في الطلب الأصلي. عند عكس الترتيب يرجع 422. هذا سلوك مرصود في هذا الإصدار، لا قاعدة لجميع إطارات العمل.</li>
        <li>مسار contract يرفض الحالتين وكذلك limit=2 مرتين بـ400 وجسم خطأ LIMIT_REPEATED، ولا يرفض تكرار category المسموح. حد واحد صحيح يرجع معاينة 200 بنفس القيم.</li>
        <li>الاسم limt في baseline يُتجاهل ويرجع 200 مع الحد الافتراضي 2، لا 3. في contract يُرفض بـ400 مثل Limit بحرف كبير أو وجود اسم غير مسموح بجانب المعاملات الصحيحة. الاسم <bdi dir="ltr"><code>%6cimit</code></bdi> يُفك إلى limit؛ وحده مقبول، ومع limit يصبح تكرارًا مرفوضًا. اسم الفئة المرمّز يبقى ضمن القائمة مع الحفاظ على الترتيب. إذا اجتمع التكرار والاسم المجهول، يسود رمز LIMIT_REPEATED حسب ترتيب عقد العينة، دون استدعاء دالة المعاينة.</li>
        <li>نسخة OpenAPI المولّدة تحتوي وصف 400 لأننا أضفناه صراحة للمسار contract، وليس نتيجة تلقائية من تعريف Query أو ضمانًا لسلوك الاستجابة. نقارن رمز الرد والجسم أو موضع الخطأ المقروء فعليًا، ونتأكد أن المعالج لا يعمل لأي طلب مرفوض.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">وثّق في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> لكل معامل هل هو قائمة أم قيمة واحدة، معنى الغياب والفارغ وكيف تُقرأ القيم المتكررة، وجرّب URL الأصلي عبر إطار مشروعك قبل تحويله إلى قاموس. لا تستخدم fallback يختار قيمة دون قرار واضح. لا يعالج هذا المختبر كل أنواع الرؤوس أو جميع حالات ترميز URL أو قواعد الفرز والترقيم أو مصادقة أو صلاحيات؛ الاستجابة مجرد معاينة للمعاملات لا بحث فعلي ولا حفظ. لم نفحص SQLAlchemy أو PostgreSQL أو proxy أو API المشروع. سجّل «لم يُنفّذ» للفحص الحقيقي الغائب. مراجع: <a href="https://fastapi.tiangolo.com/tutorial/query-params-str-validations/#query-parameter-list-multiple-values" class="underline">FastAPI: قائمة معاملات query</a> · <a href="https://starlette.dev/requests/" class="underline">Starlette: query parameters</a>.</p>
    <!-- reader-example-return:fastapi-query-cardinality-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="fastapi-route-order-proof">
    <h4 id="fastapi-route-order-proof" class="text-lg font-black">مختبر FastAPI: لماذا مسار current يرجع 422 رغم وجوده في OpenAPI؟</h4>
    <p class="mt-2 leading-7">في كتالوج تدريبي، نريد <bdi dir="ltr"><code>GET /equipment/current</code></bdi> يعرض الاختيار الحالي (المعرّف 41)، و<bdi dir="ltr"><code>GET /equipment/7</code></bdi> يعرض المعالجة حسب المعرّف الرقمي. افترض وجود المسارين في مواصفة API. هل وجود المسار الثابت في المواصفة يضمن الوصول إلى معالجه؟</p>
    <p class="mt-2 leading-7">التمييز المهم: اختيار المسار يحدث قبل تحقق Pydantic من النوع. في هذا المثال <bdi dir="ltr"><code>/equipment/{item_id}</code></bdi> يطابق مقطعًا نصيًا واحدًا، و<bdi dir="ltr"><code>item_id: int</code></bdi> يتحقق منه بعد اختيار المعالج. نقارن تطبيقين متطابقين إلا في ترتيب التسجيل، ولا نغيّر عنوان URL أو تعريف النوع أو المدخل. لا نبدل النوع إلى str أو نتجاوز 422 لإخفاء المشكلة.</p>
    <p class="mt-2 leading-7">انسخ الملف الكامل <bdi dir="ltr"><code>fastapi_route_order_lab.py</code></bdi> في مجلد تدريب مستقل مع Python 3.12.16 وFastAPI 0.141.1 وStarlette 1.6.0 وPydantic 2.13.4 وhttpx 0.28.1، وشغّل <bdi dir="ltr"><code>python fastapi_route_order_lab.py</code></bdi>. هذه الإصدارات التي فُحصت؛ ظهر تحذير إهمال httpx في TestClient ولم يمنع الفحص. لا تغيّر تبعيات مشروعك لمجرد مطابقة المثال.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / FastAPI · fastapi_route_order_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ترتيب مسارات FastAPI">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from fastapi import FastAPI, Path
from fastapi.testclient import TestClient

DYNAMIC = "/equipment/{item_id}"
STATIC = "/equipment/current"

def by_id(item_id: int):
    return {"handler": "by_id", "id": item_id}

def current():
    return {"handler": "current", "id": 41}

def build(static_first):
    app = FastAPI()
    routes = [(STATIC, current), (DYNAMIC, by_id)]
    if not static_first:
        routes.reverse()
    for path, handler in routes:
        app.add_api_route(path, handler, methods=["GET"])
    return app

for static_first in (False, True):
    label = "static first" if static_first else "dynamic first"
    with TestClient(build(static_first)) as client:
        spec = client.get("/openapi.json").json()
        assert STATIC in spec["paths"] and DYNAMIC in spec["paths"]
        print(label + ": both paths documented")

        reply = client.get(STATIC)
        if static_first:
            assert reply.status_code == 200
            assert reply.json() == {"handler": "current", "id": 41}
        else:
            assert reply.status_code == 422
            assert reply.json()["detail"][0]["loc"] == ["path", "item_id"]
        print(label + ": current " + str(reply.status_code))

        numeric = client.get("/equipment/7")
        assert numeric.status_code == 200
        assert numeric.json() == {"handler": "by_id", "id": 7}
        print(label + ": numeric 200")

        malformed = client.get("/equipment/not-a-number")
        assert malformed.status_code == 422
        assert malformed.json()["detail"][0]["loc"] == ["path", "item_id"]
        print(label + ": invalid 422")

# Same exact path and method: compare dispatch with the published operation.
def archived_current():
    return {"handler": "archived", "id": 42}

implementations = {
    "current_choice": (current, {"handler": "current", "id": 41}),
    "archived_choice": (archived_current, {"handler": "archived", "id": 42}),
}

for order in (("current_choice", "archived_choice"),
              ("archived_choice", "current_choice"),
              ("current_choice",)):
    app = FastAPI()
    for operation in order:
        handler, _ = implementations[operation]
        app.add_api_route(STATIC, handler, methods=["GET"],
                          operation_id=operation)
    with TestClient(app) as client:
        reply = client.get(STATIC)
        spec = client.get("/openapi.json")
        assert reply.status_code == spec.status_code == 200
        assert reply.json() == implementations[order[0]][1]
        documented = spec.json()["paths"][STATIC]["get"]["operationId"]
        assert documented == order[-1]
        count = sum(route.path == STATIC and "GET" in route.methods
                    for route in app.routes)
        assert count == len(order)
        print("registered " + str(count) + ": runtime " + order[0]
              + "; documented " + documented)

# Independent pair: constrain matching, then validate a positive ID.
def positive(item_id: int = Path(ge=1)):
    return {"handler": "positive", "id": item_id}

for constrained in (False, True):
    app = FastAPI()
    path = "/equipment/{item_id:int}" if constrained else DYNAMIC
    app.add_api_route(path, positive, methods=["GET"])
    app.add_api_route(STATIC, current, methods=["GET"])
    label = "int matcher" if constrained else "text matcher"
    cases = [
        ("current", 200 if constrained else 422,
         {"handler": "current", "id": 41}, "int_parsing"),
        ("7", 200, {"handler": "positive", "id": 7}, None),
        ("0", 422, None, "greater_than_equal"),
        ("-1", 404 if constrained else 422, None, "greater_than_equal"),
        ("not-a-number", 404 if constrained else 422, None, "int_parsing"),
    ]
    with TestClient(app) as client:
        spec = client.get("/openapi.json").json()
        assert STATIC in spec["paths"] and DYNAMIC in spec["paths"]
        parameter = spec["paths"][DYNAMIC]["get"]["parameters"][0]
        assert parameter["name"] == "item_id" and parameter["in"] == "path"
        assert parameter["required"] is True
        assert parameter["schema"].get("type") == "integer"
        assert parameter["schema"].get("minimum") == 1
        print(label + ": same documented path and integer minimum 1")
        for item, expected, body, error_type in cases:
            reply = client.get("/equipment/" + item)
            assert reply.status_code == expected, (label, item, reply.status_code)
            if expected == 200:
                assert reply.json() == body
            elif expected == 404:
                assert reply.json() == {"detail": "Not Found"}
            else:
                error = reply.json()["detail"][0]
                assert error["loc"] == ["path", "item_id"]
                assert error["type"] == error_type
            print(label + ": " + item + " " + str(reply.status_code))

print("Local ASGI route matching only; no database, auth or network server")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج التطبيقين</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>المسار المتغير أولًا: current يطابق item_id ثم يفشل تحقق int بـ422 وموضع الخطأ path/item_id. لا ينتقل الموجّه تلقائيًا للمسار الثابت التالي.</li>
        <li>المسار الثابت أولًا: current يرجع 200 من معالج current ومعرّف 41. رقم 7 يرجع 200 من معالج by_id ومعرّف 7 في التطبيقين؛ قيمة not-a-number ترجع 422 في التطبيقين. نختبر جسم الرد، لا الرمز فقط.</li>
        <li>المساران موجودان في OpenAPI في التطبيقين. وجود التوثيق ليس دليل الوصول للمعالج، ولا يكفي أن ينجح اختبار المسار الرقمي وحده.</li>
        <li>حالة مستقلة بعد دمج وحدتين: نسجّل نفس GET ونفس المسار current مرتين بمعالجين مختلفين. في النسخة المقاسة يرجع الطلب 200 ومعرّف 41 من المعالج الأول، بينما العملية الموثّقة هي archived_choice الأخيرة. عند عكس التسجيل يرجع 42 وتتبدل العملية الموثّقة أيضًا. تعداد التسجيلات اثنان لكن في المواصفة مفتاح GET واحد. بعد الإبقاء على تسجيل current_choice وحده نطابق المعالج والتوثيق والمعرّف 41. لا يكفي رمز 200 أو فحص وجود المفتاح.</li>
        <li>تطبيقان مستقلان بمعالج positive وشرط <bdi dir="ltr"><code>Path(ge=1)</code></bdi> نفسه، يسجلان الديناميكي أولًا. في matcher النصي current وnot-a-number يفشلان 422 بسبب التحويل و-1 يفشل 422 بسبب القيد. في <bdi dir="ltr"><code>/equipment/{item_id:int}</code></bdi> لا تطابق هذه النصوص المسار الرقمي، فيصل current إلى معالجه 200، و-1 وnot-a-number يعطيان 404 لعدم وجود مسار آخر مطابق. رقم 7 ينجح في التطبيقين، والصفر يطابق حتى matcher الرقمي لكنه يفشل قيد الحد الأدنى 422. كلاهما يوثّق المسار نفسه والنوع integer والحد الأدنى 1؛ هذه نتائج النسخة المقاسة، لا تفترض أن كل matcher أو إصدار يعامل المدخلات بالطريقة نفسها.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في مشروعك افحص المسارات المتداخلة قبل تسجيل router وأعد اختبار الثابت والرقمي وغير الصالح بعد دمج المسارات. الحل هنا تسجيل الأكثر تحديدًا قبل المتداخل معه؛ قد تختار مسارات غير متداخلة أو matcher مقيّدًا بحسب العقد، لكن كما ظهر في التجربة المستقلة قد يغيّر 422 إلى 404 للمدخل غير الصالح؛ اختَر ذلك وفق عقد واجهتك لا لمجرد إخفاء الخطأ. افحص أيضًا تكرار الزوج (الطريقة، المسار) بعد دمج الوحدات؛ قد يكون هناك GET وPOST مشروعان لنفس المسار، فلا تخلط بينهما. حدد المعالج المصرح به في عقد المشروع ثم أزل التسجيل المكرر واختبر الاستجابة والمواصفة من جديد. هذا المختبر تسعة عشر طلبًا اصطناعيًا وسبع قراءات للمواصفة داخل العملية عبر TestClient، لا قراءة كتالوج حقيقي أو مصادقة أو قاعدة بيانات أو proxy أو خادم شبكة. سجّل «لم يُنفّذ» لما لم تختبره على مشروعك. راجع أيضًا <a href="/learn/fastapi-backend#fastapi-query-cardinality-proof" class="underline">عقد تكرار معامل query</a>.</p>
    <!-- reader-example-return:fastapi-route-order-proof -->
  </section>

  <!-- SVG Architecture Diagram: FastAPI Flow -->
  <p class="mt-6 font-bold">مخطط معمارية FastAPI والتهجيرات المستقلة مع Alembic <bdi dir="ltr" class="block text-sm font-normal">FastAPI + Alembic Flow</bdi></p>
  <p id="fastapi-backend-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط معمارية FastAPI بالحجم الكامل" aria-describedby="fastapi-backend-diagram-scroll-help">
    <svg viewBox="0 0 800 240" width="800" height="240" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FastAPI Architecture Diagram">
      <defs>
        <marker id="arrow-fastapi" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent, #059669)" />
        </marker>
      </defs>
      <!-- Request -->
      <rect x="20" y="80" width="130" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="85" y="112" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">طلب HTTP</text>
      <text x="85" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11">JSON Payload</text>

      <!-- FastAPI & Pydantic -->
      <path d="M 150 115 L 200 115" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-fastapi)" />
      <rect x="210" y="80" width="140" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="280" y="112" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">FastAPI + Pydantic</text>
      <text x="280" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11">Type Validation</text>

      <!-- AsyncSession & SQLAlchemy -->
      <path d="M 350 115 L 400 115" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-fastapi)" />
      <rect x="410" y="80" width="140" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--accent)" stroke-width="2" />
      <text x="480" y="112" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">SQLAlchemy ORM</text>
      <text x="480" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11">AsyncSession (asyncpg)</text>

      <!-- Alembic Migrations Engine -->
      <rect x="410" y="170" width="140" height="50" rx="8" fill="var(--bg-card-subtle)" stroke="var(--border-color)" stroke-width="1.5" stroke-dasharray="4" />
      <text x="480" y="193" text-anchor="middle" fill="var(--text-main)" font-size="11" font-weight="bold">Alembic Migration</text>
      <text x="480" y="209" text-anchor="middle" fill="var(--accent)" font-size="10">alembic_version table</text>
      <path d="M 480 150 L 480 170" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="3" />

      <!-- PostgreSQL Database -->
      <path d="M 550 115 L 600 115" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-fastapi)" />
      <rect x="610" y="80" width="160" height="70" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="690" y="112" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">PostgreSQL DB</text>
      <text x="690" y="130" text-anchor="middle" fill="var(--text-muted)" font-size="11">مخطط الجداول المشتق</text>

      <!-- Swagger / OpenAPI docs -->
      <rect x="210" y="15" width="140" height="45" rx="8" fill="var(--bg-card-subtle)" stroke="var(--border-color)" stroke-width="1" />
      <text x="280" y="42" text-anchor="middle" fill="var(--text-muted)" font-size="11">Swagger UI /docs</text>
      <path d="M 280 60 L 280 80" stroke="var(--border-color)" stroke-width="1.5" />
    </svg>
  </div>
  <section aria-label="شرح مخطط معمارية FastAPI" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>يصل طلب HTTP إلى المسار، ويُفحص شكل المدخل وقيمه وفق Pydantic وعقد API. هذا لا يغني عن قواعد العمل أو فحص الصلاحية.</li><li>تصل خدمة العمل إلى SQLAlchemy والجلسة وقاعدة PostgreSQL. وثّق حدود المعاملة واقرأ السجل الفعلي بعد الحفظ.</li><li>Alembic يدير تغييرات المخطط منفصلًا عن تعريف النماذج أو فتح صفحة Swagger؛ افحص ملفات التهجير وتطبيقها الفعلي. الرسم توضيحي.</li></ol></section>

  <!-- 3. Migrations Mechanism: Alembic -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. آلية التهجيرات المناسبة للبديل: Alembic وإدارة تغييرات المخطط</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      على عكس Django، لا يقدم FastAPI نظام تهجيرات مدمج؛ لأن فلسفته تقوم على كونه إطاراً مصغراً (Microframework). الأداة القياسية المعتمدة لإدارة تهجيرات SQLAlchemy هي <strong>Alembic</strong>:
    </p>
    <div class="space-y-4 my-4">
      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-1">الخطوة 1: تهيئة Alembic وربط الـ Metadata</h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          ننشئ بيئة التهجيرات ونربط <code>target_metadata = Base.metadata</code> في ملف <code>alembic/env.py</code> لكي يستطيع Alembic قراءة كافة النماذج المعلنة:
        </p>
        <code class="block mt-2 text-xs bg-[var(--bg-main)] p-2 rounded text-[var(--accent)] font-mono" dir="ltr">alembic init alembic</code>
      </div>

      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-1">الخطوة 2: التوليد التلقائي لملف التهجير (Autogenerate Revision)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          يقارن Alembic نماذج بايثون بالجداول الحالية في PostgreSQL، ويولد كود التهجير (وظيفتي <code>upgrade()</code> و <code>downgrade()</code>):
        </p>
        <code class="block mt-2 text-xs bg-[var(--bg-main)] p-2 rounded text-[var(--accent)] font-mono" dir="ltr">alembic revision --autogenerate -m "create equipment tables"</code>
      </div>

      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-1">الخطوة 3: تطبيق التغييرات على قاعدة البيانات (Upgrade)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          تنفيذ دوال الترقية ومزامنة الجداول، مع تسجيل رقم النسخة في جدول <code>alembic_version</code>:
        </p>
        <code class="block mt-2 text-xs bg-[var(--bg-main)] p-2 rounded text-[var(--accent)] font-mono" dir="ltr">alembic upgrade head</code>
      </div>
    </div>
  </div>

  <!-- 4. Case Study Boundary Note -->
  <div class="callout info my-6">
    <div class="callout-header">
      <span class="callout-icon">📌</span>
      <span>تنبيه منهجي: أمثلة BorrowHub إرشادية وليست إلزامية لمشروع الطالب</span>
    </div>
    <p class="leading-7">
      مخططات ونماذج المعدات والتصنيفات المعروضة أعلاه تمثل دراسة حالة لنظام BorrowHub.
      <strong>قواعد BorrowHub وحقولها ليست متطلبات مفروضة على مشروعك الخاص.</strong>
      قم ببناء نماذج SQLAlchemy ومخططات Pydantic بما يطابق تحديداً وثيقة ERD وSRS الخاصة بمنتجك المستقل.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 43: AUTHENTICATION & PERMISSIONS (المصادقة والصلاحيات)
 * Sequence Position: 43
 * ========================================================================= */
export const topic43AuthPermissionsHtml = `
<section id="topic-43-auth-permissions" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">المرحلة التطبيقية · تطوير الخادم الخلفي</span>
    <span class="step-pill">المصادقة والصلاحيات · التحكم بالوصول</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">المصادقة والصلاحيات: تأمين الخادم والتحكم بالوصول (RBAC)</h2>
      <div class="step-subtitle">تطبيق تسجيل الدخول بـ JWT، وتجزئة كلمات المرور، وتحديد صلاحيات الأدوار وحماية نقاط النهاية وفق إطار الخادم المختار</div>
    </div>
  </div>

  <!-- 1. Authentication vs Authorization -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. التفريق الهندسي الحاسم: المصادقة (من أنت؟) مقابل الصلاحيات (ماذا يحق لك؟)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يخلط الكثير من المطورين المبتدئين بين المصادقة والتفويض؛ ولتأمين خادم مشروعك بشكل احترافي، يجب فصل المفهومين معمارياً:
    </p>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-2 flex items-center gap-2">
          <span class="text-base">🔑</span>
          <span>المصادقة (Authentication)</span>
        </h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          يتحقّق الخادم من كلمة المرور بمقارنتها بالتجزئة المخزّنة عبر مكتبة تستخدم خوارزمية مخصّصة مثل <strong>Argon2</strong> أو <strong>Bcrypt</strong>. لا يفكّ تشفير كلمة مرور محفوظة. بعد التحقّق من الهوية يصدر رمز وصول؛ في هذا المثال نستخدم JWT موقّعًا.
        </p>
      </div>
      <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl">
        <h4 class="font-bold text-[var(--text-main)] mb-2 flex items-center gap-2">
          <span class="text-base">🛡️</span>
          <span>الصلاحيات والتحكم بالوصول (Authorization / RBAC)</span>
        </h4>
        <p class="text-sm text-[var(--text-muted)] leading-6">
          تحديد الإجراءات والبيانات المسموح للمستخدم الموثق الوصول إليها، استناداً إلى مصفوفة الأدوار (Role-Based Access Control) أو ملكية المورد (Object-Level Ownership Permissions).
        </p>
      </div>
    </div>
  </div>

  <!-- 2. JWT Architecture: Access vs Refresh Tokens -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. معمارية رموز JWT: رمز الوصول السريع (Access) ورمز التجديد (Refresh)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يمكن استخدام <strong>JSON Web Token (JWT)</strong> في نظام يفصل رمز الوصول عن رمز التجديد. هذا اختيار في التصميم، مش شرطًا لكل تطبيق؛ حدد طريقة الجلسة ومدد الرموز حسب مشروعك.
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>رمز الوصول (Access Token):</strong> قصير الأجل (مثل 15 دقيقة في مثال، لا كقاعدة عامة). يظهر معرّف المستخدم وغيره من البيانات غير السرية في حمولة الرمز الموقّع. يرسله العميل في ترويسة <code>Authorization: Bearer &lt;token&gt;</code> عند طلب مورد محمي؛ التحقّق من الرمز لا يغني عن فحص صلاحيات الحساب والمورد.</li>
      <li><strong>رمز التجديد (Refresh Token):</strong> له مدة وسياسة إبطال منفصلتان. يُرسل فقط لمسار التجديد المحدد في عقدك (مثل <code dir="ltr">/api/auth/refresh</code>)، وليس لمسارات قراءة بيانات التطبيق.</li>
    </ul>

    <section class="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="signed-token-reading">
      <h4 id="signed-token-reading" class="scroll-mt-28 text-lg font-black">تمرين: قرأت حمولة الرمز، فهل أثبتّ الهوية؟</h4>
      <p class="mt-2 leading-8 text-[var(--text-muted)]">في الرمز الموقّع <bdi dir="ltr">JWS</bdi> يمكن قراءة الحمولة؛ <bdi dir="ltr">Base64URL</bdi> ترميز وليس تشفيرًا. التوقيع يسمح للخادم بالتحقّق من سلامة البيانات ومصدرها باستخدام مفتاح موثوق، لكنه لا يخفيها. لا تضع كلمات المرور أو مفاتيح API في الحمولة، ولا تلصق رمزًا حقيقيًا في أداة فحص عامة.</p>
      <p class="mt-2 leading-8 text-[var(--text-muted)]"><strong>مثال تمثيلي فقط:</strong> قرأ طالب حمولة مكتوبًا فيها <bdi dir="ltr">sub: student-demo</bdi> و<bdi dir="ltr">role: staff</bdi>. لم يُفحص توقيعها أو صلاحيتها بعد. هل نتائج القراءة تكفي لاعتماد الدور أو فتح طلب زميل؟</p>
      <details class="group mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
        <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف الفرق بين القراءة والتحقّق والصلاحية <span aria-hidden="true" class="group-open:rotate-180">▾</span></summary>
        <ol class="list-decimal list-inside space-y-2 border-t border-[var(--border-color)] p-3 leading-8">
          <li><strong>القراءة:</strong> تعطي نصّ البيانات فقط، لا دليل على أنها موثوقة.</li>
          <li><strong>التحقّق:</strong> يفحص الخادم التوقيع بالمفتاح والخوارزمية المعتمدين، والانتهاء والجهة المصدرة والجمهور وفق عقد الرمز.</li>
          <li><strong>الصلاحية:</strong> يقرر الخادم على حدة إن كان الحساب الحالي مخوّلًا لهذا المورد. حتى رمز صالح لا يسمح تلقائيًا بفتح طلب زميل.</li>
        </ol>
      </details>
      <p class="mt-2 text-sm leading-7 text-[var(--text-muted)]">مراجع: <a class="underline" href="https://www.rfc-editor.org/info/rfc7519/">معيار JWT</a>، <a class="underline" href="https://www.rfc-editor.org/info/rfc8725/">أفضل ممارسات التحقّق من JWT</a>.</p>
    </section>
  </div>

  <!-- SVG Sequence Diagram: Authentication Flow -->
  <p class="mt-6 font-bold">مخطط تسلسل تدفق المصادقة وفحص الصلاحيات (JWT + RBAC Flow) <bdi dir="ltr" class="block text-sm font-normal">Authentication & Authorization Sequence</bdi></p>
  <p id="auth-permissions-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط المصادقة والصلاحيات بالحجم الكامل" aria-describedby="auth-permissions-diagram-scroll-help">
    <svg viewBox="0 0 800 280" width="800" height="280" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Auth Sequence Diagram">
      <defs>
        <marker id="arrow-auth" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent, #059669)" />
        </marker>
      </defs>
      <!-- Lifeline Headers -->
      <rect x="50" y="20" width="120" height="35" rx="6" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="1.5" />
      <text x="110" y="42" text-anchor="middle" fill="var(--text-main)" font-size="12" font-weight="bold">العميل (Frontend)</text>

      <rect x="340" y="20" width="120" height="35" rx="6" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="1.5" />
      <text x="400" y="42" text-anchor="middle" fill="var(--text-main)" font-size="12" font-weight="bold">الخادم (Backend API)</text>

      <rect x="630" y="20" width="120" height="35" rx="6" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="1.5" />
      <text x="690" y="42" text-anchor="middle" fill="var(--text-main)" font-size="12" font-weight="bold">قاعدة البيانات (DB)</text>

      <!-- Lifelines -->
      <line x1="110" y1="55" x2="110" y2="260" stroke="var(--border-color)" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="400" y1="55" x2="400" y2="260" stroke="var(--border-color)" stroke-width="1.5" stroke-dasharray="4" />
      <line x1="690" y1="55" x2="690" y2="260" stroke="var(--border-color)" stroke-width="1.5" stroke-dasharray="4" />

      <!-- Step 1: Login Request -->
      <path d="M 110 85 L 390 85" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-auth)" />
      <text x="250" y="78" text-anchor="middle" fill="var(--text-main)" font-size="11">1. POST /api/auth/login (email + password)</text>

      <!-- Step 2: DB verify hash -->
      <path d="M 400 115 L 680 115" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-auth)" />
      <text x="545" y="108" text-anchor="middle" fill="var(--text-main)" font-size="11">2. جلب سجل المستخدم والتجزئة المخزّنة</text>

      <!-- Step 3: DB user returned -->
      <path d="M 690 145 L 410 145" stroke="var(--text-muted)" stroke-width="1.5" stroke-dasharray="3" marker-end="url(#arrow-auth)" />
      <text x="550" y="138" text-anchor="middle" fill="var(--text-muted)" font-size="11">3. سجل المستخدم إلى الخادم</text>

      <!-- Step 4: Issue JWT Tokens -->
      <path d="M 400 175 L 120 175" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-auth)" />
      <text x="260" y="168" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="bold">4. بعد تحقق الخادم: Access + Refresh</text>

      <!-- Step 5: Protected Request with Bearer Token -->
      <path d="M 110 215 L 390 215" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-auth)" />
      <text x="250" y="208" text-anchor="middle" fill="var(--text-main)" font-size="11">5. طلب محمي: Bearer &lt;access_token&gt;</text>

      <!-- Step 6: RBAC Check -->
      <rect x="330" y="225" width="140" height="25" rx="4" fill="var(--bg-card-subtle)" stroke="var(--accent)" stroke-width="1" />
      <text x="400" y="242" text-anchor="middle" fill="var(--accent)" font-size="10">فحص الصلاحية (RBAC)</text>
    </svg>
  </div>
  <section aria-label="شرح مخطط المصادقة والصلاحيات" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>يرسل العميل بيانات الدخول عبر الاتصال الآمن. الخادم يجلب سجل المستخدم والتجزئة المخزّنة ويتحقق من كلمة المرور؛ لا يجلب كلمة مرور صريحة ولا يرسل التجزئة للواجهة.</li><li>عند نجاح المصادقة، يصدر الخادم الرموز حسب عقد المشروع. لا تضع قيمة رمز حقيقية في التقرير، ولا تعتبر امتلاك رمز إذنًا لكل إجراء.</li><li>كل طلب محمي يحتاج تحققًا من الرمز والصلاحية على الإجراء والمورد في الخادم. اختبار الدور المسموح والمرفوض يجب أن يراجع الأثر في قاعدة الاختبار. الرسم ليس اختبار مصادقة منفّذًا.</li></ol></section>

  <!-- 3. Implementation for Both Framework Alternatives -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. التطبيق العملي للمصادقة والصلاحيات وفق الإطار الذي اخترته</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      طبق الشيفرة البرمجية المطابقة حصراً للبديل الذي اخترته لخادمك (Django أو FastAPI):
    </p>

    <!-- Code Block: Django Permissions & SimpleJWT -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python (Django Track) · apps/users/permissions.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود صلاحيات Django">نسخ كود Django</button>
      </div>
      <pre class="code-content"><code>from rest_framework import permissions

class IsStaffOrAdmin(permissions.BasePermission):
    """صلاحية خاصة بالمشرفين وموظفي النظام"""
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and (
            request.user.is_active and request.user.role in ['admin', 'staff']
        ))

class IsOwnerOrAdminOnly(permissions.BasePermission):
    """صلاحية على مستوى الكائن: صاحب السجل فقط أو المشرف"""
    def has_object_permission(self, request, view, obj):
        if not request.user or not request.user.is_authenticated or not request.user.is_active:
            return False
        if request.user.role == 'admin':
            return True
        # التحقق من أن المستخدم هو صاحب الطلب نفسه
        return request.user.role == 'student' and obj.user_id == request.user.id
</code></pre>
    </div>

    <p class="leading-7 text-[var(--text-muted)]">هذا مثال لسياسة المالك أو الإدارة فقط. دور الموظف يحتاج سياسة نطاق منفصلة وفق متطلبات القسم، ولا يُمنح كل الطلبات تلقائيًا. علامة Django <code dir="ltr">is_staff</code> تخص دخول لوحة الإدارة وليست بديلًا عن دور العمل. في DRF صلاحية الكائن لا تُطبّق تلقائيًا لكل عنصر في قائمة؛ قيّد <code dir="ltr">get_queryset()</code> قبل العدّ والترقيم، واستعمل فحص الكائن المناسب عند قراءة التفاصيل. <a href="https://www.django-rest-framework.org/api-guide/permissions/#limitations-of-object-level-permissions" class="underline">مرجع DRF للصلاحيات على مستوى الكائن.</a></p>
    <p class="leading-7 text-[var(--text-muted)]">حارس JWT التالي هيكل إرشادي غير مستقل للتحقق من الرمز، وليس نظام دخول وتجديد مكتملًا. أدخل JWT_SECRET_KEY وJWT_ISSUER وJWT_AUDIENCE من بيئة الخادم وفق عقدك. الدالة find_current_account مثال لواجهة مستودع حسابات مشروعك (عليك تنفيذها وربطها بقاعدة موثوقة): ترجع الحساب الحالي أو None. استمد الدور والصلاحيات الحالية من سجل الحساب بعد التحقق من نشاطه وشروط الاعتماد الخاصة بمشروعك، لا من claim قديم في الرمز وحده. أضف إصدار الرموز وإبطالها وتجديدها واختبارات الرمز المنتهي والحساب المعطل؛ وجود الحارس وحده لا يثبت اكتمال المصادقة.</p>
    <!-- Code Block: FastAPI OAuth2 & Dependencies -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python (FastAPI Track) · app/auth/dependencies.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود صلاحيات FastAPI">نسخ كود FastAPI</button>
      </div>
      <pre class="code-content"><code>from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
import jwt
import os
from app.users.repository import find_current_account  # project adapter

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
SECRET_KEY = os.environ["JWT_SECRET_KEY"]  # inject server-side; no fallback secret
ALGORITHM = "HS256"
ISSUER = os.environ["JWT_ISSUER"]
AUDIENCE = os.environ["JWT_AUDIENCE"]

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="رمز التوثيق غير صالح أو منتهي الصلاحية",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(
            token, SECRET_KEY, algorithms=[ALGORITHM],
            issuer=ISSUER, audience=AUDIENCE,
            options={"require": ["exp", "sub", "iss", "aud"]},
        )
        user_id = payload.get("sub")
        if not isinstance(user_id, str) or not user_id:
            raise credentials_exception
    except jwt.InvalidTokenError:
        raise credentials_exception

    account = await find_current_account(user_id)
    if account is None or account.get("active") is not True:
        raise credentials_exception
    return {"id": user_id, "role": account.get("role")}

def require_roles(allowed_roles: list[str]):
    """حارس الصلاحيات استناداً للأدوار (RBAC Guard)"""
    async def role_checker(current_user: dict = Depends(get_current_user)):
        if current_user["role"] not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="ليس لديك الصلاحية الكافية للوصول إلى هذا الإجراء"
            )
        return current_user
    return role_checker
</code></pre>
    </div>
  </div>

  <!-- 4. Linking Permissions to Requirements (PRD/SRS) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. ربط الصلاحيات بمصفوفة متطلبات المشروع (PRD & SRS)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا تُكتب الصلاحيات عشوائياً في الكود؛ بل تشتق مباشرة من جدول مصفوفة الصلاحيات المعتمد في وثيقة المتطلبات (SRS). على سبيل المثال:
    </p>
    <div class="overflow-x-auto my-4">
      <table class="w-full text-sm text-right border-collapse border border-[var(--border-subtle)]">
        <thead>
          <tr class="bg-[var(--bg-card)] text-[var(--text-main)] font-bold">
            <th class="p-3 border border-[var(--border-subtle)]">نقطة النهاية (Endpoint)</th>
            <th class="p-3 border border-[var(--border-subtle)]">العملية (Action)</th>
            <th class="p-3 border border-[var(--border-subtle)]">زائر عام (Public)</th>
            <th class="p-3 border border-[var(--border-subtle)]">مستخدم عادي (User)</th>
            <th class="p-3 border border-[var(--border-subtle)]">مشرف (Admin/Staff)</th>
          </tr>
        </thead>
        <tbody class="text-[var(--text-muted)]">
          <tr>
            <td class="p-3 border border-[var(--border-subtle)] font-mono text-xs" dir="ltr">GET /api/catalog</td>
            <td class="p-3 border border-[var(--border-subtle)]">استعراض العناصر المتاحة</td>
            <td class="p-3 border border-[var(--border-subtle)] text-emerald-600 font-bold">مسموح ✓</td>
            <td class="p-3 border border-[var(--border-subtle)] text-emerald-600 font-bold">مسموح ✓</td>
            <td class="p-3 border border-[var(--border-subtle)] text-emerald-600 font-bold">مسموح ✓</td>
          </tr>
          <tr>
            <td class="p-3 border border-[var(--border-subtle)] font-mono text-xs" dir="ltr">POST /api/requests</td>
            <td class="p-3 border border-[var(--border-subtle)]">إنشاء طلب جديد</td>
            <td class="p-3 border border-[var(--border-subtle)] text-rose-500 font-bold">محظور (401)</td>
            <td class="p-3 border border-[var(--border-subtle)] text-emerald-600 font-bold">مسموح ✓</td>
            <td class="p-3 border border-[var(--border-subtle)] text-emerald-600 font-bold">مسموح ✓</td>
          </tr>
          <tr>
            <td class="p-3 border border-[var(--border-subtle)] font-mono text-xs" dir="ltr">PATCH /api/requests/{id}/approve</td>
            <td class="p-3 border border-[var(--border-subtle)]">الموافقة على الطلب أو رفضه</td>
            <td class="p-3 border border-[var(--border-subtle)] text-rose-500 font-bold">محظور (401)</td>
            <td class="p-3 border border-[var(--border-subtle)] text-rose-500 font-bold">محظور (403)</td>
            <td class="p-3 border border-[var(--border-subtle)] text-emerald-600 font-bold">مسموح ✓</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <section class="callout note my-6" aria-labelledby="auth-current-role-local-lab">
    <h4 id="auth-current-role-local-lab" class="text-lg font-black">جرّب الصلاحية الحالية وملكية الطلب، مش مجرد الدور القديم</h4>
    <p class="mt-2 leading-7">افترض سياسة قراءة تدريبية مستوحاة من BorrowHub: الطالب النشط يقرأ طلبه وحده، والموظف النشط يقرأ الطلبات في هذه العينة. لا نفرض هذه السياسة على مشروعك. هويتنا هنا مدخل اصطناعي يمثّل نتيجة تحقّق سابق؛ لا نقرأ JWT أو ننشئ جلسة.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> حساب A كان يحمل دور الموظف في ادّعاء قديم، لكنه حاليًا طالب. هل يقرأ طلب B؟ ماذا لو صاحب الحساب نفسه غير نشط؟ قارن مع حساب S الذي أصبح موظفًا في السجل الحالي.</p>
    <p class="mt-2 leading-7">انسخ المقطع لملف تدريبي جديد <bdi dir="ltr"><code>auth_policy_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python auth_policy_lab.py</code></bdi> (Python 3.11 أو أحدث، دون <code dir="ltr">-O</code>). القواميس داخل الملف بيانات وهمية؛ لا يتصل بأي خادم ولا يقرأ بياناتك أو رمزًا حقيقيًا. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python · auth_policy_lab.py · synthetic policy</span>
        <button class="copy-btn" type="button" aria-label="نسخ مختبر صلاحية الحساب الحالية">نسخ</button>
      </div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Fictional accounts and requests; the "identity" input is a test fixture.
accounts = {
    "A": {"role": "student", "active": True},
    "B": {"role": "student", "active": True},
    "S": {"role": "staff", "active": True},
    "D": {"role": "staff", "active": False},
}
requests = {"R-A": "A", "R-B": "B"}


def read_request(verified_identity, request_id):
    account = accounts.get(verified_identity)
    if account is None or not account["active"]:
        return "denied", None
    owner = requests.get(request_id)
    if owner is None:
        return "denied", None
    if account["role"] == "staff":
        return "allowed", request_id
    if account["role"] == "student" and owner == verified_identity:
        return "allowed", request_id
    return "denied", None


cases = [
    ("anonymous", None, None, "R-A", ("denied", None)),
    ("unknown-account", "X", "staff", "R-A", ("denied", None)),
    ("owner", "A", "student", "R-A", ("allowed", "R-A")),
    ("other-owner", "A", "student", "R-B", ("denied", None)),
    ("old-staff-claim", "A", "staff", "R-B", ("denied", None)),
    ("current-staff", "S", "student", "R-B", ("allowed", "R-B")),
    ("disabled-staff", "D", "staff", "R-B", ("denied", None)),
    ("missing-request", "A", "student", "R-X", ("denied", None)),
]

for name, identity, old_claim, request_id, expected in cases:
    # old_claim is recorded for comparison, not used to grant access.
    actual = read_request(identity, request_id)
    print(name, "claim:", old_claim, "result:", actual)
    assert actual == expected</code></pre>
    </div>
    <ol class="grid gap-2 sm:grid-cols-3 my-3 text-sm leading-7">
      <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">١. المالك وغيره</strong> المالك A يستلم R-A فقط؛ طلب R-B لحساب آخر لا يرجع سجلًا حتى لو ادّعاء A القديم يقول staff.</li>
      <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">٢. الدور الحالي</strong> S موظف نشط حسب سجل الحساب في العينة، فيرجع R-B ولو كان الادّعاء القديم student. حساب D المعطّل لا يرجع شيئًا.</li>
      <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">٣. لا بيانات عند الرفض</strong> الهوية الغائبة أو الحساب المجهول أو الطلب المفقود كلّها ترجع <bdi dir="ltr"><code>('denied', None)</code></bdi> في هذا النموذج، بلا سجل.</li>
    </ol>
    <p class="mt-2 leading-7"><strong>حدّ الدليل:</strong> هذا فحص دالة سياسة فقط، مش اختبار JWT أو جلسة أو صلاحية endpoint حقيقي. لا نحسم هل رد HTTP يكون 401 أو 403 أو 404؛ حدد ذلك من عقدك وسياسة عدم كشف الموارد. نجاح الدالة لا يعني أن كل المسارات تستدعيها أو أن تغيير الدور يصل في الوقت المناسب.</p>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> اكتب المعرّف المسموح أو عدم إرجاع سجل من كل حالة بعد تشغيلك؛ في اختبار مشروعك المعزول استخدم حسابين وموظفًا تدريبيين، غيّر دور الحساب من مسار إداري مأذون، وافحص قراءة المورد فعليًا حسب سياسة الجلسة. لا تطبع رمزًا أو بيانات مستخدمين.</p>
    <a href="/learn/production/15" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">تابع لمحاضرة 15: تسجيل أدلة الاختبار</a>
    <!-- reader-example-return:auth-current-role-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="auth-scoped-pages-proof">
    <h4 id="auth-scoped-pages-proof" class="text-lg font-black">مختبر: صفحة الطلبات تعرض طلباتي فقط، شو عن العدد الكلي؟</h4>
    <p class="mt-2 leading-7">لو أخفى الخادم طلبات زميلك في القائمة بعد حساب العدد وتقسيم الصفحات، فقد يبقى عدد سجلات الآخرين ظاهرًا، وقد تفقد الصفحة نتائج مسموحة. طبّق نطاق الصلاحية قبل العدّ والترقيم، واستعمله أيضًا عند قراءة سجل منفرد. هنا سياسة تدريبية لمسار طالب فقط، لا تغيّر صلاحيات الموظف في BorrowHub.</p>
    <p class="mt-2 leading-7">أربع سجلات وهمية مرتبة بالتناوب بين A وB. قبل التشغيل توقّع: ماذا يحصل مع الطالب A عند <bdi dir="ltr">offset=1</bdi> إذا قطّعنا القائمة العامة أولًا ثم أخفينا السجلات غير المسموحة؟ لكل طالب صفحتان بحجم عنصر واحد ومجموع 2، لا 4. الصفحة الثالثة فارغة لكن مجموع الطالب يبقى 2؛ الحساب C لا يملك طلبات ومجموعه 0. في هذه السياسة نرجع نفس 404 لطلب خارج النطاق أو مفقود، و403 لدور لا يسمح له المسار التدريبي، و401 حين لا توجد هوية موثقة. لا نعمّم 404 على جميع العقود.</p>
    <p class="mt-2 leading-7">انسخ المقطع لملف <code dir="ltr">scoped_requests_lab.py</code> وشغّله بـ <code dir="ltr">python scoped_requests_lab.py</code> دون <code dir="ltr">-O</code> في بيئة تدريبية فيها FastAPI وhttpx. يستخدم TestClient داخل العملية؛ استبدال <code dir="ltr">verified_actor</code> موجود داخل الاختبار فقط ويحذف بعده. لا تستخدم الهوية التمثيلية في خادم حقيقي، ولا تقبلها من طلب HTTP. لا يوجد JWT أو قاعدة بيانات أو حفظ.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / FastAPI · scoped_requests_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نطاق صلاحيات الطلبات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.testclient import TestClient

app = FastAPI()
records = [
    {"id": "R-A1", "owner": "A"},
    {"id": "R-B1", "owner": "B"},
    {"id": "R-A2", "owner": "A"},
    {"id": "R-B2", "owner": "B"},
]

def wrong_page(actor_id, offset):
    # Deliberately wrong, local comparison only (not an HTTP route).
    page = records[offset:offset + 1]
    return {"total": len(records),
            "items": [{"id": row["id"]} for row in page
                      if row["owner"] == actor_id]}

wrong_first = wrong_page("A", 0)
wrong_second = wrong_page("A", 1)
wrong_third = wrong_page("A", 2)
assert wrong_first == {"total": 4, "items": [{"id": "R-A1"}]}
assert wrong_second == {"total": 4, "items": []}
assert wrong_third == {"total": 4, "items": [{"id": "R-A2"}]}
print("Wrong: A offsets 0,1,2: R-A1, empty, R-A2; total=4")

def verified_actor():
    # This standalone exercise has no login implementation.
    raise HTTPException(401, "Authentication required",
                        headers={"WWW-Authenticate": "Bearer"})

def visible_records(actor):
    if actor["role"] != "student":
        raise HTTPException(403, "Forbidden")
    return [row for row in records if row["owner"] == actor["id"]]

@app.get("/training/requests")
def listing(offset: int = Query(0, ge=0),
            limit: int = Query(1, ge=1, le=10),
            actor: dict = Depends(verified_actor)):
    scoped = visible_records(actor)
    return {
        "total": len(scoped),
        "items": [{"id": row["id"]} for row in scoped[offset:offset + limit]],
    }

@app.get("/training/requests/{request_id}")
def detail(request_id: str, actor: dict = Depends(verified_actor)):
    row = next((r for r in visible_records(actor) if r["id"] == request_id), None)
    if row is None:
        raise HTTPException(404, "Not found")
    return {"id": row["id"]}

def use_fixture(actor_id, role="student"):
    # Test-only dependency override; no actor ID is accepted from HTTP input.
    app.dependency_overrides[verified_actor] = lambda: {"id": actor_id, "role": role}

base = "/training/requests"
with TestClient(app) as client:
    try:
        anonymous = client.get(base)
        assert anonymous.status_code == 401
        assert anonymous.headers["www-authenticate"] == "Bearer"
        print("anonymous: 401")
        for actor_id, own_ids, other_id in [
            ("A", ["R-A1", "R-A2"], "R-B1"),
            ("B", ["R-B1", "R-B2"], "R-A1"),
        ]:
            use_fixture(actor_id)
            for offset, expected_id in enumerate(own_ids):
                response = client.get(base, params={"offset": offset, "limit": 1})
                assert response.status_code == 200
                assert response.json() == {"total": 2, "items": [{"id": expected_id}]}
            beyond = client.get(base, params={"offset": 2, "limit": 1})
            assert beyond.status_code == 200
            assert beyond.json() == {"total": 2, "items": []}
            own = client.get(base + "/" + own_ids[0])
            assert own.status_code == 200 and own.json() == {"id": own_ids[0]}
            other = client.get(base + "/" + other_id)
            absent = client.get(base + "/R-MISSING")
            assert other.status_code == absent.status_code == 404
            assert other.json() == absent.json() == {"detail": "Not found"}
            print(actor_id, "two scoped pages; beyond=empty total=2; own 200; other and missing 404")
        use_fixture("C")
        empty = client.get(base)
        assert empty.status_code == 200 and empty.json() == {"total": 0, "items": []}
        print("C: empty scope, total 0")
        use_fixture("S", "staff")
        observed = client.get(base)
        assert observed.status_code == 403
        observed = client.get(base + "/R-A1")
        assert observed.status_code == 403
        print("non-student route: 403")
    finally:
        app.dependency_overrides.clear()
    observed = client.get(base)
    assert observed.status_code == 401
    print("override removed: 401")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج وما لا يثبته المختبر</summary>
      <ul class="list-disc ps-6 space-y-2 leading-7">
        <li><strong>خلل متعمد، دالة محلية:</strong> عند الترقيم قبل تطبيق النطاق، A يرى <bdi dir="ltr">R-A1</bdi> ثم صفحة فارغة ثم <bdi dir="ltr">R-A2</bdi> عند الإزاحات 0 و1 و2. العدد 4 يكشف حجم النطاق العام رغم إخفاء المعرّفات الأخرى.</li>
        <li><strong>النطاق أولًا، ثم العدّ والترقيم:</strong> لكل من A وB يظهر معرّفاه فقط عبر صفحتين. الإزاحة 2 ترجع 200 وقائمة فارغة مع مجموع 2؛ أما C فيرجع قائمة فارغة ومجموع 0. فراغ صفحة لا يعني فراغ كل النطاق ولا فشل التحميل. الترتيب ثابت هنا؛ لم نختبر تنافس تعديلات السجلات.</li>
        <li>تفاصيل الطلب المسموح 200؛ الطلب خارج النطاق والمفقود لهما نفس رمز وجسم 404 في هذه العينة. لا يثبت ذلك عدم كشف الوجود عبر التوقيت أو سجلات أخرى.</li>
        <li>بعد إزالة الاستبدال يحصل الطلب على 401؛ ليس عندنا تنفيذ مصادقة أو إصدار جلسة. تحقق من مسارات الكتابة وحقول الرد والنطاق الفعلي في مشروعك بشكل مستقل.</li>
      </ul>
    </details>
    <p class="mt-3 text-sm leading-7">في <code dir="ltr">tests/test_auth_permissions.py</code> سجّل رمز الحالة والجسم والمعرّفات والعدد لكل دور في بيئة اختبار مأذونة، وافحص ترقيم الصفحات على نفس النطاق الموثق، بما يشمل صفحة بعدها لا نتائج مع مجموع غير صفري وحسابًا بلا سجلات أصلًا. قارن مع مثال الترقيم الخاطئ المحلي؛ لا تضف مسارًا خاطئًا إلى التطبيق. <a href="/learn/backend-architecture-api-contracts#api-pagination-tie-local-lab" class="underline">راجع ترقيم الصفحات</a> · <a href="https://fastapi.tiangolo.com/advanced/testing-dependencies/" class="underline">مرجع TestClient لاستبدال الاعتماديات</a> · <a href="https://www.django-rest-framework.org/api-guide/permissions/#limitations-of-object-level-permissions" class="underline">حدود صلاحية القائمة في DRF</a>. الاختبار تدريبي دون اتصال أو بيانات حقيقية.</p>
    <!-- reader-example-return:auth-scoped-pages-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="auth-cache-scope-proof">
    <h4 id="auth-cache-scope-proof" class="text-lg font-black">تمرين: نفس رابط الطلبات، لكن صلاحية المستخدم تغيّرت</h4>
    <p class="mt-2 leading-7">نجح فحص الصلاحية على قاعدة البيانات، لكن ماذا لو أعاد التطبيق ردًا سبق تخزينه في Cache قبل فحص الإذن؟ في مثال طالبين وهميين، نفس المسار يعرض طلبات A أو B حسب الهوية الحالية. تخزين الرد باسم المسار وحده لا يعزل الحسابين. وحتى مفتاح منفصل لكل حساب لا يكفي إذا تغيّر إذنه بعد التخزين.</p>
    <p class="mt-2 leading-7">قبل التشغيل، توقّع معرّفات الرد بعد أربع قراءات: A، ثم B، ثم A بعدما سُحب إذنه، ثم B مرة أخرى. نقارن نسختين معطوبتين عمدًا بحل بسيط لهذا المسار المحمي: لا نخزّن الرد النهائي ونفحص الإذن الحالي في كل قراءة.</p>
    <p class="mt-2 leading-7">ثم جرّب تغيير نطاق القراءة مع بقاء الحساب نفسه: من إذن قراءة R-A وR-B إلى R-A فقط، ثم قائمة مسموحة فارغة، ثم رفض كامل، ثم إعادة إذن R-A. ماذا لو فحصنا الإذن الحالي قبل المخبأ، لكن خزّنا الرد السابق باسم الحساب نفسه؟ السماح بالمسار لا يثبت بقاء نطاق السجلات.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد باسم <bdi dir="ltr"><code>protected_cache_demo.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python protected_cache_demo.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). الهوية والردود اصطناعية، لا يوجد خادم أو بيانات حقيقية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · protected_cache_demo.py</span><button class="copy-btn" type="button" aria-label="نسخ تجربة cache والصلاحيات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def scenario(mode):
    allowed = {"A": True, "B": True}
    records = {"A": ("R-A",), "B": ("R-B",)}
    cache = {}
    path = "/training/my-requests"

    def current_response(actor):
        if not allowed.get(actor, False):
            return ("denied", ())
        return ("allowed", records[actor])

    def read(actor):
        # Deliberately broken cache variants, only in this fixture.
        if mode == "path-only":
            key = path
        elif mode == "actor-only":
            key = (path, actor)
        else:
            return current_response(actor)
        if key not in cache:
            cache[key] = current_response(actor)
        return cache[key]

    before_a = read("A")
    before_b = read("B")
    allowed["A"] = False
    after_a = read("A")
    after_b = read("B")
    return (before_a, before_b, after_a, after_b)

a = ("allowed", ("R-A",))
b = ("allowed", ("R-B",))
denied = ("denied", ())
for mode, expected in [
    ("path-only", (a, a, a, a)),
    ("actor-only", (a, b, a, b)),
    ("no-protected-response-cache", (a, b, denied, b)),
]:
    actual = scenario(mode)
    print(mode, actual)
    assert actual == expected


def scope_scenario(mode):
    # A is the same synthetic account; its readable set changes.
    scope = ("R-A", "R-B")
    cache = {}
    key = ("/training/my-requests", "A")

    def read():
        if scope is None:
            return ("denied", ())
        # Current endpoint permission is checked above. This alone
        # does not establish that a stored response has today's scope.
        if mode == "permission-before-cache":
            if key not in cache:
                cache[key] = ("allowed", scope)
            return cache[key]
        return ("allowed", scope)

    broad = read()
    scope = ("R-A",)
    narrow = read()
    scope = ()
    empty = read()
    scope = None
    blocked = read()
    scope = ("R-A",)
    granted = read()
    return (broad, narrow, empty, blocked, granted)


both = ("allowed", ("R-A", "R-B"))
empty = ("allowed", ())
for mode, expected in [
    ("permission-before-cache", (both, both, both, denied, both)),
    ("fresh-scope", (both, a, empty, denied, a)),
]:
    actual = scope_scenario(mode)
    print(mode, actual)
    assert actual == expected, mode</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة القراءات الأربع وتغيّر نطاق القراءة</summary>
      <ol class="grid gap-2 sm:grid-cols-3 my-3 text-sm leading-7">
        <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">حسب المسار فقط</strong><bdi dir="ltr" class="block break-words">R-A → R-A → R-A → R-A</bdi> يحصل B على طلب A، وA بعد سحب الإذن ما زال يحصل عليه. فشلان في السياسة.</li>
        <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">حسب المسار والحساب</strong><bdi dir="ltr" class="block break-words">R-A → R-B → R-A → R-B</bdi> اختفى الخلط بين الحسابين لكن الرد القديم يتجاوز سحب الإذن.</li>
        <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">رد محمي دون Cache</strong><bdi dir="ltr" class="block break-words">R-A → R-B → denied → R-B</bdi> يُرفض A بلا سجل بعد سحب الإذن، ويظل B قادرًا على قراءة طلبه.</li>
      </ol>
      <p class="leading-7"><strong>العينة الثانية:</strong> الحساب A لم يتغيّر. حتى بعد فحص الإذن الحالي، النسخة المعيبة ترجع R-A وR-B عند تضييق النطاق إلى R-A، وعند القائمة المسموحة الفارغة، وبعد إعادة الإذن. عند الرفض الكامل ترجع denied بلا سجل؛ نجاح هذه الحالة وحدها لا يكفي. القراءة الحالية بلا تخزين رد محمي تعيد R-A فقط، ثم allowed مع قائمة فارغة، ثم denied، ثم R-A فقط. الصفر ضمن نطاق مسموح ليس رفض القراءة.</p>
      <p class="leading-7">نجاح assertions يعني أن العينة أعادت إنتاج الخلل ونتيجة الحل المحدد، وليس أن النسختين المعطوبتين صالحتان للإنتاج.</p>
    </details>
    <p class="mt-3 leading-7"><strong>حد الدليل:</strong> القاموس محاكاة محلية، وليس Redis أو browser cache أو CDN أو اختبار HTTP حقيقيًا. لا يقيس الأداء أو التنافس أو تأخير انتشار تغيير الإذن. الحل هنا يتجنّب تخزين الرد المحمي؛ لو احتجت cache في مشروعك فحدّد النطاق والإبطال وسياسة الرد عند تغيّر الإذن واختبرها.</p>
    <p class="mt-2 text-sm leading-7">في <bdi dir="ltr"><code>tests/test_auth_permissions.py</code></bdi> سجّل الرد الفعلي والـ IDs قبل وبعد تبديل حساب تدريبي وسحب الإذن في بيئة مأذونة، مع تمييز طبقة Cache التي اختبرتها. لا تعتبر ردّ 200 وحده نجاحًا، ولا تطبع بيانات حقيقية. <a href="/learn/redis-optional-infrastructure#cache-aside-clock-local-lab" class="inline-flex min-h-[44px] items-center underline">راجع تمرين TTL والإبطال في الموضوع 48</a>.</p>
    <!-- reader-example-return:auth-cache-scope-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="auth-response-fields-proof">
    <h4 id="auth-response-fields-proof" class="text-lg font-black">مختبر: مسموح أقرأ طلبي، هل لازم يرجع الخادم كل حقوله؟</h4>
    <p class="mt-2 leading-7">في عينة BorrowHub وهمية، الطالب A يقرأ طلبه فقط، والموظف يقرأ طلبات قسمه فقط. في سجل الطلب معلومات أساسية للطالب، وحالة مراجعة إضافية للموظف، وملاحظات داخلية لا يحتاجها أي منهما في رد هذا المسار. إذن قراءة السجل شيء، وإذن قراءة حقوله شيء آخر. إخفاء حقل في الشاشة بعد إرساله للمتصفح لا يحميه.</p>
    <p class="mt-2 leading-7">قبل التشغيل توقّع: إذا عاد <bdi dir="ltr">200</bdi> في النسختين، كيف نفرّق بينهما؟ ماذا يحصل عندما يضيف الفريق حقلًا داخليًا جديدًا داخل الطلب أو داخل كائن المعدّات المتداخل؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>response_fields_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python response_fields_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). يعتمد هوية ودورًا وقسمًا اصطناعيًا بعد مرحلة التحقق المفترضة، وينتج بايتات JSON فعلية من قواميس محلية؛ لا يوجد HTTP أو حسابات أو قاعدة بيانات أو أسرار.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الملف قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · response_fields_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر صلاحيات حقول الاستجابة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import copy
import json

record = {
    "id": "R-A", "owner": "A", "department": "Lab-1",
    "state": "pending", "review_state": "awaiting-review",
    "internal_note": "synthetic review note",
    "equipment": {
        "id": "E-1", "title": "Training kit",
        "internal_tag": "synthetic internal tag",
    },
}

def read(actor, requested_id, row, mode):
    # Synthetic identity already established upstream; no real credentials.
    if actor is None:
        return 401, b'{"error":"unauthenticated"}'
    can_read = (
        actor["role"] == "student" and actor["id"] == row["owner"]
        or actor["role"] == "staff" and actor["department"] == row["department"]
    )
    if requested_id != row["id"] or not can_read:
        return 404, b'{"error":"not_found"}'

    if mode == "whole-record":
        result = row  # Deliberately wrong: the whole persistence record.
    else:
        result = {
            "id": row["id"], "state": row["state"],
            "equipment": {
                "id": row["equipment"]["id"],
                "title": row["equipment"]["title"],
            },
        }
        if actor["role"] == "staff":
            result["review_state"] = row["review_state"]
    return 200, json.dumps(result, sort_keys=True).encode("utf-8")

a = {"role": "student", "id": "A"}
b = {"role": "student", "id": "B"}
staff = {"role": "staff", "department": "Lab-1"}
other_staff = {"role": "staff", "department": "Lab-2"}
student_view = {
    "id": "R-A", "state": "pending",
    "equipment": {"id": "E-1", "title": "Training kit"},
}
staff_view = {**student_view, "review_state": "awaiting-review"}

status, raw = read(a, "R-A", record, "whole-record")
assert status == 200 and json.loads(raw) == record
assert "internal_note" in json.loads(raw)
assert "internal_tag" in json.loads(raw)["equipment"]
print("Whole record: 200, extra top-level and nested fields exposed")

before = copy.deepcopy(record)
for actor, expected in [(a, student_view), (staff, staff_view)]:
    status, raw = read(actor, "R-A", record, "allowlist")
    assert status == 200 and json.loads(raw) == expected
assert record == before
print("Allowlist: student 200; staff 200 with review_state only")

# Newly introduced fields must not silently become part of the API.
record["future_internal_flag"] = "synthetic"
record["equipment"]["future_internal_flag"] = "synthetic"
for actor, expected in [(a, student_view), (staff, staff_view)]:
    assert json.loads(read(actor, "R-A", record, "allowlist")[1]) == expected
print("New fields: both response shapes unchanged")

missing = read(a, "R-X", record, "allowlist")
assert missing == (404, b'{"error":"not_found"}')
assert read(b, "R-A", record, "allowlist") == missing
assert read(other_staff, "R-A", record, "allowlist") == missing
assert read(None, "R-A", record, "allowlist") == (401, b'{"error":"unauthenticated"}')
print("Denied: other student, other department and missing 404; anonymous 401")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ليش الاستجابة 200 مش دليل كافٍ</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>إرجاع السجل الكامل (خلل متعمد):</strong> تحقق إذن الطالب لطلبه، لكن JSON يحتوي <bdi dir="ltr">internal_note</bdi> وكذلك <bdi dir="ltr">equipment.internal_tag</bdi>. مجرد إخفائهما من الشاشة لا يغيّر الرد.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>حقول محددة صراحة:</strong> رد الطالب يحتوي المعرّف والحالة ومعرّف المعدّة وعنوانها. الموظف ضمن القسم نفسه يرى <bdi dir="ltr">review_state</bdi> أيضًا. لا ترجع كائن المعدّة كاملًا ضمن الحقول المسموحة؛ حدّد حقوله المتداخلة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>عند تطور النموذج:</strong> إضافة <bdi dir="ltr">future_internal_flag</bdi> على مستويين لا تغيّر شكل الرد. الاختبار يفك JSON ويقارن البنية والقيم كاملة، وليس عدد المفاتيح أو رمز الحالة فقط.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>خارج النطاق:</strong> في العقد التدريبي المختار، الطالب غير المالك والموظف خارج القسم والطلب غير الموجود يرجعون نفس رمز وجسم 404؛ المجهول يرجع 401. لا يثبت تماثل الجسم عدم كشف الوجود عبر التوقيت أو السجلات.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/AUTH_PERMISSIONS_SPEC.md</code></bdi> اربط حقول الرد المسموحة لكل دور ومسار بمصدرها من SRS، ثم افحص JSON الحقيقي في <bdi dir="ltr"><code>tests/test_auth_permissions.py</code></bdi> لحسابات تدريبية مأذونة. قارن الشكل والقيم والحقول المتداخلة، واختبر حقلًا داخليًا اصطناعيًا أضيف إلى النموذج. استعمل serializer أو response schema صريحًا في إطارك، وافصل صلاحيات القراءة عن صلاحيات الكتابة. هذه العينة اختبار تحويل محلي لا يثبت تطبيق serializer أو JWT أو حماية HTTP أو سلامة الإنتاج. <a href="#auth-scoped-pages-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع نطاق السجلات والعدد الكلي</a>.</p>
    <!-- reader-example-return:auth-response-fields-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="auth-action-scope-proof">
    <h4 id="auth-action-scope-proof" class="text-lg font-black">مختبر: يقدر يقرأ سجله، هل يعني أنه يقدر يعدّله؟</h4>
    <p class="mt-2 leading-7">مصادقة الهوية وملكية السجل لا تكفيان وحدهما لمنح كل الأفعال على المورد. نفترض عقدًا تدريبيًا لملاحظتين: A مالك N-A لكنه يملك إذن القراءة فقط، وB مالك N-B ويملك القراءة والتعديل. نفحص GET وPATCH على نفس المورد، ثم نغيّر إذن B بين طلبين. وفي عينة جديدة نغيّر ملكية المورد مع بقاء إذن B نفسه. منطق الخادم يتأكد من المورد والعملية والإذن الحالي قبل أي تعديل، وليس من أن المستخدم شاف السجل أو زر التعديل في الواجهة.</p>
    <p class="mt-2 leading-7">العقد المصطنع هنا: مجهول 401 مع تحدي Bearer؛ مورد غير موجود أو خارج ملكية الحساب 404 بنفس الجسم؛ مالك بلا إذن للفعل 403. يقتصر جسم PATCH في عقدنا على note كنص مطلوب؛ حتى صاحب إذن التعديل لا يُسمح له بتغيير owner من الجسم. الجسم غير المطابق للعقد يرجع 422 في الاختبار لحساب B المأذون. هذه سياسة المثال فقط. لا نحسم سياسة عدم كشف الموارد في مشروعك ولا نثبت أن تماثل حالة 404 يمنع كشفها عبر التوقيت.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>auth_action_scope_lab.py</code></bdi> في مجلد تدريب مستقل فيه FastAPI وPydantic v2 وhttpx، وشغّل <code dir="ltr">python auth_action_scope_lab.py</code> دون <code dir="ltr">-O</code>. TestClient يعمل داخل عملية Python. استبدال تبعية الهوية داخل الاختبار فقط، ونسجل الهوية من العينة الداخلية لا من أي بيانات يرسلها العميل؛ لا يوجد تنفيذ تسجيل دخول أو JWT. تغيير الإذن والملكية يحدث في العينتين مباشرة وليس عبر مسار إداري أو عملية نقل ملكية فعلية. البيانات بالذاكرة ولا اتصال أو كتابة لقاعدة خارجية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / FastAPI · auth_action_scope_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر إذن القراءة والتعديل">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from copy import deepcopy
from fastapi import FastAPI, Depends, HTTPException
from fastapi.testclient import TestClient
from pydantic import BaseModel, ConfigDict

app = FastAPI()
records = {
    "N-A": {"owner": "A", "note": "alpha"},
    "N-B": {"owner": "B", "note": "beta"},
}
permissions = {"A": {"read"}, "B": {"read", "edit"}}
writes = []

def identity():
    # No real login in this standalone fixture.
    raise HTTPException(401, "Authentication required",
                        headers={"WWW-Authenticate": "Bearer"})

def authorized(actor, note_id, action):
    row = records.get(note_id)
    if row is None or row["owner"] != actor:
        raise HTTPException(404, "Not found")
    if action not in permissions.get(actor, set()):
        raise HTTPException(403, "Forbidden")
    return row

class PatchNote(BaseModel):
    model_config = ConfigDict(extra="forbid")
    note: str

@app.get("/training/notes/{note_id}")
def read(note_id: str, actor: str = Depends(identity)):
    row = authorized(actor, note_id, "read")
    return {"id": note_id, "note": row["note"]}

@app.patch("/training/notes/{note_id}")
def edit(note_id: str, body: PatchNote, actor: str = Depends(identity)):
    row = authorized(actor, note_id, "edit")
    row["note"] = body.note
    writes.append((actor, note_id))
    return {"id": note_id, "note": row["note"]}

initial = deepcopy(records)
changed = deepcopy(initial)
changed["N-B"]["note"] = "revised"

def check(client, name, method, note_id, status, payload, state, changes):
    path = "/training/notes/" + note_id
    response = (client.get(path) if method == "GET"
                else client.patch(path, json={"note": payload}))
    assert response.status_code == status, name
    if status == 200:
        assert response.json() == {"id": note_id, "note": state[note_id]["note"]}, name
    else:
        messages = {401: "Authentication required", 403: "Forbidden", 404: "Not found"}
        assert response.json() == {"detail": messages[status]}, name
        if status == 401:
            assert response.headers["www-authenticate"] == "Bearer", name
    assert records == state, name + " stored fixture"
    assert writes == changes, name + " write log"
    print(name + ": " + str(status) + ", writes=" + str(len(writes)))

def check_invalid_body(client, name, payload, error_type, field):
    response = client.patch("/training/notes/N-B", json=payload)
    assert response.status_code == 422, name
    errors = response.json()["detail"]
    assert [(e["type"], e["loc"]) for e in errors] == [
        (error_type, ["body", field])
    ], name
    assert records == initial, name + " stored fixture"
    assert writes == [], name + " write log"
    print(name + ": 422, " + error_type + ", writes=0")

with TestClient(app) as client:
    try:
        check(client, "anonymous read", "GET", "N-A", 401, None, initial, [])
        check(client, "anonymous edit", "PATCH", "N-A", 401, "wrong", initial, [])
        # Fixture-only verified identities; never supplied by HTTP parameters.
        app.dependency_overrides[identity] = lambda: "A"
        check(client, "A read own", "GET", "N-A", 200, None, initial, [])
        check(client, "A edit own", "PATCH", "N-A", 403, "wrong", initial, [])
        check(client, "A read other", "GET", "N-B", 404, None, initial, [])
        check(client, "A edit other", "PATCH", "N-B", 404, "wrong", initial, [])
        app.dependency_overrides[identity] = lambda: "B"
        check(client, "B edit other", "PATCH", "N-A", 404, "wrong", initial, [])
        check(client, "B edit missing", "PATCH", "N-X", 404, "wrong", initial, [])
        check(client, "B read own", "GET", "N-B", 200, None, initial, [])
        check_invalid_body(client, "B extra owner",
                           {"note": "wrong", "owner": "A"},
                           "extra_forbidden", "owner")
        check_invalid_body(client, "B missing note", {},
                           "missing", "note")
        check_invalid_body(client, "B null note", {"note": None},
                           "string_type", "note")
        check(client, "B read after invalid bodies", "GET", "N-B", 200, None, initial, [])
        check(client, "B edit own", "PATCH", "N-B", 200, "revised", changed, [("B", "N-B")])
        check(client, "B readback", "GET", "N-B", 200, None, changed, [("B", "N-B")])
        # Simulate a policy change between requests, not a public endpoint.
        permissions["B"].remove("edit")
        check(client, "B read after revoke", "GET", "N-B", 200, None, changed, [("B", "N-B")])
        check(client, "B edit after revoke", "PATCH", "N-B", 403, "wrong", changed, [("B", "N-B")])
        check(client, "B read after denial", "GET", "N-B", 200, None, changed, [("B", "N-B")])
    finally:
        app.dependency_overrides.clear()
    check(client, "override removed", "PATCH", "N-B", 401, "wrong", changed, [("B", "N-B")])
print("Exact two memory records and one authorized edit; real auth and database NOT RUN")

# Independent fixture: a changed owner, not a changed role.
records.clear()
records.update(deepcopy(initial))
permissions.clear()
permissions.update({"A": {"read"}, "B": {"read", "edit"}})
writes.clear()
transferred = deepcopy(changed)
transferred["N-B"]["owner"] = "A"
final = deepcopy(transferred)
final["N-B"]["note"] = "by A"
with TestClient(app) as client:
    try:
        app.dependency_overrides[identity] = lambda: "B"
        check(client, "transfer fixture B edits", "PATCH", "N-B", 200,
              "revised", changed, [("B", "N-B")])
        # Simulate a completed ownership change between requests.
        # There is no ownership-change endpoint in this app.
        records["N-B"]["owner"] = "A"
        assert permissions["B"] == {"read", "edit"}
        check(client, "former owner reads", "GET", "N-B", 404,
              None, transferred, [("B", "N-B")])
        check(client, "former owner edits", "PATCH", "N-B", 404,
              "wrong", transferred, [("B", "N-B")])
        app.dependency_overrides[identity] = lambda: "A"
        check(client, "new owner reads", "GET", "N-B", 200,
              None, transferred, [("B", "N-B")])
        check(client, "new owner lacks edit", "PATCH", "N-B", 403,
              "wrong", transferred, [("B", "N-B")])
        permissions["A"].add("edit")
        check(client, "new owner now edits", "PATCH", "N-B", 200,
              "by A", final, [("B", "N-B"), ("A", "N-B")])
        check(client, "new owner reads final", "GET", "N-B", 200,
              None, final, [("B", "N-B"), ("A", "N-B")])
    finally:
        app.dependency_overrides.clear()
print("Ownership changed in fixture; transfer endpoint and concurrency NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة 26 طلبًا في عينتين وحالة السجل بعد الرفض</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>المجهول لا يقرأ ولا يعدل. A يقرأ ملاحظته 200، لكنه يتلقى 403 عند محاولة تعديلها؛ معرفة المورد أو ملكيته لا تمنح إذن edit. محاولات A على ملاحظة B ترجع 404.</li>
        <li>B يملك edit لكنه لا يملك N-A؛ محاولة تعديلها والمورد المفقود ترجعان 404 بنفس الجسم. لم تتغير الملاحظتان ولم يضف سجل كتابة.</li>
        <li>B يقرأ ملاحظته، ثم يجرب ثلاثة أجسام غير مطابقة: note مع owner إضافي، note غائب، وnote يساوي null. كل واحد يرجع 422 مع موضع الحقل ونوع خطأ مختلف، وسجل الكتابات يبقى فارغًا. القراءة المأذونة تؤكد beta كما كانت وملكية السجل لم تتغير في العينة. بعد جسم مقبول يحتوي note فقط: نجاح 200، وقراءة مباشرة تؤكد revised. تغيرت ملاحظة B وحدها وسجل التغييرات يحتوي تعديلًا واحدًا مرتبطًا بـB وN-B.</li>
        <li>بعد سحب إذن edit من B، القراءة لا تزال 200 بينما التعديل 403، وتؤكد إعادة القراءة أن revised لم تتغير. بعد إزالة استبدال الهوية يرجع PATCH إلى 401. نقارن قيم السجل الكامل وسجل الكتابات بعد كل طلب؛ مجرد رمز رفض لا يثبت أن التعديل لم يحصل قبله.</li>
        <li>عينة مستقلة: B يعدّل N-B أولًا، ثم ننقل ملكيته في الذاكرة إلى A دون سحب أي إذن من B. المالك السابق يرجع 404 في القراءة والتعديل، مع بقاء revised. المالك الجديد يقرأها 200 لكنه بلا edit فيرجع 403 عند التعديل. بعد منحه edit يعدّلها إلى by A؛ القراءة النهائية وسجل كتابتين يثبتان هوية الفعل المقبول في كل مرحلة. تغيير الملكية نفسه خطوة اصطناعية مباشرة، لا اختبار لمسار نقل الملكية أو تدقيقه.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>فرّق بين عقد الحقول وإذن الفعل:</strong> نجاح فحص الجسم لا يمنح صلاحية التعديل؛ و422 وحده لا يثبت رفضًا بسبب الهوية. اخترنا حساب B المأذون لنعزل فحص الحقول، ولم نحسم ترتيب أخطاء الجسم والصلاحية عند وجودهما معًا. تغيّر ملكية المورد في الذاكرة لا يثبت أن نقلها مسموح أو سليم في منتجك؛ لم نفحص النص الفارغ أو مسارًا مستقلًا لتغيير الملكية؛ لا تسجّلهما كحالات ناجحة أو مرفوضة بناءً على هذه التجربة. في <bdi dir="ltr"><code>docs/AUTH_PERMISSIONS_SPEC.md</code></bdi> اربط كل فعل ومسار ودور وملكية بالمصدر؛ اختبر الرفض ببيانات اختبار مأذونة، واقرأ السجل نفسه بعد الرفض من سياق مسموح أو تحقق مستقل من قاعدة الاختبار، وليس بإعادة طلب مرفوض. هذا نموذج متسلسل بذاكرة مشتركة داخل الاختبار، ليس دليلًا على مصادقة حقيقية أو تحديث الأدوار بين خدمات أو معرف جلسة أو معاملة قاعدة بيانات أو التزامن أو منع تغيّر الإذن بين الفحص والكتابة المتزامنين. سجّل كل طبقة لم تُختبر. مراجع: <a href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" class="underline">OWASP: التحقق من الصلاحيات لكل طلب</a> · <a href="https://fastapi.tiangolo.com/advanced/testing-dependencies/" class="underline">FastAPI: استبدال التبعيات في الاختبار</a>.</p>
    <!-- reader-example-return:auth-action-scope-proof -->
  </section>

  <!-- 5. Case Study Boundary Note -->
  <div class="callout info my-6">
    <div class="callout-header">
      <span class="callout-icon">📌</span>
      <span>تنبيه منهجي: أدوار وصلاحيات BorrowHub دراسة حالة إرشادية وليست قيوداً لمشروعك</span>
    </div>
    <p class="leading-7">
      أدوار المستخدمين المذكورة في الأمثلة (طالب، مسؤول مستودع/موظف، مشرف نظام) والصلاحيات المقترنة بها خاصة بدراسة حالة نظام BorrowHub.
      <strong>لا تفرض هذه الأدوار على مشروعك ما لم تكن جزءاً من فكرتك.</strong>
      عليك الرجوع لوثيقتي PRD وSRS الخاصتين بمشروعك لتحديد أدوارك الحقيقية وصياغة مصفوفة الصلاحيات المطابقة لنطاق عملك.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 44: SERVICES & SELECTORS (الخدمات والمحددات ومنطق العمل)
 * Sequence Position: 44
 * ========================================================================= */
export const topic44ServicesSelectorsHtml = `
<section id="topic-44-services-selectors" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">المرحلة التطبيقية · تطوير الخادم الخلفي</span>
    <span class="step-pill">منطق العمل · المعاملات والاستعلامات النظيفة</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">Services وSelectors: فصل منطق العمل والمعاملات واستعلامات القراءة</h2>
      <div class="step-subtitle">عزل العمليات التغييرية (Services) والمعاملات الذرية (Transactions) عن استعلامات القراءة النقية (Selectors) لكلا البديلين</div>
    </div>
  </div>

  <!-- 1. Architectural Problem: Fat Views & Fat Models Anti-Patterns -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. المعضلة المعمارية: لماذا تفشل بنية CRUD السطحية في المشروعات الحقيقية؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      عندما يبدأ المطورون في بناء الخادم الخلفي، غالباً ما يضعون منطق العمل المعقد داخل دوال المسارات (Controllers / Views) فيما يُعرف بـ <strong>Fat Views</strong>، أو يراكمون التحقق والتعديل داخل كائنات قاعدة البيانات فيما يُعرف بـ <strong>Fat Models</strong>. يؤدي هذا الخلط إلى عواقب هندسية وخيمة:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>استحالة إعادة استخدام المنطق:</strong> تكرار شروط التحقق من قواعد العمل بين نقاط النهاية والمهام الخلفية (Background Tasks).</li>
      <li><strong>صعوبة كتابة اختبارات الوحدة:</strong> الحاجة لمحاكاة طلب HTTP كامل لاختبار شرط عمل منطقي بسيط.</li>
      <li><strong>تلوث البيانات بسبب غياب الذرية:</strong> تعديل حالة أحد السجلات مع فشل السجل المرتبط به دون تراجع (Rollback)، مما يترك قاعدة البيانات في حالة متناقضة.</li>
    </ul>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">💡</span>
        <span>الحل المعماري القياسي: نمط Services & Selectors والسياسات الصارمة</span>
      </div>
      <p class="leading-7">
        نقوم بفصل المنطق إلى طبقات صريحة ونظيفة:
        <strong>طبقة الخدمات (Services)</strong> مسؤولة حصرياً عن العمليات التغييرية (Writes / Mutations) والتحقق من الشروط وإدارة المعاملات الذرية؛
        بينما <strong>طبقة المحددات (Selectors)</strong> مسؤولة حصرياً عن استعلامات القراءة النقية (Pure Reads) دون آثار جانبية. قياس عدد الاستعلامات هو ما يكشف N+1، وليس نقل القراءة إلى ملف آخر؛
        وتختص <strong>طبقة السياسات (Policies)</strong> بقواعد العمل النقية المستقلة عن هوية وصلاحيات الـ HTTP.
        (راجع الدرس المنشور: <a href="/learn/django-backend" class="underline font-bold text-[var(--accent)]">بناء خادم Django</a>).
      </p>
    </div>

    <!-- Visual Do and Don't Comparison Card for CQS -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      <div class="p-4 rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/5">
        <div class="flex items-center gap-2 font-bold text-emerald-400 text-sm mb-2">
          <span>✅</span>
          <span>افعل (الممارسة المعمارية السليمة):</span>
        </div>
        <ul class="text-xs sm:text-sm space-y-2 text-[var(--text-main)] leading-6 list-disc list-inside">
          <li>في هذا النمط اعزل استعلامات القراءة في <code>selectors.py</code>. قِس الاستعلامات ثم حمّل العلاقات اللازمة، مثل <code>select_related</code> لعلاقة مفتاح أجنبي.</li>
          <li>نسّق عمليات الكتابة في <code>services.py</code>، واجمع الكتابات التي لا يجوز أن تتجزأ داخل <code>transaction.atomic()</code>.</li>
          <li>حافظ على <code>views.py</code> نحيفة تماماً (Thin Views) مقتصرة على التوجيه واستدعاء الخدمة أو المحدد.</li>
        </ul>
      </div>

      <div class="p-4 rounded-2xl border-2 border-rose-500/40 bg-rose-500/5">
        <div class="flex items-center gap-2 font-bold text-rose-400 text-sm mb-2">
          <span>❌</span>
          <span>لا تفعل (الأنماط المضادة والانهيار):</span>
        </div>
        <ul class="text-xs sm:text-sm space-y-2 text-[var(--text-main)] leading-6 list-disc list-inside">
          <li>لا تضع استعلامات ORM أو <code>Model.objects.filter()</code> داخل Views أو Serializers إطلاقاً (Fat Views).</li>
          <li>لا تقم بأي تعديل أو كتابة لقاعدة البيانات داخل دوال <code>selectors.py</code> إطلاقاً (كسر مبدأ CQS).</li>
          <li>لا تنفذ عمليات كتابة متعددة دون تغليفها بمعاملة ذرية، تجنباً لترك البيانات في حالة متناقضة عند أي خطأ.</li>
        </ul>
      </div>
    </div>

    <!-- Pre-Approval Inspection Checklist -->
    <div class="p-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] my-6">
      <div class="flex items-center gap-2 font-bold text-sm text-[var(--accent)] mb-3">
        <span>🔍</span>
        <span>قائمة التحقق المسبق للاعتماد (Pre-Approval Checklist لمخرجات الوكيل في الباك إند):</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs leading-6 text-[var(--text-main)]">
        <div class="flex items-start gap-2 p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">
          <span class="text-emerald-400 font-bold">1.</span>
          <span>هل تنسّق دالة View الطلب والاستجابة من دون تكرار قواعد العمل؟ عدد الأسطر ليس مقياسًا لصحة التصميم.</span>
        </div>
        <div class="flex items-start gap-2 p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">
          <span class="text-emerald-400 font-bold">2.</span>
          <span>هل تخلو دوال <code>selectors.py</code> من أي استدعاء لـ <code>save()</code> أو <code>create()</code> أو <code>delete()</code>؟</span>
        </div>
        <div class="flex items-start gap-2 p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">
          <span class="text-emerald-400 font-bold">3.</span>
          <span>ما القاعدة التي قد يكسرها طلبان متزامنان؟ هل يحميها قيد أو تحديث شرطي أو قفل للسجل الصحيح؟</span>
        </div>
        <div class="flex items-start gap-2 p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-subtle)]">
          <span class="text-emerald-400 font-bold">4.</span>
          <span>هل استجابات الخطأ والنجاح مطابقة للغلاف الموحد بصيغة <code>camelCase</code>؟</span>
        </div>
      </div>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-read-failure-proof">
    <h4 id="services-read-failure-proof" class="text-lg font-black">مختبر Selector: القائمة فارغة فعلًا أم القراءة فشلت؟</h4>
    <p class="mt-2 leading-7">في قائمة طلبات استعارة، أي خلل في القراءة لا يعني أنه لا توجد طلبات. لو كتب الوكيل <bdi dir="ltr"><code>except Exception: return []</code></bdi> قد تتحول قراءة فاشلة إلى واجهة «لا توجد نتائج»، رغم أن السبب غير معلوم للمستخدم. نحتاج تمييز قراءة ناجحة أعادت صفر صف من نتيجة قراءة لم تتأكد، ومن خلل في تحويل الصفوف داخل التطبيق.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>توقّع النتيجة المضللة</strong><p class="mt-1 text-sm leading-7">جدول غير موجود، اتصال مغلق، أو استثناء في تحويل الصفوف: الدالة المعيبة ترجع [] لكل حالة كأنها قراءة ناجحة.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>حد التقاط الخطأ</strong><p class="mt-1 text-sm leading-7">الدالة الثانية تلتقط أخطاء SQLite حول القراءة فقط، وترفع خطأً واضحًا يحتفظ بالسبب داخليًا. الفشل في التحويل خارج هذا الحد لا يتحول إلى قائمة فارغة.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>selector_read_failure_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python selector_read_failure_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>). قاعدتا SQLite جديدتان بالذاكرة واتصال تدريبي مغلق، لا قاعدة مشروعك ولا شبكة. خمس حالات مصطنعة؛ الحارس الخارجي يعرض نوع السبب لأغراض التدريب فقط، لا نص استثناء داخلي لعميل HTTP.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · selector_read_failure_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر فشل قراءة Selector">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

class SelectorReadError(Exception):
    pass

def fetch_rows(db, state):
    return db.execute(
        "SELECT id,title FROM loans WHERE state=? ORDER BY id", (state,)
    ).fetchall()

def identity(rows):
    return rows

def broken_mapping(rows):
    raise ValueError("synthetic mapper fault")

def unsafe_selector(db, state, transform):
    try:
        return transform(fetch_rows(db, state))
    except Exception:
        # Anti-example: query errors and mapper bugs look like no records.
        return []

def selector(db, state, transform):
    try:
        rows = fetch_rows(db, state)
    except sqlite3.Error as cause:
        # Preserve the original cause internally; do not invent rows.
        raise SelectorReadError("Loan list read failed") from cause
    # Mapping is outside the database-error boundary.
    return transform(rows)

def observe(function, db, state, transform):
    # Training observer only, not an HTTP error handler.
    try:
        rows = function(db, state, transform)
        return ("OK", rows, None)
    except SelectorReadError as error:
        return ("READ_ERROR", None, type(error.__cause__).__name__)
    except ValueError as error:
        return ("MAPPING_ERROR", None, type(error).__name__)

with (closing(sqlite3.connect(":memory:")) as db,
      closing(sqlite3.connect(":memory:")) as missing):
    db.executescript("""
      CREATE TABLE loans(id INTEGER PRIMARY KEY, title TEXT, state TEXT);
      INSERT INTO loans VALUES
        (1,'Camera','active'),(2,'Mic','active'),(3,'Tripod','closed');
    """)
    closed = sqlite3.connect(":memory:")
    closed.close()
    active = [(1,"Camera"), (2,"Mic")]
    cases = [
        ("populated", db, "active", identity, ("OK",active,None), ("OK",active,None)),
        ("empty", db, "archived", identity, ("OK",[],None), ("OK",[],None)),
        ("missing table", missing, "active", identity,
         ("OK",[],None), ("READ_ERROR",None,"OperationalError")),
        ("closed connection", closed, "active", identity,
         ("OK",[],None), ("READ_ERROR",None,"ProgrammingError")),
        ("mapper fault", db, "active", broken_mapping,
         ("OK",[],None), ("MAPPING_ERROR",None,"ValueError")),
    ]
    for label, connection, state, transform, old_expected, new_expected in cases:
        old = observe(unsafe_selector, connection, state, transform)
        new = observe(selector, connection, state, transform)
        assert old == old_expected, ("unsafe",label,old)
        assert new == new_expected, ("honest",label,new)
        print(f"{label}: unsafe={old}; honest={new}")

    # Read-only selectors did not change the original fixture.
    assert db.execute("SELECT id,title,state FROM loans ORDER BY id").fetchall() == [
        (1,"Camera","active"),(2,"Mic","active"),(3,"Tripod","closed")
    ]
    print("Original rows unchanged; HTTP, authorization and project DB NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين صفر صف والنتيجة غير المعروفة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>القراءة الناجحة تعيد (1, Camera) و(2, Mic) للطلبات النشطة. قراءة archived ناجحة لكن بدون صفوف، أي OK مع [].</li>
        <li>الجدول الغائب والاتصال المغلق في المثال ينتجان OperationalError وProgrammingError. الدالة المعيبة تعيد OK مع [] في الحالتين. الدالة الثانية تعرض READ_ERROR مع None، أي لا نملك قائمة مؤكدة، لا يعني أن العدد صفر.</li>
        <li>حتى بعد نجاح القراءة قد يفشل التحويل؛ في عينة ValueError المتعمدة نرصد MAPPING_ERROR بدل اختفاء السجلات. إثبات النوع هنا في الحارس التدريبي، وليس تشخيصًا آليًا أو تصنيف HTTP لكل خطأ.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi> وثّق حدود الاستثناء وتعامل طبقة HTTP معه حسب العقد. لا تُعلن 200 مع قائمة فارغة عن قراءة مجهولة ولا تعرض تفاصيل قاعدة البيانات للعميل. ليس كل READ_ERROR قابلًا لإعادة المحاولة؛ الجدول الغائب مثلًا قد يحتاج إصلاحًا ومراجعة، لا تكرارًا أعمى. سجّل الحالة والمخرجات المرصودة، وافصلها عن حالة الشاشة <a href="/learn/frontend-incremental-implementation#frontend-empty-vs-failure" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين الفراغ وفشل الواجهة</a>. هذه تجربة قراءة محلية بلا HTTP أو صلاحيات أو قاعدة مشروع فعلية؛ مثال للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:services-read-failure-proof -->
  </section>

  <!-- 2. Atomic Transactions & Business Invariants -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. المعاملات الذرية (Atomic Transactions) وحماية قواعد العمل</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      المعاملة الذرية تجعل تغييرات قاعدة البيانات المترابطة تُحفظ معًا أو تتراجع معًا: مثل تغيير حالة المعدة وإنشاء سجل الإعارة. لا تتراجع رسالة أُرسلت فعليًا عند تراجع قاعدة البيانات. في Django استخدم <code>transaction.on_commit()</code> لجدولة التنبيه بعد نجاح الحفظ، وعالج فشل التنبيه بشكل مستقل.
    </p>
    <div class="p-4 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-xl my-4">
      <h4 class="font-bold text-[var(--text-main)] mb-2">منع التضارب وحالات السباق (Race Conditions & select_for_update)</h4>
      <p class="text-sm text-[var(--text-muted)] leading-6">
        إذا قرأ طلبان أن آخر وحدة متاحة قبل أن يكتب أيّهما، فقد يتخذان القرار نفسه. في PostgreSQL، إذا اعتمدت القفل، اقرأ السجل المشترك داخل المعاملة بـ <code>select_for_update()</code> في Django أو <code>with_for_update()</code> في SQLAlchemy، ثم أعد فحص التوفر وغيّر الحالة قبل الحفظ. إذا كان القيد يتعلق بالطالب لا بالمعدة، فقفل المعدة وحدها لا يحميه عند طلب معدّتين مختلفتين.
      </p>
      <p class="mt-3 text-sm leading-7">اختبر التنافس على قاعدة تدعم قفل الصفوف مثل PostgreSQL. في SQLite لا يضيف <code>select_for_update()</code> قفل صفوف، لذلك نجاح اختبار SQLite ليس دليلاً على سلوك القفل. راجع <a href="https://docs.djangoproject.com/en/5.2/ref/models/querysets/#select-for-update" class="underline">توثيق قفل الصفوف في Django</a>.</p>
      <p class="mt-2 text-sm leading-7">توقف عند حدود المثال: إنشاء طلب معلّق لا يخصص الوحدة ولا يثبت حماية حدّ طلبات الطالب. اختبر التخصيص الفعلي باختبارين منفصلين: ضد الطلب على الوحدة نفسها، وضد الحدّ لنفس الطالب على وحدتين مختلفتين.</p>
    </div>
  </div>

  <section class="callout note my-6" aria-labelledby="services-transaction-rollback-lab">
    <h4 id="services-transaction-rollback-lab" class="text-lg font-black">جرّب Rollback لما تنجح الكتابة الأولى وتفشل الثانية</h4>
    <p class="mt-2 leading-7">تخيّل خطوة تخصيص وحدة في BorrowHub بعد الموافقة المطلوبة: بقيت وحدة واحدة، والخدمة لازم تنقص الكمية وتضيف سجل حركة بمعرّف فريد. هذا مختبر صغير لفكرة حفظ التغييرين معًا، مش تطبيق دورة الاستعارة نفسها ولا قاعدة تمنح الموافقة تلقائيًا.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> إذا صارت الكمية داخل المعاملة صفرًا، وفشل إدخال سجل الحركة لأن المعرّف موجود من قبل، هل تضل الكمية صفرًا بعد الخروج من المعاملة؟ وإذا استخدمنا معرّفًا جديدًا ونجحت الكتابتان؟</p>
    <p class="mt-2 leading-7">انسخ المقطع كاملًا لملف تدريبي جديد <bdi dir="ltr"><code>transaction_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python transaction_lab.py</code></bdi> (Python 3.11 أو 3.12، بدون <code dir="ltr">-O</code>). الاتصال بالعنوان <bdi dir="ltr"><code>:memory:</code></bdi> ينشئ قاعدة SQLite مؤقتة في الذاكرة ضمن العملية فقط؛ لا يقرأ أو يغيّر قاعدة مشروعك ولا يحتاج حسابًا أو حزمًا إضافية. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python / SQLite · transaction_lab.py · قاعدة في الذاكرة</span>
        <button class="copy-btn" type="button" aria-label="نسخ مختبر المعاملة والتراجع">نسخ</button>
      </div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    with db:
        db.execute("CREATE TABLE stock (available INTEGER NOT NULL)")
        db.execute("CREATE TABLE movements (id TEXT PRIMARY KEY)")
        db.execute("INSERT INTO stock VALUES (1)")
        db.execute("INSERT INTO movements VALUES ('M-OLD')")

    def state():
        count = db.execute("SELECT available FROM stock").fetchone()[0]
        ids = [row[0] for row in db.execute(
            "SELECT id FROM movements ORDER BY id"
        )]
        return count, ids

    def allocate(event_id):
        with db:
            changed = db.execute(
                "UPDATE stock SET available = available - 1 WHERE available &gt; 0"
            ).rowcount
            if changed != 1:
                raise ValueError("No available unit")
            print("Inside:", state())
            db.execute("INSERT INTO movements VALUES (?)", (event_id,))

    print("Before:", state())
    assert state() == (1, ["M-OLD"])

    try:
        allocate("M-OLD")  # Duplicate key: second write fails.
    except sqlite3.IntegrityError:
        print("Duplicate movement: rollback")
    else:
        raise AssertionError("Expected duplicate rejection")

    print("After failure:", state())
    assert state() == (1, ["M-OLD"])

    allocate("M-NEW")
    print("After success:", state())
    assert state() == (0, ["M-NEW", "M-OLD"])</code></pre>
    </div>
    <ol class="grid gap-2 sm:grid-cols-3 my-3 text-sm leading-7">
      <li class="rounded-xl border border-[var(--border-color)] p-3">
        <strong class="block">١. قبل التخصيص</strong>
        وحدة متاحة، وسجل الحركة القديم <bdi dir="ltr"><code>M-OLD</code></bdi> موجود.
      </li>
      <li class="rounded-xl border border-[var(--border-color)] p-3">
        <strong class="block">٢. بعد الكتابة الفاشلة</strong>
        داخل المعاملة صارت الكمية صفرًا، لكن إدخال المعرّف المكرر يفشل؛ بعد التراجع تعود الكمية إلى 1 ولا يظهر سجل جديد.
      </li>
      <li class="rounded-xl border border-[var(--border-color)] p-3">
        <strong class="block">٣. بعد الكتابة الناجحة</strong>
        الكمية المتاحة 0 والسجل الجديد موجود إلى جانب القديم. نقرأ الحالتين بعد انتهاء المعاملة.
      </li>
    </ol>
    <p class="mt-2 leading-7"><strong>ليش مو نفس الشيء مثل قيد أو قفل؟</strong> المفتاح يمنع تكرار معرّف الحركة، والمعاملة تتراجع عن نقص الكمية إذا فشلت الكتابة الثانية. فحصنا هنا اتصالًا واحدًا بترتيب متسلسل؛ لا نثبت قفل الصفوف أو طلبين متزامنين في PostgreSQL، ولا إرسال تنبيه أو صلاحية مستخدم أو استمرار البيانات بعد إغلاق القاعدة.</p>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> انسخ حالة ما قبل التغيير وبعد الفشل وبعد النجاح من تشغيلك. لو فشل التمرين، سجّل الفشل. في مشروعك اختبر الحالة الفعلية على قاعدة اختبار معزولة: اجعل الكتابة الثانية تفشل عمدًا في اختبار محلي ثم اقرأ التغييرين بعد المعاملة، بدل الاكتفاء باستجابة HTTP.</p>
    <a href="/learn/production/15" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">تابع لمحاضرة 15: تسجيل أدلة الاختبار</a>
    <!-- reader-example-return:services-transaction-rollback-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-conditional-stock-proof">
    <h4 id="services-conditional-stock-proof" class="text-lg font-black">مختبر: طلبان قرؤوا آخر وحدة. هل القيد يكفي؟</h4>
    <p class="mt-2 leading-7">في خطوة تخصيص اصطناعية بعد الموافقة المطلوبة، الطلبان قرآ نفس الكمية (١)، ثم يكتبان بالتتابع. القاعدة هنا: الكمية المتاحة + عدد الحركات الناجحة لهذه الوحدة لازم يساوي الكمية الابتدائية (١). ما في إرجاع وحدات أو مخزون إضافي في هذه العيّنة. هذا ليس عقدًا كاملًا لنظام BorrowHub.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو كل طلب كتب القيمة ٠ المحسوبة من قراءته القديمة وأضاف حركة، قيد عدم السالب رح يمرّ. هل معناته تخصّصت وحدة واحدة فقط؟ قارن مع تحديث شرطي يحسب النقص من القيمة الحالية داخل المعاملة، ويتحقق من عدد الصفوف الذي يرجعه <bdi dir="ltr"><code>rowcount</code></bdi> قبل إضافة الحركة.</p>
    <p class="mt-2 leading-7">احفظ المقطع الكامل باسم <bdi dir="ltr"><code>conditional_stock.py</code></bdi> وشغّله بـ Python 3.11 أو 3.12 دون <code dir="ltr">-O</code>. ينشئ قاعدتين SQLite في مجلّد مؤقت خاص، واتصالين لكل حالة وقراءة مستقلة بعد الكتابتين. المجلّد يُزال بعد إغلاق الاتصالات؛ لا يفتح قاعدة مشروعك ولا يحتاج شبكة أو حزمًا إضافية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · conditional_stock.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التخصيص الشرطي">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory


def available(db):
    return db.execute(
        "SELECT available FROM stock WHERE id = ?", ("FIXTURE-01",)
    ).fetchone()[0]


def record(db, request_id, snapshot, guarded):
    with db:
        if guarded:
            changed = db.execute(
                "UPDATE stock SET available = available - 1 "
                "WHERE id = ? AND available &gt; 0", ("FIXTURE-01",)
            ).rowcount
        else:
            if snapshot &lt;= 0:
                return 0
            changed = db.execute(
                "UPDATE stock SET available = ? WHERE id = ?",
                (snapshot - 1, "FIXTURE-01")
            ).rowcount
        if changed == 1:
            db.execute("INSERT INTO movement VALUES (?)", (request_id,))
        return changed


with TemporaryDirectory(prefix="stock-training-") as folder:
    for mode in ("stale", "guarded"):
        path = Path(folder) / (mode + ".sqlite")
        with closing(sqlite3.connect(path)) as a, closing(sqlite3.connect(path)) as b:
            with a:
                a.execute("CREATE TABLE stock (id TEXT PRIMARY KEY, "
                          "available INTEGER NOT NULL CHECK (available &gt;= 0))")
                a.execute("CREATE TABLE movement (id TEXT PRIMARY KEY)")
                a.execute("INSERT INTO stock VALUES (?, 1)", ("FIXTURE-01",))

            snap_a, snap_b = available(a), available(b)
            assert (snap_a, snap_b) == (1, 1)
            # Controlled order: both reads finish before either write.
            assert not a.in_transaction and not b.in_transaction
            first = record(a, "REQ-A", snap_a, mode == "guarded")
            second = record(b, "REQ-B", snap_b, mode == "guarded")
            with closing(sqlite3.connect(path)) as observer:
                final = available(observer)
                ids = [r[0] for r in observer.execute(
                    "SELECT id FROM movement ORDER BY id")]
                integrity = observer.execute("PRAGMA integrity_check").fetchone()[0]
            balanced = final + len(ids) == 1
            assert first == 1 and final == 0 and integrity == "ok"
            if mode == "stale":
                assert second == 1 and ids == ["REQ-A", "REQ-B"] and not balanced
            else:
                assert second == 0 and ids == ["REQ-A"] and balanced
            print(f"{mode}: reads={snap_a},{snap_b}; rows={first},{second}; "
                  f"stock={final}; movements={ids}; balance={balanced}; integrity={integrity}")
print("temporary SQLite only; simultaneous writes / PostgreSQL / HTTP: NOT RUN")</code></pre>
    </div>
    <details class="rounded-lg border border-[var(--border-color)] px-3">
      <summary class="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف تفسير النتيجة بعد توقّعك</summary>
      <ul class="list-disc space-y-2 pb-3 ps-5 text-sm leading-7">
        <li><strong>قراءة قديمة:</strong> كلا التحديثين يرجع <bdi dir="ltr"><code>rowcount = 1</code></bdi> رغم أن الإسناد الثاني لا يغيّر قيمة الصفر، والكمية النهائية صفر. لكن سجل الحركات فيه <bdi dir="ltr">REQ-A</bdi> و<bdi dir="ltr">REQ-B</bdi>. واحد من نجاحَي التخصيص غير مدعوم بوحدة متاحة؛ شرط التوازن فشل.</li>
        <li><strong>تحديث شرطي:</strong> التحديث الأول يرجع صفًا واحدًا، والثاني صفر صفوف لأن الكمية الحالية صفر. تظهر حركة <bdi dir="ltr">REQ-A</bdi> فقط. في الحالتين فحص سلامة SQLite يرجع <bdi dir="ltr">ok</bdi>؛ هذا الفحص وقيد عدم السالب لا يختبران قاعدة العمل كاملة.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">اكتب المتوقع وقيمة rowcount وحركات التخصيص المقروءة بعد الكتابتين. الأثر التجاري مربوط بنتيجة التحديث داخل نفس المعاملة، مش مجرد عدد الوحدات الظاهر. راجع <a href="#services-transaction-rollback-lab" class="inline-flex min-h-11 items-center underline">مختبر التراجع إذا فشلت كتابة الحركة</a>. لا تجعل عدد الصفوف وحده حكمًا عامًا على كل نوع تحديث؛ هنا شرط النقص وكتابة الحركة محددان.</p>
    <p class="mt-2 leading-7"><strong>حدود الدليل:</strong> ترتيب مضبوط لاتصالين: القراءتان أولًا ثم الكتابتان، وليس اختبار كتابتين متزامنتين أو قفل صفوف. لا PostgreSQL أو HTTP أو صلاحيات مستخدم أو خدمة فعلية. فحص قاعدة الإنتاج يحتاج بيئة اختبار معزولة وطلبات متنافسة فعلًا، واختبار التخصيص والرصيد والحركات.</p>
    <!-- reader-example-return:services-conditional-stock-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-atomic-catch-proof">
    <h4 id="services-atomic-catch-proof" class="text-lg font-black">مختبر Django: وين نمسك الخطأ بالنسبة للمعاملة؟</h4>
    <p class="mt-2 leading-7">الوكيل وضع أول كتابة داخل <bdi dir="ltr">transaction.atomic()</bdi>، وبعدها فشلت خطوة ثانية. لو التقط الخطأ <em>داخل</em> المعاملة ورجع من الدالة بطريقة عادية، هل المعاملة تتراجع بالضرورة؟ هنا نفترض أن الكتابة الأولى والثانية لازم تنجحا معًا، مش جزأين مستقلين.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> قارن خطأ Python عاديًا (<bdi dir="ltr">ValueError</bdi>) بخطأ قيد قاعدة البيانات (<bdi dir="ltr">IntegrityError</bdi>). جرّب التقاط كل واحد داخل المعاملة أو خارجها، واقرأ الصفوف بعد الخروج. انتبه لحالة القراءة قبل التراجع وبعده.</p>
    <p class="mt-2 leading-7">انسخ المقطع الإضافي باسم <bdi dir="ltr">atomic_catch_lab.py</bdi> إلى بيئة تدريبية منفصلة فيها Django 5.2 وشغّله بـ Python دون <code dir="ltr">-O</code>. الإعداد محلي، SQLite بالذاكرة، وأربع مجموعات سجلات اصطناعية مع بادئة مستقلة لكل حالة. لا يقرأ إعدادات مشروعك أو قواعده، ولا يتصل بخدمة فعلية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · atomic_catch_lab.py · Django 5.2 / SQLite</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حدود المعاملة">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

settings.configure(INSTALLED_APPS=[], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
}}, DEFAULT_AUTO_FIELD="django.db.models.AutoField")
django.setup()

from django.db import models, connection, transaction, IntegrityError
from django.db.transaction import TransactionManagementError

class Entry(models.Model):
    label = models.CharField(max_length=100, unique=True)

    class Meta:
        app_label = "training"

assert django.VERSION[:2] == (5, 2)
assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(Entry)

for kind, error_type in [("python", ValueError), ("constraint", IntegrityError)]:
    for inside in [True, False]:
        prefix = kind + ("-inside" if inside else "-outside") + ":"
        Entry.objects.create(label=prefix + "old")

        def rows():
            names = Entry.objects.filter(label__startswith=prefix).order_by("id")
            return [label.removeprefix(prefix) for label in names.values_list("label", flat=True)]

        def operation():
            Entry.objects.create(label=prefix + "first")
            if kind == "python":
                raise ValueError("synthetic second step failure")
            Entry.objects.create(label=prefix + "old")  # unique constraint

        if inside:
            with transaction.atomic():
                try:
                    operation()
                except error_type:
                    rollback = transaction.get_rollback()
                    try:
                        observed = rows()
                        read = "allowed"
                        assert observed == ["old", "first"]
                    except TransactionManagementError:
                        read = "blocked"
                else:
                    raise AssertionError("expected synthetic failure")
                assert rollback == (kind == "constraint")
                assert read == ("blocked" if kind == "constraint" else "allowed")
                print(prefix, "caught inside", "rollback=" + str(rollback), "read=" + read)
        else:
            try:
                with transaction.atomic():
                    operation()
            except error_type:
                print(prefix, "caught outside")
            else:
                raise AssertionError("expected synthetic failure")

        assert not connection.in_atomic_block
        expected = ["old", "first"] if kind == "python" and inside else ["old"]
        assert rows() == expected
        print("after:", rows())

connection.close()
print("PostgreSQL / HTTP / production service: NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اقرأ النتيجة المتوقعة للحالات الأربع</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">python-inside</bdi>: خطأ Python التقطناه داخل المعاملة، وعلم التراجع False؛ القراءة ممكنة والخروج العادي يثبت الصف first رغم فشل الخطوة الثانية. هذا عيب في تحقيق شرط الكتابتين معًا.</li>
        <li><bdi dir="ltr">python-outside</bdi>: الخطأ خرج من atomic قبل التقاطه؛ يتراجع الصف first، ونقرأ الصف old فقط بعد انتهاء المعاملة.</li>
        <li><bdi dir="ltr">constraint-inside</bdi>: القيد المكرر كسر المعاملة في ORM؛ علم التراجع True، ومحاولة القراءة قبل التراجع تُرفض بـ TransactionManagementError. بعد انتهاء atomic لا يبقى الصف first.</li>
        <li><bdi dir="ltr">constraint-outside</bdi>: التقطنا خطأ القيد بعد انتهاء المعاملة، فأمكن قراءة old مباشرة دون محاولة قراءة معاملة مكسورة.</li>
      </ol>
    </details>
    <p class="mt-2 leading-7">لا تعالج الخطأ بإزالة علم التراجع أو الادعاء بأن الالتقاط يعني إصلاح المشكلة. حدّد الحيز الذري من المتطلبات، والتقط الخطأ بعد الخروج منه. إذا كان الجزء الداخلي اختياريًا مستقلًا فعلًا، راجع <a href="#services-on-commit-proof" class="inline-flex min-h-11 items-center underline">مختبر نقطة الحفظ واستدعاء on_commit</a>؛ لا تفصل كتابة ضرورية عن كتابتها المرتبطة لمجرد تمرير الاختبار.</p>
    <p class="mt-2 leading-7">وثّق موضع الالتقاط والاستثناء والصفوف بعد المعاملة في <bdi dir="ltr">docs/TEST_RESULTS.md</bdi>. هذه تجربة محلية لنوعَي خطأ ومخطط محددين في Django مع SQLite؛ لا تثبت PostgreSQL أو تنافس العمليات أو عقد HTTP أو خدمة مشروعك الحقيقية. إن لم يتوفر Django سجّل لم يُنفّذ. <a href="https://docs.djangoproject.com/en/5.2/topics/db/transactions/" class="underline">مرجع Django الرسمي: التقاط الأخطاء حول atomic</a>.</p>
    <!-- reader-example-return:services-atomic-catch-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-wal-snapshot-proof">
    <h4 id="services-wal-snapshot-proof" class="text-lg font-black">مختبر SQLite: القراءة متسقة، بس هل لسه صالحة للكتابة؟</h4>
    <p class="mt-2 leading-7">في معاينة تقرير تدريبي نقرأ كمية R1 ثم حالتها من جدول واحد. في الوقت بين الاستعلامين، يلتزم اتصال آخر بتغيير الزوج من 5/available إلى 0/empty في معاملة واحدة. لو كل قراءة مستقلة، قد نعرض 5/empty رغم أن هذا الزوج لم يكن صفًا ملتزمًا أصلًا. مع معاملة قراءة واحدة يمكن أن يبقى الزوج متسقًا لكنه قديم؛ لا يعني ذلك أنه ما زال أساسًا صالحًا لتعديل الكمية.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>wal_snapshot_lab.py</code></bdi> وشغّل بـ <bdi dir="ltr"><code>python wal_snapshot_lab.py</code></bdi> مع Python 3.11+ وsqlite3 وتوفر WAL في مجلد تدريب مستقل، دون -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني «لم يُنفّذ»، لا نجاحًا. ينشئ ملفًا جديدًا في مجلد مؤقت واتصالين بحدود معاملات SQL صريحة وtimeout=0؛ يتحقق من WAL أولًا. لا مسار لقاعدة مشروعك، ولا خيوط متنافسة أو انتظار مصطنع. بعد الإغلاق يحذف مجلد العينة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite WAL · wal_snapshot_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر لقطة القراءة والكتابة القديمة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from pathlib import Path
from contextlib import closing
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="wal-snapshot-training-") as folder:
    file = Path(folder) / "training.sqlite3"
    with closing(sqlite3.connect(file, isolation_level=None, timeout=0)) as writer:
        journal = writer.execute("PRAGMA journal_mode=WAL").fetchone()[0]
        assert journal.lower() == "wal", "WAL unavailable; fixture not run"
        writer.execute("CREATE TABLE items (id TEXT PRIMARY KEY, "
                       "qty INTEGER NOT NULL, status TEXT NOT NULL)")
        writer.execute("INSERT INTO items VALUES ('R1',5,'available')")

        with closing(sqlite3.connect(file, isolation_level=None, timeout=0)) as reader:
            def qty(db):
                return db.execute("SELECT qty FROM items WHERE id='R1'").fetchone()[0]

            def status(db):
                return db.execute("SELECT status FROM items WHERE id='R1'").fetchone()[0]

            def rows(db):
                return db.execute("SELECT id,qty,status FROM items ORDER BY id").fetchall()

            def empty():
                writer.execute("BEGIN IMMEDIATE")
                writer.execute("UPDATE items SET qty=0,status='empty' WHERE id='R1'")
                writer.execute("COMMIT")

            # Two autocommit SELECTs can see different committed snapshots.
            first_qty = qty(reader)
            empty()
            later_status = status(reader)
            assert (first_qty, later_status) == (5, "empty")
            assert rows(reader) == rows(writer) == [("R1",0,"empty")]
            print("separate reads: 5/empty; committed row R1=0/empty")

            # Explicitly restore only this synthetic fixture, not a retry.
            writer.execute("UPDATE items SET qty=5,status='available' WHERE id='R1'")
            reader.execute("BEGIN")
            before = qty(reader)  # establishes read snapshot
            empty()
            after = status(reader)
            assert (before, after) == (5,"available")
            assert rows(reader) == [("R1",5,"available")]
            assert rows(writer) == [("R1",0,"empty")]
            print("read transaction: R1=5/available; writer R1=0/empty")

            # A reader's snapshot is not automatically a valid write base.
            try:
                reader.execute("UPDATE items SET qty=4 WHERE id='R1'")
            except sqlite3.OperationalError as error:
                assert error.sqlite_errorcode == sqlite3.SQLITE_BUSY_SNAPSHOT, error
                assert error.sqlite_errorname == "SQLITE_BUSY_SNAPSHOT"
            else:
                raise AssertionError("stale snapshot update unexpectedly accepted")
            assert rows(writer) == [("R1",0,"empty")]
            reader.execute("ROLLBACK")
            assert rows(reader) == rows(writer) == [("R1",0,"empty")]
            assert not reader.in_transaction and not writer.in_transaction
            print("stale write: SQLITE_BUSY_SNAPSHOT; rollback then read R1=0/empty")
            print("two local WAL connections; no automatic retry or project DB")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القيم من الاتصالين</summary>
      <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
        <li>استعلامان منفصلان في autocommit: الكمية المقروءة 5 قديمة والحالة الأخيرة empty، بينما الصف الحالي الكامل R1=0/empty. القراءة الأولى والثانية صحيحتان منفردتين لكن جمعهما في تقرير واحد لا يثبت لقطة متسقة.</li>
        <li>نعيد فقط بيانات العينة إلى 5/available ثم نبدأ معاملة قراءة. الاستعلام الأول يثبت اللقطة، والكاتب يلتزم بـ0/empty. القارئ يظل يرى 5/available بينما الكاتب يقرأ 0/empty. اللقطة القديمة متسقة، ليست دليلًا على أحدث توفر.</li>
        <li>محاولة تحديث الكمية من لقطة القارئ القديمة ترفض بالرمز المحدد SQLITE_BUSY_SNAPSHOT. هذا ليس رفض تحقق مدخل ولا إثبات أن الانتظار سيحل المشكلة. نقرأ اتصال الكاتب للتأكد من بقاء R1=0/empty، ثم نتراجع عن معاملة القارئ ونقرأ أحدث صف من الاتصالين. لا نعيد إرسال التحديث القديم.</li>
      </ol>
      <p class="mt-2 leading-7">هذه عمليتان متداخلتان بترتيب مضبوط في SQLite WAL على ملف مؤقت، لا اختبار أداء أو حمل متزامن أو ضمان أن سلوك PostgreSQL نفسه. قد تختلف أكواد التعارض وسياسة العزل بين المحركات والإصدارات.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> بدّل وضع WAL، أو احذف BEGIN للقارئ، أو غيّر الحالة التي يلتزم بها الكاتب. يجب أن تكشف التأكيدات تغيير اللقطة أو رمز الرفض أو الصف النهائي.</p>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> وثّق حدود لقطة التقرير، وكيف يراجع العامل أو المستخدم الحالة الحالية والصلاحية والقيد قبل قرار كتابة جديد. عند تعارض اللقطة لا تنفّذ عملية أخرى آليًا لمجرد أن القراءة الجديدة نجحت؛ حدد عقد إعادة المحاولة ونتيجة العملية السابقة. سجّل المحرك ورمز الخطأ والصفوف الفعلية. لا HTTP أو PostgreSQL أو قياس زمن أو قفل صفوف مشروع حقيقي. <a href="#services-conditional-stock-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع تحديث المخزون الشرطي وفحص الأثر بعد كل طلب</a>.</p>
    <!-- reader-example-return:services-wal-snapshot-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-rollback-instance-proof">
    <h4 id="services-rollback-instance-proof" class="text-lg font-black">مختبر Django: تراجعت المعاملة، لكن الكائن لسه approved!</h4>
    <p class="mt-2 leading-7">في مثال تدريبي، اعتماد طلب يحتاج تغيير حالته وإضافة سجل تدقيق ضمن معاملة واحدة. لو حدث فشل داخلي بعد الكتابتين، تراجع قاعدة البيانات عنهما لا يعيد بالضرورة قيم كائنات Python التي حملناها أثناء المعاملة. حتى كائن السجل الجديد قد يحتفظ بمعرّف حصل عليه قبل التراجع رغم أن صفه لم يعد موجودًا.</p>
    <p class="mt-2 leading-7">نفترض R-A بحالة pending وR-B بحالة approved وسجل تدقيق قديم له. نجرب تغيير R-A إلى approved وإنشاء تدقيق مؤقت ثم نثير فشلًا داخليًا مصطنعًا. نلتقطه خارج atomic؛ نقرأ حالة السجل الفعلية من قاعدة البيانات ونقارن بالكائن القديم قبل تصحيحه. لا توجد هنا مصادقة أو شروط قبول منتج حقيقي. في الجزء الثاني، نختبر أيضًا ملفًا اصطناعيًا محفوظًا عبر FileField في مجلد مؤقت مستقل: هل تراجع قاعدة البيانات يحذف ملفًا أُنشئ أثناء المعاملة، أو يعيد ملفًا حُذف قبل التراجع؟</p>
    <p class="mt-2 leading-7">انسخ الملف الكامل <bdi dir="ltr"><code>django_rollback_instance_lab.py</code></bdi> في مجلد تدريب مستقل مع Django 5.2 وSQLite بالذاكرة وشغّل <code dir="ltr">python django_rollback_instance_lab.py</code> دون <code dir="ltr">-O</code>. لا تستخدم shell مشروعك؛ الإعداد لا يقرأ قاعدة خارجية. الجزء الثاني يستخدم <bdi dir="ltr"><code>FileSystemStorage</code></bdi> في مجلد تدريب مؤقت خاص به، لا مجلد MEDIA لمشروعك ولا خدمة تخزين بعيدة، ويحذف سياق المجلد المؤقت آثاره عند الخروج.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_rollback_instance_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر كائن Django بعد التراجع">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone file, never inside manage.py shell.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

settings.configure(
    INSTALLED_APPS=[],
    DATABASES={"default": {
        "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
    }},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()
from django.db import models, connection, transaction

class LoanRequest(models.Model):
    code = models.CharField(max_length=20, primary_key=True)
    status = models.CharField(max_length=20)

    class Meta:
        app_label = "training"

class Audit(models.Model):
    request_code = models.CharField(max_length=20)
    event = models.CharField(max_length=40)

    class Meta:
        app_label = "training"

class TrainingAbort(Exception):
    pass

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(LoanRequest)
    schema.create_model(Audit)

def records():
    return list(LoanRequest.objects.order_by("code").values_list("code", "status"))

def events():
    return list(Audit.objects.order_by("request_code").values_list("request_code", "event"))

try:
    item = LoanRequest.objects.create(code="R-A", status="pending")
    LoanRequest.objects.create(code="R-B", status="approved")
    Audit.objects.create(request_code="R-B", event="previous")
    before = [("R-A", "pending"), ("R-B", "approved")]
    old_events = [("R-B", "previous")]
    assert records() == before
    assert events() == old_events

    provisional = None
    try:
        with transaction.atomic():
            item.status = "approved"
            item.save(update_fields=["status"])
            provisional = Audit.objects.create(request_code=item.code, event="provisional")
            assert records() == [("R-A", "approved"), ("R-B", "approved")]
            assert provisional.pk is not None
            print("inside: approved, audit has pk, not committed")
            # Simulated later internal failure; no network or permission change.
            raise TrainingAbort("simulated internal failure")
    except TrainingAbort:
        assert not connection.in_atomic_block
        assert records() == before
        assert events() == old_events
        assert item.status == "approved"
        assert provisional is not None and provisional.pk is not None
        assert not Audit.objects.filter(pk=provisional.pk).exists()
        print("rollback: database pending, object approved, provisional pk absent")
        try:
            provisional.refresh_from_db()
        except Audit.DoesNotExist:
            print("refresh new object: row does not exist; discard it")
        else:
            raise AssertionError("rolled back row unexpectedly exists")
        item.refresh_from_db()
        assert item.status == "pending"
        provisional = None
        print("refresh existing object: pending; rejected attempt, no new audit")

    # A separate deliberate approval in the fixture, not automatic retry.
    assert item.status == "pending"
    with transaction.atomic():
        item.status = "approved"
        item.save(update_fields=["status"])
        accepted = Audit.objects.create(request_code=item.code, event="approved")
    assert records() == [("R-A", "approved"), ("R-B", "approved")]
    assert events() == [("R-A", "approved"), ("R-B", "previous")]
    assert Audit.objects.get(pk=accepted.pk).event == "approved"
    print("separate success: approved, exact audit present, unrelated request unchanged")
    # A separate FileField fixture, with real local bytes in a temporary
    # directory only. A database transaction does not own the filesystem.
    from tempfile import TemporaryDirectory
    from django.core.files.base import ContentFile
    from django.core.files.storage import FileSystemStorage

    with TemporaryDirectory(prefix="attachment-training-") as folder:
        storage = FileSystemStorage(location=folder, base_url="/training/")

        class Attachment(models.Model):
            code = models.CharField(max_length=20, primary_key=True)
            blob = models.FileField(storage=storage, upload_to="attachments")

            class Meta:
                app_label = "training"

        with connection.schema_editor() as schema:
            schema.create_model(Attachment)

        def attach(code, name, body):
            return Attachment.objects.create(
                code=code, blob=ContentFile(body, name=name))

        def read_bytes(name):
            with storage.open(name, "rb") as handle:
                return handle.read()

        # FileField writes the file before the insertion commits.
        try:
            with transaction.atomic():
                created = attach("NEW", "new.txt", b"new training bytes")
                orphan = created.blob.name
                assert orphan == "attachments/new.txt"
                assert Attachment.objects.get(pk="NEW").blob.name == orphan
                assert read_bytes(orphan) == b"new training bytes"
                raise TrainingAbort("file row rollback")
        except TrainingAbort:
            pass
        assert not Attachment.objects.filter(pk="NEW").exists(), "new row rollback"
        assert read_bytes(orphan) == b"new training bytes", "orphan file still exists"
        print("upload rollback: row absent, exact orphan bytes remain")
        # Explicit cleanup only of the known synthetic orphan from this fixture.
        storage.delete(orphan)
        assert not storage.exists(orphan)

        immediate = attach("DELETE", "old.txt", b"old training bytes")
        old_name = immediate.blob.name
        try:
            with transaction.atomic():
                # Deliberately broken: deleting the file is not a SQL operation.
                immediate.blob.delete(save=False)
                Attachment.objects.filter(pk="DELETE").delete()
                raise TrainingAbort("immediate deletion rollback")
        except TrainingAbort:
            pass
        assert Attachment.objects.get(pk="DELETE").blob.name == old_name
        assert not storage.exists(old_name), "missing referenced file"
        print("immediate delete rollback: row restored, referenced file missing")

        deferred = attach("DEFER", "defer.txt", b"deferred training bytes")
        deferred_name = deferred.blob.name

        def schedule_delete(name):
            # Capture the exact name from the fixture, not an arbitrary path.
            transaction.on_commit(lambda: storage.delete(name))

        try:
            with transaction.atomic():
                Attachment.objects.filter(pk="DEFER").delete()
                schedule_delete(deferred_name)
                assert storage.exists(deferred_name), "deleted before commit"
                assert read_bytes(deferred_name) == b"deferred training bytes"
                raise TrainingAbort("deferred deletion rollback")
        except TrainingAbort:
            pass
        assert Attachment.objects.get(pk="DEFER").blob.name == deferred_name
        assert read_bytes(deferred_name) == b"deferred training bytes"
        print("deferred delete rollback: row and exact bytes both remain")

        # Separate, deliberate committed deletion, not an automatic retry.
        with transaction.atomic():
            Attachment.objects.filter(pk="DEFER").delete()
            schedule_delete(deferred_name)
            assert read_bytes(deferred_name) == b"deferred training bytes"
        assert not Attachment.objects.filter(pk="DEFER").exists()
        assert not storage.exists(deferred_name), "committed deletion callback"
        print("deferred delete commit: row absent, file removed after commit")

        failed = attach("FAIL", "failure.txt", b"retained training bytes")
        failure_name = failed.blob.name

        def failed_delete():
            raise OSError("synthetic storage callback failure")

        try:
            with transaction.atomic():
                Attachment.objects.filter(pk="FAIL").delete()
                transaction.on_commit(failed_delete)
        except OSError as exc:
            assert str(exc) == "synthetic storage callback failure"
        else:
            raise AssertionError("expected storage callback failure")
        assert not connection.in_atomic_block
        assert not Attachment.objects.filter(pk="FAIL").exists(), "callback row committed"
        assert read_bytes(failure_name) == b"retained training bytes"
        print("callback failure: row already committed absent, file remains")
        # No scanning or deletion outside this explicit temporary fixture.
        storage.delete(failure_name)
        assert storage.listdir("attachments") == ([], []), "fixture files cleaned"
        assert list(Attachment.objects.values_list("code", "blob")) == [
            ("DELETE", old_name)
        ], "exact remaining broken row"
        with connection.schema_editor() as schema:
            schema.delete_model(Attachment)

    print("SQLite memory and temporary local files; external database, API and concurrency NOT RUN")
finally:
    connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف حالة الكائن والصف بعد rollback</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>داخل atomic نقرأ R-A approved ويظهر معرّف لسجل التدقيق المؤقت. هذه ليست نتيجة اعتماد نهائية. يخرج الفشل من المعاملة قبل التقاطه.</li>
        <li>بعد التراجع: قراءة قاعدة البيانات تعيد R-A pending وتدقيق R-B الأصلي فقط، بينما كائن item يبقى approved ومعرّف الكائن المؤقت موجود في Python. قراءة الصف بحسب المعرّف لا تجده؛ رقم المعرّف في الكائن ليس دليل حفظ.</li>
        <li><code dir="ltr">refresh_from_db()</code> للكائن الجديد المرفوض يثير DoesNotExist؛ نتخلى عنه. إعادة قراءة item الموجود تعيد pending. لا نحول رفض المحاولة إلى نجاح ولا نُخزّن حالة approved القديمة في الرد.</li>
        <li>قرار تدريب منفصل ومقصود بالاعتماد: معاملة جديدة تنجح، والقراءة الجديدة تثبت R-A approved وتدقيق approved الحقيقي وR-B وتدقيقه السابق كما هما. لا نفترض أن معرّفًا رقميًا غير ملتزم لا يمكن إعادة استخدامه.</li>
        <li><strong>رفع ملف ثم تراجع الصف:</strong> داخل المعاملة نقرأ صف NEW وبايتات new.txt. بعدها لا يوجد الصف، لكن بايتات الملف الأصلية ما زالت موجودة فعلًا. التراجع لم يحذف الملف اليتيم؛ نظّفنا فقط اسم الملف الاصطناعي الذي أنشأناه في مجلد التدريب.</li>
        <li><strong>حذف الملف قبل الالتزام:</strong> في مسار خاطئ متعمد نحذف ملف DELETE ثم صفه قبل فشل المعاملة؛ يرجع الصف باسم الملف نفسه لكن الملف مفقود. في مسار مؤجل مستقل لـ DEFER، <code dir="ltr">on_commit</code> لا يحذف الملف إذا تراجعت المعاملة، ونقرأ الصف وبايتاته الأصلية. في قرار حذف جديد ملتزم، يكون الملف موجودًا أثناء المعاملة ثم ينفّذ الاستدعاء الحذف بعد الالتزام. هذه سياسة تدريبية لملف مملوك حصريًا، لا تحذف ملفًا مشتركًا أو فعليًا من المثال.</li>
        <li><strong>فشل الاستدعاء بعد الالتزام:</strong> في حالة FAIL نرفع OSError اصطناعيًا بدل حذف الملف. الصف صار غائبًا بالفعل وبايتات الملف باقية. نجاح الالتزام لا يضمن تنظيف التخزين؛ افصل متابعة الأثر وإعادة المحاولة المصرح بها عن حالة الصف. لا تستخدم on_commit كضمان ذري بين قاعدة البيانات والملفات أو ضمان تسليم دائم. في مشروعك وثّق ملكية الملف وسياسة استعادة أو تنظيف الأثر؛ لا تنفّذ حذفًا عامًا على التخزين.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في طبقة service حدد ماذا يُعاد عند إخفاق المعاملة وكيف تُزال الحالة المؤقتة قبل استخدام كائن قديم. اكتب في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> حالة الكائن والصف وسجل التدقيق بعد الفشل، ثم افحص القرار والرد من قراءة مؤكدة. إعادة قراءة القيم لا تعني إعادة محاولة الكتابة تلقائيًا، ولا تُراجع اعتماد طلب حقيقي من هذا المثال. لم نفحص PostgreSQL أو أقفال أو API أو تزامن أو cache موزع؛ ولا تدّعي المعاملة التراجع عن بريد أو تنبيه أو أثر خارجي. فحوص الملف الفعلية تخص مجلدًا مؤقتًا محليًا لملفات مملوكة حصريًا فقط؛ لا خدمة تخزين خارجية أو صلاحيات ملفات أو انقطاع عملية أو تزامن أو فقد بيانات فعلي. <a href="#services-on-commit-proof" class="inline-flex min-h-[44px] items-center underline">راجع متى نطلق التنبيه بعد الالتزام</a> · <a href="https://docs.djangoproject.com/en/5.2/topics/db/transactions/" class="underline">مرجع Django: حالة كائنات التطبيق بعد rollback</a>. سجّل «لم يُنفّذ» عند غياب الفحص الفعلي.</p>
    <!-- reader-example-return:services-rollback-instance-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="services-on-commit-proof">
    <h4 id="services-on-commit-proof" class="text-lg font-black">مختبر Django: متى نطلق التنبيه بعد الحفظ؟</h4>
    <p class="mt-2 leading-7">افترض أن الحفظ يحتاج إرسال تنبيه بعد نجاح المعاملة. إذا أرسلناه قبل نجاحها ثم تراجعت الكتابة، لن تتراجع الرسالة التي خرجت بالفعل. <code dir="ltr">transaction.on_commit()</code> يؤجل استدعاء الدالة حتى نجاح المعاملة الخارجية، لكنه لا يضمن وصول التنبيه ولا يعكس حفظًا نجح إذا فشلت الدالة بعده.</p>
    <p class="mt-2 leading-7">جرّب سبع حالات، ثم قارن ثلاثة اختبارات Django داخل ملف جديد <code dir="ltr">commit_callback_lab.py</code> في بيئة تدريبية منفصلة فيها Django 5.2، باستخدام <code dir="ltr">python commit_callback_lab.py</code> دون <code dir="ltr">-O</code>. SQLite في الذاكرة فقط، لا تستخدم shell مشروعك. التنبيه عنصر في قائمة Python، لا بريد أو شبكة أو خدمة فعلية. فشل الجزء الداخلي الاختياري هنا مستقل؛ لا تفصل كتابات حجز يجب أن تكون ذرية معًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Django 5.2 · commit_callback_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر on_commit">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from unittest import TestCase
from django.conf import settings
settings.configure(INSTALLED_APPS=[], DATABASES={"default": {
    "ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"
}}, DEFAULT_AUTO_FIELD="django.db.models.AutoField")
django.setup()

from django.db import models, connection, transaction, IntegrityError

class Entry(models.Model):
    label = models.CharField(max_length=40, unique=True)
    class Meta:
        app_label = "training"

assert connection.vendor == "sqlite"
assert connection.settings_dict["NAME"] == ":memory:"
with connection.schema_editor() as schema:
    schema.create_model(Entry)

events = []  # simulated notifications only; no external side effect
def rows():
    return list(Entry.objects.order_by("id").values_list("label", flat=True))

# Nested success: callback waits for the outer commit.
with transaction.atomic():
    Entry.objects.create(label="saved")
    with transaction.atomic():
        transaction.on_commit(lambda: events.append("saved"))
    assert events == []
assert rows() == ["saved"] and events == ["saved"]
print("commit: row and callback")

# Full failure: a unique constraint rejects the second write.
try:
    with transaction.atomic():
        Entry.objects.create(label="rolled-back")
        transaction.on_commit(lambda: events.append("rolled-back"))
        Entry.objects.create(label="saved")
except IntegrityError:
    pass
else:
    raise AssertionError("Expected integrity error")
assert rows() == ["saved"] and events == ["saved"]
print("rollback: neither new row nor callback")

# Optional, independent inner work fails; catch outside its savepoint.
with transaction.atomic():
    Entry.objects.create(label="outer")
    transaction.on_commit(lambda: events.append("outer"))
    try:
        with transaction.atomic():
            Entry.objects.create(label="optional")
            transaction.on_commit(lambda: events.append("optional"))
            Entry.objects.create(label="saved")
    except IntegrityError:
        pass
    assert rows() == ["saved", "outer"] and events == ["saved"]
assert rows() == ["saved", "outer"] and events == ["saved", "outer"]
print("savepoint: outer only")

# Callback failure occurs AFTER the row has committed.
# Compare subsequent independent callbacks with default and robust behavior.
def simulated_delivery_failure():
    events.append("delivery-attempt")
    raise RuntimeError("synthetic delivery failure")

try:
    with transaction.atomic():
        Entry.objects.create(label="committed-before-failure")
        transaction.on_commit(lambda: events.append("default-first"))
        transaction.on_commit(simulated_delivery_failure)
        transaction.on_commit(lambda: events.append("default-later"))
        assert events == ["saved", "outer"]
except RuntimeError as error:
    assert str(error) == "synthetic delivery failure"
else:
    raise AssertionError("Expected callback failure")
assert rows() == ["saved", "outer", "committed-before-failure"]
default_events = ["saved", "outer", "default-first", "delivery-attempt"]
assert events == default_events
print("callback failure: committed row remains")
print("default: later callback skipped")

# Only the failing callback is robust; the next independent callback
# runs after the logged exception. Capture the actual Django error locally.
with TestCase().assertLogs("django.db.backends.base", level="ERROR") as logged:
    with transaction.atomic():
        Entry.objects.create(label="committed-robust")
        transaction.on_commit(lambda: events.append("robust-first"))
        transaction.on_commit(simulated_delivery_failure, robust=True)
        transaction.on_commit(lambda: events.append("robust-later"))
        assert events == default_events

assert rows() == ["saved", "outer", "committed-before-failure",
                  "committed-robust"]
assert events == default_events + ["robust-first", "delivery-attempt",
                                    "robust-later"]
assert len(logged.records) == 1
assert logged.records[0].exc_info[0] is RuntimeError
assert "synthetic delivery failure" in logged.records[0].getMessage()
print("robust: committed row, error logged, later callback ran")

# A successful commit and two callback invocations do not prove identity.
before_batch = rows()
loop_events = []

def register_batch(labels, bind_each):
    for label in labels:
        Entry.objects.create(label=label)
        if bind_each:
            # Capture this immutable label when registering the callback.
            transaction.on_commit(lambda label=label: loop_events.append(label))
        else:
            # Late binding: both callbacks see the final loop variable.
            transaction.on_commit(lambda: loop_events.append(label))

with transaction.atomic():
    register_batch(["late-A", "late-B"], bind_each=False)
    assert loop_events == []
assert rows() == before_batch + ["late-A", "late-B"]
assert loop_events == ["late-B", "late-B"], ("late binding", loop_events)
print("late binding: 2 saved rows, callbacks late-B late-B")

with transaction.atomic():
    register_batch(["bound-A", "bound-B"], bind_each=True)
    assert loop_events == ["late-B", "late-B"]
assert rows() == before_batch + ["late-A", "late-B", "bound-A", "bound-B"]
assert loop_events == ["late-B", "late-B", "bound-A", "bound-B"], ("bound values", loop_events)
assert events == default_events + ["robust-first", "delivery-attempt", "robust-later"]
print("bound values: 2 saved rows, callbacks bound-A bound-B")


# A passing test with a captured callback is not a real commit.
# This harness runs Django test classes on the already isolated memory DB.
from django.test import TestCase as DjangoTestCase, TransactionTestCase
from unittest import TestSuite, TestResult

test_events = []
before_tests = rows()

def record_test_callback(label):
    test_events.append((label, connection.in_atomic_block,
                        connection.get_autocommit()))

class WrappedTests(DjangoTestCase):
    def test_no_commit(self):
        with transaction.atomic():
            Entry.objects.create(label="test-only-row")
            transaction.on_commit(lambda: record_test_callback("not-executed"))
        self.assertIn("test-only-row", rows())
        self.assertEqual(test_events, [])
        self.assertTrue(connection.in_atomic_block)

    def test_capture(self):
        with self.captureOnCommitCallbacks(execute=True) as callbacks:
            with transaction.atomic():
                transaction.on_commit(lambda: record_test_callback("emulated"))
            self.assertEqual(test_events, [])
        self.assertEqual(len(callbacks), 1)
        self.assertEqual(test_events, [("emulated", True, False)])

class RealCommitTest(TransactionTestCase):
    def test_commit(self):
        self.assertTrue(connection.get_autocommit())
        with transaction.atomic():
            Entry.objects.create(label="real-test-row")
            transaction.on_commit(lambda: record_test_callback("committed"))
            self.assertEqual(test_events, [("emulated", True, False)])
        self.assertEqual(test_events, [
            ("emulated", True, False), ("committed", False, True)])
        self.assertIn("real-test-row", rows())

wrapped = TestResult()
TestSuite([WrappedTests("test_no_commit"), WrappedTests("test_capture")]).run(wrapped)
assert wrapped.testsRun == 2 and wrapped.wasSuccessful(), (wrapped.failures, wrapped.errors)
assert rows() == before_tests
assert test_events == [("emulated", True, False)]
print("TestCase: no real commit; captured callback ran inside transaction")

real = TestResult()
TestSuite([RealCommitTest("test_commit")]).run(real)
assert real.testsRun == 1 and real.wasSuccessful(), (real.failures, real.errors)
assert test_events == [("emulated", True, False), ("committed", False, True)]
# This synthetic table was created manually, not registered as an app.
# Remove its test row explicitly rather than rely on app-table flushing.
assert rows() == before_tests + ["real-test-row"]
Entry.objects.filter(label="real-test-row").delete()
assert rows() == before_tests
print("TransactionTestCase: callback ran after real commit; autocommit restored")

connection.close()</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة بعد كل حالة</summary>
      <ul class="list-disc ps-6 space-y-2 leading-7">
        <li>نجاح المعاملة الخارجية: الصف محفوظ والتنبيه التمثيلي أضيف بعدها، لا عند خروج المعاملة الداخلية فقط.</li>
        <li>فشل القيد في المعاملة: لا صف جديد ولا تنبيه. فشل جزء اختياري داخل savepoint: تراجع هذا الجزء فقط، والتقطنا الخطأ خارج حدّه؛ الصف الخارجي وتنبيهه يثبتان عند نجاح المعاملة الخارجية.</li>
        <li>فشل callback بعد الالتزام: الصف الثالث محفوظ بالفعل. في الحالة الافتراضية (robust=False) يخرج الخطأ وتتوقف الدوال اللاحقة المسجّلة لنفس الالتزام؛ نفّذنا الأولى فقط ومحاولة الفشل، ولم تُنفّذ التالية. لا تعاود تنفيذ عملية الحفظ بسبب فشل التنبيه؛ افصل حالة التنبيه وأعد محاولته وفق سياسة آمنة. on_commit ليس طابورًا دائمًا ولا ضمان إرسال؛ إذا كانت الرسالة حرجة فناقش سجل خروج دائمًا (Outbox) ضمن تصميمك.</li>
        <li>الحالة الخامسة: مع <bdi dir="ltr"><code>robust=True</code></bdi> للدالة الفاشلة، يبقى الصف الرابع محفوظًا. سجل Django يحتوي خطأ RuntimeError الفعلي، والدالة التالية المستقلة تعمل. لا يعني تسجيل الخطأ نجاح التنبيه أو إعادة محاولته، ولا نستخدم هذا الخيار لتجاهل فشل خطوة يعتمد عليها ما بعدها. الدوال في هذا المثال مستقلة ولا ترسل شيئًا للخارج.</li>
        <li>الحالتان السادسة والسابعة: كل معاملة تحفظ سجلين وتؤجل دالتين. عند قراءة متغير الحلقة من lambda لاحقًا، تسجل الدالتان الاسم late-B مرتين رغم حفظ late-A وlate-B. عند تثبيت الاسم النصي وقت التسجيل باستخدام <bdi dir="ltr"><code>lambda label=label:</code></bdi> يصل bound-A ثم bound-B بعد الالتزام. عدد الدوال وحده لا يثبت هوية السجل المرتبط بكل دالة. تثبيت مرجع كائن قابل للتعديل لا يجمد محتواه؛ اختر معرّفًا أو قيمة ثابتة مناسبة لعقدك.</li>
        <li>في <code dir="ltr">TestCase</code> تُغلّف كل حالة اختبار بمعاملة يُتراجع عنها. الخروج من atomic الداخلي لا ينفذ الدالة العادية رغم ظهور الصف داخل الاختبار. بعد انتهاء الاختبارين يعود جدولنا لحالته السابقة.</li>
        <li>مع <code dir="ltr">captureOnCommitCallbacks(execute=True)</code> نثبت تسجيل دالة واحدة ونشغّلها تمثيليًا، لكنها تعمل داخل المعاملة (atomic=True وautocommit=False). هذا دليل على الدالة المسجلة وليس على التزام حقيقي. أما <code dir="ltr">TransactionTestCase</code> في المثال فيخرج فعليًا من المعاملة، ويعمل callback مع atomic=False وautocommit=True؛ قراءة الصف الجديد بعد خروج الاختبار تثبت حفظه قبل تنظيف جدول التدريب يدويًا. اختر هذا المستوى عندما يتطلب عقدك اختبار الالتزام نفسه، لا لمجرد رؤية تنبيه في قائمة. هذا تشغيل محلي لمجموعة unittest على قاعدة الذاكرة المجهزة فقط؛ لا تشغّله على قاعدة مشروعك. لا يثبت إرسالًا للخارج.</li>
      </ul>
    </details>
    <p class="mt-3 text-sm leading-7">في مشروعك سجّل نتيجة الكتابة واستدعاء التنبيه كلًا على حدة، وجرّب فشل القيد وفشل التنبيه في بيئة معزولة دون رسائل حقيقية. سجّل أيضًا هل نُفّذت الدوال اللاحقة وهل سُجّل الخطأ أو وصل للمستدعي، وطابق هوية كل أثر مع السجل المحفوظ؛ لا تستنتج ذلك من بقاء الصف وحده. لا تدّعِ ترحيل PostgreSQL أو إرسالًا مضمونًا من مختبر الذاكرة. <a href="https://docs.djangoproject.com/en/5.2/topics/db/transactions/#performing-actions-after-commit" class="underline">مرجع Django: on_commit ونقاط الحفظ</a> · <a href="https://docs.djangoproject.com/en/5.2/topics/db/transactions/#use-in-tests" class="underline">مرجع Django: on_commit أثناء الاختبارات</a>.</p>
    <!-- reader-example-return:services-on-commit-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="postgres-deferred-fk-proof">
    <h4 id="postgres-deferred-fk-proof" class="text-lg font-black">مختبر PostgreSQL: نجحت الكتابة داخل المعاملة، هل ينجح COMMIT؟</h4>
    <p class="mt-2 leading-7">في تمرين مرجع بين سجل معدّة وسجل استعارة، قد نحتاج ترتيب كتابة السجلين داخل نفس المعاملة. القيد المعرّف بـ <code dir="ltr">DEFERRABLE INITIALLY IMMEDIATE</code> يُفحص افتراضيًا عند نهاية كل تعليمة، لكنه يسمح بتأجيل فحصه في معاملة محددة عبر <code dir="ltr">SET CONSTRAINTS ... DEFERRED</code>. هذا لا يعني تعطيل القيد؛ إذا لم يتحقق المرجع بحلول الالتزام، قد يفشل COMMIT نفسه وتتراجع المعاملة. هذه تجربة لترتيب الكتابات وليست توصية بتغيير جميع قيود مشروعك.</p>
    <p class="mt-2 leading-7">قارن القراءة من داخل المعاملة بقراءة جديدة بعد الالتزام أو التراجع. نجاح INSERT وظهور الصف لا يثبت أن الحفظ النهائي حصل. لا ترسل إشعارًا خارجيًا يعتمد على نجاح الكتابة قبل التحقق من الالتزام: <a href="#services-on-commit-proof" class="underline">راجع المختبر السابق حول التنبيه بعد الحفظ</a>. ولا تخلط التأجيل داخل معاملة مع <a href="/learn/postgresql-database-setup#postgres-not-valid-proof" class="underline">إضافة قيد غير متحقق من الصفوف القديمة في الموضوع 39</a>.</p>
    <p class="mt-2 leading-7">التجهيز نفسه عند استخدام <bdi dir="ltr">PGlite 0.6.4</bdi> (محرك PostgreSQL مضمّن عبر WASM أبلغ عن <bdi dir="ltr">19.0</bdi> في تشغيل المرجع). في مجلد تدريب جديد مستقل مع Node.js 24 وnpm: <code dir="ltr">npm init -y</code> ثم <code dir="ltr">npm install --save-exact @electric-sql/pglite@0.6.4</code> (يحتاج إنترنت للتثبيت أول مرة). انسخ المقطع إلى <code dir="ltr">postgres_deferred_fk_lab.mjs</code> وشغّل <code dir="ltr">node postgres_deferred_fk_lab.mjs</code>. كل البيانات في الذاكرة؛ لا تستخدم عنوان اتصال حقيقي أو إعدادات مشروعك.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_deferred_fk_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المفتاح الأجنبي المؤجل">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const rows = async sql =&gt; (await db.query(sql)).rows;
const items = () =&gt; rows("SELECT id FROM training_items ORDER BY id");
const loans = () =&gt; rows("SELECT id, item_id FROM training_loans ORDER BY id");
const rejected = sql =&gt; assert.rejects(() =&gt; db.query(sql), { code: "23503" });

try {
  await db.exec(
    "CREATE TABLE training_items (id INTEGER PRIMARY KEY);" +
    "CREATE TABLE training_loans (id INTEGER PRIMARY KEY, item_id INTEGER NOT NULL, " +
    "CONSTRAINT loan_item_fk FOREIGN KEY (item_id) REFERENCES training_items(id) " +
    "DEFERRABLE INITIALLY IMMEDIATE);" +
    "INSERT INTO training_items VALUES (1);" +
    "INSERT INTO training_loans VALUES (10, 1);"
  );
  const originalItems = [{ id: 1 }];
  const originalLoans = [{ id: 10, item_id: 1 }];

  await db.exec("BEGIN");
  await rejected("INSERT INTO training_loans VALUES (20, 2)");
  await db.exec("ROLLBACK");
  assert.deepEqual(await items(), originalItems);
  assert.deepEqual(await loans(), originalLoans);
  console.log("immediate: child insert rejected 23503; unchanged");

  await db.exec("BEGIN");
  await db.exec("SET CONSTRAINTS loan_item_fk DEFERRED");
  await db.exec("INSERT INTO training_loans VALUES (20, 2)");
  assert.deepEqual(await loans(), [...originalLoans, { id: 20, item_id: 2 }]);
  assert.deepEqual(await items(), originalItems);
  await db.exec("INSERT INTO training_items VALUES (2)");
  await db.exec("COMMIT");
  const committedItems = [...originalItems, { id: 2 }];
  const committedLoans = [...originalLoans, { id: 20, item_id: 2 }];
  assert.deepEqual(await items(), committedItems);
  assert.deepEqual(await loans(), committedLoans);
  console.log("deferred: parent created before commit; both stored");

  await db.exec("BEGIN");
  await db.exec("SET CONSTRAINTS loan_item_fk DEFERRED");
  await db.exec("INSERT INTO training_items VALUES (3)");
  await db.exec("INSERT INTO training_loans VALUES (30, 99)");
  assert.deepEqual(await items(), [...committedItems, { id: 3 }]);
  assert.deepEqual(await loans(), [...committedLoans, { id: 30, item_id: 99 }]);
  console.log("inside transaction: orphan and other parent both visible");
  await rejected("COMMIT");
  assert.deepEqual(await items(), committedItems);
  assert.deepEqual(await loans(), committedLoans);
  console.log("commit rejected 23503; BOTH new rows rolled back");

  await db.exec("BEGIN");
  await db.exec("SET CONSTRAINTS loan_item_fk DEFERRED");
  await db.exec("INSERT INTO training_loans VALUES (40, 4)");
  await rejected("SET CONSTRAINTS loan_item_fk IMMEDIATE");
  await db.exec("ROLLBACK");
  assert.deepEqual(await loans(), committedLoans);
  console.log("early check: pending violation rejected 23503");

  // The earlier DEFERRED mode did not change the next transaction's default.
  await db.exec("BEGIN");
  await rejected("INSERT INTO training_loans VALUES (50, 5)");
  await db.exec("ROLLBACK");
  assert.deepEqual(await items(), committedItems);
  assert.deepEqual(await loans(), committedLoans);
  console.log("next transaction immediate; exactly 2 items and 2 loans");

  // Optional independent loan attempt, not a required part of the outer write.
  await db.exec("BEGIN");
  await db.exec("INSERT INTO training_items VALUES (6)");
  await db.exec("SAVEPOINT optional_loan");
  await rejected("INSERT INTO training_loans VALUES (60, 99)");
  await assert.rejects(() =&gt; items(), { code: "25P02" });
  console.log("caught 23503; read still rejected 25P02");
  await db.exec("ROLLBACK TO SAVEPOINT optional_loan");
  await db.exec("RELEASE SAVEPOINT optional_loan");
  const finalItems = [...committedItems, { id: 6 }];
  assert.deepEqual(await items(), finalItems);
  assert.deepEqual(await loans(), committedLoans);
  await db.exec("INSERT INTO training_loans VALUES (61, 6)");
  await db.exec("COMMIT");
  assert.deepEqual(await items(), finalItems);
  assert.deepEqual(await loans(), [...committedLoans, { id: 61, item_id: 6 }]);
  console.log("savepoint recovered; exact items 1,2,6 and loans 10,20,61");
  const finalLoans = [...committedLoans, { id: 61, item_id: 6 }];

  // A mode change WITHIN a savepoint is undone by rollback to that point.
  await db.exec("BEGIN");
  await db.exec("SAVEPOINT timing");
  await db.exec("SET CONSTRAINTS loan_item_fk DEFERRED");
  await db.exec("INSERT INTO training_loans VALUES (70, 70)");
  assert.deepEqual(await loans(), [...finalLoans, { id: 70, item_id: 70 }]);
  await db.exec("ROLLBACK TO SAVEPOINT timing");
  assert.deepEqual(await loans(), finalLoans);
  await rejected("INSERT INTO training_loans VALUES (71, 71)");
  await db.exec("ROLLBACK");
  assert.deepEqual(await items(), finalItems);
  assert.deepEqual(await loans(), finalLoans);
  console.log("rollback to savepoint: orphan undone; immediate mode restored 23503");

  // RELEASE does not perform the outer transaction's deferred check.
  await db.exec("BEGIN");
  await db.exec("SAVEPOINT timing_release");
  await db.exec("SET CONSTRAINTS loan_item_fk DEFERRED");
  await db.exec("INSERT INTO training_loans VALUES (80, 80)");
  await db.exec("RELEASE SAVEPOINT timing_release");
  assert.deepEqual(await loans(), [...finalLoans, { id: 80, item_id: 80 }]);
  await db.exec("INSERT INTO training_items VALUES (81)");
  assert.deepEqual(await items(), [...finalItems, { id: 81 }]);
  console.log("release succeeded; deferred orphan 80 and parent 81 still visible");
  await rejected("COMMIT");
  assert.deepEqual(await items(), finalItems);
  assert.deepEqual(await loans(), finalLoans);
  console.log("outer commit rejected 23503; 80 and 81 absent; original final rows unchanged");
} finally {
  await db.close();
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج التحقق قبل وبعد الالتزام</summary>
      <ol class="list-decimal ps-4 sm:ps-6 space-y-2 leading-7 [overflow-wrap:anywhere]">
        <li>الفحص الفوري: إدخال الاستعارة 20 قبل المعدّة 2 يفشل بالرمز <bdi dir="ltr">23503</bdi>؛ بعد التراجع تبقى السجلات الأصلية فقط.</li>
        <li>الفحص المؤجل: تظهر الاستعارة 20 داخل المعاملة قبل المعدّة 2، ثم تُنشأ المعدّة داخل المعاملة نفسها ويُلتزم بنجاح؛ القراءة اللاحقة تثبت وجود السجلين.</li>
        <li>فشل الالتزام: أدخلنا المعدّة 3 والاستعارة 30 لمعدّة 99 غير الموجودة. ظهرا داخل المعاملة، لكن COMMIT يفشل بالرمز نفسه. اختفى السجلان الجديدان، وليس الاستعارة المخالفة وحدها.</li>
        <li>يمكن إعادة الفحص مبكرًا باستخدام <code dir="ltr">SET CONSTRAINTS ... IMMEDIATE</code>؛ يفشل إذا بقي مرجع غير صالح. وبعد انتهاء المعاملة يعود الوضع الافتراضي الفوري في المعاملة التالية؛ حتى هذه الخطوة لدينا معدّتان واستعارتان بمعرّفات محددة.</li>
          <li>في معاملة جديدة أضفنا المعدّة 6 ثم أنشأنا نقطة حفظ لجزء اختياري مستقل. محاولة الاستعارة 60 للمعدّة 99 ترفض بـ<bdi dir="ltr">23503</bdi>. رغم التقاط الخطأ في JavaScript، حتى استعلام القراءة التالي يفشل بـ<bdi dir="ltr">25P02</bdi> (المعاملة في حالة فشل). بعد <bdi dir="ltr"><code>ROLLBACK TO SAVEPOINT</code></bdi> وrelease، نقرأ بقاء المعدّة 6 وغياب الاستعارة 60. نكتب استعارة مستقلة صالحة 61 للمعدّة 6 ثم نلتزم ونفحص كل المعرّفات: المعدات 1، 2، 6 والاستعارات 10، 20، 61. إذا كانت العملية الفاشلة جزءًا إلزاميًا من قاعدة العمل، يجب تراجع المعاملة كاملة بدل قبول جزء منها.</li>
        <li>عند تغيير القيد إلى مؤجل <strong>داخل</strong> نقطة الحفظ timing، يظهر السجل 70 داخل المعاملة. بعد ROLLBACK TO، يختفي 70 ويعود الوضع الفوري قبل نقطة الحفظ، لذلك إدخال 71 لمعدّة غائبة يفشل مباشرة بـ23503. لا يكفي التحقق من رجوع الصفوف؛ افحص وضع القيد أيضًا.</li>
        <li>في معاملة أخرى نؤجّل القيد داخل timing_release، ثم نضيف استعارة 80 لمعدّة غائبة. RELEASE ينجح ونقرأ 80، ثم نضيف معدّة 81 غير المرتبطة بها. لكن COMMIT الخارجي يرفض بـ23503 ويزيل السجلين 80 و81. نجاح تحرير نقطة الحفظ ليس نجاح الحفظ النهائي؛ لم تُرسل أي إشعارات في المثال.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>فرق المحرك مهم:</strong> التقاط الاستثناء في لغة التطبيق لا يعيد المعاملة لحالة قابلة للكتابة. في تجربة PostgreSQL هذه نحتاج تراجعًا كاملًا أو تراجعًا إلى نقطة حفظ أنشئت قبل الخطأ. <a href="#services-batch-atomicity-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قارن نجاح الالتزام الجزئي في مثال SQLite للدفعة</a>. لا تعمّم سلوك محرك على الآخر، ولا تستخدم نقطة الحفظ لتجاوز قاعدة إلزامية.</p>
    <p class="mt-3 text-sm leading-7">في مشروعك اعرف هل قاعدة العمل تحتاج مرجعًا مؤجلًا حقًا، وسجّل متى يتأكد نجاح المعاملة ومن يتعامل مع الالتزام الفاشل. الطريقة تخص القيود التي تدعم التأجيل؛ لا تنطبق على CHECK أو NOT NULL في PostgreSQL. المختبر يختبر محركًا مضمّنًا باتصال واحد ومعاملات متتالية؛ لا يقيس سلوك الأقفال، التزامن، زمن الالتزام، الحفظ الدائم، تشغيل خدمات خارجية أو نشر PostgreSQL. مراجع: <a href="https://www.postgresql.org/docs/19/sql-set-constraints.html" class="underline">PostgreSQL: توقيت فحص القيود</a> · <a href="https://pglite.dev/docs/about" class="underline">PGlite: المحرك المضمّن</a>. إذا تعذر التجهيز سجّل «لم يُنفّذ».</p>
    <!-- reader-example-return:postgres-deferred-fk-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-outbox-retry-proof">
    <h4 id="services-outbox-retry-proof" class="text-lg font-black">مختبر: الطلب محفوظ، بس كيف نضمن ما يضيع حدث التنبيه أو يتكرر أثره؟</h4>
    <p class="mt-2 leading-7">في المثال السابق تعلمنا أن التنبيه بعد الالتزام لا يرجع الحفظ إلى الوراء. لكن ماذا لو حفظنا الطلب بنجاح وتوقف التنفيذ قبل إرسال التنبيه؟ لو متطلبات مشروعك تقول إن الحدث لازم يبقى قابلًا للتسليم، فكّر في سجل إرسال دائم داخل نفس معاملة حفظ الطلب (<bdi dir="ltr">Transactional Outbox</bdi>). هذا قرار مشروط، مش ضرورة لكل ميزة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>معاملة المصدر</strong><p>حفظ الطلب R1 وحدث E1 مع حالة pending أو تراجع الاثنين. توقف العامل بعد الالتزام لا يحذف الحدث.</p><bdi dir="ltr" class="font-mono">R1 + E1 · sent=0</bdi></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>معاملة المستقبِل</strong><p>يسجل معرّف الحدث والأثر المحلي في معاملة واحدة؛ إعادة E1 لا تضيف أثرًا ثانيًا. المصدر يعلّم الحدث sent بعد نجاح المستقبِل.</p><bdi dir="ltr" class="font-mono">E1 → receipt + effect</bdi></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> لو فشلت معاملة الطلب، هل يبقى حدث؟ لو التزم المستقبِل بالأثر ولم تصل للمصدر علامة النجاح، كم محاولة وكم أثرًا تتوقع بعد إعادة إرسال نفس E1؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>outbox_lab.py</code></bdi> داخل مجلد تدريب منفصل وشغّله بـ <bdi dir="ltr"><code>python outbox_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). ينشئ ملفي SQLite مؤقتين جديدين ويحذفهما عند خروج سياق المجلد المؤقت؛ لا يفتح ملفات مشروعك ولا يرسل تنبيهات حقيقية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · outbox_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر سجل الإرسال المؤجل">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing, contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory

@contextmanager
def transaction(path):
    with closing(sqlite3.connect(path)) as db:
        db.execute("PRAGMA foreign_keys = ON")
        with db:
            yield db

with TemporaryDirectory(prefix="borrowhub-training-") as folder:
    source = Path(folder) / "source.db"
    receiver = Path(folder) / "receiver.db"
    with transaction(source) as db:
        db.execute("CREATE TABLE requests (id TEXT PRIMARY KEY)")
        db.execute("CREATE TABLE outbox (event_id TEXT PRIMARY KEY, "
                   "request_id TEXT NOT NULL REFERENCES requests(id), "
                   "sent INTEGER NOT NULL DEFAULT 0)")
    with transaction(receiver) as db:
        db.execute("CREATE TABLE receipts (event_id TEXT PRIMARY KEY, "
                   "request_id TEXT NOT NULL)")
        db.execute("CREATE TABLE effects (id INTEGER PRIMARY KEY, "
                   "event_id TEXT NOT NULL REFERENCES receipts(event_id), "
                   "request_id TEXT NOT NULL)")

    def save(request_id, event_id, fail=False):
        with transaction(source) as db:
            db.execute("INSERT INTO requests VALUES (?)", (request_id,))
            db.execute("INSERT INTO outbox(event_id,request_id) VALUES (?,?)",
                       (event_id, request_id))
            if fail:
                raise RuntimeError("synthetic rollback")

    def snapshot():
        # Reopen both files for readback instead of using in-memory lists.
        with transaction(source) as db:
            requests = db.execute("SELECT id FROM requests ORDER BY id").fetchall()
            events = db.execute("SELECT event_id,request_id,sent FROM outbox "
                                "ORDER BY event_id").fetchall()
        with transaction(receiver) as db:
            receipts = db.execute("SELECT event_id,request_id FROM receipts "
                                  "ORDER BY event_id").fetchall()
            effects = db.execute("SELECT event_id,request_id FROM effects "
                                 "ORDER BY id").fetchall()
        return requests, events, receipts, effects

    attempts = []
    def deliver_one(mark_sent):
        with transaction(source) as db:
            event = db.execute("SELECT event_id,request_id FROM outbox "
                               "WHERE sent=0 ORDER BY event_id LIMIT 1").fetchone()
        if event is None:
            return False
        attempts.append(event)
        with transaction(receiver) as db:
            inserted = db.execute("INSERT INTO receipts VALUES (?,?) "
                                  "ON CONFLICT(event_id) DO NOTHING", event).rowcount
            if inserted:
                db.execute("INSERT INTO effects(event_id,request_id) VALUES (?,?)", event)
            assert db.execute("SELECT event_id,request_id FROM receipts "
                              "WHERE event_id=?", (event[0],)).fetchone() == event
        # Simulate stopping here, after receiver commit and before source ack.
        if mark_sent:
            with transaction(source) as db:
                db.execute("UPDATE outbox SET sent=1 WHERE event_id=?", (event[0],))
        return True

    try:
        save("R-bad", "E-bad", fail=True)
    except RuntimeError as error:
        assert str(error) == "synthetic rollback"
    else:
        raise AssertionError("Expected rollback")
    assert snapshot() == ([], [], [], [])
    print("rollback: no request or event")

    save("R1", "E1")
    expected = [("E1", "R1")]
    assert snapshot() == ([("R1",)], [("E1", "R1", 0)], [], [])
    print("committed, before delivery: pending E1")

    delivered = deliver_one(mark_sent=False)
    assert delivered
    assert snapshot() == ([("R1",)], [("E1", "R1", 0)], expected, expected)
    print("receiver committed, source still pending: one effect")

    delivered = deliver_one(mark_sent=True)
    assert delivered
    assert snapshot() == ([("R1",)], [("E1", "R1", 1)], expected, expected)
    assert attempts == expected * 2
    print("retry: two attempts, one effect, source sent")

    delivered = deliver_one(mark_sent=True)
    assert not delivered
    assert attempts == expected * 2
    print("next scan: no pending event")

print("Synthetic sequential SQLite only; network and OS crash NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج كل مرحلة بعد إعادة فتح الملفات</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7 list-none">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>فشل الحفظ:</strong> لا طلب ولا حدث معلق، ولا إيصال أو أثر في قاعدة المستقبِل.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تم الالتزام ولم يبدأ إرسال:</strong> R1 وE1 محفوظان، وE1 معلق. لا يوجد أثر عند المستقبِل بعد.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>توقف تمثيلي بعد التزام المستقبِل:</strong> E1 ما زال معلقًا عند المصدر، لكن المستقبِل عنده إيصال وأثر واحد. ما بنقدر نحكم من pending وحدها أنه لم يصل.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>إعادة محاولة بنفس E1:</strong> محاولتان، إيصال واحد، أثر واحد. الآن يُعلّم المصدر الحدث sent؛ الفحص التالي لا يرسل حدثًا. لا ننشئ طلبًا أو معرّف حدث جديدًا لمجرد فقد تأكيد التسليم.</li>
      </ol>
      <p class="mt-3 leading-7">رصدنا العودة لنفس الصفوف في ملفين محليين بعد إغلاق الاتصالات. قارن لو غيّرت <bdi dir="ltr"><code>if inserted:</code></bdi> إلى <bdi dir="ltr"><code>if True:</code></bdi> في نسخة تدريبية؛ نتوقع أن يكتشف التأكيد تسجيل أثر ثانٍ في المستقبِل.</p>
    </details>
    <p class="mt-3 leading-7"><strong>حدود الدليل:</strong> تنفيذ متسلسل محلي ببيانات تمثيلية، توقف منطقي بين خطوتين وليس انهيار عملية OS مُنفّذًا. لا شبكة أو وسيط رسائل أو عاملان متزامنان أو بريد حقيقي. إزالة التكرار هنا تخص أثر SQLite الملتزم مع إيصال الحدث فقط؛ لا تَعِد بتسليم خارجي exactly-once. في مشروعك وثّق المعرّف الثابت، تخزين الحالة، سياسة إعادة المحاولة والتعامل مع الفشل النهائي، وكيف تتحقق من أثر المستقبِل. سجّل الأدلة في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi> وفحصها في الاختبارات، أو «لم يُنفّذ» إذا لم تجرب.</p>
    <a href="#services-on-commit-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لمثال فشل التنبيه بعد الالتزام</a>
    <!-- reader-example-return:services-outbox-retry-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="postgres-revision-upsert-proof">
    <h4 id="postgres-revision-upsert-proof" class="text-lg font-black">مختبر PostgreSQL: وصل تحديث قديم بعد الجديد، هل UPSERT يحمي الحالة؟</h4>
    <p class="mt-2 leading-7">تخيّل مصدرًا تدريبيًا موثوقًا ينشر لقطة كاملة لكمية معدّة مع رقم إصدار متزايد لكل زوج (الفريق، المعدّة). اللقطة ليست زيادة أو خصمًا للكمية. عند وصول إصدار قديم بعد إصدار أحدث، <bdi dir="ltr"><code>INSERT ... ON CONFLICT ... DO UPDATE</code></bdi> بلا شرط قد يستبدل الحالة الحديثة رغم نجاح SQL. نريد فقط تطبيق إصدار أعلى، وإصدار مساوي بنفس القيمة إعادة مقبولة بلا كتابة، ومساوٍ بقيمة مختلفة تعارض يحتاج مراجعة. هذه سياسة اصطناعية لسجل اللقطات، لا سياسة كل حجز أو مخزون، ولا يعتمد ترتيب الإصدار على وقت وصوله.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>الحالة الأصلية</strong><p class="mt-1 text-sm leading-7">الفريق A: إصدار 3 وكمية 4. الفريق B لنفس المعدّة: إصدار 8 وكمية 9. لو وصل A بإصدار 2 وكمية 99، هل يبقى المخزون 4؟</p><bdi dir="ltr" class="font-mono">A · v3 · 4 / B · v8 · 9</bdi></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>شرط استبدال اللقطة</strong><p class="mt-1 text-sm leading-7">قارن الإصدار المخزّن بالجديد داخل جملة الكتابة نفسها. صف واحد من RETURNING يعني أن الجملة أدخلت أو حدّثت صفًا في هذه العينة؛ صفر صف لا يعني أن السجل غير موجود.</p><bdi dir="ltr" class="font-mono [overflow-wrap:anywhere]">stored.rev &lt; EXCLUDED.rev</bdi></div>
    </div>
    <p class="mt-2 leading-7">في مجلد تدريب منفصل مع Node.js 24 وnpm، نفّذ <code dir="ltr">npm init -y</code> ثم <code dir="ltr">npm install --save-exact @electric-sql/pglite@0.6.4</code> (يحتاج إنترنت للتثبيت الأول). انسخ إلى <bdi dir="ltr"><code>postgres_revision_upsert_lab.mjs</code></bdi> وشغّل <code dir="ltr">node postgres_revision_upsert_lab.mjs</code>. المحرك PostgreSQL مضمّن في الذاكرة، جدولان اصطناعيان لنفس المدخلات ثم جدول مقارنة مستقل للدفعة. لا اتصال بقاعدة مشروعك. نقرأ كل محاولة بعد تنفيذها على الاتصال نفسه بالتسلسل، دون كاتب آخر.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_revision_upsert_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تحديث اللقطة حسب الإصدار">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const original = [
  { team: "A", item: "Camera", rev: 3, available: 4 },
  { team: "B", item: "Camera", rev: 8, available: 9 },
];
const record = (team, rev, available) =&gt; ({ team, item: "Camera", rev, available });
const params = row =&gt; [row.team, row.item, row.rev, row.available];
const current = async row =&gt; (await db.query(
  "SELECT team,item,rev,available FROM snapshots WHERE team=$1 AND item=$2",
  [row.team, row.item]
)).rows;

async function apply(row) {
  const { rows } = await db.query(
    "INSERT INTO snapshots VALUES ($1,$2,$3,$4) " +
    "ON CONFLICT(team,item) DO UPDATE SET " +
    "rev=EXCLUDED.rev, available=EXCLUDED.available " +
    "WHERE snapshots.rev &lt; EXCLUDED.rev " +
    "RETURNING team,item,rev,available", params(row)
  );
  // In this sequential fixture, no other writer runs between these queries.
  return classify(row, rows, await current(row));
}

function classify(row, rows, read) {
  if (read.length !== 1 || rows.length &gt; 1) {
    return { status: "UNCONFIRMED", returned: rows, current: read };
  }
  const stored = read[0];
  let status = "UNCONFIRMED";
  if (rows.length === 1) {
    assert.deepEqual(rows, [row]);
    assert.deepEqual(stored, row);
    status = "APPLIED";
  } else if (stored.rev &gt; row.rev) {
    status = "STALE";
  } else if (stored.rev === row.rev) {
    status = stored.available === row.available ? "REPLAY" : "CONFLICT";
  }
  return { status, returned: rows, current: read };
}

try {
  await db.exec(
    "CREATE TABLE snapshots (team TEXT, item TEXT, " +
    "rev INTEGER NOT NULL CHECK (rev &gt; 0), " +
    "available INTEGER NOT NULL CHECK (available &gt;= 0), PRIMARY KEY(team,item));" +
    "CREATE TABLE naive (LIKE snapshots INCLUDING ALL);" +
    "INSERT INTO snapshots VALUES ('A','Camera',3,4),('B','Camera',8,9);" +
    "INSERT INTO naive SELECT * FROM snapshots;"
  );
  const late = record("A", 2, 99);
  const naive = await db.query(
    "INSERT INTO naive VALUES ($1,$2,$3,$4) " +
    "ON CONFLICT(team,item) DO UPDATE SET rev=EXCLUDED.rev,available=EXCLUDED.available " +
    "RETURNING team,item,rev,available", params(late)
  );
  assert.deepEqual(naive.rows, [late]);
  assert.deepEqual((await db.query("SELECT * FROM naive ORDER BY team")).rows,
    [late, original[1]]);
  console.log("unconditional: A changed from rev 3 to stale rev 2");

  const a4 = record("A", 4, 0), b9 = record("B", 9, 6), c1 = record("C", 1, 2);
  const cases = [
    [late, "STALE", original[0]],
    [a4, "APPLIED", a4],
    [a4, "REPLAY", a4],
    [record("A", 4, 7), "CONFLICT", a4],
    [record("A", 1, 8), "STALE", a4],
    [b9, "APPLIED", b9],
    [c1, "APPLIED", c1],
  ];
  for (const [row, status, stored] of cases) {
    const result = await apply(row);
    assert.deepEqual(result, {
      status, returned: status === "APPLIED" ? [row] : [], current: [stored]
    });
    console.log(row.team, row.rev, row.available, status,
      "returned=" + result.returned.length, "stored=" + stored.rev + "/" + stored.available);
  }
  await assert.rejects(() =&gt; apply(record("A", 5, -1)), { code: "23514" });
  assert.deepEqual((await db.query("SELECT * FROM snapshots ORDER BY team")).rows,
    [a4, b9, c1]);
  console.log("invalid quantity rejected 23514; exact final rows A,B,C");

  // Independent batch table, starting from the verified three rows.
  await db.exec("CREATE TABLE batch (LIKE snapshots INCLUDING ALL);" +
    "INSERT INTO batch SELECT * FROM snapshots;");
  const d1 = record("D", 1, 2), a5 = record("A", 5, 3), a6 = record("A", 6, 5);
  async function bulk(batch) {
    const values = batch.map((_, i) =&gt; "(" +
      [1, 2, 3, 4].map(n =&gt; "$" + (i * 4 + n)).join(",") + ")").join(",");
    return (await db.query(
      "INSERT INTO batch VALUES " + values +
      " ON CONFLICT(team,item) DO UPDATE SET " +
      "rev=EXCLUDED.rev, available=EXCLUDED.available " +
      "WHERE batch.rev &lt; EXCLUDED.rev " +
      "RETURNING team,item,rev,available", batch.flatMap(params)
    )).rows;
  }
  const beforeBatch = [a4, b9, c1];
  for (const candidates of [[d1, a5, a6], [d1, a6, a5]]) {
    await assert.rejects(() =&gt; bulk(candidates), { code: "21000" });
    assert.deepEqual((await db.query("SELECT * FROM batch ORDER BY team")).rows,
      beforeBatch);
    console.log("duplicate A " + candidates[1].rev + "/" + candidates[2].rev +
      " rejected 21000; A,B,C unchanged; D absent");
  }
  // This is a chosen, independently checked two-key fixture, not
  // a general deduplication policy for input batches.
  const accepted = await bulk([d1, a6]);
  assert.deepEqual(accepted.sort((a,b) =&gt; a.team.localeCompare(b.team)), [a6,d1]);
  assert.deepEqual((await db.query("SELECT * FROM batch ORDER BY team")).rows,
    [a6,b9,c1,d1]);
  assert.deepEqual((await db.query("SELECT * FROM snapshots ORDER BY team")).rows,
    beforeBatch);
  console.log("one row per key applied A=6/5,D=1/2; original unchanged");

  // Different keys: one SQL statement can complete while only one row applies.
  const d2 = record("D", 2, 0);
  const mixed = [record("A", 5, 99), b9, record("C", 1, 7), d2];
  const mixedReturned = await bulk(mixed);
  const after = (await db.query("SELECT * FROM batch ORDER BY team")).rows;
  assert.deepEqual(mixedReturned, [d2]);
  assert.deepEqual(after, [a6,b9,c1,d2]);
  const sameKey = (left, right) =&gt; left.team === right.team &amp;&amp; left.item === right.item;
  const outcomes = mixed.map(row =&gt; classify(
    row, mixedReturned.filter(candidate =&gt; sameKey(candidate, row)),
    after.filter(candidate =&gt; sameKey(candidate, row))
  ));
  assert.deepEqual(outcomes.map(outcome =&gt; outcome.status),
    ["STALE", "REPLAY", "CONFLICT", "APPLIED"]);
  assert.deepEqual(outcomes.map(outcome =&gt; outcome.returned.length), [0,0,0,1]);
  assert.deepEqual(outcomes.map(outcome =&gt; outcome.current), [[a6],[b9],[c1],[d2]]);
  assert.deepEqual((await db.query("SELECT * FROM snapshots ORDER BY team")).rows, beforeBatch);
  console.log("mixed: 4 distinct keys, SQL completed, RETURNING only D=2/0");
  console.log("A STALE; B REPLAY; C CONFLICT; D APPLIED; exact readback verified");
  console.log("sequential PGlite memory fixture; concurrency and API NOT RUN");
} finally {
  await db.close();
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة لكل محاولة</summary>
      <ol class="list-decimal space-y-2 ps-5 leading-7">
        <li>الكتابة بلا شرط في الجدول المقارن ترجع A بإصدار 2 وكمية 99: نجاح الأمر أعاد الحالة إلى لقطة أقدم. الفريق B لم يتغير.</li>
        <li>في الجدول الصحيح، وصول A بإصدار 2 لا يرجع صفًا من RETURNING، لكن القراءة المقيّدة بالفريق والمعدّة تؤكد أن A موجود بإصدار 3 وكمية 4: <bdi dir="ltr">STALE</bdi>. ثم وصول إصدار 4 وكمية صفر يرجع صفًا ويثبت القيمة صفرًا، لا مجهولًا: <bdi dir="ltr">APPLIED</bdi>.</li>
        <li>إعادة A بإصدار 4 وكمية صفر ثم إصدار 4 بكمية 7 ثم إصدار 1 بكمية 8: الثلاث ترجع صفر صف من RETURNING، لكن الحالات مختلفة <bdi dir="ltr">REPLAY / CONFLICT / STALE</bdi>، وتبقى A عند 4/0. لا تكفي نتيجة الكتابة وحدها؛ نقرأ الحالة والقيم.</li>
        <li>B بإصدار 9 وكمية 6 يُحدَّث مستقلًا، وC بنفس اسم المعدّة وإصدار 1 وكمية 2 يُنشأ. المحاولة A بإصدار 5 وكمية سالبة ترفض بقيد <bdi dir="ltr">23514</bdi>، لا نبتلع الاستثناء باعتباره إعادة آمنة. القراءة النهائية A=4/0، B=9/6، C=1/2؛ افحص الثلاث قيم والمعرّفات.</li>
        <li>دفعة مستقلة تبدأ من الصفوف الثلاثة. نفس جملة INSERT تحمل D الجديد ثم A بإصدار 5 وA بإصدار 6. يرفض المحرك الجملة برمز <bdi dir="ltr">21000</bdi> حتى عند عكس ترتيب إصداري A؛ القراءة تؤكد A وB وC بلا تغيير وD غائب. لا تتوقع اختيار آخر صف تلقائيًا ولا نجاح D منفردًا. في حالة ضابطة اختير فيها A بإصدار 6 فقط وD، أُعيد الصفان الفعليان وتطابقت القراءة؛ الجدول الأصلي بقي ثابتًا.</li>
        <li>في دفعة بأربعة مفاتيح مختلفة، أرسلنا A بإصدار 5 بعد 6، وB بنفس الإصدار والقيمة، وC بنفس الإصدار لكن كمية 7 بدل 2، وD بإصدار 2 وكمية صفر. الجملة نجحت، لكن RETURNING أعاد D فقط. ربطنا الصفوف بالزوج (الفريق، المعدّة) ثم قرأنا الحالة لكل مرشح: A قديم، وB إعادة مطابقة، وC تعارض، وD مطبّق. لا تعتبر نجاح الجملة أن كل أربعة صفوف طُبّقت، ولا تعامل الثلاثة الغائبة عن RETURNING جميعًا كفشل أو إعادة. الجدول الأصلي بقي ثابتًا.</li>
      </ol>
      <p class="mt-2 leading-7">في نسخة تدريبية جرّب استبدال شرط &lt; بـ &lt;=، أو إزالة شرط الإصدار، أو اعتبار نفس الإصدار إعادة مقبولة دائمًا. ستفشل فحوص النتائج. أعد النسخة الأصلية بعد كل تعديل. الشرط يقارن إصدار مصدر معروف وليس عدد المحاولات، ويفترض لقطة كاملة لا عملية خصم. قبل كتابة دفعة حقيقية حدّد تكرار المفتاح المركب وسياسة مراجعة اللقطات. لا تختزل بيانات متعارضة باختيار آخر صف أو أعلى إصدار بلا التحقق من هوية المصدر وصحة اللقطة؛ المثال الضابط ليس خوارزمية إزالة تكرار.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> وثّق هوية المصدر وكيف يتحقق من الإصدار ونطاق المفتاح ومعنى البيانات المرسلة، وسياسة تضارب نفس الإصدار، ثم سجّل الرد والقراءة الدقيقة في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi>. إذا فشلت القراءة أو تعذر ربط الصف بالمحاولة فلا تدّعِ غياب السجل ولا تعاود الكتابة بلا سياسة موثقة. بين RETURNING والقراءة في نظام متزامن قد يتغير السجل؛ لا تنقل تصنيف المختبر حرفيًا إلى الإنتاج. هذه عينة اتصال واحد وبيانات في الذاكرة؛ لا HTTP أو تفويض أو تزامن أو حفظ دائم أو خادم PostgreSQL خارجي. لم نفحص إضافة قيد لبيانات حقيقية. إذا تعذر التشغيل سجّل «لم يُنفّذ». <a href="#services-seed-conflict-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قارن مع سياسة تجهيز صف ثابت في SQLite</a>.</p>
    <!-- reader-example-return:postgres-revision-upsert-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="postgres-update-join-proof">
    <h4 id="postgres-update-join-proof" class="text-lg font-black">مختبر PostgreSQL: هل UPDATE FROM يثبت أن لكل معدّة صف مصدر واحدًا؟</h4>
    <p class="mt-2 leading-7">في BorrowHub التدريبي نريد استبدال كميات قائمة معدات بلقطة كاملة من مصدر واحد. العقد هنا: صف واحد لكل معدّة موجودة، لا معرّف زائد أو ناقص، والكمية الصفرية قيمة مقصودة. ماذا لو وصل A مرتين؟ جملة <bdi dir="ltr"><code>UPDATE ... FROM</code></bdi> قد تنجح باستخدام صف مطابق واحد لكل صف هدف رغم تعدد المطابقات. لا تعِد المتعلم باختيار صف معين عند غموض الربط.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>الهدف الحالي</strong><pre dir="ltr" class="mt-2 whitespace-pre-wrap text-sm">A=5
B=9
C=3</pre></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>اللقطة المخالفة</strong><pre dir="ltr" class="mt-2 whitespace-pre-wrap text-sm">A=2
A=7
B=4
X=8</pre></div>
    </div>
    <p class="mt-2 leading-7">في مجلد تدريب مستقل مع Node.js 24 وnpm، نفّذ <code dir="ltr">npm init -y</code> ثم <code dir="ltr">npm install --save-exact @electric-sql/pglite@0.6.4</code> (إنترنت للتثبيت الأول). انسخ إلى <bdi dir="ltr"><code>postgres_update_join_lab.mjs</code></bdi> وشغّل <code dir="ltr">node postgres_update_join_lab.mjs</code>. المثال ينشئ الجدولين من الصفر بمحرك PostgreSQL مضمّن في الذاكرة واتصال واحد، لا قاعدة مشروعك. التحقق من القيود العددية هنا على جدول التدريب؛ لا يستورد ملفًا خارجيًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_update_join_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر هوية دفعة UPDATE FROM">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const original = [
  { id: "A", qty: 5 }, { id: "B", qty: 9 }, { id: "C", qty: 3 },
];
const read = async () =&gt; (await db.query(
  "SELECT id, qty FROM inventory ORDER BY id"
)).rows;
const ordered = rows =&gt; [...rows].sort((a,b) =&gt; a.id.localeCompare(b.id));
const update = async () =&gt; ordered((await db.query(
  "UPDATE inventory i SET qty=s.qty FROM stage s " +
  "WHERE i.id=s.id RETURNING i.id,i.qty"
)).rows);

async function loadStage(rows) {
  await db.exec("DELETE FROM stage");
  for (const [id, qty] of rows) {
    await db.query("INSERT INTO stage VALUES ($1,$2)", [id,qty]);
  }
}

// Fixed full-snapshot contract: exactly one source row per target.
async function problems() {
  const duplicates = (await db.query(
    "SELECT id FROM stage GROUP BY id HAVING count(*) &gt; 1 ORDER BY id"
  )).rows.map(row =&gt; row.id);
  const missing = (await db.query(
    "SELECT i.id FROM inventory i WHERE NOT EXISTS " +
    "(SELECT 1 FROM stage s WHERE s.id=i.id) ORDER BY i.id"
  )).rows.map(row =&gt; row.id);
  const extra = (await db.query(
    "SELECT DISTINCT s.id FROM stage s WHERE NOT EXISTS " +
    "(SELECT 1 FROM inventory i WHERE i.id=s.id) ORDER BY s.id"
  )).rows.map(row =&gt; row.id);
  return { duplicates, missing, extra };
}

async function applyFullSnapshot() {
  const issues = await problems();
  if (Object.values(issues).some(ids =&gt; ids.length)) {
    return { status: "REJECTED", issues, rows: [] };
  }
  return { status: "APPLIED", issues, rows: await update() };
}

try {
  await db.exec(
    "CREATE TABLE inventory(id text PRIMARY KEY, qty int NOT NULL CHECK(qty&gt;=0));" +
    "CREATE TEMP TABLE stage(id text NOT NULL, qty int NOT NULL CHECK(qty&gt;=0));" +
    "INSERT INTO inventory VALUES ('A',5),('B',9),('C',3)"
  );
  await loadStage([["A",2],["A",7],["B",4],["X",8]]);
  await db.exec("BEGIN");
  const naive = await update();
  assert.deepEqual(naive.map(row =&gt; row.id), ["A","B"]);
  assert.ok([2,7].includes(naive[0].qty));
  assert.deepEqual(naive[1], { id:"B", qty:4 });
  assert.deepEqual(await read(), [...naive, { id:"C", qty:3 }]);
  await db.exec("ROLLBACK");
  assert.deepEqual(await read(), original);
  console.log("UPDATE FROM: A matched twice, B once, C unchanged, X ignored; rollback");

  await assert.rejects(() =&gt; db.query(
    "UPDATE inventory i SET qty=(SELECT s.qty FROM stage s WHERE s.id=i.id) " +
    "WHERE EXISTS (SELECT 1 FROM stage s WHERE s.id=i.id)"
  ), { code: "21000" });
  assert.deepEqual(await read(), original);
  console.log("scalar subquery: 21000; all original rows intact");

  const invalid = await applyFullSnapshot();
  assert.deepEqual(invalid, {
    status:"REJECTED", issues:{duplicates:["A"],missing:["C"],extra:["X"]}, rows:[],
  });
  assert.deepEqual(await read(), original);
  await loadStage([["A",2],["A",2],["B",4],["C",1]]);
  const equalDuplicate = await applyFullSnapshot();
  assert.deepEqual(equalDuplicate, {
    status:"REJECTED", issues:{duplicates:["A"],missing:[],extra:[]}, rows:[],
  });
  assert.deepEqual(await read(), original);
  console.log("preflight: duplicate A, missing C, extra X; equal duplicate also rejected");

  await loadStage([["C",1],["A",0],["B",7]]);
  const expected = [{id:"A",qty:0},{id:"B",qty:7},{id:"C",qty:1}];
  const valid = await applyFullSnapshot();
  assert.deepEqual(valid, {
    status:"APPLIED", issues:{duplicates:[],missing:[],extra:[]}, rows:expected,
  });
  assert.deepEqual(await read(), expected);
  console.log("valid full snapshot: A=0 B=7 C=1; exact RETURNING and readback");
} finally {
  await db.close();
}
console.log("PGlite memory fixture only; concurrent writers and project database NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة الربط والتحقق قبل الكتابة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>نجاح SQL ليس قبولًا:</strong> UPDATE FROM يعيد A وB، وA تأخذ 2 أو 7 دون عقد يحدد الفائز؛ B=4 وC تبقى 3 وX لا تُحدّث شيئًا. نقرأ الحالة ثم نتراجع عن كتابة التشخيص التدريبية. لا نعتبر اختيار A ثابتًا بين الخطط والإصدارات.</li>
        <li><strong>استعلام يرجع قيمة واحدة:</strong> المحاولة باستخدام scalar subquery تفشل بالرمز 21000 عند مطابقتين لـ A؛ نقرأ الصفوف الأصلية كلها بعد فشل الجملة. هذا لا يكشف غياب C أو زيادة X بحد ذاته.</li>
        <li><strong>عقد اللقطة الكاملة:</strong> قبل UPDATE نكشف تكرار A وغياب C وزيادة X، ونرفض كل الدفعة بلا تحديث. وحتى إن تساوت كميتا A نرفض التكرار. لقطة سليمة بترتيب مختلف C ثم A ثم B تعطي A=0 وB=7 وC=1، ونطابق RETURNING وقراءة كل الصفوف مع المرجع المستقل.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك حدّد هل المصدر لقطة كاملة أو دفعة جزئية أو أحداث مستقلة؛ لا تطبّق رفض الغياب آليًا على كل تحديث جزئي. تحقق من المعرّفات والنطاق والقيم، ونفّذ حدًا مناسبًا يمنع تغيّر مجموعة الهدف أو المصدر بين التحقق والكتابة. العينة متسلسلة على اتصال واحد: لا إثبات قفل أو معالجة التنافس أو أداء أو ترحيل أو قاعدة إنتاج. راجع <a href="#postgres-revision-upsert-proof" class="inline-flex min-h-[44px] items-center font-bold underline">عقد ترتيب إصدارات اللقطات</a>؛ تحقق الهوية لا يثبت الحداثة.</p>
    <!-- reader-example-return:postgres-update-join-proof -->
  </section>


  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="postgres-conflict-mapping-proof">
    <h4 id="postgres-conflict-mapping-proof" class="text-lg font-black">مختبر PostgreSQL: أي تعارض يتحوّل إلى رد الخدمة؟</h4>
    <p class="mt-2 leading-7">نكمل <a href="/learn/relational-erd-design#erd-postgres-overlap-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قيدي تعارض المشرف والمحطة</a> بعينة مصغّرة تركز على حد المعاملة وتصنيف الخطأ. هنا موعد A1 واحد مؤكد، وبيانات ملغاة خارج العينة. حسب عقد المثال فقط، تعارض مورد من القيود المحددة يرجع كائن رد <bdi dir="ltr"><code>409 / resource_unavailable</code></bdi> من دون كشف موعد آخر. نبدأ بعد التفويض المفترض؛ لا يوجد حساب أو فحص صلاحية في المختبر.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>مسار الرفض</strong><p class="mt-1 text-sm leading-7">داخل المعاملة نكتب علامة حدث اصطناعية ثم نحاول إنشاء الموعد. لو رفض القيد الموعد، هل بقيت علامة الحدث؟ افحص الصفوف بعد التراجع، لا وجود رقم 409 وحده.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>تصنيف أدق من رمز SQL</strong><p class="mt-1 text-sm leading-7">نميّز رمز الخطأ والمخطط والجدول واسم القيد المتوقع. خطأ داخل مخطط آخر قد يحمل الرمز واسم القيد نفسيهما. لا تحوّل جميع أخطاء التخزين إلى «المورد غير متاح».</p></div>
    </div>
    <p class="mt-2 leading-7">في مجلد تدريب مستقل مع Node.js 24 وnpm، جهّز <bdi dir="ltr"><code>npm init -y</code></bdi> و<bdi dir="ltr"><code>npm install --save-exact @electric-sql/pglite@0.6.4</code></bdi> (التثبيت الأول يحتاج إنترنت). انسخ إلى <bdi dir="ltr"><code>postgres_conflict_mapping_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node postgres_conflict_mapping_lab.mjs</code></bdi>. كل الجداول في الذاكرة؛ لا اتصال بقاعدة مشروعك. جدول events علامة داخلية للتراجع فقط، ليس طابور إشعار أو خدمة إرسال. اختيار SQL الآخر في الكود ثابت لحقن حالة تدريبية، وليس نصًا من طلب المستخدم.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_conflict_mapping_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تصنيف تعارض الخدمة">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";

const db = new PGlite("memory://", { extensions: { btree_gist } });
const base = ["A1", 1, 1, 540, 570];
const insert = "INSERT INTO public.appointments VALUES ($1,$2,$3,$4,$5)";
const otherInsert = "INSERT INTO other.appointments VALUES ($1,$2,$3,$4,$5)";
const appointmentRows = async () =&gt; (await db.query(
  "SELECT id, reviewer, bench, start_min, end_min FROM public.appointments ORDER BY id"
)).rows;
const auditRows = async () =&gt; (await db.query(
  "SELECT appointment_id FROM public.events ORDER BY appointment_id"
)).rows;
const asRow = ([id, reviewer, bench, start_min, end_min]) =&gt;
  ({ id, reviewer, bench, start_min, end_min });

function expectedConflict(error) {
  if (error.code === "23P01" &amp;&amp;
      error.schema === "public" &amp;&amp; error.table === "appointments" &amp;&amp;
      ["reviewer_overlap", "bench_overlap"].includes(error.constraint)) {
    return { status: 409, body: { error: "resource_unavailable" } };
  }
  throw error; // Not the agreed resource conflict; let the error boundary handle it.
}

async function reserve(row, insertion = insert) {
  try {
    await db.transaction(async tx =&gt; {
      await tx.query("INSERT INTO public.events VALUES ($1)", [row[0]]);
      await tx.query(insertion, row);
    });
    return { status: 201, body: { id: row[0] } };
  } catch (error) {
    // The whole transaction has rolled back before mapping the error.
    return expectedConflict(error);
  }
}

try {
  await db.exec(\`
    CREATE EXTENSION btree_gist;
    CREATE TABLE public.appointments (
      id text PRIMARY KEY, reviewer int NOT NULL, bench int NOT NULL,
      start_min int NOT NULL, end_min int NOT NULL,
      CONSTRAINT positive_duration CHECK (start_min &lt; end_min),
      CONSTRAINT reviewer_overlap EXCLUDE USING gist
        (reviewer WITH =, int4range(start_min, end_min, '[)') WITH &amp;&amp;),
      CONSTRAINT bench_overlap EXCLUDE USING gist
        (bench WITH =, int4range(start_min, end_min, '[)') WITH &amp;&amp;)
    );
    CREATE TABLE public.events (appointment_id text NOT NULL);
    CREATE SCHEMA other;
    CREATE TABLE other.appointments (
      id text PRIMARY KEY, reviewer int NOT NULL, bench int NOT NULL,
      start_min int NOT NULL, end_min int NOT NULL,
      CONSTRAINT reviewer_overlap EXCLUDE USING gist
        (reviewer WITH =, int4range(start_min, end_min, '[)') WITH &amp;&amp;)
    );
    INSERT INTO public.appointments VALUES ('A1',1,1,540,570);
    INSERT INTO other.appointments VALUES ('A1',1,1,540,570);
  \`);
  const expected = { status: 409, body: { error: "resource_unavailable" } };
  for (const row of [["C1",1,2,550,560],["C2",2,1,550,560]]) {
    assert.deepEqual(await reserve(row), expected);
    assert.deepEqual(await appointmentRows(), [asRow(base)]);
    assert.deepEqual(await auditRows(), []);
    console.log(row[0], "409; no appointment or event");
  }
  for (const [row, code, insertion] of [
    [["A1",2,2,550,560], "23505", insert],
    [["C7",2,2,570,570], "23514", insert],
    [["X",1,2,550,560], "23P01", otherInsert],
  ]) {
    await assert.rejects(() =&gt; reserve(row, insertion), error =&gt; {
      assert.equal(error.code, code);
      if (insertion === otherInsert) {
        assert.equal(error.schema, "other");
        assert.equal(error.table, "appointments");
        assert.equal(error.constraint, "reviewer_overlap");
      }
      return true;
    });
    assert.deepEqual(await appointmentRows(), [asRow(base)]);
    assert.deepEqual(await auditRows(), []);
    console.log(row[0], code, "not mapped to resource conflict");
  }
  const c4 = ["C4",2,2,550,560];
  assert.deepEqual(await reserve(c4), { status: 201, body: { id: "C4" } });
  assert.deepEqual(await appointmentRows(), [asRow(base), asRow(c4)]);
  assert.deepEqual(await auditRows(), [{ appointment_id: "C4" }]);
  assert.deepEqual((await db.query(
    "SELECT * FROM other.appointments ORDER BY id"
  )).rows, [asRow(base)]);
  console.log("C4 201; exact appointment and event");
  console.log("local PGlite + response objects only; HTTP and concurrency NOT RUN");
} finally {
  await db.close();
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج رفض الموعد والتراجع</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>C1 مشرف مشغول وC2 محطة مشغولة: القيدان المحددان يسببان تراجع المعاملة. كائن الرد 409 ثابت بلا معلومات عن الحجز الآخر، والقراءة بعد كل محاولة تثبت بقاء A1 وحده بلا علامة حدث.</li>
        <li>المعرّف المكرر يسبب <bdi dir="ltr">23505</bdi> والمدة الصفرية <bdi dir="ltr">23514</bdi>. لا نعيد 409 الخاص بالمورد لهذين الخطأين. في مشروعك قد تكون لهما استجابة أخرى محددة بالعقد؛ لم ننشئها هنا.</li>
        <li>حالة X من مخطط other تحمل <bdi dir="ltr">23P01 / reviewer_overlap</bdi> واسم الجدول نفسه. لكن المخطط مختلف، فيُرفع الخطأ إلى حد معالجة الأخطاء بدل رد تعارض المورد. القراءة من المخطط الآخر تثبت بقاء صفه الاصطناعي.</li>
        <li>C4 بموارد مختلفة: الرد المقترح 201 بعد اكتمال المعاملة. القراءة تثبت الموعد C4 بكل قيمه وعلامة حدث واحدة له. لا نستنتج من كائن الرد وحده أن طلب HTTP وصل.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>حد الدليل:</strong> الحقول البنيوية في استثناء هذا الموصل متحققة في هذه العينة المثبتة؛ افحص ما يوفره موصل مشروعك بدل تحليل نص رسالة الخطأ. تُلتقط مخالفة القيد خارج حد المعاملة المكتملة بالتراجع. لا تُرجع الخطأ الخام للعميل؛ الأخطاء غير القابلة للتصنيف تحتاج حد معالجة آمنًا، غير منفّذ في المثال. هذا نموذج كائنات رد محلي، لا HTTP أو مصادقة أو صلاحيات أو تزامن أو ترحيل PostgreSQL خارجي. وثّق حالة الرفض الصحيحة وحالة خطأ آخر والقراءة المستقلة في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi>، وإذا تعذّر الفحص اكتب «لم يُنفّذ».</p>
    <p class="mt-2"><a href="/learn/production/15#qa-proof-shared-resource-scope" class="inline-flex min-h-[44px] items-center font-bold underline">راجع دليل التطبيق الناقص في محاضرة الاختبار ١٥ (تحتاج اتصالًا)</a></p>
    <!-- reader-example-return:postgres-conflict-mapping-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-seed-conflict-proof">
    <h4 id="services-seed-conflict-proof" class="text-lg font-black">مختبر: أمر تجهيز البيانات ما رجّع خطأ، لكن هل كل صف جاهز؟</h4>
    <p class="mt-2 leading-7">في عقد تغذية تدريبي (Seed) مستقل، لدينا سجل مصطنع A بكمية 2. المعرّف ثابت وكمية التدريب إلزامية وموجبة. إعادة نفس المعرّف ونفس الكمية مقبولة بلا كتابة ثانية؛ اختلاف الكمية لنفس المعرّف يحتاج مراجعة، والقيمة صفر أو مجهولة مرفوضة. هذه سياسة المثال، وليست قاعدة كل مخزون أو كل عمود كمية.</p>
    <p class="mt-2 leading-7">قارن أمر <bdi dir="ltr"><code>INSERT OR IGNORE</code></bdi> في SQLite، الذي قد يتجاهل مخالفة قيد أيضًا، مع معالجة تعارض المعرّف فقط عبر <bdi dir="ltr"><code>ON CONFLICT(id) DO NOTHING</code></bdi> وقراءة القيم الدقيقة. قبل التشغيل، توقّع حالة كل صف: B جديد بكمية 3، A بنفس 2، A بكمية 9، C بصفر، D بقيمة مجهولة. هل عدد الصفوف يوضح الفرق؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>seed_conflict_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python seed_conflict_lab.py</code></bdi> في مجلد تدريب جديد (Python 3.11+ دون <code dir="ltr">-O</code>). كل طريقة تبدأ من قاعدة SQLite مستقلة في الذاكرة بإعداد معروف، وتجرّب الحالات بالتسلسل، كل محاولة بمعاملة خاصة. لا تفتح أي قاعدة مشروع، ولا تختبر دفعة واحدة all-or-nothing أو API أو أقفالًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · seed_conflict_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تعارض بيانات التدريب">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

cases = [
    ("new", "B", 3),
    ("same", "A", 2),
    ("different", "A", 9),
    ("zero", "C", 0),
    ("unknown", "D", None),
]

def snapshot(db):
    return db.execute("SELECT id, qty FROM items ORDER BY id").fetchall()

def apply(db, item_id, qty, broad):
    try:
        with db:
            if broad:
                changed = db.execute(
                    "INSERT OR IGNORE INTO items VALUES (?, ?)",
                    (item_id, qty),
                ).rowcount
                return "INSERTED" if changed == 1 else "IGNORED"
            changed = db.execute(
                "INSERT INTO items VALUES (?, ?) "
                "ON CONFLICT(id) DO NOTHING",
                (item_id, qty),
            ).rowcount
            saved = db.execute(
                "SELECT id, qty FROM items WHERE id = ?", (item_id,)
            ).fetchone()
            if changed == 1 and saved == (item_id, qty):
                return "INSERTED"
            if changed == 0 and saved == (item_id, qty):
                return "REPLAY"
            if changed == 0 and saved is not None:
                return "CONFLICT"
            return "UNCONFIRMED"
    except sqlite3.IntegrityError:
        return "REJECTED"

expected_rows = [
    [("A", 2), ("B", 3)],
    [("A", 2), ("B", 3)],
    [("A", 2), ("B", 3)],
    [("A", 2), ("B", 3)],
    [("A", 2), ("B", 3)],
]
for broad in (True, False):
    with closing(sqlite3.connect(":memory:")) as db:
        with db:
            db.execute(
                "CREATE TABLE items (id TEXT PRIMARY KEY NOT NULL, "
                "qty INTEGER NOT NULL CHECK(qty &gt; 0))"
            )
            db.execute("INSERT INTO items VALUES ('A', 2)")
        expected = (["INSERTED", "IGNORED", "IGNORED", "IGNORED", "IGNORED"]
                    if broad else
                    ["INSERTED", "REPLAY", "CONFLICT", "REJECTED", "REJECTED"])
        for index, (name, item_id, qty) in enumerate(cases):
            outcome = apply(db, item_id, qty, broad)
            actual = snapshot(db)
            assert outcome == expected[index], (broad, name, outcome)
            assert actual == expected_rows[index], (broad, name, actual)
            print("broad" if broad else "targeted", name, outcome, actual)
print("Sequential SQLite memory only; project seed, PostgreSQL and API NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين عدم الكتابة والقبول والرفض</summary>
      <ol class="mt-2 list-decimal space-y-3 ps-5 text-sm leading-7">
        <li>في الطريقتين B بكمية 3 يُنشأ. مع الأسلوب الواسع المحاولات الأربع التالية ترجع <bdi dir="ltr">IGNORED</bdi> (لا صف جديد ولا استثناء). ما بنقدر نسمي الأربع ناجحة.</li>
        <li>في الطريقة المحددة، A بنفس 2 يطابق القراءة الفعلية، فنرجع <bdi dir="ltr">REPLAY</bdi> بلا كتابة ثانية. A بكمية 9 تعارض <bdi dir="ltr">CONFLICT</bdi>، وليس إعادة آمنة؛ يبقى A بكمية 2.</li>
        <li>C بصفر وD بقيمة مجهولة يرفضان بسبب قيودي المجال والإلزام؛ نسجّل <bdi dir="ltr">REJECTED</bdi>. لا نحولهما إلى إعادة مقبولة أو نعيد المحاولة آليًا. لا نرجع كمية مجهولة إلى صفر.</li>
        <li>القراءة النهائية في الطريقتين نفسها: A=2 وB=3. العدد 2 يتطابق، وحتى القيم تتطابق، لكن نتائج المحاولات مختلفة. افحص كل حالة وسببها والصفوف قبل اعتماد أمر التغذية.</li>
      </ol>
      <p class="mt-2 leading-7">في نسخة تدريبية، أعد استخدام <bdi dir="ltr"><code>INSERT OR IGNORE</code></bdi> في المسار المحدد؛ محاولة C لن تُرفض بالاستثناء المتوقع. أو اعتبر كل تغيير صفرًا إعادة مقبولة؛ محاولة A بكمية مختلفة تكشف الخلل. أعد الكود الأصلي بعد المقارنة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi> وثّق سياسة التكرار والمعرّفات والحقول، وسجل النتائج الفعلية لكل صف ومصدر القيم المتعارضة. لا تفترض أن هذا يغطي كل قيود SQLite، أو أن أنواع الإدخال أو سلوك OR IGNORE مطابق في كل محرك. اختيار معاملات منفصلة هنا للتدريب فقط. لم ننفّذ أمر Seed لمشروع حقيقي أو PostgreSQL أو اختبار تزامن أو حفظ دائم؛ سجّل «لم يُنفّذ» لما لم تجربه، وتحقق من هوية بيئة الاختبار المعزولة قبل أي كتابة.</p>
    <a href="/learn/frontend-backend-integration#api-replay-key-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع إعادة نفس العملية والحمولة في عقد HTTP</a>
    <!-- reader-example-return:services-seed-conflict-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-replace-relation-proof">
    <h4 id="services-replace-relation-proof" class="text-lg font-black">مختبر SQLite: تغيّر اسم المعدّة، ليش اختفى طلب الإعارة المرتبط؟</h4>
    <p class="mt-2 leading-7">في قاعدة تدريب منفصلة فقط، عندنا معدّة EQ-41 مرتبطة بطلب REQ-17. وضعنا سياسة اصطناعية <bdi dir="ltr"><code>ON DELETE CASCADE</code></bdi> لحذف السجل التابع إذا حُذف الأصل. المطلوب الآن تغيير اسم المعدّة فقط مع إبقاء الطلب. في SQLite، <bdi dir="ltr"><code>INSERT OR REPLACE</code></bdi> عند تعارض المفتاح الفريد قد يحذف الصف القديم ويُدرج بديلًا؛ ليس مرادفًا لتحديث الحقول. مع سياسة الحذف المتتابع، ممكن يخسر السجل التابع رغم أن المفتاح نفسه واسم المعدّة الجديد ظهرا بنجاح.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الاستبدال</strong><p class="mt-1 text-sm leading-7">الصف الأصل بنفس المعرّف والاسم الجديد، لكن الطلب المرتبط يختفي. فحص سلامة المراجع بعد العملية قد يكون خاليًا من المخالفات لأن الطلب حُذف أصلًا.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>التحديث أو معالجة التعارض المحدّدة</strong><p class="mt-1 text-sm leading-7">تحديث الاسم بواسطة UPDATE، أو INSERT مع ON CONFLICT(id) DO UPDATE، يغيّر الحقل ويبقي الطلب في عينة المختبر.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>replace_relation_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python replace_relation_lab.py</code></bdi> (Python 3.11+ مع SQLite 3.24+). ثلاث قواعد تدريب مستقلة بالذاكرة فقط، مع تفعيل المفاتيح الأجنبية بكل اتصال قبل التجهيز. لا تفتح قاعدة مشروعك. قبل التشغيل: إذا كانت التأكيدات معطّلة بـ <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · replace_relation_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الاستبدال والعلاقات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

def run(label, sql):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("PRAGMA foreign_keys=ON")
        enabled = db.execute("PRAGMA foreign_keys").fetchone()
        assert enabled == (1,), "foreign keys required"
        with db:
            db.execute("CREATE TABLE items(id TEXT PRIMARY KEY, name TEXT NOT NULL)")
            db.execute(
                "CREATE TABLE requests(id TEXT PRIMARY KEY, item_id TEXT NOT NULL "
                "REFERENCES items(id) ON DELETE CASCADE)"
            )
            db.execute("INSERT INTO items VALUES (?, ?)", ("EQ-41", "Old"))
            db.execute("INSERT INTO requests VALUES (?, ?)", ("REQ-17", "EQ-41"))
        start = db.execute("SELECT id,item_id FROM requests").fetchall()
        assert start == [("REQ-17", "EQ-41")]
        with db:
            db.execute(sql, ("EQ-41", "New"))
        parent = db.execute("SELECT id,name FROM items ORDER BY id").fetchall()
        children = db.execute("SELECT id,item_id FROM requests ORDER BY id").fetchall()
        violations = db.execute("PRAGMA foreign_key_check").fetchall()
        print(label, "parent=", parent, "children=", children, "violations=", violations)
        assert parent == [("EQ-41", "New")]
        assert violations == []
        return children

replaced = run("replace", "INSERT OR REPLACE INTO items VALUES (?, ?)")
updated = run("update", "UPDATE items SET name=?2 WHERE id=?1")
upserted = run(
    "upsert",
    "INSERT INTO items VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name",
)

assert replaced == [], "REPLACE changes parent by deletion and insertion"
assert updated == [("REQ-17", "EQ-41")], "UPDATE must keep linked request"
assert upserted == [("REQ-17", "EQ-41")], "UPSERT must keep linked request"
print("synthetic relationship checks: OK")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القراءات بعد كل معاملة</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>replace: الاسم الجديد مع EQ-41، قائمة الطلبات فارغة، ولا مخالفات مرجع. شرط إبقاء REQ-17 فشل، حتى مع نجاح SQL.</li>
        <li>update وupsert: نفس معرّف الأصل والاسم الجديد، والطلب REQ-17 ما زال يشير لـ EQ-41، ولا مخالفات مرجع. هذه نتيجة العينة المعزولة فقط.</li>
        <li>جرّب في نسخة تدريبية تبديل أمر upsert إلى INSERT OR REPLACE. يفشل تأكيد بقاء الطلب. ولو أوقفت تفعيل المفاتيح الأجنبية يفشل فحص التهيئة أولًا؛ لا تطفئ القيود لحماية الصفوف من الاستبدال.</li>
      </ul>
      <p class="mt-2 leading-7">اختر تحديثًا صريحًا إذا كان الإنشاء غير مسموح؛ upsert قد يُنشئ سجلًا عند غيابه، وهذا قرار مختلف. لا تنقل سياسة ON DELETE CASCADE الاصطناعية إلى BorrowHub أو مشروعك بدون قرار معتمد. فحص foreign_key_check يختبر المراجع الموجودة، لا يثبت أن كل السجلات المطلوبة بقيت.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi> وثّق هل العملية إنشاء أو تحديث أو حذف صريح، القيد وسياسة العلاقة، ثم اقرأ المعرّفات والقيم الأصلية والتابعة بعد الالتزام. المثال محلي فقط، لا API أو صلاحيات أو تزامن أو PostgreSQL أو ترحيل فعلي. اكتب «لم يُنفّذ» إن لم تجرب.</p>
    <a href="#services-seed-conflict-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">راجع سياسة معالجة تعارض بيانات التدريب</a>
    <!-- reader-example-return:services-replace-relation-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-batch-atomicity-proof">
    <h4 id="services-batch-atomicity-proof" class="text-lg font-black">مختبر الدفعة: فشل الصف الثاني، هل كمان تراجع الصف الأول؟</h4>
    <p class="mt-2 leading-7">في مختبر تعارض Seed السابق حاولنا كل صف بمعاملة خاصة. الآن نحتاج قرارًا مختلفًا: هل ثلاث سطور تجهيز تشكّل تغييرًا واحدًا لا يقبل التجزئة، أم يسمح العقد بتجهيز كل صف صحيح على حدة؟ لا تختار بناءً على أن أمر الإدخال أسرع. لو فشل صف في وسط <bdi dir="ltr"><code>executemany()</code></bdi> قد تبقى تغييرات سبقت الفشل داخل المعاملة؛ المهم ماذا حدث عند حد الالتزام أو التراجع.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>قبل الدفعة</strong><p class="text-sm leading-7">A بكمية 2 محفوظ. الدفعة B=3، C=0 (مرفوض بعقد التدريب)، D=4.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>كلها أو لا شيء</strong><p class="text-sm leading-7">إذا فشل C، يجب أن يكون الناتج النهائي A فقط. D لم تُحاول عند إيقاف تنفيذ هذه العينة.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>قبول جزئي مقصود</strong><p class="text-sm leading-7">إذا سمح العقد بذلك، يمكن حفظ B وD ورفض C، لكن لازم نعرض نتيجة كل صف والدفعة كقبول جزئي.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ <bdi dir="ltr"><code>batch_atomicity_lab.py</code></bdi> إلى مجلد تدريب جديد وشغّل <bdi dir="ltr"><code>python batch_atomicity_lab.py</code></bdi> (Python 3.11 أو 3.12 دون <bdi dir="ltr">-O</bdi>). كل حالة في قاعدة SQLite بالذاكرة، باستخدام حدود SQL صريحة للمعاملة. الطريقة الأولى خطأ متعمّد لإظهار الخطر فقط، وليست تعليمات لمعالجة فشل قاعدة حقيقية. لا تستخدم أي مسار قاعدة مشروعك.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · batch_atomicity_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حدود الدفعة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

BATCH = [("B",3), ("C",0), ("D",4)]
BASE = [("A",2)]
INSERT = "INSERT INTO items VALUES (?, ?)"

def setup(db):
    db.execute("CREATE TABLE items (id TEXT PRIMARY KEY NOT NULL, "
               "qty INTEGER NOT NULL CHECK(qty &gt; 0))")
    db.execute(INSERT, BASE[0])

def rows(db):
    return db.execute("SELECT id,qty FROM items ORDER BY id").fetchall()

# Deliberately broken: swallowing the error and committing the prefix.
with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    setup(db)
    db.execute("BEGIN")
    try:
        db.executemany(INSERT, BATCH)
    except sqlite3.IntegrityError:
        assert db.in_transaction
        assert rows(db) == [("A",2), ("B",3)]
        print("faulty: inside failed batch A=2 B=3")
    else:
        raise AssertionError("Expected constraint failure")
    db.execute("COMMIT")
    assert rows(db) == [("A",2), ("B",3)]
    print("faulty: committed prefix A=2 B=3; D absent")

def atomic(db, batch):
    db.execute("BEGIN")
    try:
        db.executemany(INSERT, batch)
    except sqlite3.IntegrityError:
        db.execute("ROLLBACK")
        return "REJECTED_BATCH"
    else:
        db.execute("COMMIT")
        return "COMMITTED_BATCH"

with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    setup(db)
    outcome = atomic(db, BATCH)
    assert (outcome, rows(db)) == ("REJECTED_BATCH", BASE), ("atomic rejected", rows(db))
    print("atomic: REJECTED_BATCH; only A remains")
    # A different, deliberately valid batch after review; not auto-retry.
    outcome = atomic(db, [("B",3), ("D",4)])
    assert (outcome, rows(db)) == (
        "COMMITTED_BATCH", [("A",2),("B",3),("D",4)]
    ), ("atomic success", rows(db))
    print("atomic reviewed valid batch: COMMITTED_BATCH; A B D")

def partial(db, batch):
    outcomes = []
    for item, qty in batch:
        db.execute("BEGIN")
        try:
            db.execute(INSERT, (item, qty))
        except sqlite3.IntegrityError:
            db.execute("ROLLBACK")
            outcomes.append((item, "REJECTED"))
        else:
            db.execute("COMMIT")
            outcomes.append((item, "COMMITTED"))
    return outcomes

with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    setup(db)
    observed = partial(db, BATCH)
    assert observed == [
        ("B","COMMITTED"),("C","REJECTED"),("D","COMMITTED")
    ], ("partial outcomes", observed)
    assert rows(db) == [("A",2),("B",3),("D",4)], ("partial rows", rows(db))
    print("partial: B COMMITTED; C REJECTED; D COMMITTED")
    print("partial: A B D; not a fully successful original batch")
# A nested connection context manager is not a nested transaction.
class OuterFailure(Exception):
    pass

with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    setup(db)
    try:
        with db:
            db.execute("BEGIN")
            db.execute(INSERT, ("B",3))
            with db:  # Deliberately wrong assumption about nested transactions.
                db.execute(INSERT, ("D",4))
            assert not db.in_transaction, "inner context committed"
            raise OuterFailure("required outer step failed")
    except OuterFailure:
        assert rows(db) == [("A",2),("B",3),("D",4)], "unexpected nested persistence"
        print("nested with db: inner committed B D; outer failure cannot undo")
    else:
        raise AssertionError("expected outer failure")

# Explicit savepoint: release the inner boundary, keep the outer one.
with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    setup(db)
    try:
        with db:
            db.execute("BEGIN")
            db.execute(INSERT, ("B",3))
            db.execute("SAVEPOINT inner_work")
            db.execute(INSERT, ("D",4))
            db.execute("RELEASE SAVEPOINT inner_work")
            assert db.in_transaction, "outer still open"
            assert rows(db) == [("A",2),("B",3),("D",4)]
            raise OuterFailure("required outer step failed")
    except OuterFailure:
        assert not db.in_transaction and rows(db) == BASE, "outer rollback"
        print("released savepoint: outer failure rolled back B D")
    else:
        raise AssertionError("expected outer failure")

# Separate contract: D is an optional independent step.
with closing(sqlite3.connect(":memory:", isolation_level=None)) as db:
    setup(db)
    with db:
        db.execute("BEGIN")
        db.execute(INSERT, ("B",3))
        db.execute("SAVEPOINT optional_work")
        db.execute(INSERT, ("D",4))
        db.execute("ROLLBACK TO SAVEPOINT optional_work")
        db.execute("RELEASE SAVEPOINT optional_work")
        assert db.in_transaction, "optional release kept outer"
        assert rows(db) == [("A",2),("B",3)], "optional rollback"
    assert not db.in_transaction and rows(db) == [("A",2),("B",3)]
    print("optional rollback to savepoint: B committed, D absent")
print("Sequential SQLite memory only; production import, API and concurrency NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الصفوف الفعلية بعد حد كل معاملة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>الخطأ المتعمّد:</strong> قيد C يرفض جملته، لكن B موجودة داخل المعاملة. الالتزام بعد التقاط الخطأ هنا يثبت A وB فقط؛ D غائبة. هذا ليس دليل قبول الدفعة ولا نموذجًا موصى به.</li>
        <li><strong>الدفعة الذرية:</strong> فشل C أعقبه تراجع صريح، وفحصنا العودة إلى A. بعد مراجعة منفصلة، نجحت دفعة أخرى مكوّنة من B وD؛ ليست إعادة إرسال تلقائية للدفعة الفاشلة.</li>
        <li><strong>القبول الجزئي:</strong> معاملات مستقلة تعطي B وD محفوظتين وC مرفوضة. نفس الصفوف النهائية كالدفعة الذرية الجديدة الصالحة، لكن معنى نتيجة الدفعة الأصلية مختلف. لا تستنتج من عدد الصفوف أن كل السطور قُبلت.</li>
        <li><strong>حد متداخل:</strong> في ثلاث قواعد مستقلة، نبدأ بعينة A ونكتب B ثم D. في الأولى <bdi dir="ltr"><code>with db</code></bdi> المتداخل على نفس اتصال SQLite ينهي المعاملة عند خروج الكتلة الداخلية، ثم فشل الخطوة الخارجية لا يستطيع إعادة B وD. في الثانية نستخدم SAVEPOINT داخل BEGIN صريحة؛ تحرير النقطة يبقي المعاملة الخارجية مفتوحة، ثم الاستثناء يتسبب بتراجع B وD. في الثالثة نختار إلغاء D كجزء اختياري عبر ROLLBACK TO ثم RELEASE؛ يبقى B ويثبت عند الالتزام الخارجي. نتحقق من الصفوف وحالة <bdi dir="ltr"><code>in_transaction</code></bdi> بعد الحدود. هذا سلوك سياق اتصال sqlite3 في العينة، لا تعميم على مدير معاملات Django أو أي ORM. فشل جزء إلزامي يستلزم القرار المناسب للدفعة كلها.</li>
      </ul>
      <p class="mt-2 leading-7">هذه عينة لقيد معروف وسلوك SQLite على اتصال واحد. في مسار فعلي تحتمل أنواعًا أخرى من الفشل (مثل فشل الالتزام أو انقطاع الاتصال)، وعندها لا ترجع نجاحًا إذا لم تتأكد من الالتزام. لا يفترض المختبر أن كل محرك يدعم الاستمرار بعد الخطأ، ولا يعطي سياسة إعادة محاولة عامة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> وثّق في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi> حدود المعاملة وهل الإخفاق يوقف الدفعة أو يرفض صفًا محددًا، وما الذي يراه المستخدم لكل حالة. افحص القيد في وسط الدفعة واقرأ الصفوف والقيم بعد التزام أو تراجع مؤكد. إذا سمحت بالجزئي صمّم نتائج لكل صف ولا تعلن النجاح الكامل أو تعيد الدفعة كلها دون سياسة تكرار. لم نفحص PostgreSQL أو قاعدة فعلية أو حفظًا دائمًا أو API؛ التمرين نسخة للنسخ وليس ملف تنزيل مستقلًا. <a href="#services-seed-conflict-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع معنى التعارض وإعادة نفس الصف</a>.</p>
    <!-- reader-example-return:services-batch-atomicity-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="services-replay-atomicity-proof">
    <h4 id="services-replay-atomicity-proof" class="text-lg font-black">مختبر: الطلب انحفظ لكن مفتاح منع التكرار لم يُحفظ معه</h4>
    <p class="mt-2 leading-7">في خدمة إنشاء طلب تدريبي، نتفق أن مفتاح العملية K للهوية A والكمية 2 يعيد نفس معرّف الطلب عند إعادة المحاولة، وتغيير الكمية بنفس المفتاح تعارض. لو التزم INSERT للطلب أولًا، ثم فشل تسجيل المفتاح، فالقراءة التالية لا تعرف أن الطلب الأول موجود؛ ممكن تعمل طلبًا ثانيًا. القيد الفريد على المفاتيح لا يكفي لو انفصل التزام الطلب عن التزام المفتاح.</p>
    <p class="mt-2 leading-7">التجربة تقارن مسارًا معطوبًا عمدًا (التزام منفصل) ومسارًا يكتب الطلب والمفتاح داخل معاملة واحدة، ثم حالة ضياع تأكيد بعد الالتزام. كل إعادة فتح تقرأ من ملف SQLite تدريبي مؤقت، وليس كائن الذاكرة السابق. انسخ <bdi dir="ltr"><code>replay_atomicity_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python replay_atomicity_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). الكود ينشئ ملفين في مجلد مؤقت مستقل ويزيلهما بعد إغلاق الاتصالات؛ لا تمرّر مسار مشروعك. الهوية والكمية مُعتمدتان اصطناعيًا في العينة، لا تحقق صلاحية فعلي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · replay_atomicity_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التزام الطلب ومفتاحه معًا">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

class InjectedFailure(Exception):
    pass

def connect(path):
    db = sqlite3.connect(path)
    db.execute("PRAGMA foreign_keys=ON")
    return db

def setup(path):
    with closing(connect(path)) as db, db:
        db.executescript("""
          CREATE TABLE orders (
            id INTEGER PRIMARY KEY, actor TEXT NOT NULL,
            quantity INTEGER NOT NULL CHECK(quantity &gt; 0)
          );
          CREATE TABLE request_keys (
            actor TEXT NOT NULL, token TEXT NOT NULL,
            quantity INTEGER NOT NULL, order_id INTEGER NOT NULL,
            PRIMARY KEY(actor, token),
            FOREIGN KEY(order_id) REFERENCES orders(id)
          );
        """)

# Sequential fixture: one operation type, trusted synthetic actor,
# positive quantity already validated, no expiration or external effects.
def submit(path, actor, token, quantity, split=False, fault=None):
    with closing(connect(path)) as db:
        with db:
            prior = db.execute(
                "SELECT quantity,order_id FROM request_keys "
                "WHERE actor=? AND token=?", (actor,token)
            ).fetchone()
            if prior is not None:
                if prior[0] != quantity:
                    return "CONFLICT", None
                return "REPLAY", prior[1]

            cursor = db.execute(
                "INSERT INTO orders(actor,quantity) VALUES (?,?)",
                (actor,quantity)
            )
            order_id = cursor.lastrowid
            if split:
                db.commit()  # Deliberately broken variant.
            if fault == "before-key":
                raise InjectedFailure("before-key")
            db.execute("INSERT INTO request_keys VALUES (?,?,?,?)",
                       (actor,token,quantity,order_id))
            if fault == "after-key":
                raise InjectedFailure("after-key")
        # At this point the transaction has committed in this fixture.
        if fault == "lost-confirmation":
            raise InjectedFailure("lost-confirmation")
        return "CREATED", order_id

def snapshot(path):
    with closing(connect(path)) as db:
        return (
            db.execute("SELECT id,actor,quantity FROM orders ORDER BY id").fetchall(),
            db.execute("SELECT actor,token,quantity,order_id FROM request_keys "
                       "ORDER BY actor,token").fetchall(),
        )

def fail(path, actor, token, quantity, fault, split=False):
    try:
        submit(path, actor, token, quantity, split=split, fault=fault)
    except InjectedFailure as error:
        assert str(error) == fault
    else:
        raise AssertionError("expected injected failure")

with TemporaryDirectory(prefix="training-replay-") as root:
    broken = Path(root) / "split.sqlite"
    safe = Path(root) / "atomic.sqlite"
    setup(broken)
    setup(safe)

    fail(broken,"A","K",2,"before-key",split=True)
    assert snapshot(broken) == ([(1,"A",2)], []), "split orphan"
    observed = submit(broken,"A","K",2,split=True)
    assert observed == ("CREATED",2)
    assert snapshot(broken) == (
        [(1,"A",2),(2,"A",2)], [("A","K",2,2)]
    ), "split duplicate"
    print("split: two orders, one key after replay")

    for fault in ("before-key","after-key"):
        fail(safe,"A","K",2,fault)
        assert snapshot(safe) == ([], []), "atomic rollback " + fault
    observed = submit(safe,"A","K",2)
    assert observed == ("CREATED",1)
    observed = submit(safe,"A","K",2)
    assert observed == ("REPLAY",1)
    observed = submit(safe,"A","K",9)
    assert observed == ("CONFLICT",None)
    assert snapshot(safe) == ([(1,"A",2)], [("A","K",2,1)])
    print("atomic: both rollback points empty; retry creates 1, replay 1, conflict unchanged")

    fail(safe,"B","K",3,"lost-confirmation")
    expected = (
        [(1,"A",2),(2,"B",3)],
        [("A","K",2,1),("B","K",3,2)],
    )
    assert snapshot(safe) == expected, "committed despite lost confirmation"
    observed = submit(safe,"B","K",3)
    assert observed == ("REPLAY",2)
    assert snapshot(safe) == expected, "replay unchanged"
    print("B same token scoped separately; lost confirmation, replay 2")
    print("reopened: two exact orders, two matching keys")
print("Temporary SQLite only; HTTP, real crash and concurrent writers NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ماذا بقي بعد كل فشل وإعادة فتح</summary>
      <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
        <li>المسار المعطوب: التزم الطلب 1 ثم حُقن استثناء قبل المفتاح. عند إعادة فتح الملف يوجد طلب بلا مفتاح. إعادة نفس العملية عمدًا تنشئ طلبًا ثانيًا، والمفتاح يشير للثاني فقط. عدّ المفاتيح وحده يخفي التكرار.</li>
        <li>المسار الذري: استثناء قبل كتابة المفتاح أو بعدها قبل الالتزام، وفي الحالتين لم يبقَ أي طلب أو مفتاح. المحاولة الصريحة التالية تنشئ طلبًا واحدًا؛ إعادة نفس المفتاح والكمية تعيد معرّفه، وكمية مختلفة تعطي CONFLICT دون كتابة.</li>
        <li>الهوية التدريبية B تستعمل نفس النص K لكن نطاقها مستقل. بعد التزام الطلب والمفتاح حقنّا فقدان التأكيد. القراءة المستقلة تثبت وجود الطلب 2 والمفتاح؛ إعادة المحاولة بنفس المعطيات تعيد 2 دون تكرار.</li>
      </ol>
      <p class="mt-2 leading-7">الاختبار متسلسل، النتيجة تخص قاعدتي SQLite وملفيهما الاصطناعيين. لا يحاكي تعطل نظام تشغيل أو كتابة متزامنة أو ضياع اتصال فعلي. لا تستخدم إعادة المحاولة تلقائيًا بلا عقد واضح أو صلاحية؛ مفتاح العملية ليس إذنًا ولا حماية من أثَر خارجي مثل الدفع أو إرسال رسالة.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> افصل الالتزام في المسار الآمن، أو ابحث بالمفتاح دون الهوية، أو لا تفحص تطابق الكمية، أو تجاهل استثناء قبل الالتزام. لازم تفشل تأكيدات الصفوف والنتيجة النهائية؛ لا تعلن نجاحًا فقط لأن المفتاح موجود.</p>
    <p class="mt-2 leading-7"><strong>دليل مشروعك:</strong> وثّق في <bdi dir="ltr"><code>docs/SERVICES_SELECTORS_ARCHITECTURE.md</code></bdi> نطاق المفتاح والعملية والحمولة المتوافقة ومدة الصلاحية، وسياسة الرفض والقراءة بعد فقد الرد، وكيف تكتب الأثر المحلي والمفتاح في نفس الحد الذري. اختبر التزامًا وتراجعًا وتزامنًا على محرك مشروعك. لم يُنفّذ HTTP أو PostgreSQL أو توقف فعلي أو أقفال أو صلاحيات أو أثر خارجي.</p>
    <a href="/learn/frontend-backend-integration#api-replay-key-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع إعادة طلب HTTP بنفس المفتاح</a>
    <!-- reader-example-return:services-replay-atomicity-proof -->
  </section>

  <!-- SVG Clean Architecture Diagram: Services vs Selectors -->
  <p class="mt-6 font-bold">مخطط نمط Services & Selectors وفصل العمليات التغييرية عن القراءة النقية <bdi dir="ltr" class="block text-sm font-normal">Clean Architecture Layering</bdi></p>
  <p id="services-selectors-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط الخدمات والمحددات بالحجم الكامل" aria-describedby="services-selectors-diagram-scroll-help">
    <svg viewBox="0 0 800 250" width="800" height="250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Services and Selectors Diagram">
      <defs>
        <marker id="arrow-service" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent, #059669)" />
        </marker>
        <marker id="arrow-selector" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--authored-blue, #1d4ed8)" />
        </marker>
      </defs>
      <!-- API Controller Layer -->
      <rect x="20" y="80" width="140" height="90" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="90" y="115" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">API Router / View</text>
      <text x="90" y="135" text-anchor="middle" fill="var(--text-muted)" font-size="11">فحص التوكن والمدخلات</text>
      <text x="90" y="152" text-anchor="middle" fill="var(--text-muted)" font-size="10">(HTTP Transport Only)</text>

      <!-- Write Flow -> Service -->
      <path d="M 160 105 L 260 65" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-service)" />
      <text x="210" y="75" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="bold">كتابة (Write / Mutation)</text>
      <rect x="270" y="30" width="220" height="75" rx="10" fill="var(--bg-card-subtle)" stroke="var(--accent)" stroke-width="2" />
      <text x="380" y="55" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">طبقة الخدمات (Services)</text>
      <text x="380" y="73" text-anchor="middle" fill="var(--text-muted)" font-size="11">فحص قواعد العمل + معاملة ذرية</text>
      <text x="380" y="90" text-anchor="middle" fill="var(--accent)" font-size="10">atomic() / select_for_update()</text>

      <!-- Read Flow -> Selector -->
      <path d="M 160 145 L 260 185" stroke="var(--authored-blue, #1d4ed8)" stroke-width="2" marker-end="url(#arrow-selector)" />
      <text x="210" y="180" text-anchor="middle" fill="var(--authored-blue, #1d4ed8)" font-size="11" font-weight="bold">قراءة (Pure Read)</text>
      <rect x="270" y="150" width="220" height="75" rx="10" fill="var(--bg-card-subtle)" stroke="var(--authored-blue, #1d4ed8)" stroke-width="2" />
      <text x="380" y="175" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">طبقة المحددات (Selectors)</text>
      <text x="380" y="193" text-anchor="middle" fill="var(--text-muted)" font-size="11">استعلامات نقية دون أي تغيير</text>
      <text x="380" y="210" text-anchor="middle" fill="var(--authored-blue, #1d4ed8)" font-size="10">تحسين الفهارس وحل مشكلة N+1</text>

      <!-- Database Layer -->
      <path d="M 490 68 L 590 108" stroke="var(--accent, #059669)" stroke-width="2" marker-end="url(#arrow-service)" />
      <path d="M 490 188 L 590 148" stroke="var(--authored-blue, #1d4ed8)" stroke-width="2" marker-end="url(#arrow-selector)" />
      <rect x="600" y="80" width="170" height="90" rx="10" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />
      <text x="685" y="115" text-anchor="middle" fill="var(--text-main)" font-size="13" font-weight="bold">PostgreSQL DB</text>
      <text x="685" y="135" text-anchor="middle" fill="var(--text-muted)" font-size="11">تطبيق المعاملات</text>
      <text x="685" y="152" text-anchor="middle" fill="var(--text-muted)" font-size="10">سجلات وجداول دائمة</text>
    </svg>
  </div>
  <section aria-label="شرح مخطط الخدمات والمحددات" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>تستقبل طبقة API الطلب وتفحص المدخلات والهوية والصلاحية وفق العقد، ثم تمرر السياق المدعوم إلى طبقة العمل.</li><li>تدير Service منطق التغيير وحدود المعاملة اللازمة. القفل والمعاملة يختاران حسب القاعدة والمورد؛ لا تجعل نجاح الحفظ وحده إثباتًا لتزامن أو صلاحية.</li><li>تقرأ Selectors البيانات ضمن النطاق المسموح بلا أثر كتابة في هذا النمط. قياس الاستعلامات ومطابقة القيم يختلفان عن فحص الكتابة. الرسم لا يثبت تنفيذ مشروع.</li></ol></section>

  <!-- 3. Implementation in Both Framework Alternatives -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. الشيفرة البرمجية للخدمات والمحددات في كلا البديلين</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      طبق النمط البرمجي وفق الإطار الذي اعتمدته في مشروعك:
    </p>

    <div class="callout warning my-6"><p><strong>حدود المثال البرمجي:</strong> هذه مقاطع توضيحية لفصل القراءة والكتابة والمعاملات، وليست تنفيذ BorrowHub كاملًا أو عقد API جاهزًا. قبل استخدامها طابق أسماء الحقول والحالات مع نماذجك وعقد API، وأضف التحقق من اعتماد الحساب والسبب والتواريخ ووحدة الطلب وحالات الطلبات النشطة بحسب PRD. قفل المعدة وحده لا يحمي حد طلبات المستخدم عند طلب معدتين مختلفتين بالتزامن؛ يلزم تسلسل أو قفل مناسب للمستخدم واختبار تزامن. إنشاء طلب pending لا يساوي التسليم ولا يحوّل المعدة إلى borrowed. لا تعتمد المخرج قبل اختبارات الأهلية والحدود والتزامن والتسليم والإرجاع.</p></div>

    <!-- Code Block: Django Services & Selectors -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python (Django Track) · apps/loans/services.py & selectors.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ كود Django';},2000);})" aria-label="نسخ كود خدمات ومحددات Django">نسخ كود Django</button>
      </div>
      <pre class="code-content"><code>from django.db import transaction
from django.core.exceptions import ValidationError
from apps.loans.models import LoanRequest
from apps.equipment.models import Equipment

# ============================================================================
# 1. Service (Write Operation with Atomic Transaction & Rule Validation)
# ============================================================================
def create_loan_request(*, user, equipment_id: str, duration_days: int) -> LoanRequest:
    """خدمة إنشاء طلب إعارة: تتحقق من الشروط وتحدث الحالة في معاملة ذرية"""
    if not 1 <= duration_days <= 10:
        raise ValidationError("لا يمكن أن تتجاوز مدة الإعارة 10 أيام وفق متطلبات هذا النظام")

    with transaction.atomic():
        # قفل سجل المعدة أثناء الفحص؛ الطلب المعلّق لا يحجز الوحدة
        equipment = Equipment.objects.select_for_update().get(id=equipment_id)
        if equipment.status != 'available':
            raise ValidationError("المعدة المطلوبة غير متاحة حالياً للإعارة")

        # فحص عدد الطلبات في المثال؛ قفل المعدة لا يحمي عداد الطالب بين معدّتين
        active_loans_count = LoanRequest.objects.filter(user=user, status__in=['pending', 'approved', 'active']).count()
        if active_loans_count >= 2:
            raise ValidationError("تجاوزت الحد الأقصى للإعارات المتزامنة المسموح بها")

        # إنشاء الطلب فقط؛ التسليم وتحديث المخزون عملية منفصلة
        loan = LoanRequest.objects.create(
            user=user,
            equipment=equipment,
            duration_days=duration_days,
            status='pending'
        )
        # الطلب pending لا يعني تسليم المعدة؛ حدّث المخزون عند الانتقال المعتمد للتسليم

        return loan

# ============================================================================
# 2. Selector (Pure Read Query with N+1 Optimization)
# ============================================================================
def get_user_active_loans(*, user):
    """محدد استعلام الإعارات النشطة: قراءة نقية محسنة وتجنب N+1 Queries"""
    return (
        LoanRequest.objects
        .filter(user=user, status__in=['pending', 'approved', 'active'])
        .select_related('equipment', 'equipment__category')
        .order_by('-created_at')
    )
</code></pre>
    </div>

    <!-- Code Block: FastAPI / SQLAlchemy Services & Selectors -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python (FastAPI Track) · app/services/loan.py & app/selectors/loan.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ كود FastAPI';},2000);})" aria-label="نسخ كود خدمات ومحددات FastAPI">نسخ كود FastAPI</button>
      </div>
      <pre class="code-content"><code>from uuid import UUID
from fastapi import HTTPException, status
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from app.models.loan import LoanRequestModel
from app.models.equipment import EquipmentModel

# ============================================================================
# 1. Service (Async Write Operation with Transaction & Invariant Check)
# ============================================================================
async def request_loan_service(*, session: AsyncSession, user_id: UUID, equipment_id: UUID, days: int) -> LoanRequestModel:
    if not 1 <= days <= 10:
        raise HTTPException(status_code=400, detail="مدة الإعارة تتجاوز الحد الأقصى المسموح")

    async with session.begin():
        # قفل سجل المعدة أثناء الفحص؛ لا يحمي حدّ الطلبات لكل طالب
        stmt = select(EquipmentModel).where(EquipmentModel.id == equipment_id).with_for_update()
        result = await session.execute(stmt)
        equipment = result.scalar_one_or_none()

        if not equipment or equipment.status != "available":
            raise HTTPException(status_code=400, detail="المعدة غير متاحة للإعارة")

        # فحص عدد الطلبات النشطة للمستخدم
        count_stmt = select(func.count(LoanRequestModel.id)).where(
            LoanRequestModel.user_id == user_id,
            LoanRequestModel.status.in_(["pending", "approved", "active"])
        )
        count_res = await session.execute(count_stmt)
        active_count = count_res.scalar_one()

        if active_count >= 2:
            raise HTTPException(status_code=400, detail="تجاوزت الحد الأقصى للطلبات النشطة")

        loan = LoanRequestModel(
            user_id=user_id,
            equipment_id=equipment_id,
            duration_days=days,
            status="pending"
        )
        session.add(loan)
        # لا تغيّر حالة المعدة إلى borrowed قبل تسليمها فعليًا وفق قواعد المشروع
        await session.flush()
        return loan

# ============================================================================
# 2. Selector (Async Pure Read Query with Eager Loading)
# ============================================================================
async def list_active_loans_selector(*, session: AsyncSession, user_id: UUID):
    stmt = (
        select(LoanRequestModel)
        .where(
            LoanRequestModel.user_id == user_id,
            LoanRequestModel.status.in_(["pending", "approved", "active"])
        )
        .options(selectinload(LoanRequestModel.equipment))
        .order_by(LoanRequestModel.created_at.desc())
    )
    result = await session.execute(stmt)
    return result.scalars().all()
</code></pre>
    </div>
  </div>

  <!-- 4. Mandatory Educational Boundary: BorrowHub Rules are NOT Project Rules -->
  <div class="callout warning my-6">
    <div class="callout-header">
      <span class="callout-icon">🚨</span>
      <span>تحذير منهجي صارم: لا تجعل قواعد BorrowHub قواعد إلزامية لمشروعك</span>
    </div>
    <p class="leading-7">
      الشروط الواردة في الأكواد أعلاه (مثل: <strong>ألا تتجاوز الإعارة 10 أيام</strong>، و<strong>ألا تزيد الطلبات النشطة عن 2</strong>) هي <strong>قواعد خاصة بدراسة حالة نظام BorrowHub حصراً</strong> لتوضيح كيفية تطبيق القيود وحمايتها بالمعاملات.
      <strong>يُحظر نسخ هذه القواعد حرفياً لمشروع الطالب الشخصي ما لم تكن جزءاً أصيلاً وموثقاً في وثيقة المتطلبات (PRD وSRS) الخاصة به.</strong>
      عليك تحديد شروط العمل، والحدود القصوى، والتحققات الخاصة بفكرة تطبيقك الفريدة وكتابتها في دوال Services الخاصة بك.
    </p>
  </div>

  <!-- Deep Section: Seeding, Automated Testing & Independent Code Review -->
  <div class="p-5 my-6 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)]">
    <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-base">
      <span>🧪</span>
      <span>إتمام دورة الباك إند: التغذية التجريبية، الاختبارات الآلية، والمراجعة المستقلة</span>
    </div>
    <p class="text-sm leading-7 text-[var(--text-main)] mb-3">
      بعد بناء الخدمات والمحددات، لا نختبر النظام بإدخال البيانات يدوياً من لوحة التحكم، بل نعتمد على 3 أدوات حاسمة لضمان جودة الكود قبل الدمج:
    </p>

    <!-- Copyable Prompt 7 Box (seed_data) -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Prompt 7 · ${BACKEND_SEED_PROMPT_TITLE}</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>${buildBackendSeedPrompt({
        projectName: '[اسم_مشروعك]', appName: '[اسم_التطبيق]', coreEntities: '[الكيانات_الأساسية]',
        targetUsers: '[أدوار_المستخدمين]', stateEntity: '[الكيان_صاحب_الحالات]',
      })}</code></pre>
    </div>
    <p class="mb-4 text-sm leading-7">
      <strong>اختباران مختلفان:</strong> عدم تكرار البيانات يفحص سلوك الأمر عند تشغيله مرة ثانية. رفض قاعدة غير معتمدة يفحص أنه لم يكتب فيها أصلًا. اطلب دليلًا لكل منهما قبل تشغيل الأمر على قاعدة التطوير.
    </p>

    <!-- Copyable Prompt 8 Box (Automated Tests) -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Prompt 8 · الاختبارات السلوكية الآلية للتحقق من سلامة المسارات والمعاملات</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>أنت QA & Test Automation Engineer لمشروع [اسم_مشروعك]:
1. اكتب حزمة اختبارات سلوكية لتطبيق [اسم_التطبيق] داخل apps/[اسم_التطبيق]/tests/.
2. غطِّ السيناريوهات التالية:
   - اختبار نجاح القراءة عبر الـ Selectors مع التأكد من عدم وجود استعلامات N+1.
   - اختبار نجاح عملية الكتابة الذرية عبر الـ Service داخل transaction.atomic().
   - اختبار رفض الانتقال غير القانوني في آلة الحالات لـ [الكيان_صاحب_الحالات] وإرجاع كود الخطأ المناسب في الغلاف الموحد.
   - اختبار مصفوفة الصلاحيات: رفض وصول المستخدم غير المخول (403 Forbidden).
3. اعطني أمر الطرفية الدقيق لتشغيل هذه الاختبارات والتأكد من خروج النتيجة الخضراء (PASS).</code></pre>
    </div>

    <!-- Copyable Prompt 9 Box (Code Reviewer Persona) -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Prompt 9 · المراجع الكودي المستقل لفحص الكفاءة والتزامن والثغرات</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>أنت Principal Software Engineer تقوم بمراجعة كود الباك إند لمشروع [اسم_مشروعك] المبني بـ Django و PostgreSQL:
راجع كود تطبيق [اسم_التطبيق] بدقة صارمة وركز على:
1. هل تحترم كل طبقة مسؤوليتها؟ (هل توجد استعلامات ORM داخل Views أو Serializers؟ هل هناك عمليات كتابة داخل Selectors؟).
2. لأي كتابة نحتاج تراجعًا مشتركًا؟ إن وُجد سباق، هل يحميه قيد أو تحديث شرطي أو قفل للسجل المشترك الصحيح؟
3. هل يظهر N+1 عند قياس قائمة بعدة سجلات؟ اطلب دليل قبل/بعد التحسين.
4. هل استجابات الخطأ والنجاح تطابق الغلاف الموحد بصيغة camelCase؟
5. هل هناك أي أسرار أو كلمات مرور مكتوبة مباشرة داخل الكود؟
قدّم تقرير مراجعة بجدول يحتوي على: (الملف، السطر، المشكلة المكتشفة، والتصحيح المقترح).</code></pre>
    </div>
    <p class="text-xs text-[var(--text-muted)]">
      💡 <strong>نصيحة للطالب:</strong> شغّل البرومبت 9 في محادثة مستقلة جديدة (Fresh Context) ليعمل الوكيل كمدقق محايد لا ينحاز للكود الذي كتبه الوكيل السابق.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC ITEMS ARRAY EXPORT (Positions 41 to 44)
 * ========================================================================= */
export const t14Entries: TopicItem[] = [
  // -------------------------------------------------------------------------
  // TOPIC 41: DJANGO (Alternative 1)
  // -------------------------------------------------------------------------
  {
    id: 'django-backend',
    number: '41',
    slug: 'django-backend',
    title: 'Django: بناء الخادم والنماذج والتهجيرات (بديل مستقل 1)',
    subtitle: 'إعداد خادم Django REST Framework، وتطبيق نماذج البيانات المشتقة من ERD، وإدارة التهجيرات الأصلية (Migrations)',
    category: 'architecture',
    categoryName: 'معمارية وتطوير الخادم',
    stageTag: 'المرحلة التطبيقية · تطوير الخادم الخلفي',
    summary: 'البديل الأول المستقل لخادم مشروع الطالب باستخدام Django وإطار DRF. تحويل كيانات ERD إلى نماذج Django قوية مع الفهارس والقيود، وإدارة دورة حياة التهجيرات المدمجة (Native Migrations) مع تعقبها في جدول django_migrations، وتفعيل لوحة تحكم الإدارة (Django Admin) لتسريع الفحص الأولي. بديل مستقل لـ FastAPI ولا يلزم الطالب ببناء الخادم مرتين.',
    tags: ['Django', 'DRF', 'PostgreSQL', 'Django ORM', 'Migrations', 'Django Admin', 'Alternative 1'],
    contentTypes: ['code', 'checklist', 'prompt', 'diagram'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 5,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic41DjangoHtml),
    htmlContent: topic41DjangoHtml,

    goal: 'إعداد هيكل خادم Django وتطبيقاته المستقلة، وترجمة مخطط ERD إلى نماذج بيانات مكتوبة مع قيودها، وإدارة تهجيرات قاعدة البيانات الأصلية بنجاح دون أخطاء أو تدخلات يدوية هدامة، مع إدراك كونه بديلاً مستقلاً لـ FastAPI.',
    prerequisites: [
      'مخطط الكيانات والعلاقات المعتمد docs/ERD.md (الموضوع 14)',
      'تجهيز بيئة بايثون وأساسيات اللغة (الموضوع 38)',
      'إعداد قاعدة بيانات PostgreSQL والاتصال الآمن بها (الموضوع 39)',
      'معمارية الخادم وعقود API الموثقة في docs/API_CONTRACTS.md (الموضوع 40)'
    ],
    steps: [
      '1. أنشئ بيئة بايثون الافتراضية وثبّت حزم django وdjangorestframework وpsycopg2-binary وضبط ملف .env لربط PostgreSQL.',
      '2. أنشئ مشروع Django النظيف مع مجلد إعدادات مركزي config وقسم المنطق إلى تطبيقات معيارية (apps/users, apps/catalog, apps/loans).',
      '3. ابنِ نماذج البيانات في models.py مشتقة بدقة من docs/ERD.md مع تحديد المفاتيح الأساسية UUID والخيارات والعلاقات.',
      '4. شغّل أمر python manage.py makemigrations وتفحص ملفات التهجير الناتجة وتأكد من مطابقتها للتعديلات المطلوبة.',
      '5. نفّذ أمر python manage.py migrate وطبّق التهجيرات على PostgreSQL وتأكد من تسجيلها في جدول django_migrations.',
      '6. سجّل النماذج في admin.py وأنشئ مستخدماً خارقاً (createsuperuser) لفحص وتجربة إدخال البيانات في لوحة الإدارة.',
      '7. وثّق خطوات إعداد الخادم والتهجيرات في docs/DJANGO_BACKEND_SETUP.md وانتقل مباشرة لموضوع المصادقة (الموضوع 43) متجاوزاً موضوع FastAPI.'
    ],
    promptRefs: [
      'prompt-28-spec-kit-per-feature',
      'prompt-30-github-handoff'
    ],
    outputs: [
      'backend/config/settings.py',
      'backend/apps/*/models.py',
      'backend/apps/*/migrations/*.py',
      'docs/DJANGO_BACKEND_SETUP.md'
    ],
    checklist: [
      'إدراك أن Django وFastAPI بديلان مستقلان للخادم وأن اختيار أحدهما يكفي لبناء المشروع.',
      'هيكلة مشروع Django النظيف وتقسيم التطبيقات وفق مبدأ المسؤولية المعمارية المفردة.',
      'ترجمة كيانات مخطط docs/ERD.md إلى نماذج Django Models دقيقة مع القيود والفهارس.',
      'الاعتماد الحصري على نظام التهجيرات المدمج (makemigrations / migrate) وحفظ ملفاتها في Git.',
      'فصل قواعد دراسة الحالة BorrowHub وتطبيق القواعد الخاصة بمشروع الطالب المستقل فقط.',
      'توثيق أوامر الإعداد والتشغيل في docs/DJANGO_BACKEND_SETUP.md وجاهزية الخادم للانتقال للمصادقة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 41,
  },

  // -------------------------------------------------------------------------
  // TOPIC 42: FASTAPI (Alternative 2)
  // -------------------------------------------------------------------------
  {
    id: 'fastapi-backend',
    number: '42',
    slug: 'fastapi-backend',
    title: 'FastAPI: بناء الخادم ونماذج البيانات والتهجيرات مع Alembic (بديل مستقل 2)',
    subtitle: 'إعداد خادم غير متزامن (Async)، وتحديد مخططات Pydantic ونماذج SQLAlchemy، وإدارة التهجيرات باستخدام Alembic',
    category: 'architecture',
    categoryName: 'معمارية وتطوير الخادم',
    stageTag: 'المرحلة التطبيقية · تطوير الخادم الخلفي',
    summary: 'البديل الثاني المستقل لخادم مشروع الطالب باستخدام FastAPI فائق السرعة والمبني على معيار ASGI. الفصل المعماري التام بين مخططات التحقق (Pydantic Schemas) ونماذج قاعدة البيانات (SQLAlchemy ORM)، وإدارة دورة حياة تهجيرات المخطط باستخدام أداة Alembic المستقلة بدلاً من الأنظمة المدمجة، والاستفادة من توثيق Swagger التلقائي. بديل مستقل لـ Django ولا يلزم الطالب ببناء الخادم مرتين.',
    tags: ['FastAPI', 'Pydantic', 'SQLAlchemy', 'Alembic', 'PostgreSQL', 'Async', 'Alternative 2'],
    contentTypes: ['code', 'checklist', 'prompt', 'diagram'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 6,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic42FastApiHtml),
    htmlContent: topic42FastApiHtml,

    goal: 'إعداد خادم FastAPI غير متزامن (Async)، والفصل التام بين مخططات Pydantic ونماذج SQLAlchemy، وتهيئة أداة Alembic لتوليد وتطبيق تهجيرات الجداول على PostgreSQL بنجاح، كبديل مستقل لـ Django دون إعادة بناء الخادم مرتين.',
    prerequisites: [
      'مخطط الكيانات والعلاقات المعتمد docs/ERD.md (الموضوع 14)',
      'تجهيز بيئة بايثون وأساسيات اللغة والبرمجة غير المتزامنة async/await (الموضوع 38)',
      'إعداد قاعدة بيانات PostgreSQL وبروتوكول الاتصال (الموضوع 39)',
      'وثيقة معمارية الخادم وعقود API في docs/API_CONTRACTS.md (الموضوع 40)'
    ],
    steps: [
      '1. ثبّت حزم fastapi وuvicorn وpydantic وsqlalchemy وalembic وasyncpg في بيئة المشروع.',
      '2. ابنِ مخططات التحقق Pydantic Schemas للطلبات والاستجابات مع تحديد القيود الصارمة ومنع تسريب الحقول الحساسة.',
      '3. صغ نماذج SQLAlchemy ORM المطابقة لجداول docs/ERD.md مع تحديد الأعمدة والفهارس والمفاتيح الأجنبية.',
      '4. هيئ أداة Alembic عبر alembic init alembic واربط target_metadata بكائنات Base.metadata في env.py.',
      '5. ولّد ملف التهجير الأول عبر alembic revision --autogenerate -m "initial schema" وافحص كود الترقية والتراجع.',
      '6. طبّق التهجير على PostgreSQL عبر alembic upgrade head وتأكد من نشوء الجداول وتحديث alembic_version.',
      '7. شغّل الخادم عبر uvicorn app.main:app --reload وتصفح التوثيق التفاعلي /docs للتأكد من سلامة المسارات.',
      '8. وثّق خطوات إعداد خادم FastAPI والتهجيرات في docs/FASTAPI_BACKEND_SETUP.md وانتقل مباشرة للموضوع 43.'
    ],
    promptRefs: [
      'prompt-28-spec-kit-per-feature',
      'prompt-30-github-handoff'
    ],
    outputs: [
      'backend/app/main.py',
      'backend/app/schemas/*.py',
      'backend/app/models/*.py',
      'backend/alembic/versions/*.py',
      'docs/FASTAPI_BACKEND_SETUP.md'
    ],
    checklist: [
      'فهم طبيعة FastAPI كبديل ثانٍ مستقل لـ Django وعدم إلزام الطالب ببناء الخادم بالإطارين.',
      'الفصل الدقيق بين مخططات Pydantic (للتحقق والمدخلات) ونماذج SQLAlchemy (للجداول الدائمة).',
      'إعداد أداة Alembic وربط الـ metadata لتوليد التهجيرات آلياً وتطبيقها بنجاح.',
      'تفعيل جلسات قاعدة البيانات غير المتزامنة (AsyncSession) عبر موفر التبعيات Depends().',
      'الالتزام بعدم تعميم قواعد BorrowHub واقتصار التطبيق على متطلبات مشروع الطالب الشخصي.',
      'توثيق كافة الخطوات في docs/FASTAPI_BACKEND_SETUP.md والانتقال للمصادقة والصلاحيات.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 42,
  },

  // -------------------------------------------------------------------------
  // TOPIC 43: AUTH & PERMISSIONS
  // -------------------------------------------------------------------------
  {
    id: 'auth-permissions',
    number: '43',
    slug: 'auth-permissions',
    title: 'المصادقة والصلاحيات: تأمين الخادم والتحكم بالوصول (RBAC)',
    subtitle: 'تطبيق تسجيل الدخول بـ JWT، وتجزئة كلمات المرور، وتحديد صلاحيات الأدوار وحماية نقاط النهاية وفق إطار الخادم المختار',
    category: 'architecture',
    categoryName: 'معمارية وتطوير الخادم',
    stageTag: 'المرحلة التطبيقية · تطوير الخادم الخلفي',
    summary: 'التفريق بين إثبات الهوية (Authentication) وتحديد الصلاحيات (Authorization)، وبين قراءة حمولة JWT والتحقق من الرمز. يشرح المثال رمزي الوصول والتجديد وتجزئة كلمات المرور وحماية المسارات وفق مصفوفة الأدوار المشتقة من PRD وSRS، مع أمثلة للبديلين Django وFastAPI دون فرض أدوار BorrowHub على مشروع الطالب.',
    tags: ['Authentication', 'Authorization', 'JWT', 'RBAC', 'Permissions', 'Security', 'Django', 'FastAPI'],
    contentTypes: ['code', 'checklist', 'prompt', 'diagram'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 6,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic43AuthPermissionsHtml),
    htmlContent: topic43AuthPermissionsHtml,

    goal: 'تنفيذ منظومة متكاملة ومحكمة لتسجيل الدخول والتحقق من الهوية بـ JWT، وتطبيق حراس الصلاحيات المستندة للأدوار (RBAC) لحماية نقاط النهاية وفق الإطار البرمجي المعتمد لمشروع الطالب (Django أو FastAPI).',
    prerequisites: [
      'خادم مشروع مهيأ وقاعدة بيانات متصلة (الموضوع 41 أو الموضوع 42)',
      'وثيقة عقود نقاط النهاية docs/API_CONTRACTS.md (الموضوع 40)',
      'مصفوفة أدوار ومستخدمي النظام في docs/SRS.md (الموضوع 04)'
    ],
    steps: [
      '1. راجع مصفوفة الصلاحيات وأدوار المستخدمين المعتمدة في وثيقتي PRD وSRS لمشروعك.',
      '2. اختر حزم تجزئة كلمات المرور والتحقق من JWT وفق إطارك (مثل SimpleJWT مع Django، أو PyJWT لحارس FastAPI).',
      '3. أنشئ نقاط النهاية الخاصة بالمصادقة: مسار تسجيل الدخول (/api/auth/login) ومسار تجديد الرمز (/api/auth/refresh).',
      '4. ابنِ فئات أو توابع حماية الصلاحيات: BasePermission مخصصة في Django، أو توابع Depends(require_roles) في FastAPI.',
      '5. اربط نقاط النهاية الحساسة (إنشاء السجلات، التعديل، الحذف، الإدارة) بحراس الصلاحيات المناسبة وتأكد من رفض الطلبات غير المصرحة برمز 401 أو 403.',
      '6. اكتب اختبارات آلية للتحقق من رفض وصول المستخدم العادي للمسارات الإدارية وقبول الطلبات المصرحة فقط.',
      '7. وثّق استراتيجية الأمان ومصفوفة الصلاحيات في docs/AUTH_PERMISSIONS_SPEC.md.'
    ],
    promptRefs: [
      'prompt-28-spec-kit-per-feature',
      'prompt-30-github-handoff'
    ],
    outputs: [
      'backend/app/auth/ أو backend/apps/users/permissions.py',
      'docs/AUTH_PERMISSIONS_SPEC.md',
      'tests/test_auth_permissions.py'
    ],
    checklist: [
      'الفصل المعماري الصارم بين التحقق من الهوية (Authentication) وتحديد الصلاحيات (Authorization).',
      'توثيق صلاحية رمزي الوصول والتجديد إذا اخترت JWT، وتجزئة كلمات المرور بخوارزمية مخصصة.',
      'تطبيق حراس الصلاحيات المستندة للأدوار (RBAC) على كافة مسارات API الحساسة وفق البديل المعتمد.',
      'حماية مسارات التعديل والحذف بصلاحيات ملكية المورد (Object-Level Permissions).',
      'تجنب فرض أدوار BorrowHub الخاصة والالتزام بأدوار وثيقة SRS لمشروع الطالب الشخصي.',
      'كتابة اختبارات آلية تؤكد استجابة المسارات برمز 401 للمجهول و 403 لمن يفتقد الصلاحية وتوثيقها.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 43,
  },

  // -------------------------------------------------------------------------
  // TOPIC 44: SERVICES & SELECTORS
  // -------------------------------------------------------------------------
  {
    id: 'services-selectors',
    number: '44',
    slug: 'services-selectors',
    title: 'Services وSelectors: فصل منطق العمل والمعاملات واستعلامات القراءة',
    subtitle: 'عزل العمليات التغييرية (Services) والمعاملات الذرية (Transactions) عن استعلامات القراءة النقية (Selectors) لكلا البديلين',
    category: 'architecture',
    categoryName: 'معمارية وتطوير الخادم',
    stageTag: 'المرحلة التطبيقية · تطوير الخادم الخلفي',
    summary: 'تطبيق نمط Services وSelectors المعماري لتنظيم منطق العمل وحماية نزاهة البيانات. تفريغ الـ Views والـ Controllers من المنطق الثقيل وعزل العمليات التغييرية (Mutations / Writes) داخل طبقة Services تحت مظلة المعاملات الذرية (Atomic Transactions) وقفل السجلات لمنع حالات السباق، وحصر عمليات القراءة (Queries) داخل طبقة Selectors النقية مع حل معضلة N+1. أمثلة كاملة للبديلين (Django و FastAPI) مع تأكيد حاسم على أن قواعد BorrowHub دراسة حالة توضيحية وليست قواعد مفروضة.',
    tags: ['Services', 'Selectors', 'Business Logic', 'Atomic Transactions', 'select_for_update', 'Clean Architecture', 'Django', 'FastAPI'],
    contentTypes: ['code', 'checklist', 'prompt', 'diagram'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 9,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic44ServicesSelectorsHtml),
    htmlContent: topic44ServicesSelectorsHtml,

    goal: 'فصل منطق العمل إلى طبقة Services مسؤولة عن التعديل والمعاملات الذرية وطبقة Selectors مسؤولة عن القراءة المحسنة، وتطبيق قواعد العمل المشتقة من وثائق مشروع الطالب دون نسخ قواعد دراسة الحالة.',
    prerequisites: [
      'نماذج قاعدة البيانات والتهجيرات المكتملة (الموضوع 41 أو الموضوع 42)',
      'نظام المصادقة والصلاحيات المعتمد (الموضوع 43)',
      'شروط وقواعد العمل المعتمدة في وثيقتي docs/PRD.md و docs/SRS.md (الموضوعان 03 و 04)'
    ],
    steps: [
      '1. حدد العمليات التغييرية في مشروعك التي تتطلب تعديل عدة جداول أو تطبيق شروط تحقق متتالية.',
      '2. أنشئ مجلد services/ وصغ دوال الخدمات لتنفيذ العمليات داخل معاملة ذرية (transaction.atomic في Django أو session.begin في FastAPI).',
      '3. حدّد قاعدة التنافس أولًا واختر قيدًا أو تحديثًا شرطيًا أو قفلًا للسجل المشترك بناءً عليها.',
      '4. أنشئ مجلد selectors/ وصغ دوال القراءة النقية التي تجلب البيانات وتطبق الفلاتر دون إحداث أي أثر جانبي.',
      '5. قِس استعلامات القائمة، واستعمل التحميل المسبق المناسب فقط إذا رأيت تكرارًا مثل N+1، ثم أعد القياس.',
      '6. اربط Controllers أو ViewSets بطبقتي Services و Selectors وتأكد من بقائها نحيفة (Thin Views) تقتصر على النقل.',
      '7. اكتب اختبارات وحدة لقواعد العمل وتأكد من حدوث تراجع تلقائي (Rollback) عند فشل أي شرط، ووثّق ذلك في docs/SERVICES_SELECTORS_ARCHITECTURE.md.'
    ],
    promptRefs: [
      'prompt-28-spec-kit-per-feature',
      'prompt-30-github-handoff'
    ],
    outputs: [
      'backend/app/services/ أو backend/apps/*/services.py',
      'backend/app/selectors/ أو backend/apps/*/selectors.py',
      'docs/SERVICES_SELECTORS_ARCHITECTURE.md',
      'tests/test_services_business_rules.py'
    ],
    checklist: [
      'الفصل التام بين العمليات التغييرية (Services) واستعلامات القراءة النقية (Selectors).',
      'إدارة المعاملات الذرية (Atomic Transactions) وضمان تراجع التغييرات فوراً عند حدوث أي خطأ.',
      'استخدام قفل السجلات (select_for_update) لمنع حالات السباق وتضارب البيانات المتزامنة.',
      'القضاء على مشكلة N+1 Queries في طبقة Selectors باستخدام التحميل المسبق المناسب.',
      'الالتزام الصارم بعدم نسخ قواعد BorrowHub الخاصة (مثل حد الإعارتين و10 أيام) كقواعد إلزامية لمشروع الطالب.',
      'كتابة اختبارات وحدة تثبت صحة تنفيذ قواعد العمل وحالات التراجع وتوثيق المعمارية في docs/SERVICES_SELECTORS_ARCHITECTURE.md.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 44,
  },
];
