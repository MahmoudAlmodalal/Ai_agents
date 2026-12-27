import { expect, test } from '@playwright/test';

test('the conceptual model copies literal Mermaid label breaks instead of swallowing them as HTML', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/conceptual-domain-model');
  const button = page.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true });
  const source = button.locator('xpath=ancestor::div[contains(@class, "code-container")][1]').locator('pre code');
  await expect(source.locator('br')).toHaveCount(0);
  await expect(source).toContainText('(Inspection & Return)<br/>معاينة');
  await button.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.match(/<br\/>/g)).toHaveLength(7);
  expect(copied).not.toContain('&lt;br/&gt;');
});

test('the PlantUML source preserves include and extend in both comments and associations', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/use-case-diagram');
  const button = page.getByRole('button', { name: 'نسخ كود حالات الاستخدام', exact: true });
  const source = button.locator('xpath=ancestor::div[contains(@class, "code-container")][1]').locator('pre code');
  await expect(source.locator('include, extend')).toHaveCount(0);
  await button.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/الإلزامي <<include>>\n  UC_Apply \.\.> UC_Eligibility : <<include>>/);
  expect(copied).toMatch(/الشرطي <<extend>>\n  UC_DamageReport \.\.> UC_Return : <<extend>>/);
});

test('late clipboard denial keeps keyboard focus where the learner moved it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: (source: string) => new Promise<void>((_, reject) => {
        Reflect.set(window, 'testDiagramAttempt', source);
        Reflect.set(window, 'rejectDiagramAttempt', () => reject(new DOMException('Denied', 'NotAllowedError')));
      }),
    } });
  });
  await page.goto('/learn/diagram-lab#diagram-erd');
  const card = page.locator('article#diagram-erd');
  const copy = card.getByRole('button', { name: /^نسخ كود/ });
  const codeTab = card.getByRole('tab', { name: /كود المصدر/ });
  const status = card.getByRole('status', { name: 'حالة النسخ', exact: true });
  const field = card.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي', exact: true });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect.poll(() => page.evaluate(() => typeof Reflect.get(window, 'rejectDiagramAttempt'))).toBe('function');
  await codeTab.press('Enter');
  await expect(codeTab).toBeFocused();
  await page.evaluate(() => Reflect.get(window, 'rejectDiagramAttempt')());
  await expect(status).toContainText('الكود ظاهر بالأسفل');
  await expect(codeTab).toBeFocused();
  await expect(field).toHaveValue(await page.evaluate(() => Reflect.get(window, 'testDiagramAttempt')));
  const select = card.getByRole('button', { name: 'حدّد كود المخطط', exact: true });
  expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await select.press('Enter');
  await expect(field).toBeFocused();
  await expect(status).toContainText('تم تحديد الكود');
  expect(await field.evaluate(element => {
    const input = element as HTMLTextAreaElement;
    return input.selectionStart === 0 && input.selectionEnd === input.value.length;
  })).toBe(true);
  await codeTab.focus();
  await expect(status).not.toContainText('تم تحديد الكود');
  await expect(status).not.toContainText('تم نسخ');
  await field.press('Escape');
  await expect(copy).toBeFocused();
  await expect(field).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('switching diagram formats does not send a second clipboard write until the first settles', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const writes: string[] = [];
    Reflect.set(window, 'diagramWrites', writes);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: (source: string) => {
        writes.push(source);
        if (writes.length === 1) return new Promise<void>(resolve => Reflect.set(window, 'finishOldDiagramWrite', resolve));
        return Promise.resolve();
      },
    } });
  });
  await page.goto('/learn/diagram-lab');
  const card = page.locator('article#diagram-erd');
  const copy = card.getByRole('button', { name: /^نسخ كود/ });
  const status = card.getByRole('status', { name: 'حالة النسخ', exact: true });
  const mermaid = card.getByRole('button', { name: 'Mermaid', exact: true });
  const writes = () => page.evaluate(() => Reflect.get(window, 'diagramWrites') as string[]);
  await expect(copy).toBeEnabled();
  await copy.focus();
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await expect(copy).toBeFocused();
  expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(status).toHaveText('بانتظار انتهاء محاولة النسخ…');
  expect(await writes()).toHaveLength(1);
  expect((await writes())[0]).toContain('Table ');
  await mermaid.press('Enter');
  await expect(mermaid).toHaveAttribute('aria-pressed', 'true');
  await copy.press('Enter');
  await expect(copy).toBeFocused();
  expect(await writes()).toHaveLength(1);
  await page.evaluate(() => Reflect.get(window, 'finishOldDiagramWrite')());
  await expect(copy).toBeEnabled();
  await expect(status).toBeEmpty();
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(status).toHaveText('تم نسخ كود المخطط إلى الحافظة.');
  expect(await writes()).toHaveLength(2);
  expect((await writes())[1]).toMatch(/^erDiagram\b/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('source-tab copy denial selects the exact source and Escape returns to its own button', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: (source: string) => new Promise<void>((_, reject) => {
        Reflect.set(window, 'testInlineDiagramSource', source);
        Reflect.set(window, 'rejectInlineDiagramCopy', () => reject(new DOMException('Denied', 'NotAllowedError')));
      }),
    } });
  });
  await page.goto('/learn/diagram-lab#diagram-erd');
  const card = page.locator('article#diagram-erd');
  const codeTab = card.getByRole('tab', { name: /كود المصدر/ });
  const preview = card.getByRole('tab', { name: /المحرر المعتمد/ });
  const topCopy = card.getByRole('button', { name: /^نسخ كود/ });
  const status = card.getByRole('status', { name: 'حالة النسخ', exact: true });
  const fallback = card.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي', exact: true });
  await expect(codeTab).toBeEnabled();
  await codeTab.press('Enter');
  const panel = card.getByRole('tabpanel');
  const inlineCopy = panel.getByRole('button');
  await expect(inlineCopy).toHaveAccessibleName(/نسخ من تبويب مصدر/);
  const source = (await panel.locator('pre code').textContent())!;
  await inlineCopy.press('Enter');
  await expect.poll(() => page.evaluate(() => typeof Reflect.get(window, 'rejectInlineDiagramCopy'))).toBe('function');
  await page.evaluate(() => Reflect.get(window, 'rejectInlineDiagramCopy')());
  await expect(fallback).toBeFocused();
  await expect(fallback).toHaveValue(source);
  await expect(status).toContainText('تم تحديد الكود');
  expect(await fallback.evaluate(el => (el as HTMLTextAreaElement).selectionStart === 0 && (el as HTMLTextAreaElement).selectionEnd === (el as HTMLTextAreaElement).value.length)).toBe(true);
  await fallback.press('Escape');
  await expect(inlineCopy).toBeFocused();
  await expect(fallback).toHaveCount(0);
  expect((await inlineCopy.boundingBox())!.height).toBeGreaterThanOrEqual(44);

  // When the originating tab is closed while a second copy is pending, the
  // result must not steal focus; Escape from the manual field goes to a live button.
  await inlineCopy.press('Enter');
  await expect(status).toContainText('بانتظار');
  await expect(inlineCopy).toHaveAttribute('aria-disabled', 'true');
  await expect(topCopy).toHaveAttribute('aria-disabled', 'true');
  await preview.press('Enter');
  await page.evaluate(() => Reflect.get(window, 'rejectInlineDiagramCopy')());
  await expect(fallback).toHaveValue(source);
  await expect(preview).toBeFocused();
  await expect(status).not.toContainText('تم تحديد الكود');
  await card.getByRole('button', { name: 'حدّد كود المخطط', exact: true }).press('Enter');
  await expect(fallback).toBeFocused();
  await fallback.press('Escape');
  await expect(topCopy).toBeFocused();
  await expect(fallback).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
