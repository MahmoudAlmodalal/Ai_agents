import assert from 'node:assert/strict';
import test from 'node:test';
import { scenarioAcceptanceDraft } from './scenarioDraft';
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
