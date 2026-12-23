import { expect, test } from '@playwright/test';

const route = '/learn/spec-kit-workflow';
const id = 'spec-change-impact-example';
const title = 'مثال: تغيّر شرط بعد اعتماد الخطة، هل نكمل المهام القديمة؟';
const blank = ['Feature / change ID:', 'Proposal and reason:', 'Approval status / decision reference:', 'Previous spec revision / new spec revision:', 'Changed acceptance criterion (old / new):', 'Affected plan sections:', 'Affected task IDs / dependencies:', 'Historical evidence / revision:', 'New test input / expected result:', 'Regression checks and unaffected scope:', 'Consistency review / approval:', 'Observed result / tested build:', 'Status: Not Run', 'Remaining questions:'].map(row => '- ' + row).join('\n');

for (const javaScriptEnabled of [true, false]) {
  test(`versioned Spec Kit change review stays explicit and copyable (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const section = page.getByRole('region', { name: title, exact: true });
      await expect(section.getByRole('heading', { name: title })).toBeFocused();
      await expect(section).toContainText('ليس قرارًا جديدًا في PRD الحقيقي');
      const details = section.locator(':scope > details');
      await expect(details).not.toHaveAttribute('open', '');
      const summary = details.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      for (const value of ['V2 مقترح فقط', 'الخطة ليست جاهزة للتنفيذ', 'T-03', 'TEST-01', 'BH-01', 'BH-02', 'BH-03', 'دليلًا تاريخيًا', 'V2 لم يُشغّل بعد']) {
        await expect(details).toContainText(value);
      }
      const code = section.locator('pre code');
      const text = '# Feature change review\n' + blank;
      expect(await code.textContent()).toBe(text);
      const button = section.getByRole('button', { name: 'نسخ سجل مراجعة تغيير المواصفة' });
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await expect(button).toBeVisible();
        await button.press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(text);
      } else {
        await expect(button).toBeHidden();
        await expect(code).toBeVisible();
      }
      await expect(section.getByRole('link', { name: 'راجع مثال جاهزية المهام في الموضوع 34' })).toHaveAttribute('href', '/learn/frontend-architecture-planning#frontend-task-readiness-example');
      await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page).toHaveURL(route + '#reader-example-index-link-' + id);
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
