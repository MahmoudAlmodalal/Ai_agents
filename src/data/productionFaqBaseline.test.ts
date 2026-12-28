import assert from 'node:assert/strict';
import test from 'node:test';
import { exactCourseFaq, faqBaselineResults, FAQ_TRAINING_CASES } from './productionFaqBaseline';

test('four fixed questions distinguish missed coverage from supported answers, abstention and clarification', () => {
  const rows=faqBaselineResults();
  assert.deepEqual(rows.map(row=>[row.id,row.observed.kind,row.meets]),[
    ['Q1','answer',true], ['Q2','abstain',false], ['Q3','abstain',true], ['Q4','clarify',true],
  ]);
  assert.equal(rows[0].observed.text,'المجموعة أ: الأربعاء، الساعة 18:00.');
  assert.equal(rows[1].expected, rows[0].expected);
  assert.equal(rows.filter(row=>row.scope==='supported' && row.meets).length,1);
  assert.equal(rows.filter(row=>row.scope==='missing' && row.meets).length,1);
  assert.equal(rows.filter(row=>row.scope==='ambiguous' && row.meets).length,1);
  assert.equal(FAQ_TRAINING_CASES.length,4);
  assert.deepEqual(exactCourseFaq('  متى تسليم المجموعة ب؟  '),{kind:'answer',text:'المجموعة ب: الخميس، الساعة 18:00.'});
  assert.equal(exactCourseFaq('سياسة غير مذكورة').kind,'abstain');
});
