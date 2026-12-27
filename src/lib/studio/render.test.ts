import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultProfile, renderStudioTemplate, tools } from './render';
import type { StudioRecord } from './template';

const template: StudioRecord = {
  id: 'question', version: 1, category: 'analysis', stage: 'idea', stageTitle: 'الفكرة',
  goal: 'استكشف متطلبًا', body: '{{idea}} ثم {{idea}}\n{{details}}',
  fields: [
    { key: 'idea', label: 'الفكرة', required: true },
    { key: 'details', label: 'تفاصيل', required: false },
  ],
  constraints: 'سؤال واحد', output: 'ملخص', check: 'هل النطاق واضح؟',
  source: 'مسودة', sourceHref: null, lessons: ['project-idea-mvp'],
};

test('render values exactly once, including braces, dollars, code and Unicode', () => {
  const idea = 'تجربة 🧭\nconst x = "{{details}} $& $1";\n<T>  السلامُ';
  const values = { idea, details: 'سطر خاص {{idea}}', extra: 'لا تستخدم' };
  const profile = { ...defaultProfile, technology: 'React', language: 'English', level: 'متوسط' };
  for (const tool of Object.keys(tools) as Array<keyof typeof tools>) {
    const result = renderStudioTemplate(template, values, { ...profile, tool });
    assert.ok(result.ready);
    assert.equal(result.checks.length, 5);
    assert.ok(result.text.includes(idea + ' ثم ' + idea + '\n' + values.details));
    assert.ok(!result.text.includes(values.extra));
    for (const value of [...Object.values(profile).slice(1), tool, tools[tool]]) assert.ok(result.text.includes(value));
  }
});

test('blank mandatory inputs block use and blank optional inputs leave no token', () => {
  const missing = renderStudioTemplate(template, { idea: '\n  ', details: 'مدخل آخر' }, defaultProfile);
  assert.equal(missing.ready, false);
  assert.deepEqual(missing.missing.map(field => field.key), ['idea']);
  assert.match(missing.warnings[0], /أكمل.*الفكرة/);
  assert.equal(missing.checks.find(check => check.label === 'السياق')?.present, false);
  const full = renderStudioTemplate(template, { idea: 'واجب', details: '  ' }, defaultProfile);
  assert.ok(full.ready);
  assert.doesNotMatch(full.text, /\{\{|\}\}/);
});

test('a missing section or profile setting requires corrective action', () => {
  const result = renderStudioTemplate({ ...template, output: ' ' }, { idea: 'واجب' }, { ...defaultProfile, technology: '' });
  assert.equal(result.ready, false);
  assert.match(result.warnings.join(' '), /التقنية.*المخرجات/);
});
