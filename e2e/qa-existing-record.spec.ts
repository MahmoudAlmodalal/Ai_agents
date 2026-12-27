import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

test('a QA exercise does not confuse a matching old title with a new save', async ({ page }) => {
  await page.goto('/learn/production/15');
  const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
  await index.getByRole('link', { name: 'سجل من تشغيل سابق' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-proof-existing-record');
  const summary = page.locator('#qa-proof-existing-record');
  await expect(summary).toBeFocused();
  await summary.press('Enter');
  const example = summary.locator('..');
  await expect(example).toContainText('السجل القديم ما زال ظاهرًا');
  await expect(example).toContainText('حفظ المحاولة الجديدة غير مؤكّد');
  await expect(example).toContainText('لا تحذف بيانات موجودة');
  await expect(example).toContainText('المثال ليس اختبارًا منفّذًا');
  const concurrent = example.getByRole('region', { name: 'وإذا السجل جديد، بس من محاولة ثانية؟' });
  await expect(concurrent).toBeVisible();
  await expect(concurrent).toContainText('سجلّ الاختبار ربطه بمحاولة ب');
  await expect(concurrent).toContainText('حفظ أ غير مؤكّد');
  await expect(concurrent).toContainText('لا تعِد الطلب لمجرد غياب الرد');
  await example.getByRole('link', { name: 'افتح قالب توثيق بيانات البداية' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
  const worksheet = page.locator('#qa-evidence-worksheet');
  await worksheet.press('Enter');
  const source = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/بيانات البداية ودليل ربط النتيجة بهذه المحاولة/);
  await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
  await expect(source).toHaveValue(/معرّف المحاولة والسجل الذي ارتبط بها، أو نتيجة هذه المحاولة غير مؤكّدة/);
  await expect(source).not.toHaveValue(/QA-OLD|تمرين الشبكات|حفظ أ غير مؤكّد|من ٤ إلى ٥/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a filtered list does not replace independent save evidence, and the worksheet stays blank', async ({ page }) => {
  await page.goto('/learn/production/15');
  const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
  await index.getByRole('link', { name: 'سجل محفوظ خارج فلتر القائمة' }).press('Enter');
  const summary = page.locator('#qa-proof-filtered-record');
  await expect(summary).toBeFocused();
  const example = summary.locator('..');
  if (!(await example.evaluate(element => (element as HTMLDetailsElement).open))) await summary.press('Enter');
  await expect(example).toContainText('لا ترسل طلب الحفظ مرة ثانية');
  await expect(example).toContainText('القراءة من الخدمة ما بتفحص الفلتر في الواجهة');
  await expect(example).toContainText('من غير تغيير الفلتر بصمت');
  await expect(example).toContainText('مش نتيجة تشغيل لمشروعك');
  await example.getByRole('link', { name: 'افتح قالب توثيق الحفظ والفلتر' }).press('Enter');
  const worksheet = page.locator('#qa-evidence-worksheet');
  await expect(worksheet).toBeFocused();
  const panel = worksheet.locator('..');
  if (!(await panel.evaluate(element => (element as HTMLDetailsElement).open))) await worksheet.press('Enter');
  const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/الفلتر النشط، دليل قراءة السجل بمعرّفه، وما ظهر داخل الفلتر وبعد تغييره/);
  await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
  await expect(source).not.toHaveValue(/QA-NEXT-WEEK|موعده خارج هذا الأسبوع/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
  ]);
  const chunks: Uint8Array[] = [];
  for await (const chunk of await download.createReadStream()) chunks.push(chunk);
  expect(Buffer.concat(chunks).toString('utf8')).toBe(await source.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
