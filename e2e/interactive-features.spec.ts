import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';
import { applicationChecklistItemKey } from '../src/lib/applicationChecklist';

test.describe('Interactive Mini-Example & Learner Progress Bar', () => {
  test('HomePage displays interactive mini-example and allows step navigation', async ({ page }) => {
    await page.goto('/');

    const heading = page.getByRole('heading', { name: 'جرّب رحلة مبسطة من فكرة إلى واجهة وكود' });
    await expect(heading).toBeVisible();

    const tablist = page.getByRole('tablist', { name: 'خطوات تحويل الفكرة إلى مشروع' });
    await expect(tablist).toBeVisible();

    const prdPanel = page.locator('#step-panel-1');
    await expect(prdPanel).toBeVisible();
    await expect(prdPanel).toContainText('مخرج وثيقة المواصفات');

    const step2Tab = page.getByRole('tab', { name: /2\. شاشة التصميم/ });
    await step2Tab.click();

    const uiPanel = page.locator('#step-panel-2');
    await expect(uiPanel).toBeVisible();
    await expect(uiPanel).toContainText('محاكاة لشاشة المهام');

    await expect(uiPanel).toContainText('تم إنجاز 2 من أصل 3 مهام');
    const thirdTask = uiPanel.getByText('إضافة تصفية المهام وتأثيرات الإنجاز الحركية');
    await thirdTask.click();
    await expect(uiPanel).toContainText('تم إنجاز 3 من أصل 3 مهام');

    const step3Tab = page.getByRole('tab', { name: /3\. مثال كود React/ });
    await step3Tab.click();

    const codePanel = page.locator('#step-panel-3');
    await expect(codePanel).toBeVisible();
    await expect(codePanel).toContainText('useTasks.ts');
  });

  test('HomePage reports checklist choices, not lesson completion, and keeps them after reload', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', error => errors.push(error));
    await page.goto('/');

    await expect(page.getByText(/قوائم محدّدة بالكامل: 0 من 6 في المرحلة التأسيسية/)).toBeVisible();

    const progressbar = page.getByRole('region', { name: 'ملخص اختيارات قوائم التحقق' }).getByRole('progressbar');
    await expect(progressbar).toBeVisible();
    await expect(progressbar).toHaveAttribute('aria-valuenow', '0');

    const privacyNotice = page.getByText(/هذه اختياراتك في هذا المتصفح، مش دليل على إكمال الدرس أو نجاح مشروعك/);
    await expect(privacyNotice).toBeVisible();

    // Complete all checklist items for Topic 01 via the quick preview modal and verify live update
    await page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة' }).click();
    const modal = page.getByRole('dialog');
    const checkboxes = modal.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox');
    await expect(checkboxes.first()).toBeVisible();
    const count = await checkboxes.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await checkboxes.nth(i).check();
    }
    await page.keyboard.press('Escape');
    await expect(modal).toHaveCount(0);

    await expect(page.getByText(/قوائم محدّدة بالكامل: 1 من 6 في المرحلة التأسيسية/)).toBeVisible();
    await expect(progressbar).toHaveAttribute('aria-valuetext', '5 من 34 بندًا مختارًا');
    await page.reload();
    await expect(page.getByText(/قوائم محدّدة بالكامل: 1 من 6 في المرحلة التأسيسية/)).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('StartPage (/start) displays the interactive mini-example under header', async ({ page }) => {
    await page.goto('/start');

    const heading = page.getByRole('heading', { name: 'جرّب رحلة مبسطة من فكرة إلى واجهة وكود' });
    await expect(heading).toBeVisible();

    const step1Tab = page.getByRole('tab', { name: /1\. الفكرة ووثيقة الـ PRD/ });
    await expect(step1Tab).toBeVisible();
  });
});

test('home checklist summary does not report a false zero when storage cannot be read', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.set(window, 'checklistReadsDenied', true);
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (key: string) {
      if (key === 'application-checklists-v1' && Reflect.get(window, 'checklistReadsDenied')) {
        throw new DOMException('Storage denied', 'SecurityError');
      }
      return original.call(this, key);
    };
  });
  await page.goto('/');
  const summary = page.getByRole('region', { name: 'ملخص اختيارات قوائم التحقق' });
  await expect(summary.getByRole('status')).toContainText('هذا لا يعني أنها فارغة');
  await expect(summary.getByRole('progressbar')).toHaveCount(0);
  await expect(summary.getByText(/0 من/)).toHaveCount(0);
  await page.evaluate(() => Reflect.set(window, 'checklistReadsDenied', false));
  await summary.getByRole('button', { name: 'أعد قراءة الاختيارات' }).press('Enter');
  await expect(summary.getByRole('status')).toContainText('قوائم محدّدة بالكامل: 0 من 6');
  await expect(summary.getByRole('status')).toBeFocused();
  await expect(summary.getByRole('progressbar')).toHaveAttribute('aria-valuetext', '0 من 34 بندًا مختارًا');
});

test('home checklist summary does not claim session-only changes were saved', async ({ page }) => {
  await page.addInitScript(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === 'application-checklists-v1') throw new DOMException('Storage write denied', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.goto('/');
  const summary = page.getByRole('region', { name: 'ملخص اختيارات قوائم التحقق' });
  await expect(summary.getByRole('status')).toContainText('قوائم محدّدة بالكامل: 0 من 6');
  await page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox').first().check();
  await dialog.getByRole('button', { name: 'إغلاق', exact: true }).press('Enter');
  await expect(summary.getByRole('status')).toContainText('ما تأكّد حفظها');
  await expect(summary.getByRole('progressbar')).toHaveCount(0);
});

for (const { width, orientation, next } of [
  { width: 360, orientation: 'vertical', next: 'ArrowDown' },
  { width: 1280, orientation: 'horizontal', next: 'ArrowLeft' },
]) {
  test(`workflow tabs use manual keyboard selection at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/start');
    const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
    const tabs = demo.getByRole('tablist');
    await expect(tabs).toHaveAttribute('aria-orientation', orientation);
    const first = tabs.getByRole('tab', { name: /1\. الفكرة/ });
    const second = tabs.getByRole('tab', { name: /2\. شاشة التصميم/ });
    const third = tabs.getByRole('tab', { name: /3\. مثال كود React/ });
    await expect(first).toBeEnabled();
    await expect(tabs.locator('[tabindex="0"]')).toHaveCount(1);
    await expect(tabs).toHaveAccessibleDescription(orientation === 'horizontal'
      ? /سهم لليسار ينقلك للخطوة التالية.*الأسهم ما بتفتح الخطوة/
      : /سهم لتحت ينقلك للخطوة التالية.*الأسهم ما بتفتح الخطوة/);
    await expect(tabs).toHaveAccessibleDescription(/Enter أو المسافة/);
    await first.press(next);
    await expect(second).toBeFocused();
    await expect(first).toHaveAttribute('aria-selected', 'true');
    await expect(second).toHaveAttribute('aria-selected', 'false');
    await second.press('Enter');
    await expect(second).toHaveAttribute('aria-selected', 'true');

    const otherWidth = width === 360 ? 1280 : 360;
    await page.setViewportSize({ width: otherWidth, height: 844 });
    await expect(tabs).toHaveAttribute('aria-orientation', orientation === 'horizontal' ? 'vertical' : 'horizontal');
    await expect(tabs).toHaveAccessibleDescription(orientation === 'horizontal' ? /سهم لتحت/ : /سهم لليسار/);
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await second.press(orientation === 'horizontal' ? 'ArrowDown' : 'ArrowLeft');
    await expect(third).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await third.press(orientation === 'horizontal' ? 'ArrowUp' : 'ArrowRight');
    await expect(second).toBeFocused();
    await page.setViewportSize({ width, height: 844 });

    const preview = demo.getByRole('tabpanel');
    await expect(preview.getByRole('status')).toContainText('2 من أصل 3');
    await preview.getByRole('button', { name: /إضافة تصفية المهام/ }).press('Enter');
    await expect(preview.getByRole('status')).toContainText('3 من أصل 3');
    await second.press('End');
    await expect(third).toBeFocused();
    await third.press('Enter');
    await expect(demo.getByRole('tabpanel').locator('pre')).toContainText('does not persist tasks');
    await expect(demo.getByRole('tabpanel').locator('pre')).not.toContainText('localStorage');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.reload();
    await expect(second).toBeEnabled();
    await second.press('Enter');
    await expect(demo.getByRole('tabpanel').getByRole('status')).toContainText('2 من أصل 3');
    expect(await page.evaluate(() => localStorage.getItem('devfocus_tasks'))).toBeNull();
  });
}

test('workflow code can be selected from the fallback when the clipboard is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
    } });
  });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto('/start');
  const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
  await demo.getByRole('tab', { name: /3\. مثال كود React/ }).click();
  const code = demo.getByRole('tabpanel');
  await code.getByRole('button', { name: 'نسخ الكود', exact: true }).press('Enter');
  await expect(code.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  const manual = code.getByRole('textbox', { name: 'نص الكود للنسخ اليدوي' });
  await expect(manual).toHaveValue((await code.locator('pre code').textContent())!);
  await code.getByRole('button', { name: 'تحديد نص الكود' }).press('Enter');
  await expect(manual).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('workflow code copies the displayed example without changing the task demo', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
  await demo.getByRole('tab', { name: /3\. مثال كود React/ }).click();
  const panel = demo.getByRole('tabpanel');
  const expected = await panel.locator('pre code').textContent();
  await panel.getByRole('button', { name: 'نسخ الكود', exact: true }).click();
  await expect(panel.getByRole('status')).toHaveText('تم نسخ الكود.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
  await demo.getByRole('tab', { name: /2\. شاشة التصميم/ }).press('Enter');
  await expect(demo.getByRole('tabpanel').getByRole('status')).toContainText('2 من أصل 3');
});

test('the workflow keeps lessons and selectable code available without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 360, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    await page.locator('summary#workflow-reading-mode').press('Enter');
    const reading = page.getByRole('region', { name: 'اقرأ المثال من غير ما تشغّل المحاكاة' });
    const code = reading.locator('pre');
    await expect(reading).toBeVisible();
    await expect(code).toHaveAccessibleName('كود تبديل الحالة للنسخ اليدوي');
    await expect(code).toContainText('does not persist tasks');
    const sequence=reading.getByRole('list',{name:'رحلة المثال بالقراءة'});
    await expect(sequence.getByRole('listitem')).toHaveCount(3);
    await expect(sequence).toContainText('الحفظ متطلب للمنتج المقترح');
    await expect(reading.getByRole('heading',{name:'توقّعات مكتوبة للمقارنة، مش تشغيلًا'})).toBeVisible();
    await expect(reading).toContainText('العدد نفسه لا يثبت أن المهام نفسها مكتملة');
    await expect(reading).toContainText('سجّل التفاعل «لم يُنفّذ»');
    await expect(page.locator('[data-workflow-last-change]')).toHaveCount(0);
    await expect(reading.getByRole('link')).toHaveCount(4);
    const downloadLink = reading.getByRole('link', { name: /نزّل ملف المثال/ });
    const [file] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    expect(file.suggestedFilename()).toBe('useTasks.ts');
    expect(await readFile(await file.path(), 'utf8')).toBe(await code.textContent());
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await reading.getByRole('link', { name: 'اقرأ شرح حالة React' }).press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state');
  } finally {
    await context.close();
  }
});

test('the reading alternative starts closed after normal hydration', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', error => errors.push(error));
  await page.goto('/start');
  const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
  await expect(demo.getByRole('tab', { name: /1\. الفكرة/ })).toBeEnabled();
  await expect(demo.locator('summary#workflow-reading-mode')).toBeVisible();
  await expect(demo.getByRole('region', { name: 'اقرأ المثال من غير ما تشغّل المحاكاة' })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('the workflow resets only the temporary task examples and keeps the current tab and focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/start');
  const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
  const tab = demo.getByRole('tab', { name: /2\. شاشة التصميم/ });
  await tab.click();
  const panel = demo.getByRole('tabpanel');
  const reset = panel.getByRole('button', { name: 'أعد حالة المهام' });
  await expect(reset).toHaveAttribute('aria-disabled', 'true');
  const last=panel.locator('[data-workflow-last-change]');
  await expect(last).toContainText('لم تغيّر أي مهمة بعد');
  // Change two tasks with opposite starting states so the count stays the same.
  const first = panel.getByRole('button', { name: /إعداد هيكل المشروع/ });
  const third = panel.getByRole('button', { name: /إضافة تصفية المهام/ });
  await first.press('Enter');
  await expect(last).toContainText('إعداد هيكل المشروع');
  await expect(last).toContainText('مكتملة ← أصبحت غير مكتملة');
  await third.press('Enter');
  await expect(last).toContainText('إضافة تصفية المهام');
  await expect(last).toContainText('غير مكتملة ← أصبحت مكتملة');
  await expect(first).toHaveAttribute('aria-pressed','false');
  await expect(third).toHaveAttribute('aria-pressed','true');
  await expect(panel.getByRole('status')).toContainText('2 من أصل 3');
  await expect(reset).toHaveAttribute('aria-disabled', 'false');
  await reset.press('Enter');
  await expect(panel.getByRole('status')).toContainText('رجعت مهام المثال لحالة البداية');
  await expect(last).toContainText('أعدت حالات المهام الأصلية، وليس العداد وحده');
  await expect(first).toHaveAttribute('aria-pressed', 'true');
  await expect(third).toHaveAttribute('aria-pressed', 'false');
  await expect(reset).toBeFocused();
  await expect(reset).toHaveAttribute('aria-disabled', 'true');
  await expect(tab).toHaveAttribute('aria-selected', 'true');
  await third.press('Enter');
  await expect(third).toBeFocused();
  await expect(panel.getByRole('status')).toHaveText('تم إنجاز 3 من أصل 3 مهام');
  expect(await page.evaluate(() => localStorage.getItem('devfocus_tasks'))).toBeNull();
});

for (const mode of ['disabled', 'blocked files'] as const) {
  test(`home checklist summary stays truthful before local code runs (${mode})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL, javaScriptEnabled: mode !== 'disabled', viewport: { width: 320, height: 800 },
    });
    try {
      const page = await context.newPage();
      if (mode === 'blocked files') {
        await page.route('**/_next/**', route => route.request().resourceType() === 'script' ? route.abort() : route.continue());
      }
      await page.goto('/');
      const summary = page.getByRole('region', { name: 'ملخص اختيارات قوائم التحقق' });
      await expect(summary.getByRole('status')).toContainText('ما قرأنا العدد بعد');
      await expect(summary.getByRole('status')).not.toContainText('جارٍ');
      await expect(summary.getByRole('progressbar')).toHaveCount(0);
      await expect(summary.getByRole('group', { name: 'نطاق قوائم التحقق' })).toHaveCount(0);
      const index = summary.getByRole('link', { name: 'تصفّح فهرس المواضيع' });
      expect((await index.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

      if (mode === 'blocked files') {
        await page.unroute('**/_next/**');
        await page.reload();
        await expect(summary.getByRole('status')).toContainText('قوائم محدّدة بالكامل: 0 من 6');
        await expect(summary.getByRole('group', { name: 'نطاق قوائم التحقق' })).toBeVisible();
        await expect(summary.getByRole('link', { name: 'اعرض القوائم المحفوظة في لوحة تعلّمي' })).toHaveAttribute('href', '/dashboard#section-checklists');
      } else {
        await index.press('Enter');
        await expect(page).toHaveURL('/learn');
        await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible();
      }
    } finally {
      await context.close();
    }
  });
}

test('home checklist summary links to the saved checklist details without carrying the local scope filter', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const topics = ['project-idea-mvp', 'user-flow-modeling'];
  for (const slug of topics) {
    await page.goto('/learn/' + slug);
    const checkbox = page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox').first();
    await expect(checkbox).toBeEnabled();
    await checkbox.check();
  }
  const records = () => page.evaluate(() => localStorage.getItem('application-checklists-v1'));
  await expect.poll(async () => Object.keys(JSON.parse((await records()) ?? '{}')).sort()).toEqual([...topics].sort());
  const before = await records();
  await page.goto('/');
  const summary = page.getByRole('region', { name: 'ملخص اختيارات قوائم التحقق' });
  const scope = summary.getByRole('group', { name: 'نطاق قوائم التحقق' });
  const foundation = scope.getByRole('button', { name: 'المرحلة التأسيسية', exact: true });
  await expect(foundation).toHaveAttribute('aria-pressed', 'true');
  for (const control of await scope.getByRole('button').all()) {
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const shortcut = summary.getByRole('link', { name: 'اعرض القوائم المحفوظة في لوحة تعلّمي', exact: true });
  await expect(shortcut).toHaveAccessibleDescription(/الملخّص فقط.*كل الأقسام/);
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await shortcut.press('Enter');
  await expect(page).toHaveURL('/dashboard#section-checklists');
  const details = page.getByRole('region', { name: 'قوائم التحقق العملية', exact: true });
  await expect(details).toBeFocused();
  await expect(details.getByRole('heading', { name: 'قوائم التحقق العملية', exact: true })).toBeInViewport();
  for (const slug of topics) await expect(details.locator(`#dashboard-saved-checklist-${slug}`)).toContainText('1 اختيار ذاتي ظاهر');
  expect(await records()).toBe(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the workflow reading path stays open and keeps code selection while its scripts finish', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let unblock!: () => void;
  const gate = new Promise<void>(resolve => { unblock = resolve; });
  let held = false;
  await page.route(url => /\/_next\/static\/chunks\/app\/start\/page-[^/]+\.js$/.test(url.pathname), async route => {
    held = true;
    await gate;
    await route.continue();
  });
  try {
    await page.goto('/start', { waitUntil: 'commit' });
    await expect.poll(() => held).toBe(true);
    const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
    const first = demo.getByRole('tab', { name: /1\. الفكرة/ });
    await expect(first).toBeDisabled();
    const summary = demo.locator('summary#workflow-reading-mode');
    await summary.press('Enter');
    const reading = demo.getByRole('region', { name: 'اقرأ المثال من غير ما تشغّل المحاكاة' });
    const code = reading.locator('pre');
    await expect(code).toContainText('export function useTasks');
    await code.click();
    await expect(code).toBeFocused();
    const selection = () => page.evaluate(() => window.getSelection()?.toString());
    const before = await selection();
    expect(before).toContain('export function useTasks');
    unblock();
    await expect(first).toBeEnabled();
    await expect(summary.locator('..')).toHaveAttribute('open', '');
    await expect(code).toBeFocused();
    expect(await selection()).toEqual(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    unblock();
  }
});


test('starter workflow resource links remain touch-sized at all three steps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/start');
  const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
  const tabs = demo.getByRole('tab');
  const routes = [
    ['/learn/discovery-grill-me', '/learn/prd-specification'],
    ['/learn/stitch-reference-screen', '/learn/design-system-rules'],
    ['/learn/react-components-state', '/learn/nextjs-app-router'],
  ];
  for (const [i, files] of routes.entries()) {
    await tabs.nth(i).press('Enter');
    await expect(tabs.nth(i)).toHaveAttribute('aria-selected', 'true');
    const panel = demo.getByRole('tabpanel');
    for (const href of files) {
      const link = panel.locator(`a[href="${href}"]`);
      await expect(link).toBeVisible();
      const box = (await link.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      await link.focus();
      await expect(link).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

for (const { width, next } of [{ width: 320, next: 'ArrowDown' }, { width: 1280, next: 'ArrowLeft' }]) {
  test(`leaving manual workflow tabs restores the open tab as the keyboard entry point at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 840 });
    await page.goto('/start');
    const demo = page.getByRole('region', { name: 'مثال تفاعلي مصغر' });
    const tabs = demo.getByRole('tablist');
    const first = tabs.getByRole('tab', { name: /1\. الفكرة/ });
    const second = tabs.getByRole('tab', { name: /2\. شاشة التصميم/ });
    const third = tabs.getByRole('tab', { name: /3\. مثال كود React/ });
    await expect(first).toBeEnabled();
    await first.press(next);
    await expect(second).toBeFocused();
    await expect(first).toHaveAttribute('aria-selected', 'true');
    await expect(second).toHaveAttribute('aria-selected', 'false');
    await expect(tabs.locator('[tabindex="0"]')).toHaveCount(1);
    await page.keyboard.press('Tab');
    await expect(demo.getByRole('tabpanel')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(first).toBeFocused();
    await expect(first).toHaveAttribute('tabindex', '0');

    // Leave backward as well: reopening the tab group should lead to the selected tab.
    await first.press(next);
    await expect(second).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(demo.locator('summary#workflow-reading-mode')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(first).toBeFocused();

    await first.press(next);
    await second.press('Space');
    const panel = demo.getByRole('tabpanel');
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await panel.getByRole('button', { name: /إضافة تصفية المهام/ }).press('Enter');
    await expect(panel.getByRole('status')).toContainText('3 من أصل 3');
    await second.press(next);
    await expect(third).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(panel).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(second).toBeFocused();
    await expect(second).toHaveAttribute('aria-selected', 'true');
    await expect(third).toHaveAttribute('aria-selected', 'false');
    await expect(panel.getByRole('status')).toContainText('3 من أصل 3');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  });
}

test('reading predictions stay fixed while the current task change follows the real demo on both routes', async({page})=>{
  await page.setViewportSize({width:320,height:800});
  for(const route of ['/','/start']){
    await page.goto(route);
    const demo=page.getByRole('region',{name:'مثال تفاعلي مصغر'});
    const summary=demo.locator('#workflow-reading-mode');
    const tabs=demo.getByRole('tab');
    await expect(tabs.first()).toBeEnabled();
    await summary.press('Enter');
    const reading=demo.getByRole('region',{name:'اقرأ المثال من غير ما تشغّل المحاكاة'});
    const initialText=await reading.innerText();
    await tabs.nth(1).press('Enter');
    const panel=demo.getByRole('tabpanel');
    const last=panel.locator('[data-workflow-last-change]');
    const third=panel.getByRole('button',{name:/إضافة تصفية المهام/});
    await third.press('Enter');
    await expect(last).toContainText('غير مكتملة ← أصبحت مكتملة');
    await expect(panel.getByRole('status')).toContainText('3 من أصل 3');
    await third.press('Enter');
    await expect(last).toContainText('مكتملة ← أصبحت غير مكتملة');
    await expect(panel.getByRole('status')).toContainText('2 من أصل 3');
    await expect(panel.getByRole('button',{name:'أعد حالة المهام'})).toHaveAttribute('aria-disabled','true');
    await tabs.nth(2).press('Enter');
    await tabs.nth(1).press('Enter');
    await expect(last).toContainText('مكتملة ← أصبحت غير مكتملة');
    expect(await reading.innerText()).toBe(initialText);
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.reload();
    await expect(tabs.nth(1)).toBeEnabled();
    await tabs.nth(1).press('Enter');
    await expect(last).toContainText('لم تغيّر أي مهمة بعد');
    await expect(panel.getByRole('status')).toContainText('2 من أصل 3');
    expect(await page.evaluate(()=>localStorage.getItem('devfocus_tasks'))).toBeNull();
  }
});

for (const path of ['/', '/start'] as const) {
  test(`workflow returns to the same temporary example and reference on ${path}`, async ({ page }) => {
    await page.setViewportSize({width: 320, height: 800});
    await page.goto(path);
    const demo = page.getByRole('region', {name: 'مثال تفاعلي مصغر'});
    const tab = demo.getByRole('tab', {name: /2\. شاشة التصميم/});
    await expect(tab).toBeEnabled();
    await tab.press('Enter');
    const panel = demo.getByRole('tabpanel');
    const first = panel.getByRole('button', {name: /إعداد هيكل المشروع/});
    const third = panel.getByRole('button', {name: /إضافة تصفية المهام/});
    await first.press('Enter');
    await third.press('Enter');
    await expect(panel.getByRole('status')).toContainText('2 من أصل 3');
    const source = panel.getByRole('link', {name: /موضوع 21:/});
    await source.press('Enter');
    await expect(page).toHaveURL('/learn/stitch-reference-screen');
    await page.goBack();
    await expect(page).toHaveURL(path);
    await expect(tab).toHaveAttribute('aria-selected', 'true');
    await expect(first).toHaveAttribute('aria-pressed', 'false');
    await expect(third).toHaveAttribute('aria-pressed', 'true');
    await expect(panel.locator('[data-workflow-last-change]')).toContainText('إضافة تصفية المهام');
    await expect(source).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.reload();
    await expect(demo.getByRole('tab', {name: /1\. الفكرة/})).toHaveAttribute('aria-selected', 'true');
    await expect(tab).toBeEnabled();
    await tab.press('Enter');
    await expect(first).toHaveAttribute('aria-pressed', 'true');
    await expect(third).toHaveAttribute('aria-pressed', 'false');
    await expect(panel.locator('[data-workflow-last-change]')).toContainText('لم تغيّر أي مهمة بعد');
  });
}

test('workflow reading reference restores the exact duplicate link and keeps the hidden task state', async ({page}) => {
  await page.setViewportSize({width: 320,height: 800});
  await page.goto('/start');
  const demo = page.getByRole('region',{name: 'مثال تفاعلي مصغر'});
  const tab = demo.getByRole('tab',{name: /3\. مثال كود React/});
  const taskTab = demo.getByRole('tab',{name: /2\. شاشة التصميم/});
  await expect(taskTab).toBeEnabled();
  await taskTab.press('Enter');
  const third = demo.getByRole('tabpanel').getByRole('button',{name:/إضافة تصفية المهام/});
  await third.press('Enter');
  await tab.press('Enter');
  await demo.locator('summary#workflow-reading-mode').press('Enter');
  const reading = demo.getByRole('region',{name:'اقرأ المثال من غير ما تشغّل المحاكاة'});
  const source = reading.getByRole('link',{name:'اقرأ شرح حالة React'});
  const other = demo.getByRole('tabpanel').getByRole('link',{name:/موضوع 31:/});
  await expect(other).toHaveAttribute('href','/learn/react-components-state');
  await source.press('Enter');
  await expect(page).toHaveURL('/learn/react-components-state');
  await page.goBack();
  await expect(page).toHaveURL('/start');
  await expect(tab).toHaveAttribute('aria-selected','true');
  await expect(reading).toBeVisible();
  await expect(source).toBeFocused();
  await expect(other).not.toBeFocused();
  await taskTab.press('Enter');
  await expect(third).toHaveAttribute('aria-pressed','true');
  await expect(demo.getByRole('tabpanel').getByRole('status')).toContainText('3 من أصل 3');
  expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}))).not.toContain('إضافة تصفية المهام');
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await demo.getByRole('tabpanel').getByRole('button',{name:'أعد حالة المهام'}).press('Enter');
  await expect(third).toHaveAttribute('aria-pressed','false');
});

test('home checklist retry keeps the real updated status visible at enlarged text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 480 });
  const first = getAllTopics().find(topic => topic.slug === 'project-idea-mvp')!;
  const seeded = JSON.stringify({ [first.slug]: first.checklist.map(applicationChecklistItemKey) });
  await page.addInitScript(saved => {
    Reflect.set(window, 'checklistReadsDenied', true);
    Reflect.set(window, 'checklistWrites', 0);
    const originalRead = Storage.prototype.getItem;
    const originalWrite = Storage.prototype.setItem;
    originalWrite.call(localStorage, 'application-checklists-v1', saved);
    Storage.prototype.getItem = function (key: string) {
      if (key === 'application-checklists-v1' && Reflect.get(window, 'checklistReadsDenied')) {
        throw new DOMException('Storage denied', 'SecurityError');
      }
      return originalRead.call(this, key);
    };
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === 'application-checklists-v1') Reflect.set(window, 'checklistWrites', Number(Reflect.get(window, 'checklistWrites')) + 1);
      return originalWrite.call(this, key, value);
    };
  }, seeded);
  await page.goto('/');
  await page.evaluate(() => document.documentElement.style.setProperty('font-size', '32px', 'important'));
  const summary = page.getByRole('region', { name: 'ملخص اختيارات قوائم التحقق' });
  const status = summary.getByRole('status');
  const retry = summary.getByRole('button', { name: 'أعد قراءة الاختيارات' });
  const progress = summary.getByRole('progressbar');
  async function activateRetry() {
    await retry.focus();
    await retry.evaluate(button => {
      button.scrollIntoView({ behavior: 'instant', block: 'start' });
      window.scrollBy({ top: -100, behavior: 'instant' });
    });
    await expect(retry).toBeInViewport();
    await page.keyboard.press('Enter');
    await expect(status).toBeFocused();
    await expect(status).toBeInViewport({ ratio: .5, timeout: 2000 });
  }
  await expect(status).toContainText('هذا لا يعني أنها فارغة');
  await expect(progress).toHaveCount(0);
  await activateRetry();
  await expect(status).toContainText('هذا لا يعني أنها فارغة');
  await expect(retry).toBeVisible();
  await expect(progress).toHaveCount(0);
  await page.evaluate(() => Reflect.set(window, 'checklistReadsDenied', false));
  await activateRetry();
  await expect(status).toContainText('قوائم محدّدة بالكامل: 1 من 6');
  await expect(retry).toHaveCount(0);
  await expect(progress).toHaveAttribute('aria-valuetext', '5 من 34 بندًا مختارًا');
  expect(await page.evaluate(() => Reflect.get(window, 'checklistWrites'))).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem('application-checklists-v1'))).toBe(seeded);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
