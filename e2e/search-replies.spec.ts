import { expect, test } from '@playwright/test';

const route = '/learn/react-components-state';
const title = 'جرّب توصل ردود البحث بترتيب مختلف';

test('delivering a stale success does not replace the narrower search', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto(route);
  const link = page.getByRole('link', { name: 'جرّب ترتيب الردود بنفسك' });
  await link.press('Enter');
  await expect(page).toHaveURL(/#react-search-practice$/);
  await expect(page.getByRole('heading', { name: title })).toBeFocused();

  const activity = page.getByRole('region', { name: title });
  const start = activity.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true });
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await activity.getByRole('button', { name: 'ابدأ بحث «كاميرا»', exact: true }).press('Enter');
  await activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true }).press('Enter');
  const late = activity.getByRole('button', { name: 'وصّل النجاح للطلب 1', exact: true });
  await late.press('Enter');
  await expect(late).toBeFocused();
  await expect(late).toHaveAttribute('aria-disabled', 'true');

  const guarded = activity.getByRole('group', { name: 'مع فحص رقم الطلب' });
  const unguarded = activity.getByRole('group', { name: 'بدون فحص رقم الطلب' });
  await expect(activity.getByRole('status')).toContainText('تجاهلته');
  await expect(guarded).toContainText('نتائج «كاميرا»');
  await expect(guarded.getByText('كامكودر للتصوير')).toHaveCount(0);
  await expect(unguarded).toContainText('نتائج «كام»');
  await expect(unguarded.getByText('كامكودر للتصوير')).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('an old failure cannot hide newer loading; clearing prevents late repopulation', async ({ page }) => {
  await page.goto(route + '#react-search-practice');
  const activity = page.getByRole('region', { name: title });
  await activity.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true }).click();
  await activity.getByRole('button', { name: 'ابدأ بحث «كاميرا»', exact: true }).click();
  await activity.getByRole('button', { name: 'وصّل الخطأ للطلب 1', exact: true }).click();

  const guarded = activity.getByRole('group', { name: 'مع فحص رقم الطلب' });
  const unguarded = activity.getByRole('group', { name: 'بدون فحص رقم الطلب' });
  await expect(guarded).toContainText('بانتظار رد «كاميرا»');
  await expect(unguarded).toContainText('تعذّر تحميل نتائج «كام»');

  await activity.getByRole('button', { name: 'امسح البحث' }).click();
  await activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true }).click();
  await expect(guarded).toContainText('لا يوجد بحث نشط');
  await expect(unguarded).toContainText('نتائج «كاميرا»');

  const reset = activity.getByRole('button', { name: 'ابدأ التجربة من جديد' });
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(activity.getByRole('status')).toContainText('لسّه ما أرسلت أي طلب');
  await expect(activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true })).toHaveCount(0);
});
