import { expect, test } from '@playwright/test';

test('a lesson exposes source before rendering and lets the keyboard request its preview explicitly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    // Keep the preview outside automatic observation to exercise the explicit path.
    window.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() { return []; }
    } as unknown as typeof IntersectionObserver;
  });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  const rendered = diagram.locator('.mermaid-zoombox svg');
  await expect(rendered).toHaveCount(0);
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  await expect(diagram.locator('pre')).toContainText('flowchart');
  await expect(rendered).toHaveCount(0);
  const viewport = diagram.locator('.mermaid-viewport');
  await viewport.getByRole('button', { name: 'اعرض المخطط الآن' }).press('Enter');
  await expect(viewport).toBeFocused();
  await expect(rendered).toBeVisible();
  await expect(diagram.locator('pre')).toContainText('flowchart');
});

test('a browser without IntersectionObserver still renders the lesson diagram', async ({ page }) => {
  await page.addInitScript(() => { Reflect.deleteProperty(window, 'IntersectionObserver'); });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await expect(diagram.locator('.mermaid-zoombox svg')).toBeVisible();
});
