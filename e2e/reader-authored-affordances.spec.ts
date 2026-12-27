import { expect, test, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getAllTopics } from '../src/lib/topicRegistry';

const topics = getAllTopics();

async function expand(page: Page, selector: string) {
  await page.locator(selector + ' details').evaluateAll(els => els.forEach(el => (el as HTMLDetailsElement).open = true));
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

async function measure(page: Page, selector: string) {
  return page.locator(selector).evaluateAll(els => {
    const items = els.flatMap(el => {
      const node = el as HTMLElement, style = getComputedStyle(node), box = node.getBoundingClientRect();
      if (!box.width || !box.height || node.matches(':disabled,[aria-disabled=true]') ||
          node.closest('[aria-hidden=true]') || style.visibility !== 'visible') return [];
      if (node.tagName === 'A' && !['flex','inline-flex','block','grid','inline-grid','inline-block'].includes(style.display)) return [];
      return [{ name: (node.getAttribute('aria-label') || node.textContent?.trim() || '').slice(0,110),
        tag: node.tagName, w: box.width, h: box.height, left: box.left, right: box.right }];
    });
    return { count: items.length, small: items.filter(item => item.w < 43.99 || item.h < 43.99),
      clipped: items.filter(item => item.left < -1 || item.right > innerWidth + 1), width: document.documentElement.scrollWidth };
  });
}

// Audit every authored reader, not only five representative technical lessons.
// Prose inline links are not control surfaces and are deliberately excluded.
for (let offset = 0; offset < topics.length; offset += 10) {
  test('authored controls fit 320px topics ' + (offset + 1) + '–' + Math.min(offset + 10, topics.length), async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    let count = 0;
    for (const topic of topics.slice(offset, offset + 10)) {
      await page.goto('/learn/' + topic.slug);
      await expect(page.getByRole('button', { name: 'إرسال الإجابات', exact: true })).toBeEnabled();
      await expand(page, '.topic-authored-html');
      const info = await measure(page, '.topic-authored-html :is(button,a[href],summary,input,select,textarea,[role=button])');
      count += info.count;
      expect(info.small, topic.slug).toEqual([]);
      expect(info.clipped, topic.slug).toEqual([]);
      expect(info.width, topic.slug).toBe(320);
    }
    console.log('Measured authored controls in range: ' + count);
    expect(count).toBeGreaterThan(0);
  });
}

const affected = [
  ['react-components-state', 'جرّب ترتيب الردود بنفسك'],
  ['react-components-state', 'جرّب المفتاحين في الموقع'],
  ['relational-erd-design', 'قارن بالمرجع المركب في DBML'],
  ['dbml-dbdiagram-io', 'مراجعة المفتاح في SQL المصدّر'],
  ['services-selectors', 'مختبر التراجع إذا فشلت كتابة الحركة'],
  ['ux-blueprint', 'راجع تعافي النموذج القصير'],
  ['plantuml', 'https://www.planttext.com/ ↗'],
  ['plantuml', 'https://www.plantuml.com/plantuml/uml/ ↗'],
  ['docker-container-workflow', 'مختبر الإعداد السابق'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  test('nine formerly undersized authored shortcuts have keyboard focus and full touch area (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const [slug, label] of affected) {
        await page.goto('/learn/' + slug);
        await expand(page, '.topic-authored-html');
        const link = page.locator('.topic-authored-html').getByRole('link', { name: label, exact: true });
        await expect(link).toHaveClass(/inline-flex/);
        await link.focus();
        await page.keyboard.press('Shift+Tab');
        await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        const box = (await link.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(await link.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none');
      }
      const target = page.locator('.topic-authored-html').getByRole('link', { name: 'مختبر الإعداد السابق', exact: true });
      await target.press('Enter');
      await expect(page.locator('#docker-compose-config-proof')).toBeFocused();
      await expect(page).toHaveURL(/#docker-compose-config-proof$/);
    } finally {
      await context.close();
    }
  });
}

test('both extracted lesson archives preserve all authored shortcut touch areas without scripts or network', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const network: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) network.push(request.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unpack = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(unpack.status, unpack.stderr).toBe(0);
      let count = 0;
      for (const topic of topics) {
        await reader.goto(pathToFileURL(root + '/course/topics/' + topic.slug + '/lesson.html').href);
        // Test instrumentation reveals all authored sections for layout
        // measurement, without relying on any app script or network.
        await expand(reader, 'article');
        const shortcutCount = await reader.locator('article a.inline-flex[href]:visible').count();
        const result = await measure(reader, 'article a.inline-flex[href]');
        expect(result.count, topic.slug).toBe(shortcutCount);
        expect(result.small, topic.slug).toEqual([]);
        expect(result.clipped, topic.slug).toEqual([]);
        expect(result.width, topic.slug).toBe(320);
        count += result.count;
      }
      console.log(kind + ' extracted authored shortcuts: ' + count);
      expect(count).toBeGreaterThan(10);
      // Exercise an actual local link, not an external tool URL.
      await reader.goto(pathToFileURL(root + '/course/topics/docker-container-workflow/lesson.html').href + '#docker-compose-network-proof');
      const shortcut = reader.getByRole('link', { name: 'مختبر الإعداد السابق', exact: true });
      await shortcut.press('Enter');
      await expect(reader.locator('#docker-compose-config-proof')).toBeFocused();
      expect(network).toEqual([]);
    }
  } finally {
    await context.close();
  }
});
