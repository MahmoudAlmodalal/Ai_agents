import { expect, test } from '@playwright/test';

const directory = '/learn/examples';
const filename = 'fastapi_merged_invariant_lab.py';
const reader = '/learn/fastapi-backend#fastapi-merged-invariant-proof';

test.use({ serviceWorkers: 'block' });

test('a held reader transition exposes a direct new-tab link without losing the normal Back state', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  let entered = false;
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await context.route(url => url.origin === origin && url.pathname === '/learn/fastapi-backend', async route => {
    const request = route.request();
    if (request.isNavigationRequest() || !(request.headers().rsc === '1' || new URL(request.url()).searchParams.has('_rsc'))) {
      await route.continue();
      return;
    }
    entered = true;
    await gate;
    await route.continue().catch(() => {});
  });
  try {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(directory);
    const search = page.getByRole('search', { name: 'بحث أمثلة وأقسام الشرح' });
    const field = search.getByRole('searchbox');
    const filter = search.getByRole('button', { name: 'فقط العناوين اللي فيها اسم ملف كود' });
    const link = search.locator('a[data-example-result]');
    await field.fill(filename);
    await filter.press('Enter');
    await expect(link).toHaveAttribute('href', reader);
    await field.press('Enter');
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect.poll(() => entered).toBe(true);
    await expect(page).toHaveURL(directory);
    const pending = search.locator('[data-example-pending]');
    await expect(pending.getByRole('status')).toContainText('طلب فتح المثال بدأ');
    const direct = pending.getByRole('link', { name: 'افتح الدرس مباشرةً في تبويب جديد' });
    await expect(direct).toHaveAttribute('href', reader);
    await expect(direct).toHaveAttribute('target', '_blank');
    expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(link).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(direct).toBeFocused();
    const [fresh] = await Promise.all([context.waitForEvent('page'), direct.press('Enter')]);
    await expect(fresh).toHaveURL(reader);
    await expect(fresh.locator('#fastapi-merged-invariant-proof')).toBeFocused();
    expect(new URL(fresh.url()).search).toBe('');
    await expect(page).toHaveURL(directory);
    await expect(field).toHaveValue(filename);
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await fresh.close();
    await link.focus();
    release();
    await expect(page).toHaveURL(reader);
    await expect(page.locator('#fastapi-merged-invariant-proof')).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(directory);
    await expect(field).toHaveValue(filename);
    await expect(filter).toHaveAttribute('aria-pressed', 'true');
    await expect(link).toBeFocused();
    await expect(pending).toHaveCount(0);
    expect(await page.evaluate(() => JSON.stringify([history.state, {...sessionStorage}, {...localStorage}]))).not.toContain(filename);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    release();
    await context.unrouteAll({ behavior: 'wait' });
  }
});

test('a modified-click opens its reader without announcing a same-tab transition', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(directory);
  const search = page.getByRole('search', { name: 'بحث أمثلة وأقسام الشرح' });
  const field = search.getByRole('searchbox');
  await field.fill(filename);
  const link = search.locator('a[data-example-result]');
  await expect(link).toHaveAttribute('href', reader);
  const [fresh] = await Promise.all([context.waitForEvent('page'), link.click({ modifiers: ['Control'] })]);
  await expect(fresh).toHaveURL(reader);
  await expect(page).toHaveURL(directory);
  await expect(field).toHaveValue(filename);
  await expect(search.locator('[data-example-pending]')).toHaveCount(0);
  expect(await page.evaluate(() => JSON.stringify([history.state, {...sessionStorage}, {...localStorage}]))).not.toContain(filename);
  await fresh.close();
});
