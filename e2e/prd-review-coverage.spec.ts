import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getPromptLibraryRecord } from '../src/lib/promptLibrary';

const slug = 'prompt-03-prd-review';
const lesson = '/learn/prd-specification';
const original = getPromptLibraryRecord(slug)!.body;
const header = 'PROMPT 03 — PRD Review (المعتمد في مكتبة البرومبتات)';

function verifyPrompt(body: string, embedded = false) {
  // The catalog original retains its Markdown fence; the lesson embeds
  // the exact inner text without a redundant displayed fence.
  const wrapped = embedded ? '```text\n' + body + '\n```' : body;
  expect(wrapped).toBe(original);
  expect(body).toContain('do not invent issues or impose a minimum count');
  expect(body).toContain('list missing, inaccessible or unreviewed sources with the next check needed');
  expect(body).toContain('do not claim unreviewed areas passed or that the product was tested');
  expect(body).toContain('Do not modify the PRD automatically.');
  expect(body).not.toContain('at least five');
}

for (const javaScriptEnabled of [true, false]) {
  test('PRD review source, original download and coverage draft agree (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(lesson);
      const code = page.locator('.code-container').filter({has: page.getByText(header, {exact:true})}).locator('pre code');
      verifyPrompt((await code.textContent())!, true);
      await expect(page.getByText(/لا يختلق أربع مشكلات ليكمل العدد/)).toBeVisible();
      await page.goto('/prompts/' + slug);
      const downloaded = page.getByRole('link', { name: 'نزّل البرومبت الأصلي', exact:true });
      expect((await downloaded.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), downloaded.press('Enter')]);
      expect(file.suggestedFilename()).toBe(slug + '.txt');
      verifyPrompt(readFileSync((await file.path())!, 'utf8'));
      const practice = page.getByRole('region', { name: 'وين تكتب ملاحظة المراجعة؟' });
      await expect(practice).toContainText('لا تطلب خمس ملاحظات بالعدد');
      await expect(practice).toContainText('المراجع التي لم تُفحص وسبب ذلك');
      await practice.getByRole('link', { name: 'افتح مسودة توثيق ملاحظات المراجعة' }).press('Enter');
      const target = page.locator('#starter-prd-review');
      await expect(target).toBeFocused();
      if (await target.locator('..').getAttribute('open') === null) await target.press('Enter');
      const draft = target.locator('..').locator('pre');
      await expect(draft).toContainText('عدد الملاحظات المدعومة: [العدد الفعلي؛ لا تفرض حدًا أدنى]');
      await expect(draft).toContainText('ما لم يُفحص وسببه: [غير متاح / تعذّر الوصول / لم يراجع بعد، وخطوة التحقق]');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(() => document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('both extracted archives keep the revised PRD review prompt and lesson in agreement', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', {timeout:30000});
  const context = await browser.newContext({ offline: true, javaScriptEnabled:false, viewport:{width:320,height:800} });
  try {
    const reader = await context.newPage();
    for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'], ['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3', ['-m','zipfile','-e',(await file.path())!,root], {encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      verifyPrompt(readFileSync(root+'/prompts/original/'+slug+'.txt','utf8'));
      await reader.goto(pathToFileURL(root + '/course/topics/prd-specification/lesson.html').href);
      const code = reader.locator('.code-container').filter({has: reader.getByText(header,{exact:true})}).locator('pre code');
      verifyPrompt((await code.textContent())!, true);
      await expect(reader.getByText(/لا يختلق أربع مشكلات ليكمل العدد/)).toBeVisible();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});
