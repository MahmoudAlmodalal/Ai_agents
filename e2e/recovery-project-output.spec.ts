import { expect,test } from '@playwright/test';

test('404 finds all exact project output matches, then restores the query and chosen result',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const missing='/learn/unpublished-output-lookup';
  expect((await page.goto(missing))?.status()).toBe(404);
  const search=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
  const results=page.getByRole('list',{name:'مخرجات الدروس المطابقة'});
  const links=results.getByRole('link');
  await search.fill('«docs/TEST_RESULTS.MD»،');
  await expect(links).toHaveCount(2);
  await expect(links.first()).toHaveAttribute('href','/learn/full-stack-journey-testing#reader-outputs');
  await expect(links.last()).toHaveAttribute('href','/learn/project-handoff-package#reader-outputs');
  await expect(page.getByRole('status').filter({hasText:'مش ملفات جاهزة للتنزيل'})).toBeVisible();
  expect((await links.last().boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await search.press('Enter');
  await expect(links.first()).toBeFocused();
  await expect(page).toHaveURL(missing);
  await links.first().press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('«docs/TEST_RESULTS.MD»،');
  await links.last().press('Enter');
  await expect(page).toHaveURL('/learn/project-handoff-package#reader-outputs');
  await expect(page.locator('#reader-outputs')).toBeFocused();
  await expect(page.locator('#reader-outputs')).toContainText('docs/TEST_RESULTS.md');
  await page.goBack();
  await expect(page).toHaveURL(missing);
  await expect(search).toHaveValue('«docs/TEST_RESULTS.MD»،');
  await expect(links.last()).toBeFocused();
  await search.fill('docs/PERMISSIONS_MATRIX.md');
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute('href','/learn/backend-architecture-api-contracts#reader-outputs');
  await search.fill('README.md');
  await expect(links).toHaveCount(4);
  await search.fill('docs/diagrams/README.md');
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute('href','/learn/mermaid-syntax#reader-outputs');
  await search.fill('other/README.md');
  await expect(links).toHaveCount(0);
  await expect(page.getByRole('status').filter({hasText:'لم نجد اسم ملف Markdown مطابقًا'})).toBeVisible();
  await search.press('Enter');
  const fallback=page.getByRole('link',{name:'افتح فهرس أسماء المسودات والقوالب'});
  await expect(fallback).toBeFocused();
  await expect(fallback).toHaveAttribute('href','/templates#project-drafts-file-index');
  expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain('other/README.md');
  await expect(page).toHaveURL(missing);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('published worksheet and training filenames keep precedence over project outputs',async({page})=>{
  await page.goto('/learn/unpublished-output-lookup');
  const search=page.getByRole('searchbox',{name:'اسم الدرس أو رقمه'});
  const results=page.getByRole('list',{name:'مخرجات الدروس المطابقة'});
  for(const [query,href] of [
    ['rubric-evidence-srs.md','/learn/srs#reader-rubric'],
    ['rubric-evidence-srs-print.html','/learn/srs#reader-rubric-print'],
    ['quantity_lab.py','/learn/python-backend-foundation#python-type-hints-lab'],
    ['local-lab-evidence.md','/learn#learn-local-lab-log-title'],
  ]){
    await search.fill(query);
    await expect(results).toHaveCount(0);
    const match=page.locator('a[data-recovery-result][href="'+href+'"]');
    await expect(match).toBeVisible();
    await search.press('Enter');
    await expect(match).toBeFocused();
  }
});
