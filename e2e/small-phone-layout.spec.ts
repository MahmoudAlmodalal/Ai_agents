import { test, expect, type Locator } from '@playwright/test';

const width = 320;
test.use({ viewport: { width, height: 800 } });

async function expectInsideScreen(locator: Locator) {
  await expect(locator).toBeVisible();
  const box = await locator.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(width + 0.1);
  return box!;
}

test('catalog controls fit and theme/search operate on a 320px RTL viewport', async ({ page }) => {
  await page.goto('/');
  const toolbar = page.locator('.site-header-sub');
  const theme = toolbar.getByRole('button', { name: 'تبديل النمط', exact: true });
  const search = toolbar.getByRole('button', { name: 'البحث', exact: true });
  for (const name of ['البحث', 'عرض المفضلة', 'القارئ الصوتي', 'تبديل النمط']) {
    const box = await expectInsideScreen(toolbar.getByRole('button', { name, exact: true }));
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
  }
  await expectInsideScreen(toolbar.getByText('فهرس الموضوعات', { exact: true }));
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', /^(dark|light)$/);
  const before = await root.getAttribute('data-theme');
  await theme.click();
  await expect(root).toHaveAttribute('data-theme', before === 'dark' ? 'light' : 'dark');
  await search.press('Enter');
  const field = toolbar.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(search).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
});

test('long titles and code panels stay within a 320px screen', async ({ page }) => {
  await page.goto('/start#project-path');
  const stack = page.locator('#project-path article').filter({
    has: page.getByRole('heading', { level: 3, name: /حزمة الواجهة الأمامية/ }),
  });
  const stackLessons = [
    ['30.', 'typescript-types'], ['31.', 'react-components-state'],
    ['32.', 'tailwind-css-responsive'], ['33.', 'nextjs-app-router'],
  ] as const;
  for (const [number, slug] of stackLessons) {
    const link = stack.getByRole('link').filter({ hasText: new RegExp('^' + number.slice(0, -1) + '[.]') });
    await expect(link).toHaveAttribute('href', '/learn/' + slug);
    await expectInsideScreen(link);
  }

  await page.goto('/cheatsheet#cheatsheet-handoff');
  await expectInsideScreen(page.getByRole('heading', { name: 'الحفظ المحلي والتسليم', exact: true }));
  await expectInsideScreen(page.getByRole('heading', { name: 'فحص التغييرات قبل التسليم', exact: true }));
  const handoff = page.getByRole('region', { name: 'الحفظ المحلي والتسليم' });
  const steps = [
    ['أمر تجهيز الملف', 'git add -- path/to/reviewed-output'],
    ['أوامر فحص الملفات المجهّزة', 'git diff --cached --name-only'],
    ['أمر الحفظ المحلي', 'git commit -m "feat: complete topic output"'],
  ] as const;
  await expect(handoff.getByRole('heading')).toBeFocused();
  for (const [label, command] of steps) {
    await page.keyboard.press('Tab');
    const panel = handoff.getByLabel(label, { exact: true });
    await expect(panel).toBeFocused();
    await expectInsideScreen(panel);
    await expect(panel).toContainText(command);
    await expect(panel).toHaveAttribute('dir', 'ltr');
    await expect(panel).toHaveAccessibleDescription(/مرّر داخل صندوق الأمر.*التمرير ما بشغّل الأمر/);
  }
  const code = handoff.getByLabel('أمر الحفظ المحلي', { exact: true });
  expect(await code.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  await code.press('ArrowRight');
  await expect.poll(() => code.evaluate(el => el.scrollLeft)).toBeGreaterThan(0);
  // Native arrow scrolling can be animated. Retry real key presses rather
  // than assuming one left press undoes a right press still in flight.
  await expect(async () => {
    await code.press('ArrowLeft');
    await expect.poll(() => code.evaluate(el => el.scrollLeft), { timeout: 500 }).toBe(0);
  }).toPass({ timeout: 5000 });
  await page.keyboard.press('Tab');
  await expect(handoff.locator('summary')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(handoff.getByRole('link', { name: /كيف تتحقّق إن نفس النسخة/ })).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
});

test('the service lesson keeps its sidebar links inside 320px even when the document width already fits', async ({ page }) => {
  await page.goto('/learn/services-selectors');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  const links = page.locator('aside').filter({ has: page.getByRole('heading', { name: 'روابط عملية' }) });
  for (const name of ['Spec Kit لميزة واحدة', 'تسليم GitHub', 'مكتبة البرومبتات', 'دليل الأدوات']) {
    await expectInsideScreen(links.getByRole('link', { name, exact: true }));
  }
  await links.getByRole('link', { name: 'Spec Kit لميزة واحدة', exact: true }).press('Enter');
  await expect(page).toHaveURL('/prompts/prompt-28-spec-kit-per-feature');
});

test('truncated course cards do not put invisible technical-term buttons into the keyboard path', async ({ page }) => {
  await page.goto('/');
  const card = page.locator('.topic-card').filter({ has: page.locator('a[href="/learn/user-flow-modeling"]') });
  await expect(card).toContainText('PRD');
  await expect(card.getByRole('button', { name: 'PRD', exact: true })).toHaveCount(0);
  const guide = page.getByRole('region', { name: 'كيف تبدأ حسب مستواك؟' });
  const visibleTerm = guide.getByRole('button', { name: 'PRD', exact: true });
  await expectInsideScreen(visibleTerm);
  await visibleTerm.press('Enter');
  await expect(page.getByRole('dialog', { name: /متطلبات المنتج/ })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(visibleTerm).toBeFocused();
});

test('320px filter layout can show every option without swiping and keeps selections', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.site-header-sub button[aria-label="البحث"]')).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
  const categories = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' });
  const types = page.getByRole('group', { name: 'تصفية حسب نوع المحتوى' });
  const toggle = page.getByRole('button', { name: 'إظهار كل الفلاتر' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  expect(await categories.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  expect(await types.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
  const first = categories.getByRole('button', { name: 'المفضلة', exact: true });
  await toggle.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(first).toBeFocused();
    await page.keyboard.down('Enter');
    await expect(first).toHaveAttribute('aria-pressed', 'false');
  } finally {
    await page.keyboard.up('Enter');
  }
  const collapse = page.getByRole('button', { name: 'طي الفلاتر' });
  await page.keyboard.press('Tab');
  const afterFavorite = categories.getByRole('button').nth(1);
  await expect(afterFavorite).toBeFocused();
  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await expect.poll(() => categories.evaluate(el => el.scrollWidth === el.clientWidth)).toBe(true);
  await expect.poll(() => types.evaluate(el => el.scrollWidth === el.clientWidth)).toBe(true);
  await expect.poll(() => page.locator('.filter-toolbar').evaluate(el => getComputedStyle(el).position)).toBe('static');
  expect((await expectInsideScreen(categories.getByRole('button', { name: /المراجع والقاموس/ }))).height).toBeGreaterThanOrEqual(44);
  expect((await expectInsideScreen(types.getByRole('button', { name: 'مصطلحات', exact: true }))).height).toBeGreaterThanOrEqual(44);

  const qa = categories.getByRole('button', { name: /الجودة والتحقق/ });
  await qa.press('Enter');
  await expect(qa).toHaveAttribute('aria-pressed', 'true');
  await qa.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(qa).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(collapse).toBeFocused();
  await expect(collapse).toHaveAttribute('aria-expanded', 'true');
  await collapse.press('Enter');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
});

test('the phone navigation drawer owns keyboard focus and restores its opener on dismiss', async ({ page }) => {
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية', exact: true });
  await expect(opener).toBeEnabled();
  const drawer = page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' });
  const last = drawer.getByRole('link', { name: 'ابدأ رحلة التعلم', exact: true });
  for (const dismiss of ['Escape', 'close button', 'backdrop']) {
    await opener.press('Enter');
    const close = drawer.getByRole('button', { name: 'إغلاق القائمة' });
    await expect(close).toBeFocused();
    await expect(page.locator('#main-content')).toHaveAttribute('inert', '');
    await close.press('Shift+Tab');
    await expect(last).toBeFocused();
    await last.press('Tab');
    await expect(close).toBeFocused();
    if (dismiss === 'Escape') await close.press('Escape');
    else if (dismiss === 'close button') await close.press('Enter');
    else await page.mouse.click(10, 60);
    await expect(opener).toHaveAttribute('aria-expanded', 'false');
    await expect(opener).toBeFocused();
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
  }
  await opener.press('Enter');
  await drawer.getByRole('link', { name: 'الرئيسية', exact: true }).press('Enter');
  await expect(page).toHaveURL('/');
  await expect(opener).toBeFocused();

  await opener.press('Enter');
  await expect(drawer.getByRole('button', { name: 'إغلاق القائمة' })).toBeFocused();
  const mobileLink = drawer.getByRole('link', { name: 'ابدأ رحلة التعلم', exact: true });
  await mobileLink.focus();
  await expect(mobileLink).toBeFocused();
  await page.setViewportSize({ width: 1280, height: 800 });
  await expect(drawer).toBeHidden();
  await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
  const more = page.getByRole('button', { name: 'عرض المزيد من أقسام Ai_agents' });
  await expect(more).toBeFocused();
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await expect(page).toHaveURL('/');
  await more.press('Enter');
  await expect(more).toHaveAttribute('aria-expanded', 'true');
  await more.press('Escape');
  await expect(more).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
});
