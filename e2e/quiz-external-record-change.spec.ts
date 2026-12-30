import { expect, test } from '@playwright/test';

const slug = 'project-idea-mvp';
const key = 'ai-agents-quiz-attempts-v1';
const answerLabel = 'افتراض يحتاج تحققاً مع ذكر من يمكن سؤاله';

for (const {allUnanswered,focusTarget} of [
  {allUnanswered:false,focusTarget:'feedback'},
  {allUnanswered:true,focusTarget:'result'},
  {allUnanswered:false,focusTarget:'answer'},
] as const) {
  test(`a vanished submitted quiz stays distinct from another attempt and preserves focus (all unanswered=${allUnanswered}, focus=${focusTarget})`, async ({ context }) => {
    const learner = await context.newPage();
    const other = await context.newPage();
    await learner.setViewportSize({ width: 320, height: 800 });
    const quiz = (page: typeof learner) => page.getByRole('region', { name: 'فحص ذاتي للمفاهيم', exact: true });
    const result = (page: typeof learner) => quiz(page).getByRole('status', { name: /نتيجة .*فحص ذاتي|نتيجة الفحص الذاتي/ });
    const read = () => other.evaluate(({ key, slug }) => JSON.parse(localStorage.getItem(key)!).byTopic[slug], { key, slug });
    await learner.goto('/learn/' + slug + '#reader-quiz');
    await other.goto('/learn/' + slug + '#reader-quiz');
    const radio = quiz(learner).getByRole('radio', { name: answerLabel });
    if (!allUnanswered) await radio.check();
    await quiz(learner).getByRole('button', { name: 'إرسال الإجابات', exact: true }).press('Enter');
    await expect(result(learner)).toContainText(allUnanswered ? 'بلا إجابة: 2' : 'صحيح: 1');
    const own = (await read())[0];

    await quiz(other).getByRole('radio', { name: answerLabel }).check();
    await quiz(other).getByRole('button', { name: 'إرسال الإجابات', exact: true }).press('Enter');
    const second = (await read()).find((a: { attemptId: string }) => a.attemptId !== own.attemptId);
    expect(second).toBeDefined();
    await expect(result(learner)).toContainText(allUnanswered ? 'بلا إجابة: 2' : 'صحيح: 1');
    let previousFocus= result(learner);
    if (focusTarget==='feedback') {
      await quiz(learner).getByRole('button',{name:'راجع السؤال 2',exact:true}).press('Enter');
      previousFocus=quiz(learner).getByRole('button',{name:'ارجع لملخّص نتيجة الفحص',exact:true});
    } else if (focusTarget==='answer') previousFocus=radio;
    await previousFocus.focus();
    await expect(previousFocus).toBeFocused();
    // Remove just the first attempt in a synthetic external browser action.
    // No application action should silently recreate it or display B as A.
    const changed = await other.evaluate(({ key, slug, id }) => {
      const doc = JSON.parse(localStorage.getItem(key)!);
      doc.byTopic[slug] = doc.byTopic[slug].filter((a: { attemptId: string }) => a.attemptId !== id);
      const raw = JSON.stringify(doc);
      localStorage.setItem(key, raw);
      return raw;
    }, { key, slug, id: own.attemptId });
    const region = quiz(learner);
    const notice=region.getByText(/نتيجة محاولتك الأخيرة لم تعد موجودة في السجل المقروء/);
    await expect(notice).toBeVisible();
    if(focusTarget==='answer') {
      await expect(radio).toBeFocused();
    } else {
      await expect(notice).toBeFocused();
      await expect(notice).toBeInViewport();
      await expect(notice).toHaveAttribute('tabindex','-1');
    }
    await expect(result(learner)).toHaveCount(0);
    await expect(region.getByText('عرض سجل المحاولات (1)', { exact: true })).toBeVisible();
    const submit = region.getByRole('button', { name: 'إرسال الإجابات', exact: true });
    await expect(submit).toBeEnabled();
    if (allUnanswered) await expect(region.locator('input:checked')).toHaveCount(0);
    else await expect(radio).toBeChecked();
    expect(await other.evaluate(key => localStorage.getItem(key), key)).toBe(changed);

    // An explicit submit creates a new attempt, preserving B and not restoring A.
    await submit.press('Enter');
    await expect(result(learner)).toContainText(allUnanswered ? 'بلا إجابة: 2' : 'صحيح: 1');
    await expect(region.getByText(/نتيجة محاولتك الأخيرة لم تعد موجودة/)).toHaveCount(0);
    const attempts = await read();
    expect(attempts).toHaveLength(2);
    expect(attempts.some((a: { attemptId: string }) => a.attemptId === own.attemptId)).toBe(false);
    expect(attempts.find((a: { attemptId: string }) => a.attemptId === second.attemptId)).toEqual(second);
    expect(await learner.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('history focus survives external removal of a reviewed attempt, including the last record, without changing a draft', async ({context})=>{
  const learner=await context.newPage(),other=await context.newPage();
  await learner.setViewportSize({width:320,height:800});
  const quiz=(page:typeof learner)=>page.getByRole('region',{name:'فحص ذاتي للمفاهيم',exact:true});
  const read=()=>other.evaluate(({key,slug})=>JSON.parse(localStorage.getItem(key)!).byTopic[slug],{key,slug});
  await learner.goto('/learn/'+slug+'#reader-quiz');
  await other.goto('/learn/'+slug+'#reader-quiz');
  await quiz(learner).getByRole('radio',{name:answerLabel}).check();
  await quiz(learner).getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
  await quiz(other).getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
  await quiz(other).getByRole('button',{name:'إعادة المحاولة',exact:true}).press('Enter');
  await quiz(other).getByRole('radio',{name:answerLabel}).check();
  await quiz(other).getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
  const [first,second,third]=await read();
  const draft=quiz(learner).locator('fieldset').nth(1).getByRole('radio').first();
  await draft.check();
  const region=quiz(learner);
  const history=region.getByText('عرض سجل المحاولات (3)',{exact:true});
  await history.press('Enter');
  const reviewed=region.getByText('تفاصيل المحاولة 3',{exact:true});
  await reviewed.press('Enter');
  await expect(reviewed).toBeFocused();
  const remove=async(id:string)=>other.evaluate(({key,slug,id})=>{
    const doc=JSON.parse(localStorage.getItem(key)!);
    doc.byTopic[slug]=doc.byTopic[slug].filter((entry:{attemptId:string})=>entry.attemptId!==id);
    const raw=JSON.stringify(doc);localStorage.setItem(key,raw);return raw;
  },{key,slug,id});
  const notice=region.getByText('المحاولة اللي كنت تراجعها لم تعد موجودة في السجل المقروء. ما غيّرنا إجاباتك أو سجّلنا محاولة جديدة.',{exact:true});
  // Remove a different attempt first. The reviewed row survives, even though
  // its display index changes, and must not lose focus.
  const otherRemoved=await remove(third.attemptId);
  await expect(region.getByText('تفاصيل المحاولة 2',{exact:true})).toBeFocused();
  await expect(notice).toHaveCount(0);
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(otherRemoved);
  const changed=await remove(first.attemptId);
  await expect(notice).toBeFocused();
  await expect(notice).toBeInViewport();
  await expect(region.getByText('عرض سجل المحاولات (1)',{exact:true})).toBeVisible();
  await expect(draft).toBeChecked();
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(changed);
  const surviving=region.getByText('تفاصيل المحاولة 1',{exact:true});
  await surviving.press('Enter');
  await expect(surviving).toBeFocused();
  const empty=await remove(second.attemptId);
  await expect(notice).toBeFocused();
  await expect(notice).toContainText('لم تعد موجودة');
  await expect(region.getByText(/عرض سجل المحاولات/)).toHaveCount(0);
  await expect(draft).toBeChecked();
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(empty);
  // A subsequent explicit submission in the other tab can be read without
  // changing the draft. If the entire history toggle then disappears, focus
  // gets a distinct history-level notice rather than a fictional attempt.
  await quiz(other).getByRole('button',{name:'إعادة المحاولة',exact:true}).press('Enter');
  await quiz(other).getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
  const fresh=(await read())[0];
  const newHistory=region.getByText('عرض سجل المحاولات (1)',{exact:true});
  await newHistory.focus();
  await expect(newHistory).toBeFocused();
  const allRemoved=await remove(fresh.attemptId);
  const listNotice=region.getByText('سجلّ المحاولات المقروء لم يعد يحتوي على محاولات لهذا الدرس. ما غيّرنا إجاباتك أو سجّلنا محاولة جديدة.',{exact:true});
  await expect(listNotice).toBeFocused();
  await expect(draft).toBeChecked();
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(allRemoved);
  expect(await learner.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('a restored saved result remains the same attempt until the learner explicitly chooses a newer one',async({context})=>{
  const learner=await context.newPage(),other=await context.newPage();
  const route='/learn/'+slug+'#reader-quiz';
  await learner.setViewportSize({width:320,height:800});
  const quiz=(page:typeof learner)=>page.getByRole('region',{name:'فحص ذاتي للمفاهيم',exact:true});
  const result=(page:typeof learner)=>quiz(page).getByRole('status',{name:/نتيجة .*فحص ذاتي|نتيجة الفحص الذاتي/});
  const read=()=>other.evaluate(({key,slug})=>JSON.parse(localStorage.getItem(key)!).byTopic[slug],{key,slug});
  await other.goto(route);
  await quiz(other).getByRole('radio',{name:answerLabel}).check();
  await quiz(other).getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
  await expect(result(other)).toContainText('صحيح: 1');
  const original=(await read())[0];
  await learner.goto(route);
  await expect(result(learner)).toContainText('صحيح: 1');
  await expect(quiz(learner).getByText(/هاي نتيجة محاولة سابقة/)).toBeVisible();
  const review=quiz(learner).getByRole('button',{name:'راجع السؤال 2',exact:true});
  await review.press('Enter');
  const back=quiz(learner).getByRole('button',{name:'ارجع لملخّص نتيجة الفحص',exact:true});
  await back.focus();
  await expect(back).toBeFocused();

  await quiz(other).getByRole('button',{name:'إعادة المحاولة',exact:true}).press('Enter');
  await quiz(other).getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
  await expect(result(other)).toContainText('بلا إجابة: 2');
  await expect(quiz(learner).getByText('عرض سجل المحاولات (2)',{exact:true})).toBeVisible();
  // The newly read record must not replace the attempt under review.
  await expect(result(learner)).toContainText('صحيح: 1');
  await expect(back).toBeFocused();
  const notice=quiz(learner).getByText(/المحاولة المحفوظة اللي كنت تراجعها لم تعد موجودة/);
  const newer=(await read()).find((a:{attemptId:string})=>a.attemptId!==original.attemptId);
  const remaining=await other.evaluate(({key,slug,id})=>{
    const doc=JSON.parse(localStorage.getItem(key)!);
    doc.byTopic[slug]=doc.byTopic[slug].filter((a:{attemptId:string})=>a.attemptId!==id);
    const raw=JSON.stringify(doc);localStorage.setItem(key,raw);return raw;
  },{key,slug,id:original.attemptId});
  await expect(result(learner)).toHaveCount(0);
  await expect(notice).toBeFocused();
  await expect(notice).toBeInViewport();
  await expect(quiz(learner).locator('input:checked')).toHaveCount(0);
  const openLatest=quiz(learner).getByRole('button',{name:'اعرض آخر محاولة محفوظة',exact:true});
  await openLatest.press('Enter');
  await expect(result(learner)).toContainText('بلا إجابة: 2');
  await expect(result(learner)).toBeFocused();
  await expect(notice).toHaveCount(0);
  expect(await read()).toEqual([newer]);
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(remaining);
  expect(await learner.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('a new result in another tab does not appear over an initially blank quiz, and reading it is explicit',async({context})=>{
  const learner=await context.newPage(),other=await context.newPage();
  const route='/learn/'+slug+'#reader-quiz';
  const quiz=(page:typeof learner)=>page.getByRole('region',{name:'فحص ذاتي للمفاهيم',exact:true});
  const result=(page:typeof learner)=>quiz(page).getByRole('status',{name:/نتيجة .*فحص ذاتي|نتيجة الفحص الذاتي/});
  await learner.goto(route);await other.goto(route);
  const submit=quiz(learner).getByRole('button',{name:'إرسال الإجابات',exact:true});
  await expect(submit).toBeEnabled();
  await submit.focus();
  await quiz(other).getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
  await expect(result(other)).toBeVisible();
  await expect(quiz(learner).getByText('عرض سجل المحاولات (1)',{exact:true})).toBeVisible();
  await expect(result(learner)).toHaveCount(0);
  await expect(submit).toBeFocused();
  const raw=await other.evaluate(key=>localStorage.getItem(key),key);
  const open=quiz(learner).getByRole('button',{name:'اعرض آخر محاولة محفوظة',exact:true});
  await expect(open).toHaveAccessibleDescription(/لا يسجّل محاولة جديدة ولا يغيّر الإجابات/);
  await open.press('Enter');
  await expect(result(learner)).toContainText('بلا إجابة: 2');
  await expect(result(learner)).toBeFocused();
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
});
