import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 14: Relational ERD & Database Modeling
 * Sequence Position: 14
 * ========================================================================= */
export const topic14Html = `
<aside class="callout note"><p><strong>حدود نموذج BorrowHub:</strong> هذه أمثلة جزئية لتعليم النمذجة وليست مخططًا تنفيذيًا معتمدًا أو بديلًا عن PRD. حالات ACTIVE/SUSPENDED وحدها لا توثق انتظار اعتماد الحساب، وحقول الأمثلة لا تستكمل بالضرورة سبب الاستعارة وتاريخ البداية وحد المدة (10 أيام). دوّن هذه الفجوات في database-review.md وراجع تمثيلها مع مالك PRD قبل التنفيذ. أسماء حالات الطلب وتعريف الحالات النشطة وتوقيت حجز المخزون تحتاج توحيدًا بين State وERD وSequence وClass؛ لا تنسخها كنموذج نهائي. مهلة 48 ساعة مرتبطة بتاريخ بداية الطلب وفق التعريف الموثق، والتسليم والإرجاع يؤكدهما المسؤول، والتلف لا يعود للمتاح، والتأخر متابعة يدوية دون حظر تلقائي.</p></aside>
<section id="topic-14-relational-erd" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 14 · المحطة الأساسية</span>
    <span class="step-pill">نمذجة قواعد البيانات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مخطط العلاقات بين الكيانات (ERD) ونمذجة قواعد البيانات</h2>
      <div class="step-subtitle">تصميم الجداول والمفاتيح والعلاقات والقيود لنطاق MVP مع مراجعة الجودة وتجنب حالات السباق</div>
    </div>
  </div>

  <!-- 1. What is ERD and How it Differs from Domain Model -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هو مخطط ERD ولماذا يختلف جذرياً عن Domain Model؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      مخطط <strong>ERD (Entity Relationship Diagram)</strong> هو المخطط الهندسي الذي يحدد كيفية <strong>تخزين بيانات النظام فعلياً في جداول مترابطة</strong> داخل قاعدة البيانات العلائقية (Relational Database).
      من أكبر الأخطاء الهندسية الخلط بين <strong>النموذج المفاهيمي (Domain Model)</strong> ومخطط <strong>ERD</strong>:
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>وجه المقارنة</th>
            <th>النموذج المفاهيمي (Domain Model)</th>
            <th>مخطط قاعدة البيانات (ERD)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المستوى والتجريد</strong></td>
            <td>مفاهيمي بحت يصف لغة العمل ومسؤوليات المفاهيم لأصحاب المصلحة</td>
            <td>منطقي وتقني يحدد البنية الهيكلية المباشرة لقاعدة البيانات</td>
          </tr>
          <tr>
            <td><strong>المفاتيح (PK / FK)</strong></td>
            <td>ممنوع منعاً باتاً: لا مفاتيح أساسية ولا أجنبية</td>
            <td>حدّد مفتاحًا أساسيًا (PK) لكل جدول في تصميم المسار، وأضف FK عند الحاجة لتمثيل علاقة؛ الجدول المرجعي لا يحتاج FK لمجرد أن غيره يشير إليه.</td>
          </tr>
          <tr>
            <td><strong>أنواع البيانات والقيود</strong></td>
            <td>لا يحتوي على أنواع بيانات تقنية (No SQL Types)</td>
            <td>يحدد أنواع الحقول بدقة (UUID, INT, VARCHAR, TIMESTAMP, CHECK)</td>
          </tr>
          <tr>
            <td><strong>تسمية الكيانات</strong></td>
            <td>اسم المفهوم المفرد بصيغة الأعمال (مثل: معدة، طلب، مستخدم)</td>
            <td>اسم الجدول بصيغة الجمع التقنية (مثل: <code>equipment</code>, <code>loan_requests</code>, <code>users</code>)</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. Core ERD Elements -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. العناصر الأساسية لمخطط ERD المتكامل</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يقوم تصميم قاعدة البيانات المنضبط على ست ركائز هيكلية متكاملة:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">الجدول / الكيان (Entity / Table)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-relaxed">يمثل وحدة تخزين السجلات المستقلة، ويُسمى دائماً بصيغة الجمع الإنجليزية بحروف صغيرة (مثل <code>users</code>, <code>loan_requests</code>).</p>
      </div>
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">المفتاح الأساسي (Primary Key - PK)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-relaxed">معرّف فريد غير قابل للتكرار لكل سجل في الجدول (مثل <code>id UUID</code> أو <code>id BIGINT</code>) لمنع اختلاط السجلات.</p>
      </div>
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">المفتاح الأجنبي (Foreign Key - FK)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-relaxed">حقل أو مجموعة حقول تشير إلى مفتاح مرجعي فريد، وقد تكون العلاقة مع الجدول نفسه. تعريف القيد ليس بديلًا عن فحص تطبيقه فعليًا. إذا كان الارتباط إلزاميًا، حدّد عدم السماح بالقيمة المجهولة أيضًا.</p>
      </div>
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">درجات العلاقة (Cardinality)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-relaxed">تحدد نسبة الارتباط بين الجداول: <code>1:1</code> (واحد لواحد)، <code>1:N</code> (واحد لمتعدد)، و<code>N:M</code> (متعدد لمتعدد عبر جدول وسيط).</p>
      </div>
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">القيود الهندسية (Constraints)</h4>
        <p class="text-sm text-[var(--text-muted)] leading-relaxed">قواعد تفرض على مستوى المحرك: <code>NOT NULL</code> (إلزامية القيمة)، <code>UNIQUE</code> (منع التكرار مثل البريد)، و<code>CHECK</code> (التحقق من صحة القيمة).</p>
      </div>
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">التطبيع وقواعد 3NF</h4>
        <p class="text-sm text-[var(--text-muted)] leading-relaxed">تقليل التكرار وضمان أن كل حقل غير مفتاحي يعتمد اعتماداً كاملاً على المفتاح الأساسي وحده (Third Normal Form).</p>
      </div>
    </div>
  </div>

  <section class="callout note" aria-labelledby="erd-count-null">
    <h4 id="erd-count-null">مثال: الكمية صفر غير الكمية المجهولة</h4>
    <p>في مخزون BorrowHub التعليمي، <code dir="ltr">0</code> يعني أن العدّ تم وما في قطع متاحة. أما <code dir="ltr">NULL</code> فتعني أن الكمية مجهولة في هذا المثال؛ لا نعرضها للطالب كأنها صفر.</p>
    <ol class="list-decimal space-y-2 ps-5">
      <li><strong>إذا كتبت شرط المجال وحده:</strong> <code dir="ltr">CHECK (available_count &gt;= 0)</code> يرفض <code dir="ltr">-1</code>، لكن يسمح بـ <code dir="ltr">NULL</code> في PostgreSQL؛ المقارنة مع القيمة المجهولة لا تعطي نتيجة خاطئة صريحة.</li>
      <li><strong>إذا كان العدّ مطلوبًا دائمًا:</strong> أضف <code dir="ltr">NOT NULL</code> إلى شرط المجال. الأول يرفض الكمية المجهولة؛ الثاني يرفض السالب. كلاهما يقبل صفرًا معلومًا.</li>
    </ol>
    <div class="code-container" dir="ltr">
      <div class="code-header">
        <span class="code-lang">SQL — جدولان مؤقتان للمقارنة</span>
        <button class="copy-btn" type="button" aria-label="نسخ مثال قيدي الكمية">نسخ</button>
      </div>
      <pre class="code-content"><code>CREATE TEMP TABLE demo_count_range (
  available_count INTEGER CHECK (available_count &gt;= 0)
);

CREATE TEMP TABLE demo_count_known (
  available_count INTEGER NOT NULL CHECK (available_count &gt;= 0)
);

-- Accepted in the first table:
INSERT INTO demo_count_range VALUES (NULL), (0);

-- Accepted in the second table:
INSERT INTO demo_count_known VALUES (0);

-- In an isolated lab, try these separately:
-- INSERT INTO demo_count_known VALUES (NULL); -- not-null violation
-- INSERT INTO demo_count_known VALUES (-1);   -- check violation</code></pre>
    </div>
    <p><strong>قرار قبل الترحيل:</strong> إذا في مخزون قديم كميته مجهولة، لا تعبّيه بصفر حتى تمر التهيئة. سجّل سبب غياب الكمية وطريقة التحقق منها. جرّب <code dir="ltr">NULL</code> و<code dir="ltr">0</code> و<code dir="ltr">-1</code> في قاعدة تدريب معزولة، ووثّق الفرق في مخططك؛ المثال لا يغيّر قاعدة مشروعك.</p>
    <a href="https://www.postgresql.org/docs/current/ddl-constraints.html" target="_blank" rel="noopener noreferrer">مرجع PostgreSQL لقيود الأعمدة</a>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="erd-quantity-storage-proof">
    <h4 id="erd-quantity-storage-proof" class="text-lg font-black">مختبر ERD: ليش عمود INTEGER قبِل كمية نصية؟</h4>
    <p class="mt-2 leading-7">في مثال BorrowHub التدريبي، نفترض أن الكمية المطلوبة عدد صحيح غير سالب ومعلوم. قبل تنفيذ المخطط، اختبر ثلاثة أمور منفصلة: هل القيمة موجودة؟ هل نوع التخزين صحيح؟ هل المجال صحيح؟ في SQLite العادي، تعريف <bdi dir="ltr"><code>INTEGER</code></bdi> يفضّل التخزين كعدد صحيح لكنه لا يفرضه على كل قيمة.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> الجدولان لهما نفس الأعمدة وقيود <bdi dir="ltr"><code>NOT NULL</code></bdi> و<bdi dir="ltr"><code>CHECK (qty &gt;= 0)</code></bdi>، لكن الثاني مع <bdi dir="ltr"><code>STRICT</code></bdi>. هل يرفضان النص unknown والعدد 1.5؟ وماذا عن النص "2" القابل للتحويل؟</p>
    <p class="mt-2 leading-7">انسخ الملف <bdi dir="ltr"><code>quantity_storage_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python quantity_storage_lab.py</code></bdi> (Python 3.11+ وSQLite 3.37+). قاعدتان جديدتان بالذاكرة فقط، بلا ملفات بيانات أو اتصال خارجي. ما في تنزيل ملف مستقل. إذا كانت التأكيدات معطلة بخيار -O أو PYTHONOPTIMIZE، أو إصدار SQLite قديمًا، يتوقف ويطبع Checks not run؛ سجّل «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · quantity_storage_lab.py · isolated memory</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نوع الكمية">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

if sqlite3.sqlite_version_info &lt; (3, 37, 0):
    raise SystemExit("Checks not run: SQLite 3.37+ required.")

inputs = [(1, 0), (2, 2), (3, "2"), (4, 1.5),
          (5, "unknown"), (6, -1), (7, None)]

def trial(label, suffix, expected_statuses, expected_rows):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("CREATE TABLE counts (id INTEGER PRIMARY KEY, "
                   "qty INTEGER NOT NULL CHECK (qty &gt;= 0))" + suffix)
        statuses = []
        for row in inputs:
            try:
                with db:
                    db.execute("INSERT INTO counts VALUES (?, ?)", row)
                statuses.append("OK")
            except sqlite3.IntegrityError:
                statuses.append("REJECT")
        rows = db.execute(
            "SELECT id, qty, typeof(qty) FROM counts ORDER BY id"
        ).fetchall()
        assert statuses == expected_statuses
        assert rows == expected_rows
        print(label + ":", " / ".join(statuses))
        print("rows:", rows)

known = [(1, 0, "integer"), (2, 2, "integer"), (3, 2, "integer")]
trial("ordinary", "", ["OK"] * 5 + ["REJECT"] * 2,
      known + [(4, 1.5, "real"), (5, "unknown", "text")])
trial("STRICT", " STRICT", ["OK"] * 3 + ["REJECT"] * 4, known)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف نتيجة الإدخال ونوع التخزين المتوقع</summary>
      <ul class="mt-2 space-y-3 text-sm leading-7">
        <li><strong>الجدول العادي:</strong> يقبل الصفوف 1–5. النص "2" يتحول إلى عدد صحيح، والصف 4 يبقى real والصف 5 يبقى text. مقارنة TEXT مع العدد في هذا السياق لا تجعل الشرط خاطئًا؛ لذلك CHECK وحده ليس اختبار نوع.</li>
        <li><strong>الجدول الصارم:</strong> يقبل 1–3 فقط. يرفض 1.5 وunknown لعدم إمكان تخزينهما كعدد صحيح دون فقدان أو تحويل صالح؛ لكنه يقبل النص "2" لأنه يتحول إلى 2. كلا الجدولين يرفضان -1 وNULL بالقيود المشتركة ويقبلان صفرًا معلومًا.</li>
        <li><strong>لا تكتفِ برسالة نجاح الحفظ:</strong> اقرأ المعرّف والقيمة و<bdi dir="ltr"><code>typeof(qty)</code></bdi> لكل صف لتثبت نوع التخزين، لا عدد الصفوف فقط. جرّب إزالة STRICT أو CHECK أو NOT NULL من نسختك التدريبية؛ يجب أن تفشل التأكيدات المقابلة.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> وثّق نوع المدخل المتفق عليه في عقد API قبل التحويل، ثم اختبر نوع التخزين والقيود في محرك قاعدة مشروعك المعزول. إذا كان العقد يرفض النص "2" حتى لو أمكن تحويله، تحتاج فحصًا على المدخل الأصلي أيضًا. لا تعالج نصًا مجهولًا بتحويله إلى صفر. هذه مقارنة SQLite متسلسلة، لا إثبات PostgreSQL أو API أو ترحيل أو تزامن. <a href="https://www.sqlite.org/stricttables.html" class="underline">مرجع STRICT في SQLite</a>.</p>
    <!-- reader-example-return:erd-quantity-storage-proof -->
  </section>

  <section class="callout note" aria-labelledby="erd-foreign-key-local-lab">
    <h4 id="erd-foreign-key-local-lab" class="text-lg font-black">مختبر ERD: وجود مفتاح أجنبي لا يكفي لفحص العلاقة</h4>
    <p class="mt-2 leading-7">في مخطط تدريبي بسيط، عندنا فئة رقم 1، ومعدّة تحتاج فئة موجودة. خلّينا نختبر قيدين: هل الفئة المشار إليها موجودة؟ وهل يمكن ترك الفئة مجهولة؟ بنستخدم SQLite داخل الذاكرة فقط لتوضيح الفكرة، قبل تطبيق مخطط مشروعنا الفعلي في PostgreSQL.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> شو بصير إذا كتبنا رقم فئة 99 وما في هيك فئة؟ وإذا كانت القيمة <code dir="ltr">NULL</code>؟ قارن مفتاحًا أجنبيًا وحده مع نفس المفتاح مضافًا إليه <code dir="ltr">NOT NULL</code>.</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريب جديد <bdi dir="ltr"><code>fk_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python fk_lab.py</code></bdi> (Python 3.11 أو 3.12، بدون <code dir="ltr">-O</code>). ننشئ اتصالًا جديدًا مستقلًا لكل حالة ونقرأ قيمة تفعيل القيد قبل أي إدخال. تعطيل المفتاح مقصود فقط في قاعدة الذاكرة الجديدة للمقارنة؛ لا تغيّر إعداد قاعدة مشروعك ولا تستخدم بياناتها. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · fk_lab.py · two isolated memory databases</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المفتاح الأجنبي">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

def trial(enabled):
    with closing(sqlite3.connect(":memory:")) as db:
        # Set and verify enforcement before transactions.
        db.execute("PRAGMA foreign_keys = " + ("ON" if enabled else "OFF"))
        assert db.execute("PRAGMA foreign_keys").fetchone() == (int(enabled),)
        db.executescript("""
            CREATE TABLE categories (id INTEGER PRIMARY KEY);
            INSERT INTO categories VALUES (1);
            CREATE TABLE optional_items (
                id INTEGER PRIMARY KEY,
                category_id INTEGER REFERENCES categories(id)
            );
            CREATE TABLE required_items (
                id INTEGER PRIMARY KEY,
                category_id INTEGER NOT NULL REFERENCES categories(id)
            );
        """)
        print("Foreign keys:", int(enabled))
        for table in ("optional_items", "required_items"):
            statuses = []
            for item_id, category_id in [(1, 1), (2, 99), (3, None)]:
                try:
                    with db:
                        db.execute(f"INSERT INTO {table} VALUES (?, ?)",
                                   (item_id, category_id))
                    statuses.append("accepted")
                except sqlite3.IntegrityError:
                    statuses.append("rejected")
            rows = db.execute(f"SELECT * FROM {table} ORDER BY id").fetchall()
            expected_statuses = ["accepted",
                                 "rejected" if enabled else "accepted",
                                 "rejected" if table == "required_items"
                                 else "accepted"]
            expected_rows = [(1, 1)]
            if not enabled:
                expected_rows.append((2, 99))
            if table == "optional_items":
                expected_rows.append((3, None))
            assert statuses == expected_statuses
            assert rows == expected_rows
            print(table, statuses, rows)

trial(False)
trial(True)</code></pre>
    </div>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">القيد غير مفعّل في اتصال التدريب</strong> رقم 99 يدخل رغم وجود تعريف FK؛ الجدول الإلزامي يرفض NULL بسبب NOT NULL مستقلًا عن المفتاح.</div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">القيد مفعّل ومقروء</strong> رقم 1 يدخل، ورقم 99 يُرفض في الجدولين. NULL تدخل بالاختياري فقط.</div>
    </div>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> هاي توقعات. اقرأ حالة التفعيل، والثلاث محاولات، ومعرّفات الصفوف وقيمها التي بقيت فعليًا في كل جدول. لا تكتفِ بأن الإدخال رجّع خطأ. لو ما شغّلت المثال، اكتب «لم يُنفّذ». لا نفترض إعداد SQLite الافتراضي؛ نضبطه ونقرأه في كل اتصال تدريبي.</p>
    <p class="mt-2 leading-7">المثال الاختياري لتوضيح الفرق فقط، وليس قرارًا بجعل فئة المعدّة اختيارية في BorrowHub. نجاح التجربة لا يثبت تطبيق الترحيل أو قيود PostgreSQL الحقيقية أو سياسة حذف الفئات أو الصلاحيات والتزامن. نفّذ فحوصًا مستقلة على قاعدة اختبار مشروعك المتفق عليها بعد مراجعة المخطط.</p>
    <!-- reader-example-return:erd-foreign-key-local-lab -->
  </section>

  <section class="callout note" aria-labelledby="erd-existing-reference-proof">
    <h4 id="erd-existing-reference-proof" class="text-lg font-black">فحص ERD: القيد صار مفعّل، شو صار بالبيانات القديمة؟</h4>
    <p class="mt-2 leading-7">المختبر السابق فحص الإدخالات الجديدة. لكن عند مراجعة بيانات قديمة أو نسخة مستعادة، رفض إدخال جديد لا يثبت أن كل المراجع الموجودة أصلًا صحيحة. خلّينا نحاكي سجلًا قديمًا يتيمًا: معدّة تشير إلى فئة رقم 99 غير موجودة.</p>
    <p class="mt-2 leading-7"><strong>قبل التشغيل توقّع:</strong> هل تفعيل القيد بعد وجود السجل القديم يحذفه أو يصلحه؟ وهل فحص بنية قاعدة SQLite وحده يكشف المرجع المفقود؟ انسخ المثال إلى ملف تدريب مستقل وشغّله بمفسّر Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>. يستخدم قاعدة ذاكرة فارغة فقط؛ حالة التعطيل جزء من العيّنة الاصطناعية وليس خطوة مقترحة على مشروعك. ما في تنزيل ملف مستقل لهذا المثال.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · existing rows vs enforcement</span><button class="copy-btn" type="button" aria-label="نسخ مثال فحص المراجع القديمة">نسخ</button></div>
      <pre class="code-content"><code>import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    # Synthetic legacy fixture only. Do not disable constraints in a project.
    db.execute("PRAGMA foreign_keys = OFF")
    assert db.execute("PRAGMA foreign_keys").fetchone() == (0,)
    db.executescript("""
        CREATE TABLE categories (id INTEGER PRIMARY KEY);
        INSERT INTO categories VALUES (1);
        CREATE TABLE items (
            id INTEGER PRIMARY KEY,
            category_id INTEGER NOT NULL REFERENCES categories(id)
        );
        INSERT INTO items VALUES (1, 1), (2, 99);
    """)
    db.commit()

    # Change this setting outside an active transaction.
    db.execute("PRAGMA foreign_keys = ON")
    assert db.execute("PRAGMA foreign_keys").fetchone() == (1,)

    integrity = db.execute("PRAGMA integrity_check").fetchall()
    violations = db.execute("PRAGMA foreign_key_check").fetchall()
    assert integrity == [("ok",)]
    assert violations == [("items", 2, "categories", 0)]
    print("integrity_check:", integrity)
    print("foreign_key_check:", violations)

    try:
        with db:
            db.execute("INSERT INTO items VALUES (3, 99)")
    except sqlite3.IntegrityError:
        print("new invalid reference: rejected")
    else:
        raise AssertionError("new invalid reference was accepted")

    rows = db.execute("SELECT * FROM items ORDER BY id").fetchall()
    assert rows == [(1, 1), (2, 99)]
    print("remaining rows:", rows)</code></pre>
    </div>
    <details class="mt-3 -mx-2 rounded-xl border border-[var(--border-color)] px-1 py-2 sm:mx-0 sm:p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اعرض نتيجة الفحص المتوقعة</summary>
      <pre dir="ltr" class="max-w-full whitespace-pre-wrap text-left text-xs leading-6 [overflow-wrap:anywhere]" tabindex="0" aria-label="مخرجات فحص المراجع المتوقعة">integrity_check: [('ok',)]
foreign_key_check: [('items', 2, 'categories', 0)]
new invalid reference: rejected
remaining rows: [(1, 1), (2, 99)]</pre>
      <p class="mt-2 leading-7">الفحص الأول يرجع <bdi dir="ltr"><code>ok</code></bdi>، لكن الثاني يحدد مخالفة في جدول <bdi dir="ltr"><code>items</code></bdi> عند الصف 2 الذي يشير إلى <bdi dir="ltr"><code>categories</code></bdi>. الرقم 0 هنا معرف تعريف القيد في نتيجة الفحص، وليس عدد الأخطاء. القيد المفعّل يرفض الصف الجديد 3، لكنه لا يصلح الصف القديم 2 تلقائيًا. حفظنا الصفوف لنراجعها بدل حذفها أو اختراع فئة بديلة.</p>
    </details>
    <p class="mt-2 leading-7"><strong>وثّقها في مشروعك:</strong> في <bdi dir="ltr"><code>docs/database-review.md</code></bdi> فرّق بين القيد المعلَن وسلوك الإدخالات الجديدة ومراجعة المراجع الموجودة. اعمل الفحص المناسب لمحرك قاعدة مشروعك على نسخة اختبار معزولة ومصرّح بها. سجّل المعرّفات الاصطناعية أو مرجعًا آمنًا، واطلب قرارًا واضحًا للتصحيح بدل إسقاط القيد أو تعبئة قيم مجهولة. المثال لا يفحص PostgreSQL أو الترحيلات أو التزامن لمشروعك، ولا يقرر سياسة تصحيح البيانات. <a href="https://www.sqlite.org/pragma.html#foreign_key_check" target="_blank" rel="noopener noreferrer">مرجع فحص المفاتيح الأجنبية في SQLite</a> · <a href="https://www.sqlite.org/pragma.html#pragma_integrity_check" target="_blank" rel="noopener noreferrer">مرجع فحص سلامة البنية</a>.</p>
    <a href="#erd-foreign-key-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لمختبر تفعيل القيد والإدخالات الجديدة</a>
    <!-- reader-example-return:erd-existing-reference-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="erd-one-to-one-proof">
    <h4 id="erd-one-to-one-proof" class="text-lg font-black">مختبر ERD: المفتاح الأجنبي موجود، بس هل العلاقة واحد لواحد؟</h4>
    <p class="mt-2 leading-7">في مثال تدريبي مستقل، كل إيصال تسليم لازم يرتبط بطلب واحد موجود، وكل طلب ممكن ما يكون إله إيصال بعد، أو يكون إله إيصال واحد على الأكثر. ليست قاعدة BorrowHub المعتمدة؛ استعملها لتفهم الحد الأدنى والحد الأقصى قبل تطبيق شروط مشروعك.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>من الإيصال إلى الطلب</strong><p><bdi dir="ltr"><code>1..1</code></bdi> · كل إيصال يحتاج طلبًا واحدًا. REFERENCES يتحقق من وجود المرجع غير الفارغ، وNOT NULL يفرض وجود قيمة.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>من الطلب إلى الإيصال</strong><p><bdi dir="ltr"><code>0..1</code></bdi> · UNIQUE على request_id يمنع إيصالين لنفس الطلب. لكنه لا يجبر الطلب على وجود إيصال.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>receipt_cardinality_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python receipt_cardinality_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). كل مخطط يستخدم قاعدة SQLite جديدة بالذاكرة، مع تفعيل المفتاح الأجنبي والتحقق منه. نحاول إضافة إيصالين لنفس الطلب، إيصالين بلا قيمة مرجع، ثم إيصال لطلب غائب 99. نقارن الصفوف التي بقيت فعليًا والطلبات بلا إيصال.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · receipt_cardinality_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تعددية الإيصال">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

def trial(label, constraint, expected, expected_rows):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("PRAGMA foreign_keys = ON")
        assert db.execute("PRAGMA foreign_keys").fetchone() == (1,)
        db.executescript("""
            CREATE TABLE requests (id INTEGER PRIMARY KEY);
            INSERT INTO requests VALUES (1), (2);
        """)
        # Only the fixed, authored schema variants below are used.
        db.execute("CREATE TABLE receipts (id INTEGER PRIMARY KEY, "
                   "request_id INTEGER " + constraint +
                   " REFERENCES requests(id))")
        db.commit()

        attempts = [(10, 1), (11, 1), (12, None), (13, None), (14, 99)]
        outcomes = []
        for row in attempts:
            try:
                with db:
                    db.execute("INSERT INTO receipts VALUES (?, ?)", row)
                outcomes.append("OK")
            except sqlite3.IntegrityError:
                outcomes.append("REJECT")

        rows = db.execute("SELECT * FROM receipts ORDER BY id").fetchall()
        without = db.execute("""
            SELECT r.id FROM requests r
            WHERE NOT EXISTS (
                SELECT 1 FROM receipts s WHERE s.request_id = r.id
            )
            ORDER BY r.id
        """).fetchall()
        assert outcomes == expected
        assert rows == expected_rows
        assert without == [(2,)]
        assert db.execute("PRAGMA foreign_key_check").fetchall() == []
        print(label + ":", " / ".join(outcomes))
        print("rows:", rows)
        print("requests without receipt:", without)

trial("FK + NOT NULL", "NOT NULL",
      ["OK", "OK", "REJECT", "REJECT", "REJECT"],
      [(10, 1), (11, 1)])
trial("FK + UNIQUE", "UNIQUE",
      ["OK", "REJECT", "OK", "OK", "REJECT"],
      [(10, 1), (12, None), (13, None)])
trial("FK + UNIQUE + NOT NULL", "UNIQUE NOT NULL",
      ["OK", "REJECT", "REJECT", "REJECT", "REJECT"],
      [(10, 1)])</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة القيود الثلاثة</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><bdi dir="ltr"><code>FK + NOT NULL</code></bdi> · يقبل 10 و11 لنفس الطلب 1. المرجع الصحيح لا يمنع التكرار.</li>
        <li><bdi dir="ltr"><code>FK + UNIQUE</code></bdi> · يرفض الإيصال الثاني للطلب 1، لكن SQLite يقبل الإيصالين 12 و13 بقيمة NULL. التعددية الإلزامية من الإيصال لم تتحقق.</li>
        <li><bdi dir="ltr"><code>FK + UNIQUE + NOT NULL</code></bdi> · يبقى الإيصال 10 فقط للطلب 1. كل القيود تمنع المرجع 99، لكن الطلب 2 يبقى بلا إيصال في الحالات الثلاث.</li>
      </ul>
      <p class="mt-2 leading-7">لو كان العقد يتطلب وجود إيصال لكل طلب بمجرد إنشائه، حتى المخطط الأخير لا يفرض الحد الأدنى من جهة الطلب. يلزم تصميم دورة الإنشاء والحالة والقيود أو المعاملة المناسبة، مع اختبار مستقل. لا تضف إيصالًا وهميًا لتمرير الفحص.</p>
    </details>
    <p class="mt-3 leading-7">وثّق الحدين في كل اتجاه في <bdi dir="ltr"><code>docs/ERD.md</code></bdi> ونتيجة الحالات في <bdi dir="ltr"><code>docs/database-review.md</code></bdi>. المثال يشغّل SQLite محليًا ببيانات اصطناعية متسلسلة، لا يثبت مخطط PostgreSQL أو التزامن أو سياسة حذف الإيصال أو تحقق حالة التسليم. <a href="#erd-foreign-key-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مختبر تفعيل المفتاح الأجنبي</a>.</p>
    <!-- reader-example-return:erd-one-to-one-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="erd-optional-pair-proof">
    <h4 id="erd-optional-pair-proof" class="text-lg font-black">مختبر ERD: موقع التسليم اختياري، بس هل بنقبل نصف المرجع؟</h4>
    <p class="mt-2 leading-7">في نظام تدريبي مستقل، نفترض إن الطلب ممكن ينشأ قبل تحديد مكان التسليم، وإذا تحدّد لازم يشير إلى زوج موجود من الموقع والشباك <bdi dir="ltr">(site_id, counter_id)</bdi>. الزوجان الموجودان هما <bdi dir="ltr">(1, 10)</bdi> و<bdi dir="ltr">(2, 20)</bdi> فقط. لا نعتبر معرفة الموقع وحده تعيينًا لمكان التسليم في هذا العقد الافتراضي؛ لو مشروعك يحتاج تعيين الموقع قبل الشباك فهذه قاعدة مختلفة.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> هل وجود مرجع مركب يمنع <bdi dir="ltr">(1, NULL)</bdi> أو <bdi dir="ltr">(99, NULL)</bdi>؟ هل نضيف NOT NULL لكلا الحقلين حتى لو كان الربط اختياريًا؟</p>
    <p class="mt-2 leading-7">انسخ المقطع الإضافي باسم <bdi dir="ltr">optional_pair_lab.py</bdi> وشغّله بـ Python 3.11+ دون <code dir="ltr">-O</code>. ثلاث قواعد SQLite جديدة بالذاكرة، مع تفعيل المفتاح الأجنبي وفحصه. في المخطط الأول لدينا المرجع المركب فقط، دون مرجع منفصل للموقع. في الثاني نضيف شرطًا يفرض غياب القيمتين معًا أو وجودهما معًا، وفي الثالث نجعلهما إلزاميتين.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · optional_pair_lab.py · SQLite</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اكتمال المرجع المركب">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

# id, location site, pickup counter
attempts = [
    (1, 1, 10),       # existing pair
    (2, 1, 20),       # wrong pair, both values exist separately
    (3, None, None),  # no assignment yet
    (4, 1, None),     # incomplete pair
    (5, None, 20),    # incomplete pair
    (6, 99, None),    # even an unknown site can bypass the FK
    (7, 2, 20),       # second existing pair
]
cases = [
    ("FK only", "", "", [1, 3, 4, 5, 6, 7]),
    ("optional complete pair", "",
     ", CHECK ((site_id IS NULL) = (counter_id IS NULL))", [1, 3, 7]),
    ("required pair", "NOT NULL", "", [1, 7]),
]
for label, required, extra, accepted in cases:
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("PRAGMA foreign_keys = ON")
        assert db.execute("PRAGMA foreign_keys").fetchone() == (1,)
        db.executescript("""
            CREATE TABLE pickup_counters (
                site_id INTEGER NOT NULL,
                counter_id INTEGER NOT NULL,
                PRIMARY KEY (site_id, counter_id)
            );
            INSERT INTO pickup_counters VALUES (1, 10), (2, 20);
        """)
        db.execute(f"""
            CREATE TABLE requests (
                id INTEGER PRIMARY KEY,
                site_id INTEGER {required},
                counter_id INTEGER {required},
                FOREIGN KEY (site_id, counter_id)
                    REFERENCES pickup_counters(site_id, counter_id)
                {extra}
            )
        """)
        outcomes = []
        for row in attempts:
            try:
                with db:
                    db.execute("INSERT INTO requests VALUES (?, ?, ?)", row)
                outcomes.append("OK")
            except sqlite3.IntegrityError:
                outcomes.append("REJECT")
        rows = db.execute("SELECT * FROM requests ORDER BY id").fetchall()
        assert rows == [row for row in attempts if row[0] in accepted]
        assert outcomes == ["OK" if row[0] in accepted else "REJECT"
                            for row in attempts]
        violations = db.execute("PRAGMA foreign_key_check").fetchall()
        assert violations == []
        print(label + ":", " / ".join(outcomes))
        print("rows:", rows)
        print("foreign_key_check:", violations)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اقرأ نتيجة ٧ محاولات لكل مخطط</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">FK only</bdi>: يرفض الزوج الكامل الخاطئ (1, 20)، لكنه يقبل الطلبات 3 و4 و5 و6 لأن عنصرًا واحدًا على الأقل NULL. حتى موقع 99 غير موجود يمر في الزوج الناقص هنا.</li>
        <li><bdi dir="ltr">optional complete pair</bdi>: يبقى الطلبان 1 و7 ذوا الربط الصحيح والطلب 3 بلا تعيين. الطلبات الناقصة تُرفض. شرط <code dir="ltr">IS NULL</code> يفحص غياب كل قيمة بمنطق صحيح أو خاطئ، ثم يقارن النتيجتين.</li>
        <li><bdi dir="ltr">required pair</bdi>: يبقى الطلبان 1 و7 فقط؛ هذا يرفض حتى غياب التعيين الكامل، لذلك لا يناسب العقد الاختياري المفترض.</li>
      </ol>
      <p class="mt-2 leading-7">فحص <bdi dir="ltr">foreign_key_check</bdi> فارغ في الحالات الثلاث، رغم أن المخطط الأول قبل بيانات تخالف قاعدة اكتمال الزوج. نجاح فحص المفتاح الأجنبي وحده ليس دليلًا على مطابقة المتطلب.</p>
    </details>
    <p class="mt-2 leading-7">وثّق معنى الغياب وقرار الإلزام في <bdi dir="ltr">docs/ERD.md</bdi> ونتائج الإدخالات الفعلية في <bdi dir="ltr">docs/database-review.md</bdi>. لا تختلق قيمة مكان مفقودة لتتجاوز القيد. المثال لا يثبت سلوك PostgreSQL أو تطبيق ترحيل أو صلاحيات أو تزامن أو سياسة مشروعك؛ اختبر المحرك المقصود مع قاعدة اختبار مأذونة. <a href="https://www.sqlite.org/foreignkeys.html" class="underline">مرجع SQLite للمفاتيح الأجنبية المركبة</a> · <a href="/learn/dbml-dbdiagram-io#dbml-composite-scope-proof" class="inline-flex min-h-11 items-center underline">قارن بالمرجع المركب في DBML</a>.</p>
    <!-- reader-example-return:erd-optional-pair-proof -->
  </section>


  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="erd-partial-unique-proof">
    <h4 id="erd-partial-unique-proof" class="text-lg font-black">مختبر ERD: كيف نمنع تعيينين نشطين ونحتفظ بتاريخ المعدّة؟</h4>
    <p class="mt-2 leading-7">نفترض عقدًا تدريبيًا لوحدة مادية تحمل رقمًا تسلسليًا: يسمح بتعيين نشط واحد فقط للوحدة، سواء كانت محجوزة <bdi dir="ltr">held</bdi> أو خرجت <bdi dir="ltr">out</bdi>. بعد إغلاق التعيين <bdi dir="ltr">closed</bdi> يبقى سجله محفوظًا ويمكن تعيين الوحدة من جديد. هذه قاعدة افتراضية وليست سياسة BorrowHub أو مشروعك.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو جعلنا الرقم التسلسلي فريدًا في جدول التاريخ، هل نقبل سجلين مغلقين؟ ولو جعلنا الزوج (الرقم، الحالة) فريدًا، هل يمنع ذلك وجود held وout في نفس الوقت لنفس الوحدة؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>active_assignment_lab.py</code></bdi> وشغّله بـ Python 3.11+ دون <code dir="ltr">-O</code>. كل تجربة تستخدم SQLite جديدة في الذاكرة. نقارن المعرّفات والصفوف كاملة، لا عدد الصفوف فقط. حالة السجل إلزامية ومحصورة بالقيم الثلاث؛ لا نسمح بقيمة مجهولة تتجاوز شرط الفهرس.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · active_assignment_lab.py · SQLite</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التفرّد المشروط">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

# Fictional single-unit assignment history, not a product policy.
attempts = [
    (1, "S1", "closed"), (2, "S1", "closed"),
    (3, "S1", "held"), (4, "S1", "out"),
    (5, "S2", "held"), (6, "S3", "other"),
    (7, "S4", None),
]
partial = """CREATE UNIQUE INDEX only_active ON assignments(serial)
             WHERE state IN ('held', 'out')"""
cases = [
    ("no index", "", [1, 2, 3, 4, 5]),
    ("unique serial", "CREATE UNIQUE INDEX u ON assignments(serial)", [1, 5]),
    ("unique pair", "CREATE UNIQUE INDEX u ON assignments(serial, state)", [1, 3, 4, 5]),
    ("active only", partial, [1, 2, 3, 5]),
]

def insert(db, row):
    try:
        with db:
            db.execute("INSERT INTO assignments VALUES (?, ?, ?)", row)
        return True
    except sqlite3.IntegrityError:
        return False

def rows(db):
    return db.execute("SELECT * FROM assignments ORDER BY id").fetchall()

for label, index, accepted in cases:
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("""CREATE TABLE assignments (
            id INTEGER PRIMARY KEY,
            serial TEXT NOT NULL,
            state TEXT NOT NULL CHECK (state IN ('held', 'out', 'closed'))
        )""")
        if index:
            db.execute(index)
        actual = [row[0] for row in attempts if insert(db, row)]
        assert actual == accepted, (label, actual, accepted)
        assert rows(db) == [r for r in attempts if r[0] in accepted]
        print(label + ":", actual)
        if label != "active only":
            continue
        # Closing the previous assignment frees the active slot.
        with db:
            db.execute("UPDATE assignments SET state='closed' WHERE id=3")
        inserted = insert(db, attempts[3])
        assert inserted
        before = [(1, "S1", "closed"), (2, "S1", "closed"),
                  (3, "S1", "closed"), (4, "S1", "out"),
                  (5, "S2", "held")]
        assert rows(db) == before
        print("after close and reassign:", rows(db))
        rejected = False
        try:
            with db:
                db.execute("UPDATE assignments SET state='held' WHERE id=2")
        except sqlite3.IntegrityError:
            rejected = True
        assert rejected and rows(db) == before
        print("reopen conflict: rejected; history unchanged")

print("SQLite fixture only; product tests NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة كل قيد وتغيّر الحالة</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li>بلا فهرس فريد: تُقبل المعرّفات 1 و2 و3 و4 و5. الوحدة S1 لها تعيينان نشطان؛ القاعدة لم تتحقق.</li>
        <li><bdi dir="ltr">UNIQUE(serial)</bdi>: يُقبل 1 و5 فقط. منعنا حتى تاريخًا مغلقًا ثانيًا وتعيين S1 الجديد.</li>
        <li><bdi dir="ltr">UNIQUE(serial, state)</bdi>: يُقبل 1 و3 و4 و5. يفشل في حفظ التاريخ المغلق المتكرر، ويسمح بحالتين نشطتين مختلفتين لنفس الوحدة.</li>
        <li>الفهرس الفريد المشروط <bdi dir="ltr">WHERE state IN ('held', 'out')</bdi>: يُقبل 1 و2 و3 و5، ويُرفض 4؛ التاريخ لا يدخل الفهرس بينما الحالتان النشطتان تتنافسان على الرقم نفسه. بعد إغلاق 3 يقبل 4؛ محاولة إعادة فتح 2 تُرفض وتظل الصفوف السابقة كما هي. القيد يطبق على الإدخال والتعديل.</li>
      </ul>
      <p class="mt-2 leading-7">المحاولتان 6 و7 تُرفضان في كل التجارب بسبب قيود الحالة، وليس بسبب التفرد. إذا تغيرت قائمة الحالات النشطة، راجع شرط الفهرس وحالات الفحص معًا.</p>
    </details>
    <p class="mt-3 leading-7">في مشروعك وثّق معنى «نشط»، وحدد هوية الوحدة، وجرّب تعيينين مغلقين، حالتين نشطتين مختلفتين، إغلاقًا وإعادة فتح متعارضة في <bdi dir="ltr">docs/database-review.md</bdi>. هذا فحص SQLite متسلسل ببيانات اصطناعية؛ لم نفحص PostgreSQL أو طلبين متزامنين أو انتقالات الحالة الكاملة أو ترحيلًا. لا يحل الفهرس محل قواعد الانتقال أو الصلاحيات. <a href="#erd-one-to-one-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق عن التفرّد الدائم (واحد لواحد)</a>.</p>
    <!-- reader-example-return:erd-partial-unique-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="erd-postgres-null-unique-proof">
    <h4 id="erd-postgres-null-unique-proof" class="text-lg font-black">مختبر PostgreSQL: هل UNIQUE يمنع تكرار NULL؟</h4>
    <p class="mt-2 leading-7">لنفترض سجلات تدريبية تخص فرقًا ولها مرجع خارجي اختياري. المرجع المعروف يجب أن يكون فريدًا داخل الفريق. لكن ماذا تريد للمرجع المجهول (NULL)؟ هل يسمح بعدّة سجلات مؤقتة للفريق أم سجل واحد فقط بانتظار المرجع؟ أم المرجع مطلوب من البداية؟ هذه ثلاث قواعد مختلفة يجب أن يحددها المتطلب قبل اختيار القيد المركب، لا افتراض في BorrowHub.</p>
    <p class="mt-2 leading-7">في PostgreSQL، <code dir="ltr">UNIQUE (team, ref)</code> افتراضيًا يسمح بتكرار NULL في المكوّن الاختياري. <code dir="ltr">UNIQUE NULLS NOT DISTINCT (team, ref)</code> (متاح منذ PostgreSQL 15) يعامل NULL كغير متميز عند فحص التفرد، فيسمح بمرجع مجهول واحد لكل فريق في هذا المثال. هذا لا يعني تحويل NULL إلى نص أو قيمة رقمية، ولا يغيّر قواعد مقارنة SQL الأخرى. وإذا كان المرجع يجب أن يكون موجودًا منذ الإدخال، استخدم قيد <code dir="ltr">NOT NULL</code> وفق المتطلب. وفي تجربة مستقلة ننتقل من قيد التفرّد إلى مفتاح أجنبي مركب: هل يجوز أن يكون أحد جزأيه مجهولًا دون الآخر؟</p>
    <p class="mt-2 leading-7">جرّب محرك PostgreSQL مضمّنًا عبر WASM: في تشغيل المرجع <bdi dir="ltr">PGlite 0.6.4</bdi> ومحرك يبلغ عن <bdi dir="ltr">19.0</bdi> على Node.js 24. في مجلد تدريب جديد مستقل، جهّز npm، ثم نفّذ <code dir="ltr">npm init -y</code> و<code dir="ltr">npm install --save-exact @electric-sql/pglite@0.6.4</code> (يحتاج إنترنت أول تثبيت). انسخ إلى <code dir="ltr">postgres_unique_null_lab.mjs</code> وشغّل <code dir="ltr">node postgres_unique_null_lab.mjs</code>. قاعدة الذاكرة لا تتصل بمشروعك ولا تحتاج Docker أو خادم خارجي.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_unique_null_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر PostgreSQL للتفرّد وNULL">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const cases = [
  // ID, team, optional external reference, default accepts, strict accepts
  [1, "A", null, true, true],
  [2, "A", null, true, false],
  [3, "B", null, true, true],
  [4, "A", "R-1", true, true],
  [5, "A", "R-1", false, false],
  [6, "B", "R-1", true, true],
  [7, "A", "", true, true],
  [8, "A", "", false, false],
];

try {
  await db.exec(
    "CREATE TABLE ordinary (id INTEGER PRIMARY KEY, team TEXT NOT NULL, ref TEXT, " +
    "UNIQUE (team, ref));" +
    "CREATE TABLE one_pending (id INTEGER PRIMARY KEY, team TEXT NOT NULL, ref TEXT, " +
    "UNIQUE NULLS NOT DISTINCT (team, ref));" +
    "CREATE TABLE required_ref (id INTEGER PRIMARY KEY, ref TEXT NOT NULL UNIQUE);"
  );
  for (const [id, team, ref, ordinaryOK, pendingOK] of cases) {
    const params = [id, team, ref];
    // Table names are fixed lab identifiers, not user inputs.
    for (const [table, accepted] of [["ordinary", ordinaryOK], ["one_pending", pendingOK]]) {
      const insert = () =&gt; db.query(
        "INSERT INTO " + table + " VALUES ($1, $2, $3)", params
      );
      if (accepted) await insert();
      else await assert.rejects(insert, { code: "23505" });
    }
    console.log(id, team, JSON.stringify(ref),
      ordinaryOK ? "accepted" : "rejected",
      pendingOK ? "accepted" : "rejected");
  }

  const ordinary = (await db.query("SELECT id, team, ref FROM ordinary ORDER BY id")).rows;
  const pending = (await db.query("SELECT id, team, ref FROM one_pending ORDER BY id")).rows;
  assert.deepEqual(ordinary, [
    { id: 1, team: "A", ref: null }, { id: 2, team: "A", ref: null },
    { id: 3, team: "B", ref: null }, { id: 4, team: "A", ref: "R-1" },
    { id: 6, team: "B", ref: "R-1" }, { id: 7, team: "A", ref: "" },
  ]);
  assert.deepEqual(pending, [
    { id: 1, team: "A", ref: null }, { id: 3, team: "B", ref: null },
    { id: 4, team: "A", ref: "R-1" }, { id: 6, team: "B", ref: "R-1" },
    { id: 7, team: "A", ref: "" },
  ]);
  await assert.rejects(
    () =&gt; db.query("INSERT INTO required_ref VALUES (1, NULL)"),
    { code: "23502" }
  );
  assert.deepEqual((await db.query("SELECT id FROM required_ref")).rows, []);
  console.log("NOT NULL rejects first missing ref; no row stored");
  console.log("exact rows: ordinary=6, one_pending=5, required=0");

  // Independent relationship fixture: the two key parts identify one parent.
  await db.exec(
    "CREATE TABLE parent_ref (team TEXT, ref TEXT, PRIMARY KEY (team, ref));" +
    "INSERT INTO parent_ref VALUES ('A','R-1'),('B','R-2');" +
    "CREATE TABLE child_simple (id INTEGER PRIMARY KEY, team TEXT, ref TEXT, " +
    "FOREIGN KEY (team, ref) REFERENCES parent_ref(team, ref) MATCH SIMPLE);" +
    "CREATE TABLE child_full (id INTEGER PRIMARY KEY, team TEXT, ref TEXT, " +
    "FOREIGN KEY (team, ref) REFERENCES parent_ref(team, ref) MATCH FULL);" +
    "CREATE TABLE child_required (id INTEGER PRIMARY KEY, team TEXT NOT NULL, ref TEXT NOT NULL, " +
    "FOREIGN KEY (team, ref) REFERENCES parent_ref(team, ref) MATCH FULL);"
  );
  const relationCases = [
    [1, "A", "R-1", "accepted", "accepted", "accepted"],
    [2, "B", "R-1", "23503", "23503", "23503"],
    [3, "A", null, "accepted", "23503", "23502"],
    [4, null, "R-1", "accepted", "23503", "23502"],
    [5, null, null, "accepted", "accepted", "23502"],
    [6, "B", "R-2", "accepted", "accepted", "accepted"],
  ];
  for (const [id, team, ref, simple, full, required] of relationCases) {
    for (const [table, outcome] of [
      ["child_simple", simple], ["child_full", full], ["child_required", required],
    ]) {
      const insert = () =&gt; db.query("INSERT INTO " + table + " VALUES ($1,$2,$3)", [id, team, ref]);
      if (outcome === "accepted") await insert();
      else await assert.rejects(insert, { code: outcome });
    }
    console.log("FK", id, JSON.stringify([team, ref]), simple, full, required);
  }
  const read = async (table) =&gt; (await db.query("SELECT id,team,ref FROM " + table + " ORDER BY id")).rows;
  const linked = [{id: 1, team: "A", ref: "R-1"}, {id: 6, team: "B", ref: "R-2"}];
  assert.deepEqual(await read("child_simple"), [
    linked[0], {id: 3, team: "A", ref: null}, {id: 4, team: null, ref: "R-1"},
    {id: 5, team: null, ref: null}, linked[1],
  ]);
  assert.deepEqual(await read("child_full"), [
    linked[0], {id: 5, team: null, ref: null}, linked[1],
  ]);
  assert.deepEqual(await read("child_required"), linked);
  assert.deepEqual((await db.query("SELECT team,ref FROM parent_ref ORDER BY team")).rows,
    [{team: "A", ref: "R-1"}, {team: "B", ref: "R-2"}]);
  console.log("FK exact rows: simple=5, full=3, required=2");
} finally {
  await db.close();
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الصفوف المقبولة تحت كل قاعدة</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>سجلان بمرجع NULL للفريق A: يقبلهما UNIQUE الافتراضي، ويقبل القيد الثاني الأول فقط ويرفض الثاني بالرمز <bdi dir="ltr">23505</bdi>. يُقبل NULL للفريق B أيضًا تحت القيدين لأن المفتاح مركب.</li>
        <li>المرجع <bdi dir="ltr">R-1</bdi> يتكرر داخل الفريق A فيُرفض تحت القيدين، لكنه يقبل للفريق B. لا تحوّل القيد إلى فريد على ref وحده إذا كان نطاقه الفريق.</li>
        <li>النص الفارغ <bdi dir="ltr">""</bdi> قيمة غير NULL؛ يقبله المثال مرة واحدة ثم يرفض تكراره في نفس الفريق. إذا كان النص الفارغ غير صالح، فهذه قاعدة أخرى تحتاج تحققًا خاصًا.</li>
        <li>قيد NOT NULL في الجدول الثالث يرفض أول مرجع مجهول بالرمز <bdi dir="ltr">23502</bdi>. القراءة النهائية تتحقق من كل المعرّفات والقيم: 6 صفوف تحت القيد الافتراضي، و5 تحت القيد الثاني، ولا صف في الجدول الثالث.</li>
        <li>علاقة مستقلة: الأب يملك (A,R-1) و(B,R-2) فقط. كل القيود الأجنبية ترفض (B,R-1) بـ23503 رغم وجود R-1 لفريق آخر. MATCH SIMPLE يسمح بغياب أحد الجزأين أو كليهما؛ لا يعني ذلك وجود أب مطابق. MATCH FULL يرفض غياب جزء واحد بـ23503 لكنه يسمح بكلا الجزأين NULL إذا كانت العلاقة اختيارية. إضافة NOT NULL للجزأين ترفض أي غياب بـ23502. نقرأ 5 و3 وصفين بالمعرّفات والقيم الدقيقة ونثبت بقاء صفّي الأب دون تغيير.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">اكتب في <code dir="ltr">docs/database-review.md</code> هل الغياب مسموح، وكم سجلًا يُسمح به لكل نطاق، وما معنى النص الفارغ، وهل غياب العلاقة يتطلب غياب كل أجزاء المفتاح أم العلاقة إلزامية، ثم اختبر القيم نفسها على محرك مشروعك. <a href="#erd-partial-unique-proof" class="underline">قارن الفهرس الفريد المشروط لتاريخ التعيينات</a> فهو يحمي قاعدة مختلفة. المختبر متسلسل على محرك مضمّن في الذاكرة؛ لا يثبت ترحيلًا أو قفلًا أو أداءً أو خادم PostgreSQL شبكيًا. مرجع: <a href="https://www.postgresql.org/docs/19/ddl-constraints.html" class="underline">PostgreSQL: القيود الفريدة</a> · <a href="https://pglite.dev/docs/about" class="underline">PGlite</a>. إذا تعذر التشغيل سجّل «لم يُنفّذ».</p>
    <!-- reader-example-return:erd-postgres-null-unique-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="erd-postgres-overlap-proof">
    <h4 id="erd-postgres-overlap-proof" class="text-lg font-black">مختبر PostgreSQL: كيف تمنع حجز المشرف أو المحطة مرتين؟</h4>
    <p class="mt-2 leading-7">نكمل مثال مواعيد الفحص الافتراضي من <a href="/learn/srs#srs-shared-resource-overlap" class="inline-flex min-h-[44px] items-center font-bold underline">تدريب SRS لتعارض الموردين</a>. كل موعد مؤكّد يحجز المشرف والمحطة بشكل مستقل؛ تداخل أي مورد مرفوض. نستخدم أرقامًا للدقائق منذ بدء اليوم التدريبي نفسه، وفترات نصف مفتوحة <bdi dir="ltr"><code>[start, end)</code></bdi>، ولا نحجز المورد للموعد الملغى. هذا عقد تدريبي محدود، مش سياسة مشروع معتمدة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>قيد واحد على الزوج</strong><p class="mt-1 text-sm leading-7">يفحص تطابق المشرف والمحطة معًا مع تداخل المدة. يسمح خطأً بحجز نفس المشرف في محطة ثانية أو نفس المحطة مع مشرف ثانٍ.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>قيدان مستقلان</strong><p class="mt-1 text-sm leading-7">قيد EXCLUDE للمشرف والمدة، وآخر للمحطة والمدة. رفض أي قيد يمنع العملية. كلاهما ينطبق على الحالة confirmed فقط في عقد العينة.</p></div>
    </div>
    <p class="mt-2 leading-7">في PostgreSQL يستخدم قيد الاستبعاد <bdi dir="ltr"><code>EXCLUDE USING gist</code></bdi> لمقارنة المدى المتداخل؛ نحتاج الامتداد <bdi dir="ltr"><code>btree_gist</code></bdi> لمقارنة معرّفات الموارد الصحيحة بالمساواة ضمن GiST. نطاق <bdi dir="ltr"><code>int4range</code></bdi> يمثل الدقائق، وقيد CHECK يرفض نهاية لا تتبع البداية أو قيمة خارج اليوم. الحقول غير فارغة؛ قرار الفترات متعددة الأيام والتوقيت الزمني والصلاحيات يحتاج عقدًا منفصلًا.</p>
    <p class="mt-2 leading-7"><strong>جرّب:</strong> في مجلد تدريب مستقل على Node.js 24، جهّز <bdi dir="ltr"><code>npm init -y</code></bdi> ثم <bdi dir="ltr"><code>npm install --save-exact @electric-sql/pglite@0.6.4</code></bdi> (إنترنت للتثبيت الأول فقط). الامتداد جزء من الحزمة في تشغيل العينة. انسخ <bdi dir="ltr"><code>postgres_resource_overlap_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node postgres_resource_overlap_lab.mjs</code></bdi>. قاعدة جديدة بالذاكرة فقط، لا PostgreSQL خارجي أو Docker؛ تعاد لقطة الجدول الاصطناعي قبل كل حالة بشكل مقصود.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_resource_overlap_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر قيدي تعارض الموردين">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { btree_gist } from "@electric-sql/pglite/contrib/btree_gist";

const db = new PGlite("memory://", { extensions: { btree_gist } });
const common = "id TEXT PRIMARY KEY, reviewer INTEGER NOT NULL, " +
  "bench INTEGER NOT NULL, start_min INTEGER NOT NULL, end_min INTEGER NOT NULL, " +
  "status TEXT NOT NULL CHECK (status IN ('confirmed','cancelled')), " +
  "CHECK (start_min &gt;= 0 AND end_min &lt;= 1440 AND start_min &lt; end_min)";
const period = "int4range(start_min,end_min,'[)') WITH &amp;&amp;";
const base = [
  ["A1", 1, 1, 540, 570, "confirmed"],
  ["A2", 3, 3, 540, 570, "cancelled"],
];
// Cases from the fictional SRS; reset the same fixture each time.
const cases = [
  ["C1", 1, 2, 550, 560, "ACCEPTED", "23P01"],
  ["C2", 2, 1, 550, 560, "ACCEPTED", "23P01"],
  ["C3", 1, 1, 550, 560, "23P01", "23P01"],
  ["C4", 2, 2, 550, 560, "ACCEPTED", "ACCEPTED"],
  ["C5", 1, 1, 570, 585, "ACCEPTED", "ACCEPTED"],
  ["C6", 3, 3, 550, 560, "ACCEPTED", "ACCEPTED"],
  ["C7", 2, 2, 570, 570, "23514", "23514"],
];

async function rows(table) {
  const { rows: result } = await db.query(
    "SELECT id,reviewer,bench,start_min,end_min,status FROM " + table + " ORDER BY id"
  );
  return result.map(r =&gt; [r.id,r.reviewer,r.bench,r.start_min,r.end_min,r.status]);
}
async function insert(table, row) {
  await db.query("INSERT INTO " + table + " VALUES ($1,$2,$3,$4,$5,$6)", row);
}
async function reset(table) {
  // Fixed synthetic table names only; never a project database.
  await db.exec("DELETE FROM " + table);
  for (const row of base) await insert(table, row);
  assert.deepEqual(await rows(table), base);
}
async function attempt(action) {
  try { await action(); return "ACCEPTED"; }
  catch (error) {
    if (!["23P01", "23514"].includes(error.code)) throw error;
    return error.code;
  }
}
async function caseResult(table, candidate, expected) {
  await reset(table);
  const actual = await attempt(() =&gt; insert(table,candidate));
  assert.equal(actual, expected, table + " " + candidate.join("/"));
  assert.deepEqual(await rows(table), actual==="ACCEPTED" ? [...base,candidate] : base);
  return actual;
}

try {
  await db.exec("CREATE EXTENSION btree_gist");
  await db.exec("CREATE TABLE pair_only (" + common +
    ", CONSTRAINT pair_overlap EXCLUDE USING gist (reviewer WITH =, bench WITH =, " +
    period + ") WHERE (status='confirmed'))");
  await db.exec("CREATE TABLE independent (" + common +
    ", CONSTRAINT reviewer_overlap EXCLUDE USING gist (reviewer WITH =, " +
    period + ") WHERE (status='confirmed')" +
    ", CONSTRAINT bench_overlap EXCLUDE USING gist (bench WITH =, " +
    period + ") WHERE (status='confirmed'))");
  for (const [id,r,b,start,end,pairExpected,independentExpected] of cases) {
    const candidate = ["N", r,b,start,end,"confirmed"];
    const pair = await caseResult("pair_only",candidate,pairExpected);
    const independent = await caseResult("independent",candidate,independentExpected);
    console.log(id + " pair=" + pair + " independent=" + independent);
  }

  await reset("independent");
  const original = ["N",2,2,550,560,"confirmed"];
  await insert("independent",original);
  assert.equal(await attempt(() =&gt; db.exec(
    "UPDATE independent SET reviewer=1 WHERE id='N'"
  )), "23P01");
  assert.deepEqual(await rows("independent"), [...base, original]);
  console.log("reschedule rejected; N unchanged");

  await db.exec("UPDATE independent SET reviewer=1,status='cancelled' WHERE id='N'");
  const cancelled = ["N",1,2,550,560,"cancelled"];
  assert.deepEqual(await rows("independent"), [...base,cancelled]);
  assert.equal(await attempt(() =&gt; db.exec(
    "UPDATE independent SET status='confirmed' WHERE id='N'"
  )), "23P01");
  assert.deepEqual(await rows("independent"), [...base,cancelled]);
  console.log("reactivation rejected; N remains cancelled");
  console.log("PGlite fixture only; concurrency, API and external PostgreSQL NOT RUN");
} finally {
  await db.close();
}
</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الإدخال وتعديل الموعد</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>C1 وC2: القيد المركب وحده يقبل الطلبين خطأً؛ القيدان المستقلان يرفضان برمز <bdi dir="ltr">23P01</bdi> وتؤكد القراءة أن A1 وA2 بقيا دون تغيير. C3 يُرفض بالتصميمين لأن الموردين نفسيهما يتداخلان.</li>
        <li>C4–C6 تُقبل في العينة: مختلفا الموردين، أو البداية عند نهاية A1، أو موردان كان موعدهما ملغًى. القراءة تفحص المعرّف والمشرف والمحطة والبداية والنهاية والحالة، لا العدد فقط.</li>
        <li>C7: مدة صفر، يرفضها CHECK برمز <bdi dir="ltr">23514</bdi>؛ لا يجوز اعتبارها فترة متاحة لأنها فارغة.</li>
        <li>تعديل موعد N المؤكّد إلى مشرف مشغول يُرفض، وتبقى كل قيم N الأصلية. بعد إلغائه يُسمح بتغيير المشرف؛ إعادة تفعيله مؤكّدًا تُرفض، والقراءة تثبت بقاء N ملغًى. القيد ينطبق على الكتابة الجديدة وتحديث السجل، لا على مسار الإنشاء فقط.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>جرّب كسر العقد:</strong> اجعل قيد المشرف يطلب المحطة ذاتها أيضًا، أو قيد المحطة يطلب المشرف نفسه، أو غيّر حد الفترة إلى مغلق من الطرفين، أو اشمل الموعد الملغى في القيد. التأكيدات تفحص نتائج الحالات السبعة والصفوف الدقيقة. سجّل في <bdi dir="ltr"><code>docs/database-review.md</code></bdi> شروط الموردين ونطاق القيد والحالات التي تحجزهما ونتائج الإدخال والتعديل والرفض. هذه فحوص متسلسلة على محرك مضمّن واتصال واحد، لا اختبار تزامن أو ترحيل أو صلاحية أو API أو PostgreSQL خارجي. لا تطبق القيود على قاعدة مهمة من غير مراجعة بياناتها وإصدار المحرك وتوافق الامتداد. في حالة تعذر التنفيذ سجّل «لم يُنفّذ». مثال للنسخ، لا تنزيل مستقل.</p>
    <p class="mt-2"><a href="/learn/production/15#qa-proof-shared-resource-scope" class="inline-flex min-h-[44px] items-center font-bold underline">تابع حدود دليل القيد والواجهة في محاضرة الاختبار ١٥ (تحتاج اتصالًا)</a></p>
    <!-- reader-example-return:erd-postgres-overlap-proof -->
  </section>

  <!-- 3. Critical Audit Questions & Concurrency / Race Conditions -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. أسئلة التدقيق الهندسي وحالات التزامن (Concurrency & Race Conditions)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      المخطط الصحيح نحوياً قد ينهار وظيفياً إذا أهمل حالات التزامن وحسابات المخزون المتزامنة. قبل اعتماد المخطط، يجب الإجابة عن الأسئلة الصارمة التالية:
    </p>

    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>معادلة المخزون الذرية ومنع التضارب في BorrowHub</span>
      </div>
      <p class="leading-7">
        في أنظمة إدارة الأصول والاستعارة، يجب أن تتطابق كميات المخزون دائماً وفق المعادلة الثابتة:<br>
        <code>total_count = available_count + reserved_count + borrowed_count + damaged_count</code><br>
        <strong>خطر حالة السباق (Race Condition):</strong> إذا طلب طالبان نفس الجهاز المتوفر منه نسخة واحدة في نفس اللحظة، لا يجوز الاعتماد على فحص الواجهة فقط، بل يجب إحاطة التحديث بحركات ذرية (Atomic Transaction) وقفل تشاؤمي أو فحص شرطي في قاعدة البيانات: <code>UPDATE equipment SET available_count = available_count - 1, reserved_count = reserved_count + 1 WHERE id = :id AND available_count &gt; 0</code>.
      </p>
    </div>
  </div>

  <!-- 4. Case Study: BorrowHub Relational Model -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. دراسة حالة BorrowHub: النموذج العلائقي لنطاق MVP</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يتكون نموذج بيانات دراسة حالة <strong>BorrowHub</strong> لنطاق النسخة الأولى (MVP) من خمسة جداول علائقية منضبطة:
    </p>

    <ul class="space-y-2 pr-4 leading-7 text-[var(--text-muted)] list-disc list-inside my-4">
      <li><strong><code>users</code>:</strong> بيانات حساب الطالب ومسؤول المعمل، الأدوار (STUDENT / LAB_ADMIN)، وحالة الحساب (ACTIVE / SUSPENDED).</li>
      <li><strong><code>equipment_categories</code>:</strong> تصنيف الأجهزة والمعدات المعملية (مثل الإلكترونيات، الروبوتات، الحساسات).</li>
      <li><strong><code>equipment</code>:</strong> تفاصيل المعدة ورقم الطراز وكميات المخزون المفصلة (total, available, reserved, borrowed, damaged).</li>
      <li><strong><code>loan_requests</code>:</strong> طلبات الاستعارة ومواعيد التسليم والإرجاع، والحالة (PENDING, APPROVED, REJECTED, PICKED_UP, RETURNED).</li>
      <li><strong><code>loan_action_logs</code>:</strong> سجل غير قابل للتعديل (Audit Log) يوثق كل إجراء حدث على الطلب (من الفاعل، متى، ونوع الإجراء).</li>
    </ul>

    <!-- Mermaid ERD Diagram Code Block -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (erDiagram) — كود مخطط العلاقات العلائقي لمشروع BorrowHub</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود Mermaid ERD">نسخ</button>
      </div>
      <pre class="code-content"><code>erDiagram
    users ||--o{ loan_requests : "submits"
    users ||--o{ loan_action_logs : "performs"
    equipment_categories ||--o{ equipment : "categorizes"
    equipment ||--o{ loan_requests : "reserved_in"
    loan_requests ||--o{ loan_action_logs : "logged_in"

    users {
        uuid id PK
        string full_name "NOT NULL"
        string email UK "NOT NULL"
        string role "CHECK role IN ('STUDENT', 'LAB_ADMIN')"
        string status "CHECK status IN ('ACTIVE', 'SUSPENDED')"
        datetime created_at
    }

    equipment_categories {
        uuid id PK
        string name "NOT NULL UNIQUE"
        string description
        string icon
    }

    equipment {
        uuid id PK
        uuid category_id FK "NOT NULL"
        string name "NOT NULL"
        string model_number
        int total_count "CHECK >= 0"
        int available_count "CHECK >= 0"
        int reserved_count "CHECK >= 0"
        int borrowed_count "CHECK >= 0"
        int damaged_count "CHECK >= 0"
        datetime created_at
    }

    loan_requests {
        uuid id PK
        uuid user_id FK "NOT NULL"
        uuid equipment_id FK "NOT NULL"
        string status "CHECK IN ('PENDING','APPROVED','REJECTED','PICKED_UP','RETURNED')"
        datetime requested_at "NOT NULL"
        datetime due_date "NOT NULL"
        datetime picked_up_at
        datetime returned_at
    }

    loan_action_logs {
        uuid id PK
        uuid loan_request_id FK "NOT NULL"
        uuid actor_id FK "NOT NULL"
        string action_type "NOT NULL"
        string notes
        datetime created_at "NOT NULL"
    }</code></pre>
    </div>
  </div>

  <!-- 5. Approved Prompts for ERD and Quality Review -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. البرومبتات الهندسية المعتمدة لتصميم ومراجعة قاعدة البيانات</h3>

    <!-- Prompt 12 -->
    <div class="prompt-section my-4">
      <div class="prompt-heading">
        <h4 class="text-base font-black text-[var(--text-main)]">البرومبت 12: توليد ERD بصيغتي DBML و Mermaid</h4>
        <span class="prompt-index">PROMPT 12</span>
      </div>
      <div class="prompt-meta">
        <span>المدخلات: docs/PRD.md + docs/user-flow.md + docs/diagrams/domain-model.md</span>
        <span>المخرجات: docs/database.dbml + docs/ERD.md + docs/database-review.md</span>
      </div>
      <div class="code-container" dir="ltr">
        <div class="code-header">
          <span class="code-lang">PROMPT 12 — Relational ERD Generation</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ البرومبت 12">نسخ</button>
        </div>
        <pre class="code-content"><code>Act as a Senior Database Architect.
Read docs/PRD.md, User Flow and approved Domain Model.
Design ONLY the MVP relational ERD.
Identify tables, columns, data types, PK/FK, cardinality, unique/not-null/check
constraints and justified indexes. Apply 3NF where suitable.
Avoid unnecessary duplication and tables; consider race conditions and
atomic inventory updates. Distinguish technical choices from business rules.
Generate valid DBML for dbdiagram.io and equivalent Mermaid erDiagram.
Save docs/database.dbml, docs/ERD.md and docs/database-review.md.
Explain every entity and relationship in Arabic.
Flag missing requirements rather than inventing them. No migrations or code.</code></pre>
      </div>
    </div>

    <!-- Prompt 13 -->
    <div class="prompt-section my-6">
      <div class="prompt-heading">
        <h4 class="text-base font-black text-[var(--text-main)]">البرومبت 13: التدقيق الهندسي لجودة قاعدة البيانات</h4>
        <span class="prompt-index">PROMPT 13</span>
      </div>
      <div class="prompt-meta">
        <span>المدخلات: docs/database.dbml + docs/ERD.md + docs/PRD.md</span>
        <span>المخرجات: docs/database-review.md</span>
      </div>
      <div class="code-container" dir="ltr">
        <div class="code-header">
          <span class="code-lang">PROMPT 13 — Database Quality Review</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ البرومبت 13">نسخ</button>
        </div>
        <pre class="code-content"><code>Act as a Senior Database Reviewer.
Review docs/database.dbml and docs/ERD.md against docs/PRD.md.
Check cardinality, 3NF, redundant counters, referential integrity,
check constraints, transaction boundaries, concurrent requests,
stock consistency and consistency with documented statuses.
Report each issue with severity, evidence, impact and proposed correction.
Do not silently change the schema. Save docs/database-review.md.</code></pre>
      </div>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 15: DBML Syntax & dbdiagram.io Editor
 * Sequence Position: 15
 * ========================================================================= */
export const topic15Html = `
<aside class="callout note"><p><strong>حدود نموذج BorrowHub:</strong> هذه أمثلة جزئية لتعليم النمذجة وليست مخططًا تنفيذيًا معتمدًا أو بديلًا عن PRD. حالات ACTIVE/SUSPENDED وحدها لا توثق انتظار اعتماد الحساب، وحقول الأمثلة لا تستكمل بالضرورة سبب الاستعارة وتاريخ البداية وحد المدة (10 أيام). دوّن هذه الفجوات في database-review.md وراجع تمثيلها مع مالك PRD قبل التنفيذ. أسماء حالات الطلب وتعريف الحالات النشطة وتوقيت حجز المخزون تحتاج توحيدًا بين State وERD وSequence وClass؛ لا تنسخها كنموذج نهائي. مهلة 48 ساعة مرتبطة بتاريخ بداية الطلب وفق التعريف الموثق، والتسليم والإرجاع يؤكدهما المسؤول، والتلف لا يعود للمتاح، والتأخر متابعة يدوية دون حظر تلقائي.</p></aside>
<section id="topic-15-dbml-dbdiagram" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 15 · المحطة الأساسية</span>
    <span class="step-pill">أدوات نمذجة البيانات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">لغة DBML ومحرر dbdiagram.io</h2>
      <div class="step-subtitle">كتابة DBML، والتحقق من تصييره وتصدير DDL فعلياً، وفهم الفرق عن Mermaid</div>
    </div>
  </div>

  <!-- 1. What is DBML -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هي لغة DBML وما وظيفته في مسار هندسة البرمجيات؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لغة <strong>DBML (Database Markup Language)</strong> صيغة نصية مفتوحة المصدر ومقروءة لتعريف بنية قواعد البيانات العلائقية.
      يمكنك تأليف ملف <code>docs/database.dbml</code> ومراجعته محلياً داخل المستودع. يتطلب اكتمال هذا التمرين أيضاً تصيير DBML وتصدير DDL من أداة تدعمهما ثم مراجعة الناتج الفعلي؛ إذا تعذر الوصول، احفظ المسودة وسجّل الخطوتين <strong>Not Run</strong> وغير مكتملتين.
    </p>
  </div>

  <!-- 2. Crucial Distinction: DBML vs Mermaid -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. التمايز القاطع: DBML ليس Mermaid!</h3>
    <div class="callout danger my-4">
      <div class="callout-header">
        <span class="callout-icon">🚫</span>
        <span>خطأ هندسي شائع: محاولة لصق DBML في محرر Mermaid</span>
      </div>
      <p class="leading-7">
        <strong>DBML وMermaid صيغتان مختلفتان، وليست إحداهما بديلاً مطابقاً للأخرى.</strong><br>
        لا تتوقع من Mermaid Live أو كتلة <code>\`\`\`mermaid</code> تفسير DBML. يمكن حفظ DBML ومراجعته كنص محلياً؛ وإذا احتجت تصييراً أو تصديراً فاختر أداة تدعم DBML وتحقق من إمكاناتها الحالية.
      </p>
    </div>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>المعيار</th>
            <th>لغة DBML ومحرر dbdiagram.io</th>
            <th>مخطط Mermaid erDiagram</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المحرر والبيئة المخصصة</strong></td>
            <td>محرر <a href="https://dbdiagram.io" target="_blank" rel="noopener noreferrer" class="underline font-bold">dbdiagram.io</a> السحابي المتخصص لقواعد البيانات</td>
            <td>محرر <a href="https://mermaid.live" target="_blank" rel="noopener noreferrer" class="underline font-bold">Mermaid Live</a> ومحركات Markdown العامة</td>
          </tr>
          <tr>
            <td><strong>طبيعة الاستخدام</strong></td>
            <td>هندسة متخصصة لقواعد البيانات تدعم التصدير لـ SQL DDL (PostgreSQL / MySQL)</td>
            <td>توثيق بصري سريع داخل ملفات التوثيق Markdown في المستودع</td>
          </tr>
          <tr>
            <td><strong>التفاعل والتحريك</strong></td>
            <td>تفاعلي بالكامل: سحب وإفلات الجداول (Drag & Drop)، تكبير حر، ومشاركة الروابط</td>
            <td>تصيير ثابت كصورة شعاعية SVG مدمجة</td>
          </tr>
          <tr>
            <td><strong>صيغة كود العلاقات</strong></td>
            <td><code>Ref: loan_requests.user_id &gt; users.id</code></td>
            <td><code>users ||--o{ loan_requests : "submits"</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. DBML Syntax Rules -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. قواعد كتابة DBML الأساسية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تتميز لغة DBML بالوضوح التام وسهولة التتبع:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">تعريف الجداول (Table)</h4>
        <pre class="text-xs bg-[var(--bg-card-subtle)] p-2 rounded mt-2 font-mono" dir="ltr"><code>Table table_name {
  id uuid [pk]
  name varchar [not null]
  created_at timestamp
}</code></pre>
      </div>

      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">تعريف العلاقات (Ref)</h4>
        <pre class="text-xs bg-[var(--bg-card-subtle)] p-2 rounded mt-2 font-mono" dir="ltr"><code>// 1:N Relationship
Ref: child.fk_id > parent.id

// 1:1 Relationship
Ref: profile.user_id - users.id</code></pre>
      </div>

      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-black text-[var(--brand-primary)] mb-1">القيود والملاحظات (Constraints & Notes)</h4>
        <pre class="text-xs bg-[var(--bg-card-subtle)] p-2 rounded mt-2 font-mono" dir="ltr"><code>status varchar [
  not null,
  default: 'PENDING',
  note: 'Current state'
]</code></pre>
      </div>
    </div>
  </div>

  <!-- 4. Case Study: BorrowHub Complete DBML -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. دراسة حالة BorrowHub: كود DBML الكامل والجاهز للنسخ</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      هذا مثال DBML تعليمي يمكنك حفظه ومراجعته محلياً. لا توجد شاشة أو نتيجة تصدير مرفقة؛ استخدم أداة تدعم DBML مثل <a href="https://dbdiagram.io" target="_blank" rel="noopener noreferrer" class="font-bold underline text-[var(--brand-primary)]">dbdiagram.io</a> لإنتاج المخرج الفعلي، أو سجّل تعذر الخطوة كـ <strong>Not Run</strong> وغير مكتملة:
    </p>
    <p class="leading-7 text-sm text-[var(--text-muted)] mt-2">
      وجود هذا المثال في الدرس لا يثبت أنه عُرض أو صُدّر من الخدمة. يجب أن يأتي رابط المخطط وملف SQL من تشغيل فعلي ومراجعة المخرجات؛ إذا لم يتوفر التشغيل، سجّلهما <strong>Not Run</strong> واعتبر حزمة التسليم غير مكتملة، ولا تسمِّ ترجمة يدوية أنها تصدير من dbdiagram.io.
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">DBML — كود نموذج BorrowHub الكامل لـ dbdiagram.io</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود DBML">نسخ</button>
      </div>
      <pre class="code-content"><code>Table users {
  id uuid [pk]
  full_name varchar [not null]
  email varchar [unique, not null]
  role varchar [not null, note: 'STUDENT or LAB_ADMIN']
  status varchar [not null, default: 'ACTIVE', note: 'ACTIVE or SUSPENDED']
  created_at timestamp [default: \`now()\`]

  Note: 'المستخدمون: الطلاب ومسؤولو المعامل والمستودع'
}

Table equipment_categories {
  id uuid [pk]
  name varchar [unique, not null]
  description text
  icon varchar

  Note: 'تصنيفات المعدات المعملية'
}

Table equipment {
  id uuid [pk]
  category_id uuid [not null]
  name varchar [not null]
  model_number varchar
  total_count int [not null, default: 0]
  available_count int [not null, default: 0]
  reserved_count int [not null, default: 0]
  borrowed_count int [not null, default: 0]
  damaged_count int [not null, default: 0]
  created_at timestamp [default: \`now()\`]

  Note: 'الأجهزة والمخزون التجميعي المنضبط بمعادلة الإجمالي'
}

Table loan_requests {
  id uuid [pk]
  user_id uuid [not null]
  equipment_id uuid [not null]
  status varchar [not null, default: 'PENDING', note: 'PENDING, APPROVED, REJECTED, PICKED_UP, RETURNED']
  requested_at timestamp [not null, default: \`now()\`]
  due_date timestamp [not null]
  picked_up_at timestamp
  returned_at timestamp

  Note: 'طلبات استعارة المعدات وتتبع حالاتها'
}

Table loan_action_logs {
  id uuid [pk]
  loan_request_id uuid [not null]
  actor_id uuid [not null]
  action_type varchar [not null, note: 'SUBMIT, APPROVE, REJECT, PICKUP, RETURN']
  notes text
  created_at timestamp [not null, default: \`now()\`]

  Note: 'سجل تدقيق الإجراءات والقرارات؛ سياسة الاحتفاظ والحذف تحتاج اعتماداً'
}

Ref: equipment.category_id > equipment_categories.id [delete: restrict]
Ref: loan_requests.user_id > users.id [delete: restrict]
Ref: loan_requests.equipment_id > equipment.id [delete: restrict]
Ref: loan_action_logs.loan_request_id > loan_requests.id [delete: cascade]
Ref: loan_action_logs.actor_id > users.id [delete: restrict]</code></pre>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="dbml-relationship-local-lab">
    <h4 id="dbml-relationship-local-lab" class="text-lg font-black">مختبر محلي: التصدير نجح، هل المفتاح الأجنبي صحيح؟</h4>
    <p class="mt-2 leading-7">طالب في BorrowHub له طلبات، وكل طلب يشير إلى طالب موجود. لهذا المثال الجزئي اخترنا عدم السماح بحذف الطالب ما دام له طلب (RESTRICT) كقاعدة تدريبية، لا كقرار حذف معتمد للمشروع. إذا أشار الحقل إلى جدول المعدات بدل المستخدمين، يمكن أن تنجح صياغة DBML وتولّد DDL خاطئ المعنى، حتى لو كان نوع المعرف UUID في الجدولين.</p>
    <p class="mt-2 leading-7">انتبه أيضًا للمخطط الأكبر أعلاه: <code dir="ltr">delete: cascade</code> على سجل الإجراءات قد يسمح بحذف السجلات التابعة عند حذف الطلب. وجود Note عن سجل التدقيق لا يفرض عدم الحذف أو التعديل. سياسة الاحتفاظ والصلاحيات تحتاج قرارًا مستقلًا من مالك المتطلبات، ومراجعة القيود الفعلية؛ لا تثبتها الصياغة.</p>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">شغّل نسخة تدريبية جديدة، مش مجلد مشروعك</h5>
      <p class="leading-7">استخدم Node.js 22+ وnpm. في مجلد فارغ مخصص للتجربة، افتح Terminal ونفّذ <bdi dir="ltr"><code>npm init -y</code></bdi> ثم <bdi dir="ltr"><code>npm install --save-exact @dbml/core@13.1.1</code></bdi> لتنزيل المحلل والمصدّر الحقيقي. احفظ الكود باسم <bdi dir="ltr"><code>dbml_relation_lab.cjs</code></bdi> وشغّل <bdi dir="ltr"><code>node dbml_relation_lab.cjs</code></bdi>. التثبيت الأول يحتاج وصولًا لـnpm؛ بعد تثبيته لا تحتاج خدمة dbdiagram.io أو اتصال قاعدة بيانات. إن تعذر التثبيت، قارن الحالات نصيًا وسجّل تشغيل الأداة Not Run.</p>
      <p class="mt-2 leading-7">مرجع الصياغة: <a href="https://dbml.dbdiagram.io/docs/" target="_blank" rel="noopener noreferrer" class="font-bold underline">توثيق DBML الرسمي</a>. الأمثلة التالية تستعمل خرج إصدار محدد، وليست محلل SQL عامًّا.</p>
    </div>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Node.js · dbml_relation_lab.cjs</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ مختبر علاقات DBML">نسخ</button>
      </div>
      <pre class="code-content"><code>const assert = require("node:assert/strict");
const { exporter } = require("@dbml/core");

const base = [
  "Table users {",
  "  id uuid [pk]",
  "}",
  "Table equipment {",
  "  id uuid [pk]",
  "}",
  "Table loan_requests {",
  "  id uuid [pk]",
  "  user_id uuid [not null]",
  "}"
].join("\\n");
const ref = "Ref: loan_requests.user_id &gt; users.id [delete: restrict]";
const source = (body, relationship) =&gt; body + "\\n" + relationship;
const expectedRef = 'ALTER TABLE "loan_requests" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE RESTRICT';

function review(dbml) {
  let sql;
  try {
    sql = exporter.export(dbml, "postgres");
  } catch (error) {
    return { result: "export-rejected", diagnostics: error.diags?.map(d =&gt; d.message) || [String(error)] };
  }
  // Comparison for this exact training schema and exporter, not a SQL parser.
  const relationship = sql.split("\\n").find(line =&gt;
    line.startsWith('ALTER TABLE "loan_requests" ADD FOREIGN KEY ("user_id")'));
  const result = !relationship ? "missing-fk"
    : !relationship.includes('REFERENCES "users" ("id")') ? "wrong-target"
    : !sql.includes('"user_id" uuid NOT NULL') ? "nullable-student"
    : !relationship.startsWith(expectedRef) ? "wrong-delete-policy"
    : "matches-training-rule";
  return { result, relationship, sql };
}

const cases = [
  ["A-correct", source(base, ref), "matches-training-rule"],
  ["B-wrong-target", source(base, ref.replace("users.id", "equipment.id")), "wrong-target"],
  ["C-no-fk", source(base, ""), "missing-fk"],
  ["D-nullable", source(base.replace("user_id uuid [not null]", "user_id uuid"), ref), "nullable-student"],
  ["E-cascade", source(base, ref.replace("restrict", "cascade")), "wrong-delete-policy"],
  ["F-missing-column", source(base, ref.replace("users.id", "users.missing")), "export-rejected"],
  ["G-broken-syntax", source(base.slice(0, -1), ref), "export-rejected"]
];

for (const [name, dbml, expected] of cases) {
  const actual = review(dbml);
  assert.equal(actual.result, expected, name);
  console.log(name, actual.result, "database-test=not-run");
  if (actual.sql) console.log(actual.sql.split("\\n").find(line =&gt; line.includes('"user_id" uuid')));
  if (actual.relationship) console.log(actual.relationship);
  if (actual.diagnostics) console.log(actual.diagnostics.join("; "));
}</code></pre>
    </div>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">اقرأ النتيجة من SQL المولّد، وليس من نجاح التصدير وحده</h5>
      <ul class="list-disc ps-5 space-y-2 leading-7">
        <li>A: المرجع الصحيح يخرج إلى users مع NOT NULL وRESTRICT؛ B: التصدير ينجح لكن المرجع إلى equipment.</li>
        <li>C: SQL للجدول موجود لكن بدون المفتاح الأجنبي؛ D: المرجع صحيح والحقل يسمح بـNULL؛ E: المرجع صحيح لكن سياسة الحذف CASCADE بدل RESTRICT.</li>
        <li>F: رفض بسبب عمود غير موجود؛ G: رفض بسبب صياغة ناقصة. سجّل تشخيص الأداة لكل حالة، ولا تفسر غياب SQL على أنه قاعدة بيانات فارغة.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب تعطيل فحص وجهة المرجع في نسخة تدريبية: ستفشل حالة B. وجرّب تعطيل فحص NULL أو سياسة الحذف؛ ستفشل D أو E. أعد الكود الأصلي بعد المقارنة.</p>
    </div>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/database-review.md</code></bdi> سجّل قرار ERD ومصدره، النص المختبر، إصدار الأداة، مقتطف DDL الفعلي أو خطأ التصدير، والمطابقة والملاحظات. هذا تصدير PostgreSQL نصي محلي فقط؛ عرض المخطط وتوليد رابطه وتشغيل SQL أو migrations واختبار القيود داخل PostgreSQL لم تُنفّذ. لا تسجّل أيًا منها كمكتمل من هذه التجربة.</p>
    <!-- reader-example-return:dbml-relationship-local-lab -->
  </section>
  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="dbml-delete-history-proof">
    <h4 id="dbml-delete-history-proof" class="text-lg font-black">مختبر DBML: شو بصير بسجل الإجراءات عند حذف الطلب؟</h4>
    <p class="mt-2 leading-7">في المخطط التدريبي أعلاه، سجل الإجراءات تابع للطلب. لو حذفنا الطلب 1 وله سجلان (10 و11)، ماذا يبقى؟ هل يكفي أن نكتب ملاحظة «سجل تدقيق»؟ هذه مقارنة لأربع سياسات اختبارية، وليست اعتمادًا لأي سياسة حذف في BorrowHub.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> قارن الطلب 1 وسجلاته مع الطلب 2 وسجله 30، قبل محاولة الحذف وبعدها. هل منع حذف الطلب يعني منع تعديل سجل التدقيق نفسه؟ وهل <bdi dir="ltr">SET NULL</bdi> ممكن مع <bdi dir="ltr">NOT NULL</bdi>؟</p>
    <p class="mt-2 leading-7">بعد <a href="#dbml-relationship-local-lab" class="inline-flex min-h-11 items-center underline">مراجعة المفتاح في SQL المصدّر</a>، انسخ المثال الإضافي باسم <bdi dir="ltr">delete_history_lab.py</bdi> وشغّله بـ Python 3.11+ دون <code dir="ltr">-O</code>. أربع قواعد SQLite جديدة في الذاكرة فقط، بأرقام اصطناعية وقيود مفعّلة. لا تنفّذ أي حذف أو تعديل على قاعدة مشروعك. هذه صياغة SQL تدريبية مكافئة للسياسات المقارنة، وليست تنفيذًا مباشرًا للـ DDL المصدّر إلى PostgreSQL.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · delete_history_lab.py · SQLite in memory</span><button class="copy-btn" type="button" aria-label="نسخ مختبر سياسة الحذف">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3

cases = [
    ("CASCADE", "NOT NULL", "OK", [(2,)], [(30, 2)]),
    ("RESTRICT", "NOT NULL", "REJECT", [(1,), (2,)],
     [(10, 1), (11, 1), (30, 2)]),
    ("SET NULL", "", "OK", [(2,)], [(10, None), (11, None), (30, 2)]),
    ("SET NULL", "NOT NULL", "REJECT", [(1,), (2,)],
     [(10, 1), (11, 1), (30, 2)]),
]

for policy, null_rule, expected, expected_requests, expected_logs in cases:
    db = sqlite3.connect(":memory:")
    try:
        db.execute("PRAGMA foreign_keys = ON")
        assert db.execute("PRAGMA foreign_keys").fetchone() == (1,)
        db.executescript(f"""
            CREATE TABLE requests (id INTEGER PRIMARY KEY);
            CREATE TABLE action_logs (
                id INTEGER PRIMARY KEY,
                request_id INTEGER {null_rule}
                    REFERENCES requests(id) ON DELETE {policy},
                action TEXT NOT NULL
            );
            INSERT INTO requests VALUES (1), (2);
            INSERT INTO action_logs VALUES
                (10, 1, 'SUBMIT'), (11, 1, 'APPROVE'),
                (30, 2, 'SUBMIT');
        """)
        try:
            with db:
                db.execute("DELETE FROM requests WHERE id = ?", (1,))
            result = "OK"
        except sqlite3.IntegrityError:
            result = "REJECT"
        requests = db.execute("SELECT id FROM requests ORDER BY id").fetchall()
        logs = db.execute(
            "SELECT id, request_id FROM action_logs ORDER BY id"
        ).fetchall()
        assert (result, requests, logs) == (expected, expected_requests, expected_logs)
        assert db.execute("PRAGMA foreign_key_check").fetchall() == []
        print(policy, null_rule or "nullable", result)
        print("requests:", requests, "logs:", logs)
        if policy == "RESTRICT":
            # Does the parent deletion rule prevent editing the log itself?
            with db:
                db.execute("UPDATE action_logs SET action = ? WHERE id = ?",
                           ("EDITED", 10))
            action = db.execute("SELECT action FROM action_logs WHERE id = 10").fetchone()
            assert action == ("EDITED",)
            print("direct log edit:", action[0])
    finally:
        db.close()
print("PostgreSQL / application / retention policy: NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اقرأ أثر الحذف على الطلب والسجلات</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">CASCADE + NOT NULL</bdi>: ينجح حذف الطلب 1 وتختفي معه سجلات 10 و11؛ يبقى الطلب 2 وسجله 30.</li>
        <li><bdi dir="ltr">RESTRICT + NOT NULL</bdi>: يُرفض حذف الطلب 1 وتبقى الطلبات والسجلات. لكن تعديل نص إجراء السجل 10 مباشرةً ينجح في هذا المخطط؛ القيد ليس حماية من العبث بسجل التدقيق.</li>
        <li><bdi dir="ltr">SET NULL</bdi> مع حقل يقبل NULL: يُحذف الطلب 1 وتبقى سجلات 10 و11 لكن مرجع الطلب يصبح NULL. بقاء الصفوف لا يعني بقاء رابطها بالطلب المحذوف.</li>
        <li><bdi dir="ltr">SET NULL + NOT NULL</bdi>: تُرفض محاولة حذف الطلب 1 لأن تحويل المرجع إلى NULL يخالف القيد، وتبقى كل الصفوف.</li>
      </ol>
      <p class="mt-2 leading-7">في الأربع حالات افحص أيضًا السجل 30 غير المستهدف ونتيجة <bdi dir="ltr">foreign_key_check</bdi>. حتى عدم وجود مخالفة مرجعية لا يثبت كفاية التاريخ: قد تختفي سجلات سليمة مع CASCADE.</p>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr">docs/database-review.md</bdi> وثّق قرار الاحتفاظ بالسجل واسترجاعه، ومعنى الإلغاء أو الحذف، ومن يملك حق تعديل البيانات، مع نتائج الاختبار. لا تستبدل سياسة الاحتفاظ تلقائيًا بـ RESTRICT أو Soft Delete؛ راجع المتطلبات والصلاحيات ونفّذ فحصًا منفصلًا على قاعدة اختبار معتمدة من نفس محرك مشروعك. سلوك PostgreSQL ومسارات التطبيق وصلاحيات التدقيق وسياسة الاحتفاظ لم تُختبر هنا. هذا المثال الإضافي للنسخ من الدرس وليس تنزيلًا مستقلًا.</p>
    <!-- reader-example-return:dbml-delete-history-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="dbml-composite-scope-proof">
    <h4 id="dbml-composite-scope-proof" class="text-lg font-black">مفتاحان صحيحان منفصلان، هل العلاقة صحيحة؟</h4>
    <p class="mt-2 leading-7">مثال اصطناعي مستقل عن BorrowHub: في نظام تجريبي، وافق فريق المتطلبات على أن المعدّة والفئة يجب أن تنتميا للمؤسسة نفسها. المؤسسة 1 موجودة والفئة 20 موجودة لكنها تخص المؤسسة 2. مرجع للمؤسسة ومرجع للفئة كل واحد لحاله لا يعبّر عن شرط التطابق بينهما.</p>
    <p class="mt-2 leading-7">نقارن مصدرَي DBML لهما نفس الجداول. الأول يربط المؤسسة والفئة منفصلتين، والثاني يضيف مرجعًا مركبًا إلى الزوج <bdi dir="ltr"><code>(organization_id, id)</code></bdi> الذي عُرّف فريدًا في جدول الفئات. هذا اختيار مناسب لهذه القاعدة المفترضة فقط؛ لا تضف مؤسسات أو قيودًا لمشروعك إذا ما تطلبها النطاق.</p>
    <p class="mt-2 leading-7"><strong>أول دليل: التصدير المحلي.</strong> استخدم نفس تجهيز Node.js 22+ و<bdi dir="ltr"><code>@dbml/core@13.1.1</code></bdi> في مجلد التدريب المستقل للمختبر السابق. انسخ هذا المقطع في ملف تدريبي جديد وشغّله يدويًا. يقارن خرج PostgreSQL النصي الفعلي من المصدّر، ولا يتصل بقاعدة بيانات.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Node.js · DBML export comparison</span><button class="copy-btn" type="button" aria-label="نسخ مثال تصدير المرجع المركب">نسخ</button></div>
      <pre class="code-content"><code>const assert = require("node:assert/strict");
const { exporter } = require("@dbml/core");

const base = [
  "Table organizations {",
  "  id int [pk]",
  "}",
  "Table categories {",
  "  id int [pk]",
  "  organization_id int [not null]",
  "  indexes { (organization_id, id) [unique] }",
  "}",
  "Table items {",
  "  id int [pk]",
  "  organization_id int [not null]",
  "  category_id int [not null]",
  "}",
  "Ref: categories.organization_id &gt; organizations.id",
  "Ref: items.organization_id &gt; organizations.id"
].join("\\n");

const split = 'Ref: items.category_id &gt; categories.id';
const paired = 'Ref: items.(organization_id, category_id) &gt; categories.(organization_id, id)';
const singleFK = 'FOREIGN KEY ("category_id") REFERENCES "categories" ("id")';
const pairFK = 'FOREIGN KEY ("organization_id", "category_id") REFERENCES "categories" ("organization_id", "id")';

for (const [name, ref, expectedPair] of [
  ["split", split, false],
  ["paired", paired, true]
]) {
  const sql = exporter.export(base + "\\n" + ref, "postgres");
  const lines = sql.split("\\n").filter(line =&gt;
    line.startsWith('ALTER TABLE "items" ADD FOREIGN KEY'));
  const hasSingle = lines.some(line =&gt; line.includes(singleFK));
  const hasPair = lines.some(line =&gt; line.includes(pairFK));
  assert.equal(hasSingle, !expectedPair);
  assert.equal(hasPair, expectedPair);
  assert.ok(sql.includes('CREATE UNIQUE INDEX ON "categories" ("organization_id", "id")'));
  console.log(name + ": single=" + hasSingle + " pair=" + hasPair);
  console.log(lines.find(line =&gt; line.includes(expectedPair ? pairFK : singleFK)));
}
console.log("postgres-database-test=not-run");</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>ثاني دليل مستقل: سلوك الإدخال والتعديل في SQLite.</strong> هذه كتابة SQL يدوية مكافئة لفكرة القيد، وليست تنفيذ DDL المصدّر لـPostgreSQL. المقطع التالي يعمل بذاكرة SQLite فقط مع التفعيل المقروء للقيد، على مؤسستين وفئتين اصطناعيتين؛ لا يستخدم بيانات أو أسرار مشروعك. المتوقع أن يُرفض الربط بين المؤسسة 1 والفئة 20 في حالة الزوج فقط، وأن يظل الربط الصحيح مقبولًا في الحالتين. بعدها اختبر تغيير فئة المعدّة وحدها، ونقل الفئة المرجعية إلى مؤسسة أخرى، وتغيير الزوج معًا إلى زوج صحيح. المرجع في هذه العينة يستخدم أثر التحديث الافتراضي دون CASCADE. كل اختبار تعديل يبدأ من نفس الصفوف ويُرجعها عبر SAVEPOINT حتى لا يتأثر الاختبار التالي. نقارن الصفوف داخل المعاملة، لا ندّعي حفظ التعديلات بعد commit. انسخه إلى ملف مستقل وشغّله بـPython 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>. لا يوجد ملف تنزيل مستقل لهذين المقطعين. إذا كانت تأكيدات Python معطّلة، يتوقف مثال SQLite ويطبع Checks not run بدل أن ينفّذ فحصًا ناقصًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · manually written fixture</span><button class="copy-btn" type="button" aria-label="نسخ مثال الإدخال بالمرجع المركب">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

def snapshot(db):
    items = db.execute("SELECT * FROM items ORDER BY id").fetchall()
    categories = db.execute("SELECT * FROM categories ORDER BY id").fetchall()
    mismatched = db.execute("""
        SELECT items.id
        FROM items JOIN categories ON categories.id = items.category_id
        WHERE items.organization_id != categories.organization_id
        ORDER BY items.id
    """).fetchall()
    return items, categories, mismatched

def probe_update(db, label, sql, args, expected_status, expected_snapshot):
    before = snapshot(db)
    db.execute("SAVEPOINT probe")
    try:
        try:
            cursor = db.execute(sql, args)
            assert cursor.rowcount == 1
            status = "accepted"
        except sqlite3.IntegrityError as error:
            # Do not confuse other constraint failures with the FK.
            assert error.sqlite_errorname == "SQLITE_CONSTRAINT_FOREIGNKEY"
            status = "rejected"
        observed = snapshot(db)
        assert (status, observed) == (expected_status, expected_snapshot), label
        fk = db.execute("PRAGMA foreign_key_check").fetchall()
        assert fk == []
        print(label, status, "items:", observed[0], "categories:", observed[1],
              "mismatched:", observed[2], "foreign-key-check:", fk)
    finally:
        db.execute("ROLLBACK TO probe")
        db.execute("RELEASE probe")
    assert snapshot(db) == before, "probe changed its baseline"

def trial(name, constraint, expected):
    with closing(sqlite3.connect(":memory:")) as db:
        db.execute("PRAGMA foreign_keys = ON")
        assert db.execute("PRAGMA foreign_keys").fetchone() == (1,)
        db.executescript("""
            CREATE TABLE organizations (id INTEGER PRIMARY KEY);
            INSERT INTO organizations VALUES (1), (2);
            CREATE TABLE categories (
                id INTEGER PRIMARY KEY,
                organization_id INTEGER NOT NULL REFERENCES organizations(id),
                UNIQUE (organization_id, id)
            );
            INSERT INTO categories VALUES (10, 1), (20, 2);
        """)
        db.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, "
                   "organization_id INTEGER NOT NULL REFERENCES organizations(id), "
                   "category_id INTEGER NOT NULL, " + constraint + ")")
        statuses = []
        for row in [(1, 1, 10), (2, 1, 20), (3, 2, 20)]:
            try:
                with db:
                    db.execute("INSERT INTO items VALUES (?, ?, ?)", row)
                statuses.append("accepted")
            except sqlite3.IntegrityError as error:
                assert error.sqlite_errorname == "SQLITE_CONSTRAINT_FOREIGNKEY"
                statuses.append("rejected")
        rows = db.execute("SELECT * FROM items ORDER BY id").fetchall()
        assert statuses == expected
        candidates = [(1, 1, 10), (2, 1, 20), (3, 2, 20)]
        assert rows == [row for row, status in zip(candidates, expected)
                        if status == "accepted"]
        print(name, statuses, rows)
        split = name == "split"
        categories = [(10, 1), (20, 2)]
        mismatched = [(2,)] if split else []
        assert snapshot(db) == (rows, categories, mismatched)
        assert db.execute("PRAGMA foreign_key_check").fetchall() == []

        probe_update(db, name + " child-only",
            "UPDATE items SET category_id = ? WHERE id = ?", (20, 1),
            "accepted" if split else "rejected",
            ([(1, 1, 20), (2, 1, 20), (3, 2, 20)] if split else rows,
             categories, [(1,), (2,)] if split else []))
        probe_update(db, name + " parent-move",
            "UPDATE categories SET organization_id = ? WHERE id = ?", (2, 10),
            "accepted" if split else "rejected",
            (rows, [(10, 2), (20, 2)] if split else categories,
             [(1,), (2,)] if split else []))
        probe_update(db, name + " child-both",
            "UPDATE items SET organization_id = ?, category_id = ? WHERE id = ?",
            (1, 10, 3), "accepted",
            ([(1, 1, 10), (2, 1, 20), (3, 1, 10)] if split else
             [(1, 1, 10), (3, 1, 10)], categories, mismatched))

trial("split", "FOREIGN KEY (category_id) REFERENCES categories(id)",
      ["accepted", "accepted", "accepted"])
trial("paired", "FOREIGN KEY (organization_id, category_id) "
      "REFERENCES categories(organization_id, id)",
      ["accepted", "rejected", "accepted"])</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-2 sm:p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">قارن التصدير ونتائج الإدخال المتوقعة</summary>
      <p class="mt-2 leading-7">في التصدير نتوقع:</p>
      <pre dir="ltr" class="max-w-full whitespace-pre-wrap text-left text-xs leading-6 [overflow-wrap:anywhere]" tabindex="0" aria-label="مخرجات مقارنة التصدير المتوقعة">split: single=true pair=false
paired: single=false pair=true</pre>
      <p>ونراجع سطرَي FOREIGN KEY الفعليين والفهرس الفريد. هذا دليل على النص المصدّر فقط.</p>
      <div class="grid gap-2 text-sm leading-7 sm:grid-cols-2">
        <div class="rounded-lg border border-[var(--border-color)] p-2"><strong>مرجعان منفصلان</strong><p>الإدخال <bdi dir="ltr" class="font-mono text-xs">(2, 1, 20)</bdi> مقبول في عينة SQLite؛ المؤسسة والفئة موجودتان كلٌّ وحده.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-2"><strong>المرجع المركب</strong><p>الإدخال <bdi dir="ltr" class="font-mono text-xs">(2, 1, 20)</bdi> مرفوض؛ الزوج <bdi dir="ltr" class="font-mono text-xs">(1, 20)</bdi> غير موجود. الإدخالان الصحيحان <bdi dir="ltr" class="font-mono text-xs">(1, 1, 10)</bdi> و<bdi dir="ltr" class="font-mono text-xs">(3, 2, 20)</bdi> يبقيان.</p></div>
      </div>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3">
        <p class="font-bold">التعديل قد يكسر العلاقة من جهتين:</p>
        <ul class="list-disc ps-5 space-y-2 text-sm leading-7">
          <li>تغيير فئة المعدّة 1 إلى الفئة 20 وحدها: المرجعان المنفصلان يسمحان به، بينما المركّب يرفضه وتبقى المعدّة على الفئة 10.</li>
          <li>نقل الفئة 10 إلى المؤسسة 2: المرجعان المنفصلان لا يمنعان ذلك لمجرد وجود المفتاح؛ المركّب يرفض تعديل الأصل لأن زوج المؤسسة والفئة المستعمل في المعدّة سيختفي.</li>
          <li>تغيير المؤسسة والفئة للمعدّة 3 معًا إلى الزوج الصحيح (1، 10): النموذجان يسمحان بالتعديل، فلا نخلط سلامة القيد مع رفض كل تعديل.</li>
        </ul>
        <p class="mt-2 text-sm leading-7">في كل فحص نقرأ الصفوف الفعلية ومعرّفات المعدات التي تختلف مؤسستها عن مؤسسة الفئة. في النموذج المنفصل يمكن أن تكون نتيجة <bdi dir="ltr"><code>foreign_key_check</code></bdi> فارغة ومع ذلك توجد مخالفة للقاعدة المفترضة. تذكّر: القيود لا تفحص قواعد لم نعبّر عنها، وإرجاع المعاملة هنا لعزل الاختبارات فقط، وليس إثبات حفظ التغيير بعد الإغلاق.</p>
      </div>
      <p class="mt-2">هذه توقعات؛ سجّل مخرجات تشغيلك الفعلية بدل نسخ التوقع كأنه نتيجة. التحقق من القيد ليس تحقق صلاحيات المستخدم أو عزل كل استعلام؛ افحص الأدوار وحدود القراءة والكتابة منفصلة.</p>
    </details>
    <p class="mt-2 leading-7">في تقرير المراجعة اذكر قاعدة النطاق من المتطلبات، المصدرين، سطر المرجع المركب والفهرس الفعليين، نتيجة المثال اليدوي أو لم يُنفّذ، وحالة تطبيق DDL المصدّر في قاعدة PostgreSQL المعزولة. لا تدّعِ تشغيل PostgreSQL أو تصيير dbdiagram.io أو صلاحيات مشروع الطالب من العينة. <a href="https://dbml.dbdiagram.io/docs/#relationships--foreign-key-definitions" target="_blank" rel="noopener noreferrer">مرجع صياغة المراجع المركبة في DBML</a>.</p>
    <a href="#dbml-relationship-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4">ارجع لفحص وجهة المرجع وسياسة الحذف</a>
    <!-- reader-example-return:dbml-composite-scope-proof -->
  </section>

  <!-- 5. Step-by-Step Guide for dbdiagram.io -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. خطوات إعداد DBML والتحقق والتصدير من أداة داعمة</h3>
    <ol class="space-y-3 pr-4 leading-7 text-[var(--text-muted)] list-decimal list-inside my-4">
      <li><strong>صياغة محلية:</strong> اكتب الجداول والحقول والمفاتيح والعلاقات في <code>docs/database.dbml</code> وفق ERD، ثم راجع الأسماء والقيود يدوياً. هذه مسودة تحضيرية وليست وحدها مخرج التمرين المكتمل.</li>
      <li><strong>تصيير فعلي:</strong> افتح أداة تدعم DBML مثل <a href="https://dbdiagram.io" target="_blank" rel="noopener noreferrer" class="font-bold underline text-[var(--brand-primary)]">dbdiagram.io</a> والصق النص بلا علامات Markdown. سجّل اسم الأداة وأي أخطاء؛ إذا تعذر الوصول، سجّل هذه الخطوة <strong>Not Run</strong> وغير مكتملة.</li>
      <li><strong>مراجعة مرئية:</strong> افحص المخطط المعروض مقابل DBML وERD، وسجّل الملاحظات ومصدرها. لا تستنتج صحة المخطط من نجاح اللصق وحده ولا تنسب نتيجة لخدمة لم تُشغّلها.</li>
      <li><strong>تصدير DDL فعلي:</strong> صدّر DDL لمحرك قاعدة البيانات المقصود، واحفظ الناتج الفعلي باسم <code>docs/database.sql</code> ثم راجعه مقابل DBML. إذا تعذر التصدير، اكتب <strong>Not Run</strong> وغير مكتمل؛ لا تسمِّ DDL مكتوباً أو محولاً يدوياً تصديراً من الأداة.</li>
      <li><strong>رابط المشاركة:</strong> إن أنشأت رابطاً، افتحه وتحقق من نطاق الوصول قبل توثيقه. إذا تعذرت المشاركة، سجّل الرابط <strong>Not Run</strong> وغير مكتمل.</li>
    </ol>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 16: Sequence Diagram & Dynamic Interactions
 * Sequence Position: 16
 * ========================================================================= */
export const topic16Html = `
<aside class="callout note"><p><strong>حدود نموذج BorrowHub:</strong> هذه أمثلة جزئية لتعليم النمذجة وليست مخططًا تنفيذيًا معتمدًا أو بديلًا عن PRD. حالات ACTIVE/SUSPENDED وحدها لا توثق انتظار اعتماد الحساب، وحقول الأمثلة لا تستكمل بالضرورة سبب الاستعارة وتاريخ البداية وحد المدة (10 أيام). دوّن هذه الفجوات في database-review.md وراجع تمثيلها مع مالك PRD قبل التنفيذ. أسماء حالات الطلب وتعريف الحالات النشطة وتوقيت حجز المخزون تحتاج توحيدًا بين State وERD وSequence وClass؛ لا تنسخها كنموذج نهائي. مهلة 48 ساعة مرتبطة بتاريخ بداية الطلب وفق التعريف الموثق، والتسليم والإرجاع يؤكدهما المسؤول، والتلف لا يعود للمتاح، والتأخر متابعة يدوية دون حظر تلقائي.</p></aside>
<section id="topic-16-sequence-diagram" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 16 · المحطة الأساسية</span>
    <span class="step-pill">النمذجة السلوكية والديناميكية</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مخطط تسلسل التفاعلات (Sequence Diagram)</h2>
      <div class="step-subtitle">توثيق ترتيب الرسائل والتفاعلات الزمنية بين المستخدم والنظام ومخزن البيانات لحالات الاستخدام الأساسية</div>
    </div>
  </div>

  <!-- 1. What is Sequence Diagram -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هو مخطط Sequence Diagram ولماذا نحتاجه؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      إذا كان <strong>User Flow</strong> يوضح مسار خطوات المستخدم وقراراته من زاوية التجربة، و<strong>ERD</strong> يوضح كيف ترقد البيانات داخل الجداول، فإن <strong>Sequence Diagram</strong> يجيب عن السؤال المعماري الحاسم:
      <strong>"من يرسل ماذا، ولمن، وبأي ترتيب زمني دقيق؟"</strong>
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      يوثق مخطط التسلسل تبادل الرسائل بين الفواعل (Actors) والمكونات البرمجية ومخازن البيانات، مبيناً نقاط التحقق، وفروع النجاح والخطأ، والتحديثات الذرية لحالة النظام.
    </p>
  </div>

  <!-- 2. Architectural Rule: Logical Participants vs Speculative Backends -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. القاعدة المعمارية: المشاركون المنطقيون وتجنب التخمين</h3>
    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>قاعدة ذهبية من البرومبت المعتمد PROMPT 09</span>
      </div>
      <p class="leading-7">
        <strong>لا تخترع معمارية خوادم مجهولة أو مايكروسيرفس معقدة لم تُحسم في وثيقة PRD!</strong><br>
        إذا لم تكن وثائق المشروع قد حسمت معمارية الـ Backend بعد، نعتمد المشاركين المنطقيين الأساسيين:<br>
        1. <strong>المستخدم (Actor):</strong> مثل الطالب (Student) أو مسؤول المعمل (Lab Admin).<br>
        2. <strong>واجهة التطبيق (Application / Web App):</strong> استقبال المدخلات وعرض الرسائل.<br>
        3. <strong>خدمة المنطق والتحقق (Logic / Service):</strong> تطبيق قواعد العمل والتأكد من الصلاحيات.<br>
        4. <strong>مخزن البيانات (Data Store / DB):</strong> الاستعلام والتعديل الذري للسجلات.
      </p>
    </div>
  </div>

  <!-- 3. Mermaid Sequence Syntax -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. قواعد وأشكال الصياغة في Mermaid sequenceDiagram</h3>
    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>العنصر</th>
            <th>الصيغة في Mermaid</th>
            <th>الوظيفة والمعنى الهندسي</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>الفاعل البشري (Actor)</strong></td>
            <td><code>actor Student as طالب</code></td>
            <td>يمثل المستخدم البشري الذي يطلق التفاعل</td>
          </tr>
          <tr>
            <td><strong>المشارك المنطقي (Participant)</strong></td>
            <td><code>participant App as واجهة الويب</code></td>
            <td>يمثل مكوناً برمجياً أو شاشة أو طبقة منطقية</td>
          </tr>
          <tr>
            <td><strong>طلب متزامن (Synchronous Call)</strong></td>
            <td><code>A-&gt;&gt;B: رسالة الطلب</code></td>
            <td>سهم مصمت برأس مسنن يمثل استدعاء دالة أو طلب إجرائي</td>
          </tr>
          <tr>
            <td><strong>رد متزامن (Response)</strong></td>
            <td><code>B--&gt;&gt;A: إرجاع النتيجة</code></td>
            <td>سهم منقط برأس مسنن يمثل نتيجة التحقق أو رد البيانات</td>
          </tr>
          <tr>
            <td><strong>التفرع الشرطي (Alt / Else)</strong></td>
            <td><code>alt شرط النجاح ... else شرط الخطأ ... end</code></td>
            <td>توضيح مسار النجاح وفروع الأخطاء والاعتذارات البديلة</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="sequence-accepted-vs-finished">
    <h4 id="sequence-accepted-vs-finished" class="mb-2 text-lg font-black text-[var(--text-main)]">مثال: قبول الطلب لا يعني اكتمال تنفيذه</h4>
    <p class="leading-7 text-[var(--text-muted)]">تصوّر شاشة تطلب تجهيز تقرير للكتالوج. تجهيز التقرير هنا مثال لتعلّم الرسم، وليس ميزة جديدة في BorrowHub.</p>
    <ol class="my-3 list-decimal space-y-2 ps-5 leading-7 text-[var(--text-muted)]">
      <li><strong class="text-[var(--text-main)]">المستخدم يطلب، والتطبيق يؤكد الاستلام:</strong> يحفظ التطبيق طلب التجهيز ويعيد معرّفًا له. تظهر «قيد التجهيز»، لا «التقرير جاهز».</li>
      <li><strong class="text-[var(--text-main)]">لاحقًا، يكتمل العمل أو يفشل:</strong> في الرسم، ضع تفرعًا بعد محاولة التجهيز: إذا وُجد تقرير صالح لهذا المعرّف تظهر «جاهز» مع رابط الملف؛ إذا فشل التجهيز تظهر «تعذّر التجهيز» دون رابط تحميل وهمي.</li>
      <li><strong class="text-[var(--text-main)]">اربط الحالتين بنفس الطلب:</strong> عندما تستعلم الواجهة عن الحالة، تستخدم المعرّف الذي أخذته في البداية. لا تعرض نتيجة طلب آخر على أنها نتيجة هذا الطلب.</li>
    </ol>
    <p class="leading-7 text-[var(--text-muted)]"><strong class="text-[var(--text-main)]">اختبر الرسم:</strong> ابدأ برد «تم الاستلام» ثم حاكِ فشل التجهيز. هل بقيت الواجهة تمنع التحميل وأظهرت سببًا مفهومًا؟ افصل رسالة الاستلام عن النتيجة في الرسم حتى لا يضطر القارئ لتخمين معناهما. لا يفرض المثال أداة طوابير أو طريقة محددة لإرسال التحديث.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="sequence-message-local-lab">
    <h4 id="sequence-message-local-lab" class="text-lg font-black">مختبر محلي: افحص ترتيب الرسائل قبل عرض النتيجة</h4>
    <p class="mt-2 leading-7">نكمل مثال التقرير التدريبي أعلاه بمشاركين منطقيين: المستخدم والواجهة والمنطق. قارن سجلين فيهما نفس خمس الرسائل: الأول يستقبل نتيجة ملف صالح ثم يعرض الرابط؛ الثاني يعرض الرابط قبل وصول النتيجة. نفس الكلمات وعدد الرسائل لا يكفيان؛ ترتيبها واتجاهها ومعرّف الطلب يغيّرون المعنى.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>sequence_message_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python sequence_message_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). نختار تسلسلاً مبسطًا محددًا في هذه التجربة، بدون إعادة محاولات أو تحديثات متكررة. السجل الكامل هنا يعني قراءة الرسائل المعنية حتى لحظة محددة، لا أن العمل انتهى. في نسخة Python التدريبية نستخدم list من tuple لكل رسالة (معرّف الطلب، المرسل، المستلم، الاسم؛ أربعة نصوص غير فارغة)، وإشارة اكتمال منطقية True أو False فقط. غياب الإشارة ليس تصريحًا بأن السجل مكتمل. حقل الملف الصالح افتراضي، لا يقرأ الكود ملفًا أو يشغّل خدمة أو يتصل بشبكة. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · sequence_message_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ترتيب الرسائل">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Exact expected message traces for one toy report request.
REQUEST = "report-1"
SUBMIT = ("User", "App", "submit")
ACK = ("App", "User", "accepted")
CHECK = ("App", "Logic", "check-result")
READY = ("Logic", "App", "valid-file")
FAILED = ("Logic", "App", "generation-failed")
SHOW = ("App", "User", "show-ready-link")
ERROR = ("App", "User", "show-error-no-link")
BASE = [SUBMIT, ACK, CHECK]
PATHS = [
    ([SUBMIT], "awaiting-acceptance"),
    ([SUBMIT, ACK], "accepted-not-ready"),
    (BASE, "awaiting-result"),
    (BASE + [READY], "ready-not-shown"),
    (BASE + [FAILED], "failure-not-shown"),
    (BASE + [READY, SHOW], "ready-shown"),
    (BASE + [FAILED, ERROR], "failure-shown"),
]

def record(messages, request=REQUEST):
    return [(request, *message) for message in messages]

def review(events, complete):
    # Validate the normalized training record before comparing paths.
    if not isinstance(events, list) or any(
        not isinstance(event, tuple) or len(event) != 4
        or any(not isinstance(field, str) or not field.strip()
               for field in event)
        for event in events
    ):
        return "invalid-evidence"
    if complete is None:
        return "completeness-unconfirmed"
    if type(complete) is not bool:
        return "invalid-evidence"
    if not complete:
        return "incomplete-evidence"
    if any(request != REQUEST for request, *_ in events):
        return "wrong-request"
    messages = [(sender, receiver, message)
                for _, sender, receiver, message in events]
    for expected, status in PATHS:
        if messages == expected:
            return status
    return "unexpected-sequence"

cases = [
    ("submitted", record([SUBMIT]), True, "awaiting-acceptance"),
    ("accepted-only", record([SUBMIT, ACK]), True, "accepted-not-ready"),
    ("checking", record(BASE), True, "awaiting-result"),
    ("result-not-shown", record(BASE + [READY]), True, "ready-not-shown"),
    ("failure-not-shown", record(BASE + [FAILED]), True, "failure-not-shown"),
    ("ready", record(BASE + [READY, SHOW]), True, "ready-shown"),
    ("failed", record(BASE + [FAILED, ERROR]), True, "failure-shown"),
    ("early-link", record(BASE + [SHOW, READY]), True, "unexpected-sequence"),
    ("wrong-direction", record(BASE + [("App", "Logic", "valid-file"), SHOW]), True, "unexpected-sequence"),
    ("wrong-branch", record(BASE + [FAILED, SHOW]), True, "unexpected-sequence"),
    ("other-request", record(BASE) + record([READY, SHOW], "report-2"), True, "wrong-request"),
    ("missing-response", record(BASE + [SHOW]), True, "unexpected-sequence"),
    ("partial-read", record(BASE + [SHOW]), False, "incomplete-evidence"),
    ("unknown-coverage", record(BASE + [READY, SHOW]), None, "completeness-unconfirmed"),
    ("text-coverage", record(BASE + [READY, SHOW]), "false", "invalid-evidence"),
    ("numeric-coverage", record(BASE + [READY, SHOW]), 1, "invalid-evidence"),
    ("absent-record", None, True, "invalid-evidence"),
    ("mapping-record", {"events": record(BASE)}, True, "invalid-evidence"),
    ("empty-event", [()], True, "invalid-evidence"),
    ("short-event", [(REQUEST, "User", "App")], True, "invalid-evidence"),
    ("extra-field", [(*record([SUBMIT])[0], "extra")], True, "invalid-evidence"),
    ("blank-sender", [(REQUEST, " ", "App", "submit")], True, "invalid-evidence"),
    ("blank-request", [("", *SUBMIT)], True, "invalid-evidence"),
    ("bad-action", [(REQUEST, "User", "App", 1)], True, "invalid-evidence"),
    ("malformed-partial", [()], False, "invalid-evidence"),
    ("empty-complete", [], True, "unexpected-sequence"),
]
for name, events, complete, expected in cases:
    result = review(events, complete)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")

# Independent payload exercise, normalized five-field rows.
# None means no recorded reference, not a verified artifact.
def with_refs(messages, refs):
    return [(REQUEST, *message, refs.get(message)) for message in messages]

def review_reference(entries, complete):
    status = review([row[:4] for row in entries], complete)
    if status not in ("ready-shown", "ready-not-shown", "failure-shown"):
        return status
    refs = {row[1:4]: row[4] for row in entries}
    if status == "failure-shown":
        return "failure-with-reference" if refs[ERROR] is not None else "failure-no-reference"
    returned = refs[READY]
    if not isinstance(returned, str) or not returned.strip():
        return "result-reference-unconfirmed"
    if status == "ready-not-shown":
        return status
    displayed = refs[SHOW]
    if not isinstance(displayed, str) or not displayed.strip():
        return "display-reference-unconfirmed"
    return "reference-matched" if returned == displayed else "reference-mismatch"

success = BASE + [READY, SHOW]
failure = BASE + [FAILED, ERROR]
payloads = [
    ("same-reference", with_refs(success, {READY: "file-B", SHOW: "file-B"}), True, "reference-matched"),
    ("old-reference", with_refs(success, {READY: "file-B", SHOW: "file-A"}), True, "reference-mismatch"),
    ("missing-result-ref", with_refs(success, {SHOW: "file-B"}), True, "result-reference-unconfirmed"),
    ("missing-display-ref", with_refs(success, {READY: "file-B"}), True, "display-reference-unconfirmed"),
    ("blank-result-ref", with_refs(success, {READY: " ", SHOW: " "}), True, "result-reference-unconfirmed"),
    ("not-shown", with_refs(BASE + [READY], {READY: "file-B"}), True, "ready-not-shown"),
    ("failure-no-link", with_refs(failure, {}), True, "failure-no-reference"),
    ("failure-old-link", with_refs(failure, {ERROR: "file-A"}), True, "failure-with-reference"),
    ("partial-with-matching-refs", with_refs(success, {READY: "file-B", SHOW: "file-B"}), False, "incomplete-evidence"),
    ("early-with-matching-refs", with_refs(BASE + [SHOW, READY], {READY: "file-B", SHOW: "file-B"}), True, "unexpected-sequence"),
]
for name, entries, complete, expected in payloads:
    result = review_reference(entries, complete)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> القبول وحده ليس اكتمالًا، ووصول نتيجة صالحة للواجهة ليس دليلًا على عرض الرابط للمستخدم. في فرع الفشل نتوقع رسالة خطأ دون رابط، وفي سجل ناقص لا نحكم أن الاستجابة لم تحصل. تغيير المرسل أو المستلِم أو تقديم رسالة العرض قبل الرد يجعل التسلسل خارج مسارات التجربة. سجل صحيح البنية مع اكتمال غير محسوم (None) يعطي <bdi dir="ltr">completeness-unconfirmed</bdi>، بينما النص "false" أو العدد 1 أو صف ناقص يعطي <bdi dir="ltr">invalid-evidence</bdi>، لا نجاحًا ولا حكمًا على ترتيب الرسائل. القائمة الفارغة مع اكتمال مؤكد لا تطابق مسارات المثال التي تبدأ بطلب؛ لا تعادل غياب السجل نفسه.</p>
    <p class="mt-2 leading-7">بدّل في نسختك التدريبية <code dir="ltr">messages == expected</code> إلى <code dir="ltr">set(messages) == set(expected)</code>؛ يفشل اختبار العرض المبكر حتى لو كانت الرسائل نفسها. ثم أعد الشرط وجرب تجاهل معرّف الطلب؛ يفشل اختبار نتيجة طلب آخر.</p>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: ترتيب صحيح، لكن رابط لملف سابق.</strong> نفترض أن سجل الرسائل المطبّع يتضمن مرجعًا نصيًا لملف النتيجة والمرجع الذي ظهر للمستخدم. الرد لطلب report-1 يعيد <bdi dir="ltr">file-B</bdi> والواجهة تعرض file-A؛ حتى مع ترتيب ورسائل ومعرّف طلب مطابقين، النتيجة <bdi dir="ltr">reference-mismatch</bdi>. ظهور file-B نفسه يطابق معيار المرجع فقط. غياب المرجع أو كونه فارغًا يترك النتيجة غير محسومة؛ وصول مرجع نتيجة دون رسالة عرض يبقى ready-not-shown. ولا نتجاوز فحص الترتيب أو اكتمال السجل بسبب تطابق المراجع.</p>
    <p class="mt-2 leading-7">في فرع الفشل، نفترض أن سجل رسالة الخطأ الكامل يبيّن حقل المرجع None عند عدم إرسال رابط ضمن هذه العينة. إذا احتوى مرجع file-A، تظهر <bdi dir="ltr">failure-with-reference</bdi> رغم صحة أسماء الرسائل. هذا العقد المحدود لا يفحص كل محتوى الواجهة أو يفتح ملفًا أو يثبت صلاحية أو ملكية رابط حقيقي؛ تطابق المرجع ليس ضمانًا أن الملف موجود. في نظامك حدد مصدر المرجع وكيف ترصد الرابط نفسه، ولا تستنتج غياب رابط فعلي من حقل غير مرصود. جرّب قبول أي مرجع معرّف بدل مقارنة المرجعين؛ يفشل اختبار الملف السابق.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/sequence-diagrams.md</code></bdi> اكتب رسائل النجاح والفشل بالترتيب وبين من ومن، وحدّد متى يظهر التأكيد للمستخدم، وكيف تدقق أن النتيجة لنفس الطلب وأن القراءة كافية. لا تفترض أن نفس ترتيب هذه التجربة يناسب أي معمارية؛ اربط توقعات مشروعك الوثائقية بمصدرها. لم نختبر HTTP أو توفر ملف فعلي أو خدمة تقارير أو قاعدة بيانات؛ كل هذه الحالات <bdi dir="ltr">product-test=not-run</bdi>.</p>
    <p class="mt-2"><a href="#sequence-accepted-vs-finished" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى مثال قبول الطلب واكتماله</a></p>
    <!-- reader-example-return:sequence-message-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="sequence-parallel-order-proof">
    <h4 id="sequence-parallel-order-proof" class="text-lg font-black">مختبر: فرعان في Sequence Diagram، هل لازم يخلص الأول قبل الثاني؟</h4>
    <p class="mt-2 leading-7">نفترض شاشة تدريبية تحتاج نتيجتين مستقلتين للعرض نفسه: قراءة بيانات الكتالوج وقراءة معلومة توفر. المشاركان منطقيان، مش خدمات جديدة مفروضة على BorrowHub أو مشروعك. في مسار النجاح، تُرسل كل قراءة قبل ردها، وتظهر النتيجة المجمّعة بعد الردين الصحيحين لنفس العرض. لا يوجد شرط أن ينتهي الكتالوج أولًا.</p>
    <p class="mt-2 leading-7">في Mermaid، يوضح مقطع <bdi dir="ltr"><code>par ... and ... end</code></bdi> الفرعين المستقلين، بينما <bdi dir="ltr"><code>alt ... else ... end</code></bdi> يختار بين مسارات بديلة وفق الشرط. هذا رسم مسار نجاح فقط؛ عند فقدان نتيجة أو فشلها يلزم سلوك معتمد منفصل، ولا نعرض نجاحًا كاملًا من نصف الردود.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Mermaid · parallel-read-demo</span><button class="copy-btn" type="button" aria-label="نسخ مخطط تسلسل القراءتين المستقلتين">نسخ المخطط</button></div>
      <pre class="code-content"><code>sequenceDiagram
    participant App
    participant Catalog
    participant Availability
    actor User
    par Catalog read
        App-&gt;&gt;Catalog: request(view-1)
        Catalog--&gt;&gt;App: valid result(view-1)
    and Availability read
        App-&gt;&gt;Availability: request(view-1)
        Availability--&gt;&gt;App: valid result(view-1)
    end
    App--&gt;&gt;User: show combined view(view-1)</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> سجل فيه طلب ونتيجة الكتالوج (<bdi dir="ltr">A, a</bdi>)، وطلب ونتيجة التوفر (<bdi dir="ltr">B, b</bdi>)، ورسالة عرض نهائية (<bdi dir="ltr">SHOW</bdi>). من 120 ترتيبًا للرسائل الخمس، كم ترتيبًا يحافظ على القيود؟ هل ترتيب واحد مرسوم يعني أن بقية التداخلات خطأ؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>parallel_sequence_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python parallel_sequence_lab.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). يولّد ترتيبات سجل اصطناعي مكتمل، ويفحص اتجاه الرسائل والمعرّف والترتيب الجزئي. قائمة التوقعات الستة مستقلة عن شرط الفحص. لا يشغّل عملًا متزامنًا أو يتصل بخادم.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · parallel_sequence_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الترتيب الجزئي للرسائل">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from itertools import permutations

VIEW = "view-1"
A = ("App", "Catalog", "request")
a = ("Catalog", "App", "result")
B = ("App", "Availability", "request")
b = ("Availability", "App", "result")
SHOW = ("App", "User", "show-combined")
MESSAGES = (A, a, B, b, SHOW)
EDGES = ((A, a), (B, b), (a, SHOW), (b, SHOW))

def trace(messages, view=VIEW):
    return [(view, *message) for message in messages]

def review(events, complete):
    if not complete:
        return "incomplete-evidence"
    if any(view != VIEW for view, *_ in events):
        return "wrong-view"
    messages = [(sender, receiver, action)
                for _, sender, receiver, action in events]
    if len(messages) != len(MESSAGES) or set(messages) != set(MESSAGES):
        return "unexpected-message-set"
    positions = {message: index for index, message in enumerate(messages)}
    if any(positions[first] &gt;= positions[second] for first, second in EDGES):
        return "ordering-violation"
    return "success-message-order"

# Expected sequences listed independently of the edge checker.
expected = {
    (A, a, B, b, SHOW),
    (A, B, a, b, SHOW),
    (A, B, b, a, SHOW),
    (B, b, A, a, SHOW),
    (B, A, b, a, SHOW),
    (B, A, a, b, SHOW),
}
all_orders = list(permutations(MESSAGES))
correct = {order for order in all_orders
           if review(trace(order), True) == "success-message-order"}
assert correct == expected
print("All orders:", len(all_orders), "valid interleavings:", len(correct))
print("Only one drawn order:", 1, "valid cases lost:", len(expected) - 1)

cases = [
    ("A first", trace((A, B, a, b, SHOW)), True, "success-message-order"),
    ("B first", trace((A, B, b, a, SHOW)), True, "success-message-order"),
    ("early show", trace((A, a, B, SHOW, b)), True, "ordering-violation"),
    ("reply before request", trace((a, A, B, b, SHOW)), True, "ordering-violation"),
    ("duplicate reply", trace((A, B, a, b, b, SHOW)), True, "unexpected-message-set"),
    ("other view", trace((A, B, a)) + trace((b,), "view-2") + trace((SHOW,)),
     True, "wrong-view"),
    ("partial record", trace((A, B, a)), False, "incomplete-evidence"),
]
for label, events, complete, result in cases:
    actual = review(events, complete)
    assert actual == result, label
    print(label, actual)
print("Synthetic traces only; real concurrency and product test NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف كيف نميز التداخل الصحيح عن الخلل</summary>
      <ol class="mt-3 grid gap-2 text-sm leading-7">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>ستة تداخلات صحيحة من 120:</strong> كل طلب قبل رده، وكلا الردين قبل العرض. لا نشترط تزامن التنفيذ في الزمن الحقيقي؛ يمكن أن يكمل أحد الفرعين قبل أن يبدأ الآخر في سجل مرصود.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>الرد الأول من أي جهة:</strong> <bdi dir="ltr">A B a b SHOW</bdi> و<bdi dir="ltr">A B b a SHOW</bdi> كلاهما صالح. تثبيت ترتيب واحد يرفض خمسة ترتيبات صحيحة، وفحص مجموعة أسماء الرسائل فقط يقبل ترتيبات غير آمنة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>عرض قبل آخر رد، رد قبل طلبه، تكرار غير متفق عليه أو نتيجة عرض آخر:</strong> حالات خارج العقد التدريبي. إذا كان التسجيل ناقصًا، اكتب «دليل غير مكتمل» لا تستنتج أن العرض أو الرد لم يحدث.</li>
      </ol>
      <p class="mt-3 leading-7">هذا اختبار دلالة الترتيب، وليس نموذجًا لكل بروتوكول أو سياسة إعادة المحاولة. في مشروعك لو في اعتماد بين القراءتين، ارسمه صراحة؛ وإذا كانت إحداهما تفشل فوثّق متى يُسمح بعرض جزئي بدل نجاح كامل.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/diagrams/sequence-diagrams.md</code></bdi> وملف المصدر المرفق بمشروعك، سجّل القيود التي يجب أن تحافظ عليها كل الرسائل، وجرب ترتيبين صالحين على الأقل وحالة مخالفة. لا تعتبر مطابقة سجل التدريب اختبار منتج أو إثبات تشغيل متوازٍ أو صحة HTTP أو النتائج الحقيقية. <a href="#sequence-message-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مختبر التسلسل المحدد لطلب واحد</a>.</p>
    <!-- reader-example-return:sequence-parallel-order-proof -->
  </section>

  <!-- 4. Case Study: BorrowHub Equipment Loan Sequence -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. دراسة حالة BorrowHub: مخطط تسلسل استعارة معدة وفحص القواعد</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      المخطط التالي يوثق التفاعل الزمني لطلب استعارة معدة في <strong>BorrowHub</strong>، مبيناً فحص القواعد المعتمدة (اعتماد الحساب، الحد الأقصى لجهازين نشطين - القاعدة 3، وتوفر رصيد المخزون):
    </p>

    <!-- Mermaid Sequence Diagram Code Block -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (sequenceDiagram) — تسلسل تقديم طلب استعارة في BorrowHub</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود Mermaid Sequence">نسخ</button>
      </div>
      <pre class="code-content"><code>sequenceDiagram
    autonumber
    actor Student as طالب (Student)
    participant WebApp as واجهة التطبيق (Web App)
    participant LoanService as خدمة الطلبات (Loan Service)
    participant DB as قاعدة البيانات (Database Store)

    Student-&gt;&gt;WebApp: اختيار معدة وتقديم طلب استعارة (equipment_id)
    WebApp-&gt;&gt;LoanService: submitLoanRequest(userId, equipmentId)

    Note over LoanService,DB: 1. فحص حالة حساب الطالب
    LoanService-&gt;&gt;DB: SELECT status FROM users WHERE id = userId
    DB--&gt;&gt;LoanService: status = 'ACTIVE'

    Note over LoanService,DB: 2. فحص الحد الأقصى للاستعارات النشطة (قاعدة 3: جهازان كحد أقصى)
    LoanService-&gt;&gt;DB: COUNT(loan_requests) WHERE user_id = userId AND status IN ('PENDING','APPROVED','PICKED_UP')
    DB--&gt;&gt;LoanService: activeCount

    alt activeCount &gt;= 2
        LoanService--&gt;&gt;WebApp: خطأ: تجاوزت الحد الأقصى للاستعارة النشطة (جهازان)
        WebApp--&gt;&gt;Student: عرض تنبيه المنع مع توجيه لصفحة الطلبات السابقة
    else activeCount &lt; 2
        Note over LoanService,DB: 3. فحص المخزون المتاح والحجز الذري
        LoanService-&gt;&gt;DB: UPDATE equipment SET available_count = available_count - 1, reserved_count = reserved_count + 1 WHERE id = equipmentId AND available_count &gt; 0
        DB--&gt;&gt;LoanService: rowsUpdated

        alt rowsUpdated == 0 (الكمية نفدت)
            LoanService--&gt;&gt;WebApp: خطأ: المعدة غير متوفرة حالياً في المخزون
            WebApp--&gt;&gt;Student: عرض رسالة اعتذار واقتراح موعد متوقع
        else rowsUpdated == 1 (حجز ناجح)
            LoanService-&gt;&gt;DB: INSERT INTO loan_requests (status: 'PENDING', due_date)
            DB--&gt;&gt;LoanService: loanRequestId
            LoanService-&gt;&gt;DB: INSERT INTO loan_action_logs (loan_id, action: 'SUBMIT')
            DB--&gt;&gt;LoanService: logConfirmed

            LoanService--&gt;&gt;WebApp: نجاح: تم تسجيل الطلب بنجاح وهو بانتظار اعتماد المعمل
            WebApp--&gt;&gt;Student: عرض رقم الطلب وحالة انتظار مراجعة المسؤول؛ لا يبدأ مؤقت الاستلام عند إرسال الطلب
        end
    end</code></pre>
    </div>
  </div>

  <!-- 5. Approved Prompt 09 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. البرومبت المعتمد لتوليد مخططات Sequence لحالات الاستخدام</h3>

    <div class="prompt-section my-4">
      <div class="prompt-heading">
        <h4 class="text-base font-black text-[var(--text-main)]">البرومبت 09: مخططات Sequence Diagram لحالات الاستخدام</h4>
        <span class="prompt-index">PROMPT 09</span>
      </div>
      <div class="prompt-meta">
        <span>المدخلات: docs/PRD.md + docs/user-flow.md + حالات الاستخدام</span>
        <span>المخرجات: docs/diagrams/sequence-diagrams.md + sequence-diagrams.mmd</span>
      </div>
      <div class="code-container" dir="ltr">
        <div class="code-header">
          <span class="code-lang">PROMPT 09 — Sequence Diagram Generation</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ البرومبت 09">نسخ</button>
        </div>
        <pre class="code-content"><code>Act as a Senior Software Architect and UML Expert.
Read the PRD, User Flow and Use Case documents.
Create a separate Mermaid sequenceDiagram for each main MVP use case.
Show actor, logical participants, requests/responses, validations,
data operations, alt/else branches, success and error scenarios.
Use a Backend or API component only if documented; otherwise use
User, Application and Data Store as logical participants.
Save docs/diagrams/sequence-diagrams.md and separate .mmd sources.
Validate actor permissions and the sequence against PRD. Explain in Arabic.
Generate no application code.</code></pre>
      </div>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 17: Class Diagram & Object-Oriented Design
 * Sequence Position: 17
 * ========================================================================= */
export const topic17Html = `
<aside class="callout note"><p><strong>حدود نموذج BorrowHub:</strong> هذه أمثلة جزئية لتعليم النمذجة وليست مخططًا تنفيذيًا معتمدًا أو بديلًا عن PRD. حالات ACTIVE/SUSPENDED وحدها لا توثق انتظار اعتماد الحساب، وحقول الأمثلة لا تستكمل بالضرورة سبب الاستعارة وتاريخ البداية وحد المدة (10 أيام). دوّن هذه الفجوات في database-review.md وراجع تمثيلها مع مالك PRD قبل التنفيذ. أسماء حالات الطلب وتعريف الحالات النشطة وتوقيت حجز المخزون تحتاج توحيدًا بين State وERD وSequence وClass؛ لا تنسخها كنموذج نهائي. مهلة 48 ساعة مرتبطة بتاريخ بداية الطلب وفق التعريف الموثق، والتسليم والإرجاع يؤكدهما المسؤول، والتلف لا يعود للمتاح، والتأخر متابعة يدوية دون حظر تلقائي.</p></aside>
<section id="topic-17-class-diagram" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 17 · المحطة الأساسية</span>
    <span class="step-pill">التصميم الكائني والمعماري</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مخطط الكلاسات البرمجية (Class Diagram)</h2>
      <div class="step-subtitle">بناء الهيكل الكائني للنظام وعلاقات الفئات اعتماداً على مخرجات ERD وSequence</div>
    </div>
  </div>

  <!-- 1. What is Class Diagram -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هو مخطط Class Diagram؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      مخطط <strong>Class Diagram</strong> هو المخطط الهيكلي المركزي في هندسة البرمجيات كائنية التوجه (OOP).
      يوضح المخطط الكلاسات البرمجية التي سيتألف منها كود النظام، ومسؤوليات كل كلاس، وحقوله وخصائصه (Attributes)، والدوال والعمليات التي يؤديها (Methods / Operations)، والعلاقات التنسيقية بين الكلاسات (Associations, Compositions, Inheritances).
    </p>
  </div>

  <!-- 2. The Golden Engineering Order: Why Class comes AFTER ERD & Sequence -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. سر الترتيب الهندسي: لماذا يأتي Class Diagram بعد ERD وSequence؟</h3>
    <div class="callout tip my-4">
      <div class="callout-header">
        <span class="callout-icon">💡</span>
        <span>حتمية التسلسل المعماري المعتمد</span>
      </div>
      <p class="leading-7">
        <strong>لا يمكن تصميم كلاسات برمجية ناضجة في الفراغ قبل تحديد البيانات والتفاعلات!</strong><br>
        كثير من المطورين يقعون في خطأ رسم Class Diagram مبكراً فيخترعون دوالاً وهمية وكلاسات لا وظيفة لها. الترتيب الصحيح المعتمد في مسارنا:<br>
        1. <strong>PRD &amp; Domain Model:</strong> يحددان مفاهيم العمل ونطاق MVP.<br>
        2. <strong>ERD:</strong> يحدد الكيانات المخزنة، الخصائص الأساسية، والمفاتيح (لتغذية خصائص الكلاسات <code>attributes</code>).<br>
        3. <strong>Sequence Diagram:</strong> يحدد الرسائل المتبادلة بين المكونات لتنفيذ المهام (لتغذية وتبرير دوال الكلاسات <code>methods</code>).<br>
        4. <strong>Class Diagram (الآن):</strong> يجمع البيانات والتفاعلات في كلاسات ومسؤوليات مرتبطة بالمصادر، مع توثيق القرارات المفتوحة وعدم اعتماد التخمينات.
      </p>
    </div>
  </div>

  <!-- 3. Mermaid Class Syntax & Relationships -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. قواعد كتابة Class Diagram ومحددات الرؤية والعلاقات</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تتضمن صياغة <code>Mermaid classDiagram</code> محددات الرؤية القياسية وأنواع العلاقات:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الرمز</th>
            <th>محدد الرؤية (Visibility)</th>
            <th>نوع العلاقة (Relationship)</th>
            <th>الصيغة في Mermaid</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>+</code></td>
            <td>عام (Public) - متاح للجميع</td>
            <td>الوراثة / التعميم (Inheritance)</td>
            <td><code>ClassA &lt;|-- ClassB</code></td>
          </tr>
          <tr>
            <td><code>-</code></td>
            <td>خاص (Private) - داخل الكلاس فقط</td>
            <td>التركيب القوي (Composition)</td>
            <td><code>Parent *-- Child</code></td>
          </tr>
          <tr>
            <td><code>#</code></td>
            <td>محمي (Protected) - للكلاس وأبنائه</td>
            <td>التجميع الضعيف (Aggregation)</td>
            <td><code>Whole o-- Part</code></td>
          </tr>
          <tr>
            <td><code>~</code></td>
            <td>حزمة (Package / Internal)</td>
            <td>الارتباط العادي (Association)</td>
            <td><code>ClassA --&gt; ClassB</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. Case Study: BorrowHub Class Diagram -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. دراسة حالة BorrowHub: مسودة Class Diagram للمراجعة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      راجع أسماء الكلاسات والحقول والعمليات مقابل جداول ERD ورسائل Sequence Diagram؛ تشابه الأسماء وحده لا يثبت الاتساق أو اكتمال المسؤوليات:
    </p>

    <!-- Mermaid Class Diagram Code Block -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (classDiagram) — مخطط كلاسات مشروع BorrowHub لنطاق MVP</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود Mermaid Class">نسخ</button>
      </div>
      <pre class="code-content"><code>classDiagram
    direction TB

    class UserRole {
        &lt;&lt;enumeration&gt;&gt;
        STUDENT
        LAB_ADMIN
    }

    class UserStatus {
        &lt;&lt;enumeration&gt;&gt;
        ACTIVE
        SUSPENDED
    }

    class LoanStatus {
        &lt;&lt;enumeration&gt;&gt;
        PENDING
        APPROVED
        REJECTED
        PICKED_UP
        RETURNED
    }

    class User {
        +UUID id
        +String fullName
        +String email
        +UserRole role
        +UserStatus status
        +DateTime createdAt
        +canBorrow() bool
        +hasActiveLoansExceeded(int maxLimit) bool
    }

    class EquipmentCategory {
        +UUID id
        +String name
        +String description
        +String icon
    }

    class Equipment {
        +UUID id
        +UUID categoryId
        +String name
        +String modelNumber
        +int totalCount
        +int availableCount
        +int reservedCount
        +int borrowedCount
        +int damagedCount
        +isAvailable() bool
        +reserveStock() bool
        +confirmPickup() void
        +processReturn(bool isDamaged) void
    }

    class LoanRequest {
        +UUID id
        +UUID userId
        +UUID equipmentId
        +LoanStatus status
        +DateTime requestedAt
        +DateTime dueDate
        +DateTime pickedUpAt
        +DateTime returnedAt
        +approve(UUID adminId) void
        +reject(UUID adminId, String reason) void
        +markPickedUp() void
        +markReturned() void
    }

    class LoanActionLog {
        +UUID id
        +UUID loanRequestId
        +UUID actorId
        +String actionType
        +String notes
        +DateTime createdAt
    }

    EquipmentCategory "1" --&gt; "*" Equipment : categorizes
    User "1" --&gt; "*" LoanRequest : submits
    Equipment "1" --&gt; "*" LoanRequest : requested in
    LoanRequest "1" *-- "*" LoanActionLog : tracks history
    User "1" --&gt; "*" LoanActionLog : performs action
    User ..&gt; UserRole
    User ..&gt; UserStatus
    LoanRequest ..&gt; LoanStatus</code></pre>
    </div>
  </div>

  <section id="class-loan-multiplicity" aria-labelledby="class-loan-multiplicity-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="class-loan-multiplicity-title" class="text-lg font-black">مثال: اقرأ عدد الطلبات من الطرفين</h4>
    <p class="mt-2 leading-7">هذا جزء من مخطط BorrowHub للمراجعة فقط. ابدأ بكائن واحد من أحد الطرفين واقرأ الرقم عند الطرف الآخر:</p>
    <pre dir="ltr" class="my-3 overflow-x-auto rounded-lg bg-slate-950 p-3 text-sm text-slate-100"><code>Equipment "1" --&gt; "*" LoanRequest</code></pre>
    <ul class="grid gap-3 sm:grid-cols-2">
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>ابدأ بمعدة واحدة</strong><p class="mt-1 text-sm leading-7">قد تكون جديدة ولم تُطلب بعد، أو تظهر في أكثر من طلب في السجل. النجمة هنا تعني صفر أو أكثر، مش طلبًا واحدًا على الأقل.</p></li>
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>ابدأ بطلب واحد</strong><p class="mt-1 text-sm leading-7">كل طلب يرتبط بمعدة واحدة في هذا المخطط. طلب بلا معدة، أو فيه معدّتان، لا يطابق العلاقة المرسومة.</p></li>
    </ul>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">هل طلبان سابقان يعنيان أن الطلبين ممكن ينشطوا في نفس اللحظة؟</summary>
      <p class="text-sm leading-7">لا. التعددية تصف عدد الارتباطات، لا توقيت الاستعارة ولا توفر القطع. راجع قاعدة التوفّر المعتمدة وافحصها منفصلة في الواجهة والخادم. المخطط وحده لا ينفّذ قيدًا في قاعدة البيانات.</p>
    </details>
    <p class="mt-2 text-sm leading-7">جرّبها: <a href="/learn/diagram-lab#diagram-class" class="underline">افتح بطاقة الكلاسات في المختبر</a> وأنت متصل، ونزّل المصدر. على نسخة تدريبية فقط، بدّل النجمة إلى <code dir="ltr">1..*</code>: هل تظل المعدة الجديدة التي لم تُطلب بعد مقبولة؟ <a href="https://mermaid.js.org/syntax/classDiagram" class="underline">مرجع Mermaid للتعددية</a>.</p>
  </section>

  <!-- 5. Cross-Diagram Naming Consistency Table -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. جدول اتساق الأسماء والمفردات بين المخططات الهندسية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      اتساق المسميات بداية للمراجعة. طابق أيضًا المعنى وأنواع البيانات والعمليات وتوزيع المسؤوليات، ودوّن الفجوات والقرارات غير المحسومة:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>المفهوم المعماري</th>
            <th>مخطط ERD (جداول وقواعد)</th>
            <th>مخطط DBML (dbdiagram.io)</th>
            <th>مخطط Sequence (تفاعلات)</th>
            <th>مخطط Class (كلاسات OOP)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المستخدم والفاعل</strong></td>
            <td><code>users</code> (جدول)</td>
            <td><code>Table users</code></td>
            <td><code>actor Student</code> / <code>Admin</code></td>
            <td><code>class User</code></td>
          </tr>
          <tr>
            <td><strong>الأجهزة المعملية</strong></td>
            <td><code>equipment</code> (جدول)</td>
            <td><code>Table equipment</code></td>
            <td><code>equipmentId</code> / رصيد المخزون</td>
            <td><code>class Equipment</code></td>
          </tr>
          <tr>
            <td><strong>تصنيف الأجهزة</strong></td>
            <td><code>equipment_categories</code></td>
            <td><code>Table equipment_categories</code></td>
            <td>فئات الأجهزة في الكتالوج</td>
            <td><code>class EquipmentCategory</code></td>
          </tr>
          <tr>
            <td><strong>طلب الاستعارة</strong></td>
            <td><code>loan_requests</code> (جدول)</td>
            <td><code>Table loan_requests</code></td>
            <td><code>submitLoanRequest()</code></td>
            <td><code>class LoanRequest</code></td>
          </tr>
          <tr>
            <td><strong>سجل الحركات والتدقيق</strong></td>
            <td><code>loan_action_logs</code></td>
            <td><code>Table loan_action_logs</code></td>
            <td>تسجيل الحدث الذري في Log</td>
            <td><code>class LoanActionLog</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="class-operation-local-lab">
    <h4 id="class-operation-local-lab" class="text-lg font-black">مختبر محلي: هل العملية موجودة عند الكلاس المستقبِل؟</h4>
    <p class="mt-2 leading-7">في مخطط Sequence السابق ترسل الواجهة <bdi dir="ltr"><code>submitLoanRequest(userId, equipmentId)</code></bdi> إلى المشارك المنطقي <bdi dir="ltr">LoanService</bdi>. مخطط الكلاسات أعلاه لا يعرض كلاسًا يطابق هذا المشارك مباشرة؛ لا يكفي وجود <bdi dir="ltr">LoanRequest</bdi> أو تشابه الأسماء. سجّل فجوة في توزيع المسؤوليات وراجعها مع صاحب التصميم، بدل افتراض أن كل مشارك لازم يصير كلاسًا بنفس الاسم.</p>
    <p class="mt-2 leading-7">للتدريب فقط، افترض أن قرار توزيع المسؤولية في مثال مصغّر هو ربط الرسالة بكلاس <bdi dir="ltr">LoanService</bdi> وعملية عامة تستقبل معرّف المستخدم ثم معرّف المعدة من نوع UUID، وتعيد <bdi dir="ltr">SubmissionResult</bdi> (اسم نوع نتيجة مقترح في التدريب، وليس عقد API معتمدًا). الاسم وترتيب المعاني مهمان: لو عكست معرّفي UUID قد تبقى الأنواع صحيحة ويصبح العقد مختلفًا.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>class_operation_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python class_operation_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). نمثّل توقيعات عمليات مرسومة بقواميس، ونقارنها بعقد مفترض؛ لا نستدعي أي طريقة حقيقية ولا نستنتج صلاحيات النظام من كون العملية عامة. اكتمال التصميم هنا يعني أن جزء المخطط المطلوب للمراجعة موجود، وليس اكتمال المشروع. نستخدم True وFalse فقط للدليل المحسوم، وNone لما لا نعرف. نراجع العملية المختارة عند المستقبِل المحدد فقط، لا كل الكلاسات. في تمثيل Python التدريبي، غياب مفتاح العملية من قاموس مكتمل يختلف عن وجود المفتاح بقيمة None (التوقيع غير موثق). إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · class_operation_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مسؤولية العملية">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# A proposed design-level contract, not implemented classes.
OPERATION = "submitLoanRequest"
PARAMETERS = (("userId", "UUID"), ("equipmentId", "UUID"))
RESULT = "SubmissionResult"
SIGNATURE = ("public", PARAMETERS, RESULT)
OWNER = "LoanService"

def text(value):
    return isinstance(value, str) and bool(value.strip())

def review(classes, receiver, complete):
    if receiver is None:
        return "mapping-unresolved"
    if not text(receiver):
        return "invalid-design"
    if complete is None:
        return "coverage-unconfirmed"
    if type(complete) is not bool:
        return "invalid-design"
    if not complete:
        return "incomplete-design"
    if not isinstance(classes, dict):
        return "invalid-design"
    if receiver not in classes:
        return "missing-receiver"
    methods = classes[receiver]
    if methods is None:
        return "operations-unconfirmed"
    if not isinstance(methods, dict):
        return "invalid-design"
    if OPERATION not in methods:
        return "missing-operation"
    signature = methods[OPERATION]
    if signature is None:
        return "signature-unconfirmed"
    if not isinstance(signature, tuple) or len(signature) != 3:
        return "invalid-design"
    visibility, parameters, result = signature
    if visibility not in (None, "public", "private", "protected", "package"):
        return "invalid-design"
    if result is not None and not text(result):
        return "invalid-design"
    if parameters is not None:
        if not isinstance(parameters, tuple) or any(
            not isinstance(pair, tuple) or len(pair) != 2
            or any(field is not None and not text(field) for field in pair)
            for pair in parameters
        ):
            return "invalid-design"
        names = [name for name, _ in parameters if name is not None]
        if len(names) != len(set(names)):
            return "invalid-design"
    if visibility is None or parameters is None or result is None:
        return "signature-unconfirmed"
    if any(field is None for pair in parameters for field in pair):
        return "signature-unconfirmed"
    if visibility != "public":
        return "not-public"
    if parameters != PARAMETERS:
        return "parameter-mismatch"
    if result != RESULT:
        return "result-mismatch"
    return "contract-aligned"

def design(signature, owner=OWNER):
    return {owner: {OPERATION: signature}, "Equipment": {}}

cases = [
    ("aligned", design(SIGNATURE), OWNER, True, "contract-aligned"),
    ("wrong-owner", {OWNER: {}, "LoanRequest": {OPERATION: SIGNATURE}}, OWNER, True, "missing-operation"),
    ("receiver-absent", design(SIGNATURE, "LoanRequest"), OWNER, True, "missing-receiver"),
    ("wrong-operation", {OWNER: {"approve": SIGNATURE}}, OWNER, True, "missing-operation"),
    ("swapped-ids", design(("public", tuple(reversed(PARAMETERS)), RESULT)), OWNER, True, "parameter-mismatch"),
    ("wrong-type", design(("public", (("userId", "int"), ("equipmentId", "UUID")), RESULT)), OWNER, True, "parameter-mismatch"),
    ("missing-id", design(("public", PARAMETERS[:1], RESULT)), OWNER, True, "parameter-mismatch"),
    ("wrong-result", design(("public", PARAMETERS, "void")), OWNER, True, "result-mismatch"),
    ("private-method", design(("private", PARAMETERS, RESULT)), OWNER, True, "not-public"),
    ("mapping-open", design(SIGNATURE), None, True, "mapping-unresolved"),
    ("partial-diagram", {"Equipment": {}}, OWNER, False, "incomplete-design"),
    ("listed-no-signature", design(None), OWNER, True, "signature-unconfirmed"),
    ("unknown-return", design(("public", PARAMETERS, None)), OWNER, True, "signature-unconfirmed"),
    ("unknown-parameters", design(("public", None, RESULT)), OWNER, True, "signature-unconfirmed"),
    ("unknown-visibility", design((None, PARAMETERS, RESULT)), OWNER, True, "signature-unconfirmed"),
    ("unknown-type", design(("public", (("userId", None), PARAMETERS[1]), RESULT)), OWNER, True, "signature-unconfirmed"),
    ("unknown-methods", {OWNER: None}, OWNER, True, "operations-unconfirmed"),
    ("zero-parameters", design(("public", (), RESULT)), OWNER, True, "parameter-mismatch"),
    ("blank-receiver", design(SIGNATURE), " ", True, "invalid-design"),
    ("list-receiver", design(SIGNATURE), [OWNER], True, "invalid-design"),
    ("text-coverage", design(SIGNATURE), OWNER, "false", "invalid-design"),
    ("unknown-coverage", design(SIGNATURE), OWNER, None, "coverage-unconfirmed"),
    ("absent-classes", None, OWNER, True, "invalid-design"),
    ("bad-methods", {OWNER: []}, OWNER, True, "invalid-design"),
    ("short-signature", design(("public", PARAMETERS)), OWNER, True, "invalid-design"),
    ("bad-parameter", design(("public", (("userId",),), RESULT)), OWNER, True, "invalid-design"),
    ("duplicate-name", design(("public", (PARAMETERS[0], PARAMETERS[0]), RESULT)), OWNER, True, "invalid-design"),
    ("blank-result", design(("public", PARAMETERS, " ")), OWNER, True, "invalid-design"),
    ("bad-visibility", design(("published", PARAMETERS, RESULT)), OWNER, True, "invalid-design"),
]
for name, classes, receiver, complete, expected in cases:
    result = review(classes, receiver, complete)
    assert result == expected, (name, result)
    print(name, result, "implementation-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> عملية بالاسم نفسه عند كلاس مختلف لا تسد الفجوة إذا بقي ربط المستقبِل المعتمد كما هو. تبديل وسيطين من النوع نفسه يفشل مقارنة المعاني المرتّبة. غياب قرار الربط أو جزء من المخطط لا يعني أن العملية غير موجودة؛ المراجعة غير محسومة. وجود اسم العملية دون توقيع أو نوع نتيجة يعطي <bdi dir="ltr">signature-unconfirmed</bdi>؛ غياب قائمة العمليات يعطي <bdi dir="ltr">operations-unconfirmed</bdi>. قائمة مدخلات فارغة معروفة (<bdi dir="ltr">()</bdi>) تعني صفر مدخلات، وليست قائمة غير موثقة (None). راجع التوقيع غير المكتمل قبل تأكيد الاتساق أو المخالفة. إذا كانت البنية غير صالحة أو مؤشر الاكتمال نصًا بدل قيمة منطقية، يعطي المختبر <bdi dir="ltr">invalid-design</bdi> لا حكمًا على تنفيذ الكلاس.</p>
    <p class="mt-2 leading-7">في نسختك التدريبية، بدّل <code dir="ltr">parameters != PARAMETERS</code> إلى مقارنة الأنواع فقط <code dir="ltr">tuple(t for _, t in parameters) != tuple(t for _, t in PARAMETERS)</code>؛ يفشل اختبار تبديل المعرّفين. أعد الشرط وجرّب البحث عن اسم العملية في كل الكلاسات دون احترام الكلاس المستقبِل؛ يفشل اختبار توزيع المسؤولية.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/class-diagram.md</code></bdi> اختَر رسالة من Sequence واكتب مصدرها، المستقبِل المنطقي، قرار توزيع المسؤولية، اسم العملية، معاني وأنواع المدخلات بالترتيب، والنتيجة. إذا بقي قرار التوزيع مفتوحًا لا تضف كلاسًا مفترضًا باعتباره معتمدًا. اتساق التوقيع وصف تصميمي فقط، وليس اختبار تنفيذ أو API أو قاعدة بيانات؛ كل الحالات <bdi dir="ltr">implementation-test=not-run</bdi>.</p>
    <p class="mt-2"><a href="/learn/sequence-diagram-modeling#sequence-message-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع مختبر الرسائل في Sequence Diagram</a></p>
    <!-- reader-example-return:class-operation-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="class-instance-history-proof">
    <h4 id="class-instance-history-proof" class="text-lg font-black">مختبر الكلاسات: طلبان من نفس الكلاس، ليش ظهر سجل الأول عند الثاني؟</h4>
    <p class="mt-2 leading-7">في الرسم أعلاه كل طلب له سجل إجراءات خاص به. لو اخترت تمثيل السجل بقائمة قابلة للتعديل داخل برنامج Python للتدريب، لازم تميّز بين خاصية للصنف كله <bdi dir="ltr"><code>Request.events</code></bdi> وخاصية لكل كائن <bdi dir="ltr"><code>self.events</code></bdi>. الكائنان عندهما معرّفان مختلفان، وقد تبدو القائمتان الفارغتان متساويتين (<code dir="ltr">==</code>) وهي في الحقيقة قائمة واحدة مشتركة (<code dir="ltr">is</code>). الرسم وحده لا يفرض كيفية تخصيص الذاكرة.</p>
    <p class="mt-2 leading-7">انسخ المثال إلى ملف تدريبي جديد <bdi dir="ltr"><code>class_history_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python class_history_lab.py</code></bdi> (Python 3.11+ أو python3، دون <code dir="ltr">-O</code>). في كل تشغيل نبني صنفًا جديدًا وطلبين اصطناعيين <bdi dir="ltr">R101</bdi> و<bdi dir="ltr">R102</bdi>، ثم ننشئ طلبًا ثالثًا بعد تسجيل الأحداث. لا نعتمد توقيعات أو أنواعًا جديدة في مخطط BorrowHub؛ هذه مقارنة لحالتين برمجيتين في الذاكرة فقط.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · class_history_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ملكية سجل الكائن">نسخ</button></div>
      <pre class="code-content"><code># Fresh class for each synthetic run: no persistence or real records.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def exercise(name, per_instance, expected_shared, first, final, new):
    class Request:
        events = []

        def __init__(self, request_id):
            self.request_id = request_id
            if per_instance:
                self.events = []

        def record(self, action):
            self.events.append(f"{self.request_id}:{action}")

    a = Request("R101")
    b = Request("R102")
    assert a.events == b.events == []
    shared = a.events is b.events
    assert shared == expected_shared, (name, "identity", shared)
    a.record("submitted")
    observed = [a.events[:], b.events[:]]
    assert observed == first, (name, "first", observed)
    print(f"{name} after A: shared={shared} A={a.events} B={b.events}")

    b.record("submitted")
    a.record("reviewed")
    observed = [a.events[:], b.events[:]]
    assert observed == final, (name, "final", observed)
    c = Request("R103")
    assert c.events == new, (name, "new", c.events)
    print(f"{name} final: A={a.events} B={b.events} C={c.events}")

a1 = "R101:submitted"
b1 = "R102:submitted"
a2 = "R101:reviewed"
exercise("class-level", False, True,
         [[a1], [a1]], [[a1, b1, a2], [a1, b1, a2]], [a1, b1, a2])
exercise("per-instance", True, False,
         [[a1], []], [[a1, a2], [b1]], [])
# Independent nested mutable fixture: a fresh top-level list is not enough.
from copy import deepcopy

def nested_history(name, independent):
    template = [{"kind": "created", "tags": []}]

    class SeededRequest:
        def __init__(self, request_id):
            self.request_id = request_id
            self.events = deepcopy(template) if independent else list(template)

    a = SeededRequest("R101")
    b = SeededRequest("R102")
    assert a.events == b.events == template, (name, "initial")
    assert a.events is not b.events and a.events is not template, (name, "outer")
    shared_nested = a.events[0]["tags"] is b.events[0]["tags"]
    assert shared_nested == (not independent), (name, "nested", shared_nested)
    a.events[0]["tags"].append("reviewed")
    a.events.append({"kind": "note", "tags": ["R101"]})
    c = SeededRequest("R103")
    expected_other = [] if independent else ["reviewed"]
    assert a.events == [{"kind": "created", "tags": ["reviewed"]},
                        {"kind": "note", "tags": ["R101"]}], (name, "A")
    for request in (b, c):
        assert request.events == [{"kind": "created", "tags": expected_other}], (name, request.request_id)
    assert template == [{"kind": "created", "tags": expected_other}], (name, "template")
    print(f"{name}: outer-shared=False nested-shared={shared_nested}")
    print(f"{name}: A={a.events[0]['tags']} B={b.events[0]['tags']} C={c.events[0]['tags']} template={template[0]['tags']}")
    print(f"{name}: lengths={len(a.events)},{len(b.events)},{len(c.events)},{len(template)}")

nested_history("shallow-copy", False)
nested_history("deep-copy", True)
print("Synthetic Python objects only; persistence and API NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف السجل المتوقع لكل طلب</summary>
      <div class="grid gap-3 sm:grid-cols-2 mt-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong class="block">قائمة على مستوى الصنف</strong><p class="text-sm leading-7 mt-1">بعد إضافة حدث A، يظهر <bdi dir="ltr">R101:submitted</bdi> لدى الطلب B كذلك. في النهاية كل الطلبات الثلاثة تعرض نفس الأحداث الثلاثة، حتى الطلب الجديد الذي لم يسجّل أي حدث.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong class="block">قائمة لكل كائن</strong><p class="text-sm leading-7 mt-1">سجل A يصبح <bdi dir="ltr">R101:submitted</bdi> ثم <bdi dir="ltr">R101:reviewed</bdi>، وسجل B فقط <bdi dir="ltr">R102:submitted</bdi>، وسجل C فارغ بالفعل. الأحداث المتشابهة بالاسم ليست الحدث نفسه.</p></div>
      </div>
    </details>
    <p class="mt-2 leading-7"><strong>غيّر شرطًا واحدًا:</strong> استبدل <bdi dir="ltr"><code>if per_instance:</code></bdi> بـ <bdi dir="ltr"><code>if False:</code></bdi>؛ يفشل فحص هوية القائمة في الحالة الثانية قبل الإضافة. ثم أعده وجرّب تسجيل كل حدث باسم <bdi dir="ltr">R101</bdi> بدل معرّف الكائن الفعلي؛ يفشل فحص السجل النهائي حتى لو بقي عدد الأحداث نفسه.</p>
    <p class="mt-2 leading-7"><strong>تجربة ثانية: قائمة مستقلة في الخارج، لكن محتواها مش مستقل.</strong> ننشئ قالبًا تدريبيًا يحتوي حدثًا واحدًا بداخله قائمة وسوم فارغة. <bdi dir="ltr"><code>list(template)</code></bdi> ينشئ قائمة خارجية جديدة لكل طلب، لكن القواميس وقوائم الوسوم داخلها تبقى مشتركة. في التجربة، إضافة حدث جديد لـ A لا تغيّر طول سجل B، لكن إضافة وسم reviewed داخل حدث A تظهر عند B وفي القالب أيضًا، وحتى عند C المنشأ لاحقًا. لذلك فحص طول القائمة أو هويتها الخارجية لا يكفي وحده.</p>
    <p class="mt-2 leading-7">نبدأ من قالب جديد في الحالة الثانية ونستخدم <bdi dir="ltr"><code>deepcopy(template)</code></bdi> للبيانات الاصطناعية البسيطة هنا. يبقى الوسم عند A فقط والقالب وB وC بدون وسوم. هذا لا يعني أن النسخ العميق مناسب لكل كائن؛ قد يكون لبعض العلاقات قصد مشاركة، وموارد مثل الاتصالات لا تُعامل مثل القوائم والقواميس. حدد ملكية كل مستوى حسب التصميم. جرّب استبدال النسخ العميق بالسطحي، ثم استبدال النسخ السطحي بإسناد القالب نفسه؛ يفشل فحص مختلف لكل تغيير.</p>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/diagrams/class-diagram.md</code></bdi> اختر علاقة لها حالة قابلة للتعديل. اكتب هل هي حالة مشتركة عمدًا أم مستقلة لكل كائن، وما مصدر القرار، وجرّب كائنين ثم كائنًا جديدًا. سجّل المعرّفات والنتائج الفعلية لكل واحد (ولا تكتفِ بالمجموع). هذا تشغيل كائنات اصطناعية في الذاكرة، وليس دليلًا على تخزين أو صلاحية API أو خصوصية بين جلسات مستخدمين أو حذف السجلات. سياسة الاحتفاظ بالسجل قرار مستقل.</p>
    <a href="#class-operation-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">راجع دليل توزيع مسؤولية العملية</a>
    <!-- reader-example-return:class-instance-history-proof -->
  </section>

  <!-- 6. Approved Prompt 11 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">6. البرومبت المعتمد لتوليد Class Diagram</h3>

    <div class="prompt-section my-4">
      <div class="prompt-heading">
        <h4 class="text-base font-black text-[var(--text-main)]">البرومبت 11: مخطط الكلاسات البرمجية</h4>
        <span class="prompt-index">PROMPT 11</span>
      </div>
      <div class="prompt-meta">
        <span>المدخلات: docs/PRD.md + docs/diagrams/domain-model.md + docs/ERD.md + docs/diagrams/sequence-diagrams.md</span>
        <span>المخرجات: docs/diagrams/class-diagram.md + class-diagram.mmd</span>
      </div>
      <div class="code-container" dir="ltr">
        <div class="code-header">
          <span class="code-lang">PROMPT 11 — Class Diagram Generation</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ البرومبت 11">نسخ</button>
        </div>
        <pre class="code-content"><code>Act as a Senior Object-Oriented Design Expert.
Read the PRD, Domain Model, ERD and relevant Sequence Diagrams.
Create ONLY a design-level Mermaid classDiagram for the MVP.
Show justified classes, responsibilities, important attributes,
meaningful associations and multiplicity; include operations only if supported.
Avoid unnecessary implementation/framework assumptions.
Save docs/diagrams/class-diagram.md and class-diagram.mmd.
Explain design decisions and assumptions in Arabic.</code></pre>
      </div>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * Wave-2 Ticket 06 Topic Entries Export
 * Covers authoritative sequence slots 14, 15, 16, 17
 * ========================================================================= */
export const t06Entries: TopicItem[] = [
  {
    id: 'relational-erd-design',
    number: '14',
    slug: 'relational-erd-design',
    title: 'مخطط العلاقات بين الكيانات (ERD) ونمذجة قواعد البيانات',
    subtitle: 'تصميم الجداول والمفاتيح والعلاقات والقيود لنطاق MVP مع مراجعة الجودة وتجنب حالات السباق',
    category: 'database',
    categoryName: 'قواعد البيانات والنمذجة',
    stageTag: 'نمذجة قواعد البيانات',
    summary: 'تحويل مفاهيم النظام وقواعد العمل المعتمدة إلى مخطط علائقي (ERD) منضبط يحدد الجداول والأعمدة والمفاتيح الأساسية والأجنبية (PK/FK) ودرجات العلاقة (Cardinality)، مع تطبيق قيود السلامة المرجعية وصيغة التفكيك 3NF ومراجعة حالات التزامن وحفظ المخرجات في docs/ERD.md وdocs/database-review.md.',
    tags: ['ERD', 'Database Modeling', 'Primary Key', 'Foreign Key', 'Cardinality', '3NF', 'Constraints', 'BorrowHub'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 7,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic14Html),
    htmlContent: topic14Html,

    goal: 'تصميم وتوثيق مخطط العلاقات بين الكيانات (ERD) لنطاق MVP بدقة هندسية تشمل تحديد الجداول، المفاتيح الأساسية والأجنبية، القيود، معايير التكامل المرجعي، ومراجعة التزامن، وتوثيق المخطط في docs/ERD.md وتقرير المراجعة في docs/database-review.md.',
    prerequisites: [
      'وثيقة متطلبات المنتج المعتمدة docs/PRD.md وقواعد العمل',
      'مسار تدفق المستخدم docs/user-flow.md والنموذج المفاهيمي docs/diagrams/domain-model.md'
    ],
    steps: [
      '1. اقرأ وثيقة PRD وقواعد العمل (Business Rules) والنموذج المفاهيمي لمجال العمل (Domain Model) بدقة.',
      '2. استخرج الكيانات الحقيقية التي تتطلب حفظاً دائماً في قاعدة البيانات، وميّز بين المفهوم التجاري المجرد والجدول المخزن.',
      '3. حدد أسماء الجداول بصيغة الجمع القياسية (مثل users, equipment, loan_requests)، وحدد المفتاح الأساسي (PK) لكل جدول ونوعه (UUID أو BigInt Auto-increment).',
      '4. حدد المفاتيح الأجنبية (Foreign Keys) وعلاقات الترابط ودرجات العلاقة (Cardinality: 1:1, 1:N, N:M) بدقة.',
      '5. ضع قيود الحقول الضرورية (NOT NULL, UNIQUE, CHECK) وفهارس البحث المبررة (Indexes) دون إفراط.',
      '6. راجع قواعد سلامة البيانات وتجنب التكرار غير المنطقي (تطبيق 3NF حيث يلزم)، وافحص حالات السباق (Race Conditions) وتحديث المخزون الذري (Atomic Updates).',
      '7. استخدم البرومبت المعتمد (PROMPT 12) لتوليد كود Mermaid erDiagram ووثيقة docs/ERD.md، ثم طبق فحص الجودة ببرومبت (PROMPT 13) لحفظ docs/database-review.md.'
    ],
    promptRefs: [
      'prompt-12-erd-dbml-mermaid',
      'prompt-13-database-quality-review'
    ],
    outputs: [
      'docs/ERD.md',
      'docs/database-review.md'
    ],
    checklist: [
      'تمييز صريح بين النموذج المفاهيمي (Domain Model) ومخطط قاعدة البيانات العلائقي (ERD).',
      'تحديد المفاتيح الأساسية (PK) والمفاتيح الأجنبية (FK) لكل جدول بعلاقات واضحة.',
      'تحديد درجات العلاقة (Cardinality: 1:1, 1:N, N:M) مع تفسير سبب كل علاقة.',
      'إضافة قيود السلامة المرجعية (NOT NULL, UNIQUE, CHECK) ومحددات القيم المقبولة.',
      'معالجة حالات التزامن وحساب المخزون (الكمية الإجمالية = المتاحة + المحجوزة + المستعارة + التالفة).',
      'توثيق مراجعة الجودة الشاملة في docs/database-review.md قبل الانتقال للخطوة التالية.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 14,
  },
  {
    id: 'dbml-dbdiagram-io',
    number: '15',
    slug: 'dbml-dbdiagram-io',
    title: 'لغة DBML ومحرر dbdiagram.io',
    subtitle: 'كتابة مخططات قواعد البيانات بلغة DBML التفاعلية، تصدير SQL، وفهم الفروق الجوهرية عن Mermaid',
    category: 'database',
    categoryName: 'قواعد البيانات والنمذجة',
    stageTag: 'أدوات نمذجة البيانات',
    summary: 'كتابة DBML محلياً ثم تصييره ومراجعة المخطط وتصدير DDL فعلي من أداة تدعم الصيغة؛ سجّل التصيير أو التصدير Not Run وغير مكتمل إذا تعذر الوصول.',
    tags: ['DBML', 'dbdiagram.io', 'Database DDL', 'SQL Schema', 'PostgreSQL', 'Diagram Tools', 'Mermaid vs DBML'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 5,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic15Html),
    htmlContent: topic15Html,

    goal: 'كتابة DBML لمشروع الطالب، وتصويره وتصدير DDL فعلياً من أداة تدعم الصيغة ومراجعته مقابل ERD؛ عند تعذر الأداة يمكن متابعة بقية الدرس مع وسم المخرج غير المنفذ Not Run، ولا يعد التمرين مكتملاً.',
    prerequisites: [
      'مخطط ERD المعتمد من الموضوع السابق docs/ERD.md',
      'فهم بنية الجداول والحقول والعلاقات والقيود'
    ],
    steps: [
      '1. تعرّف على صياغة لغة DBML: كتل الجداول Table، الحقول وأنواعها، المفاتيح الأساسية [pk]، والقيود [not null, unique].',
      '2. صغ علاقات الجداول باستخدام صيغة الربط المباشر Ref: table_a.foreign_key > table_b.id.',
      '3. احفظ نسخة DBML في docs/database.dbml وراجع أسماء الجداول والحقول والمراجع مقابل ERD؛ هذه مسودة أولية للخطوات التالية.',
      '4. صير النص فعلياً بأداة تدعم DBML وسجّل الأداة ونتيجتها أو Not Run إذا تعذر الوصول؛ المسودة المحلية وحدها لا تحقق مخرج التصيير.',
      '5. راجع المخطط المعروض بصرياً مقابل المصدر وسجّل الملاحظات؛ لا تدّعِ تشغيل الأداة إذا لم تتوفر.',
      '6. صدّر DDL فعلياً وراجعه قبل حفظه في docs/database.sql؛ إذا تعذر التصدير فسجّل Not Run وغير مكتمل، ولا تستبدله بترجمة يدوية.',
      '7. أنشئ رابط مشاركة إذا كانت الأداة تتيحه، ثم افتحه وتحقق من نطاق الوصول؛ وإلا سجّل الرابط Not Run وغير مكتمل.'
    ],
    promptRefs: [
      'prompt-12-erd-dbml-mermaid'
    ],
    outputs: [
      'docs/database.dbml',
      'رابط dbdiagram.io بعد إنشاء المخطط والتحقق من نطاق الوصول؛ وإلا Not Run / غير مكتمل',
      'docs/database.sql كتصدير فعلي من الأداة؛ وإلا Not Run / غير مكتمل، ولا تستبدله بترجمة يدوية'
    ],
    checklist: [
      'التمييز بين صياغة DBML وMermaid erDiagram واختيار أداة تدعم صيغة DBML عند التصيير أو التصدير.',
      'مراجعة صياغة DBML كنص ومطابقة الجداول والمراجع مع ERD؛ إذا تعذر تشغيل أداة تحقق، سجّل ذلك كـ Not Run.',
      'اشتمال كود DBML على جميع جداول وحقول وعلاقات مشروع الطالب (BorrowHub كمثال مرجعي).',
      'استخدام التوجيهات المتقدمة في DBML: التوثيق بالـ Note، القيود الافتراضية default، والمفاتيح المركبة.',
      'توثيق رابط المخطط وSQL DDL بعد تنفيذ التصدير ومراجعته فعلياً؛ إذا لم يحدث ذلك فاكتب Not Run / غير مكتمل ولا تدّعِ وجود تصدير.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 15,
  },
  {
    id: 'sequence-diagram-modeling',
    number: '16',
    slug: 'sequence-diagram-modeling',
    title: 'مخطط تسلسل التفاعلات (Sequence Diagram)',
    subtitle: 'توثيق ترتيب الرسائل والتفاعلات الزمنية بين المستخدم والنظام ومخزن البيانات لحالات الاستخدام الأساسية',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'النمذجة السلوكية والديناميكية',
    summary: 'بناء مخططات تسلسل التفاعلات (Sequence Diagrams) بصيغة Mermaid sequenceDiagram لحالات الاستخدام الرئيسية لنطاق MVP، مبيناً الفواعل (Actors)، والمشاركين المنطقيين (User, Application, Data Store)، وترتيب الرسائل، والفحوصات، والتفرعات البديلة (alt / else) لمسارات النجاح والخطأ، استناداً الصارم لمتطلبات PRD دون اختراع عمليات غير مبررة.',
    tags: ['Sequence Diagram', 'Mermaid', 'Dynamic Modeling', 'UML', 'Interactions', 'Alt Else Branches', 'PRD', 'BorrowHub'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 4,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic16Html),
    htmlContent: topic16Html,

    goal: 'توثيق التفاعلات الزمنية الديناميكية لحالات استخدام MVP الأساسية عبر مخططات Sequence قياسية توضح تسلسل الطلبات والردود ونقاط التحقق وفروع الخطأ والنجاح، وتخزينها في docs/diagrams/sequence-diagrams.md.',
    prerequisites: [
      'وثيقة المتطلبات docs/PRD.md وحالات الاستخدام المعتمدة',
      'مسار تدفق المستخدم docs/user-flow.md ومخطط ERD docs/ERD.md'
    ],
    steps: [
      '1. حدد حالة الاستخدام الرئيسية لنطاق MVP من وثيقة PRD (مثال BorrowHub: تقديم طلب استعارة معدة).',
      '2. حدد الفاعل المباشر (Actor) والمشاركين المنطقيين (Participants): مثل الطالب، واجهة التطبيق (Web App)، خدمة الطلبات (Request Service)، ومخزن البيانات (Data Store).',
      '3. التزم بقاعدة التجريد المنطقي: لا تفترض معمارية خادم معقدة أو مايكروسيرفس إن لم تكن موثقة في PRD؛ اكتفِ بالمشاركين المنطقيين.',
      '4. رتّب الرسائل زمنياً من الأعلى للأسفل: استخدم الأسهم المصمتة للطلبات (->>) والأسهم المنقطة للردود (-->>).',
      '5. حدد عمليات التحقق المتتابعة (Validations): فحص حساب المستخدم، فحص رصيد الاستعارات النشطة، وفحص توفر المخزون.',
      '6. ابنِ التفرعات الشرطية البديلة باستخدام كتل alt وelse لتغطية مسار النجاح والاعتذارات (رفض الطلب، نفاد المخزون).',
      '7. استخدم البرومبت المعتمد (PROMPT 09) لتوليد كود Mermaid sequenceDiagram، واحفظ المخرج في docs/diagrams/sequence-diagrams.md وsequence-diagrams.mmd.'
    ],
    promptRefs: [
      'prompt-09-sequence-diagram'
    ],
    outputs: [
      'docs/diagrams/sequence-diagrams.md',
      'docs/diagrams/sequence-diagrams.mmd'
    ],
    checklist: [
      'انسجام المخطط تماماً مع متطلبات PRD دون اختراع عمليات أو مسارات وهمية.',
      'وضوح الفاعل الرئيسي (Actor) والمشاركين المنطقيين المناسبين لمرحلة المشروع.',
      'استخدام التمييز الصحيح لأسهم الرسائل: ->> للطلبات المتزامنة، -->> للردود والتأكيدات.',
      'ظهور كتل alt / else لتغطية مسارات النجاح وفروع الأخطاء والاعتذار.',
      'تطابق أسماء الجداول والبيانات مع نموذج ERD المعتمد (users, equipment, loan_requests).',
      'صلاحية كود Mermaid sequenceDiagram وتصييره بسلاسة دون أخطاء صياغة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 16,
  },
  {
    id: 'class-diagram-design',
    number: '17',
    slug: 'class-diagram-design',
    title: 'مخطط الكلاسات البرمجية (Class Diagram)',
    subtitle: 'بناء الهيكل الكائني للنظام وعلاقات الفئات اعتماداً على مخرجات ERD وSequence',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'التصميم الكائني والمعماري',
    summary: 'تصميم مخطط الكلاسات (Class Diagram) بصيغة Mermaid classDiagram لنطاق MVP، بالاعتماد الصارم على مخرجات ERD (لتحديد الخصائص والبيانات المخزنة) ومخططات Sequence (لتبرير العمليات والوظائف الديناميكية)، مع تمثيل العلاقات الكائنية، دون اختراع كلاسات أو دوال غير مدعومة بالمتطلبات.',
    tags: ['Class Diagram', 'Mermaid', 'Object-Oriented Design', 'UML', 'Design Inputs', 'ERD vs Class', 'BorrowHub'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 3,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic17Html),
    htmlContent: topic17Html,

    goal: 'بناء مخطط كلاسات كائني منضبط ومبرر يعكس بنية النظام لنطاق MVP، مستنداً إلى ERD في خصائصه وإلى Sequence في دواله وعملياته، وتوثيقه في docs/diagrams/class-diagram.md.',
    prerequisites: [
      'مخطط ERD ونموذج البيانات المعتمد docs/ERD.md',
      'مخططات تسلسل التفاعلات docs/diagrams/sequence-diagrams.md',
      'وثيقة متطلبات المنتج docs/PRD.md'
    ],
    steps: [
      '1. افهم الاعتمادية الهندسية: لماذا يأتي Class Diagram بعد ERD وSequence؟ (ERD يوفر الخصائص والعلاقات المخزنة، وSequence يبرر الدوال والعمليات المطلوبة).',
      '2. استخرج الكلاسات الجوهرية من الكيانات المعتمدة في ERD (مثل User, Equipment, LoanRequest, EquipmentCategory).',
      '3. حدد خصائص كل كلاس (Attributes) وأنواعها ومحددات الرؤية (+ عام، - خاص، # محمي) مسترشداً بحقول ERD.',
      '4. حدد الدوال والعمليات (Methods / Operations) لكل كلاس استناداً المباشر إلى الرسائل التي استقبلها الكائن في مخططات Sequence.',
      '5. حدد العلاقات الكائنية بدقة: الاقتران (Association)، التجميع (Aggregation)، التركيب (Composition)، والتعميم (Generalization/Inheritance).',
      '6. تجنب الحشو والتعقيد التخميني: لا تضف كلاسات أو دوال أو افتراضات إطارية (Framework Assumptions) غير مبررة بالمتطلبات.',
      '7. استخدم البرومبت المعتمد (PROMPT 11) لتوليد كود Mermaid classDiagram، واحفظ المخرج في docs/diagrams/class-diagram.md وclass-diagram.mmd.'
    ],
    promptRefs: [
      'prompt-11-class-diagram'
    ],
    outputs: [
      'docs/diagrams/class-diagram.md',
      'docs/diagrams/class-diagram.mmd'
    ],
    checklist: [
      'الالتزام بترتيب الاعتماديات: بناء Class Diagram اعتماداً على ERD وSequence وليس قبلهما.',
      'اتساق أسماء الكلاسات وخصائصها مع جداول وحقول ERD (User -> users, Equipment -> equipment).',
      'تبرير كل دالة برمجية (Method) بوجود تفاعل مقابل في مخططات Sequence.',
      'تحديد محددات الرؤية (+, -, #) وأنواع البيانات ومُعاملات الدوال بوضوح.',
      'تحديد نوع العلاقة الكائنية (Association, Composition, Inheritance) ونسب التعددية (Multiplicity: 1, 0..*, 1..*).',
      'خلو المخطط من أي افتراضات تقنية أو فئات إطارية وهمية.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 17,
  },
];
