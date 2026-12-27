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
