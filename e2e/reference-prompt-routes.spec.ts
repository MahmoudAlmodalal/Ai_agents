import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { REFERENCE_PROMPT_ROUTES } from '../src/data/referencePromptRoutes';
import { REFERENCE_TEMPLATES } from '../src/data/reference-templates';

for (const javaScriptEnabled of [true, false]) {
  test(`all fourteen reference cards have an exact prompt and a reciprocal reference link (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const route of REFERENCE_PROMPT_ROUTES) {
        const template = REFERENCE_TEMPLATES.find(item => item.id === route.referenceId)!;
        const fragment = 'reference-' + route.referenceId;
        await page.goto('/templates#' + fragment);
        const card = page.locator('#' + fragment);
        await expect(card).toContainText('غير متاح للتنزيل');
        const promptPanel = card.locator('[data-reference-prompt="' + route.referenceId + '"]');
        await expect(promptPanel).toContainText('برومبت مرتبط، مش ملف قالب');
        const link = promptPanel.getByRole('link');
        await expect(link).toHaveAttribute('href', '/prompts/' + route.promptSlug + '#prompt-use-details');
        await expect(link).toHaveAccessibleDescription(/لا يرسل البرومبت أو ينشئ وثيقة/);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        if (route.referenceId === 'qa-checklist') await promptPanel.screenshot({ path: testInfo.outputPath('qa-scope.png') });
        await link.press('Enter');
        await expect(page).toHaveURL('/prompts/' + route.promptSlug + '#prompt-use-details');
        await expect(page.locator('#prompt-use-details')).toBeFocused();
        const row = page.locator('[data-prompt-reference="' + route.referenceId + '"]');
        await expect(row).toContainText(route.guidance);
        const back = row.getByRole('link');
        await expect(back).toHaveAttribute('href', '/templates#' + fragment);
        await expect(back).toHaveAccessibleName('افتح بطاقة المرجع: ' + template.name);
        const referenceName = back.locator('bdi');
        expect(await referenceName.evaluate(el => {
          const style = getComputedStyle(el);
          return [style.direction, style.display, style.textAlign, el.scrollWidth <= el.clientWidth];
        })).toEqual(['ltr', 'block', 'left', true]);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(page.locator('#prompt-reference-guides').locator('..')).toContainText('مش ملفات قالب كاملة ولا نتائج مولّدة');
        if (route.referenceId === 'erd-review') await row.screenshot({ path: testInfo.outputPath('erd-review.png') });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await back.press('Enter');
        await expect(page).toHaveURL('/templates#' + fragment);
        await expect(card).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      await page.goto('/prompts/prompt-04-github-documentation-setup');
      await expect(page.locator('#prompt-reference-guides')).toHaveCount(0);
      expect(downloads).toBe(0);
    } finally { await context.close(); }
  });
}

test('both actual ZIP archives link exact authored reference outlines and original prompt files', async ({ page }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
    const [zip] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', {name: label, exact: true}).press('Enter')]);
    const root = testInfo.outputPath(kind);
    const extraction = spawnSync('python3', ['-m', 'zipfile', '-e', await zip.path(), root], {encoding:'utf8'});
    expect(extraction.status, extraction.stderr).toBe(0);
    for (const route of REFERENCE_PROMPT_ROUTES) {
      const template = REFERENCE_TEMPLATES.find(item => item.id === route.referenceId)!;
      const name = template.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const path = 'resources/reference-guides/' + name + '.md';
      const outline = readFileSync(root + '/' + path, 'utf8');
      expect(outline).toContain('القالب الكامل غير متاح للتنزيل');
      expect(outline).toContain('../../prompts/original/' + route.promptSlug + '.txt');
      expect(outline).toContain(route.guidance);
      const metadata = JSON.parse(readFileSync(root + '/prompts/original/' + route.promptSlug + '.json', 'utf8'));
      expect(metadata.relatedReferenceOutlines).toContainEqual(expect.objectContaining({ referenceId: route.referenceId, path, scope: 'reference-outline-only' }));
      expect(readFileSync(root + '/prompts/original/' + route.promptSlug + '.txt', 'utf8').length).toBeGreaterThan(0);
    }
  }
});
