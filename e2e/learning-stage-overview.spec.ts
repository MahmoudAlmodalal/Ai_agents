import { expect, test } from '@playwright/test';

const targetGroups = [
  ['01', '01', '01–06'],
  ['02', '04', '07–13'],
  ['03', '06', '14–17'],
  ['04', '07', '18–44'],
  ['05', '15', '45–49'],
  ['06', '17', '50–58'],
] as const;

test('six summary stages link to the actual first group and matching topic ranges', async ({ page }) => {
  await page.goto('/learn');
  await expect(page.locator('main header').first()).toContainText('19 مجموعة تفصيلية');
  const navigation = page.getByRole('navigation', { name: 'اختصارات المراحل الست' });
  await expect(navigation.getByRole('link')).toHaveCount(6);
  for (const [stage, group, numbers] of targetGroups) {
    const overview = page.locator(`#overview-stage-${stage}`);
    await expect(navigation.locator(`a[href="#overview-stage-${stage}"]`)).toHaveCount(1);
    await expect(overview.locator('xpath=ancestor::article[1]')).toContainText(numbers);
    await expect(overview.locator('xpath=ancestor::article[1]').getByRole('link', { name: 'افتح بداية المرحلة في الخارطة' }))
      .toHaveAttribute('href', `/start#project-group-${group}`);
  }

  await page.goto('/start#project-path');
  const path = page.getByRole('region', { name: 'مسار مشروعك' });
  await expect(path.getByRole('article')).toHaveCount(19);
  await expect(path.getByRole('listitem')).toHaveCount(58);
  for (const [stage, group] of targetGroups) {
    const chapter = path.locator(`#project-group-${group}`);
    await expect(chapter).toHaveCount(1);
    await expect(chapter.locator('xpath=ancestor::article[1]').locator(`a[href="/learn#overview-stage-${stage}"]`)).toHaveCount(1);
  }
});

test('keyboard jumps from overview to detailed data group and returns at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn');
  const shortcut = page.getByRole('navigation', { name: 'اختصارات المراحل الست' }).getByRole('link', { name: /هندسة البيانات/ });
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await shortcut.focus();
  await shortcut.press('Enter');
  const overview = page.locator('#overview-stage-03');
  await expect(overview).toBeFocused();
  await expect(overview).toBeInViewport();
  const go = overview.locator('xpath=ancestor::article[1]').getByRole('link', { name: 'افتح بداية المرحلة في الخارطة' });
  await go.focus();
  await go.press('Enter');
  await expect(page).toHaveURL(/\/start#project-group-06$/);

  const chapter = page.locator('#project-group-06');
  await expect(chapter).toBeInViewport();
  await expect(chapter).toBeFocused();
  const group = chapter.locator('xpath=ancestor::article[1]');
  await expect(group.locator('ol a').first()).toHaveAttribute('href', '/learn/relational-erd-design');
  const back = group.getByRole('link', { name: 'هندسة البيانات', exact: true });
  await back.focus();
  await back.press('Enter');
  await expect(page).toHaveURL(/\/learn#overview-stage-03$/);
  await expect(overview).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
