import { expect, test } from '@playwright/test';
import { BORROWHUB_SCREEN_ROUTES } from '../src/data/borrowHubScreenRoutes';

test('the six example routes match the inventory, sitemap, file tree, and frontend plan', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  const pairs = Object.entries(BORROWHUB_SCREEN_ROUTES);
  expect(pairs).toHaveLength(6);

  await page.goto('/learn/screen-inventory');
  for (const [id, route] of pairs) {
    const row = page.getByRole('row').filter({ has: page.locator('strong').filter({ hasText: new RegExp('^' + id + '$') }) });
    await expect(row.getByRole('cell').nth(1).locator('code')).toHaveText(route);
  }

  await page.goto('/learn/ux-blueprint');
  await page.getByRole('button', { name: 'نسخ خريطة الموقع', exact: true }).press('Enter');
  const clipboard = () => page.evaluate(() => navigator.clipboard.readText());
  await expect.poll(clipboard).toContain('flowchart TD');
  const sitemap = await clipboard();
  for (const [_, route] of pairs) expect(sitemap).toContain('["' + route + ' (');
  expect(sitemap).not.toContain('"/staff/handover');
  expect(sitemap).not.toContain('"/requests/new');

  await page.goto('/learn/nextjs-app-router');
  await page.getByRole('button', { name: 'نسخ هيكل المسارات', exact: true }).press('Enter');
  await expect.poll(clipboard).toContain('SCR-06');
  const folders = await clipboard();
  for (const [id, route] of pairs) expect(folders).toContain(id + ': ' + route);
  expect(folders).toContain('dashboard/loans/page.tsx');
  expect(folders).toContain('staff/inspections/page.tsx');

  await page.goto('/learn/frontend-architecture-planning');
  const routeTable = page.getByRole('table').filter({ hasText: 'SCR-06' });
  for (const [id, route] of pairs) {
    const row = routeTable.getByRole('row').filter({ hasText: id });
    await expect(row.getByRole('cell').first().locator('code')).toHaveText(route);
  }
  await expect(routeTable).not.toContainText('/admin/inventory');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
