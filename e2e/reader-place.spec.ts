import { expect, test } from '@playwright/test';

const route = '/learn/project-idea-mvp';
const key = 'ai-agents-reader-place-v1:project-idea-mvp';
test.use({ viewport: { width: 360, height: 800 } });

test('explicitly saves one section, resumes by keyboard after reload, and clears just the reading marker', async ({ page }) => {
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  const open = picker.locator('summary');
  const field = picker.getByRole('combobox', { name: 'القسم اللي بدك ترجع له' });
  await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  await open.press('Enter');
  await expect(field).toBeVisible();
  await expect(picker).toContainText('ولا يحسبه مكتمل');
  await field.selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toHaveText('انحفظ موضعك: قائمة التحقق.');
  const record = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
  expect(record.anchor).toBe('reader-checklist');
  expect(Number.isSafeInteger(record.version)).toBe(true);

  await page.goto(route + '#reader-explanation');
  await expect(page).toHaveURL(route + '#reader-explanation');
  await expect(page.locator('#reader-explanation')).toBeInViewport();
  const resume = picker.getByRole('link', { name: 'تابع من: قائمة التحقق' });
  await resume.press('Enter');
  await expect(page).toHaveURL(route + '#reader-checklist');
  await expect(page.locator('#reader-checklist')).toBeFocused();
  await expect(page.locator('#reader-checklist')).toBeInViewport();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  await page.goto('/learn/discovery-grill-me');
  await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
  await page.goto(route);
  await expect(resume).toBeVisible();
  const check = page.getByRole('complementary').getByRole('checkbox').first();
  await check.check();
  await open.press('Enter');
  await picker.getByRole('button', { name: 'امسح الموضع' }).press('Enter');
  await expect(open).toBeFocused();
  await expect(picker.getByRole('status')).toHaveText('انمسح موضع الرجوع فقط.');
  await expect(resume).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  await page.reload();
  await expect(check).toBeChecked();
});

test('a marker from a newer edition never auto-jumps or writes a suggested place', async ({ page }) => {
  const original = '{"version":999,"anchor":"reader-diagram"}';
  await page.addInitScript(({ key, original }) => localStorage.setItem(key, original), { key, original });
  await page.goto(route + '#reader-explanation');
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await expect(picker).toContainText('في موضع محفوظ لنسخة أحدث من هذا الدرس');
  await expect(picker.getByRole('button', { name: 'امسح الموضع' })).toHaveCount(0);
  await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
  await expect(page).toHaveURL(route + '#reader-explanation');
  await picker.locator('summary').press('Enter');
  await expect(picker.getByRole('combobox')).toHaveValue('reader-explanation');
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
});

test('a failed save keeps the last working place and never announces success', async ({ page }) => {
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox');
  await field.selectOption('reader-checklist');
  const save = picker.getByRole('button', { name: 'احفظ الموضع' });
  await save.press('Enter');
  const marker = await page.evaluate(key => localStorage.getItem(key), key);
  await page.evaluate(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (k === key && !document.documentElement.hasAttribute('data-fixture-allow-place-save')) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      return original.call(this, k, value);
    };
  }, key);
  await field.selectOption('reader-explanation');
  await save.press('Enter');
  await expect(picker.getByRole('status')).toHaveText(/تعذّر حفظ الموضع الجديد.*الموضع السابق باقي.*اختيارك الحالي لسه موجود/);
  await expect(picker.getByRole('link', { name: 'تابع من: قائمة التحقق' })).toBeVisible();
  await expect(field).toHaveValue('reader-explanation');
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(marker);
  await page.evaluate(() => document.documentElement.setAttribute('data-fixture-allow-place-save', ''));
  await save.press('Enter');
  await expect(picker.getByRole('status')).toHaveText('انحفظ موضعك: الشرح الكامل.');
  await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toHaveAttribute('href', '#reader-explanation');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).anchor, key)).toBe('reader-explanation');
});

test('a blocked read can retry without blocking ordinary lesson links', async ({ page }) => {
  await page.addInitScript(key => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (k) {
      if (k === key && !document.documentElement.hasAttribute('data-test-read-ok')) throw new DOMException('Blocked', 'SecurityError');
      return original.call(this, k);
    };
  }, key);
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  const retry = picker.getByRole('button', { name: 'أعد فحص موضع الرجوع' });
  await expect(retry).toBeVisible();
  await page.getByRole('navigation', { name: 'داخل الموضوع' }).getByRole('link', { name: 'قائمة التحقق', exact: true }).press('Enter');
  await expect(page).toHaveURL(route + '#reader-checklist');
  await page.evaluate(() => document.documentElement.setAttribute('data-test-read-ok', ''));
  await retry.press('Enter');
  await expect(retry).toHaveCount(0);
  await expect(picker.locator('summary')).toBeFocused();
});

test('another tab can update the same marker without moving the first tab or overwriting its in-progress choice', async ({ page, context }) => {
  await page.goto(route + '#reader-explanation');
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox');
  await field.selectOption('reader-quiz');

  const other = await context.newPage();
  try {
    await other.goto(route);
    const otherPicker = other.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await otherPicker.locator('summary').press('Enter');
    await otherPicker.getByRole('combobox').selectOption('reader-checklist');
    await otherPicker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(picker.getByRole('link', { name: 'تابع من: قائمة التحقق' })).toBeVisible();
    await expect(page).toHaveURL(route + '#reader-explanation');
    await expect(field).toHaveValue('reader-quiz');
  } finally {
    await other.close();
  }
});


test('an authored example can be saved and reopened at its precise heading', async ({ page }) => {
  const lesson = '/learn/backend-database-deployment';
  await page.goto(lesson);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox', { name: 'القسم اللي بدك ترجع له' });
  await expect(field.locator('optgroup[label="أمثلة محددة في الشرح"]')).toHaveCount(1);
  await field.selectOption('expected-api-environment-title');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await page.reload();
  await picker.getByRole('link', { name: 'تابع من: مثال: رجع 200، بس من بيئة ثانية' }).press('Enter');
  await expect(page).toHaveURL(lesson + '#expected-api-environment-title');
  const heading = page.getByRole('heading', { name: 'مثال: رجع 200، بس من بيئة ثانية' });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
});

test('the React practice can be bookmarked and reopened from recent visits without saving the exercise state', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  const slug = 'react-components-state';
  const route = `/learn/${slug}`;
  await page.goto(route);

  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('react-search-practice');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
  const simulator = page.getByRole('region', { name: 'جرّب توصل ردود البحث بترتيب مختلف' });
  await simulator.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true }).click();
  await expect(simulator.getByRole('status')).toContainText('أُرسل الطلب');

  await page.goto('/dashboard');
  const recent = page.getByRole('region', { name: 'زيارات المواضيع الأخيرة' });
  const resume = recent.getByRole('link', { name: /تابع من: جرّب توصل ردود البحث بترتيب مختلف/ });
  await expect(resume).toHaveAttribute('href', route + '#react-search-practice');
  await resume.press('Enter');
  await expect(page).toHaveURL(route + '#react-search-practice');
  await expect(simulator.getByRole('heading', { name: 'جرّب توصل ردود البحث بترتيب مختلف' })).toBeFocused();
  await expect(simulator.getByRole('status')).toContainText('لسّه ما أرسلت أي طلب');
});


test('an unconfirmed reading choice is distinct from the saved place and can be discarded safely', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox', { name: 'القسم اللي بدك ترجع له' });
  await field.selectOption('reader-checklist');
  await expect(field).toHaveAccessibleDescription(/اختيارك الحالي مش محفوظ: قائمة التحقق/);
  await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
  const save = picker.getByRole('button', { name: 'احفظ الموضع' });
  await save.press('Enter');
  await expect(picker.getByRole('status')).toHaveText('انحفظ موضعك: قائمة التحقق.');
  const record = await page.evaluate(key => localStorage.getItem(key), key);

  await field.selectOption('reader-explanation');
  await expect(field).toHaveAccessibleDescription(/اختيارك الحالي مش محفوظ.*رابط الرجوع ما تغيّر/);
  await expect(picker.getByRole('status')).toHaveText('');
  const resume = picker.getByRole('link', { name: 'تابع من: قائمة التحقق' });
  await expect(resume).toHaveAttribute('href', '#reader-checklist');
  const reset = picker.getByRole('button', { name: 'ارجع للاختيار المحفوظ' });
  expect((await reset.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await reset.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('reader-checklist');
  await expect(reset).toHaveCount(0);
  await expect(field).not.toHaveAccessibleDescription(/اختيارك الحالي مش محفوظ/);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(record);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a reading picker without a draft follows saved changes in another tab without moving the reader', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox');
  await field.selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('link', { name: 'تابع من: قائمة التحقق' })).toBeVisible();
  await field.focus();

  const other = await context.newPage();
  try {
    await other.goto(route);
    const second = other.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await second.locator('summary').press('Enter');
    await second.getByRole('combobox').selectOption('reader-explanation');
    await second.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toBeVisible();
    await expect(field).toHaveValue('reader-explanation');
    await expect(field).not.toHaveAccessibleDescription(/اختيارك الحالي مش محفوظ/);
    await expect(page).toHaveURL(route);

    await second.getByRole('button', { name: 'امسح الموضع' }).press('Enter');
    await expect(field).toHaveValue('');
    await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
    await expect(field).toBeFocused();
    await expect(page).toHaveURL(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await other.close();
  }
});

for (const action of ['احفظ الموضع', 'امسح الموضع']) {
  test(`an earlier reader cannot replace or clear a newer stored edition: ${action}`, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript((key) => {
      // Keep edition A's displayed controls stale until the button is pressed.
      window.addEventListener('storage', (event) => {
        if (event.key === key) event.stopImmediatePropagation();
      }, true);
    }, key);
    await page.goto(route);
    const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await picker.locator('summary').press('Enter');
    const field = picker.getByRole('combobox');
    await field.selectOption('reader-checklist');
    await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    const earlier = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
    await field.selectOption('reader-quiz');

    const other = await context.newPage();
    try {
      await other.goto(route);
      // Simulate the exact bytes written by edition B; both tabs share real localStorage.
      const newer = `{ "anchor": "reader-explanation", "version": ${earlier.version + 1} }`;
      await other.evaluate(({ key, newer }) => localStorage.setItem(key, newer), { key, newer });
      await expect(picker.getByRole('link', { name: 'تابع من: قائمة التحقق' })).toBeVisible();
      await picker.getByRole('button', { name: action, exact: true }).press('Enter');
      await expect(picker.getByRole('status')).toContainText('ما تغيّر الموضع');
      expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(newer);
      expect(await other.evaluate(key => localStorage.getItem(key), key)).toBe(newer);
      await expect(picker.getByRole('status')).toBeFocused();
      await expect(picker).toContainText('نسخة أحدث من هذا الدرس');
      await expect(picker.getByRole('button', { name: 'احفظ الموضع' })).toBeDisabled();
      await expect(field).toHaveValue('reader-quiz');
      await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
      await expect(page).toHaveURL(route);
      await expect(page.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await other.close();
    }
  });
}

test('the current reader can explicitly replace a bookmark from an earlier edition', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, '{"version":1,"anchor":"reader-checklist"}'), key);
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await expect(picker).toContainText('الموضع المحفوظ من نسخة ثانية');
  await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('reader-explanation');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toBeVisible();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).version, key)).toBeGreaterThan(1);
});

test('checking a selected reading destination leaves the saved location intact', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/srs');
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox', { name: 'القسم اللي بدك ترجع له' });
  await field.selectOption('reader-explanation');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  const storageKey = 'ai-agents-reader-place-v1:srs';
  const saved = await page.evaluate(key => localStorage.getItem(key), storageKey);
  expect(JSON.parse(saved!).anchor).toBe('reader-explanation');

  await field.selectOption('srs-trace-evidence-title');
  const preview = picker.getByRole('link', { name: 'افتح القسم المختار بدون حفظ', exact: true });
  await expect(preview).toHaveAccessibleDescription(/اختيارك الحالي مش محفوظ.*رابط الرجوع ما تغيّر/);
  expect((await preview.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await preview.press('Enter');
  await expect(page).toHaveURL('/learn/srs#srs-trace-evidence-title');
  const heading = page.locator('#srs-trace-evidence-title');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toHaveAttribute('href', '#reader-explanation');
  await expect(field).toHaveValue('srs-trace-evidence-title');
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(saved);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

  await page.getByRole('navigation', { name: 'داخل الموضوع' }).locator('a[href="#reader-checklist"]').press('Enter');
  await expect(page).toHaveURL('/learn/srs#reader-checklist');
  await expect(page.locator('#reader-checklist')).toBeFocused();
  await expect(field).toHaveValue('srs-trace-evidence-title');
  await expect(field).toHaveAccessibleDescription(/اختيارك الحالي مش محفوظ/);
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(saved);

  await picker.getByRole('button', { name: 'ارجع للاختيار المحفوظ' }).press('Enter');
  await expect(field).toHaveValue('reader-explanation');
  await expect(preview).toHaveCount(0);
});

test('the saved reading place is the first keyboard stop inside the mobile lesson contents', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const lesson = '/learn/backend-database-deployment';
  await page.goto(lesson);
  const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
  const picker = contents.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('expected-api-environment-title');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  const storageKey = 'ai-agents-reader-place-v1:backend-database-deployment';
  const record = await page.evaluate(key => localStorage.getItem(key), storageKey);
  expect(JSON.parse(record!).anchor).toBe('expected-api-environment-title');

  await page.goto(lesson + '#reader-contents');
  const resume = picker.getByRole('link', { name: 'تابع من: مثال: رجع 200، بس من بيئة ثانية', exact: true });
  await expect(resume).toBeVisible();
  await expect(contents).toBeFocused();
  expect((await resume.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Tab');
  await expect(resume).toBeFocused();
  await expect(resume).toBeInViewport();
  await resume.press('Enter');
  await expect(page).toHaveURL(lesson + '#expected-api-environment-title');
  await expect(page.locator('#expected-api-environment-title')).toBeFocused();
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(record);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const control of ['draft-link', 'reset'] as const) {
  test(`a saved reading place from another tab restores focus when a draft control disappears (${control})`, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(route);
    const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await picker.locator('summary').press('Enter');
    const field = picker.getByRole('combobox');
    await field.selectOption('reader-explanation');
    await picker.getByRole('button', { name: 'احفظ الموضع', exact: true }).press('Enter');
    await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل', exact: true })).toBeVisible();
    await field.selectOption('reader-checklist');
    const draftLink = picker.getByRole('link', { name: 'افتح القسم المختار بدون حفظ', exact: true });
    const reset = picker.getByRole('button', { name: 'ارجع للاختيار المحفوظ', exact: true });
    const focused = control === 'draft-link' ? draftLink : reset;
    const other = await context.newPage();
    try {
      await other.goto(route);
      const otherPicker = other.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
      await otherPicker.locator('summary').press('Enter');
      const otherField = otherPicker.getByRole('combobox');
      const otherSave = otherPicker.getByRole('button', { name: 'احفظ الموضع', exact: true });
      await page.bringToFront();
      await focused.focus();
      await expect(focused).toBeFocused();
      await otherField.selectOption('reader-rubric');
      await otherSave.press('Enter');
      await expect(picker.getByRole('link', { name: 'تابع من: تقييم التمرين' })).toBeVisible();
      await expect(field).toHaveValue('reader-checklist');
      await expect(focused).toBeFocused();

      await otherField.selectOption('reader-checklist');
      await otherSave.press('Enter');
      await expect(picker.getByRole('link', { name: 'تابع من: قائمة التحقق', exact: true })).toBeVisible();
      await expect(draftLink).toHaveCount(0);
      await expect(reset).toHaveCount(0);
      await expect(field).toBeFocused();
      await expect(picker.getByRole('status')).toHaveText('انحفظ هالقسم من تبويب تاني.');
      await expect(field).toHaveValue('reader-checklist');
      await expect(page).toHaveURL(route);
      expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(await other.evaluate(key => localStorage.getItem(key), key));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await other.close();
    }
  });
}

test('clearing recent visits keeps an explicitly saved reading place available inside the lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/project-idea-mvp');
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('reader-explanation');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
  const key = 'ai-agents-reader-place-v1:project-idea-mvp';
  const original = await page.evaluate(key => localStorage.getItem(key), key);
  expect(original).toBeTruthy();

  await page.goto('/');
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  await recent.getByRole('button', { name: 'مسح السجل', exact: true }).press('Enter');
  const confirm = recent.getByRole('group', { name: 'تمسح القراءات الأخيرة؟' });
  await expect(confirm).toHaveAccessibleDescription(/مواضع القراءة اللي حفظتها بإيدك بتضلّ محفوظة/);
  await confirm.getByRole('button', { name: 'تأكيد المسح', exact: true }).press('Enter');
  const result = page.getByText(/^تم مسح القراءات الأخيرة التي اخترتها/);
  await expect(result).toBeFocused();
  await expect(result).toContainText('مواضع القراءة اللي حفظتها بإيدك ما انمسحت');
  await expect(recent).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
  const index = result.getByRole('link', { name: 'افتح فهرس الدروس', exact: true });
  expect((await index.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Tab');
  await expect(index).toBeFocused();
  await index.press('Enter');
  await expect(page).toHaveURL('/learn#learn-stage-index');
  const first = page.getByRole('link', { name: 'افتح الموضوع 01: فكرة المشروع ونطاق النسخة الأولى (MVP)', exact: true });
  await expect(first).toHaveAttribute('href', '/learn/project-idea-mvp');
  await first.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp');

  await picker.locator('summary').press('Enter');
  const resume = picker.getByRole('link', { name: 'تابع من: الشرح الكامل', exact: true });
  await resume.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-explanation');
  await expect(page.locator('#reader-explanation')).toBeFocused();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(original);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a newer reading marker from another tab moves focus off the newly disabled save button', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox');
  const save = picker.getByRole('button', { name: 'احفظ الموضع' });
  await field.selectOption('reader-checklist');
  await save.press('Enter');
  await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
  const version = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).version, key);
  await field.selectOption('reader-quiz');
  await save.focus();
  await expect(save).toBeFocused();

  const other = await context.newPage();
  try {
    await other.goto(route);
    const newer = JSON.stringify({ anchor: 'reader-explanation', version: version + 1 });
    await other.evaluate(({ key, newer }) => localStorage.setItem(key, newer), { key, newer });
    await expect(save).toBeDisabled();
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('reader-quiz');
    await expect(picker).toContainText('في موضع محفوظ لنسخة أحدث');
    await expect(page).toHaveURL(route);
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(newer);
  } finally {
    await other.close();
  }
});

test('a lost storage read sends focus to retry and keeps the pending reading choice', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(key => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      if (name === key && document.documentElement.hasAttribute('data-fixture-reader-storage-blocked')) {
        throw new DOMException('Blocked', 'SecurityError');
      }
      return original.call(this, name);
    };
  }, key);
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  const open = picker.locator('summary');
  await open.press('Enter');
  const field = picker.getByRole('combobox');
  await field.selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
  const version = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!).version, key);
  await field.selectOption('reader-quiz');
  await field.focus();
  await expect(field).toBeFocused();
  await page.evaluate(() => document.documentElement.setAttribute('data-fixture-reader-storage-blocked', ''));

  const other = await context.newPage();
  try {
    await other.goto(route);
    const saved = JSON.stringify({ anchor: 'reader-explanation', version });
    await other.evaluate(({ key, saved }) => localStorage.setItem(key, saved), { key, saved });
    const retry = picker.getByRole('button', { name: 'أعد فحص موضع الرجوع', exact: true });
    await expect(retry).toBeFocused();
    await expect(field).toHaveCount(0);
    await expect(picker.getByRole('link', { name: /تابع من/ })).toHaveCount(0);
    await page.evaluate(() => document.documentElement.removeAttribute('data-fixture-reader-storage-blocked'));
    await retry.press('Enter');
    await expect(open).toBeFocused();
    await expect(retry).toHaveCount(0);
    await open.press('Enter');
    await expect(field).toHaveValue('reader-quiz');
    await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toBeVisible();
    await expect(page).toHaveURL(route);
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(saved);
  } finally {
    await other.close();
  }
});

test('home recent cards open the top while the dashboard shortcut exposes only explicitly saved places', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
  await page.goto('/learn/discovery-grill-me');
  await page.goto('/');

  const recentKey = 'engineering_guide_recently_viewed';
  const snapshot = (keys: string[]) => page.evaluate(names => names.map(name => localStorage.getItem(name)), keys);
  const before = await snapshot([recentKey, key]);
  const recent = page.getByRole('region', { name: 'المواضيع التي شاهدتها مؤخراً' });
  await expect(recent.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true })).toHaveAttribute('href', route);
  const shortcut = recent.getByRole('link', { name: 'راجع مواضع القراءة في لوحة تعلّمي', exact: true });
  await expect(shortcut).toHaveAccessibleDescription(/هاي زيارات، مش دروس خلّصتها.*رابط البطاقة بيفتح بداية الدرس.*النسخة الحالية بهالمتصفح/);
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await shortcut.press('Enter');

  await expect(page).toHaveURL('/dashboard#section-recent-views');
  const visits = page.getByRole('region', { name: 'زيارات المواضيع الأخيرة', exact: true });
  await expect(visits).toBeFocused();
  await expect(visits.getByRole('heading', { name: 'زيارات المواضيع الأخيرة', exact: true })).toBeInViewport();
  const resume = visits.getByRole('link', { name: /تابع من: قائمة التحقق/ });
  await expect(resume).toHaveAttribute('href', route + '#reader-checklist');
  await expect(visits.getByRole('link', { name: /^تابع من:/ })).toHaveCount(1);
  expect(await snapshot([recentKey, key])).toEqual(before);
  await resume.press('Enter');
  await expect(page).toHaveURL(route + '#reader-checklist');
  await expect(page.locator('#reader-checklist')).toBeFocused();
  expect((await snapshot([key]))[0]).toBe(before[1]);
});

test('a stale clear action does not erase a different reading place saved by another tab', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(key => {
    window.addEventListener('storage', event => {
      if (event.key === key) event.stopImmediatePropagation();
    }, true);
  }, key);
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  const summary = picker.locator('summary');
  await summary.press('Enter');
  const field = picker.getByRole('combobox');
  const clear = picker.getByRole('button', { name: 'امسح الموضع' });
  await field.selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await field.selectOption('reader-quiz');
  const other = await context.newPage();
  try {
    await other.goto(route);
    const second = other.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await second.locator('summary').press('Enter');
    await second.getByRole('combobox').selectOption('reader-explanation');
    await second.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    const latest = await other.evaluate(key => localStorage.getItem(key), key);
    expect(latest).toContain('reader-explanation');
    await expect(picker.getByRole('link', { name: 'تابع من: قائمة التحقق' })).toBeVisible();
    await clear.press('Enter');
    await expect(picker.getByRole('status')).toHaveText(/ما انمسح الموضع: الموضع المحفوظ تغيّر/);
    await expect(picker.getByRole('status')).toBeFocused();
    await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toBeVisible();
    await expect(field).toHaveValue('reader-quiz');
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(latest);
    await clear.press('Enter');
    await expect(picker.getByRole('status')).toHaveText('انمسح موضع الرجوع فقط.');
    await expect(summary).toBeFocused();
    await expect(field).toHaveValue('reader-quiz');
    expect(await other.evaluate(key => localStorage.getItem(key), key)).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await other.close();
  }
});

for (const scenario of ['saved-to-stale', 'invalid-to-invalid', 'same-place-new-bytes'] as const) {
  test(`only the reviewed reading record can be cleared (${scenario})`, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(key => {
      window.addEventListener('storage', event => {
        if (event.key === key) event.stopImmediatePropagation();
      }, true);
    }, key);
    const other = await context.newPage();
    try {
      await other.goto(route);
      await page.goto(route);
      const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
      await picker.locator('summary').press('Enter');
      const field = picker.getByRole('combobox');
      await field.selectOption('reader-checklist');
      await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
      const savedRaw = (await page.evaluate(key => localStorage.getItem(key), key))!;
      const saved = JSON.parse(savedRaw);
      if (scenario === 'invalid-to-invalid') {
        await other.evaluate(key => localStorage.setItem(key, '{old invalid'), key);
        await page.reload();
        await expect(picker).toContainText('تعذّر قراءة الموضع المحفوظ');
        await picker.locator('summary').press('Enter');
      }
      await field.selectOption('reader-quiz');
      const newer = scenario === 'saved-to-stale'
        ? JSON.stringify({ version: saved.version, anchor: 'deleted-training-fixture' })
        : scenario === 'invalid-to-invalid' ? '{different invalid'
        : `{ "version": ${saved.version}, "anchor": "${saved.anchor}" }`;
      await other.evaluate(({ key, newer }) => localStorage.setItem(key, newer), { key, newer });
      const clear = picker.getByRole('button', { name: 'امسح الموضع', exact: true });
      await clear.press('Enter');
      await expect(picker.getByRole('status')).toContainText('ما انمسح الموضع: الموضع المحفوظ تغيّر');
      await expect(picker.getByRole('status')).toBeFocused();
      expect(await other.evaluate(key => localStorage.getItem(key), key)).toBe(newer);
      await expect(field).toHaveValue('reader-quiz');
      if (scenario === 'saved-to-stale') await expect(picker).toContainText('القسم لم يعد موجودًا');
      if (scenario === 'invalid-to-invalid') await expect(picker).toContainText('تعذّر قراءة الموضع المحفوظ');
      // A second explicit clear after the review acts only on the unchanged snapshot.
      await clear.press('Enter');
      await expect(picker.getByRole('status')).toHaveText('انمسح موضع الرجوع فقط.');
      expect(await other.evaluate(key => localStorage.getItem(key), key)).toBeNull();
      await expect(field).toHaveValue('reader-quiz');
      await expect(picker.locator('summary')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await other.close(); }
  });
}

for (const scenario of ['pending-draft', 'follow-saved', 'removed-elsewhere'] as const) {
  test('a stale save never replaces a reading place changed in another tab ('+scenario+')', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(key => {
      // Reproduce the action window before the cross-tab notification is applied.
      window.addEventListener('storage', event => {
        if (event.key === key) event.stopImmediatePropagation();
      }, true);
    }, key);
    await page.goto(route);
    const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await picker.locator('summary').press('Enter');
    const field = picker.getByRole('combobox');
    const save = picker.getByRole('button', { name: 'احفظ الموضع', exact: true });
    await field.selectOption('reader-checklist');
    await save.press('Enter');
    await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
    if (scenario === 'pending-draft') await field.selectOption('reader-quiz');
    const other = await context.newPage();
    try {
      await other.goto(route);
      const second = other.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
      await second.locator('summary').press('Enter');
      if (scenario === 'removed-elsewhere') {
        await second.getByRole('button', { name: 'امسح الموضع' }).press('Enter');
      } else {
        await second.getByRole('combobox').selectOption('reader-explanation');
        await second.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
      }
      const latest = await other.evaluate(key => localStorage.getItem(key), key);
      if (scenario === 'removed-elsewhere') expect(latest).toBeNull();
      else expect(latest).toContain('reader-explanation');
      await expect(picker.getByRole('link', { name: 'تابع من: قائمة التحقق' })).toBeVisible();
      await save.press('Enter');
      const actual = await page.evaluate(key => localStorage.getItem(key), key);
      expect(actual).toBe(latest);
      await expect(picker.getByRole('status')).toContainText('ما انحفظ الموضع: الموضع المحفوظ تغيّر');
      await expect(picker.getByRole('status')).toBeFocused();
      if (scenario === 'removed-elsewhere') {
        await expect(field).toHaveValue('');
        await expect(picker.getByRole('link', { name: /^تابع من:/ })).toHaveCount(0);
      } else {
        await expect(picker.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toBeVisible();
        await expect(field).toHaveValue(scenario === 'pending-draft' ? 'reader-quiz' : 'reader-explanation');
      }
      if (scenario === 'pending-draft') {
        // Only a second deliberate save after seeing the new bookmark writes B.
        await expect(picker).toContainText('اختيارك الحالي مش محفوظ');
        await save.press('Enter');
        await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
        expect(await other.evaluate(key => JSON.parse(localStorage.getItem(key)!).anchor, key)).toBe('reader-quiz');
      } else {
        // No write or resurrection of the previous bookmarked section.
        expect(await other.evaluate(key => localStorage.getItem(key), key)).toBe(latest);
      }
      await expect(page).toHaveURL(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await other.close(); }
  });
}

test('an actually cached offline reader protects a changed bookmark until reviewed', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  const saveLesson = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
  await expect(saveLesson).toBeEnabled();
  await saveLesson.press('Enter');
  await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 60000 });
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
  await page.close();
  await context.setOffline(true);
  const first = await context.newPage(), second = await context.newPage();
  try {
    for (const tab of [first, second]) {
      await tab.setViewportSize({ width: 320, height: 800 });
      const cdp = await context.newCDPSession(tab);
      await cdp.send('Network.enable');
      await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    }
    await first.addInitScript(key => {
      window.addEventListener('storage', event => {
        if (event.key === key) event.stopImmediatePropagation();
      }, true);
    }, key);
    expect((await first.goto(route))?.fromServiceWorker()).toBe(true);
    expect((await second.goto(route))?.fromServiceWorker()).toBe(true);
    const A = first.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    const B = second.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await A.locator('summary').press('Enter');
    await B.locator('summary').press('Enter');
    await A.getByRole('combobox').selectOption('reader-quiz');
    await B.getByRole('combobox').selectOption('reader-explanation');
    await B.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(B.getByRole('status')).toContainText('انحفظ موضعك');
    const latest = await second.evaluate(key => localStorage.getItem(key), key);
    expect(latest).toContain('reader-explanation');
    await A.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(A.getByRole('status')).toContainText('ما انحفظ الموضع: الموضع المحفوظ تغيّر');
    await expect(A.getByRole('combobox')).toHaveValue('reader-quiz');
    await expect(A.getByRole('link', { name: 'تابع من: الشرح الكامل' })).toBeVisible();
    expect(await first.evaluate(key => localStorage.getItem(key), key)).toBe(latest);
    await expect(first.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible();
    await A.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(A.getByRole('status')).toContainText('انحفظ موضعك');
    expect(await second.evaluate(key => JSON.parse(localStorage.getItem(key)!).anchor, key)).toBe('reader-quiz');
    await expect(B.getByRole('link', { name: /تابع من:/ })).toHaveAttribute('href', '#reader-quiz');
    expect(await first.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await first.close(); await second.close(); }
});

test('an empty section choice does not erase the saved place and provides an explicit reset', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox');
  const save = picker.getByRole('button', { name: 'احفظ الموضع', exact: true });
  const reset = picker.getByRole('button', { name: 'ارجع للاختيار المحفوظ', exact: true });
  await field.selectOption('reader-checklist');
  await save.press('Enter');
  const resume = picker.getByRole('link', { name: 'تابع من: قائمة التحقق' });
  await expect(resume).toBeVisible();
  const record = await page.evaluate(key => localStorage.getItem(key), key);
  await field.selectOption('');
  await expect(field).toHaveValue('');
  await expect(field).toHaveAccessibleDescription(/ما اخترت قسمًا جديدًا.*موضع الرجوع المحفوظ ما تغيّر/, { timeout: 3000 });
  await expect(resume).toHaveAttribute('href', '#reader-checklist');
  await expect(picker.getByRole('link', { name: 'افتح القسم المختار بدون حفظ' })).toHaveCount(0);
  await save.press('Enter');
  await expect(picker.getByRole('status')).toHaveText('اختَر قسمًا موجودًا في هذا الدرس.');
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(record);
  expect((await reset.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reset.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('reader-checklist');
  await expect(reset).toHaveCount(0);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(record);

  await field.selectOption('');
  const other = await context.newPage();
  try {
    await other.goto(route);
    const second = other.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await second.locator('summary').press('Enter');
    await second.getByRole('combobox').selectOption('reader-explanation');
    await second.getByRole('button', { name: 'احفظ الموضع', exact: true }).press('Enter');
    const newResume = picker.getByRole('link', { name: 'تابع من: الشرح الكامل' });
    await expect(newResume).toBeVisible();
    await expect(field).toHaveValue('');
    await page.bringToFront();
    await reset.focus();
    await expect(reset).toBeFocused();
    await second.getByRole('button', { name: 'امسح الموضع', exact: true }).press('Enter');
    await expect(reset).toHaveCount(0);
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('');
    await expect(newResume).toHaveCount(0);
    await expect(field).not.toHaveAccessibleDescription(/موضع الرجوع المحفوظ ما تغيّر/);
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
    await page.evaluate(() => document.documentElement.style.fontSize = '32px');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await other.close(); }
});
