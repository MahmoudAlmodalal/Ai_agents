import { expect, test, type Page } from '@playwright/test';
import { DEFAULT_PROJECT_PROFILE, LEARNER_PROFILE_STORAGE_KEY, PROMPT_VARIABLES_STORAGE_KEY, getPromptVariableSchema } from '../src/lib/promptVariables';

const discovery = 'prompt-01-grill-me-product-discovery';
const stitch = 'prompt-16-project-specific-stitch-master-prompt-generator';

async function openVariables(page: Page, slug: string) {
  await page.goto('/prompts/' + slug);
  const panel = page.getByRole('region', { name: 'نص البرومبت وأدواته' });
  const variables = panel.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  await expect(panel.getByRole('heading', { name: 'تخصيص البرومبت لمشروعك بالمتغيرات', exact: true })).toBeVisible();
  return { panel, name: panel.getByLabel('اسم المشروع', { exact: true }), preview: panel.locator('pre').last() };
}

test('open prompt tabs reflect shared edits and exact empty values without changing other local fields', async ({ context, page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const b = await context.newPage();
  await b.setViewportSize({ width: 320, height: 800 });
  const a = await openVariables(page, discovery);
  const other = await openVariables(b, stitch);
  const screen = other.panel.getByLabel('الشاشة الممثلة الأولى', { exact: true });
  const focus = a.panel.getByLabel('نقطة التركيز في المقابلة', { exact: true });
  await screen.fill('شاشة منفصلة في Stitch');
  await focus.fill('حدود تدريبية لمرحلة الاكتشاف');
  await a.name.fill('Synthetic project exact 01');
  await expect(other.name).toHaveValue('Synthetic project exact 01');
  await expect(other.preview).toContainText('Synthetic project exact 01');
  await expect(screen).toHaveValue('شاشة منفصلة في Stitch');
  await expect(focus).toHaveValue('حدود تدريبية لمرحلة الاكتشاف');
  // Also verify same-prompt local overrides in another tab, in isolation from Stitch.
  const c = await context.newPage();
  const same = await openVariables(c, discovery);
  await expect(same.panel.getByLabel('نقطة التركيز في المقابلة', { exact: true })).toHaveValue('حدود تدريبية لمرحلة الاكتشاف');
  await focus.fill('تركيز جديد لنفس البرومبت');
  await expect(same.panel.getByLabel('نقطة التركيز في المقابلة', { exact: true })).toHaveValue('تركيز جديد لنفس البرومبت');
  await expect(screen).toHaveValue('شاشة منفصلة في Stitch');
  await expect(other.preview).not.toContainText('تركيز جديد لنفس البرومبت');

  await other.name.fill('');
  await expect(a.name).toHaveValue('');
  await expect(same.name).toHaveValue('');
  await expect(a.name).toHaveAccessibleDescription(/هذه الخانة فارغة؛ المعاينة تستخدم مثال القالب/);
  await expect(a.preview).toContainText(DEFAULT_PROJECT_PROFILE.projectName);
  await expect(a.preview).not.toContainText('Synthetic project exact 01');
  await expect(screen).toHaveValue('شاشة منفصلة في Stitch');
  const profile = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), LEARNER_PROFILE_STORAGE_KEY);
  expect(profile.projectName).toBe('');
  const overrides = await b.evaluate(key => JSON.parse(localStorage.getItem(key)!), PROMPT_VARIABLES_STORAGE_KEY);
  expect(overrides[discovery].focusTopic).toBe('تركيز جديد لنفس البرومبت');
  expect(overrides[stitch].representativeScreen).toBe('شاشة منفصلة في Stitch');

  // Unrelated storage events cannot change the view or write the two records.
  await b.evaluate(() => localStorage.setItem('unrelated-course-test', 'ignored'));
  await expect(a.name).toHaveValue('');
  await expect(focus).toHaveValue('تركيز جديد لنفس البرومبت');
  await expect.poll(() => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), LEARNER_PROFILE_STORAGE_KEY)).toEqual(profile);
  await expect.poll(() => b.evaluate(key => JSON.parse(localStorage.getItem(key)!), PROMPT_VARIABLES_STORAGE_KEY)).toEqual(overrides);
  await expect(other.name).toBeFocused();
  const exact = await other.preview.textContent();
  await other.panel.getByRole('button', { name: 'نسخ البرومبت المخصص', exact: true }).press('Enter');
  await expect(other.panel.getByRole('status')).toContainText('تم نسخ البرومبت المخصص لمشروعك بنجاح.');
  expect(await b.evaluate(() => navigator.clipboard.readText())).toBe(exact);

  // A manually typed draft is independent even if shared saved fields change.
  await other.panel.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
  const manual = other.panel.getByRole('textbox', { name: /تخصيص منفصل/ });
  await manual.fill('مسودة يدوية غير محفوظة في تبويب B');
  await a.name.fill('New A value while B is editing');
  await expect(same.name).toHaveValue('New A value while B is editing');
  await expect(manual).toHaveValue('مسودة يدوية غير محفوظة في تبويب B');
  await other.panel.getByRole('button', { name: /^تخصيص بالمتغيرات/ }).press('Enter');
  await expect(other.name).toHaveValue('New A value while B is editing');
  await expect(other.preview).toContainText('New A value while B is editing');
  await other.panel.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
  await expect(manual).toHaveValue('مسودة يدوية غير محفوظة في تبويب B');

  // A malformed field from test storage cannot crash the other tab or cause
  // silent storage rewriting. The valid saved field remains unchanged.
  const malformed = JSON.stringify({ ...overrides, [stitch]: { ...overrides[stitch], representativeScreen: 17 } });
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), { key: PROMPT_VARIABLES_STORAGE_KEY, raw: malformed });
  await other.panel.getByRole('button', { name: /^تخصيص بالمتغيرات/ }).press('Enter');
  await expect(screen).toHaveValue(getPromptVariableSchema(stitch).variables[2].defaultValue);
  await expect(other.preview).toContainText('New A value while B is editing');
  await expect.poll(() => b.evaluate(key => localStorage.getItem(key), PROMPT_VARIABLES_STORAGE_KEY)).toBe(malformed);
  await other.panel.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
  await expect(manual).toHaveValue('مسودة يدوية غير محفوظة في تبويب B');
  await c.close();
  await b.close();
});

test('other-tab saves retain an unsaved field locally and require explicit retry before replacing stored value', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const b = await context.newPage();
  await b.setViewportSize({ width: 320, height: 800 });
  const a = await openVariables(page, discovery);
  const other = await openVariables(b, stitch);
  await a.name.fill('Shared starting value');
  await expect(other.name).toHaveValue('Shared starting value');

  await b.evaluate(key => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, value) {
      if (k === key && document.documentElement.hasAttribute('data-block-variable-writes')) throw new DOMException('test fixture blocked', 'QuotaExceededError');
      return write.call(this, k, value);
    };
    document.documentElement.setAttribute('data-block-variable-writes', '');
  }, LEARNER_PROFILE_STORAGE_KEY);
  const retry = other.panel.getByRole('button', { name: 'أعد محاولة حفظ المدخلات' });
  await other.name.fill('Unsaved B draft');
  await expect(retry).toBeVisible();
  await expect(other.preview).toContainText('Unsaved B draft');

  await a.name.fill('Saved A newer value');
  await a.panel.getByLabel('الفئات والمستخدمون المستهدفون', { exact: true }).fill('مستخدمون تجريبيون بعد التعديل');
  await expect(other.panel.getByLabel('الفئة المستهدفة', { exact: true })).toHaveValue('مستخدمون تجريبيون بعد التعديل');
  await expect(other.name).toHaveValue('Unsaved B draft');
  await expect(other.preview).toContainText('Unsaved B draft');
  await expect(other.preview).not.toContainText('Saved A newer value');
  await expect(retry).toHaveAccessibleDescription(/قد تستبدل قيمة حُفظت في تبويب آخر/);
  const readStored = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), LEARNER_PROFILE_STORAGE_KEY);
  expect((await readStored()).projectName).toBe('Saved A newer value');
  await b.evaluate(() => document.documentElement.removeAttribute('data-block-variable-writes'));
  // Unblocking storage alone is not consent to retry the old draft.
  expect((await readStored()).projectName).toBe('Saved A newer value');
  await retry.press('Enter');
  await expect(retry).toHaveCount(0);
  await expect(other.name).toBeFocused();
  await expect(a.name).toHaveValue('Unsaved B draft');
  await expect(a.preview).toContainText('Unsaved B draft');
  expect((await readStored()).projectName).toBe('Unsaved B draft');
  expect((await readStored()).targetAudience).toBe('مستخدمون تجريبيون بعد التعديل');
  await b.close();
});

test('a cross-tab field update invalidates delayed copy feedback from an older preview', async ({ page, context }) => {
  const b = await context.newPage();
  await b.setViewportSize({ width: 320, height: 800 });
  await b.addInitScript(() => {
    const writes: { text: string; finish: () => void }[] = [];
    Reflect.set(window, 'testVariableCopies', writes);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (text: string) => new Promise<void>(finish => writes.push({ text, finish })) },
    });
  });
  const a = await openVariables(page, discovery);
  const other = await openVariables(b, stitch);
  await a.name.fill('Old cross-tab preview');
  await expect(other.name).toHaveValue('Old cross-tab preview');
  const copy = other.panel.getByRole('button', { name: 'نسخ البرومبت المخصص', exact: true });
  const requested = () => b.evaluate(() => (Reflect.get(window, 'testVariableCopies') as { text: string }[]).map(item => item.text));
  const finish = (index: number) => b.evaluate(i => Reflect.get(window, 'testVariableCopies')[i].finish(), index);
  const oldPreview = await other.preview.textContent();
  await copy.press('Enter');
  await expect.poll(requested).toEqual([oldPreview]);
  await a.name.fill('New cross-tab preview');
  await expect(other.preview).toContainText('New cross-tab preview');
  await finish(0);
  await expect(copy).toBeEnabled();
  await expect(other.panel.getByRole('status')).not.toContainText('تم نسخ البرومبت المخصص لمشروعك بنجاح.');
  const newPreview = await other.preview.textContent();
  expect(newPreview).not.toBe(oldPreview);
  await copy.press('Enter');
  await expect.poll(requested).toEqual([oldPreview, newPreview]);
  await finish(1);
  await expect(other.panel.getByRole('status')).toContainText('تم نسخ البرومبت المخصص لمشروعك بنجاح.');
  await b.close();
});
