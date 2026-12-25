import { expect, test } from '@playwright/test';

const cases = [['01', 'project-idea-mvp'], ['20', 'screen-inventory'], ['58', 'project-portfolio-entry']] as const;
for (const javaScriptEnabled of [true, false]) {
  test(`numbered reader return opens exact topic row without scripts ${javaScriptEnabled}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const [number, slug] of cases) {
        await page.goto('/learn/' + slug + '#reader-neighbors');
        const footer = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
        const back = footer.getByRole('link', { name: new RegExp(`ارجع للموضوع ${number} في فهرس الأرقام`) });
        const id = 'learn-numbered-topic-' + number;
        await expect(back).toHaveAttribute('href', '/learn#' + id);
        await expect(back).toHaveAccessibleDescription(/يحتاج اتصالًا بالإنترنت/);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await page.emulateMedia({ media: 'print' });
        await expect(back).toBeHidden();
        await page.emulateMedia({ media: 'screen' });
        await back.press('Enter');
        await expect(page).toHaveURL('/learn#' + id);
        const row = page.locator('#' + id);
        const details = page.locator('#learn-topic-number-index').locator('..');
        await expect(details).toHaveAttribute('open', '');
        await expect(row).toBeFocused();
        await expect(row).toBeInViewport();
        await expect(row).toHaveAttribute('href', '/learn/' + slug);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (number !== '58') {
          await page.keyboard.press('Tab');
          const nextNumber = String(Number(number) + 1).padStart(2, '0');
          // 20 ends a range; the next stop is its range-return link.
          if (number === '20') {
            await expect(details.getByRole('region', { name: 'المواضيع 11–20' }).getByRole('link', { name: 'ارجع لنفس اختصار النطاق' })).toBeFocused();
          } else {
            await expect(page.locator('#learn-numbered-topic-' + nextNumber)).toBeFocused();
          }
        }
        await row.press('Enter');
        await expect(page).toHaveURL('/learn/' + slug);
        if (javaScriptEnabled) expect(await page.evaluate(key => localStorage.getItem(key), 'ai-agents-reader-place-v1:'+slug)).toBeNull();
      }
    } finally { await context.close(); }
  });
}

test('numbered return gets its exact focus back after connection loss', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/screen-inventory#reader-neighbors');
  const footer = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
  const back = footer.locator('[data-neighbor-online-action="number"]');
  const saved = footer.getByRole('link', { name: 'عرض الدروس المحفوظة' });
  const previous = footer.getByRole('link', { name: /الموضوع السابق/ });
  await expect(page.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toBeEnabled();
  await back.focus();
  await context.setOffline(true);
  await expect(back).toHaveCount(0);
  await expect(saved).toBeFocused();
  await context.setOffline(false);
  await expect(back).toBeFocused();
  await context.setOffline(true);
  await expect(saved).toBeFocused();
  await previous.focus();
  await context.setOffline(false);
  await expect(back).toBeVisible();
  await expect(previous).toBeFocused();
  await back.press('Enter');
  await expect(page.locator('#learn-numbered-topic-20')).toBeFocused();
});

test('legacy summary URL remains a working disclosure, without silently opening a lesson', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn#learn-topic-number-index');
    const summary = page.locator('#learn-topic-number-index');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    await expect(page.locator('#learn-numbered-topic-20')).toBeVisible();
    await expect(page).toHaveURL('/learn#learn-topic-number-index');
  } finally { await context.close(); }
});
