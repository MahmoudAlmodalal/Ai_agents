import assert from 'node:assert/strict';
import test from 'node:test';
import { BORROWHUB_ACCEPTANCE_PACK_FILENAME, scenarioAcceptanceDraft, scenarioAcceptancePack } from './scenarioDraft';
import { ACCEPTANCE_SCENARIOS } from './scenarioLab';

test('each draft keeps scenario evidence separate from an unrun result', () => {
  for (const scenario of ACCEPTANCE_SCENARIOS) {
    const draft = scenarioAcceptanceDraft(scenario);
    assert.ok(draft.startsWith(`# اختبار قبول: ${scenario.title}\n`));
    assert.ok(draft.includes(`- النتيجة المتوقعة: ${scenario.testCase.then}\n`));
    assert.ok(draft.includes(`- القواعد المرجعية في المثال: ${scenario.ruleNumbers.join('، ')}\n`));
    assert.match(draft, /^- النتيجة التي شاهدتها: \[املأ بعد التنفيذ\]$/m);
    assert.match(draft, /^- الحالة: لم يُنفّذ$/m);
    assert.doesNotMatch(draft, /اختيارك يطابق القاعدة|تم التنفيذ|نجح الاختبار/);
  }
});

test('the single Markdown file contains all original drafts in order without learner results', () => {
  const bundle = scenarioAcceptancePack(ACCEPTANCE_SCENARIOS);
  assert.equal(BORROWHUB_ACCEPTANCE_PACK_FILENAME, 'borrowhub-acceptance-drafts.md');
  assert.equal(ACCEPTANCE_SCENARIOS.length, 12);
  assert.equal((bundle.match(/^- الحالة: لم يُنفّذ$/gm)||[]).length, 12);
  const first = bundle.indexOf('# اختبار قبول:');
  assert.ok(first > 0);
  assert.equal(bundle.slice(first), ACCEPTANCE_SCENARIOS.map(scenarioAcceptanceDraft).join('\n---\n\n'));
  assert.doesNotMatch(bundle, /اختيارك يطابق القاعدة|تم التنفيذ|نجح الاختبار/);
});
