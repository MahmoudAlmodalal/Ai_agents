import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

const cases = [
  ['«NEXT-LAYOUT-LAB-SOURCES.ZIP»،', '33', 'next-layout-lab-sources.zip', '/learn/nextjs-app-router#next-navigation-state-example'],
  ['compose_config_lab.py', '50', 'compose_config_lab.py', '/learn/docker-container-workflow#docker-compose-config-proof'],
  ['django_choices_lab.py', '41', 'django_choices_lab.py', '/learn/django-backend#django-choices-constraint-proof'],
  ['git_local_lab.sh', '06', 'git_local_lab.sh', '/learn/github-docs-collaboration#github-local-remote-lab'],
  ['role_navigation_lab.html', '18', 'role_navigation_lab.html', '/learn/ui-ux-roles-navigation#role-navigation-local-lab'],
  ['dbml_relation_lab.cjs', '15', 'dbml_relation_lab.cjs', '/learn/dbml-dbdiagram-io#dbml-relationship-local-lab'],
  ['react-row-keys-sources.zip', '31', 'react-row-keys-sources.zip', '/learn/react-components-state#react-list-key-identity'],
] as const;

test('filename lookup uses public metadata, honors filters and returns to the exact result without downloading automatically', async ({ page, context }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/');
  const input = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await expect(input).toBeVisible();
  let downloads = 0;
  page.on('download', () => downloads++);
  // An exact filename must resolve without deferred full text. Block deferred
  // script requests after the home UI has hydrated; use only its metadata.
  const chunk = '**/_next/static/chunks/**/*.js';
  let fullTextRequests = 0;
  await page.route(chunk, async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('Missing authored search body:')) {
      fullTextRequests++;
      return route.abort();
    }
    await route.fulfill({ response });
  });
  const cards = page.locator('#topics article.topic-card');
  for (const [query, number, filename, href] of cases) {
    await input.fill(query);
    await expect(cards).toHaveCount(1);
    await expect(page.locator('#active-filter-bar')).toContainText('بحث باسم ملف التدريب');
    const link = cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع ' + number + ': ' + filename, exact: true });
    await expect(link).toHaveAttribute('href', href);
    expect(downloads).toBe(0);
  }
  const categories = page.getByRole('group', { name: 'تصفية حسب قسم الموضوع' });
  await categories.getByRole('button', { name: /المرحلة التأسيسية/ }).press('Enter');
  await expect(cards).toHaveCount(0);
  await page.getByRole('button', { name: 'اعرض النتائج بدون فلتر القسم', exact: true }).press('Enter');
  await expect(input).toHaveValue(cases.at(-1)![0]);
  await expect(cards).toHaveCount(1);
  expect(fullTextRequests).toBe(0);
  // Finish in-flight chunk inspections before removing the route; otherwise
  // a late fulfill can race with navigation to the reader.
  await page.unrouteAll({ behavior: 'wait' });
  const link = cards.getByRole('link', { name: /افتح مختبر التشغيل المحلي للموضوع 31: react-row-keys-sources.zip/ });
  await link.press('Enter');
  await expect(page).toHaveURL(cases.at(-1)![3]);
  expect(downloads).toBe(0);
  const file = page.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: react-row-keys-sources.zip', exact: true });
  await expect(file).toBeVisible();
  await page.goBack();
  await expect(link).toBeFocused();
  await expect(input).toHaveValue(cases.at(-1)![0]);
});

test('a missing-link recovery searches exact training filenames at 320px and opens their lessons', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/old-missing-lab-link');
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  let downloads = 0;
  page.on('download', () => downloads++);
  for (const [query, , filename, href] of cases) {
    await search.fill(query);
    const result = page.getByRole('link', { name: new RegExp(filename.replace('.', '\\.')) });
    await expect(result).toHaveAttribute('href', href);
    await expect(page.getByRole('status').filter({ hasText: 'لقينا اسم ملف التدريب في الفهرس' })).toBeVisible();
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const link = page.getByRole('link', { name: /react-row-keys-sources.zip/ });
  await search.press('Enter');
  await expect(link).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await link.press('Enter');
  await expect(page).toHaveURL(cases.at(-1)![3]);
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(link).toBeFocused();
  await expect(search).toHaveValue(cases.at(-1)![0]);
});
