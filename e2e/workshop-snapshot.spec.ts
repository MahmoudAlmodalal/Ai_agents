import { expect, test, type Page } from '@playwright/test';
import { WORKSHOP_ARCHIVE_EXCLUSION, WORKSHOP_ARCHIVE_GUIDE_PATH } from '../src/lib/promptArchiveScope';

async function openWorkshop(page: Page) {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const remember = workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' });
  await expect(remember).toBeEnabled();
  const summary = workshop.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل', { exact: true });
  return { workshop, remember, summary, panel: summary.locator('..') };
}

test('downloads an exact readable workshop snapshot even if browser storage rejects changes', async ({ page }) => {
  await page.addInitScript(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === 'ai-agents:beginner-workshop:v1') throw new Error('Storage denied');
      return save.call(this, key, value);
    };
  });
  const { workshop, remember, summary, panel } = await openWorkshop(page);
  await summary.press('Enter');
  const downloadButton = panel.getByRole('button', { name: 'تنزيل الملخّص النصي' });
  await expect(downloadButton).toBeDisabled();
  await expect(downloadButton).toHaveCSS('opacity', '0.5');
  await expect(panel).toContainText('النص والعلامات الظاهرة حاليًا');
  await workshop.getByRole('textbox', { name: 'فكرة المشروع' }).fill('مواعيد معمل الجامعة');
  await workshop.getByRole('textbox', { name: 'آخر خطوة أنجزتها' }).fill('حددت المستخدم\nوجرّبت الرحلة على الورق');
  await remember.check();
  await expect(workshop.getByRole('alert')).toContainText('المتصفح ما سمح بحفظ التغييرات الجديدة');
  await workshop.getByRole('button', { name: 'تحققت من النتيجة، كمّل' }).click();
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toHaveValue(/\[✓\] ١\. حوّل فكرتك/);
  await expect(preview).toHaveValue(/لا يستعيد التقدّم في الموقع/);
  const downloaded = page.waitForEvent('download');
  await downloadButton.click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe('project-workshop-notes.txt');
  const stream = await file.createReadStream();
  if (!stream) throw new Error('Expected a readable downloaded text file');
  const parts: Buffer[] = [];
  for await (const part of stream) parts.push(Buffer.from(part));
  expect(Buffer.concat(parts).toString('utf8')).toBe(await preview.inputValue());
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('does not claim a download when blobs are blocked and keeps manual selection available', async ({ page }) => {
  await page.addInitScript(() => {
    const create = URL.createObjectURL;
    URL.createObjectURL = function (blob: Blob) {
      if (blob.type === 'text/plain;charset=utf-8') throw new Error('Blob download blocked');
      return create.call(URL, blob);
    };
  });
  const { workshop, remember, summary, panel } = await openWorkshop(page);
  await workshop.getByRole('textbox', { name: 'فكرة المشروع' }).fill('لوحة متابعة الواجبات');
  await summary.press('Enter');
  await panel.getByRole('button', { name: 'تنزيل الملخّص النصي' }).press('Enter');
  await expect(panel.getByRole('status')).toContainText('تعذّر تجهيز التنزيل');
  await panel.getByRole('button', { name: 'تحديد الملخّص للنسخ' }).press('Enter');
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toBeFocused();
  expect(await preview.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(await preview.inputValue());
  await expect(remember).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
});

test('changing the project retains manual marks and includes their scope in the actual download', async ({ page }) => {
  const { workshop, remember, summary, panel } = await openWorkshop(page);
  const idea = workshop.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
  await idea.fill('مشروع ألف: مواعيد المختبر');
  const first = workshop.locator('details[data-prompt-step]').first();
  await first.getByRole('button', { name: 'تحققت من النتيجة، كمّل', exact: true }).press('Enter');
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
  await idea.fill('مشروع باء: قائمة قراءة');
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
  await expect(workshop.getByRole('progressbar')).toHaveAccessibleDescription(/إذا غيّرت المشروع أو شرطًا كان أساس الفحص/);
  await summary.press('Enter');
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toHaveValue(/مشروع باء: قائمة قراءة/);
  await expect(preview).not.toHaveValue(/مشروع ألف/);
  await expect(preview).toHaveValue(/خطوة الاستئناف المقترحة حسب العلامات الظاهرة: ٢\. حدّد أول نسخة صغيرة/);
  await expect(preview).toHaveValue(/مش تقييمًا لجهوزية مشروعك/);
  await expect(preview).toHaveValue(/راجع العلامات المعنيّة وألغِ اللي ما عاد ينطبق\.[\s\S]*\[✓\]/);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('button', { name: 'تنزيل الملخّص النصي' }).press('Enter'),
  ]);
  const parts: Uint8Array[] = [];
  for await (const part of await file.createReadStream()) parts.push(part);
  expect(Buffer.concat(parts).toString('utf8')).toBe(await preview.inputValue());
  await first.locator('summary').press('Enter');
  await first.getByRole('button', { name: 'إلغاء علامة التحقق' }).press('Enter');
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '0');
  await expect(remember).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const conflict of [false, true]) {
  test(`explicit retry preserves workshop text and checks the stored revision (conflict ${conflict})`, async ({ page }) => {
    const key = 'ai-agents:beginner-workshop:v1';
    await page.addInitScript((key) => {
      const save = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name: string, value: string) {
        if (name === key && sessionStorage.getItem('test-workshop-write-block') === 'yes') {
          throw new DOMException('Test refusal', 'QuotaExceededError');
        }
        return save.call(this, name, value);
      };
    }, key);
    const { workshop, remember } = await openWorkshop(page);
    const idea = workshop.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
    await idea.fill('نسخة محفوظة أولى');
    await remember.check();
    await expect.poll(() => page.evaluate(key => localStorage.getItem(key), key)).toContain('نسخة محفوظة أولى');
    await page.evaluate(() => sessionStorage.setItem('test-workshop-write-block', 'yes'));
    await idea.fill('تعديل أحدث في الجلسة');
    const retry = workshop.getByRole('button', { name: 'أعد محاولة حفظ التغييرات' });
    await expect(retry).toBeVisible();
    expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await retry.press('Enter');
    await expect(retry).toBeFocused();
    await expect(workshop.getByRole('alert')).toContainText('آخر تعديل ظاهر هون بس');
    await expect(idea).toHaveValue('تعديل أحدث في الجلسة');
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toContain('نسخة محفوظة أولى');
    await page.evaluate(({ key, conflict }) => {
      sessionStorage.removeItem('test-workshop-write-block');
      if (!conflict) return;
      const draft = JSON.parse(localStorage.getItem(key)!);
      draft.context.idea = 'نسخة أخرى محفوظة';
      localStorage.setItem(key, JSON.stringify(draft));
    }, { key, conflict });
    await retry.press('Enter');
    await expect(retry).toHaveCount(0);
    await expect(idea).toHaveValue('تعديل أحدث في الجلسة');
    if (conflict) {
      await expect(workshop.getByRole('alert')).toContainText('في نسخة أحدث محفوظة');
      await expect(workshop.getByRole('button', { name: 'افتح ملخّص الجلسة الحالية' })).toBeFocused();
      expect(await page.evaluate(key => localStorage.getItem(key), key)).toContain('نسخة أخرى محفوظة');
    } else {
      await expect(remember).toBeFocused();
      await expect(workshop.getByText('انحفظت التغييرات على هذا المتصفح.', { exact: true })).toBeVisible();
      expect(await page.evaluate(key => localStorage.getItem(key), key)).toContain('تعديل أحدث في الجلسة');
      await page.reload();
      await expect(idea).toHaveValue('تعديل أحدث في الجلسة');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}

test('a workshop mark does not fill or replace the evidence sheet opened in a separate tab', async ({ page }) => {
  const { workshop, summary, panel } = await openWorkshop(page);
  const key = 'ai-agents:beginner-workshop:v1';
  const marker = 'فكرة خاصة غير محفوظة';
  const idea = workshop.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
  await idea.fill(marker);
  await workshop.getByRole('button', { name: 'تحققت من النتيجة، كمّل', exact: true }).press('Enter');
  await summary.press('Enter');
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toHaveValue(new RegExp(marker));
  const link = panel.getByRole('link', { name: 'افتح قالب دليل الاختبار في تبويب جديد', exact: true });
  await expect(link).toHaveAccessibleDescription(/علامة الخطوة أو الملخّص مش نتيجة فحص.*لم يُنفّذ/);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [target] = await Promise.all([page.waitForEvent('popup'), link.press('Enter')]);
  await expect(target).toHaveURL('/learn/production/15#qa-evidence-worksheet');
  const worksheet = target.locator('#qa-evidence-worksheet').locator('..').getByRole('textbox', { name: 'قالب Markdown' });
  await expect(worksheet).toBeVisible();
  await expect(worksheet).not.toHaveValue(new RegExp(marker));
  await expect(page).toHaveURL('/learn/production/start');
  await expect(idea).toHaveValue(marker);
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await target.close();
});

test('held Enter marks one workshop step without closing the next step', async ({ page }) => {
  const { workshop, remember } = await openWorkshop(page);
  const idea = workshop.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
  await idea.fill('فكرة تدريب محلية');
  const steps = workshop.locator('details[data-prompt-step]');
  const first = steps.first();
  const next = steps.nth(1);
  const nextSummary = next.locator('summary');
  const progress = workshop.getByRole('progressbar');
  await first.getByRole('button', { name: 'تحققت من النتيجة، كمّل', exact: true }).focus();
  await page.keyboard.down('Enter');
  await expect(nextSummary).toBeFocused();
  await expect(next).toHaveAttribute('open', '');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(next).toHaveAttribute('open', '');
  await expect(nextSummary).toBeFocused();
  await expect(progress).toHaveAttribute('value', '1');
  await expect(next.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/فكرة تدريب محلية/);

  await page.keyboard.press('Enter');
  await expect(next).not.toHaveAttribute('open');
  await page.keyboard.press('Enter');
  await expect(next).toHaveAttribute('open', '');
  await expect(progress).toHaveAttribute('value', '1');
  await expect(remember).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('all workshop marks leave an evidence review, not a readiness claim, in the note', async ({ page }) => {
  const key = 'ai-agents:beginner-workshop:v1';
  const record = JSON.stringify({ context: { idea: 'مشروع تجريبي', stack: '', status: 'إعادة الحفظ بعد التحديث لم تُفحص' },
    completed: ['idea', 'scope', 'design', 'setup', 'build', 'verify', 'handoff'] });
  await page.addInitScript(({ key, record }) => localStorage.setItem(key, record), { key, record });
  const { workshop, summary, panel } = await openWorkshop(page);
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '7');
  const review = workshop.getByRole('button', { name: 'راجع الملخّص بعد آخر علامة', exact: true });
  await expect(review).toHaveAccessibleDescription(/شو جرّبت فعليًا، وعلى أي نسخة، وشو لسه ما اتفحص/);
  expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await review.press('Enter');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await expect(panel).toHaveAttribute('open', '');
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toHaveValue(/إعادة الحفظ بعد التحديث لم تُفحص/);
  await expect(preview).toHaveValue(/كل الخطوات عليها علامة ذاتية\. راجع دليل آخر تجربة وما لم يُفحص قبل التسليم/);
  await expect(preview).not.toHaveValue(/خطوة الاستئناف المقترحة حسب العلامات الظاهرة:/);
  await expect(panel.getByRole('link', { name: /^افتح خطوة الاستئناف:/ })).toHaveCount(0);
  const [file] = await Promise.all([page.waitForEvent('download'), panel.getByRole('button', { name: 'تنزيل الملخّص النصي' }).press('Enter')]);
  const parts: Uint8Array[] = [];
  for await (const part of await file.createReadStream()) parts.push(part);
  expect(Buffer.concat(parts).toString('utf8')).toBe(await preview.inputValue());
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(record);
});

test('the snapshot resumes the first unmarked prompt without marking or saving it', async ({ page }) => {
  const { workshop, remember, summary, panel } = await openWorkshop(page);
  const note = workshop.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
  await expect(workshop.getByRole('button', { name: 'راجع الملخّص بعد آخر علامة', exact: true })).toHaveCount(0);
  await note.fill('مثال مسودة: وصفت المشكلة');
  await workshop.getByRole('button', { name: 'تحققت من النتيجة، كمّل', exact: true }).press('Enter');
  await summary.press('Enter');
  const resume = panel.getByRole('link', { name: 'افتح خطوة الاستئناف: ٢. حدّد أول نسخة صغيرة', exact: true });
  await expect(resume).toHaveAccessibleDescription(/ما بيغيّر النص ولا بيسجّل تحقق/);
  expect((await resume.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const target = workshop.locator('#step-scope');
  for (let attempt = 0; attempt < 2; attempt++) {
    await resume.press('Enter');
    await expect(page).toHaveURL('/learn/production/start#step-scope');
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await expect(target.locator('..').getByRole('textbox', { name: 'نص البرومبت', exact: true })).toHaveValue(/مثال مسودة: وصفت المشكلة/);
    if (!attempt) {
      await target.press('Enter');
      await expect(target.locator('..')).not.toHaveAttribute('open', '');
    }
  }
  await expect(remember).not.toBeChecked();
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
  await expect(note).toHaveValue('مثال مسودة: وصفت المشكلة');
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


for (const javaScriptEnabled of [true,false]) {
  test(`dashboard opens separate workshop export guidance without starting a download (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({baseURL, javaScriptEnabled, viewport:{width:320,height:820}});
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      if (javaScriptEnabled) await page.addInitScript(() => {
        localStorage.setItem('ai-agents:beginner-workshop:v1', JSON.stringify({context:{idea:'SYNTHETIC SAVED WORKSHOP',stack:'',status:''},completed:['idea']}));
      });
      await page.goto('/dashboard');
      const link = page.getByRole('link', {name:'افتح دليل تنزيل ملخّص ورشة البداية', exact:true});
      await expect(link).toBeVisible();
      await expect(link).toHaveAccessibleDescription(WORKSHOP_ARCHIVE_EXCLUSION);
      await link.press('Enter');
      await expect(page).toHaveURL(WORKSHOP_ARCHIVE_GUIDE_PATH);
      const guide = page.getByRole('region',{name:'وين تحتفظ بملخّص ورشة البداية؟'});
      await expect(guide).toBeVisible();
      await expect(guide).toContainText(WORKSHOP_ARCHIVE_EXCLUSION);
      if (javaScriptEnabled) {
        const summary = guide.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل',{exact:true});
        await summary.press('Enter');
        await expect(guide.getByRole('textbox',{name:'نص ملخّص الورشة'})).toHaveValue(/SYNTHETIC SAVED WORKSHOP/);
      } else {
        await expect(guide).toContainText('تنزيل ملخّص النص والعلامات يحتاج JavaScript');
        await expect(guide.getByRole('button',{name:'تنزيل الملخّص النصي'})).toHaveCount(0);
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
