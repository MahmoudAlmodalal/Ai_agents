import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/ui-ux-roles-navigation';
const anchor = 'role-navigation-local-lab';
const title = 'مختبر محلي: بدّل الدور وتحقّق من وجهة التنقل';

for (const javaScriptEnabled of [true, false]) {
  test(`Role navigation lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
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
      await expect(example).toContainText('المدير مذكور في المصفوفة');
      await expect(example).toContainText('الأزرار تغيّر اسم وجهة منطقية داخل نفس الصفحة');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('menu.replaceChildren()');
      await expect(example).toContainText('فحص صلاحية الخادم منفصل ولم يُنفّذ');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر قائمة الأدوار' }).press('Enter');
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

test('the actual extracted role navigation lab updates menu and destination without a network', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('role-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/ui-ux-roles-navigation/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('menu.replaceChildren()');
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();

    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const file = directory + '/role_navigation_lab.html';
    writeFileSync(file, code!, 'utf8');
    const lab = await context.newPage();
    await lab.goto(pathToFileURL(file).href);
    const role = lab.getByLabel('الدور التدريبي', { exact: true });
    const menu = lab.getByRole('navigation', { name: 'وجهات الدور التدريبي' });
    const screen = lab.locator('#screen');
    const dest = lab.locator('#destination');
    await expect(role).toBeEnabled();
    await expect(menu.getByRole('button')).toHaveCount(2);
    await expect(dest).toHaveText('catalog');
    await expect(menu.getByRole('button', { name: 'الكتالوج' })).toHaveAttribute('aria-current', 'true');
    await expect(menu.getByRole('button', { name: 'إعاراتي' })).toHaveCount(0);
    await role.focus();
    await role.press('ArrowDown');
    await expect(role).toHaveValue('student');
    await expect(role).toBeFocused();
    await expect(menu.getByRole('button', { name: 'تسجيل الدخول' })).toHaveCount(0);
    await menu.getByRole('button', { name: 'إعاراتي' }).press('Enter');
    await expect(screen).toBeFocused();
    await expect(screen).toHaveText('إعاراتي');
    await expect(dest).toHaveText('my-loans');
    await expect(menu.getByRole('button', { name: 'إعاراتي' })).toHaveAttribute('aria-current', 'true');
    await expect(menu.locator('[aria-current]')).toHaveCount(1);
    await role.selectOption('staff');
    await expect(menu.getByRole('button', { name: 'إعاراتي' })).toHaveCount(0);
    await expect(dest).toHaveText('staff-requests');
    await expect(menu.getByRole('button', { name: 'طلبات المراجعة' })).toHaveAttribute('aria-current', 'true');
    await menu.getByRole('button', { name: 'الفحص والإرجاع' }).press('Enter');
    await expect(screen).toBeFocused();
    await expect(dest).toHaveText('inspections');
    for (const unresolved of ['admin', 'pending']) {
      await role.selectOption(unresolved);
      await expect(menu.getByRole('button')).toHaveCount(0);
      await expect(screen).toHaveText('مسار غير محسوم');
      await expect(dest).toHaveText('unresolved');
      await expect(lab.getByRole('status')).toContainText('لا تختر دورًا بديلًا');
    }
    await role.selectOption('guest');
    await expect(dest).toHaveText('catalog');
    await expect(menu.getByRole('button')).toHaveCount(2);
    for (const button of await menu.getByRole('button').all()) {
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await lab.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    // Real, separate broken copies reveal two distinct mistakes.
    for (const [name, from, to] of [
      ['stale-menu', 'menu.replaceChildren();', '/* skipped */'],
      ['stale-destination', 'show(...choices[0], false);', '/* skipped */'],
    ]) {
      const broken = directory + '/' + name + '.html';
      const patched = code!.replace(from, to);
      expect(patched).not.toBe(code);
      writeFileSync(broken, patched, 'utf8');
      await lab.goto(pathToFileURL(broken).href);
      await lab.getByLabel('الدور التدريبي', { exact: true }).selectOption('student');
      await lab.getByRole('button', { name: 'إعاراتي' }).press('Enter');
      await lab.getByLabel('الدور التدريبي', { exact: true }).selectOption('staff');
      if (name === 'stale-menu') await expect(lab.getByRole('button', { name: 'إعاراتي' })).toBeVisible();
      else await expect(lab.locator('#destination')).toHaveText('my-loans');
    }
    const noScripts = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const disabled = await noScripts.newPage();
      await disabled.goto(pathToFileURL(file).href);
      await expect(disabled.getByLabel('الدور التدريبي', { exact: true })).toBeDisabled();
      await expect(disabled.getByText('فعّل JavaScript في النسخة التدريبية المحلية لتبديل القوائم. لم يُنفّذ الاختبار.')).toBeVisible();
      await expect(disabled.locator('#destination')).toHaveText('not-run');
    } finally { await noScripts.close(); }
  } finally { await context.close(); }
});
