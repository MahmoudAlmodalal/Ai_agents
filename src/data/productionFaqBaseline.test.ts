import assert from 'node:assert/strict';
import test from 'node:test';
import { exactCourseFaq, faqBaselineResults, FAQ_TRAINING_CASES, faqAliasComparison } from './productionFaqBaseline';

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

test('an explicit alias fixes the known wording without proving other paraphrases or changing the original baseline',()=>{
  const rows=faqAliasComparison();
  assert.deepEqual(rows.map(row=>[row.id,row.beforeMeets,row.afterMeets]),[
    ['Q1',true,true],['Q2',false,true],['Q3',true,true],['Q4',true,true],
    ['Q5',false,false],['Q6',true,true],
  ]);
  assert.equal(rows[1].after.text,'المجموعة أ: الأربعاء، الساعة 18:00.');
  assert.equal(rows[4].after.kind,'abstain');
  assert.equal(rows[5].after.text,'المجموعة ب: الخميس، الساعة 18:00.');
  assert.equal(exactCourseFaq(FAQ_TRAINING_CASES[1].question).kind,'abstain');
});
