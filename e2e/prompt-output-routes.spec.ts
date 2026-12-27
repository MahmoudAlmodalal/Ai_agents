import { expect, test } from '@playwright/test';
import { PROMPT_OUTPUT_SOURCES, promptOutputAnchor } from '../src/data/promptOutputRoutes';
import { PROMPT_LIBRARY } from '../src/lib/promptLibrary';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const byPrompt = PROMPT_LIBRARY.map(prompt => ({
  slug: prompt.slug,
  rows: prompt.outputFiles.flatMap(path => {
    const match = PROMPT_OUTPUT_SOURCES.find(item => item[0] === path);
    return match ? [match] : [];
  }),
})).filter(prompt => prompt.rows.length);

for (const javaScriptEnabled of [true, false]) {
  test(`each reviewed prompt output opens exactly its native file label (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      let count = 0;
      for (const prompt of byPrompt) for (const [path, number, slug] of prompt.rows) {
        await page.goto('/prompts/' + prompt.slug + '#prompt-use-details');
        const row = page.locator('[data-prompt-output="' + path + '"]');
        const action = row.getByRole('link', { name: 'شرح مخرج ' + path + ' في الموضوع ' + number, exact: true });
        const href = '/learn/' + slug + '#' + promptOutputAnchor(path);
        await expect(action).toHaveAttribute('href', href);
        expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await action.press('Enter');
        await expect(page).toHaveURL(href);
        const target = page.locator('#' + promptOutputAnchor(path));
        await expect(target).toBeFocused();
        await expect(target).toContainText(path);
        expect(await target.evaluate(el => ['start', 'left'].includes(getComputedStyle(el).textAlign) && el.scrollWidth <= el.clientWidth)).toBe(true);
        await expect(page.locator('#reader-outputs')).toContainText('مش رابط لتنزيله');
        const geometry = await target.evaluate(el => {
          const header = document.querySelector('header.sticky, nav.sticky, .navbar');
          return {top:el.getBoundingClientRect().top, bottom:el.getBoundingClientRect().bottom, header:header?.getBoundingClientRect().bottom ?? 0};
        });
        expect(geometry.top).toBeGreaterThanOrEqual(geometry.header - 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (path === 'docs/FRONTEND_DATA_CONTRACTS.md') await target.screenshot({path:testInfo.outputPath(prompt.slug + '-exact-label.png')});
        count++;
      }
      expect(count).toBe(31);
      await page.goto('/prompts/prompt-23-extract-design-md-from-stitch#prompt-use-details');
      const ambiguous = page.locator('[data-prompt-output="docs/STITCH_SCREEN_REFERENCES.md"]');
      await expect(ambiguous).toContainText('أكثر من درس');
      await expect(ambiguous.getByRole('link')).toHaveCount(0);
      await page.goto('/prompts/prompt-29-final-frontend-qa#prompt-use-details');
      const unmapped = page.locator('[data-prompt-output="docs/FINAL_FRONTEND_QA.md"]');
      await expect(unmapped).toContainText('لا يعني إن الملف غير موجود في مشروعك');
      await expect(unmapped.getByRole('link')).toHaveCount(0);
      expect(downloads).toBe(0);
    } finally { await context.close(); }
  });
}

test('both extracted archives reference only real lesson summaries rather than fictitious generated files', async ({page}, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', {timeout:30000});
  for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const) {
    const [zip] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root = testInfo.outputPath(kind);
    const extraction = spawnSync('python3',['-m','zipfile','-e',await zip.path(),root],{encoding:'utf8'});
    expect(extraction.status, extraction.stderr).toBe(0);
    let count = 0;
    for (const prompt of byPrompt) {
      const meta = JSON.parse(readFileSync(root + '/prompts/original/' + prompt.slug + '.json','utf8'));
      expect(meta.outputLessonReferences).toHaveLength(prompt.rows.length);
      for (const [path, number, slug] of prompt.rows) {
        const expected = {path,topicSlug:slug,topicNumber:number,lessonSummaryPath:'course/topics/'+slug+'/learning-summary.md',scope:'authored-output-guidance-only'};
        expect(meta.outputLessonReferences).toContainEqual(expected);
        expect(readFileSync(root+'/'+expected.lessonSummaryPath,'utf8')).toContain(path);
        count++;
      }
    }
    expect(count).toBe(31);
  }
});
