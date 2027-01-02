import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';

const earlierArtifact = [
  null, 'integration-review.md', 'qa-evidence.md', 'ai-evaluation.md',
  'local-deployment.md', 'release-checklist.md', 'runbook.md',
] as const;

for (const javaScriptEnabled of [true, false]) {
  test(`the seven production entry checks link to real earlier work and submission criteria (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const [index, artifact] of earlierArtifact.entries()) {
        const lecture = 14 + index;
        const path = `/learn/production/${lecture}`;
        await page.goto(path);
        const contents = page.getByRole('navigation', { name: 'داخل المحاضرة' });
        const entryLink = contents.getByRole('link', { name: 'من وين أبدأ؟', exact: true });
        await entryLink.press('Enter');
        await expect(page).toHaveURL(`${path}#lesson-entry`);
        const entry = page.getByRole('region', { name: 'من وين أبدأ؟' });
        await expect(entry.getByRole('heading')).toBeFocused();
        await expect(entry.getByText('جهّز أولًا:', { exact: true })).toBeVisible();
        await expect(entry.getByText('إذا لسه ما عندك:', { exact: true })).toBeVisible();
        if (lecture === 17) {
          await expect(entry).toContainText('قرارك بعدم استخدام نموذج لا يمنع بدء المحاضرة');
          await expect(entry.getByRole('link', { name: /قرار الميزة السابق.*اختياري/ })).toBeVisible();
        }
        if (lecture === 18) await expect(entry).toContainText('«لم يُنفّذ»');
        if (lecture === 19) await expect(entry).toContainText('لا تقدّمها كأنها حادثة حقيقية');
        const criteria = entry.getByRole('link', { name: 'شوف شروط التسليم' });
        expect((await criteria.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await criteria.press('Enter');
        await expect(page).toHaveURL(`${path}#gate-title`);
        const gate = page.getByRole('heading', { name: 'قبل أن تسلّم', exact: true });
        await expect(gate).toBeFocused();
        await expect(gate).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

        if (artifact) {
          const prior = entry.getByRole('link', { name: new RegExp(artifact.replace('.', '\\.')) });
          await expect(prior).toHaveAttribute('href', `/learn/production/${lecture - 1}#evidence-title`);
          await prior.press('Enter');
          await expect(page).toHaveURL(`/learn/production/${lecture - 1}#evidence-title`);
          await expect(page.locator('#evidence-title code')).toHaveText(artifact);
        } else {
          await entry.getByRole('link', { name: 'افتح خطوات بناء أول ميزة' }).press('Enter');
          await expect(page).toHaveURL('/learn/production/start');
        }
      }
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`each lecture has a keyboard shortcut to its exact worksheet (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const item of PRODUCTION_WORKSHEETS) {
        const path = `/learn/production/${item.lesson}`;
        await page.goto(path);
        const nav = page.getByRole('navigation', { name: 'داخل المحاضرة' });
        const link = nav.getByRole('link', { name: `قالب المحاضرة: ${item.artifact}`, exact: true });
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(link).toHaveAttribute('href', `#${item.id}`);
        await link.press('Enter');
        await expect(page).toHaveURL(`${path}#${item.id}`);
        const summary = page.locator(`summary[id="${item.id}"]`);
        await expect(summary).toBeFocused();
        await expect(summary).toBeInViewport();
        const panel = summary.locator('..');
        if (!javaScriptEnabled && !(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
        const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
        await expect(worksheet).toBeVisible();
        await expect(worksheet).not.toHaveValue('');
        if (!javaScriptEnabled) {
          const link = panel.getByRole('link', { name: `تنزيل القالب: ${item.artifact}`, exact: true });
          const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
          expect(download.suggestedFilename()).toBe(item.artifact);
          expect(await readFile((await download.path())!, 'utf8')).toBe(await worksheet.inputValue());
          await expect(page).toHaveURL(`${path}#${item.id}`);
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}


test('a docs-only project has a useful review path before integration is testable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#lesson-entry');
    const entry = page.getByRole('region', { name: 'من وين أبدأ؟' });
    await expect(entry).toContainText('فحص الربط يظل «لم يُنفّذ»');
    await expect(entry.getByRole('link', { name: 'افتح خطوات بناء أول ميزة' })).toBeVisible();
    const example = entry.getByRole('link', { name: 'شوف مثال المتطلّب الناقص من المهام' });
    expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await example.press('Enter');
    await expect(page).toHaveURL('/learn/spec-kit-workflow#spec-kit-analysis-example-title');
    const heading = page.locator('#spec-kit-analysis-example-title');
    await expect(heading).toContainText('المواصفة طلبت زر إعادة المحاولة');
    await expect(heading).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 14 entry opens the save explanation by keyboard without running a simulation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#lesson-entry');
    const entry = page.getByRole('region', { name: 'من وين أبدأ؟' });
    const shortcut = entry.getByRole('link', { name: 'جرّب الفرق بين ظهور الصف وتأكيد الحفظ', exact: true });
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    await expect(page).toHaveURL('/learn/production/14#save-preview-title');
    const exercise = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
    await expect(exercise.locator('#save-preview-title')).toBeFocused();
    await expect(exercise).toContainText('المحاكاة لا ترسل طلبًا ولا تحفظ بيانات');
    await page.keyboard.press('Tab');
    const written = exercise.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة', { exact: true });
    const disclosure = written.locator('..');
    await expect(written).toBeFocused();
    await expect(disclosure).not.toHaveAttribute('open', '');
    await page.keyboard.press('Enter');
    await expect(disclosure).toHaveAttribute('open', '');
    await expect(disclosure.getByText('في هذه اللحظة ما بنحسبه واجبًا محفوظًا.', { exact: false })).toBeVisible();
    await expect(exercise.locator('[data-save-preview-print-scenario]')).toBeHidden();
    await expect(exercise.getByRole('status')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`each lecture links to the same practice example from its contents and tasks (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const { lesson, examplesId } of PRODUCTION_WORKSHEETS) {
        const route = '/learn/production/' + lesson;
        await page.goto(route);
        const contents = page.getByRole('navigation', { name: 'داخل المحاضرة', exact: true });
        const shortcut = contents.locator(`a[href="#${examplesId}"]`);
        await expect(shortcut).toHaveCount(1);
        expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await shortcut.press('Enter');
        const target = page.locator('#' + examplesId);
        await expect(page).toHaveURL(route + '#' + examplesId);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        await contents.getByRole('link', { name: 'التطبيق', exact: true }).press('Enter');
        const lab = page.getByRole('region', { name: 'طبّق على مشروعك', exact: true });
        const labLink = lab.getByRole('link', { name: 'راجع مثالًا قبل التطبيق', exact: true });
        await expect(labLink).toHaveAccessibleDescription(/على مشروعك.*الفحص لم يُنفّذ/);
        await expect(labLink).not.toHaveAttribute('download');
        expect((await labLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await labLink.press('Enter');
        await expect(page).toHaveURL(route + '#' + examplesId);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        await page.emulateMedia({ media: 'print' });
        await expect(labLink).toBeHidden();
        const backToLab = page.getByRole('link', { name: 'بعد المثال: طبّق على مشروعك', exact: true });
        await expect(backToLab).toBeHidden();
        await page.emulateMedia({ media: 'screen' });

        await expect(backToLab).toHaveAttribute('href', '#lab-title');
        await expect(backToLab).not.toHaveAttribute('download');
        expect((await backToLab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await backToLab.press('Enter');
        await expect(page).toHaveURL(route + '#lab-title');
        const labHeading = lab.getByRole('heading');
        await expect(labHeading).toBeFocused();
        await expect(labHeading).toBeInViewport();
        await page.keyboard.press('Tab');
        await expect(labLink).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
