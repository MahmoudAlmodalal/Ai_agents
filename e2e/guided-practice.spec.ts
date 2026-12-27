import { test, expect } from '@playwright/test';
import { PRACTICE_INDEX, practicePath } from '../src/data/sessions/practiceIndex';
import { PRACTICE_LESSONS } from '../src/data/sessions/practiceLessons';

test('all twelve practice pages work without scripts and return to their place in the path', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn#guided-practice');
    const paths = PRACTICE_INDEX.map(practicePath);
    const links = page.locator('section[aria-labelledby="guided-practice"] a');
    expect(await links.evaluateAll(nodes => nodes.map(n => n.getAttribute('href')))).toEqual(paths);
    const topics = await page.locator('a[id^="overview-topic-"]').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')));
    expect(topics).toHaveLength(58);
    for (const item of PRACTICE_INDEX) {
      const response = await page.goto(practicePath(item));
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toHaveText(item.title);
      const solution = page.locator('article details').first();
      await expect(solution.locator('p')).not.toBeVisible();
      await solution.locator('summary').press('Enter');
      await expect(solution.locator('p')).toBeVisible();
      await expect(solution.locator('p')).toHaveText(PRACTICE_LESSONS[item.slug].solution.replaceAll('`', ''));
      const nav = page.getByRole('navigation', { name: 'متابعة مسار المشروع' });
      await expect(nav.locator('a').first()).toHaveAttribute('href', topics[item.after - 1] ?? '/start');
      await expect(nav.locator('a').last()).toHaveAttribute('href', topics[item.after]!);
      for (const size of [16, 28]) {
        const clipped = await page.evaluate(font => {
          document.documentElement.style.fontSize = font + 'px';
          return [...document.querySelectorAll('article, article section, article pre, article li, article summary')]
            .filter(el => el.getBoundingClientRect().left < -1 || el.getBoundingClientRect().right > innerWidth + 1)
            .map(el => el.tagName);
        }, size);
        expect(clipped, item.slug).toEqual([]);
      }
    }
    expect((await page.goto('/learn/practice/unknown'))?.status()).toBe(404);
  } finally {
    await context.close();
  }
});

test('project map, search, copy and lesson neighbors connect the agent practice', async ({page, context}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/start');
  await expect(page.locator('a[href^="/learn/practice/"]')).toHaveCount(12);
  await page.goto('/');
  await page.getByRole('searchbox', {name: 'ابحث في المواضيع'}).fill('هندسة البرومبتات');
  const result = page.locator('a[href="/learn/practice/agent-prompts"]');
  await expect(result).toBeVisible();
  await expect(page.locator('#catalog-result-status')).toContainText('دروس تطبيقية مطابقة');
  await result.click();
  await page.getByRole('button', {name: 'نسخ البرومبت'}).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(PRACTICE_LESSONS['agent-prompts'].prompt);
  await page.locator('a[href="/learn/ai-coding-agent"]').click();
  await expect(page.locator('#lesson-checkpoint')).toBeVisible();
  await expect(page.locator('a[href="/learn/practice/agent-prompts"]')).toBeVisible();
});

test('checkpoint answers, status vocabulary and production prerequisites are usable on mobile', async ({ page }) => {
  await page.setViewportSize({width: 360, height: 800});
  await page.goto('/learn/typescript-types');
  await page.getByRole('link', {name:'ابدأ بمثال وسؤال'}).click();
  await expect(page.locator('#lesson-checkpoint')).toBeInViewport();
  const card = page.locator('section[aria-labelledby="lesson-checkpoint"]');
  await card.getByText('جرّب الإجابة ثم اكشف التفسير').press('Enter');
  await expect(card.getByText(/افحص القيمة ثم/)).toBeVisible();
  await card.getByText(/قاموس حالات طلب الاستعارة/).press('Enter');
  await expect(card.getByRole('table')).toContainText('PENDING_REVIEW');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  for (let number = 14; number <= 20; number++) {
    await page.goto('/learn/production/' + number);
    await expect(card).toBeVisible();
    await expect(card.locator('a')).toHaveAttribute('href', /^\/learn\/[a-z-]+#reader-outputs$/);
    await card.locator('summary').press('Enter');
    await expect(card.locator('details p')).toBeVisible();
  }
});
