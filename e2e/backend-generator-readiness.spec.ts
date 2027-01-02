import { expect, test } from '@playwright/test';
import { BORROWHUB_PRESET, STUDENT_BACKEND_PROMPTS, renderPrompt } from '../src/lib/promptCustomizer';

for (const width of [320, 1280]) {
  test(`field completeness stays visible on collapsed backend prompts at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/prompts#backend-generator');
    const generator = page.locator('#backend-generator');
    const domain = generator.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true });
    await expect(domain).toBeEnabled();
    if (width === 320) await page.evaluate(() => document.documentElement.style.fontSize = '32px');
    const verify = async (variables: typeof BORROWHUB_PRESET) => {
      let ready = 0;
      for (const template of STUDENT_BACKEND_PROMPTS) {
        const result = renderPrompt(template, variables);
        const complete = !result.missingVariables.length && !result.unreplacedTokens.length;
        if (complete) ready++;
        const card = generator.locator(`[data-backend-prompt="${template.number}"]`);
        const status = card.locator('[data-prompt-completeness]');
        await expect(status).toBeVisible({ timeout: 5000 });
        if (complete) await expect(status).toHaveText('الحقول مكتملة، راجع النص');
        else {
          await expect(status).toContainText('غير مكتمل');
          if (result.missingVariables.length) await expect(status).toContainText(`حقول متبقية: ${result.missingVariables.length}`);
          if (result.unreplacedTokens.length) await expect(status).toContainText(`رموز غير مستبدلة: ${result.unreplacedTokens.length}`);
        }
        const described = (await status.textContent())!.replace(/\s+/g, ' ').trim();
        const copy = card.getByRole('button', { name: `نسخ البرومبت ${template.number}`, exact: true });
        await expect(copy).toHaveAccessibleDescription(described);
        const expand = card.getByRole('button', { name: /^(عرض|إخفاء) النص$/ });
        await expect(expand).toHaveAccessibleDescription(described);
        if (template.number > 1) await expect(expand).toHaveAttribute('aria-expanded', 'false');
        expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect((await expand.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      }
      await expect(generator.locator('[data-completeness-summary]')).toContainText(`${ready} / 9`);
      await expect(generator.locator('[data-completeness-summary]')).toContainText('لا يثبت صحة البرومبت');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    };
    await verify(BORROWHUB_PRESET);
    await domain.fill('');
    await generator.getByRole('textbox', { name: 'اسم تطبيق Django', exact: true }).fill('');
    await verify({ ...BORROWHUB_PRESET, domainSummary: '', appName: '' });
    await domain.fill(BORROWHUB_PRESET.domainSummary);
    await generator.getByRole('textbox', { name: 'اسم تطبيق Django', exact: true }).fill(BORROWHUB_PRESET.appName);
    await verify(BORROWHUB_PRESET);
  });
}
