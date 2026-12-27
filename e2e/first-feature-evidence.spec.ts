import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

for (const javaScriptEnabled of [true, false]) {
  test(`the starter distinguishes expected results and opens the blank evidence worksheet (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start');
      const example = page.getByRole('region', { name: 'كيف تحوّل فكرة عامة لأول ميزة؟' });
      const check = example.getByRole('listitem').filter({ has: page.getByRole('heading', { name: '٣. حدّد كيف تتأكّد', exact: true }) });
      await expect(check).toContainText('ظاهر مرة واحدة وبالموعد نفسه');
      await expect(check).toContainText('تضلّ القائمة مثل ما كانت، حتى بعد تحديث الصفحة');
      await expect(example).toContainText('هاي نتائج متوقّعة، مش نتائج اختبار مشروعك');
      await expect(example).toContainText('بقاءه بعد التحديث ما تفحّص');
      const jump = example.getByRole('link', { name: 'افتح قالب توثيق نتائج الاختبار' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      const summary = page.locator('summary#qa-evidence-worksheet');
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      const panel = summary.locator('..');
      if (!(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(worksheet).toBeVisible();
      await expect(worksheet).not.toHaveValue(/واجب البرمجة/);
      await expect(panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('a beginner can distinguish local persistence from server evidence and open the exact lesson without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start');
    const starter = page.getByRole('region', { name: 'كيف تحوّل فكرة عامة لأول ميزة؟' });
    const summary = starter.getByText('الواجب بقي بعد تحديث الصفحة. وين انحفظ؟', { exact: true });
    expect((await summary.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    const decision = summary.locator('..');
    await expect(decision).toHaveAttribute('open', '');
    await expect(decision).toContainText('خيار كافٍ لنسخة أولى');
    await expect(decision).toContainText('تحديث الصفحة بنفس المتصفح مش كفاية');
    await expect(decision).toContainText('بمعرّفه، مش بالعنوان لحاله');
    await expect(decision).toContainText('ما بتحدّد لحالها نوع التخزين');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    const link = decision.getByRole('link', { name: 'شوف مثال الفرق بين حفظ المتصفح والخادم' });
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/17#clean-start-browser-storage');
    const destination = page.locator('#clean-start-browser-storage');
    await expect(destination).toBeFocused();
    await expect(destination).toBeInViewport();
    const example = destination.locator('..');
    if (!(await example.evaluate((node: HTMLDetailsElement) => node.open))) await destination.press('Enter');
    await expect(example.getByText(/فتح تبويب ثاني على نفس الملف الشخصي مش تجربة مستقلة/)).toBeVisible();
    await expect(example.getByText(/إذا الحفظ محلي عمدًا/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`first feature separates duplicate display from confirmed duplicate storage (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start');
      const starter = page.getByRole('region', { name: 'كيف تحوّل فكرة عامة لأول ميزة؟' });
      const summary = starter.getByText('ضغطت «حفظ» مرة وطلع الواجب مرتين. شو أطلب من الوكيل؟', { exact: true });
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      const example = summary.locator('..');
      await expect(example).toHaveAttribute('open', '');
      await expect(example).toContainText('صفّان بعد ضغطة واحدة');
      await expect(example).toContainText('لا تكتب «انحفظ مرتين» من غير دليل');
      await expect(example).toContainText('قبل التحديث وبعده');
      await expect(example).toContainText('الإعادة لم تُنفّذ');
      const jump = example.getByRole('link', { name: 'انتقل لخطوة جرّب وأصلح خطأ واحدًا' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/start#step-verify');
      const step = page.locator('#step-verify');
      await expect(step).toBeFocused();
      await expect(step).toBeInViewport();
      const disclosure = step.locator('..');
      if (!await disclosure.evaluate((element: HTMLDetailsElement) => element.open)) await step.press('Enter');
      await expect(disclosure).toHaveAttribute('open', '');
      await expect(disclosure.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/أعد الحالة بنفس المدخلات والتوقّع/);
      if (javaScriptEnabled) await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a missing test account does not become a failed save in the first-feature workshop', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start');
    const summary = page.locator('#starter-test-account-blocker');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example).toContainText('النموذج ما انفتح وزر الحفظ ما انضغط');
    await expect(example).toContainText('حفظ الواجب: لم يُنفّذ');
    await expect(example).toContainText('حساب طالب اصطناعي بالطريقة المصرّح بها');
    await expect(example).toContainText('ولا تطفّي تسجيل الدخول');
    const link = example.getByRole('link', { name: 'شوف كيف توثّق عائق التجهيز', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-blocked-setup');
    const target = page.locator('#qa-proof-blocked-setup');
    await expect(target).toBeFocused();
    const details = target.locator('..');
    if (await details.getAttribute('open') === null) await target.press('Enter');
    await expect(details).toContainText('لم يُنفّذ: تعذّر التجهيز');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('one correct row after refresh is not a pass when the deadline is wrong', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start');
    const summary = page.locator('summary#starter-same-title-wrong-deadline');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toHaveAttribute('open', '');
    await expect(example).toContainText('الحالة ككل ما حقّقت شروط القبول');
    await expect(example).toContainText('الجمعة ظهر بعد التحديث');
    await expect(example).toContainText('ما بنعرف من الشاشة لحالها');
    await expect(example).toContainText('الإعادة ما انعملت');
    await example.getByRole('link', { name: 'افتح قالب توثيق فرق الموعد', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('summary#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const source = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(source).not.toHaveValue(/الجمعة ظهر بعد التحديث/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`wrong-deadline example opens the workshop retest without recording progress (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start#starter-same-title-wrong-deadline');
      const summary = page.locator('summary#starter-same-title-wrong-deadline');
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      await summary.focus();
      await page.keyboard.press('Tab');
      const link = summary.locator('..').getByRole('link', { name: 'طبّق إعادة الاختبار على ميزتك' });
      await expect(link).toBeFocused();
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/learn/production/start#step-verify');
      const target = page.locator('#step-verify');
      await expect(target).toBeFocused();
      const step = target.locator('..');
      if (!javaScriptEnabled && await step.getAttribute('open') === null) await target.press('Enter');
      await expect(step.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/أعد الحالة بنفس المدخلات والتوقّع/);
      if (javaScriptEnabled) await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`starter example leads to the project idea or a manual first step (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start');
      const guide = page.locator('#workshop-project-idea-guide');
      await expect(guide).toContainText('مين المستخدم؟ بأي موقف بيواجه شو مشكلة؟');
      await expect(guide).toContainText('طالب جامعة بنسى موعد التسليم');
      const jump = page.getByRole('link', { name: 'ابدأ بكتابة فكرتك' });
      const idea = page.getByRole('textbox', { name: 'فكرة المشروع' });
      if (javaScriptEnabled) {
        await expect(idea).toHaveValue('');
        await expect(idea).toHaveAccessibleDescription(/مين المستخدم/);
        await idea.fill('طالب ينسى موعد الواجب');
      }
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/start#workshop-project-idea');
      const heading = page.getByRole('heading', { name: 'اكتب فكرة مشروعك' });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await page.keyboard.press('Tab');
      if (javaScriptEnabled) {
        await expect(idea).toBeFocused();
        await expect(idea).toHaveValue('طالب ينسى موعد الواجب');
        const firstPrompt = page.getByRole('textbox', { name: 'نص البرومبت', exact: true }).filter({ visible: true });
        await expect(firstPrompt).toHaveValue(/طالب ينسى موعد الواجب/);
        await expect(firstPrompt).not.toHaveValue(/طالب جامعة بنسى موعد التسليم/);
        await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      } else {
        const manual = page.getByRole('link', { name: 'افتح نص البرومبت الأول' });
        await expect(manual).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL('/learn/production/start#step-idea');
        const prompt = page.locator('summary#step-idea');
        await expect(prompt).toBeFocused();
        if (await prompt.locator('..').getAttribute('open') === null) await prompt.press('Enter');
        await expect(prompt.locator('..').getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/لا تكتب كودًا بعد/);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a required second device is part of the first scope, not a promise based on refresh', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start#starter-first-scope');
    const summary = page.locator('summary#starter-first-scope');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('ولا توعد الطالب إنه رح يلاقي القائمة على جهاز ثاني');
    await expect(example).toContainText('ما بنأجّل المزامنة ونعتبر الشرط متحققًا');
    await expect(example).toContainText('ظهر بنفس الموعد على الجهاز الثاني');
    await expect(example).toContainText('مش نتائج اختبار');
    await summary.focus();
    await page.keyboard.press('Tab');
    const jump = example.getByRole('link', { name: 'طبّق قرار النطاق على مشروعك' });
    await expect(jump).toBeFocused();
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/learn/production/start#step-scope');
    const step = page.locator('summary#step-scope');
    await expect(step).toBeFocused();
    if (await step.locator('..').getAttribute('open') === null) await step.press('Enter');
    const prompt = step.locator('..').getByRole('textbox', { name: 'نص البرومبت' });
    await expect(prompt).toHaveValue(/إذا كان الوصول من جهازين شرطًا، لا تستبدله بتحديث الصفحة على نفس الجهاز/);
    await expect(prompt).toHaveValue(/ضيّق الرحلة مع إبقاء الشرط، أو اطلب موافقتي على تغيير النطاق/);
    await expect(prompt).toHaveValue(/اكتب معيار قبول لحالة نجاح وحالة غير مكتملة، بدون اختلاق نتيجة فحص/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the retest link opens its step before a delayed fragment notification', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    window.addEventListener('hashchange', event => {
      if (location.hash !== '#step-verify' || document.documentElement.dataset.releaseVerifyHash === 'yes') return;
      event.stopImmediatePropagation();
      document.documentElement.dataset.verifyHashDelayed = 'yes';
    }, true);
  });
  await page.goto('/learn/production/start#starter-same-title-wrong-deadline');
  const progress = page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' });
  await expect(progress).toHaveAttribute('value', '0');
  const question = page.locator('#starter-same-title-wrong-deadline');
  await question.press('Enter');
  const action = question.locator('..').getByRole('link', { name: 'طبّق إعادة الاختبار على ميزتك', exact: true });
  await action.press('Enter');
  await expect(page).toHaveURL('/learn/production/start#step-verify');
  await expect(page.locator('html')).toHaveAttribute('data-verify-hash-delayed', 'yes');
  const heading = page.locator('#step-verify');
  await expect(heading).toBeFocused();
  const step = heading.locator('..');
  await expect(step).toHaveAttribute('open', '');
  const text = step.getByRole('textbox', { name: 'نص البرومبت' });
  await expect(text).toHaveValue(/أعد الحالة بنفس المدخلات والتوقّع/);
  await text.focus();
  await page.evaluate(() => {
    document.documentElement.dataset.releaseVerifyHash = 'yes';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  await expect(text).toBeFocused();
  await expect(progress).toHaveAttribute('value', '0');
  await expect(page.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).not.toBeChecked();
});

for (const javaScriptEnabled of [true, false]) {
  test(`starter examples return to their own shortcuts (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start');
      const index = page.getByRole('navigation', { name: 'اختَر مثال حسب سؤالك', exact: true });
      const shortcuts = index.getByRole('link');
      await expect(shortcuts).toHaveCount(6);
      for (const [position, link] of (await shortcuts.all()).entries()) {
        await link.press('Enter');
        const fragment = (await link.getAttribute('href'))!;
        const question = page.locator(fragment);
        await expect(question).toBeFocused();
        const example = question.locator('..');
        if (await example.getAttribute('open') === null) await question.press('Enter');
        const back = example.getByRole('link', { name: 'ارجع لنفس المثال في اختصارات الورشة', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/production/start' + fragment + '-shortcut');
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(example).toHaveAttribute('open', '');
        if (position < 5) {
          await page.keyboard.press('Tab');
          await expect(shortcuts.nth(position + 1)).toBeFocused();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(page.getByRole('link', { name: 'ارجع لنفس المثال في اختصارات الورشة', exact: true })).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the starter explains how to log a verification without filling or marking it (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start#project-prompts');
      const guide = page.getByRole('region', { name: 'شو تكتب في «آخر خطوة أنجزتها»؟', exact: true });
      await expect(guide).toContainText('ظهوره بعد التحديث لم يُفحص');
      await expect(guide).toContainText('حفظ الواجب لم يُفحص؛ الخطوة الجاية أجربه');
      await expect(guide).toContainText('مش المحادثة السابقة');
      await expect(guide).toContainText('لو بتستخدم النص الأصلي، ضيف الملخّص يدويًا عند اللصق');
      if (javaScriptEnabled) {
        const field = page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
        await expect(field).toHaveAccessibleDescription(/اذكر شو جرّبت وشو شفت/);
        await expect(field).toHaveValue('');
        await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      } else await expect(page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the verification note links to the exact blocked-check example and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start#workshop-verification-note-title');
      const heading = page.getByRole('heading', { name: 'شو تكتب في «آخر خطوة أنجزتها»؟', exact: true });
      const guide = heading.locator('..');
      const field = page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
      if (javaScriptEnabled) await field.fill('ملاحظة تجريبية غير محفوظة');
      const shortcut = guide.getByRole('link', { name: 'شوف مثال لما ما قدرت تبدأ الفحص', exact: true });
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.press('Enter');
      await expect(page).toHaveURL('/learn/production/start#starter-test-account-blocker');
      const summary = page.locator('#starter-test-account-blocker');
      await expect(summary).toBeFocused();
      const example = summary.locator('..');
      await expect(example).not.toHaveAttribute('open', '');
      await summary.press('Enter');
      await expect(example).toContainText('حفظ الواجب: لم يُنفّذ');
      const back = example.getByRole('link', { name: 'ارجع لدليل «آخر خطوة أنجزتها»', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/start#workshop-verification-note-title');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(shortcut).toBeFocused();
      if (javaScriptEnabled) {
        await expect(field).toHaveValue('ملاحظة تجريبية غير محفوظة');
        await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      } else await expect(field).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the retest prompt download distinguishes a blocker from a failed result (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start#step-verify');
      const summary = page.locator('#step-verify');
      const step = summary.locator('..');
      if (javaScriptEnabled) {
        await expect(page.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).toBeEnabled();
        await page.getByRole('textbox', { name: 'فكرة المشروع', exact: true }).fill('فكرة تجريبية لا تدخل في النص الأصلي');
      }
      if (await step.getAttribute('open') === null) await summary.press('Enter');
      const source = step.getByRole('textbox', { name: 'نص البرومبت', exact: true });
      await expect(source).toBeVisible();
      const download = step.getByRole('link', { name: /^تنزيل النص الأصلي بدون تفاصيل مشروعك:/ });
      expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      expect(file.suggestedFilename()).toBe('workshop-prompt-verify-original.txt');
      const text = readFileSync(await file.path(), 'utf8');
      for (const evidence of [
        'اترك النتيجة الفعلية فارغة قبل التنفيذ',
        'وانتظر ما شاهدته',
        'سجّل «لم يُنفّذ» مع السبب، لا «فشل»',
        'أعد الحالة بنفس المدخلات والتوقّع',
        'سجّل الإعادة في سطر مستقل بدل استبدال الملاحظة الأولى',
      ]) {
        expect(text).toContain(evidence);
        await expect(source).toHaveValue(new RegExp(evidence));
      }
      expect(text).not.toContain('فكرة تجريبية لا تدخل في النص الأصلي');
      if (javaScriptEnabled) {
        await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      } else expect(text).toBe(await source.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the handoff prompt separates assisted startup from a guide-only run (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start#step-handoff');
      const summary = page.locator('#step-handoff');
      const step = summary.locator('..');
      const fixture = 'كتبنا دليلًا تجريبيًا ولم نجربه مع زميل';
      if (javaScriptEnabled) {
        await expect(page.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).toBeEnabled();
        await page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true }).fill(fixture);
      }
      if (await step.getAttribute('open') === null) await summary.press('Enter');
      const preview = step.getByRole('textbox', { name: 'نص البرومبت', exact: true });
      await expect(preview).toBeVisible();
      const expected = ['من نسخة نظيفة باتّباع الدليل وحده', 'تلميحًا خارج الدليل، سجّل أين توقف', 'لا تسمّها تجربة مستقلة ناجحة، ولا تدّعِ أن الإعادة تمت', 'إذا لم يجرّب أحد بعد، سجّل «لم يُنفّذ»'];
      for (const phrase of expected) await expect(preview).toHaveValue(new RegExp(phrase));
      if (javaScriptEnabled) await expect(preview).toHaveValue(new RegExp(fixture));
      const original = step.getByRole('link', { name: /^تنزيل النص الأصلي بدون تفاصيل مشروعك:/ });
      expect((await original.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), original.press('Enter')]);
      expect(file.suggestedFilename()).toBe('workshop-prompt-handoff-original.txt');
      const originalText = readFileSync(await file.path(), 'utf8');
      for (const phrase of expected) expect(originalText).toContain(phrase);
      expect(originalText).not.toContain(fixture);
      if (javaScriptEnabled) {
        const custom = step.getByRole('link', { name: /^تنزيل النص المخصّص بتفاصيل مشروعك:/ });
        const [modified] = await Promise.all([page.waitForEvent('download'), custom.press('Enter')]);
        expect(modified.suggestedFilename()).toBe('workshop-prompt-handoff.txt');
        expect(readFileSync(await modified.path(), 'utf8')).toBe(await preview.inputValue());
        await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      } else expect(originalText).toBe(await preview.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the handoff example opens at the exact lesson without replacing the workshop (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start#step-handoff');
      const field = page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
      if (javaScriptEnabled) await field.fill('مسودة تجربة تسليم غير محفوظة');
      const summary = page.locator('#step-handoff');
      const step = summary.locator('..');
      if (await step.getAttribute('open') === null) await summary.press('Enter');
      const link = step.getByRole('link', { name: 'شوف مثال التشغيل بمساعدة (تبويب جديد)', exact: true });
      await expect(link).toHaveAccessibleDescription(/حتى يضل النص اللي كتبته/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [reference] = await Promise.all([page.waitForEvent('popup'), link.press('Enter')]);
      await expect(reference).toHaveURL('/learn/production/17#clean-start-assisted');
      const target = reference.locator('#clean-start-assisted');
      await expect(target).toBeInViewport();
      const example = target.locator('..');
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await target.press('Enter');
      await expect(example).toHaveAttribute('open', '');
      await expect(example.getByText(/إعادة التشغيل من الدليل وحده: لم تُنفّذ/)).toBeVisible();
      expect(await reference.evaluate(() => window.opener)).toBeNull();
      await reference.close();
      await expect(page).toHaveURL('/learn/production/start#step-handoff');
      if (javaScriptEnabled) {
        await expect(field).toHaveValue('مسودة تجربة تسليم غير محفوظة');
        await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the build prompt reaches the first-change example and returns without progress (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start#step-build');
      const note = page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
      if (javaScriptEnabled) await note.fill('مسودة: رسالة الحقل ظهرت');
      const build = page.locator('#step-build');
      const buildStep = build.locator('..');
      if (await buildStep.getAttribute('open') === null) await build.press('Enter');
      const link = buildStep.getByRole('link', { name: 'شوف كيف تفحص أول تعديل', exact: true });
      await expect(link).toHaveAccessibleDescription(/رسالة الاسم الفارغ.*إجراء الحفظ/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/start#starter-first-task');
      const target = page.locator('#starter-first-task');
      await expect(target).toBeFocused();
      const example = target.locator('..');
      await expect(example).not.toHaveAttribute('open', '');
      await target.press('Enter');
      await expect(example.getByText(/الرسالة طابقت المتوقع؛ إجراء الحفظ لم يُفحص/)).toBeVisible();
      await example.getByRole('link', { name: 'افتح خطوة بناء الميزة وحدّد أول مهمة', exact: true }).press('Enter');
      await expect(page).toHaveURL('/learn/production/start#step-build');
      await expect(build).toBeFocused();
      await expect(buildStep.getByRole('textbox', { name: 'نص البرومبت', exact: true })).toBeVisible();
      if (javaScriptEnabled) {
        await expect(note).toHaveValue('مسودة: رسالة الحقل ظهرت');
        await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a reviewed note reaches the next prompt without marking or carrying the rest of the conversation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start#workshop-verification-note-title');
    const note = page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
    const observed = 'الواجب ظهر بعد الحفظ؛ ظهوره بعد التحديث لم يُفحص';
    await note.fill(observed);
    const setup = page.locator('#step-setup');
    await setup.press('Enter');
    await expect(setup.locator('..').getByRole('textbox', { name: 'نص البرومبت', exact: true })).toHaveValue(new RegExp(observed));
    const build = page.locator('#step-build');
    await build.press('Enter');
    const step = build.locator('..');
    const source = step.getByRole('textbox', { name: 'نص البرومبت', exact: true });
    await expect(source).toHaveValue(new RegExp(`ما أنجزته حتى الآن: ${observed}`));
    await expect(source).not.toHaveValue(/إذا أعطيتك مستودعًا قائمًا/);
    const original = step.getByRole('link', { name: /^تنزيل النص الأصلي بدون تفاصيل مشروعك:/ });
    const [file] = await Promise.all([page.waitForEvent('download'), original.press('Enter')]);
    const text = readFileSync(await file.path(), 'utf8');
    expect(text).not.toContain(observed);
    expect(text).toContain('[أضف ملخص آخر خطوة، أو اكتب: أبدأ من الصفر]');
    await expect(page.getByRole('progressbar', { name: 'تقدّمك في مسار المبتدئين' })).toHaveAttribute('value', '0');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the starter footer opens the blank integration worksheet in a separate tab (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start');
      const note = page.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
      const fixture = 'ملاحظة خاصة في تبويب الورشة';
      if (javaScriptEnabled) await note.fill(fixture);
      const link = page.getByRole('link', { name: 'افتح قالب مراجعة الربط (تبويب جديد)', exact: true });
      await expect(link).toHaveAccessibleDescription(/القالب ما بياخد ملاحظاتك من الورشة/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [reference] = await Promise.all([page.waitForEvent('popup'), link.press('Enter')]);
      await expect(reference).toHaveURL('/learn/production/14#integration-review-worksheet');
      const heading = reference.locator('#integration-review-worksheet');
      await expect(heading).toBeInViewport();
      const panel = heading.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await heading.press('Enter');
      const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(worksheet).toBeVisible();
      await expect(worksheet).toHaveValue(PRODUCTION_WORKSHEET_TEXT[14]);
      await expect(worksheet).not.toHaveValue(new RegExp(fixture));
      expect(await reference.evaluate(() => window.opener)).toBeNull();
      await reference.close();
      await expect(page).toHaveURL('/learn/production/start');
      if (javaScriptEnabled) {
        await expect(note).toHaveValue(fixture);
        await expect(page.getByRole('progressbar')).toHaveAttribute('value', '0');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true,false]) {
  test(`starter footer keeps a draft open while the next lecture opens separately (scripts ${javaScriptEnabled})`, async ({browser,baseURL})=>{
    const context = await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page=await context.newPage();
      await page.goto('/learn/production/start');
      const note=page.getByRole('textbox',{name:'آخر خطوة أنجزتها',exact:true});
      const fixture='SYNTHETIC UNSAVED WORKSHOP NOTE';
      if(javaScriptEnabled) await note.fill(fixture);
      const sameTab=page.getByRole('link',{name:'تابع إلى المحاضرة ١٤',exact:true});
      await expect(sameTab).toHaveAccessibleDescription(/الانتقال من هالتبويب ممكن يضيّعه/);
      const guide=page.getByRole('link',{name:'ارجع لدليل ملخّص الورشة قبل الانتقال',exact:true});
      await expect(guide).toHaveAttribute('href','#workshop-export-guide');
      await guide.press('Enter');
      await expect(page).toHaveURL('/learn/production/start#workshop-export-guide');
      await expect(page.locator('#workshop-export-guide')).toBeFocused();
      const link=page.getByRole('link',{name:'افتح المحاضرة ١٤ (تبويب جديد)',exact:true});
      await expect(link).toHaveAccessibleDescription(/المحاضرة الجديدة ما بتستورد ملاحظاتك تلقائيًا/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [lecture]=await Promise.all([page.waitForEvent('popup'),link.press('Enter')]);
      await expect(lecture).toHaveURL('/learn/production/14');
      expect(await lecture.evaluate(()=>window.opener)).toBeNull();
      await expect(lecture.locator('main')).not.toContainText(fixture);
      await lecture.close();
      await expect(page).toHaveURL('/learn/production/start#workshop-export-guide');
      if(javaScriptEnabled) {
        await expect(note).toHaveValue(fixture);
        await expect(page.getByRole('progressbar')).toHaveAttribute('value','0');
        expect(await page.evaluate(()=>localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally {await context.close();}
  });
}
