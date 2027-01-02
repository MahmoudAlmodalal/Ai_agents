import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { VARIABLE_PLACEHOLDERS } from '../src/lib/promptCustomizer';

test.describe('Prompt Library Journey', () => {
  test('searches, filters, opens a prompt by keyboard, and copies the complete text', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/prompts');
    await expect(page.getByRole('heading', { level: 1, name: 'مكتبة البرومبتات' })).toBeVisible();

    const cards = page.locator('#prompt-catalog a[href^="/prompts/"]');
    const fullLibraryCount = await cards.count();
    await expect(page.getByTestId('prompt-library-count')).toContainText(`${fullLibraryCount} نصًا قابلًا للنسخ`);
    expect(fullLibraryCount).toBeGreaterThan(30);

    const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
    await search.fill('User Flow');
    await expect(cards.filter({ hasText: 'User Flow' }).first()).toBeVisible();
    await expect(page.getByText(/يعرض \d+ من/)).toBeVisible();

    await search.fill('');
    await page.getByLabel('صفِّ حسب نوع العملية').selectOption('توليد مخطط');
    await expect(cards.first()).toBeVisible();
    await expect(cards.first()).toContainText('توليد مخطط');

    await page.getByLabel('صفِّ حسب نوع العملية').selectOption('all');
    const firstPromptCard = page.locator('a[href="/prompts/prompt-01-grill-me-product-discovery"]');
    await firstPromptCard.focus();
    await firstPromptCard.press('Enter');
    await expect(page).toHaveURL(/\/prompts\/prompt-01-grill-me-product-discovery$/);

    const promptBody = page.getByLabel('نص البرومبت الأصلي', { exact: true });
    const fullPromptText = await promptBody.textContent();
    const copyButton = page.getByRole('button', { name: 'نسخ النسخة المحددة' });
    await expect(copyButton).toHaveAccessibleDescription('بينسخ النص الأصلي كما هو، بدون مدخلات مشروعك أو تخصيصك.');
    await expect(copyButton).toBeVisible();
    await copyButton.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('تم نسخ النص الكامل للنسخة المحددة.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(fullPromptText);

    await expect(page.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true })).toHaveAttribute('href', '/learn/project-idea-mvp');
  });

  test('reports a clipboard failure instead of claiming the prompt was copied', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => { throw new Error('permission denied'); } },
      });
      document.execCommand = () => false;
    });
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    await page.getByRole('button', { name: 'نسخ النسخة المحددة' }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('النص الكامل ظاهر؛ حدده وانسخه يدويًا');
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).not.toContainText('تم نسخ النص الكامل للنسخة المحددة.');
  });

  test('copies the complete selected prompt through the legacy clipboard fallback when the Clipboard API is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
      document.execCommand = (command: string) => {
        (window as typeof window & { legacyCopiedText?: string }).legacyCopiedText = document.querySelector('textarea')?.value;
        return command === 'copy';
      };
    });
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    const fullText = await page.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent();
    await page.getByRole('button', { name: 'نسخ النسخة المحددة' }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('تم نسخ النص الكامل للنسخة المحددة.');
    expect(await page.evaluate(() => (window as typeof window & { legacyCopiedText?: string }).legacyCopiedText)).toBe(fullText);
  });

  test('links the deployment example to the canonical backend and database topic', async ({ page }) => {
    await page.goto('/prompts/stage-example-deployment');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مثال مرحلي: النشر');
    const relatedTopics = page.getByRole('heading', { name: 'الموضوعات المرتبطة' }).locator('xpath=..');
    const deploymentTopic = relatedTopics.getByRole('link', { name: 'نشر Backend وربطه بقاعدة البيانات', exact: true });
    await expect(deploymentTopic).toHaveAttribute('href', '/learn/backend-database-deployment');
    await deploymentTopic.click();
    await expect(page).toHaveURL(/\/learn\/backend-database-deployment$/, { timeout: 30000 });
  });

  test('search-to-edit-to-copy: switches original/custom, saves, survives reload, and resets cleanly', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/prompts');

    const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
    await search.fill('Grill Me');
    const targetCard = page.locator('a[href="/prompts/prompt-01-grill-me-product-discovery"]');
    await expect(targetCard).toBeVisible();
    await targetCard.click();
    await expect(page).toHaveURL(/\/prompts\/prompt-01-grill-me-product-discovery$/);

    const originalPre = page.getByLabel('نص البرومبت الأصلي', { exact: true });
    const originalText = await originalPre.textContent();
    expect(originalText).toBeTruthy();

    // Copy original version
    await page.getByRole('button', { name: 'نسخ النسخة المحددة' }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('تم نسخ النص الكامل للنسخة المحددة.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(originalText);

    // Switch to custom mode
    await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
    const editor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
    await expect(editor).toBeVisible();
    await expect(editor).toHaveValue(originalText!);

    // Edit custom text for learner project
    const customText = `${originalText}\n\n# Learner Project Customization\nFocus on BorrowHub equipment inventory.`;
    await editor.fill(customText);

    // Switch back to original mode to verify original source text is preserved
    await page.getByRole('button', { name: 'الأصل', exact: true }).click();
    await expect(page.getByLabel('نص البرومبت الأصلي', { exact: true })).toHaveText(originalText!);
    await page.getByRole('button', { name: 'نسخ النسخة المحددة' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(originalText);

    // Switch back to custom mode, verify draft is preserved
    await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
    await expect(editor).toHaveValue(customText);

    // Save customization explicitly
    await page.getByRole('button', { name: 'حفظ التخصيص' }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('حُفظ هذا التخصيص محليًا');

    // Copy selected custom version
    await page.getByRole('button', { name: 'نسخ النسخة المحددة' }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('تم نسخ النص الكامل للنسخة المحددة.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(customText);

    // Reload page and verify custom text is retained
    await page.reload();
    await expect(page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت')).toHaveValue(customText);

    // Safe first action does not discard either the stored text or current typing.
    const unsaved = `${customText}\nمسودة ما لازم تروح لما ألغي`;
    await editor.fill(unsaved);
    const reset = page.getByRole('button', { name: 'إعادة إلى الأصل وحذف التخصيص' });
    await reset.press('Enter');
    const confirmation = page.getByRole('region', { name: 'تأكيد حذف التخصيص', exact: true });
    const cancel = confirmation.getByRole('button', { name: 'إلغاء الحذف', exact: true });
    await expect(cancel).toBeFocused();
    await expect(confirmation).toContainText('أي تعديل غير محفوظ');
    await expect(editor).toHaveValue(unsaved);
    await page.keyboard.press('Escape');
    await expect(confirmation).toHaveCount(0);
    await expect(reset).toBeFocused();
    await expect(editor).toHaveValue(unsaved);
    await page.reload();
    await expect(editor).toHaveValue(customText);
    await reset.press('Enter');
    await expect(cancel).toBeFocused();
    await confirmation.getByRole('button', { name: 'احذف التخصيص الآن', exact: true }).press('Enter');
    await expect(page.getByRole('button', { name: 'الأصل', exact: true })).toBeFocused();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('عادت النسخة المحددة إلى النص الأصلي وحُذف تخصيص هذا البرومبت.');
    await expect(page.getByLabel('نص البرومبت الأصلي', { exact: true })).toHaveText(originalText!);

    // Reload and verify clean return to original
    await page.reload();
    await expect(page.getByLabel('نص البرومبت الأصلي', { exact: true })).toHaveText(originalText!);
  });

  test('an edited or copied unsaved draft is not presented as the last saved customization', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    const original = await page.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent();
    await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
    const editor = page.getByRole('textbox', { name: 'تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت' });
    const save = page.getByRole('button', { name: 'حفظ التخصيص', exact: true });
    const box = (await save.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.width).toBeGreaterThanOrEqual(44);
    await expect(save).toHaveAccessibleDescription(/لهذا البرومبت فقط في المتصفح على هذا الجهاز/);
    const dirty = page.getByText('في تعديلات غير محفوظة. نسخها للحافظة ما بيحفظها.', { exact: true });
    const clean = page.getByText('المسودة الحالية تطابق التخصيص المحفوظ على هذا المتصفح.', { exact: true });
    const saved = 'نسخة تدريبية محفوظة';
    const changed = 'تعديل تجريبي للنسخ فقط';
    await expect(page.getByText('ما في تخصيص محفوظ لهذا البرومبت حتى الآن.', { exact: true })).toBeVisible();
    const compare = page.getByText('اعرض الأصل الحالي بجانب تخصيصك', { exact: true });
    const preview = page.getByLabel('معاينة الأصل الحالي للمقارنة', { exact: true });
    await expect(compare).toHaveCount(0);
    await editor.fill(saved);
    await expect(compare).toBeVisible();
    await expect(dirty).toBeVisible();
    await save.press('Enter');
    await expect(clean).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'حُفظ هذا التخصيص محليًا' })).toBeVisible();
    await editor.fill(changed);
    await expect(dirty).toBeVisible();
    await expect(clean).toHaveCount(0);
    await expect(page.getByRole('status').filter({ hasText: 'حُفظ هذا التخصيص محليًا' })).toHaveCount(0);
    const copy = page.getByRole('button', { name: 'نسخ النسخة المحددة', exact: true });
    await expect(copy).toHaveAccessibleDescription(/النص الحالي من المحرّر، بما فيه التعديلات غير المحفوظة.*النسخ ما بيحفظ التخصيص/);
    const savedBeforeComparison = await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'));
    expect((await compare.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(preview).toBeHidden();
    await compare.press('Enter');
    await expect(compare).toBeFocused();
    await expect(preview).toBeVisible();
    expect(await preview.textContent()).toBe(original);
    await expect(editor).toHaveValue(changed);
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBe(savedBeforeComparison);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const comparePanel = compare.locator('..');
    const copyOriginal = comparePanel.getByRole('button', { name: 'نسخ الأصل: معاينة المقارنة', exact: true });
    expect((await copyOriginal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copyOriginal.press('Enter');
    await expect(copyOriginal).toBeFocused();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(original);
    await expect(comparePanel.getByRole('status')).toContainText('تم نسخ البرومبت');
    await expect(editor).toHaveValue(changed);
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBe(savedBeforeComparison);
    await copy.press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(changed);
    await expect(dirty).toBeVisible();
    const custom = page.getByRole('button', { name: 'تخصيصي', exact: true });
    const warning = page.getByRole('status').filter({ hasText: 'في تعديلات غير محفوظة في «تخصيصي»' });
    const savedBeforeSwitch = await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'));
    for (const name of [/^الأصل$/, /^تخصيص بالمتغيرات/]) {
      await page.getByRole('button', { name }).press('Enter');
      await expect(warning).toBeVisible();
      await expect(custom).toHaveAccessibleDescription(/التبديل بين النسخ ما بحفظها/);
      await expect(editor).toHaveCount(0);
      const returnToDraft = page.getByRole('button', { name: 'ارجع لمسودتي غير المحفوظة', exact: true });
      await expect(returnToDraft).toHaveAccessibleDescription(/التبديل بين النسخ ما بحفظها/);
      expect((await returnToDraft.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await returnToDraft.press('Enter');
      await expect(warning).toHaveCount(0);
      await expect(returnToDraft).toHaveCount(0);
      await expect(editor).toBeFocused();
      await expect(editor).toBeInViewport();
      await expect(editor).toHaveValue(changed);
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBe(savedBeforeSwitch);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    await page.reload();
    await expect(editor).toHaveValue(saved);
    await expect(clean).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'تغير النص الأصلي منذ حفظ هذا التخصيص' })).toHaveCount(0);
    await expect(preview).toBeHidden();
    await compare.press('Enter');
    await expect(preview).toBeVisible();
    expect(await preview.textContent()).toBe(original);
    await expect(editor).toHaveValue(saved);
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBe(savedBeforeComparison);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('ignores delayed copy feedback after switching prompt versions and never falls back with stale text', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.addInitScript(() => {
      const requests: { text: string; resolve: () => void; reject: () => void }[] = [];
      Object.assign(window, { promptCopyRequests: requests, legacyCopyCalls: 0 });
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: (text: string) => new Promise<void>((resolve, reject) => {
          requests.push({ text, resolve, reject: () => reject(new Error('Denied')) });
        }) },
      });
      document.execCommand = () => {
        const state = window as unknown as { legacyCopyCalls: number };
        state.legacyCopyCalls += 1;
        return true;
      };
    });
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    const copy = page.getByRole('button', { name: 'نسخ النسخة المحددة', exact: true });
    const pending = page.getByRole('button', { name: 'جارٍ النسخ…' });
    const success = page.getByRole('button', { name: 'تم النسخ', exact: true });
    const custom = page.getByRole('button', { name: 'تخصيصي', exact: true });
    const original = page.getByRole('button', { name: 'الأصل', exact: true });
    const settle = (index: number, outcome: 'resolve' | 'reject') => page.evaluate(([i, method]) => {
      (window as unknown as { promptCopyRequests: Record<'resolve' | 'reject', () => void>[] }).promptCopyRequests[i][method]();
    }, [index, outcome] as const);

    await copy.click();
    await expect(pending).toBeDisabled();
    await custom.click();
    await original.click();
    await settle(0, 'resolve');
    await expect(copy).toBeEnabled();
    await expect(success).toHaveCount(0);

    await copy.click();
    await custom.click();
    const editor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
    await editor.fill('مسودة حديثة');
    await expect(pending).toBeDisabled();
    await settle(1, 'reject');
    await expect(copy).toBeEnabled();
    await expect(editor).toBeFocused();
    await expect(page.getByText('تعذر النسخ من هذا المتصفح.', { exact: false })).toHaveCount(0);
    expect(await page.evaluate(() => (window as unknown as { legacyCopyCalls: number }).legacyCopyCalls)).toBe(0);

    await copy.click();
    await settle(2, 'resolve');
    await expect(success).toBeVisible();
    expect(await page.evaluate(() => (window as unknown as { promptCopyRequests: { text: string }[] }).promptCopyRequests[2].text)).toBe('مسودة حديثة');
  });

  test('flags a stale source revision coherently while preserving the learner customization', async ({ page }) => {
    const promptSlug = 'prompt-01-grill-me-product-discovery';
    const staleCustomText = 'Custom text saved against older prompt revision';
    await page.addInitScript(({ slug, text }) => {
      localStorage.setItem('ai-agents-prompt-customizations-v1', JSON.stringify({
        schemaVersion: 1,
        records: {
          [slug]: {
            promptSlug: slug,
            text,
            sourceRevision: 'fnv1a-outdated-hash',
            updatedAt: '2026-10-19T12:00:00.000Z',
          },
        },
      }));
    }, { slug: promptSlug, text: staleCustomText });

    await page.goto(`/prompts/${promptSlug}`);
    const editor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
    await expect(editor).toBeVisible();
    await expect(editor).toHaveValue(staleCustomText);

    const staleNotice = page.getByRole('status').filter({ hasText: 'تغير النص الأصلي منذ حفظ هذا التخصيص' });
    await expect(staleNotice).toBeVisible();

    const storageBefore = await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'));
    const unsaved = 'Changed in this editor, not saved';
    await editor.fill(unsaved);
    const compare = page.getByText('اعرض الأصل الحالي بجانب تخصيصك', { exact: true });
    expect((await compare.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await compare.press('Enter');
    await expect(compare).toBeFocused();
    const preview = page.getByLabel('معاينة الأصل الحالي للمقارنة', { exact: true });
    await expect(preview).toBeVisible();
    const previewText = await preview.textContent();
    expect(previewText).not.toContain(staleCustomText);
    expect(previewText).not.toContain(unsaved);
    await expect(editor).toHaveValue(unsaved);
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBe(storageBefore);
    await compare.press('Enter');
    await expect(preview).toBeHidden();
    await expect(editor).toHaveValue(unsaved);
    await page.getByRole('button', { name: 'الأصل', exact: true }).click();
    await expect(page.getByLabel('نص البرومبت الأصلي', { exact: true })).toHaveText(previewText!);
  });

  test('reports storage failure honestly when saving customization fails due to quota or storage error', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.addInitScript(() => {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key === 'ai-agents-prompt-customizations-v1' && !document.documentElement.hasAttribute('data-test-storage-writable')) {
          throw new DOMException('QuotaExceededError', 'QuotaExceededError');
        }
        return originalSetItem.call(this, key, value);
      };
    });

    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
    const editor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
    await editor.fill('In-session draft that fails to save to localStorage');

    await page.getByRole('button', { name: 'حفظ التخصيص' }).click();

    await expect(page.getByRole('status').filter({ hasText: 'التخصيص متاح في هذه الجلسة، لكن تعذر حفظه محليًا.' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'هناك تخصيصات في الجلسة لم يتم حفظها على هذا الجهاز.' })).toBeVisible();
    await expect(page.getByText('الحفظ المحلي غير مؤكّد. احتفظ بنسخة من نصّك إذا احتجته.', { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'نسخ النسخة المحددة' }).click();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('In-session draft that fails to save to localStorage');
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBeNull();
    await page.evaluate(() => document.documentElement.setAttribute('data-test-storage-writable', 'true'));
    await page.getByRole('button', { name: 'حفظ التخصيص' }).press('Enter');
    await expect(page.getByRole('status').filter({ hasText: 'حُفظ هذا التخصيص محليًا' })).toBeVisible();
    await page.reload();
    await expect(editor).toHaveValue('In-session draft that fails to save to localStorage');
  });

  test('reports malformed customization storage honestly without overwriting or crashing', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('ai-agents-prompt-customizations-v1', '{ broken json content');
    });

    await page.goto('/prompts/prompt-01-grill-me-product-discovery');
    await expect(page.getByRole('status').filter({ hasText: 'بيانات التخصيص المحلية غير صالحة؛ لم تُستبدل.' })).toBeVisible();

    await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
    await page.getByRole('button', { name: 'حفظ التخصيص' }).click();
    await expect(page.getByRole('status').filter({ hasText: 'بيانات التخصيص المحفوظة غير صالحة؛ تُركت دون تغيير.' })).toBeVisible();

    const raw = await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'));
    expect(raw).toBe('{ broken json content');
  });

  test('customizes prompt with interactive variables, previews live, syncs project profile, and copies', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/prompts/prompt-01-grill-me-product-discovery');

    // Switch to variables tab
    await page.getByRole('button', { name: /تخصيص بالمتغيرات/ }).click();
    await expect(page.getByRole('heading', { level: 2, name: 'تخصيص البرومبت لمشروعك بالمتغيرات' })).toBeVisible();

    // Fill in a custom project name
    const projectNameInput = page.getByLabel('اسم المشروع');
    await projectNameInput.fill('منصة طبيبي الذكي للعيادات');

    // Verify live preview updates immediately
    const livePreview = page.getByLabel('معاينة النص المولّد بالمتغيرات', { exact: true });
    await expect(livePreview).toContainText('منصة طبيبي الذكي للعيادات');
    await expect(livePreview).toContainText('Act as a Senior Product Manager and Business Analyst.');

    // Copy customized prompt
    const copy = page.getByRole('button', { name: 'نسخ البرومبت المخصص' });
    await expect(copy).toHaveAccessibleDescription(/بينسخ المعاينة بقيم الحقول الحالية/);
    await expect(page.getByRole('button', { name: 'نسخ النسخة المحددة', exact: true })).toHaveAccessibleDescription(/بينسخ المعاينة بقيم الحقول الحالية/);
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.press('Enter');
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('تم نسخ البرومبت المخصص لمشروعك بنجاح.');
    const clipboardText = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboardText).toBe(await livePreview.textContent());

    // Navigate to Prompt 16 and verify global variable syncs automatically
    await page.goto('/prompts/prompt-16-project-specific-stitch-master-prompt-generator');
    await expect(page.getByRole('heading', { level: 1, name: 'برومبت Stitch الرئيسي للمشروع' })).toBeVisible();
    await page.getByRole('button', { name: /تخصيص بالمتغيرات/ }).click();
    const prompt16NameInput = page.getByLabel('اسم المشروع');
    await expect(prompt16NameInput).toHaveValue('منصة طبيبي الذكي للعيادات');
    await expect(page.getByLabel('معاينة النص المولّد بالمتغيرات', { exact: true })).toContainText('منصة طبيبي الذكي للعيادات');

    // Test transferring to manual free-form custom editor
    await page.getByRole('button', { name: 'نقل إلى التخصيص الحر للتعديل اليدوي' }).click();
    const customEditor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
    await expect(customEditor).toBeVisible();
    await expect(customEditor).toContainText('منصة طبيبي الذكي للعيادات');
  });
});

test.describe('Backend prompt generator clipboard', () => {
  test('copies exactly the customized prompt shown in the preview', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/prompts');
    await page.getByRole('link', { name: /السقالات التفاعلية ومولّد الباك إند/ }).click();
    await page.getByRole('textbox', { name: 'اسم المشروع', exact: true }).fill('Lab Shelf');
    const preview = page.locator('pre code');
    await expect(preview).toHaveCount(1);
    await expect(preview).toContainText('Lab Shelf');
    await page.getByRole('button', { name: 'نسخ البرومبت 1', exact: true }).click();
    await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toContainText('تم نسخ النص');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await preview.textContent());
  });

  test('missing clipboard expands only the selected prompt and exposes exact text for manual copy', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
      document.execCommand = () => false;
    });
    await page.goto('/prompts');
    await page.getByRole('link', { name: /السقالات التفاعلية ومولّد الباك إند/ }).click();
    const project = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
    await project.fill('Inventory Lab');
    await page.getByRole('button', { name: 'نسخ البرومبت 2', exact: true }).click();
    const manual = page.getByRole('textbox', { name: 'نص البرومبت 2 للنسخ اليدوي', exact: true });
    await expect(manual).toHaveValue(/Inventory Lab/);
    await expect(manual).toBeFocused();
    expect(await manual.evaluate((field: HTMLTextAreaElement) => [field.selectionStart, field.selectionEnd])).toEqual([0, (await manual.inputValue()).length]);
    await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت 2', exact: true })).toContainText('تعذّر النسخ التلقائي');
    await expect(page.getByText('✓ تم النسخ!', { exact: true })).toHaveCount(0);
    await project.fill('');
    await expect(manual).toHaveCount(0);
    await expect(page.locator('[data-completeness-summary]')).toBeVisible();
    await expect(page.locator('[data-completeness-summary]')).not.toContainText('9 / 9');
    await expect(page.getByText('هذا النص قابل للنسخ، لكن أكمل الحقول أو الرموز المتبقية قبل استخدامه.').first()).toBeVisible();
  });

  test('an older clipboard request never reports success after project fields change', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => new Promise<void>(resolve => { Reflect.set(window, '__finishCustomPromptCopy', resolve); }) },
      });
    });
    await page.goto('/prompts');
    await page.getByRole('link', { name: /السقالات التفاعلية ومولّد الباك إند/ }).click();
    await page.getByRole('button', { name: 'نسخ البرومبت 1', exact: true }).click();
    await expect.poll(() => page.evaluate(() => typeof Reflect.get(window, '__finishCustomPromptCopy'))).toBe('function');
    await page.getByRole('textbox', { name: 'اسم المشروع', exact: true }).fill('New project');
    await page.evaluate(async () => {
      Reflect.get(window, '__finishCustomPromptCopy')();
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    });
    await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toBeEmpty();
    await expect(page.locator('pre code').first()).toContainText('New project');
  });

  test('only one generator copy can write at a time, even when the project changes', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      const requests: { text: string; finish: () => void }[] = [];
      Reflect.set(window, 'generatorCopyRequests', requests);
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        writeText: (text: string) => new Promise<void>(finish => requests.push({ text, finish })),
      } });
    });
    const copies = () => page.evaluate(() => (Reflect.get(window, 'generatorCopyRequests') as { text: string }[]).map(item => item.text));
    const finish = (i: number) => page.evaluate(index => {
      (Reflect.get(window, 'generatorCopyRequests') as { finish: () => void }[])[index].finish();
    }, i);
    await page.goto('/prompts');
    await page.getByRole('link', { name: /السقالات التفاعلية ومولّد الباك إند/ }).press('Enter');
    const project = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
    const first = page.getByRole('button', { name: 'نسخ البرومبت 1', exact: true });
    const second = page.getByRole('button', { name: 'نسخ البرومبت 2', exact: true });
    const firstStatus = page.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true });
    const secondStatus = page.getByRole('status', { name: 'حالة نسخ البرومبت 2', exact: true });
    await project.fill('Synthetic Shelf One');
    await first.press('Enter');
    await expect(firstStatus).toContainText('جارٍ نسخ النص الذي اخترته');
    await expect(first).toBeFocused();
    await expect(second).toHaveAttribute('aria-disabled', 'true');
    await expect.poll(async () => (await copies()).length).toBe(1);
    expect((await first.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await project.fill('Synthetic Shelf Two');
    await second.focus();
    await page.keyboard.press('Enter');
    await expect(second).toBeFocused();
    await expect.poll(async () => (await copies()).length).toBe(1);
    expect((await copies())[0]).toContain('Synthetic Shelf One');
    await finish(0);
    await expect(second).toBeEnabled();
    await expect(second).toBeFocused();
    await expect(firstStatus).toBeEmpty();
    await page.keyboard.press('Enter');
    await expect(secondStatus).toContainText('جارٍ نسخ النص الذي اخترته');
    await expect.poll(async () => (await copies()).length).toBe(2);
    expect((await copies())[1]).toContain('Synthetic Shelf Two');
    expect((await copies())[1]).not.toContain('Synthetic Shelf One');
    await finish(1);
    await expect(secondStatus).toHaveText('تم نسخ النص إلى الحافظة.');
    await expect(project).toHaveValue('Synthetic Shelf Two');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});

test.describe('Backend prompt generator project storage', () => {
  const key = 'ai-agents-student-backend-customizer-v1';
  const panel = /السقالات التفاعلية ومولّد الباك إند/;

  test('reload preserves a deliberate blank rather than inserting the sample project', async ({ page }) => {
    await page.goto('/prompts');
    await page.getByRole('link', { name: panel }).click();
    const name = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
    const domain = page.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true });
    await expect(name).toHaveValue('BorrowHub');
    await domain.fill('Inventory for a student lab');
    await name.fill('');
    await page.reload();
    await page.getByRole('link', { name: panel }).click();
    await expect(name).toHaveValue('');
    await expect(domain).toHaveValue('Inventory for a student lab');
    await expect(page.locator('pre code').first()).toContainText('[PROJECT_NAME]');
    await expect(page.locator('[data-completeness-summary]')).toBeVisible();
    await expect(page.locator('[data-completeness-summary]')).not.toContainText('9 / 9');
  });

  test('corrupt local data is untouched by edits and removed only by deliberate reset', async ({ page }) => {
    await page.goto('/prompts');
    await page.evaluate(key => {
      localStorage.setItem(key, '{malformed');
      localStorage.setItem('other-feature-record', 'keep');
    }, key);
    await page.getByRole('link', { name: panel }).click();
    const status = page.getByRole('status', { name: 'حالة حفظ بيانات المشروع' });
    const name = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
    await expect(status).toContainText('غير صالحة ولم تُستبدل');
    await expect(name).toHaveValue('');
    await name.fill('Temporary name');
    await expect(name).toHaveValue('Temporary name');
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('{malformed');
    await page.getByRole('button', { name: 'إعادة تعيين', exact: true }).click();
    await page.getByRole('dialog', { name: 'تمسح حقول هذا المولّد؟' }).getByRole('button', { name: 'امسح الحقول وارجع للمثال' }).press('Enter');
    await expect(status).toContainText('مُسحت بيانات هذا المولّد');
    await expect(name).toHaveValue('BorrowHub');
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBeNull();
    expect(await page.evaluate(() => localStorage.getItem('other-feature-record'))).toBe('keep');
  });

  test('failed write and failed reset are reported; reset keeps visible edits when removal is denied', async ({ page }) => {
    await page.goto('/prompts');
    await page.evaluate(key => localStorage.setItem(key, '{"projectName":"Stored name"}'), key);
    await page.addInitScript((key) => {
      const originalWrite = Storage.prototype.setItem;
      const originalRemove = Storage.prototype.removeItem;
      Storage.prototype.setItem = function (entry, value) {
        if (entry === key) throw new DOMException('Quota', 'QuotaExceededError');
        originalWrite.call(this, entry, value);
      };
      Storage.prototype.removeItem = function (entry) {
        if (entry === key) throw new DOMException('Denied', 'SecurityError');
        originalRemove.call(this, entry);
      };
    }, key);
    await page.reload();
    await page.getByRole('link', { name: panel }).click();
    const status = page.getByRole('status', { name: 'حالة حفظ بيانات المشروع' });
    const name = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
    await expect(name).toHaveValue('Stored name');
    await name.fill('Session name');
    await expect(status).toContainText('تعذّر حفظ تعديلات المشروع');
    await page.getByRole('button', { name: 'إعادة تعيين', exact: true }).click();
    await page.getByRole('dialog', { name: 'تمسح حقول هذا المولّد؟' }).getByRole('button', { name: 'امسح الحقول وارجع للمثال' }).press('Enter');
    await expect(status).toContainText('تعذّر مسح بيانات المشروع');
    await expect(name).toHaveValue('Session name');
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe('{"projectName":"Stored name"}');
  });
});

test('backend generator keeps token-like text in project values literally in preview and copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/prompts#backend-generator');
  const value = 'Lab [APP_NAME] [اسم_التطبيق] $& \\repo';
  await page.getByRole('textbox', { name: 'اسم المشروع', exact: true }).fill(value);
  const preview = page.locator('#backend-generator pre code').first();
  await expect(preview).toContainText(value);
  await expect(page.locator('[data-completeness-summary]')).toContainText('مكتملة الحقول والرموز: 9 / 9');
  await expect(page.getByText('هذا النص قابل للنسخ، لكن أكمل الحقول أو الرموز المتبقية قبل استخدامه.')).toHaveCount(0);
  await page.getByRole('button', { name: 'نسخ البرومبت 1', exact: true }).click();
  await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toContainText('تم نسخ النص');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await preview.textContent());
});


test('blocked prompt variable writes keep the preview and warn that the edit is not saved', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const key = 'ai-agents-learner-profile-v1';
    localStorage.setItem(key, JSON.stringify({ projectName: 'مشروع محفوظ' }));
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, value) {
      if (k === key) throw new DOMException('Blocked write', 'QuotaExceededError');
      return write.call(this, k, value);
    };
  });
  await page.goto('/prompts/prompt-01-grill-me-product-discovery');
  const variables = page.getByRole('button', { name: /تخصيص بالمتغيرات/ });
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  const field = page.getByLabel('اسم المشروع', { exact: true });
  await expect(field).toHaveValue('مشروع محفوظ');
  await field.fill('تعديل بقي في المعاينة');
  await expect(page.getByRole('alert').filter({ hasText: 'تعذّر حفظ بعض المدخلات' })).toBeVisible();
  await expect(page.getByLabel('معاينة النص المولّد بالمتغيرات', { exact: true })).toContainText('تعديل بقي في المعاينة');
  await expect(page.getByText('مشترك بين برومبتات هذا المتصفح', { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  await expect(field).toHaveValue('مشروع محفوظ');
  await expect(page.getByRole('alert').filter({ hasText: 'تعذّر حفظ بعض المدخلات' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('retry saves the unchanged prompt variable after storage becomes writable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === 'ai-agents-learner-profile-v1' && !document.documentElement.hasAttribute('data-allow-write')) {
        throw new DOMException('Blocked write', 'QuotaExceededError');
      }
      return write.call(this, key, value);
    };
  });
  await page.goto('/prompts/prompt-01-grill-me-product-discovery');
  const variables = page.getByRole('button', { name: /تخصيص بالمتغيرات/ });
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  const field = page.getByLabel('اسم المشروع', { exact: true });
  await field.fill('مشروع محفوظ بعد الإعادة');
  const retry = page.getByRole('button', { name: 'أعد محاولة حفظ المدخلات' });
  await retry.press('Enter');
  await expect(page.getByRole('status').filter({ hasText: 'بعض المدخلات لسه مش محفوظة' })).toBeVisible();
  await expect(retry).toBeFocused();
  await page.evaluate(() => document.documentElement.setAttribute('data-allow-write', ''));
  await retry.press('Enter');
  await expect(retry).toHaveCount(0);
  await expect(field).toBeFocused();
  await expect(page.getByRole('status').filter({ hasText: 'تم حفظ المدخلات المتبقية في هذا المتصفح' })).toBeVisible();
  await page.reload();
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  await expect(field).toHaveValue('مشروع محفوظ بعد الإعادة');
});


for (const javaScriptEnabled of [true, false]) {
  test(`the library leads to the relevant lesson through a touch-sized keyboard shortcut (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const catalog = '/prompts#catalog-card-stage-example-deployment';
      const route = '/prompts/stage-example-deployment';
      await page.goto(catalog);
      await page.locator('#catalog-card-stage-example-deployment').press('Enter');
      await expect(page).toHaveURL(route);
      const jump = page.getByRole('navigation', { name: 'داخل صفحة البرومبت' }).getByRole('link', { name: 'شوف الدروس المرتبطة' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(`${route}#prompt-related-topics`);
      const related = page.getByRole('region', { name: 'الموضوعات المرتبطة' });
      await expect(related).toBeFocused();
      await expect(related.getByRole('heading')).toBeInViewport();
      await expect(related).toContainText('مش لازم تقرأ كل الدروس');
      const lesson = related.getByRole('link', { name: 'نشر Backend وربطه بقاعدة البيانات', exact: true });
      await expect(lesson).toHaveAccessibleDescription('منشور');
      expect((await lesson.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const steps = related.getByRole('link', { name: 'خطوات التطبيق: نشر Backend وربطه بقاعدة البيانات', exact: true });
      expect((await steps.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(steps).toHaveAttribute('href', '/learn/backend-database-deployment#reader-steps');
      await steps.press('Enter');
      await expect(page).toHaveURL('/learn/backend-database-deployment#reader-steps');
      await expect(page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك' })).toBeFocused();
      await page.goto(route + '#prompt-related-topics');
      const review = related.getByRole('link', { name: 'راجع ناتج التطبيق: نشر Backend وربطه بقاعدة البيانات', exact: true });
      await expect(review).toHaveAttribute('href', '/learn/backend-database-deployment#reader-rubric');
      await expect(related).toContainText('للتقييم الذاتي، مش لنتيجة جاهزة');
      expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await steps.focus();
      await page.keyboard.press('Tab');
      await expect(review).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/learn/backend-database-deployment#reader-rubric');
      await expect(page.locator('#reader-rubric')).toBeFocused();
      await expect(page.getByRole('heading', { name: 'مخرجات المشروع لمراجعتها' })).toBeVisible();
      await page.goto(route + '#prompt-related-topics');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await related.getByRole('link', { name: 'كمّل من نص البرومبت' }).press('Enter');
      await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' })).toBeFocused();
      await jump.press('Enter');
      await page.keyboard.press('Tab');
      await expect(lesson).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/learn/backend-database-deployment');
      await expect(page.getByRole('heading', { level: 1, name: 'نشر Backend وربطه بقاعدة البيانات' })).toBeVisible();
    } finally {
      await context.close();
    }
  });

  test(`prompt section jumps preserve reading and unsaved drafts (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/prompts/prompt-01-grill-me-product-discovery';
      await page.goto(route);
      const index = page.getByRole('navigation', { name: 'داخل صفحة البرومبت' });
      const jump = index.getByRole('link', { name: 'انتقل إلى نص البرومبت' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      const text = page.getByRole('region', { name: 'نص البرومبت وأدواته' });
      await expect(text).toBeFocused();
      await expect(text).toBeInViewport();
      const field = text.getByRole('textbox', { name: /تخصيص منفصل/ });
      if (javaScriptEnabled) {
        const edit = text.getByRole('button', { name: 'تخصيصي', exact: true });
        await expect(edit).toBeEnabled();
        await edit.press('Enter');
        await field.fill('مسودة غير محفوظة');
      }
      await text.getByRole('link', { name: 'راجع المدخلات والمخرجات' }).press('Enter');
      await expect(page).toHaveURL(`${route}#prompt-use-details`);
      const details = page.getByRole('region', { name: 'مدخلات البرومبت ومخرجاته' });
      await expect(details).toBeFocused();
      await expect(details.getByRole('heading', { name: 'المدخلات', exact: true })).toBeVisible();
      await details.getByRole('link', { name: 'ارجع لنص البرومبت' }).press('Enter');
      await expect(text).toBeFocused();
      await expect(page).toHaveURL(`${route}#prompt-text-tools`);
      if (javaScriptEnabled) await expect(field).toHaveValue('مسودة غير محفوظة');
      else await expect(text.getByLabel('نص البرومبت الأصلي', { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });

  test(`original prompt downloads exact text without local customizations (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, acceptDownloads: true, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const slug = 'prompt-01-grill-me-product-discovery';
      await page.goto('/prompts/' + slug);
      const original = await page.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent();
      if (javaScriptEnabled) {
        const edit = page.getByRole('button', { name: 'تخصيصي', exact: true });
        await expect(edit).toBeEnabled();
        await edit.press('Enter');
        await page.getByRole('textbox', { name: /تخصيص منفصل/ }).fill('تخصيص لا يدخل في الملف');
      }
      await context.setOffline(true);
      const link = page.getByRole('link', { name: 'نزّل البرومبت الأصلي', exact: true });
      await expect(link).toHaveAccessibleDescription(/بدون تخصيصك/);
      const filename = page.locator('#original-prompt-file-scope bdi');
      await expect(filename).toBeVisible();
      await expect(filename).toHaveText(slug + '.txt');
      await expect(filename).toHaveAttribute('dir', 'ltr');
      await expect(link).toHaveAccessibleDescription(new RegExp(slug + '\\.txt'));
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(download.suggestedFilename()).toBe(slug + '.txt');
      expect(await download.failure()).toBeNull();
      expect(await readFile(await download.path(), 'utf8')).toBe(original);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('the private prompt download uses the unsaved text without changing stored data or the URL', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'prompt-01-grill-me-product-discovery';
  const route = '/prompts/' + slug;
  await page.goto(route);
  const edit = page.getByRole('button', { name: 'تخصيصي', exact: true });
  await expect(edit).toBeEnabled();
  await edit.press('Enter');
  const field = page.getByRole('textbox', { name: /تخصيص منفصل/ });
  const original = await field.inputValue();
  const downloadLink = page.getByRole('button', { name: 'نزّل النص المعدّل (خاص)' });
  await field.fill(' ');
  await expect(downloadLink).toBeDisabled();
  const expected = 'مسودة محلية لا تُشارك تلقائيًا\nKeep exact punctuation: 1 < 2.';
  await field.fill(expected);
  await expect(downloadLink).toHaveAccessibleDescription(/سينزل تعديلك الحالي، حتى لو لسه ما حفظته.*التنزيل ما بيحفظ التخصيص بالمتصفح/);
  const filenames = page.getByRole('list', { name: 'أسماء ملفات التنزيل', exact: true });
  await expect(filenames.locator('bdi[dir="ltr"]')).toHaveText([slug + '-private.txt', slug + '.txt']);
  await expect(filenames).toBeVisible();
  await expect(downloadLink).toHaveAccessibleDescription(new RegExp(slug + '-private\\.txt'));
  await context.setOffline(true);
  const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
  expect(download.suggestedFilename()).toBe(slug + '-private.txt');
  expect(await readFile(await download.path(), 'utf8')).toBe(expected);
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(expected);
  await expect(downloadLink).toBeFocused();
  await page.keyboard.press('Tab');
  const publicSource = page.getByRole('link', { name: 'نزّل الأصل بدل النص المعدّل', exact: true });
  await expect(publicSource).toBeFocused();
  await expect(publicSource).toHaveAccessibleDescription(/من المصدر فقط، بدون تخصيصك أو مدخلات مشروعك/);
  expect((await publicSource.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [originalDownload] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
  expect(originalDownload.suggestedFilename()).toBe(slug + '.txt');
  expect(await readFile(await originalDownload.path(), 'utf8')).toBe(original);
  await expect(field).toHaveValue(expected);
  await expect(edit).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL(route);
  await context.setOffline(false);
  await page.reload();
  await expect(edit).toBeEnabled();
  await edit.press('Enter');
  await expect(field).toHaveValue(original);
  await expect(downloadLink).toHaveAccessibleDescription(/النص الحالي مطابق للأصل؛ لا يوجد تخصيص محفوظ/);
  await page.getByRole('button', { name: /^تخصيص بالمتغيرات/ }).press('Enter');
  await expect(downloadLink).toHaveAccessibleDescription(/سينزل النص بعد تعبئة المتغيّرات بقيمها الحالية/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('an empty prompt variable explains its fallback without claiming the preview is blank', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts/prompt-01-grill-me-product-discovery');
  const customise = page.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
  await expect(customise).toBeEnabled();
  await customise.press('Enter');
  await expect(page.getByText(/القيم الجاهزة أمثلة من القالب/)).toContainText('لو بدك تشيل السطر، انقل النص للتخصيص الحر');
  const focus = page.getByLabel('نقطة التركيز في المقابلة', { exact: true });
  const preview = page.getByLabel('معاينة النص المولّد بالمتغيرات', { exact: true });
  await focus.fill('تجربة تدريبية: موعد استلام معدة واحدة');
  await expect(preview).toContainText('تجربة تدريبية: موعد استلام معدة واحدة');
  await expect(focus).toHaveAccessibleDescription(/الجانب الأكثر غموضًا/);
  await focus.fill('   ');
  await expect(focus).toBeFocused();
  await expect(focus).toHaveAccessibleDescription(/هذه الخانة فارغة؛ المعاينة تستخدم مثال القالب/);
  await expect(preview).toContainText('نقطة التركيز ذات الأولوية: قواعد حجز الأجهزة ومنع التعارض الزمني، وصلاحيات اعتماد مشرف المعمل.');
  await expect(preview).not.toContainText('تجربة تدريبية: موعد استلام معدة واحدة');
  await focus.fill('توضيح إجراء واحد');
  await expect(focus).not.toHaveAccessibleDescription(/تستخدم مثال القالب/);
  await expect(preview).toContainText('نقطة التركيز ذات الأولوية: توضيح إجراء واحد');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('transferring a variable preview checks before replacing the unsaved manual draft', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts/prompt-01-grill-me-product-discovery');
  const custom = page.getByRole('button', { name: 'تخصيصي', exact: true });
  const variables = page.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
  const editor = page.getByRole('textbox', { name: /تخصيص منفصل/ });
  await expect(custom).toBeEnabled();
  await custom.press('Enter');
  const saved = 'نص محفوظ لهذا البرومبت';
  const draft = 'ملاحظات يدوية غير محفوظة';
  await editor.fill(saved);
  await page.getByRole('button', { name: 'حفظ التخصيص', exact: true }).press('Enter');
  await expect(page.getByText(/المسودة الحالية تطابق التخصيص المحفوظ/)).toBeVisible();
  await editor.fill(draft);
  await variables.press('Enter');
  await page.getByLabel('اسم المشروع', { exact: true }).fill('معاينة مشروع تجريبي');
  const transfer = page.getByRole('button', { name: 'نقل إلى التخصيص الحر للتعديل اليدوي' });
  expect((await transfer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await transfer.press('Enter');
  const panel = page.getByRole('region', { name: 'استبدال المسودة غير المحفوظة؟' });
  const cancel = panel.getByRole('button', { name: 'إلغاء النقل' });
  await expect(cancel).toBeFocused();
  await expect(cancel).toHaveAccessibleDescription(/نقل المعاينة بيستبدل نص المحرّر غير المحفوظ/);
  await cancel.press('Escape');
  await expect(transfer).toBeFocused();
  await expect(panel).toHaveCount(0);
  await custom.press('Enter');
  await expect(editor).toHaveValue(draft);
  await variables.press('Enter');
  const generated = await page.getByLabel('معاينة النص المولّد بالمتغيرات', { exact: true }).textContent();
  expect(generated).toContain('معاينة مشروع تجريبي');
  await transfer.press('Enter');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await panel.getByRole('button', { name: 'استبدل المسودة بالمعاينة' }).press('Enter');
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(generated!);
  await page.reload();
  await expect(editor).toHaveValue(saved);
});

test('reset only restores marked prompt-specific fields and leaves shared values and the manual customization', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/prompts/prompt-01-grill-me-product-discovery';
  await page.goto(route);
  const custom = page.getByRole('button', { name: 'تخصيصي', exact: true });
  const variables = page.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
  const editor = page.getByRole('textbox', { name: /تخصيص منفصل/ });
  await expect(custom).toBeEnabled();
  await custom.press('Enter');
  const manual = 'نص مستقل لازم يضل محفوظ';
  await editor.fill(manual);
  await page.getByRole('button', { name: 'حفظ التخصيص', exact: true }).press('Enter');
  await variables.press('Enter');
  const shared = page.getByLabel('اسم المشروع', { exact: true });
  const local = page.getByLabel('نقطة التركيز في المقابلة', { exact: true });
  const localDefault = await local.inputValue();
  await expect(local).toHaveAccessibleDescription(/خاص بهذا البرومبت/);
  await expect(shared).toHaveAccessibleDescription(/مشترك بين برومبتات هذا المتصفح/);
  await shared.fill('مشروع تدريبي مشترك');
  await local.fill('تركيز خاص بهذا القالب');
  const reset = page.getByRole('button', { name: 'إعادة ضبط مدخلات هذا البرومبت' });
  await expect(reset).toHaveAccessibleDescription(/لأمثلة القالب.*الحقول المشتركة ونص «تخصيصي» ما بيتغيّروا/);
  expect((await reset.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const localKey = 'ai-agents-prompt-vars-v1';
  const localRecord = () => page.evaluate(key => localStorage.getItem(key), localKey);
  const before = await localRecord();
  expect(before).toContain('تركيز خاص بهذا القالب');
  await reset.press('Enter');
  const confirmation = page.getByRole('region', { name: 'ترجّع الخانات الخاصة لأمثلة القالب؟', exact: true });
  const cancel = confirmation.getByRole('button', { name: 'خلّي الخانات زي ما هي', exact: true });
  const confirm = confirmation.getByRole('button', { name: 'رجّع الخانات الخاصة', exact: true });
  await expect(cancel).toBeFocused();
  await expect(local).toHaveValue('تركيز خاص بهذا القالب');
  expect(await localRecord()).toBe(before);
  for (const control of [cancel, confirm]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await cancel.press('Escape');
  await expect(reset).toBeFocused();
  await expect(confirmation).toHaveCount(0);
  expect(await localRecord()).toBe(before);

  await reset.press('Enter');
  await confirm.press('Enter');
  await expect(reset).toBeFocused();
  await expect(confirmation).toHaveCount(0);
  await expect(local).toHaveValue(localDefault);
  await expect(shared).toHaveValue('مشروع تدريبي مشترك');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  await expect(editor).toHaveValue(manual);
  await variables.press('Enter');
  await expect(local).toHaveValue(localDefault);
  await expect(shared).toHaveValue('مشروع تدريبي مشترك');

  await page.goto('/prompts/prompt-02-generate-prd-after-grill-me');
  await expect(variables).toBeEnabled();
  await variables.press('Enter');
  await expect(shared).toHaveValue('مشروع تدريبي مشترك');
  await expect(reset).toHaveCount(0);
});

test('two prompt tabs keep the old tab draft without overwriting the newer saved text', async ({ page, context }) => {
  const route = '/prompts/prompt-01-grill-me-product-discovery';
  const editorName = /تخصيص منفصل/;
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const custom = page.getByRole('button', { name: 'تخصيصي', exact: true });
  await expect(custom).toBeEnabled();
  await custom.press('Enter');
  const oldEditor = page.getByRole('textbox', { name: editorName });
  const oldSave = page.getByRole('button', { name: 'حفظ التخصيص', exact: true });
  await oldEditor.fill('النص المشترك قبل التعديل');
  await oldSave.press('Enter');
  await expect(page.getByText(/المسودة الحالية تطابق التخصيص المحفوظ/)).toBeVisible();
  const other = await context.newPage();
  await other.goto(route);
  const otherEditor = other.getByRole('textbox', { name: editorName });
  await expect(otherEditor).toHaveValue('النص المشترك قبل التعديل');
  const draft = 'مسودتي من التبويب الأول';
  const latest = 'نسخة حفظها التبويب الثاني';
  await oldEditor.fill(draft);
  await otherEditor.fill(latest);
  await other.getByRole('button', { name: 'حفظ التخصيص', exact: true }).press('Enter');
  await expect(other.getByText(/المسودة الحالية تطابق التخصيص المحفوظ/)).toBeVisible();
  await expect(page.getByRole('status').filter({ hasText: 'النسخة المحفوظة تغيّرت من تبويب آخر' })).toBeVisible();
  await expect(oldSave).toBeDisabled();
  await expect(page.getByRole('button', { name: 'إعادة إلى الأصل وحذف التخصيص' })).toBeDisabled();
  await expect(oldEditor).toHaveValue(draft);
  const reveal = page.getByText('راجع النص المحفوظ من التبويب الثاني', { exact: true });
  const preview = page.getByRole('textbox', { name: 'النص المحفوظ الآن (للقراءة فقط)' });
  await expect(preview).toBeHidden();
  expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reveal.press('Enter');
  await expect(reveal).toBeFocused();
  await expect(preview).toHaveValue(latest);
  await expect(preview).not.toBeEditable();
  await expect(oldEditor).toHaveValue(draft);
  const downloadButton = page.getByRole('button', { name: 'نزّل النص المعدّل (خاص)' });
  const [download] = await Promise.all([page.waitForEvent('download'), downloadButton.press('Enter')]);
  expect(await readFile(await download.path(), 'utf8')).toBe(draft);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  await expect(oldEditor).toHaveValue(latest);
  await expect(oldSave).toBeEnabled();

  await oldEditor.fill(draft);
  await other.getByRole('button', { name: 'إعادة إلى الأصل وحذف التخصيص' }).press('Enter');
  await other.getByRole('button', { name: 'احذف التخصيص الآن' }).press('Enter');
  await expect(page.getByText('ما في تخصيص محفوظ حاليًا لهذا البرومبت. النص اللي بالمحرّر ما انحذف.', { exact: true })).toBeVisible();
  await expect(reveal).toHaveCount(0);
  await expect(oldEditor).toHaveValue(draft);
  await expect(oldSave).toBeDisabled();
});

test('reviewing the saved text allows continuing the old tab draft without writing it until explicit save', async ({ page, context }) => {
  const route = '/prompts/prompt-01-grill-me-product-discovery';
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const custom = page.getByRole('button', { name: 'تخصيصي', exact: true });
  await expect(custom).toBeEnabled();
  await custom.press('Enter');
  const editor = page.getByRole('textbox', { name: /تخصيص منفصل/ });
  const save = page.getByRole('button', { name: 'حفظ التخصيص', exact: true });
  const draft = 'مسودة أكملت مراجعتها';
  const otherSaved = 'حُفظ من تبويب المراجعة';
  await editor.fill(draft);

  const other = await context.newPage();
  await other.goto(route);
  const otherCustom = other.getByRole('button', { name: 'تخصيصي', exact: true });
  await expect(otherCustom).toBeEnabled();
  await otherCustom.press('Enter');
  await other.getByRole('textbox', { name: /تخصيص منفصل/ }).fill(otherSaved);
  await other.getByRole('button', { name: 'حفظ التخصيص', exact: true }).press('Enter');
  await expect(save).toBeDisabled();
  await page.getByText('راجع النص المحفوظ من التبويب الثاني', { exact: true }).press('Enter');
  await expect(page.getByRole('textbox', { name: 'النص المحفوظ الآن (للقراءة فقط)' })).toHaveValue(otherSaved);
  const resume = page.getByRole('button', { name: 'كمّل بمسودتي بعد المراجعة' });
  expect((await resume.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const body = () => page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'));
  const before = await body();
  await resume.press('Enter');
  await expect(editor).toBeFocused();
  await expect(editor).toHaveValue(draft);
  await expect(save).toBeEnabled();
  expect(await body()).toBe(before);
  await save.press('Enter');
  await expect(page.getByText(/المسودة الحالية تطابق التخصيص المحفوظ/)).toBeVisible();
  await page.reload();
  await expect(editor).toHaveValue(draft);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const clipboardBlocked of [false, true]) {
  test(`sharing the original prompt excludes the editor draft, query and fragment (blocked ${clipboardBlocked})`, async ({ browser, page, context, baseURL }) => {
    const route = '/prompts/prompt-01-grill-me-product-discovery';
    await page.setViewportSize({ width: 320, height: 800 });
    if (clipboardBlocked) {
      await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
        configurable: true, value: { writeText: async () => { throw new DOMException('Clipboard blocked', 'NotAllowedError'); } },
      }));
    } else await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(route + '?fixture=private-query#prompt-text-tools');
    const original = await page.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent();
    await page.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
    const draft = page.getByRole('textbox', { name: /تخصيص منفصل/ });
    await draft.fill('Synthetic private draft');
    const copy = page.getByRole('button', { name: 'نسخ رابط البرومبت العام', exact: true });
    await expect(copy).toHaveAccessibleDescription(/بدون تخصيصك أو مدخلات مشروعك/);
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.press('Enter');
    const absolute = new URL(route, page.url()).href;
    if (clipboardBlocked) {
      const fallback = page.getByRole('textbox', { name: 'رابط البرومبت العام للنسخ اليدوي' });
      await expect(fallback).toHaveValue(absolute);
      await expect(fallback).toHaveAttribute('dir', 'ltr');
      await expect(page.getByText('تم نسخ رابط البرومبت العام.', { exact: true })).toHaveCount(0);
      await page.getByRole('button', { name: 'تحديد رابط البرومبت العام', exact: true }).press('Enter');
      await expect(fallback).toBeFocused();
      expect(await fallback.evaluate((el: HTMLInputElement) => el.value.slice(el.selectionStart ?? 0, el.selectionEnd ?? 0))).toBe(absolute);
      await fallback.press('Escape');
      await expect(fallback).toHaveCount(0);
      await expect(copy).toBeFocused();
    } else {
      await expect(page.getByText('تم نسخ رابط البرومبت العام.', { exact: true })).toBeVisible();
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(absolute);
      const other = await browser.newContext({ baseURL, javaScriptEnabled: false });
      try {
        const reader = await other.newPage();
        await reader.goto(absolute);
        await expect(reader.getByLabel('نص البرومبت الأصلي', { exact: true })).toHaveText(original!);
        await expect(reader.getByRole('button', { name: 'نسخ رابط البرومبت العام', exact: true })).toHaveCount(0);
      } finally {
        await other.close();
      }
    }
    await expect(draft).toHaveValue('Synthetic private draft');
    await expect(page).toHaveURL(route + '?fixture=private-query#prompt-text-tools');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}


test('a denied original copy in the comparison leaves an exact manual fallback and does not touch the editor', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    configurable: true, value: { writeText: async () => { throw new DOMException('Clipboard blocked', 'NotAllowedError'); } },
  }));
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts/prompt-01-grill-me-product-discovery');
  const original = await page.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent();
  await page.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
  const editor = page.getByRole('textbox', { name: 'تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت' });
  const draft = 'مسودة غير محفوظة للتجربة';
  await editor.fill(draft);
  const compare = page.getByText('اعرض الأصل الحالي بجانب تخصيصك', { exact: true });
  await compare.press('Enter');
  const panel = compare.locator('..');
  const storageBefore = await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'));
  await panel.getByRole('button', { name: 'نسخ الأصل: معاينة المقارنة', exact: true }).press('Enter');
  await expect(panel.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(panel.getByRole('status')).not.toContainText('تم نسخ البرومبت');
  const select = panel.getByRole('button', { name: /^تحديد نص البرومبت/ });
  expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await select.press('Enter');
  const fallback = panel.getByRole('textbox', { name: /^نص البرومبت للنسخ اليدوي/ });
  await expect(fallback).toBeFocused();
  await expect(fallback).toHaveAttribute('readonly');
  expect(await fallback.evaluate((node: HTMLTextAreaElement) => node.value.slice(node.selectionStart, node.selectionEnd))).toBe(original);
  await expect(editor).toHaveValue(draft);
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBe(storageBefore);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the prompt editor links to a public URL without copying or saving the unsaved draft', async ({ page, context, baseURL }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  const path = '/prompts/prompt-01-grill-me-product-discovery';
  await page.goto(path);
  const customize = page.getByRole('button', { name: 'تخصيصي', exact: true });
  await expect(customize).toBeEnabled();
  await customize.press('Enter');
  const editor = page.getByRole('textbox', { name: 'تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت' });
  const draft = 'تفاصيل تدريبية خاصة غير محفوظة';
  await editor.fill(draft);
  await page.evaluate(() => navigator.clipboard.writeText('clipboard check'));
  const link = page.getByRole('link', { name: 'انتقل لنسخ الرابط العام' });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL(path + '#prompt-public-sharing');
  await expect(page.locator('#prompt-public-sharing')).toBeFocused();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('clipboard check');
  await page.keyboard.press('Tab');
  const copy = page.getByRole('button', { name: 'نسخ رابط البرومبت العام', exact: true });
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(new URL(path, baseURL).href);
  await expect(editor).toHaveValue(draft);
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('trying a generator example cannot replace custom project fields without confirmation', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts#backend-generator');
  const key = 'ai-agents-student-backend-customizer-v1';
  const name = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
  const domain = page.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true });
  const candy = page.getByRole('button', { name: 'مثال متجر Candy Loz', exact: true });
  const borrow = page.getByRole('button', { name: 'مثال منصة BorrowHub', exact: true });
  const dialog = page.getByRole('dialog', { name: 'تستبدل حقول مشروعك بالمثال؟' });
  const cancel = dialog.getByRole('button', { name: 'خلّي حقولي', exact: true });
  const replace = dialog.getByRole('button', { name: 'استبدل الحقول بالمثال', exact: true });
  const readSaved = () => page.evaluate(key => localStorage.getItem(key), key);

  await expect(candy).toBeEnabled();
  await expect(candy).toHaveAccessibleDescription(/اختيار مثال بغيّر الحقول.*نسخ البرومبت فما بغيّرها/);
  for (const button of [candy, borrow]) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await candy.press('Enter');
  await expect(name).toHaveValue('Candy Loz');
  await expect(dialog).toHaveCount(0);
  await name.fill('Synthetic student project');
  await domain.fill('');
  const before = await readSaved();
  expect(JSON.parse(before!)).toMatchObject({ projectName: 'Synthetic student project', domainSummary: '' });

  await borrow.press('Enter');
  await expect(dialog).toHaveAccessibleDescription(/مثال منصة BorrowHub.*الإلغاء بيترك حقولك/);
  await expect(cancel).toBeFocused();
  for (const button of [cancel, replace]) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const box = (await dialog.boundingBox())!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(await readSaved()).toBe(before);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(borrow).toBeFocused();
  await expect(name).toHaveValue('Synthetic student project');
  await expect(domain).toHaveValue('');
  expect(await readSaved()).toBe(before);

  await page.getByRole('button', { name: 'نسخ البرومبت 1', exact: true }).press('Enter');
  await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toContainText('تم نسخ');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('Synthetic student project');
  expect(await readSaved()).toBe(before);

  await borrow.press('Enter');
  await expect(cancel).toBeFocused();
  await replace.press('Enter');
  await expect(dialog).toHaveCount(0);
  await expect(borrow).toBeFocused();
  await expect(name).toHaveValue('BorrowHub');
  expect(JSON.parse((await readSaved())!)).toMatchObject({ projectName: 'BorrowHub' });
  await page.reload();
  await expect(name).toHaveValue('BorrowHub');
  await expect(domain).not.toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('reset confirmation protects the local generator project and clears only on approval', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/prompts#backend-generator');
  const key = 'ai-agents-student-backend-customizer-v1';
  const name = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
  const domain = page.getByRole('textbox', { name: 'فكرة المشروع والمجال', exact: true });
  const reset = page.getByRole('button', { name: 'إعادة تعيين', exact: true });
  const dialog = page.getByRole('dialog', { name: 'تمسح حقول هذا المولّد؟' });
  const cancel = dialog.getByRole('button', { name: 'خلّي حقولي', exact: true });
  const confirm = dialog.getByRole('button', { name: 'امسح الحقول وارجع للمثال', exact: true });
  await expect(reset).toBeEnabled();
  expect((await reset.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await name.fill('Synthetic custom project');
  await domain.fill('');
  await page.evaluate(() => localStorage.setItem('test-other-feature', 'keep-this'));
  const read = () => page.evaluate(key => localStorage.getItem(key), key);
  const original = await read();
  expect(JSON.parse(original!)).toMatchObject({ projectName: 'Synthetic custom project', domainSummary: '' });

  await reset.press('Enter');
  await expect(cancel).toBeFocused();
  await expect(dialog).toHaveAccessibleDescription(/تخصيصات البرومبتات الأخرى ما بتتغيّر.*الإلغاء بيترك حقولك/);
  expect(await read()).toBe(original);
  await page.keyboard.press('Escape');
  await expect(reset).toBeFocused();
  await expect(name).toHaveValue('Synthetic custom project');
  await expect(domain).toHaveValue('');
  expect(await read()).toBe(original);

  await reset.press('Enter');
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(reset).toBeFocused();
  expect(await read()).toBe(original);

  await reset.press('Enter');
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(confirm).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(reset).toBeFocused();
  await expect(name).toHaveValue('BorrowHub');
  expect(await read()).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('test-other-feature'))).toBe('keep-this');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('generator fields expose their own guidance and handle Arabic and code on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts#backend-generator');
  await expect(page.getByRole('button', { name: 'إعادة تعيين', exact: true })).toBeEnabled();
  const names = Object.entries(VARIABLE_PLACEHOLDERS);
  const getField = (name: string) => page.getByRole('textbox', { name, exact: true });
  const initialStorage = await page.evaluate(() => JSON.stringify(localStorage));
  for (const [index, [key, { labelAr, questionAr }]] of names.entries()) {
    const field = getField(labelAr);
    await expect(field).toHaveAccessibleDescription(questionAr);
    await expect(field).toHaveAttribute('dir', key === 'appName' ? 'ltr' : 'auto');
    expect((await field.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    if (index === 0) await field.focus();
    else await page.keyboard.press('Tab');
    await expect(field).toBeFocused();
  }
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(initialStorage);
  const project = getField(VARIABLE_PLACEHOLDERS.projectName.labelAr);
  await project.fill('مكتبة التدريب');
  await expect(project).toHaveCSS('direction', 'rtl');
  await project.fill('Training Library');
  await expect(project).toHaveCSS('direction', 'ltr');
  const django = getField(VARIABLE_PLACEHOLDERS.appName.labelAr);
  await django.fill('training_loans');
  await expect(django).toHaveCSS('direction', 'ltr');
  await expect(django).toHaveValue('training_loans');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const action of ['replace', 'reset'] as const) {
  test(`holding Enter cannot confirm generator ${action} until a fresh press`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/prompts#backend-generator');
    const key = 'ai-agents-student-backend-customizer-v1';
    const name = page.getByRole('textbox', { name: 'اسم المشروع', exact: true });
    const opener = page.getByRole('button', { name: action === 'reset' ? 'إعادة تعيين' : 'مثال متجر Candy Loz', exact: true });
    const dialog = page.getByRole('dialog', { name: action === 'reset' ? 'تمسح حقول هذا المولّد؟' : 'تستبدل حقول مشروعك بالمثال؟' });
    const cancel = dialog.getByRole('button', { name: 'خلّي حقولي', exact: true });
    const confirm = dialog.getByRole('button', { name: action === 'reset' ? 'امسح الحقول وارجع للمثال' : 'استبدل الحقول بالمثال', exact: true });
    const saved = () => page.evaluate(k => localStorage.getItem(k), key);

    await expect(opener).toBeEnabled();
    await name.fill('Synthetic pending change');
    await expect.poll(saved).toContain('Synthetic pending change');
    const original = await saved();
    await opener.focus();
    await page.keyboard.down('Enter');
    await expect(cancel).toBeFocused();
    await page.keyboard.down('Enter');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(confirm).toBeFocused();
    await page.keyboard.down('Enter');
    await expect(confirm).toBeFocused();
    expect(await saved()).toBe(original);

    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await page.keyboard.down('Enter');
    await expect(dialog).toHaveCount(0);
    expect(await saved()).toBe(original);
    await page.keyboard.up('Enter');

    await page.keyboard.press('Enter');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(confirm).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect(name).toHaveValue(action === 'reset' ? 'BorrowHub' : 'Candy Loz');
    if (action === 'reset') expect(await saved()).toBeNull();
    else expect(JSON.parse((await saved())!)).toMatchObject({ projectName: 'Candy Loz' });
  });
}
