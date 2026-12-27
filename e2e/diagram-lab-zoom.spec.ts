import { expect, test } from '@playwright/test';

test('lab zoom waits for the actual diagram and gives keyboard focus and feedback at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/learn/diagram-lab');
  const card = page.locator('article#diagram-user-flow');
  const preview = card.getByRole('tabpanel', { name: /المعاينة البصرية/ });
  const controls = preview.getByRole('group', { name: 'أدوات تكبير المعاينة', exact: true });
  const zoomIn = controls.getByRole('button', { name: 'تكبير المخطط', exact: true });
  const zoomOut = controls.getByRole('button', { name: 'تصغير المخطط', exact: true });
  const reset = controls.getByRole('button', { name: 'إعادة ضبط المقياس', exact: true });
  const status = preview.getByRole('status', { name: 'مقياس المعاينة', exact: true });
  const svg = preview.locator('svg[id^="mermaid-"]');
  await expect(svg).toHaveCount(0);
  const readiness = card.getByTestId('diagram-preview-readiness');
  await expect(readiness).toContainText('المعاينة المحلية لسه مش جاهزة');
  await expect(controls).toHaveAccessibleDescription('التكبير متاح بعد ظهور المعاينة.');
  for (const button of [zoomIn, zoomOut, reset]) await expect(button).toBeDisabled();
  await controls.scrollIntoViewIfNeeded();
  await expect(svg).toBeVisible();
  await expect(readiness).toContainText('معاينة محلية جاهزة لهذه الصيغة؛ مش دليل على صحة التصميم');
  await expect(controls).toHaveAccessibleDescription('التكبير بيغيّر عرض الرسم فقط، مش كود المصدر.');
  for (const button of [zoomIn, zoomOut, reset]) {
    await expect(button).toBeEnabled();
    const box = (await button.boundingBox())!;
    expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
  }
  const canvas = svg.locator('xpath=../..');
  await expect.poll(async () => {
    const toolbar = (await controls.boundingBox())!;
    return toolbar.y + toolbar.height <= (await canvas.boundingBox())!.y;
  }).toBe(true);
  await zoomIn.press('Enter');
  await expect(zoomIn).toBeFocused();
  await expect(status).toContainText('120%');
  await expect(svg.locator('..')).toHaveAttribute('style', /width:\s*120%/);
  await page.keyboard.press('Tab');
  await expect(zoomOut).toBeFocused();
  await zoomOut.press('Enter');
  await expect(status).toContainText('100%');
  await zoomOut.press('Enter');
  await expect(status).toContainText('80%');
  await page.keyboard.press('Tab');
  await expect(reset).toBeFocused();
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(status).toContainText('100%');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test.describe('lab preview without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 760 } });

  test('unavailable zoom is explained and cannot claim a rendered scale', async ({ page }) => {
    await page.goto('/learn/diagram-lab#diagram-user-flow');
    const card = page.locator('article#diagram-user-flow');
    const preview = card.getByRole('tabpanel', { name: /المعاينة البصرية/ });
    const controls = preview.getByRole('group', { name: 'أدوات تكبير المعاينة', exact: true });
    await expect(preview.getByText('المعاينة والتكبير يحتاجان JavaScript.', { exact: true })).toBeVisible();
    await expect(card.getByTestId('diagram-preview-readiness')).toContainText('المعاينة المحلية لسه مش جاهزة');
    await expect(card.getByText('Mermaid Live Rendered', { exact: true })).toHaveCount(0);
    for (const button of await controls.getByRole('button').all()) await expect(button).toBeDisabled();
    await expect(preview.getByRole('status', { name: 'مقياس المعاينة', exact: true })).toBeEmpty();
  });
});

test('all four SVG edges can be reached inside the lab viewport at maximum zoom', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/learn/diagram-lab#diagram-user-flow');
  const preview = page.locator('article#diagram-user-flow').getByRole('tabpanel', { name: /المعاينة البصرية/ });
  const plus = preview.getByRole('button', { name: 'تكبير المخطط', exact: true });
  const reset = preview.getByRole('button', { name: 'إعادة ضبط المقياس', exact: true });
  await plus.scrollIntoViewIfNeeded();
  await expect(plus).toBeEnabled();
  for (let i = 0; i < 8; i++) await plus.press('Enter');
  await expect(preview.getByRole('status', { name: 'مقياس المعاينة', exact: true })).toContainText('250%');
  const canvas = preview.getByRole('region', { name: 'مساحة تمرير المخطط', exact: true });
  await expect(canvas).toHaveAccessibleDescription(/بالسحب أو بأسهم الكيبورد/);
  await reset.focus();
  await page.keyboard.press('Tab');
  await expect(canvas).toBeFocused();
  const edges = () => canvas.evaluate(node => {
    const rect = node.getBoundingClientRect();
    const svg = node.querySelector('svg[id^="mermaid-"]')!.getBoundingClientRect();
    return {
      left: svg.left - rect.left,
      top: svg.top - rect.top,
      right: rect.left + node.clientWidth - svg.right,
      bottom: rect.top + node.clientHeight - svg.bottom,
      maxX: node.scrollWidth - node.clientWidth,
      maxY: node.scrollHeight - node.clientHeight,
      x: node.scrollLeft,
      y: node.scrollTop,
    };
  });
  const start = await edges();
  expect(start.left).toBeGreaterThanOrEqual(0);
  expect(start.top).toBeGreaterThanOrEqual(0);
  expect(start.maxX).toBeGreaterThan(0);
  expect(start.maxY).toBeGreaterThan(0);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await expect.poll(async () => Math.min((await edges()).x, (await edges()).y)).toBeGreaterThan(0);
  await expect(canvas).toBeFocused();
  await canvas.evaluate(node => node.scrollTo(node.scrollWidth, node.scrollHeight));
  const end = await edges();
  expect(end.right).toBeGreaterThanOrEqual(-1);
  expect(end.bottom).toBeGreaterThanOrEqual(-1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await reset.press('Enter');
  await expect(preview.getByRole('status', { name: 'مقياس المعاينة', exact: true })).toContainText('100%');
  expect((await edges()).maxX).toBe(0);
});

test('the readiness label follows the selected diagram format rather than a past render', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab#diagram-erd');
  const card = page.locator('article#diagram-erd');
  const readiness = card.getByTestId('diagram-preview-readiness');
  const mermaid = card.getByRole('button', { name: 'Mermaid', exact: true });
  const dbml = card.getByRole('button', { name: 'DBML', exact: true });
  await expect(readiness).toContainText('معاينة هذه الصيغة تحتاج محرّرًا خارجيًا');
  await expect(mermaid).toBeEnabled();
  await mermaid.press('Enter');
  await expect(mermaid).toHaveAttribute('aria-pressed', 'true');
  const canvas = card.getByRole('region', { name: 'مساحة تمرير المخطط' });
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas.locator('svg[id^="mermaid-"]')).toBeVisible({ timeout: 20000 });
  await expect(readiness).toContainText('معاينة محلية جاهزة لهذه الصيغة');
  await dbml.press('Enter');
  await expect(dbml).toHaveAttribute('aria-pressed', 'true');
  await expect(readiness).toContainText('معاينة هذه الصيغة تحتاج محرّرًا خارجيًا');
  await expect(readiness).not.toContainText('جاهزة لهذه الصيغة');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
