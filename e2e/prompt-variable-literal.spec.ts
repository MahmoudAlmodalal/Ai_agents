import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { getPromptVariableSchema, PILOT_PROMPT_SCHEMAS, LEARNER_PROFILE_STORAGE_KEY, PROMPT_VARIABLES_STORAGE_KEY } from '../src/lib/promptVariables';

for (const slug of [...Object.keys(PILOT_PROMPT_SCHEMAS), 'prompt-02-generate-prd-after-grill-me']) {
  test('literal prompt variable tokens survive preview, copy, file and transfer: ' + slug, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const route = '/prompts/' + slug;
    await page.goto(route);
    const panel = page.getByRole('region', { name: 'نص البرومبت وأدواته' });
    const selector = panel.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
    await expect(selector).toBeEnabled();
    const original = (await panel.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent())!;
    await selector.press('Enter');
    const preview = panel.locator('pre').last();
    const schema = getPromptVariableSchema(slug);
    const marker = (key: string) => '__MARKER_' + key + '_END__';
    const literal = (key: string) => 'نص ' + key + " $$ $& $` $' $1 $<name> [PROJECT_NAME]";
    const fields = schema.variables.map(v => panel.getByLabel(v.label, { exact: true }));
    for (const [i, field] of fields.entries()) {
      await field.fill(marker(schema.variables[i].key));
      await expect(preview).toContainText(marker(schema.variables[i].key));
    }
    let expected = (await preview.textContent())!;
    for (const [i, field] of fields.entries()) {
      const key = schema.variables[i].key;
      expect(expected).toContain(marker(key));
      expected = expected.split(marker(key)).join(literal(key));
      await field.fill(literal(key));
      await expect(field).toHaveValue(literal(key));
    }
    await expect.poll(() => preview.textContent()).toBe(expected);
    await expect(preview).not.toContainText('__MARKER_');
    const stored = () => page.evaluate(({ profile, overrides }) => ({
      profile: localStorage.getItem(profile),
      overrides: localStorage.getItem(overrides),
      manual: localStorage.getItem('ai-agents-prompt-customizations-v1'),
    }), { profile: LEARNER_PROFILE_STORAGE_KEY, overrides: PROMPT_VARIABLES_STORAGE_KEY });
    const before = await stored();
    await panel.getByRole('button', { name: 'نسخ البرومبت المخصص', exact: true }).press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('button', { name: 'نزّل النص المعدّل (خاص)' }).press('Enter'),
    ]);
    expect(file.suggestedFilename()).toBe(slug + '-private.txt');
    expect(await readFile(await file.path(), 'utf8')).toBe(expected);
    expect(await stored()).toEqual(before);
    await panel.getByRole('button', { name: 'نقل إلى التخصيص الحر للتعديل اليدوي' }).press('Enter');
    const editor = panel.getByRole('textbox', { name: /تخصيص منفصل/ });
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue(expected);
    expect(await stored()).toEqual(before);
    await panel.getByRole('button', { name: 'الأصل', exact: true }).press('Enter');
    expect(await panel.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent()).toBe(original);
    await page.reload();
    await expect(selector).toBeEnabled();
    await selector.press('Enter');
    for (const [i, field] of fields.entries()) await expect(field).toHaveValue(literal(schema.variables[i].key));
    await expect.poll(() => preview.textContent()).toBe(expected);
    expect(await stored()).toEqual(before);
    await expect(page).toHaveURL(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
