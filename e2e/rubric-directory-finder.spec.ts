import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { getTopicBySlug } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';
import { rubricPrintSheet } from '../src/lib/rubricPrintSheet';

const route='/learn/rubric-worksheets';
const slug='python-backend-foundation';
const sheet=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;

test('rubric directory search resolves exact topic numbers paths and names, restores Back, and preserves the full index',async({page},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أوراق دليل التقييم'});
  const field=search.getByRole('searchbox',{name:'ابحث عن ورقة دليل التقييم'});
  const list=search.getByRole('list',{name:'نتائج بحث أوراق التقييم'});
  const result=list.locator('a[data-rubric-result]');
  const before=await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
  await expect(field).toBeVisible();
  for(const query of ['38','٣٨','۳۸','موضوع ٣٨','#38']){
    await field.fill(query);
    await expect(search.getByRole('status')).toHaveText('مطابقة رقم الموضوع: 1');
    await expect(result).toHaveCount(1);
    await expect(result).toHaveAttribute('href','/learn/'+slug+'#reader-rubric');
  }
  const title=getTopicBySlug(slug)!.title;
  await field.fill(title);
  await expect(result).toHaveCount(1);
  await expect(result).toHaveAccessibleName('افتح نتيجة الورقة للموضوع 38 '+title+': '+sheet.filename);
  await field.fill('«'+sheet.filename.toUpperCase()+'»،');
  await expect(search.getByRole('status')).toHaveText('مطابقة اسم الورقة: 1');
  await field.fill(sheet.path);
  await expect(search.getByRole('status')).toHaveText('مطابقة مسار داخل الحزمة: 1');
  await expect(list.locator('[data-rubric-extracted-path="markdown"]')).toHaveText(sheet.path);
  await expect(list.locator('[data-rubric-extracted-path="markdown"]')).toBeVisible();
  await list.screenshot({path:testInfo.outputPath('exact-path-320.png')});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await field.press('Enter');
  await expect(result).toBeFocused();
  await expect(page).toHaveURL(route);
  expect(downloads).toBe(0);
  await result.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(sheet.path);
  await field.press('Enter');
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/'+slug+'#reader-rubric');
  await expect(page.locator('#reader-rubric')).toBeFocused();
  expect(downloads).toBe(0);
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true}).press('Enter')]);
  expect(readFileSync(await download.path(),'utf8')).toBe(sheet.text);
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(sheet.path);
  await expect(result).toBeFocused();
  await result.press('Escape');
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(list).toHaveCount(0);
  await field.fill('python backend');
  await expect(search.getByRole('status')).toContainText('أوراق مطابقة');
  await expect(list.locator('a[data-rubric-result="'+slug+'"]')).toHaveCount(1);
  await search.getByRole('button',{name:'امسح البحث'}).press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  for(const query of ['/tmp/'+sheet.filename,'https://example.test/'+sheet.path,'59','private-search-text-marker']){
    await field.fill(query);
    await expect(search.getByRole('status')).toHaveText('ما لقينا ورقة مطابقة بالفهرس.');
    await expect(list).toHaveCount(0);
    await expect(page).toHaveURL(route);
  }
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).not.toContain('private-search-text-marker');
  await search.getByRole('button',{name:'موضوع ٣٨',exact:true}).press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('موضوع ٣٨');
  await expect(result).toHaveAttribute('href','/learn/'+slug+'#reader-rubric');
  await field.fill('محاضرة ١٦');
  await expect(search.getByRole('status')).toHaveText('هذا رقم محاضرة إنتاج، مش رقم موضوع أساسي.');
  const lecture=search.getByRole('link',{name:'افتح فهرس قوالب محاضرات الإنتاج'});
  await expect(lecture).toHaveAttribute('href','/templates#production-worksheets');
  await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
  expect(downloads).toBe(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('scriptless rubric directory leaves all 58 native topic links usable',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route);
    await expect(page.getByRole('search',{name:'بحث أوراق دليل التقييم'})).toHaveCount(0);
    await expect(page.getByText('الفهرس الكامل بالأسفل متاح بدون JavaScript.',{exact:false})).toBeVisible();
    await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
    const production=page.getByRole('link',{name:'بدك قالب محاضرة إنتاج بدل ورقة تقييم؟ افتح فهرس القوالب'});
    await expect(production).toHaveAttribute('href','/templates#production-worksheets');
    await production.press('Enter');
    await expect(page.locator('#production-worksheets')).toBeFocused();
    await page.goBack();
    await page.getByRole('navigation',{name:'نطاقات أرقام المواضيع'}).getByRole('link',{name:'31–40',exact:true}).press('Enter');
    await expect(page.locator('#rubric-range-31')).toBeFocused();
    await page.locator('[data-rubric-topic="'+slug+'"] [data-rubric-directory-format="markdown"]').press('Enter');
    await expect(page).toHaveURL('/learn/'+slug+'#reader-rubric');
    await expect(page.locator('#reader-rubric')).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('both rubric directory formats lead to the verified local lesson, return to their exact result, and download the actual offline files',async({page,context})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:320,height:800});
  const print=rubricPrintSheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
  const savedHref='/saved#saved-lesson-'+slug;
  const cases=[{path:sheet.path,filename:sheet.filename,bytes:sheet.text,label:'نزّل ورقة الدليل من النسخة المحفوظة: '},
    {path:print.path,filename:print.filename,bytes:print.html,label:'نزّل نسخة الطباعة من النسخة المحفوظة: '}];
  let downloads=0;page.on('download',()=>downloads++);
  const ratings=()=>page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
  await page.goto(route);
  const before=await ratings();
  const search=page.getByRole('search',{name:'بحث أوراق دليل التقييم'});
  const field=search.getByRole('searchbox');
  const rows=search.getByRole('list',{name:'نتائج بحث أوراق التقييم'});
  const shortcut=rows.locator('a[data-rubric-saved-result="'+slug+'"]');
  for(const form of cases){
    await field.fill(form.path);
    await expect(shortcut).toHaveAccessibleName('افحص نسخة الدرس المحفوظة لورقة الموضوع 38: '+form.filename);
    await expect(shortcut).toHaveAttribute('href',savedHref);
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const details=rows.locator('details');
    await expect(details).toHaveAttribute('open','');
    await details.locator('summary').press('Enter');
    await expect(details).not.toHaveAttribute('open','');
    await shortcut.press('Enter');
    await expect(page).toHaveURL(savedHref);
    const missing=page.getByRole('region',{name:'النسخة المطلوبة مش موجودة هون'});
    await expect(missing).toBeFocused();
    await expect(missing).toContainText('الرابط بحدّ ذاته ما بينقل النسخة');
    await expect(missing.getByRole('link',{name:'افتح أدوات حفظ نفس الدرس'})).toHaveAttribute('href','/learn/'+slug+'#reader-save-tools');
    await page.goBack();
    await expect(field).toHaveValue(form.path);
    await expect(shortcut).toBeFocused();
    await expect(details).not.toHaveAttribute('open','');
  }
  expect(downloads).toBe(0);
  expect(await ratings()).toBe(before);
  await page.goto('/learn/'+slug);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  for(const form of cases){
    await page.goto(route);
    await field.fill(form.path);
    await shortcut.press('Enter');
    await expect(page).toHaveURL(savedHref);
    const heading=page.locator('#saved-lesson-'+slug);
    await expect(heading).toBeFocused();
    await expect(page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'})).toHaveValue('');
    await expect(page.getByRole('region',{name:'النسخة المطلوبة مش موجودة هون'})).toHaveCount(0);
    await page.goBack();
    await expect(field).toHaveValue(form.path);
    await expect(shortcut).toBeFocused();
    await expect(rows.locator('details')).toHaveAttribute('open','');
  }
  await shortcut.press('Enter');
  await expect(page.locator('#saved-lesson-'+slug)).toBeFocused();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const cdp=await context.newCDPSession(page);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const localSearch=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  for(const form of cases){
    await localSearch.fill(form.filename);
    const card=page.locator('#saved-lesson-'+slug).locator('xpath=ancestor::article');
    await expect(card).toContainText('ملف مطابق في هذه النسخة: '+form.filename);
    const download=card.getByRole('button',{name:form.label+form.filename,exact:true});
    await localSearch.press('Enter');
    // Offline Enter prioritizes the verified reader anchor; downloading is a
    // separate deliberate action on the same card, not an automatic action.
    await expect(card.locator('a[data-saved-offline-lab-slug]')).toBeFocused();
    expect(downloads).toBe(form===cases[0]?0:1);
    await download.focus();
    await expect(download).toBeFocused();
    expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
    expect(file.suggestedFilename()).toBe(form.filename);
    expect(readFileSync(await file.path(),'utf8')).toBe(form.bytes);
    await expect(card.locator('#saved-training-download-status-'+slug)).toContainText('ما تغيّر تقييمك');
  }
  expect(downloads).toBe(2);
  expect(await ratings()).toBe(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('explicit production lecture search leads directly to its own blank worksheet, not a core topic (and Back restores focus)', async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أوراق دليل التقييم'});
  const field=search.getByRole('searchbox');
  const direct=search.locator('[data-production-worksheet-result]');
  const cases=[
    ['محاضرة ١٤','14','integration-review-worksheet','integration-review.md'],
    ['Lecture #15','15','qa-evidence-worksheet','qa-evidence.md'],
    ['محاضرة ۱۶','16','ai-evaluation-worksheet','ai-evaluation.md'],
    ['محاضرة 17','17','clean-start-worksheet','local-deployment.md'],
    ['محاضرة ١٨','18','release-decision-worksheet','release-checklist.md'],
    ['محاضرة ۱۹','19','incident-runbook-worksheet','runbook.md'],
    ['Lecture #20','20','demo-case-study-worksheet','case-study.md'],
  ] as const;
  let downloads=0;page.on('download',()=>downloads++);
  const before=await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
  for(const [query,number,anchor,filename] of cases){
    await field.fill(query);
    await expect(search.getByRole('status')).toHaveText('هذا رقم محاضرة إنتاج، مش رقم موضوع أساسي.');
    await expect(direct).toHaveCount(1);
    await expect(direct).toHaveAccessibleName('افتح قالب محاضرة '+number+': '+filename);
    await expect(direct).toHaveAttribute('href','/learn/production/'+number+'#'+anchor);
    expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(search.locator('[data-rubric-result]')).toHaveCount(0);
    await field.press('Enter');
    await expect(direct).toBeFocused();
    await expect(page).toHaveURL(route);
    expect(downloads).toBe(0);
    await direct.press('Enter');
    await expect(page).toHaveURL('/learn/production/'+number+'#'+anchor);
    await expect(page.locator('#'+anchor)).toBeFocused();
    await page.goBack();
    await expect(field).toHaveValue(query);
    await expect(direct).toBeFocused();
    await direct.press('Escape');
    await expect(field).toBeFocused();
  }
  await field.fill('درس ٢٠');
  await expect(search.locator('[data-rubric-result]')).toHaveCount(1);
  await expect(direct).toHaveCount(0);
  for(const query of ['محاضرة ١٣','Lecture #21','محاضرة 999']){
    await field.fill(query);
    await expect(search.getByRole('status')).toContainText('ما في قالب محاضرة إنتاج بهذا الرقم');
    await expect(direct).toHaveCount(0);
    await expect(search.locator('[data-rubric-result]')).toHaveCount(0);
  }
  const directory=search.getByRole('link',{name:'افتح فهرس قوالب محاضرات الإنتاج'});
  await directory.press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await page.goBack();
  await expect(field).toHaveValue('محاضرة 999');
  await expect(directory).toBeFocused();
  await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('exact production worksheet filenames and archive paths route to templates without treating them as core rubrics', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const search = page.getByRole('search', { name: 'بحث أوراق دليل التقييم' });
  const field = search.getByRole('searchbox');
  const direct = search.locator('[data-production-worksheet-result]');
  const before = await page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'));
  let downloads = 0; page.on('download', () => downloads++);
  const cases = [
    [14, 'integration-review.md', 'integration-review-worksheet'],
    [15, 'qa-evidence.md', 'qa-evidence-worksheet'],
    [16, 'ai-evaluation.md', 'ai-evaluation-worksheet'],
    [17, 'local-deployment.md', 'clean-start-worksheet'],
    [18, 'release-checklist.md', 'release-decision-worksheet'],
    [19, 'runbook.md', 'incident-runbook-worksheet'],
    [20, 'case-study.md', 'demo-case-study-worksheet'],
  ] as const;
  for (const [lesson, filename, anchor] of cases) {
    const path = 'resources/production-worksheets/' + filename;
    for (const [query, kind] of [[filename, 'name'], [path, 'path']] as const) {
      await field.fill(query);
      await expect(search.getByRole('status')).toContainText(kind === 'name' ? 'مطابقة اسم قالب محاضرة إنتاج' : 'مطابقة مسار قالب محاضرة إنتاج');
      await expect(direct).toHaveAttribute('href', '/learn/production/' + lesson + '#' + anchor);
      await expect(direct).toHaveAccessibleName('افتح قالب محاضرة ' + lesson + ': ' + filename);
      await expect(search.locator('[data-rubric-result]')).toHaveCount(0);
      await expect(search.locator('[data-production-worksheet-archive-path]')).toHaveText(path);
      await expect(search.locator('[data-production-worksheet-archive-path]')).toHaveAttribute('dir', 'ltr');
      await field.press('Enter');
      await expect(direct).toBeFocused();
      await expect(page).toHaveURL(route);
      expect(downloads).toBe(0);
      await direct.press('Enter');
      await expect(page.locator('#' + anchor)).toBeFocused();
      await page.goBack();
      await expect(field).toHaveValue(query);
      await expect(direct).toBeFocused();
    }
  }
  for (const query of ['/tmp/qa-evidence.md', 'https://example.invalid/resources/production-worksheets/qa-evidence.md', 'docs/runbook.md', 'qa-evidence.md.bak', 'resources/production-worksheets/private-practice.md']) {
    await field.fill(query);
    await expect(search.getByRole('status')).toHaveText('ما لقينا ورقة مطابقة بالفهرس.');
    await expect(direct).toHaveCount(0);
  }
  await field.fill('«CASE-STUDY.MD»،');
  await expect(direct).toHaveAttribute('href', '/learn/production/20#demo-case-study-worksheet');
  expect(await page.evaluate(() => JSON.stringify({...localStorage,...sessionStorage}))).not.toContain('private-practice.md');
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
  await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
  const box = (await direct.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
