import { expect, test } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/srs';
const section = 'srs-trace-evidence-title';

test('a public section link includes its heading only, not the lesson query or a learner marker', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto(`${route}?view=preview&learner=private-marker#${section}`);
  const tools = page.getByLabel('أدوات قراءة الموضوع');
  const sectionButton = tools.getByRole('button', { name: 'نسخ رابط القسم', exact: true });
  await expect(sectionButton).toHaveAccessibleDescription(/رابط القسم بيفتح عند: من قرار المتطلبات إلى اختبار تقدر تراجعه/);
  await expect(tools.getByRole('button', { name: 'نسخ رابط الدرس', exact: true })).toHaveAccessibleDescription(/بيفتح من بداية الصفحة/);
  await sectionButton.press('Enter');
  const current = new URL(page.url());
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(current.origin + route + '#' + section);
  await tools.getByRole('button', { name: 'نسخ رابط الدرس', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(current.origin + route);

  // Existing public links work when the section changes, but an arbitrary fragment is never shared.
  const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
  await contents.getByRole('link', { name: 'الشرح الكامل', exact: true }).press('Enter');
  await expect(page).toHaveURL(/#reader-explanation$/);
  await expect(sectionButton).toHaveAccessibleDescription(/رابط القسم بيفتح عند: الشرح الكامل/);
  await sectionButton.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(current.origin + route + '#reader-explanation');
  await page.evaluate(() => { location.hash = 'private-marker'; });
  await expect(sectionButton).toHaveCount(0);
  await expect(tools.getByRole('combobox', { name: 'اختَر القسم للمشاركة' })).toHaveValue('');
  await expect(tools.getByText(/رابط القسم بيفتح عند:/)).toHaveCount(0);
  await expect(tools.getByRole('button', { name: 'نسخ رابط الدرس', exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('clipboard denial exposes the same exact public section for manual selection', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
    } });
  });
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto(`${route}?learner=private-marker#${section}`);
  const tools = page.getByLabel('أدوات قراءة الموضوع');
  await tools.getByRole('button', { name: 'نسخ رابط القسم', exact: true }).press('Enter');
  const fallback = tools.getByRole('textbox', { name: 'رابط القسم للنسخ اليدوي' });
  await expect(fallback).toHaveValue(new URL(page.url()).origin + route + '#' + section);
  await tools.getByRole('button', { name: 'تحديد رابط القسم' }).press('Enter');
  await expect(fallback).toBeFocused();
  expect(await fallback.evaluate((field: HTMLInputElement) => [field.selectionStart, field.selectionEnd])).toEqual([0, (await fallback.inputValue()).length]);
  await expect(tools.getByText('تم نسخ رابط القسم.')).toHaveCount(0);
});

test('a stored reading place alone does not cause a section link to appear or change the lesson link', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const content = getTopicLearningContent('srs');
  if (!content) throw new Error('Missing SRS learning content');
  await page.addInitScript(({ slug, anchor, version }) => {
    localStorage.setItem(`ai-agents-reader-place-v1:${slug}`, JSON.stringify({ version, anchor }));
  }, { slug: 'srs', anchor: section, version: content.contentVersion });
  await page.goto(route + '?learner=private-marker');
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await expect(picker.getByRole('link', { name: 'تابع من: من قرار المتطلبات إلى اختبار تقدر تراجعه' })).toBeVisible();
  const tools = page.getByLabel('أدوات قراءة الموضوع');
  await expect(tools.getByRole('button', { name: 'نسخ رابط القسم', exact: true })).toHaveCount(0);
  await tools.getByRole('button', { name: 'نسخ رابط الدرس', exact: true }).press('Enter');
  const origin = new URL(page.url()).origin;
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(origin + route);
  const before = await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'));
  expect(before).not.toBeNull();
  await picker.locator('summary').press('Enter');
  await expect(picker).toContainText('حفظ الموضع مش مشاركة');
  await page.getByRole('navigation', { name: 'داخل الموضوع' }).getByRole('link', { name: 'الشرح الكامل', exact: true }).press('Enter');
  const copySection = tools.getByRole('button', { name: 'نسخ رابط القسم', exact: true });
  await expect(copySection).toHaveAccessibleDescription(/الشرح الكامل.*ما بيغيّر موضع الرجوع المحفوظ ولا بينقله/);
  await copySection.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(origin + route + '#reader-explanation');
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBe(before);
});

test('manual lesson and section selection target separate public links and report a blocked selection', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
    } });
    const original = HTMLInputElement.prototype.select;
    HTMLInputElement.prototype.select = function () {
      if (this.value.includes('#srs-trace-evidence-title')) {
        this.setSelectionRange(0, 0);
      } else {
        original.call(this);
      }
    };
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto(`${route}?learner=private-marker#${section}`);
  const tools = page.getByLabel('أدوات قراءة الموضوع');
  await tools.getByRole('button', { name: 'نسخ رابط الدرس', exact: true }).press('Enter');
  await tools.getByRole('button', { name: 'نسخ رابط القسم', exact: true }).press('Enter');
  const origin = new URL(page.url()).origin;
  const lesson = tools.getByRole('textbox', { name: 'رابط الدرس للنسخ اليدوي' });
  const part = tools.getByRole('textbox', { name: 'رابط القسم للنسخ اليدوي' });
  await expect(lesson).toHaveValue(origin + route);
  await expect(part).toHaveValue(origin + route + '#' + section);
  const lessonButton = tools.getByRole('button', { name: 'تحديد رابط الدرس', exact: true });
  const partButton = tools.getByRole('button', { name: 'تحديد رابط القسم', exact: true });
  for (const button of [lessonButton, partButton]) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await lessonButton.press('Enter');
  await expect(lesson).toBeFocused();
  expect(await lesson.evaluate((input: HTMLInputElement) => [input.selectionStart, input.selectionEnd])).toEqual([0, (origin + route).length]);
  await partButton.press('Enter');
  await expect(part).toBeFocused();
  await expect(tools.getByRole('status').filter({ hasText: 'تعذّر تحديد رابط القسم' })).toBeVisible();
  await expect(tools.getByText(/تم نسخ رابط/)).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('each manual link panel closes independently and returns keyboard focus to its opener', async ({ page }) => {
  await page.addInitScript(() => {
    let sectionCopies = 0;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: (url: string) => {
        const sectionAttempt = url.includes('#') ? ++sectionCopies : 0;
        Reflect.set(window, 'sectionCopies', sectionCopies);
        if (sectionAttempt === 2) {
          return new Promise<void>((_resolve, reject) => {
            Reflect.set(window, 'rejectPendingSectionCopy', () => reject(new DOMException('Denied', 'NotAllowedError')));
          });
        }
        return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
      },
    } });
  });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(`${route}?learner=private-marker#${section}`);
  const tools = page.getByLabel('أدوات قراءة الموضوع');
  const lesson = tools.getByRole('button', { name: 'نسخ رابط الدرس', exact: true });
  const part = tools.getByRole('button', { name: 'نسخ رابط القسم', exact: true });
  const lessonField = tools.getByRole('textbox', { name: 'رابط الدرس للنسخ اليدوي' });
  const partField = tools.getByRole('textbox', { name: 'رابط القسم للنسخ اليدوي' });
  await lesson.press('Enter');
  await part.press('Enter');
  await expect(partField).toHaveValue(new URL(page.url()).origin + route + '#' + section);
  await expect(lessonField).toBeVisible();

  await part.press('Enter');
  await expect.poll(() => page.evaluate(() => typeof Reflect.get(window, 'rejectPendingSectionCopy'))).toBe('function');
  await expect(part).toHaveAttribute('aria-disabled', 'true');
  await expect(part).toBeFocused();
  await expect(tools.getByRole('status').filter({ hasText: 'جارٍ نسخ رابط القسم…' })).toBeVisible();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => Reflect.get(window, 'sectionCopies'))).toBe(2);
  await partField.press('Escape');
  await expect(part).toBeFocused();
  await expect(partField).toHaveCount(0);
  await page.evaluate(async () => {
    Reflect.get(window, 'rejectPendingSectionCopy')();
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  });
  await expect(partField).toHaveCount(0);
  await expect(part).toBeEnabled();
  await expect(tools.getByText('جارٍ نسخ رابط القسم…')).toHaveCount(0);
  await expect(lessonField).toBeVisible();

  const close = tools.getByRole('button', { name: 'إغلاق النسخ اليدوي: رابط الدرس', exact: true });
  expect((await close.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await close.press('Enter');
  await expect(lesson).toBeFocused();
  await expect(lessonField).toHaveCount(0);
  await expect(tools.getByText(/تم نسخ رابط/)).toHaveCount(0);
  await expect(page).toHaveURL(`${route}?learner=private-marker#${section}`);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const denied of [false, true]) {
  test(`the output section has a public link without sharing a private bookmark (clipboard denied: ${denied})`, async ({ page, browser, context, baseURL }) => {
    if (denied) {
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
          writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
        } });
      });
    } else await context.grantPermissions(['clipboard-read', 'clipboard-write']);

    const lesson = getTopicLearningContent('srs');
    if (!lesson) throw new Error('Missing lesson');
    const bookmark = JSON.stringify({ version: lesson.contentVersion, anchor: section });
    const bookmarkKey = 'ai-agents-reader-place-v1:srs';
    await page.addInitScript(({ key, value }) => localStorage.setItem(key, value), { key: bookmarkKey, value: bookmark });
    await page.setViewportSize({ width: 320, height: 800 });
    const publicOutput = route + '#reader-outputs';
    await page.goto(route + '?temporary=private-synthetic-marker#reader-outputs');
    const output = page.getByRole('region', { name: 'المخرجات المطلوبة:' });
    await expect(output).toBeFocused();
    const tools = page.getByLabel('أدوات قراءة الموضوع');
    const link = tools.getByRole('button', { name: 'نسخ رابط القسم', exact: true });
    await expect(link).toHaveAccessibleDescription(/المخرجات المطلوبة.*نتائج الفحص وعلامات القائمة بتضلّ في متصفحك/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const expected = new URL(page.url()).origin + publicOutput;
    let shared: string;
    if (denied) {
      const field = tools.getByRole('textbox', { name: 'رابط القسم للنسخ اليدوي' });
      await expect(field).toHaveValue(expected);
      shared = await field.inputValue();
      await expect(tools.getByText('تم نسخ رابط القسم.')).toHaveCount(0);
    } else {
      await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
      shared = await page.evaluate(() => navigator.clipboard.readText());
    }

    const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await expect(picker.getByRole('link', { name: /^تابع من:/ })).toHaveAttribute('href', '#' + section);
    await picker.locator('summary').press('Enter');
    await expect(picker.locator('option[value="reader-outputs"]')).toHaveCount(0);
    expect(await page.evaluate(key => localStorage.getItem(key), bookmarkKey)).toBe(bookmark);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    const recipient = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const other = await recipient.newPage();
      await other.goto(shared);
      await expect(other).toHaveURL(publicOutput);
      await expect(other.getByRole('region', { name: 'المخرجات المطلوبة:' })).toBeFocused();
      expect(await other.evaluate(key => localStorage.getItem(key), bookmarkKey)).toBeNull();
    } finally {
      await recipient.close();
    }
  });
}

test('choosing a public section for sharing neither navigates nor exposes a saved reading place', async ({ page, browser, baseURL }) => {
  const content = getTopicLearningContent('srs');
  if (!content) throw new Error('Missing SRS learning content');
  const key = 'ai-agents-reader-place-v1:srs';
  const marker = JSON.stringify({ version: content.contentVersion, anchor: section });
  await page.addInitScript(({ key, marker }) => {
    localStorage.setItem(key, marker);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: (url: string) => { Reflect.set(window, 'lastCopyForTest', url); return Promise.reject(new DOMException('Denied', 'NotAllowedError')); },
    } });
  }, { key, marker });
  await page.setViewportSize({ width: 320, height: 800 });
  const source = route + '?private=synthetic#not-an-authored-section';
  await page.goto(source);
  const picker = page.getByRole('combobox', { name: 'اختَر القسم للمشاركة' });
  const group = page.getByRole('group', { name: 'مشاركة قسم من الدرس' });
  await expect(picker).toHaveValue('');
  await expect(picker).toHaveAccessibleDescription(/ما بينقلك إله ولا بيحفظ موضع قراءة/);
  expect((await picker.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(picker.locator('option[value="not-an-authored-section"]')).toHaveCount(0);
  await picker.focus();
  await picker.selectOption('reader-outputs');
  await expect(page).toHaveURL(source);
  await expect(picker).toBeFocused();
  expect(await page.evaluate(() => Reflect.get(window, 'lastCopyForTest'))).toBeUndefined();
  const copy = group.getByRole('button', { name: 'نسخ رابط القسم', exact: true });
  await expect(copy).toHaveAccessibleDescription(/المخرجات المطلوبة/);
  await page.keyboard.press('Tab');
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  const expected = new URL(page.url()).origin + route + '#reader-outputs';
  const fallback = group.getByRole('textbox', { name: 'رابط القسم للنسخ اليدوي' });
  await expect(fallback).toHaveValue(expected);
  await expect(page).toHaveURL(source);
  expect(await page.evaluate(name => localStorage.getItem(name), key)).toBe(marker);

  const recipient = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const other = await recipient.newPage();
    await other.goto(await fallback.inputValue());
    await expect(other.getByRole('region', { name: 'المخرجات المطلوبة:' })).toBeFocused();
    await expect(other.getByRole('combobox', { name: 'اختَر القسم للمشاركة' })).toHaveCount(0);
  } finally {
    await recipient.close();
  }

  await page.getByRole('navigation', { name: 'داخل الموضوع' }).getByRole('link', { name: 'الشرح الكامل', exact: true }).press('Enter');
  await expect(picker).toHaveValue('reader-explanation');
  await expect(fallback).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('opening a chosen share target locally does not copy or replace a saved position', async ({ page }) => {
  const content = getTopicLearningContent('srs');
  if (!content) throw new Error('Missing SRS learning content');
  const key = 'ai-agents-reader-place-v1:srs';
  const marker = JSON.stringify({ version: content.contentVersion, anchor: section });
  await page.addInitScript(({ key, marker }) => {
    localStorage.setItem(key, marker);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: (url: string) => { Reflect.set(window, 'previewCopiedLink', url); return Promise.resolve(); },
    } });
  }, { key, marker });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '?local=demo#reader-explanation');
  const group = page.getByRole('group', { name: 'مشاركة قسم من الدرس' });
  const picker = group.getByRole('combobox', { name: 'اختَر القسم للمشاركة' });
  await expect(picker).toHaveValue('reader-explanation');
  await picker.selectOption('reader-outputs');
  await expect(page).toHaveURL(route + '?local=demo#reader-explanation');
  const copy = group.getByRole('button', { name: 'نسخ رابط القسم', exact: true });
  const preview = group.getByRole('link', { name: 'افتح القسم هون بدون نسخ', exact: true });
  expect((await preview.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(preview).toHaveAttribute('href', '#reader-outputs');
  await expect(preview).toHaveAccessibleDescription(/المخرجات المطلوبة/);
  await picker.focus();
  await page.keyboard.press('Tab');
  await expect(copy).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(preview).toBeFocused();
  await preview.press('Enter');
  await expect(page).toHaveURL(route + '?local=demo#reader-outputs');
  await expect(page.getByRole('region', { name: 'المخرجات المطلوبة:' })).toBeFocused();
  await expect(picker).toHaveValue('reader-outputs');
  expect(await page.evaluate(() => Reflect.get(window, 'previewCopiedLink'))).toBeUndefined();
  expect(await page.evaluate(name => localStorage.getItem(name), key)).toBe(marker);

  await page.goBack();
  await expect(page).toHaveURL(route + '?local=demo#reader-explanation');
  await expect(picker).toHaveValue('reader-outputs');
  await expect(copy).toHaveAccessibleDescription(/المخرجات المطلوبة/);
  await copy.press('Enter');
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'previewCopiedLink'))).toBe(new URL(page.url()).origin + route + '#reader-outputs');
  expect(await page.evaluate(name => localStorage.getItem(name), key)).toBe(marker);
  await page.goForward();
  await expect(page).toHaveURL(route + '?local=demo#reader-outputs');
  await page.getByRole('navigation', { name: 'داخل الموضوع' }).getByRole('link', { name: 'الشرح الكامل', exact: true }).press('Enter');
  await expect(picker).toHaveValue('reader-explanation');
  await page.evaluate(() => { location.hash = 'unpublished-fragment'; });
  await expect(picker).toHaveValue('');
  await expect(copy).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('successful delayed public-link retries preserve the manual selection and keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    let attempt = 0;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: (url: string) => {
        if (++attempt === 1) return Promise.reject(new DOMException('Denied', 'NotAllowedError'));
        return new Promise<void>(resolve => {
          Reflect.set(window, 'copiedPublicLink', url);
          Reflect.set(window, 'finishPublicLinkCopy', resolve);
        });
      },
    } });
  });
  await page.goto(route + '?learner=synthetic-private-marker#' + section);
  const tools = page.getByLabel('أدوات قراءة الموضوع');
  const group = tools.getByRole('group', { name: 'مشاركة قسم من الدرس' });
  const button = group.getByRole('button', { name: 'نسخ رابط القسم', exact: true });
  const input = group.getByRole('textbox', { name: 'رابط القسم للنسخ اليدوي' });
  const status = group.getByRole('status');
  await button.press('Enter');
  const expected = new URL(page.url()).origin + route + '#' + section;
  await expect(input).toHaveValue(expected);
  expect((await input.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-disabled', 'true');
  await expect(status).toHaveText('جارٍ نسخ رابط القسم…');
  await group.getByRole('button', { name: 'تحديد رابط القسم', exact: true }).press('Enter');
  await expect(input).toBeFocused();
  const selected = () => input.evaluate((node: HTMLInputElement) => node.value.slice(node.selectionStart!, node.selectionEnd!));
  expect(await selected()).toBe(expected);
  await page.evaluate(() => Reflect.get(window, 'finishPublicLinkCopy')());
  await expect(status).toHaveText('تم نسخ رابط القسم.');
  await expect(input).toBeFocused();
  expect(await selected()).toBe(expected);
  expect(await page.evaluate(() => Reflect.get(window, 'copiedPublicLink'))).toBe(expected);
  // A different public-link attempt supersedes the affirmative feedback,
  // but it must not discard the exact manually selectable section link.
  const lessonButton=tools.getByRole('button',{name:'نسخ رابط الدرس',exact:true});
  await lessonButton.press('Enter');
  await expect(button).toHaveAttribute('aria-disabled','true');
  await expect(group.getByText('تم نسخ رابط القسم.')).toHaveCount(0);
  await expect(input).toHaveValue(expected);
  await page.evaluate(() => Reflect.get(window, 'finishPublicLinkCopy')());
  await expect(tools.getByText('تم نسخ رابط الدرس.',{exact:true})).toBeVisible();
  await expect(status).toHaveText('الرابط هنا متاح للنسخ اليدوي؛ بدأت محاولة نسخ أخرى.');
  await expect(input).toHaveValue(expected);
  await group.getByRole('button',{name:'تحديد رابط القسم',exact:true}).press('Enter');
  await expect(input).toBeFocused();
  expect(await selected()).toBe(expected);
  expect(await page.evaluate(() => Reflect.get(window, 'copiedPublicLink'))).toBe(new URL(page.url()).origin+route);
  await page.keyboard.press('Escape');
  await expect(input).toHaveCount(0);
  await expect(button).toBeFocused();
  await expect(page).toHaveURL(route + '?learner=synthetic-private-marker#' + section);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const label of ['رابط الدرس', 'رابط القسم'] as const) {
  test(`holding Enter copies ${label} only once, including across manual dismissal`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      const writes: string[] = [];
      Reflect.set(window, 'shareWrites', writes);
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        writeText(url: string) {
          writes.push(url);
          return writes.length === 1 ? Promise.reject(new DOMException('Denied', 'NotAllowedError')) : Promise.resolve();
        },
      } });
    });
    await page.goto(`${route}?learner=private-marker#${section}`);
    const tools = page.getByLabel('أدوات قراءة الموضوع');
    const copy = tools.getByRole('button', { name: `نسخ ${label}`, exact: true });
    const manual = tools.getByRole('textbox', { name: `${label} للنسخ اليدوي`, exact: true });
    const close = tools.getByRole('button', { name: `إغلاق النسخ اليدوي: ${label}`, exact: true });
    const expected = new URL(page.url()).origin + route + (label === 'رابط القسم' ? '#' + section : '');
    const writes = () => page.evaluate(() => Reflect.get(window, 'shareWrites') as string[]);

    await copy.focus();
    await page.keyboard.down('Enter');
    try {
      await expect(manual).toHaveValue(expected);
      await page.keyboard.down('Enter');
      expect(await writes()).toEqual([expected]);
    } finally {
      await page.keyboard.up('Enter');
    }
    await close.focus();
    await page.keyboard.down('Enter');
    try {
      await expect(copy).toBeFocused();
      await expect(manual).toHaveCount(0);
      await page.keyboard.down('Enter');
      expect(await writes()).toEqual([expected]);
    } finally {
      await page.keyboard.up('Enter');
    }
    await page.keyboard.down('Enter');
    try {
      await expect(tools.getByRole('status').filter({ hasText: `تم نسخ ${label}.` })).toBeVisible();
      await page.keyboard.down('Enter');
      expect(await writes()).toEqual([expected, expected]);
    } finally {
      await page.keyboard.up('Enter');
    }
    await expect(copy).toBeFocused();
    await expect(manual).toHaveCount(0);
  });
}

for (const denied of [false,true]) {
  test('example index and exact index row share canonical public targets, clipboard denied '+denied, async ({page,browser,context,baseURL})=>{
    if(denied){
      await page.addInitScript(()=>{
        Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
          writeText:()=>Promise.reject(new DOMException('Denied','NotAllowedError')),
        }});
      });
    }else await context.grantPermissions(['clipboard-read','clipboard-write']);
    const lesson=getTopicLearningContent('srs');
    if(!lesson)throw new Error('Missing lesson');
    const bookmarkKey='ai-agents-reader-place-v1:srs';
    const bookmark=JSON.stringify({version:lesson.contentVersion,anchor:'reader-explanation'});
    await page.addInitScript(({key,value})=>localStorage.setItem(key,value),{key:bookmarkKey,value:bookmark});
    await page.setViewportSize({width:320,height:800});
    const source=route+'?temporary=private-fixture#reader-example-index-open';
    await page.goto(source);
    const group=page.getByRole('group',{name:'مشاركة قسم من الدرس'});
    const picker=group.getByRole('combobox',{name:'اختَر القسم للمشاركة'});
    const button=group.getByRole('button',{name:'نسخ رابط القسم',exact:true});
    const origin=new URL(page.url()).origin;
    async function copy(target:string){
      await expect(picker).toHaveValue(target);
      await button.press('Enter');
      const expected=origin+route+'#'+target;
      if(denied){
        const fallback=group.getByRole('textbox',{name:'رابط القسم للنسخ اليدوي'});
        await expect(fallback).toHaveValue(expected);
        await expect(group.getByText('تم نسخ رابط القسم.')).toHaveCount(0);
        return await fallback.inputValue();
      }
      await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(expected);
      return await page.evaluate(()=>navigator.clipboard.readText());
    }
    const index=page.locator('#reader-example-index').locator('..');
    await expect(index).toHaveAttribute('open','');
    await expect(button).toHaveAccessibleDescription(/فهرس أمثلة الدرس المفتوح/);
    const indexLink=await copy('reader-example-index-open');
    await expect(page).toHaveURL(source);
    expect(await page.evaluate(name=>localStorage.getItem(name),bookmarkKey)).toBe(bookmark);
    const reading=page.getByRole('region',{name:'موضع الرجوع في هذا الدرس'});
    await reading.locator('summary').press('Enter');
    await expect(reading.locator('option[value="reader-example-index-open"]')).toHaveCount(0);

    // A recipient without scripts sees the actual expanded index, not a private marker.
    const recipient=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const other=await recipient.newPage();
      await other.goto(indexLink);
      await expect(other.locator('#reader-example-index-open')).toBeFocused();
      await expect(other.locator('#reader-example-index').locator('..')).toHaveAttribute('open','');
      await expect(other.locator('#reader-example-index-link-'+section)).toBeVisible();
      expect(await other.evaluate(name=>localStorage.getItem(name),bookmarkKey)).toBeNull();
      await page.locator('#reader-example-index-link-'+section).press('Enter');
      await expect(page.locator('#'+section)).toBeFocused();
      await expect(picker).toHaveValue(section);
      await page.locator('#'+section).locator('..').getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+section)).toBeFocused();
      await expect(button).toHaveAccessibleDescription(/من قرار المتطلبات إلى اختبار تقدر تراجعه/);
      const exampleLink=await copy(section);
      await expect(page).toHaveURL(/#reader-example-index-link-srs-trace-evidence-title$/);
      const otherExample=await recipient.newPage();
      await otherExample.goto(exampleLink);
      await expect(otherExample.locator('#'+section)).toBeFocused();
      await expect(otherExample.locator('#reader-example-index').locator('..')).not.toHaveAttribute('open','');
      await page.evaluate(()=>{location.hash='reader-example-index-link-unpublished-section';});
      await expect(picker).toHaveValue('');
      await expect(button).toHaveCount(0);
      await page.evaluate(()=>{location.hash='reader-example-index';});
      await expect(picker).toHaveValue('reader-example-index-open');
      await copy('reader-example-index-open');
      expect(await page.evaluate(name=>localStorage.getItem(name),bookmarkKey)).toBe(bookmark);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await recipient.close();}
  });
}

for (const firstResult of ['resolve', 'reject'] as const) {
  test('reader serializes public link requests across lesson and replaced section controls ('+firstResult+')', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      const pending: { url: string; finish: (result: string) => void }[] = [];
      Reflect.set(window, 'readerShareWrites', pending);
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        writeText: (url: string) => new Promise<void>((resolve, reject) => {
          pending.push({url, finish: result => {
            if (result === 'resolve') {
              Reflect.set(window, 'readerShareValue', url);
              resolve();
            } else reject(new DOMException('Denied', 'NotAllowedError'));
          }});
        }),
      } });
    });
    await page.goto(route+'?learner=synthetic-private-marker#'+section);
    const tools=page.getByLabel('أدوات قراءة الموضوع');
    const group=tools.getByRole('group',{name:'مشاركة قسم من الدرس'});
    const picker=group.getByRole('combobox');
    const part=group.getByRole('button',{name:'نسخ رابط القسم',exact:true});
    const lesson=tools.getByRole('button',{name:'نسخ رابط الدرس',exact:true});
    const origin=new URL(page.url()).origin;
    const old=origin+route+'#'+section;
    const next=origin+route+'#reader-outputs';
    const lessonUrl=origin+route;
    const writes=()=>page.evaluate(()=>Reflect.get(window,'readerShareWrites').map((r:{url:string})=>r.url));
    const settle=(index:number,result:string)=>page.evaluate(({index,result})=>Reflect.get(window,'readerShareWrites')[index].finish(result),{index,result});

    await part.press('Enter');
    await expect.poll(writes).toEqual([old]);
    await expect(part).toHaveAttribute('aria-disabled','true');
    await expect(lesson).toHaveAttribute('aria-disabled','true');
    await lesson.focus();
    await page.keyboard.press('Enter');
    expect(await writes()).toEqual([old]);
    await picker.selectOption('reader-outputs');
    await expect(part).toHaveAccessibleDescription(/المخرجات المطلوبة/);
    await expect(part).toHaveAttribute('aria-disabled','true');
    await expect(group.getByRole('status')).toContainText('انتظر انتهاءها ثم اضغط النسخ من جديد');
    await part.focus();
    await page.keyboard.press('Enter');
    expect(await writes()).toEqual([old]);
    await settle(0,firstResult);
    await expect(part).toBeEnabled();
    await expect(lesson).toBeEnabled();
    await expect(part).toBeFocused();
    await expect(group.getByRole('status')).toBeEmpty();
    await expect(group.getByRole('textbox')).toHaveCount(0);
    expect(await writes()).toEqual([old]);

    // Now start the lesson link, then try the section in the opposite direction.
    await lesson.press('Enter');
    await expect.poll(writes).toEqual([old,lessonUrl]);
    await expect(part).toHaveAttribute('aria-disabled','true');
    await part.focus();
    await page.keyboard.press('Enter');
    expect(await writes()).toEqual([old,lessonUrl]);
    await settle(1,'resolve');
    await expect(part).toBeEnabled();
    await expect(part).toBeFocused();
    expect(await writes()).toEqual([old,lessonUrl]);
    expect(await page.evaluate(()=>Reflect.get(window,'readerShareValue'))).toBe(lessonUrl);
    await page.keyboard.press('Enter');
    await expect.poll(writes).toEqual([old,lessonUrl,next]);
    await settle(2,'resolve');
    await expect(group.getByRole('status')).toHaveText('تم نسخ رابط القسم.');
    expect(await page.evaluate(()=>Reflect.get(window,'readerShareValue'))).toBe(next);
    await expect(part).toBeFocused();
    await expect(page).toHaveURL(route+'?learner=synthetic-private-marker#'+section);
    expect(await page.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
