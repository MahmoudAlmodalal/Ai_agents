import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/ux-blueprint';
const anchor = 'ux-recovery-local-lab';
const title = 'مختبر محلي: صحّح الخطأ واحتفظ بالمسودة';

for (const javaScriptEnabled of [true, false]) {
  test(`UX recovery lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example).toContainText('لا توجد فيه شبكة أو حفظ دائم');
      await expect(example).toContainText('عدّاد المحاولات الوهمية صفر');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('if (locked) return;');
      await expect(example).toContainText('فحص API وحفظ قاعدة البيانات وسلوك قارئ الشاشة الحقيقي لم يُنفّذ هنا');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر تعافي النموذج' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the actual extracted UX recovery lab preserves inputs and distinguishes rejected and uncertain outcomes', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('ux-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/ux-blueprint/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('if (locked) return;');
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const file = directory + '/ux_recovery_lab.html';
    writeFileSync(file, code!, 'utf8');
    const lab = await context.newPage();
    await lab.goto(pathToFileURL(file).href);
    const reason = lab.getByLabel('سبب الاستعارة', { exact: true });
    const days = lab.getByLabel('مدة الاستعارة (أيام)', { exact: true });
    const send = lab.getByRole('button', { name: 'أرسل للتجربة' });
    const scenario = lab.getByLabel('نتيجة الخدمة التدريبية', { exact: true });
    const status = lab.locator('#status');
    const count = lab.locator('#count');
    const draft = 'تجربة معملية وهمية';
    await reason.fill(draft);
    await send.press('Enter');
    await expect(days).toBeFocused();
    await expect(days).toHaveAttribute('aria-invalid', 'true');
    await expect(days).toHaveAccessibleDescription('من ١ إلى ١٠ أيام صحيحة. اختَر مدة صحيحة من يوم إلى ١٠ أيام.');
    await expect(days).toHaveValue('12');
    await expect(reason).toHaveValue(draft);
    await expect(count).toHaveText('0');
    await days.fill('8');
    await expect(days).not.toHaveAttribute('aria-invalid', 'true');
    await expect(days).toHaveAccessibleDescription('من ١ إلى ١٠ أيام صحيحة.');
    await expect(lab.locator('#days-error')).toBeHidden();
    await send.press('Enter');
    await expect(status).toContainText('رفض مؤكد في التدريب');
    await expect(reason).toHaveValue(draft);
    await expect(days).toHaveValue('8');
    await expect(days).not.toHaveAttribute('aria-invalid', 'true');
    await expect(count).toHaveText('1');
    await expect(status).not.toContainText('TRAIN-1042');
    await scenario.selectOption('accepted');
    await send.press('Enter');
    await expect(status).toContainText('TRAIN-1042. لا يوجد طلب حقيقي');
    await expect(status).toBeFocused();
    await expect(send).toBeDisabled();
    await expect(count).toHaveText('2');

    await lab.reload();
    await reason.fill(draft);
    await days.fill('10');
    await scenario.selectOption('unknown');
    await send.press('Enter');
    const check = lab.getByRole('button', { name: 'مثّل التحقق من النتيجة' });
    await expect(check).toBeFocused();
    await expect(status).toContainText('التسجيل غير مؤكد');
    await expect(send).toBeDisabled();
    await expect(reason).toHaveValue(draft);
    await expect(days).toHaveValue('10');
    await expect(status).not.toContainText('TRAIN-1042');
    await check.press('Enter');
    await expect(status).toContainText('ما زالت مجهولة');
    await expect(send).toBeDisabled();
    await expect(count).toHaveText('1');
    // A synthetic form event cannot bypass the training lock.
    await lab.locator('#form').dispatchEvent('submit', { cancelable: true, bubbles: true });
    await expect(count).toHaveText('1');
    expect(await lab.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect((await check.boundingBox())!.height).toBeGreaterThanOrEqual(44);

    for (const [name, from, to] of [
      ['lost-reason', 'if (scenario.value === "rejected") {', 'if (scenario.value === "rejected") { reason.value = "";'],
      ['unlocked', 'else if (scenario.value === "unknown") {\n      freeze();', 'else if (scenario.value === "unknown") { /* skipped */'],
    ]) {
      const patched = code!.replace(from, to);
      expect(patched).not.toBe(code);
      const broken = directory + '/' + name + '.html';
      writeFileSync(broken, patched, 'utf8');
      await lab.goto(pathToFileURL(broken).href);
      await reason.fill(draft);
      await days.fill('8');
      if (name === 'unlocked') await scenario.selectOption('unknown');
      await send.press('Enter');
      if (name === 'lost-reason') await expect(reason).toHaveValue('');
      else {
        await expect(send).toBeEnabled();
        await send.press('Enter');
        await expect(count).toHaveText('2');
      }
    }
    const noScripts = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const disabled = await noScripts.newPage();
      await disabled.goto(pathToFileURL(file).href);
      await expect(disabled.getByRole('button', { name: 'أرسل للتجربة' })).toBeDisabled();
      await expect(disabled.locator('#status')).toContainText('لم يبدأ النموذج');
      await expect(disabled.locator('#count')).toHaveText('0');
    } finally { await noScripts.close(); }
  } finally { await context.close(); }
});
