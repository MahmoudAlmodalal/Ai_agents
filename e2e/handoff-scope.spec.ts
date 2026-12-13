import { expect, test } from '@playwright/test';

test('project handoff distinguishes receiving code from the site and permission to deploy', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/project-handoff-package#handoff-three-deliverables');
  const example = page.getByRole('region', { name: 'استلم الكود، بس هل استلم الموقع والنشر؟' });
  await expect(example.getByRole('heading', { level: 4 })).toHaveText([
    '١. استلام الكود', '٢. استلام رابط الموقع', '٣. استلام مسؤولية النشر التالي',
  ]);
  await expect(example).toContainText('مثال افتراضي');
  await expect(example).toContainText('تحقّق في المثال');
  await expect(example).toContainText('الرابط القديم لم يفتح في المثال');
  await expect(example).toContainText('لم يُفحص في المثال');
  await expect(example).toContainText('خارج النطاق بدل اعتباره فحصًا ناجحًا');
  await expect(example.getByRole('link', { name: 'توثيق GitHub لنقل المستودعات' })).toHaveAttribute(
    'href', 'https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
