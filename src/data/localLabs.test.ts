import assert from 'node:assert/strict';
import test from 'node:test';
import { PYTHON_ASSERT_MODE_COMMAND, PYTHON_ASSERT_MODE_HELP, LOCAL_LAB_LOG, hasPythonAssertModeCheck, LAB_RUNTIME_GROUPS, LOCAL_LABS, LOCAL_LAB_STARTING_QUESTIONS, includedLocalLabs, localLabStartingQuestions, localLabQuestionGroups, localLabsByTopicNumber, localLabStarterOptions, localLabRuntimeGroups } from './localLabs';

test('problem-first shortcuts resolve one existing lab each and respect partial materials', () => {
  const all = localLabStartingQuestions(LOCAL_LABS);
  assert.equal(all.length, 46);
  assert.equal(new Set(all.map(item => item.lab.slug)).size, all.length);
  assert.equal(new Set(all.map(item => item.question)).size, all.length);
  assert.deepEqual(all.map(item => item.lab.slug), LOCAL_LAB_STARTING_QUESTIONS.map(item => item.slug));
  const included = LOCAL_LABS.filter(lab => ['auth-permissions', 'services-selectors', 'github-docs-collaboration'].includes(lab.slug));
  assert.deepEqual(localLabStartingQuestions(included).map(item => item.lab.slug), ['github-docs-collaboration', 'auth-permissions']);
  assert.deepEqual(localLabStartingQuestions([]), []);
  assert.deepEqual(localLabQuestionGroups(all).map(group => [group.id, group.members.length]), [
    ['work', 14], ['interface', 19], ['backend', 7], ['delivery', 6],
  ]);
  assert.deepEqual(localLabQuestionGroups(localLabStartingQuestions(included)).map(group => [group.id, group.members.length]), [
    ['work', 1], ['backend', 1],
  ]);
  assert.deepEqual(localLabQuestionGroups([]), []);

});

test('local directory keeps distinct topic targets and excludes absent lesson anchors', () => {
  assert.equal(new Set(LOCAL_LABS.map(item => item.slug)).size, LOCAL_LABS.length);
  assert.equal(new Set(LOCAL_LABS.map(item => item.anchor)).size, LOCAL_LABS.length);
  const labs = includedLocalLabs([
    { slug: 'full-stack-journey-testing', number: '46', htmlContent: '<h4 id="test-rejection-snapshot-proof">example</h4>' },
    { slug: 'project-portfolio-entry', number: '58', htmlContent: '<h4 id="not-the-lab">example</h4>' },
  ]);
  assert.deepEqual(labs.map(({ slug, number, anchor, path }) => ({ slug, number, anchor, path })), [{
    slug: 'full-stack-journey-testing', number: '46', anchor: 'test-rejection-snapshot-proof',
    path: 'course/topics/full-stack-journey-testing/lesson.html',
  }]);
});

test('number picker sorts only included labs without changing directory order', () => {
  const subset = [{ number: '58', slug: 'portfolio' }, { number: '06', slug: 'git' }, { number: '41', slug: 'django' }];
  assert.deepEqual(localLabsByTopicNumber(subset).map(lab => lab.number), ['06', '41', '58']);
  assert.deepEqual(subset.map(lab => lab.number), ['58', '06', '41']);
  assert.deepEqual(localLabsByTopicNumber([]), []);
});


test('starter choices distinguish two browser setups and four runtime families, and omit missing anchors', () => {
  const labs = localLabStarterOptions(LOCAL_LABS);
  assert.deepEqual(labs.map(({ lab }) => lab.family), ['browser', 'browser', 'bash', 'python', 'node']);
  assert.match(labs[0].runNote, /focus_order_lab\.html/);
  assert.match(labs[0].runNote, /لا تحتاج JavaScript أو Node.js أو إنترنت/);
  assert.match(labs[1].runNote, /demo_rehearsal_lab\.html/);
  assert.match(labs[1].runNote, /JavaScript مفعّلة/);
  assert.match(labs[2].runNote, /bash git_local_lab\.sh/);
  assert.match(labs[3].runNote, /python quantity_lab\.py/);
  assert.match(labs[4].runNote, /node json_list_lab\.mjs/);
  assert.ok(labs.every(item => item.runNote.includes('لم يُنفّذ')));
  assert.equal(new Set(labs.map(({ lab }) => lab.slug)).size, 5);
  assert.equal(new Set(labs.map(({ lab }) => lab.family)).size, 4);
  const subset = includedLocalLabs([
    { slug: 'python-backend-foundation', number: '38', htmlContent: '<h4 id="python-type-hints-lab">example</h4>' },
    { slug: 'project-demo-day', number: '57', htmlContent: '<h4 id="not-the-lab">example</h4>' },
    { slug: 'tailwind-css-responsive', number: '32', htmlContent: '<h4 id="tailwind-focus-order-proof">example</h4>' },
  ]);
  assert.deepEqual(localLabStarterOptions(subset).map(({ lab }) => lab.slug), ['tailwind-css-responsive', 'python-backend-foundation']);
  assert.deepEqual(localLabStarterOptions([]), []);
});

test('only runtime families using Python advertise the read-only assertion mode check', () => {
  assert.deepEqual(LAB_RUNTIME_GROUPS.filter(group => hasPythonAssertModeCheck(group.commands)).map(group => group.id), ['python', 'framework', 'build']);
  for (const group of LAB_RUNTIME_GROUPS) {
    assert.equal(Array.from<string>(group.commands).includes(PYTHON_ASSERT_MODE_COMMAND), hasPythonAssertModeCheck(group.commands));
  }
  assert.equal(PYTHON_ASSERT_MODE_COMMAND, 'python -c "import sys; print(sys.flags.optimize, __debug__)"');
  assert.match(PYTHON_ASSERT_MODE_HELP, /لم يُنفّذ المختبر/);
  assert.match(PYTHON_ASSERT_MODE_HELP, /لا تغيّر إعدادات الإنتاج/);
});

test('partial build and framework guides offer only present lab prerequisites and matching examples', () => {
  const one = (slug: string) => localLabRuntimeGroups(LOCAL_LABS.filter(lab => lab.slug === slug))[0];
  const next = one('nextjs-app-router');
  assert.equal(next.label, 'React / Next.js');
  assert.deepEqual(next.commands, ['node --version', 'npm --version', 'npm ls next react react-dom --depth=0']);
  assert.equal(hasPythonAssertModeCheck(next.commands), false);
  const compose = one('docker-container-workflow');
  assert.equal(compose.label, 'Docker Compose');
  assert.deepEqual(compose.commands, ['python --version', PYTHON_ASSERT_MODE_COMMAND, 'docker compose version']);
  assert.match(compose.readiness.observation, /docker compose version/);
  assert.equal(hasPythonAssertModeCheck(compose.commands), true);
  const django = one('django-backend');
  assert.deepEqual(django.commands, ['python --version', PYTHON_ASSERT_MODE_COMMAND, 'python -m django --version']);
  const fast = one('fastapi-backend');
  assert.equal(fast.commands.length, 3);
  assert.match(fast.commands[2], /import fastapi, pydantic, httpx/);
  assert.match(fast.readiness.observation, /No module named fastapi/);
  assert.match(fast.readiness.decision, /لم يُنفّذ/);
  const full = localLabRuntimeGroups(LOCAL_LABS);
  assert.deepEqual(full.map(({members, ...group}) => group), LAB_RUNTIME_GROUPS);
});

test('the blank training log separates observed setup from lab execution without prefilled evidence', () => {
  const [before, after] = LOCAL_LAB_LOG.split('## بعد التشغيل');
  assert.match(before, /- أمر فحص تجهيز الأداة ونتيجته الفعلية \(أو لم يُفحص\):\n/);
  assert.match(before, /- وضع تأكيدات Python عند الحاجة \(الأمر والنتيجة؛ أو غير منطبق مع السبب\):\n/);
  assert.match(before, /ظهور إصدار مناسب أو تأكيدات مفعّلة لا يعني أن المختبر شُغّل/);
  assert.match(after, /حالة التنفيذ: لم يُنفّذ/);
  assert.match(after, /Checks not run/);
  assert.match(after, /سجّل رسالة التوقف دون اعتبارها نتائج الحالات/);
  assert.doesNotMatch(LOCAL_LAB_LOG, /0 True|1 False|2 False/);
});
