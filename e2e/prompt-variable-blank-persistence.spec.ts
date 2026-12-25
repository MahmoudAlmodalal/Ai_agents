import { expect, test, type Locator } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { DEFAULT_PROJECT_PROFILE, getPromptVariableSchema, PILOT_PROMPT_SCHEMAS, LEARNER_PROFILE_STORAGE_KEY, PROMPT_VARIABLES_STORAGE_KEY } from '../src/lib/promptVariables';

const slug = 'prompt-01-grill-me-product-discovery';
const stitch = 'prompt-16-project-specific-stitch-master-prompt-generator';
const schema = getPromptVariableSchema(slug);
const keys = schema.variables.map(variable => variable.key);
const sample = {
  projectName: 'Synthetic Lab A',
  projectSummary: 'مشكلة تدريبية مختلفة\nاختبار السطر الثاني',
  targetAudience: 'فئة تجريبية لا مستخدمين حقيقيين',
  mvpScope: 'رحلة واحدة فقط',
  focusTopic: 'شاهد تدريبي منفصل',
};
const blank = { projectName: '', projectSummary: '', targetAudience: '', mvpScope: '', focusTopic: '' };
const finalValues = { ...blank, projectSummary: 'مشكلة جديدة بعد الإفراغ', focusTopic: '   ' };

async function verifyValues(fields: Locator[], values: Record<string, string>) {
  for (const [index, field] of fields.entries()) {
    const value = values[keys[index]];
    await expect(field, keys[index]).toHaveValue(value);
    if (!value.trim()) await expect(field).toHaveAccessibleDescription(/هذه الخانة فارغة؛ المعاينة تستخدم مثال القالب/);
    else await expect(field).not.toHaveAccessibleDescription(/هذه الخانة فارغة/);
  }
}

test('multiple intentionally blank shared and local prompt variables stay blank across edits and reload', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/prompts/' + slug);
  const panel = page.getByRole('region', { name: 'نص البرومبت وأدواته' });
  const variables = panel.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
  const preview = panel.locator('pre').last();
  await expect(variables).toBeEnabled();
  const original = (await preview.textContent())!;
  await variables.press('Enter');
  const fields = schema.variables.map(variable => panel.getByLabel(variable.label, { exact: true }));
  const stored = () => page.evaluate(({ profile, overrides }) => ({
    profile: JSON.parse(localStorage.getItem(profile) ?? '{}'),
    overrides: JSON.parse(localStorage.getItem(overrides) ?? '{}'),
  }), { profile: LEARNER_PROFILE_STORAGE_KEY, overrides: PROMPT_VARIABLES_STORAGE_KEY });

  for (const [index, field] of fields.entries()) await field.fill(sample[keys[index] as keyof typeof sample]);
  await verifyValues(fields, sample);
  await expect(preview).toHaveText(schema.interpolate(original, sample));
  // These are separate intentional user edits, not a reset of the profile.
  for (const field of fields) await field.fill('');
  const afterClearing = await stored();
  expect(afterClearing.profile).toMatchObject({ projectName: '', projectSummary: '', targetAudience: '', mvpScope: '' });
  expect(afterClearing.overrides[slug]).toMatchObject({ focusTopic: '' });
  await verifyValues(fields, blank);
  await expect(preview).toHaveText(schema.interpolate(original, blank));
  await expect(preview).toContainText(DEFAULT_PROJECT_PROFILE.projectName);
  await expect(preview).not.toContainText(sample.projectName);

  // Change one field and leave the other blanks intentionally blank. Whitespace
  // in a local override is kept in the field while its preview uses the example.
  await fields[1].fill(finalValues.projectSummary);
  await fields[4].fill(finalValues.focusTopic);
  await verifyValues(fields, finalValues);
  const exact = schema.interpolate(original, finalValues);
  await expect(preview).toHaveText(exact);
  await panel.getByRole('button', { name: 'نسخ البرومبت المخصص', exact: true }).press('Enter');
  await expect(panel.getByRole('status')).toContainText('تم نسخ البرومبت المخصص لمشروعك بنجاح.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(exact);
  const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('button', { name: 'نزّل النص المعدّل (خاص)' }).press('Enter')]);
  expect(download.suggestedFilename()).toBe(slug + '-private.txt');
  expect(await readFile(await download.path(), 'utf8')).toBe(exact);

  await page.reload();
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  await verifyValues(fields, finalValues);
  await expect(preview).toHaveText(exact);
  const persisted = await stored();
  expect(persisted.profile).toMatchObject({ projectName: '', projectSummary: finalValues.projectSummary, targetAudience: '', mvpScope: '' });
  expect(persisted.overrides[slug]).toMatchObject({ focusTopic: finalValues.focusTopic });

  await page.goto('/prompts/' + stitch);
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  await expect(panel.getByLabel('اسم المشروع', { exact: true })).toHaveValue('');
  await expect(panel.getByLabel('الفئة المستهدفة', { exact: true })).toHaveValue('');
  await expect(panel.getByLabel('الشاشة الممثلة الأولى', { exact: true })).toHaveValue(getPromptVariableSchema(stitch).variables[2].defaultValue);
  await panel.getByLabel('الشاشة الممثلة الأولى', { exact: true }).fill('شاشة تدريبية مستقلة');
  await page.goto('/prompts/' + slug);
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  await verifyValues(fields, finalValues);
  await expect(preview).toHaveText(exact);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const sampleSlug of [...Object.keys(PILOT_PROMPT_SCHEMAS), 'prompt-02-generate-prd-after-grill-me']) {
  test('exact empty-variable examples agree with first load and reset: ' + sampleSlug, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/prompts/' + sampleSlug);
    const panel = page.getByRole('region', { name: 'نص البرومبت وأدواته' });
    const switcher = panel.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
    await expect(switcher).toBeEnabled();
    await switcher.press('Enter');
    const preview = panel.locator('pre').last();
    const definitions = getPromptVariableSchema(sampleSlug).variables;
    const fields = definitions.map(v => panel.getByLabel(v.label, { exact: true }));
    const baseline = (await preview.textContent())!;
    for (const [i, field] of fields.entries()) {
      const definition = definitions[i];
      const example = definition.defaultValue;
      const fallback = panel.locator('#prompt-var-' + sampleSlug + '-' + definition.key + '-empty');
      await expect(field).toHaveValue(example);
      expect(baseline).toContain(example);
      await field.fill('قيمة تدريبية خاصة ' + definition.key);
      await expect(preview).toContainText('قيمة تدريبية خاصة ' + definition.key);
      await field.fill(i % 2 ? '   ' : '');
      await expect(field).toHaveValue(i % 2 ? '   ' : '');
      await expect(fallback.locator('bdi')).toHaveText(example);
      await expect(field).toHaveAccessibleDescription(/هذه الخانة فارغة؛ المعاينة تستخدم مثال القالب/);
      expect(await fallback.locator('bdi').textContent()).toBe(example);
      await expect.poll(() => preview.textContent()).toBe(baseline);
    }

    const stored = () => page.evaluate(({ profile, overrides, slug }) => ({
      global: JSON.parse(localStorage.getItem(profile) ?? '{}'),
      local: JSON.parse(localStorage.getItem(overrides) ?? '{}')[slug] ?? {},
      manual: localStorage.getItem('ai-agents-prompt-customizations-v1'),
    }), { profile: LEARNER_PROFILE_STORAGE_KEY, overrides: PROMPT_VARIABLES_STORAGE_KEY, slug: sampleSlug });
    const before = await stored();
    for (const [i, definition] of definitions.entries()) {
      expect((definition.isGlobal ? before.global : before.local)[definition.key]).toBe(i % 2 ? '   ' : '');
    }
    await panel.getByRole('button', { name: 'نسخ البرومبت المخصص', exact: true }).press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(baseline);
    const [file] = await Promise.all([page.waitForEvent('download'), panel.getByRole('button', { name: 'نزّل النص المعدّل (خاص)' }).press('Enter')]);
    expect(await readFile(await file.path(), 'utf8')).toBe(baseline);
    expect(await stored()).toEqual(before);
    await page.reload();
    await expect(switcher).toBeEnabled();
    await switcher.press('Enter');
    for (const [i, field] of fields.entries()) await expect(field).toHaveValue(i % 2 ? '   ' : '');
    await expect.poll(() => preview.textContent()).toBe(baseline);
    expect(await stored()).toEqual(before);
    const reset = panel.getByRole('button', { name: 'إعادة ضبط مدخلات هذا البرومبت', exact: true });
    if (definitions.some(v => !v.isGlobal)) {
      await reset.press('Enter');
      await panel.getByRole('button', { name: 'رجّع الخانات الخاصة', exact: true }).press('Enter');
      await expect(reset).toBeFocused();
      for (const [i, field] of fields.entries()) {
        await expect(field).toHaveValue(definitions[i].isGlobal ? (i % 2 ? '   ' : '') : definitions[i].defaultValue);
      }
      await expect.poll(() => preview.textContent()).toBe(baseline);
      const after = await stored();
      expect(after.global).toEqual(before.global);
      expect(after.local).toEqual({});
      expect(after.manual).toBe(before.manual);
    } else {
      await expect(reset).toHaveCount(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
