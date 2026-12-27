import { readFileSync } from 'node:fs';
import { BEGINNER_PROMPTS, formatProjectPrompt } from '../src/data/projectPrompts';
import { expect, test, type Page } from '@playwright/test';

type Attempt = { text: string; finish: (success: boolean) => void };
type ClipboardTestWindow = Window & { workshopCopyAttempts?: Attempt[] };

async function openWorkshop(page: Page, route = '/learn/production/start', width = 360) {
  await page.setViewportSize({ width, height: 800 });
  await page.addInitScript(() => {
    const state = window as ClipboardTestWindow;
    const attempts: Attempt[] = [];
    state.workshopCopyAttempts = attempts;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText(text: string) {
          return new Promise<void>((resolve, reject) => {
            attempts.push({ text, finish: success => success ? resolve() : reject(new Error('Clipboard blocked')) });
          });
        },
      },
    });
  });
  await page.goto(route);
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  if (route === '/learn/production/start') {
    await expect(workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).toBeEnabled();
  } else {
    await expect(workshop.getByRole('button', { name: /^نسخ البرومبت:/ })).toBeVisible();
  }
  return {
    idea: workshop.getByRole('textbox', { name: 'فكرة المشروع' }),
    copy: workshop.getByRole('button', { name: /^نسخ البرومبت:/ }),
    details: workshop.locator('details[open]').filter({ has: page.locator('textarea[id^="prompt-"]') }),
  };
}

async function finish(page: Page, success: boolean) {
  await expect.poll(() => page.evaluate(() => (window as ClipboardTestWindow).workshopCopyAttempts?.length)).toBe(1);
  return page.evaluate(async result => {
    const attempt = (window as ClipboardTestWindow).workshopCopyAttempts?.shift();
    if (!attempt) throw new Error('Expected a pending clipboard request');
    attempt.finish(result);
    await new Promise(requestAnimationFrame);
    return attempt.text;
  }, success);
}

test('workshop clipboard feedback does not label an updated prompt as copied by an older attempt', async ({ page }) => {
  const { idea, copy, details } = await openWorkshop(page);
  await idea.fill('أداة تنظيم الواجبات');
  await copy.press('Enter');
  await idea.fill('متابعة حصص المختبر');
  await expect(details.getByRole('status')).toHaveText('جارٍ إنهاء محاولة النسخ السابقة…');
  expect(await finish(page, true)).toContain('أداة تنظيم الواجبات');
  await expect(details.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/متابعة حصص المختبر/);
  await expect(details.getByRole('status')).not.toContainText('تم النسخ');
  await copy.press('Enter');
  expect(await finish(page, true)).toContain('متابعة حصص المختبر');
  await expect(details.getByRole('status')).toHaveText('تم النسخ');
});

test('returning to identical workshop text does not revive older clipboard feedback', async ({ page }) => {
  const { idea, copy, details } = await openWorkshop(page);
  const a = 'أداة تنظيم الواجبات';
  await idea.fill(a);
  await copy.press('Enter');
  await idea.fill('متابعة حصص المختبر');
  await expect(details.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/متابعة حصص المختبر/);
  await idea.fill(a);
  await expect(details.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(new RegExp(a));
  await expect(details.getByRole('status')).toHaveText('جارٍ إنهاء محاولة النسخ السابقة…');
  expect(await finish(page, true)).toContain(a);
  await expect(details.getByRole('status')).toBeEmpty();

  await copy.press('Enter');
  const first = page.locator('#step-idea');
  await first.press('Enter');
  await page.locator('#step-scope').press('Enter');
  await first.press('Enter');
  await expect(details.getByRole('status')).toHaveText('جارٍ إنهاء محاولة النسخ السابقة…');
  await finish(page, false);
  await expect(details.getByRole('status')).toBeEmpty();
  await expect(first).toBeFocused();
  await copy.press('Enter');
  expect(await finish(page, true)).toContain(a);
  await expect(details.getByRole('status')).toHaveText('تم النسخ');
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
});

test('workshop clipboard failure leaves newer focus alone and offers explicit exact selection', async ({ page }) => {
  const { idea, copy, details } = await openWorkshop(page);
  await idea.fill('بطاقات مراجعة للطلاب');
  await copy.press('Enter');
  await idea.focus();
  await finish(page, false);
  await expect(idea).toBeFocused();
  await expect(details.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
  await details.getByRole('button', { name: 'تحديد البرومبت للنسخ' }).press('Enter');
  const prompt = details.getByRole('textbox', { name: 'نص البرومبت' });
  await expect(prompt).toBeFocused();
  expect(await prompt.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(await prompt.inputValue());
  await copy.press('Enter');
  await finish(page, false);
  await expect(prompt).toBeFocused();
  await expect(details.getByRole('status')).toHaveText('النص محدّد لتنسخه يدويًا.');
});

for (const javaScriptEnabled of [true, false]) {
  test(`workshop exports the blank original separately from current text offline (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/start');
      const region = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
      const step = region.locator('#step-idea').locator('..');
      const field = step.getByRole('textbox', { name: 'نص البرومبت' });
      const original = step.getByRole('link', { name: /^تنزيل النص الأصلي بدون تفاصيل مشروعك:/ });
      const custom = step.getByRole('link', { name: /^تنزيل النص المخصّص بتفاصيل مشروعك:/ });
      const idea = region.getByRole('textbox', { name: 'فكرة المشروع' });
      const stack = region.getByRole('textbox', { name: 'تقنياتك، إن وجدت' });
      const status = region.getByRole('textbox', { name: 'آخر خطوة أنجزتها' });
      const markers = ['فكرة تجريبية خاصة', 'تقنيات تجريبية خاصة', 'سجل تجريبي خاص\nسطر تجريبي ثانٍ'];
      if (javaScriptEnabled) {
        await expect(region.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).toBeEnabled();
      }
      await expect(field).toBeVisible();
      const startingText = await field.inputValue();
      expect(startingText).toBe(formatProjectPrompt(BEGINNER_PROMPTS[0], { idea: '', stack: '', status: '' }));
      await expect(original).toHaveCount(1);
      await expect(custom).toHaveCount(0);
      if (javaScriptEnabled) {
        await idea.fill(markers[0]);
        await stack.fill(markers[1]);
        await status.fill(markers[2]);
        await expect(custom).toBeVisible();
      }
      await context.setOffline(true);
      async function download(link: typeof original, filename: string) {
        expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
        const [file] = await Promise.all([page.waitForEvent('download', { timeout: 7000 }), link.press('Enter')]);
        expect(file.suggestedFilename()).toBe(filename);
        return readFileSync(await file.path(), 'utf8');
      }
      const pristine = await download(original, 'workshop-prompt-idea-original.txt');
      expect(pristine).toBe(startingText);
      for (const marker of markers.flatMap(value => value.split('\n'))) expect(pristine).not.toContain(marker);
      if (javaScriptEnabled) {
        const current = await download(custom, 'workshop-prompt-idea.txt');
        expect(current).toBe(await field.inputValue());
        for (const marker of markers) expect(current).toContain(marker);
        await expect(idea).toHaveValue(markers[0]);
        await expect(stack).toHaveValue(markers[1]);
        await expect(status).toHaveValue(markers[2]);
        await expect(step.getByRole('button', { name: 'تحققت من النتيجة، كمّل' })).toBeVisible();
        await expect(region.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).not.toBeChecked();
      }
      expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await expect(page).toHaveURL('/learn/production/start');
    } finally {
      await context.close();
    }
  });
}

test('without scripts the original workshop stays readable without inactive progress controls', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start#project-prompts');
    const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
    await expect(workshop.getByText(/هذه نسخة للقراءة/)).toBeVisible();
    await expect(workshop.getByRole('checkbox')).toHaveCount(0);
    await expect(workshop.getByRole('progressbar')).toHaveCount(0);
    await expect(workshop.getByRole('textbox', { name: 'فكرة المشروع', exact: true })).toHaveCount(0);
    await expect(workshop.getByRole('button', { name: /نسخ البرومبت|تحققت من النتيجة/ })).toHaveCount(0);
    const second = workshop.locator('#step-scope');
    await workshop.getByText('افتح فهرس خطوات الورشة', { exact: true }).press('Enter');
    const index = workshop.getByRole('navigation', { name: 'أسماء خطوات الورشة', exact: true });
    await expect(index.getByRole('link')).toHaveCount(7);
    const jump = index.locator('a[href="#step-scope"]');
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/learn/production/start#step-scope');
    await expect(second).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(second).toBeFocused();
    const card = second.locator('..');
    const original = card.getByRole('textbox', { name: 'نص البرومبت' });
    await expect(original).toBeVisible();
    await expect(original).toHaveAttribute('readonly', '');
    await expect(original).toHaveValue(/اختر رحلة واحدة يمكن تنفيذها أولًا/);
    await expect(card.getByRole('link', { name: /^تنزيل النص الأصلي بدون تفاصيل مشروعك:/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a prompt opened before scripts arrive keeps focus while saved progress becomes available', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const draft = JSON.stringify({ context: { idea: 'مشروع تجريبي للقراءة', stack: '', status: '' }, completed: [] });
  await page.addInitScript(raw => localStorage.setItem('ai-agents:beginner-workshop:v1', raw), draft);
  let release = () => {};
  const delayed = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/_next/static/**/*.js', async route => {
    await delayed;
    await route.continue();
  });
  await page.goto('/learn/production/start#project-prompts', { waitUntil: 'commit' });
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const scope = workshop.locator('#step-scope');
  const card = scope.locator('..');
  try {
    await expect(workshop.getByText(/هذه نسخة للقراءة/)).toBeVisible();
    await expect(workshop.getByRole('progressbar')).toHaveCount(0);
    await expect(workshop.getByRole('textbox', { name: 'فكرة المشروع' })).toHaveCount(0);
    await expect(workshop.getByRole('button', { name: /نسخ البرومبت|تحققت من النتيجة/ })).toHaveCount(0);
    await workshop.getByText('افتح فهرس خطوات الورشة', { exact: true }).press('Enter');
    const delayedIndex = workshop.getByRole('navigation', { name: 'أسماء خطوات الورشة' });
    await delayedIndex.locator('a[href="#step-scope"]').press('Enter');
    await expect(scope).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(card.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/اختر رحلة واحدة يمكن تنفيذها أولًا/);
    const original = card.getByRole('link', { name: /^تنزيل النص الأصلي بدون تفاصيل مشروعك:/ });
    await expect(original).toBeVisible();
    const [download] = await Promise.all([page.waitForEvent('download'), original.press('Enter')]);
    expect(download.suggestedFilename()).toBe('workshop-prompt-scope-original.txt');
    await scope.focus();
  } finally {
    release();
  }
  await expect(workshop.getByRole('textbox', { name: 'فكرة المشروع' })).toHaveValue('مشروع تجريبي للقراءة');
  await expect(workshop.getByRole('progressbar')).toBeVisible();
  await expect(card).toHaveAttribute('open', '');
  await expect(scope).toBeFocused();
  await expect(workshop.getByText(/هذه نسخة للقراءة/)).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBe(draft);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the ready workshop index opens a chosen prompt without marking it verified', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const progress = workshop.getByRole('progressbar');
  await expect(progress).toHaveAttribute('value', '0');
  await workshop.getByText('افتح فهرس خطوات الورشة', { exact: true }).press('Enter');
  const index = workshop.getByRole('navigation', { name: 'أسماء خطوات الورشة' });
  const scope = workshop.locator('#step-scope');
  const stepLink = index.locator('a[href="#step-scope"]');
  await stepLink.press('Enter');
  await expect(page).toHaveURL('/learn/production/start#step-scope');
  await expect(scope).toBeFocused();
  await expect(scope).toBeInViewport();
  await expect(scope.locator('..').getByRole('textbox', { name: 'نص البرومبت' })).toBeVisible();
  await expect(progress).toHaveAttribute('value', '0');
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('a direct step link opens the linked prompt without disclosing or changing saved marks', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const key = 'ai-agents:beginner-workshop:v1';
  const saved = JSON.stringify({ context: { idea: 'فكرة اصطناعية خاصة', stack: '', status: '' }, completed: ['idea'] });
  await page.addInitScript(({ key, saved }) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, saved);
  }, { key, saved });
  await page.goto('/learn/production/start#step-verify');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const progress = workshop.getByRole('progressbar');
  const verify = workshop.locator('#step-verify').locator('..');
  const scope = workshop.locator('#step-scope').locator('..');
  await expect(progress).toHaveAttribute('value', '1');
  await expect(verify.getByRole('textbox', { name: 'نص البرومبت' })).toBeVisible();
  await expect(scope).not.toHaveAttribute('open', '');
  const previous = page.url();
  expect(previous).not.toContain('?');
  await page.reload();
  await expect(verify.getByRole('textbox', { name: 'نص البرومبت' })).toBeVisible();
  await expect(progress).toHaveAttribute('value', '1');
  await expect(page).toHaveURL(previous);
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(saved);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a workshop step address leaves the sender draft and marks in the sender browser', async ({ browser, baseURL }) => {
  const sender = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 } });
  const reader = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 } });
  try {
    const page = await sender.newPage();
    const key = 'ai-agents:beginner-workshop:v1';
    const privateIdea = 'مسودة تجريبية للمرسل فقط';
    const saved = JSON.stringify({ context: { idea: privateIdea, stack: 'تجريبي', status: 'ملاحظة للمرسل فقط' }, completed: ['idea'] });
    await page.addInitScript(({ key, saved }) => localStorage.setItem(key, saved), { key, saved });
    await page.goto('/learn/production/start');
    const idea = page.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
    await expect(idea).toHaveValue(privateIdea);
    await page.getByText('افتح فهرس خطوات الورشة', { exact: true }).press('Enter');
    const index = page.getByRole('navigation', { name: 'أسماء خطوات الورشة' });
    await expect(index).toHaveAccessibleDescription(/الرابط ما بينقل فكرتك ولا ملاحظاتك ولا علامات التحقق/);
    await expect(index).toHaveAccessibleDescription(/مش بيانات الشخص اللي أرسل الرابط/);
    await index.locator('a[href="#step-design"]').press('Enter');
    await expect(page).toHaveURL('/learn/production/start#step-design');
    const url = new URL(page.url());
    expect(url.search).toBe('');
    expect(url.hash).toBe('#step-design');
    const recipientPage = await reader.newPage();
    await recipientPage.goto(url.href);
    const prompt = recipientPage.locator('#step-design').locator('..').getByRole('textbox', { name: 'نص البرومبت', exact: true });
    await expect(prompt).toBeVisible();
    await expect(prompt).not.toHaveValue(/مسودة تجريبية للمرسل فقط|ملاحظة للمرسل فقط/);
    await expect(recipientPage.getByRole('progressbar')).toHaveAttribute('value', '0');
    await expect(page.getByRole('progressbar')).toHaveAttribute('value', '1');
    await expect(idea).toHaveValue(privateIdea);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await reader.close();
    await sender.close();
  }
});

for (const route of ['/learn/production/start', '/learn/production/14']) {
  test(`holding Enter copies just once after the clipboard settles at ${route}`, async ({ page }) => {
    const { idea, copy, details } = await openWorkshop(page, route, 320);
    await idea.fill('متابعة حجز المختبر');
    const expected = await details.getByRole('textbox', { name: 'نص البرومبت' }).inputValue();
    const queued = () => page.evaluate(() => (window as ClipboardTestWindow).workshopCopyAttempts?.length);
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.focus();
    await page.keyboard.down('Enter');
    try {
      await page.keyboard.down('Enter');
      expect(await finish(page, true)).toBe(expected);
      await expect(details.getByRole('status')).toHaveText('تم النسخ');
      await expect(copy).toBeFocused();
      await page.keyboard.down('Enter');
      await page.keyboard.down('Enter');
      expect(await queued()).toBe(0);
      await expect(details.getByRole('status')).toHaveText('تم النسخ');
    } finally {
      await page.keyboard.up('Enter');
    }
    await copy.press('Enter');
    expect(await finish(page, false)).toBe(expected);
    const field = details.getByRole('textbox', { name: 'نص البرومبت' });
    await expect(field).toBeFocused();
    expect(await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(expected);
    expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

for(const route of ['/learn/production/start','/learn/production/14']){
  test('automatic workshop copies stay serialized across steps and context edits at '+route,async({page})=>{
    const {idea}=await openWorkshop(page,route,320);
    const guided=route.endsWith('/start');
    const first=page.locator(guided?'#step-idea':'#step-trace-flow').locator('..');
    const secondSummary=page.locator(guided?'#step-scope':'#step-review-change');
    const second=secondSummary.locator('..');
    const firstCopy=first.getByRole('button',{name:/^نسخ البرومبت:/});
    const secondCopy=second.getByRole('button',{name:/^نسخ البرومبت:/});
    const secondField=second.getByRole('textbox',{name:'نص البرومبت',exact:true});
    const queue=()=>page.evaluate(()=>(window as ClipboardTestWindow).workshopCopyAttempts?.map(attempt=>attempt.text));
    const before='فكرة تدريبية قديمة';
    const after='فكرة تدريبية جديدة';
    await idea.fill(before);
    const firstText=await first.getByRole('textbox',{name:'نص البرومبت'}).inputValue();
    await firstCopy.press('Enter');
    await expect.poll(queue).toEqual([firstText]);
    await secondSummary.press('Enter');
    await expect(secondField).toBeVisible();
    if(guided)await expect(first).not.toHaveAttribute('open','');
    else await expect(first).toHaveAttribute('open','');
    await idea.fill(after);
    const secondText=await secondField.inputValue();
    expect(firstText).toContain(before);
    expect(secondText).toContain(after);
    expect(secondText).not.toBe(firstText);
    await expect(secondCopy).toHaveAttribute('aria-disabled','true');
    await expect(secondCopy).toHaveAccessibleDescription(/في محاولة نسخ برومبت آخر لسه جارية/);
    await secondCopy.press('Enter');
    await expect(secondCopy).toBeFocused();
    expect(await queue()).toEqual([firstText]);
    // A native download can still be used without starting another copy.
    const custom=second.getByRole('link',{name:/^تنزيل النص المخصّص بتفاصيل مشروعك:/});
    const [file]=await Promise.all([page.waitForEvent('download'),custom.press('Enter')]);
    expect(readFileSync(await file.path(),'utf8')).toBe(secondText);
    expect(await queue()).toEqual([firstText]);
    await secondCopy.focus();
    expect(await finish(page,true)).toBe(firstText);
    await expect(secondCopy).not.toHaveAttribute('aria-disabled','true');
    await expect(secondCopy).toBeFocused();
    await expect(second.getByRole('status')).toBeEmpty();
    expect(await queue()).toEqual([]);
    await secondCopy.press('Enter');
    expect(await finish(page,false)).toBe(secondText);
    await expect(secondField).toBeFocused();
    await expect(second.getByRole('status')).toHaveText('النص محدّد لتنسخه يدويًا.');
    expect(await secondField.evaluate((el:HTMLTextAreaElement)=>el.value.slice(el.selectionStart,el.selectionEnd))).toBe(secondText);
    if(guided)await expect(page.getByRole('progressbar')).toHaveAttribute('value','0');
    expect(await page.evaluate(()=>localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
