import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';
import { DEMO_CASE_STUDY_PATH } from '@/src/lib/productionAnchors.ts';

const operationsHtml = `
<section id="topic-55-operations" class="topic-section">
  <div class="step-badge-group"><span class="stage-tag">الموضوع 55 · التشغيل بعد النشر</span><span class="step-pill">تحديثات وسجلات ونسخ واستعادة وتراجع</span></div>
  <div class="step-header"><div class="step-title-wrap"><h2 class="step-title">CI/CD والمراقبة والنسخ الاحتياطي لمشروع الطالب</h2><div class="step-subtitle">وثّق إجراءات التشغيل بحسب ما تدعمه الاستضافة التي اخترتها</div></div></div>
  <div class="callout warning my-6"><div class="callout-header"><span class="callout-icon">⚠️</span><span>ابدأ بقدرات الاستضافة الفعلية</span></div><p class="leading-7">لا تفترض أن المنصة توفر CI/CD أو تنبيهات أو سجلات دائمة أو نسخًا آلية أو استعادة بنقرة واحدة. راجع وثائق الخطة والإعداد الذي تستخدمه، وسجّل القدرة المتاحة وحدودها وما تحققت منه. إذا لم تتوفر ميزة، اكتب ذلك وخطة يدوية آمنة أو قيدًا واضحًا؛ لا تصفها كأنها تعمل.</p></div>
  <div class="content-block"><h3 class="text-xl font-black mb-3">1. افصل الفحص عن النشر</h3><p class="leading-8">CI يشغّل الفحوص التي يعرّفها المشروع عند تغيير الكود. CD قد يجهّز إصدارًا أو ينشره آليًا، لكن معناه وحدوده يعتمدان على إعداد المستودع والمنصة. ابدأ بكتابة مسار التحديث الحالي: من يراجع التغيير، وما الفحوص التي تعمل، ومن يوافق على النشر، وكيف تحدد الإصدار الحي. لا تضف نشرًا آليًا قبل معرفة صلاحياته وطريقة إيقافه.</p><ol class="list-decimal list-inside space-y-2 leading-8 pr-4"><li>اختر فحوصًا قابلة للتكرار من مشروعك، مثل فحص الأنواع والاختبارات والبناء، واكتب الأمر الفعلي ونتيجته وتاريخه.</li><li>إذا كانت بيئتك تدعم staging، استخدمها لمراجعة التغيير قبل الإنتاج، ولا تعتبرها موجودة قبل التحقق.</li><li>وثّق طريقة إيقاف النشر أو العودة لإصدار تطبيق سابق والمسؤول المخول وخطوة التحقق بعد ذلك.</li></ol></div>
  <div class="content-block mt-8"><h3 class="text-xl font-black mb-3">2. اقرأ السجلات مع حماية الخصوصية</h3><p class="leading-8">حدّد مكان سجلات الواجهة والخادم وقاعدة البيانات في إعدادك، ومن يستطيع الوصول إليها، ومدة الاحتفاظ بها إن كانت موثقة. استخدمها لتحديد وقت الخطأ والإصدار والطلب المتأثر. لا تنسخ كلمات مرور أو رموز جلسات أو بيانات شخصية إلى سجل أو تقرير عام. لا تسمّ السجلات مراقبة كاملة إن لم يوجد مقياس أو تنبيه فعلي.</p><div class="overflow-x-auto my-5"><table class="min-w-full text-sm border-collapse"><thead><tr><th class="border p-3 text-right">العنصر</th><th class="border p-3 text-right">دليل التحقق</th><th class="border p-3 text-right">ما لا تفترضه</th></tr></thead><tbody><tr><td class="border p-3">مصدر السجلات</td><td class="border p-3">لوحة المنصة أو سجل التطبيق بعد التحقق</td><td class="border p-3">مدة احتفاظ واحدة لكل الخطط</td></tr><tr><td class="border p-3">فحص الصحة</td><td class="border p-3">طلب فعلي إلى مسار موثق أو فحص رحلة أساسية</td><td class="border p-3">وجود health check أو تنبيه تلقائي</td></tr><tr><td class="border p-3">التنبيه</td><td class="border p-3">اسم الميزة ومصدره ونتيجة تجربة آمنة</td><td class="border p-3">وصول رسالة تلقائية عند كل إخفاق</td></tr></tbody></table></div></div>
  <div class="content-block mt-8"><h3 class="text-xl font-black mb-3">3. افصل النسخ والاستعادة عن التراجع</h3><p class="leading-8">اسأل مزود قاعدة البيانات عن نطاق النسخة ووتيرتها ومدة الاحتفاظ ومكانها وطريقة الاستعادة، ثم دوّن الإجابة ومصدرها. إذا سمحت الإمكانات، جرّب الاستعادة في بيئة غير إنتاجية وسجّل النتيجة. تسجيل اسم زر Backup لا يثبت نجاح الاستعادة.</p><ul class="list-disc list-inside space-y-2 leading-8 pr-4"><li><strong>التراجع عن إصدار التطبيق:</strong> العودة إلى كود أو إعداد نشر سابق ثم فحص الرحلة الأساسية. هذا لا يعكس تغييرات قاعدة البيانات وحده.</li><li><strong>استعادة البيانات:</strong> إجراء منفصل قد يعيد البيانات إلى نقطة سابقة؛ دوّن أثره المتوقع ومن يصرح به وكيف تراجع النتيجة.</li><li><strong>تغييرات المخطط:</strong> راجع الترحيلات وتوافق الإصدار القديم والجديد قبل النشر. لا تستخدم أمر حذف أو استعادة إنتاجية كتجربة.</li></ul><div class="callout tip my-6"><div class="callout-header"><span class="callout-icon">🧭</span><span>المخرجات</span></div><p class="leading-7">أنشئ <code dir="ltr">docs/OPERATIONS_RUNBOOK.md</code> للإجراءات و<code dir="ltr">docs/RESTORE_DRILL.md</code> لنتيجة تجربة الاستعادة أو سبب تعذرها. صنف كل قدرة: متاح ومتحقق، متاح ولم يُجرّب، غير متاح، أو غير معلوم.</p></div></div>
  <section id="runbook-log-trace" aria-labelledby="runbook-log-trace-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="runbook-log-trace-title" class="text-lg font-black">مثال: طلبان بنفس الدقيقة، مين اللي فشل؟</h3>
    <p class="mt-2 text-sm leading-7">هذه سجلات افتراضية لفهرس BorrowHub في بيئة تجربة. ظهر خطأ للمستخدم عند <bdi dir="ltr">10:14</bdi>. في نفس الدقيقة مرّ طلب ثانٍ ونجح. لا تربط السطور بالوقت وحده؛ اتبع معرّف الطلب نفسه.</p>
    <ol class="mt-3 grid gap-2">
      <li class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm"><strong>الواجهة:</strong> <bdi dir="ltr">r-104 · HTTP 503</bdi> · تعذّر تحميل قائمة المعدات.</li>
      <li class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm"><strong>الخادم عند استدعاء التخزين:</strong> <bdi dir="ltr">r-104 · storage timeout</bdi> · انتهت مهلة الانتظار قبل النتيجة.</li>
      <li class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm"><strong>الخادم لطلب مختلف:</strong> <bdi dir="ltr">r-105 · HTTP 200</bdi> · هذا الرد لا يخص خطأ <bdi dir="ltr">r-104</bdi>.</li>
    </ol>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">شو بنقدر نكتب في تقرير الحادثة؟</summary>
      <p class="text-sm leading-7">«في بيئة التجربة ردّ الطلب r-104 بحالة 503، وسجّل الخادم انتهاء مهلة استدعاء التخزين لنفس المعرّف». هذا دليل على ما لوحظ، لا يحدّد السبب الجذري. الخطوة التالية: راجع زمن الاستدعاء واتصال التخزين، وحاول إعادة المشكلة ببيانات اختبار.</p>
    </details>
    <p class="mt-2 text-sm leading-7">في تقريرك شارك القدر الضروري من السجل بعد مراجعته، مثل المعرّف والوقت والحالة. لا تنسخ بيانات الناس أو كلمات المرور أو رموز الجلسات.</p>
  </section>

  <div class="content-block mt-8" role="region" aria-labelledby="restore-drill-title">
    <h3 id="restore-drill-title" class="text-xl font-black mb-3">مثال محلول: هل تنجح الاستعادة ضمن الهدف؟</h3>
    <p class="leading-8">الهدف يحدده فريق المشروع بناءً على أثر الانقطاع وفقد البيانات، والتمرين يختبر القدرة على تحقيقه. في هذا المثال الافتراضي، قرر فريق نظام الإعارة أنه يتحمل فقد بيانات آخر <strong>٦٠ دقيقة</strong> كحد أقصى (<bdi dir="ltr">RPO</bdi>) وتعطّل الخدمة حتى <strong>٤٠ دقيقة</strong> (<bdi dir="ltr">RTO</bdi>).</p>
    <dl class="grid gap-3 my-5 sm:grid-cols-2">
      <div class="border rounded-xl p-3"><dt class="font-bold"><bdi dir="ltr">09:00</bdi> · آخر نقطة أمكن استعادتها</dt><dd class="leading-7">هذه نقطة البيانات المسترجعة، لا وقت انتهاء النسخ.</dd></div>
      <div class="border rounded-xl p-3"><dt class="font-bold"><bdi dir="ltr">10:30</bdi> · بداية الانقطاع المحاكى</dt><dd class="leading-7">من هنا احسب الزمن حتى رجوع الخدمة، لا من وقت تشغيل الاستعادة.</dd></div>
      <div class="border rounded-xl p-3"><dt class="font-bold"><bdi dir="ltr">10:35</bdi> · بدء الاستعادة</dt><dd class="leading-7">استعد نسخة تجريبية إلى قاعدة معزولة لا يراها المستخدمون.</dd></div>
      <div class="border rounded-xl p-3"><dt class="font-bold"><bdi dir="ltr">11:03</bdi> · نجاح فحوص الاستعادة</dt><dd class="leading-7">طابق عدد السجلات مع العدد المتوقع عند نقطة الاستعادة، وافتح إعارة تجريبية من التطبيق.</dd></div>
    </dl>
    <ul class="list-disc list-inside space-y-2 leading-8 pr-4">
      <li><strong>فجوة فقد البيانات المحتملة: ٩٠ دقيقة.</strong> الفرق من <bdi dir="ltr">09:00</bdi> إلى <bdi dir="ltr">10:30</bdi>؛ أكبر من هدف ٦٠ دقيقة. نجاح الاستعادة لا يعني أن التغييرات الأحدث رجعت.</li>
      <li><strong>زمن التعافي في المحاكاة: ٣٣ دقيقة.</strong> من الانقطاع إلى اكتمال الفحوص، لا ٢٨ دقيقة من بدء الاستعادة. حقق التمرين هدف ٤٠ دقيقة في بيئته فقط، وهذا ليس ضمانًا لزمن تعافي الإنتاج.</li>
    </ul>
    <p class="leading-8 mt-4">في تقريرك افصل بين الأهداف المتفق عليها، وأوقات التجربة ونتائج الفحوص، وأي فرق بين بيئة الاختبار والإنتاج. إذا لم تقدر على الاستعادة في بيئة معزولة، سجّل <bdi dir="ltr">Not Run</bdi> والسبب، ولا تكتب نتيجة ناجحة بناءً على وجود نسخة فقط. <a href="https://docs.aws.amazon.com/wellarchitected/latest/framework/rel13-bp01.html" class="underline">مرجع لتعريف أهداف الاستعادة</a>.</p>
  </div>
  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="operations-restore-local-lab">
    <h4 id="operations-restore-local-lab" class="text-lg font-black">مختبر الاستعادة: النسخة سليمة، بس هل رجعت كل البيانات؟</h4>
    <p class="mt-2 leading-7">خلّينا نعمل تجربة فعلية صغيرة: سجلان تدريبيان موجودان عند أخذ النسخة الاحتياطية، وبعدها نضيف سجلًا ثالثًا إلى المصدر. نستعيد النسخة إلى ملف جديد منفصل، ونفحص محتواه وحالة المصدر. ما في انقطاع خدمة حقيقية، ولا نكتب فوق قاعدة موجودة.</p>
    <p class="mt-2 leading-7">توقّع قبل التشغيل: هل ترجع السجلات الثلاثة كلها؟ وإذا طلع فحص سلامة ملف الاستعادة <bdi dir="ltr"><code>ok</code></bdi>، هل يعني هذا وحده إن كل بيانات المصدر الأحدث رجعت؟</p>
    <p class="mt-2 leading-7">انسخ المقطع لملف تدريبي جديد <bdi dir="ltr"><code>restore_lab.py</code></bdi> وشغّله بـ<bdi dir="ltr"><code>python restore_lab.py</code></bdi> (Python 3.11 أو 3.12). ينشئ ثلاث قواعد SQLite تدريبية فقط في مجلّد مؤقت فريد، ويزيل مجلّد التجربة الذي أنشأه عند انتهائها. لا تضف له مسارًا لقاعدة مشروعك ولا تحتاج اتصالًا أو حزمًا أو أسرارًا. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python / SQLite · restore_lab.py · ملفات تدريبية فقط</span>
        <button class="copy-btn" type="button" aria-label="نسخ مختبر النسخ والاستعادة المحلي">نسخ</button>
      </div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

def rows(db):
    return db.execute("SELECT id, title FROM items ORDER BY id").fetchall()

with TemporaryDirectory(prefix="restore-training-") as folder:
    root = Path(folder)
    source_path = root / "source.sqlite3"
    backup_path = root / "backup.sqlite3"
    restored_path = root / "restored.sqlite3"
    expected = [(1, "Training A"), (2, "Training B")]

    with closing(sqlite3.connect(source_path)) as source:
        source.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, title TEXT NOT NULL)")
        source.executemany("INSERT INTO items VALUES (?, ?)", expected)
        source.commit()
        assert rows(source) == expected

        with closing(sqlite3.connect(backup_path)) as backup:
            source.backup(backup)
        assert backup_path.is_file()
        print("Backup point:", expected)

        source.execute("INSERT INTO items VALUES (3, 'Training C')")
        source.commit()

        with closing(sqlite3.connect(backup_path.as_uri() + "?mode=ro", uri=True)) as backup:
            with closing(sqlite3.connect(restored_path)) as restored:
                backup.backup(restored)

        # Reopen the separate restored file for read-only verification.
        with closing(sqlite3.connect(restored_path.as_uri() + "?mode=ro", uri=True)) as restored:
            integrity = restored.execute("PRAGMA integrity_check").fetchall()
            recovered = rows(restored)
            print("Restored integrity:", integrity)
            print("Restored rows:", recovered)
            assert integrity == [("ok",)]
            assert recovered == expected

        latest = rows(source)
        print("Source rows:", latest)
        assert latest == expected + [(3, "Training C")]
        print("Snapshot restored; later row not restored")</code></pre>
    </div>
    <ol class="grid gap-2 sm:grid-cols-3 mt-3 text-sm leading-7">
      <li class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">١. وقت النسخ</strong> نتوقّع وجود A وB؛ نأخذ نسخة مستقلة من المصدر.</li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">٢. بعد النسخ</strong> أتى السجل C إلى المصدر. ما صار جزءًا من النسخة الأقدم.</li>
      <li class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">٣. بعد الاستعادة</strong> نتوقّع أن يكون الفحص <code dir="ltr">ok</code> وترجع A وB بمعرّفاتها وقيمها؛ المصدر يحتفظ بالسجلات الثلاثة. نجاح الاستعادة من النسخة لا يثبت استعادة C.</li>
    </ol>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> احتفظ بمخرجات تشغيلك الفعلية، وقارن المعرّفات والقيم، مش العدد وحده. إذا فشل أي شرط، سجّل الفشل. فحص SQLite هنا يفحص سلامة البنية المحلية والصفوف المحددة، لا تشغيل التطبيق أو الصلاحيات أو قاعدة PostgreSQL أو استعادة بيانات الإنتاج. لا نقيس RPO أو RTO زمنيًا في هذا التمرين؛ قارن أهداف مشروعك بنقطة البيانات التي أمكن استعادتها، وزمن الانقطاع حتى التحقق من رجوع الخدمة وفق الفحوص المتفق عليها.</p>
    <a href="#restore-drill-title" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لمثال RPO وRTO المحسوب</a>
    <!-- reader-example-return:operations-restore-local-lab -->
  </section>
  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="backup-identity-proof">
    <h4 id="backup-identity-proof" class="text-lg font-black">مختبر النسخ: ملفان سليمان وبنفس الاسم، مين النسخة المطلوبة؟</h4>
    <p class="mt-2 leading-7">في تجربة أخرى مستقلة عن نقطة الاستعادة السابقة، عنا نسختان تدريبيتان من بيئتين افتراضيتين A وB. نفس الجدول ونفس العدد والمعرّفات، لكن قيم الصفوف مختلفة. الفريق يحتاج نسخة A المسجلة بمعرّف A-001. لو وصل ملف يحمل اسم A لكنه نسخة B، فإن اسم الملف ونجاح <bdi dir="ltr"><code>integrity_check</code></bdi> والعدد 2 لا يكفون لإثبات أنها النسخة المطلوبة.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو سجلنا بصمة SHA-256 للملف A عند إنشاء النسخة، ثم قارنا الملف الذي وصل مع البصمة المسجلة، هل النسخة B ستجتاز فحص الهوية حتى لو كانت قاعدة سليمة؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف جديد <bdi dir="ltr"><code>backup_identity_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python backup_identity_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). ينشئ نسختين اصطناعيتين ونسختين واردتين بنفس الاسم في مجلدين مختلفين، ويسجّل المرجع المتوقع قبل استلام الملف. نفتح فقط نسخ التدريب المعروفة للقراءة، ونستعيد الملف المطابق إلى قاعدة جديدة منفصلة. لا يتصل بقاعدة مشروعك أو يكتب فوقها.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · backup_identity_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر هوية النسخة الاحتياطية">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import hashlib
import shutil
import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

def digest(path):
    # Small synthetic files only.
    return hashlib.sha256(path.read_bytes()).hexdigest()

def make_backup(path, rows):
    with closing(sqlite3.connect(":memory:")) as source:
        source.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, title TEXT)")
        source.executemany("INSERT INTO items VALUES (?, ?)", rows)
        source.commit()
        with closing(sqlite3.connect(path)) as backup:
            source.backup(backup)

def read_only(path):
    return sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)

def inspect(db):
    integrity = db.execute("PRAGMA integrity_check").fetchall()
    rows = db.execute("SELECT id, title FROM items ORDER BY id").fetchall()
    return integrity, rows

with TemporaryDirectory(prefix="backup-identity-") as folder:
    root = Path(folder)
    a = root / "backup-a.sqlite3"
    b = root / "backup-b.sqlite3"
    expected_rows = [(1, "Test A camera"), (2, "Test A mic")]
    other_rows = [(1, "Test B camera"), (2, "Test B mic")]
    make_backup(a, expected_rows)
    make_backup(b, other_rows)

    # Reference recorded at creation, not from an arriving file.
    manifest = {"id": "A-001", "environment": "test-a", "sha256": digest(a)}
    print("Requested:", manifest["id"], manifest["environment"])

    # Two received files with the very same displayed name.
    (root / "arrival-a").mkdir()
    (root / "arrival-b").mkdir()
    candidate_a = root / "arrival-a" / "backup-a.sqlite3"
    candidate_b = root / "arrival-b" / "backup-a.sqlite3"
    shutil.copyfile(a, candidate_a)
    shutil.copyfile(b, candidate_b)
    restored = root / "new-restore.sqlite3"

    for label, candidate, expected_match in [
        ("wrong file", candidate_b, False),
        ("correct file", candidate_a, True),
    ]:
        match = digest(candidate) == manifest["sha256"]
        # Both inputs are known synthetic fixtures in this lab only.
        with closing(read_only(candidate)) as db:
            integrity, rows = inspect(db)
            assert integrity == [("ok",)] and len(rows) == 2
            print(label + ": integrity=ok | count=2 | match=" + str(match))
            assert match == expected_match
            if not match:
                assert rows == other_rows
                assert not restored.exists()
                print("rejected before restore")
                continue
            assert not restored.exists()
            with closing(sqlite3.connect(restored)) as target:
                db.backup(target)

    with closing(read_only(restored)) as db:
        integrity, recovered = inspect(db)
        assert integrity == [("ok",)] and recovered == expected_rows
        print("restored:", recovered)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف الاختلاف بين السلامة والهوية ونتيجة الاستعادة</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الملف الخطأ B باسم A</strong><p><bdi dir="ltr"><code>integrity=ok | count=2 | match=False</code></bdi>. نرفض استعادته قبل إنشاء ملف الهدف؛ سلامة بنية B لا تثبت أنها A.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الملف الصحيح A</strong><p><bdi dir="ltr"><code>integrity=ok | count=2 | match=True</code></bdi>. بعد استعادته لملف مستقل، نتحقق من القيم المحددة في A وليس العدد وحده.</p></div>
      </div>
      <p class="mt-2 leading-7">نتوقع أن تساوي الصفوف المستعادة Test A camera وTest A mic بمعرّفيهما. الدليل لا يثبت أن كل نسخة B غير صالحة؛ هي فقط غير مطابقة للمرجع المطلوب لهذه التجربة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>حدود الفحص:</strong> تطابق بصمة bytes مع مرجع محفوظ من مصدر موثوق يربط الملف بالمرجع، وليس توقيعًا على هوية من أنشأه أو إثباتًا لحداثته أو اكتمال بيانات التطبيق. إذا جاء الملف والبصمة من مصدر غير موثوق معًا، لا تعتبرهما دليلًا مستقلًا. عند نسخ مشروعك سجّل معرّف النسخة والبيئة ونقطة البيانات والبصمة أو دليل المزود الموثوق؛ افحص القيم والعلاقات ورحلة التطبيق داخل هدف معزول قبل اعتماد الاستعادة. لا تفتح ملفات قواعد بيانات مجهولة المصدر لمجرد أن اسمها صحيح. لا نقيس RPO/RTO أو نفحص PostgreSQL في هذا المختبر. <a href="https://www.sqlite.org/pragma.html#pragma_integrity_check" class="underline">مرجع سلامة بنية SQLite</a> · <a href="https://docs.python.org/3/library/hashlib.html" class="underline">مرجع حساب البصمة</a>.</p>
    <!-- reader-example-return:backup-identity-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="restore-relation-proof">
    <h4 id="restore-relation-proof" class="text-lg font-black">مختبر الاستعادة: سلامة الملف ok، شو وضع العلاقات؟</h4>
    <p class="mt-2 leading-7">لو استعدنا نسخة BorrowHub وفيها طلب إعارة رقمه 10، المفروض يرتبط بالمعدّة 1 (Camera). كل النسخ في هذه التجربة فيها معدّتان وطلب واحد. فحص <code dir="ltr">integrity_check</code> في SQLite يتحقق من سلامة بنية القاعدة، لكنه لا يكتشف مخالفة المفتاح الأجنبي. وفحص <code dir="ltr">foreign_key_check</code> يراجع القيود الموجودة فعلًا؛ لو تعريف القيد نفسه غائب من المخطط، القائمة الفارغة لا تثبت وجوده. ولو العلاقة صحيحة بنيويًا لكنها تربط الطلب بمعدّة أخرى، نحتاج دليل القيم المتوقع. في عقد العينة المرجعي item_id إلزامي (NOT NULL)، وسياسة المفتاح الأجنبي NO ACTION للحذف والتحديث كما في تعريف SQLite الأصلي. وجود نفس أعمدة العلاقة لا يثبت أن سياستها لم تتغير إلى CASCADE، ولا أن الحقل ظل إلزاميًا. هذه سياسة للعينة، مش فرض على كل مشروع.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>restore_relations_lab.py</code></bdi> وشغّل <code dir="ltr">python restore_relations_lab.py</code> بـ Python 3.11+ دون <code dir="ltr">-O</code>. ننشئ ثمانية ملفات تدريبية مستقلة داخل مجلد مؤقت، ونستعيد كل ملف لاسم هدف جديد، ثم نفتح الهدف للقراءة فقط. بعد المقارنة، ننشئ ثلاث نسخ إضافية في الذاكرة من هدفين محفوظين ونختبر الحذف عليها وحدها مع تفعيل القيد أو تعطيله عمدًا في حالة سلبية معزولة. حالة dangling المعيبة تُنشأ خصيصًا بقيود غير مفعّلة عند تجهيز بيانات النموذج، وليست توصية بإلغاء القيود أثناء ترحيل فعلي. لا يقرأ السكربت قاعدة مشروعك ولا يصلح البيانات ولا ينشئ اتصالًا خارجيًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · restore_relations_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر علاقات البيانات المستعادة">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

ITEMS = [(1, "Camera"), (2, "Mic")]
EXPECTED = [(10, 1)]
EXPECTED_FK = [("items", "item_id", "id")]
EXPECTED_ACTIONS = [("NO ACTION", "NO ACTION")]  # UPDATE, DELETE


def readonly(path):
    return sqlite3.connect(path.as_uri() + "?mode=ro", uri=True)


def inspect(db):
    integrity = db.execute("PRAGMA integrity_check").fetchall()
    violations = db.execute("PRAGMA foreign_key_check").fetchall()
    foreign_keys = db.execute("PRAGMA foreign_key_list(loans)").fetchall()
    schema = [(r[2], r[3], r[4]) for r in foreign_keys]
    actions = [(r[5], r[6]) for r in foreign_keys]
    required_column = [(r[1], r[3]) for r in db.execute("PRAGMA table_info(loans)")
                       if r[1] == "item_id"]
    items = db.execute("SELECT id, title FROM items ORDER BY id").fetchall()
    loans = db.execute("SELECT id, item_id FROM loans ORDER BY id").fetchall()
    assert items == ITEMS and len(loans) == 1
    checks = (
        integrity == [("ok",)],
        violations == [],
        schema == EXPECTED_FK,
        actions == EXPECTED_ACTIONS,
        required_column == [("item_id", 1)],
        loans == EXPECTED,
    )
    return checks, violations, loans


# Fixed schema variants in eight new training files, never project databases.
cases = [
    ("complete", True, 1, True, "", True, (True, True, True, True, True, True), []),
    ("dangling", True, 99, False, "", True, (True, False, True, True, True, False),
     [("loans", 10, "items", 0)]),
    ("missing constraint", False, 1, True, "", True, (True, True, False, False, True, True), []),
    ("wrong valid item", True, 2, True, "", True, (True, True, True, True, True, False), []),
    ("delete cascade", True, 1, True, " ON DELETE CASCADE", True,
     (True, True, True, False, True, True), []),
    ("update cascade", True, 1, True, " ON UPDATE CASCADE", True,
     (True, True, True, False, True, True), []),
    ("nullable present", True, 1, True, "", False,
     (True, True, True, True, False, True), []),
    ("nullable missing", True, None, True, "", False,
     (True, True, True, True, False, False), []),
]

with TemporaryDirectory(prefix="restore-relations-") as folder:
    root = Path(folder)
    for index, (name, has_fk, item, enforce, action_clause, required, expected, expected_errors) in enumerate(cases):
        backup_path = root / ("backup-" + str(index) + ".sqlite3")
        target_path = root / ("restored-" + str(index) + ".sqlite3")
        with closing(sqlite3.connect(backup_path)) as backup:
            # OFF only for the intentionally invalid new training fixture.
            backup.execute("PRAGMA foreign_keys = " + ("ON" if enforce else "OFF"))
            backup.execute("CREATE TABLE items(id INTEGER PRIMARY KEY, title TEXT)")
            fk = (", FOREIGN KEY(item_id) REFERENCES items(id)" + action_clause) if has_fk else ""
            not_null = " NOT NULL" if required else ""
            backup.execute("CREATE TABLE loans(id INTEGER PRIMARY KEY, item_id INTEGER" + not_null + fk + ")")
            backup.executemany("INSERT INTO items VALUES (?, ?)", ITEMS)
            backup.execute("INSERT INTO loans VALUES (10, ?)", (item,))
            backup.commit()

        assert not target_path.exists()
        with closing(readonly(backup_path)) as backup:
            with closing(sqlite3.connect(target_path)) as restored:
                backup.backup(restored)
        with closing(readonly(target_path)) as restored:
            restored.execute("PRAGMA foreign_keys = ON")
            observed = inspect(restored)
        assert observed == (expected, expected_errors, [(10, item)]), (name, observed)
        # The source fixture was not repaired or overwritten.
        with closing(readonly(backup_path)) as backup:
            assert inspect(backup) == observed
        checks, violations, loans = observed
        decision = "sample passes" if all(checks) else "reject"
        assert decision == ("sample passes" if name == "complete" else "reject")
        print(name, checks, violations, loans, decision)

    # Separate behavior checks on disposable in-memory copies only.
    # Source files and restored files stay read-only during these checks.
    for label, target_index, enforcement, expected in [
        ("NO ACTION on", 0, 1, ("rejected", ITEMS, EXPECTED, [])),
        ("NO ACTION off", 0, 0, ("committed", [(2, "Mic")], EXPECTED,
                                  [("loans", 10, "items", 0)])),
        ("CASCADE on", 4, 1, ("committed", [(2, "Mic")], [], [])),
    ]:
        path = root / ("restored-" + str(target_index) + ".sqlite3")
        with closing(readonly(path)) as restored:
            before = inspect(restored)
            with closing(sqlite3.connect(":memory:")) as probe:
                restored.backup(probe)
                # Deliberately OFF only in one disposable negative control.
                # Never change the restored file or the application setting.
                probe.execute("PRAGMA foreign_keys = " + str(enforcement))
                assert probe.execute("PRAGMA foreign_keys").fetchone() == (enforcement,), label
                try:
                    probe.execute("DELETE FROM items WHERE id=1")
                    probe.commit()
                    outcome = "committed"
                except sqlite3.IntegrityError:
                    probe.rollback()
                    outcome = "rejected"
                items = probe.execute("SELECT id, title FROM items ORDER BY id").fetchall()
                loans = probe.execute("SELECT id, item_id FROM loans ORDER BY id").fetchall()
                violations = probe.execute("PRAGMA foreign_key_check").fetchall()
                actual = (outcome, items, loans, violations)
                assert actual == expected, (label, actual, expected)
                print(label, outcome, "items:", items, "loans:", loans, "violations:", violations)
            assert inspect(restored) == before, label + " restored file unchanged"
    print("All three probes affected memory copies only")

print("Eight local restores and three isolated delete probes; app, PostgreSQL and RPO/RTO NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">قارن ستة شروط مستقلة قبل قرار قبول العينة</summary>
      <p class="mt-2">ترتيب القيم المنطقية في المخرجات: سلامة البنية، عدم وجود مخالفة FK، مطابقة أعمدة العلاقة، مطابقة سياستي التحديث والحذف، إلزامية item_id، ثم مطابقة طلب الإعارة للقيمة المرجعية.</p>
      <ul class="list-disc ps-5 space-y-2">
        <li><strong>complete:</strong> الشروط الستة True؛ الطلب 10 يرتبط بالمعدّة 1.</li>
        <li><strong>dangling:</strong> البنية سليمة، لكن الطلب 10 يرتبط بمعدّة 99 غير موجودة. يظهر سجل المخالفة <bdi dir="ltr"><code>('loans', 10, 'items', 0)</code></bdi>.</li>
        <li><strong>missing constraint:</strong> القيم الحالية مطابقة ولا تظهر مخالفة FK، لكن المخطط لا يعرّف المرجع المطلوب؛ نرفض اعتماد العينة.</li>
        <li><strong>wrong valid item:</strong> القيد موجود ولا توجد مخالفة، والبنية سليمة؛ مع ذلك الطلب 10 مربوط بالمعدّة 2 بدل 1، فنرفض العينة وفق مرجع البيانات المعتمد.</li>
        <li><strong>delete cascade / update cascade:</strong> الأعمدة والقيم الحالية صحيحة، لكن <bdi dir="ltr"><code>foreign_key_list</code></bdi> يكشف تغيير سياسة الحذف أو التحديث عن NO ACTION. نرفض العينة قبل اعتمادها. المقارنة الثمانية الأولى للقراءة فقط، ثم نفحص الحذف على نسخ مستقلة في الذاكرة.</li>
        <li><strong>nullable present / nullable missing:</strong> يكشف <bdi dir="ltr"><code>table_info</code></bdi> غياب NOT NULL، سواء ظلت القيمة الحالية 1 أو صارت NULL. لا يظهر خرق FK لمجرد NULL في هذه العلاقة؛ الحالة الثانية تخالف أيضًا القيمة المرجعية.</li>
      </ul>
      <p class="mt-2">نفس العدد في الحالات الثماني. تشغيل التمرين الصحيح يكشف العيوب السبعة المصطنعة؛ لا يعني أن كل النسخ اجتازت بوابة الاستعادة. تفعيل foreign_keys في اتصال التحقق لا يصلح تلقائيًا مخالفات قديمة.</p>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3">
        <strong>تجربة سلوك القيد على ثلاث نسخ مؤقتة منفصلة</strong>
        <p class="mt-2">ننسخ الهدفين الفعليين complete وdelete cascade إلى قواعد جديدة في الذاكرة. في كل مرة نثبت القيمة المرصودة لـ <bdi dir="ltr"><code>PRAGMA foreign_keys</code></bdi> على اتصال التجربة ثم نطلب حذف المعدّة 1 فقط.</p>
        <ul class="mt-2 list-disc ps-5 space-y-2">
          <li><strong dir="ltr">NO ACTION on:</strong> يرفض الحذف بقيد FK، وتبقى Camera وMic والطلب 10 كما كانوا.</li>
          <li><strong dir="ltr">NO ACTION off:</strong> نفس المخطط لكن اتصال الاختبار لا يفعّل القيد، فيتم الحذف وتبقى Mic والطلب 10 معلّقًا على المعدّة المحذوفة. يظهر <code dir="ltr">foreign_key_check</code> المخالفة رغم نجاح الالتزام. هذه حالة اختبار سلبية مقصودة، لا إجراء إصلاح أو توصية لتعطيل القيود.</li>
          <li><strong dir="ltr">CASCADE on:</strong> يتم الحذف ويختفي الطلب 10 أيضًا؛ Mic باقية بلا مخالفة FK. سلامة المرجع هنا لا تجعل الحذف المتتالي مطابقًا لعقد NO ACTION.</li>
        </ul>
        <p class="mt-2">نقرن تعريف القيد بإعداد الاتصال والسلوك المرصود والصفوف المتأثرة. تحققنا أن ملف الهدف نفسه بقي مطابقًا لقراءته قبل التجربة؛ لا تعديل للمصدر أو ملف الاستعادة. لم نختبر تنفيذ ON UPDATE أو القيود المؤجلة.</p>
      </div>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/RESTORE_DRILL.md</code></bdi> سجّل نسخة المخطط المتوقعة ومصدر المرجع الموثوق للبيانات ونتائج سلامة البنية والعلاقات (بما فيها أعمدة القيد وإجراء التحديث والحذف وإلزامية الحقل) والقيم منفصلة، ثم اختبر رحلات التطبيق على هدف معزول. إذا ظهر خلل لا تُصلح النسخة المحفوظة أو بيانات الإنتاج في أثناء الفحص؛ احتفظ بالدليل وراجع مالك الاستعادة. المثال يراجع علاقة واحدة وقيمتين تدريبيتين وبيانات المخطط في ملفات SQLite، ثم سلوك حذف محدد على ثلاث نسخ في الذاكرة فقط. لم نختبر تنفيذ سياسة التحديث أو القيود المؤجلة فعليًا؛ لا يثبت كل المخطط أو PostgreSQL أو جاهزية التطبيق أو الزمن الفعلي لـ RPO/RTO. <a href="https://sqlite.org/pragma.html#pragma_integrity_check" class="underline">مرجع SQLite لفحص البنية</a> · <a href="https://sqlite.org/pragma.html#pragma_foreign_key_check" class="underline">فحص مخالفات المفتاح الأجنبي</a> · <a href="#backup-identity-proof" class="inline-flex min-h-[44px] items-center underline">راجع هوية النسخة قبل الاستعادة</a>.</p>
    <!-- reader-example-return:restore-relation-proof -->
  </section>
  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="restore-id-history-proof">
    <h4 id="restore-id-history-proof" class="text-lg font-black">مختبر الاستعادة: الصفوف نفسها، ليش المعرّف الجديد تكرّر؟</h4>
    <p class="mt-2 leading-7">في نظام تدريبي يصدر أرقام تذاكر دعم، نتفق أن الرقم الذي سبق إصداره لا يعود لتذكرة جديدة حتى بعد حذف القديمة. نصدر 1 و2 و3 ونلتزم بها، ثم نحذف 3 من عينة التدريب فقط ونلتزم بالحذف. بقيت تذكرتان. العقد هنا يمنع إعادة استخدام الرقم 3؛ ليس كل مشروع يحتاج هذا الشرط، وليس قاعدة فعلية لـ BorrowHub.</p>
    <p class="mt-2 leading-7">نعيد إنشاء جدول بنفس تعريفه وننسخ الصفوف الحالية إليه فقط، ونقارنه بنسخ قاعدة SQLite كاملة باستخدام backup. توقّع: هل تطابق الصفوف والمخطط يعني أن مولّد الرقم يحتفظ بتاريخ آخر رقم صدر؟ نعتمد <bdi dir="ltr"><code>INTEGER PRIMARY KEY AUTOINCREMENT</code></bdi> في هذه العينة، ونقرأ <bdi dir="ltr"><code>sqlite_sequence</code></bdi> دون تعديلها. الرقم الداخلي هنا يختلف عن عدد التذاكر الحالية.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>restore_id_history_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python restore_id_history_lab.py</code></bdi> بـ Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>. ثلاث قواعد جديدة في الذاكرة فقط. فحص الإنشاء بعد الاستعادة يكتب على الهدفين الاصطناعيين فقط؛ لا يكتب على المصدر بعد النسخ ولا يستخدم قاعدة مشروعك.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · restore_id_history_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تاريخ المعرّفات المستعادة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

SCHEMA = "CREATE TABLE tickets (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL)"
EXPECTED = [(1, "Camera"), (2, "Mic")]
ISSUED = {1, 2, 3}

def rows(db):
    return db.execute("SELECT id, title FROM tickets ORDER BY id").fetchall()

def schema(db):
    return db.execute("SELECT sql FROM sqlite_schema WHERE name='tickets' AND type='table'").fetchone()[0]

def sequence(db):
    return db.execute("SELECT seq FROM sqlite_sequence WHERE name='tickets'").fetchone()[0]

def copy_rows(source, target):
    target.execute(schema(source))
    target.executemany("INSERT INTO tickets VALUES (?, ?)", rows(source))
    target.commit()

with (closing(sqlite3.connect(":memory:")) as source,
      closing(sqlite3.connect(":memory:")) as row_only,
      closing(sqlite3.connect(":memory:")) as full):
    source.execute(SCHEMA)
    source.executemany("INSERT INTO tickets(title) VALUES (?)",
                       [("Camera",), ("Mic",), ("Old",)])
    source.commit()
    assert {item for item, _ in rows(source)} == ISSUED
    source.execute("DELETE FROM tickets WHERE id=3")
    source.commit()
    assert rows(source) == EXPECTED and sequence(source) == 3

    copy_rows(source, row_only)
    source.backup(full)
    for label, target, expected_seq, expected_new in [
        ("rows-only", row_only, 2, 3),
        ("full-backup", full, 3, 4),
    ]:
        assert schema(target) == schema(source), label
        assert rows(target) == EXPECTED, label
        assert target.execute("PRAGMA integrity_check").fetchall() == [("ok",)]
        before = sequence(target)
        assert before == expected_seq, label
        new_id = target.execute("INSERT INTO tickets(title) VALUES ('New')").lastrowid
        target.commit()
        assert new_id == expected_new, label
        assert rows(target) == EXPECTED + [(new_id, "New")], label
        decision = "reject" if new_id in ISSUED else "sample passes"
        assert decision == ("reject" if label == "rows-only" else "sample passes"), label
        print(label, "rows and schema match; seq:", before, "new id:", new_id, decision)

    assert rows(source) == EXPECTED and sequence(source) == 3
    print("source unchanged; app, PostgreSQL and RPO/RTO NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف الرقم الجديد وقرار الفحص</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>نسخ الصفوف فقط</strong><p><bdi dir="ltr">seq=2 → new id=3</bdi></p><p>المخطط والصفوف وفحص السلامة نجحوا. الاختبار يرفض العينة لأن الرقم 3 صدر سابقًا. ليس هناك صفان يحملان الرقم نفسه الآن.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>نسخ القاعدة كاملة</strong><p><bdi dir="ltr">seq=3 → new id=4</bdi></p><p>تاريخ إصدار الأرقام بقي في هذه العينة، والإنشاء التجريبي اجتاز شرط عدم إعادة الاستخدام.</p></div>
      </div>
      <p class="mt-2 leading-7">هذا فرق بين نسخ الصفوف وحدها ونسخ القاعدة كاملة في هذه التجربة، وليس حكمًا على كل تصدير منطقي. AUTOINCREMENT يتعلق بالأرقام التي ينتجها SQLite تلقائيًا من إدخالات ملتزم بها، ولا يضمن أرقامًا بلا فجوات أو منع إدخال رقم يدوي وفق سياسة التطبيق. لا تعِد ضبط المولّد من أكبر معرّف موجود لمجرد أن الصفوف تطابق.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> إذا كان عدم إعادة استخدام المعرّفات شرطًا، وثّق مرجع آخر معرّف صدر وسياسة المولّد وطريقة النسخ المدعومة بمحركك. بعد استعادة هدف معزول وافق مالكه على الكتابة إليه، سجّل المعرّفات والقيم قبل الفحص، ثم أنشئ سجلًا اصطناعيًا واقرأه ثانية وسجّل المعرّف الذي خُصص فعليًا. لا تنفذ هذا على المصدر ولا الإنتاج ولا تغير جدول المولّد الداخلي يدويًا. إذا لم تنفذ الإنشاء سجّل «لم يُفحص». هذا مختبر SQLite في الذاكرة، لا يختبر PostgreSQL أو API أو استعادة مزود أو زمن التعافي. <a href="https://sqlite.org/autoinc.html" class="underline">مرجع SQLite: AUTOINCREMENT</a> · <a href="#restore-relation-proof" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لفحص العلاقات والقيم بعد الاستعادة</a>. مثال للنسخ وليس ملف تنزيل مستقلًا.</p>
    <!-- reader-example-return:restore-id-history-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="backup-export-snapshot-proof">
    <h4 id="backup-export-snapshot-proof" class="text-lg font-black">مختبر الاستعادة: القراءتان نجحتا، بس هل تمثلان نفس نقطة البيانات؟</h4>
    <p class="mt-2 leading-7">افترض تصديرًا تدريبيًا يدويًا لجدولين مرتبطين. عند البداية قطعة واحدة متاحة وطلب بحالة pending؛ ثم تغيّر الجدولان معًا في معاملة كتابة واحدة إلى صفر وapproved. لو قرأنا المخزون قبل الالتزام والطلب بعده بقراءتين منفصلتين فقد نجمع حالة لم توجد أصلاً في المصدر. ترتيب التجربة مقصود ولا يفترض قاعدة استعارة جديدة في BorrowHub.</p>
    <p class="mt-2 leading-7">نكرر التجربة في ملف SQLite جديد بوضع <bdi dir="ltr">WAL</bdi> لكل حالة، باتصال قارئ وآخر كاتب. نُدخل نفس معاملة الكتابة بين القراءتين في الحالتين الأوليين، ثم نجرب حالة ثالثة تبدأ فيها معاملة القراءة المؤجلة قبل التزام الكاتب، لكن القراءة الأولى نفسها بعده. ثم نبني من الصفين قاعدة تدريبية مستقلة في الذاكرة ونفحص سلامة بنيتها والمفتاح الأجنبي وقاعدة الزوج المتفق عليها لهذا المثال. انسخ إلى <bdi dir="ltr"><code>export_snapshot_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python export_snapshot_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>، SQLite محلية تدعم WAL). يعمل فقط في مجلدات مؤقتة وذاكرة؛ لا تستخدم ملف مشروعك أو بيانات حقيقية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · export_snapshot_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اتساق لقطة التصدير">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

def schema(db):
    db.execute("PRAGMA foreign_keys=ON")
    db.executescript("""
        CREATE TABLE equipment(id TEXT PRIMARY KEY, available INTEGER CHECK(available&gt;=0));
        CREATE TABLE requests(id TEXT PRIMARY KEY, equipment_id TEXT REFERENCES equipment(id),
            status TEXT CHECK(status IN ('pending','approved')));
    """)

def stock(db):
    return db.execute("SELECT id, available FROM equipment").fetchone()

def request(db):
    return db.execute("SELECT id, equipment_id, status FROM requests").fetchone()

def inspect_copy(equipment_row, request_row):
    with closing(sqlite3.connect(":memory:")) as restored:
        schema(restored)
        restored.execute("INSERT INTO equipment VALUES (?,?)", equipment_row)
        restored.execute("INSERT INTO requests VALUES (?,?,?)", request_row)
        restored.commit()
        integrity = restored.execute("PRAGMA integrity_check").fetchone()[0]
        foreign_errors = restored.execute("PRAGMA foreign_key_check").fetchall()
        assert stock(restored) == equipment_row and request(restored) == request_row
        pair = (equipment_row[1], request_row[2])
        valid_pair = pair in [(1, "pending"), (0, "approved")]
        assert integrity == "ok" and not foreign_errors
        return pair, valid_pair

def export(label, use_snapshot, expected, read_before_commit=True):
    with TemporaryDirectory(prefix="snapshot-training-") as folder:
        path = Path(folder) / "training.sqlite3"
        with closing(sqlite3.connect(path, isolation_level=None)) as writer:
            journal_mode = writer.execute("PRAGMA journal_mode=WAL").fetchone()[0]
            assert journal_mode == "wal"
            schema(writer)
            writer.execute("INSERT INTO equipment VALUES ('BH-01',1)")
            writer.execute("INSERT INTO requests VALUES ('R101','BH-01','pending')")
            with closing(sqlite3.connect(path, isolation_level=None)) as reader:
                if use_snapshot:
                    reader.execute("BEGIN DEFERRED")
                equipment_row = stock(reader) if read_before_commit else None
                # Deterministic order: one atomic writer commit.
                writer.execute("BEGIN IMMEDIATE")
                writer.execute("UPDATE equipment SET available=0 WHERE id='BH-01'")
                writer.execute("UPDATE requests SET status='approved' WHERE id='R101'")
                writer.execute("COMMIT")
                if equipment_row is None:
                    equipment_row = stock(reader)
                request_row = request(reader)
                if reader.in_transaction:
                    reader.execute("COMMIT")
                fresh = (stock(reader)[1], request(reader)[2])
                assert fresh == (0, "approved"), ("fresh source", fresh)
            observed = inspect_copy(equipment_row, request_row)
            assert observed == expected, (label, "export", observed)
            pair, valid = observed
            print(f"{label}: available={pair[0]} status={pair[1]} "
                  f"integrity=ok fk-errors=0 rule-valid={valid}")
            print(f"fresh source: available={fresh[0]} status={fresh[1]}")

export("separate reads", False, ((1, "approved"), False))
export("one read transaction", True, ((1, "pending"), True))
export("deferred first read after commit", True, ((0, "approved"), True),
       read_before_commit=False)
print("Synthetic sequential export only; real backup and service restore NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة سلامة البنية واتساق الزوج</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>قراءتان منفصلتان</strong><p><bdi dir="ltr">available=1 status=approved</bdi>. البنية سليمة ولا أخطاء مفاتيح أجنبية، لكن الزوج لم يمثل نقطة البيانات قبل الكتابة أو بعدها؛ <bdi dir="ltr">rule-valid=False</bdi>.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>معاملة قراءة واحدة</strong><p><bdi dir="ltr">available=1 status=pending</bdi>، زوج يطابق لقطة البداية، وتنجح القاعدة. بعد انتهاء معاملة القراءة، القراءة الجديدة في المثال تقرأ <bdi dir="ltr">available=0 status=approved</bdi>.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 sm:col-span-2"><strong>معاملة مؤجلة، أول قراءة بعد الالتزام</strong><p><bdi dir="ltr">BEGIN DEFERRED → COMMIT (writer) → SELECT (reader)</bdi>. نقرأ <bdi dir="ltr">available=0 status=approved</bdi>، والزوج صحيح أيضًا. في وضع WAL هنا، بدء المعاملة المؤجلة وحده لم يثبت لقطة البداية؛ القراءة الأولى من قاعدة البيانات هي التي حددت اللقطة.</p></div>
      </div>
      <p class="mt-2 leading-7">سلامة البنية والعلاقات المصرح بها لا تثبت اتساق القيم عبر جداول التقرير أو أن التصدير حديث. معاملة القراءة هنا تضمن اتساق اللقطة لهذه القراءتين في الظروف المحددة؛ لا تفترض أن توقيت BEGIN هو توقيت البيانات، ولا تعمم النتيجة على كل قاعدة أو تخزين خارجي.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> أوقف بدء معاملة القراءة في الحالة الثانية؛ يفشل توقع الزوج الموافق للقطة. أعده واعتبر أي ملف مرّ من فحص integrity والمفتاح الأجنبي زوجًا صحيحًا؛ تفشل حالة القراءتين المنفصلتين. وأجبر الحالة الثالثة على القراءة قبل الالتزام؛ يفشل توقع الزوج الحديث حتى لو ظل الزوج متسقًا. لا تجعل قاعدة الزوج أكثر تساهلاً لمجرد جعل التقرير أخضر.</p>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/RESTORE_DRILL.md</code></bdi> وثّق مصدر اللقطة ونقطتها (كيف ثبتت ومتى حدثت القراءة الأولى، لا مجرد وقت بدء المعاملة) وطريقة نسخ البيانات والعلاقات التي يجب أن تتوافق بعد الاستعادة، ثم افحص رحلة من نفس نقطة البيانات داخل هدف معزول وفق طريقة المزود الموثقة. هذه مقارنة تصدير صفين ثم إعادة بنائهما محليًا بتداخل متتالٍ، وليست اختبار أداة backup حقيقية أو تعافٍ أو نسخ ملفات SQLite قيد التشغيل أو PostgreSQL أو RPO/RTO أو حمل متزامن.</p>
    <a href="#backup-identity-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">راجع التحقق من هوية النسخة قبل الاستعادة</a>
    <!-- reader-example-return:backup-export-snapshot-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="restore-target-probe-proof">
    <h4 id="restore-target-probe-proof" class="text-lg font-black">فحص الاستعادة: التطبيق بيقرأ من أي قاعدة؟</h4>
    <p class="mt-2 leading-7">بعد استعادة النسخة الصحيحة إلى هدف معزول، ممكن يضل إعداد التطبيق يشير للمصدر القديم. لو نفس السجل موجود بالقاعدتين، فحص القراءة ممكن ينجح وهو ما قرأ من الهدف أصلًا. مثالنا يحاكي دالة القراءة فقط، مش خادمًا أو اتصال تطبيق حقيقي.</p>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> القاعدتان فيهما نفس السجل الاصطناعي. هل نجاح قراءته يكفي للقبول؟ جرّب الكود من ملف تدريب مستقل باستخدام Python 3.11+؛ المقطع ينشئ ملفات SQLite في مجلد مؤقت خاص، ويقرأهما بوضع القراءة فقط بعد النسخ. لا تمرّر مسار قاعدة مشروعك أو الإنتاج، ولا تشغّله بخيار <bdi dir="ltr"><code>-O</code></bdi>. ما في تنزيل ملف مستقل لهذا المثال؛ انسخ الكود إن أردت.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / SQLite · isolated read probe</span><button class="copy-btn" type="button" aria-label="نسخ مثال هوية هدف الاستعادة">نسخ</button></div>
      <pre class="code-content"><code>import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory

def probe(path, expected_target):
    uri = path.resolve().as_uri() + "?mode=ro"
    with closing(sqlite3.connect(uri, uri=True)) as db:
        row = db.execute(
            "SELECT id, title FROM items WHERE id = 1"
        ).fetchone()
        actual = next(
            Path(filename).resolve()
            for _, name, filename in db.execute("PRAGMA database_list")
            if name == "main"
        )
    row_ok = row == (1, "Training A")
    target_ok = actual == expected_target.resolve()
    return actual.name, row_ok, target_ok, row_ok and target_ok

with TemporaryDirectory(prefix="restore-probe-training-") as folder:
    root = Path(folder)
    source = root / "source.sqlite3"
    target = root / "restored.sqlite3"
    with closing(sqlite3.connect(source)) as db:
        db.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, title TEXT)")
        db.execute("INSERT INTO items VALUES (?, ?)", (1, "Training A"))
        db.commit()
        with closing(sqlite3.connect(target)) as recovered:
            db.backup(recovered)

    wrong = probe(source, target)
    right = probe(target, target)
    print("wrong:", wrong)
    print("right:", right)
    assert wrong == ("source.sqlite3", True, False, False)
    assert right == ("restored.sqlite3", True, True, True)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">شوف المتوقع قبل ما تقارن تشغيلك</summary>
      <p class="mt-2 leading-7">الترتيب في كل سطر: اسم الملف المتصل به فعليًا، مطابقة السجل، مطابقة الهدف، قبول الفحص. نتيجة القراءة وحدها متطابقة، لكن الهدف الخاطئ لا يحقق شرط الفحص.</p>
      <pre dir="ltr" class="max-w-full whitespace-pre-wrap text-left text-xs leading-6 [overflow-wrap:anywhere]" tabindex="0" aria-label="مخرجات هوية الهدف المتوقعة">wrong: ('source.sqlite3', True, False, False)
right: ('restored.sqlite3', True, True, True)</pre>
      <p class="mt-2 leading-7">إذا شاهدت سطرًا مختلفًا، احتفظ بالمخرج الفعلي ولا تكتب المتوقع على أنه نتيجة مرصودة. نجاح الحالة الثانية يثبت القراءة من ملف الهدف في هذا المثال المحلي؛ لا يثبت تشغيل تطبيقك أو نجاح استعادة PostgreSQL أو RTO.</p>
    </details>
    <div class="mt-3 rounded-xl border border-[var(--border-color)] p-2 text-sm leading-7">
      <p class="font-bold">شو أكتب بدليل مشروعك؟</p>
      <p>في <bdi dir="ltr"><code>docs/RESTORE_DRILL.md</code></bdi> افصل هوية النسخة قبل الاستعادة عن هوية الاتصال الذي خدم فحص التطبيق بعدها، وأربط الفحص بمعرّف آمن للهدف المعزول، ونتيجة قراءة السجل المتوقع. لا تسجّل عنوان اتصال فيه كلمة مرور. إذا كانت هوية الاتصال غير مثبتة، لا تعتمد فحص التطبيق كدليل تعافٍ؛ سجّل أنه غير متحقق. معيار «فصل الإجراءين» يحتاج خطة تراجع كود مستقلة أيضًا، مش هذا الفحص وحده.</p>
      <a href="#backup-identity-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4">ارجع لفحص هوية ملف النسخة قبل الاستعادة</a>
    </div>
    <!-- reader-example-return:restore-target-probe-proof -->
  </section>
  <div class="code-container my-6" dir="ltr"><div class="code-header"><span class="code-lang">Prompt · مراجعة خطة التشغيل</span><button class="copy-btn" type="button" aria-label="نسخ برومبت مراجعة التشغيل">نسخ البرومبت</button></div><pre class="code-content"><code>Review the actual hosting plan and project deployment settings for [PROJECT_NAME].
Create docs/OPERATIONS_RUNBOOK.md and docs/RESTORE_DRILL.md.
For CI/CD, logs, alerts, backup, restore, and rollback, record:
- evidence and source that show whether the capability is available
- actual steps, owner, and verification method
- status: verified / available but not tested / unavailable / unknown
Separate application rollback from database restore. Do not change production.
Separate agreed RPO/RTO targets from observed rehearsal results.
Record timestamps, verification evidence and remaining gaps; if not run, state why.
Do not invent commands, guarantees, targets, or measurements. Do not expose secrets or personal data.
If a capability cannot be verified, record the gap and stop at the existing setup.</code></pre></div>
  <p class="text-sm leading-7">راجع <a href="/prompts" class="underline">مكتبة البرومبتات</a> و<a href="/templates" class="underline">الملفات والقوالب</a>. أضف مرجع الوثائق الرسمية الحالي لمزودك بعد اختيار المنصة والتحقق من الخطة.</p>
</section>`;

const handoffHtml = `
<section id="topic-56-handoff" class="topic-section">
  <div class="step-badge-group"><span class="stage-tag">الموضوع 56 · توثيق وتسليم المشروع</span><span class="step-pill">حزمة قابلة للمراجعة والتشغيل</span></div>
  <div class="step-header"><div class="step-title-wrap"><h2 class="step-title">توثيق وتسليم مشروع يمكن مراجعته</h2><div class="step-subtitle">اجمع المتطلبات والمخططات ودليل الاستخدام والتشغيل ونتائج الفحص</div></div></div>
  <div class="callout tip my-6"><div class="callout-header"><span class="callout-icon">📦</span><span>التسليم دليل، لا إعلان اكتمال</span></div><p class="leading-7">الحزمة الجيدة تبيّن ما بُني وما لم يُبنَ وكيف يشغّل المراجع المشروع بأمان وما فُحص. اذكر النتيجة كما حدثت، بما فيها Failed أو Not Run. لا تضع ملف <code dir="ltr">.env</code> أو مفاتيح أو بيانات أشخاص في المستودع أو الحزمة.</p></div>
  <div class="content-block"><h3 class="text-xl font-black mb-3">1. اجعل نقطة البدء واضحة</h3><p class="leading-8">ابدأ بـ <code dir="ltr">README.md</code> يشرح المشكلة والمستخدمين والهدف والميزات المنفذة وطريقة الوصول. اربط الوثائق المصدرية بدل نسخ نسخة قديمة. اشرح الإعداد المحلي بأسماء متغيرات البيئة فقط، واذكر أين يحصل المتعاون على القيم السرية خارج المستودع.</p><ul class="list-disc list-inside space-y-2 leading-8 pr-4"><li>المتطلبات والقرارات: نسخ PRD وSRS المعتمدة والأسئلة المفتوحة.</li><li>المخططات: مخطط معماري وERD وعقود API ومرجع التصميم الموجود في المشروع.</li><li>الاستخدام: أدوار المستخدمين وخطوات الرحلة الأساسية وتعليمات بيانات العرض الآمنة.</li><li>التشغيل: إصدارات الأدوات التي جُربت وأوامر الإعداد والتشغيل والإيقاف والمتغيرات المطلوبة دون قيمها.</li><li>التحقق: نتائج QA الفعلية ورابط دليل التشغيل والاستعادة إن كان متاحًا.</li></ul></div>
  <div class="content-block mt-8"><h3 class="text-xl font-black mb-3">2. اربط النتيجة بدليل</h3><p class="leading-8">اكتب تاريخ الفحص وأمره وطريقته ونتيجته ورابط الشاهد. إن لم تُجر تجربة متصفح أو استعادة، اكتب Not Run مع السبب. لقطة شاشة أو Build ناجح لا يثبت أن كل الرحلات تعمل.</p><div class="overflow-x-auto my-5"><table class="min-w-full text-sm border-collapse"><thead><tr><th class="border p-3 text-right">العنصر</th><th class="border p-3 text-right">الدليل</th><th class="border p-3 text-right">الحالة</th></tr></thead><tbody><tr><td class="border p-3">متطلب أساسي</td><td class="border p-3">اختبار أو خطوات إعادة الإنتاج</td><td class="border p-3">Passed / Failed / Not Run</td></tr><tr><td class="border p-3">رابط منشور</td><td class="border p-3">URL وتاريخ آخر فحص</td><td class="border p-3">نتيجة فعلية أو غير متاح</td></tr><tr><td class="border p-3">قيد معروف</td><td class="border p-3">ميزة غير مكتملة أو غير مختبرة</td><td class="border p-3">الأثر والخطوة التالية</td></tr></tbody></table></div></div>
  <section aria-labelledby="handoff-test-report-title" class="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="handoff-test-report-title" class="text-lg font-black">من الاختبار للتسليم: اربط نفس التقرير</h3>
    <p class="mt-2 text-sm leading-7">في درس الاختبار سجّلت الحالات في <code dir="ltr">docs/TEST_RESULTS.md</code>. في <code dir="ltr">docs/HANDOFF.md</code> لخّص أهم نتيجة وحدودها واربط بطاقة الحالة في التقرير بدل إنشاء نسخة ثانية يمكن تنسى تحدّثها. إذا تقريرك الحالي له اسم مختلف، اربط مساره الموجود؛ الاسم مش شرط للتسليم.</p>
    <p class="mt-2 text-sm leading-7">مثلًا: حالة الرفض <code dir="ltr">TEST-007</code> نجحت في النسخة السابقة. إذا ما أعدت تشغيلها في النسخة المُسلّمة، احتفظ بالنتيجة القديمة مع نسختها واكتب <span dir="ltr">Not Run</span> للنسخة الحالية مع السبب.</p>
    <p class="mt-2 text-sm leading-7">إذا ما عندك تقرير، <a class="font-bold underline" href="/templates#starter-test-results">افتح مسودة نتائج الاختبارات</a> عند الاتصال.</p>
  </section>
  <section id="handoff-fresh-clone" aria-labelledby="handoff-fresh-clone-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="handoff-fresh-clone-title" class="text-lg font-black">مثال: الرابط بيشتغل عندي، بس الملف مش عند المراجع</h3>
    <p class="mt-2 text-sm leading-7">في BorrowHub التجريبي، رابط <code dir="ltr">docs/TEST_RESULTS.md</code> في <code dir="ltr">README.md</code> يفتح على جهاز صاحب المشروع. المراجع يفتح نفس النسخة في مجلد جديد: ملف README موجود، لكن التقرير لم يدخل في الـ commit.</p>
    <div class="mt-3 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">١. افحص النسخة اللي رح تُسلّمها</h4><p class="mt-1 text-sm leading-7">في نسخة نظيفة من نفس الـ commit، ابدأ من README واتبع الرابط. إذا كان التقرير يفتح فقط من مجلدك القديم، افحص هل هو ملف محلي غير محفوظ في Git أو رابط لمسار خارج المشروع.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">٢. أصلح الرابط وجرّب من جديد</h4><p class="mt-1 text-sm leading-7">استخدم مسارًا نسبيًا لملف موجود في النسخة، بعد إزالة البيانات الخاصة والأسرار. إذا الملف غير جاهز أو لا يمكن مشاركته، سجّل ذلك بدل ترك رابط مكسور. جرّب النسخة المصحّحة من مجلد جديد.</p></div>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">لو فتح التقرير، شو بنكتب في الدليل؟</summary>
      <p class="text-sm leading-7">سجّل: «فتح التقرير من README في نسخة محلية نظيفة» واربط النتيجة بمعرّف النسخة. فتح الملف لا يثبت أن محتواه اجتاز الاختبارات ولا أن المراجع عنده صلاحية الوصول على GitHub. إذا جرّبتها بنفسك، لا تسجّلها كتجربة نفّذها زميل.</p>
    </details>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="handoff-clean-clone-proof">
    <h4 id="handoff-clean-clone-proof" class="text-lg font-black">مختبر التسليم: جرب رابط التقرير في نسختين من Git</h4>
    <p class="mt-2 leading-7">خلّينا نجرّب المثال السابق فعليًا على مستودع مؤقت: README يربط <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi>، والتقرير موجود عند المطوّر لكنه ما دخل أول commit. نعمل clone من المستودع التدريبي إلى مجلد مستقل، ثم نضيف التقرير الاصطناعي وحده إلى commit ثانٍ ونعيد الفحص في clone جديد. بعد ذلك نعدّل التقرير في الفهرس ومجلد العمل دون commit ونفحص نسخة مراجعة ثالثة.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> لو التقرير فتح عند المطوّر لكن بقي خارج Git، هل المراجع الذي فتح نفس commit يراه؟ وبعد إصلاح النسخة الجديدة، هل يتغيّر مجلد المراجع الأول تلقائيًا؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف <bdi dir="ltr"><code>handoff_clone_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python handoff_clone_lab.py</code></bdi> على Linux/macOS/WSL مع Python 3.11+ وGit 2.32+، دون <code dir="ltr">-O</code>. ينشئ مستودعًا وفرع lab وثلاث نسخ مستقلة داخل TemporaryDirectory. لا يستخدم إعداد Git الشخصي أو هويتك أو مستودعك الفعلي، لا يوجد remote خارجي ولا push. التقرير النصي يعلن Not Run لأنه fixture تعليمي. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Git · handoff_clone_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نسخة التسليم النظيفة">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import re
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="handoff-clone-") as folder:
    root = Path(folder)
    source = root / "source"
    source.mkdir()
    # No inherited Git repository, hooks, identity, or user config.
    env = {
        "PATH": os.environ["PATH"], "HOME": folder,
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": str(root / "empty-gitconfig"),
        "GIT_ALLOW_PROTOCOL": "file",
        "LC_ALL": "C",
    }

    def git(directory, *args):
        result = subprocess.run(
            ["git", "-C", str(directory), *args],
            env=env, capture_output=True, text=True, check=True, timeout=10,
        )
        return result.stdout.strip()

    def report_link(repo):
        # Deliberately parse only the exact link in our known README fixture.
        readme = (repo / "README.md").read_text(encoding="utf-8")
        match = re.search(r"\\[Test results\\]\\(([^)]+)\\)", readme)
        assert match and match.group(1) == "docs/TEST_RESULTS.md"
        return repo / match.group(1)

    template = root / "empty-template"
    template.mkdir()
    git(source, "init", "--quiet", "-b", "lab", "--template", str(template))
    git(source, "config", "user.name", "Training")
    git(source, "config", "user.email", "training@example.invalid")
    (source / "README.md").write_text(
        "# Handoff\\n[Test results](docs/TEST_RESULTS.md)\\n", encoding="utf-8"
    )
    (source / "docs").mkdir()
    report_text = "# Training report\\nStatus: Not Run\\n"
    report_link(source).write_text(report_text, encoding="utf-8")
    git(source, "add", "--", "README.md")
    git(source, "commit", "--quiet", "-m", "Add training README")
    first = git(source, "rev-parse", "HEAD")
    print("first commit:", first)
    assert report_link(source).is_file()
    print("developer report: present")
    assert git(source, "ls-files", "--others", "--exclude-standard") == "docs/TEST_RESULTS.md"

    review1 = root / "review-first"
    git(root, "clone", "--quiet", "--no-hardlinks", str(source), str(review1))
    assert git(review1, "rev-parse", "HEAD") == first
    assert not report_link(review1).exists()
    print("first clone exact commit: report missing")

    # Only the known safe synthetic report enters the next commit.
    git(source, "add", "--", "docs/TEST_RESULTS.md")
    git(source, "commit", "--quiet", "-m", "Include training report")
    second = git(source, "rev-parse", "HEAD")
    assert second != first
    print("second commit:", second)
    review2 = root / "review-second"
    git(root, "clone", "--quiet", "--no-hardlinks", str(source), str(review2))
    assert git(review2, "rev-parse", "HEAD") == second
    assert report_link(review2).read_text(encoding="utf-8") == report_text
    print("second clone exact commit: report present | Not Run")
    assert git(review1, "rev-parse", "HEAD") == first
    assert not report_link(review1).exists()
    print("first clone still unchanged")

    # Three distinct versions of a tracked file; none of the drafts is committed.
    staged_text = report_text + "Draft A: review pending\\n"
    working_text = report_text + "Draft B: review pending\\n"
    report_link(source).write_text(staged_text, encoding="utf-8")
    git(source, "add", "--", "docs/TEST_RESULTS.md")
    report_link(source).write_text(working_text, encoding="utf-8")
    assert git(source, "status", "--porcelain") == "MM docs/TEST_RESULTS.md"
    assert git(source, "rev-parse", "HEAD") == second
    assert git(source, "show", "HEAD:docs/TEST_RESULTS.md") == report_text.strip()
    assert git(source, "show", ":docs/TEST_RESULTS.md") == staged_text.strip()
    assert report_link(source).read_text(encoding="utf-8") == working_text
    print("three versions: HEAD original | index Draft A | worktree Draft B")

    review3 = root / "review-staged"
    git(root, "clone", "--quiet", "--no-hardlinks", str(source), str(review3))
    assert git(review3, "rev-parse", "HEAD") == second
    assert git(review3, "status", "--porcelain") == ""
    assert report_link(review3).read_text(encoding="utf-8") == report_text
    print("third clone exact second commit: original | Not Run")
    assert git(source, "status", "--porcelain") == "MM docs/TEST_RESULTS.md"
    assert report_link(review2).read_text(encoding="utf-8") == report_text
    print("both local drafts remain outside the committed review")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">كيف نقرأ النتيجة مع معرّف النسخة؟</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li>المطوّر يجد ملف التقرير، وGit يبيّن أنه غير متتبع.</li>
        <li>النسخة الأولى تطابق معرّف commit الأول، وREADME موجود لكن وجهة الرابط غائبة.</li>
        <li>بعد إضافة التقرير الآمن إلى commit ثاني، النسخة النظيفة الثانية تطابق المعرّف الجديد وتقرأ نفس المحتوى المتوقع: Not Run.</li>
        <li>النسخة الأولى بقيت على معرّفها السابق والرابط غائب. لا يفترض المراجع التحديث لمجرد إنشاء commit جديد.</li>
        <li>بعد commit الثاني، نكتب Draft A ونضيفه إلى فهرس Git، ثم نكتب Draft B في مجلد العمل دون commit. حالة MM تكشف وجود تعديلين، ونقرأ محتوى HEAD والفهرس ومجلد العمل منفصلًا. النسخة الثالثة ما زالت عند commit الثاني وتعرض التقرير الأصلي Not Run، لا أيًا من المسودتين؛ المسودتان بقيتا خارج النسخة المعتمدة ولم نمسحهما.</li>
      </ol>
      <p class="mt-2 leading-7">سجّل المعرّفين اللذين ظهرا والنتائج الفعلية، وميّز محتوى HEAD عن الفهرس ومجلد العمل. تحقق من الملف والمحتوى والنسخة، مش وجود README فقط. هذا المقطع يفحص رابط Markdown معروفًا في fixture؛ لا يدّعي أنه مدقق لكل أنواع الروابط.</p>
    </details>
    <p class="mt-3 leading-7"><strong>في مشروعك:</strong> افحص النسخة الفعلية التي وافقت تسلّمها، وراجع الملفات قبل الإضافة (لا تستخدم إضافة شاملة لاستدراك تقرير ناقص). إذا كان التقرير Ignored لحماية أسرار أو بيانات خاصة، لا تتجاوز الاستثناء؛ جهّز نسخة آمنة للمشاركة أو سجّل القيد. فتح الملف من clone محلي لا يثبت صلاحيات GitHub أو رفع النسخة أو صحة نتائج الاختبار أو تشغيل التطبيق. <a href="https://git-scm.com/docs/git-clone" class="underline">مرجع git clone</a> · <a href="https://git-scm.com/docs/git-ls-files" class="underline">مرجع فحص الملفات غير المتتبعة</a>.</p>
    <!-- reader-example-return:handoff-clean-clone-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-npm-lock-proof">
    <h4 id="handoff-npm-lock-proof" class="text-lg font-black">مختبر التسليم: هل نجاح npm ci يثبت تطابق كل مصادر المشروع؟</h4>
    <p class="mt-2 leading-7">في تسليم مشروع Node، يُحدد package.json التبعيات المطلوبة ويُسجل package-lock.json شجرة التبعيات المحلولة. نريد تجربة تثبيت من حزمة مستقلة، لا إعادة استعمال node_modules لدى المطور. إذا أضاف المنتج تبعية إلى manifest ولم يسلّم القفل المطابق، فالأصح إظهار فشل التثبيت، لا إصلاح القفل في نسخة المراجع ثم نسب الفحص للنسخة الأصلية.</p>
    <p class="mt-2 leading-7">هذا مختبر مستقل يستخدم حزمتين محليتين اصطناعيتين A وB فقط بمسارات file: داخل مجلد مؤقت؛ لا Registry ولا أي ملفات من مشروعك. يستخدم <bdi dir="ltr"><code>npm ci --offline --ignore-scripts --no-audit --no-fund</code></bdi> وأمر npm install --package-lock-only في نسخة المنتج الاصطناعية. نمنع lifecycle scripts عمدًا. توقع: إذا كانت نسخة التبعيات متطابقة في القفل، لكن تغيّر كود ملف إحدى الحزم المحلية دون تغيير نسختها، ماذا سنقرأ عند require؟</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>handoff_npm_lock_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python handoff_npm_lock_lab.py</code></bdi> في بيئة Linux تدريبية منفصلة فيها Python 3.11+ وNode.js/npm (تم التحقق باستخدام Node 24.24.0 وnpm 11.21.3). ينشئ مجلدًا مؤقتًا جديدًا بأربعة مستلمين وتهيئة npm وcache وHOME محلية ويمسح المجلد المؤقت عند الإغلاق. لا تمرّر مسار مشروعك. إذا عُطلت فحوص assert بخيار -O أو PYTHONOPTIMIZE يتوقف قبل الإعداد؛ Checks not run تعني «لم يُنفّذ»، لا نجاحًا. مثال كامل للنسخ، لا تنزيل مستقل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / npm · handoff_npm_lock_lab.py</span><button type="button" class="copy-btn" aria-label="نسخ مختبر قفل تبعيات التسليم">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path

def json_file(path, value):
    path.write_text(json.dumps(value, indent=2) + "\\n", encoding="utf-8")

with tempfile.TemporaryDirectory(prefix="npm-handoff-") as folder:
    root = Path(folder)
    home = root / "home"
    home.mkdir()
    config = root / "user.npmrc"
    config.write_text("", encoding="utf-8")
    global_config = root / "global.npmrc"
    global_config.write_text("", encoding="utf-8")
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "NPM_CONFIG_USERCONFIG": str(config),
        "NPM_CONFIG_GLOBALCONFIG": str(global_config),
        "NPM_CONFIG_CACHE": str(root / "cache"),
    }
    def npm(cwd, *args):
        return subprocess.run(
            ["npm", *args, "--offline", "--ignore-scripts", "--no-audit", "--no-fund"],
            cwd=cwd, env=env, text=True, capture_output=True, timeout=30,
        )
    def node(cwd, code):
        return subprocess.run(["node", "-e", code], cwd=cwd, env=env,
                              text=True, capture_output=True, timeout=10)
    source = root / "source"
    source.mkdir()
    for name in ["a", "b"]:
        package = source / "packages" / name
        package.mkdir(parents=True)
        json_file(package / "package.json", {
            "name": "fixture-" + name, "version": "1.0.0", "main": "index.js",
        })
        (package / "index.js").write_text("module.exports = " + json.dumps(name.upper()),
                                          encoding="utf-8")
    manifest = {"name": "handoff-fixture", "version": "1.0.0", "private": True,
                "dependencies": {"fixture-a": "file:packages/a"}}
    json_file(source / "package.json", manifest)
    lock_result = npm(source, "install", "--package-lock-only")
    assert lock_result.returncode == 0, lock_result.stderr
    locked = (source / "package-lock.json").read_bytes()
    assert not (source / "node_modules").exists()
    def package_set(lock):
        return set(json.loads(lock)["packages"][""]["dependencies"])
    assert package_set(locked) == {"fixture-a"}

    first = root / "first"
    shutil.copytree(source, first)
    first_manifest = (first / "package.json").read_bytes()
    installed = npm(first, "ci")
    assert installed.returncode == 0, installed.stderr
    assert (first / "package-lock.json").read_bytes() == locked
    assert (first / "package.json").read_bytes() == first_manifest
    probe = node(first, 'console.log(require("fixture-a"))')
    assert probe.returncode == 0 and probe.stdout.strip() == "A"
    assert not (first / "node_modules" / "fixture-b").exists()
    print("matching handoff: npm ci succeeded, A loaded, lock unchanged")

    manifest["dependencies"]["fixture-b"] = "file:packages/b"
    json_file(source / "package.json", manifest)
    second = root / "second"
    shutil.copytree(source, second)
    second_manifest = (second / "package.json").read_bytes()
    assert not (second / "node_modules").exists()
    stale = npm(second, "ci")
    assert stale.returncode != 0
    assert "EUSAGE" in stale.stderr, stale.stderr
    assert "Missing:" in stale.stderr and "fixture-b" in stale.stderr
    assert (second / "package-lock.json").read_bytes() == locked
    assert (second / "package.json").read_bytes() == second_manifest
    print("stale lock: npm ci refused missing B; manifest and lock unchanged")

    # A separate training producer intentionally reviews and updates the lock.
    repair = npm(source, "install", "--package-lock-only")
    assert repair.returncode == 0, repair.stderr
    updated = (source / "package-lock.json").read_bytes()
    assert updated != locked and package_set(updated) == {"fixture-a", "fixture-b"}
    assert not (source / "node_modules").exists()
    third = root / "third"
    shutil.copytree(source, third)
    installed = npm(third, "ci")
    assert installed.returncode == 0, installed.stderr
    assert (third / "package-lock.json").read_bytes() == updated
    assert (third / "package.json").read_bytes() == second_manifest
    probe = node(third, 'console.log(require("fixture-a") + require("fixture-b"))')
    assert probe.returncode == 0 and probe.stdout.strip() == "AB"
    print("reviewed lock: fresh npm ci succeeded; A and B loaded; lock unchanged")

    # Local file dependencies are linked in the measured npm configuration.
    (source / "packages" / "a" / "index.js").write_text('module.exports = "Z"',
                                                          encoding="utf-8")
    fourth = root / "fourth"
    shutil.copytree(source, fourth)
    drifted = npm(fourth, "ci")
    assert drifted.returncode == 0, drifted.stderr
    assert (fourth / "package-lock.json").read_bytes() == updated
    assert (fourth / "package.json").read_bytes() == second_manifest
    probe = node(fourth, 'console.log(require("fixture-a") + require("fixture-b"))')
    assert probe.returncode == 0 and probe.stdout.strip() == "ZB"
    print("same lock, changed local source: npm ci succeeded; ZB loaded")

print("Local file dependencies only; lifecycle scripts, registry, project build and deploy NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة كل مستلم والقفل المقروء</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>المستلم الأول يبدأ دون node_modules بقفل متوافق مع A: ci يرجع نجاحًا، require يقرأ A، وبايتات package.json والقفل لم تتغير.</li>
        <li>أضفنا B إلى manifest فقط. المستلم الثاني يستخدم القفل السابق ويبدأ دون node_modules؛ ci يرفض مع EUSAGE ورسالة Missing تخص B، ولا يغير manifest ولا القفل. هذا فشل حقيقي للنسخة المُسلّمة، وليس دليلًا أن أي فشل npm سببه القفل.</li>
        <li>في نسخة المنتج الاصطناعية نولّد قفلًا مطابقًا عمدًا، ونقارن مجموعة أسماء التبعيات. المستلم الثالث يبدأ من مصدر جديد ويستخدم ci فينجح ويقرأ AB مع بقاء بايتات manifest والقفل المحدث ثابتة. هذا فحص نسخة جديدة، وليس تحويل نتيجة المستلم الثاني إلى نجاح.</li>
        <li>غيّرنا ملف index.js المحلي لـ A فقط إلى Z دون تغيير manifest أو lock. المستلم الرابع ينجح بـ ci وبنفس القفل، لكن يقرأ ZB. في إعداد npm المقاس لحزمة file: المرتبطة محليًا، القفل لا يضمن بايتات مصدرها. وثّق نسخة الملفات نفسها بالإضافة إلى القفل. لا تعمّم هذا السلوك على تنزيل حزمة Registry أو آليات integrity الأخرى.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في README وdocs/HANDOFF.md اذكر إصدار Node/npm والأمر والاعتماديات المطلوبة وإعدادات تثبيتها؛ وفي TEST_RESULTS سجّل النسخة الفعلية ومخرج التثبيت والتحقق من التطبيق بشكل منفصل. لا تستبدل npm ci بـ npm install بصمت في اختبار المستلم؛ أي إصلاح للملفات ينتج نسخة مراجعة جديدة. لم نختبر lifecycle scripts أو Registry أو بناء المشروع أو توافق نظام تشغيل آخر أو نشرًا فعليًا. <a href="#handoff-clean-clone-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص النسخة المستقلة من Git</a>.</p>
    <!-- reader-example-return:handoff-npm-lock-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-archive-attribute-proof">
    <h4 id="handoff-archive-attribute-proof" class="text-lg font-black">التقرير في Git، بس غايب من ZIP التسليم</h4>
    <p class="mt-2 leading-7">في المختبر السابق الملف مفقود من الـ commit. هون نجرّب حالة مختلفة: التقرير التدريبي موجود في نفس الـ commit ورابطه في README صحيح، لكن أمر <code dir="ltr">git archive --format=zip</code> يستثنيه بسبب خاصية <code dir="ltr">export-ignore</code> في <code dir="ltr">.gitattributes</code>. المراجع استلم ZIP، مش نسخة Git كاملة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>شجرة الـ commit</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> موجود ومحتواه التدريبي «Not Run».</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>الحزمة الأولى</strong><p class="mt-1 text-sm leading-7">README موجود، لكن التقرير وملف ملاحظة تدريبي اختياري مستبعدان بسبب قواعد التصدير.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ الملف <code dir="ltr">handoff_archive_lab.py</code> وشغّله بـ <code dir="ltr">python handoff_archive_lab.py</code> على Linux/macOS/WSL مع Python 3.11+ وGit 2.32+ دون <code dir="ltr">-O</code>. ينشئ مستودعًا مؤقتًا من ملفات اصطناعية فقط ويفحص ZIP في الذاكرة دون فكّه أو رفعه. بعد مراجعة التقرير الآمن، يعدّل قاعدة استثنائه وحدها ويحفظها في commit جديد، مع إبقاء الملاحظة التدريبية مستبعدة. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Git · handoff_archive_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مثال حزمة Git">نسخ الكود</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import io
import os
import subprocess
import zipfile
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(prefix="handoff-archive-") as folder:
    root = Path(folder)
    repo = root / "repo"
    template = root / "empty-template"
    repo.mkdir()
    template.mkdir()
    env = {
        "PATH": os.environ["PATH"],
        "HOME": folder,
        "XDG_CONFIG_HOME": folder,
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": str(root / "empty-config"),
        "GIT_ATTR_NOSYSTEM": "1",
        "LC_ALL": "C",
    }

    def git(*args):
        return subprocess.run(
            ["git", "-C", str(repo), *args],
            env=env, capture_output=True,
            check=True, timeout=10,
        ).stdout

    def archive(commit):
        return git("archive", "--format=zip", commit)

    report = "docs/TEST_RESULTS.md"
    note = "docs/demo-note.txt"
    report_bytes = b"Training only: Not Run\\n"
    git("init", "--quiet", "-b", "lab", "--template", str(template))
    git("config", "user.name", "Training")
    git("config", "user.email", "training@example.invalid")
    git("config", "core.autocrlf", "false")
    (repo / "docs").mkdir()
    (repo / "README.md").write_text("[Report](docs/TEST_RESULTS.md)\\n")
    (repo / report).write_bytes(report_bytes)
    (repo / note).write_text("Synthetic extra note\\n")
    attrs = repo / ".gitattributes"
    attrs.write_text(report + " export-ignore\\n" + note + " export-ignore\\n")
    git("add", "--", "README.md", report, note, ".gitattributes")
    git("commit", "--quiet", "-m", "Training snapshot")
    first = git("rev-parse", "HEAD").decode().strip()
    assert git("show", first + ":" + report) == report_bytes
    original = archive(first)
    with zipfile.ZipFile(io.BytesIO(original)) as z:
        assert "README.md" in z.namelist()
        assert report not in z.namelist() and note not in z.namelist()
    print("commit report: present")
    print("first ZIP report: missing")

    # Approved synthetic report only; keep the extra note excluded.
    attrs.write_text(note + " export-ignore\\n")
    with zipfile.ZipFile(io.BytesIO(archive(first))) as z:
        assert report not in z.namelist()
    print("uncommitted edit: still missing")

    git("add", "--", ".gitattributes")
    git("commit", "--quiet", "-m", "Include safe report")
    second = git("rev-parse", "HEAD").decode().strip()
    assert first != second
    with zipfile.ZipFile(io.BytesIO(archive(second))) as z:
        assert z.read(report) == report_bytes
        assert note not in z.namelist()
    with zipfile.ZipFile(io.BytesIO(original)) as z:
        assert report not in z.namelist()
    print("second ZIP report: matching")
    print("extra note: excluded")
    print("original ZIP: unchanged")
    print("revisions differ:", first != second)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الحزمتين المتوقعة</summary>
      <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6" aria-label="نتائج التصدير المتوقعة">commit report: present
first ZIP report: missing
uncommitted edit: still missing
second ZIP report: matching
extra note: excluded
original ZIP: unchanged
revisions differ: True</pre>
      <p class="mt-2 leading-7">تعديل ملف الخصائص في مجلد العمل دون commit لم يغيّر تصدير الـ commit الأول بالطريقة الافتراضية. الحزمة الثانية تحتوي نفس بايتات التقرير، لكن الحزمة الأولى لم تتغيّر. سجل معرّف النسخة والحزمة التي فحصتها؛ وجود التقرير في commit لا يثبت وجوده في الملف المُسلَّم.</p>
    </details>
    <p class="mt-3 text-sm leading-7">في <code dir="ltr">docs/HANDOFF.md</code> وثّق طريقة إنشاء الحزمة، معرّف commit، محتوى الملفات المطلوبة، ونتيجة فتحها بعد فك الحزمة الفعلية في مجلد مستقل. لا تلغِ الاستثناءات جماعيًا؛ راجع إذن المشاركة أولًا. <code dir="ltr">export-ignore</code> ليس حماية للأسرار؛ الأسرار لا تدخل Git أصلًا. المثال محلي لطريقة تصدير Git الافتراضية، لا يختبر أنواع ZIP الأخرى أو صلاحيات المراجع أو تشغيل المشروع. تقرير Not Run يبقى كما هو حتى بعد العثور عليه. <a href="https://git-scm.com/docs/git-archive#_attributes" class="underline">مرجع خصائص git archive</a> · <a href="https://git-scm.com/docs/gitattributes#_creating_an_archive" class="underline">مرجع gitattributes</a>.</p>
    <a href="#handoff-clean-clone-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline">قارن مع الملف الغائب من أول commit</a>
    <!-- reader-example-return:handoff-archive-attribute-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-archive-name-case-proof">
    <h4 id="handoff-archive-name-case-proof" class="text-lg font-black">مختبر: ملف التقرير داخل ZIP، بس اسم الرابط مش مطابق حرفيًا</h4>
    <p class="mt-2 leading-7">بعد التأكد من وجود التقرير في الحزمة، قد يبقى رابط README مختلفًا في حالة الأحرف: <bdi dir="ltr"><code class="[overflow-wrap:anywhere]">docs/test_results.md</code></bdi> بدل <bdi dir="ltr"><code class="[overflow-wrap:anywhere]">docs/TEST_RESULTS.md</code></bdi>. فتح رابط على جهاز واحد لا يثبت أن الاسم المكتوب يطابق اسم المدخل حرفًا بحرف. ونظام استخراج أو ملفات آخر قد يعامل الأحرف الكبيرة والصغيرة بطريقة مختلفة.</p>
    <p class="mt-2 leading-7">نختبر مسارين: أولًا حزمة التقرير الواحد، ثم حزمة فيها اسمان مختلفان حرفيًا لكنهما يتساويان بعد casefold. سياسة النقل المختارة للتدريب تمنع هذا الالتباس؛ لو ظهر اسم قريب فهو تلميح للمراجعة، ليس إذنًا باستبدال الرابط تلقائيًا.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>handoff_name_case.py</code></bdi> وشغله بـ <bdi dir="ltr"><code>python handoff_name_case.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). الحزمتان تُنشآن في الذاكرة من نصين اصطناعيين فقط. الكود لا يستخرج ZIP ولا يقرأ أو يغيّر ملفات مشروعك.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · handoff_name_case.py · ZIP in memory</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تطابق أسماء التسليم">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from io import BytesIO
from zipfile import ZipFile

report = "docs/TEST_RESULTS.md"
wrong = "docs/test_results.md"
second = "docs/Test_Results.md"

def archive(entries):
    buffer = BytesIO()
    with ZipFile(buffer, "w") as bundle:
        for name, body in entries:
            bundle.writestr(name, body)
    return buffer

def lookup(bundle, path):
    try:
        return ("exact", bundle.read(path))
    except KeyError:
        hints = [name for name in bundle.namelist()
                 if name.casefold() == path.casefold()]
        return ("missing-exact", hints)

def collisions(bundle):
    groups = {}
    for name in bundle.namelist():
        groups.setdefault(name.casefold(), []).append(name)
    return [names for names in groups.values() if len(names) &gt; 1]

with ZipFile(archive([(report, b"PACK-A")])) as bundle:
    missing = lookup(bundle, wrong)
    exact = lookup(bundle, report)
    print("wrong link:", missing)
    print("correct link:", exact)
    assert missing == ("missing-exact", [report])
    assert exact == ("exact", b"PACK-A")
    assert collisions(bundle) == []

with ZipFile(archive([(report, b"PACK-A"),
                      (second, b"PACK-B")])) as bundle:
    hint = lookup(bundle, wrong)
    conflict = collisions(bundle)
    print("ambiguous hint:", hint)
    print("collision:", conflict)
    print("exact entries:", bundle.read(report), bundle.read(second))
    assert hint == ("missing-exact", [report, second])
    assert conflict == [[report, second]]
    assert bundle.read(report) != bundle.read(second)
    print("portable-name policy: REVIEW REQUIRED")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج ومتى توقف التسليم</summary>
      <ol class="mt-3 grid gap-2 sm:grid-cols-3 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الرابط الخاطئ</strong><p>المدخل الحرفي مفقود؛ يوجد تلميح واحد باسم التقرير الفعلي. لا تُعلن أن الرابط يعمل.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الرابط المطابق</strong><p>قراءة <bdi dir="ltr">PACK-A</bdi> من الاسم الحرفي نجحت في الحزمة الأولى. لا يوجد تعارض أسماء وفق سياسة المثال.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>حزمة الاسمين</strong><p>التلميح صار اسمين، وكل واحد له bytes مختلفة: <bdi dir="ltr">PACK-A</bdi> و<bdi dir="ltr">PACK-B</bdi>. أوقف قبول سياسة الأسماء للمراجعة بدل اختيار أحدهما أو الكتابة فوق الآخر.</p></li>
      </ol>
      <p class="mt-3 leading-7"><bdi dir="ltr"><code>REVIEW REQUIRED</code></bdi> نتيجة سياسة أسماء التدريب، حتى إن كانت قراءة المدخلين الحرفيين ممكنة. لا تزعم أن أي نظام ملفات بعينه استخرج الاسمين أو فقد أحدهما؛ لم تُجر عملية استخراج أصلًا.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/HANDOFF.md</code></bdi> سجّل نسخة الحزمة والمسار المكتوب والمسار الفعلي وحالة المطابقة. راجع الأسماء المتعارضة مع صاحب المحتوى، ثم افحص المستند الصحيح ورابطه بعد تصحيح مقصود في النسخة التالية. لا تُعمّم casefold على كل مشكلات Unicode أو أسماء الملفات المحجوزة، ولا تعتبر مطابقة الاسم إثباتًا لصحة التقرير أو الصلاحيات أو تشغيل المشروع. <a href="#handoff-archive-attribute-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع سبب غياب تقرير متتبّع من ZIP</a>.</p>
    <!-- reader-example-return:handoff-archive-name-case-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-independent-digest-proof">
    <h4 id="handoff-independent-digest-proof" class="text-lg font-black">مختبر: الحزمة سليمة داخليًا، بس هل التقرير هو النسخة المتفق عليها؟</h4>
    <p class="mt-2 leading-7">مراجع BorrowHub اتفق مع الفريق على تقرير اختبار لنسخة A، وحفظ بصمته من مصدر مراجَع مستقل عن ZIP القادم. وصله ملف بنفس الاسم والحجم، وفيه بصمة مطابقة للتقرير الموجود داخله، لكن النص أصبح REV-B. فحص CRC لمدخلات ZIP يكتشف بعض أخطاء النقل، ولا يعرف النسخة التي اتفقنا عليها. وحتى بصمة SHA-256 داخل الحزمة ممكن تكون محسوبة من تقرير آخر.</p>
    <p class="mt-2 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>handoff_digest.py</code></bdi> وشغله بـ <bdi dir="ltr"><code>python handoff_digest.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). اثنتان وعشرون عينة ZIP اصطناعية في الذاكرة؛ لا استخراج أو قراءة أو إرسال لملفات مشروعك. نقارن البايتات نفسها ببصمتين: واحدة ممّا داخل الحزمة، وواحدة من التقرير المرجعي المراجَع قبل إنشاء أي حزمة. في عقد التدريب، ملف البصمة الداخلي يحتوي 64 خانة hex صغيرة (0–9 وa–f) فقط دون مسافات أو اسم ملف. صيغة مشروعك الفعلية قد تختلف؛ وثّقها قبل المقارنة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · handoff_digest.py · in-memory ZIP</span><button class="copy-btn" type="button" aria-label="نسخ مختبر بصمة تقرير التسليم">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from hashlib import sha256
from io import BytesIO
from zipfile import ZipFile
from warnings import catch_warnings, simplefilter

report = "docs/TEST_RESULTS.md"
manifest = "REPORT.sha256"

def digest(body):
    return sha256(body).hexdigest()

# Independent reviewed fixture, NOT read from a delivered ZIP.
expected = digest(b"REV-A: Not Run")

def archive(body, claimed):
    buffer = BytesIO()
    with ZipFile(buffer, "w") as bundle:
        if body is not None:
            bundle.writestr(report, body)
        if claimed is not None:
            bundle.writestr(manifest, claimed)
    return buffer

def check(bundle, reference_digest):
    # Fixed names in this exercise, no arbitrary ZIP extraction.
    if bundle.namelist().count(report) != 1:
        return ("missing-or-ambiguous", "unknown")
    actual = digest(bundle.read(report))
    if reference_digest is None:
        reference = "reference-unavailable"
    elif (type(reference_digest) is not str or len(reference_digest) != 64
          or any(c not in "0123456789abcdef" for c in reference_digest)):
        reference = "reference-invalid"
    else:
        reference = "match" if reference_digest == actual else "different"
    # The reviewed report comparison does not depend on a manifest.
    if bundle.namelist().count(manifest) != 1:
        return ("manifest-missing-or-ambiguous", reference)
    claimed = bundle.read(manifest)
    # This exercise expects exactly 64 lowercase ASCII hex bytes.
    # Validate before comparing instead of decoding arbitrary bytes.
    if len(claimed) != 64 or any(
            byte not in b"0123456789abcdef" for byte in claimed):
        return ("invalid-manifest", reference)
    internal = "match" if claimed == actual.encode("ascii") else "different"
    return (internal, reference)

other = b"REV-B: Not Run"
cases = [
    ("reviewed", b"REV-A: Not Run", expected,
     ("match", "match")),
    ("wrong body", other, expected,
     ("different", "different")),
    ("both replaced", other, digest(other),
     ("match", "different")),
    ("wrong manifest", b"REV-A: Not Run", digest(other),
     ("different", "match")),
    ("report missing", None, expected,
     ("missing-or-ambiguous", "unknown")),
    ("manifest missing", b"REV-A: Not Run", None,
     ("manifest-missing-or-ambiguous", "match")),
    ("manifest missing wrong report", other, None,
     ("manifest-missing-or-ambiguous", "different")),
    ("manifest short", b"REV-A: Not Run", "abc",
     ("invalid-manifest", "match")),
    ("manifest non-ASCII", other, bytes([255]) * 64,
     ("invalid-manifest", "different")),
    ("manifest uppercase", b"REV-A: Not Run", expected.upper(),
     ("invalid-manifest", "match")),
]
for label, body, claimed, want in cases:
    with ZipFile(archive(body, claimed)) as bundle:
        assert bundle.testzip() is None
        result = check(bundle, expected)
        print(label, "CRC=ok", *result)
        assert result == want, (label, result, want)
# Deliberate duplicate names, all bytes synthetic and no extraction.
reviewed = b"REV-A: Not Run"
reference_bytes = expected.encode("ascii")
other_digest = digest(other).encode("ascii")
duplicate_cases = [
    ("report duplicate identical",
     [(report, reviewed), (report, reviewed), (manifest, reference_bytes)],
     report, ("missing-or-ambiguous", "unknown")),
    ("report duplicate conflicting",
     [(report, other), (report, reviewed), (manifest, reference_bytes)],
     report, ("missing-or-ambiguous", "unknown")),
    ("manifest duplicate identical",
     [(report, reviewed), (manifest, reference_bytes), (manifest, reference_bytes)],
     manifest, ("manifest-missing-or-ambiguous", "match")),
    ("manifest duplicate conflicting",
     [(report, reviewed), (manifest, other_digest), (manifest, reference_bytes)],
     manifest, ("manifest-missing-or-ambiguous", "match")),
    ("manifest duplicate wrong report",
     [(report, other), (manifest, reference_bytes), (manifest, other_digest)],
     manifest, ("manifest-missing-or-ambiguous", "different")),
]
for label, entries, duplicate, want in duplicate_cases:
    buffer = BytesIO()
    with catch_warnings(record=True) as warned:
        simplefilter("always", UserWarning)
        with ZipFile(buffer, "w") as bundle:
            for name, body in entries:
                bundle.writestr(name, body)
        assert len(warned) == 1 and "Duplicate name:" in str(warned[0].message)
    with ZipFile(buffer) as bundle:
        assert bundle.namelist().count(duplicate) == 2
        # Read each member by ZipInfo, not the ambiguous name.
        assert [(info.filename, bundle.read(info)) for info in bundle.infolist()] == entries
        assert bundle.testzip() is None
        # In this Python fixture, name-only read selects the final entry.
        assert bundle.read(duplicate) == [body for name, body in entries if name == duplicate][-1]
        result = check(bundle, expected)
        print(label, "CRC=ok", *result)
        assert result == want, (label, result, want)
# Independent reference may be absent or malformed.
# Do not fill in a missing reference from this delivered archive.
reference_cases = [
    ("reviewed no reference", reviewed, expected, None,
     ("match", "reference-unavailable")),
    ("replacement no reference", other, digest(other), None,
     ("match", "reference-unavailable")),
    ("wrong manifest no reference", reviewed, digest(other), None,
     ("different", "reference-unavailable")),
    ("manifest missing no reference", reviewed, None, None,
     ("manifest-missing-or-ambiguous", "reference-unavailable")),
    ("short reference", reviewed, expected, "abc",
     ("match", "reference-invalid")),
    ("uppercase reference", reviewed, expected, expected.upper(),
     ("match", "reference-invalid")),
    ("report absent no reference", None, expected, None,
     ("missing-or-ambiguous", "unknown")),
]
for label, body, claimed, reference_digest, want in reference_cases:
    with ZipFile(archive(body, claimed)) as bundle:
        assert bundle.testzip() is None
        result = check(bundle, reference_digest)
        assert result == want, (label, result, want)
        print(label, "CRC=ok", *result)
print("Report bytes only; application tests NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف لماذا نجحت سلامة ZIP لكن فشل قبول النسخة</summary>
      <ul class="mt-3 grid gap-2 text-sm leading-7 sm:grid-cols-2">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>التقرير المراجَع:</strong> <bdi dir="ltr">match / match</bdi>؛ البايتات تطابق المرجع والفهرس الداخلي.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تقرير مختلف:</strong> <bdi dir="ltr">different / different</bdi>؛ نفس الاسم والحجم لا يكفيان.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تغير التقرير والفهرس معًا:</strong> <bdi dir="ltr">match / different</bdi>؛ التناسق الداخلي صحيح، ولكن نسخة التسليم ليست المطلوبة.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تقرير صحيح وفهرس مختلف:</strong> <bdi dir="ltr">different / match</bdi>؛ راجع الفهرس قبل قبول الحزمة.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تقرير مفقود:</strong> <bdi dir="ltr">missing-or-ambiguous / unknown</bdi>؛ لا توجد بايتات تقرير للتحقق، رغم نجاح CRC للمدخل الموجود.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الفهرس مفقود:</strong> <bdi dir="ltr">manifest-missing-or-ambiguous / match</bdi> للتقرير A؛ نقدر نثبت تطابق بايتات التقرير مع المرجع المستقل رغم أن تحقق الفهرس غير متاح. لو التقرير B، الجزء الثاني <bdi dir="ltr">different</bdi> رغم غياب الفهرس. لا تقبل الحزمة لمجرد تطابق التقرير.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>اسم مكرر:</strong> قرأنا كل مدخل اصطناعي منفصلًا بواسطة ZipInfo، رغم أن قراءة الاسم وحده اختارت آخر مدخل في Python. نسختان للتقرير (متطابقتان أو مختلفتان) تعطيان <bdi dir="ltr">missing-or-ambiguous / unknown</bdi>؛ لا نختَر التقرير الأخير حتى لو طابق المرجع. نسختان من ملف البصمة تعطيان <bdi dir="ltr">manifest-missing-or-ambiguous</bdi>، لكن التقرير الوحيد ما زال قابلًا للمقارنة بمرجعه المستقل، سواء طابق أم اختلف. لا تُسقط التكرار بصمت ولا تقبل الحزمة.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الفهرس غير صالح:</strong> <bdi dir="ltr">invalid-manifest</bdi> لعدد خانات خاطئ، بايتات غير ASCII أو أحرف كبيرة تتعارض مع عقد التدريب. ليست بصمة صحيحة مختلفة فقط. تظل نتيجة المرجع المستقل منفصلة؛ لا تعدّل الفهرس أو تحسبه من التقرير المستلم وتعلن نجاح التحقق.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>المرجع المستقل غير متاح:</strong> في خمس حالات مختلفة من ناحية التقرير والفهرس والحضور، إذا غاب التقرير فهويته unknown، أما إذا أمكن قراءة تقرير وحيد دون مرجع فنكتب <bdi dir="ltr">reference-unavailable</bdi>. قد يتطابق الفهرس الداخلي مع تقرير A أو B، أو يختلف، أو يكون غائبًا؛ لا يمنح أي منها تطابق النسخة المراجَعة. لو المرجع موجود لكن لا يطابق صيغة 64 خانة hex صغيرة في عقد العينة، مثل abc أو الأحرف الكبيرة، فالحالة <bdi dir="ltr">reference-invalid</bdi> لا different. لا تحسب المرجع البديل من الملف المستلم، ولا تعدّل المرجع الغامض تلقائيًا. صحة الصيغة وحدها لا تثبت مصدر المرجع أو أنه معتمد.</li>
      </ul>
      <p class="mt-3 leading-7">قبول التطابق هنا لتقرير واحد فقط، وليس لكل ملفات التسليم. الحالة <bdi dir="ltr">Not Run</bdi> في التقرير لا تتحول إلى Passed بسبب تطابق البصمة. المرجع المستقل ضروري: لو استخرجت البصمتين من الحزمة نفسها، لا يوجد دليل مستقل على النسخة. البصمة وحدها لا تثبت هوية المرسل أو إذن المشاركة.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/HANDOFF.md</code></bdi> سجل مسار التقرير، معرف النسخة، مصدر البصمة المرجعية المراجَعة، نتيجة المطابقة، وحالة الاختبار الأصلية. إذا لم يتوفر المرجع أو كان اسم التقرير ملتبسًا، اكتب أن تطابق النسخة غير متحقق بدل إنشاء مرجع من الملف المُسلَّم. المثال ليس مدقق ZIP عام، لا يختبر أمان الاستخراج أو صلاحيات الاستلام أو تشغيل التطبيق. <a href="#handoff-archive-name-case-proof" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لفحص اسم التقرير الحرفي</a>.</p>
    <!-- reader-example-return:handoff-independent-digest-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-archive-preflight-proof">
    <h4 id="handoff-archive-preflight-proof" class="text-lg font-black">مختبر حزمة التسليم: CRC نجح، هل كل مدخل مسموح ومطابق؟</h4>
    <p class="mt-2 leading-7">نتيجة CRC ليست إثباتًا على أن محتوى الحزمة كله مصرح به أو أن أسماء المدخلات فريدة. في عقد تدريبي محدود اتفقنا على ملفين نصيين عاديين فقط: README.md وdocs/REPORT.md، ببايتات مراجَعة من مرجع مستقل. لا نسمح باستبدال أسماء متعارضة، أو إضافة ملفات غير متفق عليها، أو مسار لا يطابق صيغة الأجزاء النسبية المحددة. الحزمة التي تحمل رابطًا رمزيًا أو اسمًا مكررًا تحتاج مراجعة حتى لو أمكن قراءة المدخل الذي نريده.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-3">
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>قبل قراءة النص</strong><p class="mt-1 text-sm leading-7">افحص عدد المدخلات وأسماءها وأنواعها وأحجامها المعلنة في هذه العينة، وهل يتعارض مسار ملف مع مجلد يحتاجه مدخل آخر. لا تصلح المسار أو تعتمد جزءًا من الحزمة بصمت.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>مرجع مستقل</strong><p class="mt-1 text-sm leading-7">قارن المجموعة الكاملة المسموحة ثم اقرأ المدخل المحدد بـ ZipInfo، وطابق البايتات مع المرجع، لا اسمًا أو عددًا فقط.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>لا استخراج</strong><p class="mt-1 text-sm leading-7">المختبر يصنع حزمًا اصطناعية صغيرة في الذاكرة. لا يفك ZIP، ولا يؤكد أمان معالجة حزمة مجهولة المصدر.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>handoff_archive_preflight_lab.py</code></bdi> وشغّل <code dir="ltr">python handoff_archive_preflight_lab.py</code> دون <code dir="ltr">-O</code> (Python 3.11+ ومكتبات قياسية فقط). كل الأسماء والبيانات الوصفية مصطنعة ثابتة؛ نستخدم خاصية Unix صريحة لأن العقد هنا يحصر نوع الملف في regular file، ولا يفترض أنها متوفرة في كل ZIP. قيم الحدود 4 مدخلات و128 بايتًا للمدخل و200 بايت للمجموع تدريبية فقط. نفحص CRC للعينات الصغيرة التي أنشأناها بأنفسنا، لا لحزمة خارجية غير محدودة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · handoff_archive_preflight_lab.py · ZIP in memory</span><button type="button" class="copy-btn" aria-label="نسخ مختبر فحص مدخلات حزمة التسليم">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from io import BytesIO
from zipfile import ZipFile, ZipInfo
from stat import S_IFMT, S_IFREG, S_IFLNK
import warnings

EXPECTED = {"README.md": b"Training only", "docs/REPORT.md": b"REV-A: Not Run"}
MAX_ENTRIES, MAX_MEMBER, MAX_TOTAL = 4, 128, 200


def build(entries):
    # Only small, fixed in-memory fixtures; do not extract these archives.
    buffer = BytesIO()
    with warnings.catch_warnings(record=True) as notices:
        warnings.simplefilter("always")
        with ZipFile(buffer, "w") as bundle:
            for name, body, kind in entries:
                info = ZipInfo(name)
                info.create_system = 3  # Explicit Unix metadata for this fixture.
                info.external_attr = (kind | 0o600) &lt;&lt; 16
                bundle.writestr(info, body)
    return buffer.getvalue(), len(notices)


def check(bundle):
    infos = bundle.infolist()
    if len(infos) &gt; MAX_ENTRIES:
        return "ENTRY_LIMIT"
    names = set()
    total = 0
    for info in infos:
        name = info.filename
        # Deliberately narrow file-only contract. No rewriting a path to fit.
        if any(part in ("", ".", "..") for part in name.split("/")) or chr(92) in name or ":" in name:
            return "UNSAFE_PATH"
        if name in names:
            return "DUPLICATE_ENTRY"
        names.add(name)
        if info.create_system != 3 or S_IFMT(info.external_attr &gt;&gt; 16) != S_IFREG:
            return "NON_REGULAR"
        total += info.file_size
        if info.file_size &gt; MAX_MEMBER or total &gt; MAX_TOTAL:
            return "DECLARED_SIZE_LIMIT"
    # All entries in this contract are regular files. A file cannot
    # also be the directory containing another accepted file.
    for name in names:
        parts = name.split("/")
        if any("/".join(parts[:i]) in names for i in range(1, len(parts))):
            return "FILE_PARENT_COLLISION"
    if names != set(EXPECTED):
        return "SCOPE_MISMATCH"
    # Only after the small, known fixture's metadata and scope pass.
    for info in infos:
        if bundle.read(info) != EXPECTED[info.filename]:
            return "CONTENT_MISMATCH"
    return "MATCHED_FIXTURE"


def regular(name, body):
    return (name, body, S_IFREG)


readme = regular("README.md", EXPECTED["README.md"])
report = regular("docs/REPORT.md", EXPECTED["docs/REPORT.md"])
cases = [
    ("reviewed", [readme, report], "MATCHED_FIXTURE"),
    ("duplicate", [readme, report, regular("docs/REPORT.md", b"REV-B: Not Run")], "DUPLICATE_ENTRY"),
    ("parent-token", [readme, report, regular("docs/../note.md", b"fixture")], "UNSAFE_PATH"),
    ("absolute", [readme, report, regular("/note.md", b"fixture")], "UNSAFE_PATH"),
    ("separator", [readme, report, regular("docs" + chr(92) + "note.md", b"fixture")], "UNSAFE_PATH"),
    ("link-entry", [readme, report, ("docs/alias.md", b"note.md", S_IFLNK)], "NON_REGULAR"),
    ("extra", [readme, report, regular("docs/note.md", b"fixture")], "SCOPE_MISMATCH"),
    ("missing", [readme], "SCOPE_MISMATCH"),
    ("wrong-body", [readme, regular("docs/REPORT.md", b"REV-B: Not Run")], "CONTENT_MISMATCH"),
    ("declared-size", [readme, regular("docs/REPORT.md", b"x" * 129)], "DECLARED_SIZE_LIMIT"),
    ("aggregate-size", [regular("README.md", b"a" * 110), regular("docs/REPORT.md", b"b" * 110)], "DECLARED_SIZE_LIMIT"),
    ("entry-count", [readme, report, *[regular("note" + str(i), b"x") for i in range(3)]], "ENTRY_LIMIT"),
    ("file-parent-first", [readme, regular("docs", b"ordinary file"), report], "FILE_PARENT_COLLISION"),
    ("file-parent-last", [readme, report, regular("docs", b"ordinary file")], "FILE_PARENT_COLLISION"),
    ("similar-prefix", [readme, report, regular("doc", b"ordinary file")], "SCOPE_MISMATCH"),
]
for label, entries, wanted in cases:
    blob, notice_count = build(entries)
    with ZipFile(BytesIO(blob)) as bundle:
        # All are our tiny synthetic fixtures, not incoming untrusted files.
        assert bundle.testzip() is None
        actual = check(bundle)
        assert actual == wanted, (label, actual, wanted)
        if label == "duplicate":
            assert notice_count == 1
            same_name = [info for info in bundle.infolist() if info.filename == "docs/REPORT.md"]
            assert len(same_name) == 2
            assert [bundle.read(info) for info in same_name] == [b"REV-A: Not Run", b"REV-B: Not Run"]
            assert bundle.read("docs/REPORT.md") == b"REV-B: Not Run"
        if label.startswith("file-parent-"):
            assert set(bundle.namelist()) == {"README.md", "docs", "docs/REPORT.md"}
            assert bundle.read("docs") == b"ordinary file"
            assert bundle.read("docs/REPORT.md") == EXPECTED["docs/REPORT.md"]
        print(label, "CRC=ok", actual)
print("in-memory fixtures only; EXTRACTED=0; application and remote archive NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف لماذا تُرفض الحزم رغم CRC=ok</summary>
      <ol class="list-decimal space-y-2 ps-5 leading-7">
        <li>الحزمة المراجَعة وحدها MATCHED_FIXTURE. المدخل المكرر له نفس اسم التقرير لكن محتويان مختلفان للنسختين A/B؛ في نسخة Python المقاسة قراءة الاسم وحده اختارت B، بينما infolist والقراءة من ZipInfo كشفا النسختين. لا تختَر الأخير تلقائيًا.</li>
        <li>الاسم الذي يحتوي جزءًا أبويًا أو بداية مطلقة أو فاصلًا غير معتمد يرفض قبل قراءة النص. مدخل الرابط الرمزي أيضًا يرفض بسبب النوع. لم نستخرج أي مدخل منها ولم نحاول إنشاء ملف من مسارها.</li>
        <li>ملف إضافي ذو اسم عادي أو تقرير مفقود: SCOPE_MISMATCH. الملف ذو الاسم الصحيح والبايتات REV-B: CONTENT_MISMATCH. الملف المراجَع ما زال يقول Not Run، ولا يصبح اختبار المشروع ناجحًا بعد فحص الحزمة.</li>
        <li>الحد الفردي والمجموع وعدد المدخلات يفشل كل منها في حالة مستقلة رغم نجاح CRC. الأحجام من بيانات ZIP الوصفية في هذه العينة؛ ليست ضمانًا لأمان فك الضغط أو حد الذاكرة لمحتوى خارجي.</li>
        <li>ملف عادي اسمه <bdi dir="ltr"><code>docs</code></bdi> وملف التقرير <bdi dir="ltr"><code>docs/REPORT.md</code></bdi> قابلان للقراءة بالاسم داخل ZIP، لكن لا يمكن أن يكون docs ملفًا عاديًا ومجلدًا للتقرير معًا في العقد المقصود. في ترتيبَي التسجيل الحالة FILE_PARENT_COLLISION. نقارن أجزاء المسار لا بداية النص فقط؛ اسم doc القريب ليس مجلدًا أبويًا للتقرير، لكنه مرفوض كمدخل زائد (SCOPE_MISMATCH). لم نحاول استخراج أيٍّ منها.</li>
      </ol>
      <p class="mt-2 leading-7">في نسخة تدريبية أزل فحص الهوية المكررة أو نوع الملف أو مجموعة الأسماء أو الحد أو مطابقة البايتات، ولاحظ فشل التأكيدات. أعد الأصل. هذا العقد يرفض حتى الأسماء غير المتفق عليها، لا يحاول تنظيفها واستخدامها.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> قبل تسليم/فتح حزمة فعلية وثّق مصدرها وإذن كل مادة ومساراتها المسموحة والمرجع المراجَع وحدود الموارد المناسبة. عند أي غياب أو التباس، سجّل الحالة دون استخراج أو تعديل تلقائي. لا تستخدم هذا السكربت كمدقق عام أو Extractor لحزمة غير موثوقة؛ هناك قضايا إضافية مثل ترميز الأسماء والتعارض حسب نظام الملفات، الروابط والبيانات الوصفية، حدود فك الضغط الفعلية، والتحقق من المصدر. لم نفحص أمان الاستخراج أو تشغيل تطبيق أو صلاحيات أو حزمة بعيدة. <a href="#handoff-archive-name-case-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع تضارب حالة الأحرف</a> · <a href="#handoff-independent-digest-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع بصمة المرجع المستقل</a>.</p>
    <!-- reader-example-return:handoff-archive-preflight-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-lfs-pointer-proof">
    <h4 id="handoff-lfs-pointer-proof" class="text-lg font-black">مختبر التسليم: الملف داخل ZIP، هل هو أصل Git LFS الحقيقي؟</h4>
    <p class="mt-2 leading-7">عندما يعتمد المشروع Git LFS للملفات الكبيرة، قد تحتوي شجرة Git ملف مؤشر نصّي يذكر بصمة SHA-256 وحجم الأصل بدل تخزين بايتات الأصل نفسها في blob. وجود اسم الملف في ZIP لا يثبت احتواء صورة أو ملف نموذج صالح للاستخدام، حتى لو نجح CRC. فحص المؤشر يوضح المرجع، لا الوصول إلى الأصل أو صلاحية تنزيله.</p>
    <p class="mt-2 leading-7">في مستودع تدريبي معزول نستخدم أصلًا ثنائيًا اصطناعيًا حجمه 128 بايت. Git LFS الحقيقي على الجهاز يكتب مؤشرًا عند تجهيز الأصل. نقارن blob مع الملف العامل، ثم نفحص ZIP الذي ينتجه <bdi dir="ltr"><code>git archive</code></bdi> محليًا دون استخراج. بعدها ننشئ حزمتين تدريبيتين صغيرتين مستقلتين في الذاكرة: واحدة تحتوي نفس الأصل، والأخرى نفس الحجم ببايتات مختلفة. هل يكفي الحجم أو نجاح CRC؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>handoff_lfs_pointer_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python3 handoff_lfs_pointer_lab.py</code></bdi> في مجلد تدريب مستقل (Python 3.11+ وGit 2.32+ و<strong>Git LFS مثبت محليًا</strong>؛ جُرّب Git LFS 3.6.1). افحص التوفر بـ <bdi dir="ltr"><code>git lfs version</code></bdi>. هذا مثال اختياري إضافي للنسخ؛ إذا لم توجد الأداة سجّل «لم يُنفّذ». يكتب الإعدادات المحلية فقط داخل مستودع مؤقت بقالب فارغ، بلا remote أو fetch أو دفع. لا تستخدم أوامر الإعداد في مشروعك من هذا المثال أو تنقل إعداد بروتوكول التدريب إلى Git العام.</p>
    <p class="mt-2 text-sm leading-7">إذا عُطلت تأكيدات Python بخيار <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف قبل إنشاء المستودع. رسالة Checks not run تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Git LFS · handoff_lfs_pointer_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مؤشر Git LFS">نسخ الكود</button></div>
      <pre class="code-content"><code># Standalone synthetic Git LFS exercise. No remote, fetch or upload.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import hashlib
import os
import subprocess
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

payload = bytes(range(128))
oid = hashlib.sha256(payload).hexdigest()
asset = "assets/preview.bin"

with TemporaryDirectory(prefix="lfs-handoff-training-") as folder:
    root = Path(folder)
    repo, home, empty = (root / name for name in ("repo", "home", "empty"))
    for directory in (repo, home, empty):
        directory.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": str(home),
        "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull,
        "GIT_ALLOW_PROTOCOL": "file", "GIT_LFS_SKIP_SMUDGE": "1",
        "LC_ALL": "C",
    }

    def run(*args, check=True):
        return subprocess.run(["git", *args], cwd=repo, env=env,
                              capture_output=True, check=check, timeout=20)

    def git(*args):
        return run(*args).stdout.decode("utf-8").strip()

    git("lfs", "version")
    git("init", "--initial-branch=training", "--template=" + str(empty))
    git("config", "--local", "user.name", "Training Learner")
    git("config", "--local", "user.email", "learner@example.invalid")
    git("lfs", "install", "--local", "--skip-smudge")
    git("lfs", "track", "*.bin")
    (repo / "assets").mkdir()
    (repo / asset).write_bytes(payload)
    git("add", "--", ".gitattributes", asset)
    git("commit", "-m", "Synthetic asset")
    revision = git("rev-parse", "HEAD")

    pointer = run("show", revision + ":" + asset).stdout
    expected_pointer = (
        "version https://git-lfs.github.com/spec/v1\\n"
        "oid sha256:" + oid + "\\nsize " + str(len(payload)) + "\\n"
    ).encode("ascii")
    assert pointer == expected_pointer and pointer != payload
    assert (repo / asset).read_bytes() == payload
    print("tracked blob: LFS pointer; working file: reviewed asset bytes")

    archived = run("archive", "--format=zip", revision).stdout
    with ZipFile(BytesIO(archived)) as bundle:
        assert bundle.testzip() is None
        assert bundle.namelist().count(asset) == 1
        archived_member = bundle.read(asset)
    assert archived_member == pointer
    assert hashlib.sha256(archived_member).hexdigest() != oid
    print("Git archive: file exists, CRC ok, pointer only")

    # Build independent tiny fixture bundles in memory, never extract.
    def compare(body):
        buffer = BytesIO()
        with ZipFile(buffer, "w") as bundle:
            bundle.writestr(asset, body)
        with ZipFile(BytesIO(buffer.getvalue())) as bundle:
            assert bundle.testzip() is None
            member = bundle.read(asset)
        return len(member) == len(payload), hashlib.sha256(member).hexdigest() == oid

    correct = compare((repo / asset).read_bytes())
    wrong_equal_size = compare(bytes(reversed(payload)))
    assert correct == (True, True)
    assert wrong_equal_size == (True, False)
    print("explicit payload bundle: size match, digest match")
    print("different equal-size bundle: size match, digest mismatch")
    assert git("rev-parse", "HEAD") == revision
    assert git("status", "--porcelain") == ""
    assert git("remote") == ""
    print("local fixtures only; LFS remote, rendering and deployment NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف ما تحتويه الحزمة فعليًا</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>قراءة blob من commit تعيد مؤشر LFS الفعلي، مع oid SHA-256 وحجم الأصل مطابقين للبايتات الاصطناعية. الملف العامل يحتوي بايتات الأصل لا المؤشر.</li>
        <li>ZIP من git archive المحلي فيه اسم الأصل مرة واحدة وCRC ناجح، لكن المدخل يحتوي المؤشر فقط؛ بصمته ليست بصمة الأصل. لا تعمم هذه النتيجة على كل آلية توليد حزم على GitHub أو مزود آخر؛ افحص الملف المسلم نفسه.</li>
        <li>حزمة الذاكرة الصريحة بالأصل تعيد حجمًا وبصمة مطابقين. الحزمة التي فيها بايتات معكوسة تعطي الحجم نفسه وبصمة مختلفة. مرجع البصمة هنا محسوب من الأصل الاصطناعي المستقل قبل بناء الحزم، لا من ملف داخل الحزمة الخاطئة. بقي HEAD والحالة نظيفين ولا remote.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> عند تسليم ملفات LFS أو موارد تعتمد تحميلًا منفصلًا، حدّد مصدر الأصل المسموح، وتحقق من المدخل النهائي وحجمه وبصمته مقابل مرجع مستقل. راجع <a href="#handoff-independent-digest-proof" class="underline">مختبر بصمة التقرير المستقلة</a>؛ سجل المفقود وخطوة الاسترجاع بدل ادعاء نجاح التسليم. تحقق من تشغيل الملف الفعلي في بيئة المراجع إن كان مطلوبًا. المثال لا يختبر خادم LFS أو صلاحيات أو تنزيل أو عرض صورة أو تشغيل نموذج أو نشر.</p>
    <!-- reader-example-return:handoff-lfs-pointer-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-submodule-proof">
    <h4 id="handoff-submodule-proof" class="text-lg font-black">مختبر التسليم: الكود في commit فرعي، ليش الملف غايب من النسخة؟</h4>
    <p class="mt-2 leading-7">بعض المشاريع تستخدم Git Submodule لمستودع مستقل. المستودع الرئيسي لا يخزّن كل ملفات الفرعي في شجرته؛ يسجل مرجع gitlink إلى commit معين، ومعه ملف .gitmodules يصف موقع المستودع. لذلك قد يطابق clone الرئيسي المعرّف المطلوب ويظل دليل فرعي مفقودًا إلى أن يُسترجع المستودع المطلوب وcommit المحدد. كذلك ZIP الناتج عن git archive للمستودع الرئيسي لا يجمع تلقائيًا ملفات مستودعه الفرعي.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>handoff_submodule_lab.py</code></bdi> وشغّل <code dir="ltr">python handoff_submodule_lab.py</code> بـ Python 3.11+ وGit 2.32+ على Linux/macOS/WSL، دون <code dir="ltr">-O</code>. ينشئ مستودعين مؤقتين وclone منفصلًا. نسمح ببروتوكول file داخل بيئة السكربت فقط لمستودعات التدريب التي أنشأناها، ولا نقرأ إعدادات Git الشخصية أو نستخدم عنوانًا خارجيًا. لا تنقل هذا الإعداد إلى Git العام، ولا تسترجع مستودعًا فرعيًا مجهول المصدر. الملف النصي التدريبي ليس كود مشروعك. لا تستخدم تحسين Python الذي يعطّل فحوص assert، سواء عبر -O أو متغير PYTHONOPTIMIZE. إذا كان مفعّلًا، يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python / Git · handoff_submodule_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المستودع الفرعي">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import os
import subprocess
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile

with TemporaryDirectory(prefix="handoff-submodule-") as folder:
    root = Path(folder)
    template = root / "empty-template"
    template.mkdir()
    env = {
        "PATH": os.environ["PATH"], "HOME": folder,
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": str(root / "empty-gitconfig"),
        "GIT_TEMPLATE_DIR": str(template),
        "GIT_ALLOW_PROTOCOL": "file",  # only our two temporary repos
        "GIT_TERMINAL_PROMPT": "0", "LC_ALL": "C",
    }

    def git_bytes(repo, *args):
        return subprocess.run(
            ["git", "-C", str(repo), *args], env=env,
            capture_output=True, check=True, timeout=15,
        ).stdout

    def git(repo, *args):
        return git_bytes(repo, *args).decode("utf-8").strip()

    def init(repo):
        repo.mkdir()
        git(repo, "init", "--quiet", "-b", "lab")
        git(repo, "config", "user.name", "Training")
        git(repo, "config", "user.email", "training@example.invalid")

    def commit(repo, message, *paths):
        git(repo, "add", "--", *paths)
        git(repo, "commit", "--quiet", "-m", message)
        return git(repo, "rev-parse", "HEAD")

    child, parent, review = (root / n for n in ("assets", "project", "review"))
    init(child)
    init(parent)
    guide = "GUIDE.md"
    path = "assets/examples"
    body_a = b"# Training A"
    body_b = b"# Training B"
    (child / guide).write_bytes(body_a)
    a = commit(child, "Assets A", guide)

    (parent / "README.md").write_text("[Guide](assets/examples/GUIDE.md)")
    git(parent, "submodule", "add", "--name", "training-assets", "--", str(child), path)
    pinned = commit(parent, "Record assets A", "README.md", ".gitmodules", path)
    expected_entry = "160000 commit " + a + chr(9) + path
    assert git(parent, "ls-tree", pinned, "--", path) == expected_entry
    print("parent:", pinned)
    print("recorded child A:", a, "mode=160000")

    (child / guide).write_bytes(body_b)
    b = commit(child, "Assets B", guide)
    assert b != a
    print("available child B:", b)

    git(root, "clone", "--quiet", "--no-hardlinks", "--no-recurse-submodules",
        str(parent), str(review))
    nested = review / path / guide
    assert git(review, "rev-parse", "HEAD") == pinned
    assert not nested.exists()
    assert git(review, "ls-tree", "HEAD", "--", path) == expected_entry
    print("plain clone: parent pinned; guide missing")

    def archive_names(repo):
        blob = git_bytes(repo, "archive", "--format=zip", pinned)
        with ZipFile(BytesIO(blob)) as archive:
            return archive.namelist()

    names = archive_names(review)
    assert "README.md" in names and ".gitmodules" in names
    assert path + "/" + guide not in names
    print("parent ZIP: README and .gitmodules present; guide missing")

    # Verify the fixture URL before using the explicit local checkout.
    url = git(review, "config", "-f", ".gitmodules", "--get",
              "submodule.training-assets.url")
    assert url == str(child)
    git(review, "submodule", "update", "--init", "--checkout", "--", path)
    assert git(review / path, "rev-parse", "HEAD") == a
    assert nested.read_bytes() == body_a
    assert (child / guide).read_bytes() == body_b
    assert git(review, "rev-parse", "HEAD") == pinned
    print("initialized child: recorded A, not latest B; guide present")
    assert archive_names(review) == names
    print("parent ZIP after initialization: guide still missing")
    print("Local Git fixtures only; remote access and project run NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">ما الذي استلمه المراجع في كل طريقة؟</summary>
      <ol class="list-decimal ps-5 space-y-2">
        <li>في commit الرئيسي نجد مدخل <bdi dir="ltr">160000 commit</bdi> يشير إلى A، ثم يضيف المستودع الفرعي B دون تحديث المؤشر في المستودع الرئيسي.</li>
        <li>clone عادي دون استرجاع الفرعي: يطابق commit الرئيسي، لكن GUIDE.md غير موجود. ZIP الرئيسي يحتوي README و.gitmodules دون GUIDE.md.</li>
        <li>بعد التحقق من عنوان المصدر المحلي التدريبي، نسترجع الفرعي باستخدام checkout للمعرّف المثبّت. الملف الآن محتواه A لا B، ومعرّف الرئيسي لم يتغير.</li>
        <li>حتى بعد وجود GUIDE.md في مجلد العمل، ZIP جديد لنفس commit الرئيسي ما زال لا يحتويه؛ git archive يعتمد على شجرة commit الرئيسي.</li>
      </ol>
      <p class="mt-2">سجّل معرفات commits الفعلية التي ظهرت، وما كان موجودًا أو غائبًا ومحتوى المرجع التدريبي. لا تستبدل الحالة بآخر نسخة للفرعي دون قرار؛ أحدث B ليست النسخة المتفق عليها A.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/HANDOFF.md</code></bdi> إذا كان مشروعك يستعمل مستودعات فرعية، سجّل مساراتها ومصادرها ومعرّفاتها المثبتة وصلاحية المراجع للوصول إليها. إذا كان المقصود حزمة ZIP مستقلة، حدد طريقة تجميع المصادر المسموح توزيعها وتحقق من الملفات في الحزمة نفسها؛ لا تفرض إنشاء submodule لمشروع بسيط. إذا تعذر الوصول فالحالة Not Run مع سبب، لا تطلب تجاوز إذن المستودع الفرعي. هذا مثال Git محلي ولم يفحص صلاحيات GitHub أو توافر أي مصدر بعيد أو بناء التطبيق. <a href="https://git-scm.com/docs/gitsubmodules" class="underline">مرجع Git للمستودعات الفرعية والـ gitlink</a> · <a href="https://git-scm.com/docs/git-submodule" class="underline">معنى checkout للمعرّف المثبّت</a> · <a href="#handoff-archive-attribute-proof" class="inline-flex min-h-[44px] items-center underline">راجع الفرق مع الملفات المستثناة من الأرشيف</a>.</p>
    <!-- reader-example-return:handoff-submodule-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="handoff-executable-mode-proof">
    <h4 id="handoff-executable-mode-proof" class="text-lg font-black">مختبر التسليم: الملف نفسه، ليش أمر التشغيل المباشر ما اشتغل؟</h4>
    <p class="mt-2 leading-7">في دليل التسليم افترضنا أن المراجع يشغّل ملفًا تدريبيًا ثابتًا باسم <bdi dir="ltr"><code>verify.sh</code></bdi> مباشرةً على Linux. النسختان A وB فيهما البايتات نفسها، لكن Git يسجّل وضع الملف ضمن الشجرة. في A الوضع <bdi dir="ltr">100644</bdi> وفي B <bdi dir="ltr">100755</bdi>. تطابق blob وحده لا يعني تطابق الشجرة أو صلاحية التشغيل الفعلية.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>تشغيل عبر المفسّر</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>sh verify.sh</code></bdi> يقرأ الملف بالمفسر. في العينة ينجح حتى لو لم يحمل الملف علامة التنفيذ.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>تشغيل مباشر</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>./verify.sh</code></bdi> يحتاج نظام ملفات يسمح بالتنفيذ ووضعًا مناسبًا ومفسرًا متاحًا. افحص الأمر المكتوب في README نفسه، مش أمرًا بديلًا فقط. حتى مع 100755، نهاية سطر CRLF في shebang قد تغيّر مسار المفسّر الذي يطلبه Linux.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>handoff_exec_mode_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python handoff_exec_mode_lab.py</code></bdi> (Python 3.11+ وGit 2.32+ على Linux أو WSL بمجلد تدريب يسمح بتغيير وضع الملف والتنفيذ). ننشئ مستودعًا مؤقتًا وسكربتًا اصطناعيًا يطبع training-only فقط، ولا نشغّل ملف مشروع أو محتوى خارجيًا. نفحص مدخل TAR في الذاكرة دون استخراج، ولا نغيّر إعدادات Git العامة. إذا لم تسمح البيئة بتجربة الوضع أو التنفيذ، سجّل السبب والنتيجة غير المكتملة بدل تغيير الصلاحيات العامة أو تشغيل sudo.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا عطّلت فحوص assert باستخدام <bdi dir="ltr">-O</bdi> أو <bdi dir="ltr">PYTHONOPTIMIZE</bdi> يتوقف الكود قبل إنشاء المستودع ويطبع أن الفحوص لم تُنفّذ (Checks not run).</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · handoff_exec_mode_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر وضع ملف التسليم">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import io
import os
import subprocess
import sys
import tarfile
from pathlib import Path
from tempfile import TemporaryDirectory

if os.name != "posix" or not sys.platform.startswith("linux"):
    raise SystemExit("Not run: use a Linux training filesystem.")

with TemporaryDirectory(prefix="handoff-mode-") as folder:
    root = Path(folder)
    repo = root / "repo"
    template = root / "empty-template"
    repo.mkdir()
    template.mkdir()
    env = {
        "PATH": os.environ["PATH"],
        "HOME": folder,
        "XDG_CONFIG_HOME": folder,
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": str(root / "empty-config"),
        "GIT_ATTR_NOSYSTEM": "1",
        "LC_ALL": "C",
    }
    def git(*args):
        return subprocess.run(["git","-C",str(repo),*args], env=env,
            capture_output=True,check=True,timeout=10).stdout

    name = "verify.sh"
    script = b"#!/bin/sh\\nprintf 'training-only\\\\n'\\n"
    path = repo / name
    git("init","--quiet","-b","lab","--template",str(template))
    git("config","user.name","Training")
    git("config","user.email","training@example.invalid")
    git("config","core.autocrlf","false")
    git("config","core.filemode","true")
    path.write_bytes(script)
    path.chmod(0o644)
    git("add","--",name)
    git("commit","--quiet","-m","Training without execution bit")
    a = git("rev-parse","HEAD").decode().strip()

    path.chmod(0o755)
    git("add","--",name)
    git("commit","--quiet","-m","Training execution bit only")
    b = git("rev-parse","HEAD").decode().strip()
    assert git("rev-parse",a+":"+name) == git("rev-parse",b+":"+name)
    assert git("rev-parse",a+"^{tree}") != git("rev-parse",b+"^{tree}")
    assert git("ls-tree",a,name).startswith(b"100644 blob ")
    assert git("ls-tree",b,name).startswith(b"100755 blob ")
    assert b"mode change 100644 =&gt; 100755" in git("diff","--summary",a,b)
    print("same blob; distinct trees: 100644 -&gt; 100755")

    def archived(commit):
        with tarfile.open(fileobj=io.BytesIO(git("archive","--format=tar",commit)),mode="r:") as tar:
            item = tar.getmember(name)
            assert item.isfile()
            return tar.extractfile(item).read(), bool(item.mode &amp; 0o111)

    assert archived(a) == (script,False)
    assert archived(b) == (script,True)
    print("TAR A/B: same bytes; executable flag false/true (no extraction)")

    def run(args):
        return subprocess.run(args,cwd=repo,env=env,capture_output=True,
            check=False,timeout=5)

    git("checkout","--quiet","--detach",a)
    assert path.read_bytes() == script and not path.stat().st_mode &amp; 0o111
    via_shell = run(["/bin/sh",str(path)])
    assert (via_shell.returncode,via_shell.stdout) == (0,b"training-only\\n")
    try:
        run([str(path)])
    except PermissionError:
        print("A: sh succeeds; direct invocation denied")
    else:
        raise AssertionError("A unexpectedly started directly")

    git("checkout","--quiet","--detach",b)
    assert path.read_bytes() == script and path.stat().st_mode &amp; 0o111
    direct = run([str(path)])
    assert (direct.returncode,direct.stdout) == (0,b"training-only\\n")
    print("B: direct invocation succeeds")

    # C: preserve the executable bit; change only the first line ending.
    # Never invoke any existing interpreter with the unexpected CR suffix.
    if Path("/bin/sh\\r").exists():
        raise SystemExit("Not run: unexpected interpreter path exists.")
    crlf = script.replace(b"#!/bin/sh\\n", b"#!/bin/sh\\r\\n", 1)
    assert crlf != script and crlf.splitlines()[1:] == script.splitlines()[1:]
    path.write_bytes(crlf)
    path.chmod(0o755)
    git("add","--",name)
    git("commit","--quiet","-m","Training CRLF shebang")
    c = git("rev-parse","HEAD").decode().strip()
    assert git("ls-tree",c,name).startswith(b"100755 blob ")
    assert git("rev-parse",b+":"+name) != git("rev-parse",c+":"+name)
    assert archived(c) == (crlf,True)
    git("checkout","--quiet","--detach",b)
    git("checkout","--quiet","--detach",c)
    assert path.is_file() and path.read_bytes() == crlf
    assert path.stat().st_mode &amp; 0o111
    via_shell = run(["/bin/sh",str(path)])
    assert (via_shell.returncode,via_shell.stdout) == (0,b"training-only\\n")
    try:
        run(["./verify.sh"])
    except FileNotFoundError:
        print("C: file exists and is executable; sh succeeds; direct interpreter lookup fails")
    else:
        raise AssertionError("C unexpectedly started directly")
    git("checkout","--quiet","--detach",b)
    corrected = run(["./verify.sh"])
    assert (corrected.returncode,corrected.stdout) == (0,b"training-only\\n")
    assert path.read_bytes() == script and path.stat().st_mode &amp; 0o111
    print("B reread: LF shebang and direct invocation succeed")
    print("Temporary Git and fixed shell fixture only; project and remote NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الشجرة والأرشيف والتشغيل</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>نفس blob، لكن شجرتا A وB مختلفتان؛ <bdi dir="ltr">git diff --summary</bdi> يكشف تغيّر وضع الملف 100644 إلى 100755.</li>
        <li>في TAR البايتات متطابقة، لكن علامة التنفيذ غائبة في A وموجودة في B. فحصنا مدخل الأرشيف دون استخراج؛ لا نفترض أن كل أداة فك تتعامل مع الوضع بالطريقة نفسها.</li>
        <li>في checkout التدريبي A ينجح أمر sh وتُرفض محاولة التنفيذ المباشر. في B ينجح الأمر المباشر على نفس البيئة. في C ظل وضع 100755 لكن تغيّر blob عندما أضفنا CR فقط إلى نهاية سطر shebang؛ هنا الملف موجود، وأمر sh ينجح، بينما التنفيذ المباشر يرجع خطأ عدم العثور على المفسّر. الرجوع إلى B في المستودع التدريبي يعيد LF ويعيد نجاح الأمر المباشر. لا يدل ذلك على أن تشغيل مشروع المستلم نجح.</li>
      </ul>
      <p class="mt-2 leading-7">إذا أهملت مقارنة وضع الملف ستقول بالخطأ إن النسختين متطابقتان وظيفيًا. ولو عدّلت الوضع أو نهاية السطر محليًا ولم تسجّل التصحيح في النسخة المسلّمة، قد يعود العطل في checkout جديد. خطأ عدم العثور على الملف في أمر التشغيل المباشر لا يعني دائمًا أن verify.sh غائب؛ افحص سطر المفسّر والبايتات ونوع نظام التشغيل قبل أي تعديل. لا تمنح صلاحيات عشوائية؛ راجع ما يتطلبه عقد التشغيل وحصر التغيير في الملف المصرح به.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/HANDOFF.md</code></bdi> سجّل معرف النسخة وطريقة الاستلام وبيئة المستلم وأمر التشغيل الفعلي ووضع الملف والنتيجة. لا تدخل بيانات سرية، ولا تدّع اختبار استخراج أو بيئة Windows أو نشر أو مشروع فعلي. <a href="#handoff-archive-attribute-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع اختلاف محتوى أرشيف التسليم</a>. مثال للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:handoff-executable-mode-proof -->
  </section>

  <section id="handoff-three-deliverables" aria-labelledby="handoff-three-deliverables-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="handoff-three-deliverables-title" class="text-lg font-black">استلم الكود، بس هل استلم الموقع والنشر؟</h3>
    <p class="mt-2 text-sm leading-7">مثال افتراضي: فريق جديد يستلم نسخة BorrowHub وصفحة عرض مبنية بـ GitHub Pages. فتح رابط المستودع القديم لا يثبت أن رابط الصفحة ما زال يعمل. <a href="https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository" class="font-bold underline" target="_blank" rel="noopener noreferrer">توثيق GitHub لنقل المستودعات</a> يفرّق بين تحويل روابط المستودع وعدم تحويل روابط Pages المرتبطة به. سجّل كل نتيجة لحالها:</p>
    <div class="mt-3 grid gap-3 lg:grid-cols-3">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h4 class="font-bold">١. استلام الكود</h4>
        <p class="mt-1 text-sm leading-7"><strong>تحقّق في المثال:</strong> المستلم أخذ نسخة من المستودع وتأكد إن معرّف الـ commit مطابق للنسخة المتفق عليها. هذا دليل وصول للكود، مش دليل تشغيل للموقع.</p>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h4 class="font-bold">٢. استلام رابط الموقع</h4>
        <p class="mt-1 text-sm leading-7"><strong>الرابط القديم لم يفتح في المثال:</strong> الرابط الجديد يُفحَص من جهاز المستلم وبنفس شروط الزوّار أو الحساب التجريبي. سجّل الرابط الذي فتح فعلًا وتاريخ الفحص، ولا تعتبر صفحة خطأ موقعًا مُسلّمًا.</p>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h4 class="font-bold">٣. استلام مسؤولية النشر التالي</h4>
        <p class="mt-1 text-sm leading-7"><strong>لم يُفحص في المثال:</strong> الشخص المكلّف بالنشر يجرّب إصدارًا في بيئة اختبار بإذن مسبق من حسابه، ويسجّل الإصدار والنتيجة. فتح الموقع أو استنساخ الكود لا يثبت أن عنده صلاحية النشر.</p>
      </div>
    </div>
    <p class="mt-3 text-sm leading-7">قبل التسليم اتّفق شو ضمن الشغل: الكود فقط، رابط موقع شغّال، أو مسؤولية تحديثه. اكتب ما هو خارج النطاق بدل اعتباره فحصًا ناجحًا، ولا تشارك كلمات مرور أو مفاتيح لإثبات الاستلام.</p>
  </section>

  <p class="my-4 leading-7"><a href="/templates#starter-handoff" class="font-bold underline">افتح مسودة تسليم المشروع (docs/HANDOFF.md)</a> عند الاتصال. انقل لها دليل فحص النسخة النظيفة واكتب «لم يُفحص» أمام أي خطوة ما جرّبتها.</p>

  <section id="handoff-course-or-project" aria-labelledby="handoff-course-or-project-title" class="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
    <h3 id="handoff-course-or-project-title" class="text-lg font-black">بدك تشارك مرجعًا ولا تسلّم مشروعك؟</h3>
    <p class="mt-2 text-sm leading-7">إذا زميلك يحتاج مواد التدريب، افتح <a href="/dashboard" class="underline">لوحة تعلّمي</a> عند الاتصال واختر «تنزيل مواد المسار فقط». هذه الحزمة ما فيها سجلّك أو تخصيصاتك، ولا تحتوي ملفات مشروعك.</p>
    <p class="mt-1 text-sm leading-7">أما إذا هو يستلم مشروعك، أرسل فهرس النسخة والملفات أو الروابط المطلوبة بعد مراجعتها. حزمة المقرر ليست دليلًا على عمل مشروعك، وحزمة سجلاتك الشخصية ليست ضرورية لتسليمه.</p>
  </section>

  <div class="callout warning my-6"><div class="callout-header"><span class="callout-icon">🔐</span><span>قبل مشاركة المستودع</span></div><ul class="list-disc list-inside space-y-2 leading-7 pr-4"><li>افحص الملفات وسجل Git بحثًا عن أسرار أو بيانات حقيقية، وألغِ أي مفتاح نُشر سابقًا.</li><li>لا تعتبر المستودع الخاص بديلًا عن حماية الأسرار أو منح أقل الصلاحيات.</li><li>تأكد أن روابط README لا تشير إلى ملفات محلية أو وجهات لا يستطيع المراجع الوصول إليها.</li><li>حدد مالك المشروع والحسابات والخدمات ومن يتسلم مسؤولية التحديث.</li></ul></div>
  <div class="code-container my-6" dir="ltr"><div class="code-header"><span class="code-lang">Markdown · فهرس تسليم مقترح</span><button class="copy-btn" type="button" aria-label="نسخ فهرس التسليم">نسخ الفهرس</button></div><pre class="code-content"><code># Handoff
- [ ] README: problem, scope, setup, run, and verified links
- [ ] Approved docs/PRD.md and docs/SRS.md
- [ ] Existing diagrams, API contracts, and design references
- [ ] User guide and safe demo data instructions
- [ ] Environment variable names only; no secret values
- [ ] Link the existing test report (e.g. docs/TEST_RESULTS.md) with the tested commit and Passed / Failed / Not Run
- [ ] docs/OPERATIONS_RUNBOOK.md and restore evidence, if available
- [ ] Known limitations, owners, and next steps</code></pre></div>
  <p class="text-sm leading-7">استخدم <a href="/templates" class="underline">الملفات والقوالب</a> و<a href="/prompts" class="underline">مكتبة البرومبتات</a> كمراجع عامة. تحقق من الملفات والروابط في مستودعك؛ هذه الصفحات لا تثبت وجود مخرجات مشروعك.</p>
</section>`;

const demoDayHtml = `
<section id="topic-57-demo-day" class="topic-section">
  <div class="step-badge-group"><span class="stage-tag">الموضوع 57 · عرض المشروع</span><span class="step-pill">قصة واضحة وتجربة قابلة للتكرار</span></div>
  <div class="step-header"><div class="step-title-wrap"><h2 class="step-title">Demo Day: اعرض الفكرة والقرارات والقيود</h2><div class="step-subtitle">قدّم تجربة حية مع خطة احتياطية تصف حالة المنتج كما هي</div></div></div>
  <div class="callout tip my-6"><div class="callout-header"><span class="callout-icon">🎤</span><span>اعرض ما يستطيع المشروع فعله الآن</span></div><p class="leading-7">ابدأ بالمشكلة والمستخدم، ثم نفّذ رحلة واحدة مترابطة ببيانات آمنة. اشرح قرارًا تقنيًا مهمًا وسبب اختياره، واذكر قيدًا حقيقيًا وخطوة تالية. إن لم يكن هناك نشر حي، قل إن العرض محلي أو إنه نموذج أولي؛ لا تسمّه منتجًا منشورًا.</p></div>
  <div class="content-block"><h3 class="text-xl font-black mb-3">1. حضّر مسار العرض</h3><ol class="list-decimal list-inside space-y-2 leading-8 pr-4"><li>اكتب افتتاحية تصف المشكلة والفئة المستفيدة دون ادعاء بحث لم تُجره.</li><li>اختر بيانات تجريبية غير حساسة، وجهّز حالة بداية وخطوات العودة إليها.</li><li>اعرض رحلة أساسية: المدخل وفعل المستخدم ونتيجة النظام؛ اشرح حالة خطأ إذا كانت مهمة.</li><li>اشرح قرارًا من المعمارية أو التصميم واربطه بوثيقة موجودة.</li><li>اختم بما يعمل وما بقي. افصل نتيجة الاختبارات عن ملاحظاتك الشخصية.</li></ol></div>
  <div class="content-block mt-8"><h3 class="text-xl font-black mb-3">2. سمّ الخطة الاحتياطية بوضوح</h3><p class="leading-8">افحص الرابط والاتصال والبيانات قبل العرض. إذا تعذر الاتصال، استخدم لقطة أو تسجيلًا من النسخة نفسها وقل إنه بديل مسجل وليس تفاعلًا مباشرًا. إذا لم يتوفر رابط، اعرض تشغيلًا محليًا فقط إذا اختبرته واذكر ذلك. لا تعرض واجهة ثابتة كأنها تعمل مع خادم فعلي.</p><ul class="list-disc list-inside space-y-2 leading-8 pr-4"><li>سجّل وقت آخر فحص للرابط والنسخة المستخدمة.</li><li>احتفظ بمسار بديل لا يحتاج أسرارًا أو بيانات خاصة.</li><li>إذا فشل السيناريو، انتقل للخطة الموثقة بدل اختراع نتيجة لحظية.</li><li>اترك وقتًا للأسئلة عن القرار والقيود والمساهمة الفعلية.</li></ul></div>
  <section id="demo-fallback-version" aria-labelledby="demo-fallback-version-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="demo-fallback-version-title" class="text-lg font-black">مثال: العرض الحي تعطل، والتسجيل من نسخة أقدم</h3>
    <p class="mt-2 text-sm leading-7">في مثال BorrowHub افتراضي، سجّلت شاشة إعارة على النسخة <bdi dir="ltr">v1</bdi> ببيانات تمثيلية. اليوم بدك تعرض <bdi dir="ltr">v2</bdi>، لكن الرابط ما فتح، وما عندك تسجيل من النسخة الجديدة.</p>
    <div class="mt-3 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">شو ممكن تعرض؟</h4><p class="mt-1 text-sm leading-7">إذا التسجيل مناسب لشرح الفكرة، ابدأ بـ«هذا تسجيل سابق من v1 ببيانات تمثيلية». وضّح أي فرق يهم الجمهور بدل إخفائه.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><h4 class="font-bold">شو ما بيثبته التسجيل؟</h4><p class="mt-1 text-sm leading-7">التسجيل لا يثبت أن v2 يعمل، أو أن الربط الحقيقي بالخادم نجح. حدّد خطوة تحقق تالية على النسخة الجديدة بدل ادعاء نتيجة.</p></div>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">لو الشرط في العرض هو إثبات الربط الحقيقي؟</summary>
      <p class="text-sm leading-7">لا تستخدم التسجيل لإثبات الشرط. اعرض دليلًا واضحًا من النسخة المطلوبة إن كان متاحًا، أو قل «الربط في v2 لم يُعرض اليوم» واذكر الفحص اللي بدك تعيده. لا تقل إن الفحص نجح أو فشل إذا لم يُنفّذ.</p>
    </details>
    <p class="mt-2 text-sm leading-7">اكتب النسخة ومصدر البيانات في <code dir="ltr">docs/DEMO_CHECKLIST.md</code>، واربط الدليل المتاح في <a href="/templates#starter-handoff" class="underline">مسودة تسليم المشروع</a> عند الاتصال.</p>
    <p class="mt-2 text-sm leading-7">لو عرضك ثلاث دقائق، <a href="${DEMO_CASE_STUDY_PATH}" class="font-bold underline">افتح مسودة عرض الثلاث دقائق</a> عند الاتصال. جهّز الرحلة والبديل مسبقًا، وبعد العرض سجّل هل كانت التجربة حيّة أو مسجّلة أو لم تُعرض. لا تغيّر حالة العرض من مجرّد وجود خطة.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="demo-repeatable-fixture-proof">
    <h4 id="demo-repeatable-fixture-proof" class="text-lg font-black">مختبر Demo Day: ما تعيد العرض على بقايا المحاولة الأولى</h4>
    <p class="mt-2 leading-7">في نموذج استعارة افتراضي، يبدأ العرض بكاميرا تدريب واحدة متاحة. ينفّذ الطالب طلبًا فيُصبح التوفر صفرًا. لو حاول إعادة نفس العرض مباشرة، قد يُرفض الطلب لأن حالة البداية تغيّرت؛ هذا لا يعني أن ميزة الاستعارة تعطلت. نحتاج بداية معروفة ومعرّفًا مختلفًا لكل محاولة، وليس إعادة استخدام النتيجة المعروضة من المرة السابقة.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> شو نتيجة الطلب الأول، والطلب الثاني من غير إعادة تجهيز، والطلب بعد تجهيز بداية مستقلة؟</p>
    <p class="mt-2 leading-7">احفظ المقطع في ملف جديد <bdi dir="ltr"><code>demo_rehearsal_lab.html</code></bdi> وافتحه محليًا بمتصفح مع JavaScript. لا توجد طلبات HTTP أو قاعدة أو تخزين دائم. زر «جهّز محاولة عرض جديدة» ينشئ كائن بيانات تدريبيًا فارغًا في الذاكرة فقط، ولا يحذف شيئًا من منتج حقيقي. سجل المحاولات يبقى ظاهرًا داخل الصفحة خلال التدريب، ويختفي إذا أغلقتها أو حدّثتها.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · demo_rehearsal_lab.html · local simulation</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تكرار العرض">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Demo rehearsal&lt;/title&gt;
  &lt;style&gt;
    body { font: 1rem system-ui; margin: 12px; }
    button { min-height: 44px; min-width: 44px; font: inherit; margin: 4px; }
    button:focus-visible { outline: 3px solid #1d4ed8; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;تدريب محلي ببيانات تمثيلية&lt;/h1&gt;
  &lt;p&gt;كاميرا تدريب واحدة فقط. لا توجد قاعدة بيانات أو حفظ حقيقي.&lt;/p&gt;
  &lt;p id="state" dir="ltr"&gt;&lt;/p&gt;
  &lt;button id="submit" type="button"&gt;نفّذ طلب التدريب&lt;/button&gt;
  &lt;button id="reset" type="button"&gt;جهّز محاولة عرض جديدة&lt;/button&gt;
  &lt;p id="status" role="status" dir="ltr"&gt;&lt;/p&gt;
  &lt;h2&gt;سجل المحاولات في هذه الصفحة&lt;/h2&gt;
  &lt;ol id="history" dir="ltr" aria-label="سجل المحاولات"&gt;&lt;/ol&gt;

  &lt;script&gt;
    let run = 1;
    let attempt = 0;
    const freshFixture = () =&gt; ({ available: 1, records: [] });
    let fixture = freshFixture();

    function report(message) {
      document.querySelector("#state").textContent =
        "Run " + run + " | available=" + fixture.available +
        " | records=" + fixture.records.length;
      document.querySelector("#status").textContent = message;
      const li = document.createElement("li");
      li.textContent = message;
      document.querySelector("#history").append(li);
    }

    document.querySelector("#submit").addEventListener("click", () =&gt; {
      attempt += 1;
      const id = "DEMO-" + run + "-" + attempt;
      if (fixture.available === 0) {
        report(id + ": rejected | no new record");
        return;
      }
      fixture.available -= 1;
      fixture.records.push(id);
      report(id + ": accepted | one training record");
    });

    document.querySelector("#reset").addEventListener("click", () =&gt; {
      run += 1;
      attempt = 0;
      fixture = freshFixture();
      // Preserve earlier observations in the in-page log.
      report("Run " + run + ": ready | fresh training fixture");
    });

    report("Run 1: ready | fresh training fixture");
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">جرّب تسلسل العرض وسجّل النتائج المنفصلة</summary>
      <ol class="mt-2 space-y-2 list-decimal list-inside text-sm leading-7">
        <li>ابدأ في Run 1: المتاح 1 والسجلات 0. نفّذ الطلب؛ نتوقع DEMO-1-1 accepted، والمتاح 0 وسجل تدريبي واحد.</li>
        <li>نفّذ الطلب ثانية دون تجهيز جديد: DEMO-1-2 rejected. بقي المتاح 0 وسجل واحد؛ لا تخلط بين سجل المحاولة الأولى ونتيجة الثانية.</li>
        <li>اضغط تجهيز محاولة عرض جديدة. نتوقع Run 2 والمتاح 1 والسجلات 0، مع بقاء ملاحظات Run 1 في سجل الصفحة.</li>
        <li>نفّذ الطلب في Run 2: DEMO-2-1 accepted وسجل واحد جديد يختلف معرّفه عن الأول.</li>
      </ol>
      <p class="mt-2 leading-7">هاي نتائج متوقعة. سجّل حالة البداية والمعرّف والنتيجة الفعلية لكل تجربة؛ إذا لم تُشغّلها اكتب Not Run. السجل المحلي ليس تقرير QA محفوظًا.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على عرضك:</strong> تأكد قبل كل بروفة من هوية بيئة التدريب، ووجود بيانات البداية المطلوبة فعلًا. جهّز مجموعة بيانات منفصلة أو fixture جديدًا بدل حذف طلبات أو تصفير مخزون مشترك. إذا لم تكن إعادة التجهيز مأمونة، اترك الحالة كما هي واختر رحلة مناسبة أو بديلًا معلنًا. هذه محاكاة واجهة محلية بقواعد تدريبية محدودة، ليست قاعدة BorrowHub أو API أو دليلًا على نجاح رحلة تخزين حقيقية. لا تستخدم معرّفات هذا المختبر كدليل لحفظ مشروعك.</p>
    <!-- reader-example-return:demo-repeatable-fixture-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="demo-browser-state-proof">
    <h4 id="demo-browser-state-proof" class="text-lg font-black">مختبر العرض: فتحت متصفحًا جديدًا، هل بيانات الخادم رجعت للبداية؟</h4>
    <p class="mt-2 leading-7">التجربة السابقة أعادت كائن بيانات في الذاكرة داخل صفحة واحدة. في عرض متصل بخادم، عنا مستويان منفصلان: بيانات المتصفح المحلية، وبيانات الخادم. ممكن نافذة العرض القديمة تحتفظ بعلامة جاهزية من بروفة سابقة، بينما نافذة جديدة لا تملكها. لكن فتح نافذة جديدة لا يمسح الطلب الذي سُجل بالخادم.</p>
    <p class="mt-2 leading-7">استخدم مشروع Node.js 22+ تدريبيًا مستقلًا فيه Playwright وChromium جاهزان (راجع <a href="https://playwright.dev/docs/library" class="underline">تعليمات التثبيت</a>). احفظ <bdi dir="ltr"><code>demo_browser_state_lab.mjs</code></bdi> وشغّل <code dir="ltr">node demo_browser_state_lab.mjs</code>. خيار CHROMIUM_EXECUTABLE لمتصفح اختبار موثوق مثبت. المقطع يبدأ خادم HTTP على loopback ومنفذ تلقائي، بقائمة طلبات اصطناعية في ذاكرة العملية. السياقات جديدة ومعزولة ولا تستخدم ملف متصفحك. علامة ready ليست جلسة مصادقة، والمفتاح other تمثيل لقيمة لا تخص إعادة التجهيز؛ لا نقرأ أي بيانات حقيقية.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript · demo_browser_state_lab.mjs · Node + Playwright</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حالة المتصفح والخادم">نسخ</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { chromium } from "playwright";

const records = [];
let writes = 0;
const server = createServer((req, res) =&gt; {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET" &amp;&amp; req.url === "/") {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end("&lt;h1&gt;Demo training only&lt;/h1&gt;");
  }
  res.setHeader("Content-Type", "application/json");
  if (req.method === "GET" &amp;&amp; req.url === "/records") {
    res.writeHead(200);
    return res.end(JSON.stringify(records));
  }
  if (req.method === "POST" &amp;&amp; req.url === "/record") {
    writes++;
    const id = "DEMO-" + String(writes).padStart(3, "0");
    records.push(id);
    res.writeHead(201);
    return res.end(JSON.stringify({ id }));
  }
  res.writeHead(404).end("{}");
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port;

let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_EXECUTABLE || undefined,
  });
  const a = await browser.newContext({ serviceWorkers: "block" });
  const first = await a.newPage();
  await first.goto(base);

  async function check(label, page, expected) {
    const result = await page.evaluate(async () =&gt; {
      const response = await fetch("/records", { cache: "no-store" });
      if (!response.ok) throw Error("Fixture read failed");
      return [
        localStorage.getItem("demo-lab:ready"),
        await response.json(),
        localStorage.getItem("demo-lab:other"),
      ];
    });
    assert.deepEqual(result, expected, label);
    console.log(label, JSON.stringify(result));
  }

  await check("A initial", first, [null, [], null]);
  const created = await first.evaluate(async () =&gt; {
    localStorage.setItem("demo-lab:ready", "ready");
    localStorage.setItem("demo-lab:other", "keep");
    const response = await fetch("/record", { method: "POST" });
    return [response.status, await response.json()];
  });
  assert.deepEqual(created, [201, { id: "DEMO-001" }]);

  const warm = ["ready", ["DEMO-001"], "keep"];
  await check("A after", first, warm);
  await first.reload();
  await check("A reload", first, warm);
  const tab = await a.newPage();
  await tab.goto(base);
  await check("A new tab", tab, warm);

  const b = await browser.newContext({ serviceWorkers: "block" });
  const fresh = await b.newPage();
  await fresh.goto(base);
  await check("B fresh context", fresh, [null, ["DEMO-001"], null]);

  // Forget just the synthetic training flag, not all origin data.
  await first.evaluate(() =&gt; localStorage.removeItem("demo-lab:ready"));
  await check("A reset flag", first, [null, ["DEMO-001"], "keep"]);
  const independent = await fetch(base + "/records");
  assert.equal(independent.status, 200);
  assert.deepEqual(await independent.json(), ["DEMO-001"]);
  assert.equal(writes, 1);
  console.log("Server readback: DEMO-001; writes=1");
  console.log("Actual Chromium and in-memory HTTP fixture only; no real login or DB");
} finally {
  if (browser) await browser.close();
  await new Promise(resolve =&gt; server.close(resolve));
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">شو الذي تغير، وشو بقي من المحاولة الأولى؟</summary>
      <ul class="list-disc ps-5 space-y-2">
        <li>A أول مرة: العلامتان غائبتان، وقائمة الخادم فارغة. بعد تجهيز العرض وإرسال الطلب يصبح في الخادم DEMO-001.</li>
        <li>إعادة تحميل A أو فتح تبويب آخر في نفس السياق والأصل: العلامتان والطلب ما زالوا موجودين؛ ما أعدنا تنفيذ الطلب.</li>
        <li>B، سياق متصفح مستقل: لا ready ولا other، لكن القراءة من الخادم نفسه ترجع DEMO-001.</li>
        <li>إزالة مفتاح ready فقط من A: other تبقى keep، والطلب يبقى في الخادم. القراءة المستقلة تثبت المعرّف نفسه وعدّاد معالجة POST يساوي 1.</li>
      </ul>
      <p class="mt-2">سجّل نطاق حالة البداية التي فُحصت فعلًا. إعادة تحميل الصفحة ليست تكرارًا مستقلًا، وغياب العلامة المحلية ليس دليلًا على مسح بيانات الخادم. هذه قيم اصطناعية في Chromium وخادم ذاكرة محلي، ليست تخزينًا حقيقيًا أو تجربة وصول بحساب جديد.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DEMO_CHECKLIST.md</code></bdi> قبل البروفة حدد الحساب التدريبي المأذون، حالة المتصفح، وحالة البيانات الآمنة في الخادم بحيث لا تعيد عرض نتائج محفوظة وكأنها جديدة. جهّز بيانات مستقلة لكل محاولة أو استعد fixture معزولة وفق إذن واضح؛ لا تمسح localStorage كاملًا أو قاعدة مشتركة من أجل العرض. لا تستخدم حسابًا حقيقيًا أو تستنتج أن تجربة متصفح جديد اختبرت الدخول أو صلاحيات التطبيق أو قاعدة البيانات. <a href="https://playwright.dev/docs/browser-contexts" class="underline">مرجع عزل سياقات المتصفح</a> · <a href="https://html.spec.whatwg.org/multipage/webstorage.html" class="underline">مرجع Web Storage</a> · <a href="#demo-repeatable-fixture-proof" class="inline-flex min-h-[44px] items-center underline">ارجع لتجهيز محاولة العرض المحلية</a>.</p>
    <!-- reader-example-return:demo-browser-state-proof -->
  </section>


  <div class="overflow-x-auto my-6"><table class="min-w-full text-sm border-collapse"><thead><tr><th class="border p-3 text-right">الجزء</th><th class="border p-3 text-right">ما تقوله</th><th class="border p-3 text-right">الدليل</th></tr></thead><tbody><tr><td class="border p-3">المشكلة</td><td class="border p-3">من يواجهها وما هدف المشروع؟</td><td class="border p-3">PRD أو سياق المشروع</td></tr><tr><td class="border p-3">التجربة</td><td class="border p-3">ما الرحلة التي ستعرضها؟</td><td class="border p-3">رابط أو بيئة محددة وبيانات آمنة</td></tr><tr><td class="border p-3">القرار</td><td class="border p-3">ما المفاضلة التي حسمتها ولماذا؟</td><td class="border p-3">مخطط أو قرار موثق</td></tr><tr><td class="border p-3">القيود</td><td class="border p-3">ما غير المدعوم أو غير المختبر؟</td><td class="border p-3">قائمة فجوات ونتائج فحص</td></tr></tbody></table></div>
  <div class="code-container my-6" dir="ltr"><div class="code-header"><span class="code-lang">Prompt · سيناريو عرض صادق</span><button class="copy-btn" type="button" aria-label="نسخ برومبت إعداد العرض">نسخ البرومبت</button></div><pre class="code-content"><code>Write a [DURATION]-minute Demo Day script for [PROJECT_NAME].
Use only evidence in the README, docs/PRD.md, and actual check results.
Cover the problem and user, one demo journey, one documented decision,
known limitations, and the next step.
Add a fallback if the link or network fails. Label screenshots, recordings,
or local runs as fallbacks; do not present them as a live interaction.
Do not invent impact metrics, users, research results, or test success.</code></pre></div>
  <p class="text-sm leading-7">احفظ النص وقائمة التحقق في <code dir="ltr">docs/DEMO_DAY_SCRIPT.md</code> و<code dir="ltr">docs/DEMO_CHECKLIST.md</code>. راجع <a href="/templates" class="underline">الملفات والقوالب</a> و<a href="/prompts" class="underline">مكتبة البرومبتات</a> للوثائق الموجودة فعلًا.</p>
</section>`;

const portfolioHtml = `
<section id="topic-58-portfolio" class="topic-section">
  <div class="step-badge-group"><span class="stage-tag">الموضوع 58 · Portfolio</span><span class="step-pill">مساهمة ونتائج قابلة للإثبات</span></div>
  <div class="step-header"><div class="step-title-wrap"><h2 class="step-title">Portfolio: وثّق ما أنجزته وما تعلمته</h2><div class="step-subtitle">اعرض دورك والأدلة والقيود دون ادعاءات غير مثبتة</div></div></div>
  <div class="callout warning my-6"><div class="callout-header"><span class="callout-icon">🧾</span><span>اجعل الادعاء بحجم دليله</span></div><p class="leading-7">لا تكتب «حسّنّا الكفاءة» أو «ارتفع رضا المستخدمين» دون خط أساس وقياس موثق. لا تقل إنك بنيت النظام كاملًا إذا شاركك فريق أو ساعدتك أداة. اذكر ما خططته أو كتبته أو راجعته، وما أنجزه الآخرون، وكيف تحققت من النتيجة.</p></div>
  <div class="content-block"><h3 class="text-xl font-black mb-3">1. اعرض حالة مشروع لا قائمة تقنيات</h3><p class="leading-8">ابدأ بالمشكلة والمستخدم والنطاق الحالي. أضف رابطًا حيًا فقط إذا كان متاحًا وفُحص، ولقطات شاشة من النسخة التي تصفها. وضّح إن كانت النسخة منشورة أو محلية أو نموذجًا أوليًا.</p><ul class="list-disc list-inside space-y-2 leading-8 pr-4"><li><strong>مساهمتك:</strong> افصل ما نفذته بنفسك وما شاركت فيه، واذكر مساعدة زملاء أو أدوات AI بوضوح.</li><li><strong>القرارات:</strong> اشرح قرارًا واحدًا ومفاضلته واربطه بمصدر.</li><li><strong>النتائج:</strong> اذكر سلوكًا تحقق أو مخرجًا ملموسًا. للرقم أضف خط الأساس والمصدر والفترة والعينة وطريقة القياس؛ إذا لم تقس الأثر فاكتب ذلك.</li><li><strong>الحدود:</strong> اذكر ما لم يكتمل أو لم يُختبر والخطوة التالية.</li><li><strong>المشاركة:</strong> احذف الأسرار والبيانات الشخصية وتحقق من حق مشاركة المستودع والمواد.</li></ul></div>
  <div class="content-block mt-8"><h3 class="text-xl font-black mb-3">2. فرّق بين النتيجة والدليل</h3><div class="overflow-x-auto my-4"><table class="min-w-full text-sm border-collapse"><thead><tr><th class="border p-3 text-right">الادعاء</th><th class="border p-3 text-right">الدليل المطلوب</th><th class="border p-3 text-right">الصياغة عند غياب الدليل</th></tr></thead><tbody><tr><td class="border p-3">«قللنا زمن المهمة 40٪»</td><td class="border p-3">قياس قبل وبعد، عينة وطريقة</td><td class="border p-3">«نفذت رحلة؛ لم أقس أثرها بعد»</td></tr><tr><td class="border p-3">«تحقق المستخدمون من المنتج»</td><td class="border p-3">اختبار مستخدم موثق</td><td class="border p-3">«راجعت الرحلة ذاتيًا؛ لم أختبرها مع مستخدمين»</td></tr><tr><td class="border p-3">«بنيت المنتج كاملًا»</td><td class="border p-3">سجل يوضح نطاق مساهمتك</td><td class="border p-3">«نفذت [الجزء] وراجعت [الجزء] ضمن فريق»</td></tr></tbody></table></div></div>
  <div class="content-block mt-8" role="region" aria-labelledby="portfolio-benchmark-title">
    <h3 id="portfolio-benchmark-title" class="text-xl font-black mb-3">مثال محلول: قياس تقني لا يثبت أثرًا على المستخدم</h3>
    <p class="leading-8">هذا مثال افتراضي من مشروع إعارة المعدات <bdi dir="ltr">BorrowHub</bdi>، وليس نتيجة قياس حقيقية. لنفترض أنك عدّلت استعلام قائمة المعدات المتاحة. قارِن زمن الاستجابة قبل التعديل وبعده مع ثبات بقية الظروف، وتحقق أن النسختين تُرجعان النتائج الصحيحة نفسها.</p>
    <dl class="grid gap-3 my-5 sm:grid-cols-2">
      <div class="border rounded-xl p-3"><dt class="font-bold">قبل التعديل · خط الأساس</dt><dd class="leading-7">وسيط زمن الاستجابة: <strong>٢٠٠ ملّي ثانية</strong>.</dd></div>
      <div class="border rounded-xl p-3"><dt class="font-bold">بعد التعديل · النسخة المقارنة</dt><dd class="leading-7">وسيط زمن الاستجابة: <strong>١٢٠ ملّي ثانية</strong>.</dd></div>
    </dl>
    <p class="leading-8"><strong>طريقة القياس:</strong> ٣٠ طلبًا متتاليًا لكل نسخة بعد إحماء متطابق، على الجهاز نفسه وببيانات تجريبية وإعدادات واحدة. قِس الزمن من إرسال الطلب إلى اكتمال الاستجابة. الوسيط هو القيمة التي تقع في المنتصف بعد ترتيب الأزمنة؛ إذا كان العدد زوجيًا فخذ متوسط القيمتين الوسطيتين. نسبة الانخفاض هنا <bdi dir="ltr">(200 − 120) ÷ 200 × 100 = 40%</bdi>.</p>
    <p class="leading-8 mt-3"><strong>صياغة تدعمها هذه التجربة:</strong> «خفض التعديل وسيط زمن استجابة قائمة المعدات المتاحة بنسبة ٤٠٪ في اختبار محلي. لم أقس سرعة النظام في الإنتاج أو أثر التعديل على المستخدمين».</p>
    <p class="leading-8 mt-3"><strong>ما تحفظه مع البطاقة:</strong> تاريخ التشغيل ومعرّفا النسختين، وطريقة الاختبار والبيانات التجريبية والنتائج الخام. شارك رابط الدليل فقط إذا كان حقيقيًا ومسموحًا. إذا لم تُجرِ قياسًا، اكتب «عدّلت الاستعلام وتحققت أن النتائج لم تتغير؛ لم أقس أثر التعديل على زمن الاستجابة» إن كنت قد تحققت فعلًا.</p>
  </div>
  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="portfolio-latency-correctness-proof">
    <h4 id="portfolio-latency-correctness-proof" class="text-lg font-black">مختبر Portfolio: الوسيط انخفض، بس الإجابات الصحيحة قلّت</h4>
    <p class="mt-2 leading-7">في المثال السابق اشترطنا تطابق النتائج. خلّينا نكسر الشرط عمدًا ببيانات تدريبية: 30 طلبًا للعنصر EQ-01 قبل التعديل و30 بعده. قبل التعديل كل الردود صحيحة. بعده، 24 رجعت العنصر المطلوب، 3 رجعت 503، و3 رجعت 200 لكن بمعرّف خاطئ EQ-99. لو حسبنا سرعة الردود الصحيحة وحدها، الرقم ممكن يبدو ممتازًا رغم تراجع صحة النتائج.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> هل 27 استجابة بحالة 200 تعني 27 نتيجة صحيحة؟ وإذا الوسيط 200 ثم 120، هل نقدر نكتب تحسين أداء عام بنسبة 40٪ بدون ذكر ما حدث للطلبات الستة؟</p>
    <p class="mt-2 leading-7">انسخ إلى ملف <bdi dir="ltr"><code>portfolio_metric_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python portfolio_metric_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). نحسب على قوائم سجلات اصطناعية، ما في إرسال HTTP أو قياس وقت فعلي. نحفظ جميع المحاولات ونحسب الوسيط على النتائج المطابقة فقط، ونصرّح بحجم العينة الذي استُبعد من هذا الوسيط. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · portfolio_metric_lab.py · synthetic metrics</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حساب أثر الفشل على القياس">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from statistics import median

# Synthetic log rows: request ID, HTTP status, returned item, ms.
# These are training inputs, NOT measured timings.
expected_item = "EQ-01"
baseline_times = [180, 190, 200, 210, 220] * 6
after_times = [100, 110, 120, 120, 130, 140] * 4
before = [(i, 200, expected_item, ms)
          for i, ms in enumerate(baseline_times, 1)]
after = [(i, 200, expected_item, ms)
         for i, ms in enumerate(after_times, 1)]
after += [(i, 503, None, 50) for i in range(25, 28)]
after += [(i, 200, "EQ-99", 40) for i in range(28, 31)]

def summarize(label, records):
    ids = [row[0] for row in records]
    assert ids == list(range(1, 31))
    valid_ms = [ms for _, status, item, ms in records
                if status == 200 and item == expected_item]
    http_ok = sum(status == 200 for _, status, _, _ in records)
    wrong_body = http_ok - len(valid_ms)
    http_errors = len(records) - http_ok
    invalid = wrong_body + http_errors
    p50 = median(valid_ms) if valid_ms else None
    print(f"{label}: {len(records)} attempts | HTTP 200={http_ok}")
    print(f"correct={len(valid_ms)} | wrong body={wrong_body} | HTTP errors={http_errors}")
    median_label = "unavailable" if p50 is None else f"{p50:.0f} ms"
    print(f"valid-only median={median_label} | invalid={invalid / len(records):.0%}")
    return (len(valid_ms), wrong_body, http_errors, p50)

base = summarize("before", before)
new = summarize("after", after)
assert base == (30, 0, 0, 200)
assert new == (24, 3, 3, 120)
reduction = (base[3] - new[3]) / base[3] * 100
print(f"valid-only median decrease: {reduction:.0f}%")
assert reduction == 40
assert new[0] &lt; base[0]
print("Different correctness: do not claim overall improvement")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">قارن الوسيط والعينة الصحيحة قبل كتابة الادعاء</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>قبل</strong><p>30/30 حالة صحيحة، وسيط الصحيحة 200ms، ولا حالة خطأ.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>بعد</strong><p>24/30 حالة صحيحة (80٪)، ثلاث نتائج بمحتوى خاطئ وثلاثة أخطاء HTTP. وسيط الصحيحة فقط 120ms.</p></div>
      </div>
      <p class="mt-2 leading-7">الانخفاض الحسابي 40٪ لوسيط الإجابات الصحيحة فقط، وفي نفس الوقت 6 من 30 حالة غير صحيحة (20٪). ما بصير نعتمد التغيير كتحسين عام؛ شرط صحة النتائج تراجع. إذا أردت صياغة المثال بأمان: «في بيانات التدريب انخفض وسيط الإجابات المطابقة، لكن نسبة النتائج الصحيحة هبطت إلى 80٪؛ نحتاج إصلاحها وإعادة القياس». لا تنشر هذه الأرقام كمقياس مشروعك.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> قبل مقارنة نسختين، اتفق على تعريف النجاح بالرمز والمحتوى والسلوك، وثبّت نفس شروط الطلب ومصدر البيانات. احتفظ بكل المحاولات ونتائجها، واذكر حجم عينة الوسيط ومعدل الفشل وما استُبعد ولماذا. عند غياب النتائج الصحيحة اكتب أن وسيطها غير متاح، لا صفر. لا تعتبر زمن رد سريع بخطأ تحسينًا، ولا تعمم نتائج الاختبار المحلي على إنتاج أو مستخدمين لم تفحصهم.</p>
    <!-- reader-example-return:portfolio-latency-correctness-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="portfolio-sample-mix-proof">
    <h4 id="portfolio-sample-mix-proof" class="text-lg font-black">مختبر Portfolio: المتوسط انخفض، بس كل فئة صارت أبطأ</h4>
    <p class="mt-2 leading-7">حتى لو نفترض صحة كل النتائج في بيانات التدريب، مقارنة متوسطين من عينتين مختلفتين في طبيعة الطلبات ممكن تعطي انطباعًا خاطئًا. في BorrowHub افترض طلب عرض قائمة سريعًا (list) وطلب فلترة أثقل (filter). قبل التعديل فيه 20 طلب قائمة و80 فلترة، وبعده فيه 80 قائمة و20 فلترة. العدد الإجمالي ثابت، لكن التركيب تغيّر. هذا مثال على انعكاس الاتجاه عند جمع مجموعات مختلفة (Simpson's paradox).</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>portfolio_sample_mix_lab.py</code></bdi> وشغّل <code dir="ltr">python portfolio_sample_mix_lab.py</code> (Python 3.11+ دون <code dir="ltr">-O</code>). نحسب على أزمنة اصطناعية ثابتة من قائمتين، وليس قياس أداء حقيقي. قبل قراءة النتائج حددنا مقارنة معيارية بوزن 50٪ لكل فئة لأغراض التدريب فقط. الوزن المناسب لمشروعك يجب أن يأتي من هدف القياس أو توزيع مرجعي مستقل، وليس من اختيار النسبة التي تجعل النتيجة أجمل.</p>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>قبل · 100 محاولة</strong><p>عرض القائمة: 20 × 10ms<br>بحث بالفلتر: 80 × 100ms</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>بعد · 100 محاولة</strong><p>عرض القائمة: 80 × 12ms<br>بحث بالفلتر: 20 × 120ms</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>عقد بيانات هذا المختبر:</strong> كل سجل زوج (<bdi dir="ltr"><code>kind, ms</code></bdi>) والفئة إما <bdi dir="ltr"><code>list</code></bdi> أو <bdi dir="ltr"><code>filter</code></bdi>؛ الزمن عدد صحيح غير سالب بالملّي ثانية. هذه حدود المثال فقط؛ لو نظامك يقيس بالكسور أو فيه فئات أخرى، عرّف العقد والأوزان المناسبة قبل الحساب. لا تحول قيمة مفقودة أو قيمة منطقية إلى زمن صفر. التجربة الأخيرة تستخدم معرّف حالة وزمنًا بدل الفئة، بملاحظة صحيحة واحدة لكل حالة معرّفة مسبقًا في كل نسخة. لو تكرر القياس في مشروعك، عرّف معرّف المحاولة وسياسة التجميع قبل المطابقة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · portfolio_sample_mix_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تركيب عينة الأداء">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from fractions import Fraction

# Fabricated durations; no network or measured user behavior.
before = [("list", 10)] * 20 + [("filter", 100)] * 80
after = [("list", 12)] * 80 + [("filter", 120)] * 20
groups = ("list", "filter")
weights = {"list": Fraction(1, 2), "filter": Fraction(1, 2)}


def mean(values):
    return Fraction(sum(values), len(values)) if values else None


def by_group(rows):
    # This closed, synthetic comparison requires every row to belong
    # to one of the two declared cohorts. Durations are integer ms.
    for row in rows:
        if type(row) is not tuple or len(row) != 2:
            return None
        kind, ms = row
        if kind not in groups or type(ms) is not int or ms &lt; 0:
            return None
    result = {}
    for group in groups:
        values = [ms for kind, ms in rows if kind == group]
        result[group] = (len(values), mean(values))
    return result


def fixed_mix(stats):
    # Missing required cohort means no comparable weighted estimate.
    if stats is None or any(stats[group][0] == 0 for group in groups):
        return None
    return sum(weights[group] * stats[group][1] for group in groups)


a, b = by_group(before), by_group(after)
assert len(before) == len(after) == 100
assert sum(weights.values()) == 1
assert a == {"list": (20, 10), "filter": (80, 100)}
assert b == {"list": (80, 12), "filter": (20, 120)}
raw_a = mean([ms for _, ms in before])
raw_b = mean([ms for _, ms in after])
assert (raw_a, raw_b) == (82, Fraction(168, 5))
fixed_a, fixed_b = fixed_mix(a), fixed_mix(b)
assert (fixed_a, fixed_b) == (55, 66)
assert all(b[group][1] &gt; a[group][1] for group in groups)

print("before list=20 at 10ms; filter=80 at 100ms")
print("after list=80 at 12ms; filter=20 at 120ms")
print(f"raw mean: {float(raw_a):.1f} -&gt; {float(raw_b):.1f} ms")
drop = (raw_a - raw_b) / raw_a * 100
print(f"raw decrease: {float(drop):.1f}% (different mix)")
increase = (fixed_b - fixed_a) / fixed_a * 100
assert increase == 20
print(f"fixed 50/50: {fixed_a} -&gt; {fixed_b} ms; increase={increase}%")

# No filter observations in this separate candidate sample.
missing = by_group([row for row in after if row[0] == "list"])
assert missing == {"list": (80, 12), "filter": (0, None)}
assert fixed_mix(missing) is None
print("missing filter: comparable mean NOT AVAILABLE, not zero")

# An extra cohort is not an observation for either declared group.
# Do not silently drop the 101st record while claiming full coverage.
unexpected = after + [("detail", 500)]
assert len(unexpected) == 101
report = by_group(unexpected)
assert report is None
assert fixed_mix(report) is None
print("unexpected detail cohort: 101 input rows; comparison UNCONFIRMED")

# Invalid records are not zero-ms observations or legitimate timings.
for row in [("list", -100), ("filter", False), ("list", 1.5),
            ("filter", None), ("list",), None]:
    report = by_group(after + [row])
    assert report is None, row
    assert fixed_mix(report) is None
print("invalid duration or row: comparison UNCONFIRMED")

# Zero is a valid integer in this fixture, not missing data.
zero = by_group([("list", 0), ("filter", 4)])
assert zero == {"list": (1, 0), "filter": (1, 4)}
assert fixed_mix(zero) == 2
print("observed zero: fixed 50/50 mean=2 ms")
# Separate experiment: one known-correct observation per planned
# case in each version. Same category does not mean same inputs.
planned = {"CASE-A", "CASE-B", "CASE-C", "CASE-D"}
case_before = [("CASE-A", 100), ("CASE-B", 20), ("CASE-C", 20)]
case_after = [("CASE-D", 5), ("CASE-C", 25), ("CASE-B", 25)]

def case_map(rows):
    result = {}
    for row in rows:
        if type(row) is not tuple or len(row) != 2:
            return None
        case, ms = row
        if (type(case) is not str or case not in planned or case in result
                or type(ms) is not int or ms &lt; 0):
            return None
        result[case] = ms
    return result

def pair_report(old_rows, new_rows):
    old, new = case_map(old_rows), case_map(new_rows)
    if old is None or new is None:
        return None
    shared = sorted(old.keys() &amp; new.keys())
    missing_old = sorted(planned - old.keys())
    missing_new = sorted(planned - new.keys())
    return (shared, missing_old, missing_new,
            mean([old[k] for k in shared]),
            mean([new[k] for k in shared]),
            not missing_old and not missing_new)

raw_old = mean([ms for _, ms in case_before])
raw_new = mean([ms for _, ms in case_after])
assert (raw_old, raw_new) == (Fraction(140, 3), Fraction(55, 3))
print(f"same counts: 3 vs 3; raw {float(raw_old):.1f} -&gt; {float(raw_new):.1f} ms")
paired = pair_report(case_before, case_after)
assert paired == (["CASE-B", "CASE-C"], ["CASE-D"], ["CASE-A"], 20, 25, False)
shared, missing_old, missing_new, old_mean, new_mean, full = paired
print("shared:", shared, "missing before:", missing_old, "missing after:", missing_new)
print(f"shared only: {old_mean} -&gt; {new_mean} ms; coverage={len(shared)}/{len(planned)}; full={full}")

# A separately specified complete synthetic comparison, not a claim
# that anyone measured the previously missing values.
full_before = case_before + [("CASE-D", 4)]
full_after = case_after + [("CASE-A", 105)]
paired = pair_report(full_before, full_after)
assert paired == (sorted(planned), [], [], 36, 40, True)
print("complete synthetic cases: 4/4, paired 36 -&gt; 40 ms")

invalid = pair_report(case_before + [("CASE-B", 0)], case_after)
assert invalid is None
print("duplicate CASE-B: comparison UNCONFIRMED")
disjoint = pair_report([("CASE-A", 100)], [("CASE-D", 5)])
assert disjoint == ([], ["CASE-B", "CASE-C", "CASE-D"],
                    ["CASE-A", "CASE-B", "CASE-C"], None, None, False)
print("no shared cases: paired mean NOT AVAILABLE")
print("Synthetic arithmetic only; no measured project or user impact")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">احسب الاتجاه داخل الفئات وبعد توحيد الوزن</summary>
      <ul class="list-disc ps-5 space-y-2">
        <li>متوسط كل المحاولات انخفض من 82 إلى 33.6ms، أي حوالي 59٪؛ هذه مقارنة وصفيّة لعينتين مختلفتي التركيب.</li>
        <li>داخل فئة القائمة ارتفع المتوسط من 10 إلى 12ms، وداخل الفلترة من 100 إلى 120ms. الفئتان أبطأ بنسبة 20٪ في المثال.</li>
        <li>لو حسبنا متوسطًا مرجعيًا بنفس الوزن 50/50 للنسختين، يكون قبل 55ms وبعد 66ms (زيادة 20٪). هذا تقدير معياري من الأرقام الاصطناعية، وليس نتيجة تشغيل 50 طلبًا جديدًا لكل فئة.</li>
        <li>في عينة منفصلة فيها 80 قائمة ولا توجد أي فلترة، لا يوجد متوسط قابل للمقارنة وفق وزني التدريب. لا تستبدل فئة مفقودة بصفر ولا تعِد توزيع وزنها بصمت.</li>
        <li>في تجربة مستقلة أضفنا سجل <bdi dir="ltr"><code>detail</code></bdi> بزمن 500ms إلى العينة اللاحقة. صار فيها 101 سجلًا، لكن فئتي المقارنة تغطيان 100 فقط. لا تُسقط السجل الزائد وتعلن 66ms كأنه يغطي العينة كاملة؛ المقارنة غير مؤكدة حتى تحدد نطاق الفئة الثالثة ووزنها أو تبرر استبعادها. حافظ على السجل الأصلي.</li>
        <li>القيمة السالبة أو المنطقية أو المفقودة أو صف ناقص لا تصبح مدة صالحة في عقد التدريب. أما زمن 0ms المسجل بالفعل فهو صالح؛ مع 4ms في الفئة الثانية يكون متوسط 50/50 مساويًا 2ms. فرق بين فئة غير مقاسة وبيانات عينة غير صالحة.</li>
      </ul>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3">
        <strong>تجربة مستقلة: نفس العدد لا يعني نفس معرّفات الحالات</strong>
        <p class="mt-2">نفترض أربع حالات متفقًا عليها ضمن فئة واحدة: CASE-A وB وC وD. كل قيمة زمنية اصطناعية لرد نفترض صحته. قبل التعديل قسنا A=100 وB=20 وC=20؛ بعده D=5 وC=25 وB=25 بترتيب مختلف. كلاهما ثلاثة سجلات، لكن ليسا نفس الحالات.</p>
        <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">Raw: 46.7 -&gt; 18.3 ms (3 records each)
Matched: CASE-B, CASE-C
Missing before: CASE-D
Missing after: CASE-A
Matched mean: 20 -&gt; 25 ms (2/4)
Complete synthetic example: 36 -&gt; 40 ms (4/4)</pre>
        <p class="mt-2">طابِق المعرّف لا موضع السطر، ولا تملأ A أو D المفقودة بصفر. متوسط الحالات المشتركة ارتفع من 20 إلى 25ms، لكن التغطية 2 من 4 فقط، لا حكم على كامل الحالات. في تجربة مستقلة كاملة نفترض A=105 بعد وD=4 قبل؛ يكتمل الحساب على 4/4 من القيم الاصطناعية ويكون 36 ثم 40ms؛ هذا ليس قياسًا أُجري لاستكمال العينة الناقصة. في عقد ملاحظة واحدة لكل حالة، معرّف مكرر يجعل المطابقة غير مؤكدة؛ ومع عدم وجود حالات مشتركة لا يوجد متوسط مقارن. احتفظ بالمدخلات الأصلية واذكر الحالات الغائبة وطريقة مطابقة المقارنات.</p>
      </div>
      <p class="mt-2">في بطاقة المثال لا تكتب «تحسّن الاستعلام 59٪». اكتب أن العيّنتين مختلفتان، وأن كل فئة تراجعت وفق البيانات المصطنعة. أعد تجربة مقارنة بنفس نوع وعدد الطلبات والبيئة والإحماء، وافحص صحة الاستجابة قبل قياس الزمن.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/PORTFOLIO_ENTRY.md</code></bdi> سجّل مصدر كل عينة، تعريف الفئات، عدد الملاحظات فيها وطريقة التجميع والأوزان أو حالة الفئة غير المقاسة. في المقارنة لنفس الحالات سجّل المجموعة المقررة والمعرّفات المشتركة والمفقودة ونتيجة تحقق الهوية؛ اكتب حدود المتوسط الجزئي. المتوسط المعياري ليس متوسط إنتاج حقيقيًا، ولا تكفي هذه الحسابات لإثبات السببية أو أثر على المستخدم. إذا كنت تقيس طلبات فعلية مختلفة التركيب، اعرض المتوسط الملاحظ وحدود المقارنة منفصلًا عن نتيجة اختبار مضبوط. <a href="#portfolio-latency-correctness-proof" class="inline-flex min-h-[44px] items-center underline">راجع شرط صحة النتائج قبل المقارنة</a>.</p>
    <!-- reader-example-return:portfolio-sample-mix-proof -->
  </section>
  <div class="code-container my-6" dir="ltr"><div class="code-header"><span class="code-lang">Markdown · بطاقة Portfolio</span><button class="copy-btn" type="button" aria-label="نسخ قالب Portfolio">نسخ القالب</button></div><pre class="code-content"><code># [Project name]
## Problem and intended users
[What the project addresses; avoid unsupported claims]
## What I contributed
- Built: [specific files/features]
- Collaborated on: [specific work]
- AI/tool assistance: [how outputs were reviewed]
## Evidence and current status
- Demo/repository: [verified link or “not published”]
- Checks: [actual result, date, or Not Run]
- Measured outcome: [metric, baseline, result, sample, method, version/date, and evidence; or “not measured”]
- Valid results / total attempts, errors and exclusions: [measured counts or Not Run]
- Scope: [local, staging, or production; what this result does not establish]
## Decisions and limitations
[One trade-off, known gaps, next step]</code></pre></div>
  <p class="text-sm leading-7">احفظ البطاقة في <code dir="ltr">docs/PORTFOLIO_ENTRY.md</code> أو منصتك الشخصية. استخدم <a href="/prompts" class="underline">مكتبة البرومبتات</a> و<a href="/templates" class="underline">الملفات والقوالب</a> للمراجع، وتأكد من صلاحية كل رابط ومن إزالة المعلومات الخاصة.</p>
</section>`;

export const t19Entries: TopicItem[] = [
  {
    id: 'project-operations-runbook', number: '55', slug: 'project-operations-runbook',
    title: 'CI/CD والمراقبة والنسخ الاحتياطي والتراجع',
    subtitle: 'إجراءات تشغيل موثقة بحسب قدرات الاستضافة المختارة',
    category: 'architecture', categoryName: 'التشغيل والتسليم', stageTag: 'المرحلة النهائية · تشغيل المشروع',
    summary: 'أنشئ دليلًا لمسار CI/CD والسجلات والتنبيه والنسخ والاستعادة والتراجع وفق إعدادك الفعلي. افصل تراجع الكود عن استعادة البيانات، واكتب ما توفر وما لم يُختبر دون افتراض ميزات من مزود الاستضافة.',
    tags: ['CI/CD', 'Operations', 'Logs', 'Monitoring', 'Backup', 'Restore', 'Rollback', 'Hosting Capabilities'],
    contentTypes: ['prompt', 'checklist', 'code'], diagramCount: 0, promptCount: 1, codeSnippetCount: 6, checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(operationsHtml), htmlContent: operationsHtml,
    goal: 'إعداد docs/OPERATIONS_RUNBOOK.md وdocs/RESTORE_DRILL.md يميزان بين المتاح والمتحقق وغير المتاح أو غير المجرّب، ويصفان التحديث والتراجع والاستعادة وفق بيئة المشروع.',
    prerequisites: ['توثيق حالة نشر الواجهة والخادم وقاعدة البيانات (الموضوع 54).', 'نتائج فحوص واختبارات المشروع المتاحة (الموضوعان 46 و49).', 'معرفة مزود الاستضافة والخطة والإعدادات؛ إذا لم يُحسم الاختيار فسجّل أسئلة التحقق بدل افتراض الإجابات.'],
    steps: [
      '1. احصر الاستضافة والخدمات والخطة وإعدادات النشر، واربط كل معلومة بوثيقة رسمية أو إعداد قابل للمراجعة.',
      '2. اكتب خطوات التحديث ومراجعة التغيير والفحوص السابقة للنشر، وحدد الآلي واليدوي والموافقة اللازمة.',
      '3. سجل مصادر السجلات والمدة والصلاحيات والتنبيهات المتاحة، دون إدراج كلمات مرور أو بيانات شخصية.',
      '4. وثّق نطاق النسخ ووتيرتها ومدة الاحتفاظ وطريقة الاستعادة بمصدر من المزود أو الإعداد الفعلي.',
      '5. إذا سمحت البيئة، جرّب الاستعادة خارج الإنتاج وسجل التاريخ والنسخة والخطوات والنتيجة؛ لا تستخدم الإنتاج كتجربة.',
      '6. افصل تراجع إصدار التطبيق عن استعادة قاعدة البيانات وراجع توافق ترحيلات المخطط قبل النشر.',
      '7. صنف كل قدرة إلى متاح ومتحقق، متاح ولم يُجرّب، غير متاح، أو غير معلوم؛ وحدد المالك وخطوة التحقق التالية.'
    ],
    promptRefs: [], outputs: ['docs/OPERATIONS_RUNBOOK.md', 'docs/RESTORE_DRILL.md'],
    checklist: ['تم التحقق من قدرات الخطة ومصدر كل معلومة.', 'يفصل الدليل بين فحوص CI وتجهيز الإصدار والنشر الفعلي.', 'يوضح مكان السجلات والتنبيه والصلاحيات ويحمي الأسرار والبيانات الشخصية.', 'يصف نطاق النسخة الاحتياطية وطريقة الاستعادة ومالك الإجراء.', 'يسجل نتيجة تجربة الاستعادة أو يصرح بأنها لم تُجرَ والسبب.', 'يفصل تراجع الكود عن استعادة البيانات ويسجل الفجوات والقيود.'],
    publicationStatus: 'unified-complete', sequencePosition: 55,
  },
  {
    id: 'project-handoff-package', number: '56', slug: 'project-handoff-package',
    title: 'توثيق وتسليم المشروع',
    subtitle: 'حزمة تشمل المتطلبات والمخططات ودليل الاستخدام والتشغيل ونتائج الفحص',
    category: 'reference', categoryName: 'التشغيل والتسليم', stageTag: 'المرحلة النهائية · تسليم قابل للمراجعة',
    summary: 'جهّز README وحزمة تجمع وثائق المتطلبات والمخططات ودليل الاستخدام والتشغيل ونتائج فحص دقيقة. اربط كل ادعاء بدليل، واذكر Failed وNot Run والقيود، واحمِ الأسرار وبيانات المستخدمين.',
    tags: ['Handoff', 'README', 'Documentation', 'Runbook', 'QA Evidence', 'Secrets', 'Known Limitations'],
    contentTypes: ['checklist', 'code'], diagramCount: 0, promptCount: 0, codeSnippetCount: 6, checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(handoffHtml), htmlContent: handoffHtml,
    goal: 'إعداد README.md وdocs/HANDOFF.md وdocs/TEST_RESULTS.md لتمكين مراجع من فهم المشروع وتشغيله ومراجعة وثائقه ونتائجه دون تخمين أو كشف أسرار.',
    prerequisites: ['وثائق المتطلبات والمخططات والتصميم ونتائج الفحص المتاحة.', 'دليل التشغيل وإجراءات بيئة الاستضافة إن توفرت (الموضوع 55).', 'معرفة ما يحق مشاركته من المستودع والحسابات والبيانات.'],
    steps: [
      '1. ابدأ README.md بالمشكلة والنطاق والميزات المنفذة فعلًا، ثم أضف روابط تعمل إلى الوثائق والمستودع أو العرض إن توفر.',
      '2. اجمع نسخ PRD وSRS المعتمدة والمخططات وعقود API والتصميم الموجودة، ولا تنشئ روابط لملفات لم تُنتج.',
      '3. اكتب دليل الاستخدام للرحلات الأساسية والأدوار والبيانات التجريبية الآمنة وحدود المنتج.',
      '4. وثق الأدوات وأوامر الإعداد والتشغيل والإيقاف وأسماء متغيرات البيئة دون قيم سرية.',
      '5. أرفق تقرير الفحص بتاريخ وطريقة تنفيذ ونتيجة Passed أو Failed أو Not Run ورابط الدليل إن توفر.',
      '6. أضف القيود والقرارات والأسئلة المفتوحة والمالك والخطوة التالية، ثم راجع الروابط والصلاحيات.'
    ],
    promptRefs: [], outputs: ['README.md', 'docs/HANDOFF.md', 'docs/TEST_RESULTS.md'],
    checklist: ['توضح نقطة البداية المشكلة والنطاق والميزات الحالية.', 'تربط الحزمة بإصدارات المتطلبات والمخططات الفعلية.', 'يمكن اتباع دليل الاستخدام والإعداد والتشغيل دون أسرار.', 'تذكر أسماء المتغيرات دون قيم سرية ولا تعرض بيانات شخصية.', 'تعرض Passed وFailed وNot Run بتاريخ ودليل مناسب.', 'توضح القيود والمالك والخطوة التالية وتعمل الروابط المشتركة.'],
    publicationStatus: 'unified-complete', sequencePosition: 56,
  },
  {
    id: 'project-demo-day', number: '57', slug: 'project-demo-day',
    title: 'Demo Day: عرض الفكرة والقرارات والقيود',
    subtitle: 'سيناريو حي وخطة احتياطية تصف النسخة كما هي',
    category: 'reference', categoryName: 'العرض وPortfolio', stageTag: 'المرحلة النهائية · عرض حي',
    summary: 'حضّر عرضًا يبدأ بالمشكلة والمستخدم، ويشرح رحلة قابلة للتكرار وقرارًا وقيودًا بأدلة. افحص الرابط والبيانات مسبقًا، وسمّ اللقطات أو التسجيل أو التشغيل المحلي بديلًا لا تفاعلًا مباشرًا.',
    tags: ['Demo Day', 'Live Demo', 'Presentation', 'Fallback Plan', 'Limitations', 'Evidence'],
    contentTypes: ['prompt', 'checklist', 'code'], diagramCount: 0, promptCount: 1, codeSnippetCount: 3, checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(demoDayHtml), htmlContent: demoDayHtml,
    goal: 'إعداد docs/DEMO_DAY_SCRIPT.md وdocs/DEMO_CHECKLIST.md لعرض يشرح الفكرة والقرارات والقيود ويملك خطة بديلة واضحة عند تعطل الاتصال أو الرابط.',
    prerequisites: ['حزمة تسليم وروابط قابلة للمراجعة (الموضوع 56).', 'رحلة أساسية اختبرها الطالب وبيانات عرض غير حساسة.', 'معرفة حالة النشر الفعلية: رابط حي أو تشغيل محلي مجرّب أو نموذج أولي.'],
    steps: [
      '1. اكتب هدف العرض والجمهور والمدة، وعرّف المشكلة دون ادعاء مقابلات لم تُجرَ.',
      '2. اختر رحلة أساسية وحدد مدخلاتها ونتيجتها والحالات التي ستشرحها.',
      '3. جهز حسابًا وبيانات آمنة وأعد الحالة الابتدائية، ثم جرّب الرحلة كاملة.',
      '4. اختر قرارًا موثقًا واربطه بمفاضلته، واذكر قيدًا أو اختبارًا لم يكتمل.',
      '5. افحص الرابط والاتصال، وجهز لقطة أو تسجيلًا أو تشغيلًا محليًا مجربًا كبديل موسوم بوضوح.',
      '6. تدرب على الانتقال والأسئلة، واحفظ النص وقائمة الفحص وتاريخ آخر تجربة.'
    ],
    promptRefs: [], outputs: ['docs/DEMO_DAY_SCRIPT.md', 'docs/DEMO_CHECKLIST.md'],
    checklist: ['يشرح العرض المشكلة والمستخدم والنطاق دون ادعاء غير موثق.', 'الرحلة محددة ومجربة على النسخة المعروضة.', 'البيانات آمنة ولا تعرض أسرارًا أو معلومات شخصية.', 'يرتبط القرار بوثيقة وتظهر القيود كما هي.', 'تسمى الخطة البديلة لقطة أو تسجيلًا أو تشغيلًا محليًا لا عرضًا حيًا.', 'تسجل القائمة تاريخ الرابط والنسخة وآخر تجربة.'],
    publicationStatus: 'unified-complete', sequencePosition: 57,
  },
  {
    id: 'project-portfolio-entry', number: '58', slug: 'project-portfolio-entry',
    title: 'Portfolio: عرض المساهمة والنتائج بصدق',
    subtitle: 'حالة مشروع توضّح دور الطالب والأدلة والقيود دون مبالغة',
    category: 'reference', categoryName: 'العرض وPortfolio', stageTag: 'المرحلة النهائية · ملف مهني قابل للمشاركة',
    summary: 'اكتب بطاقة Portfolio تشرح سياق المشروع ومساهمتك الفردية والتعاون ومساعدة الأدوات والنتائج المثبتة. اربط الأرقام بطريقة القياس ومصدرها وتاريخها، وميز النسخة المنشورة عن النموذج الأولي وغير المختبر.',
    tags: ['Portfolio', 'Contribution', 'Evidence', 'Impact', 'Limitations', 'AI Assistance'],
    contentTypes: ['checklist', 'code'], diagramCount: 0, promptCount: 0, codeSnippetCount: 3, checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(portfolioHtml), htmlContent: portfolioHtml,
    goal: 'إعداد docs/PORTFOLIO_ENTRY.md أو بطاقة شخصية تشرح المشروع ومساهمة الطالب وقراراته ونتائجه وحدوده مع دليل لكل رابط أو ادعاء قابل للقياس.',
    prerequisites: ['README وحزمة تسليم محدثة وروابط مشاركة مسموحة (الموضوع 56).', 'نص العرض والقيود والنتائج المراجعة (الموضوع 57).', 'سجل واقعي لمساهمات الفرد والفريق والأدوات ونتائج قياس متاحة.'],
    steps: [
      '1. اكتب المشكلة والمستخدم والنطاق الحالي، وحدد إن كان المنتج منشورًا أو محليًا أو نموذجًا أوليًا.',
      '2. سجل ما نفذته بنفسك وما شاركت فيه وما نفذه الزملاء أو أدوات التوليد، واربطه بأدلة قابلة للمشاركة.',
      '3. اختر قرارًا يشرح تعلمك وأظهر سببه والبدائل والمرجع.',
      '4. اذكر النتائج مع المصدر والطريقة والتاريخ والعينة؛ إذا لم تقس الأثر فاكتب أنه لم يُقَس.',
      '5. أضف القيود والميزات غير المختبرة والخطوة التالية، واحذف الأسرار والبيانات الشخصية.',
      '6. تحقق من الروابط واللقطات وصلاحيات المشاركة قبل نشر البطاقة.'
    ],
    promptRefs: [], outputs: ['docs/PORTFOLIO_ENTRY.md', 'روابط أو لقطات شاشة بعد التحقق منها'],
    checklist: ['توضح البطاقة حالة المشروع ولا تساوي النموذج الأولي بالنشر الكامل.', 'تحدد المساهمة الفردية والتعاون ومساعدة AI بدقة.', 'تستند الأرقام إلى خط أساس ومصدر وفترة وعينة وطريقة قياس أو لا تدعي أثرًا رقميًا.', 'تظهر القرارات والقيود والميزات غير المختبرة.', 'تخص الروابط واللقطات النسخة الموصوفة ولا تعرض معلومات خاصة.', 'تم التحقق من صلاحية مشاركة المستودع والمواد.'],
    publicationStatus: 'unified-complete', sequencePosition: 58,
  },
];
