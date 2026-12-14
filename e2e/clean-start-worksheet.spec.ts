import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the clean-start example index reaches each case by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17');
      const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(7);
      const seen = new Set<string>();
      for (const link of await links.all()) {
        const hash = (await link.getAttribute('href'))!;
        seen.add(hash);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/learn/production/17${hash}`);
        const summary = page.locator(`summary${hash}`);
        await expect(summary).toBeFocused();
        await expect(summary).toBeInViewport();
        const details = summary.locator('..');
        if (!javaScriptEnabled && (await details.getAttribute('open')) === null) await summary.press('Enter');
        await expect(details).toHaveAttribute('open', '');
        await expect(details.getByRole('term').first()).toBeVisible();
      }
      expect(seen.size).toBe(7);
      const worksheet = page.locator('#clean-start-worksheet');
      await worksheet.press('Enter');
      const draft = worksheet.locator('..');
      await draft.getByRole('link', { name: 'ارجع لفهرس أمثلة التشغيل' }).press('Enter');
      await expect(index.getByRole('heading')).toBeFocused();
      await expect(draft).toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`clean-start evidence separates documented defaults from effective settings (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17');
      const worksheet = page.locator('#clean-start-worksheet');
      await worksheet.press('Enter');
      const card = worksheet.locator('..');
      const field = card.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/الإعداد الفعلي الذي يؤثّر على النتيجة.*لا تُدرج أسرارًا/);
      await expect(field).toHaveValue(/لم تُنفّذ التجربة/);
      await expect(field).not.toHaveValue(/٢٥ واجبًا/);
      await card.getByRole('link', { name: 'راجع مثال الإعداد الفعلي وقت التشغيل' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-effective-config');
      const summary = page.locator('#clean-start-effective-config');
      if (!javaScriptEnabled) await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const example = summary.locator('..');
      await expect(example.getByText(/تجاوز القيمة الافتراضية/)).toBeVisible();
      await expect(example).toContainText('لا تنسخ ملف الإعدادات كاملًا');
      await expect(example).toContainText('غير متحقق');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the clean-start deliverable points to a selectable unrun worksheet when clipboard is denied', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/learn/production/17');
  await page.getByRole('link', { name: 'افتح قالب تجربة التشغيل' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
  const summary = page.locator('#clean-start-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const field = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/لم تُنفّذ التجربة/);
  const copy = details.getByRole('button', { name: 'نسخ القالب' });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(field).toBeFocused();
  await expect(details.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
  await expect(details.getByRole('status')).not.toContainText('تم نسخ');
  const selected = await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd));
  expect(selected).toBe(await field.inputValue());
});

test('the clean-start worksheet remains readable and keyboard-selectable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-worksheet');
    const summary = page.locator('#clean-start-worksheet');
    await summary.press('Enter');
    await page.keyboard.press('Tab');
    const details = summary.locator('..');
    const field = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('readonly', '');
    await expect(field).toHaveValue(/أين لازم ينحفظ السجل/);
    await expect(details.getByRole('button', { name: 'نسخ القالب' })).toBeDisabled();
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`clean checkout and clean database are separate proof (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17');
      const exercise = page.getByRole('region', { name: 'هل يشتغل المشروع على جهاز زميلك؟' });
      const question = exercise.getByText('هل نسخة كود جديدة تعني إن قاعدة البيانات جديدة؟', { exact: true });
      expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await question.press('Enter');
      await expect(question).toBeFocused();
      const answer = question.locator('..');
      await expect(answer).toContainText('إنشاء الجداول من الصفر ما انجرّب');
      await expect(answer).toContainText('سجّل نتيجة إنشاء الجداول ونتيجة الحفظ كل وحدة لحالها');
      await expect(answer).toContainText('لا تمسح قاعدة موجودة');
      const draft = exercise.locator('#clean-start-worksheet');
      await draft.press('Enter');
      const field = draft.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/تهيئة القاعدة من الصفر/);
      await expect(field).toHaveValue(/لم تُنفّذ التجربة/);
      await expect(field).not.toHaveValue(/زميلك نزّل نفس النسخة/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`a successful startup with copied dependencies is not fresh installation proof (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17');
      const worksheet = page.locator('#clean-start-worksheet');
      await worksheet.press('Enter');
      const card = worksheet.locator('..');
      const field = card.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/تجربة تثبيت جديدة أو حزم موجودة أو لم يُفحص/);
      await expect(field).toHaveValue(/لم تُنفّذ التجربة/);
      const link = card.getByRole('link', { name: 'راجع مثال التشغيل بدون تثبيت جديد' });
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(/#clean-start-fresh-install$/);
      const summary = page.locator('#clean-start-fresh-install');
      if (javaScriptEnabled) {
        await expect(summary).toBeFocused();
      } else {
        await summary.press('Enter');
      }
      await expect(summary).toBeInViewport();
      const example = summary.locator('..');
      await expect(example.getByText(/هذا ما بيثبت إن شخصًا يبدأ بدونها/)).toBeVisible();
      await expect(example.getByText(/هذا لا يثبت إن مصادر التنزيل كانت متاحة/)).toBeVisible();
      await expect(example).toContainText('ما في داعي تمسح ذاكرة جهازك');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
