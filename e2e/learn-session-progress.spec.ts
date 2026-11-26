import { test, expect } from '@playwright/test';

test('learn session cards show saved checklist progress after checking an item', async ({ page }) => {
  await page.goto('/learn/backend-to-production');
  const firstCheckbox = page.locator('#checklist .checklist-item input[type="checkbox"]').first();
  await firstCheckbox.check();
  await expect(firstCheckbox).toBeChecked();

  await page.goto('/learn');
  const section = page.getByRole('region', { name: 'الجلسات التطبيقية الموجهة' });
  const backendCard = section.getByRole('link', { name: /من الواجهة الجاهزة إلى Backend/ });
  await expect(backendCard.getByText('أنجزت 1 من 11 بندًا')).toBeVisible();
});

test('learn session cards render no progress line for a fresh visitor', async ({ page }) => {
  await page.goto('/learn');
  const section = page.getByRole('region', { name: 'الجلسات التطبيقية الموجهة' });
  await expect(section.getByText(/أنجزت \d+ من \d+ بندًا/)).toHaveCount(0);
});
