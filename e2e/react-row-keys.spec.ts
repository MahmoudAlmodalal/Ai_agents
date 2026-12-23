import { expect, test } from '@playwright/test';

const route = '/learn/react-components-state';
const title = 'جرّب تبديل الصفوف مع مفتاح React مختلف';

test('real row state follows position with index keys and item identity with stable keys', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#react-list-key-identity');
  const written = page.getByRole('region', { name: 'مثال: اختياري انتقل لمعدّة ثانية بعد تغيير الترتيب' });
  await expect(written.locator('details')).not.toHaveAttribute('open', '');
  await written.getByRole('link', { name: 'جرّب المفتاحين في الموقع' }).press('Enter');
  await expect(page).toHaveURL(route + '#react-row-key-practice');
  const practice = page.getByRole('region', { name: title });
  await expect(practice.getByRole('heading', { name: title })).toBeFocused();
  const position = practice.getByRole('region', { name: 'المفتاح حسب الموقع' });
  const identity = practice.getByRole('region', { name: 'المفتاح حسب المعرّف' });
  const camera = (group: typeof position) => group.getByRole('checkbox', { name: 'كاميرا BH-01', exact: true });
  const mic = (group: typeof position) => group.getByRole('checkbox', { name: 'ميكروفون BH-02', exact: true });
  for (const group of [position, identity]) {
    await expect(camera(group)).not.toBeChecked();
    await camera(group).press('Space');
    await expect(camera(group)).toBeChecked();
    await expect(mic(group)).not.toBeChecked();
    expect((await camera(group).locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const swap = practice.getByRole('button', { name: 'بدّل ترتيب الصفوف' });
  expect((await swap.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await swap.press('Enter');
  await expect(swap).toBeFocused();
  await expect(practice.getByRole('status')).toContainText('ميكروفون ثم كاميرا');
  await expect(position.getByRole('checkbox').first()).toHaveAccessibleName('ميكروفون BH-02');
  await expect(identity.getByRole('checkbox').first()).toHaveAccessibleName('ميكروفون BH-02');
  await expect(mic(position)).toBeChecked();
  await expect(camera(position)).not.toBeChecked();
  await expect(camera(identity)).toBeChecked();
  await expect(mic(identity)).not.toBeChecked();
  await swap.press('Enter');
  await expect(camera(position)).toBeChecked();
  await expect(camera(identity)).toBeChecked();
  await swap.press('Enter');
  const reset = practice.getByRole('button', { name: 'أعد التجربة من البداية' });
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(practice.getByRole('status')).toContainText('كاميرا ثم ميكروفون');
  for (const group of [position, identity]) {
    await expect(camera(group)).not.toBeChecked();
    await expect(mic(group)).not.toBeChecked();
    await camera(group).press('Space');
  }
  await page.reload();
  for (const group of [position, identity]) await expect(camera(group)).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the written key example and return remain usable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(route + '#react-row-key-practice');
    const practice = page.getByRole('region', { name: title });
    await expect(practice.getByRole('heading', { name: title })).toBeFocused();
    await expect(practice.getByRole('button')).toHaveCount(0);
    await expect(practice.getByRole('checkbox')).toHaveCount(0);
    await expect(practice).toContainText('التفاعل يحتاج JavaScript');
    await practice.getByRole('link', { name: 'ارجع للمثال المكتوب' }).press('Enter');
    await expect(page).toHaveURL(route + '#react-list-key-identity');
    const written = page.locator('#react-list-key-identity').locator('..');
    const question = written.locator('summary');
    await expect(written.locator('details ul')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(written.locator('details ul')).toContainText('صار يعرض الميكروفون BH-02');
    await expect(written.locator('details ul')).toContainText('BH-01 ينتقل مع حالته');
    await written.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
    await expect(page).toHaveURL(route + '#reader-example-index-link-react-list-key-identity');
    await expect(page.locator('#reader-example-index-link-react-list-key-identity')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
