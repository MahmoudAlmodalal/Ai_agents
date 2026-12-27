import { readFile } from 'node:fs/promises';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

async function enableSaving(page: Page) {
  await page.goto('/projects');
  await page.getByRole('button', { name: 'تفعيل الحفظ على هذا الجهاز' }).press('Enter');
  await expect(page.getByText(/الحفظ المحلي مفعّل/)).toBeVisible();
}

test('a beginner builds, switches, restores, checks the release and exports only public details',
  async ({ page, context, browser, baseURL }) => {
    test.setTimeout(150_000);
    const external: string[] = [];
    async function localOnly(target: BrowserContext) {
      await target.route(/^https?:\/\//, route => {
        const url = new URL(route.request().url());
        if (url.origin === new URL(baseURL!).origin) return route.continue();
        external.push(url.origin);
        return route.abort();
      });
    }
    await localOnly(context);
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: baseURL });
    await page.goto('/plan');
    await expect(page.getByRole('button', { name: 'عاين الخطة' })).toBeEnabled();
    await page.getByRole('button', { name: /تخطّ التشخيص/ }).press('Enter');
    await page.getByRole('button', { name: 'خطّط من الفكرة والتوثيق' }).press('Enter');
    await page.getByRole('combobox', { name: 'المدة', exact: true }).selectOption('30');
    await page.getByRole('button', { name: 'عاين الخطة' }).press('Enter');
    await page.getByRole('button', { name: 'احفظ الخطة على هذا المتصفح' }).press('Enter');
    await expect(page.getByText(/حُفظت الخطة وتعديلات الإنجاز/)).toBeVisible();

    await enableSaving(page);
    await page.locator('#homework-v1 summary').press('Enter');
    await page.getByRole('button', { name: 'أنشئ نسخة من قائمة الواجبات' }).press('Enter');
    const active = page.locator('article[aria-current=true]');
    await expect(active).toContainText('قائمة الواجبات');
    const idea = await page.getByLabel('فكرة المشروع النشط').inputValue();
    const docs = page.getByRole('region', { name: 'وثائقي' });
    const requirement = 'أضف واجبًا واحدًا له اسم';
    await docs.getByRole('textbox', {name: 'المتطلب', exact: true}).fill(requirement);
    await docs.getByLabel('شرط القبول', { exact: true }).fill('يظهر الواجب في القائمة');
    await docs.getByLabel('حالة الرفض', { exact: true }).fill('رفض الاسم الفارغ');
    await docs.locator('summary').filter({ hasText: 'SRS.md' }).press('Enter');
    await docs.getByRole('button', { name: 'إضافة المسودة للمشروع' }).press('Enter');
    await docs.getByRole('button', { name: 'حفظ المدخلات والمسودات' }).press('Enter');
    await expect(docs.getByRole('status')).toContainText('حُفظت');
    await page.getByRole('link', { name: 'استوديو البرومبتات', exact: true }).press('Enter');
    await page.getByRole('button', { name: 'إدراج فكرة مشروعي' }).press('Enter');
    await page.getByRole('button', { name: 'أكمل الناقص قبل النسخ' }).press('Enter');
    await expect(page.locator('#field-detail')).toBeFocused();
    await page.locator('#field-detail').fill(requirement);
    const preview = await page.getByLabel('النص الجاهز للمراجعة').inputValue();
    expect(preview).toContain(idea);
    expect(preview).toContain(requirement);
    const copy = page.getByRole('button', { name: 'نسخ البرومبت', exact: true });
    await expect(copy).toBeEnabled();
    await copy.press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(preview);

    await page.goto('/examples/homework.html');
    const title = page.getByLabel('اسم الواجب');
    await title.fill('   ');
    await title.press('Enter');
    await expect(page.getByRole('status')).toContainText('اكتب اسم الواجب');
    await expect(page.getByRole('listitem')).toHaveCount(0);
    await title.fill('واجب تجريبي');
    await title.press('Enter');
    await page.getByRole('checkbox', { name: 'واجب تجريبي' }).press('Space');
    await expect(page.getByRole('checkbox', { name: 'واجب تجريبي' })).toBeChecked();

    await page.goto('/projects');
    await page.locator('#booking-v1 summary').press('Enter');
    await page.getByRole('button', { name: 'أنشئ نسخة من حجز موعد' }).press('Enter');
    await expect(active).toContainText('حجز موعد');
    await expect(docs.getByRole('textbox', {name: 'المتطلب', exact: true})).toHaveValue('');
    await page.getByRole('button', { name: 'اختيار المشروع' }).press('Enter');
    await expect(active).toContainText('قائمة الواجبات');
    await expect(docs.getByRole('textbox', {name: 'المتطلب', exact: true})).toHaveValue(requirement);
    await page.getByRole('link', { name: 'متابعة ورشة الإطلاق' }).press('Enter');
    await expect(page.locator('textarea#launch-idea')).toHaveValue(idea);
    const privateNote = 'ملاحظة شخصية للتجربة فقط';
    await page.locator('#launch-note').fill(privateNote);
    await page.getByRole('checkbox', { name: /تأكّدت بنفسي/ }).press('Space');
    await page.getByRole('button', { name: 'الخطوة التالية' }).press('Enter');
    await expect(page.locator('#launch-text')).toHaveValue(/الخطوة 2 من 16/);
    await expect(page.getByText('المشروع محفوظ على الجهاز')).toBeVisible();
    await page.goto('/projects');
    const backup = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تنزيل نسخة المشروع الخاصة' }).press('Enter');
    const file = await (await backup).path();
    const envelope = JSON.parse(await readFile(file, 'utf8'));
    expect(envelope.project.documents.SRS.generated).toContain(requirement);
    expect(envelope.project.launch.results).toEqual([privateNote]);

    const clean = await browser.newContext({ baseURL, serviceWorkers: 'block' });
    try {
      await localOnly(clean);
      const restored = await clean.newPage();
      await enableSaving(restored);
      const input = restored.getByLabel('استعادة نسخة المشروع');
      await input.setInputFiles({
        name: 'future.json', mimeType: 'application/json',
        buffer: Buffer.from(JSON.stringify({ ...envelope, project: { ...envelope.project, schemaVersion: 99 } })),
      });
      await expect(restored.getByText(/schemaVersion/)).toBeVisible();
      await expect(restored.getByText(/لا مشاريع بعد/)).toBeVisible();
      await input.setInputFiles(file);
      await restored.getByRole('button', { name: 'تأكيد الاستعادة' }).press('Enter');
      await expect(restored.getByLabel('فكرة المشروع النشط')).toHaveValue(idea);
      await restored.getByRole('link', { name: 'متابعة ورشة الإطلاق' }).press('Enter');
      const confirm = restored.getByRole('checkbox', { name: /تأكّدت بنفسي/ });
      for (let i = 2; i <= 16; i++) {
        const prompt = restored.locator('#launch-text');
        await expect(prompt).toHaveValue(new RegExp('الخطوة ' + i + ' من 16'));
        if (i === 3) {
          await restored.locator('input[name=hosting]').last().press('Space');
          await restored.locator('input[name=hosting]').first().press('Space');
          await expect(restored.locator('input[name=hosting]').first()).toBeChecked();
        }
        await restored.locator('#launch-note').fill('محاكاة محلية للخطوة ' + i);
        if (i === 16) {
          await restored.locator('summary').filter({ hasText: 'دليل فحص النشر والرجوع' }).press('Enter');
          await expect(restored.getByText(/مجلد البناء الناتج/)).toBeVisible();
          const end = restored.getByRole('button', { name: /أنهِ المسار/ });
          await restored.locator('#launch-url').fill('https://localhost/');
          await confirm.press('Space');
          await expect(end).toBeDisabled();
          await restored.locator('#launch-url').fill('https://student.example.org/demo');
          await expect(end).toBeDisabled();
          await confirm.press('Space');
          await end.press('Enter');
        } else {
          await confirm.press('Space');
          await restored.getByRole('button', { name: 'الخطوة التالية' }).press('Enter');
        }
      }
      await expect(restored.locator('#launch-step')).toHaveText('أكملت تجربة موقعك كزائر');
      await expect(restored.getByText('المشروع محفوظ على الجهاز')).toBeVisible();
      await restored.goto('/projects');
      await expect(restored.locator('article[aria-current=true]')).toContainText('16 من 16');
      await restored.getByLabel('عرض العنوان').press('Space');
      const exportPage = restored.getByRole('button', { name: 'تنزيل صفحة الأعمال' });
      await expect(exportPage).toBeDisabled();
      await restored.getByLabel('راجعت المعاينة وأوافق على التصدير').press('Space');
      const portfolio = restored.waitForEvent('download');
      await exportPage.press('Enter');
      const html = await readFile(await (await portfolio).path(), 'utf8');
      expect(html).toContain('قائمة الواجبات');
      for (const excluded of [privateNote, idea, requirement, 'student.example.org', 'حجز موعد']) {
        expect(html).not.toContain(excluded);
      }
      expect(external).toEqual([]);
    } finally {
      await clean.close();
    }
  });
