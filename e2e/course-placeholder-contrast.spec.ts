import { expect, test, type Page } from '@playwright/test';
import { assertReadable } from './contrastMeasurement';

const searchRoutes = [
  ['/cheatsheet', 'مثل: ٠٤، SRS، أو docs/SRS.md'],
  ['/prompts', 'ابحث بالعنوان أو رقم الخطوة أو اسم الملف…'],
  ['/tools', 'مثال: Git، طرفية، Next.js'],
  ['/glossary', 'مثال: مفاتيح أو ERD'],
  ['/faq', 'مثال: متابعة القراءة أو API Key'],
  ['/templates', 'مثال: جرد الشاشات أو DESIGN.md'],
  ['/not-a-real-course-route', 'درس، مختبر، محاضرة أو اسم ملف'],
] as const;

async function theme(page: Page, mode: 'light' | 'dark', width: number) {
  await page.setViewportSize({ width, height: 850 });
  await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
  await page.addInitScript(value => localStorage.setItem('theme', value), mode);
}

for (const mode of ['light', 'dark'] as const) {
  test(`empty search and form hints remain readable at 320px (${mode})`, async ({ page }) => {
    await theme(page, mode, 320);
    await page.goto('/');
    const open = page.locator('.site-header-sub').getByRole('button', { name: 'البحث', exact: true });
    await expect(open).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    await open.press('Enter');
    const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await expect(input).toBeFocused();
    await assertReadable(input, 'mobile catalog search hint', 'placeholder');
    await input.fill('user-flow');
    await expect(input).toHaveValue('user-flow');
    // A visible entered value must remain distinct and keyboard-clearable.
    await page.getByRole('button', { name: 'مسح عبارة البحث', exact: true }).press('Enter');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await assertReadable(input, 'catalog hint after clearing', 'placeholder');

    for (const [route, hint] of searchRoutes) {
      await page.goto(route);
      await expect(page.locator('html')).toHaveAttribute('data-theme', mode);
      const search = page.getByPlaceholder(hint, { exact: true });
      await expect(search).toHaveValue('');
      await assertReadable(search, route + ' search hint', 'placeholder');
      const statuses = page.getByRole('status').filter({ hasText: /المعروض:|من 35 مصطلح|35 سؤالًا|ابحث بعنوان الدرس/ });
      if (await statuses.count()) await assertReadable(statuses, route + ' visible search status');
    }

    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    await page.getByRole('button', { name: /تخصيص بالمتغيرات/ }).press('Enter');
    const panel = page.getByRole('region', { name: 'نص البرومبت وأدواته' });
    const fields = panel.locator('input[placeholder], textarea[placeholder]');
    await expect(fields.first()).toBeVisible();
    expect(await fields.count()).toBeGreaterThan(1);
    for (const [index, field] of (await fields.all()).entries()) {
      await field.fill('');
      await expect(field).toHaveValue('');
      await assertReadable(field, 'prompt variable ' + (index + 1) + ' on always-dark panel', 'placeholder');
      // The current empty-field notice includes the exact fallback example,
      // not the old sentence alone. Verify the notice belongs to this field.
      const id=await field.getAttribute('id');
      expect(id).toBeTruthy();
      const described=(await field.getAttribute('aria-describedby'))?.split(/\s+/)??[];
      expect(described).toContain(id+'-empty');
      const notice=panel.locator('[id="'+id+'-empty"]');
      const example=notice.locator('bdi');
      await expect(notice).toBeVisible();
      await expect(notice).toContainText('هذه الخانة فارغة؛ المعاينة تستخدم مثال القالب لهذا السطر:');
      await expect(example).not.toHaveText('');
      const fallback=(await example.innerText()).trim();
      expect(fallback).not.toBe('');
      await expect(field).toHaveAccessibleDescription(/هذه الخانة فارغة؛ المعاينة تستخدم مثال القالب لهذا السطر:/);
      await assertReadable(notice, 'prompt variable '+(index+1)+' empty explanation');
      await assertReadable(example, 'prompt variable '+(index+1)+' actual fallback');
    }

    await page.goto('/learn/production/14');
    const workshopFields = page.locator('input[placeholder], textarea[placeholder]');
    await expect(workshopFields).toHaveCount(3);
    await assertReadable(workshopFields, 'production workshop hints (own palette)', 'placeholder');
  });

  test(`desktop search and actually saved lesson hints remain readable (${mode})`, async ({ page, context }) => {
    await theme(page, mode, 1024);
    await page.goto('/');
    const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await expect(input).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    await assertReadable(input, 'desktop catalog hint', 'placeholder');
    await page.setViewportSize({ width: 320, height: 850 });
    await page.goto('/learn/project-idea-mvp');
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
    const save = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
    await expect(save).toBeEnabled();
    await save.press('Enter');
    const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
    await expect(saved).toBeVisible({ timeout: 90000 });
    // The reader header has a gradient; the solid-fill contrast helper cannot
    // measure that state. Verify the actual successful save separately.
    await expect(saved.getByText('محفوظ بدون إنترنت (إزالة)', { exact: true })).toBeVisible();
    await page.goto('/saved');
    const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await expect(search).toHaveValue('');
    await assertReadable(search, 'saved lesson hint', 'placeholder');
    await context.setOffline(true);
    try {
      await search.fill('not-a-matching-saved-lesson-999');
      await expect(search).toHaveValue('not-a-matching-saved-lesson-999');
      await search.press('Escape');
      await expect(search).toHaveValue('');
      await expect(search).toBeFocused();
      await assertReadable(search, 'saved hint after offline reset', 'placeholder');
    } finally { await context.setOffline(false); }
  });
}
