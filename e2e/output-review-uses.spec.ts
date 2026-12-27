import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

for (const javaScriptEnabled of [true, false]) {
  test(`later references are collapsed and link back to actual prerequisite sections (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/prd-specification#reader-outputs');
      const outputs = page.locator('#reader-outputs');
      const toggle = outputs.getByText('وين تُذكر مخرجات الدرس لاحقًا؟ (2 مخرجات)', { exact: true });
      const prd = outputs.locator('summary').filter({ hasText: 'مراجع docs/PRD.md (17)' });
      const review = outputs.locator('summary').filter({ hasText: 'مراجع docs/PRD_REVIEW.md (1)' });
      await expect(prd).toBeHidden();
      await toggle.press('Enter');
      await expect(outputs).toContainText('مش ترتيب إجباري');
      const list = outputs.getByRole('list', { name: 'الدروس التي تذكر docs/PRD.md', exact: true });
      await expect(list).toBeHidden();
      await prd.press('Enter');
      await expect(list.getByRole('link')).toHaveCount(17);
      const first = list.getByRole('link').first();
      const last = list.getByRole('link').last();
      await expect(first).toHaveAttribute('href', '/learn/srs#reader-prerequisites');
      await expect(last).toHaveAttribute('href', '/learn/services-selectors#reader-prerequisites');
      for (const link of [first, last]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Tab');
      await expect(first).toBeFocused();
      await expect(list.locator('a[href="/learn/conceptual-domain-model#reader-prerequisites"]')).toHaveCount(1);
      await prd.press('Enter');
      await review.press('Enter');
      const reviewList = outputs.getByRole('list', { name: 'الدروس التي تذكر docs/PRD_REVIEW.md', exact: true });
      await expect(reviewList.getByRole('link')).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await toggle.locator('..').screenshot({ path: testInfo.outputPath('output-uses-320.png') });
      await reviewList.getByRole('link').press('Enter');
      await expect(page).toHaveURL('/learn/srs#reader-prerequisites');
      await expect(page.locator('#reader-prerequisites')).toBeFocused();
      await expect(page.getByRole('region', { name: 'المتطلبات السابقة (إرشادات استرشادية)' })).toContainText('docs/PRD_REVIEW.md');
      await page.goto('/learn/backend-architecture-api-contracts#reader-outputs');
      const apiToggle = outputs.getByText('وين تُذكر مخرجات الدرس لاحقًا؟ (2 مخرجات)', { exact: true });
      await apiToggle.press('Enter');
      await outputs.locator('summary').filter({ hasText: 'مراجع docs/API_CONTRACTS.md (4)' }).press('Enter');
      const api = outputs.getByRole('list', { name: 'الدروس التي تذكر docs/API_CONTRACTS.md', exact: true });
      await expect(api.getByRole('link')).toHaveCount(4);
      await expect(api.getByRole('link').first()).toHaveAttribute('href', '/learn/django-backend#reader-prerequisites');
      await expect(api.getByRole('link').nth(1)).toHaveAttribute('href', '/learn/fastapi-backend#reader-prerequisites');
      await page.goto('/learn/project-portfolio-entry#reader-outputs');
      await expect(outputs.getByText(/وين تُذكر مخرجات الدرس لاحقًا/)).toHaveCount(0);
    } finally { await context.close(); }
  });
}

for (const personal of [false, true]) {
  test(`later references work in the actual extracted ${personal ? 'personal' : 'materials'} ZIP without scripts or network`, async ({ page, browser }, testInfo) => {
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
    const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: personal ? 'تنزيل الحزمة مع سجلاتي' : 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
    const root = testInfo.outputPath('archive');
    const extract = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
    expect(extract.status, extract.stderr).toBe(0);
    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const reader = await context.newPage();
      const requests: string[] = [];
      reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
      await reader.goto(pathToFileURL(root + '/course/topics/prd-specification/lesson.html').href);
      const area = reader.getByRole('complementary', { name: 'وين تُذكر مخرجات الدرس لاحقًا؟' });
      await area.getByText('افتح مراجع المخرجات (2)', { exact: true }).press('Enter');
      await expect(area).toContainText('إذا كانت الحزمة جزئية، المراجع المفقودة لا تظهر هنا');
      const prd = area.getByText('مراجع docs/PRD.md (17)', { exact: true });
      await prd.press('Enter');
      const list = area.getByRole('list', { name: 'الدروس التي تذكر docs/PRD.md', exact: true });
      await expect(list.getByRole('link')).toHaveCount(17);
      const first = list.getByRole('link').first();
      await expect(first).toHaveAttribute('href', '../srs/lesson.html#archive-prerequisites');
      expect((await first.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect((await first.boundingBox())!.width).toBeGreaterThanOrEqual(180);
      await reader.keyboard.press('Tab');
      await expect(first).toBeFocused();
      await prd.press('Enter');
      await area.getByText('مراجع docs/PRD_REVIEW.md (1)', { exact: true }).press('Enter');
      await area.screenshot({ path: testInfo.outputPath('archive-output-uses-320.png') });
      await area.getByRole('list', { name: 'الدروس التي تذكر docs/PRD_REVIEW.md', exact: true }).getByRole('link').press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root + '/course/topics/srs/lesson.html').href + '#archive-prerequisites');
      const toggle = reader.locator('#archive-prerequisites');
      await expect(toggle).toBeFocused();
      if (!(await toggle.locator('..').evaluate(el => (el as HTMLDetailsElement).open))) await toggle.press('Enter');
      await expect(toggle.locator('..')).toContainText('docs/PRD_REVIEW.md');
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(requests).toEqual([]);
    } finally { await context.close(); }
  });
}
