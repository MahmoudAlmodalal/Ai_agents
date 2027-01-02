import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';

const checklist = (page: Page) => page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
const storageKey = 'application-checklists-v1';

test('shows checklist progress and lets a learner retry saving without leaving the lesson', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(key => {
    const original = Storage.prototype.setItem;
    const state = window as Window & { checklistWritesBlocked?: boolean };
    state.checklistWritesBlocked = true;
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key && state.checklistWritesBlocked) throw new Error('Storage quota');
      return original.call(this, name, value);
    };
  }, storageKey);
  await page.goto('/learn/project-idea-mvp');
  const group = checklist(page);
  const choices = group.getByRole('checkbox');
  const progress = group.getByText(/^البنود المحدّدة:/);
  const total = (await choices.count()).toLocaleString('ar-PS');
  await expect(progress).toHaveText(`البنود المحدّدة: ٠ من ${total}`);
  await choices.first().check();
  await choices.nth(1).check();
  await expect(progress).toHaveText(`البنود المحدّدة: ٢ من ${total}`);
  const exportLink = group.getByRole('link', { name: 'نزّل اختيارات الجلسة' });
  expect((await exportLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [download] = await Promise.all([page.waitForEvent('download'), exportLink.press('Enter')]);
  expect(download.suggestedFilename()).toBe('project-idea-mvp-checklist.txt');
  const body = readFileSync((await download.path())!, 'utf8');
  expect(body).toContain('ولا تثبت إنجاز التمرين');
  expect(body).toContain('تغييرات محلية لم يُؤكّد حفظها:');
  expect(body).toContain('تحديد لم يُؤكّد حفظه: ' + await choices.first().evaluate(el => el.closest('label')!.innerText.trim()));
  expect(body).toContain(await choices.first().evaluate(el => el.closest('label')!.innerText.trim()));
  expect(body).toContain(await choices.nth(1).evaluate(el => el.closest('label')!.innerText.trim()));
  expect(body).not.toContain(await choices.nth(2).evaluate(el => el.closest('label')!.innerText.trim()));
  await expect(choices.first()).toBeChecked();
  await expect(group.getByRole('status')).toContainText('تعذر حفظ الاختيارات');
  const retry = group.getByRole('button', { name: 'إعادة محاولة الحفظ' });
  await retry.focus();
  await page.keyboard.press('Enter');
  await expect(retry).toBeFocused();
  await expect(group.getByRole('status')).toContainText('تعذر حفظ الاختيارات');
  await page.evaluate(() => {
    (window as Window & { checklistWritesBlocked?: boolean }).checklistWritesBlocked = false;
  });
  await page.keyboard.press('Enter');
  await expect(retry).toHaveCount(0);
  await expect(exportLink).toHaveCount(0);
  await expect(progress).toBeFocused();
  await expect(group.getByRole('status')).toHaveCount(0);
  const persisted = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!)['project-idea-mvp'], storageKey);
  expect(persisted).toHaveLength(2);
  await expect(choices.first()).toBeChecked();
  await expect(choices.nth(1)).toBeChecked();
});

test('can retry reading and restore saved choices without reloading', async ({ page }) => {
  await page.goto('/learn/project-idea-mvp');
  await checklist(page).getByRole('checkbox').first().check();
  await page.addInitScript(key => {
    const original = Storage.prototype.getItem;
    const state = window as Window & { checklistReadsBlocked?: boolean };
    state.checklistReadsBlocked = true;
    Storage.prototype.getItem = function (name: string) {
      if (name === key && state.checklistReadsBlocked) throw new Error('Storage read blocked');
      return original.call(this, name);
    };
  }, storageKey);
  await page.reload();
  const group = checklist(page);
  const retry = group.getByRole('button', { name: 'إعادة محاولة القراءة' });
  await expect(retry).toBeVisible();
  await group.getByRole('checkbox').nth(1).check();
  await page.evaluate(() => {
    (window as Window & { checklistReadsBlocked?: boolean }).checklistReadsBlocked = false;
  });
  await retry.click();
  await expect(group.getByRole('status')).toHaveCount(0);
  await expect(group.getByRole('checkbox').first()).toBeChecked();
  await expect(group.getByRole('checkbox').nth(1)).toBeChecked();
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!)['project-idea-mvp'].length, storageKey)).toBe(2);
});

test('keeps checklist criteria readable without JavaScript without claiming progress', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/learn/project-idea-mvp');
    const group = checklist(page);
    await expect(group.getByText('يمكنك قراءة البنود، لكن تحديدها وحفظها يحتاج إلى تفعيل JavaScript.')).toBeVisible();
    await expect(group.getByText(/^البنود المحدّدة:/)).toBeHidden();
    await expect(group.getByRole('button', { name: 'روح لأول بند مش محدّد' })).toHaveCount(0);
    await expect(group.getByRole('checkbox').first()).toBeDisabled();
  } finally {
    await context.close();
  }
});

test('checks and clearing persist across both readers, reload, browser back and an actual other topic', async ({ page }) => {
  await page.goto('/learn/project-idea-mvp');
  await expect(checklist(page).getByRole('checkbox').first()).toBeVisible();
  await checklist(page).getByRole('checkbox').first().check();
  await checklist(page).getByRole('checkbox').nth(2).check();
  await page.reload();
  await expect(checklist(page).getByRole('checkbox').first()).toBeChecked();
  await expect(checklist(page).getByRole('checkbox').nth(2)).toBeChecked();
  await expect(checklist(page).getByRole('checkbox').nth(1)).not.toBeChecked();

  // This canonical topic has authored criteria; failure to find one must fail.
  await page.goto('/learn/discovery-grill-me');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(checklist(page).getByRole('checkbox').first()).toBeVisible();
  await expect(checklist(page).getByRole('checkbox').first()).not.toBeChecked();
  await checklist(page).getByRole('checkbox').nth(1).check();
  await page.goBack();
  await expect(checklist(page).getByRole('checkbox').first()).toBeChecked();
  await expect(checklist(page).getByRole('checkbox').nth(2)).toBeChecked();

  await page.goto('/');
  await page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة' }).click();
  const modal = page.getByRole('dialog');
  const previewChecklist = modal.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
  await expect(previewChecklist.getByRole('checkbox').first()).toBeChecked();
  await expect(previewChecklist.getByRole('checkbox').nth(2)).toBeChecked();
  await previewChecklist.getByRole('checkbox').first().uncheck();
  await modal.getByRole('button', { name: /إغلاق/ }).click();

  await page.goto('/learn/project-idea-mvp');
  await expect(checklist(page).getByRole('checkbox').first()).not.toBeChecked();
  await expect(checklist(page).getByRole('checkbox').nth(2)).toBeChecked();
  await page.goto('/learn/discovery-grill-me');
  await expect(checklist(page).getByRole('checkbox').first()).not.toBeChecked();
  await expect(checklist(page).getByRole('checkbox').nth(1)).toBeChecked();
});

for (const method of ['getItem', 'setItem'] as const) {
  test(`${method} failure keeps multiple choices usable and retries safely when storage recovers`, async ({ page }) => {
    await page.addInitScript(({ method, storageKey }) => {
      const originalGetItem = Storage.prototype.getItem;
      const originalSetItem = Storage.prototype.setItem;
      (window as Window & { checklistStorageBlocked?: boolean }).checklistStorageBlocked = true;
      if (method === 'getItem') {
        Storage.prototype.getItem = function (key: string) {
          if (key === storageKey && (window as Window & { checklistStorageBlocked?: boolean }).checklistStorageBlocked) throw new Error('Storage read blocked');
          return originalGetItem.call(this, key);
        };
      } else {
        Storage.prototype.setItem = function (key: string, value: string) {
          if (key === storageKey && (window as Window & { checklistStorageBlocked?: boolean }).checklistStorageBlocked) throw new Error('Storage quota');
          return originalSetItem.call(this, key, value);
        };
      }
    }, { method, storageKey });
    await page.goto('/learn/project-idea-mvp');
    await checklist(page).getByRole('checkbox').first().check();
    await checklist(page).getByRole('checkbox').nth(1).check();
    await expect(checklist(page).getByRole('checkbox').first()).toBeChecked();
    await expect(checklist(page).getByRole('checkbox').nth(1)).toBeChecked();
    await checklist(page).getByRole('checkbox').first().uncheck();
    await expect(checklist(page).getByRole('checkbox').nth(1)).toBeChecked();
    await expect(checklist(page).getByRole('status')).toContainText('قد تفقدها عند إعادة تحميل الصفحة');
    await page.evaluate(() => {
      (window as Window & { checklistStorageBlocked?: boolean }).checklistStorageBlocked = false;
      window.dispatchEvent(new Event('focus'));
    });
    const retry = checklist(page).getByRole('button', { name: 'إعادة محاولة الحفظ' });
    await expect(retry).toBeVisible();
    expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBeNull();
    await retry.press('Enter');
    await expect(checklist(page).getByRole('status')).toHaveCount(0);
    await expect(checklist(page).getByRole('checkbox').first()).not.toBeChecked();
    await expect(checklist(page).getByRole('checkbox').nth(1)).toBeChecked();
    await expect.poll(() => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!)['project-idea-mvp'].length, storageKey)).toBe(1);
  });
}

test('malformed storage stays intact while selections and navigation remain available', async ({ page }) => {
  const malformed = '{"project-idea-mvp":[true]}';
  await page.addInitScript(({ storageKey, malformed }) => {
    localStorage.setItem(storageKey, malformed);
    localStorage.setItem('checklist_topic-01_0', 'true');
  }, { storageKey, malformed });
  await page.goto('/learn/project-idea-mvp');
  await expect(checklist(page).getByRole('checkbox').first()).not.toBeChecked();
  await checklist(page).getByRole('checkbox').first().check();
  await checklist(page).getByRole('checkbox').nth(1).check();
  await expect(checklist(page).getByRole('checkbox').first()).toBeChecked();
  await expect(checklist(page).getByRole('checkbox').nth(1)).toBeChecked();
  await expect(checklist(page).getByRole('status')).toContainText('تُركت دون تغيير');
  expect(await page.evaluate((key) => localStorage.getItem(key), storageKey)).toBe(malformed);
  expect(await page.evaluate(() => localStorage.getItem('checklist_topic-01_0'))).toBe('true');
  await expect(page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ })).toBeEnabled();
});

test('mislabeled old route reaches User Flow and leaves unrelated historical checklist untouched', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('checklist_topic-03_0', 'true'); });
  await page.goto('/learn/requirements-prd');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('User Flow');
  await expect(page.getByRole('complementary').getByRole('checkbox').first()).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('checklist_topic-03_0'))).toBe('true');
});

test('print keeps selected and blank checklist marks but not the controls', async ({ page }, testInfo) => {
  await page.goto('/learn/project-idea-mvp');
  const group = checklist(page);
  const choices = group.getByRole('checkbox');
  await choices.first().check();
  await expect(choices.nth(1)).not.toBeChecked();
  const marks = group.locator('.print-checklist-mark');
  await expect(marks.first()).toBeHidden();

  await page.emulateMedia({ media: 'print' });
  const inputs = group.locator('input[type="checkbox"]');
  await expect(inputs.first()).toBeHidden();
  await expect(marks.first()).toBeVisible();
  await expect(marks.nth(1)).toBeVisible();
  const markContent = (index: number) => marks.nth(index).evaluate(el => getComputedStyle(el, '::after').content);
  expect(await markContent(0)).toBe('""');
  expect(await markContent(1)).toBe('none');
  await expect(group.locator('label').first()).toContainText(/\S+/);
  const rubricControl = page.locator('.learning-activities select').first();
  await expect(rubricControl).toBeAttached();
  await expect(rubricControl).toBeHidden();
  await expect(page.locator('.learning-activities label[for*="-rating-"]').first()).toBeHidden();
  expect(await page.locator('.learning-activities fieldset').first().evaluate(el => getComputedStyle(el).breakInside)).toBe('avoid');
  await expect(page.getByRole('button', { name: 'طباعة كملف PDF' })).toHaveCount(0);
  const code = page.locator('.code-container').filter({ hasText: 'BorrowHub — PROJECT_CONTEXT.md' }).first();
  await expect(code).toBeVisible();
  const pagination = await code.evaluate(el => {
    const pre = el.querySelector('pre')!;
    const label = el.querySelector('.code-header')!;
    return [getComputedStyle(el).overflow, getComputedStyle(label).breakAfter, getComputedStyle(pre).overflow, getComputedStyle(pre).breakInside];
  });
  expect(pagination).toEqual(['visible', 'avoid', 'visible', 'auto']);
  const pdf = await page.pdf({
    path: testInfo.outputPath('checklist-a4.pdf'),
    preferCSSPageSize: true,
    printBackground: false,
  });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');

  await page.emulateMedia({ media: 'screen' });
  await expect(choices.first()).toBeChecked();
  await expect(choices.nth(1)).not.toBeChecked();
  await expect(marks.first()).toBeHidden();
});

test('another tab updates saved checks without silently publishing pending edits', async ({ page, context }) => {
  const route = '/learn/project-idea-mvp';
  await page.addInitScript(key => {
    const original = Storage.prototype.setItem;
    const state = window as Window & { checklistWritesBlocked?: boolean };
    state.checklistWritesBlocked = true;
    Storage.prototype.setItem = function (name: string, value: string) {
      if (name === key && state.checklistWritesBlocked) throw new Error('Storage quota');
      return original.call(this, name, value);
    };
  }, storageKey);
  await page.goto(route);
  const first = checklist(page);
  const localItems = first.getByRole('checkbox');
  await localItems.first().check();
  await expect(first.getByRole('status')).toContainText('تعذر حفظ الاختيارات');
  await page.evaluate(() => { (window as Window & { checklistWritesBlocked?: boolean }).checklistWritesBlocked = false; });

  const other = await context.newPage();
  await other.goto(route);
  const remoteItems = checklist(other).getByRole('checkbox');
  await remoteItems.nth(1).check();
  await expect(localItems.nth(1)).toBeChecked();
  await expect(localItems.first()).toBeChecked();
  await expect(remoteItems.first()).not.toBeChecked();
  const stored = () => other.evaluate(key => JSON.parse(localStorage.getItem(key)!)['project-idea-mvp'], storageKey);
  expect(await stored()).toHaveLength(1);

  await first.getByRole('button', { name: 'إعادة محاولة الحفظ' }).press('Enter');
  await expect(first.getByRole('status')).toHaveCount(0);
  await expect(remoteItems.first()).toBeChecked();
  expect(await stored()).toHaveLength(2);
  await other.close();
});

test('selecting every checklist item prompts for evidence without recording a rubric judgment', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const path = '/learn/project-idea-mvp#reader-checklist';
  await page.goto(path);
  const group = checklist(page);
  await expect(group).toHaveAccessibleDescription(/علامة الاختيار تذكير إلك، مش دليل/);
  const detail = group.getByText('حدّدت كل البنود.', { exact: true });
  const boxes = group.getByRole('checkbox');
  await expect(boxes.first()).toBeEnabled();
  await expect(detail).toHaveCount(0);
  const before = await page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'));
  const total = await boxes.count();
  for (let i = 0; i < total; i++) {
    await boxes.nth(i).focus();
    await page.keyboard.press('Space');
    await expect(boxes.nth(i)).toBeChecked();
  }
  await expect(detail).toBeVisible();
  await expect(boxes.last()).toBeFocused();
  await expect(detail.locator('..')).toContainText('اربطه بملف أو نتيجة شفتها فعلاً');
  const evidence = group.getByRole('link', { name: 'افتح معايير مراجعة دليلك' });
  await expect(evidence).toHaveAccessibleDescription(/ما بيسجّل حكمًا وما بيغيّر علاماتك/);
  expect((await evidence.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Tab');
  await expect(evidence).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-rubric');
  await expect(page.locator('#reader-rubric')).toBeFocused();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
  await page.goBack();
  await expect(page).toHaveURL(path);
  for (const box of await boxes.all()) await expect(box).toBeChecked();
  await page.reload();
  await expect(detail).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(detail).toBeHidden();
  await expect(evidence).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await boxes.last().uncheck();
  await expect(detail).toHaveCount(0);
  await expect(evidence).toHaveCount(0);
  await expect(boxes.first()).toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the checklist jumps to the first unchecked item without selecting or saving anything', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/project-idea-mvp#reader-checklist');
  const group = checklist(page);
  const options = group.getByRole('checkbox');
  const jump = group.getByRole('button', { name: 'روح لأول بند مش محدّد' });
  const readSaved = () => page.evaluate(key => localStorage.getItem(key), storageKey);
  await expect(jump).toBeEnabled();
  expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await jump.press('Enter');
  await expect(options.first()).toBeFocused();
  await expect(options.first()).not.toBeChecked();
  expect(await readSaved()).toBeNull();

  await options.first().check();
  await options.nth(2).check();
  const before = await readSaved();
  await jump.press('Enter');
  await expect(options.nth(1)).toBeFocused();
  await expect(options.nth(1)).toBeInViewport();
  await expect(options.nth(1)).not.toBeChecked();
  expect(await readSaved()).toBe(before);
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-checklist');
  for (const option of await options.all()) await option.check();
  await expect(jump).toBeDisabled();
  await jump.focus();
  const completed = await readSaved();
  await page.keyboard.press('Enter');
  await expect(jump).toBeFocused();
  expect(await readSaved()).toBe(completed);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  await expect(jump).toBeHidden();
});

test('when another tab removes the evidence shortcut, keyboard focus stays in the checklist', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const path = '/learn/project-idea-mvp#reader-checklist';
  await page.goto(path);
  const group = checklist(page);
  const localItems = group.getByRole('checkbox');
  const total = await localItems.count();
  expect(total).toBeGreaterThan(1);
  for (const choice of await localItems.all()) await choice.check();
  const shortcut = group.getByRole('link', { name: 'افتح معايير مراجعة دليلك', exact: true });
  const progress = group.getByText(/^البنود المحدّدة:/);
  const other = await context.newPage();
  try {
    await other.goto(path);
    const remote = checklist(other).getByRole('checkbox').first();
    await expect(remote).toBeChecked();
    await shortcut.focus();
    await expect(shortcut).toBeFocused();
    await remote.uncheck();
    await expect(shortcut).toHaveCount(0);
    await expect(progress).toHaveText(`البنود المحدّدة: ${(total - 1).toLocaleString('ar-PS')} من ${total.toLocaleString('ar-PS')}`);
    await expect(progress).toBeFocused();
    await expect(progress).toBeInViewport();
    const firstUnchecked = group.getByRole('button', { name: 'روح لأول بند مش محدّد' });
    await page.keyboard.press('Tab');
    await expect(firstUnchecked).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(localItems.first()).toBeFocused();
    await expect(localItems.first()).not.toBeChecked();

    // A further update must not steal focus from a control that remains usable.
    await remote.check();
    await expect(shortcut).toBeVisible();
    await expect(localItems.first()).toBeFocused();
    await remote.uncheck();
    await expect(shortcut).toHaveCount(0);
    await expect(localItems.first()).toBeFocused();
    await expect(page).toHaveURL(path);
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'))).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await other.close();
  }
});

test('a failed removal of the last mark can be downloaded as a session change without claiming empty storage', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(key => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (name, value) {
      if (name === key && Reflect.get(window, 'blockChecklistWrite')) throw new Error('Synthetic quota failure');
      return original.call(this, name, value);
    };
  }, storageKey);
  await page.goto('/learn/project-idea-mvp#reader-checklist');
  const group = checklist(page);
  const boxes = group.getByRole('checkbox');
  const first = boxes.first();
  const item = await first.evaluate(el => el.closest('label')!.innerText.trim());
  const second = await boxes.nth(1).evaluate(el => el.closest('label')!.innerText.trim());
  await first.check();
  const saved = () => page.evaluate(key => localStorage.getItem(key), storageKey);
  const before = await saved();
  expect(JSON.parse(before!)['project-idea-mvp']).toEqual([item.normalize('NFC')]);
  await page.evaluate(() => Reflect.set(window, 'blockChecklistWrite', true));
  await first.uncheck();
  await expect(group.getByRole('status')).toContainText('تعذر حفظ الاختيارات');
  expect(await saved()).toBe(before);
  await expect(first).not.toBeChecked();
  const exportLink = group.getByRole('link', { name: 'نزّل اختيارات الجلسة' });
  await expect(exportLink).toBeVisible({ timeout: 1500 });
  expect((await exportLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [download] = await Promise.all([page.waitForEvent('download'), exportLink.press('Enter')]);
  const body = readFileSync((await download.path())!, 'utf8');
  expect(body).toContain('لا توجد بنود محدّدة في الجلسة الحالية');
  expect(body).toContain('إلغاء تحديد لم يُؤكّد حفظه: ' + item);
  expect(body).not.toContain(second);
  expect(body).toContain('لا تؤكّد حالة التخزين');
  expect(await saved()).toBe(before);
  await exportLink.focus();
  await page.emulateMedia({ media: 'print' });
  await expect(exportLink).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(exportLink).toBeVisible();
  await page.evaluate(() => Reflect.set(window, 'blockChecklistWrite', false));
  await group.getByRole('button', { name: 'إعادة محاولة الحفظ' }).press('Enter');
  await expect(exportLink).toHaveCount(0);
  await expect(group.getByText(/^البنود المحدّدة:/)).toBeFocused();
  expect(JSON.parse((await saved())!)['project-idea-mvp']).toEqual([]);
  await page.reload();
  await expect(first).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('recovery of a temporary read error restores focus from the vanishing session download', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(key => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      if (name === key && Reflect.get(window, 'blockChecklistRead')) throw new Error('Synthetic read failure');
      return original.call(this, name);
    };
  }, storageKey);
  await page.goto('/learn/project-idea-mvp#reader-checklist');
  const group = checklist(page);
  const first = group.getByRole('checkbox').first();
  await first.check();
  const before = await page.evaluate(key => localStorage.getItem(key), storageKey);
  await page.evaluate(() => {
    Reflect.set(window, 'blockChecklistRead', true);
    window.dispatchEvent(new Event('focus'));
  });
  const exportLink = group.getByRole('link', { name: 'نزّل اختيارات الجلسة' });
  await expect(exportLink).toBeVisible();
  await exportLink.focus();
  await expect(exportLink).toBeFocused();
  await page.evaluate(() => {
    Reflect.set(window, 'blockChecklistRead', false);
    window.dispatchEvent(new Event('focus'));
  });
  await expect(exportLink).toHaveCount(0);
  await expect(group.getByText(/^البنود المحدّدة:/)).toBeFocused({ timeout: 1500 });
  await expect(first).toBeChecked();
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(before);
  await page.keyboard.press('Tab');
  await expect(group.getByRole('button', { name: 'روح لأول بند مش محدّد' })).toBeFocused();
});

test('recovered checklist focus stays visible below sticky controls with enlarged mobile text', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  const path = '/learn/project-idea-mvp#reader-checklist';
  await page.goto(path);
  await page.evaluate(() => document.documentElement.style.fontSize = '32px');
  const group = checklist(page);
  const local = group.getByRole('checkbox');
  for (const choice of await local.all()) await choice.check();
  const shortcut = group.getByRole('link', { name: 'افتح معايير مراجعة دليلك', exact: true });
  const progress = group.getByText(/^البنود المحدّدة:/);
  const other = await context.newPage();
  try {
    await other.goto(path);
    const remote = checklist(other).getByRole('checkbox').first();
    await expect(remote).toBeChecked();
    await shortcut.focus();
    await expect(shortcut).toBeFocused();
    await remote.uncheck();
    await expect(shortcut).toHaveCount(0);
    await expect(progress).toBeFocused();
    await expect(progress).toBeInViewport({ ratio: 1, timeout: 1500 });
    await expect.poll(() => progress.evaluate(el => {
      const r = el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
    }), { timeout: 1500 }).toBe(true);
    const before = await page.evaluate(key => localStorage.getItem(key), storageKey);
    await page.keyboard.press('Tab');
    await expect(group.getByRole('button', { name: 'روح لأول بند مش محدّد' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(local.first()).toBeFocused();
    await expect(local.first()).not.toBeChecked();
    await expect(local.first()).toBeInViewport({ ratio: 1 });
    await expect.poll(() => local.first().evaluate(el => {
      const r = el.getBoundingClientRect();
      return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === el;
    })).toBe(true);
    expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(before);
    await expect(page).toHaveURL(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await other.close();
  }
});

test('saving retry preserves visible keyboard focus and exact choices with enlarged mobile text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  await page.addInitScript(key => {
    const original = Storage.prototype.setItem;
    Reflect.set(window, 'blockChecklistWrite', true);
    Storage.prototype.setItem = function (name, value) {
      if (name === key && Reflect.get(window, 'blockChecklistWrite')) throw new Error('Synthetic quota failure');
      return original.call(this, name, value);
    };
  }, storageKey);
  await page.goto('/learn/project-idea-mvp#reader-checklist');
  await page.evaluate(() => document.documentElement.style.fontSize = '32px');
  const group = checklist(page);
  const first = group.getByRole('checkbox').first();
  const second = group.getByRole('checkbox').nth(1);
  const progress = group.getByText(/^البنود المحدّدة:/);
  const retry = group.getByRole('button', { name: 'إعادة محاولة الحفظ' });
  const saved = () => page.evaluate(key => localStorage.getItem(key), storageKey);
  await first.check();
  await second.check();
  await retry.press('Enter');
  await expect(retry).toBeFocused();
  await expect(group.getByRole('status')).toContainText('تعذر حفظ الاختيارات');
  expect(await saved()).toBeNull();
  await page.evaluate(() => Reflect.set(window, 'blockChecklistWrite', false));
  await page.keyboard.press('Enter');
  await expect(retry).toHaveCount(0);
  await expect(group.getByRole('link', { name: 'نزّل اختيارات الجلسة' })).toHaveCount(0);
  await expect(progress).toBeFocused();
  await expect(progress).toBeInViewport({ ratio: 1, timeout: 1500 });
  await expect.poll(() => progress.evaluate(el => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  }), { timeout: 1500 }).toBe(true);
  const stored = JSON.parse((await saved())!)['project-idea-mvp'];
  const expected = await Promise.all([first, second].map(item => item.evaluate(el => el.closest('label')!.innerText.trim().normalize('NFC'))));
  expect(stored).toEqual(expect.arrayContaining(expected));
  expect(stored).toHaveLength(2);
  await expect(first).toBeChecked();
  await expect(second).toBeChecked();
  await expect(group.getByRole('checkbox').nth(2)).not.toBeChecked();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
