import test from 'node:test';
import assert from 'node:assert/strict';
import { BEGINNER_PROMPTS, LECTURE_PROMPTS, formatProjectPrompt } from './projectPrompts';

test('the beginner sequence and both prompts per lecture use unique, portable templates', () => {
  assert.deepEqual(BEGINNER_PROMPTS.map(item => item.id), ['idea', 'scope', 'design', 'setup', 'build', 'verify', 'handoff']);
  assert.deepEqual(Object.keys(LECTURE_PROMPTS).map(Number), [14, 15, 16, 17, 18, 19, 20]);
  assert.ok(Object.values(LECTURE_PROMPTS).every(items => items.length === 2));
  const all = [...BEGINNER_PROMPTS, ...Object.values(LECTURE_PROMPTS).flat()];
  assert.equal(new Set(all.map(item => item.id)).size, 21);
  for (const item of all) {
    const copy = formatProjectPrompt(item, { idea: '', stack: '', status: '' });
    assert.match(copy, /أبدأ من الصفر/);
    assert.ok(copy.includes(item.output));
    assert.ok(copy.includes(item.check));
    assert.doesNotMatch(copy, /TaskFlow/i);
  }
});

test('prompt preview includes the chosen idea, stack and progress without inventing defaults', () => {
  const copy = formatProjectPrompt(BEGINNER_PROMPTS[4], { idea: '  أداة تعليمية  ', stack: 'Python', status: 'الهيكل يعمل' });
  assert.match(copy, /فكرتي: أداة تعليمية\n/);
  assert.match(copy, /التقنيات المتاحة: Python/);
  assert.match(copy, /ما أنجزته حتى الآن: الهيكل يعمل/);
  assert.doesNotMatch(copy, /\[اختياري/);
});

test('starter setup asks for startup evidence from the intended project, not a feature pass', () => {
  const setup = BEGINNER_PROMPTS.find(item => item.id === 'setup');
  assert.ok(setup);
  const text = formatProjectPrompt(setup, { idea: '', stack: '', status: '' });
  assert.match(text, /أمرًا واحدًا في كل مرة.*انتظر نتيجتي/);
  assert.match(text, /اربط عنوان الصفحة بمخرجات التشغيل من مجلد المشروع المقصود/);
  assert.match(text, /إذا تعذّر بدء النسخة الجديدة لكن العنوان ردّ، لا تعتبر الصفحة دليلًا على تشغيلها ولا توقف خدمة مجهولة/);
  assert.match(text, /سجّل فتح الصفحة منفصلًا عن اختبار أول ميزة، واكتب «لم تُختبر»/);
});

test('starter scope preserves agreed requirements and asks about unresolved decisions', () => {
  const scope = BEGINNER_PROMPTS.find(item => item.id === 'scope');
  assert.ok(scope);
  const text = formatProjectPrompt(scope, { idea: '', stack: '', status: '' });
  assert.match(text, /شرط اتفقنا عليه، وميزة اختيارية يمكن تأجيلها، وسؤال لسه ما حسمناه/);
  assert.match(text, /ضيّق الرحلة مع إبقاء الشرط، أو اطلب موافقتي على تغيير النطاق/);
  assert.match(text, /اسأل سؤالًا واحدًا بدل اتخاذ القرار عني/);
  assert.match(text, /بدون اختلاق نتيجة فحص/);
});

test('starter design chooses storage from the required lifetime and access', () => {
  const design = BEGINNER_PROMPTS.find(item => item.id === 'design');
  assert.ok(design);
  const text = formatProjectPrompt(design, { idea: '', stack: '', status: '' });
  assert.match(text, /نتيجة مؤقتة.*نفس الجهاز.*جهاز ثاني/);
  assert.match(text, /أبسط خيار يلبّي الشرط المُتّفق عليه، ووضّح شو ما بيدعمه/);
  assert.match(text, /لا تضف خادمًا لمجرد وجود نموذج إدخال، ولا تعتبر تخزين هذا الجهاز مزامنة/);
  assert.match(text, /إذا لسه القرار مفتوح، ولا تدّعِ تنفيذها/);
});

test('starter problem discovery asks about a real situation without fabricating user evidence', () => {
  const idea = BEGINNER_PROMPTS.find(item => item.id === 'idea');
  assert.ok(idea);
  const text = formatProjectPrompt(idea, { idea: 'تطبيق واجبات', stack: '', status: '' });
  assert.match(text, /سؤالًا واحدًا في كل مرة عن آخر موقف/);
  assert.match(text, /ارجع للموقف بدل افتراض أن الناس تحتاج الحل/);
  assert.match(text, /إذا ما عندي مثال مشاهد، سمِّ المشكلة فرضية/);
  assert.match(text, /بدون طلب أسماء أو معلومات خاصة/);
  assert.match(text, /لا تخترع كلامًا على لسان مستخدم، ولا تكتب كودًا بعد/);
});

test('starter build waits for approval on one change and asks again before widening it', () => {
  const build = BEGINNER_PROMPTS.find(item => item.id === 'build');
  assert.ok(build);
  const text = formatProjectPrompt(build, { idea: '', stack: '', status: '' });
  assert.match(text, /مراجعة الملفات المعنيّة دون تعديلها/);
  assert.match(text, /السلوك المتوقّع، وفحصًا واحدًا.*انتظر موافقتي على التغيير المحدد/);
  assert.match(text, /ملف ما كان ضمن الخطة أو احتجت تغيّر شرطًا اتفقنا عليه، توقّف واشرح السبب واطلب موافقة جديدة/);
  assert.match(text, /افصل بين شو تغيّر وشو انجرّب فعلًا/);
});
