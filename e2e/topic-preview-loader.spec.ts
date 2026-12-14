import { test, expect, type Page } from '@playwright/test';

test.use({ serviceWorkers: 'block' });
const recentKey = 'engineering_guide_recently_viewed';

function heroPreview(page: Page) {
  return page.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' });
}

async function trackPreviewChunk(page: Page, handle: (url: string) => Promise<'allow' | 'abort'>) {
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('modal-content-area')) {
      if (await handle(route.request().url()) === 'abort') {
        await route.abort();
        return;
      }
    }
    await route.fulfill({ response });
  });
}

test('cancelling a cold preview does not open late or add a visit', async ({ page }) => {
  let requested = 0;
  let modalUrl: string | null = null;
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await trackPreviewChunk(page, async url => {
    requested += 1;
    modalUrl = url;
    await gate;
    return 'allow';
  });

  try {
    await page.goto('/');
    await expect(page.locator('.site-header-sub kbd')).toHaveText('Alt+/');
    expect(requested).toBe(0);
    const opener = heroPreview(page);
    await opener.press('Enter');
    await expect(page.getByRole('status').filter({ hasText: 'جارٍ فتح المعاينة' })).toBeVisible();
    await expect.poll(() => requested).toBeGreaterThan(0);
    expect(await page.evaluate(key => localStorage.getItem(key), recentKey)).toBeNull();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await expect(page.getByText('جارٍ فتح المعاينة', { exact: false })).toBeHidden();
    const loaded = page.waitForEvent('requestfinished', request => request.url() === modalUrl);
    release();
    await loaded;
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    // When the same pending download resolves, only a new request may open it.
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await page.evaluate(key => localStorage.getItem(key), recentKey)).toBeNull();
    await opener.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    await expect(dialog.getByRole('button', { name: 'إغلاق', exact: true })).toBeFocused();
    await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key) || '[]'), recentKey)).toEqual(['project-idea-mvp']);
  } finally {
    release();
  }
});

test('failed preview keeps search available and can recover without a fabricated visit', async ({ page }) => {
  let blocked = true;
  await trackPreviewChunk(page, async () => blocked ? 'abort' : 'allow');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const opener = heroPreview(page);
  await opener.click();
  await expect(page.getByRole('status').filter({ hasText: 'ما تسجّلت زيارة' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#main-content')).not.toHaveAttribute('inert', '');
  expect(await page.evaluate(key => localStorage.getItem(key), recentKey)).toBeNull();
  const options = page.getByRole('group', { name: 'خيارات المعاينة' });
  const fullLesson = options.getByRole('link', { name: 'افتح الدرس الكامل' });
  await expect(fullLesson).toHaveAttribute('href', '/learn/project-idea-mvp');
  await expect(fullLesson).toBeFocused();
  await expect(fullLesson).toHaveAccessibleDescription(/ما تسجّلت زيارة/);
  blocked = false;
  await options.getByRole('button', { name: 'جرّب المعاينة مرة ثانية' }).press('Enter');
  const dialog = page.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
  await expect(dialog.getByRole('button', { name: 'إغلاق', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('an error after a delayed preview load does not interrupt search or hijack Escape', async ({ page }) => {
  let fail!: () => void;
  const gate = new Promise<void>(resolve => { fail = resolve; });
  await trackPreviewChunk(page, async () => {
    await gate;
    return 'abort';
  });
  await page.setViewportSize({ width: 920, height: 800 });
  try {
    await page.goto('/');
    const opener = heroPreview(page);
    await opener.press('Enter');
    await expect(page.getByRole('status').filter({ hasText: 'جارٍ فتح المعاينة' })).toBeVisible();
    const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
    await search.focus();
    await expect(search).toBeFocused();
    fail();
    const status = page.getByRole('status').filter({ hasText: 'ما تسجّلت زيارة' });
    await expect(status).toBeVisible();
    await expect(search).toBeFocused();
    await search.press('Escape');
    await expect(search).toBeFocused();
    await expect(status).toBeVisible();
    const options = page.getByRole('group', { name: 'خيارات المعاينة' });
    await options.getByRole('link', { name: 'افتح الدرس الكامل' }).focus();
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await expect(options).toHaveCount(0);
    expect(await page.evaluate(key => localStorage.getItem(key), recentKey)).toBeNull();
  } finally {
    fail();
  }
});
