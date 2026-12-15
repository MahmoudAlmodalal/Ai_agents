import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the starter distinguishes expected results and opens the blank evidence worksheet (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start');
      const example = page.getByRole('region', { name: 'كيف تحوّل فكرة عامة لأول ميزة؟' });
      const check = example.getByRole('listitem').last();
      await expect(check).toContainText('ظاهر مرة واحدة وبالموعد نفسه');
      await expect(check).toContainText('تضلّ القائمة مثل ما كانت، حتى بعد تحديث الصفحة');
      await expect(example).toContainText('هاي نتائج متوقّعة، مش نتائج اختبار مشروعك');
      await expect(example).toContainText('بقاءه بعد التحديث ما تفحّص');
      const jump = example.getByRole('link', { name: 'افتح قالب توثيق نتائج الاختبار' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      const summary = page.locator('summary#qa-evidence-worksheet');
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      const panel = summary.locator('..');
      if (!(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(worksheet).toBeVisible();
      await expect(worksheet).not.toHaveValue(/واجب البرمجة/);
      await expect(panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('a beginner can distinguish local persistence from server evidence and open the exact lesson without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start');
    const starter = page.getByRole('region', { name: 'كيف تحوّل فكرة عامة لأول ميزة؟' });
    const summary = starter.getByText('الواجب بقي بعد تحديث الصفحة. وين انحفظ؟', { exact: true });
    expect((await summary.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    const decision = summary.locator('..');
    await expect(decision).toHaveAttribute('open', '');
    await expect(decision).toContainText('خيار كافٍ لنسخة أولى');
    await expect(decision).toContainText('تحديث الصفحة بنفس المتصفح مش كفاية');
    await expect(decision).toContainText('بمعرّفه، مش بالعنوان لحاله');
    await expect(decision).toContainText('ما بتحدّد لحالها نوع التخزين');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    const link = decision.getByRole('link', { name: 'شوف مثال الفرق بين حفظ المتصفح والخادم' });
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-browser-storage');
    const destination = page.locator('#clean-start-browser-storage');
    await expect(destination).toBeFocused();
    await expect(destination).toBeInViewport();
    const example = destination.locator('..');
    if (!(await example.evaluate((node: HTMLDetailsElement) => node.open))) await destination.press('Enter');
    await expect(example.getByText(/فتح تبويب ثاني على نفس الملف الشخصي مش تجربة مستقلة/)).toBeVisible();
    await expect(example.getByText(/إذا الحفظ محلي عمدًا/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
