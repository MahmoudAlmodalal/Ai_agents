import assert from 'node:assert/strict';
import test from 'node:test';
import { rules } from './caseStudy';
import { ACCEPTANCE_SCENARIOS, reviewScenario } from './scenarioLab';

test('each BorrowHub exercise checks a documented rule and has an observable acceptance case', () => {
  assert.equal(rules.length, 9);
  assert.deepEqual(ACCEPTANCE_SCENARIOS.map(({ ruleNumbers }) => [...ruleNumbers]), [[4], [3], [7, 8], [6, 9], [1], [7], [6], [7, 8], [2, 5], [7], [7, 8], [7]]);
  for (const scenario of ACCEPTANCE_SCENARIOS) {
    assert.ok(scenario.ruleNumbers.every((number) => rules[number - 1]));
    assert.ok(Object.values(scenario.testCase).every((line) => line.length > 0));
    assert.equal(scenario.choices.filter(({ id }) => id === scenario.expected).length, 1);
    assert.equal(reviewScenario(scenario, undefined), null);
    assert.equal(reviewScenario(scenario, 'missing'), null);
    for (const { id, explanation } of scenario.choices) {
      assert.deepEqual(reviewScenario(scenario, id), { matches: id === scenario.expected, explanation });
    }
  }
});

test('boundary scenarios distinguish submission from approval and return from availability', () => {
  const [duration, active, damaged] = ACCEPTANCE_SCENARIOS;
  assert.match(duration.testCase.then, /طلب 10 أيام إلى المراجعة.*11 يومًا/);
  assert.match(active.testCase.given, /حالتي بداية مستقلتين.*طلب واحد محسوب نشطًا.*طلبان بحسب التعريف الموثّق/);
  assert.match(active.testCase.when, /نفس الطلب: وحدة واحدة لمدة خمسة أيام مع نفس السبب/);
  assert.match(active.testCase.then, /للمراجعة فقط، ولا يُعتمد تلقائيًا.*لا يُنشأ طلب نشط ثالث/);
  assert.match(reviewScenario(active, 'stop-third')!.explanation, /شرط غير محسوم بدل تخمين الحالات/);
  assert.match(damaged.testCase.then, /تبقى الكمية المتاحة ثلاث وحدات/);
});

test('overdue return is neither pickup expiry nor automatic account blocking', () => {
  const overdue = ACCEPTANCE_SCENARIOS.find(scenario => scenario.id === 'overdue-return')!;
  assert.match(overdue.testCase.then, /تحتاج متابعة يدوية.*لا تُسجّل كانتهاء مهلة استلام.*لا يُحظر الحساب تلقائيًا/);
  assert.match(reviewScenario(overdue, 'review')!.explanation, /لا يعني قبول أي طلب جديد/);
  assert.equal(reviewScenario(overdue, 'block')?.matches, false);
});

test('manual approval of an account is an eligibility gate, not approval of the loan', () => {
  const scenario = ACCEPTANCE_SCENARIOS.find(item => item.id === 'account-approval')!;
  assert.match(scenario.testCase.then, /قبل الاعتماد لا يُنشأ طلب نشط.*بعد الاعتماد يصل الطلب للمراجعة فقط/);
  assert.equal(reviewScenario(scenario, 'auto-review')?.matches, false);
  assert.equal(reviewScenario(scenario, 'wait-approval')?.matches, true);
});

test('approved requests require a staff handover before the delivery record changes', () => {
  const handover = ACCEPTANCE_SCENARIOS.find(item => item.id === 'confirmed-handover')!;
  assert.match(handover.testCase.given, /حسابا اختبار منفصلان/);
  assert.match(handover.testCase.then, /بانتظار الاستلام وما في قيد تسليم.*بعد تأكيد المسؤول يظهر قيد التسليم باسمه/);
  assert.equal(reviewScenario(handover, 'on-approval')?.matches, false);
  assert.equal(reviewScenario(handover, 'after-handover')?.matches, true);
});

test('an undefined pickup start leaves expiry and the exact boundary unresolved', () => {
  const scenario = ACCEPTANCE_SCENARIOS.find(item => item.id === 'pickup-start-unknown')!;
  assert.match(scenario.testCase.when, /50 ساعة عن الإرسال و26 ساعة عن الموافقة/);
  assert.match(scenario.testCase.then, /غير محسومة.*توثيق البداية.*تمام 48 ساعة بدل افتراضه/);
  assert.equal(reviewScenario(scenario, 'use-submission')?.matches, false);
  assert.equal(reviewScenario(scenario, 'verify-start')?.matches, true);
});

test('a student return report alone does not confirm return or add stock', () => {
  const scenario = ACCEPTANCE_SCENARIOS.find(item => item.id === 'unconfirmed-return-report')!;
  assert.match(scenario.testCase.then, /لا يظهر قيد إرجاع مؤكّد، وتبقى الكمية المتاحة ثلاث وحدات/);
  assert.equal(reviewScenario(scenario, 'return-from-report')?.matches, false);
  assert.equal(reviewScenario(scenario, 'wait-for-inspection')?.matches, true);
});

test('the quantity and reason case changes one input at a time and checks for no new review row', () => {
  const scenario = ACCEPTANCE_SCENARIOS.find(item => item.id === 'quantity-and-reason')!;
  assert.deepEqual(scenario.ruleNumbers, [2, 5]);
  assert.match(scenario.testCase.given, /نفس الحالة المستقلة/);
  assert.match(scenario.testCase.when, /يُحذف السبب فقط.*يبقى السبب وتزيد الكمية/);
  assert.match(scenario.testCase.then, /للمراجعة فقط.*غياب السبب.*بسبب الكمية.*لا يظهر طلب جديد/);
  assert.equal(reviewScenario(scenario, 'availability-is-enough')?.matches, false);
  assert.equal(reviewScenario(scenario, 'one-unit-with-reason')?.matches, true);
});

test('repeated return confirmation requires one physical return effect without inventing response policy', () => {
  const scenario=ACCEPTANCE_SCENARIOS.find(item=>item.id==='repeated-return-confirmation')!;
  assert.deepEqual(scenario.ruleNumbers,[7,8]);
  assert.match(scenario.testCase.when,/نفس الطلب والوسم.*دون إرجاع مادي جديد/);
  assert.match(scenario.testCase.then,/المتاح أربع وحدات.*حركة إرجاع واحدة فقط.*محاولة التدقيق ليست حركة مخزون/);
  assert.match(scenario.testCase.then,/حكم الرد الثاني حسب العقد.*اختبار التزامن غير منفّذ/);
  assert.equal(reviewScenario(scenario,'increment-twice')?.matches,false);
  assert.equal(reviewScenario(scenario,'one-return-effect')?.matches,true);
});

test('handover permission distinguishes hidden UI action, backend denial and allowed staff without assumed response code', () => {
  const scenario=ACCEPTANCE_SCENARIOS.find(item=>item.id==='handover-role-enforcement')!;
  assert.deepEqual(scenario.ruleNumbers,[7]);
  assert.match(scenario.testCase.given,/حالتا بداية مستقلتان.*طالب فعّال صاحب الطلب.*مسؤول معمل مخوّل/);
  assert.match(scenario.testCase.when,/إخفاء زر التسليم.*خادم الاختبار المعزول.*حساب المسؤول المخوّل/);
  assert.match(scenario.testCase.then,/يرفض الخادم تأكيد الطالب حسب العقد.*لا ينشأ قيد تسليم أو حركة مخزون.*تسليمًا واحدًا.*فحص الخادم الحقيقي غير منفّذ/);
  assert.match(reviewScenario(scenario,'check-server-and-records')!.explanation,/لا نخترع رمز HTTP/);
  assert.equal(reviewScenario(scenario,'hidden-is-enough')?.matches,false);
  assert.equal(reviewScenario(scenario,'check-server-and-records')?.matches,true);
});
