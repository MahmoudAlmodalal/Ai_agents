import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const route = '/learn/mermaid-syntax';
const anchor = 'mermaid-meaning-review-example';
const title = 'تجربة: المخطط اتصيّر، بس هل القرار صحيح؟';
const filenames = ['broken.mmd', 'wrong-meaning.mmd', 'expected-meaning.mmd'];
const exampleIds = ['A', 'B', 'C'];

for (const javaScriptEnabled of [true, false]) {
  test(`Mermaid review distinguishes syntax and meaning (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const section = page.getByRole('region', { name: title, exact: true });
      const codes = section.locator('pre code');
      await expect(codes).toHaveCount(3);
      await expect(codes.nth(1)).toContainText('Check -- No --> Continue');
      await expect(codes.nth(2)).toContainText('Check -- No --> Unavailable');
      await expect(section).toContainText('لا تلصق مخطط مشروع خاص في محرر خارجي بلا إذن');
      for (const [i, filename] of filenames.entries()) {
        const link = section.getByRole('link', { name: `تنزيل مصدر المثال ${exampleIds[i]}: ${filename}`, exact: true });
        await expect(link).toHaveAttribute('download', filename);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const [download] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(filename);
        expect(readFileSync(await download.path(), 'utf8')).toBe(await codes.nth(i).textContent());
        await expect(link).toBeFocused();
      }
      const answers = section.locator(':scope > details');
      await expect(answers).not.toHaveAttribute('open', '');
      await answers.locator('summary').press('Enter');
      await expect(answers).toHaveAttribute('open', '');
      await expect(answers).toContainText('هذا لا يثبت وجود حجز فعلي');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        for (const [i, name] of ['نسخ مخطط A بخطأ صياغة', 'نسخ مخطط B بمعنى خاطئ', 'نسخ مخطط C بالمسارين المتوقعين'].entries()) {
          await section.getByRole('button', { name, exact: true }).press('Enter');
          await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await codes.nth(i).textContent());
        }
      }
      await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('exact Mermaid examples from ZIP render locally but an incorrect edge still renders', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('mermaid-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const offline = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  let sources: string[];
  try {
    const reader = await offline.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/mermaid-syntax/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    sources = await section.locator('pre code').allTextContents();
    expect(sources).toHaveLength(3);
    const lessonUrl = reader.url();
    for (const [i, filename] of filenames.entries()) {
      const link = section.getByRole('link', { name: `فتح مصدر المثال ${exampleIds[i]}: ${filename}`, exact: true });
      await expect(link).toHaveAttribute('href', './examples/' + filename);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(readFileSync(resolve(root, 'course/topics/mermaid-syntax/examples', filename), 'utf8')).toBe(sources[i]);
      const destination = new URL('./examples/' + filename, lessonUrl).href;
      const opened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'download' as const, file })),
        reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ kind: 'document' as const })),
      ]);
      await link.press('Enter');
      const result = await opened;
      if (result.kind === 'download') {
        expect(result.file.suggestedFilename()).toBe(filename);
        expect(readFileSync(await result.file.path(), 'utf8')).toBe(sources[i]);
        await expect(link).toBeFocused();
      } else {
        expect(await reader.locator('body').textContent()).toContain(sources[i]);
        await reader.goBack();
        await expect(reader).toHaveURL(lessonUrl);
      }
    }
    await expect(section.locator(':scope > details')).not.toHaveAttribute('open', '');
    await section.locator(':scope > details > summary').press('Enter');
    await expect(section.locator(':scope > details')).toContainText('وجود عقدة Unavailable وحدها لا يعني أن الفرع يصل إليها');
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
  } finally {
    await offline.close();
  }
  // The untrusted network is not used: serve only bundled Mermaid modules
  // from the installed, lockfile-controlled dependency inside the test context.
  const isolated = await browser.newContext();
  const origin = 'http://mermaid-course-test.invalid';
  const dist = resolve('node_modules/mermaid/dist');
  const blocked: string[] = [];
  try {
    await isolated.route('**/*', async intercepted => {
      const url = new URL(intercepted.request().url());
      if (url.origin === origin && url.pathname === '/') {
        return intercepted.fulfill({ contentType: 'text/html', body: '<!doctype html><html><body></body></html>' });
      }
      if (url.origin === origin && url.pathname.startsWith('/bundle/')) {
        const file = resolve(dist, url.pathname.slice('/bundle/'.length));
        if (file.startsWith(dist + sep) && file.endsWith('.mjs')) {
          return intercepted.fulfill({ contentType: 'text/javascript', body: readFileSync(file) });
        }
      }
      blocked.push(url.href);
      await intercepted.abort();
    });
    const renderer = await isolated.newPage();
    await renderer.goto(origin);
    const results = await renderer.evaluate(async diagrams => {
      const moduleUrl = '/bundle/mermaid.esm.min.mjs';
      const { default: mermaid } = await import(moduleUrl);
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', flowchart: { htmlLabels: false } });
      const result: Array<{ syntax: boolean; edges: string[]; text: string }> = [];
      for (const [i, source] of diagrams.entries()) {
        try {
          await mermaid.parse(source);
        } catch {
          result.push({ syntax: false, edges: [], text: '' });
          continue;
        }
        const { svg } = await mermaid.render('proof-' + i, source);
        const doc = new DOMParser().parseFromString(svg, 'image/svg+xml');
        result.push({
          syntax: true,
          edges: Array.from(doc.querySelectorAll('path.flowchart-link')).map(path => path.id),
          text: doc.documentElement.textContent ?? '',
        });
      }
      return result;
    }, sources);
    expect(results.map(result => result.syntax)).toEqual([false, true, true]);
    expect(results[1].edges).toHaveLength(2);
    expect(results[2].edges).toHaveLength(2);
    expect(results[1].edges.every(id => /Check_Continue/.test(id))).toBe(true);
    expect(results[2].edges.some(id => /Check_Unavailable/.test(id))).toBe(true);
    expect(results[1].text).toContain('Show unavailable');
    expect(results[2].text).toContain('Show unavailable');
    expect(blocked.filter(url => !url.endsWith('/favicon.ico'))).toEqual([]);
  } finally {
    await isolated.close();
  }
});
