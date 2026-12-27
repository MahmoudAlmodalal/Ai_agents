import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { BORROWHUB_PRESET, STUDENT_BACKEND_PROMPTS, renderPrompt } from '../src/lib/promptCustomizer';
import { BACKEND_PROMPT_PROJECT_KEY } from '../src/lib/backendPromptProjectStorage';

test('all nine backend prompts offer exact private text files after disconnecting a loaded page', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/prompts#backend-generator');
  const generator = page.locator('#backend-generator');
  const project = generator.getByRole('textbox', { name: 'اسم المشروع', exact: true });
  await expect(project).toHaveValue(BORROWHUB_PRESET.projectName);
  const variables = { ...BORROWHUB_PRESET, projectName: 'Synthetic Lab [APP_NAME] $& \\repo', domainSummary: '' };
  await project.fill(variables.projectName);
  await generator.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true }).fill('');
  const readStorage = () => page.evaluate(key => localStorage.getItem(key), BACKEND_PROMPT_PROJECT_KEY);
  await expect.poll(readStorage).toBe(JSON.stringify(variables));
  const priorStorage = await readStorage();
  const url = page.url();
  const requests: { url: string; method: string; body: string | null }[] = [];
  const downloads: string[] = [];
  page.on('download', file => downloads.push(file.suggestedFilename()));
  const firstCard = generator.locator('[data-backend-prompt="1"]');
  const firstText = renderPrompt(STUDENT_BACKEND_PROMPTS[0], variables).rendered;
  await expect(firstCard.locator('pre code')).toHaveText(firstText);
  await firstCard.getByRole('button', { name: 'نسخ البرومبت 1', exact: true }).press('Enter');
  await expect(firstCard.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toContainText('تم نسخ النص');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(firstText);
  expect(downloads).toHaveLength(0);

  await context.setOffline(true);
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push({ url: request.url(), method: request.method(), body: request.postData() }); });
  try {
    for (const template of STUDENT_BACKEND_PROMPTS) {
      const card = generator.locator(`[data-backend-prompt="${template.number}"]`);
      const expand = card.getByRole('button', { name: 'عرض النص', exact: true });
      if (await expand.count()) {
        expect((await expand.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect((await expand.boundingBox())!.width).toBeGreaterThanOrEqual(44);
        await expand.press('Enter');
      }
      expect(downloads).toHaveLength(template.number - 1);
      const result = renderPrompt(template, variables);
      const expected = result.rendered;
      const code = card.locator('pre code');
      await expect(code).toHaveText(expected);
      const button = card.getByRole('button', { name: `نزّل البرومبت ${template.number} كملف خاص`, exact: true });
      const filename = `backend-prompt-${String(template.number).padStart(2, '0')}-private.txt`;
      await expect(button).toBeEnabled();
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(button).toHaveAccessibleDescription(/النص الظاهر حاليًا كما هو.*تفاصيل مشروعك الخاصة.*راجعه قبل المشاركة/);
      await expect(button).toHaveAccessibleDescription(new RegExp(filename.replace('.', '\\.')));
      if (result.missingVariables.length || result.unreplacedTokens.length) {
        await expect(button).toHaveAccessibleDescription(/غير مكتملة؛ التنزيل لا يكملها/);
      }
      const [download] = await Promise.all([page.waitForEvent('download'), button.press('Enter')]);
      expect(download.suggestedFilename()).toBe(filename);
      expect(download.url()).toMatch(/^blob:/);
      expect(await readFile((await download.path())!, 'utf8')).toBe(expected);
      expect(await readFile((await download.path())!, 'utf8')).toBe(await code.textContent());
      await expect(button).toBeFocused();
      await expect(card.getByRole('status', { name: `حالة تنزيل البرومبت ${template.number}`, exact: true })).toContainText('تأكّد من اكتماله في قائمة تنزيلات المتصفح');
      expect(await readStorage()).toBe(priorStorage);
      await expect(page).toHaveURL(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    expect(new Set(downloads).size).toBe(9);
    // Next may attempt public route chunk/RSC prefetches while scrolling the
    // already-open page. Actual downloads must be Blob URLs, not HTTP.
    const origin = new URL(url).origin;
    const publicPrefetchPaths = new Set(['/start', '/learn', '/learn/production/start', '/learn/production', '/diagrams', '/cheatsheet', '/glossary', '/tools', '/templates', '/prompts', '/faq', '/about', '/borrowhub', '/dashboard', '/saved']);
    expect(requests.filter(request => {
      const target = new URL(request.url);
      const staticChunk = target.pathname.startsWith('/_next/static/chunks/') && target.search === '';
      const publicRsc = publicPrefetchPaths.has(target.pathname)
        && [...target.searchParams.keys()].join(',') === '_rsc'
        && /^[A-Za-z0-9_-]+$/.test(target.searchParams.get('_rsc') ?? '');
      return target.origin !== origin || request.method !== 'GET' || request.body !== null || (!staticChunk && !publicRsc);
    })).toEqual([]);
    expect(decodeURIComponent(JSON.stringify(requests))).not.toContain('Synthetic Lab');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(firstText);
  } finally { await context.setOffline(false); }
  // Changing the current fields does not mutate an earlier downloaded file or
  // leave its status looking like confirmation of a new version.
  await project.fill('New synthetic project');
  await expect(generator.getByRole('status', { name: 'حالة تنزيل البرومبت 9', exact: true })).toBeEmpty();
  await expect(firstCard.locator('pre code')).toContainText('New synthetic project');
  expect(downloads).toHaveLength(9);
});

test('an unavailable private download reports failure and preserves the visible text and copy path', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/prompts#backend-generator');
  const generator = page.locator('#backend-generator');
  const card = generator.locator('[data-backend-prompt="1"]');
  const control = card.getByRole('button', { name: 'نزّل البرومبت 1 كملف خاص', exact: true });
  await expect(control).toBeEnabled();
  const shown = await card.locator('pre code').textContent();
  await page.evaluate(() => {
    const original = URL.createObjectURL;
    URL.createObjectURL = value => {
      if (value instanceof Blob && value.type.startsWith('text/plain')) throw new Error('synthetic unavailable download');
      return original.call(URL, value);
    };
  });
  let downloads = 0;
  page.on('download', () => downloads++);
  await control.press('Enter');
  await expect(control).toBeFocused();
  await expect(card.getByRole('status', { name: 'حالة تنزيل البرومبت 1', exact: true })).toContainText('تعذّر بدء التنزيل');
  expect(downloads).toBe(0);
  await expect(card.locator('pre code')).toHaveText(shown!);
  await card.getByRole('button', { name: 'نسخ هذا البرومبت', exact: true }).press('Enter');
  await expect(card.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toContainText('تم نسخ النص');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(shown);
  expect(downloads).toBe(0);
});

test('a complete backend preview downloads a snapshot rather than claiming execution or saving raw fields', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto('/prompts#backend-generator');
  const generator = page.locator('#backend-generator');
  const card = generator.locator('[data-backend-prompt="1"]');
  const button = card.getByRole('button', { name: 'نزّل البرومبت 1 كملف خاص', exact: true });
  await expect(button).toBeEnabled();
  await expect(button).toHaveAccessibleDescription(/التنزيل لا يثبت تنفيذ البرومبت أو صحة المشروع/);
  const before = await page.evaluate(key => localStorage.getItem(key), BACKEND_PROMPT_PROJECT_KEY);
  const expected = renderPrompt(STUDENT_BACKEND_PROMPTS[0], BORROWHUB_PRESET).rendered;
  await expect(card.locator('pre code')).toHaveText(expected);
  const [download] = await Promise.all([page.waitForEvent('download'), button.press('Enter')]);
  const path = (await download.path())!;
  expect(download.suggestedFilename()).toBe('backend-prompt-01-private.txt');
  expect(await readFile(path, 'utf8')).toBe(expected);
  expect(await page.evaluate(key => localStorage.getItem(key), BACKEND_PROMPT_PROJECT_KEY)).toBe(before);
  await generator.getByRole('textbox', { name: 'اسم المشروع', exact: true }).fill('Another synthetic value');
  await expect(card.locator('pre code')).toContainText('Another synthetic value');
  expect(await readFile(path, 'utf8')).toBe(expected);
  await expect(card.getByRole('status', { name: 'حالة تنزيل البرومبت 1', exact: true })).toBeEmpty();
});
