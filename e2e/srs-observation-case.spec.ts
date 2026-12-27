import { expect, test, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug = 'srs';
const id = 'srs-observation-case-proof';
const route = '/learn/' + slug;
const title = 'تدريب قبول: ملاحظة جديدة أم إعادة إرسال لنفس الملاحظة؟';
const expectedRows = [
  'O-11 → V-01: ملاحظة واحدة، مهمة واحدة مفتوحة وغير محققة.',
  'O-11 → V-01: نفس الملاحظة ونفس المهمة؛ لا سجل جديد ولا تأكيد فحص.',
  'O-11, O-12 → V-01: ملاحظتان محفوظتان ومهمة واحدة مفتوحة؛ وجود ملاحظتين ليس إثباتًا أن العيب تحقق.',
  'O-11, O-12 → V-01: ملاحظتان ومهمة واحدة مغلقة؛ الإرسال القديم لا يعيد فتحها ولا ينشئ مهمة جديدة أو يغيّر نتيجة الموظف «لم يظهر العيب أثناء الفحص».',
  'O-11, O-12 → V-01 (مغلقة)، وO-13 → V-02 (مفتوحة وغير محققة): ثلاث ملاحظات ومهمتان تاريخيًا، واحدة مفتوحة فقط.',
];

const filename = 'srs_observation_case_lab.py';
const expectedRun = [
  'first observations=1 cases=1 product-test=not-run',
  'retry observations=1 cases=1 product-test=not-run',
  'independent observations=2 cases=1 product-test=not-run',
  'staff-close observations=2 cases=1 product-test=not-run',
  'closed-retry observations=2 cases=1 product-test=not-run',
  'after-close observations=3 cases=2 product-test=not-run',
];
function run(source: string, folder: string) {
  mkdirSync(folder, { recursive: true });
  const target = folder + '/' + filename;
  writeFileSync(target, source, 'utf8');
  return spawnSync('python3', [target], { cwd: folder, encoding: 'utf8', timeout: 5000,
    env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: folder, PYTHONNOUSERSITE: '1' } });
}
function checkRun(source: string, root: string) {
  const result = run(source, root);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual(expectedRun);
}

async function checkExercise(page: Page) {
  const example = page.getByRole('region', { name: title, exact: true });
  await expect(example.getByRole('heading')).toBeFocused();
  await expect(example).toContainText('ليست ميزة معتمدة في BorrowHub');
  const answer = example.locator(':scope > details');
  const summary = answer.locator('summary');
  await expect(answer).not.toHaveAttribute('open', '');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(answer.getByRole('listitem')).toHaveText(expectedRows);
  await expect(answer).toContainText('وليست نتائج اختبار مُنفّذ');
  await expect(example).toContainText('أسئلة مفتوحة خارج المثال');
  await expect(example).toContainText('لم يُنفّذ');
  await expect(example.locator('.code-lang')).toHaveText('Python · ' + filename);
  await expect(example.locator('pre code')).toContainText('assert cases == expected_cases');
  await expect(example).toContainText('لا تثبت نتائجه حفظًا دائمًا');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  return example;
}

for (const javaScriptEnabled of [true, false]) {
  test('observation and case identity are separate in the indexed SRS example (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/examples');
      const link = page.locator('a[data-authored-example="srs#' + id + '"]');
      await expect(link.locator('..')).toContainText('ليس رابط تنزيل');
      await expect(link.locator('..').locator('[data-example-code-filename]')).toHaveText(filename);
      await link.press('Enter');
      await expect(page).toHaveURL(route + '#' + id);
      const example = await checkExercise(page);
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر ملاحظة ومهمة الفحص' }).press('Enter');
        const source = await example.locator('pre code').textContent();
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
    } finally { await context.close(); }
  });
}

test('exact rendered observation lab rejects four changed implementations', async ({ page }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  const root = testInfo.outputPath('training');
  checkRun(source, root);
  const matchOpen = 'open_id = next((key for key, row in cases.items()\n                    if row[0] == "OPEN"), None)';
  const matchReplay = 'if event_id in observations:\n        assert observations[event_id][1] == text, "outside training fixture"\n        return';
  for (const [name, from, to, marker] of [
    ['split-task', matchOpen, 'open_id = None', "AssertionError: ('independent', 'observations')"],
    ['no-replay-guard', matchReplay, 'pass', "AssertionError: ('closed-retry', 'observations')"],
    ['dedup-text', matchReplay, 'if any(row[1] == text for row in observations.values()):\n        return', "AssertionError: ('independent', 'observations')"],
    ['pretend-confirmed', 'cases[open_id] = ("OPEN", "UNVERIFIED")', 'cases[open_id] = ("OPEN", "CONFIRMED")', "AssertionError: ('first', 'cases')"],
  ] as const) {
    const variant = source.replace(from, to);
    expect(variant).not.toBe(source);
    const failure = run(variant, root + '/' + name);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain(marker);
  }
});

test('current observation example is readable in the genuine offline saved SRS lesson', async ({ page, context }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90000 });
  if (await error.isVisible()) throw Error('Save refused: ' + await error.innerText());
  const fresh = await context.newPage();
  await fresh.setViewportSize({ width: 320, height: 800 });
  const cdp = await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route + '#' + id))?.fromServiceWorker()).toBe(true);
  const example = await checkExercise(fresh);
  const recovered = (await example.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  checkRun(recovered, testInfo.outputPath('offline-training'));
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
});

for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
  test('extracted ' + kind + ' ZIP retains the observation exercise and answer without scripts', async ({ page, browser }, testInfo) => {
    await page.goto(route + '#' + id);
    const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
    const root = testInfo.outputPath(kind);
    const unzip = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
    expect(unzip.status, unzip.stderr).toBe(0);
    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const reader = await context.newPage(), network: string[] = [];
      reader.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
      await reader.goto(pathToFileURL(root + '/resources/examples.html').href);
      const link = reader.locator('a[data-archive-authored-example="srs#' + id + '"]');
      await expect(link.locator('..')).toContainText('ليس رابط تنزيل');
      await expect(link.locator('..').locator('[data-example-code-filename]')).toHaveText(filename);
      await link.press('Enter');
      const example = await checkExercise(reader);
      const recovered = (await example.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      checkRun(recovered, root + '/training');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(reader.locator('#archive-example-link-' + id)).toBeFocused();
      expect(network).toEqual([]);
    } finally { await context.close(); }
  });
}
