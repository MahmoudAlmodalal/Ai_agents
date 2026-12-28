import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getTopicBySlug } from '../src/lib/topicRegistry';
const linkNumber = (slug: string) => getTopicBySlug(slug)!.number;
import { LOCAL_LABS, LOCAL_LAB_STARTER_OPTIONS, LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_LOG } from '../src/data/localLabs';

for (const javaScriptEnabled of [true, false]) {
  test(`start page opens an available first lab and evidence record without automatic execution (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/start');
      const entry = page.locator('#shortcut-start-local-lab');
      expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await entry.press('Enter');
      const heading = page.locator('#start-local-lab');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const starter = page.getByRole('region', { name: 'جرّب مختبرًا صغيرًا قبل مشروعك' });
      const cards = starter.locator('ul > li');
      await expect(cards).toHaveCount(5);
      for (const [index, option] of LOCAL_LAB_STARTER_OPTIONS.entries()) {
        const lab = LOCAL_LABS.find(item => item.slug === option.slug)!;
        const card = cards.nth(index);
        await expect(card).toContainText(lab.runtime);
        await expect(card).toContainText(lab.limit);
        await expect(card).toContainText('قراءة أم تشغيل؟');
        const firstFiles = ['focus_order_lab.html', 'demo_rehearsal_lab.html', 'bash git_local_lab.sh', 'python quantity_lab.py', 'node json_list_lab.mjs'];
        await expect(card).toContainText(firstFiles[index]);
        await expect(card).toContainText('لم يُنفّذ');
        if (lab.slug === 'tailwind-css-responsive') {
          await expect(card).toContainText('لا تحتاج JavaScript أو Node.js أو إنترنت');
          await expect(card).toContainText('إذا قرأت الملف فقط ولم تجرّب التنقل');
        }
        if (lab.slug === 'project-demo-day') await expect(card).toContainText('JavaScript مفعّلة');
        const link = card.locator('a[href="/learn#learn-lab-' + lab.slug + '"]');
        const setup = card.getByRole('link', { name: 'افتح فحص التجهيز للموضوع ' + linkNumber(lab.slug), exact:true });
        await expect(setup).toHaveAttribute('href', '/learn#learn-lab-runtime-' + lab.family);
        expect((await setup.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await setup.press('Enter');
        const runtime = page.locator('#learn-lab-runtime-' + lab.family);
        await expect(runtime).toBeFocused();
        await expect(runtime).toBeInViewport();
        if (lab.family === 'python') {
          await page.keyboard.press('Tab');
          await expect(runtime.locator('..').locator('summary')).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(runtime.locator('..').locator('[data-python-assert-mode-help]')).toBeVisible();
        }
        await page.goBack();
        await expect(page).toHaveURL('/start#start-local-lab');
        expect(downloads).toBe(0);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).toHaveAttribute('href', `/learn#learn-lab-${lab.slug}`);
        await expect(link).toHaveAccessibleDescription(/حدود التجربة/);
        await link.press('Enter');
        const directoryCard = page.locator('#learn-lab-' + lab.slug);
        await expect(directoryCard).toBeFocused();
        await expect(directoryCard).toBeInViewport();
        await expect(directoryCard).toHaveAttribute('href', `/learn/${lab.slug}#${lab.anchor}`);
        await directoryCard.press('Enter');
        await expect(page).toHaveURL(`/learn/${lab.slug}#${lab.anchor}`);
        const labHeading = page.locator('#' + lab.anchor);
        await expect(labHeading).toBeFocused();
        await expect(labHeading).toBeInViewport();
        await expect(page.locator(`section[aria-labelledby="${lab.anchor}"] pre code`).first()).toBeAttached();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.goto('/start#start-local-lab');
        await expect(heading).toBeInViewport();
      }
      expect(downloads).toBe(0);
      await expect(starter).toContainText('لم يُنفّذ');
      await expect(starter).toContainText('نجاح المختبر مش دليل إن مشروعك نجح');
      const log = starter.locator('a[href="/learn#learn-local-lab-log-title"]');
      expect((await log.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await log.press('Enter');
      const logTitle = page.locator('#learn-local-lab-log-title');
      await expect(logTitle).toBeFocused();
      await expect(logTitle).toBeInViewport();
      expect(downloads).toBe(0);
      const fileLink = page.getByRole('link', { name: 'تنزيل سجل المختبر الفارغ: ' + LOCAL_LAB_LOG_FILENAME, exact: true });
      const [file] = await Promise.all([page.waitForEvent('download'), fileLink.press('Enter')]);
      expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
      expect(readFileSync(await file.path(), 'utf8')).toBe(LOCAL_LAB_LOG);
      await page.locator('a[href="/start#start-local-lab"]').press('Enter');
      await expect(heading).toBeFocused();
      const back = starter.getByRole('link', { name: 'ارجع لاختصار أول مختبر' });
      await back.press('Enter');
      await expect(entry).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
