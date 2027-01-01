import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { PROJECT_STARTER_DRAFTS } from '../src/data/projectStarterDrafts';

test.describe('Prompt Track (Build from Scratch) Journey', () => {
  test('renders 34 numbered steps in default list view, separates supporting sections, and allows grid toggle', async ({ page }) => {
    await page.goto('/prompts');
    await expect(page.getByRole('heading', { level: 1, name: 'مكتبة البرومبتات' })).toBeVisible();

    // Verify view toggle is present and list view is selected by default
    const listViewBtn = page.getByRole('button', { name: 'قائمة مرقّمة' });
    const gridViewBtn = page.getByRole('button', { name: 'شبكة' });
    await expect(listViewBtn).toBeVisible();
    await expect(gridViewBtn).toBeVisible();
    await expect(listViewBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(gridViewBtn).toHaveAttribute('aria-pressed', 'false');

    // Verify ordered list contains the 34 build steps
    const listSection = page.locator('ol[aria-label="مسار البرومبتات لبناء المشروع خطوة بخطوة"]');
    await expect(listSection).toBeVisible();
    const stepLinks = listSection.locator('a[href^="/prompts/"]');
    await expect(stepLinks).toHaveCount(34);

    // Verify first step is Grill Me (Step 1)
    const firstStep = stepLinks.first();
    await expect(firstStep).toContainText('1');
    await expect(firstStep).toContainText('Grill Me: استكشاف المنتج');
    await expect(firstStep).toContainText('تحسم فكرة مشروعك بسؤال واحد في كل مرة قبل أن تكتب سطر كود.');

    // Verify step 22 is marked optional (Stitch MCP)
    const optionalStep = listSection.locator('a[href="/prompts/prompt-22-stitch-mcp-connection-verification"]');
    await expect(optionalStep).toBeVisible();
    await expect(optionalStep).toContainText('اختياري');

    // Verify step 34 is handoff (Step 34)
    const lastStep = stepLinks.last();
    await expect(lastStep).toContainText('34');
    await expect(lastStep).toContainText('تسليم GitHub');

    // Verify supporting templates section (A/B/C/D cheatsheet core)
    await expect(page.getByRole('heading', { level: 2, name: 'قوالب مساعدة تتكرر مع كل خطوة' })).toBeVisible();
    const templateCards = page.locator('section[aria-labelledby="prompt-templates"] a[href^="/prompts/"]');
    await expect(templateCards).toHaveCount(4);

    // Verify supplementary examples section
    await expect(page.getByRole('heading', { level: 2, name: 'أمثلة مكمّلة — غير مرقّمة' })).toBeVisible();
    const exampleCards = page.locator('section[aria-labelledby="prompt-examples"] a[href^="/prompts/"]');
    await expect(exampleCards).toHaveCount(4);

    // Toggle to Grid View
    await gridViewBtn.click();
    await expect(gridViewBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(listViewBtn).toHaveAttribute('aria-pressed', 'false');
    await expect(listSection).not.toBeVisible();

    // Verify grid cards exist
    const gridCards = page.locator('section[aria-labelledby="prompt-build-path"] a[href^="/prompts/"]');
    await expect(gridCards).toHaveCount(34);

    // Toggle back to List View
    await listViewBtn.click();
    await expect(listViewBtn).toHaveAttribute('aria-pressed', 'true');
    await expect(listSection).toBeVisible();
  });

  test('searches and filters by Arabic benefit and title smoothly', async ({ page }) => {
    await page.goto('/prompts');
    const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });

    // Search by Arabic title/benefit term
    await search.fill('استكشاف المنتج');
    const stepLinks = page.locator('ol[aria-label="مسار البرومبتات لبناء المشروع خطوة بخطوة"] a[href^="/prompts/"]');
    await expect(stepLinks).toHaveCount(1);
    await expect(stepLinks.first()).toContainText('Grill Me: استكشاف المنتج');

    // Clear search
    await search.fill('');
    await expect(stepLinks).toHaveCount(34);
  });

  test('navigates from step details to the next sequential step in the track', async ({ page }) => {
    // Open step 1
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');

    // Verify step badge in header
    await expect(page.getByText('الخطوة 1 من 34')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'Grill Me: استكشاف المنتج' })).toBeVisible();
    await expect(page.getByText('تحسم فكرة مشروعك بسؤال واحد في كل مرة قبل أن تكتب سطر كود.')).toBeVisible();

    // Click next step navigation link
    const nextStepLink = page.getByRole('link', { name: /الخطوة التالية في المسار/ });
    await expect(nextStepLink).toBeVisible();
    await expect(nextStepLink).toContainText('توليد PRD بعد Grill Me');
    await nextStepLink.click();

    // Assert navigated to step 2
    await expect(page).toHaveURL(/\/prompts\/prompt-02-generate-prd-after-grill-me$/);
    await expect(page.getByText('الخطوة 2 من 34')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: 'توليد PRD بعد Grill Me' })).toBeVisible();
  });

  test('displays supporting badge for non-numbered supporting prompts', async ({ page }) => {
    await page.goto('/prompts/cheatsheet-a-prepare-and-execute');
    await expect(page.getByText('برومبت مساند')).toBeVisible();
    await expect(page.getByText(/الخطوة \d+ من 34/)).not.toBeVisible();
  });
});

test('generator section links are bookmarkable without including local project details', async ({ page, browser }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/prompts');
  const navigation = page.getByRole('navigation', { name: 'أقسام مكتبة البرومبتات' });
  const link = navigation.getByRole('link', { name: /السقالات التفاعلية ومولّد الباك إند/ });
  const catalog = navigation.getByRole('link', { name: /كتالوج برومبتات المسار/ });
  await expect(catalog).toHaveAttribute('aria-current', 'location');
  await expect(link).toHaveAttribute('href', '#backend-generator');
  await link.press('Enter');
  await expect(page).toHaveURL(/\/prompts#backend-generator$/);
  await expect(link).toHaveAttribute('aria-current', 'location');
  await expect(page.locator('#backend-generator')).toBeFocused();
  const title = page.getByRole('heading', { name: 'مولّد برومبتات الباك إند المخصصة لمشروعك' });
  await expect(title).toBeInViewport();
  const name = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
  const domain = page.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true });
  await name.fill('');
  await domain.fill('A local-only classroom example');
  const publicUrl = page.url();
  expect(new URL(publicUrl).search).toBe('');
  expect(publicUrl).not.toContain('classroom');

  await page.goBack();
  await expect(catalog).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('searchbox', { name: 'ابحث في البرومبتات' })).toBeVisible();
  await page.goForward();
  await expect(name).toHaveValue('');
  await expect(domain).toHaveValue('A local-only classroom example');
  await page.reload();
  await expect(title).toBeInViewport();
  await expect(name).toHaveValue('');

  const visitor = await browser.newPage({ viewport: { width: 375, height: 812 } });
  try {
    await visitor.goto(publicUrl);
    await expect(visitor.getByRole('heading', { name: 'مولّد برومبتات الباك إند المخصصة لمشروعك' })).toBeInViewport();
    await expect(visitor.getByRole('textbox', { name: 'اسم المشروع', exact: true })).toHaveValue('BorrowHub');
    await expect(visitor.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true })).not.toHaveValue('A local-only classroom example');
  } finally {
    await visitor.close();
  }
});

test('the generator link offers the original backend starter for copy and download without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/python-backend-foundation');
    await page.getByRole('link', { name: 'افتح مولّد برومبتات الباك إند', exact: true }).press('Enter');
    await expect(page).toHaveURL('/prompts#backend-generator');
    const fallback = page.getByRole('region', { name: 'قالب تخطيط الباك إند بدون JavaScript' });
    await expect(fallback).toBeInViewport();
    await expect(fallback).toContainText('إذا كنت اخترت Django');
    const source = fallback.getByRole('textbox', { name: 'نص برومبت التخطيط للنسخ اليدوي' });
    await expect(source).toHaveValue(/\[PROJECT_NAME\].*\[DOMAIN_SUMMARY\].*\[TARGET_USERS\]/);
    await expect(source).toHaveValue(/في 7 مراحل/);
    await expect(source).toHaveValue(/لا تكتب أي كود تنفيذي الآن/);
    await expect(source).not.toHaveValue(/BorrowHub/);
    await source.press('Control+a');
    expect(await source.evaluate((field: HTMLTextAreaElement) => field.selectionEnd - field.selectionStart)).toBe((await source.inputValue()).length);
    const download = fallback.getByRole('link', { name: 'نزّل نص قالب تخطيط الباك إند' });
    await expect(download).toHaveAccessibleDescription(/نفس النص الأصلي.*ما فيه بيانات مشروعك/);
    expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await context.setOffline(true);
    const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
    expect(file.suggestedFilename()).toBe('django-backend-planning.txt');
    expect(await readFile(await file.path(), 'utf8')).toBe(await source.inputValue());
    await expect(page).toHaveURL('/prompts#backend-generator');
    await fallback.getByRole('link', { name: 'ارجع لكتالوج البرومبتات' }).press('Enter');
    await expect(page).toHaveURL('/prompts#prompt-catalog');
    await expect(page.locator('#prompt-catalog')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('existing catalog fragments still open their original sections from the generator', async ({ page }) => {
  await page.goto('/prompts#backend-generator');
  await expect(page.locator('#backend-generator')).toBeVisible();
  await page.evaluate(() => { window.location.hash = 'prompt-templates'; });
  await expect(page.getByRole('link', { name: /كتالوج برومبتات المسار/ })).toHaveAttribute('aria-current', 'location');
  await expect(page.getByRole('heading', { name: 'قوالب مساعدة تتكرر مع كل خطوة' })).toBeInViewport();
  await expect(page.locator('#backend-generator')).toHaveCount(0);
});

test('catalog search handles Arabic spelling, exact step and source numbers, and slug lookup', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const entries = page.locator('#prompt-catalog a[href^="/prompts/"]');
  const stitch = '/prompts/prompt-22-stitch-mcp-connection-verification';
  await expect(search).toHaveAccessibleDescription(/رقم النص في المصدر/);

  await search.fill('إسْتِكْشَاف الْمُنْتَج');
  await expect(entries.filter({ hasText: 'Grill Me' }).first()).toHaveAttribute('href', '/prompts/prompt-01-grill-me-product-discovery');

  await search.fill('٢٢');
  await expect(entries).toHaveCount(1);
  await expect(entries.first()).toHaveAttribute('href', stitch);
  await expect(entries.first()).toContainText('اختياري');
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  await operation.selectOption('توليد مخطط');
  await expect(page.getByRole('heading', { name: 'في نتائج مطابقة مخفيّة بالتصفية' })).toBeVisible();
  await operation.selectOption('all');
  await expect(entries).toHaveCount(1);

  await search.fill('۲۶');
  await expect(entries).toHaveCount(1);
  await expect(entries.first()).toHaveAttribute('href', '/prompts/prompt-31-frontend-phased-implementation-plan');
  await search.fill('برومبت ٢٦');
  await expect(entries).toHaveCount(1);
  await expect(entries.first()).toHaveAttribute('href', '/prompts/prompt-26-select-next-implementation-phase');

  await search.fill('prompt-22-stitch-mcp-connection-verification');
  await expect(entries).toHaveCount(1);
  await expect(entries.first()).toHaveAttribute('href', stitch);
  await search.fill('');
  await expect(page.locator('ol[aria-label="مسار البرومبتات لبناء المشروع خطوة بخطوة"] a')).toHaveCount(34);
});

test('step, source number and optional status are labelled consistently across library views', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/prompts');
  const step = page.locator('#prompt-catalog a[href="/prompts/prompt-31-frontend-phased-implementation-plan"]');
  const optional = page.locator('#prompt-catalog a[href="/prompts/prompt-22-stitch-mcp-connection-verification"]');
  const template = page.locator('#prompt-catalog a[href="/prompts/cheatsheet-a-prepare-and-execute"]');

  for (const view of ['قائمة مرقّمة', 'شبكة']) {
    await page.getByRole('button', { name: view, exact: true }).click();
    await expect(step.getByText('الخطوة 26', { exact: true })).toBeVisible();
    await expect(step.getByText('رقم البرومبت في المصدر: 31', { exact: true })).toBeVisible();
    await expect(step).toHaveAccessibleName(/الخطوة 26.*رقم البرومبت في المصدر: 31/);
    await expect(optional.getByText('الخطوة 22', { exact: true })).toBeVisible();
    await expect(optional.getByText('خطوة اختيارية', { exact: true })).toBeVisible();
    await expect(template.getByText('القالب A', { exact: true })).toBeVisible();
    await expect(template).not.toContainText(/الخطوة[ ]+[0-9]+/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }

  await step.click();
  const header = page.locator('header').filter({ has: page.getByRole('heading', { level: 1 }) });
  await expect(header.getByText('الخطوة 26 من 34', { exact: true })).toBeVisible();
  await expect(header.getByText('رقم البرومبت في المصدر: 31', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: /الخطوة التالية في المسار/ })).toHaveAttribute('href', '/prompts/prompt-26-select-next-implementation-phase');
});

test('returns to the same prompt result, search, filters and view without storing them in the URL', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const grid = page.getByRole('button', { name: 'شبكة', exact: true });
  const result = page.locator('a[href="/prompts/prompt-22-stitch-mcp-connection-verification"]');

  await search.fill('برومبت ٢٢');
  await operation.selectOption('تحليل فقط');
  await grid.click();
  await expect(result).toHaveCount(1);
  await result.press('Enter');
  await expect(page).toHaveURL(/\/prompts\/prompt-22-stitch-mcp-connection-verification$/);
  const bottomReturn = page.getByRole('link', { name: 'ارجع لقائمة البرومبتات', exact: true });
  expect((await bottomReturn.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await bottomReturn.press('Enter');
  await expect(page).toHaveURL('/prompts#prompt-catalog');
  await expect(search).toHaveValue('برومبت ٢٢');
  await expect(operation).toHaveValue('تحليل فقط');
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await expect(result).toBeFocused();
  await expect(result).toBeInViewport();

  await result.press('Enter');
  await expect(page).toHaveURL(/\/prompts\/prompt-22-stitch-mcp-connection-verification$/);
  await page.goBack();
  await expect(search).toHaveValue('برومبت ٢٢');
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await expect(result).toBeFocused();
  expect(await page.evaluate(() => location.search)).toBe('');
  expect(await page.evaluate(() => JSON.stringify([Object.entries(localStorage), Object.entries(sessionStorage)]))).not.toContain('برومبت ٢٢');
  await page.reload();
  await expect(search).toHaveValue('');
  await expect(grid).toHaveAttribute('aria-pressed', 'false');
});

test('the catalog has useful section links instead of dead search controls without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/prompts');
    await expect(page.getByRole('searchbox', { name: 'ابحث في البرومبتات' })).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'طريقة العرض' })).toHaveCount(0);
    const nav = page.getByRole('navigation', { name: 'انتقل داخل كتالوج البرومبتات' });
    await expect(nav.getByRole('link')).toHaveCount(3);
    for (const [name, id] of [
      ['خطوات البناء', 'prompt-build-path'], ['القوالب المساعدة', 'prompt-templates'], ['الأمثلة المكمّلة', 'prompt-examples'],
    ]) {
      const jump = nav.getByRole('link', { name: new RegExp(name) });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(`/prompts#${id}`);
      await expect(page.locator(`#${id}`)).toBeFocused();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
    const templates = nav.getByRole('link', { name: /القوالب المساعدة/ });
    await templates.press('Enter');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const card = page.getByRole('region', { name: 'قوالب مساعدة تتكرر مع كل خطوة' }).getByRole('link').first();
    const target = (await card.getAttribute('href'))!;
    expect(target).toMatch(/^\/prompts\/[^/]+$/);
    await card.press('Enter');
    await expect(page).toHaveURL(target);
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('section jumps follow current filters and Back restores a result from the section anchor', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/prompts');
  const source = page.getByRole('combobox', { name: 'صفِّ حسب نوع المصدر' });
  await source.selectOption('cheatsheet-core');
  const nav = page.getByRole('navigation', { name: 'انتقل داخل كتالوج البرومبتات' });
  await expect(nav.getByRole('link')).toHaveCount(1);
  await nav.getByRole('link', { name: /القوالب المساعدة/ }).press('Enter');
  await expect(page.locator('#prompt-templates')).toBeFocused();
  await expect(page).toHaveURL('/prompts#prompt-templates');
  const card = page.getByRole('region', { name: 'قوالب مساعدة تتكرر مع كل خطوة' }).getByRole('link').first();
  const href = (await card.getAttribute('href'))!;
  await card.press('Enter');
  await expect(page).toHaveURL(href);
  await page.goBack();
  await expect(page).toHaveURL('/prompts#prompt-templates');
  await expect(source).toHaveValue('cheatsheet-core');
  await expect(card).toBeFocused();
});

test('numbered prompt navigation keeps optional and final steps honest without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const nav = page.getByRole('navigation', { name: 'التنقل بين خطوات البرومبتات' });
    const previous = nav.getByRole('link', { name: /الخطوة السابقة في المسار/ });
    const next = nav.getByRole('link', { name: /الخطوة التالية في المسار/ });
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    await expect(previous).toHaveCount(0);
    await expect(next).toHaveAttribute('href', '/prompts/prompt-02-generate-prd-after-grill-me');
    await page.goto('/prompts/prompt-21-visual-ux-audit');
    await expect(next).toContainText('اختيارية');
    expect((await next.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await next.press('Enter');
    await expect(page).toHaveURL('/prompts/prompt-22-stitch-mcp-connection-verification');
    await expect(previous).toHaveAttribute('href', '/prompts/prompt-21-visual-ux-audit');
    await expect(next).toHaveAttribute('href', '/prompts/prompt-23-extract-design-md-from-stitch');
    await page.goto('/prompts/prompt-30-github-handoff');
    await expect(next).toHaveCount(0);
    await expect(nav).toContainText('فتحه لا يعني');
    await previous.press('Enter');
    await expect(page).toHaveURL('/prompts/stage-example-deployment');
    await expect(page.getByText('الخطوة 33 من 34')).toBeVisible();
    await nav.getByRole('link', { name: 'افتح فهرس الخطوات المرقّمة' }).press('Enter');
    await expect(page).toHaveURL('/prompts#prompt-build-path');
    await expect(page.locator('#prompt-build-path')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
// Clipboard behavior is simulated; the preview text and focus are read from the browser.
for (const delayed of [false, true]) {
  test(`the backend prompt manual fallback is honest and preserves newer focus (delayed ${delayed})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript((waitForSignal) => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => new Promise((_resolve, reject) => {
        if (waitForSignal) window.addEventListener('fixture-clipboard-reject', () => reject(new Error('blocked')), { once: true });
        else reject(new Error('blocked'));
      }) } });
      if (!waitForSignal) HTMLTextAreaElement.prototype.select = function () { this.setSelectionRange(0, 0); };
    }, delayed);
    await page.goto('/prompts#backend-generator');
    const copy = page.getByRole('button', { name: 'نسخ البرومبت 1', exact: true });
    await expect(copy).toBeEnabled();
    const panel = page.locator('#backend-generator');
    const original = await panel.locator('pre code').first().textContent();
    await copy.press('Enter');
    const next = page.getByRole('button', { name: 'إخفاء النص', exact: true }).first();
    if (delayed) {
      await page.keyboard.press('Tab');
      await expect(next).toBeFocused();
      await page.evaluate(() => window.dispatchEvent(new Event('fixture-clipboard-reject')));
    }
    const source = page.getByRole('textbox', { name: 'نص البرومبت 1 للنسخ اليدوي', exact: true });
    await expect(source).toHaveValue(original!);
    const status = page.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true });
    await expect(status).toHaveText('تعذّر النسخ التلقائي. حدّد النص أدناه وانسخه يدويًا.');
    if (delayed) await expect(next).toBeFocused();
    await page.getByRole('button', { name: 'تحديد نص البرومبت 1', exact: true }).press('Enter');
    await expect(source).toBeFocused();
    expect(await source.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(delayed ? original : '');
    if (delayed) await expect(status).toHaveText('تعذّر النسخ التلقائي. النص محدد لتنسخه يدويًا.');
    else await expect(status).toHaveText('تعذّر النسخ التلقائي. حدّد النص أدناه وانسخه يدويًا.');
  });
}

test('prompt details link to their exact numbered or reference card without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const [slug, section] of [
      ['prompt-22-stitch-mcp-connection-verification', 'prompt-build-path'],
      ['cheatsheet-a-prepare-and-execute', 'prompt-templates'],
      ['stage-example-prd-planning', 'prompt-examples'],
    ]) {
      await page.goto(`/prompts/${slug}`);
      const link = page.getByRole('link', { name: 'شوف مكان هذا البرومبت في المكتبة' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(`/prompts#catalog-card-${slug}`);
      const card = page.locator(`section[aria-labelledby="${section}"] #catalog-card-${slug}`);
      await expect(card).toHaveAttribute('href', `/prompts/${slug}`);
      await expect(card).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

test('the PRD prompt leads to the blank decision log without treating open inputs as requirements', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/prompts/prompt-02-generate-prd-after-grill-me');
    await page.getByRole('navigation', { name: 'داخل صفحة البرومبت' }).getByRole('link', { name: 'راجع المدخلات والمخرجات' }).press('Enter');
    const inputs = page.getByRole('region', { name: 'مدخلات البرومبت ومخرجاته' });
    await expect(inputs).toBeFocused();
    const practice = inputs.getByRole('region', { name: 'قبل كتابة الـPRD: فرّق بين القرار والسؤال' });
    await expect(practice).toContainText('اعتمادًا يدويًا قبل تقديم طلب استعارة');
    await expect(practice).toContainText('هل الطالب يتلقى إشعارًا عند اعتماد الحساب؟');
    await expect(practice).toContainText('لا تفترض إن الإشعار جزء من أول نسخة');
    await expect(practice).toContainText('بدل ما تلصق المحادثة كاملة');
    await expect(practice).toContainText('اسم الطالب ورقمه مش جزء من القاعدة');
    await expect(practice).toContainText('أعطِ الوكيل ملخّصًا مسموحًا، مش رابطًا خاصًا أو بيانات دخول');
    const log = practice.getByRole('link', { name: 'افتح مسودة سجل القرارات قبل كتابة الـPRD' });
    expect((await log.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await log.press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const draft = page.locator('#starter-decisions-log');
    await expect(draft).toBeFocused();
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    const blank = PROJECT_STARTER_DRAFTS.find(item => item.id === 'starter-decisions-log')!;
    await expect(draft.locator('..').locator('pre')).toHaveText(blank.markdown, { useInnerText: true });
  } finally {
    await context.close();
  }
});


test('the PRD review keeps a new deadline separate from correcting a documented rule', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/prompts/prompt-03-prd-review');
    await page.getByRole('navigation', { name: 'داخل صفحة البرومبت' }).getByRole('link', { name: 'راجع المدخلات والمخرجات', exact: true }).press('Enter');
    const practice = page.getByRole('region', { name: 'وين تكتب ملاحظة المراجعة؟' });
    await expect(practice).toContainText('اكتب موضع التعارض ومرجع القرار');
    await expect(practice).toContainText('الاعتماد خلال يوم');
    await expect(practice).toContainText('سجّل المدة كسؤال منفصل لصاحب القرار');
    const missingSource = practice.locator('summary').filter({ hasText: 'الوثيقة فتحت، بس مرجع القرار ما فتح' });
    expect((await missingSource.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await missingSource.press('Enter');
    await expect(missingSource).toBeFocused();
    const caseNotes = missingSource.locator('..');
    await expect(caseNotes.getByText(/المقارنة لم تُنفّذ: تعذّر الوصول لمرجع القرار/)).toBeVisible();
    await expect(caseNotes).toContainText('مش «لا يوجد قرار»');
    await expect(caseNotes).toContainText('مقتطفًا مسموحًا يبيّن القاعدة ومعرّفها');
    await expect(caseNotes).toContainText('ما تحتاج بيانات دخوله أو نقل الملف الخاص');
    const link = practice.getByRole('link', { name: 'افتح مسودة توثيق ملاحظات المراجعة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-prd-review');
    const draft = page.locator('#starter-prd-review');
    await expect(draft).toBeFocused();
    if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
    const blank = PROJECT_STARTER_DRAFTS.find(item => item.id === 'starter-prd-review')!;
    const source = draft.locator('..').locator('pre');
    await expect(source).toContainText('إذا تعذّرت المقارنة: [النص والنسخة التي قُرئت، المرجع الذي لم يُقرأ وسبب عدم وصوله، خطوة التحقّق التالية');
    await expect(source).not.toContainText('الحساب يُعتمد تلقائيًا');
    await expect(draft.locator('..').locator('pre')).toHaveText(blank.markdown, { useInnerText: true });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('GitHub handoff does not apply an earlier review to a newer untested version', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/prompts/prompt-30-github-handoff');
    await page.getByRole('navigation', { name: 'داخل صفحة البرومبت' }).getByRole('link', { name: 'راجع المدخلات والمخرجات' }).press('Enter');
    const example = page.getByRole('region', { name: 'المراجع وافق، وبعدها رفعت تعديلًا. شو تكتب بالتسليم؟' });
    await expect(example).toContainText('لا تنقل موافقة «أ» ولا نتيجة فحصها إلى «ب»');
    await expect(example).toContainText('فحص الحفظ على ب لم يُنفّذ');
    const link = example.getByRole('link', { name: 'افتح مسودة توثيق النسخة المسلّمة وقرار قبولها' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-handoff');
    const summary = page.locator('#starter-handoff');
    await expect(summary).toBeFocused();
    const draft = summary.locator('..');
    if (await draft.getAttribute('open') === null) await summary.press('Enter');
    await expect(draft.locator('pre')).not.toContainText('فحص الحفظ على ب');
    await expect(draft.locator('pre')).toContainText('القرار وصاحبه ومرجعه');
    await expect(draft.locator('pre')).toContainText('معرّف النسخة المراجَعة ومرجع مراجعتها، وما تغيّر بعدها، والفحص المتأثر ونتيجته على النسخة المسلّمة');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('Back restores the exact related lesson shortcut, then the filtered prompt result', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/prompts/stage-example-deployment';
  const sectionRoute = route + '#prompt-related-topics';
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const source = page.getByRole('combobox', { name: 'صفِّ حسب نوع المصدر' });
  const query = '  stage-example-deployment  ';
  await search.fill(query);
  await source.selectOption('cheatsheet-stage');
  const result = page.locator('#catalog-card-stage-example-deployment');
  await expect(result).toHaveCount(1);
  await result.press('Enter');
  await expect(page).toHaveURL(route);
  await page.getByRole('link', { name: 'شوف الدروس المرتبطة', exact: true }).press('Enter');
  await expect(page).toHaveURL(sectionRoute);
  const related = page.getByRole('region', { name: 'الموضوعات المرتبطة' });
  const steps = related.getByRole('link', { name: 'خطوات التطبيق: نشر Backend وربطه بقاعدة البيانات', exact: true });
  const review = related.getByRole('link', { name: 'راجع ناتج التطبيق: نشر Backend وربطه بقاعدة البيانات', exact: true });
  await steps.press('Enter');
  await expect(page).toHaveURL('/learn/backend-database-deployment#reader-steps');
  await expect(page.locator('#reader-steps')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(sectionRoute);
  await expect(steps).toBeFocused();
  await expect(steps).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(review).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/learn/backend-database-deployment#reader-rubric');
  await expect(page.locator('#reader-rubric')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(sectionRoute);
  await expect(review).toBeFocused();
  await expect(review).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL(route);
  await page.goBack();
  await expect(page).toHaveURL('/prompts');
  await expect(search).toHaveValue(query);
  await expect(source).toHaveValue('cheatsheet-stage');
  await expect(result).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain(query);
});

test('the first interview prompt teaches one follow-up without filling the decision log', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const route = '/prompts/prompt-01-grill-me-product-discovery';
    await page.goto(route);
    const shortcut = page.getByRole('link', { name: 'جرّب أول سؤال قبل النسخ', exact: true });
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    await expect(page).toHaveURL(route + '#prompt-first-interview');
    const practice = page.getByRole('region', { name: 'كيف تجرّب أول سؤال على مشروعك؟' });
    await expect(practice.getByRole('heading')).toBeFocused();
    await expect(practice.getByRole('listitem')).toHaveCount(3);
    await expect(practice).toContainText('المنسّق لسه ما قرّر');
    await expect(practice).toContainText('أي حالة لازم المنسّق يراجعها قبل ما يحسم الإلغاء؟');
    await expect(practice).toContainText('تحت الأسئلة المفتوحة');
    await expect(practice).toContainText('ما شغّلنا نموذجًا');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await practice.getByRole('link', { name: 'ارجع لنص برومبت المقابلة' }).press('Enter');
    await expect(page.locator('#prompt-text-tools')).toBeFocused();
    const blankLink = practice.getByRole('link', { name: 'افتح سجل القرارات الفارغ للتجربة' });
    expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(blankLink).not.toHaveAttribute('download');
    await blankLink.press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const summary = page.locator('#starter-decisions-log');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const original = PROJECT_STARTER_DRAFTS.find(item => item.id === 'starter-decisions-log')!;
    await expect(summary.locator('..').locator('pre')).toHaveText(original.markdown, { useInnerText: true });
    await expect(summary.locator('..').locator('pre')).not.toContainText('مين بقدر يلغي الحجز؟');
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the prompt footer distinguishes exact card return from opening the full index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const slug of ['prompt-03-prd-review', 'stage-example-prd-planning']) {
        const pagePath = '/prompts/' + slug;
        await page.goto(pagePath);
        const footer = page.getByRole('navigation', { name: 'الرجوع لمكتبة البرومبتات', exact: true });
        const exact = footer.getByRole('link', { name: 'ارجع لنفس بطاقة البرومبت', exact: true });
        const index = footer.getByRole('link', { name: 'ارجع لقائمة البرومبتات', exact: true });
        expect((await exact.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(exact).toHaveAccessibleDescription(/المكتبة كاملة بدون فلاتر/);
        await expect(index).toHaveAttribute('href', '/prompts#prompt-catalog');
        await page.emulateMedia({ media: 'print' });
        await expect(footer).toBeHidden();
        await page.emulateMedia({ media: 'screen' });
        await exact.press('Enter');
        await expect(page).toHaveURL('/prompts#catalog-card-' + slug);
        const card = page.locator('#catalog-card-' + slug);
        await expect(card).toBeInViewport();
        await expect(card).toBeFocused();
        await expect(card).toHaveAttribute('href', pagePath);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}

for(const entryKeysAvailable of [true,false]){
  test('fresh prompt from related lesson does not reclaim obsolete steps link (entry keys '+entryKeysAvailable+')',async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    const route='/prompts/prompt-01-grill-me-product-discovery';
    const lesson='/learn/discovery-grill-me#reader-steps';
    await page.goto(route);
    const steps=page.locator('#prompt-related-topics a[href="'+lesson+'"]');
    const ready=page.getByRole('button',{name:'نسخ رابط البرومبت العام',exact:true});
    await expect(ready).toBeEnabled();
    await page.evaluate(()=>Reflect.set(window,'syntheticPromptReturnFixture',true));
    await steps.press('Enter');
    await expect(page).toHaveURL(lesson);
    await expect(page.locator('#reader-steps')).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(steps).toBeFocused();
    await steps.press('Enter');
    await expect(page).toHaveURL(lesson);
    const shortcut=page.getByRole('link',{name:/افتح برومبت التطبيق: Grill Me/});
    await shortcut.press('Enter');
    await expect(page).toHaveURL(route);
    await expect(ready).toBeEnabled();
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await expect(steps).not.toBeFocused();
    await expect(page.getByRole('heading',{level:1})).toBeInViewport();
    expect(await page.evaluate(()=>Reflect.get(window,'syntheticPromptReturnFixture'))).toBe(true);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
