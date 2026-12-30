import { expect, test, type Page } from '@playwright/test';
import { BACKEND_PROMPT_PROJECT_KEY } from '../src/lib/backendPromptProjectStorage';
import { BORROWHUB_PRESET } from '../src/lib/promptCustomizer';
import { readFile } from 'node:fs/promises';

async function openGenerator(page: Page) {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts#backend-generator');
  const generator = page.locator('#backend-generator');
  await expect(generator.getByRole('button', { name: 'إعادة تعيين', exact: true })).toBeEnabled();
  return {
    generator,
    name: generator.getByRole('textbox', { name: 'اسم المشروع', exact: true }),
    domain: generator.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true }),
    preview: generator.locator('[data-backend-prompt="1"] pre code'),
    status: generator.getByRole('status', { name: 'حالة حفظ بيانات المشروع' }),
  };
}

test('editing different backend fields in two open tabs preserves both stored values and previews', async ({ page, context }) => {
  const b = await context.newPage();
  const a = await openGenerator(page);
  const other = await openGenerator(b);
  await a.name.fill('Synthetic project A');
  await other.domain.fill('مشكلة تدريبية B');
  const stored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), BACKEND_PROMPT_PROJECT_KEY);
  expect(await stored()).toMatchObject({ projectName: 'Synthetic project A', domainSummary: 'مشكلة تدريبية B' });
  for (const tab of [a, other]) {
    await expect(tab.name).toHaveValue('Synthetic project A');
    await expect(tab.domain).toHaveValue('مشكلة تدريبية B');
    await expect(tab.preview).toContainText('Synthetic project A');
    await expect(tab.preview).toContainText('مشكلة تدريبية B');
  }
  await a.name.fill('');
  await expect(other.name).toHaveValue('');
  await expect(other.preview).toContainText('[PROJECT_NAME]');
  expect(await stored()).toMatchObject({ projectName: '', domainSummary: 'مشكلة تدريبية B' });
  const [file] = await Promise.all([b.waitForEvent('download'), other.generator.getByRole('button', { name: 'نزّل البرومبت 1 كملف خاص', exact: true }).press('Enter')]);
  expect(await readFile((await file.path())!, 'utf8')).toBe(await other.preview.textContent());
  await b.reload();
  await expect(other.name).toHaveValue('');
  await expect(other.domain).toHaveValue('مشكلة تدريبية B');
  await b.close();
});

test('a blocked write in another backend tab is not silently retried or replaced by other field updates', async ({ page, context }) => {
  const b = await context.newPage();
  const a = await openGenerator(page);
  const other = await openGenerator(b);
  await a.name.fill('Initial saved name');
  await expect(other.name).toHaveValue('Initial saved name');
  await b.evaluate(key => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, value) {
      if (k === key && document.documentElement.hasAttribute('data-block-generator')) throw new DOMException('Quota', 'QuotaExceededError');
      return write.call(this, k, value);
    };
    document.documentElement.setAttribute('data-block-generator', '');
  }, BACKEND_PROMPT_PROJECT_KEY);
  await other.name.fill('Pending unsaved B');
  await expect(other.status).toContainText('تعذّر حفظ تعديلات المشروع');
  await a.name.fill('Current saved A');
  await a.domain.fill('مجال محفوظ من A');
  await expect(other.name).toHaveValue('Pending unsaved B');
  await expect(other.domain).toHaveValue('مجال محفوظ من A');
  await expect(other.preview).toContainText('Pending unsaved B');
  const stored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), BACKEND_PROMPT_PROJECT_KEY);
  expect(await stored()).toMatchObject({ projectName: 'Current saved A', domainSummary: 'مجال محفوظ من A' });
  const retry = other.generator.getByRole('button', { name: 'أعد محاولة حفظ الحقول غير المحفوظة' });
  await expect(retry).toHaveAccessibleDescription(/قد تستبدل قيمة حُفظت في تبويب آخر/);
  await b.evaluate(() => document.documentElement.removeAttribute('data-block-generator'));
  await other.domain.fill('مجال محفوظ من B');
  expect(await stored()).toMatchObject({ projectName: 'Current saved A', domainSummary: 'مجال محفوظ من B' });
  await expect(other.name).toHaveValue('Pending unsaved B');
  await expect(retry).toBeVisible();
  await retry.press('Enter');
  await expect(retry).toHaveCount(0);
  await expect(a.name).toHaveValue('Pending unsaved B');
  await expect(a.domain).toHaveValue('مجال محفوظ من B');
  expect(await stored()).toMatchObject({ projectName: 'Pending unsaved B', domainSummary: 'مجال محفوظ من B' });
  await b.close();
});

test('a deliberate backend reset in one tab updates another without deleting an unrelated key', async ({ page, context }) => {
  const b = await context.newPage();
  const a = await openGenerator(page);
  const other = await openGenerator(b);
  await a.name.fill('Synthetic project for confirmed reset');
  await expect(other.name).toHaveValue('Synthetic project for confirmed reset');
  await page.evaluate(() => localStorage.setItem('unrelated-test', 'keep'));
  const reset = a.generator.getByRole('button', { name: 'إعادة تعيين', exact: true });
  await reset.press('Enter');
  const dialog = a.generator.getByRole('dialog', { name: 'تمسح حقول هذا المولّد؟' });
  await expect(dialog.getByRole('button', { name: 'خلّي حقولي', exact: true })).toBeFocused();
  await dialog.getByRole('button', { name: 'امسح الحقول وارجع للمثال', exact: true }).press('Enter');
  await expect(a.name).toHaveValue(BORROWHUB_PRESET.projectName);
  await expect(other.name).toHaveValue(BORROWHUB_PRESET.projectName);
  expect(await page.evaluate(key => localStorage.getItem(key), BACKEND_PROMPT_PROJECT_KEY)).toBeNull();
  expect(await b.evaluate(() => localStorage.getItem('unrelated-test'))).toBe('keep');
  await b.close();
});

test('remote backend field edit invalidates an older delayed copy without changing the downloaded prompt revision', async ({ page, context }) => {
  const b = await context.newPage();
  await b.addInitScript(() => {
    const writes: { text: string; finish: () => void }[] = [];
    Reflect.set(window, 'backendTabCopyWrites', writes);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (text: string) => new Promise<void>(finish => writes.push({ text, finish })) },
    });
  });
  const a = await openGenerator(page);
  const other = await openGenerator(b);
  await a.name.fill('First cross-tab backend');
  await expect(other.name).toHaveValue('First cross-tab backend');
  const copy = other.generator.getByRole('button', { name: 'نسخ البرومبت 1', exact: true });
  const status = other.generator.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true });
  const requested = () => b.evaluate(() => (Reflect.get(window, 'backendTabCopyWrites') as { text: string }[]).map(item => item.text));
  const finish = (index: number) => b.evaluate(i => Reflect.get(window, 'backendTabCopyWrites')[i].finish(), index);
  const old = await other.preview.textContent();
  await copy.press('Enter');
  await expect.poll(requested).toEqual([old]);
  await a.domain.fill('New cross-tab domain');
  await expect(other.preview).toContainText('New cross-tab domain');
  const latest = await other.preview.textContent();
  expect(latest).not.toBe(old);
  await finish(0);
  await expect(copy).toBeEnabled();
  await expect(status).toBeEmpty();
  const [download] = await Promise.all([b.waitForEvent('download'), other.generator.getByRole('button', { name: 'نزّل البرومبت 1 كملف خاص', exact: true }).press('Enter')]);
  expect(await readFile((await download.path())!, 'utf8')).toBe(latest);
  await copy.press('Enter');
  await expect.poll(requested).toEqual([old, latest]);
  await finish(1);
  await expect(status).toContainText('تم نسخ النص إلى الحافظة.');
  await b.close();
});

for (const action of ['reset', 'replace'] as const) {
  test(`stale generator ${action} confirmation cannot discard a newer project record`, async ({ page, context }) => {
    const b = await context.newPage();
    const a = await openGenerator(page);
    const other = await openGenerator(b);
    await a.name.fill('Reviewed synthetic project');
    await expect(other.name).toHaveValue('Reviewed synthetic project');
    const opener = a.generator.getByRole('button', { name: action === 'reset' ? 'إعادة تعيين' : 'مثال متجر Candy Loz', exact: true });
    const dialog = a.generator.getByRole('dialog');
    const confirm = dialog.getByRole('button', { name: action === 'reset' ? 'امسح الحقول وارجع للمثال' : 'استبدل الحقول بالمثال', exact: true });
    const stored = () => page.evaluate(key => localStorage.getItem(key), BACKEND_PROMPT_PROJECT_KEY);
    await page.evaluate(() => localStorage.setItem('unrelated-check', 'keep'));
    await opener.press('Enter');
    await expect(dialog.getByRole('button', { name: 'خلّي حقولي' })).toBeFocused();
    await other.name.fill('Newer project from B');
    await expect(a.name).toHaveValue('Newer project from B');
    const newer = await stored();
    await confirm.press('Enter');
    await expect(dialog).toHaveCount(0);
    expect(await stored()).toBe(newer);
    await expect(a.name).toHaveValue('Newer project from B');
    await expect(a.status).toContainText('تغيّرت النسخة المحفوظة');
    await expect(opener).toBeFocused();
    // A fresh confirmation is an explicit decision against the newer record.
    await opener.press('Enter');
    await confirm.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(a.name).toHaveValue(action === 'reset' ? 'BorrowHub' : 'Candy Loz');
    if (action === 'reset') expect(await stored()).toBeNull();
    else expect(JSON.parse((await stored())!).projectName).toBe('Candy Loz');
    expect(await page.evaluate(() => localStorage.getItem('unrelated-check'))).toBe('keep');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await b.close();
  });
}

test('stale reset preserves a pending local field and exact saved bytes even without a storage event', async ({ page }) => {
  const a = await openGenerator(page);
  await a.name.fill('Previously saved name');
  await page.evaluate(key => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, value) {
      if (k === key && document.documentElement.hasAttribute('data-block-generator')) throw new DOMException('Quota', 'QuotaExceededError');
      return write.call(this, k, value);
    };
    document.documentElement.setAttribute('data-block-generator', '');
  }, BACKEND_PROMPT_PROJECT_KEY);
  await a.domain.fill('Pending unsaved domain');
  const retry = a.generator.getByRole('button', { name: 'أعد محاولة حفظ الحقول غير المحفوظة' });
  await expect(retry).toBeVisible();
  const opener = a.generator.getByRole('button', { name: 'إعادة تعيين', exact: true });
  await opener.press('Enter');
  const dialog = a.generator.getByRole('dialog');
  const newer = '{"projectName":"New exact revision","domainSummary":"Saved domain","unknownField":true}';
  await page.evaluate(({ key, newer }) => {
    document.documentElement.removeAttribute('data-block-generator');
    // Same-document fixture deliberately emits no storage event.
    localStorage.setItem(key, newer);
  }, { key: BACKEND_PROMPT_PROJECT_KEY, newer });
  await dialog.getByRole('button', { name: 'امسح الحقول وارجع للمثال' }).press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  await expect(a.status).toContainText('تغيّرت النسخة المحفوظة');
  await expect(a.name).toHaveValue('New exact revision');
  await expect(a.domain).toHaveValue('Pending unsaved domain');
  await expect(a.preview).toContainText('Pending unsaved domain');
  await expect(retry).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), BACKEND_PROMPT_PROJECT_KEY)).toBe(newer);
  await retry.press('Enter');
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), BACKEND_PROMPT_PROJECT_KEY)).toMatchObject({
    projectName: 'New exact revision', domainSummary: 'Pending unsaved domain', unknownField: true,
  });
});

test('confirmation refuses reset if the reviewed record becomes unreadable', async ({ page }) => {
  const a = await openGenerator(page);
  await a.name.fill('Keep while read blocked');
  const opener = a.generator.getByRole('button', { name: 'إعادة تعيين', exact: true });
  await opener.press('Enter');
  const dialog = a.generator.getByRole('dialog');
  const readSaved = () => page.evaluate(key => localStorage.getItem(key), BACKEND_PROMPT_PROJECT_KEY);
  const original = await readSaved();
  await page.evaluate(key => {
    const get = Storage.prototype.getItem;
    Storage.prototype.getItem = function(k) {
      if (k === key && document.documentElement.hasAttribute('data-block-generator-read')) throw new DOMException('Denied', 'SecurityError');
      return get.call(this, k);
    };
    document.documentElement.setAttribute('data-block-generator-read', '');
  }, BACKEND_PROMPT_PROJECT_KEY);
  await dialog.getByRole('button', { name: 'امسح الحقول وارجع للمثال' }).press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(a.status).toContainText('تعذّرت إعادة قراءة النسخة المحفوظة');
  await expect(a.name).toHaveValue('Keep while read blocked');
  await page.evaluate(() => document.documentElement.removeAttribute('data-block-generator-read'));
  expect(await readSaved()).toBe(original);
  await opener.press('Enter');
  await dialog.getByRole('button', { name: 'امسح الحقول وارجع للمثال' }).press('Enter');
  expect(await readSaved()).toBeNull();
});
