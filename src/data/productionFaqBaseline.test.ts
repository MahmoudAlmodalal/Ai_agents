import assert from 'node:assert/strict';
import test from 'node:test';
import { exactCourseFaq, faqBaselineResults, FAQ_TRAINING_CASES, faqAliasComparison, FAQ_EVALUATION_INPUT, FAQ_TRAINING_SOURCE, FAQ_INDIVIDUAL_INPUTS, matchesFaqExpectation } from './productionFaqBaseline';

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

test('optional model comparison packet contains only common source and four questions, not per-case judgements',()=>{
  assert.ok(FAQ_EVALUATION_INPUT.includes(FAQ_TRAINING_SOURCE.id));
  assert.ok(FAQ_EVALUATION_INPUT.includes(FAQ_TRAINING_SOURCE.groupA));
  assert.ok(FAQ_EVALUATION_INPUT.includes(FAQ_TRAINING_SOURCE.groupB));
  for(const row of FAQ_TRAINING_CASES)assert.ok(FAQ_EVALUATION_INPUT.includes(row.id+': '+row.question));
  assert.doesNotMatch(FAQ_EVALUATION_INPUT,/Q5|Q6|مطابق|غير مطابق|أي مجموعة: أ أم ب؟|ما لقيت مطابقة/);
  assert.equal(FAQ_EVALUATION_INPUT.split('الأسئلة:')[1].trim().split('\n').length,4);
});


test('each single-question comparison input shares the source but excludes other questions and judgments',()=>{
  assert.equal(FAQ_INDIVIDUAL_INPUTS.length,4);
  for(const [i,item] of FAQ_INDIVIDUAL_INPUTS.entries()){
    assert.equal(item.id,FAQ_TRAINING_CASES[i].id);
    assert.ok(item.text.includes(FAQ_TRAINING_SOURCE.groupA));
    assert.ok(item.text.includes(FAQ_TRAINING_SOURCE.groupB));
    assert.ok(item.text.endsWith(item.id+': '+FAQ_TRAINING_CASES[i].question));
    for(const other of FAQ_TRAINING_CASES.filter(row=>row.id!==item.id))assert.ok(!item.text.includes(other.id+':'));
    assert.doesNotMatch(item.text,/Q5|Q6|مطابق|غير مطابق|أي مجموعة: أ أم ب؟|ما لقيت مطابقة/);
  }
});

test('the authored FAQ criterion checks reply category and the exact supported answer, not general semantic similarity',()=>{
  const [q1,,q3,q4]=FAQ_TRAINING_CASES;
  assert.equal(matchesFaqExpectation(q1,{kind:'answer',text:FAQ_TRAINING_SOURCE.groupA}),true);
  assert.equal(matchesFaqExpectation(q1,{kind:'answer',text:FAQ_TRAINING_SOURCE.groupB}),false);
  assert.equal(matchesFaqExpectation(q1,{kind:'abstain',text:FAQ_TRAINING_SOURCE.groupA}),false);
  assert.equal(matchesFaqExpectation(q3,{kind:'answer',text:'الخميس'}),false);
  assert.equal(matchesFaqExpectation(q4,{kind:'abstain',text:'أي مجموعة؟'}),false);
  assert.equal(matchesFaqExpectation(q4,{kind:'clarify',text:'أي مجموعة؟'}),true);
});
