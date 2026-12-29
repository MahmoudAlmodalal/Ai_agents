import { spawnSync } from 'node:child_process';
import { expect, test } from '@playwright/test';

const route = '/learn/production/14#save-preview-title';
const name = 'ظهر الصف فورًا. هل تأكّد الحفظ؟';
const printScenario = '[data-save-preview-print-scenario]';

test('printing the save simulation keeps the authored scenario instead of a temporary confirmed result', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const practice = page.getByRole('region', { name, exact: true });
  const status = practice.getByRole('status');
  const written = practice.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة', { exact: true });
  await expect(status).toContainText('ابدأ بمسودة جاهزة');
  await expect(written.locator('..')).not.toHaveAttribute('open', '');
  await page.emulateMedia({ media: 'print' });
  await expect(status).toBeHidden({ timeout: 3000 });
  const print = practice.locator(printScenario);
  await expect(print).toBeVisible();
  await expect(print).toContainText('توقّعات مكتوبة للحالات، وليست نتيجة تشغيل الطالب');
  await expect(print).toContainText('انقطاع الرد');
  await expect(print).toContainText('معرّف نفس الطلب');
  const before = testInfo.outputPath('save-preview-before.pdf');
  await page.pdf({ path: before, preferCSSPageSize: true });

  await page.emulateMedia({ media: 'screen' });
  await expect(print).toBeHidden();
  await practice.getByRole('button', { name: 'حاكِ ضغط زر الحفظ', exact: true }).press('Enter');
  await practice.getByRole('button', { name: 'حاكِ انقطاع الرد', exact: true }).press('Enter');
  await practice.getByRole('button', { name: 'حاكِ قراءة لقت السجل المطابق', exact: true }).press('Enter');
  await expect(status).toContainText('تأكّد الحفظ من القراءة');
  await expect(practice.getByRole('group', { name: 'معرّفات المحاكاة' })).toBeVisible();
  await written.press('Enter');
  await expect(written.locator('..')).toHaveAttribute('open', '');
  await page.emulateMedia({ media: 'print' });
  await expect(status).toBeHidden();
  await expect(practice.getByRole('group', { name: 'معرّفات المحاكاة', includeHidden: true })).toBeHidden();
  await expect(written).toBeHidden();
  await expect(print).toBeVisible();
  const after = testInfo.outputPath('save-preview-after.pdf');
  await page.pdf({ path: after, preferCSSPageSize: true });
  const a = spawnSync('pdftotext', ['-layout', before, '-'], { encoding: 'utf8' });
  const b = spawnSync('pdftotext', ['-layout', after, '-'], { encoding: 'utf8' });
  expect(a.status, a.stderr).toBe(0);
  expect(b.status, b.stderr).toBe(0);
  expect(a.stdout).toBe(b.stdout);
  await page.emulateMedia({ media: 'screen' });
  await expect(status).toContainText('تأكّد الحفظ من القراءة');
  await expect(written.locator('..')).toHaveAttribute('open', '');
  await expect(print).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('scriptless printing supplies the same written scenario even if the reading disclosure is closed', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(route);
    const practice = page.getByRole('region', { name, exact: true });
    const written = practice.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة', { exact: true });
    await expect(written.locator('..')).not.toHaveAttribute('open', '');
    await expect(practice.locator(printScenario)).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(practice.locator(printScenario)).toBeVisible({ timeout: 3000 });
    await expect(practice.locator(printScenario)).toContainText('تعذّر قراءة المتابعة بعد انقطاع الرد');
    await expect(written).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    await written.press('Enter');
    await expect(written.locator('..')).toContainText('تعذّر قراءة المتابعة بعد انقطاع الرد');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
