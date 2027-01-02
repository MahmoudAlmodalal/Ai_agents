import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';
import {renderQaEvidenceChoice,qaEvidenceChoiceReturn} from '../../qaEvidenceChoice';

/* =========================================================================
 * TICKET 16: MEASURED DATABASE PERFORMANCE, CONDITIONAL REDIS, AND QA
 * Sequence positions: 47–49
 * ========================================================================= */

export const topic47DatabasePerformanceHtml = `
<section id="topic-47-database-performance" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 47 · ما بعد تكامل التطبيق</span>
    <span class="step-pill">قياس قبل التحسين</span>
  </div>
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">هندسة أداء قاعدة البيانات: قِس ثم عالج</h2>
      <div class="step-subtitle">استخدم أثرًا قابلًا لإعادة القياس لمعالجة N+1 أو اختيار فهرس أو فحص التزامن</div>
    </div>
  </div>

  <div class="callout warning my-6">
    <div class="callout-header"><span class="callout-icon">⚠️</span><span>لا تبدأ بقائمة تحسينات جاهزة</span></div>
    <p class="leading-7">بطء شاشة واحدة لا يثبت أن قاعدة البيانات هي السبب. حدّد رحلة مستخدم بطيئة، ثم افصل زمن الشبكة والخادم وقاعدة البيانات، وسجّل خط أساس على بيانات وحجم استخدام يمثلان مشروعك. لا تضف فهرسًا أو تخزينًا مؤقتًا أو اتصالات أكثر قبل وجود قياس يبرر ذلك.</p>
  </div>

  <div class="content-block">
    <h3>1. أنشئ خط أساس يمكن تكراره</h3>
    <p>اختر استعلامًا أو رحلة مرتبطة بمعيار أداء موثق في SRS، مثل فتح قائمة بصفحاتها أو البحث عن سجل. سجّل البيئة وحجم البيانات ونص الاستعلام أو بصمته، وعدد الاستعلامات، وزمن قاعدة البيانات وزمن الرحلة، وعدد الأخطاء. استخدم p50 وp95 عند تكرار الطلبات بدل الاستناد إلى أسرع محاولة أو لقطة واحدة. لا تقارن نتائج بيئتين مختلفتين أو تغييرات على أحجام بيانات مختلفة.</p>
    <ul class="list-disc list-inside space-y-2 leading-7">
      <li>نفّذ السيناريو نفسه قبل التغيير وبعده، مع إعدادات وبيانات متقاربة.</li>
      <li>افحص خطة الاستعلام والصفوف المقروءة، لا الزمن وحده؛ نتيجة القياس تتأثر بالجهاز والذاكرة وحالة التخزين المؤقت.</li>
      <li>لا تشغّل <code>EXPLAIN ANALYZE</code> على استعلام كتابة في قاعدة إنتاج؛ فهو ينفّذ الاستعلام. استخدم بيئة آمنة أو خطة لا تنفذ الكتابة.</li>
    </ul>
  </div>

  <div class="content-block mt-8">
    <h3>2. عالج N+1 حين يثبتها عدّ الاستعلامات</h3>
    <p>إذا كانت الصفحة تجلب قائمة ثم تصدر استعلامًا منفصلًا لعلاقة لكل صف، افحص ارتباط عدد الاستعلامات بعدد العناصر. قارن الأثر قبل التغيير وبعده مع إبقاء الحقول والصفحات والسلوك كما هو. عند ثبوت النمط، استخدم JOIN أو التحميل المسبق الملائم لعلاقة ORM؛ في Django مثلًا يختلف <code>select_related</code> للعلاقات المفردة عن <code>prefetch_related</code> للمجموعات. أعد تشغيل السيناريو وتأكد من أن العدد انخفض وأن البيانات ما زالت مطابقة.</p>
    <section class="my-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4" aria-labelledby="db-n-plus-one-example">
      <h4 id="db-n-plus-one-example" class="mb-2 font-black text-[var(--text-main)]">مثال: لماذا تتحول ٢٠ معدّة إلى ٢١ استعلامًا؟</h4>
      <p>تعرض قائمة BorrowHub كل معدّة مع اسم فئتها. افترض أن الفئة مرتبطة بحقل مفتاح أجنبي اسمه <code dir="ltr">category</code>، وأن القراءة لا تستخدم تخزينًا مؤقتًا.</p>
      <ul class="my-3 list-disc space-y-2 ps-5 leading-7">
        <li><strong>قبل:</strong> استعلام للقائمة، ثم استعلام منفصل لاسم الفئة لكل معدّة. عند عرض ٥ معدات يصبح العدد ٦، وعند عرض ٢٠ يصبح ٢١. الزيادة مع عدد الصفوف هي علامة <bdi>N+1</bdi>.</li>
        <li><strong>بعد:</strong> استخدم <code dir="ltr">select_related('category')</code> في استعلام القائمة ليقرأ المعدات وفئاتها معًا. في هذا المثال تصبح قراءة القائمة والفئات استعلامًا واحدًا في الحالتين؛ لا نحسب هنا استعلام عدّ النتائج أو الجلسة.</li>
        <li><strong>التحقق:</strong> في قاعدة اختبار، شغّل الحالتين على البيانات نفسها. تأكد أن المعرّفات وأسماء الفئات وترتيب النتائج لم تتغيّر، ثم سجّل عدد الاستعلامات. إذا أردت القول إن الشاشة أصبحت أسرع، قِس زمن الرحلة أيضًا؛ عدد أقل لا يثبت زمنًا أقل.</li>
      </ul>
      <p class="text-sm text-[var(--text-muted)]">هذه أعداد توضيحية، وليست قياس أداء لمشروع بعينه.</p>
      <a href="#db-query-count-lab" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">جرّب عدّ الاستعلامات فعليًا في مختبر محلي</a>
    </section>
    <section class="my-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4" aria-labelledby="db-query-count-lab">
      <h4 id="db-query-count-lab" class="text-lg font-black">مختبر N+1: قِس عدد الاستعلامات وقارن النتائج بنفسك</h4>
      <p class="mt-2 leading-7">نعمل جدول فئات وثاني لـ20 معدّة ببيانات اصطناعية في SQLite بالذاكرة. نقرأ المعرّف واسم الفئة بنفس ترتيب المعرّفات، مرة باستعلام منفصل للفئة لكل معدّة ومرة بـJOIN. لا نحتاج Django أو PostgreSQL أو حسابًا خارجيًا؛ هاد نموذج للفرق في الاستعلامات، مش اختبار ORM.</p>
      <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> عند طلب 5 و20 معدّة، شو عدد عبارات <code dir="ltr">SELECT</code> في كل أسلوب؟ هل عدد أقل بكفي إذا تغيّرت الصفوف المعروضة؟</p>
      <p class="mt-2 leading-7">انسخ المقطع كاملًا لملف تدريبي جديد <bdi dir="ltr"><code>query_count_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python query_count_lab.py</code></bdi> (Python 3.11 أو 3.12، بدون <code dir="ltr">-O</code>). ما بده قاعدة بيانات مشروعك. نفعّل تتبّع SQL فقط أثناء القراءة، وليس عند إنشاء الجداول أو إدخال البيانات. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header">
          <span class="code-lang">Python / SQLite · query_count_lab.py</span>
          <button class="copy-btn" type="button" aria-label="نسخ مختبر عد الاستعلامات N+1">نسخ</button>
        </div>
        <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("PRAGMA foreign_keys = ON")
    db.execute("CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT NOT NULL)")
    db.execute("CREATE TABLE equipment (id INTEGER PRIMARY KEY, category_id INTEGER NOT NULL REFERENCES categories(id))")
    db.executemany("INSERT INTO categories VALUES (?, ?)", [
        (1, "Camera"), (2, "Audio"), (3, "Sensors")
    ])
    db.executemany("INSERT INTO equipment VALUES (?, ?)", [
        (i, 1 + (i % 3)) for i in range(1, 21)
    ])
    db.commit()

    def per_row(limit):
        items = db.execute(
            "SELECT id, category_id FROM equipment ORDER BY id LIMIT ?",
            (limit,)
        ).fetchall()
        return [
            (item_id, db.execute(
                "SELECT name FROM categories WHERE id = ?", (category_id,)
            ).fetchone()[0])
            for item_id, category_id in items
        ]

    def joined(limit):
        return db.execute(
            "SELECT e.id, c.name FROM equipment e "
            "JOIN categories c ON c.id = e.category_id "
            "ORDER BY e.id LIMIT ?", (limit,)
        ).fetchall()

    def measure(read, limit):
        queries = []
        db.set_trace_callback(queries.append)
        try:
            rows = read(limit)
        finally:
            db.set_trace_callback(None)
        assert all(sql.lstrip().upper().startswith("SELECT ") for sql in queries)
        return rows, len(queries)

    for limit in (5, 20):
        before, count_before = measure(per_row, limit)
        after, count_after = measure(joined, limit)
        assert len(before) == len(after) == limit
        assert before == after
        assert count_before == limit + 1 and count_after == 1
        print(f"{limit} rows: {count_before} -&gt; {count_after}; same rows=True")</code></pre>
      </div>
      <div class="grid gap-2 sm:grid-cols-2 my-3 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">5 معدات</strong><bdi dir="ltr"><code>6 → 1</code></bdi> عبارة قراءة؛ نفس الصفوف ونفس الترتيب.</div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">20 معدّة</strong><bdi dir="ltr"><code>21 → 1</code></bdi> عبارة قراءة؛ نفس الصفوف ونفس الترتيب.</div>
      </div>
      <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> القيم أعلاه متوقعة من بيانات التدريب. انسخ سطرَي التشغيل الفعليين في تقريرك. إذا لم تتطابق الصفوف أو فشل عدّ الاستعلامات، لا تسجّل نجاح التحسين. تتبّعنا عبارات القراءة المنفّذة داخل الدالتين فقط، وليس الزمن أو استعلامات API أو الجلسات أو العدّ الكلي للصفحات. لا تستنتج سرعة شاشة أو تحسّنًا في PostgreSQL من هذا المختبر؛ قِس مشروعك الحقيقي في بيئة اختبار ممثلة.</p>
      <a href="#db-n-plus-one-example" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع للمثال الخاص بتحميل العلاقات في ORM</a>
      <!-- reader-example-return:db-query-count-lab -->
    </section>
    <section class="my-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-django-prefetch-filter-proof">
      <h4 id="db-django-prefetch-filter-proof" class="text-lg font-black">مختبر Django: أضفت prefetch_related، ليش صار عدد الاستعلامات أكبر؟</h4>
      <p class="mt-2 leading-7">في المختبر السابق قارنا SQL مباشرة. الآن عندنا علاقة عكسية في ORM: بعرض كل فئة ومعها المعدات المتاحة فقط حتى لو كانت قائمة المعدات فارغة. <bdi dir="ltr"><code>prefetch_related("items")</code></bdi> يقرأ جميع المعدات المرتبطة مقدمًا، لكن استدعاء <bdi dir="ltr"><code>category.items.filter(available=True)</code></bdi> ينشئ استعلامًا جديدًا لكل فئة، بدل استعمال قائمة النتائج المحمّلة لكل علاقة كما هي. استبدال filter بـ all يقلل عدد الاستعلامات لكنه يغيّر معنى الشاشة ويعرض معدات غير متاحة.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-3">
        <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>A</strong><p class="mt-1 text-sm leading-7">متاحة CAM-1 وCAM-2، وغير متاحة CAM-9. المطلوب عرض الأولى والثانية بالترتيب.</p></div>
        <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>B</strong><p class="mt-1 text-sm leading-7">MIC-1 غير متاحة. الفئة نفسها تظهر وقائمتها فارغة.</p></div>
        <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>C</strong><p class="mt-1 text-sm leading-7">لا معدات مرتبطة أصلًا. الفئة نفسها تظهر وقائمتها فارغة.</p></div>
      </div>
      <p class="mt-2 leading-7">نقارن ثلاث طرق: filter لكل فئة، تحميل كامل ثم filter لكل فئة (العمل الزائد)، و<bdi dir="ltr"><code>Prefetch</code></bdi> باستعلام مفلتر واسم واضح <bdi dir="ltr"><code>to_attr="available_items"</code></bdi> حتى نقرأ القائمة المحددة دون تغيير معنى العلاقة الكاملة. توقّع عدد استعلامات القراءة لفئة واحدة ثم ثلاث فئات. هل الطريقتان السريعتان تعيدان نفس الصفوف؟ ثم توقّع: إذا غيّرنا حالة CAM-1 باستعلام مستقل بعد التحميل، هل تظهر النتيجة الجديدة في كائن الفئة القديم؟ وهل تحديث الفئة يعيد بناء كلتا القائمتين؟</p>
      <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>django_prefetch_filter_lab.py</code></bdi> في مجلد تدريب مستقل وجهّز Django 5.2 داخل بيئة افتراضية منفصلة؛ شغّل <code dir="ltr">python django_prefetch_filter_lab.py</code> دون <code dir="ltr">-O</code>. الإعداد يشغّل SQLite بالذاكرة فقط، لا تستخدم manage.py shell أو إعدادات مشروعك. نعدّ استعلامات SELECT داخل القياس باستخدام CaptureQueriesContext؛ إنشاء الجداول والبيانات والتعديل التدريبي خارج قياسات SELECT.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python / Django 5.2 · django_prefetch_filter_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تحميل العلاقات المفلترة">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import django
from django.conf import settings

settings.configure(
    SECRET_KEY="training-only-not-for-deployment",
    INSTALLED_APPS=[],
    DATABASES={"default": {"ENGINE": "django.db.backends.sqlite3", "NAME": ":memory:"}},
    DEFAULT_AUTO_FIELD="django.db.models.AutoField",
)
django.setup()

from django.db import connection, models
from django.db.models import Prefetch
from django.test.utils import CaptureQueriesContext


class Category(models.Model):
    code = models.CharField(max_length=20, unique=True)

    class Meta:
        app_label = "training"


class Equipment(models.Model):
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="items")
    code = models.CharField(max_length=20, unique=True)
    available = models.BooleanField()

    class Meta:
        app_label = "training"
        ordering = ["code"]


try:
    with connection.schema_editor() as schema:
        schema.create_model(Category)
        schema.create_model(Equipment)
    a, b, c = [Category.objects.create(code=code) for code in ("A", "B", "C")]
    Equipment.objects.bulk_create([
        Equipment(category=a, code="CAM-2", available=True),
        Equipment(category=a, code="CAM-9", available=False),
        Equipment(category=a, code="CAM-1", available=True),
        Equipment(category=b, code="MIC-1", available=False),
    ])
    expected = [("A", ["CAM-1", "CAM-2"]), ("B", []), ("C", [])]

    def base(limit):
        return Category.objects.order_by("code")[:limit]

    def rows(categories, children):
        return [(category.code, [item.code for item in children(category)])
                for category in categories]

    def measure(read):
        with CaptureQueriesContext(connection) as captured:
            result = read()
        assert all(query["sql"].lstrip().upper().startswith("SELECT")
                   for query in captured.captured_queries)
        return result, len(captured)

    def ordinary(limit):
        return rows(base(limit), lambda category: category.items.filter(available=True))

    def wrong_prefetch(limit):
        return rows(base(limit).prefetch_related("items"),
                    lambda category: category.items.filter(available=True))

    def filtered_categories(limit):
        return base(limit).prefetch_related(Prefetch(
            "items", queryset=Equipment.objects.filter(available=True).order_by("code"),
            to_attr="available_items",
        ))

    def filtered_prefetch(limit):
        return rows(filtered_categories(limit), lambda category: category.available_items)

    for limit in (1, 3):
        baseline, count_baseline = measure(lambda: ordinary(limit))
        extra, count_extra = measure(lambda: wrong_prefetch(limit))
        result, count_result = measure(lambda: filtered_prefetch(limit))
        assert baseline == extra == result == expected[:limit]
        assert (count_baseline, count_extra, count_result) == (1 + limit, 2 + limit, 2)
        print(f"{limit} groups: {count_baseline}/{count_extra}/{count_result}; exact same filtered rows")

    all_rows, all_count = measure(lambda: rows(base(3).prefetch_related("items"),
                                             lambda category: category.items.all()))
    assert all_count == 2
    assert all_rows == [("A", ["CAM-1", "CAM-2", "CAM-9"]), ("B", ["MIC-1"]), ("C", [])]
    assert all_rows != expected
    print("all() after ordinary prefetch: 2 queries, WRONG rows for available-only view")

    loaded, load_count = measure(lambda: list(filtered_categories(3)))
    assert load_count == 2
    filtered, filtered_count = measure(lambda: rows(loaded, lambda category: category.available_items))
    full, full_count = measure(lambda: rows(loaded, lambda category: category.items.all()))
    assert filtered == expected and filtered_count == 0
    assert full == all_rows and full_count == 3
    print("to_attr: filtered list 0 new queries; full relation still complete, 3 new queries")
    # One explicit write through a different queryset in this in-memory fixture.
    ordinary_a, ordinary_load = measure(lambda: Category.objects.prefetch_related("items").get(pk=a.pk))
    assert ordinary_load == 2

    affected = Equipment.objects.filter(code="CAM-1").update(available=False)
    assert affected == 1

    def available_from_relation(category):
        return [item.code for item in category.items.all() if item.available]

    old_filtered, old_count = measure(lambda: rows(loaded, lambda category: category.available_items))
    old_ordinary, ordinary_count = measure(lambda: available_from_relation(ordinary_a))
    assert old_filtered == expected and old_count == 0
    assert old_ordinary == ["CAM-1", "CAM-2"] and ordinary_count == 0
    print("after write: both cached views still CAM-1/CAM-2, 0 reads")

    # Refresh the parent objects, then compare their two different caches.
    _, custom_refresh = measure(loaded[0].refresh_from_db)
    _, ordinary_refresh = measure(ordinary_a.refresh_from_db)
    assert custom_refresh == ordinary_refresh == 1
    custom_after, custom_count = measure(lambda: rows(loaded, lambda category: category.available_items))
    ordinary_after, relation_count = measure(lambda: available_from_relation(ordinary_a))
    assert custom_after == expected and custom_count == 0
    assert ordinary_after == ["CAM-2"] and relation_count == 1
    print("parent refresh: to_attr still old; ordinary relation reads CAM-2")

    fresh, fresh_count = measure(lambda: filtered_prefetch(3))
    assert fresh == [("A", ["CAM-2"]), ("B", []), ("C", [])]
    assert fresh_count == 2
    flags = list(Equipment.objects.order_by("code").values_list("code", "available"))
    assert flags == [("CAM-1", False), ("CAM-2", True), ("CAM-9", False), ("MIC-1", False)]
    print("fresh filtered load: CAM-2; B/C empty, 2 reads; four rows intact")
    print("isolated Django SQLite reads and one write; latency, PostgreSQL and API NOT RUN")
finally:
    connection.close()</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القياسات والصفوف المتوقعة</summary>
        <ul class="list-disc space-y-2 ps-5 leading-7">
          <li>فئة واحدة: قبل 2، تحميل الكل ثم filter يزيدها إلى 3، وPrefetch المفلتر 2. على هذه العينة الصغيرة لم ينخفض العدد مقارنة بالأصل.</li>
          <li>ثلاث فئات: قبل 4، التحميل الكامل ثم filter يرفعها إلى 5، والتحميل المفلتر 2. الثلاث ترجع A مع CAM-1 ثم CAM-2، وB وC بقائمتين فارغتين.</li>
          <li>قراءة all بعد التحميل الكامل: 2 استعلام، لكنها ترجع أيضًا CAM-9 وMIC-1 غير المتاحتين. انخفاض العدد لا يكفي إذا تغيّرت النتيجة.</li>
          <li>بعد تحميل النسخة المفلترة، قراءة available_items لا تضيف استعلامًا، أما قراءة العلاقة الكاملة عبر items.all فتضيف 3 وتعيد جميع المعدات بالترتيب. الاسم المنفصل يوضح الفرق؛ القائمة المحمّلة ليست اشتراكًا يتحدث تلقائيًا عند أي كتابة لاحقة.</li>
          <li>بعد جعل CAM-1 غير متاحة باستعلام تحديث مستقل (صف واحد)، القراءة من أي من النسختين المحمّلتين سابقًا ترجع CAM-1 وCAM-2 دون SELECT جديد. صفر استعلام لا يعني بيانات حديثة.</li>
          <li>في هذه البيئة، refresh_from_db لكل فئة يقرأ الفئة باستعلام واحد. القراءة التالية للعلاقة العادية بعده تضيف SELECT واحدًا وترجع CAM-2 فقط بعد فلترة Python. أما available_items المخصصة عبر to_attr فتظل القائمة القديمة حتى بعد تحديث الفئة. أعد الاستعلام المفلتر نفسه: 2 SELECT تعيدان CAM-2 فقط في A وB وC فارغتين، والصفوف الأربعة محفوظة مع تغيير علم CAM-1 فقط.</li>
        </ul>
        <p class="mt-2 leading-7">في نسخة تدريبية احذف filter من الاستعلام المسبق أو اقرأ items.all بدل available_items، ولاحظ كيف يفشل فحص القيم أو عدد الاستعلامات. أعد النسخة الأصلية قبل المقارنة. لا تستبدل علاقة كاملة بقائمة مفلترة دون توثيق المعنى.</p>
      </details>
      <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> حضّر عدة فئات منها فئة لا تملك نتائج مطابقة أو معدات أصلًا، وقارن نفس حدود القائمة ومعرّفات النتائج وترتيبها وعدد الاستعلامات في <bdi dir="ltr"><code>docs/DB_PERFORMANCE_BASELINE.md</code></bdi>. بعد تعديل واحد على بيانات التدريب، افصل قراءة كائن محمّل عن الاستعلام المفلتر الجديد. هذا المثال ينفّذ ORM Django فعليًا على SQLite بالذاكرة، لا يقيس زمنًا أو ذاكرة أو حملًا أو SQL PostgreSQL أو API أو صلاحيات أو تنافسًا. قد يحمل prefetch بيانات كثيرة في الذاكرة؛ قيّم ذلك في بيئة ممثلة. سجّل «لم يُنفّذ» للطبقة التي لم تفحصها. <a href="/learn/django-backend#django-queryset-cache-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين تكرار قراءة QuerySet وإعادة الاستعلام</a>.</p>
      <!-- reader-example-return:db-django-prefetch-filter-proof -->
    </section>
    <div class="callout tip my-4">
      <div class="callout-header"><span class="callout-icon">🔎</span><span>علامة الدليل</span></div>
      <p>وثّق عدد الاستعلامات والصفوف والزمن قبل الإصلاح وبعده. لا تكتب «تم حل N+1» لمجرد إضافة دالة eager loading؛ أحيانًا يبقى استعلام زائد أو يصبح الاستعلام الواحد أكبر وأبطأ.</p>
    </div>
  </div>

  <div class="content-block mt-8">
    <h3>3. أضف فهرسًا لاستعلام مرصود، ثم قِس كلفته</h3>
    <p>ابدأ باستعلام بطيء متكرر، وافحص شروط <code>WHERE</code> والربط والترتيب وخطة التنفيذ والفهارس الموجودة. صغ فرضية محددة عن الفهرس الذي قد يساعد ذلك النمط، واختبرها ببيانات ممثلة. الفهرس يستهلك مساحة ويضيف كلفة إلى الكتابة والصيانة؛ لا يعني شيوع عمود أن فهرسته مفيدة لكل استعلام. افحص أيضًا أثره على استعلامات أخرى قبل اعتماده.</p>
    <p>هذا مثال تشخيصي فقط: استبدل أسماء الجداول والأعمدة بما في مخططك، وشغّل القراءة في بيئة آمنة. لا تنسخ فهرسًا إلى المشروع من المثال دون نتائجك.</p>
    <div class="code-container my-6" dir="ltr">
      <div class="code-header"><span class="code-lang">PostgreSQL · خطة استعلام قراءة</span><button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ المثال';},2000);})" aria-label="نسخ مثال EXPLAIN لخطة استعلام">نسخ المثال</button></div>
      <pre class="code-content"><code>EXPLAIN (ANALYZE, BUFFERS)
SELECT id, status, created_at
FROM loan_requests
WHERE status = 'pending'
ORDER BY created_at DESC
LIMIT 20;</code></pre>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="db-index-plan-proof">
    <h4 id="db-index-plan-proof" class="text-lg font-black">مختبر الفهرس: البحث وحده مش نفس البحث والترتيب</h4>
    <p class="mt-2 leading-7">نعمل 1000 طلب تمثيلي في SQLite: كل عاشر طلب بحالة pending، وبعض الطلبات لها نفس وقت الإنشاء التدريبي <bdi dir="ltr"><code>created_tick</code></bdi>. نطلب أحدث 20 طلبًا معلقًا، ونفصل تعادل الوقت بالمعرّف تنازليًا. بدنا نقارن الخطة نفسها على البيانات والاستعلام نفسيهما: بلا فهرس إضافي، ثم فهرس على الحالة فقط، ثم فهرس مركّب يدعم الحالة والترتيب.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> إذا ظهر في الخطة أن المحرك يستخدم فهرسًا للحالة، هل هذا يعني أنه لا يحتاج ترتيب النتائج؟ وهل الفهرس المركّب لازم يغيّر النتائج؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>index_plan_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python index_plan_lab.py</code></bdi> (Python 3.11+، دون <code dir="ltr">-O</code>). ينشئ قاعدة في الذاكرة فقط، ويزيل فهرس الحالة التدريبي قبل بناء المركّب للمقارنة. لا يتصل بقاعدة مشروعك ولا يحتاج حزمًا خارجية. تعطيل cache للعبارات هنا يجعل كل خطة تُحضّر من جديد بعد تغيير الفهرس.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · index_plan_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مقارنة خطة الفهرس">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

fixture = [
    (i, "pending" if i % 10 == 0 else "approved", i // 20)
    for i in range(1, 1001)
]
query = (
    "SELECT id, status, created_tick FROM loans WHERE status = ? "
    "ORDER BY created_tick DESC, id DESC LIMIT ?"
)
args = ("pending", 20)
expected = [(i, "pending", i // 20) for i in range(1000, 800, -10)]
print("SQLite:", sqlite3.sqlite_version)

with closing(sqlite3.connect(":memory:", cached_statements=0)) as db:
    db.execute(
        "CREATE TABLE loans (id INTEGER PRIMARY KEY, "
        "status TEXT NOT NULL, created_tick INTEGER NOT NULL)"
    )
    db.executemany("INSERT INTO loans VALUES (?, ?, ?)", fixture)
    db.commit()

    def inspect(label):
        plan = db.execute("EXPLAIN QUERY PLAN " + query, args).fetchall()
        rows = db.execute(query, args).fetchall()
        assert rows == expected
        print(label)
        for node in plan:
            print(" ", node[3])
        print("rows:", len(rows), "first:", rows[0][0],
              "last:", rows[-1][0], "exact match:", rows == expected)

    inspect("baseline")
    db.execute("CREATE INDEX idx_status ON loans(status)")
    inspect("status only")
    db.execute("DROP INDEX idx_status")
    db.execute(
        "CREATE INDEX idx_status_order "
        "ON loans(status, created_tick DESC, id DESC)"
    )
    inspect("composite")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">كيف تقرأ الخطط الثلاث المتوقعة؟</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7 list-none">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>بلا فهرس إضافي:</strong> نتوقع <bdi dir="ltr"><code>SCAN loans</code></bdi> مع <bdi dir="ltr"><code>TEMP B-TREE FOR ORDER BY</code></bdi> (ترتيب مؤقت).</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>فهرس الحالة:</strong> نتوقع <bdi dir="ltr"><code>SEARCH ... idx_status</code></bdi> لتحديد الطلبات المعلقة، لكن خطوة الترتيب المؤقت تبقى.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>الفهرس المركّب:</strong> نتوقع <bdi dir="ltr"><code>SEARCH ... idx_status_order</code></bdi> دون خطوة ترتيب مؤقت؛ ضمن هذا الاستعلام يغطي الفهرس أيضًا الأعمدة المقروءة.</li>
      </ol>
      <p class="mt-2 leading-7">في كل حالة نتوقع نفس 20 صفًا بالكامل: أول معرّف 1000 وآخر معرّف 810. التأكيد يفحص كل معرّف وحالة ووقت وترتيب، مش العدد فقط. سجّل النص الفعلي للخطة وإصدار SQLite؛ قد تختلف صياغتها أو يختار المحرك خطة مختلفة حسب الإصدار والإحصاءات والبيانات، لذلك لا نعتمد على تحليل نص الخطة في التطبيق.</p>
    </details>
    <p class="mt-3 leading-7"><strong>حدود الدليل:</strong> فحصنا خطة SQLite لاستعلام قراءة واحد، لا وقت التنفيذ ولا خطة PostgreSQL أو كلفة تحديث الفهرس أو مساحة التخزين. غياب الترتيب المؤقت لا يثبت سرعة الشاشة. في مشروعك جرّب الفهرس الموافق لاستعلامك على بيانات اختبار ممثلة، وقارن النتائج والخطة والزمن وكلفة الكتابة قبل اعتماده. <a href="https://www.sqlite.org/eqp.html" class="underline">مرجع قراءة خطة SQLite</a> · <a href="https://www.sqlite.org/queryplanner.html" class="underline">مرجع الفهارس والبحث والترتيب</a>.</p>
    <!-- reader-example-return:db-index-plan-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-date-range-index-proof">
    <h4 id="db-date-range-index-proof" class="text-lg font-black">مختبر الفهرس: خطة فلترة اليوم تغيّرت، بس هل النتيجة نفسها؟</h4>
    <p class="mt-2 leading-7">نفترض تقرير أحداث يوم 2027-01-02 بتوقيت UTC، لا اليوم المحلي للمستخدم. على بيانات تاريخ موحدة كنص UTC ثابت العرض، يمكن مقارنة <code dir="ltr">date(created_at)=?</code> مع نطاق نصف مفتوح يبدأ بمنتصف الليل المطلوب وينتهي حصريًا بمنتصف الليل التالي. الفهرس العادي على وقت الإنشاء قد يُمسح بدل البحث عن نطاق إذا طُبقت الدالة على العمود. قارن خطة الاستعلام والقيم، لا تستنتج السرعة من الاسم.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>date_range_index_lab.py</code></bdi> وشغّل <code dir="ltr">python date_range_index_lab.py</code> (Python 3.11+ دون <code dir="ltr">-O</code>). SQLite بالذاكرة فقط. 72 حدثًا تدريبيًا بمعدل حدث كل ساعة، وفهرس واحد على created_at ثم id؛ الاستعلامان يعيدان نفس ترتيب النتائج. بعد ذلك نضيف نصين بإزاحتين مختلفتين عمداً لنرى حدود افتراض صيغة UTC الموحدة. اطبع إصدار SQLite والنص الفعلي للخطة. تأكيدات الخطة هنا تناسب المحرك والبيانات المقاسة؛ إذا اختلفت في إصدارك سجّل الخطة الفعلية ولا تغيّر الاختبار لمجرد إجباره على النجاح.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · date_range_index_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر خطة نطاق التاريخ">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from datetime import datetime, timedelta, timezone

DAY = "2027-01-02"
START = DAY + "T00:00:00Z"
END = "2027-01-03T00:00:00Z"
DATE_QUERY = ("SELECT id FROM events WHERE date(created_at)=? "
              "ORDER BY created_at, id")
RANGE_QUERY = ("SELECT id FROM events WHERE created_at&gt;=? AND created_at&lt;? "
               "ORDER BY created_at, id")

def ids(db, sql, args):
    return [row[0] for row in db.execute(sql, args)]

def plan(db, sql, args):
    return [row[3] for row in db.execute("EXPLAIN QUERY PLAN " + sql, args)]

def utc_text(value):
    return value.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")

with closing(sqlite3.connect(":memory:", cached_statements=0)) as db:
    db.execute("CREATE TABLE events (id INTEGER PRIMARY KEY, created_at TEXT NOT NULL)")
    day_one = datetime(2027, 1, 1, tzinfo=timezone.utc)
    db.executemany("INSERT INTO events VALUES (?, ?)", [
        (i + 1, utc_text(day_one + timedelta(hours=i))) for i in range(72)
    ])
    db.execute("CREATE INDEX idx_created ON events(created_at, id)")
    # Independently expected IDs for UTC day 2, one event per hour.
    expected = list(range(25, 49))
    assert ids(db, DATE_QUERY, (DAY,)) == expected
    assert ids(db, RANGE_QUERY, (START, END)) == expected
    date_plan = plan(db, DATE_QUERY, (DAY,))
    range_plan = plan(db, RANGE_QUERY, (START, END))
    assert any("SCAN events" in step and "idx_created" in step for step in date_plan), date_plan
    assert any("SEARCH events" in step and "idx_created" in step for step in range_plan), range_plan
    print("SQLite", sqlite3.sqlite_version)
    print("function plan:", date_plan)
    print("range plan:", range_plan)
    print("canonical UTC: exact IDs 25..48 in both; 24 rows")
    inclusive = RANGE_QUERY.replace("created_at&lt;?", "created_at&lt;=?")
    assert ids(db, inclusive, (START, END)) == expected + [49]
    print("inclusive upper bound: wrongly includes 49 at next midnight")

    # Two known instants with noncanonical offset strings.
    mixed = [(73, "2027-01-01T23:30:00-02:00"),
             (74, "2027-01-02T00:15:00+02:00")]
    db.executemany("INSERT INTO events VALUES (?, ?)", mixed)
    by_date = ids(db, DATE_QUERY, (DAY,))
    by_range = ids(db, RANGE_QUERY, (START, END))
    assert set(by_date) == set(expected + [73])
    assert set(by_range) == set(expected + [74])
    assert len(by_date) == len(by_range) == 25
    print("mixed offsets: both 25; date includes 73, range includes 74")

    # Normalize these two synthetic instants, not a real migration.
    normalized = [(utc_text(datetime.fromisoformat(raw)), ident)
                  for ident, raw in mixed]
    assert normalized == [("2027-01-02T01:30:00Z", 73),
                          ("2027-01-01T22:15:00Z", 74)]
    db.executemany("UPDATE events SET created_at=? WHERE id=?", normalized)
    fixed = expected[:2] + [73] + expected[2:]
    assert ids(db, DATE_QUERY, (DAY,)) == fixed
    assert ids(db, RANGE_QUERY, (START, END)) == fixed
    assert db.execute("SELECT COUNT(*) FROM events").fetchone()[0] == 74
    print("normalized: exact same 25 IDs including 73, not 74; 74 stored rows")
    print("SQLite plans and fixture results only; timing and PostgreSQL NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الخطة والفارق في معرّفات النتائج</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>UTC موحد:</strong> 24 معرّفًا من 25 إلى 48 في الاستعلامين بنفس الترتيب. في SQLite المقاسة، date() تستخدم SCAN للفهرس، والنطاق يستخدم SEARCH على idx_created؛ الفهرس نفسه موجود في كليهما.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>الحد الأعلى الحصري:</strong> استعمال &lt;= بدل &lt; يضيف 49 عند منتصف ليلة اليوم التالي. هذا ليس تحسينًا مكافئًا، مهما كانت الخطة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>إزاحات مختلطة:</strong> 73 يمثل 01:30 UTC في يوم 2، و74 يمثل 22:15 UTC في يوم 1. تاريخ SQLite المحوّل إلى UTC يعيد 73 ويستبعد 74؛ مقارنة النص بالنطاق تُسقط 73 وتضيف 74. العدد 25 متساوٍ في الحالتين، لكن المعرّفات مختلفة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تصحيح مدخلات العينة:</strong> نحول النصين ذوي الإزاحة المعلومة إلى UTC ثابت العرض، ثم نعيد الفحص؛ نفس 25 معرّفًا تشمل 73 ولا تشمل 74 وبنفس الترتيب، وكل 74 صفًا ما زالت موجودة. لا نعمم تحويل بيانات الإنتاج دون معرفة المعنى الأصلي.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في مشروعك ثبّت نوع الوقت/صيغة التخزين ومنطقة التقرير ومعنى الحدود قبل تغيير الاستعلام. إذا كان التقرير لليوم المحلي، احسب حدود اللحظات وفق المنطقة المطلوبة ولا تفترض أن كل يوم 24 ساعة. سجّل المعرّفات والنتيجة والخطة الفعلية في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi>، ثم قِس الأداء على بيانات ممثلة. قد تختلف الخطة مع إصدار أو إحصاءات أو نوع فهرس آخر؛ لا توجد هنا خطة PostgreSQL أو قياس زمن/تكلفة كتابة أو ترحيل بيانات إنتاج. المراجع: <a href="https://www.sqlite.org/eqp.html" class="underline">SQLite: SCAN وSEARCH</a> · <a href="https://www.sqlite.org/lang_datefunc.html" class="underline">SQLite: دوال التاريخ والإزاحة</a> · <a href="/learn/backend-architecture-api-contracts#api-local-wall-time-proof" class="inline-flex min-h-[44px] items-center underline">راجع معنى الوقت المحلي في عقد API</a>.</p>
    <!-- reader-example-return:db-date-range-index-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-join-aggregate-proof">
    <h4 id="db-join-aggregate-proof" class="text-lg font-black">مختبر: JOIN واحد بدل عدة استعلامات، بس الأعداد تضاعفت</h4>
    <p class="mt-2 leading-7">في تقرير تدريبي لمعدات BorrowHub نريد لكل معدّة عدد سجلات الإعارة، مجموع كمياتها، وعدد سجلات الصيانة. المعدّة A لها إعارتان بكميّة 2 لكل واحدة، وسجلا صيانة. B لها إعارة واحدة بكمية 1 ولا صيانة. C لا سجلات لها. كل البيانات معروفة وكاملة في هذه العينة فقط.</p>
    <p class="mt-2 leading-7">عند ربط الإعارات والصيانة مباشرةً بنفس المعدّة، كل إعارة A تُقرَن بكل سجل صيانة لها؛ ينتج 4 صفوف بدل صفّين. قبل تشغيل الكود، توقّع هل <bdi dir="ltr"><code>COUNT(DISTINCT id)</code></bdi> و<bdi dir="ltr"><code>SUM(DISTINCT qty)</code></bdi> يحلان المشكلة نفسها؟ قارن بحساب مجموع كل علاقة قبل ربطها.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ربط الصفوف التفصيلية للمعدّة A</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">L1 × M1
L1 × M2
L2 × M1
L2 × M2</pre><p>القيم تتكرر بسبب العلاقات، مش لأن معدات أو طلبات جديدة أُنشئت.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ربط تجميع مستقل لكل علاقة</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">A: (2 loans, qty 4)
A: (2 maintenance)</pre><p>صف واحد لكل مفتاح في كل تجميع ثم ربطهما بالمعدّة.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>join_aggregate_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python join_aggregate_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). ينشئ ثلاث جداول SQLite معزولة في الذاكرة ولا يتصل بقاعدة مشروعك.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · join_aggregate_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تجميع العلاقات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript('''
        PRAGMA foreign_keys = ON;
        CREATE TABLE equipment (id TEXT PRIMARY KEY);
        CREATE TABLE loans (
          id TEXT PRIMARY KEY,
          item_id TEXT NOT NULL REFERENCES equipment(id),
          qty INTEGER NOT NULL CHECK(qty &gt; 0)
        );
        CREATE TABLE maintenance (
          id TEXT PRIMARY KEY,
          item_id TEXT NOT NULL REFERENCES equipment(id)
        );
        INSERT INTO equipment VALUES ('A'), ('B'), ('C');
        INSERT INTO loans VALUES ('L1','A',2), ('L2','A',2), ('L3','B',1);
        INSERT INTO maintenance VALUES ('M1','A'), ('M2','A');
    ''')
    joined = '''
        FROM equipment e
        LEFT JOIN loans l ON l.item_id = e.id
        LEFT JOIN maintenance m ON m.item_id = e.id
        GROUP BY e.id ORDER BY e.id
    '''
    naive = db.execute('''
      SELECT e.id, COUNT(l.id), COALESCE(SUM(l.qty),0),
             COUNT(m.id)
    ''' + joined).fetchall()
    distinct = db.execute('''
      SELECT e.id, COUNT(DISTINCT l.id),
             COALESCE(SUM(DISTINCT l.qty),0),
             COUNT(DISTINCT m.id)
    ''' + joined).fetchall()
    correct = db.execute('''
      WITH loan_totals AS (
        SELECT item_id, COUNT(*) AS n, SUM(qty) AS qty
        FROM loans GROUP BY item_id
      ), maintenance_totals AS (
        SELECT item_id, COUNT(*) AS n
        FROM maintenance GROUP BY item_id
      )
      SELECT e.id, COALESCE(l.n,0), COALESCE(l.qty,0),
             COALESCE(m.n,0)
      FROM equipment e
      LEFT JOIN loan_totals l ON l.item_id = e.id
      LEFT JOIN maintenance_totals m ON m.item_id = e.id
      ORDER BY e.id
    ''').fetchall()
    print("naive:", naive)
    print("distinct:", distinct)
    print("pre-aggregate:", correct)
    assert naive == [('A',4,8,4), ('B',1,1,0), ('C',0,0,0)]
    assert distinct == [('A',2,2,2), ('B',1,1,0), ('C',0,0,0)]
    assert correct == [('A',2,4,2), ('B',1,1,0), ('C',0,0,0)]
    # Add one synthetic loan with another quantity for A.
    db.execute("INSERT INTO loans VALUES ('L4','A',3)")
    # This breakdown is valid for one row per item AND quantity,
    # but it is not one row per item.
    breakdown = """
      WITH by_quantity AS (
        SELECT item_id, qty, COUNT(*) AS n, SUM(qty) AS total_qty
        FROM loans GROUP BY item_id, qty
      ), maintenance_totals AS (
        SELECT item_id, COUNT(*) AS n FROM maintenance GROUP BY item_id
      )
    """
    mixed_grain = breakdown + """
      SELECT e.id, l.qty, COALESCE(l.n,0),
             COALESCE(l.total_qty,0), COALESCE(m.n,0)
      FROM equipment e LEFT JOIN by_quantity l ON l.item_id=e.id
      LEFT JOIN maintenance_totals m ON m.item_id=e.id
      ORDER BY e.id, l.qty
    """
    fine = db.execute(mixed_grain).fetchall()
    assert fine == [
        ("A",2,2,4,2), ("A",3,1,3,2), ("B",1,1,1,0), ("C",None,0,0,0)
    ]
    print("mixed grain:", fine)

    # Grouping after the join restores row count but repeats maintenance.
    late = db.execute("""
      SELECT id, SUM(n), SUM(qty_sum), SUM(maintenance_count) FROM (
    """ + breakdown + """
      SELECT e.id AS id, COALESCE(l.n,0) AS n,
             COALESCE(l.total_qty,0) AS qty_sum,
             COALESCE(m.n,0) AS maintenance_count
      FROM equipment e LEFT JOIN by_quantity l ON l.item_id=e.id
      LEFT JOIN maintenance_totals m ON m.item_id=e.id
    ) GROUP BY id ORDER BY id
    """).fetchall()
    assert late == [("A",3,7,4), ("B",1,1,0), ("C",0,0,0)]
    print("late regroup:", late)

    # Roll the breakdown up independently to one row per item first.
    rolled = db.execute(breakdown + """,
      loan_by_item AS (
        SELECT item_id, SUM(n) AS n, SUM(total_qty) AS total_qty
        FROM by_quantity GROUP BY item_id
      )
      SELECT e.id, COALESCE(l.n,0), COALESCE(l.total_qty,0),
             COALESCE(m.n,0)
      FROM equipment e LEFT JOIN loan_by_item l ON l.item_id=e.id
      LEFT JOIN maintenance_totals m ON m.item_id=e.id
      ORDER BY e.id
    """).fetchall()
    assert len(late) == len(rolled) == 3
    assert rolled == [("A",3,7,2), ("B",1,1,0), ("C",0,0,0)]
    assert db.execute("SELECT id,item_id,qty FROM loans ORDER BY id").fetchall() == [
        ("L1","A",2), ("L2","A",2), ("L3","B",1), ("L4","A",3)
    ]
    assert db.execute("SELECT id,item_id FROM maintenance ORDER BY id").fetchall() == [
        ("M1","A"), ("M2","A")
    ]
    print("roll up before join:", rolled)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الأعداد والمجموع الفعلي المتوقع</summary>
      <p class="mt-2 text-sm leading-7">ترتيب الأرقام: عدد سجلات الإعارة، مجموع كمياتها، عدد سجلات الصيانة.</p>
      <ol class="mt-3 grid gap-2 sm:grid-cols-3 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>JOIN مباشر</strong><bdi dir="ltr" class="block">A: (4, 8, 4)</bdi> الأعداد والمجموع تضاعفوا.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>DISTINCT لكل القيم</strong><bdi dir="ltr" class="block">A: (2, 2, 2)</bdi> عدد المعرفات صحيح، لكن الكميتان متساويتان فاختفت كمية إعارة حقيقية من المجموع.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تجميع قبل الربط</strong><bdi dir="ltr" class="block">A: (2, 4, 2)</bdi> يطابق البيانات الأصلية.</li>
      </ol>
      <p class="mt-3 leading-7">في الثلاثة تبقى B <bdi dir="ltr">(1, 1, 0)</bdi> وC <bdi dir="ltr">(0, 0, 0)</bdi>. بقاء عدد الصفوف النهائية صحيحًا أو صحة B وحدها لا يثبت صحة A. استخدام COALESCE للصفر هنا قرار لأن السجلات كاملة ولا سجلات مرتبطة تعني صفرًا في المثال؛ ليس بديلًا عن تمييز المجهول من الصفر.</p>
      <p class="mt-3 leading-7"><strong>انتبه لمستوى التجميع:</strong> نضيف إعارة L4 للمعدّة A بكمية 3، فتصير إعاراتها 3 ومجموعها 7، والصيانتان كما هما. تجميع الإعارات حسب (المعدّة، الكمية) يعطي مجموعتين صحيحتين لـ A: كميتا 2 (إعارتان، 4 وحدات) وكمية 3 (إعارة واحدة). لكن ربطهما بتجميع الصيانة حسب المعدّة فقط يعطي صفين لـ A، وكل صف يحمل عدد الصيانات 2. إعادة GROUP BY بعد الربط تعيد تقريرًا من ثلاثة صفوف، لكن A فيها (3،7،4) بدل (3،7،2). التجميع المسبق وحده مش ضمان: هل كل علاقة صارت صفًا واحدًا لكل مفتاح ربط؟</p>
      <p class="mt-2 leading-7">نجمّع نتيجة الإعارات الدقيقة مرة أخرى حسب المعدّة قبل الربط باستخدام SUM للأعداد والمجاميع؛ COUNT(*) على نتيجة التجميع الأول يعدّ مجموعتي كمية فقط وليس ثلاث إعارات. نقرأ المعرّفات الفعلية ونثبت عدم إضافة صيانة أو حذف إعارة، ثم نقارن:</p>
      <pre dir="ltr" class="mt-2 overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6">late regroup: A (3, 7, 4)
roll up before join: A (3, 7, 2)
B (1, 1, 0), C (0, 0, 0) in both</pre>
      <p class="mt-2 text-sm leading-7">الجدولان النهائيان لهما العدد نفسه من الصفوف والمجموع نفسه للإعارات. الخلل فقط في عدد الصيانة. قبل القياس اكتب ما يمثّله الصف الواحد واحصر مفتاح الربط والتعددية المطلوبة، ولا تجمع القياسات غير القابلة للجمع بالطريقة نفسها.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> قارن المعرّفات والأعداد والمجاميع قبل تحسين الاستعلام وبعده، بما فيها حالتان متعددتان وقيمتان متساويتان وصف بلا علاقات. لا تعتمد تحسينًا إذا اختلفت النتيجة المطلوبة. هذا المختبر يثبت قيم استعلامات SQLite على البيانات المعطاة فقط، لا يقيس الزمن أو يختبر PostgreSQL أو يثبت أن التجميع هو الأسرع. هذه أعداد سجلات وكميات إعارة في تقرير تدريبي، لا رصيد المخزون الحالي.</p>
    <!-- reader-example-return:db-join-aggregate-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-union-event-identity-proof">
    <h4 id="db-union-event-identity-proof" class="text-lg font-black">مختبر SQL: هل UNION يحذف التكرار الصحيح أم يحذف حركة حقيقية؟</h4>
    <p class="mt-2 leading-7">مصدران تدريبيان لحركات معدات BorrowHub يتشاركان نطاق معرف الحدث نفسه. نفترض عقدًا محددًا: نسختان بالمعرّف نفسه وبكل تفاصيل الحركة نفسها تعنيان إعادة نفس الحدث؛ المعرّف نفسه مع معدّة أو كمية مختلفة تعارض يمنع إعداد التقرير. يجب إثبات أن نطاق الهوية مشترك قبل تطبيق هذه القاعدة؛ معرفات محلية متشابهة في مصدرين مستقلين تحتاج مُعرّفًا مركبًا أو مرجعًا معتمدًا.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>مصدر A</strong><p dir="ltr" class="font-mono">E1 · CAM · +2<br>E2 · CAM · +2</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>مصدر B</strong><p dir="ltr" class="font-mono">E2 · CAM · +2<br>E3 · TRIPOD · -1</p></div>
    </div>
    <p class="mt-2 leading-7">توقّع مجموع CAM إذا حذفنا الصفوف المتساوية بـ UNION بعد إسقاط المعرّف، وإذا جمعنا كل النسخ بـ UNION ALL، وإذا قارنا الهوية والتفاصيل أولًا. ماذا يظهر لو وصلت نسخة E2 بقيمة +5 أو بمعدّة مختلفة مع نفس الكمية؟</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>union_event_identity_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python union_event_identity_lab.py</code></bdi> باستخدام Python 3.11+ ومكتبة sqlite3 القياسية داخل مجلد مستقل. ينشئ جدولين في SQLite بالذاكرة فقط، لا يتصل بأي قاعدة مشروع. إذا تعطلت التأكيدات بـ -O أو PYTHONOPTIMIZE يتوقف قبل التجربة، ورسالة Checks not run تعني «لم يُنفّذ»، لا نجاحًا. مثال للنسخ، لا تنزيل مستقل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · union_event_identity_lab.py</span><button type="button" class="copy-btn" aria-label="نسخ مختبر هوية الأحداث بين المصادر">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

def read(db, sql):
    return db.execute(sql).fetchall()

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
      CREATE TABLE feed_a(event_id TEXT NOT NULL, item TEXT NOT NULL, delta INTEGER NOT NULL);
      CREATE TABLE feed_b(event_id TEXT NOT NULL, item TEXT NOT NULL, delta INTEGER NOT NULL);
      INSERT INTO feed_a VALUES ('E1','CAM',2), ('E2','CAM',2);
      INSERT INTO feed_b VALUES ('E2','CAM',2), ('E3','TRIPOD',-1);
    """)
    projected = """
      SELECT item, SUM(delta) FROM (
        SELECT item,delta FROM feed_a
        UNION SELECT item,delta FROM feed_b
      ) GROUP BY item ORDER BY item
    """
    copies = """
      SELECT event_id,item,delta FROM feed_a
      UNION ALL SELECT event_id,item,delta FROM feed_b
    """
    exact_events = """
      SELECT event_id,item,delta FROM feed_a
      UNION SELECT event_id,item,delta FROM feed_b
    """
    def summarize(query):
        return read(db, "SELECT item,SUM(delta) FROM (" + query +
                    ") GROUP BY item ORDER BY item")
    def report():
        conflicts = read(db, "SELECT event_id FROM (" + exact_events +
                         ") GROUP BY event_id HAVING COUNT(*) &gt; 1 ORDER BY event_id")
        if conflicts:
            return ("CONFLICT", conflicts, None)
        return ("READY", [], summarize(exact_events))
    weak = read(db, projected)
    over = summarize(copies)
    good = report()
    events = read(db, exact_events + " ORDER BY event_id,item,delta")
    assert weak == [("CAM",2), ("TRIPOD",-1)]
    assert over == [("CAM",6), ("TRIPOD",-1)]
    assert events == [("E1","CAM",2), ("E2","CAM",2), ("E3","TRIPOD",-1)]
    assert good == ("READY", [], [("CAM",4), ("TRIPOD",-1)])
    print("projected UNION CAM=2; UNION ALL CAM=6; exact events CAM=4")
    # A conflicting event copy is not another confirmed movement.
    db.execute("INSERT INTO feed_b VALUES ('E2','CAM',5)")
    rejected = report()
    assert rejected == ("CONFLICT", [("E2",)], None)
    assert read(db, "SELECT event_id,item,delta FROM feed_a ORDER BY event_id") == [
        ("E1","CAM",2), ("E2","CAM",2)]
    assert read(db, "SELECT event_id,item,delta FROM feed_b ORDER BY event_id,delta") == [
        ("E2","CAM",2), ("E2","CAM",5), ("E3","TRIPOD",-1)]
    print("conflict E2: report withheld; all five raw rows preserved")
    db.execute("DELETE FROM feed_b WHERE event_id='E2' AND delta=5")
    restored = report()
    assert restored == good
    print("remove only injected fixture conflict: exact report restored")
    # Same delta but a different item for the same event is also a conflict.
    db.execute("INSERT INTO feed_b VALUES ('E2','TRIPOD',2)")
    rejected_item = report()
    assert rejected_item == ("CONFLICT", [("E2",)], None)
    assert read(db, "SELECT event_id,item,delta FROM feed_a ORDER BY event_id") == [
        ("E1","CAM",2), ("E2","CAM",2)]
    assert read(db, "SELECT event_id,item,delta FROM feed_b ORDER BY event_id,item") == [
        ("E2","CAM",2), ("E2","TRIPOD",2), ("E3","TRIPOD",-1)]
    print("conflicting item with same delta also withheld")

print("SQLite memory only; source completeness, concurrency and API NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف المجموع الصحيح وحالة التعارض</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>UNION على item وdelta فقط يدمج الحركتين الحقيقيتين E1 وE2، فيعطي CAM=2. UNION ALL يبقي نسخة E2 المكررة أيضًا فيعطي CAM=6. كلاهما يخالف عقد التدريب.</li>
        <li>UNION على المعرف والمعدّة والكمية يحفظ E1 وE2 المختلفين ولو تساوت القيم، ويزيل نسخة E2 المطابقة؛ النتيجة الدقيقة CAM=4 وTRIPOD=-1 وثلاثة أحداث. هذا مجموع حركات لا رصيد نهائي.</li>
        <li>عندما تختلف نسخة E2 في الكمية، يصبح للمعرّف نفسه صفان مختلفان بعد UNION. نفحص GROUP BY event_id وHAVING COUNT(*) قبل تلخيص القيم؛ الحالة CONFLICT بلا مجموع منشور. الخمسة صفوف الخام محفوظة، لا نختار واحدًا عشوائيًا ولا ندّعي صفرًا.</li>
        <li>أزلنا فقط الصف التعارضي المحقون داخل عينة الذاكرة فعادت النتيجة الأصلية. ثم اختبرنا اختلاف المعدّة مع تساوي الكمية: يرفض كذلك ونقارن الصفوف الخام كلها. ليس هذا أمرًا بحذف سجلات متعارضة من مشروع فعلي.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك وثّق مصدر الهوية ونطاقه، وما الذي يجعل نسختين متطابقتين في كل الحقول المطلوبة، وسياسة التعارض ومَن يحسمه. افصل صحة التقرير عن اكتمال وصول المصدر؛ لم نفحص وصول جميع الأحداث أو تسلسلها أو قاعدة PostgreSQL أو API أو زمنًا أو تزامنًا. <a href="#db-join-aggregate-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع التجميع قبل الربط</a>.</p>
    <!-- reader-example-return:db-union-event-identity-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-coverage-aggregate-proof">
    <h4 id="db-coverage-aggregate-proof" class="text-lg font-black">مختبر: مجموع الطلبات صفر، ولا فترات ما انقاست؟</h4>
    <p class="mt-2 leading-7">في تقرير اصطناعي لعدد الطلبات المستلمة بكل فترة منفصلة، نعرف مسبقًا الفترات المطلوبة من جدول مستقل. بعض الفترات فيها عدّ مؤكد صفر، وبعضها ما فيها سجل، وبعضها فيه سجل وقيمته <bdi dir="ltr"><code>NULL</code></bdi> (العدّ غير معلوم). نفترض أن القياس الصالح في هذا التقرير عدد صحيح مخزّن غير سالب. القيم المخزّنة الأخرى تصنّف غير صالحة بدل اعتبارها عدًّا. القاعدة في هذا المثال: لا نعطي مجموعًا كاملًا إلا إذا اتقاست كل الفترات المطلوبة. الأعداد هنا للطلبات في فترات لا تتداخل، مش عدد الأشخاص أو مجموع رصيد مخزون.</p>
    <p class="mt-2 leading-7">توقّع قبل التشغيل: المجموعة A فيها أربع فترات، منها صفر مؤكّد، فترة بلا سجل، فترة بسجل لكن العدد مجهول، وفترة فيها 3 طلبات. B فترتان مقاستا وكل واحدة صفر. C فترتان بلا أي قياس. D فترتان كاملتان (2 و3). وفي E وصل أربعة سجلات، لكن قيمها 0 و1.5 والنص unknown و2. هل وصول كل الصفوف يثبت أن الفترات الأربع مقاسة؟ لو بدأنا من جدول القياسات وحده، ممكن تختفي C. ولو استخدمنا <bdi dir="ltr"><code>COALESCE(SUM(...),0)</code></bdi> فسوف تتساوى B وC في الرقم المعروض رغم اختلاف الدليل.</p>
    <p class="mt-2 leading-7"><strong>قبل التجميع:</strong> في جدول SQLite عادي (غير STRICT)، قد يبقى كسر أو نص غير رقمي رغم اسم النوع <bdi dir="ltr"><code>INTEGER</code></bdi> وحتى مع فحص المقارنة بالسالب في العينة. لذلك قد يعدّ <bdi dir="ltr"><code>COUNT(requests)</code></bdi> كل قيم E ويعطي <bdi dir="ltr"><code>SUM</code></bdi> قيمة 3.5. نحافظ على السجلات الموجودة، ونصنّفها من <bdi dir="ltr"><code>typeof</code></bdi> وقيمتها المخزّنة، ثم نجمع الصالح فقط. هذا فحص تقرير فوق عينة قديمة، لا بديل عن رفض المدخل غير الصالح عند الاستقبال.</p>
    <p class="mt-2 leading-7">انسخ المقطع باسم <bdi dir="ltr"><code>coverage_aggregate.py</code></bdi> وشغّله بـ Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>. الجدولان في ذاكرة SQLite مع مفتاح فريد لكل فترة؛ لا شبكة ولا قاعدة مشروعك. يبدأ الربط من الفترات المتوقعة، ولا نستنتج الفترات المفقودة من القياسات وحدها.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · coverage_aggregate.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تغطية الفترات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
      PRAGMA foreign_keys = ON;
      CREATE TABLE expected (
        batch TEXT NOT NULL, slot INTEGER NOT NULL,
        PRIMARY KEY (batch, slot)
      );
      CREATE TABLE measured (
        batch TEXT NOT NULL, slot INTEGER NOT NULL,
        requests INTEGER CHECK(requests &gt;= 0),
        PRIMARY KEY (batch, slot),
        FOREIGN KEY (batch, slot) REFERENCES expected(batch, slot)
      );
      INSERT INTO expected VALUES
        ('A',1),('A',2),('A',3),('A',4),
        ('B',1),('B',2),('C',1),('C',2),('D',1),('D',2),
        ('E',1),('E',2),('E',3),('E',4);
      INSERT INTO measured VALUES
        ('A',1,0),('A',3,NULL),('A',4,3),
        ('B',1,0),('B',2,0),('D',1,2),('D',2,3),
        ('E',1,0),('E',2,1.5),('E',3,'unknown'),('E',4,2);
    """)
    # Observe raw storage in the deliberately non-STRICT fixture.
    raw_e = db.execute("""
      SELECT slot, requests, typeof(requests)
      FROM measured WHERE batch='E' ORDER BY slot
    """).fetchall()
    assert raw_e == [
        (1,0,'integer'), (2,1.5,'real'), (3,'unknown','text'), (4,2,'integer')
    ]
    naive_e = db.execute("""
      SELECT COUNT(requests), SUM(requests)
      FROM measured WHERE batch='E'
    """).fetchone()
    assert naive_e == (4,3.5)

    # A fixed shared CTE classifies each expected slot before aggregation.
    classified = """
      WITH slots AS (
        SELECT e.batch, e.slot, m.slot AS received_slot,
          m.requests AS raw_requests,
          CASE WHEN m.slot IS NULL THEN 'missing-row'
               WHEN m.requests IS NULL THEN 'unknown-value'
               WHEN typeof(m.requests) != 'integer' OR m.requests &lt; 0
                    THEN 'invalid-value'
               ELSE 'measured' END AS state
        FROM expected e
        LEFT JOIN measured m ON (m.batch,m.slot)=(e.batch,e.slot)
      ), classified AS (
        SELECT *, CASE WHEN state='measured' THEN raw_requests
                       ELSE NULL END AS valid_requests
        FROM slots
      )
    """
    detail = db.execute(classified + """
      SELECT batch, slot, state, valid_requests
      FROM classified WHERE batch='A' ORDER BY slot
    """).fetchall()
    detail_e = db.execute(classified + """
      SELECT batch, slot, state, valid_requests
      FROM classified WHERE batch='E' ORDER BY slot
    """).fetchall()
    totals = db.execute(classified + """
      SELECT batch, COUNT(*) AS expected_slots,
        COUNT(received_slot) AS received_slots,
        COUNT(valid_requests) AS measured_slots,
        COUNT(*) - COUNT(received_slot) AS missing_rows,
        SUM(CASE WHEN state='unknown-value' THEN 1 ELSE 0 END) AS unknown_values,
        SUM(CASE WHEN state='invalid-value' THEN 1 ELSE 0 END) AS invalid_values,
        SUM(valid_requests) AS known_subtotal,
        COALESCE(SUM(raw_requests),0) AS naive_total,
        CASE WHEN COUNT(valid_requests) = COUNT(*)
             THEN SUM(valid_requests) ELSE NULL END AS complete_total
      FROM classified GROUP BY batch ORDER BY batch
    """).fetchall()
    assert detail == [
        ('A',1,'measured',0), ('A',2,'missing-row',None),
        ('A',3,'unknown-value',None), ('A',4,'measured',3),
    ]
    assert detail_e == [
        ('E',1,'measured',0), ('E',2,'invalid-value',None),
        ('E',3,'invalid-value',None), ('E',4,'measured',2),
    ]
    assert totals == [
        ('A',4,3,2,1,1,0,3,3,None),
        ('B',2,2,2,0,0,0,0,0,0),
        ('C',2,0,0,2,0,0,None,0,None),
        ('D',2,2,2,0,0,0,5,5,5),
        ('E',4,4,2,0,0,2,2,3.5,None),
    ]
    print("A slots:", detail)
    print("E raw:", raw_e, "naive count/sum:", naive_e)
    print("E slots:", detail_e)
    for row in totals:
        print(row)

# Independent, deliberately extreme fixture: all inputs are valid integers.
# The exact sum can exceed SQLite's integer aggregate range.
def large_total(second):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE samples(slot INTEGER PRIMARY KEY, requests INTEGER NOT NULL)")
        db.executemany("INSERT INTO samples VALUES (?,?)",
                       [(1, 2**63 - 1), (2, second)])
        values = db.execute("SELECT requests, typeof(requests) FROM samples ORDER BY slot").fetchall()
        assert values == [(2**63 - 1, "integer"), (second, "integer")]
        assert db.execute("SELECT COUNT(requests) FROM samples").fetchone() == (2,)
        exact = sum(value for value, _ in values)  # Independent Python integer reference.
        try:
            aggregate = db.execute("SELECT SUM(requests) FROM samples").fetchone()[0]
        except sqlite3.OperationalError as error:
            assert "integer overflow" in str(error).lower(), str(error)
            aggregate = "OVERFLOW"
        approximate = db.execute("SELECT TOTAL(requests) FROM samples").fetchone()[0]
        assert type(approximate) is float
        return aggregate, exact, approximate

left = large_total(0)
right = large_total(2)
assert left[:2] == (9223372036854775807, 9223372036854775807)
assert right[:2] == ("OVERFLOW", 9223372036854775809)
assert left[2] == right[2] and int(left[2]) == 9223372036854775808
for label, (aggregate, exact, approximate) in [("F", left), ("G", right)]:
    print(f"{label} coverage=2/2; SUM={aggregate}; exact={exact}; int(TOTAL)={int(approximate)}")
print("F/G TOTAL equal despite different exact sums:", left[2] == right[2])
print("SQLite fixtures only; real telemetry / PostgreSQL / speed: NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف تفسير العدّ والمجموع</summary>
      <p class="mt-2 text-sm leading-7"><bdi dir="ltr"><code>COUNT(*)</code></bdi> يعد الفترات المتوقعة بعد الربط، و<bdi dir="ltr"><code>COUNT(received_slot)</code></bdi> يعد السجلات الواصلة، و<bdi dir="ltr"><code>COUNT(valid_requests)</code></bdi> يعد القيم الصالحة بما فيها الصفر. الفرق بين الأول والثاني عدد السجلات الناقصة. ونفصل القيم المجهولة والقيم غير الصالحة في السجلات الواصلة حسب الحالة؛ لا نستخدم مجرد <bdi dir="ltr"><code>COUNT(raw_requests)</code></bdi> للتغطية.</p>
      <ul class="mt-2 space-y-2 list-disc ps-5 text-sm leading-7">
        <li><strong>A:</strong> 2 من 4 فترات مقاسة؛ المجموع الجزئي 3، والمجموع الكامل غير معلوم.</li>
        <li><strong>B:</strong> 2 من 2 فترات مقاسة؛ المجموع الكامل صفر مؤكّد.</li>
        <li><strong>C:</strong> 0 من 2 فترات مقاسة؛ المجموع الجزئي والكامل غير معلومَين. تحويل المجموع إلى صفر يخفي غياب الدليل.</li>
        <li><strong>D:</strong> 2 من 2 فترات مقاسة؛ المجموع الكامل 5.</li>
        <li><strong>E:</strong> أربعة سجلات واصلة، لكن فترتين صالحتين فقط. عدد القيم غير الصالحة 2، والمجموع الجزئي 2، والمجموع الكامل غير معلوم. العدّ الخام 4 والمجموع الخام 3.5 غير صالحين كدليل قبول.</li>
      </ul>
      <p class="mt-2 leading-7"><strong>تغطية كاملة وحدّ المجموع:</strong> في عينتين حدوديتين منفصلتين F وG (ليستا أحجام طلبات حقيقية)، كلتا الفترتين صالحتان. في F العددان أكبر عدد صحيح مخزّن في SQLite وصفر؛ <bdi dir="ltr">SUM=9223372036854775807</bdi>. في G نضيف 2 بدل صفر، فيعطي SUM خطأ integer overflow رغم التغطية 2/2. مرجع Python الصحيح للمجموع <bdi dir="ltr">9223372036854775809</bdi>. TOTAL يرجع عددًا عشريًا تقريبيًا متساويًا في العينتين، وتحويله إلى int يعطي <bdi dir="ltr">9223372036854775808</bdi> لكليهما، وليس المجموع الصحيح لأي منهما. لا تحوّل خطأ التجميع إلى صفر أو تعتمد التقريب حلًا لدقة مطلوبة؛ سجّل فشل الحساب مع بقاء التغطية كاملة، ثم افحص نوع المجموع وحدوده وفق محرك مشروعك. حساب Python هنا مرجع لعينة من صفّين، وليس استراتيجية أداء جاهزة.</p>
      <p class="mt-2 leading-7"><bdi dir="ltr"><code>None</code></bdi> في ناتج Python يمثّل <bdi dir="ltr"><code>NULL</code></bdi>، لا العدد صفر. اذكر التغطية والمجموع الجزئي إن وُجد، منفصلًا عن المجموع الكامل. افحص غياب السجل، والقيمة المجهولة وغير الصالحة كل حالة على حدة. ترتيب أعمدة الناتج: المجموعة، المتوقع، الواصل، المقاس، الصفوف المفقودة، القيم المجهولة، القيم غير الصالحة، المجموع الجزئي، المجموع الخام، المجموع الكامل.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> سجّل القيم والتغطية قبل وبعد تحسين التقرير. تأكد أن الواجهة والتصدير يحتفظان بنفس الفترات الناقصة؛ هذه رحلة اختبار منفصلة لم تُنفّذ هنا. فحص النوع المخزّن لا يستعيد النوع الخام قبل تحويل SQLite للقيمة؛ راجع <a href="/learn/srs#srs-missing-report-proof" class="inline-flex min-h-[44px] items-center underline">عقد SRS لحالات التقرير</a> و<a href="/learn/relational-erd-design#erd-quantity-storage-proof" class="inline-flex min-h-[44px] items-center underline">مختبر نوع التخزين في SQLite</a>. راجع <a href="#db-join-aggregate-proof" class="inline-flex min-h-[44px] items-center underline">مختبر التجميع قبل الربط</a> حيث البيانات كاملة، و<a href="/learn/production/19#incident-coverage-example" class="inline-flex min-h-[44px] items-center underline">مثال حدود تغطية القياس في المحاضرة 19</a>. هذا فحص SQLite اصطناعي، لا قياس زمن أو تشغيل PostgreSQL أو رصد حقيقي.</p>
    <!-- reader-example-return:db-coverage-aggregate-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-weighted-mean-proof">
    <h4 id="db-weighted-mean-proof" class="text-lg font-black">مختبر SQL: هل متوسط متوسطات المجموعات هو المتوسط الكلي؟</h4>
    <p class="mt-2 leading-7">في تقرير تدريبي عن مدة عمليات منفصلة بالمللي ثانية، عندنا عشرة مواضع قياس معروفة مسبقًا؛ سبعة قياسات معلومة وثلاثة NULL. كل صف يمثل محاولة واحدة، والصفر قيمة مرصودة لا غياب. المجموعة A نتائجها 0 و10 ومجهول، B أربع مرات 20، C مجهول مرتين، D صفر. نريد متوسط القياسات المعروفة، لا ادعاء متوسط كامل لكل المحاولات ولا عدد مستخدمين.</p>
    <p class="mt-2 leading-7">في SQL، <bdi dir="ltr"><code>AVG(duration)</code></bdi> يتجاهل NULL ويعطي NULL إن لم توجد قيمة معلومة. متوسط متوسطات المجموعات يعطي كل مجموعة ذات متوسط معلوم نفس الوزن، حتى لو اختلف عدد قياساتها. لحساب متوسط كل القياسات المعلومة من تقارير المجموعات نحتاج مجموع القيم وعدد القيم المعلومة، وليس المتوسط وحده.</p>
    <p class="mt-2 leading-7">في الجزء الثاني نضع نفس المواضع العشرة تحت تصنيفين متداخلين X وY: القياس (B، 1) بقيمة 20 ينتمي لكليهما. مجموع وعدد كل تصنيف صحيحان ضمنه؛ هل جمع الملخصين يعطي متوسط المواضع الأصلية؟ انتبه أن معرّف المشاهدة هنا زوج (المجموعة، رقم الموضع)، وأن قيمتين متساويتين قد تكونان قياسين مختلفين.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>weighted_mean_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python weighted_mean_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). قاعدة SQLite بالذاكرة وصفوف اصطناعية فقط. نقارن الاستعلام على الصفوف الخام بتجميعها ثم إعادة جمع المجموع والعدّ، لا نقيس وقت استعلام فعلي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · weighted_mean_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر متوسط القياسات المعلومة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from math import isclose

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
      CREATE TABLE slots (
        batch TEXT NOT NULL, slot INTEGER NOT NULL,
        duration INTEGER CHECK(duration &gt;= 0),
        PRIMARY KEY (batch, slot)
      );
      INSERT INTO slots VALUES
        ('A',1,0),('A',2,10),('A',3,NULL),
        ('B',1,20),('B',2,20),('B',3,20),('B',4,20),
        ('C',1,NULL),('C',2,NULL),('D',1,0);
    """)
    groups = """
      SELECT batch, COUNT(*) AS expected, COUNT(duration) AS n,
             SUM(duration) AS total, AVG(duration) AS mean
      FROM slots GROUP BY batch
    """
    rows = db.execute(groups + " ORDER BY batch").fetchall()
    assert rows == [
        ('A',3,2,10,5.0), ('B',4,4,80,20.0),
        ('C',2,0,None,None), ('D',1,1,0,0.0),
    ], "group coverage"
    for row in rows:
        print(row)

    raw = db.execute("""
      SELECT COUNT(*), COUNT(duration), SUM(duration),
             AVG(duration), AVG(COALESCE(duration,0)),
             CASE WHEN COUNT(duration)=COUNT(*)
                  THEN AVG(duration) ELSE NULL END
      FROM slots
    """).fetchone()
    assert raw[:3] == (10,7,90), "raw coverage"
    assert isclose(raw[3], 90/7), "known mean"
    assert raw[4:] == (9.0,None), "missing vs complete"
    print("raw: expected=10 known=7 total=90 complete=None")

    combined = """
      WITH grouped AS (""" + groups + """)
      SELECT SUM(expected), SUM(n), SUM(total),
             AVG(mean), SUM(total)/NULLIF(SUM(n),0),
             1.0*SUM(total)/NULLIF(SUM(n),0),
             CASE WHEN SUM(n)=SUM(expected)
                  THEN 1.0*SUM(total)/NULLIF(SUM(n),0)
                  ELSE NULL END
      FROM grouped
    """
    result = db.execute(combined).fetchone()
    assert result[:3] == (10,7,90), "combined coverage"
    assert isclose(result[3], 25/3), "mean of means"
    assert result[4] == 12, "integer division"
    assert isclose(result[5], raw[3]), "weighted known mean"
    assert result[6] is None, "combined full mean"
    print(f"mean of groups={result[3]:.3f}; integer={result[4]}")
    print(f"known weighted={result[5]:.3f}; zero-imputed={raw[4]:.3f}")

    empty = db.execute(combined + " WHERE batch='C'").fetchone()
    assert empty == (2,0,None,None,None,None,None), "zero known"
    print("C only: expected=2 known=0 known mean=None")
    # A second reporting dimension: tags can overlap on the same slot.
    db.executescript("""
      CREATE TABLE membership (
        tag TEXT NOT NULL, batch TEXT NOT NULL, slot INTEGER NOT NULL,
        PRIMARY KEY(tag,batch,slot)
      );
      INSERT INTO membership VALUES
        ('X','A',1),('X','A',2),('X','A',3),('X','B',1),
        ('Y','B',1),('Y','B',2),('Y','B',3),('Y','B',4),
        ('Y','C',1),('Y','C',2),('Y','D',1);
    """)
    tag_groups = """
      SELECT m.tag, COUNT(*) AS expected, COUNT(s.duration) AS n,
             SUM(s.duration) AS total
      FROM membership m JOIN slots s
        ON s.batch=m.batch AND s.slot=m.slot
      GROUP BY m.tag
    """
    by_tag = db.execute(tag_groups + " ORDER BY m.tag").fetchall()
    assert by_tag == [('X',4,3,30), ('Y',7,5,80)], "tag rows"
    print("overlapping tags:", by_tag)
    tag_total = db.execute("""
      WITH grouped AS (""" + tag_groups + """)
      SELECT SUM(expected), SUM(n), SUM(total),
             1.0*SUM(total)/NULLIF(SUM(n),0)
      FROM grouped
    """).fetchone()
    assert tag_total == (11,8,110,13.75), "overlap counted twice"
    print("overlap pooled: expected=11 known=8 total=110 mean=13.750")

    # Find overlaps and deduplicate identity, not duration.
    overlap = db.execute("""
      SELECT batch,slot,COUNT(*) FROM membership
      GROUP BY batch,slot HAVING COUNT(*) &gt; 1
      ORDER BY batch,slot
    """).fetchall()
    assert overlap == [('B',1,2)], "overlap identity"
    print("shared identity:", overlap)
    unique = db.execute("""
      WITH member_ids AS (SELECT DISTINCT batch,slot FROM membership)
      SELECT COUNT(*), COUNT(s.duration), SUM(s.duration), AVG(s.duration),
             SUM(DISTINCT s.duration)
      FROM member_ids m JOIN slots s
        ON s.batch=m.batch AND s.slot=m.slot
    """).fetchone()
    assert unique[:4] == raw[:4], "unique pooled slots"
    assert unique[4] == 30, "distinct values are not distinct observations"
    print(f"unique slots: expected={unique[0]} known={unique[1]} "
          f"total={unique[2]} mean={unique[3]:.3f}")
    print("SUM(DISTINCT duration)=30, not the total 90")
    # The original ten measurements are unchanged; tags are separate.
    assert db.execute("SELECT COUNT(*) FROM slots").fetchone() == (10,)
    print("SQLite fixtures only; real latency, PostgreSQL and UI NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ثلاثة مقامات مختلفة والنتائج</summary>
      <ul class="list-disc ps-5 mt-2 space-y-2 text-sm leading-7">
        <li>متوسطات المجموعات A=5 وB=20 وC مجهول وD=0. متوسط المتوسطات المعلومة <bdi dir="ltr">25/3 ≈ 8.333</bdi> يعطي المجموعة الواحدة وزنًا واحدًا، وقد يكون مقياسًا آخر لو طلبه العقد صراحةً.</li>
        <li>المجموع المعلوم 90، وعدد القياسات المعلومة 7 من 10؛ <bdi dir="ltr">90/7 ≈ 12.857</bdi> هو متوسط المعلوم فقط، يطابق AVG على الصفوف نفسها. لا يكفي لادّعاء متوسط المحاولات العشر.</li>
        <li>تحويل NULL لصفر يجعل المقام 10 ويعطي <bdi dir="ltr">90/10 = 9</bdi>؛ هذا متوسط لبيانات غُيّرت، وليس دليل أن المفقود استغرق صفرًا.</li>
        <li>في SQLite هنا قسمة عددين صحيحين تعطي 12 بدل 12.857؛ استخدم قسمة حقيقية صريحة حسب محركك. وعند اختيار C وحدها، المقام صفر؛ نحافظ على NULL بدل قسمة غير معرّفة أو رقم صفر مخترع.</li>
        <li>التصنيف X: 4 متوقعة، 3 معلومة، مجموع 30. التصنيف Y: 7 متوقعة، 5 معلومة، مجموع 80. جمعهما يعطي 11 عضوية و8 قياسات معلومة محسوبة بالعضوية، ومجموع 110 ومتوسط 13.750. قياس B-1 محسوب مرتين؛ هذا ليس متوسط المحاولات الفريدة.</li>
        <li>إزالة تكرار زوج <bdi dir="ltr"><code>(batch, slot)</code></bdi> قبل الربط تعيد 10 مواضع فريدة و7 قياسات معلومة ومجموع 90؛ المتوسط 12.857. أما <bdi dir="ltr"><code>SUM(DISTINCT duration)</code></bdi> فيعطي 30 لأنه يحذف قيم 20 المتساوية لمشاهدات مختلفة. لا تخلط هوية القياس مع قيمته.</li>
      </ul>
      <p class="mt-2 leading-7">نحتاج نفس تعريف العينة والوحدة والفترات غير المتداخلة، وعدم تكرار الصفوف. هذا صحيح للمتوسط الحسابي، وليس طريقة لحساب p95 من متوسطات المئينات. المقارنة بين مجموعات مختلفة التركيب تحتاج قرار قياس مستقل. نعرض تقريب ثلاث منازل للقراءة فقط؛ التأكيد يقارن القيمة غير المقربة.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب تغييرات مقصودة:</strong> استبدل COUNT(duration) بـ COUNT(*)، أو استخدم AVG(mean) بدل نسبة المجموع والعدّ، أو احذف التحويل للقسمة الحقيقية، أو أعطِ نتيجة كاملة دون فحص التغطية. يجب أن تفشل التأكيدات. لا تُسقط سجلات مجهولة أو تعدّلها لتجعل النتيجة أجمل.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> وثّق تعريف المشاهدة، مفتاحها، وهل المجموعات متباينة أم متداخلة، والمقام والمجموع والتغطية، والفرق بين المتوقع والمرصود. إذا المتاح ملخصات مجموعات متداخلة فقط، قد لا تستطيع استعادة متوسط المشاهدات الفريدة من المجاميع والعدادات وحدها؛ لا تخمّن. افحص أن التصدير والواجهة لا يفقدان حدّ التغطية. لم يُنفّذ PostgreSQL أو واجهة أو قياس زمن فعلي أو تغطية مشروع.</p>
    <a href="#db-coverage-aggregate-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفترات الناقصة والصفر المؤكد</a>
    <!-- reader-example-return:db-weighted-mean-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="db-null-exclusion-proof">
    <h4 id="db-null-exclusion-proof" class="text-lg font-black">مختبر: ليش NOT IN رجّع قائمة فارغة بعد وصول طلب غير مرتبط؟</h4>
    <p class="mt-2 leading-7">في عينة معزولة مستوحاة من BorrowHub، نفترض وجود قائمة انتظار تدريبية تسمح بطلب معلق بلا معدّة محددة بعد. المطلوب تقرير «معرّفات المعدات التي لا يوجد لها طلب معلق مرتبط بها». الطلب غير المرتبط يسجّل في عدّاد منفصل، ولا ينسب لأي معدّة في هذا التقرير. هذا تعريف تدريبي فقط، مش قاعدة توفر أو إذن استعارة في نظامك.</p>
    <p class="mt-2 leading-7">قبل التشغيل توقّع: عندنا المعدات 1–4، وطلبان معلقان للمعدّة 1، وطلب مغلق للمعدّة 2 وملغي للمعدّة 3. إذا وصل طلب معلق جديد وقيمة مرجعه <bdi dir="ltr">NULL</bdi>، هل لازم تختفي المعدات 2 و3 و4 من التقرير؟ وهل القائمة الفارغة تعني دائمًا أن كل المعدّات لها طلبات معلقة؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>null_exclusion_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python null_exclusion_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). ينشئ قاعدة SQLite جديدة بالذاكرة لكل حالة، بمفتاح أجنبي مفعّل ومرجع يقبل NULL حسب فرضية العينة. لا يتصل بقاعدة مشروعك ولا ينفّذ تغييرًا عليها.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · null_exclusion_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر NULL واستبعاد السجلات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

def compare(rows):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("PRAGMA foreign_keys=ON")
        db.executescript(
            "CREATE TABLE equipment(id INTEGER PRIMARY KEY);"
            "CREATE TABLE requests(id INTEGER PRIMARY KEY,"
            " equipment_id INTEGER REFERENCES equipment(id),"
            " state TEXT NOT NULL);"
        )
        db.executemany("INSERT INTO equipment VALUES (?)",
                       [(1,), (2,), (3,), (4,)])
        db.executemany("INSERT INTO requests VALUES (?, ?, ?)", rows)
        db.commit()

        def ids(sql):
            return [row[0] for row in db.execute(sql)]

        naive = ids(
            "SELECT e.id FROM equipment e WHERE e.id NOT IN ("
            "SELECT equipment_id FROM requests WHERE state='pending')"
            " ORDER BY e.id"
        )
        safe = ids(
            "SELECT e.id FROM equipment e WHERE NOT EXISTS ("
            "SELECT 1 FROM requests r WHERE r.state='pending'"
            " AND r.equipment_id=e.id) ORDER BY e.id"
        )
        filtered = ids(
            "SELECT e.id FROM equipment e WHERE e.id NOT IN ("
            "SELECT equipment_id FROM requests WHERE state='pending'"
            " AND equipment_id IS NOT NULL) ORDER BY e.id"
        )
        truth = db.execute(
            "SELECT e.id, e.id NOT IN (SELECT equipment_id FROM requests"
            " WHERE state='pending') FROM equipment e ORDER BY e.id"
        ).fetchall()
        unassigned = db.execute(
            "SELECT COUNT(*) FROM requests"
            " WHERE state='pending' AND equipment_id IS NULL"
        ).fetchone()[0]
        assert db.execute("PRAGMA foreign_keys").fetchone() == (1,)
        assert db.execute("PRAGMA integrity_check").fetchone() == ("ok",)
        return naive, safe, filtered, truth, unassigned

assigned = [(10, 1, "pending"), (11, 1, "pending"),
            (12, 2, "closed"), (13, 3, "cancelled")]
cases = [
    ("no NULL", assigned, [2, 3, 4], [2, 3, 4], 0),
    ("with NULL", assigned + [(14, None, "pending")], [], [2, 3, 4], 1),
    ("no pending", [(12, 2, "closed")], [1, 2, 3, 4], [1, 2, 3, 4], 0),
    ("all assigned", [(i, i, "pending") for i in (1, 2, 3, 4)]
     + [(14, None, "pending")], [], [], 1),
]
for label, rows, expected_naive, expected_safe, expected_unassigned in cases:
    naive, safe, filtered, truth, unassigned = compare(rows)
    assert naive == expected_naive, label
    assert safe == filtered == expected_safe, label
    assert unassigned == expected_unassigned, label
    print(label, "NOT IN:", naive, "NOT EXISTS:", safe, "unassigned:", unassigned)
    if label == "with NULL":
        assert truth == [(1, 0), (2, None), (3, None), (4, None)]
        print("Predicate:", truth)
print("SQLite fixture only; live availability and latency NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج ولماذا القائمة الفارغة لا تكفي</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>بدون NULL:</strong> كلا الاستعلامين يعيدان <bdi dir="ltr">[2, 3, 4]</bdi>. تكرار الطلب المعلق للمعدّة 1 لا يغيّر عضويتها في المجموعة المستبعدة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>بعد وصول طلب غير مرتبط:</strong> <bdi dir="ltr">NOT IN</bdi> ينتج قائمة فارغة. للمعرّف 1 الشرط false، وللمعرّفات 2 و3 و4 يصبح unknown بسبب NULL؛ WHERE يحتفظ بالصفوف التي شرطها true فقط. <bdi dir="ltr">NOT EXISTS</bdi> يبحث عن طلب معلق مرتبط بالمعرّف نفسه، فيعيد <bdi dir="ltr">[2, 3, 4]</bdi>. الطلب غير المرتبط يبقى في العدّاد (1).</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>لا طلبات معلقة:</strong> كل المعدات الأربع تظهر. هذه ليست نفس حالة وجود طلب معلق بمرجع مجهول.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>كل المعدات لها طلب معلق:</strong> كلا الاستعلامين يعيدان قائمة فارغة فعلًا. نفس شكل الرد الفارغ في الحالة الثانية هنا له سبب مختلف.</li>
      </ol>
      <p class="mt-3 leading-7">في هذا المثال فقط، فلترة <bdi dir="ltr"><code>equipment_id IS NOT NULL</code></bdi> داخل <bdi dir="ltr">NOT IN</bdi> تكافئ النتيجة الصحيحة لأن معرّف المعدّة غير قابل لـ NULL وتعريف التقرير يستبعد الطلب غير المرتبط من المقارنة. لا تحذف الصف المجهول أو تغيّر قيمته ولا تضف قيد NOT NULL لتصحيح استعلام دون موافقة على نموذج البيانات.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> سجّل تعريف النتيجة، معرّفات الصفوف المتوقعة والمشاهدة، قاعدة التعامل مع NULL والطلبات غير المرتبطة، وحالة الاختبار قبل أي مقارنة للسرعة. لا تستنتج أن المعدات متاحة للاستعارة لمجرد غياب طلب معلق؛ قد توجد حجوزات أو شروط أخرى. هذه نتائج SQLite على بيانات اصطناعية، لا اختبار PostgreSQL أو قياس زمن أو توفر حقيقي. <a href="#db-coverage-aggregate-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين NULL والصفر وغياب الصف</a>.</p>
    <!-- reader-example-return:db-null-exclusion-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-left-join-filter-proof">
    <h4 id="db-left-join-filter-proof" class="text-lg font-black">مختبر التقرير: LEFT JOIN موجود، ليش اختفت المعدّات اللي عدد طلباتها صفر؟</h4>
    <p class="mt-2 leading-7">في تقرير تدريبي لـ BorrowHub، المطلوب صف لكل واحدة من أربع معدات مع عدد طلباتها المعلّقة فقط، حتى المعدّات بلا طلب معلّق. هذه قاعدة التقرير في المثال، مش قاعدة توفر المعدات. كل المعدات والطلبات في قاعدة SQLite اصطناعية كاملة للتمرين فقط.</p>
    <ul class="mt-3 grid gap-2 text-sm leading-7 sm:grid-cols-2 list-none">
      <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>المعدّة 1:</strong> طلبان معلّقان وطلب مقبول.</li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>المعدّة 2:</strong> طلب مغلق فقط.</li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>المعدّة 3:</strong> لا طلبات مرتبطة.</li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>المعدّة 4:</strong> طلب معلّق واحد.</li>
    </ul>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> ما معرّفات الصفوف والأعداد إذا وضعنا شرط الحالة في <bdi dir="ltr"><code>WHERE</code></bdi>؟ وهل إضافة <bdi dir="ltr"><code>OR r.id IS NULL</code></bdi> تكفي؟ في الربط الذي يحفظ الصفوف اليسرى، ما الفرق بين عدّ الصفوف الناتجة وعدّ معرّف الطلب غير الفارغ؟ لو طلبنا عمودين لعدد المعلّقات والمغلقة معًا، هل يصلح COUNT على CASE يرجع 1 أو 0؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>outer_join_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python outer_join_lab.py</code></bdi> (Python 3.11+، بدون <code dir="ltr">-O</code>). لا يستعمل خادمًا أو بيانات مشروعك.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · outer_join_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر شرط الربط الخارجي">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

fixture = [
    (101, 1, "pending"), (102, 1, "pending"),
    (103, 1, "approved"), (201, 2, "closed"),
    (401, 4, "pending"),
]

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("PRAGMA foreign_keys = ON")
    db.execute("CREATE TABLE equipment (id INTEGER PRIMARY KEY)")
    db.execute("CREATE TABLE requests (id INTEGER PRIMARY KEY, "
               "equipment_id INTEGER NOT NULL REFERENCES equipment(id), "
               "state TEXT NOT NULL)")
    db.executemany("INSERT INTO equipment VALUES (?)",
                   [(1,), (2,), (3,), (4,)])
    db.executemany("INSERT INTO requests VALUES (?, ?, ?)", fixture)

    select = "SELECT e.id, COUNT(r.id) FROM equipment e "
    join = "LEFT JOIN requests r ON r.equipment_id=e.id "
    group = " GROUP BY e.id ORDER BY e.id"
    where_filter = select + join + "WHERE r.state='pending'" + group
    where_or_null = (select + join +
                     "WHERE r.state='pending' OR r.id IS NULL" + group)
    on_filter = select + join + "AND r.state='pending'" + group
    count_star = on_filter.replace("COUNT(r.id)", "COUNT(*)")

    def check(label, sql, expected):
        actual = db.execute(sql).fetchall()
        assert actual == expected, (label, actual, expected)
        print(label + ":", actual)

    check("WHERE", where_filter, [(1, 2), (4, 1)])
    check("WHERE OR NULL", where_or_null, [(1, 2), (3, 0), (4, 1)])
    check("ON COUNT(id)", on_filter, [(1, 2), (2, 0), (3, 0), (4, 1)])
    check("ON COUNT(*)", count_star, [(1, 2), (2, 1), (3, 1), (4, 1)])

    # New report: one row per item, two separately counted states.
    sum_case = ("SELECT e.id, "
                "SUM(CASE WHEN r.state='pending' THEN 1 ELSE 0 END), "
                "SUM(CASE WHEN r.state='closed' THEN 1 ELSE 0 END) "
                "FROM equipment e " + join + group)
    count_case = ("SELECT e.id, "
                  "COUNT(CASE WHEN r.state='pending' THEN r.id END), "
                  "COUNT(CASE WHEN r.state='closed' THEN r.id END) "
                  "FROM equipment e " + join + group)
    bad_case = sum_case.replace("SUM(", "COUNT(")
    expected = [(1, 2, 0), (2, 0, 1), (3, 0, 0), (4, 1, 0)]
    check("COUNT CASE ELSE 0", bad_case,
          [(1, 3, 3), (2, 1, 1), (3, 1, 1), (4, 1, 1)])
    check("SUM CASE", sum_case, expected)
    check("COUNT CASE NULL", count_case, expected)

    # Only the synthetic input changes; the intended output shape stays.
    db.execute("UPDATE requests SET state='closed' WHERE state='pending'")
    check("all closed", on_filter, [(1, 0), (2, 0), (3, 0), (4, 0)])
    after_close = [(1, 0, 2), (2, 0, 1), (3, 0, 0), (4, 0, 1)]
    check("closed SUM CASE", sum_case, after_close)
    check("closed COUNT CASE", count_case, after_close)
    db.execute("UPDATE requests SET state='pending' WHERE id=201")
    check("one pending for item 2", on_filter, [(1, 0), (2, 1), (3, 0), (4, 0)])
    after_reopen = [(1, 0, 2), (2, 1, 0), (3, 0, 0), (4, 0, 1)]
    check("reopened SUM CASE", sum_case, after_reopen)
    check("reopened COUNT CASE", count_case, after_reopen)
    assert db.execute("SELECT COUNT(*) FROM requests").fetchone() == (5,)

print("SQLite fixture only; availability and performance NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج: هل رجعت الأربع معدات؟</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7 list-none">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>الفلترة في WHERE:</strong> تظهر 1 و4 فقط. الصف الناتج للمعدّة 3 يحمل NULL فأصبح الشرط غير محقق، وصف المعدّة 2 يحمل closed فلا يمر أيضًا.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>WHERE OR NULL:</strong> تعود 3 بعد إضافة شرط NULL، لكن المعدّة 2 تظل غائبة. كانت لها مطابقة لطلب مغلق أثناء الربط؛ لذلك لم يُنشئ الربط صفًا فارغًا بديلًا لها.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>شرط الحالة داخل ON:</strong> يحصر الطلبات المطابقة بالمعلّقة قبل أن يولّد LEFT JOIN الصفوف الفارغة. النتيجة المطلوبة المرتبة: <bdi dir="ltr">[(1, 2), (2, 0), (3, 0), (4, 1)]</bdi>.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>COUNT(*) ليس الحل:</strong> يعدّ صف الربط الفارغ نفسه، فيعطي 1 للمعدّتين 2 و3. عدّ <bdi dir="ltr"><code>COUNT(r.id)</code></bdi> يتجاهل NULL؛ معرّف الطلب الحقيقي لا يقبل NULL.</li>
      </ol>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7">
        <strong>تقرير بعمودين: معلّق ومغلق</strong>
        <p class="mt-2">نحتاج نفس المعدات الأربع، ونتيجة كل صف هي (المعرّف، عدد المعلّقات، عدد المغلقة). الطلب approved لا يدخل أي عمود. لا نضع شرط pending في ON بهذه التجربة لأنه يخفي طلبات closed قبل حسابها. التعبير <bdi dir="ltr"><code>COUNT(CASE WHEN ... THEN 1 ELSE 0 END)</code></bdi> خطأ هنا: COUNT يعد القيم غير NULL، والصفر قيمة غير فارغة. حتى المعدّة 3 بلا طلبات تُحسب (1،1) بسبب صف الربط الفارغ.</p>
        <p class="mt-2">في <bdi dir="ltr"><code>SUM(CASE WHEN ... THEN 1 ELSE 0 END)</code></bdi> نجمع الأعلام العددية. وفي <bdi dir="ltr"><code>COUNT(CASE WHEN ... THEN r.id END)</code></bdi> الحالات غير المطابقة ترجع NULL ضمنيًا. النتيجتان تتفقان على عقد العينة ويظل صف المعدّة بلا طلبات (0،0).</p>
        <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">COUNT CASE ELSE 0: [(1, 3, 3), (2, 1, 1), (3, 1, 1), (4, 1, 1)]
SUM CASE / COUNT CASE NULL: [(1, 2, 0), (2, 0, 1), (3, 0, 0), (4, 1, 0)]
After closing pending: [(1, 0, 2), (2, 0, 1), (3, 0, 0), (4, 0, 1)]
After reopening 201: [(1, 0, 2), (2, 1, 0), (3, 0, 0), (4, 0, 1)]</pre>
        <p class="mt-2">افحص العمودين بعد كل تغيير؛ إذا اختفى صف أو احتسب approved ضمنهما فالاستعلام لا يطابق العقد. هذا الربط بطلبات جدول واحد؛ إذا ربطت جدول تفاصيل إضافيًا فقد تتضاعف الطلبات، فراجع المثال التالي قبل تعميم التجميع.</p>
      </div>
      <p class="mt-3 leading-7">عند إغلاق جميع المعلّقات، يجب أن تظهر الأربع معدات بأصفار. وبعد إعادة طلب المعدّة 2 إلى pending في البيانات التدريبية، يجب أن يظهر عددها 1 فقط. لا تكفي مقارنة المجموع: تحقّق من المعرّفات والأعداد بالترتيب. ليست كل شروط WHERE خطأ؛ اختيار مكان الشرط يعتمد على ما يجب أن يحتويه التقرير.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> سجّل قاعدة الصفوف المطلوبة، عينة تتضمن معدّة بلا طلب وأخرى لها طلب غير مطابق، والنتيجة المتوقعة والمرصودة لكل معرّف. جرّب تغيير عبارة العدّ إلى COUNT(*) وتحقق أن التأكيد يرفضها. النتائج أعلاه توقع لهذه العينة؛ سجّل «لم يُنفّذ» إذا لم تختبر فعليًا. لا قياس أداء أو PostgreSQL أو توفر حقيقي؛ صحة الأعداد أولًا ثم قياس الأداء منفصلًا.</p>
    <a href="#db-join-aggregate-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">راجع مثال تضاعف الصفوف عند الربط</a>
    <!-- reader-example-return:db-left-join-filter-proof -->
  </section>


  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-literal-like-proof">
    <h4 id="db-literal-like-proof" class="text-lg font-black">مختبر البحث: القيمة وصلت كمعامل، ليش الرمز % رجّع كل النتائج؟</h4>
    <p class="mt-2 leading-7">في كتالوج تدريبي مستقل، اتفقنا أن الطالب يبحث عن جزء من اسم المعدّة، وأن الرموز المكتوبة <bdi dir="ltr">%</bdi> و<bdi dir="ltr">_</bdi> لازم تُعامل كأحرف داخل الاسم، مش كأنماط بحث خاصة. لكن SQL <bdi dir="ltr">LIKE</bdi> يفسّر % كأي سلسلة و_ كمحرف واحد؛ تمرير القيمة كمعامل لا يلغي هذا المعنى.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> أي معدّة لازم تظهر عند البحث عن <bdi dir="ltr">Rack_</bdi>؟ هل <bdi dir="ltr">RackXA</bdi> مطابقة حرفية؟ وماذا إذا كان الاسم يحتوي !، وهو حرف الهروب الذي اخترناه في هذا المثال؟</p>
    <p class="mt-2 leading-7">انسخ المقطع باسم <bdi dir="ltr"><code>literal_search_lab.py</code></bdi> وشغّله بـ Python 3.11+ بدون <code dir="ltr">-O</code>. قاعدة SQLite جديدة في الذاكرة. في الطريقتين نمرر النمط كمعامل <bdi dir="ltr">?</bdi> ولا ندمج مدخل المستخدم بنص SQL. الفرق أن البحث الحرفي يهرب ! أولًا ثم % و_، ويعلن <bdi dir="ltr">ESCAPE '!'</bdi>، ويضيف علامتي % المقصودتين حول النص بعد الهروب.</p>
    <p class="mt-2 leading-7">الهروب يحدد معنى الرموز، مش سياسة الحروف. بعد حالات الرموز نضيف أسماء بحالة حروف مختلفة وحرف عربي مركب ومفكك شكلهما متشابه. نقارن LIKE في SQLite الافتراضية مع <bdi dir="ltr"><code>instr()</code></bdi> للبحث الحرفي الحساس للحروف، ثم مثال اختياري لعقد يطلب تكافؤ NFC في الاسم والبحث دون تغيير الأصل.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · literal_search_lab.py · SQLite</span><button class="copy-btn" type="button" aria-label="نسخ مختبر البحث الحرفي">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
import unicodedata
from contextlib import closing

fixture = [
    (1, "Cable 100%"), (2, "Cable 100X"), (3, "Rack_A"), (4, "RackXA"),
    (5, "Kit!1"), (6, "Kit1"), (7, "O'Reilly"), (8, "Cable 50%"),
    (9, None), (10, "Kit!_"), (11, "Kit!%"), (12, "Plain_100%"),
]
non_null = [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12]
# Hand-written expectations for this fictional literal-substring contract.
cases = [
    ("percent", "%", non_null, [1, 8, 11, 12]),
    ("underscore", "_", non_null, [3, 10, 12]),
    ("prefix and symbol", "Rack_", [3, 4], [3]),
    ("escape char", "!", [5, 10, 11], [5, 10, 11]),
    ("escape and underscore", "!_", [5, 10, 11], [10]),
    ("text and percent", "100%", [1, 2, 12], [1, 12]),
    ("apostrophe", "O'Reilly", [7], [7]),
    ("missing", "missing", [], []),
    ("empty", "", [], []),
]

def literal_pattern(query):
    # Escape the escape character first, then LIKE wildcards.
    escaped = query.replace("!", "!!").replace("%", "!%").replace("_", "!_")
    return "%" + escaped + "%"

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, label TEXT)")
    db.executemany("INSERT INTO items VALUES (?, ?)", fixture)

    def search(query, literal):
        if query == "":
            return []  # This fixture requires an explicit nonempty search.
        base = "SELECT id FROM items WHERE label LIKE ?"
        sql = base + (" ESCAPE '!'" if literal else "") + " ORDER BY id"
        pattern = literal_pattern(query) if literal else "%" + query + "%"
        return [row[0] for row in db.execute(sql, (pattern,))]

    for label, query, raw_expected, literal_expected in cases:
        raw = search(query, literal=False)
        exact = search(query, literal=True)
        assert raw == raw_expected, ("raw", label, raw)
        assert exact == literal_expected, ("literal", label, exact)
        print(f"{label}: pattern={raw} literal={exact}")

    db.execute("INSERT INTO items VALUES (?, ?)", (13, "Spare !_%"))
    assert search("!_%", literal=False) == [5, 10, 11, 13]
    assert search("!_%", literal=True) == [13], ("mixed symbols", "literal")
    assert search("%", literal=True) == [1, 8, 11, 12, 13]
    print("mixed symbols after insert: pattern=[5, 10, 11, 13] literal=[13]")
    # Separate case/normalization fixtures after the symbol tests.
    composed = "أداة"  # U+0623
    decomposed = "أداة"  # U+0627 followed by U+0654
    assert composed != decomposed
    assert unicodedata.normalize("NFC", decomposed) == composed
    db.executemany("INSERT INTO items VALUES (?, ?)", [
        (14, "Camera"), (15, "camera"),
        (16, "Écran"), (17, "écran"),
        (18, composed), (19, decomposed),
    ])

    def sensitive(query):
        if query == "":
            return []
        return [row[0] for row in db.execute(
            "SELECT id FROM items WHERE instr(label, ?) &gt; 0 ORDER BY id",
            (query,),
        )]

    symbols = sensitive("!_%")
    empty = sensitive("")
    assert symbols == [13] and empty == []
    for query, like_expected, sensitive_expected in [
        ("Camera", [14, 15], [14]),
        ("Écran", [16], [16]),
        (composed, [18], [18]),
        (decomposed, [19], [19]),
    ]:
        escaped = search(query, literal=True)
        exact = sensitive(query)
        assert escaped == like_expected, ("LIKE policy", query, escaped)
        assert exact == sensitive_expected, ("sensitive policy", query, exact)
        print(f"case / {query}: LIKE={escaped} instr={exact}")

    # Only for a contract that explicitly equates canonical Unicode forms.
    # Keep original labels, including NULL, unchanged.
    def nfc(value):
        return None if value is None else unicodedata.normalize("NFC", value)

    db.create_function("nfc", 1, nfc, deterministic=True)
    for query in (composed, decomposed):
        normalized = [row[0] for row in db.execute(
            "SELECT id FROM items WHERE instr(nfc(label), ?) &gt; 0 ORDER BY id",
            (nfc(query),),
        )]
        assert normalized == [18, 19], ("NFC policy", query, normalized)
    stored = list(db.execute("SELECT label FROM items WHERE id IN (18,19) ORDER BY id"))
    assert stored == [(composed,), (decomposed,)]
    print("NFC: each Arabic form matches [18, 19]; originals unchanged")
    print("SQLite fixture only; performance and product tests NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف معرّفات النتائج قبل وبعد الهروب</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li>البحث عن % أو _ كنمط يرجع الأحد عشر اسمًا غير المجهول. البحث الحرفي عن % يرجع 1 و8 و11 و12 فقط. البحث الحرفي عن _ يرجع 3 و10 و12. السجل 9 اسمه NULL، وليس اسمًا فارغًا أو مطابقًا.</li>
        <li><bdi dir="ltr">Rack_</bdi> كنمط يُطابق 3 و4، والحرفي يطابق 3 فقط. البحث عن <bdi dir="ltr">!_</bdi> حرفيًا يرجع 10 لا كل أسماء Kit!. وبعد إضافة سجل 13 يحوي <bdi dir="ltr">!_%</bdi>، تظهر نتيجة حرفية واحدة لهذا النص المركب.</li>
        <li>الأسماء التي تحتوي علامات خاصة لا تحتاج تركيب نص SQL من المدخل. الاسم <bdi dir="ltr">O'Reilly</bdi> يمر في الطريقتين كبيانات. عدم وجود تطابق يختلف عن عقد البحث الفارغ؛ في هذه العينة الفراغ وحده يرجع قائمة فارغة صراحةً.</li>
        <li>بعد إضافة أسماء جديدة، LIKE بعد الهروب يطابق Camera وcamera عند البحث عن Camera في النسخة الافتراضية المقاسة؛ instr يطابق 14 فقط. البحث عن Écran في هذه العينة يطابق الصيغة الكبيرة فقط في الطريقتين، وليس 17 بصيغة é. لا تستنتج من حروف ASCII سياسة لكل اللغات.</li>
        <li>الاسمان العربيان <bdi dir="rtl">أداة</bdi> و<bdi dir="rtl">أداة</bdi> يبدوان متشابهين، لكن تمثيل ألف الهمزة مختلف. البحث قبل التطبيع يعطي 18 أو 19 لكل صيغة على الترتيب. إذا كان العقد يقصد تكافؤ NFC، نطبّق التطبيع على الاسم والكلمة معًا فنسترجع 18 و19 لأي منهما، مع بقاء القيم الأصلية كما هي. هذا ليس حذف التشكيل أو توحيد كل أنواع الألف أو مطابقة لغوية شاملة.</li>
      </ul>
      <p class="mt-2 leading-7">نقارن المعرّفات المرتبة مع توقعات مكتوبة قبل التشغيل، وليس مجرد حصولنا على استجابة أو عدد كبير من الصفوف. لو كان عقدك يقصد السماح بالأنماط، لا تغير معناه من نفسك. الجزء الثاني يقيس حالات محددة لحساسية الأحرف وNFC دون افتراض أن هذه سياسة مشروعك. لا يثبت قواعد لغة أخرى أو سلوك PostgreSQL أو ORM آخر، ولا يقارن أداء instr أو دالة التطبيع بالفهارس.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr">docs/DATABASE_PERFORMANCE_REPORT.md</bdi> سجّل معنى البحث، الرموز المسموح بها، قرار الفراغ وNULL وسياسة الأحرف والتطبيع، ومعرّفات النتائج المتوقعة والمرصودة. جرّب % و_ وحرف الهروب معًا قبل مقارنة خطط الفهرس وزمن الاستعلام. نجاح ربط المعاملات لا يثبت قواعد البحث كلها أو صلاحيات السجلات. لم نقس الأداء أو نفحص قاعدة حقيقية أو أمان تطبيق كامل. <a href="#db-index-plan-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص الفهرس بعد تثبيت صحة النتائج</a>.</p>
    <!-- reader-example-return:db-literal-like-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-sort-field-proof">
    <h4 id="db-sort-field-proof" class="text-lg font-black">مختبر SQL: مرّرت اسم عمود الترتيب كمعامل، ليش ما تغيّر الترتيب؟</h4>
    <p class="mt-2 leading-7">في كتالوج BorrowHub التدريبي، الطالب يختار فئة ومفتاح ترتيب متفقًا عليه. نريد ترتيب المعدات حسب الكمية تصاعديًا أو تنازليًا، وعند التعادل حسب المعرّف. <bdi dir="ltr"><code>WHERE category = ?</code></bdi> يقارن بقيمة مرتبطة، لكن <bdi dir="ltr"><code>ORDER BY ?</code></bdi> مع نص "qty" لا يختار عمود qty في SQLite؛ هو قيمة ثابتة لجميع الصفوف في هذه العينة.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فئة lab</strong><p>A كميتها 3، B وD كميتهما 1، C كميتها 2. ما الترتيب المتوقع لو أردنا الأقل أولًا؟</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فئة other</strong><p>E بكمية صفر معلومة. لا تدخل في نتائج lab. مفتاح ترتيب غير معروف يختلف عن فئة صحيحة بلا معدات مطابقة.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو اخترنا "qty" كقيمة مرتبطة وأضاف الاستعلام code لتثبيت التعادل، هل يرجع B,D,C,A أم A,B,C,D؟ لا تحوّل النص الوارد مباشرةً إلى جزء من SQL. نعرّف ثلاثة مفاتيح ترتيب عامة تطابق عبارات SQL ثابتة من الكود، ونرفض المفتاح غير المعروف قبل الاستعلام.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>order_field_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python order_field_lab.py</code></bdi> (Python 3.11+). تُنشأ قاعدة SQLite جديدة بالذاكرة فقط، بلا ملفات مشروع أو اتصال. بعد إعداد خمس معدات نقيس استعلامات القراءة في هذه العينة. إذا عُطلت التأكيدات بخيار -O أو PYTHONOPTIMIZE، يتوقف الملف قبل التجربة؛ Checks not run تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · order_field_lab.py · SQLite</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حقل ترتيب SQL">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

# Fixed SQL fragments from the reviewed sort contract, not user input.
ORDERS = {
    "code-asc": "code ASC",
    "quantity-asc": "qty ASC, code ASC",
    "quantity-desc": "qty DESC, code ASC",
}
with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
      CREATE TABLE equipment (
        code TEXT PRIMARY KEY, category TEXT NOT NULL,
        qty INTEGER NOT NULL CHECK(qty &gt;= 0)
      );
      INSERT INTO equipment VALUES
        ('A','lab',3), ('B','lab',1), ('C','lab',2),
        ('D','lab',1), ('E','other',0);
    """)
    sql = "SELECT code, qty FROM equipment WHERE category = ? "
    reads = []
    db.set_trace_callback(lambda statement: reads.append(statement))

    def lookup(category, sort):
        clause = ORDERS.get(sort)
        if clause is None:
            return "INVALID_SORT", []
        # Only an authored, fixed fragment is appended.
        # The category remains a bound value.
        rows = db.execute(sql + "ORDER BY " + clause, (category,)).fetchall()
        return "READY", rows

    naive = db.execute(
        sql + "ORDER BY ?, code ASC", ("lab", "qty")
    ).fetchall()
    assert naive == [("A",3), ("B",1), ("C",2), ("D",1)]
    print("bound sort value:", naive)

    def check(category, sort, expected):
        before = len(reads)
        result = lookup(category, sort)
        assert result == expected, (sort, result)
        assert len(reads) - before == int(result[0] == "READY")
        print(category, sort + ":", result)

    check("lab", "quantity-asc",
          ("READY", [("B",1), ("D",1), ("C",2), ("A",3)]))
    check("lab", "quantity-desc",
          ("READY", [("A",3), ("C",2), ("B",1), ("D",1)]))
    check("lab", "code-asc", ("READY", naive))
    check("other", "quantity-asc", ("READY", [("E",0)]))
    check("unknown", "quantity-asc", ("READY", []))
    check("lab", "qty ASC", ("INVALID_SORT", []))
    check("lab", "quantity-asc ", ("INVALID_SORT", []))
    assert len(reads) == 6
    db.set_trace_callback(None)
    assert db.execute("SELECT COUNT(*) FROM equipment").fetchone() == (5,)
    print("SQLite fixture; API, authorization, timing and PostgreSQL NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف ترتيب المعرّفات المتوقع</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><strong>المعامل في ORDER BY:</strong> النص "qty" قيمة ثابتة، لذلك يكسر code ASC التعادل بين جميع الصفوف ويرجع A,B,C,D. الاستعلام نجح لكنه لم يطبق ترتيب الكمية.</li>
        <li><strong>قائمة مفاتيح ثابتة:</strong> quantity-asc يرجع B,D,C,A، وquantity-desc يرجع A,C,B,D. المعرف الثانوي يحسم تعادل B وD. الفئة other لها E فقط بكمية 0، والفئة unknown لا تطابق أي صف: READY مع قائمة فارغة.</li>
        <li><strong>مفتاح خارج العقد:</strong> "qty ASC" و"quantity-asc " غير معرفين في هذه العينة، فنرجع INVALID_SORT بلا تنفيذ قراءة جديدة. لا نركّب منهما SQL أو نختار ترتيبًا بديلًا بصمت. القيم نفسها للفئة تظل مرتبطة كمعاملات.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب تبديل عبارة quantity-asc بترتيب المعرف، أو كسر المعرف الثانوي DESC، أو جعل المفتاح غير المعروف يرجع ترتيبًا عامًا؛ يجب أن تفشل التأكيدات. عدد القراءات في العينة ست، لكن المهم معرّفات الصفوف والقيم والترتيب وسلوك الرفض، وليس عدد الاستعلامات وحده.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> ثبّت مفاتيح الترتيب المسموحة ومعنى الاتجاه والتعادل والقيم المرفوضة في عقد API، وقارن المعرّفات الفعلية قبل قياس خطة الفهرس. القيم المرتبطة تختلف عن أسماء الأعمدة أو قواعد LIKE. لا تستخدم نص المستخدم لاختيار جزء من SQL خارج العقد. هذه عينة قراءات محلية متسلسلة لا تحقق صلاحيات أو API أو أمان تطبيق كامل أو زمن استعلام أو PostgreSQL. <a href="#db-literal-like-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 underline">راجع معنى رموز البحث المرتبطة كقيم</a> · <a href="#db-order-contract-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 underline">راجع ترتيب النتائج عند التعادل</a>.</p>
    <!-- reader-example-return:db-sort-field-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-latest-reading-proof">
    <h4 id="db-latest-reading-proof" class="text-lg font-black">مختبر التقرير: عندي تاريخ آخر قراءة، ليش حالة المعدّة غلط؟</h4>
    <p class="mt-2 leading-7">في تقرير تدريبي مستقل نريد أحدث حالة مرصودة لكل معدّة، لا آخر مرة كانت حالتها AVAILABLE. افترض أن القراءات لها وقت رقمي تمثيلي <bdi dir="ltr"><code>observed_tick</code></bdi> معلوم ومعرّف وصول <bdi dir="ltr"><code>seq</code></bdi> فريد متزايد. قررنا في هذا العقد أن نرتب حسب وقت الرصد أولًا، وعند التعادل حسب معرّف الوصول الأكبر. قد تصل قراءة قديمة متأخرة بمعرّف أكبر؛ لذلك لا نستخدم أكبر معرّف وحده. هذه سياسة تدريبية وليست تعريفًا معتمدًا لتوفر BorrowHub.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>المعدّة A</strong><p class="mt-1 text-sm leading-7">أربع قراءات: 1 عند 10، و2 و3 عند 20 بحالتين مختلفتين، ثم 4 عند 15 وصلت متأخرة. أي معرف يمثّل الحالة الأحدث حسب العقد؟</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>المعدّتان B وC</strong><p class="mt-1 text-sm leading-7">B لها قراءة واحدة بحالة AVAILABLE. C بلا قراءة، فلا يجوز اعتبارها متاحة أو إخفاؤها من التقرير. نُبقي غياب القراءة واضحًا.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>latest_reading_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python latest_reading_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi> ومكتبة SQLite تدعم window functions منذ 3.25). قاعدة جديدة بالذاكرة فقط، دون ملفات مشروعك أو اتصال خارجي. نقارن ربط أكبر وقت، وأكبر معرّف، والترتيب داخل مجموعة كل معدّة بـ <bdi dir="ltr"><code>ROW_NUMBER()</code></bdi> ثم اختيار الرتبة الأولى.</p>
    <p class="mt-2 leading-7"><strong>الجزء الثاني: هل القراءة الأحدث حديثة بما يكفي؟</strong> بعد اختيار السجل، ثبّت وقت تقييم التقرير عند 27 وحدّ العمر المسموح عند 5 وحدات زمنية (شامل الحد). وقت الرصد بعد 27 غير صالح لهذا التقييم؛ لا نرجع بصمت لحالة أقدم. نميّز عدم وجود قراءة عن قراءة قديمة أو مستقبلية؛ كل حالة غير صالحة تظهر UNKNOWN مع السبب ومعرّف آخر قراءة ووقتها إن وُجدا. نبني صفوف عرض مقترحة ونصدّر نفس اللقطة إلى CSV في الذاكرة، دون واجهة أو تنزيل فعلي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · latest_reading_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر أحدث قراءة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import csv
import io
import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
      PRAGMA foreign_keys = ON;
      CREATE TABLE equipment (id TEXT PRIMARY KEY NOT NULL);
      CREATE TABLE reading (
        seq INTEGER PRIMARY KEY,
        equipment_id TEXT NOT NULL REFERENCES equipment(id),
        observed_tick INTEGER NOT NULL,
        status TEXT NOT NULL CHECK(status IN ('AVAILABLE','MAINTENANCE'))
      );
      INSERT INTO equipment VALUES ('A'),('B'),('C');
      INSERT INTO reading VALUES
        (1,'A',10,'AVAILABLE'),(2,'A',20,'AVAILABLE'),
        (3,'A',20,'MAINTENANCE'),(4,'A',15,'AVAILABLE'),
        (5,'B',21,'AVAILABLE');
    """)
    by_time = db.execute("""
      SELECT e.id,r.seq,r.observed_tick,r.status
      FROM equipment e LEFT JOIN reading r ON r.equipment_id=e.id
        AND r.observed_tick=(
          SELECT MAX(observed_tick) FROM reading WHERE equipment_id=e.id
        )
      ORDER BY e.id,r.seq
    """).fetchall()
    assert by_time == [
        ('A',2,20,'AVAILABLE'),('A',3,20,'MAINTENANCE'),
        ('B',5,21,'AVAILABLE'),('C',None,None,None)
    ], ("time ties", by_time)
    print("MAX time: A appears twice; C has no reading")

    by_arrival = db.execute("""
      SELECT e.id,r.seq,r.observed_tick,r.status
      FROM equipment e LEFT JOIN reading r ON r.equipment_id=e.id
        AND r.seq=(SELECT MAX(seq) FROM reading WHERE equipment_id=e.id)
      ORDER BY e.id
    """).fetchall()
    assert by_arrival == [
        ('A',4,15,'AVAILABLE'),('B',5,21,'AVAILABLE'),('C',None,None,None)
    ], ("arrival", by_arrival)
    print("MAX seq: 3 rows, but A is the older tick 15")

    def latest(available_history_only=False):
        # Fixed SQL alternatives for the experiment, not user input.
        before_rank = "WHERE status='AVAILABLE'" if available_history_only else ""
        return db.execute("""
          WITH ranked AS (
            SELECT *, ROW_NUMBER() OVER (
              PARTITION BY equipment_id
              ORDER BY observed_tick DESC, seq DESC
            ) AS rn FROM reading
        """ + before_rank + """
          )
          SELECT e.id,r.seq,r.observed_tick,r.status
          FROM equipment e LEFT JOIN ranked r
            ON r.equipment_id=e.id AND r.rn=1
          ORDER BY e.id
        """).fetchall()

    expected = [
        ('A',3,20,'MAINTENANCE'),('B',5,21,'AVAILABLE'),('C',None,None,None)
    ]
    assert latest() == expected, ("latest", latest())
    print("rank then select: A=3 MAINTENANCE; B=5 AVAILABLE; C=UNKNOWN")
    historical = latest(available_history_only=True)
    assert historical == [
        ('A',2,20,'AVAILABLE'),('B',5,21,'AVAILABLE'),('C',None,None,None)
    ], ("historical", historical)
    assert [r[0] for r in latest() if r[3]=='AVAILABLE'] == ['B']
    print("filter before rank: A falsely appears available; after rank: B only")

    db.execute("INSERT INTO reading VALUES (6,'A',19,'AVAILABLE')")
    assert latest() == expected, ("late observation", latest())
    print("late tick 19: A still reading 3")
    db.execute("INSERT INTO reading VALUES (7,'A',22,'AVAILABLE')")
    assert latest() == [
        ('A',7,22,'AVAILABLE'),('B',5,21,'AVAILABLE'),('C',None,None,None)
    ], ("newer observation", latest())
    print("new tick 22: A now reading 7")
    # Extend the same synthetic snapshot with a reading at the
    # evaluation tick and one future reading after an older valid one.
    db.executescript("""
      INSERT INTO equipment VALUES ('D'),('E');
      INSERT INTO reading VALUES
        (8,'D',27,'MAINTENANCE'),
        (9,'E',26,'AVAILABLE'),(10,'E',28,'MAINTENANCE');
    """)
    snapshot = latest()
    columns = ("equipment", "last_seq", "last_tick", "last_status",
               "current_status", "reason", "evaluated_tick", "max_age")

    def report_rows(rows, evaluated_tick, max_age):
        report = []
        for item, seq, tick, status in rows:
            if tick is None:
                reason = "MISSING"
            elif tick &gt; evaluated_tick:
                reason = "FUTURE"
            elif evaluated_tick - tick &gt; max_age:
                reason = "STALE"
            else:
                reason = "FRESH"
            current = status if reason == "FRESH" else "UNKNOWN"
            report.append((item, "" if seq is None else str(seq),
                           "" if tick is None else str(tick),
                           "" if status is None else status, current, reason,
                           str(evaluated_tick), str(max_age)))
        return report

    expected_report = [
        ('A','7','22','AVAILABLE','AVAILABLE','FRESH','27','5'),
        ('B','5','21','AVAILABLE','UNKNOWN','STALE','27','5'),
        ('C','','','','UNKNOWN','MISSING','27','5'),
        ('D','8','27','MAINTENANCE','MAINTENANCE','FRESH','27','5'),
        ('E','10','28','MAINTENANCE','UNKNOWN','FUTURE','27','5'),
    ]
    display_rows = report_rows(snapshot, 27, 5)
    assert display_rows == expected_report, ("freshness", display_rows)
    assert report_rows(snapshot, 26, 5)[0][4:6] == ('AVAILABLE','FRESH')
    assert report_rows(snapshot, 28, 5)[0][4:6] == ('UNKNOWN','STALE')
    print("at tick 27: A at boundary FRESH; B STALE; C MISSING; D FRESH; E FUTURE")
    print("same snapshot A: age 4 and 5 FRESH; age 6 STALE")

    # Render/export would consume this one report, not reread live time.
    output = io.StringIO(newline="")
    writer = csv.writer(output)
    writer.writerow(columns)
    writer.writerows(display_rows)
    output.seek(0)
    recovered = list(csv.reader(output))
    assert recovered == [list(columns)] + [list(r) for r in expected_report], (
        "export coverage", recovered
    )
    print("CSV: 5 matching rows, including UNKNOWN reasons and evaluation tick")
    print("SQLite/CSV fixture only; screen, performance, real status and API NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة كل استعلام ولماذا ترتيب العمليات مهم</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li>أكبر وقت مع الربط أعاد أربع صفوف لثلاث معدات؛ A لها قراءتان بنفس الوقت. أكبر معرّف أعاد ثلاثة صفوف، لكنه اختار القراءة القديمة 4 للمعدّة A. عدد الصفوف وحده لم يكشف الخطأ.</li>
        <li>الترتيب داخل كل معدّة حسب الوقت ثم المعرّف أعاد 3 و5 وغياب قراءة C. لو اخترنا AVAILABLE قبل ترتيب الصفوف فسوف نرى آخر قراءة متاحة تاريخيًا، لا حالة القراءة الأحدث. فلتر الحالة بعد اختيار أحدث سجل إذا كان ذلك معنى التقرير.</li>
        <li>القراءة 6 وصلت متأخرة عند 19 فلم تغيّر أحدث قراءة مرصودة، أما 7 عند 22 فغيّرتها. غياب أي قراءة لـ C يبقى NULL في الاستعلام ويظهر Unknown وفق العقد؛ لا يصبح صفرًا أو حالة متاحة.</li>
      </ul>
      <p class="mt-2 leading-7">كسر التعادل بمعرّف الوصول اختيار صريح لهذا العقد، وليس إثبات أن المعرّف يدل على وقت حقيقي. في مشروعك قد تكون سياسة التعادل رفض القراءات المتضاربة أو طلب قرار مشرف. والجزء الثاني يضيف عقدًا منفصلًا لعمر أحدث قراءة؛ قد تختلف مدة الصلاحية وتعامل الساعة غير المتزامنة في مشروعك.</p>
    </details>
    <div class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <h5 class="font-black">توقّع التقرير عند وقت التقييم 27 وحدّ 5</h5>
      <div class="mt-2 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-2" data-reading-freshness="A"><strong><bdi dir="ltr">A · AVAILABLE</bdi></strong><p class="text-sm leading-7">القراءة 7 عند 22، عمرها 5 بالضبط؛ مقبولة.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-2" data-reading-freshness="B"><strong><bdi dir="ltr">B · UNKNOWN / STALE</bdi></strong><p class="text-sm leading-7">القراءة 5 عند 21 بعمر 6؛ نحفظ AVAILABLE كتاريخ فقط.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-2" data-reading-freshness="C"><strong><bdi dir="ltr">C · UNKNOWN / MISSING</bdi></strong><p class="text-sm leading-7">لا قراءة؛ لا معرّف أو وقت أو حالة تاريخية.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-2" data-reading-freshness="D"><strong><bdi dir="ltr">D · MAINTENANCE</bdi></strong><p class="text-sm leading-7">القراءة 8 عند 27؛ العمر صفر صالح.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-2" data-reading-freshness="E"><strong><bdi dir="ltr">E · UNKNOWN / FUTURE</bdi></strong><p class="text-sm leading-7">القراءة 10 عند 28؛ لا نستبدلها بصمت بقراءة 9 عند 26.</p></div>
      </div>
      <p class="mt-2 text-sm leading-7">نفس لقطة A تصبح قديمة حين يصبح وقت التقييم 28 حتى دون قراءة جديدة. نحافظ على القيم الخمس وأسباب UNKNOWN ووقت التقييم وحد العمر عند تحويل الصفوف إلى CSV، ولا نستنتج أنها ظهرت في واجهة أو ملف مشروع فعلي. إذا كانت الساعة المستقبلية خطأً يلزم التحقق من مصدرها وسياسة التصحيح؛ هذا المثال لا يصلحها أو يحسم متى يجب قبولها.</p>
    </div>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> وثّق معنى وقت الرصد ووقت الوصول، قاعدة التعادل والفقد، شرط حداثة القراءة، ومعرّفات الصفوف المتوقعة قبل قياس الاستعلام. اختبر الإدخال المتأخر والتعادل والغياب والفلترة معًا، وفحص الحدود قبل/عند/بعد انقضاء العمر مع وقت ثابت. قارن نفس وقت التقييم والصفوف والأسباب بين الشاشة وملف التصدير الفعليين أو سجّل «لم يُنفّذ». لا تعتبر حالة القراءة دليلًا على إمكانية الاستعارة أو على سرعة الاستعلام. هذه تجربة SQLite اصطناعية متسلسلة، لا أداء أو PostgreSQL أو API أو قاعدة فعلية. مثال للنسخ وليس ملف تنزيل مستقلًا. <a href="#db-left-join-filter-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع موضع شرط الربط الخارجي</a>.</p>
    <!-- reader-example-return:db-latest-reading-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-order-contract-proof">
    <h4 id="db-order-contract-proof" class="text-lg font-black">مختبر SQL: ليش تغيّر أول طلبين رغم عدم تغيّر أي سجل؟</h4>
    <p class="mt-2 leading-7">عندنا خمس طلبات اصطناعية. العقد التدريبي يطلب أعلى طلبين حسب الأولوية تنازليًا، وعند التعادل المعرّف الأصغر أولًا. الطلبات 102 و103 و104 جميعها أولويتها 8. لو اعتمدنا على <bdi dir="ltr"><code>LIMIT 2</code></bdi> دون ترتيب، أو رتبنا بالأولوية فقط، قد تتغيّر هوية الطلبين بعد تغير خطة القراءة، دون تغيير البيانات أو العدد. ترتيب الإدخال أو المفتاح الأساسي وحده ليس عقد ترتيب SQL.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>توقّع القراءة بلا ترتيب</strong><p class="mt-1 text-sm leading-7">نغيّر reverse_unordered_selects محليًا. نقارن الصفوف الخمسة بالمعرّفات والقيم، ثم أول صفين. قد يكشف الخيار اعتمادًا على ترتيب غير محدد، لكنه لا يعكس كل استعلام.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>توقّع التعادل</strong><p class="mt-1 text-sm leading-7">نجبر مسارين للفهرسة داخل المختبر فقط، مختلفين في اتجاه المعرّف عند نفس الأولوية. الأولوية وحدها لا تحدد من يبقى خارج حد الصفين. أضف المعرّف الفريد إلى ORDER BY وافحص القيم والهوية والترتيب.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>order_contract_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python order_contract_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>). قاعدة SQLite جديدة بالذاكرة، لا تغيّر فهارس مشروعك أو إعداداته. نضيف أيضًا أربعة صفوف لمواعيد معروفة ومجهولة لاختبار ترتيب NULL عند حد القائمة، وخمسة أسماء لاتينية بسيطة لاختبار توافق قاعدة المقارنة بين ترتيب الصفوف وشرط مؤشر الصفحة التالية. يطبع إصدار SQLite والمخرجات المرصودة وهل ظهر الاختلاف بالفعل. إذا لم يظهر الفرق في إصدارك فلا يعني أن الترتيب غير المحدد صار مضمونًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · order_contract_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد ترتيب SQL">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

ROWS = [(101,2,"A"), (102,8,"B"), (103,8,"C"),
        (104,8,"D"), (105,3,"E")]
EXPECTED_TOP = [ROWS[1], ROWS[2]]

def ids(rows):
    return [row[0] for row in rows]

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
      CREATE TABLE tasks (
        id INTEGER PRIMARY KEY, priority INTEGER NOT NULL, label TEXT NOT NULL
      );
      CREATE INDEX asc_tie ON tasks(priority DESC,id ASC);
      CREATE INDEX desc_tie ON tasks(priority DESC,id DESC);
    """)
    db.executemany("INSERT INTO tasks VALUES (?,?,?)", ROWS)
    print("SQLite", sqlite3.sqlite_version)
    full_scans, unordered_top = [], []
    for mode in ("OFF", "ON"):
        db.execute("PRAGMA reverse_unordered_selects=" + mode)
        full = db.execute(
            "SELECT id,priority,label FROM tasks NOT INDEXED"
        ).fetchall()
        limited = db.execute(
            "SELECT id,priority,label FROM tasks NOT INDEXED LIMIT 2"
        ).fetchall()
        assert sorted(full) == ROWS, ("full content", full)
        assert len(limited) == 2 and len(set(limited)) == 2
        assert all(row in ROWS for row in limited)
        full_scans.append(ids(full))
        unordered_top.append(ids(limited))
        print(f"unordered {mode}: all={ids(full)}; first two={ids(limited)}")
    print("different full order:", full_scans[0] != full_scans[1])
    print("different first-two set:", set(unordered_top[0]) != set(unordered_top[1]))
    db.execute("PRAGMA reverse_unordered_selects=OFF")

    tied_choices = []
    for index in ("asc_tie", "desc_tie"):
        # These fixed access paths expose an unspecified tie.
        # INDEXED BY is not a production recommendation.
        base = "SELECT id,priority,label FROM tasks INDEXED BY " + index
        tied = db.execute(base + " ORDER BY priority DESC LIMIT 2").fetchall()
        assert len(tied) == 2 and len(set(tied)) == 2
        assert all(row in ROWS[1:4] for row in tied)
        tied_choices.append(ids(tied))
        print(index + " priority only: " + str(ids(tied)))
        stable = db.execute(
            base + " ORDER BY priority DESC,id ASC LIMIT 2"
        ).fetchall()
        assert stable == EXPECTED_TOP, ("stable top", index, stable)
        print(index + " priority + id: " + str(ids(stable)))
    print("different tied set:", set(tied_choices[0]) != set(tied_choices[1]))

    # Same total order, no requested access path.
    actual = db.execute(
        "SELECT id,priority,label FROM tasks ORDER BY priority DESC,id ASC"
    ).fetchall()
    assert actual == [ROWS[1],ROWS[2],ROWS[3],ROWS[4],ROWS[0]], ("full order", actual)
    print("ordered full set:", ids(actual))

    # A separate fixture: known due dates first, NULL last.
    # 9999-12-31 is allowed as a real date in THIS example.
    deadlines = [(201, None), (202, "9999-12-31"),
                 (203, "2027-01-02"), (204, "2027-01-02")]
    db.execute("CREATE TABLE deadlines(id INTEGER PRIMARY KEY, due TEXT)")
    db.executemany("INSERT INTO deadlines VALUES (?,?)", deadlines)
    base = "SELECT id,due FROM deadlines"
    default_order = db.execute(base + " ORDER BY due ASC,id ASC").fetchall()
    sentinel_order = db.execute(
        base + " ORDER BY COALESCE(due,?),id ASC", ("9999-12-31",)
    ).fetchall()
    explicit_order = db.execute(
        base + " ORDER BY due ASC NULLS LAST,id ASC"
    ).fetchall()
    assert default_order == [deadlines[i] for i in (0,2,3,1)], "default NULL first"
    assert sentinel_order == [deadlines[i] for i in (2,3,0,1)], "sentinel collision"
    assert explicit_order == [deadlines[i] for i in (2,3,1,0)], "explicit NULL last"
    print("deadline default:", ids(default_order))
    print("deadline sentinel:", ids(sentinel_order))
    print("deadline explicit:", ids(explicit_order))
    wrong_three = db.execute(
        base + " ORDER BY COALESCE(due,?),id ASC LIMIT 3", ("9999-12-31",)
    ).fetchall()
    correct_three = db.execute(
        base + " ORDER BY due ASC NULLS LAST,id ASC LIMIT 3"
    ).fetchall()
    assert wrong_three == [deadlines[2],deadlines[3],deadlines[0]], "sentinel membership"
    assert correct_three == [deadlines[2],deadlines[3],deadlines[1]], "explicit top three"
    assert db.execute(base + " ORDER BY id").fetchall() == deadlines, "deadlines unchanged"
    print("same count=3; sentinel:", ids(wrong_three), "explicit:", ids(correct_three))
    print("four deadline rows unchanged; actual 9999-12-31 is not NULL")
    # A separate static name-sorted catalog. NOCASE here is an ASCII policy.
    labels = [(301,"alpha"), (302,"ALPHA"), (303,"Beta"),
              (304,"beta"), (305,"gamma")]
    db.execute("CREATE TABLE labels(id INTEGER PRIMARY KEY, label TEXT NOT NULL)")
    db.executemany("INSERT INTO labels VALUES (?,?)", labels)
    base = "SELECT id,label FROM labels"
    ordering = " ORDER BY label COLLATE NOCASE,id ASC"
    # Correct: the cursor uses exactly the same comparison as ORDER BY.
    matched = (" WHERE (label COLLATE NOCASE &gt; ? OR "
               "(label COLLATE NOCASE = ? AND id &gt; ?))")
    # Deliberately wrong: the default BINARY comparison differs from NOCASE.
    mismatched = " WHERE (label &gt; ? OR (label = ? AND id &gt; ?))"

    def next_page(cursor, clause, limit):
        item_id, name = cursor
        return db.execute(base + clause + ordering + " LIMIT ?",
                          (name, name, item_id, limit)).fetchall()

    first = db.execute(base + ordering + " LIMIT 2").fetchall()
    assert first == labels[:2], "collation first page"
    second = next_page(first[-1], matched, 2)
    assert second == labels[2:4], "collation matched page"
    third = next_page(second[-1], matched, 2)
    end = next_page(third[-1], matched, 2)
    assert third == labels[4:] and end == [], "collation matched tail"
    assert first + second + third == labels, "collation complete identity"
    print("NOCASE coherent pages:", ids(first), ids(second), ids(third))

    repeated = next_page(first[-1], mismatched, 2)
    assert repeated == [labels[0], labels[2]], "collation repeated case"
    print("BINARY after 302: actual", ids(repeated), "expected", ids(second))

    # Another page boundary inside the same case-insensitive tie.
    first_one = db.execute(base + ordering + " LIMIT 1").fetchall()
    assert first_one == labels[:1], "collation one-row first page"
    expected_next = next_page(first_one[-1], matched, 2)
    missed = next_page(first_one[-1], mismatched, 2)
    assert expected_next == labels[1:3], "collation tie continuation"
    assert missed == labels[3:], "collation missed case"
    print("BINARY after 301: actual", ids(missed), "expected", ids(expected_next))
    observed_rows = db.execute(base + " ORDER BY id").fetchall()
    assert observed_rows == labels, "collation records unchanged"
    print("five label rows unchanged; matching comparison matters even on static rows")
    print("SQLite fixture only; project database, API and speed NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف متى تغيّرت هوية الطلبين ومتى ثبتت</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>القراءة بلا ترتيب:</strong> في التشغيل التدريبي المرصود مع SQLite 3.55.0 ظهر 101 ثم 102 مع OFF، و105 ثم 104 مع ON. قيم الصفوف الخمسة ثابتة لكن مجموعة أول صفين تغيرت.</li>
        <li><strong>الأولوية وحدها:</strong> مع الفهرس الأول ظهر 102 ثم 103، ومع الثاني 104 ثم 103. كلاهما يطابق أولوية 8 وعدد صفين، لكن اختيار السجل عند تعادل الأولوية غير محدد.</li>
        <li><strong>العقد الكامل:</strong> ORDER BY priority DESC, id ASC يعيد 102 ثم 103 مع المسارين، والقراءة كاملةً تعيد 102، 103، 104، 105، 101. افحص المعرّفات والقيم والترتيب، وليس COUNT=2 فقط.</li>
        <li><strong>جدول مستقل للمواعيد:</strong> العقد يطلب التواريخ المعروفة أولًا ثم NULL، وعند التعادل المعرّف الأصغر أولًا. في SQLite هنا الترتيب التصاعدي الافتراضي يضع NULL أولًا (201). استعمال <bdi dir="ltr"><code>COALESCE(due,'9999-12-31')</code></bdi> يخلط 201 مع تاريخ حقيقي مسموح للطلب 202 في العينة. كلاهما عند حد أول 3 صفوف، لكن المعرّف الأصغر 201 يزيح 202 رغم أنه لا يملك موعدًا معلومًا. لا تستبدل قيمة مجهولة بقيمة حقيقية فقط لتسهيل الفرز.</li>
        <li><strong>ترتيب الغياب صراحةً:</strong> <bdi dir="ltr"><code>ORDER BY due ASC NULLS LAST, id ASC LIMIT 3</code></bdi> يعيد 203، 204، 202 بدل 203، 204، 201. العدد 3 في الحالتين؛ نتحقق من القيم والهوية والترتيب ومن بقاء الصفوف الأربعة دون تعديل. التاريخ الأقصى ليس قاعدة لكل مشروع، وسياسة NULL الافتراضية تختلف حسب المحرك. هذه مقارنة نتائج SQLite لا اختبار خطة فهرس أو أداء هذا الجزء.</li>
        <li><strong>جدول مستقل للأسماء:</strong> نفترض ترتيبًا يصعد حسب الاسم مع <bdi dir="ltr"><code>COLLATE NOCASE</code></bdi> ثم المعرّف. في SQLite هذا المثال يخص تجاهل حالة أحرف ASCII، لا كل اللغات. مع شرط المؤشر بنفس القاعدة في المقارنة الأكبر والمساواة، نحصل على الصفحات 301، 302 ثم 303، 304 ثم 305 ثم لا نتائج. لكن لو استخدم الشرط مقارنة BINARY الافتراضية رغم أن الفرز ما زال NOCASE، فالصفحة التالية بعد 302 تعيد 301، 303: يتكرر 301 بدل 304. وبعد حدّ صفحة من عنصر واحد (301)، الشرط الخاطئ يعيد 304، 305 بدل 302، 303: تغيب نتيجتان كانتا تاليتين. عدد النتائج اثنان في كل حالة والصفوف الأصلية الخمسة ثابتة. راجع قاعدة المقارنة وترتيب المعرّف في شرط المؤشر والفرز معًا، لا رمز المؤشر أو عدد الصفوف وحده.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> وثّق ترتيب القائمة ومعنى التعادل قبل تقييم الفهرس. اختبر بيانات تتعادل عند حد القائمة، وقارن القيم والترتيب والهوية قبل التغيير وبعده. اختبر حالة اختلاف شكل الحروف عند حد المؤشر، وثّق قاعدة المقارنة (collation) في العقد ولا تفترض أن NOCASE يحقق قواعد اللغة العربية أو كل Unicode أو محرك آخر. لا نوصي بفرض INDEXED BY في المشروع. حتى الترتيب الكلي لا يجمّد حالة الصفوف بين الطلبات؛ <a href="/learn/backend-architecture-api-contracts#api-pagination-mutable-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مثال تغير ترتيب المؤشر بين صفحتين</a>. هذه تجربة SQLite محلية بلا أداء أو PostgreSQL أو API أو قاعدة مشروع فعلية؛ مثال للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:db-order-contract-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-postgres-running-total-proof">
    <h4 id="db-postgres-running-total-proof" class="text-lg font-black">مختبر PostgreSQL: الإجمالي صحيح، ليش المجموع التراكمي عند كل حركة مختلف؟</h4>
    <p class="mt-2 leading-7">في تقرير تدريب مستقل، نجمع تغيّرات رقمية اصطناعية لكل معدّة، بدءًا من صفر. للمعدّة A حركتان عند نفس اللحظة 10: الحدث 11 يزيد 2 والحدث 12 ينقص 1، ثم الحدث 13 يزيد 4 عند اللحظة 11. نفترض أن seq ترتيب أحداث معتمد لهذه العينة، وليس مجرد معرّف صف نستنتج منه توقيت الحدث. لا نمثل رصيدًا فعليًا أو سياسة مخزون BorrowHub.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>مجموع حتى نهاية اللحظة</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>SUM(delta) OVER (PARTITION BY item ORDER BY tick)</code></bdi> في PostgreSQL يستخدم إطار RANGE الافتراضي مع الترتيب، فيضم جميع الصفوف المتعادلة عند اللحظة الحالية. الحدثان 11 و12 يعرضان 1؛ هذا قد يكون صحيحًا إذا التقرير يحسب نهاية كل لحظة.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>مجموع بعد كل حدث</strong><p class="mt-1 text-sm leading-7">حسب العقد التدريبي، <bdi dir="ltr"><code>ORDER BY tick, seq</code></bdi> مع <bdi dir="ltr"><code>ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code></bdi> يضيف كل حدث ضمن ترتيب واضح. هنا 11 يعرض 2، ثم 12 يعرض 1. افصل المجموعة لكل معدّة بـ PARTITION BY.</p></div>
    </div>
    <p class="mt-2 leading-7">شغّل المحرك المضمّن PGlite 0.6.4، في مجلّد تدريب جديد مستقل مع Node.js 24 وnpm. جهّز الاعتماد بـ <bdi dir="ltr"><code>npm init -y</code></bdi> ثم <bdi dir="ltr"><code>npm install --save-exact @electric-sql/pglite@0.6.4</code></bdi> (يحتاج إنترنت أول مرة). انسخ إلى <bdi dir="ltr"><code>postgres_running_total_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node postgres_running_total_lab.mjs</code></bdi>. خمسة صفوف اصطناعية أولًا ثم حركة سابقة تصل متأخرة بقاعدة الذاكرة فقط؛ الحزمة لا ترفق npm ولا تحتاج خادمًا أو رابط اتصال فعلي.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_running_total_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المجموع التراكمي">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
try {
  await db.exec(
    "CREATE TABLE movement (item text NOT NULL, tick int NOT NULL, " +
    "seq int PRIMARY KEY, delta int NOT NULL);" +
    "INSERT INTO movement VALUES " +
    "('A',10,12,-1),('B',10,21,7),('A',10,11,2)," +
    "('B',11,22,-2),('A',11,13,4);"
  );
  const { rows } = await db.query(
    "SELECT item, tick, seq, delta, " +
    "CAST(SUM(delta) OVER (PARTITION BY item ORDER BY tick) AS int) AS by_tick, " +
    "CAST(SUM(delta) OVER (PARTITION BY item ORDER BY tick, seq " +
    "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS int) AS by_event " +
    "FROM movement ORDER BY item, tick, seq"
  );
  const observed = rows.map(r =&gt; [r.item, r.tick, r.seq, r.delta, r.by_tick, r.by_event]);
  const expected = [
    ["A",10,11,2,1,2],
    ["A",10,12,-1,1,1],
    ["A",11,13,4,5,5],
    ["B",10,21,7,7,7],
    ["B",11,22,-2,5,5],
  ];
  assert.deepEqual(observed, expected, "running values by item and ordered event");
  for (const row of observed) console.log(JSON.stringify(row));
  const {rows: totals} = await db.query(
    "SELECT item, CAST(SUM(delta) AS int) AS total FROM movement GROUP BY item ORDER BY item"
  );
  assert.deepEqual(totals.map(r =&gt; [r.item,r.total]), [["A",5],["B",5]]);
  console.log("both final totals: A=5 B=5");

  // Show only tick 11, but distinguish the two report contracts.
  const window = "CAST(SUM(delta) OVER (PARTITION BY item ORDER BY tick, seq " +
    "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS int) AS cumulative";
  const select = "SELECT item,tick,seq,delta," + window + " FROM movement";
  const period = await db.query(select + " WHERE tick = 11 ORDER BY item,seq");
  const fullThenFilter = await db.query(
    "WITH calculated AS (" + select + ") " +
    "SELECT * FROM calculated WHERE tick = 11 ORDER BY item,seq"
  );
  const values = result =&gt; result.rows.map(r =&gt; [r.item,r.tick,r.seq,r.delta,r.cumulative]);
  assert.deepEqual(values(period), [["A",11,13,4,4],["B",11,22,-2,-2]],
    "period-only movement");
  assert.deepEqual(values(fullThenFilter), [["A",11,13,4,5],["B",11,22,-2,5]],
    "history retained before display filter");
  console.log("tick 11 period-only: A=4 B=-2");
  console.log("tick 11 full history: A=5 B=5");

  const opening = await db.query(
    "SELECT item,CAST(SUM(delta) AS int) AS prior FROM movement " +
    "WHERE tick &lt; 11 GROUP BY item ORDER BY item"
  );
  assert.deepEqual(opening.rows.map(r =&gt; [r.item,r.prior]), [["A",1],["B",7]],
    "known prior history");
  for (const row of fullThenFilter.rows) {
    const prior = opening.rows.find(r =&gt; r.item === row.item).prior;
    const within = period.rows.find(r =&gt; r.seq === row.seq);
    assert.equal(row.cumulative, prior + within.cumulative);
  }
  assert.deepEqual((await db.query(
    "SELECT item,tick,seq,delta FROM movement ORDER BY item,tick,seq"
  )).rows.map(r =&gt; [r.item,r.tick,r.seq,r.delta]), expected.map(row =&gt; row.slice(0,4)));
  console.log("known prior A=1 B=7; same 2 displayed events, all 5 rows unchanged");

  // A later arrival describes an earlier event; tick is event time.
  const previousReport = values(fullThenFilter);
  await db.exec("INSERT INTO movement VALUES ('A',9,14,3)");
  const periodAfter = await db.query(select + " WHERE tick = 11 ORDER BY item,seq");
  const fullAfter = await db.query(
    "WITH calculated AS (" + select + ") " +
    "SELECT * FROM calculated WHERE tick = 11 ORDER BY item,seq"
  );
  assert.deepEqual(values(periodAfter), values(period), "same period movement");
  assert.deepEqual(values(fullAfter), [["A",11,13,4,8],["B",11,22,-2,5]],
    "late earlier event affects full history");
  assert.deepEqual(previousReport, [["A",11,13,4,5],["B",11,22,-2,5]],
    "captured previous result preserved");
  assert.deepEqual((await db.query(
    "SELECT item,tick,seq,delta FROM movement ORDER BY item,tick,seq"
  )).rows.map(r =&gt; [r.item,r.tick,r.seq,r.delta]), [
    ["A",9,14,3], ...expected.map(row =&gt; row.slice(0,4))
  ], "only the known earlier movement added");
  console.log("late seq 14 at tick 9: same displayed events 13,22; period A=4 B=-2");
  console.log("previous full report A=5 B=5; recalculated A=8 B=5; 6 stored rows");
  console.log("PGlite memory fixture only; actual inventory and performance NOT RUN");
} finally {
  await db.close();
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القيم حسب اللحظة وحسب الحدث</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>المعدّة A: ترتيب الأحداث 11، 12، 13. حسب اللحظة: 1، 1، 5. حسب الحدث: 2، 1، 5. كلاهما ينتهي بـ 5، لكن قراءة الحدث الأول اختلفت.</li>
        <li>المعدّة B: 7 ثم 5 في الطريقتين؛ تجميع A وB معًا يخالف نطاق التقرير. ترتيب إدخال الصفوف في المختبر مختلف عن ترتيب العقد.</li>
        <li>لو كان التقرير يعرض لحظة 11 فقط، يظهر نفس الحدثين 13 و22 في الحالتين. فلترة WHERE قبل النافذة تحسب حركة الفترة: A=4 وB=-2. أما حساب كامل التاريخ ثم اختيار لحظة 11 من CTE فيعطي المجموع منذ البداية المفترضة: A=5 وB=5. مجموع ما سبق الفترة A=1 وB=7؛ نثبت الفرق مع بقاء الصفوف الخمسة دون تغيير. كلا الاستعلامين صحيح لعقد مختلف.</li>
        <li><strong>وصول حركة سابقة متأخرة:</strong> نضيف الحدث 14 للمعدّة A عند اللحظة 9 بقيمة +3، بعد استخراج التقرير الأول. لحظة الحدث ليست لحظة وصوله. بعد الإضافة تظهر نفس حركتي 13 و22، وحركة الفترة لا تزال A=4 وB=-2؛ لكن المجموع عبر التاريخ المعروف الآن يصبح A=8 وB=5. احتفظت العينة بقيم التقرير الأول A=5 وB=5 في الذاكرة وقارنت الصفوف الستة. إعادة تشغيل الاستعلام على البيانات الحالية لا تستعيد التقرير القديم؛ إن كان المطلوب تقرير «كما كان معروفًا وقت الإصدار»، يلزم حفظ نسخة أو تصميم تاريخ موثوق لوقت المعرفة والإصدارات. لم نختبر استعادة تاريخية أو حفظًا دائمًا.</li>
        <li>في نسخة تدريبية غيّر إطار الحدث إلى ترتيب اللحظة فقط والإطار الافتراضي، أو احذف PARTITION BY من أحد المجموعين. التأكيدات على المعرّفات والقيم في كل صف تكشف الفرق حتى لو الإجمالي العام بقي 10. جرّب أيضًا نقل فلتر لحظة 11 إلى داخل CTE؛ يفشل فحص التراكم منذ البداية.</li>
      </ul>
      <p class="mt-2 leading-7">لو ما عندك قاعدة موثوقة لترتيب الأحداث المتعادلة، لا تختر معرّفًا اعتباطيًا وتصفه بأنه التاريخ الحقيقي؛ اتّفق على معنى التقرير أو سجّل ترتيب الحدث «غير مؤكّد». ORDER BY الخارجي يحدد ترتيب عرض الناتج، لكن ORDER BY داخل OVER يحدد إطار الحساب. لا تسمّي حركة الفترة رصيدًا منذ البداية؛ إذا لم يُعرف الرصيد الابتدائي أو كان التاريخ ناقصًا، لا تختر صفرًا لتكميله. تحويل المجموع إلى int مناسب فقط للأعداد الصغيرة في العينة؛ لا تضيّق نوع مجاميع مشروعك بلا مراجعة حدودها.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> وثّق نطاق المجموعة، إطار النافذة وقاعدة التعادل، وفترة الحساب وفترة عرض النتائج، ونسخة البيانات التي استُخدمت، وافحص كل صف قبل مقارنة زمن التنفيذ، لا المجموع الأخير فقط. هذا محرك PostgreSQL مضمّن بمعطيات ثابتة، لا قياس أداء أو تزامن أو خادم خارجي أو API أو قاعدة مشروع فعلية. اكتب «لم يُنفّذ» إن لم تشغّل المثال.</p>
    <a href="#db-order-contract-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">راجع عقد الترتيب عند التعادل</a>
    <!-- reader-example-return:db-postgres-running-total-proof -->
  </section>

  <div class="content-block mt-8">
    <h3>4. افحص التزامن فقط عندما يظهر الاختناق تحت حمل ممثل</h3>
    <p>ارفع عدد الطلبات المتزامنة تدريجيًا حتى الحمل المتوقع الموثق، وراقب p95 ومعدل الأخطاء وانتظار حوض الاتصالات واستهلاك قاعدة البيانات والانتظار على الأقفال. زيادة الاتصالات لا تصلح تلقائيًا بطء SQL، وقد تزيد ضغط قاعدة البيانات. إذا لم يظهر اختناق قابل للتكرار عند الحمل المتوقع، سجّل القياس واترك الإعداد كما هو.</p>
    <p>إذا ظهر التدهور، حدّد هل السبب استعلامًا بطيئًا أو انتظار اتصال أو معاملة طويلة أو قفلًا، ثم غيّر عاملًا واحدًا وأعد القياس. حافظ على invariants ومعاملات الكتابة؛ لا تستبدل التزامن بتخزين مؤقت لبيانات يلزم أن تكون حديثة.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="db-pooled-percentile-proof">
    <h4 id="db-pooled-percentile-proof" class="text-lg font-black">مختبر الأداء: عندي p95 لكل مجموعة، هل متوسطهما هو p95 الكلي؟</h4>
    <p class="mt-2 leading-7">افترض مجموعتين منفصلتين من محاولات نفس رحلة القراءة، في نفس الفترة وبنفس وحدة المللي ثانية ونفس بداية ونهاية القياس. نشرنا لكل مجموعة عدد المحاولات وقيمة <bdi dir="ltr">p95</bdi> فقط. تجميع المئينات ليس مثل تجميع العدادات: لا يكفي متوسط قيم p95 حتى لو وزنا كل قيمة بعدد محاولاتها. قد يتطابق ملخص المجموعتين في عينتين ويختلف المئين الكلي جذريًا.</p>
    <p class="mt-2 leading-7">نستخدم طريقة الرتبة الأقرب: نرتب المدد ونأخذ عند الرتبة <bdi dir="ltr"><code>ceil(0.95 × n)</code></bdi> (فهرس القائمة يبدأ من صفر). نفترض معيارًا تدريبيًا: 95% على الأقل من المحاولات المقاسة ضمن 500 مللي ثانية. المجموعتان معًا 110 محاولات؛ الرتبة 105. انسخ إلى <bdi dir="ltr"><code>percentile_pool_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python percentile_pool_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). هذه مدد اصطناعية معروفة، ليست قياسًا لخدمة BorrowHub أو قاعدة بيانات حقيقية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · percentile_pool_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المئين المجمّع">نسخ الكود</button></div>
      <pre class="code-content"><code># Fictional millisecond samples, disjoint groups in the same time window.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def p95(values):
    if not values:
        return None
    rank = (95 * len(values) + 99) // 100  # nearest rank, 1-based
    return sorted(values)[rank - 1]

def report(label, a, b, expected):
    pa, pb = p95(a), p95(b)
    assert (len(a), len(b), pa, pb) == (100, 10, 100, 1000), (label, "groups")
    combined = a + b
    pooled = p95(combined)
    within = sum(ms &lt;= 500 for ms in combined)
    passed = within * 100 &gt;= len(combined) * 95
    assert (pooled, within, passed) == expected, (label, "combined", pooled, within)
    mean_of_groups = (pa + pb) / 2
    weighted = (len(a) * pa + len(b) * pb) / len(combined)
    print(f"{label}: A=100/100ms B=10/1000ms "
          f"mean={mean_of_groups:.0f}ms weighted={weighted:.2f}ms")
    print(f"pooled={pooled}ms within={within}/{len(combined)} pass={passed}")

report("low-tail", [100] * 100, [100] * 9 + [1000], (100, 109, True))
report("higher-tail", [100] * 95 + [1000] * 5, [1000] * 10, (1000, 95, False))
assert p95([]) is None
print("empty: P95 UNKNOWN; no measured samples")
print("Synthetic samples only; live performance NOT MEASURED")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الملخص نفسه والنتيجتين الكليتين المختلفتين</summary>
      <p class="mt-2 text-sm leading-7">في العينتين، ملخص A هو 100 محاولة وp95 = 100 ms؛ ملخص B هو 10 محاولات وp95 = 1000 ms. المتوسط البسيط 550 ms، والمرجّح بعدد المحاولات 181.82 ms تقريبًا؛ كلا الرقمين يبقى نفسه في العينتين.</p>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>العينة الأولى</strong><p>109 محاولات عند 100 ms وواحدة عند 1000 ms. الرتبة 105 هي 100 ms؛ <bdi dir="ltr">109/110</bdi> ضمن الحد، والشرط ينجح.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>العينة الثانية</strong><p>95 محاولة عند 100 ms و15 عند 1000 ms. الرتبة 105 هي 1000 ms؛ <bdi dir="ltr">95/110</bdi> ضمن الحد، والشرط يفشل.</p></div>
      </div>
      <p class="mt-2 leading-7">إذن حتى معرفة عدد المحاولات وp95 لكل مجموعة لا تكفي لاستنتاج p95 الكلي. وإذا لم تتوفر أي مدد، فالمئين مجهول وليس صفرًا.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> استبدل <bdi dir="ltr"><code>pooled = p95(combined)</code></bdi> بمتوسط p95 للمجموعتين، ثم جرّب المتوسط المرجّح. فحص المئين الكلي يفشل رغم أن المدخلات المجمعة نفسها. لا تستنتج نتيجة المستخدمين من عدد المحاولات.</p>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/DATABASE_PERFORMANCE_REPORT.md</code></bdi> سجّل طريقة المئين والوحدة والفترة والتغطية وكيف ضمنت أن عينات المجموعات غير متكررة ومتجانسة القياس. اجمع المدد الأصلية المصرح بها أو توزيعًا قابلًا للدمج بطريقة موثقة؛ إن لم يتوفر إلا p95 لكل مجموعة، اكتب «p95 الكلي غير مؤكّد». لا تقارن أداء SQL أو تفتح/تغلق حادثًا من هذه العينات؛ لم نختبر قاعدة أو حملًا حقيقيًا. <a href="/learn/production/19#incident-latency-percentile" class="inline-flex min-h-[44px] items-center font-bold underline">راجع طريقة حساب المئين في محاضرة 19 عند الاتصال</a>.</p>
    <!-- reader-example-return:db-pooled-percentile-proof -->
  </section>

  <div class="content-block mt-8">
    <h3>5. اكتب تقريرًا يثبت قرارك</h3>
    <p>أنشئ <code>docs/DATABASE_PERFORMANCE_REPORT.md</code>. سجّل الرحلة والاستعلام والبيئة وحجم البيانات ومصدر القياس والنتائج قبل وبعد، والفرضية والتغيير ومخاطره. إذا لم تكشف القياسات مشكلة، اذكر ما قسته ولماذا لم تضف تحسينًا؛ هذا قرار مكتمل وليس فجوة يجب ملؤها بتحسين عشوائي.</p>
  </div>

  <div class="content-block mt-8">
    <h3>مراجع رسمية</h3>
    <ul class="list-disc list-inside space-y-2 leading-7">
      <li><a href="https://www.postgresql.org/docs/current/using-explain.html" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">PostgreSQL: Using EXPLAIN</a> — قراءة خطة التنفيذ والتنبيه إلى أن ANALYZE ينفّذ العبارة.</li>
      <li><a href="https://www.postgresql.org/docs/current/indexes.html" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">PostgreSQL: Indexes</a> — أنواع الفهارس واستخدامها وكلفتها.</li>
      <li><a href="https://www.postgresql.org/docs/current/pgstatstatements.html" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">PostgreSQL: pg_stat_statements</a> — إحصاءات تنفيذ العبارات عند تفعيل الامتداد.</li>
      <li><a href="https://docs.djangoproject.com/en/stable/topics/db/optimization/" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">Django: Database access optimization</a> — أدوات ORM لتحسين الوصول إلى البيانات.</li>
    </ul>
  </div>
</section>
`;

export const topic48RedisHtml = `
<section id="topic-48-redis" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 48 · قرار بنية مشروط</span>
    <span class="step-pill">أضف Redis عند وجود سبب قابل للتحقق</span>
  </div>
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">Redis: قرار مشروط بمتطلبات مشروعك</h2>
      <div class="step-subtitle">اختر تخزينًا مؤقتًا أو طابور مهام بعد توثيق المشكلة، أو سجّل سبب التجاوز</div>
    </div>
  </div>

  <div class="callout warning my-6">
    <div class="callout-header"><span class="callout-icon">⚖️</span><span>Redis ليس مكوّنًا إلزاميًا</span></div>
    <p class="leading-7">اتبع قياسات أداء قاعدة البيانات السابقة. إذا كان التطبيق يحقق متطلبات زمن الاستجابة والحمل من دون استعلام متكرر مكلف أو عمل خلفي طويل، اختر مسار التجاوز واكتب مبرره في <code>docs/REDIS_DECISION.md</code>. لا تضف خدمة وبيانات تشغيل ومخاطر إبطال للمخبأ لمجرد أن Redis شائع.</p>
  </div>

  <div class="content-block">
    <h3>متى يستحق Redis تجربة محدودة؟</h3>
    <ul class="list-disc list-inside space-y-2 leading-7">
      <li><strong>مخبأ:</strong> قراءة متكررة ومكلفة ثبتت بالقياس، تتغير قيمتها بوتيرة تسمح بعمر مؤقت، ويمكن إعادة بنائها من مصدر موثوق عند فقد المخبأ.</li>
      <li><strong>مهام خلفية:</strong> متطلب معتمد يحتاج فصل عمل بطيء عن استجابة المستخدم، مع حالات تسليم وإعادة محاولة ومراقبة موثقة. Redis قد يكون جزءًا من وسيط الرسائل بحسب نظام المهام المختار؛ ليس قائمة انتظار مضمونة بمجرد تثبيته.</li>
      <li>في الحالتين، احسب كلفة التشغيل والمراقبة والتعطل والإبطال، وحدد مالك البيانات ومصدر الحقيقة.</li>
    </ul>
  </div>

  <div class="content-block mt-8">
    <h3>إن اخترت المخبأ: عرّف سياسة الاتساق أولًا</h3>
    <p>نمط cache-aside يبدأ بقراءة المفتاح؛ عند غيابه اقرأ المصدر الأساسي ثم اكتب قيمة ذات مدة صلاحية مناسبة. عند تغيير المصدر، أبطِل المفتاح المرتبط أو اقبل نافذة عدم حداثة محددة وموثقة. صمم المفتاح ليشمل نطاق المستخدم أو المستأجر عند وجود بيانات خاصة. لا تجعل المخزن المؤقت مصدر الحقيقة للصلاحيات أو حالة معاملة، ولا تضع أسرارًا أو بيانات حساسة بلا سياسة أمن واحتفاظ مناسبة.</p>
    <p>اختبر نسبة الإصابة والإخفاقات وزمن الاستجابة مع المخبأ وبدونه. تأكد أن حذف قيمة أو إعادة تشغيل Redis لا يفقد سجلًا أساسيًا. أوقف التجربة إن لم تتحسن نتيجة قابلة للقياس بما يبرر تكلفتها.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="redis-stale-example">
    <h4 id="redis-stale-example" class="mb-2 text-lg font-black text-[var(--text-main)]">مثال: متى يظهر اسم الفئة القديم رغم تحديث قاعدة البيانات؟</h4>
    <p class="leading-7 text-[var(--text-muted)]">في هذا المثال التوضيحي، نخزّن اسم فئة عامة من دليل BorrowHub لمدة ٦٠ ثانية لتخفيف القراءة المتكررة. قاعدة البيانات هي المصدر، وليس Redis.</p>
    <ol class="my-3 list-decimal space-y-2 ps-5 leading-7 text-[var(--text-muted)]">
      <li><strong class="text-[var(--text-main)]"><bdi dir="ltr">10:00:00</bdi> · قراءة أولى:</strong> لا توجد قيمة في المخبأ. يقرأ الخادم «معدات التصوير» من قاعدة البيانات، ثم يخزّنها بصلاحية تنتهي عند <bdi dir="ltr">10:01:00</bdi>.</li>
      <li><strong class="text-[var(--text-main)]"><bdi dir="ltr">10:00:20</bdi> · تعديل الاسم:</strong> تحفظ قاعدة البيانات «الكاميرات والعدسات». بعد تأكيد الحفظ، يحذف التطبيق مفتاح الاسم من المخبأ حتى تقرأ الزيارة التالية القيمة الجديدة.</li>
      <li><strong class="text-[var(--text-main)]"><bdi dir="ltr">10:00:25</bdi> · لو تعذّر حذف المفتاح:</strong> قد ترجع الزيارة «معدات التصوير» رغم نجاح الحفظ. في هذا التسلسل وبدون إعادة ملء متزامنة، تنتهي النسخة القديمة عند <bdi dir="ltr">10:01:00</bdi>؛ أول قراءة بعدها تجلب الاسم الجديد.</li>
    </ol>
    <p class="leading-7 text-[var(--text-muted)]"><strong class="text-[var(--text-main)]">جرّب الحالتين:</strong> في بيئة اختبار، تحقّق من الاسم الذي تعرضه الصفحة عند نجاح الإبطال وعند فشله. افحص أيضًا قراءة متزامنة قد تعيد تخزين الاسم القديم بعد الحذف. مدة الصلاحية تحدّ من عمر النسخة منذ تخزينها، ولا تضمن أن كل قراءة تعكس آخر تعديل. إذا تعذّر الاتصال بالمخبأ في هذا السيناريو، اقرأ من المصدر بمهلة وحدود حمل مناسبة؛ لا تتعامل مع بيانات الصلاحيات أو قرار الحجز كاسم فئة يمكن أن يتأخر.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="cache-aside-clock-local-lab">
    <h4 id="cache-aside-clock-local-lab" class="text-lg font-black">مختبر cache-aside: قراءة قبل انتهاء الصلاحية وعند الحدّ</h4>
    <p class="mt-2 leading-7">بدل انتظار دقيقة أو تشغيل Redis، خلّينا نمثّل مصدر اسم فئة عامة ومخبأ بقاموسين في الذاكرة. نمرّر وقتًا تدريبيًا بالثواني ونقارن حالتين منفصلتين: إبطال المفتاح بعد حفظ الاسم عند الثانية 20، وتجاوز الإبطال عمدًا. لا نغيّر ساعة الجهاز أو نستخدم بيانات حقيقية.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا كانت مدة الصلاحية 60 ثانية من آخر ملء، هل القراءة عند الثانية 59 تجد النسخة القديمة عند تجاهل الإبطال؟ وماذا يحدث بالضبط عند الثانية 60؟ وهل الإصابة عند 59 تمدّد الصلاحية في هذا التصميم؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>cache_clock_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python cache_clock_lab.py</code></bdi> (Python 3.11 أو أحدث، بدون <code dir="ltr">-O</code>). الكود لا يتصل بقاعدة أو شبكة ولا يحتاج حزمًا إضافية. اقرأ المخرجات؛ العمود الأخير عدد قراءات المصدر حتى تلك اللحظة. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · cache_clock_lab.py · simulated clock</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المخبأ بساعة تدريبية">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def trial(invalidate):
    source = {"category": "Camera"}
    cache = {}
    source_reads = 0
    ttl = 60

    def read(now):
        nonlocal source_reads
        entry = cache.get("category")
        if entry is not None and now &lt; entry[1]:
            return entry[0], "hit", source_reads
        source_reads += 1
        value = source["category"]
        cache["category"] = (value, now + ttl)
        return value, "miss", source_reads

    first = read(0)
    # At t=20, update the source first.
    source["category"] = "Camera and lenses"
    if invalidate:
        cache.pop("category", None)

    at25 = read(25)
    at59 = read(59)
    at60 = read(60)
    print("Invalidation:", invalidate)
    for now, result in [(0, first), (25, at25),
                        (59, at59), (60, at60)]:
        print(now, *result)

    assert first == ("Camera", "miss", 1)
    if invalidate:
        assert at25 == ("Camera and lenses", "miss", 2)
        assert at59 == at60 == ("Camera and lenses", "hit", 2)
    else:
        assert at25 == at59 == ("Camera", "hit", 1)
        assert at60 == ("Camera and lenses", "miss", 2)

    # Clear only the training cache, not the source.
    cache.clear()
    assert source["category"] == "Camera and lenses"
    after_clear = read(61)
    assert after_clear == ("Camera and lenses", "miss", 3)
    print(61, *after_clear)

trial(True)
trial(False)</code></pre>
    </div>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">الإبطال بعد الحفظ</strong> عند 25 نحصل على الاسم الجديد (miss) وتنتهي صلاحيته عند 85. عند 59 و60 الاسم الجديد (hit).</div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">تجاوز الإبطال</strong> عند 25 و59 الاسم القديم (hit)، وعند 60 بالضبط الاسم الجديد (miss). الإصابة لا تمدّد TTL هنا.</div>
    </div>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> هادي النتائج المتوقعة من الساعة التدريبية. في الحالتين، مسح المخبأ التدريبي بعد قراءة الثانية 60 يبقي المصدر الجديد؛ قراءة 61 تجلبه وتزيد عدّ القراءات إلى 3. قارن القيم وحالة hit/miss والعدّ مع تشغيلك الفعلي؛ إذا ما شغّلت المثال اكتب «لم يُنفّذ».</p>
    <p class="mt-2 leading-7">تجاوز الإبطال في الكود مش فشل شبكة مرصود. ما اختبرنا Redis الحقيقي أو التزامن أو الإبطال المتأخر أو تحمّل ضغط القراءة بعد فقد المخبأ. العدّ لا يقيس زمن الأداء، والحدّ 60 قرار تدريبي مش ضمان حداثة لكل تصميم. لو حاجتك قراءة فورية للصلاحيات أو معاملة حجز، لا تعتمد على هاد النموذج كسياسة اتساق.</p>
    <a href="#redis-stale-example" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لتسلسل الاسم القديم والإبطال</a>
    <!-- reader-example-return:cache-aside-clock-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="cache-late-refill-proof">
    <h4 id="cache-late-refill-proof" class="text-lg font-black">مختبر المخبأ: الإبطال نجح، لكن قراءة قديمة ملأت المفتاح من جديد</h4>
    <p class="mt-2 leading-7">في المختبر السابق اختبرنا انتهاء الصلاحية من دون تزامن. هون بدنا نمثّل ترتيبًا متداخلًا ثابتًا لقراءات اسم فئة عامة: القراءة A تجلب النسخة 1 ثم تتأخر، وقراءة B تعبّئ الاسم نفسه. يحفظ الكاتب النسخة 2 ويحذف القيمة الموجودة بنجاح. بعدها تكمل A وتعيد ملء المخبأ بالنسخة 1. في هذه الحالة المشكلة مش فشل الحذف.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا فتح المستخدم C القائمة بعد اكتمال A، شو بيشوف مع مفتاح واحد ثابت؟ وشو بيشوف إذا اختار مفتاحًا مرتبطًا بالإصدار الحالي من مصدر الحقيقة؟</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>cache_late_fill_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python cache_late_fill_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). نمثّل البيانات بقيمة ومخبأ في الذاكرة وننفّذ خطوات التداخل بالترتيب يدويًا، بلا Redis أو قاعدة بيانات أو threads. لا نفترض زمنًا أو TTL في هذا المثال.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · cache_late_fill_lab.py · controlled interleaving</span><button class="copy-btn" type="button" aria-label="نسخ مختبر إعادة الملء المتأخر">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def trial(versioned):
    source = (1, "Camera")
    cache = {}

    def key(version):
        return f"category:{version}" if versioned else "category"

    # A misses and reads v1, but pauses before filling.
    a_snapshot = source
    a_key = key(a_snapshot[0])
    assert a_key not in cache

    # B completes a read and caches v1 while A is paused.
    cache[key(source[0])] = source
    assert cache[a_key] == a_snapshot

    # Writer commits v2 and successfully deletes the old key.
    source = (2, "Camera and lenses")
    removed = cache.pop(a_key)
    assert removed == a_snapshot and a_key not in cache

    # A resumes with the old snapshot and its ORIGINAL key.
    cache[a_key] = a_snapshot
    assert cache[a_key] == (1, "Camera")

    # C starts after A has completed; it reads the current
    # version from the authoritative source in this model.
    current_version = source[0]
    c_key = key(current_version)
    if c_key in cache:
        result = ("hit", cache[c_key])
    else:
        result = ("miss", source)
        cache[c_key] = source

    print("versioned:", versioned)
    print("writer removed:", removed)
    print("late A:", a_snapshot)
    print("C:", result)
    print("source:", source)
    print("keys:", sorted(cache))

    assert a_snapshot == (1, "Camera")
    assert source == (2, "Camera and lenses")
    if versioned:
        assert result == ("miss", source)
        assert cache["category:1"] == a_snapshot
        assert cache["category:2"] == source
    else:
        assert result == ("hit", a_snapshot)
        assert sorted(cache) == ["category"]

trial(False)
trial(True)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">شو تغيّر على القراءة C؟</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>مفتاح ثابت</strong><p>الحذف فعليًا أزال النسخة 1، ثم A خزّنتها ثانية. C تصيب المخبأ (hit) وترى الاسم القديم، رغم أن المصدر يملك النسخة 2.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>مفتاح مرتبط بالإصدار</strong><p>تعبّئ A المفتاح <bdi dir="ltr"><code>category:1</code></bdi> بينما C تستخدم <bdi dir="ltr"><code>category:2</code></bdi> بعد قراءة الإصدار الحالي. C تجد miss وتقرأ الاسم الجديد؛ المفتاح القديم ما زال موجودًا.</p></div>
      </div>
      <p class="mt-2 leading-7">في الحالتين A نفسها أعادت الاسم القديم. صحّة C هنا مش ضمان أن كل قراءة لحظية أو إن القيمة القديمة اختفت. قارن النتيجة ومفاتيح المخبأ مع مخرجات تشغيلك بدل تسجيل المتوقع كدليل.</p>
    </details>
    <p class="mt-3 leading-7"><strong>حدود الحل:</strong> فصل المفتاح بالإصدار يفيد فقط إذا كانت القيمة وإصدارها مقترنين من نفس اللقطة، وكانت C تحصل على الإصدار الصحيح من مصدر موثوق. نموذجنا يعود للمصدر للحصول على الإصدار، وهذا له كلفة قراءة؛ إذا خزّنته في مخبأ قديم أيضًا فلن تحصل على هذا الضمان. يلزم تصميم انتهاء صلاحية وتنظيف المفاتيح القديمة واختبار التداخلات وفشل الإبطال في النظام الفعلي. هذا ترتيب محكوم بالدوال في الذاكرة، لا إثبات لاتساق Redis الموزّع أو التزامن الحقيقي أو تحسّن الأداء؛ لا تستخدمه لضمان صلاحيات أو صحة حجز.</p>
    <!-- reader-example-return:cache-late-refill-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="cache-shared-miss-proof">
    <h4 id="cache-shared-miss-proof" class="text-lg font-black">مختبر: ثلاث قراءات لمفتاح غائب، كم مرة وصلنا للمصدر؟</h4>
    <p class="mt-2 leading-7">نفترض مفتاحًا عامًا لاسم فئة ثابتة أثناء التجربة. ثلاثة طلبات وصلت والمخبأ فارغ، أو بعد انتهاء صلاحية مفتاح سابق. لو كل طلب قرأ المصدر قبل اكتمال أي ملء، قد تتكرر القراءة المكلفة لنفس المفتاح (cache stampede). وجود cache وحده لا يضمن أن أول دفعة من الطلبات تشغل قراءة واحدة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>قراءات منفصلة</strong><p>A وB وC تجد miss. كل واحدة تبدأ قراءة من المصدر قبل وصول أي نتيجة. المخبأ يمتلئ لاحقًا.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>قراءة مشتركة للمفتاح نفسه</strong><p>A تبدأ مهمة واحدة، وB وC تنتظران نفس المهمة الموجودة. إذا فشلت القراءة، لا نخزّن نتيجة نجاح أو خطأ بدل القيمة، وتُزال المهمة المنتهية حتى يمكن المحاولة لاحقًا. هذا هو نمط مشاركة القراءة (single-flight) ضمن هذا المثال.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>cache_shared_miss_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python cache_shared_miss_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). نشغّل ثلاث مهام asyncio فعلية داخل عملية واحدة، ونثبت بحاجز Event أن الثلاثة وصلوا إلى miss قبل إطلاق استجابة مصدر اصطناعي. ونضيف عينة مستقلة بأربعة منتظرين لمفتاحين، مع فشل أحد المصدرين دون الآخر. لا نعتمد على sleep أو توقيت الحاسوب للتسلسل، والمهلة توقف المختبر لو لم يصل للحاجز. نعد قراءات المصدر الفعلية في الدالة المحلية، لا زمن الاستجابة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · cache_shared_miss_lab.py · asyncio</span><button class="copy-btn" type="button" aria-label="نسخ مختبر دمج قراءة المخبأ">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import asyncio

async def experiment(shared, fail=False):
    cache, pending = {}, {}
    key = "public-category"
    joined = asyncio.Event()
    source_started = asyncio.Event()
    release_source = asyncio.Event()
    misses = reads = 0
    expected_reads = 1 if shared else 3

    async def source():
        nonlocal reads
        reads += 1
        if reads == expected_reads:
            source_started.set()
        await release_source.wait()
        if fail:
            raise RuntimeError("synthetic source failure")
        return "Camera"

    async def get():
        nonlocal misses
        if key in cache:
            return cache[key]
        misses += 1
        task = pending.get(key) if shared else None
        if task is None:
            task = asyncio.create_task(source())
            if shared:
                pending[key] = task
        if misses == 3:
            joined.set()
        try:
            value = await task
            cache[key] = value
            return value
        finally:
            if shared and pending.get(key) is task:
                pending.pop(key)

    callers = [asyncio.create_task(get()) for _ in range(3)]
    # All three callers miss before any source response is released.
    await joined.wait()
    await source_started.wait()
    assert misses == 3 and reads == expected_reads and not cache
    release_source.set()
    results = await asyncio.gather(*callers, return_exceptions=True)
    assert reads == expected_reads and not pending
    name = "shared" if shared else "separate"
    if fail:
        assert all(isinstance(r, RuntimeError) for r in results)
        assert not cache
        print(f"{name}/failure: 3 errors, {reads} source read, no cache")
        fail = False
        # This new call is explicit, after the failed batch finished.
        recovered = await get()
        assert recovered == "Camera"
        assert reads == expected_reads + 1 and not pending
        print("after recovery: source reads", reads, "cached", cache[key])
    else:
        assert results == ["Camera"] * 3
        assert cache == {key: "Camera"}
        print(f"{name}: 3 results, {reads} source reads")
    before = reads
    hit = await get()
    assert hit == "Camera" and reads == before
    print("next hit: no additional source read")

async def cancel_waiter(shielded):
    cache, pending = {}, {}
    key = "public-category"
    joined = asyncio.Queue()
    started = asyncio.Queue()
    release_source = asyncio.Event()
    reads = 0

    async def fill():
        nonlocal reads
        reads += 1
        started.put_nowait(reads)
        try:
            await release_source.wait()
            cache[key] = "Camera"
            return cache[key]
        finally:
            # The shared task owns its lifetime, not one waiter.
            if pending.get(key) is asyncio.current_task():
                pending.pop(key)

    async def get(name):
        if key in cache:
            return cache[key]
        task = pending.get(key)
        if task is None:
            task = asyncio.create_task(fill())
            pending[key] = task
        joined.put_nowait(name)
        if shielded:
            return await asyncio.shield(task)
        return await task

    a = asyncio.create_task(get("A"))
    observed = await joined.get()
    assert observed == "A"
    observed = await started.get()
    assert observed == 1
    b = asyncio.create_task(get("B"))
    observed = await joined.get()
    assert observed == "B"
    original = pending[key]
    a.cancel()
    a_result, = await asyncio.gather(a, return_exceptions=True)
    assert isinstance(a_result, asyncio.CancelledError)
    assert not cache
    if shielded:
        assert not original.done() and not b.done(), "shared work alive"
        assert pending.get(key) is original, "shared reference retained"
    else:
        b_result, = await asyncio.gather(b, return_exceptions=True)
        assert isinstance(b_result, asyncio.CancelledError)
        assert original.cancelled() and not pending

    # C arrives after A cancels but before any successful fill.
    c = asyncio.create_task(get("C"))
    observed = await joined.get()
    assert observed == "C"
    if shielded:
        assert pending.get(key) is original, "C joins original"
        assert reads == 1
    else:
        observed = await started.get()
        assert observed == 2
        assert pending[key] is not original
    release_source.set()
    c_result = await c
    assert c_result == "Camera" and cache == {key: "Camera"}
    assert not pending, "completed fill removed"
    if shielded:
        b_result = await b
        assert b_result == "Camera"
        assert reads == 1
        print("shielded: A canceled; B and C Camera; 1 source read")
    else:
        assert reads == 2
        print("direct: A and B canceled; C Camera; 2 source reads")
    hit = await get("next")
    assert hit == "Camera" and reads == (1 if shielded else 2)
    print("next hit: no additional source read")


async def cancel_all_waiters(fail):
    # Chosen policy for this fixed read-only fixture: finish orphaned work.
    cache, pending = {}, {}
    key = "public-category"
    joined, completed = asyncio.Queue(), asyncio.Queue()
    started, release = asyncio.Event(), asyncio.Event()
    reads = 0

    async def fill():
        nonlocal reads
        reads += 1
        started.set()
        try:
            await release.wait()
            if fail:
                raise RuntimeError("source failed after all waiters left")
            cache[key] = "Camera"
            return cache[key]
        finally:
            if pending.get(key) is asyncio.current_task():
                pending.pop(key)

    def observe(task):
        # Retrieve completion even if nobody is awaiting this task anymore.
        error = None if task.cancelled() else task.exception()
        completed.put_nowait((task, error))

    async def get(name):
        if key in cache:
            return cache[key]
        work = pending.get(key)
        if work is None:
            work = asyncio.create_task(fill())
            pending[key] = work
            work.add_done_callback(observe)
        joined.put_nowait(name)
        return await asyncio.shield(work)

    a = asyncio.create_task(get("A"))
    joined_a = await joined.get()
    assert joined_a == "A"
    await started.wait()
    b = asyncio.create_task(get("B"))
    joined_b = await joined.get()
    assert joined_b == "B"
    original = pending[key]
    a.cancel()
    b.cancel()
    results = await asyncio.gather(a, b, return_exceptions=True)
    assert all(isinstance(r, asyncio.CancelledError) for r in results)
    assert pending.get(key) is original and not original.done()
    assert reads == 1 and not cache
    release.set()
    observed_task, error = await completed.get()
    assert observed_task is original and original.done() and not pending
    if fail:
        assert isinstance(error, RuntimeError) and not cache
        print("all canceled/failure: observed error; no cached value; 1 read")
        fail = False
        recovered = await get("new")
        assert recovered == "Camera"
        retry, retry_error = await completed.get()
        assert retry is not original and retry_error is None
        assert reads == 2 and cache == {key: "Camera"} and not pending
        print("explicit new call after failure: Camera; 2 reads total")
    else:
        assert error is None and cache == {key: "Camera"} and reads == 1
        hit = await get("new")
        assert hit == "Camera" and reads == 1
        print("all canceled/success: task filled cache; next hit; 1 read")


async def separate_keys():
    # Two public, fixed fixture keys; independent source outcomes.
    values = {"camera": "Camera", "mic": "Mic"}
    cache, pending = {}, {}
    reads = {key: 0 for key in values}
    started = {key: asyncio.Event() for key in values}
    releases = {key: asyncio.Event() for key in values}
    joined = asyncio.Queue()
    fail_camera = True

    async def fill_key(key):
        reads[key] += 1
        started[key].set()
        try:
            await releases[key].wait()
            if key == "camera" and fail_camera:
                raise RuntimeError("camera read failed")
            cache[key] = values[key]
            return cache[key]
        finally:
            if pending.get(key) is asyncio.current_task():
                pending.pop(key)

    async def get_key(key, name):
        if key in cache:
            return cache[key]
        work = pending.get(key)
        if work is None:
            work = asyncio.create_task(fill_key(key))
            pending[key] = work
        joined.put_nowait((key, name))
        return await asyncio.shield(work)

    callers = []
    for key, name in [("camera", "A"), ("mic", "B"), ("camera", "C"), ("mic", "D")]:
        callers.append(asyncio.create_task(get_key(key, name)))
        arrival = await joined.get()
        assert arrival == (key, name)
    assert set(pending) == set(values), "different keys have separate tasks"
    assert pending["camera"] is not pending["mic"]
    for event in started.values():
        await event.wait()
    assert reads == {"camera": 1, "mic": 1} and not cache
    releases["mic"].set()
    mic_results = await asyncio.gather(callers[1], callers[3])
    assert mic_results == ["Mic", "Mic"]
    assert cache == {"mic": "Mic"} and set(pending) == {"camera"}
    assert not callers[0].done() and not callers[2].done()
    print("mic finished first: 2 Mic, camera pending, 1 read per key")

    releases["camera"].set()
    camera_results = await asyncio.gather(callers[0], callers[2], return_exceptions=True)
    assert all(isinstance(result, RuntimeError) for result in camera_results)
    assert cache == {"mic": "Mic"} and not pending
    assert reads == {"camera": 1, "mic": 1}
    print("camera failed: 2 errors, mic cache intact")

    fail_camera = False
    recovered = await get_key("camera", "new")
    hit = await get_key("mic", "hit")
    assert (recovered, hit) == ("Camera", "Mic")
    assert reads == {"camera": 2, "mic": 1}
    assert cache == values and not pending
    print("explicit camera retry: Camera; Mic hit; reads 2/1")


async def timed_reads(expire_source):
    cache, pending = {}, {}
    key = "public-category"
    joined = asyncio.Queue()
    waiter_limits, source_limits = asyncio.Queue(), asyncio.Queue()
    release = asyncio.Event()
    reads = 0

    async def fill():
        nonlocal reads
        reads += 1
        try:
            async with asyncio.timeout(None) as limit:
                source_limits.put_nowait(limit)
                await release.wait()
                cache[key] = "Camera"
                return cache[key]
        finally:
            if pending.get(key) is asyncio.current_task():
                pending.pop(key)

    async def get_timed(name):
        if key in cache:
            return cache[key]
        work = pending.get(key)
        if work is None:
            work = asyncio.create_task(fill())
            pending[key] = work
        async with asyncio.timeout(None) as limit:
            waiter_limits.put_nowait(limit)
            joined.put_nowait(name)
            return await asyncio.shield(work)

    a = asyncio.create_task(get_timed("A"))
    arrived = await joined.get()
    assert arrived == "A"
    waiter_limit = await waiter_limits.get()
    source_limit = await source_limits.get()
    b = asyncio.create_task(get_timed("B"))
    arrived = await joined.get()
    assert arrived == "B"
    await waiter_limits.get()
    shared = pending[key]
    assert reads == 1 and not cache and not shared.done()

    # Trigger an actual deadline at a controlled point, not a sleep race.
    past = asyncio.get_running_loop().time() - 1
    if expire_source:
        source_limit.reschedule(past)
        outcomes = await asyncio.gather(a, b, return_exceptions=True)
        assert all(type(result) is TimeoutError for result in outcomes)
        assert shared.done() and not shared.cancelled()
        assert type(shared.exception()) is TimeoutError
        assert not cache and not pending and reads == 1
        print("source deadline: A/B TimeoutError; no cache; 1 read")
        # A new call after the failed shared task is a separate source read.
        release.set()
        recovered = await get_timed("retry")
        assert recovered == "Camera" and cache == {key: "Camera"}
        assert reads == 2 and not pending
        print("explicit retry after source deadline: Camera; 2 reads")
    else:
        waiter_limit.reschedule(past)
        result, = await asyncio.gather(a, return_exceptions=True)
        assert type(result) is TimeoutError, "waiter sees own deadline"
        assert pending.get(key) is shared and not shared.done(), "waiter timeout left source alive"
        assert not b.done() and not cache and reads == 1
        c = asyncio.create_task(get_timed("C"))
        arrived = await joined.get()
        assert arrived == "C"
        await waiter_limits.get()
        assert pending.get(key) is shared and reads == 1
        release.set()
        results = await asyncio.gather(b, c)
        assert results == ["Camera", "Camera"] and cache == {key: "Camera"}
        assert reads == 1 and not pending
        hit = await get_timed("hit")
        assert hit == "Camera" and reads == 1
        print("waiter deadline: A TimeoutError; B/C Camera; next hit; 1 read")


async def main():
    await experiment(shared=False)
    await experiment(shared=True)
    await experiment(shared=True, fail=True)
    await cancel_waiter(shielded=False)
    await cancel_waiter(shielded=True)
    await cancel_all_waiters(fail=False)
    await cancel_all_waiters(fail=True)
    await separate_keys()
    await timed_reads(expire_source=False)
    await timed_reads(expire_source=True)

async def bounded():
    await asyncio.wait_for(main(), timeout=5)

asyncio.run(bounded())</code></pre>
    </div>
    <details class="mt-3 -mx-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:mx-0 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف عدد قراءات المصدر والحالة بعد الفشل</summary>
      <pre dir="ltr" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="مخرجات دمج قراءة المخبأ المتوقعة">separate: 3 results, 3 source reads
next hit: no additional source read
shared: 3 results, 1 source reads
next hit: no additional source read
shared/failure: 3 errors, 1 source read, no cache
after recovery: source reads 2 cached Camera
next hit: no additional source read
direct: A and B canceled; C Camera; 2 source reads
next hit: no additional source read
shielded: A canceled; B and C Camera; 1 source read
next hit: no additional source read
all canceled/success: task filled cache; next hit; 1 read
all canceled/failure: observed error; no cached value; 1 read
explicit new call after failure: Camera; 2 reads total
mic finished first: 2 Mic, camera pending, 1 read per key
camera failed: 2 errors, mic cache intact
explicit camera retry: Camera; Mic hit; reads 2/1
waiter deadline: A TimeoutError; B/C Camera; next hit; 1 read
source deadline: A/B TimeoutError; no cache; 1 read
explicit retry after source deadline: Camera; 2 reads</pre>
      <p class="mt-2 leading-7">في الحالتين الناجحتين وصل نفس الاسم لكل طالب، لكن قراءة المصدر كانت 3 مقابل 1. عند فشل المهمة المشتركة تلقى الثلاثة خطأ من قراءة واحدة، ولم تبقَ قيمة أو مهمة فاشلة في المخبأ. بعد تعافي المصدر، طلب جديد صريح جلب القيمة؛ لم نكرر الطلبات السابقة آليًا. الإصابة التالية لم تضف قراءة.</p>
      <p class="mt-2 leading-7"><strong>إلغاء منتظر واحد:</strong> في التجربتين الإضافيتين A وB تنتظران نفس القراءة قبل أن نلغي A. مع await مباشر، ينتقل الإلغاء للمهمة المشتركة فيتأثر B أيضًا، ثم يبدأ C قراءة جديدة (قراءتان). مع <bdi dir="ltr"><code>asyncio.shield(task)</code></bdi>، تلغى A وحدها؛ B تبقى منتظرة، وC ينضم لنفس المهمة قبل إطلاق المصدر (قراءة واحدة). المهمة نفسها تنظّف مرجعها بعد الاكتمال؛ إذا حذف منتظر ملغى المرجع مبكرًا، فقد تبدأ قراءة أخرى رغم بقاء المهمة الأصلية. نفحص المرجع والنتائج وعدد القراءات، لا مجرد وجود القيمة.</p>
      <p class="mt-2 leading-7"><strong>إذا ألغى الجميع الانتظار:</strong> ألغينا A وB مع shield قبل إطلاق المصدر في تجربة جديدة، واخترنا سياسة استمرار القراءة العامة الثابتة حتى اكتمالها. عند النجاح تم ملء المخبأ رغم غياب المنتظرين؛ الطلب الجديد أصاب المخبأ. عند فشل المصدر لم تبقَ قيمة، وسجّل مراقب اكتمال المهمة الاستثناء حتى لو ما في منتظر يتلقاه. الطلب الجديد الصريح بعد التعافي أنشأ قراءة ثانية. لا تعني سياسة الاستمرار أنها مناسبة لكل مهمة؛ حدّد متى توقف عملًا لم يعد مطلوبًا، والمهلة والموارد وتغير المصدر. لم نفحص سياسة إلغاء المصدر عند آخر منتظر.</p>
      <p class="mt-2 leading-7"><strong>مفتاحان مستقلان:</strong> في العينة الجديدة A وC ينتظران camera، وB وD ينتظران mic. نثبت وجود مهمتين مختلفتين وقراءة واحدة لكل مفتاح. نطلق mic أولًا، فيرجع Mic للاثنين بينما camera لسه معلّقة. نفشل قراءة camera عمدًا، فيتلقى منتظراها الخطأ وتبقى Mic مخزّنة. طلب camera جديد صريح بعد التعافي يرجع Camera؛ قراءة mic التالية تصيب المخبأ. العدد 2 لقراءات camera و1 لـmic. مشاركة المهمة محصورة بالمفتاح نفسه، مش بمجرّد أنه في قراءة جارية.</p>
      <p class="mt-2 leading-7"><strong>مهلة الطالب غير مهلة المصدر:</strong> في تجربتين منفصلتين نستخدم <bdi dir="ltr"><code>asyncio.timeout(None)</code></bdi> ثم نفعّل المهلة بـ <bdi dir="ltr"><code>reschedule</code></bdi> بعد التأكد أن A وB تنتظران نفس المهمة وأن المصدر لم يرد. لو انتهت مهلة A وحدها، يصلها <code dir="ltr">TimeoutError</code> لكن المصدر المحمي بـ shield لا يزال يعمل؛ B تنتظر وC تنضم لنفس المرجع. عند السماح للمصدر بالرد يصل الاسم لـB وC ثم يصيب الطلب التالي المخبأ: قراءة واحدة. لو انتهت مهلة المصدر نفسه بدل A، ينتقل خطأ المصدر للمنتظرين A وB رغم shield، ولا تبقى قيمة أو مهمة في المخبأ؛ الطلب الجديد الصريح بعد زوال العائق يسترجع الاسم بقراءة ثانية. لذلك نفس اسم الخطأ لا يحدد وحده موضع المهلة أو هل بقيت المهمة. المهلة هنا تُفعّل عمدًا بعد حاجز، لا نقيس مدة تنفيذ أو نعدّها سياسة مهلة إنتاجية.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/REDIS_DECISION.md</code></bdi> سجّل عدد الطلبات وقراءات المصدر ونطاق المفتاح، وخطة فحص زمن الاستجابة والفشل تحت حمل ممثل. هذه مهام داخل حلقة أحداث واحدة، ولا تثبت تنسيقًا بين عمليات أو أجهزة، أو تحسّن زمن الاستجابة، أو Redis أو قاعدة بيانات حقيقية. اختبرنا إلغاء منتظر واحد ثم إلغاء الجميع مع سياسة استمرار المهمة؛ اختبرنا كذلك انتهاء مهلة منتظر منفرد مقابل مهلة المصدر، لكن لم نختبر سياسة إلغاء المهمة عند خروج آخر منتظر أو اختيار مدة الانتظار الفعلية أو عدد المنتظرين أو تغيير المصدر أثناء القراءة؛ صمّم هذه الحالات بشكل مستقل قبل استعمال النمط في مشروعك، ولا تدمج طلبات مختلفة الصلاحيات بمفتاح عام. <a href="#cache-late-refill-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مشكلة إعادة ملء قيمة قديمة بعد الإبطال</a>.</p>
    <!-- reader-example-return:cache-shared-miss-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="cache-confirmed-absence-proof">
    <h4 id="cache-confirmed-absence-proof" class="text-lg font-black">مختبر Cache: المفتاح غائب، ولا العنصر مش موجود، ولا المصدر تعطل؟</h4>
    <p class="mt-2 leading-7">قد تريد تخزين نتيجة «العنصر غير موجود» مؤقتًا لتقليل قراءات مصدر متكررة. هذا يسمى تخزين الغياب المؤكد (negative cache). لكنه يختلف عن فقدان مفتاح المخبأ وعن فشل قراءة المصدر، كما أن كمية صفر لعنصر موجود ليست غيابًا. في Redis، رجوع GET بلا قيمة يعني أن مفتاح Redis غير موجود؛ لا يحسم وحده وجود العنصر في قاعدة البيانات.</p>
    <p class="mt-2 leading-7">في نموذج كتالوج عام اصطناعي، نستخدم حالات موجود بكمية (قد تكون صفرًا)، غياب مؤكد بعد قراءة ناجحة، ومجهول عند فشل المصدر. نخزّن الغياب المؤكد 5 ثوانٍ والقيمة الموجودة 60 ثانية افتراضيًا، ولا نخزّن المجهول. نقارن أيضًا الحذف المؤكد مع وبدون إبطال قيمة موجودة؛ انتهاء الغياب لا يحميك من قيمة موجودة قديمة. هذه قرارات تدريبية وليست سياسة ملزمة لكل تطبيق. شغّل <bdi dir="ltr"><code>negative_cache_lab.py</code></bdi> بـ <code dir="ltr">python negative_cache_lab.py</code> (Python 3.11+ دون <code dir="ltr">-O</code>). قاموسان وساعة تدريب تمرّر كرقم، مع أخطاء قراءة وكتابة مصطنعة للمخبأ. لا Redis أو مصدر شبكة حقيقي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · negative_cache_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الغياب المؤكد في المخبأ">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

source = {"A": 0}
unavailable = set()
cache = {}
reads = []
cache_read_blocked = set()
cache_write_blocked = set()
cache_errors = []

FOUND = "found"
ABSENT = "not_found"
UNKNOWN = "unknown"

def from_source(key, now):
    reads.append((key, now))
    if key in unavailable:
        raise TimeoutError("synthetic source failure")
    if key in source:
        return FOUND, source[key]
    return ABSENT, None

def read_cache(key):
    if key in cache_read_blocked:
        raise TimeoutError("synthetic cache read failure")
    return cache.get(key)

def write_cache(key, value):
    if key in cache_write_blocked:
        raise TimeoutError("synthetic cache write failure")
    cache[key] = value

def lookup(key, now):
    try:
        entry = read_cache(key)
    except TimeoutError:
        cache_errors.append(("read", key, now))
        # Public read, with an explicit fallback policy in this fixture.
        # Do not turn failure into a cache miss or attempt a cache write.
        try:
            outcome = from_source(key, now)
        except TimeoutError:
            outcome = (UNKNOWN, None)
        return "bypass", *outcome
    if entry is not None:
        expires, outcome = entry
        if now &lt; expires:
            return "hit", *outcome
        del cache[key]
    try:
        outcome = from_source(key, now)
    except TimeoutError:
        # Absence is not established. Never cache this as not_found.
        return "source", UNKNOWN, None
    ttl = 5 if outcome[0] == ABSENT else 60
    try:
        write_cache(key, (now + ttl, outcome))
    except TimeoutError:
        cache_errors.append(("write", key, now))
        return "source-no-cache", *outcome
    return "source", *outcome

def committed_create(key, count, invalidate=True):
    # Source write is assumed committed in this deterministic fixture.
    source[key] = count
    if invalidate:
        cache.pop(key, None)

assert lookup("A", 0) == ("source", FOUND, 0)
assert lookup("A", 1) == ("hit", FOUND, 0)
assert cache["A"] == (60, (FOUND, 0))
print("A: valid zero, then positive-cache hit; expiry=60")

assert lookup("B", 2) == ("source", ABSENT, None)
assert cache["B"] == (7, (ABSENT, None))
committed_create("B", 3, invalidate=False)
assert lookup("B", 4) == ("hit", ABSENT, None)
assert lookup("B", 6) == ("hit", ABSENT, None)
assert cache["B"][0] == 7
assert lookup("B", 7) == ("source", FOUND, 3)
print("B: cached absence after create, expires at 7, then found 3")

assert lookup("C", 8) == ("source", ABSENT, None)
committed_create("C", 4)
assert "C" not in cache
assert lookup("C", 9) == ("source", FOUND, 4)
print("C: invalidate confirmed absence on create; found 4")

unavailable.add("D")
assert lookup("D", 10) == ("source", UNKNOWN, None)
assert "D" not in cache
unavailable.remove("D")
source["D"] = 2
assert lookup("D", 11) == ("source", FOUND, 2)
print("D: source failure unknown, never cached; recovery found 2")

assert lookup("E", 12) == ("source", ABSENT, None)
unavailable.add("E")
assert lookup("E", 17) == ("source", UNKNOWN, None)
assert "E" not in cache
unavailable.remove("E")
source["E"] = 5
assert lookup("E", 18) == ("source", FOUND, 5)
print("E: expired absence + source failure is unknown; recovery found 5")
# A confirmed deletion is the mirror of a confirmed creation.
def committed_delete(key, invalidate=True):
    del source[key]
    if invalidate:
        cache.pop(key, None)  # Invalidate only the affected key.

source["F"] = 7
observed = lookup("F", 19)
assert observed == ("source", FOUND, 7)
assert cache["F"] == (79, (FOUND, 7))
committed_delete("F", invalidate=False)
assert "F" not in source
observed = lookup("F", 21)
assert observed == ("hit", FOUND, 7)
assert cache["F"][0] == 79
observed = lookup("F", 79)
assert observed == ("source", ABSENT, None)
assert cache["F"] == (84, (ABSENT, None))
print("F: deleted but cached found 7 until 79; then confirmed absence")

source["G"] = 9
observed = lookup("G", 80)
assert observed == ("source", FOUND, 9)
unrelated = cache["F"]
committed_delete("G")
assert "G" not in source and "G" not in cache
assert cache["F"] == unrelated
observed = lookup("G", 81)
assert observed == ("source", ABSENT, None)
assert cache["G"] == (86, (ABSENT, None))
print("G: invalidate on committed delete; source confirms absence, F untouched")

# Independent examples with deliberately empty cache keys H/I/J.
source["H"] = 6
cache_read_blocked.add("H")
observed = lookup("H", 90)
assert observed == ("bypass", FOUND, 6)
assert "H" not in cache
cache_read_blocked.remove("H")
observed = lookup("H", 91)
assert observed == ("source", FOUND, 6)
observed = lookup("H", 92)
assert observed == ("hit", FOUND, 6)
assert cache["H"] == (151, (FOUND, 6))
print("H: cache read failure bypasses; source found 6; recovered cache hit")

cache_write_blocked.add("I")
observed = lookup("I", 93)
assert observed == ("source-no-cache", ABSENT, None)
assert "I" not in cache
source["I"] = 8
cache_write_blocked.remove("I")
observed = lookup("I", 94)
assert observed == ("source", FOUND, 8)
observed = lookup("I", 95)
assert observed == ("hit", FOUND, 8)
assert cache["I"] == (154, (FOUND, 8))
print("I: source confirmed absence; cache write failed; next read found 8")

cache_read_blocked.add("J")
unavailable.add("J")
observed = lookup("J", 96)
assert observed == ("bypass", UNKNOWN, None)
assert "J" not in cache
unavailable.remove("J")
observed = lookup("J", 97)
assert observed == ("bypass", ABSENT, None)
assert "J" not in cache
cache_read_blocked.remove("J")
observed = lookup("J", 98)
assert observed == ("source", ABSENT, None)
observed = lookup("J", 99)
assert observed == ("hit", ABSENT, None)
assert cache["J"] == (103, (ABSENT, None))
assert cache_errors == [
    ("read","H",90), ("write","I",93), ("read","J",96), ("read","J",97)
]
print("J: both fail unknown; source recovers absent; cache recovers then hit")

assert reads == [
    ("A", 0), ("B", 2), ("B", 7), ("C", 8), ("C", 9),
    ("D", 10), ("D", 11), ("E", 12), ("E", 17), ("E", 18),
    ("F", 19), ("F", 79), ("G", 80), ("G", 81),
    ("H", 90), ("H", 91), ("I", 93), ("I", 94),
    ("J", 96), ("J", 97), ("J", 98),
]
print("exact source reads=21; cache errors=4; hits do not extend TTL")
print("Simulated clock and source only; Redis, real DB and latency NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الحالات وقراءات المصدر الفعلية في النموذج</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>A:</strong> الكمية 0 قيمة موجودة. إعادة القراءة hit بقيمة 0، لا not_found. نهاية صلاحية القيمة 60 ولا تمددها الإصابة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>B:</strong> عند الثانية 2 أكد المصدر الغياب. أُنشئ B بكمية 3 دون إبطال متعمد؛ في 4 و6 نرى الغياب القديم، وفي 7 تنتهي الصلاحية ويظهر 3. العقد الذي يحتاج ظهور السجل فور إنشائه لا يقبل هذه النافذة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>C:</strong> الغياب المؤكد مخزّن عند 8، وبعد الإنشاء المؤكد والإبطال نقرأ 4 عند 9؛ لا ننتظر انتهاء مدة الغياب.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>D وE:</strong> فشل D عند 10 يعني مجهولًا بلا cache، ونجاح القراءة 11 يعيد 2. وعند انتهاء غياب E في 17 مع فشل المصدر، لا نعيد الغياب المنتهي؛ مجهول ثم موجود بكمية 5 عند 18.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>F:</strong> المصدر أعاد كمية 7 عند 19 ثم حُذف السجل (حذف مؤكد في العينة) بدون إبطال. عند 21 ترجع القيمة 7 من المخبأ رغم غياب السجل عن المصدر. عند 79 تنتهي القيمة ويؤكد المصدر الغياب، فيُخزّن الغياب حتى 84.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>G:</strong> القيمة 9 خُزّنت عند 80؛ بعد الحذف المؤكد وإبطال مفتاح G فقط نقرأ الغياب من المصدر عند 81، ونثبت أن مخبأ F لم يتغير. الإبطال نفسه ليس دليل حذف؛ القراءة المستقلة هنا تثبت الغياب. لا تُبطل بناءً على افتراض نجاح كتابة مجهولة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>H:</strong> في هذا الكتالوج العام اخترنا صراحة تجاوز المخبأ إذا تعذرت قراءته. عند 90 نقرأ 6 من المصدر بلا كتابة إلى المخبأ (<code dir="ltr">bypass</code>)؛ عند 91 يعود المخبأ ونخزّن القراءة الجديدة، وفي 92 hit. تجاوز المخبأ ليس hit ولا غيابًا.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>I:</strong> المصدر يؤكد الغياب عند 93 لكن كتابة المفتاح تفشل (<code dir="ltr">source-no-cache</code>). الغياب لا يزال نتيجة قراءة ناجحة في ذلك الوقت، لكن لا ندّعي أنه مخزّن. بعد إنشاء I في العينة وتعافي الكتابة، قراءة 94 تعيد 8 ثم hit عند 95.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>J:</strong> فشل المخبأ والمصدر عند 96 يعني مجهولًا. في 97 يعود المصدر ويؤكد الغياب مع استمرار فشل المخبأ، ولا نخزّنه. في 98 يعمل الاثنان ونخزّن الغياب حتى 103، وفي 99 hit. الأربعة أخطاء في سجل المخبأ منفصلة عن 21 قراءة مصدر ناجحة أو فاشلة.</li>
      </ol>
      <p class="mt-3 leading-7">نفحص القيم والحالات ومواعيد الصلاحية وسجل 21 قراءة للمصدر وأربعة أخطاء مخبأ مصطنعة؛ عددها ليس زمن أداء. لا نعطي المصدر الفاشل مهلة غياب اصطناعية ولا نمددها عند hit.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/REDIS_DECISION.md</code></bdi> وثّق معنى missing cache key مقابل غياب موثوق ومجهولًا، وكيف تميّز الصفر، وتمثيل نتيجة الغياب وTTL والإبطال بعد كتابة مؤكدة أو حد عدم الحداثة المقبول. لا تخزّن 401/403 أو 404 الذي يخفي الصلاحيات كمعلومة عامة عن وجود المورد، ولا تستخدم النموذج لضمان قرار حجز أو صلاحيات. تجاوز المخبأ هنا قرار لقراءة عامة بمفاتيح تدريبية تبدأ بلا قيم قديمة. لا نعمّمه على جميع الأنظمة: راجع حدود حمل المصدر والمهلة وسياق الصلاحية وماذا تفعل عند تعافي مخبأ فيه قيم قديمة. فشل كتابة القيمة في النموذج محدد وقاطع، وليس ردًا مفقودًا بعملية قد تكون نجحت. هذه محاكاة متسلسلة بوقت اصطناعي، لا فحص Redis أو فشل شبكة حقيقي أو DB أو تزامن أو زمن أو نشر. راجع <a href="https://redis.io/docs/latest/commands/get/" class="underline">Redis GET</a> و<a href="https://redis.io/docs/latest/develop/use-cases/cache-aside/" class="underline">cache-aside</a>، واختبر <a href="#cache-late-refill-proof" class="inline-flex min-h-[44px] items-center underline">التداخل مع الإبطال وإعادة الملء المتأخر</a> بشكل منفصل. إن لم تُشغّل Redis الحقيقي سجل «لم يُنفّذ».</p>
    <!-- reader-example-return:cache-confirmed-absence-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="cache-filter-key-proof">
    <h4 id="cache-filter-key-proof" class="text-lg font-black">مختبر: نفس رابط القائمة، لكن الفلتر مختلف</h4>
    <p class="mt-2 leading-7">نفترض قائمة معدات عامة ببيانات اصطناعية ثابتة: الفلتر <bdi dir="ltr"><code>available</code></bdi> يرجع <bdi dir="ltr">E-1, E-3</bdi>، والفلتر <bdi dir="ltr"><code>reserved</code></bdi> يرجع <bdi dir="ltr">E-2</bdi>. نفس المسار مش بالضرورة نفس النتيجة، حتى لو ما تغيّر المستخدم ولا البيانات ولا انتهت الصلاحية.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> إذا خزّنّا قائمة المتاح بمفتاح المسار وحده، ماذا ترجع قراءة المحجوز؟ هل انخفاض عدد قراءات المصدر من اثنتين إلى واحدة يعتبر تحسّنًا إذا تغيّرت النتيجة؟</p>
    <p class="mt-2 leading-7">الجزء الثاني يثبت عقدًا تدريبيًا محددًا: غياب <bdi dir="ltr">status</bdi> يعني <bdi dir="ltr">available</bdi> وغياب <bdi dir="ltr">sort</bdi> يعني <bdi dir="ltr">asc</bdi>. ترتيب اسمي الحقلين في الطلب غير مؤثر، لكن ترتيب معرّفات الرد مهم؛ <bdi dir="ltr">desc</bdi> يعكس ترتيب المتاح. تمثّل العينة معاملات مفكّكة أصلًا كأزواج مرتبة، لا محلل HTTP. ارفض الاسم المجهول والتكرار والقيمة غير المسموحة قبل البحث في المخبأ، حتى لو كانت نتيجة الطلب الصحيح موجودة.</p>
    <p class="mt-2 leading-7">انسخ المثال إلى ملف جديد <bdi dir="ltr"><code>cache_filter_key_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python cache_filter_key_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>). القواميس في الذاكرة، ولا اتصال أو بيانات فعلية. الجزء الثالث قائمة ثابتة مستقلة من أربعة معرّفات مرتبة، مع رقم صفحة وحجم صفحة متحقق منهما مسبقًا حسب عقد تدريبي يبدأ من 1. هذا ليس محلل طلب أو عقد مؤشر. هذا مثال قابل للنسخ، مش ملف تنزيل مستقلًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · cache_filter_key_lab.py · response variants</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مفتاح الفلتر">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

source = {"available": ("E-1", "E-3"), "reserved": ("E-2",)}
requests = ("available", "reserved", "available")
expected = [source[status] for status in requests]

def trial(key_for):
    cache = {}
    reads, results = 0, []
    for status in requests:
        key = key_for(status)
        if key not in cache:
            reads += 1
            cache[key] = source[status]
        results.append(cache[key])
    return results, reads

path_only = trial(lambda status: "/equipment")
with_status = trial(lambda status: ("/equipment", status))

assert path_only == ([source["available"]] * 3, 1)
assert path_only[0] != expected
assert with_status == (expected, 2)
print("path-only:", path_only)
print("with-status:", with_status)

# Second contract: omitted status=available, omitted sort=asc.
# The order of parameter names does not matter, but result order does.
query_samples = (
    (),
    (("status", "available"), ("sort", "asc")),
    (("sort", "asc"), ("status", "available")),
    (("status", "available"), ("sort", "desc")),
    (("status", "reserved"), ("sort", "asc")),
    (("status", "available"), ("sort", "desc")),
    (("status", "available"), ("status", "reserved")),
    (("statuz", "available"),),
    (("sort", "sideways"),),
)

def validate_query(pairs):
    fields = {}
    for name, value in pairs:
        if name not in ("status", "sort"):
            return "unknown-field", None
        if name in fields:
            return "repeated-field", None
        fields[name] = value
    status = fields.get("status", "available")
    order = fields.get("sort", "asc")
    if status not in source or order not in ("asc", "desc"):
        return "invalid-value", None
    return "ok", (status, order)

def trial_queries(key_for):
    cache = {}
    reads, results, read_counts = 0, [], []
    for pairs in query_samples:
        outcome, effective = validate_query(pairs)
        if outcome != "ok":
            results.append((outcome, None))
            read_counts.append(reads)
            continue
        key = key_for(pairs, effective)
        status, order = effective
        if key not in cache:
            reads += 1
            rows = source[status]
            cache[key] = tuple(sorted(rows, reverse=order == "desc"))
        results.append(("ok", cache[key]))
        read_counts.append(reads)
    return results, read_counts, len(cache)

raw = trial_queries(lambda pairs, effective: ("/equipment", pairs))
status_only = trial_queries(lambda pairs, effective: ("/equipment", effective[0]))
normalized = trial_queries(lambda pairs, effective: ("/equipment", effective))

ascending = ("ok", ("E-1", "E-3"))
descending = ("ok", ("E-3", "E-1"))
reserved = ("ok", ("E-2",))
errors = [("repeated-field", None), ("unknown-field", None), ("invalid-value", None)]
expected_queries = [ascending] * 3 + [descending, reserved, descending] + errors

assert raw == (expected_queries, [1, 2, 3, 4, 5, 5, 5, 5, 5], 5)
assert status_only == ([ascending] * 4 + [reserved, ascending] + errors,
                       [1, 1, 1, 1, 2, 2, 2, 2, 2], 2)
assert normalized == (expected_queries, [1, 1, 1, 2, 3, 3, 3, 3, 3], 3)
print("raw query: valid results, 5 reads, 5 keys")
print("status only: desc returned", status_only[0][3][1], "instead of", descending[1])
print("effective query:", normalized[0][:6], "3 reads, 3 keys")
print("invalid:", normalized[0][6:], "no additional reads or keys")
# Third contract: same verified filter/sort, fixed data, one-based pages.
# Page and size are already validated fixture integers, not parsed HTTP input.
ordered = ("E-1", "E-3", "E-4", "E-5")
page_requests = ((1, 2), (2, 2), (2, 1), (2, 2), (3, 2), (3, 2))
expected_pages = [
    ("E-1", "E-3"), ("E-4", "E-5"), ("E-3",),
    ("E-4", "E-5"), (), (),
]

def trial_pages(key_for):
    cache = {}
    results, reads_at = [], []
    reads = 0
    for page, size in page_requests:
        key = key_for(page, size)
        if key not in cache:
            reads += 1
            start = (page - 1) * size
            cache[key] = ordered[start:start + size]
        results.append(cache[key])
        reads_at.append(reads)
    return results, reads_at, len(cache)

# All three keys already contain the same path, filter and sort.
no_page = trial_pages(lambda page, size: ("/equipment", "available", "asc", size))
no_size = trial_pages(lambda page, size: ("/equipment", "available", "asc", page))
complete = trial_pages(lambda page, size: ("/equipment", "available", "asc", page, size))
assert no_page == ([ordered[:2], ordered[:2], ("E-3",), ordered[:2], ordered[:2], ordered[:2]],
                   [1, 1, 2, 2, 2, 2], 2), "missing page"
assert no_size == ([ordered[:2], ordered[2:], ordered[2:], ordered[2:], (), ()],
                   [1, 2, 2, 2, 3, 3], 3), "missing size"
assert complete == (expected_pages, [1, 2, 3, 3, 4, 4], 4), "page identity and empty hit"
print("no page: page 2 size 2 returned", no_page[0][1], "instead of", expected_pages[1])
print("no size: page 2 size 1 returned", no_size[0][2], "instead of", expected_pages[2])
print("complete pages:", complete[0], "4 reads, 4 keys; empty hit")

print("Redis, DB, authorization and latency NOT RUN")</code></pre>
    </div>
    <details class="my-3 rounded-lg border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">شوف تفسير النتيجة</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li>مفتاح المسار فقط: قراءة مصدر واحدة، لكن طلب المحجوز أعاد <bdi dir="ltr">E-1, E-3</bdi> بدل <bdi dir="ltr">E-2</bdi>. هذه نتيجة غير صحيحة، لا نجاح للأداء.</li>
        <li>مفتاح المسار والفلتر: قراءتان للمصدر، وكل مجموعة معرّفات تطابق المتوقع. الطلب الثالث يعيد استخدام نتيجة المتاح.</li>
        <li>المفتاح الذي يستخدم أزواج الطلب الخام يحافظ على ترتيب الرد الصحيح لكنه يستهلك 5 قراءات و5 مفاتيح؛ الطلب الافتراضي والصريح والمعكوس في ترتيب الاسمين متكافئة حسب هذا العقد.</li>
        <li>حذف الفرز يوصلنا إلى قراءتين فقط لكن طلب <bdi dir="ltr">desc</bdi> يعيد <bdi dir="ltr">E-1, E-3</bdi> بدل <bdi dir="ltr">E-3, E-1</bdi>. تساوي مجموعة المعرّفات لا يثبت صحة ترتيب القائمة.</li>
        <li>مفتاح القيم الفعلية بعد التحقق يعطي النتائج المرتبة الصحيحة بثلاث قراءات وثلاثة مفاتيح. الطلبات الثلاثة غير الصالحة تُرفض ولا تضيف قراءة مصدر أو مفتاحًا؛ لا نحوّل حقلاً مجهولًا أو مكررًا إلى افتراضي صالح.</li>
        <li>في الجزء الثالث، حتى مع نفس الفلتر والفرز، حذف رقم الصفحة يجعل طلب الصفحة 2 بحجم 2 يعيد معرّفات الصفحة 1. حذف الحجم يجعل الصفحة 2 بحجم 1 تعيد E-4 وE-5 بدل E-3. المفتاح الكامل يعطي أربع قراءات وأربعة مفاتيح مع القيم الصحيحة؛ الصفحة 3 بحجم 2 فارغة، واستخدامها مرة ثانية hit بلا قراءة إضافية. الصفحات هنا من قائمة ثابتة، لا تثبت اتساق الصفحات مع تغيّر البيانات.</li>
        <li>في مشروعك، ضمّن في المفتاح كل عامل يغيّر الرد، مثل الفلتر والفرز والصفحة أو اللغة عند تأثيرها. وحّد القيم المتكافئة فقط حسب العقد، ولا تضع أسرارًا في المفاتيح. لو كان ترتيب قيم فلتر متعدد مؤثرًا، لا تفرزها تلقائيًا.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/REDIS_DECISION.md</code></bdi> حدّد طلبين يختلفان بفلتر واحد، وطلبات متكافئة حسب القيم الافتراضية، وطلب فرز مختلفًا وطلبًا غير صالح. إذا كانت القائمة مقسّمة، افصل رقم الصفحة وحجمها ومحتواها، وافحص إعادة قراءة صفحة فارغة. سجّل معرّفات النتائج بترتيبها المتوقع والمرصود مع مخبأ بارد ودافئ، وعدد قراءات المصدر والمفاتيح. إذا ما شغّلت النظام الفعلي اكتب «لم يُنفّذ». العدّ هنا لا يقيس الزمن ولا يثبت Redis أو قاعدة أو تزامنًا حقيقيًا. فصل الفلاتر لا يضمن عزل المستخدمين أو صلاحياتهم: <a href="/learn/auth-permissions#auth-cache-scope-proof" class="inline-flex min-h-[44px] items-center font-bold underline">جرّب مثال المخبأ عند تغيّر صلاحية المستخدم</a> بشكل منفصل.</p>
    <!-- reader-example-return:cache-filter-key-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="cache-schema-version-proof">
    <h4 id="cache-schema-version-proof" class="text-lg font-black">مختبر Cache: شو بصير للمخبأ القديم لما يتغيّر عقد الرد؟</h4>
    <p class="mt-2 leading-7">في كتالوج عام تدريبي، كانت نسخة الرد الأولى تستخدم <bdi dir="ltr">stock</bdi> ثم تغيّر العقد إلى <bdi dir="ltr">availableQuantity</bdi> في النسخة الثانية. المخزون في المصدر نفسه 3. مفتاح قديم لم تنتهِ صلاحيته يحمل stock=3، لكن النسخة الجديدة لو قرأت الحقل الغائب وأعطته صفرًا، رح تعرض قيمة خاطئة. TTL لم يحل مشكلة توافق العقد.</p>
    <p class="mt-2 leading-7">نستخدم في هذا المثال اسم مساحة للمفتاح يتضمن إصدار شكل الرد، وفحصًا مستقلًا للقيمة بعد القراءة، حتى لو وصلت بيانات قديمة إلى اسم المفتاح الجديد بالخطأ. لا نغيّر مصدر الكتابة ولا نمسح مفاتيح عامة. انسخ <bdi dir="ltr"><code>cache_schema_version_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python cache_schema_version_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). قاموسان وقيم تدريبية محلية مفترضة غير منتهية الصلاحية. عقد هذا المثال يطلب نص JSON واحدًا بأسماء حقول غير مكررة، وإصدارًا وكمية من نوع عدد صحيح (الكمية غير سالبة)، وهوية مطابقة. إذا أعاد عميل Redis في مشروعك bytes، حدّد فك الترميز قبل هذا الفحص؛ لا نختبر Redis أو نشرًا حقيقيًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · cache_schema_version_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر توافق إصدار المخبأ">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json

def key(version, item_id):
    return ("public-catalog", version, item_id)

# All entries are assumed unexpired in this fixture.
source = {"A": 3, "B": 4, "C": 5, "D": 6, "E": 7, "F": 0, "G": 8,
          "H": 9, "I": 10, "J": 11, "K": 12, "L": 13, "M": 0, "N": 0}
unavailable = {"G"}
reads = []
cache = {
    key(1, "A"): '{"schema":1,"id":"A","stock":3}',
    key(2, "B"): '{"schema":1,"id":"B","availableQuantity":4}',
    key(2, "C"): '{"schema":2,"id":"wrong","availableQuantity":50}',
    key(2, "D"): '{"schema":2,',
    key(2, "E"): '{"schema":2,"id":"E","availableQuantity":true}',
    key(2, "F"): '{"schema":2,"id":"F","availableQuantity":0}',
    key(1, "G"): '{"schema":1,"id":"G","stock":8}',
    key(2, "G"): '{"schema":2,"id":"G","availableQuantity":"8"}',
    key(2, "H"): '{"schema":2,"id":"H","availableQuantity":99,"availableQuantity":9}',
    key(2, "I"): '{"schema":1,"schema":2,"id":"I","availableQuantity":10}',
    key(2, "J"): '{"schema":2,"id":"wrong","id":"J","availableQuantity":11}',
    key(2, "K"): '{"schema":2.0,"id":"K","availableQuantity":12}',
    key(2, "L"): {"schema":2,"id":"L","availableQuantity":13},
    key(2, "M"): '{"schema":2,"id":"M","availableQuantity":-1}',
    key(2, "N"): '{"schema":2,"id":"N","availableQuantity":0,"availableQuantity":0}',
}

def unique_fields(pairs):
    row = {}
    for name, value in pairs:
        if name in row:
            raise ValueError("duplicate JSON field")
        row[name] = value
    return row

def decode(raw, item_id):
    if type(raw) is not str:
        return None
    try:
        row = json.loads(raw, object_pairs_hook=unique_fields)
    except ValueError:
        return None
    if not isinstance(row, dict):
        return None
    if set(row) != {"schema", "id", "availableQuantity"}:
        return None
    if (type(row["schema"]) is not int or row["schema"] != 2 or
            row["id"] != item_id):
        return None
    quantity = row["availableQuantity"]
    if type(quantity) is not int or quantity &lt; 0:
        return None
    return quantity

def read_v2(item_id):
    current_key = key(2, item_id)
    if current_key in cache:
        quantity = decode(cache[current_key], item_id)
        if quantity is not None:
            return "HIT", quantity
    reads.append(item_id)
    if item_id in unavailable:
        return "UNKNOWN", None
    # The source is a fixture with already validated values.
    quantity = source[item_id]
    cache[current_key] = json.dumps({
        "schema": 2, "id": item_id, "availableQuantity": quantity,
    })
    return "SOURCE", quantity

old_a = cache[key(1, "A")]
assert json.loads(old_a).get("availableQuantity", 0) == 0
assert read_v2("A") == ("SOURCE", 3), "versioned key"
assert cache[key(1, "A")] == old_a, "preserve old namespace"
# Model one old process writing its own cached representation.
cache[key(1, "A")] = '{"schema":1,"id":"A","stock":99}'
assert read_v2("A") == ("HIT", 3), "old writer isolated"
print("A: v2 reads 3, then hit 3; v1 still separate")

for item_id, expected in [("B",4),("C",5),("D",6),("E",7)]:
    assert read_v2(item_id) == ("SOURCE", expected), item_id + " invalid"
    assert read_v2(item_id) == ("HIT", expected), item_id + " repaired"
    print(item_id + ": incompatible value -&gt; source -&gt; hit " + str(expected))

assert read_v2("F") == ("HIT", 0), "valid zero"
bad_g = cache[key(2, "G")]
assert read_v2("G") == ("UNKNOWN", None), "unavailable source"
assert cache[key(2, "G")] == bad_g, "no fabricated replacement"
unavailable.remove("G")
assert read_v2("G") == ("SOURCE", 8), "source recovery"
assert read_v2("G") == ("HIT", 8)
print("F: hit zero; G: unknown, then source 8 and hit 8")

# Duplicate fields must be rejected before the decoder collapses them.
# H and N would otherwise appear correct after keeping the last field.
for item_id in ("H","I","J","K","L","M","N"):
    expected = source[item_id]
    assert read_v2(item_id) == ("SOURCE", expected), item_id + " invalid"
    assert read_v2(item_id) == ("HIT", expected), item_id + " repaired"
    print(item_id + ": invalid shape -&gt; source -&gt; hit " + str(expected))

assert reads == ["A","B","C","D","E","G","G",
                 "H","I","J","K","L","M","N"], "exact source reads"
print("source reads=14; no production cache cleared")
print("Local cache and source fixtures only; Redis, DB and rollout NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين صلاحية الوقت وتوافق شكل الرد</summary>
      <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
        <li>A: النسخة الجديدة تتجنب مفتاح v1 وتقرأ 3 من المصدر؛ كتابة قديمة مستقلة في مساحة v1 لا تغيّر نتيجة v2. المفتاح القديم يبقى دون مسح.</li>
        <li>B وC وD وE: رغم وجود مفاتيح v2، لا نستخدم قيمة إصدار خاطئ أو هوية مختلفة أو JSON تالفًا أو boolean بدل العدد. نقرأ المصدر ونملأ المفتاح المحدد بقيمة صحيحة؛ نختبر القراءة التالية.</li>
        <li>F: كمية صفر صحيحة في v2 هي إصابة صالحة. G: القيمة غير متوافقة والمصدر متعطل، فنرجع مجهولًا لا صفرًا ولا القيمة القديمة. بعد عودة مصدر التدريب نقرأ 8 ثم نعيد استخدام القيمة.</li>
        <li>H وI وJ وN: تكرار اسم حقل في JSON يجعل القيمة ملتبسة في عقد التدريب حتى لو آخر قيمة تطابق المتوقع أو تكرّر نفس الصفر. فحص مفاتيح القاموس بعد التحويل العادي قد لا يكتشف التكرار؛ نرفضه أثناء قراءة أزواج الحقول بدل قبول آخر قيمة بصمت.</li>
        <li>K وL وM: الإصدار 2.0 ليس العدد الصحيح 2 وفق العقد الصارم هنا، والقيمة غير النصية لا تُفسّر كأنها JSON، والكمية السالبة مرفوضة. نعود للمصدر الموثوق ثم نُعيد فحص hit؛ الصفر الصحيح من المصدر في M وN لا يتحوّل إلى غياب.</li>
      </ol>
      <p class="mt-2 leading-7">هذا اختبار 14 قراءة مصدر متسلسلة، مش اختبار تزامن أو أداء. تغيير إصدار الشكل ليس بديلًا عن سياسة TTL والإبطال عند تغيّر البيانات تحت نفس العقد. عملية نشر مختلطة النسخ قد تحتاج توافقًا للخلف ومراجعة المصدر المشترك وسياسة تنظيف تدريجية محددة؛ لا نمسح Redis بالكامل لمعالجة تغيير عقد.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> استخدم المفتاح العام للنسخ، أو احذف فحص إصدار الجسم أو هوية المورد أو قبول العدد فقط، أو رجّع صفرًا عند تعطل المصدر. افحص الحالات والقيم وعدد قراءات المصدر بدل الاعتماد على hit وحدها.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> وثّق في <bdi dir="ltr"><code>docs/REDIS_DECISION.md</code></bdi> نسخ شكل الرد والمفاتيح، سياسة رفض البيانات غير المتوافقة، حدود الفشل وقرارات التوافق والإبطال. اختبر النشر التدريجي وقواعد الصلاحيات والبيانات الفعلية بشكل مستقل. لم يُنفّذ Redis أو قاعدة أو نشر أو تزامن أو اختبار زمن فعلي.</p>
    <a href="#cache-filter-key-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع عوامل الرد في مفتاح المخبأ</a>
    <!-- reader-example-return:cache-schema-version-proof -->
  </section>

  <div class="content-block mt-8">
    <h3>إن اخترت مهمة خلفية: وثّق سلوك التسليم</h3>
    <p>حدّد ما يجب أن يحدث داخل طلب المستخدم وما يمكن تأجيله، ومعرّف المهمة وحالاتها، وسياسة إعادة المحاولة، والتعامل مع التكرار (idempotency)، ومراقبة الأعمال العالقة والفشل. لا تعرض للمستخدم نجاح إرسال أو تنفيذ قبل أن يضمن عقد المنتج معنى «تم القبول» و«اكتمل التنفيذ». لا تضع العمل المطلوب لصحة المعاملة بعد الاستجابة لمجرد تقصير زمنها.</p>
  </div>

  <div class="content-block mt-8">
    <h3>سجل قرارًا قابلًا للمراجعة</h3>
    <p>اكتب <code>docs/REDIS_DECISION.md</code> في كلا المسارين. عند التجاوز، سجّل المتطلب والقياس والسبب، ومتى ستعيد النظر. عند الاعتماد، أضف مبرر اختيار التخزين المؤقت أو المهام ومخطط تدفق البيانات وسياسة TTL والإبطال أو إعادة المحاولة، وحدود الفشل، وأوامر التحقق، والنتيجة قبل Redis وبعده. Redis إضافة اختيارية لخادم مشروع الطالب؛ لا يُنشأ Redis للموقع التعليمي.</p>
    <div class="code-container my-6" dir="ltr">
      <div class="code-header"><span class="code-lang">قالب قرار قابل للنسخ · Markdown</span><button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ القالب';},2000);})" aria-label="نسخ قالب قرار Redis">نسخ القالب</button></div>
      <pre class="code-content"><code># Redis decision

Status: Not needed | Trial | Adopted
Requirement or measured symptom:
Evidence and baseline:
Chosen pattern: cache-aside | background task | none
Source of truth and failure behavior:
Expiry, invalidation, or retry policy:
Key scope and response variants (if cache):
Expected vs observed result IDs (if cache):
Verification result:
Revisit when:</code></pre>
    </div>
  </div>

  <div class="content-block mt-8">
    <h3>مراجع رسمية</h3>
    <ul class="list-disc list-inside space-y-2 leading-7">
      <li><a href="https://redis.io/docs/latest/develop/use-cases/cache-aside/" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">Redis: Cache-aside pattern</a> — نمط القراءة من المصدر وإدارة المخبأ.</li>
      <li><a href="https://redis.io/docs/latest/develop/data-types/strings/" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">Redis: Strings and expiration</a> — تخزين القيمة ومدة صلاحيتها.</li>
      <li><a href="https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/benchmarks/" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">Redis: Benchmarking</a> — قياس الأداء ضمن سياق التشغيل.</li>
      <li><a href="https://docs.celeryq.dev/en/stable/getting-started/introduction.html" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">Celery: Introduction</a> — مفهوم طابور المهام والعامل الذي ينفذها.</li>
    </ul>
  </div>
</section>
`;

export const topic49QaHtml = `
<section id="topic-49-qa" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 49 · مراجعة المنتج المتكامل</span>
    <span class="step-pill">سجّل ما فُحص فعلًا</span>
  </div>
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">QA: مراجعة متكاملة قبل التسليم</h2>
      <div class="step-subtitle">قارن التطبيق بالمتطلبات والتصميم، وافحص الرحلات والتجاوب والوصول والتكامل</div>
    </div>
  </div>

  <div class="callout warning my-6">
    <div class="callout-header"><span class="callout-icon">🧾</span><span>النتيجة يجب أن تعكس دليلًا منفذًا</span></div>
    <p class="leading-7"><strong>Passed</strong> يعني أن الحالة نُفذت على بيئة موصوفة واجتازت معيارها. <strong>Failed</strong> يعني أن فحصًا منفذًا كشف عيبًا موثقًا. <strong>Not Run</strong> يعني أن الحالة لم تُنفذ أو لم تتوفر بيئتها، مع تسجيل السبب والأثر. لا تحول عدم الفحص إلى نجاح لمجرد أن البناء اكتمل أو الواجهة بدت صحيحة.</p>
  </div>

  ${renderQaEvidenceChoice()}

  <section aria-labelledby="qa-filtered-test-evidence" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="qa-filtered-test-evidence" class="text-lg font-black">مثال: ١٢ اختبار نجحوا، بس الحالة المطلوبة ما انشغّلت</h4>
    <p class="mt-2 text-sm leading-7">مثال توضيحي من BorrowHub، مش نتيجة تشغيل. قبل التسليم بدك تتأكد من حالة <code dir="ltr">QA-07</code>: طلب استعارة بلا جلسة لازم يُرفض. نتيجة التشغيل خضراء، لكن أمر الفحص اختار اختبارات مكونات الواجهة فقط.</p>
    <dl class="mt-3 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">تقرير التشغيل</dt><dd class="mt-1 text-sm leading-7"><bdi dir="ltr">12 passed</bdi> لاختبارات مكونات الواجهة التي شُغّلت.</dd></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">معرّف الحالة في سجل التشغيل</dt><dd class="mt-1 text-sm leading-7"><bdi dir="ltr">QA-07</bdi> مش بالقائمة: فلتر التشغيل استبعد حالات المتصفح.</dd></div>
    </dl>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">شو نكتب أمام QA-07 في تقرير التسليم؟</summary>
      <p class="mt-1">سجّل <bdi dir="ltr">QA-07: Not Run</bdi> مع السبب: «التشغيل اقتصر على اختبارات المكونات». احتفظ بنجاح الـ١٢ في طبقتهم؛ لا تكتب <bdi dir="ltr">Failed</bdi> للحالة التي لم تتحقق منها.</p>
      <p class="mt-1">شغّل الحالة المحددة على بيئة الاختبار المناسبة، وتأكد أن معرّفها موجود بين النتائج المنفّذة، ثم سجّل دليلها. لو كانت موجودة لكن حالتها <bdi dir="ltr">Skipped</bdi>، ابقها <bdi dir="ltr">Not Run</bdi> إلى أن تُنفّذ وسجّل سبب التخطي.</p>
    </details>
    ${qaEvidenceChoiceReturn('qa-filtered-test-evidence')}
  </section>

  <div class="content-block">
    <h3>1. اربط الفحص بمتطلب ومعيار قبول</h3>
    <p>خذ معرّفات المتطلبات وسيناريوهات النجاح والرفض من PRD وSRS، وغطِّ الأدوار والحالات الحدية ومراحل التحميل والفراغ والخطأ. أضف لكل حالة طريقة تنفيذ ونتيجة متوقعة ودليلًا (رابط سجل أو لقطة أو أمر ونسخة بيئة). الاختبارات الآلية السابقة دليل مفيد، لكنها لا تغطي كل تجربة مستخدم ولا تُثبت وحدها صحة المتطلبات.</p>
  </div>

  <div class="content-block mt-8">
    <h3>2. قارن بالتصميم المعتمد</h3>
    <p>افحص مسارات الشاشة والعناصر وحالات التفاعل مقابل <code>UX_BLUEPRINT.md</code> و<code>SCREEN_INVENTORY.md</code> و<code>DESIGN.md</code> والنموذج المعتمد عند توفره. راجع التسلسل البصري والنصوص والأزرار ورسائل التحقق وحالات التحميل والفراغ والخطأ، وسجّل أي اختلاف مع مرجع التصميم والقرار المطلوب. لا تعتبر اختلافًا مقصودًا عيبًا قبل مراجعته، ولا تعدّل التصميم المعتمد بصمت.</p>
  </div>

  <div class="content-block mt-8">
    <h3>3. اختبر التجاوب عبر أحجام محددة</h3>
    <p>افحص المسارات الأساسية عند 390 و768 و1024 و1366 و1440 بكسل، وعلى جهاز فعلي أو محاكاة موثقة عند الإمكان. راقب القص والتداخل والتمرير الأفقي وترتيب العناصر وسهولة تنفيذ الفعل الرئيسي. اختبر محتوى عربي RTL مع الأكواد والقيم LTR والبيانات الطويلة. لا تصف التطبيق بأنه متجاوب اعتمادًا على عرض واحد.</p>
  </div>

  <div class="content-block mt-8">
    <h3>4. راجع الوصول يدويًا وبأدوات مناسبة</h3>
    <p>افحص التنقل بلوحة المفاتيح وترتيب التركيز ووضوح مؤشره وتسميات عناصر التحكم ورسائل الأخطاء والتباين والتكبير. راجع أسماء الأزرار والحقول بقارئ شاشة عند توفره. يمكن للفحص الآلي كشف بعض المشكلات، لكنه لا يثبت وحده الامتثال إلى WCAG؛ وثّق معيار الفحص والإصدار والأدوات والحالات التي بقيت غير متحققة.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="qa-row-action-name-proof">
    <h4 id="qa-row-action-name-proof" class="text-lg font-black">مختبر QA: زرين باسم تفاصيل، كيف نعرف تفاصيل أي معدّة؟</h4>
    <p class="mt-2 leading-7">في قائمة افتراضية تظهر كاميرتان بنفس الاسم ومعرّفين مختلفين: <bdi dir="ltr"><code>CAM-01</code></bdi> و<bdi dir="ltr"><code>CAM-02</code></bdi>. كل صف فيه زر «تفاصيل». الزران يعملان بصريًا، لكن لو استعرضنا الأزرار حسب أسمائها في شجرة الوصول، ممكن نلاقي اسم «تفاصيل» مرتين بدون تحديد المعدّة. وجود سياق بجانب الزر يساعد بعض طرق التنقل، لكنه لا يضمن دخوله في الاسم المحسوب للزر.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا أضفنا مرجعًا للنص الظاهر داخل الزر واسم المعدّة مع معرّفها عبر <bdi dir="ltr"><code>aria-labelledby</code></bdi>، هل تظل كلمة «تفاصيل» ضمن الاسم؟ وهل اختيار CAM-02 يعرض CAM-02 فعلًا؟</p>
    <p class="mt-2 leading-7">احفظ المقطع كاملًا في ملف تدريبي جديد <bdi dir="ltr"><code>qa_button_names.html</code></bdi> وافتحه بمتصفحك محليًا. ستجد نسختين للمقارنة، والنسخة «قبل» معيبة عمدًا من حيث وضوح الاسم خارج سياق القائمة. افحص الأسماء المحسوبة في أدوات الوصول بالمتصفح ثم جرّب <bdi dir="ltr"><code>Tab</code></bdi> و<bdi dir="ltr"><code>Enter</code></bdi>. JavaScript في الملف يحدّث نص النتيجة فقط، ولا يرسل طلبًا أو يحفظ بيانات أو يتصل بخادم.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · qa_button_names.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر أسماء الأزرار">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;QA naming lab&lt;/title&gt;
&lt;style&gt;
  body { font: 1rem system-ui; margin: 12px; }
  li { margin-block: 8px; }
  button { min-width: 44px; min-height: 44px; font: inherit; }
  button:focus-visible { outline: 3px solid #1d4ed8; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;main&gt;
  &lt;section aria-labelledby="before-title"&gt;
    &lt;h2 id="before-title"&gt;قبل الإصلاح&lt;/h2&gt;
    &lt;ul&gt;
      &lt;li&gt;كاميرا &lt;bdi&gt;CAM-01&lt;/bdi&gt;
        &lt;button type="button" data-target="CAM-01"&gt;تفاصيل&lt;/button&gt;
      &lt;/li&gt;
      &lt;li&gt;كاميرا &lt;bdi&gt;CAM-02&lt;/bdi&gt;
        &lt;button type="button" data-target="CAM-02"&gt;تفاصيل&lt;/button&gt;
      &lt;/li&gt;
    &lt;/ul&gt;
    &lt;p role="status" dir="ltr"&gt;—&lt;/p&gt;
  &lt;/section&gt;

  &lt;section aria-labelledby="after-title"&gt;
    &lt;h2 id="after-title"&gt;بعد الإصلاح&lt;/h2&gt;
    &lt;ul&gt;
      &lt;li&gt;
        &lt;span id="cam-1"&gt;كاميرا &lt;bdi&gt;CAM-01&lt;/bdi&gt;&lt;/span&gt;
        &lt;button type="button" data-target="CAM-01"
                aria-labelledby="action-1 cam-1"&gt;
          &lt;span id="action-1"&gt;تفاصيل&lt;/span&gt;
        &lt;/button&gt;
      &lt;/li&gt;
      &lt;li&gt;
        &lt;span id="cam-2"&gt;كاميرا &lt;bdi&gt;CAM-02&lt;/bdi&gt;&lt;/span&gt;
        &lt;button type="button" data-target="CAM-02"
                aria-labelledby="action-2 cam-2"&gt;
          &lt;span id="action-2"&gt;تفاصيل&lt;/span&gt;
        &lt;/button&gt;
      &lt;/li&gt;
    &lt;/ul&gt;
    &lt;p role="status" dir="ltr"&gt;—&lt;/p&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;script&gt;
  document.querySelectorAll("button[data-target]").forEach(button =&gt; {
    button.addEventListener("click", () =&gt; {
      const status = button.closest("section").querySelector('[role="status"]');
      status.textContent = button.dataset.target;
    });
  });
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">قارن نتيجة فحص الاسم مع نتيجة تشغيل الإجراء</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>قبل الإصلاح</strong><p>الاسمان المحسوبان: «تفاصيل» و«تفاصيل». في الفحص العام بالاسم يوجد تطابقان؛ اختيار الأول حسب ترتيبه لا يثبت أننا حدّدنا المعدّة المطلوبة.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>بعد الإصلاح</strong><p>الاسمان المتوقعان «تفاصيل كاميرا CAM-01» و«تفاصيل كاميرا CAM-02». كل اسم يحمل النص الظاهر نفسه ثم سياق المعدّة. بعد الوصول للزر الثاني بالكيبورد، يجب أن يظهر CAM-02 في منطقة النتيجة، لا CAM-01.</p></div>
      </div>
      <p class="mt-2 leading-7">سجّل الاسم المحسوب لكل زر ثم النتيجة الفعلية للإجراء. مجرد وصول تركيز الكيبورد للزر لا يثبت اختيار المعدّة الصحيحة، ومجرد اسم مختلف لا يثبت عمل الإجراء.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> إذا أمكن جعل النص الظاهر نفسه أدق فذلك أفضل للجميع. عند الإبقاء على نص مختصر، أضف سياقًا حقيقيًا مرتبطًا بالصف وحافظ على نص الزر الظاهر ضمن اسمه. اختبر التكرار والأسماء والنتيجة مع تغيير بيانات الصف وترتيبه. في هذا المثال يمكن اختبار الاسم والنتيجة بنطاق HTML محلي؛ لا تُستنتج من نجاحه شهادة WCAG أو عمل قارئ شاشة محدد أو حفظ في قاعدة بيانات. <a href="https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA16.html" class="underline">مرجع ربط الاسم بنص الصفحة</a> · <a href="https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html" class="underline">مرجع النص الظاهر ضمن الاسم</a> · <a href="https://playwright.dev/docs/locators" class="underline">فحص Playwright بالاسم والدور</a>.</p>
    ${qaEvidenceChoiceReturn('qa-row-action-name-proof')}
    <!-- reader-example-return:qa-row-action-name-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="qa-focus-after-removal-proof">
    <h4 id="qa-focus-after-removal-proof" class="text-lg font-black">مختبر QA: وين يروح التركيز لما يختفي الصف؟</h4>
    <p class="mt-2 leading-7">في قائمة معدات مختارة مؤقتًا، المستخدم يزيل عنصرًا بواسطة الكيبورد. اختفاء الصف صحيح، لكن العنصر المركّز نفسه اختفى. في نسخة «قبل» لا نحدد وجهة جديدة؛ في Chromium يرجع <code dir="ltr">document.activeElement</code> إلى <code dir="ltr">body</code>. هذا مش دليل على بقاء التركيز في القائمة.</p>
    <p class="mt-2 leading-7">في هذه القائمة قررنا أن ننتقل إلى زر الصف التالي إن بقي، وإلا إلى السابق، وإذا فرغت القائمة نركّز عنوانها. العنوان له <code dir="ltr">tabindex="-1"</code> حتى يقبل التركيز البرمجي من دون إضافة محطة Tab دائمة. القرار خاص بهذا التفاعل؛ في عملية حساسة قد يكون إجراء غير حذفي أو عنوان المجموعة وجهة أنسب. سجل الوجهة قبل إزالة الصف، وغيّر التركيز بعد الإزالة المؤكدة.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>qa_focus_after_removal.html</code></bdi> وافتح محليًا. جرّب Tab وEnter، ثم Space، من دون النقر بين الخطوات. أعد تحميل الصفحة للبدء من نفس المعرفات الثلاثة. المختبر يزيل عقد DOM من قائمة اصطناعية فقط، بدون طلب API أو تخزين أو تعديل معدات فعلية.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · qa_focus_after_removal.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التركيز بعد إزالة الصف">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;head&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;QA focus after removal&lt;/title&gt;
&lt;style&gt;
  body { font: 1rem system-ui; margin: 12px; }
  section { border: 1px solid #777; padding: 8px; margin-block: 12px; }
  li { margin-block: 8px; }
  button { min-width: 44px; min-height: 44px; font: inherit; }
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
&lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
&lt;p&gt;قائمة تدريب مؤقتة. لا حذف حقيقي؛ أعد تحميل الملف لاسترجاعها.&lt;/p&gt;
&lt;main&gt;
  &lt;section aria-labelledby="before" data-policy="none"&gt;
    &lt;h2 id="before" tabindex="-1"&gt;قبل الإصلاح&lt;/h2&gt;
    &lt;ul&gt;&lt;/ul&gt;
    &lt;p role="status"&gt;لم يُزل أي عنصر.&lt;/p&gt;
  &lt;/section&gt;
  &lt;section aria-labelledby="after" data-policy="restore"&gt;
    &lt;h2 id="after" tabindex="-1"&gt;بعد الإصلاح&lt;/h2&gt;
    &lt;ul&gt;&lt;/ul&gt;
    &lt;p role="status"&gt;لم يُزل أي عنصر.&lt;/p&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;script&gt;
  for (const section of document.querySelectorAll("section")) {
    const list = section.querySelector("ul");
    const heading = section.querySelector("h2");
    const status = section.querySelector('[role="status"]');
    for (const id of ["CAM-01", "CAM-02", "CAM-03"]) {
      const row = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.id = id;
      button.textContent = "إزالة " + id;
      row.append(button);
      list.append(row);
      button.addEventListener("click", () =&gt; {
        const neighbor = row.nextElementSibling ?? row.previousElementSibling;
        const destination = neighbor?.querySelector("button") ?? heading;
        row.remove();
        status.textContent = "أزيل " + id + "؛ المتبقي " + list.children.length;
        if (section.dataset.policy === "restore") {
          destination.focus();
        }
      });
    }
  }
&lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">قارن مسار التركيز مع الصفوف الباقية</summary>
      <ul class="list-disc ps-5 space-y-2">
        <li>ابدأ في نسخة «قبل» من CAM-02. بعد الإزالة يبقى CAM-01 وCAM-03؛ في Chromium التركيز على body، رغم أن الصف الصحيح أزيل.</li>
        <li>في نسخة «بعد» أزل CAM-02؛ يبقى CAM-01 وCAM-03 بالترتيب ويركّز CAM-03.</li>
        <li>أزل CAM-03 بواسطة Space؛ يبقى CAM-01 ويركّز CAM-01. هذه حالة إزالة آخر صف مع بقاء صف سابق.</li>
        <li>أزل CAM-01؛ القائمة فارغة والتركيز على عنوان «بعد الإصلاح»، مع مؤشر مرئي ورسالة المتبقي 0. في تجربة جديدة أزل CAM-01 أولًا وتحقق أن الوجهة CAM-02.</li>
      </ul>
      <p class="mt-2">التحقق من عدد الصفوف وحده لا يكفي. اقرأ المعرفات بالترتيب، ومعرف العنصر المركّز، ونص الحالة؛ تأكد أن التركيز لم ينتقل لزر في المجموعة الأخرى. هذه توقعات لبيانات التدريب، سجّل ما شاهدته في متصفحك.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FINAL_QA_REPORT.md</code></bdi> وثّق البداية والفعل والصفوف المتبقية والوجهة الفعلية للتركيز وإصدار المتصفح. عند الحفظ غير الفوري في مشروعك اختبر الرفض أيضًا ولا تزل الصف قبل تأكيد القرار المناسب؛ لم نختبر ذلك هنا. فحص DOM محلي، لا يثبت قارئ شاشة محددًا أو الامتثال الكامل لـ WCAG أو حذفًا في الخادم. <a href="https://www.w3.org/WAI/ARIA/apg/practices/keyboard-interface/" class="underline">مرجع WAI لإدارة استمرار التركيز</a>.</p>
    ${qaEvidenceChoiceReturn('qa-focus-after-removal-proof')}
    <!-- reader-example-return:qa-focus-after-removal-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="qa-status-description-proof">
    <h4 id="qa-status-description-proof" class="text-lg font-black">مختبر QA: رسالة فشل الحفظ ظاهرة، بس شو وصف الزر المحسوب؟</h4>
    <p class="mt-2 leading-7">في نموذج تدريبي، زر «احفظ» في نسختين له نفس الاسم المحسوب، وبعد المحاولة تظهر نفس رسالة فشل الحفظ. لكن عقد الواجهة يطلب أيضًا أن يكون نص الحالة الفعلي متاحًا كوصف الزر، مش مجرد عنوان «حالة الحفظ». الاسم يعرّف الإجراء؛ الوصف يضيف المعلومة المرتبطة به. وظهور النص بصريًا لا يثبت دخوله في الوصف.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>qa_status_description.html</code></bdi> وافتحه محليًا. النسخة الأولى تشير بواسطة <bdi dir="ltr"><code>aria-describedby</code></bdi> إلى عنصر حالة له اسم صريح <bdi dir="ltr"><code>aria-label</code></bdi>. الثانية تشير إلى عنصر النص الداخلي نفسه؛ تبقى منطقة الحالة موجودة. اضغط Tab ثم Enter في كل نسخة، وافحص الاسم والوصف المحسوبين في أدوات الوصول في متصفحك، ثم اضغط مرة ثانية لمحاكاة عودة التوافر. لا تكتفِ بفحص وجود السمة أو نص الرسالة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · qa_status_description.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر وصف حالة الحفظ">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;QA status description lab&lt;/title&gt;
&lt;style&gt;
  body { font: 1rem system-ui; margin: 12px; }
  section { padding: 10px; border: 1px solid #777; margin-block: 12px; }
  button { font: inherit; min-height: 44px; min-width: 44px; }
  button:focus-visible { outline: 3px solid #1d4ed8; }
&lt;/style&gt;
&lt;p&gt;محاكاة فقط: لا توجد كتابة أو قراءة من تخزين حقيقي.&lt;/p&gt;
&lt;section aria-labelledby="before"&gt;
  &lt;h2 id="before"&gt;قبل الإصلاح&lt;/h2&gt;
  &lt;button type="button" aria-describedby="old-status"&gt;احفظ&lt;/button&gt;
  &lt;p id="old-status" role="status" aria-label="حالة الحفظ"&gt;
    &lt;span&gt;لم تُجرّب المحاولة بعد.&lt;/span&gt;
  &lt;/p&gt;
  &lt;p role="status" aria-label="حالة الاتصال" hidden&gt;
    محاكاة: لا اتصال.
  &lt;/p&gt;
&lt;/section&gt;
&lt;section aria-labelledby="after"&gt;
  &lt;h2 id="after"&gt;بعد الإصلاح&lt;/h2&gt;
  &lt;button type="button" aria-describedby="new-message"&gt;احفظ&lt;/button&gt;
  &lt;p role="status" aria-label="حالة الحفظ"&gt;
    &lt;span id="new-message"&gt;لم تُجرّب المحاولة بعد.&lt;/span&gt;
  &lt;/p&gt;
  &lt;p role="status" aria-label="حالة الاتصال" hidden&gt;
    محاكاة: لا اتصال.
  &lt;/p&gt;
&lt;/section&gt;
&lt;script&gt;
  for (const section of document.querySelectorAll("section")) {
    const button = section.querySelector("button");
    const message = section.querySelector('[role="status"][aria-label="حالة الحفظ"] span');
    const connection = section.querySelector('[role="status"][aria-label="حالة الاتصال"]');
    let failed = false;
    button.addEventListener("click", () =&gt; {
      failed = !failed;
      connection.hidden = !failed;
      message.textContent = failed
        ? "محاكاة: تعذّر الحفظ؛ الاختيار مؤقت."
        : "محاكاة: الحفظ متاح من جديد.";
    });
  }
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن النص الظاهر والاسم والوصف قبل وبعد</summary>
      <ol class="mt-2 list-decimal space-y-3 ps-5 text-sm leading-7">
        <li>قبل المحاولة، الاسم المحسوب في النسختين «احفظ». في Chromium تتوقع وصف النسخة الأولى «حالة الحفظ»، ووصف الثانية «لم تُجرّب المحاولة بعد.».</li>
        <li>فعّل كل زر من الكيبورد: يظهر «محاكاة: تعذّر الحفظ؛ الاختيار مؤقت.» في النسختين. الوصف الأول يبقى «حالة الحفظ»؛ الوصف الثاني يحمل رسالة الفشل الفعلية. الدور والاسم والتركيز الصحيح لا يكفون لفحص الوصف.</li>
        <li>فعّل الزر مرة أخرى: الرسالة في النسختين «محاكاة: الحفظ متاح من جديد.». تحقق أن الوصف الثاني يتغير لنفس النص، ولا يظل يحمل الفشل القديم؛ الأول ما زال يحمل عنوان الحالة فقط.</li>
        <li>في المحاولة الفاشلة أظهرنا أيضًا حالة اتصال اصطناعية مستقلة. قبل الفشل يوجد عنصر status مرئي واحد في كل قسم؛ بعده يوجد اثنان، واحد اسمه «حالة الحفظ» والآخر «حالة الاتصال». عند طلب نص عنصر واحد في Playwright، <bdi dir="ltr"><code>section.getByRole("status")</code></bdi> يصير غامضًا. لا تختَر الأول حسب الترتيب؛ حدد اسم الحالة داخل القسم، مثل <bdi dir="ltr"><code>section.getByRole("status", {name: "حالة الحفظ", exact: true})</code></bdi>، وافحص نص كل حالة بشكل مستقل. عند الاستعادة تختفي حالة الاتصال في هذه المحاكاة، ويتغير وصف الزر للحفظ المتاح. وجود حالتين مشروع هنا وليس عطلًا بحد ذاته.</li>
        <li>غيّر في نسخة التدريب وحدها مرجع <bdi dir="ltr"><code>new-message</code></bdi> إلى معرّف غير موجود؛ قد يبقى الاسم والنص ظاهرين بينما يغيب الوصف المطلوب. أعد الأصل وقارن النتائج.</li>
      </ol>
      <p class="mt-2 leading-7">هذه توقعات من المثال المحدد؛ لا يعني ذلك أن استعمال اسم لمنطقة الحالة خاطئ دائمًا، أو أن كل عنصر حالة يحتاج أن يكون وصفًا لزر. افحص العقد المناسب لمشروعك. فحص الوصف المحسوب لا يثبت أن قارئ شاشة معين أعلن التحديث في اللحظة المطلوبة.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FINAL_QA_REPORT.md</code></bdi> سجّل النص المعروض، الاسم والوصف المحسوبين، حالة التركيز، والتحديث بعد الخطأ والاستعادة. اذكر المتصفح وإصداره، ونتيجة فحص الإعلان بقارئ شاشة إن نفّذته. التجربة HTML وJavaScript مؤقتة، لا تخزين حقيقي أو API أو اتصال، ولا شهادة وصولية شاملة. سجّل «لم يُنفّذ» للفحوص التي لم تجرها.</p>
    <a href="#qa-row-action-name-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع الفرق مع فحص أسماء أزرار الصفوف</a>
    ${qaEvidenceChoiceReturn('qa-status-description-proof')}
    <!-- reader-example-return:qa-status-description-proof -->
  </section>

  <div class="content-block mt-8">
    <h3>5. أعد اختبار التكامل على بيانات حقيقية للمشروع</h3>
    <p>نفّذ الرحلات الأساسية من الواجهة إلى API ثم قاعدة البيانات، بما فيها تسجيل الدخول والصلاحيات والنجاح والرفض وحالات الخطأ وإعادة المحاولة. تحقق من أن الحفظ والاسترجاع يعكسان الحالة الصحيحة ولا يعتمد المسار على بيانات تمثيلية فقط. إذا كانت البيئة المتكاملة غير متاحة، سجّل حالات التكامل Not Run بدل استنتاج نجاحها من اختبار الواجهة وحده.</p>
  </div>

  <div class="content-block mt-8">
    <h3>6. افتح عيبًا قابلًا لإعادة الإنتاج وأعد فحصه</h3>
    <p>لكل Failed سجّل خطوات التكرار، والبيئة والنتيجة الفعلية والمتوقعة وشدة الأثر، ثم اربطه بمتطلب أو مرجع تصميم. بعد الإصلاح أعد الحالة نفسها واختبارًا قريبًا لمنع التراجع. احتفظ بحالات Not Run في التقرير مع مالك وخطوة لازمة لإغلاقها؛ لا تحذفها عند إعداد ملخص التسليم.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="qa-blank-title-contract-proof">
    <h4 id="qa-blank-title-contract-proof" class="text-lg font-black">مختبر QA: اكتشفنا عيب العنوان الفارغ. هل نجح المتطلب؟</h4>
    <p class="mt-2 leading-7">اتفق الفريق في نموذج واجبات تدريبي على شرط قبول محدد: العنوان المكوّن من مسافات فقط يُرفض بلا إضافة صف، والعنوان الذي يحتوي نصًا صالحًا يُقبل. في النسخة الأولى حقل <bdi dir="ltr"><code>required</code></bdi> يمنع القيمة الفارغة تمامًا، لكنه لا يمنع ثلاث مسافات. النسخة الثانية تفحص النص بعد إزالة المسافات من الطرفين باستخدام <bdi dir="ltr"><code>trim()</code></bdi>، وتربط رسالة الرفض بالحقل بجانب التلميح.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>qa_blank_title_contract.html</code></bdi> وافتحه محليًا. ابدأ بقائمتين فارغتين. جرب Enter من حقل العنوان الفارغ، ثم ثلاث مسافات. بعد ظهور الخطأ في النسخة المصححة غيّرها إلى مسافتين، ثم امسح الحقل تمامًا وأرسل مرة ثانية، ثم أعد إدخال ثلاث مسافات واختبر عنوانًا صالحًا. راقب الصفوف الفعلية ووصف الحقل، وليس مجرد ظهور رسالة. أعد فتح الملف للتكرار من نفس حالة البداية.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · qa_blank_title_contract.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد العنوان">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;QA blank title contract lab&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem system-ui; margin: 12px; }
  section { padding: 12px; border: 1px solid #777; margin-block: 12px; }
  label, input { display: block; }
  input { width: 100%; min-width: 0; font: inherit; min-height: 44px; }
  button { font: inherit; min-height: 44px; margin-block: 8px; }
  :focus-visible { outline: 3px solid #1d4ed8; }
  [aria-invalid="true"] { border: 2px solid #a32121; }
  li { overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;p&gt;صفوف تدريبية مؤقتة في الذاكرة؛ لا خادم ولا حفظ دائم.&lt;/p&gt;
&lt;section aria-labelledby="before"&gt;
  &lt;h2 id="before"&gt;قبل الإصلاح&lt;/h2&gt;
  &lt;form data-policy="required"&gt;
    &lt;label for="old-title"&gt;عنوان الواجب&lt;/label&gt;
    &lt;input id="old-title" required aria-describedby="old-hint"&gt;
    &lt;p id="old-hint"&gt;اكتب عنوانًا فيه نص.&lt;/p&gt;
    &lt;button type="submit"&gt;أضف صفًا تدريبيًا&lt;/button&gt;
  &lt;/form&gt;
  &lt;ul aria-label="الصفوف التدريبية"&gt;&lt;/ul&gt;
&lt;/section&gt;
&lt;section aria-labelledby="after"&gt;
  &lt;h2 id="after"&gt;بعد الإصلاح&lt;/h2&gt;
  &lt;form data-policy="trim"&gt;
    &lt;label for="new-title"&gt;عنوان الواجب&lt;/label&gt;
    &lt;input id="new-title" required aria-describedby="new-hint"&gt;
    &lt;p id="new-hint"&gt;اكتب عنوانًا فيه نص.&lt;/p&gt;
    &lt;p id="new-error" role="alert" hidden&gt;العنوان لا يكون مسافات فقط.&lt;/p&gt;
    &lt;button type="submit"&gt;أضف صفًا تدريبيًا&lt;/button&gt;
  &lt;/form&gt;
  &lt;ul aria-label="الصفوف التدريبية"&gt;&lt;/ul&gt;
&lt;/section&gt;
&lt;script&gt;
  for (const form of document.querySelectorAll("form")) {
    const field = form.querySelector("input");
    const rows = form.parentElement.querySelector("ul");
    const error = form.querySelector('[role="alert"]');
    function clearError() {
      if (!error) return;
      error.hidden = true;
      field.removeAttribute("aria-invalid");
      field.setAttribute("aria-describedby", "new-hint");
    }
    field.addEventListener("input", () =&gt; {
      // Empty belongs to native required; clear the stale spaces-only error.
      if (field.value === "" || field.value.trim()) clearError();
    });
    form.addEventListener("submit", event =&gt; {
      event.preventDefault();
      const title = field.value.trim();
      if (form.dataset.policy === "trim" &amp;&amp; !title) {
        error.hidden = false;
        field.setAttribute("aria-invalid", "true");
        field.setAttribute("aria-describedby", "new-hint new-error");
        field.focus();
        return;
      }
      clearError();
      const row = document.createElement("li");
      row.dir = "auto";
      row.textContent = JSON.stringify(title);
      rows.append(row);
    });
  }
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن معيار القبول بنتيجة إعادة إنتاج العيب</summary>
      <dl class="mt-2 grid gap-3 text-sm leading-7 sm:grid-cols-2">
        <div><dt class="font-bold">قبل: ثلاث مسافات</dt><dd>توقّع ظهور صف واحد نصّه <bdi dir="ltr"><code>""</code></bdi>. إن رصدته، نجحت في إعادة إنتاج العيب، لكن معيار القبول فشل (Failed). لا تغيّر المتوقّع إلى صف واحد حتى يصبح الاختبار أخضر.</dd></div>
        <div><dt class="font-bold">بعد: ثلاث مسافات</dt><dd>لا صف جديد. يظهر سبب الرفض، ويعود التركيز إلى الحقل، ويجمع وصفه التلميح والخطأ. إن تحققت الشروط، نجح فحص حالة الرفض في هذه العينة. قد يبقى <bdi dir="ltr"><code>validity.valid</code></bdi> صحيحًا مع المسافات: <bdi dir="ltr"><code>aria-invalid</code></bdi> يصف الخطأ ولا يغيّر صلاحية المتصفح؛ منع الإضافة هنا من شرط JavaScript.</dd></div>
        <div><dt class="font-bold">تغيير المدخل بعد الرفض</dt><dd>إذا بقيت مسافات فقط، تبقى رسالة المسافات. إذا مسحت الحقل تمامًا، لازم يزول وصف الخطأ السابق ويبقى التلميح، ويمنع required الإرسال لأن <bdi dir="ltr"><code>validity.valueMissing</code></bdi> صار صحيحًا. لا يُضاف صف. عند إعادة إدخال المسافات والإرسال يرجع الخطأ المناسب. لا يعني زوال وصف الخطأ القديم أن الحقل الفارغ صالح.</dd></div>
        <div><dt class="font-bold">اختبار قريب: عنوان صالح</dt><dd>اكتب «تمرين الشبكات» مع مسافات حوله. يزول الخطأ القديم ويبقى التلميح، وعند الإرسال يُضاف صف مطابق للنص. قارن معرّف الحقل وترتيب الصفوف والعدد؛ منع جميع الإضافات ليس إصلاحًا.</dd></div>
        <div><dt class="font-bold">الحالة الفارغة تمامًا</dt><dd>في النسختين يمنع المتصفح الإرسال بحكم required. نجاح هذه الحالة لا يكفي لإثبات رفض المسافات. النص العربي ذو الحروف لا يُرفض لمجرد وجود مسافات حوله.</dd></div>
      </dl>
      <p class="mt-2">هذه توقعات للعينة؛ سجّل ما رصدته في متصفحك. النجاح في إعادة الإنتاج يثبت وجود الخلل في التشغيل المحدد، وليس اجتياز الميزة. بعد الإصلاح أعد نفس المدخل والشرط ثم الفحص القريب. في نسخة تدريبية جرّب إعادة شرط clearError القديم الذي يفحص trim فقط: عند مسح الحقل بعد رفض المسافات ستظل الرسالة السابقة رغم تغير سبب الرفض. قارن وصف الحقل المحسوب والحالة الأصلية وعدد الصفوف، وليس اللون.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FINAL_QA_REPORT.md</code></bdi> سجّل معيار القبول قبل الفحص، والنتيجة الفعلية قبل/بعد، وحالة إعادة إنتاج العيب وحالة فحص المتطلب كلًا على حدة. صفوف DOM مؤقتة؛ لا API أو قاعدة بيانات أو تحقق خادمي أو قارئ شاشة فعلي. افحص التحقق الخادمي والحفظ في بيئة مشروع معزولة بصورة مستقلة.</p>
    ${qaEvidenceChoiceReturn('qa-blank-title-contract-proof')}
    <!-- reader-example-return:qa-blank-title-contract-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="qa-keyboard-issue-example">
    <h4 id="qa-keyboard-issue-example" class="mb-2 text-lg font-black text-[var(--text-main)]">مثال: زر التأكيد يعمل باللمس لكن لوحة المفاتيح تتجاوزه</h4>
    <p class="leading-7 text-[var(--text-muted)]">هذا بلاغ افتراضي من BorrowHub لتعلّم كتابة بلاغ قابل للتكرار، وليس نتيجة اختبار على تطبيق منشور.</p>
    <dl class="my-3 grid gap-3 text-sm leading-7 text-[var(--text-muted)] sm:grid-cols-2">
      <div><dt class="font-black text-[var(--text-main)]">بيئة التكرار</dt><dd>واجهة اختبار ببيانات تمثيلية، عرض <bdi dir="ltr">390px</bdi> واتجاه عربي. سجّل نسخة التطبيق والمتصفح في بلاغك الفعلي.</dd></div>
      <div><dt class="font-black text-[var(--text-main)]">خطوات التكرار</dt><dd>افتح طلب استعارة لمعدّة متاحة. بعد آخر حقل، اضغط <bdi>Tab</bdi> وتحرك عبر عناصر النموذج من دون لمس الشاشة.</dd></div>
      <div><dt class="font-black text-[var(--text-main)]">المتوقع والفعلي</dt><dd>المتوقع: يصل التركيز المرئي إلى «تأكيد الطلب» ويعمل الزر بـ <bdi>Enter</bdi>. في المثال: يتجاوز التركيز العنصر ولا يمكن إرسال النموذج بالكيبورد.</dd></div>
      <div><dt class="font-black text-[var(--text-main)]">الأثر وقرار الإصدار</dt><dd>الأثر: لا يستطيع من يعتمد على الكيبورد إكمال الاستعارة. اربط البلاغ بمعيار قبول الرحلة وشارك أثره في قرار الإصدار؛ كون الزر يعمل باللمس لا يغلق العيب.</dd></div>
    </dl>
    <p class="leading-7 text-[var(--text-muted)]"><strong class="text-[var(--text-main)]">بعد الإصلاح:</strong> أعد الخطوات نفسها بنفس بيانات الاختبار. افحص وصول التركيز ووضوحه والإرسال مرة واحدة، ثم أعد فحص حالة حقل ناقص ومسار اللمس لمنع التراجع. سجّل الإصدار الجديد والدليل لكل فحص؛ نجاح فحص الواجهة ببيانات تمثيلية لا يثبت حفظ الطلب في قاعدة البيانات.</p>
    <div id="qa-zoom-evidence-note" role="group" aria-label="دليل التكبير والتركيز" class="mt-4 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <p class="font-black">حالة فعلية من واجهة الدورة نفسها: التركيز موجود، لكن هل أقدر أشوفه؟</p>
      <p>في فحص Chromium لدليل مخرجات الدروس (Cheatsheet)، بحثنا عن <bdi dir="ltr"><code>docs/SRS.md</code></bdi> عند عرض وارتفاع <bdi dir="ltr">320 × 480 CSS px</bdi> وتغيير حجم خط الجذر برمجيًا من 16 إلى 32px. كان عنوان بطاقة SRS بعرض 92px وارتفاع 2416px تقريبًا. وجود التركيز عليه لم يجعل كامل العنوان قابلًا للرؤية. بعد إصلاح توزيع المساحات والعنوان، صار مقاس العنوان نحو 249 × 378px. تحقق الفحص في هذه الحالة من ظهوره داخل نافذة العرض ومن أن العنصر عند نقطة مركزه ليس محجوبًا، ومن رجوع Escape إلى البحث مع بقاء العبارة وحالة البطاقة. الأرقام تخص عنوان البطاقة، لا كامل البطاقة المفتوحة أو الموقع كله. هذا دليل من <a href="https://github.com/MahmoudAlmodalal/Ai_agents/commit/31d2c50d216070043fa49037a3e3e56b810ea8b9" class="underline">نسخة تطوير محددة</a>.</p>
      <ul class="mt-2 list-disc space-y-2 ps-5">
        <li><strong>إعادة تدفق المحتوى (Reflow، 1.4.10):</strong> للصفحات التي تمرر عموديًا، افحص عرضًا مكافئًا لـ320 CSS px دون فقد محتوى أو وظائف أو الحاجة إلى التمرير في الاتجاهين، مع استثناءات المحتوى الذي يحتاج ترتيبًا ثنائي الأبعاد بطبيعته. مثال طريقة فحص: نافذة محتوى 1280 CSS px عند 100% ثم تكبير الصفحة إلى 400%، وسجّل العرض الناتج الفعلي.</li>
        <li><strong>تكبير النص (Resize Text، 1.4.4):</strong> افحص قابلية تكبير النص حتى 200% بآلية مدعومة دون فقد محتوى أو وظائف. تغيير خط الجذر بـ JavaScript مفيد لكشف مشاكل التخطيط، لكنه ليس تنفيذًا لتكبير الصفحة من واجهة المتصفح، ولا يثبت وحده تحقيق هذا المعيار.</li>
        <li><strong>التركيز:</strong> معيار Focus Not Obscured (Minimum، 2.4.11) يتعلق بعدم حجب عنصر التحكم المركّز بالكامل بسبب محتوى الواجهة؛ معيار Focus Visible (2.4.7) يتعلق بوضوح العلامة المرئية للتركيز. فحص نقطة المركز أو activeElement وحده لا يثبت ظهور الحلقة أو تباينها.</li>
      </ul>
      <p class="mt-2"><strong>جرّب بنفسك:</strong> سجّل نسخة التطبيق والمتصفح وطريقة التكبير. استخدم Tab ثم Enter للوصول إلى نتيجة SRS، وتحقق من ظهور عنوانها ومؤشر التركيز واسم الملف. اضغط Escape مرة للعودة دون مسح البحث، ومرة جديدة من الخانة لمسحه. افحص النص والوظيفة في كل حالة، وسجّل كل فحص منفصلًا. الفحص البرمجي أعلاه نُفّذ؛ تكبير المتصفح الأصلي، فحص حلقة التركيز بصريًا عن طريق المستخدم، وقارئ الشاشة لم تُفحص في هذا الدليل. لا تعلن امتثال WCAG كاملًا منه.</p>
      <p class="mt-2">مراجع W3C (تحتاج إنترنت): <a href="https://www.w3.org/WAI/WCAG22/Understanding/reflow.html" class="underline">Reflow</a> · <a href="https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html" class="underline">Resize Text</a> · <a href="https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html" class="underline">Focus Not Obscured</a> · <a href="https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html" class="underline">Focus Visible</a>.</p>
    </div>
    ${qaEvidenceChoiceReturn('qa-keyboard-issue-example')}
  </section>

  <div class="content-block mt-8">
    <h3>المخرج: <code>docs/FINAL_QA_REPORT.md</code></h3>
    <p>استخدم قالبًا يسجل لكل حالة: المعرّف والمتطلب، المنصة وحجم العرض والبيئة، الخطوات والدليل، النتيجة Passed أو Failed أو Not Run، ومتابعة العيب. لخّص التغطية والفجوات والقيود وقرار الجاهزية بصيغة لا تخفي أي فحص مؤجل.</p>
    <div class="code-container my-6" dir="ltr">
      <div class="code-header"><span class="code-lang">قالب سجل QA · Markdown</span><button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ القالب';},2000);})" aria-label="نسخ قالب سجل QA">نسخ القالب</button></div>
      <pre class="code-content"><code>| ID / requirement | Area | Environment / viewport | Evidence | Status | Follow-up |
|---|---|---|---|---|---|
| QA-01 / SRS-... | Integration | staging / 390px | link or run ID | Not Run | API unavailable |

## Summary
Passed: 0
Failed: 0
Not Run: 1
Known risks and next action:</code></pre>
    </div>
  </div>

  <div class="content-block mt-8">
    <h3>مراجع رسمية</h3>
    <ul class="list-disc list-inside space-y-2 leading-7">
      <li><a href="https://www.w3.org/TR/WCAG22/" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">W3C: Web Content Accessibility Guidelines (WCAG) 2.2</a> — معايير الوصول وإرشاداتها.</li>
      <li><a href="https://www.w3.org/WAI/test-evaluate/" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">W3C WAI: Test and Evaluate</a> — الجمع بين الاختبار الآلي والمراجعة البشرية.</li>
      <li><a href="https://playwright.dev/docs/intro" target="_blank" rel="noreferrer" class="text-[var(--accent)] underline">Playwright: Getting started</a> — تشغيل فحوص المتصفح وتسجيلها.</li>
    </ul>
  </div>
</section>
`;

export const t16Entries: TopicItem[] = [
  {
    id: 'database-performance-engineering',
    number: '47',
    slug: 'database-performance-engineering',
    title: 'هندسة أداء قاعدة البيانات: قِس ثم عالج',
    subtitle: 'حلل الاستعلامات والتزامن وفق أثر قابل لإعادة القياس',
    category: 'database',
    categoryName: 'البيانات والأداء',
    stageTag: 'قياس الأداء بعد تكامل المشروع',
    summary: 'ابدأ من رحلة بطيئة ومعيار أداء، وسجّل خط الأساس وخطة الاستعلامات وعددها وزمنها. عالج N+1 أو أضف فهرسًا أو غيّر إعدادات التزامن فقط عندما تدعم القياسات ذلك، ثم قارن النتيجة وسجّل أثرها وتكلفتها في تقرير أداء.',
    tags: ['PostgreSQL', 'Database Performance', 'N+1', 'EXPLAIN', 'Indexes', 'Concurrency', 'Measurement'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 9,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic47DatabasePerformanceHtml),
    htmlContent: topic47DatabasePerformanceHtml,
    goal: 'إعداد تقرير أداء قائم على خط أساس قابل لإعادة القياس، وتغيير واحد مبرر أو قرار موثق بعدم الحاجة إلى تحسين.',
    prerequisites: [
      'الرحلة الكاملة المتكاملة واختباراتها من موضوعي ربط الواجهة بالخادم وTesting (45–46).',
      'وثائق متطلبات الأداء وعقد API ومخطط البيانات المعتمد لمشروعك.'
    ],
    steps: [
      '1. اختر استعلامًا أو رحلة بطيئة ومعيار أداء من SRS، وحدد بيانات الاختبار والبيئة وحالة المخبأ.',
      '2. اجمع خط الأساس: p50 وp95 عند تكرار كافٍ، عدد الاستعلامات والصفوف، الأخطاء، ووقت قاعدة البيانات وحوض الاتصالات عند توفر القياس.',
      '3. افحص خطة الاستعلام وحدد فرضية واحدة: N+1 أو فهرس مفقود أو تنافس على الموارد؛ لا تغيّر عدة عوامل دفعة واحدة.',
      '4. نفّذ التغيير في بيئة آمنة مع الحفاظ على النتائج الوظيفية وسلامة المعاملات.',
      '5. أعد السيناريو نفسه وقارن النتائج والتكلفة التشغيلية، أو دوّن عدم ظهور حاجة إلى تعديل.',
      '6. وثّق الأدلة والقرار والمخاطر في docs/DATABASE_PERFORMANCE_REPORT.md.'
    ],
    promptRefs: [],
    outputs: ['docs/DATABASE_PERFORMANCE_REPORT.md'],
    checklist: [
      'سُجلت البيئة وحجم البيانات وطريقة القياس وخط الأساس قبل التغيير.',
      'استند قرار معالجة N+1 إلى عدد الاستعلامات وعلاقته بعدد الصفوف.',
      'استند قرار إضافة فهرس إلى خطة استعلام فعلية، مع فحص كلفة الكتابة والمساحة.',
      'استند قرار تعديل التزامن أو حوض الاتصالات إلى حمل ممثل ومؤشرات انتظار وأخطاء.',
      'أعيد القياس بعد تغيير واحد مع التحقق من بقاء النتائج الوظيفية صحيحة.',
      'وُثق عدم الحاجة لتحسين إذا كانت المتطلبات متحققة دون تعديل.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 47,
  },
  {
    id: 'redis-optional-infrastructure',
    number: '48',
    slug: 'redis-optional-infrastructure',
    title: 'Redis: قرار مشروط بمتطلبات مشروعك',
    subtitle: 'جرّب المخبأ أو المهام الخلفية عند وجود حاجة موثقة، وتجاوز Redis بقرار واضح عند غيابها',
    category: 'architecture',
    categoryName: 'المعمارية والبنية التحتية',
    stageTag: 'قرار بنية مشروط بقياس',
    summary: 'يأتي Redis بعد قياس قاعدة البيانات. يستخدم فقط عند ثبوت حاجة لمخبأ قراءة متكررة ومكلفة أو لفصل عمل خلفي طويل مع ضوابط تسليم واضحة. يوثق الطالب مسار التجاوز إذا حقق التطبيق أهدافه من دون Redis، أو يختبر أثر الإضافة قبل اعتمادها.',
    tags: ['Redis', 'Cache Aside', 'TTL', 'Background Jobs', 'Optional Infrastructure', 'Decision Record'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 7,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic48RedisHtml),
    htmlContent: topic48RedisHtml,
    goal: 'كتابة قرار Redis موثق يربط الحاجة بقياس ومتطلب، ويحدد تصميمًا واختبارات عند اعتماده أو يفسر تجاوزه عند عدم الحاجة.',
    prerequisites: [
      'تقرير أداء قاعدة البيانات من الموضوع 47، أو دليل أن حمل التطبيق الحالي يحقق متطلباته.',
      'متطلبات المشروع التي تحدد زمن الاستجابة وحداثة البيانات والأعمال التي يمكن فصلها عن الطلب.'
    ],
    steps: [
      '1. راجع متطلبات الأداء والقياسات، وحدد إن كانت هناك قراءة متكررة مكلفة أو مهمة طويلة لا يلزم انتظارها.',
      '2. إذا لم تثبت الحاجة، سجّل القرار Not needed وسبب التجاوز ومؤشرًا يستدعي المراجعة لاحقًا.',
      '3. إذا ثبتت الحاجة، اختر cache-aside أو وسيط مهام مناسبًا لمتطلب محدد، وحدد مصدر الحقيقة وحدود الفشل.',
      '4. عرّف TTL والإبطال ونطاق مفاتيح المستخدم أو المستأجر وعوامل الرد مثل الفلتر، أو سياسة حالة المهمة وإعادة المحاولة ومنع التكرار.',
      '5. اختبر الحالة مع Redis وبدونه بما فيها انقطاع Redis أو إعادة تشغيله، وقارن النتيجة بخط الأساس.',
      '6. وثق القرار والاختبار والنتيجة في docs/REDIS_DECISION.md.'
    ],
    promptRefs: [],
    outputs: ['docs/REDIS_DECISION.md'],
    checklist: [
      'يرتبط الاختيار بمتطلب أو قياس ملموس، لا بالانتشار أو التفضيل الشخصي.',
      'لدى مسار التجاوز مبرر واضح وخطوة أو حد لإعادة النظر.',
      'المخبأ غير مرجعي وتوجد سياسة صلاحية وإبطال واتساق ومصدر حقيقة.',
      'المفاتيح تفصل الردود التي تختلف بالفلاتر والصفحات، ولا تكشف بيانات مستخدم أو مستأجر آخر عند وجود عزل بيانات.',
      'تحدد المهام الخلفية التكرار والفشل وإعادة المحاولة ومعنى الإقرار للمستخدم.',
      'سُجلت نتيجة الاختبار قبل الاعتماد أو تم توثيق سبب Not Run.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 48,
  },
  {
    id: 'integrated-project-qa',
    number: '49',
    slug: 'integrated-project-qa',
    title: 'QA: مراجعة متكاملة قبل التسليم',
    subtitle: 'تحقق من المتطلبات والتصميم والتجاوب والوصول والتكامل بدليل صريح',
    category: 'qa',
    categoryName: 'الجودة والتحقق الهندسي',
    stageTag: 'التحقق من المنتج المتكامل',
    summary: 'راجع التطبيق المرتبط من البداية للنهاية مقابل PRD وSRS والتصميم المعتمد. افحص الرحلات الوظيفية والتجاوب عند خمسة عروض ووصول لوحة المفاتيح والتكامل مع API وقاعدة البيانات، وسجل لكل فحص Passed أو Failed أو Not Run مع الدليل والمتابعة.',
    tags: ['QA', 'Acceptance Criteria', 'Integration', 'Responsive', 'Accessibility', 'WCAG 2.2', 'Passed Failed Not Run'],
    contentTypes: ['code', 'checklist'],
    diagramCount: 0,
    promptCount: 0,
    codeSnippetCount: 3,
    checklistCount: 7,
    readingTimeMinutes: calculateReadingTime(topic49QaHtml),
    htmlContent: topic49QaHtml,
    goal: 'إنشاء docs/FINAL_QA_REPORT.md يربط حالات الفحص بمعايير القبول ويثبت النتائج الفعلية للمتطلبات والتصميم والتجاوب والوصول والتكامل.',
    prerequisites: [
      'المخرجات المتكاملة من المواضيع 45–48، مع استخدام Not Run للحالات التي لا تتوفر بيئتها.',
      'متطلبات PRD وSRS، ومراجع UX Blueprint وScreen Inventory وDesign System أو البدائل المعتمدة في مشروعك.'
    ],
    steps: [
      '1. حوّل معايير قبول PRD وSRS إلى حالات فحص مع خطوات ونتيجة متوقعة ودليل مطلوب.',
      '2. نفذ الرحلات الرئيسية وحالات الرفض والخطأ، واربط كل نتيجة بمتطلب ودور مستخدم.',
      '3. قارن الشاشات وحالاتها بمراجع التصميم المعتمدة وسجل الانحرافات التي تحتاج قرارًا.',
      '4. افحص المسارات الرئيسية عند 390 و768 و1024 و1366 و1440 بكسل، وسجل القص والتداخل والتمرير والاتجاه RTL/LTR.',
      '5. افحص لوحة المفاتيح والتركيز والتسميات والأخطاء والتباين، وأكمل فحص قارئ الشاشة أو دوّن تعذر تنفيذه.',
      '6. اختبر الواجهة وAPI وقاعدة البيانات على بيئة متكاملة، أو ضع حالات التكامل غير المتاحة ضمن Not Run.',
      '7. أنشئ تذاكر للعيوب، أعد فحص الإصلاحات، وسجل Passed أو Failed أو Not Run في docs/FINAL_QA_REPORT.md.'
    ],
    promptRefs: [],
    outputs: ['docs/FINAL_QA_REPORT.md', 'قائمة عيوب قابلة لإعادة الإنتاج أو قرار جاهزية مع فجوات معلنة'],
    checklist: [
      'لكل حالة فحص متطلب أو مرجع تصميم وطريقة تنفيذ ونتيجة متوقعة.',
      'تعرض النتائج أدلة تشغيل فعلية وبيئة قابلة للتعريف.',
      'جرت مراجعة الوظائف والتصميم والتجاوب والوصول والتكامل كلٌّ بدليله.',
      'اختبرت عروض 390 و768 و1024 و1366 و1440 بكسل أو سجلت سبب عدم توفر أحدها.',
      'حالات Not Run واضحة ولا تظهر في الملخص على أنها اجتازت.',
      'أعيد فحص العيوب المصححة وحالة جوارها لمنع التراجع.',
      'لا يعلن التقرير امتثال WCAG أو جاهزية Full-Stack اعتمادًا على فحص آلي واحد أو واجهة منفصلة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 49,
  },
];
