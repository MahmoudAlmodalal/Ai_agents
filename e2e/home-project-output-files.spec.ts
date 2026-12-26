import {expect,test} from '@playwright/test';
import {readFileSync,readdirSync} from 'node:fs';

test('homepage output names rank exact project artifacts and retain every path within one lesson',async({page})=>{
  await page.setViewportSize({width:320,height:820});
  await page.goto('/');
  const toggle=page.locator('.site-header-sub button[aria-label="البحث"]');
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  const search=page.getByRole('searchbox',{name:'ابحث في المواضيع'});
  const cards=page.locator('#topics article.topic-card');
  const cases=[
    ['docs/database.dbml','dbml-dbdiagram-io',['docs/database.dbml']],
    ['Dockerfile','docker-container-workflow',['backend/Dockerfile','frontend/Dockerfile']],
    ['frontend/Dockerfile','docker-container-workflow',['frontend/Dockerfile']],
    ['settings.py','django-backend',['backend/config/settings.py']],
  ] as const;
  for(const [query,slug,files] of cases){
    await search.fill(query);
    const output=page.locator('#catalog-output-match-'+slug);
    await expect(output).toBeVisible();
    await expect(output.locator('code bdi')).toHaveText([...files]);
    await expect(cards.first().locator('#catalog-output-match-'+slug)).toBeVisible();
    const link=cards.first().getByRole('link',{name:'شوف مخرجات الدرس'});
    await expect(link).toHaveAttribute('href','/learn/'+slug+'#reader-outputs');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
  await search.fill('Dockerfile');
  const link=page.locator('[data-catalog-result="docker-container-workflow:outputs"]');
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/docker-container-workflow#reader-outputs');
  await expect(page.locator('#reader-outputs')).toContainText('backend/Dockerfile أو frontend/Dockerfile (اختياري)');
  await page.goBack();
  await expect(link).toBeFocused();
  if(!await search.isVisible())await toggle.press('Enter');
  await expect(search).toHaveValue('Dockerfile');
  await search.fill('models.py');
  await expect(page.getByText('جارٍ تجهيز نصوص البحث الكامل…',{exact:true})).toHaveCount(0);
  await expect(page.locator('[id^="catalog-output-match-"]')).toHaveCount(0);
  await search.fill('unknown-example-xyz.py');
  const training=page.getByRole('link',{name:'افتح فهرس ملفات التدريب',exact:true});
  await expect(training).toHaveAttribute('href','/learn/training-files');
  await training.press('Enter');
  await expect(page).toHaveURL('/learn/training-files');
  await page.goBack();
  await expect(training).toBeFocused();
  if(!await search.isVisible())await toggle.press('Enter');
  await expect(search).toHaveValue('unknown-example-xyz.py');
});

test('homepage uses public output metadata for non-Markdown files when deferred search fails, not a guessed download',async({page})=>{
  await page.setViewportSize({width:320,height:820});
  let downloads=0;
  page.on('download',()=>downloads++);
  // Abort only the deferred body chunk. Reading every unrelated response
  // during navigation can race with Playwright's response disposal.
  if(process.env.E2E_SERVER==='production'){
    const root='.next/static/chunks';
    const chunks=readdirSync(root,{recursive:true,encoding:'utf8'}).filter(file=>file.endsWith('.js') &&
      readFileSync(root+'/'+file,'utf8').includes('Missing authored search body:'));
    expect(chunks).toHaveLength(1);
    await page.route('**/_next/static/chunks/'+chunks[0],route=>route.abort());
  }else{
    await page.route('**/_next/static/chunks/*homeSearchBodies*.js',route=>route.abort());
  }
  await page.goto('/');
  const toggle=page.locator('.site-header-sub button[aria-label="البحث"]');
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  const search=page.getByRole('searchbox',{name:'ابحث في المواضيع'});
  const shortcut=page.locator('#catalog-exact-metadata-shortcut');
  await search.fill('Dockerfile');
  await expect(shortcut).toHaveAttribute('href','/learn/docker-container-workflow#reader-outputs');
  await expect(page.getByText('مسارات الملفات',{exact:false}).filter({hasText:'backend/Dockerfile'})).toBeVisible();
  await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
  await expect(shortcut).toHaveAccessibleDescription(/مش نتيجة بحث كامل/);
  await search.fill('.env.example');
  const links=page.getByRole('list',{name:'مخرجات مطابقة من الفهرس العام'}).getByRole('link');
  await expect(links).toHaveCount(2);
  await expect(links.first()).toContainText('24');
  await expect(links.last()).toContainText('38');
  await links.last().press('Enter');
  await expect(page.locator('#reader-outputs')).toBeFocused();
  await page.goBack();
  await expect(links.last()).toBeFocused();
  if(!await search.isVisible())await toggle.press('Enter');
  await expect(search).toHaveValue('.env.example');
  await search.fill('models.py');
  await expect(shortcut).toHaveCount(0);
  await expect(links).toHaveCount(0);
  await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
  await search.fill('broken.mmd');
  const source=page.getByRole('link',{name:'افتح تمرين مصدر المخطط للموضوع 07: broken.mmd',exact:true});
  await expect(source).toHaveAttribute('href','/learn/mermaid-syntax#mermaid-meaning-review-example');
  await expect(page.locator('[id^="catalog-output-match-"]')).toHaveCount(0);
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
