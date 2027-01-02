import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the clean-start example index reaches each case by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17');
      const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(18);
      const seen = new Set<string>();
      for (const link of await links.all()) {
        const hash = (await link.getAttribute('href'))!;
        seen.add(hash);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/learn/production/17${hash}`);
        if (hash === '#clean-start-filter-practice') {
          const heading = page.locator(hash);
          await expect(heading).toBeFocused();
          await expect(heading).toBeInViewport();
          await expect(heading.locator('..').getByText(/عدد المؤرشف غير معروف/)).not.toBeVisible();
          continue;
        }
        const summary = page.locator(`summary${hash}`);
        await expect(summary).toBeFocused();
        await expect(summary).toBeInViewport();
        const details = summary.locator('..');
        if (!javaScriptEnabled && (await details.getAttribute('open')) === null) await summary.press('Enter');
        await expect(details).toHaveAttribute('open', '');
        await expect(details.getByRole('term').first()).toBeVisible();
      }
      expect(seen.size).toBe(18);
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
      await expect(field).toHaveValue(/إعداد البناء عن التشغيل:.*متى تُقرأ فعليًا.*ملفات البناء المعروضة/);
      await expect(field).not.toHaveValue(/SHOW_SETUP_HINT/);
      await expect(field).toHaveValue(/الفلتر والصفحة والترتيب وقت المشاهدة.*معرّف السجل التجريبي.*لم يُفحص/);
      await expect(field).not.toHaveValue(/العرض ما طابق المتوقع/);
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
      const buildSetting = example.getByRole('region', { name: 'غيّرنا الإعداد وأعدنا التشغيل. ليش الواجهة ما تغيّرت؟', exact: true });
      await expect(buildSetting.locator('bdi')).toHaveText(['SHOW_SETUP_HINT', 'false', 'true']);
      await expect(buildSetting).toContainText('سجل بدء الخدمة مش دليل إن الواجهة قرأتها');
      await expect(buildSetting).toContainText('إعادة البناء والفحص لم تُنفّذا');
      await expect(example).toContainText('السجل موجود');
      await expect(example).toContainText('العرض ما طابق المتوقع');
      await expect(example).toContainText('افحص الصفحة والفلتر');
      await expect(example.getByText('التحميل نجح وما في مطابقات', { exact: true }).locator('..')).toContainText('ما في واجبات مؤرشفة');
      await expect(example.getByText('التحميل تعذّر', { exact: true }).locator('..')).toContainText('عدد النتائج غير معروف');
      const stale = example.getByText('التحديث تعذّر والقائمة القديمة لسه ظاهرة', { exact: true }).locator('..');
      await expect(stale).toContainText('العدد الآن: غير معروف');
      await expect(stale).toContainText('لا تعرض النتائج القديمة كأنها نتيجة الفلتر الجديد');
      const answer = example.getByText('قارن جوابك برسالة مقترحة', { exact: true });
      const suggested = answer.locator('..').getByText(/عدد المؤرشف غير معروف/);
      await expect(suggested).not.toBeVisible();
      expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await answer.press('Enter');
      await expect(answer).toBeFocused();
      await expect(suggested).toBeVisible();
      await answer.press('Enter');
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
    const details = summary.locator('..');
    await page.keyboard.press('Tab');
    await expect(details.getByText('القالب طويل؟ ابدأ بتقرير محاولة واحدة', { exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(details.getByText('اقرأ القالب كاملًا على الصفحة', { exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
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



test('the handoff keeps a successful startup separate from an unrun reset', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-reset-scope');
    const summary = page.locator('#clean-start-reset-scope');
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('مشتركة أو نوعها غير مؤكّد، ما يعيد تهيئتها');
    await expect(example).toContainText('إعادة التهيئة لم تُجرّب');
    await example.getByRole('link', { name: 'افتح قالب توثيق حدود إعادة التهيئة' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const card = worksheet.locator('..');
    const field = card.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إعادة تهيئة بيانات الاختبار.*العزل والإذن والمسؤول.*لم تُنفّذ/);
    await expect(field).not.toHaveValue(/واجب تجربة التسليم/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the same record count after restart does not prove its latest edit survived', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
    await index.getByRole('link', { name: 'بقاء التعديل بعد إعادة التشغيل' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-restart-value');
    const summary = page.locator('#clean-start-restart-value');
    await expect(summary).toBeFocused();
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('شرط بقاء آخر تعديل فشل في المثال');
    await expect(example).toContainText('سبب رجوع القيمة غير مؤكد');
    await example.getByRole('link', { name: 'افتح قالب توثيق بقاء التعديل' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    await worksheet.press('Enter');
    const card = worksheet.locator('..');
    const field = card.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/بقاء تعديل سجل بعد إعادة التشغيل:.*القيمة قبل وبعد، وطريقة القراءة/);
    await expect(field).not.toHaveValue(/قراءة الفصل الثاني/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a responding local address does not prove the new app started', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
    await index.getByRole('link', { name: 'المنفذ مستخدم والصفحة تفتح' }).press('Enter');
    const summary = page.locator('#clean-start-port-conflict');
    const example = summary.locator('..');
    await expect(page).toHaveURL('/learn/production/17#clean-start-port-conflict');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('EADDRINUSE');
    await expect(example).toContainText('عنوان 3100 ردّ من النسخة A');
    await expect(example).toContainText('بدء B على 3100 فشل، وفحص حفظ واجب على B لم يُنفّذ');
    const oldTab = example.getByRole('region', { name: 'التبويب القديم لسه بيعرض الصفحة. هل الخدمة شغّالة الآن؟' });
    await expect(oldTab).toContainText('ما حصلنا على ردّ من الخدمة في المحاولة الجديدة');
    await expect(oldTab).toContainText('محتوى محلي، مش ردّ جديد من الخادم');
    await expect(oldTab).toContainText('فحص الحفظ في المثال لم يُنفّذ');
    const other = example.getByRole('region', { name: 'بعثت لزميلي عنوان localhost. ليش ما فتح؟', exact: true });
    await expect(other).toContainText('يشير للجهاز اللي عليه المتصفح، مش لجهاز المؤلّف');
    await expect(other).toContainText('تشغيل الزميل وحفظه لم يُفحصا');
    await expect(other).toContainText('مش «تشغيل من الدليل على جهاز الزميل»');
    await expect(other.getByRole('link')).toHaveCount(0);
    await expect(example).toContainText('لا توقف برنامجًا ما بتعرف مين صاحبه');
    await example.getByRole('link', { name: 'افتح قالب توثيق عنوان التشغيل' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/عند التباس عنوان التشغيل:.*العنوان المقصود.*النسخة اللذان ردّا فعليًا.*لم يُفحص/);
    await expect(field).toHaveValue(/إذا بقي تبويب قديم مفتوحًا:.*نتيجة الطلب الجديد ومصدره/);
    await expect(field).toHaveValue(/إذا جرّب زميل عنوان التشغيل:.*على أي جهاز بدأ التطبيق.*معاينة مأذونة.*الوصول والتشغيل والحفظ/);
    await expect(field).not.toHaveValue(/EADDRINUSE|3100|ما حصلنا على ردّ/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the assisted-start example and worksheet support a keyboard round trip', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-assisted');
    const summary = page.locator('#clean-start-assisted');
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('إعادة التشغيل من الدليل وحده: لم تُنفّذ');
    await expect(example).toContainText('إعادة بعد معرفة الخطوة');
    await expect(example).toContainText('زميلًا ما شاف التلميح يبدأ من نسخة نظيفة');
    await expect(example).toContainText('إذا لقى المجلد من الدليل نفسه');
    const guideVersion = example.getByRole('region', { name: 'شغّل النسخة المسلّمة، بس من دليل أحدث' });
    await expect(guideVersion).toContainText('اشتغلت النسخة A باتّباع دليل B');
    await expect(guideVersion).toContainText('تشغيلها بالوثائق المرفقة معها لم يُفحص');
    await expect(guideVersion.locator('bdi code')).toHaveText('README.md');
    const toDraft = example.getByRole('link', { name: 'افتح قالب توثيق المساعدة وإعادة التشغيل' });
    expect((await toDraft.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await toDraft.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/معرفة المجرب قبل المحاولة:.*أول مرة بدون تلميح \/ إعادة بعد معرفة خطوة \/ غير معروفة/);
    await expect(field).toHaveValue(/إعادة التشغيل من الدليل وحده:.*نسخة الدليل، الخطوة التي وجدها المجرب فيه/);
    await expect(field).toHaveValue(/مرجع تعليمات التشغيل التي اتّبعها المجرب فعلًا.*معرّف الدليل وهل طابق مرجع التسليم/);
    await expect(field).not.toHaveValue(/web\/|اشتغلت النسخة A/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    const back = panel.getByRole('link', { name: 'راجع مثال التشغيل بمساعدة' });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(summary).toBeFocused();
    await expect(example).toHaveAttribute('open', '');
    await expect(panel).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a local fixture outside the delivered revision is a setup blocker rather than a failed journey', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const link = page.getByRole('link', { name: 'ملف موجود على جهازك بس مش في النسخة', exact: true });
    await link.press('Enter');
    const summary = page.locator('#clean-start-missing-fixture');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (!await example.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    await expect(example).toContainText('شجرة الملفات لمعرّف التغيير المسلّم تحديدًا');
    await expect(example).toContainText('بيانات اصطناعية مصرح بمشاركتها');
    await expect(example).toContainText('رحلة الحفظ لم تُنفّذ');
    await expect(example).toContainText('بدون نسخ ملف من جهازك');
    await example.getByRole('link', { name: 'افتح قالب توثيق مصدر بيانات التجربة' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/مصدر بيانات البداية.*ضمن أي نسخة.*لم يُفحص/);
    await expect(template).toHaveValue(/مطابقة بيانات البداية قبل اختبار الميزة:.*مرجع مستقل للمدخلات المعتمدة ونسخته، الحالات والقيم المطلوبة.*مصدر المدخل الفعلي والحالات والقيم المشاهدة أو غير متحقق.*الإجراء إذا لم تطابق ونتيجة الحفظ والقراءة أو لم تُنفّذ/);
    await expect(template).not.toHaveValue(/الاثنين نشطين/);
    await expect(template).not.toHaveValue(/demo-assignments\.json/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync((await download.path())!, 'utf8')).toBe(await template.inputValue());
    const back = panel.getByRole('link', { name: 'راجع مثال مطابقة بيانات البداية' });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-fixture-content');
    const content = page.getByRole('heading', { name: 'إذا الملف اتولّد، افحص محتواه قبل الميزة' });
    await expect(content).toBeFocused();
    await expect(content).toBeInViewport();
    await expect(content.locator('..')).toContainText('الملف طابق');
    await expect(content.locator('..')).toContainText('بيانات البداية وقت التشغيل ما طابقت');
    const configJump = content.locator('..').getByRole('link', { name: 'شوف كيف تتحقّق من إعداد التشغيل الفعلي' });
    expect((await configJump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await configJump.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-effective-config');
    const config = page.locator('summary#clean-start-effective-config');
    await expect(config).toBeFocused();
    await expect(config).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a differently spelled fixture path is recorded apart from an absent file or untested save', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
    await index.getByRole('link', { name: 'الملف موجود بس كتابة المسار مختلفة', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-path-case');
    const summary = page.locator('#clean-start-path-case');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator(':scope > p bdi[dir="ltr"]')).toHaveText(['fixtures/tasks.json', 'fixtures/Tasks.json']);
    const spaced = example.getByRole('region', { name: 'وإذا المجلّد موجود واسمه فيه مسافة؟' });
    await expect(spaced.locator('dl code')).toHaveText(['cd ./Demo Workshop/web', 'too many arguments', 'cd "./Demo Workshop/web"', 'pwd']);
    await expect(spaced).toContainText('نجاح الانتقال ما بيثبت تشغيل التطبيق أو حفظ الواجب');
    await expect(example).toContainText('المسار الحرفي في الرسالة بمسار الملف في نفس النسخة');
    await expect(example).toContainText('نجاح جهاز المطوّر لحاله ما بيثبت ليش اختلفت النتيجة');
    await expect(example).toContainText('رحلة الحفظ لم تُنفّذ');
    await example.getByRole('link', { name: 'افتح قالب توثيق المسار المستخدم' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const draft = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(draft).toHaveValue(/مجلد تنفيذ الخطوة، المسار المطلوب حرفيًا، المسار في النسخة المسلّمة، ونتيجة الإعادة أو لم تُنفّذ/);
    await expect(draft).toHaveValue(/الأمر والمسار النسبي المنقّح، رسالة الخطأ، المجلّد الفعلي قبل وبعد، وهل نُفّذت الخطوة التالية/);
    await expect(draft).not.toHaveValue(/fixtures\/[Tt]asks\.json|Demo Workshop/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await draft.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('blocked private package access stops setup but does not score the save journey', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-fresh-install');
    const summary = page.locator('#clean-start-fresh-install');
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const scope = example.getByRole('region', { name: 'التثبيت وقف عند حزمة خاصة. شو النتيجة اللي نسجّلها؟' });
    await expect(scope).toContainText('التثبيت لم يكتمل');
    await expect(scope).toContainText('تشغيل التطبيق وحفظ الواجب «لم يُنفّذا»');
    await expect(scope).toContainText('ولا بتثبت إن الحزمة محذوفة');
    await expect(scope).toContainText('بدون نسخ مفاتيح الوصول');
    const exportScope = example.getByRole('region', { name: 'التثبيت خلص بتخطّي اعتماد. هل تصدير PDF جاهز؟' });
    await expect(exportScope).toContainText('تشغيل القائمة نجح؛ تجهيز محرّك PDF لم يُنفّذ؛ التصدير لم يُفحص');
    await expect(exportScope).toContainText('هالدليل ما بيكفي لاعتماده');
    await expect(exportScope).toContainText('إنشاء ملف وفتحه بعد تجهيز المحرّك المعتمد');
    await scope.getByRole('link', { name: 'افتح قالب توثيق عائق تنزيل الحزمة' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تعذّر تنزيل حزمة:.*رسالة خطأ منقّحة.*ما لم يصل إليه الفحص/);
    await expect(field).not.toHaveValue(/تم رفض الوصول|التثبيت لم يكتمل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the list practice links to blank evidence for an attempted retry', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-filter-practice');
    const exercise = page.locator('#clean-start-filter-practice').locator('..');
    await expect(exercise).toContainText('أعد المحاولة بنفس الفلتر');
    const jump = exercise.getByRole('link', { name: 'افتح قالب توثيق المحاولة وإعادتها' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const target = page.locator('summary#qa-evidence-worksheet');
    await expect(target).toBeFocused();
    const panel = target.locator('..');
    if (await panel.getAttribute('open') === null) await target.press('Enter');
    const draft = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(draft).toHaveValue(/لم يُنفّذ/);
    await expect(draft).not.toHaveValue(/تعذّر تحميل الواجبات المؤرشفة/);
    await expect(draft).toHaveValue(/الفلتر المطلوب.*مصدر الصفوف الظاهرة.*نتيجة الإعادة/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(readFileSync((await download.path())!, 'utf8')).toBe(await draft.inputValue());
    const retryCase = panel.getByText('غيّرت الفلتر وظهرت نتائج. هل نجحت إعادة المحاولة؟', { exact: true });
    await retryCase.press('Enter');
    await expect(retryCase.locator('..')).toContainText('الثاني طلب لفلتر مختلف');
    await expect(retryCase.locator('..')).toContainText('نتائج النشط بتضل ظاهرة');
    await expect(retryCase.locator('..')).toContainText('ما بتظهر رسالة خطأ كأنها تخصّ الفلتر الحالي');
    await expect(retryCase.locator('..')).toContainText('الإعادة لم تُنفّذ');
    const back = panel.getByRole('link', { name: 'راجع تمرين تعذّر التحميل بعد تغيير الفلتر' });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-filter-practice');
    await expect(exercise.getByRole('heading')).toBeFocused();
    await expect(exercise.getByText(/عدد المؤرشف غير معروف/)).not.toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the late-error example links to the distinct older-success practice', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('summary#qa-evidence-worksheet');
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const retry = worksheet.locator('..').getByText('غيّرت الفلتر وظهرت نتائج. هل نجحت إعادة المحاولة؟', { exact: true });
    await retry.press('Enter');
    const panel = retry.locator('..');
    await expect(panel).toContainText('تشغيل المحاكاة ما بيثبت نتيجة مشروعك');
    const jump = panel.getByRole('link', { name: 'جرّب ترتيب الردود في تمرين React' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state#react-search-practice');
    const heading = page.getByRole('heading', { name: 'جرّب توصل ردود البحث بترتيب مختلف' });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`a warm retry keeps first-save evidence and a cold retest separate (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/17';
      await page.goto(route);
      await page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' }).getByRole('link', { name: 'جاهزية الحفظ' }).press('Enter');
      await expect(page).toHaveURL(route + '#clean-start-readiness');
      const summary = page.locator('summary#clean-start-readiness');
      await expect(summary).toBeFocused();
      const answer = summary.locator('..');
      if (!javaScriptEnabled && await answer.getAttribute('open') === null) await summary.press('Enter');
      const example = answer.getByRole('region', { name: 'نجح الحفظ بعد الانتظار. هل انحلّت مشكلة أول حفظ؟' });
      await expect(example).toContainText('أول حفظ فشل قبل الجاهزية');
      await expect(example).toContainText('الحفظ والقراءة نجحا بعد الجاهزية');
      await expect(example).toContainText('مش مدة انتظار ثابتة');
      await expect(example).toContainText('فحص التعديل من تشغيل جديد لم يُنفّذ');
      const jump = answer.getByRole('link', { name: 'افتح قالب توثيق أول حفظ وإعادته' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(route + '#clean-start-worksheet');
      const worksheet = page.locator('summary#clean-start-worksheet');
      await expect(worksheet).toBeFocused();
      const details = worksheet.locator('..');
      if (!javaScriptEnabled && await details.getAttribute('open') === null) await worksheet.press('Enter');
      const source = details.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/وقت أول محاولة ونتيجتها.*دليل الجاهزية.*نتيجة الحفظ والقراءة.*إعادة الفحص من تشغيل جديد/);
      await expect(source).not.toHaveValue(/أول حفظ فشل|عشرين ثانية/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        details.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('local-deployment.md');
      expect(readFileSync(await download.path(), 'utf8')).toBe(await source.inputValue());
      await page.goBack();
      await expect(page).toHaveURL(route + '#clean-start-readiness');
      await expect(example).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('fresh source in an inherited shell does not prove the guide was sufficient', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-effective-config');
    const summary = page.locator('summary#clean-start-effective-config');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'مجلد جديد، بس الجلسة ورثت إعدادًا من جهازك', exact: true });
    await expect(example).toContainText('جلسة الطرفية ورثت اسم مجموعة البيانات الاصطناعية');
    await expect(example).toContainText('الزميل ما وصل للحفظ');
    await expect(example).toContainText('لا تنسخ ملف إعداداتك أو قيم اتصال حقيقية');
    await expect(example).toContainText('إعادة الفحص لم تُنفّذ');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الإعداد الموروث', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('summary#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إعداد موروث من تشغيل سابق:.*كيف عرفت مصدره.*لم تُنفّذ/);
    await expect(field).not.toHaveValue(/اسم مجموعة بيانات الاختبار مطلوب/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`startup checkpoints lead to separate evidence examples (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const path = '/learn/production/17';
      await page.goto(path);
      const nav = page.getByRole('navigation', { name: 'وين وقف أول تشغيل؟' });
      await expect(nav).toContainText('ثلاث نتائج مختلفة');
      for (const id of ['clean-start-fresh-install', 'clean-start-readiness', 'clean-start-restart-value']) {
        const link = nav.locator(`a[href="#${id}"]`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(path + '#' + id);
        const summary = page.locator(`summary#${id}`);
        await expect(summary).toBeFocused();
        const answer = summary.locator('..');
        if (!javaScriptEnabled && await answer.getAttribute('open') === null) await summary.press('Enter');
        await expect(answer).toHaveAttribute('open', '');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a fresh start in display-only mode does not verify the test service', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-effective-config');
    const summary = page.locator('#clean-start-effective-config');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'القائمة فتحت عند الزميل. من وين إجت البيانات؟', exact: true });
    await expect(example).toBeVisible();
    await expect(example).toContainText('ظهر نفس عنوان الواجب في الوضعين');
    await expect(example).toContainText('فتح العرض التجريبي؛ الربط بخدمة الاختبار لم يُفحص');
    await expect(example).toContainText('المصدر الفعلي، اكتبه «غير متحقق»');
    await expect(example).toContainText('إعادة الفحص لم تُنفّذ');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق مصدر البيانات', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('#clean-start-worksheet');
    await expect(sheet).toBeFocused();
    if (await sheet.locator('..').getAttribute('open') === null) await sheet.press('Enter');
    const blank = sheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/مصدر بيانات التشغيل الذي تحقّقت منه:.*عرض تمثيلي.*خدمة الاختبار المعزولة.*غير متحقق/);
    await expect(blank).not.toHaveValue(/فتح العرض التجريبي؛ الربط بخدمة الاختبار لم يُفحص/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an installed runtime does not prove the terminal used the version required by the project', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-cases');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
    await index.getByRole('link', { name: 'إصدار الأداة المثبّت مش اللي اشتغل' }).press('Enter');
    const summary = page.locator('#clean-start-runtime-version');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['Node 22', 'v20.0.0', 'node --version']);
    await expect(example).toContainText('فتح التطبيق وحفظ الواجب «لم يُنفّذا»');
    await expect(example).toContainText('مش إثبات إنه السبب الوحيد');
    await expect(example).toContainText('مش توصية بإصدار لكل المشاريع');
    await example.getByRole('link', { name: 'افتح قالب توثيق إصدار التشغيل الفعلي' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/الإصدار المطلوب ومصدره، الإصدار الفعلي من نافذة ومجلد المحاولة/);
    await expect(template).not.toHaveValue(/Node 22|v20\.0\.0/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a successful install after a lockfile update is evidence for the new revision only', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-fresh-install');
    const summary = page.locator('#clean-start-fresh-install');
    const details = summary.locator('..');
    if (await details.getAttribute('open') === null) await summary.press('Enter');
    const example = details.getByRole('region', { name: 'اشتغل بعد تحديث ملف إصدارات الحزم. هل النسخة الأولى قابلة للتشغيل؟' });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText('package-lock.json');
    await expect(example).toContainText('التثبيت وفتح الصفحة نجحا على «ب»؛ حفظ الواجب ما انجرّب');
    await expect(example).toContainText('ولا تستبدل النتيجة بنجاح «ب»');
    await expect(example).toContainText('فتح الصفحة لا يثبت حفظ الواجب');
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب تسجيل نتيجة التثبيت قبل التعديل وبعده' });
    expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await worksheetLink.press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا تغيّر ملف إصدارات الحزم:.*نسخة التسليم ونتيجة التثبيت عليها.*نسخة الإعادة والنتيجة عليها/);
    await expect(source).not.toHaveValue(/التثبيت وفتح الصفحة نجحا على «ب»/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a clean source checkout in a prepared browser does not demonstrate a first visit', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل', exact: true });
    await index.getByRole('link', { name: 'حفظ المتصفح والخادم', exact: true }).press('Enter');
    const start = page.locator('#clean-start-browser-storage');
    await expect(start).toBeFocused();
    if (await start.locator('..').getAttribute('open') === null) await start.press('Enter');
    const example = page.getByRole('region', { name: 'الكود جديد، بس المتصفح متذكّر الإعداد الأول' });
    await expect(example).toContainText('القائمة فتحت في ملف متصفح مهيّأ مسبقًا؛ مسار أول زيارة لم يُفحص');
    await expect(example).toContainText('ملف متصفح منفصل للاختبار ما فيه حالة محفوظة للموقع');
    await expect(example).toContainText('بدون مسح ملفك الأساسي');
    await expect(example).toContainText('مش تجربة نفّذناها');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق أول زيارة للمتصفح' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('#clean-start-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/أول زيارة للمتصفح .*ملف اختبار جديد أو مهيّأ أو غير مؤكّد.*ظهور شاشة الإعداد.*إعادة التحميل/);
    await expect(template).not.toHaveValue(/عرض أسبوعي|القائمة فتحت في ملف متصفح/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('opening a delivery archive and running from Git are separate handoff checks', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-cases');
    await page.getByRole('link', { name: 'تشغيل نسخة Git مش فحص حزمة التسليم', exact: true }).press('Enter');
    const summary = page.locator('#clean-start-delivered-archive');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText('handoff.zip');
    await expect(example).toContainText('الوصول وفك الضغط نجحا');
    await expect(example).toContainText('الحفظ من الحزمة: لم يُنفّذ');
    await expect(example).toContainText('ما تنقل نتيجة المستودع إلى تقرير الحزمة');
    await expect(example).toContainText('إعادة فحص الحزمة الجديدة لم تُنفّذ هنا');
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق فحص الحزمة المسلّمة' });
    expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await worksheetLink.press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const details = worksheet.locator('..');
    if (await details.getAttribute('open') === null) await worksheet.press('Enter');
    const field = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/نتيجة الوصول وفك الضغط، أول عائق أو آخر خطوة تحققت منها، ودليل أي مسار بديل منفصل/);
    await expect(field).not.toHaveValue(/handoff\.zip/);
    const examples = details.getByRole('navigation', { name: 'أمثلة فحص حزمة التسليم', exact: true });
    const content = examples.getByRole('link', { name: 'راجع مثال الملف الزائد داخل الحزمة', exact: true });
    expect((await content.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await content.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-extra-archive-file');
    await expect(page.locator('#clean-start-extra-archive-file')).toBeFocused();
    await expect(example).toHaveAttribute('open', '');
    await page.getByRole('link', { name: 'افتح قالب مراجعة ملفات الحزمة', exact: true }).press('Enter');
    await expect(worksheet).toBeFocused();
    const run = examples.getByRole('link', { name: 'راجع تجربة تشغيل الحزمة المسلّمة', exact: true });
    expect((await run.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await run.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-delivered-archive');
    await expect(summary).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('each startup example returns the keyboard to its own index link without closing it', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-cases');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
    const links = index.getByRole('link');
    await expect(links).toHaveCount(18);
    for (const [i, link] of (await links.all()).entries()) {
      const hash = (await link.getAttribute('href'))!;
      const linkId = (await link.getAttribute('id'))!;
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/17' + hash);
      const target = page.locator(hash);
      await expect(target).toBeFocused();
      const example = target.locator('..');
      if (await target.evaluate(el => el.tagName) === 'SUMMARY' && await example.getAttribute('open') === null) await target.press('Enter');
      const back = example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس التشغيل', exact: true }).last();
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(back).toHaveAttribute('href', '#' + linkId);
      await back.press('Enter');
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
      if (await target.evaluate(el => el.tagName) === 'SUMMARY') await expect(example).toHaveAttribute('open', '');
      if (i + 1 < 18) {
        await page.keyboard.press('Tab');
        await expect(links.nth(i + 1)).toBeFocused();
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('successful dependency installation does not prove generation or successful startup', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-fresh-install');
    const summary = page.locator('#clean-start-fresh-install');
    const details = summary.locator('..');
    if (await details.getAttribute('open') === null) await summary.press('Enter');
    const generation = details.getByRole('region', { name: 'الحزم نزلت. ليش ملفّ مولَّد لسه ناقص؟' });
    await expect(generation).toContainText('التثبيت نجح، التوليد لم يُنفّذ، محاولة بدء التطبيق فشلت، وحفظ الواجب لم يُنفّذ');
    await expect(generation).toContainText('ما شغّلنا التوليد أو الإعادة في المثال');
    const link = generation.getByRole('link', { name: 'افتح قالب توثيق الملف المولَّد' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/الخطوة المعتمدة ومجلّدها ومخرجها المتوقع، دليل أنه نتج في هذه المحاولة أو لم يُفحص/);
    await expect(template).not.toHaveValue(/محاولة بدء التطبيق فشلت/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('running an archive successfully does not clear its sharing scope', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-delivered-archive');
    const summary = page.locator('#clean-start-delivered-archive');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الحزمة اشتغلت، بس فيها ملف زيادة. هل نشاركها؟' });
    await expect(example).toContainText('التشغيل والحفظ من الحزمة نجحا');
    await expect(example).toContainText('مراجعة محتوى المشاركة فشلت');
    await expect(example).toContainText('أوقف إرسال الحزمة');
    await expect(example).toContainText('إعادة فحص الحزمة لم تُنفّذ');
    const link = example.getByRole('link', { name: 'افتح قالب مراجعة ملفات الحزمة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/نطاق الملفات المسموح للمستلم.*نتيجة مراجعة الأسماء دون نسخ المحتوى الداخلي.*نتيجة تشغيل الحزمة نفسها/);
    await expect(field).not.toHaveValue(/ملف ملاحظات داخلية|مراجعة محتوى المشاركة فشلت/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('repeatable setup checks for duplicate examples and preservation separately', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل', exact: true });
    const entry = index.getByRole('link', { name: 'التجهيز نجح مرتين بس كرّر البيانات', exact: true });
    expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await entry.press('Enter');
    const summary = page.locator('summary#clean-start-repeat-setup');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd').nth(0)).toContainText(/٣ سجلات.*بنفس المعرّف والعنوان/);
    await expect(example.locator('dd').nth(1)).toContainText(/٥ سجلات.*شرط عدم التكرار فشل.*شرط الحفاظ على واجب المجرب نجح/);
    const interrupted = example.getByRole('region', { name: 'التجهيز الأول وقف بالنص. هل الإعادة العادية بتكفي؟' });
    await expect(interrupted).toBeVisible();
    await expect(interrupted).toContainText('قراءة مستقلة أظهرت الأول فقط');
    await expect(interrupted).toContainText('هالنجاح ما بيثبت إن نفس الخطوة بتتعافى بعد تشغيل ناقص');
    await expect(interrupted).toContainText('إن كل مثال موجود مرة واحدة');
    await expect(interrupted).toContainText('الاستكمال المقترح لم يُنفّذ');
    await expect(example).toContainText('تفريغ القاعدة بين التشغيلين');
    await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس التشغيل', exact: true }).press('Enter');
    await expect(entry).toBeFocused();

    await example.getByRole('link', { name: 'افتح قالب توثيق إعادة التجهيز', exact: true }).press('Enter');
    const worksheet = page.locator('summary#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = await panel.getByRole('textbox', { name: 'قالب Markdown' }).inputValue();
    expect(template).toMatch(/إعادة تجهيز بيانات التدريب مسموحة:.*بلا تفريغ.*لم يُفحص/);
    expect(template).not.toMatch(/٣ سجلات|٥ سجلات|شرط عدم التكرار فشل/);
    expect(template).toMatch(/إذا انقطع التجهيز: .*دليل الحالة الجزئية، مسار الاستكمال المصرّح به أو عائقه/);
    expect(template).not.toContain('قراءة مستقلة أظهرت الأول فقط');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(template);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a fresh server can still serve a build from a different source revision', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل', exact: true });
    await index.getByRole('link', { name: 'العملية جديدة، بس ملفات البناء من نسخة قديمة', exact: true }).press('Enter');
    const summary = page.locator('summary#clean-start-stale-build');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd').nth(0)).toContainText(/الخادم الجديد بدأ.*النسخة «أ».*كود المجلد هو «ب»/);
    await expect(example.locator('dd').nth(1)).toContainText('تشغيل بناء «ب» وحفظ واجب عليه لم يُنفّذا');
    await expect(example).toContainText('النسخة المخدومة «غير مؤكّدة»');
    const patch = example.getByRole('region', { name: 'رقم النسخة نفسه، بس بنينا بعد تعديل محلّي' });
    await expect(patch).toContainText('بناء من النسخة المسجّلة مع تعديل محلي');
    await expect(patch).toContainText('سجّل نطاق البناء «غير مؤكّد» بدل وصفه بالنظيف');
    await expect(patch).toContainText('ابنِ نسخة نظيفة في مجلّد اختبار منفصل');
    await expect(patch).toContainText('اترك تعديلك المحلي بمكانه');
    await example.getByRole('link', { name: 'افتح قالب توثيق البناء المخدوم', exact: true }).press('Enter');
    const sheet = page.locator('summary#clean-start-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/ملفات بناء جاهزة:.*مرجع البناء الذي خدم طلبًا جديدًا.*نتيجة فحص الحفظ/);
    await expect(field).not.toHaveValue(/كود المجلد هو «ب»|الخادم الجديد بدأ/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the local-storage example distinguishes a different port from deleting a draft', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل', exact: true });
    await index.getByRole('link', { name: 'حفظ المتصفح والخادم', exact: true }).press('Enter');
    const summary = page.locator('summary#clean-start-browser-storage');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'نفس المتصفح، بس تغيّر منفذ التشغيل. انحذفت المسودة؟' });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['localStorage', 'http://localhost:3000', 'http://localhost:3001']);
    await expect(example).toContainText('المسودة بقيت على العنوان الأول وما ظهرت على الثاني');
    await expect(example).toContainText('بدون إعادة الحفظ أو مسح بيانات الموقع');
    await expect(example).toContainText('«غير معروفة» بدل «انحذفت»');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق عنوان التخزين المحلي' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('summary#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/تغيّر عنوان التخزين المحلي.*العنوانان في الاختبار.*الرجوع للعنوان الأول دون إعادة الحفظ/);
    await expect(field).not.toHaveValue(/localhost:300[01]|المسودة بقيت على العنوان الأول/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('successful homework save does not verify background report readiness', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-readiness');
    const summary = page.locator('summary#clean-start-readiness');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الواجب انحفظ. ليش التقرير لسه قيد التجهيز؟' });
    await expect(example).toContainText('الحفظ والقراءة نجحا');
    await expect(example).toContainText('جاهزية التقرير ضمن المهلة فشلت');
    await expect(example).toContainText('ما بيثبت إنها السبب الوحيد');
    await expect(example).toContainText('إعادة التجربة لم تُنفّذ');
    const launch = example.getByRole('link', { name: 'راجع الفرق بين قبول التقرير وجاهزية الملف', exact: true });
    await expect(launch).toHaveAttribute('href', '/learn/production/18#release-report-queued');
    const templateLink = example.getByRole('link', { name: 'افتح قالب توثيق جاهزية خدمة التقارير', exact: true });
    expect((await templateLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await templateLink.press('Enter');
    const worksheet = page.locator('summary#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا احتاجت رحلة خدمة خلفية:.*خطوة تشغيلها في الدليل.*مهلة الإكمال.*ما بقي قيد الانتظار/);
    await expect(field).not.toHaveValue(/الحفظ والقراءة نجحا|جاهزية التقرير ضمن المهلة فشلت/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
    await launch.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-report-queued');
    await expect(page.locator('summary#release-report-queued')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('fixture parsing does not prove every required record was imported', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-missing-fixture');
    const summary = page.locator('summary#clean-start-missing-fixture');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'ملف البيانات انقرأ. هل استُورد كل سجل؟' });
    await expect(example.locator('bdi code')).toHaveText(['FIX-A', 'FIX-B']);
    await expect(example).toContainText('استُورد سجل من اثنين');
    await expect(example).toContainText('حالة الأرشفة لم تُختبر');
    await expect(example).toContainText('إعادة الاستيراد لم تُنفّذ');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق السجلات المتخطّاة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('summary#clean-start-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تخطّى تجهيز البيانات بعض السجلات:.*للمقبول والمتخطّى.*والميزة التي لم تُفحص/);
    await expect(field).not.toHaveValue(/FIX-[AB]|استُورد سجل من اثنين/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('a successful clean database setup does not verify upgrade of older data', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-empty-database');
    const question = page.locator('#clean-start-empty-database');
    await expect(question).toBeFocused();
    if (await question.locator('..').getAttribute('open') === null) await question.press('Enter');
    const example = page.getByRole('region', { name: 'أنشأنا قاعدة من الصفر. هل جرّبنا الترقية من النسخة القديمة؟', exact: true });
    await expect(example).toContainText('التهيئة والحفظ والقراءة نجحوا في قاعدة فارغة');
    await expect(example).toContainText('تطبيق تغيير المخطط ونقل مواعيد السجلات القديمة «لم يُفحصا»');
    await expect(example).toContainText('اقرأ نفس السجلات بعد التغيير، ثم جرّب حفظًا جديدًا');
    await expect(example.getByRole('link', { name: 'راجع دليل فحص تطبيق الترحيل قبل الإصدار' })).toHaveAttribute('href', '/learn/production/18#release-migration-preview');
    await example.getByRole('link', { name: 'افتح قالب فصل التهيئة عن الترقية' }).press('Enter');
    const sheet = page.locator('#clean-start-worksheet');
    await expect(sheet).toBeFocused();
    if (await sheet.locator('..').getAttribute('open') === null) await sheet.press('Enter');
    const source = sheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا لزم دعم بدء جديد وترقية نسخة قديمة:.*نسخة المخطط عند البداية لكل مسار.*قراءة السجل القديم وحفظ الجديد/);
    await expect(source).not.toHaveValue(/نجحوا في قاعدة فارغة|النسخة «ب»/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a delivered setup file can exist without being directly executable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة التشغيل' });
    await index.getByRole('link', { name: 'الملف موجود بس مش قابل للتنفيذ مباشرة' }).press('Enter');
    await expect(page).toHaveURL(/#clean-start-script-mode$/);
    const summary = page.locator('#clean-start-script-mode');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText([
      './scripts/setup-demo', 'Permission denied', 'git ls-files --stage -- scripts/setup-demo', '100644', '100755',
    ]);
    await expect(example).toContainText('الرسالة لحالها ما بتثبت السبب');
    await expect(example).toContainText('تشغيل الميزة وحفظ واجب تجريبي لم يُنفّذا');
    await example.getByRole('link', { name: 'افتح قالب توثيق عائق تشغيل الملف' }).press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/scripts\/setup-demo/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('restarting the same container does not verify persistence after replacement', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-restart-value');
    const summary = page.locator('#clean-start-restart-value');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'أعدنا تشغيل نفس الحاوية. هل جرّبنا استبدالها؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['HW-51', 'WEB-A']);
    await expect(example).toContainText('الحفظ بقي بعد إعادة تشغيل نفس الحاوية');
    await expect(example).toContainText('ما بنقدر نقول إن البيانات رح تضيع');
    await expect(example).toContainText('فحص الاستبدال لم يُنفّذ');
    const link = example.getByRole('link', { name: 'افتح قالب فصل إعادة التشغيل عن الاستبدال', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
    const sheet = page.locator('#clean-start-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/HW-51|WEB-A/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`clean startup distinguishes a stored instant from the calendar day shown (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17#clean-start-effective-config');
      const summary = page.locator('summary#clean-start-effective-config');
      await expect(summary).toBeFocused();
      const details = summary.locator('..');
      if (!javaScriptEnabled && await details.getAttribute('open') === null) await summary.press('Enter');
      await expect(details).toHaveAttribute('open', '');
      const example = details.getByRole('region', { name: 'نفس الواجب ظهر تحت يومين مختلفين. هل تغيّر موعده؟' });
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText([
        '2027-01-05T23:30:00Z',
        '2027-01-05 23:30 (UTC)',
        '2027-01-06 01:30 (UTC+02:00)',
      ]);
      await expect(example).toContainText('القائمتان لازم تعرضا نفس يوم المقرر');
      await expect(example).toContainText('اختلاف اليوم متوقّع');
      await expect(example).toContainText('بدل تعديل الموعد المخزّن');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('a successful emulated startup does not prove the native build ran', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17#clean-start-image-digest');
    const summary = page.locator('#clean-start-image-digest');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'اشتغل على جهاز ARM. هل شغّلنا نسخة ARM الأصلية؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['ARM64', 'x86-64']);
    await expect(example).toContainText('الحفظ والقراءة نجحوا باستخدام النسخة المحاكاة');
    await expect(example).toContainText('تشغيل نسخة ARM الأصلية لم يُفحص');
    await expect(example).toContainText('طريقة التشغيل غير مؤكّدة');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق معمارية التشغيل' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#clean-start-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا اختلفت معمارية الجهاز عن حزمة التشغيل: .*تشغيل أصلي أو محاكاة أو غير مؤكّد/);
    await expect(blank).not.toHaveValue(/ARM64|x86-64/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`calendar grouping evidence has its own blank worksheet field and exact example link (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17#clean-start-calendar-zone');
      const example = page.getByRole('region', { name: 'نفس الواجب ظهر تحت يومين مختلفين. هل تغيّر موعده؟', exact: true });
      const heading = example.getByRole('heading');
      await expect(heading).toBeInViewport();
      await expect(example.locator('bdi')).toHaveText(['2027-01-05T23:30:00Z', '2027-01-05 23:30 (UTC)', '2027-01-06 01:30 (UTC+02:00)']);
      if (javaScriptEnabled) await expect(page.locator('#clean-start-worksheet').locator('..').locator('button').filter({hasText:'نسخ القالب'})).toBeEnabled();
      const link = example.getByRole('link', { name: 'افتح قالب توثيق يوم العرض' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const worksheet = page.locator('#clean-start-worksheet');
      await expect(worksheet).toBeFocused();
      const panel = worksheet.locator('..');
      if (javaScriptEnabled) await expect(panel).toHaveAttribute('open','');
      else if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
      const download = panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' });
      const template = await blank.inputValue();
      expect(template).toMatch(/إذا اختلف يوم عرض الموعد: \[.*المنطقة الفعلية واليوم المتوقع والمشاهد بكل بيئة/);
      expect(template).not.toContain('2027-01-05');
      const href = (await download.getAttribute('href'))!;
      expect(decodeURIComponent(href.split(',').slice(1).join(','))).toBe(template);
      const back = panel.getByRole('link', { name: 'راجع مثال اختلاف يوم العرض' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-calendar-zone');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`build dependencies and runtime dependencies have separate startup evidence (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17#clean-start-fresh-install');
      const summary = page.locator('#clean-start-fresh-install');
      if (!(await summary.locator('..').evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      const example = summary.locator('..').getByRole('region', { name: 'البناء نجح بكل الحزم. هل حزمة التشغيل فيها اللي تحتاجه؟' });
      await expect(example.locator('dd')).toHaveCount(3);
      await expect(example).toContainText('نجاح البناء بالحزم اللي كانت متاحة');
      await expect(example).toContainText('محاولة بدء الخادم التي فشلت');
      await expect(example).toContainText('فتح الصفحة والحفظ لم يُنفّذا');
      await expect(example).toContainText('لا تضف كل حزم التطوير إلى حزمة التشغيل');
      await expect(example).toContainText('الإعادة المقترحة لم تُنفّذ');
      const link = example.getByRole('link', { name: 'افتح قالب توثيق اعتماديات البناء والتشغيل' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
      const worksheet = page.locator('#clean-start-worksheet');
      const panel = worksheet.locator('..');
      if (!(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await worksheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/إذا اختلفت اعتماديات البناء والتشغيل: .*ما لزم للبناء وما لزم عند التشغيل.*نتيجة بدء الحزمة المسلّمة والحفظ أو لم يُنفّذ/);
      await expect(field).not.toHaveValue(/مكتبة معالجة العناوين|محاولة بدء الخادم التي فشلت/);
      const blank = await field.inputValue();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('local-deployment.md');
      const chunks: Uint8Array[] = [];
      for await (const chunk of await download.createReadStream()) chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(blank);
      await panel.getByRole('link', { name: 'راجع مثال اعتماديات حزمة التشغيل' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-build-runtime-deps');
      const heading = example.getByRole('heading');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`first startup report separates the fictional blocker from unrun steps (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17#clean-start-title');
      const exercise = page.getByRole('region', { name: 'هل يشتغل المشروع على جهاز زميلك؟' });
      const forward = exercise.getByRole('link', { name: 'شوف كيف تكتب تقرير أول محاولة تشغيل', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-first-report');
      const report = page.getByRole('region', { name: 'أول تقرير: التثبيت اكتمل والتشغيل توقّف' });
      await expect(report.getByRole('heading')).toBeFocused();
      await expect(report.getByRole('heading')).toBeInViewport();
      await expect(report).toContainText('نتيجة افتراضية للتوضيح');
      await expect(report).toContainText('مجلد جديد لحاله ما بيثبت مصدر الحزم');
      await expect(report).toContainText('إعداد الاتصال بقاعدة الاختبار ناقص');
      await expect(report).toContainText('كلها لم تُنفّذ في مثالنا');
      await expect(report).toContainText('الإعادة لم تُنفّذ في المثال');
      await expect(report).toContainText('لا تمسح قاعدة موجودة');
      const apply = report.getByRole('link', { name: 'ابدأ تقرير مشروعك في القالب الفارغ', exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-blank');
      const blank = page.getByRole('region', { name: 'نص قالب دليل التشغيل الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const source = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const template = await source.inputValue();
      expect(template).toContain('لم تُنفّذ التجربة');
      expect(template).not.toContain('إعداد الاتصال بقاعدة الاختبار ناقص');
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: local-deployment.md', exact: true }).press('Enter')]);
      expect(readFileSync((await download.path())!, 'utf8')).toBe(template);
      await blank.getByRole('link', { name: 'ارجع لمثال تقرير أول محاولة', exact: true }).press('Enter');
      await expect(report.getByRole('heading')).toBeFocused();
      await report.getByRole('link', { name: 'ارجع لخطوات تجربة التشغيل', exact: true }).press('Enter');
      await expect(exercise.getByRole('heading', { level: 2 })).toBeFocused();
      await exercise.getByRole('link', { name: 'تخطّ الأمثلة وافتح قالب التشغيل الفارغ', exact: true }).press('Enter');
      await expect(blank.getByRole('heading')).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a matching image digest does not establish the mounted runtime files (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17#clean-start-image-digest');
      const summary = page.locator('#clean-start-image-digest');
      if (javaScriptEnabled) await expect(summary.locator('..')).toHaveAttribute('open', '');
      else if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const example = page.getByRole('region', { name: 'نفس بصمة الصورة، بس ملفات التطبيق جاية من مجلد خارجها', exact: true });
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['/app', '/app/version.txt', 'DEMO-A', '/app', 'bind mount', 'DEMO-B']);
      await expect(example).toContainText('رغم إن بصمة الصورة ما تغيّرت');
      await expect(example).toContainText('حتى لو الربط للقراءة فقط');
      await expect(example).toContainText('مش إثبات إن كل أجزاء التطبيق تنفّذت من نسخة «ب»');
      await expect(example).toContainText('الحفظ فيها «لم يُفحص»');
      await expect(example).toContainText('لا تمسح مجلد المضيف أو مجلدات بيانات التشغيل');
      await expect(example).toContainText('ما شغّلنا Docker أو حفظنا واجبًا');
      await expect(example.getByRole('link', { name: 'مرجع Docker لربط المجلدات' })).toHaveAttribute('href', 'https://docs.docker.com/engine/storage/bind-mounts/');
      await expect(example.getByRole('link', { name: 'الفرق بين بناء الصورة وتشغيل الحاوية' })).toHaveAttribute('href', '/learn/docker-container-workflow#docker-build-vs-running');
      const account = page.getByRole('region', { name: 'حساب التجهيز بيكتب التقرير. هل حساب تشغيل الخدمة بيقدر؟', exact: true });
      await expect(account.locator('bdi code')).toHaveText(['setup-demo', '0700', 'app-demo', 'EACCES']);
      await expect(account).toContainText('نجاح إنشاء ملف التجهيز لا يثبت إذن الكتابة لحساب التشغيل');
      await expect(account).toContainText('هوية العملية التي تحاول الكتابة فعلًا');
      await expect(account).toContainText('بأضيق إذن لازم لحساب الخدمة');
      await expect(account).toContainText('افتح الملف المرتبط بنفس الطلب وتحقّق من محتواه');
      await expect(account).toContainText('لا تشغّل التطبيق كمدير نظام');
      await expect(account).toContainText('وإعادة التجربة لم تُنفّذ');
      const core = account.getByRole('link', { name: 'جرّب مختبر عبور المجلّدات في درس Linux', exact: true });
      expect((await core.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await core.press('Enter');
      await expect(page).toHaveURL('/learn/linux-server-operations#linux-parent-traversal-proof');
      await expect(page.locator('#linux-parent-traversal-proof')).toBeFocused();
      await page.goBack();
      if (javaScriptEnabled) await expect(summary.locator('..')).toHaveAttribute('open', '');
      else if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const blankLink = account.getByRole('link', { name: 'وثّق حساب التشغيل ومجلد الكتابة في القالب الفارغ' });
      await blankLink.press('Enter');
      await expect(page.locator('#clean-start-blank')).toBeFocused();
      await page.goBack();
      if (javaScriptEnabled) await expect(summary.locator('..')).toHaveAttribute('open', '');
      else if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const link = example.getByRole('link', { name: 'افتح قالب توثيق مصدر ملفات الحاوية' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const worksheet = page.locator('#clean-start-worksheet');
      await expect(worksheet).toBeFocused();
      const panel = worksheet.locator('..');
      if (javaScriptEnabled) await expect(panel).toHaveAttribute('open', '');
      else if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(blank).toHaveValue(/إذا غطّى ربط مجلدٍ ملفات الصورة عند التشغيل:.*بصمة الصورة.*نوع الربط ومصدره المنقّح ووجهته.*دليل الملف الذي قُرئ فعليًا.*نتيجة الحفظ بطريقة التسليم المعتمدة/);
      await expect(blank).toHaveValue(/إذا نجحت الكتابة من التجهيز وفشلت من الخدمة:.*هوية حساب التجهيز والعملية الفعلية.*نتيجة إنشاء وقراءة مخرج جديد بحساب الخدمة أو لم يُنفّذ/);
      await expect(blank).not.toHaveValue(/DEMO-A|DEMO-B|\/app\/version.txt|setup-demo|app-demo|EACCES/);
      const [file] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: local-deployment.md' }).press('Enter')]);
      expect(readFileSync(await file.path(), 'utf8')).toBe(await blank.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true,false]) {
  test(`a new relative database file is not proof of lost records (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/17#clean-start-empty-database');
      const summary=page.locator('summary#clean-start-empty-database');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled && await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const example=page.getByRole('region',{name:'نفس اسم ملف القاعدة، بس الواجب القديم اختفى من القائمة',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText([
        'data/homework.sqlite3','/training/demo-a','HW-73','/training/demo-b',
        '/training/demo-a/data/homework.sqlite3','/training/demo-b/data/homework.sqlite3','PRAGMA database_list'
      ]);
      await expect(example).toContainText('اختفاؤه من القائمة الثانية مش دليل إنه انحذف');
      await expect(example).toContainText('المسار الثاني لم يحقّق الشرط');
      await expect(example).toContainText('القائمة الفارغة متوقّعة');
      await expect(example).toContainText('اتصال قراءة فقط');
      await expect(example).toContainText('هوية التخزين غير مؤكّدة');
      await expect(example).toContainText('إعادة التجربة مش منفّذة');
      await expect(example.getByRole('link',{name:'جرّب أثر مجلد العمل على مسار ملف في درس Linux'})).toHaveAttribute('href','/learn/linux-server-operations#linux-working-directory-proof');
      const link=example.getByRole('link',{name:'وثّق ملف التخزين الفعلي في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
      const sheet=page.locator('#clean-start-worksheet');
      await expect(sheet).toBeFocused();
      const panel=sheet.locator('..');
      if(!javaScriptEnabled && await panel.getAttribute('open')===null)await sheet.press('Enter');
      await expect(panel).toHaveAttribute('open','');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/مسار ملف نسبي:.*هوية ملف التخزين الفعلي.*نفس الملف أو ملف جديد.*لم يُفحص/);
      await expect(field).not.toHaveValue(/HW-73|\/training\/demo-/);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('local CommonJS resolves a synthetic dependency from an ancestor but not an independent checkout',async({},testInfo)=>{
  const root=testInfo.outputPath('resolution-fixtures');
  const parent=join(root,'parent'),nested=join(parent,'app'),separate=join(root,'standalone');
  mkdirSync(nested,{recursive:true});mkdirSync(separate,{recursive:true});
  const name='ai-course-synthetic-parent-dependency-462';
  const dependency=join('node_modules',name,'index.js');
  const manifest=JSON.stringify({name:'synthetic-app',private:true,dependencies:{}});
  const source=`try { const location=require.resolve('${name}');console.log(location);console.log(require('${name}')); } catch(error) { console.log(error.code); process.exitCode=1; }`;
  for(const dir of [nested,separate]){
    writeFileSync(join(dir,'package.json'),manifest);
    writeFileSync(join(dir,'server.cjs'),source);
  }
  const installFixture=(dir:string)=>{
    const path=join(dir,dependency);mkdirSync(join(dir,'node_modules',name),{recursive:true});
    writeFileSync(path,'module.exports = "synthetic-label";\n');
    return path;
  };
  const inherited=installFixture(parent);
  const run=(dir:string)=>spawnSync(process.execPath,[join(dir,'server.cjs')],{cwd:dir,encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH!,HOME:root,NODE_ENV:'test'}});
  expect(existsSync(join(nested,'node_modules'))).toBe(false);
  const first=run(nested);
  expect(first.status,first.stderr).toBe(0);
  expect(first.stdout.trim().split('\n')).toEqual([inherited,'synthetic-label']);
  const second=run(separate);
  expect(second.status,second.stderr).toBe(1);
  expect(second.stdout.trim()).toBe('MODULE_NOT_FOUND');
  // Materialize only the synthetic dependency in the independent fixture;
  // this is a resolver control, not an npm installation or package download.
  const local=installFixture(separate);
  const third=run(separate);
  expect(third.status,third.stderr).toBe(0);
  expect(third.stdout.trim().split('\n')).toEqual([local,'synthetic-label']);
  expect(readFileSync(join(nested,'package.json'),'utf8')).toBe(manifest);
});

for(const javaScriptEnabled of [true,false]){
  test(`a clean project directory can still borrow an ancestor module (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/17#clean-start-fresh-install');
      const summary=page.locator('#clean-start-fresh-install');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'المجلّد جديد. هل التطبيق قرأ حزمة من مجلّد خارجه؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['demo-label','server.cjs','require.resolve("demo-label")','node_modules','MODULE_NOT_FOUND']);
      await expect(example).toContainText('مش داخل نسخة المشروع');
      await expect(example).toContainText('مجلّد عمل الطرفية وحده مش دليل');
      await expect(example).toContainText('حفظ الواجب من النسخة المستقلة لم يُنفّذ');
      await expect(example).toContainText('إذا كان المشروع فعلًا جزءًا من workspace');
      await expect(example).toContainText('لا تنسخ مجلّد حزم من جهاز زميل أو تحذف حزم المجلّد الأب');
      await expect(example).toContainText('لم نثبّت حزمة خارجية');
      await expect(example.getByRole('link',{name:'راجع إثبات إصدار أداة التشغيل الفعلي'})).toHaveAttribute('href','#clean-start-runtime-version');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const link=example.getByRole('link',{name:'وثّق مصدر الاعتماد المستعمل في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading=page.locator('#clean-start-blank');
      await expect(heading).toBeFocused();
      const panel=heading.locator('..'), field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا استُخدم اعتماد من خارج نسخة المشروع:.*ملف الاستدعاء ومصدر حلّ المسار المنقّح.*workspace المعتمد.*مجلّد مستقل.*لم يُنفّذا/);
      await expect(field).not.toHaveValue(/demo-label|MODULE_NOT_FOUND|server\.cjs/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: local-deployment.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
