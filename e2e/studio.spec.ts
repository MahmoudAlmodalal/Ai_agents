import { test, expect } from '@playwright/test';

for (const width of [320, 360, 390, 768, 1024, 1366, 1440]) {
  test('studio layout and themes at ' + width, async ({ page }, info) => {
    test.setTimeout(100000);
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
    for (const path of ['/', '/learn', '/learn/project-idea-mvp', '/prompts', '/prompts/launch', '/dashboard']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      const title = page.locator('main h1').first();
      await expect(title).toBeVisible();
      const box = await title.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.width + box!.x).toBeLessThanOrEqual(width + 1);
      expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width+1);
      if (width < 1024) {
        await expect(page.locator('.studio-dock')).toBeVisible();
        await expect(page.locator('.studio-dock a, .studio-dock button')).toHaveCount(5);
      } else await expect(page.locator('.studio-dock')).toBeHidden();
      if (path === '/') {
        await expect(page.locator('.studio-actions a').first()).toHaveAttribute('href','/prompts/launch');
        await expect(page.locator('.studio-path li')).toHaveCount(4);
      }
      if (path === '/prompts') {
        const field = page.locator('main input[type=search]').first();
        await expect(field).toBeInViewport();
      }
      if (width === 390 || width === 1366) {
        const theme = page.locator('.site-header-main button[title]').first();
        const before = await page.screenshot();
        await theme.click();
        await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
        const after = await page.screenshot();
        expect(before.equals(after)).toBeFalsy();
        await info.attach(path + ' light', {body:before,contentType:'image/png'});
        await info.attach(path + ' dark', {body:after,contentType:'image/png'});
        const view = path === '/' ? 'home' : path.slice(1).replaceAll('/', '-');
        await page.screenshot({path:info.outputPath('studio-review', view + '-' + width + '-dark.png')});
        await theme.click();
        await expect(page.locator('html')).toHaveAttribute('data-theme','light');
        await page.screenshot({path:info.outputPath('studio-review', view + '-' + width + '-light.png')});
      }
    }
  });
}

test('mobile menu returns focus to its opener', async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  const opener=page.locator('.studio-dock button');
  await opener.click();
  await expect(page.locator('#mobile-nav-drawer')).toHaveAttribute('aria-hidden','false');
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
});

test('search dispatches to the three existing catalogues', async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  test.setTimeout(90000);
  await page.goto('/learn');
  for (const [scope,field] of [['البرومبتات','#studio-prompt-search'],['الأدوات','#unified-tools-search'],['الدروس','#mobile-topic-search input']]) {
    await page.getByRole('button',{name:'بحث سريع'}).click();
    const modal = page.getByRole('dialog',{name:'وين بدّك تبحث؟'});
    await modal.getByRole('searchbox').fill('واجهة');
    await modal.getByRole('radio',{name:scope}).check();
    await modal.getByRole('button',{name:'عرض النتائج'}).click();
    await expect(page.locator(field)).toHaveValue('واجهة');
  }
});
