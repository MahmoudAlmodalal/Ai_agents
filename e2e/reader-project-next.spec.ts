import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`after the explanation, project steps and project review are separate destinations (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      const route = '/learn/project-idea-mvp';
      await page.goto(route);
      const path = page.getByRole('navigation', { name: 'بعد الشرح: طبّق وراجع' });
      await expect(path).toContainText('إجابات فحص المفاهيم ما بتغني عن دليل من مشروعك');
      const steps = path.getByRole('link', { name: 'ارجع لخطوات تطبيق الدرس' });
      const review = path.getByRole('link', { name: 'راجع مخرجات تمرينك' });
      for (const link of [steps, review]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await steps.press('Enter');
      await expect(page).toHaveURL(route + '#reader-steps');
      await expect(page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك', exact: true })).toBeFocused();
      await review.press('Enter');
      await expect(page).toHaveURL(route + '#reader-rubric');
      await expect(page.getByRole('heading', { name: 'مراجعة ذاتية لمخرجات التمرين' })).toBeFocused();
      await expect(page.getByRole('heading', { name: 'مخرجات المشروع لمراجعتها' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
