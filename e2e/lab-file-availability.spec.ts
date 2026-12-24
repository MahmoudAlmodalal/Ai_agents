import { STANDALONE_COMPOSE_LAB } from '../src/data/standaloneComposeLab';
import { NEXT_LAYOUT_SOURCE_PACK, REACT_ROW_SOURCE_PACK, NEXT_PUBLIC_SOURCE_PACK } from '../src/data/buildLabSourcePacks';
import { STANDALONE_FRAMEWORK_LABS } from '../src/data/standaloneFrameworkLabs';
import { STANDALONE_BASH_LABS } from '../src/data/standaloneBashLabs';
import { expect, test } from '@playwright/test';
import { LOCAL_LABS, LOCAL_LAB_STARTER_OPTIONS, localLabDirectoryLinkId } from '../src/data/localLabs';
import { STANDALONE_BROWSER_LABS } from '../src/data/standaloneBrowserLabs';
import { STANDALONE_PYTHON_LABS } from '../src/data/standalonePythonLabs';
import { STANDALONE_NODE_LABS } from '../src/data/standaloneNodeLabs';

const files = new Map<string, { filename: string; anchor: string }>([...STANDALONE_BROWSER_LABS, ...STANDALONE_PYTHON_LABS, ...STANDALONE_NODE_LABS, ...STANDALONE_BASH_LABS, ...STANDALONE_FRAMEWORK_LABS, STANDALONE_COMPOSE_LAB].map(file => [file.slug, file]));

for (const javaScriptEnabled of [true, false]) {
  test(`lab file availability matches the exact lesson links in the directory and starter cards (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-local-labs');
      const section = page.getByRole('region', { name: 'مختبرات برمجية للتشغيل المحلي (56)' });
      await expect(section.locator('#learn-lab-file-availability')).toContainText('53 من 56 مختبرًا');
      await expect(section.locator('#learn-lab-file-availability')).toContainText('3 حزمة مصادر');
      await expect(section.locator('#learn-lab-file-availability')).toContainText('كل المختبرات لها ملفات أو حزم مصادر');
      await expect(section.locator('[data-lab-file-kind="download"]')).toHaveCount(53);
      await expect(section.locator('[data-lab-file-kind="copy"]')).toHaveCount(0);
      await expect(section.locator('[data-lab-file-kind="pack"]')).toHaveCount(3);
      await expect(section.locator('a[download]')).toHaveCount(1); // blank evidence worksheet only
      for (const lab of LOCAL_LABS) {
        const link = page.locator('#' + localLabDirectoryLinkId(lab.slug));
        const card = link.locator('..');
        const file = files.get(lab.slug);
        const availability = card.locator('[data-lab-file-kind]');
        const isPack = [NEXT_LAYOUT_SOURCE_PACK, REACT_ROW_SOURCE_PACK, NEXT_PUBLIC_SOURCE_PACK].find(pack => pack.slug === lab.slug);
        await expect(availability).toHaveAttribute('data-lab-file-kind', file ? 'download' : isPack ? 'pack' : 'copy');
        if (file) {
          await expect(availability.locator('bdi')).toHaveText(file.filename);
          await expect(availability.locator('bdi')).toHaveAttribute('dir', 'ltr');
          await expect(link).toHaveAccessibleDescription(new RegExp(file.filename.replace('.', '\\.')));
        } else if (isPack) {
          await expect(availability.locator('bdi')).toHaveText(isPack.filename);
        } else {
          await expect(availability).toContainText('لا يوجد ملف مستقل للتنزيل لهذا المختبر');
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      // Follow each first-lab choice through the directory, to the actual source.
      for (const { slug } of LOCAL_LAB_STARTER_OPTIONS) {
        await page.goto('/start#start-local-lab');
        const starters = page.getByRole('region', { name: 'جرّب مختبرًا صغيرًا قبل مشروعك' });
        await expect(starters.locator('[data-lab-file-kind="download"]')).toHaveCount(5);
        await expect(starters.locator('[data-lab-file-kind="copy"]')).toHaveCount(0);
        const link = starters.locator(`a[href="/learn#${localLabDirectoryLinkId(slug)}"]`);
        const file = files.get(slug);
        await expect(link.locator('..').locator('[data-lab-file-kind]')).toHaveAttribute('data-lab-file-kind', file ? 'download' : 'copy');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await link.press('Enter');
        const cardLink = page.locator('#' + localLabDirectoryLinkId(slug));
        await expect(cardLink).toBeFocused();
        expect((await cardLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await cardLink.press('Enter');
        if (file) {
          await expect(page.locator('#' + file.anchor)).toBeFocused();
          await expect(page.getByRole('link', { name: 'تنزيل ملف المختبر: ' + file.filename, exact: true })).toHaveAttribute('download', file.filename);
        } else {
          await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
          await expect(page.locator('pre code').first()).toBeVisible();
        }
        expect(downloads).toBe(0);
      }
    } finally { await context.close(); }
  });
}
