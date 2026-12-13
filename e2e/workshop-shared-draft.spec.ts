import { expect, test, type Page } from '@playwright/test';

const key = 'ai-agents:beginner-workshop:v1';

function workshop(page: Page) {
  const region = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  return {
    region,
    idea: region.getByRole('textbox', { name: 'فكرة المشروع' }),
    remember: region.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' }),
  };
}

async function saveFirstDraft(page: Page) {
  await page.goto('/learn/production/start');
  const view = workshop(page);
  await expect(view.remember).toBeEnabled();
  await view.idea.fill('فكرة المسودة الأولى');
  await view.remember.check();
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), key)).toContain('فكرة المسودة الأولى');
  return view;
}

test('a second open workshop keeps local edits but does not overwrite a newer draft from another tab', async ({ page, context }) => {
  const first = await saveFirstDraft(page);
  const secondPage = await context.newPage();
  await secondPage.goto('/learn/production/start');
  const second = workshop(secondPage);
  await expect(second.idea).toHaveValue('فكرة المسودة الأولى');
  await expect(second.remember).toBeChecked();
  await first.idea.fill('النسخة الأحدث من التبويب الأول');
  await expect(second.region.getByRole('alert')).toContainText('في نسخة أحدث محفوظة');
  await expect(second.remember).not.toBeChecked();
  await expect(second.remember).toBeDisabled();
  await second.idea.fill('ملاحظتي الحالية من التبويب الثاني');
  await second.region.getByRole('button', { name: 'افتح ملخّص الجلسة الحالية' }).press('Enter');
  await expect(second.region.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل', { exact: true })).toBeFocused();
  await expect(second.region.getByRole('textbox', { name: 'نص ملخّص الورشة' })).toHaveValue(/ملاحظتي الحالية من التبويب الثاني/);
  expect(await secondPage.evaluate(key => localStorage.getItem(key), key)).toContain('النسخة الأحدث من التبويب الأول');
});

for (const action of ['save', 'remove'] as const) {
  test(`the workshop checks for a changed saved draft before ${action} even without a storage event`, async ({ page }) => {
    const view = await saveFirstDraft(page);
    const newer = '{"context":{"idea":"نسخة أحدث لم تُحمّل","stack":"","status":""},"completed":[]}';
    await page.evaluate(({ key, newer }) => localStorage.setItem(key, newer), { key, newer });
    if (action === 'save') await view.idea.fill('محاولة حفظ من الحالة الأقدم');
    else await view.remember.uncheck();
    await expect(view.region.getByRole('alert')).toContainText('في نسخة أحدث محفوظة');
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(newer);
    await expect(view.remember).not.toBeChecked();
  });
}
