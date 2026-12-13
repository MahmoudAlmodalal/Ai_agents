import { expect, test, type Page } from '@playwright/test';

const publicPages = [
  '/', '/start', '/learn', '/learn/production', '/learn/production/15',
  '/templates', '/tools', '/models', '/glossary', '/faq', '/borrowhub',
  '/saved', '/dashboard', '/cheatsheet', '/roadmap', '/prompts', '/diagrams',
] as const;

async function expectNarrowMain(page: Page) {
  await expect(page.getByRole('main')).toBeVisible();
  await expect(page.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية' })).toBeEnabled();
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const layout = await page.evaluate(() => {
    const width = document.documentElement.scrollWidth;
    const main = document.querySelector('main')!;
    const offenders = Array.from(main.querySelectorAll('a, button, input, textarea, summary, h1, h2, h3, p, [role="region"]')).filter(node => {
      const box = node.getBoundingClientRect();
      if (!box.width || !box.height || (box.right <= innerWidth + 1 && box.left >= -1)) return false;
      if (node.closest('[aria-hidden="true"]') || getComputedStyle(node).visibility !== 'visible') return false;
      // A table or code block may intentionally scroll inside the viewport.
      for (let parent = node.parentElement; parent && parent !== main; parent = parent.parentElement) {
        const bounds = parent.getBoundingClientRect();
        if (bounds.left >= -1 && bounds.right <= innerWidth + 1 &&
          /^(auto|scroll|clip|hidden)$/.test(getComputedStyle(parent).overflowX)) return false;
      }
      return true;
    }).slice(0, 6).map(node => ({ tag: node.tagName, id: node.id, className: node.getAttribute('class') }));
    return { width, offenders };
  });
  expect(layout.width, `Overflowing content: ${JSON.stringify(layout.offenders)}`).toBe(320);
  expect(layout.offenders).toEqual([]);
}

for (const path of publicPages) {
  test(`${path} keeps its main content within a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    await expectNarrowMain(page);
  });
}

const openCases = [
  ['/models', 'model-trial-template', 'pre'],
  ['/templates', 'starter-handoff', 'pre'],
  ['/learn/production/15', 'qa-evidence-worksheet', 'textarea'],
  ['/learn/production/20', 'demo-case-study-worksheet', 'textarea'],
  ['/faq', 'faq-question-repo-site-handoff', 'a[data-faq-reference]'],
] as const;

for (const [path, fragment, content] of openCases) {
  test(`${fragment} stays readable when opened on a 320px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`${path}#${fragment}`);
    const details = page.locator(`#${fragment}`).locator('..');
    await expect(details).toHaveAttribute('open', '');
    await expect(details.locator(content).first()).toBeVisible();
    await expectNarrowMain(page);
  });
}

test('the handoff draft stays readable when the manual clipboard panel opens at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/templates#starter-handoff');
  const draft = page.locator('#starter-handoff').locator('..');
  const copy = draft.getByRole('button', { name: 'نسخ المسودة' });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  const select = draft.getByRole('button', { name: 'تحديد نص المسودة' });
  await expect(select).toBeVisible();
  await select.press('Enter');
  const field = draft.getByRole('textbox');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(/الحالة: لم يُفحص/);
  await expectNarrowMain(page);
});
