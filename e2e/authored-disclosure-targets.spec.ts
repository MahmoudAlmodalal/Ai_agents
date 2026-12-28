import { expect, test } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';

const lessons = getAllTopics().map(topic => ({
  slug: topic.slug,
  count: (topic.htmlContent.match(/<summary\b/g) ?? []).length + (topic.slug === 'python-backend-foundation' ? 1 : 0), // Generated quantity evidence disclosure.
})).filter(topic => topic.count > 0);

for (let group = 0; group < 3; group++) {
  test(`authored disclosures meet actual CSS pixel touch targets without scripts: group ${group + 1}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    const undersized: string[] = [];
    let measured = 0;
    let minimum = Infinity;
    try {
      const page = await context.newPage();
      for (const lesson of lessons.filter((_, i) => i % 3 === group)) {
        await page.goto('/learn/' + lesson.slug);
        const summaries = page.locator('.topic-authored-html details > summary');
        await expect(summaries).toHaveCount(lesson.count);
        for (const width of [320, 360]) {
          await page.setViewportSize({ width, height: 800 });
          const sizes = await summaries.evaluateAll(nodes => nodes.map(node => {
            const rect = node.getBoundingClientRect();
            return { text: node.textContent?.trim(), height: rect.height, width: rect.width };
          }));
          for (const size of sizes) {
            measured += 1;
            minimum = Math.min(minimum, size.height, size.width);
            if (size.height < 44 || size.width < 44) undersized.push(`${lesson.slug} @${width}: ${size.width}×${size.height} ${size.text}`);
          }
          expect(await page.evaluate(() => document.documentElement.scrollWidth), lesson.slug).toBe(width);
        }
        const first = summaries.first();
        const details = first.locator('..');
        const initiallyOpen = await details.getAttribute('open') !== null;
        await first.press('Enter');
        await expect(first).toBeFocused();
        if (initiallyOpen) await expect(details).not.toHaveAttribute('open', '');
        else await expect(details).toHaveAttribute('open', '');
        await first.press('Space');
        if (initiallyOpen) await expect(details).toHaveAttribute('open', '');
        else await expect(details).not.toHaveAttribute('open', '');
      }
      console.log(`Group ${group + 1}: ${measured} measurements, minimum ${minimum}px, ${undersized.length} undersized`);
      expect(undersized).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test('hydrated Next.js lesson and quick preview share native 44px disclosures at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/nextjs-app-router');
  await expect(page.locator('.topic-authored-html')).toHaveAttribute('data-code-copy-ready', '');
  const lesson = page.getByRole('region', { name: 'مثال: أي عداد يبقى بعد التنقل بين الصفحات؟' });
  const answer = lesson.locator('summary');
  expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await answer.press('Enter');
  await expect(lesson.locator('details')).toHaveAttribute('open', '');
  await expect(answer).toBeFocused();
  await page.goto('/');
  const header = page.locator('.site-header-sub');
  const searchToggle=header.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchToggle).toHaveAttribute('aria-keyshortcuts','Alt+/');
  await searchToggle.press('Enter');
  const search = header.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await search.fill('nextjs-app-router');
  await search.press('Enter');
  const card = page.locator('article.topic-card').filter({
    has: page.locator('h3 a[href="/learn/nextjs-app-router"]'),
  });
  const opener = card.getByRole('button', { name: 'معاينة سريعة' });
  await opener.press('Enter');
  const dialog = page.locator('.modal-container-box');
  const preview = dialog.getByRole('region', { name: 'مثال: أي عداد يبقى بعد التنقل بين الصفحات؟' });
  const summary = preview.locator('summary');
  await expect(summary).toBeVisible();
  // Opening motion initially scales the entire dialog to 98%. Measure after it settles.
  await expect.poll(async () => (await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect.poll(async () => (await summary.boundingBox())!.width).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(preview.locator('details')).toHaveAttribute('open', '');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
