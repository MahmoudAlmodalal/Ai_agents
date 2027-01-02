import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';
import { INTEGRATION_FIELD_PATCH_ID } from '../src/lib/productionAnchors';

for (const javaScriptEnabled of [true, false]) {
  test(`two-field integration practice is distinct from version conflict (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 820 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/14';
      await page.goto(route);
      const summary = page.locator('#integration-review-worksheet');
      await summary.press('Enter');
      const panel = summary.locator('..');
      const index = panel.getByRole('navigation', { name: 'أمثلة داخل قالب التكامل' });
      const entry = index.getByRole('link', { name: 'استبدال سجل قديم أو تعديل حقل واحد', exact: true });
      expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await entry.press('Enter');
      await expect(page).toHaveURL(route + '#' + INTEGRATION_FIELD_PATCH_ID);
      const heading = page.locator('#' + INTEGRATION_FIELD_PATCH_ID);
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const example = page.getByRole('region', { name: 'حقلان من تبويبين: شو بضيع لما تحفظ سجلًا قديمًا؟', exact: true });
      await expect(example).toContainText('مش آخر حقل بس');
      await expect(example).toContainText('ممكن يرفض التعديل الثاني أصلًا حتى لو كان لحقل مختلف');
      await expect(example).toContainText('ما بيثبت سلامة الكتابة المتزامنة أو حلّ تعارض حقل واحد');
      await expect(example).toContainText('لا طلب API ولا قاعدة بيانات ولا حفظ فعلي');
      const replace = example.getByRole('button', { name: 'جرّب استبدال السجل القديم', exact: true });
      const patch = example.getByRole('button', { name: 'جرّب تعديل الموعد فقط', exact: true });
      const writes: string[] = [];
      page.on('request', request => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) writes.push(request.url()); });

      if (javaScriptEnabled) {
        await expect(replace).toBeEnabled();
        // The surrounding offline notice is also a status, independent from this simulation.
        const status = example.getByRole('status').filter({hasText:/^(لم تبدأ المحاكاة المحلية بعد|محاكاة محلية:)/});
        await expect(status).toHaveText('لم تبدأ المحاكاة المحلية بعد.');
        for (const control of [replace, patch]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const before = await page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
        await context.setOffline(true);
        await replace.press('Enter');
        await expect(replace).toBeFocused();
        await expect(status).toHaveText('محاكاة محلية: الموعد تغيّر، لكن العنوان رجع للقديم.');
        const afterA = example.getByRole('heading', { name: 'القيم بعد A', exact: true }).locator('..');
        const afterB = example.getByRole('heading', { name: 'القيم المقروءة محليًا بعد B', exact: true }).locator('..');
        await expect(afterA.locator('dd')).toHaveText(['HW-LOCAL-41', 'قراءة الفصل الثاني', 'الاثنين']);
        await expect(afterB.locator('dd')).toHaveText(['HW-LOCAL-41', 'قراءة الفصل', 'الأربعاء']);
        await patch.press('Enter');
        await expect(patch).toBeFocused();
        await expect(status).toHaveText('محاكاة محلية: الموعد تغيّر، والعنوان الجديد بقي.');
        await expect(afterA.locator('dd')).toHaveText(['HW-LOCAL-41', 'قراءة الفصل الثاني', 'الاثنين']);
        await expect(afterB.locator('dd')).toHaveText(['HW-LOCAL-41', 'قراءة الفصل الثاني', 'الأربعاء']);
        await example.getByRole('button', { name: 'صفّر المقارنة المحلية', exact: true }).press('Enter');
        await expect(status).toHaveText('لم تبدأ المحاكاة المحلية بعد.');
        await expect(replace).toBeFocused();
        await expect(afterB).toHaveCount(0);
        await expect.poll(() => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()))).toBe(before);
      } else {
        await expect(replace).toHaveCount(0);
        await expect(patch).toHaveCount(0);
        await expect(example).toContainText('بدون JavaScript');
        await context.setOffline(true);
      }

      const fallback = example.getByText('راجع التوقّعات المكتوبة بدون تشغيل', { exact: true });
      expect((await fallback.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await fallback.press('Enter');
      const text = fallback.locator('..');
      await expect(text.getByRole('heading', { name: 'الاستبدال الكامل من النموذج القديم' }).locator('..').locator('dd')).toHaveText(['HW-LOCAL-41', 'قراءة الفصل', 'الأربعاء']);
      await expect(text.getByRole('heading', { name: 'تعديل الموعد فقط', exact: true }).locator('..').locator('dd')).toHaveText(['HW-LOCAL-41', 'قراءة الفصل الثاني', 'الأربعاء']);
      await example.getByRole('link', { name: 'وثّق نتيجة كل حقل في القالب الفارغ' }).press('Enter');
      const blank = page.locator('#integration-review-blank');
      await expect(blank).toBeFocused();
      const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(worksheet).toHaveValue(PRODUCTION_WORKSHEET_TEXT[14]);
      await expect(worksheet).toHaveValue(/إذا قارنت استبدال سجل بتعديل حقل:.*القيم المقروءة بعد كل حفظ لكل حقل/);
      await expect(worksheet).not.toHaveValue(/HW-LOCAL-41|قراءة الفصل الثاني/);
      const [file] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md', exact: true }).press('Enter')]);
      expect(await readFile((await file.path())!, 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[14]);
      expect(writes).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
