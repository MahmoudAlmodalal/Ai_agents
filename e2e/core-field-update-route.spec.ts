import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const contract = '/learn/backend-architecture-api-contracts#api-field-update-contract';
const check = '/learn/frontend-backend-integration#integration-field-update-check';
const practice = '/learn/production/14#integration-field-patch-sequence';

for (const javaScriptEnabled of [true, false]) {
  test(`API contract and integration checks lead to the exact practice and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', file => downloads.push(file.suggestedFilename()));
      await page.goto(contract);
      const first = page.getByRole('region', { name: 'قرّر معنى تحديث الحقل قبل كتابة المسار' });
      await expect(first).toContainText('اختبر تداخل الكتابات وتعديل الحقل نفسه بشكل مستقل');
      const next = first.getByRole('link', { name: 'انتقل لفحص تحديث حقلين في موضوع 45', exact: true });
      const online = first.getByRole('link', { name: 'جرّب مقارنة الحفظ في محاضرة 14 (على الموقع عند الاتصال)', exact: true });
      await expect(online).toHaveAttribute('href', practice);
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect((await online.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await next.press('Enter');
      await expect(page).toHaveURL(check);
      await expect(page.locator('#integration-field-update-check')).toBeFocused();
      const integration = page.getByRole('region', { name: 'فحص التكامل: هل بقي الحقل الذي لم تعدّله؟' });
      await expect(integration).toContainText('المحاولة الثانية لم تُحفظ');
      await expect(integration).toContainText('نتيجة «لم يُنفّذ»');
      const toPractice = integration.getByRole('link', { name: 'افتح تجربة الحقلين في محاضرة 14 (على الموقع عند الاتصال)', exact: true });
      expect((await toPractice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toPractice.press('Enter');
      await expect(page).toHaveURL(practice);
      await expect(page.locator('#integration-field-patch-sequence')).toBeFocused();
      const example = page.getByRole('region', { name: 'حقلان من تبويبين: شو بضيع لما تحفظ سجلًا قديمًا؟' });
      await expect(example).toContainText('لا طلب API ولا قاعدة بيانات ولا حفظ فعلي');
      const returnLink = example.getByRole('link', { name: 'ارجع لعقد تحديث الحقل في موضوع 40', exact: true });
      expect((await returnLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await returnLink.press('Enter');
      await expect(page).toHaveURL(contract);
      await expect(page.locator('#api-field-update-contract')).toBeFocused();
      expect(downloads).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('extracted core lessons link locally while the production practice remains explicitly online-only', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
  const root = testInfo.outputPath('materials');
  const extraction = spawnSync('python3', ['-m', 'zipfile', '-e', (await download.path())!, root], { encoding: 'utf8' });
  expect(extraction.status, extraction.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    const source = pathToFileURL(root + '/course/topics/backend-architecture-api-contracts/lesson.html').href + '#api-field-update-contract';
    const destination = pathToFileURL(root + '/course/topics/frontend-backend-integration/lesson.html').href + '#integration-field-update-check';
    await reader.goto(source);
    const first = reader.getByRole('region', { name: 'قرّر معنى تحديث الحقل قبل كتابة المسار' });
    await expect(first.locator('.archive-online-reference')).toContainText('/learn/production/14#integration-field-patch-sequence');
    await expect(first.getByRole('link', { name: /محاضرة 14/ })).toHaveCount(0);
    await first.getByRole('link', { name: 'انتقل لفحص تحديث حقلين في موضوع 45', exact: true }).press('Enter');
    await expect(reader).toHaveURL(destination);
    const integration = reader.getByRole('region', { name: 'فحص التكامل: هل بقي الحقل الذي لم تعدّله؟' });
    await expect(integration).toContainText('النتيجة «لم يُنفّذ»');
    await expect(integration.locator('.archive-online-reference')).toContainText('/learn/production/14#integration-field-patch-sequence');
    await expect(integration.getByRole('link', { name: /محاضرة 14/ })).toHaveCount(0);
    await integration.getByRole('link', { name: 'ارجع لتعريف عقد تحديث الحقول في موضوع 40', exact: true }).press('Enter');
    await expect(reader).toHaveURL(source);
    expect(requests).toEqual([]);
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});
