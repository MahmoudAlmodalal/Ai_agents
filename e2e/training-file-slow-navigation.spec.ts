import { expect, test } from '@playwright/test';
import {expectFastapiCopyOnlyResults} from './support/training-code-inventory';

const directory = '/learn/training-files';
const query = 'FaStApI';
const reader = '/learn/fastapi-backend#fastapi-response-boundary-proof';

test.use({ serviceWorkers: 'block' });

test('a held copy-only code transition offers the direct reader while preserving mixed result state', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  let entered = false;
  let release: () => void = () => {};
  let downloads = 0;
  page.on('download', () => downloads++);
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
    const search = page.getByRole('search', { name: 'بحث أسماء ملفات التدريب' });
    const field = search.getByRole('searchbox');
    const files = search.locator('a[data-file-result]');
    const code = search.locator('a[data-training-code-result]');
    await field.fill(query);
    await expect(files).toHaveCount(1);
    const path = files.first().locator('..').locator('[data-extracted-path]');
    await files.first().locator('..').locator('summary').press('Enter');
    await expect(path).toBeVisible();
    await search.getByRole('button', { name: /^اعرض أمثلة الكود المطابقة أيضًا/ }).press('Enter');
    await expectFastapiCopyOnlyResults(code);
    const link = code.filter({ hasText: 'response_model' }).first();
    await expect(link).toHaveAttribute('href', reader);
    await expect(link).not.toHaveAttribute('download');
    await link.press('Enter');
    await expect.poll(() => entered).toBe(true);
    await expect(page).toHaveURL(directory);
    const pending = search.locator('[data-training-code-pending]');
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
    await expect(fresh.locator('#fastapi-response-boundary-proof')).toBeFocused();
    expect(new URL(fresh.url()).search).toBe('');
    await expect(page).toHaveURL(directory);
    await expect(field).toHaveValue(query);
    await expect(path).toBeVisible();
    await expectFastapiCopyOnlyResults(code);
    await fresh.close();
    await link.focus();
    release();
    await expect(page).toHaveURL(reader);
    await page.goBack();
    await expect(page).toHaveURL(directory);
    await expect(field).toHaveValue(query);
    await expect(path).toBeVisible();
    await expect(search.getByRole('button', { name: /^أخفِ أمثلة الكود المطابقة/ })).toHaveAttribute('aria-expanded', 'true');
    await expect(link).toBeFocused();
    await expectFastapiCopyOnlyResults(code);
    await expect(pending).toHaveCount(0);
    expect(downloads).toBe(0);
    expect(await page.evaluate(() => JSON.stringify([history.state, {...sessionStorage},{...localStorage}]))).not.toContain(query);
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  } finally {
    release();
    await context.unrouteAll({ behavior: 'wait' });
  }
});

test('modified-click on a code reference keeps the original filename search and does not announce a transition', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(directory);
  const search = page.getByRole('search', { name: 'بحث أسماء ملفات التدريب' });
  const field = search.getByRole('searchbox');
  await field.fill('fastapi_response_boundary_lab.py');
  const link = search.locator('a[data-training-code-result]');
  await expect(link).toHaveAttribute('href', reader);
  const [fresh] = await Promise.all([context.waitForEvent('page'), link.click({ modifiers: ['Control'] })]);
  await expect(fresh).toHaveURL(reader);
  await expect(page).toHaveURL(directory);
  await expect(field).toHaveValue('fastapi_response_boundary_lab.py');
  await expect(search.locator('[data-training-code-pending]')).toHaveCount(0);
  await fresh.close();
});
