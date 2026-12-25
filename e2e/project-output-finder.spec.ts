import { expect, test } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';
import { formatBidiString } from '../src/components/BidiText';

test('project map keeps every authored output visible without scripts and links to its explanation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start#project-path');
    const cards = page.locator('.project-map-lesson-card');
    const topics = getAllTopics();
    await expect(cards).toHaveCount(58);
    for (const topic of topics) {
      const card = cards.filter({ has: page.locator(`a[data-project-card-link][href="/learn/${topic.slug}"]`) });
      const outputs = card.locator('dl dd');
      expect((await outputs.allTextContents()).map(x=>x.trim())).toEqual(topic.outputs.map(output=>formatBidiString(output).trim()));
      if (topic.outputs.length) {
        await expect(card.getByRole('link', { name: new RegExp(`افتح شرح مخرجات الموضوع ${topic.number}:`) })).toHaveAttribute('href', '/learn/' + topic.slug + '#reader-outputs');
      }
    }
    const topic = cards.filter({ has: page.locator('a[data-project-card-link][href="/learn/backend-architecture-api-contracts"]') });
    await expect(topic.locator('dl')).toContainText('docs/PERMISSIONS_MATRIX.md');
    const link = topic.getByRole('link', { name: /^افتح شرح مخرجات الموضوع 40:/ });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#reader-outputs');
    await expect(page.locator('#reader-outputs')).toBeFocused();
    await expect(page.locator('#reader-outputs')).toContainText('docs/PERMISSIONS_MATRIX.md');
  } finally { await context.close(); }
});

test('exact project output filename reveals each matching lesson without changing the map or saving a query', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/start#project-path');
  await page.locator('#project-group-index').press('Enter');
  const index = page.getByRole('navigation', { name: 'فهرس مجموعات خارطة المشروع' });
  const query = index.getByRole('searchbox');
  await query.fill('docs/TEST_RESULTS.md');
  const matches = index.getByRole('link', { name: /^مخرج الموضوع/ });
  await expect(matches).toHaveCount(2);
  await expect(matches.nth(0)).toHaveAccessibleName(/46.*docs\/TEST_RESULTS.md/);
  await expect(matches.nth(1)).toHaveAccessibleName(/56.*docs\/TEST_RESULTS.md/);
  await expect(matches.first()).toHaveAccessibleDescription(/مش ملفات جاهزة للتنزيل/);
  await query.press('Enter');
  await expect(matches.first()).toBeFocused();
  await matches.nth(1).press('Escape');
  await expect(query).toBeFocused();
  await expect(query).toHaveValue('docs/TEST_RESULTS.md');
  const exact = (await matches.nth(1).getAttribute('href'))!;
  await matches.nth(1).press('Enter');
  await expect(page.locator(exact)).toBeFocused();
  await expect(page.locator(exact)).toHaveAttribute('href', '/learn/project-handoff-package');
  const card = page.locator(exact).locator('xpath=ancestor::li[1]');
  await expect(card.locator('dl')).toContainText('docs/TEST_RESULTS.md');
  await expect(page.locator('.project-map-lesson-card')).toHaveCount(58);
  await page.getByRole('link', { name: /ارجع لفهرس اختيار المجموعات من المجموعة/ }).last().press('Enter');
  await expect(query).toHaveValue('docs/TEST_RESULTS.md');
  await query.fill('docs/PERMISSIONS_MATRIX.md');
  await expect(matches).toHaveCount(1);
  await expect(matches.first()).toHaveAccessibleName(/40.*docs\/PERMISSIONS_MATRIX.md/);
  await query.fill('invalid/PERMISSIONS_MATRIX.md');
  await expect(matches).toHaveCount(0);
  await expect(index.getByRole('status')).toContainText('ما لقينا ملف Markdown مطابقًا');
  await expect(index.getByRole('link', { name: 'فهرس ملفات التدريب' })).toHaveAttribute('href', '/learn/training-files');
  await query.fill('README.md');
  await expect(matches).toHaveCount(4);
  await query.fill('docs/diagrams/README.md');
  await expect(matches).toHaveCount(1);
  await expect(matches.first()).toHaveAccessibleName(/07.*docs\/diagrams\/README.md/);
  expect(await page.evaluate(() => JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain('PERMISSIONS_MATRIX.md');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
