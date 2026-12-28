import { expect, test, type Page } from '@playwright/test';
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';
import { buildCourseMaterialsExportFiles } from '../src/lib/learningExport';
import { getAllTopics } from '../src/lib/topicRegistry';
import { formatBidiString } from '../src/components/BidiText';
import { LAB_RUNTIME_GROUPS, LAB_RUNTIME_READINESS_HELP, PYTHON_ASSERT_MODE_COMMAND, PYTHON_ASSERT_MODE_HELP, hasPythonAssertModeCheck } from '../src/data/localLabs';

async function verifyRuntimeExamples(page: Page, scope: 'learn' | 'archive', screenshotDir: (name: string) => string) {
  const picker = page.getByRole('navigation', { name: 'اختَر بيئة المختبر' });
  let downloads = 0;
  page.on('download', () => downloads++);
  for (const [i, runtime] of LAB_RUNTIME_GROUPS.entries()) {
    await picker.getByRole('link').nth(i).press('Enter');
    const heading = page.locator('#' + scope + '-lab-runtime-' + runtime.id);
    await expect(heading).toBeFocused();
    const group = heading.locator('..');
    const example = group.locator('[data-runtime-readiness-example="' + runtime.id + '"]');
    const commands = group.getByLabel('أوامر التحقق من ' + runtime.label);
    if (runtime.commands.length) {
      await expect(example).toBeHidden();
      await page.keyboard.press('Tab');
      const summary = group.locator('summary');
      await expect(summary).toBeFocused();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(commands).toBeVisible();
      expect(await commands.textContent()).toBe(runtime.commands.join('\n'));
      await expect(group).toContainText(LAB_RUNTIME_READINESS_HELP);
      await page.keyboard.press('Tab');
      await expect(commands).toBeFocused();
      expect(await commands.evaluate(el => [getComputedStyle(el).direction, getComputedStyle(el).textAlign, el.scrollWidth <= el.clientWidth])).toEqual(['ltr', 'left', true]);
      if (runtime.id === 'python') await commands.screenshot({ path: screenshotDir(scope + '-python-commands.png') });
    } else {
      await expect(commands).toHaveCount(0);
      await expect(group.locator('summary')).toHaveCount(0);
    }
    await expect(example).toBeVisible();
    await expect(example).toContainText('مثال افتراضي');
    await expect(example).toContainText(runtime.readiness.observation);
    const pythonHelp = group.locator('[data-python-assert-mode-help]');
    if (hasPythonAssertModeCheck(runtime.commands)) {
      await expect(pythonHelp).toBeVisible();
      await expect(commands).toContainText(PYTHON_ASSERT_MODE_COMMAND);
      await expect(pythonHelp).toContainText(scope === 'learn' ? formatBidiString(PYTHON_ASSERT_MODE_HELP) : PYTHON_ASSERT_MODE_HELP);
      const faqLink = pythonHelp.getByRole('link');
      if (scope === 'learn') {
        await expect(faqLink).toHaveAttribute('href', '/faq#faq-question-python-checks-not-run');
        expect((await faqLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      } else await expect(faqLink).toHaveCount(0);
    } else await expect(pythonHelp).toHaveCount(0);

    await expect(example).toContainText(scope === 'learn' ? formatBidiString(runtime.readiness.decision) : runtime.readiness.decision);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  expect(downloads).toBe(0);
}

for (const javaScriptEnabled of [true, false]) {
  test(`all six runtime choices show hypothetical readiness decisions without detecting or executing tools (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn#learn-local-labs');
      await verifyRuntimeExamples(page, 'learn', name => testInfo.outputPath(name));
      const python = page.locator('#learn-lab-runtime-python').locator('..');
      await python.locator('[data-python-assert-mode-help]').getByRole('link').press('Enter');
      await expect(page).toHaveURL('/faq#faq-question-python-checks-not-run');
      await expect(page.locator('#faq-question-python-checks-not-run')).toBeInViewport();
    } finally { await context.close(); }
  });
}

for (const archiveKind of ['materials', 'personal']) {
test(`the extracted ${archiveKind} archive preserves its actual Python check guidance offline`, async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: archiveKind === 'materials' ? 'تنزيل مواد المسار فقط' : 'تنزيل الحزمة مع سجلاتي', exact: true }).press('Enter')]);
  const root = testInfo.outputPath(archiveKind);
  const result = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(result.status, result.stderr).toBe(0);
  const context = await browser.newContext({ javaScriptEnabled: false, offline: true, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    if (archiveKind === 'materials') {
      await reader.goto(pathToFileURL(root + '/index.html').href + '#archive-local-labs');
      await verifyRuntimeExamples(reader, 'archive', name => testInfo.outputPath(name));
    } else {
      // The personal archive deliberately has no course index. Its included
      // lesson and lab source still provide the local training guard.
      expect(existsSync(root + '/index.html')).toBe(false);
      const lesson = root + '/course/topics/python-backend-foundation/lesson.html';
      await reader.goto(pathToFileURL(lesson).href + '#python-assert-optimization-proof');
      await expect(reader.locator('#python-assert-optimization-proof')).toBeInViewport();
      await expect(reader.locator('#python-assert-optimization-proof').locator('..')).toContainText('ValueError');
      expect(readFileSync(root + '/course/topics/python-backend-foundation/labs/quantity_lab.py', 'utf8')).toContain('Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.');
    }
  } finally { await context.close(); }
});
}

test('the advertised Python diagnostic reports actual normal and optimized modes without running a lab', () => {
  const match = /^python -c "([^"]+)"$/.exec(PYTHON_ASSERT_MODE_COMMAND);
  expect(match).not.toBeNull();
  const clean = { ...process.env };
  delete clean.PYTHONOPTIMIZE;
  for (const [args, env, expected] of [
    [[], clean, '0 True'],
    [['-O'], clean, '1 False'],
    [[], { ...clean, PYTHONOPTIMIZE: '1' }, '1 False'],
    [[], { ...clean, PYTHONOPTIMIZE: '2' }, '2 False'],
  ] as const) {
    const r = spawnSync('python3', [...args, '-c', match![1]], { encoding: 'utf8', env });
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout.trim()).toBe(expected);
  }
});

for (const { slug, family, label, present, absent, pythonMode } of [
  { slug:'nextjs-app-router', family:'build', label:'React / Next.js', present:'npm ls next react react-dom --depth=0', absent:'docker compose version', pythonMode:false },
  { slug:'docker-container-workflow', family:'build', label:'Docker Compose', present:'docker compose version', absent:'npm ls next react react-dom', pythonMode:true },
  { slug:'django-backend', family:'framework', label:'Python frameworks', present:'python -m django --version', absent:'import fastapi', pythonMode:true },
  { slug:'fastapi-backend', family:'framework', label:'Python frameworks', present:'import fastapi, pydantic, httpx', absent:'python -m django --version', pythonMode:true },
]) {
  test(`a generated ${slug}-only materials snapshot advertises actual prerequisites without a network`, async ({ browser }, testInfo) => {
    const topic = getAllTopics().find(item => item.slug === slug)!;
    const files = buildCourseMaterialsExportFiles('2026-12-28T17:00:00Z', [topic], [], [], []);
    const root = testInfo.outputPath('partial');
    for (const file of files) {
      const path = join(root, file.path);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, file.contents);
    }
    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width:320, height:800 } });
    try {
      const page = await context.newPage();
      const network: string[] = [];
      page.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
      await page.goto(pathToFileURL(join(root, 'index.html')).href + '#archive-local-labs');
      const nav = page.getByRole('navigation', { name:'اختَر بيئة المختبر' });
      await expect(nav.getByRole('link')).toHaveCount(1);
      await nav.getByRole('link').press('Enter');
      const heading = page.locator('#archive-lab-runtime-' + family);
      await expect(heading).toBeFocused();
      await expect(heading).toContainText(label);
      const group = heading.locator('..');
      await page.keyboard.press('Tab');
      await expect(group.locator('summary')).toBeFocused();
      await page.keyboard.press('Enter');
      const commands = group.getByLabel('أوامر التحقق من ' + label);
      await expect(commands).toContainText(present);
      await expect(commands).not.toContainText(absent);
      await expect(group.locator('[data-python-assert-mode-help]')).toHaveCount(pythonMode ? 1 : 0);
      await expect(group.locator('[data-runtime-readiness-example]')).toContainText(pythonMode ? 'لم يُنفّذ' : 'تعذّر التجهيز');
      await expect(group.getByRole('listitem')).toHaveCount(1);
      const lab = group.getByRole('listitem').getByRole('link').first();
      await lab.press('Enter');
      await expect(page).toHaveURL(new RegExp('/course/topics/' + slug + '/lesson\.html#'));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    } finally { await context.close(); }
  });
}
