import { expect, test, type Browser, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getAllTopics} from '../src/lib/topicRegistry';
import {buildCourseMaterialsExportFiles} from '../src/lib/learningExport';

const slug = 'ux-blueprint';
const route = '/learn/' + slug;
const id = 'ux-form-multivalue-proof';
const title = 'مختبر النموذج: اخترت فئتين، ليش جسم المعاينة فيه فئة واحدة؟';

async function jsonOutput(page: Page, label: string) {
  return JSON.parse((await page.getByLabel(label, { exact: true }).textContent())!);
}

async function runFixture(browser: Browser, source: string) {
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const requests: string[] = [];
    const errors: string[] = [];
    page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    page.on('pageerror', error => errors.push(error.message));
    await page.setContent(source);
    const camera = page.getByRole('checkbox', { name: 'Camera', exact: true });
    const audio = page.getByRole('checkbox', { name: 'Audio', exact: true });
    const lighting = page.getByRole('checkbox', { name: 'Lighting (unavailable)', exact: true });
    const compare = page.getByRole('button', { name: 'Compare values', exact: true });
    const lock = page.getByRole('button', { name: 'Toggle group lock', exact: true });
    const preview = page.getByLabel('Allowed preview', { exact: true });
    await expect(preview).toHaveText('Not measured');
    await expect(page.locator('#status')).toHaveText('Ready. No submission.');
    await expect(camera).toBeChecked();
    await expect(audio).toBeChecked();
    await expect(lighting).toBeChecked();
    await expect(lighting).toBeDisabled();
    for (const control of [camera.locator('..'), audio.locator('..'), compare, lock]) {
      const box = (await control.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    await camera.focus();
    await page.keyboard.press('Tab');
    await expect(audio).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(compare).toBeFocused(); // disabled C is not in the tab order
    await page.keyboard.press('Enter');
    expect(await jsonOutput(page, 'Native entries')).toEqual([['recordId','R-1'],['category','A'],['category','B']]);
    expect(await jsonOutput(page, 'Flattened object')).toEqual({ recordId:'R-1', category:'B' });
    expect(await jsonOutput(page, 'Allowed preview')).toEqual({ categoryIds:['A','B'] });
    await expect(page.locator('#status')).toHaveText('Previewed, not submitted.');

    await lock.press('Enter');
    await expect(preview).toHaveText('Not measured');
    await expect(camera).toBeDisabled();
    await expect(camera).toBeChecked();
    await expect(audio).toBeChecked();
    await compare.press('Enter');
    expect(await jsonOutput(page, 'Native entries')).toEqual([['recordId','R-1']]);
    expect(await jsonOutput(page, 'Allowed preview')).toBeNull();
    await expect(page.locator('#status')).toHaveText('Group locked. No preview.');

    await lock.press('Enter');
    await expect(preview).toHaveText('Not measured');
    await expect(camera).toBeEnabled();
    await expect(audio).toBeEnabled();
    await expect(camera).toBeChecked();
    await expect(audio).toBeChecked();
    await expect(lighting).toBeDisabled();
    await expect(lighting).toBeChecked();
    await compare.press('Enter');
    expect(await jsonOutput(page, 'Allowed preview')).toEqual({ categoryIds:['A','B'] });

    await camera.press('Space');
    await expect(camera).not.toBeChecked();
    await expect(preview).toHaveText('Not measured');
    await audio.press('Space');
    await expect(audio).not.toBeChecked();
    await compare.press('Enter');
    expect(await jsonOutput(page, 'Native entries')).toEqual([['recordId','R-1']]);
    expect(await jsonOutput(page, 'Flattened object')).toEqual({ recordId:'R-1' });
    expect(await jsonOutput(page, 'Allowed preview')).toEqual({ categoryIds:[] });
    await expect(page.locator('#status')).toHaveText('Previewed, not submitted.');

    // Reverse click order; native entry order is still form order.
    await audio.press('Space');
    await camera.press('Space');
    await compare.press('Enter');
    expect(await jsonOutput(page, 'Allowed preview')).toEqual({ categoryIds:['A','B'] });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(errors).toEqual([]);
    expect(requests).toEqual([]);

    // Run two broken variants in fresh realms. The observable data fails
    // the independent exact-list or locked-group contract, not a screenshot.
    for (const [from, to, locked, wrong] of [
      ['data.getAll("category")', '[Object.fromEntries(data).category]', false, { categoryIds:['B'] }],
      ['group.disabled ? null : { categoryIds: data.getAll("category") }', '{ categoryIds: data.getAll("category") }', true, { categoryIds:[] }],
    ] as const) {
      const changed = source.replace(from, to);
      expect(changed).not.toBe(source);
      const mutant = await context.newPage();
      await mutant.setContent(changed);
      if (locked) await mutant.getByRole('button', { name: 'Toggle group lock' }).press('Enter');
      await mutant.getByRole('button', { name: 'Compare values' }).press('Enter');
      const observed = await jsonOutput(mutant, 'Allowed preview');
      expect(observed).toEqual(wrong);
      expect(observed).not.toEqual(locked ? null : { categoryIds:['A','B'] });
      await mutant.close();
    }
  } finally {
    await context.close();
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual native multi-value FormData keeps choices and distinguishes lock from empty (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      await runFixture(browser, source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('يبقي B فقط');
      await expect(lab.locator('details')).toContainText('لا ترتيب نقر المستخدم');
      await expect(lab.locator('details')).toContainText('هذه حالة مختلفة عن القفل');
      await expect(lab).toContainText('المثال لا يثبت API أو حفظًا أو فحص صلاحيات');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر خيارات النموذج المتعددة' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      const transport=lab.getByRole('link',{name:'تابع مختبر نقل FormData وعقد الحقول'});
      expect((await transport.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await transport.press('Enter');
      await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-multipart-proof');
      await expect(page.locator('#api-multipart-proof')).toBeFocused();
      await expect(page.locator('#api-multipart-proof').locator('..')).toContainText('العيّنتان مستقلتان');
      await page.getByRole('link',{name:'قارن مع النموذج متعدد الخيارات في UX'}).press('Enter');
      await expect(page.locator('#'+id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع مثال لقطة الحقول قبل القفل' }).press('Enter');
      await expect(page.locator('#ux-form-snapshot-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('copied multi-value fixture without scripts honestly leaves actions and measurements unavailable', async ({ page, browser }, testInfo) => {
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const reader=await context.newPage();
    // Exercise the copied file as a real local navigation. The initial
    // explanatory status is static until the script enables the controls.
    mkdirSync(testInfo.outputDir,{recursive:true});
    const filename=testInfo.outputPath('form_multivalue.html');
    writeFileSync(filename,source,'utf8');
    await reader.goto(pathToFileURL(filename).href);
    await expect(reader.getByRole('button',{name:'Compare values'})).toBeDisabled();
    await expect(reader.getByRole('button',{name:'Toggle group lock'})).toBeDisabled();
    await expect(reader.getByLabel('Allowed preview',{exact:true})).toHaveText('Not measured');
    await expect(reader.getByText('JavaScript needed to compare values. No measurement.')).toBeVisible();
  } finally { await context.close(); }
});

test('both extracted archives retain native multi-value FormData and explicit preview scope', async ({ page, browser }, testInfo) => {
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const reader=await context.newPage(),requests:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      await runFixture(browser,actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('هذه حالة مختلفة عن القفل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('getAll يعطي القيم المرسلة بالترتيب');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const transport=lab.getByRole('link',{name:'تابع مختبر نقل FormData وعقد الحقول'});
      await expect(transport).toHaveAttribute('href','../backend-architecture-api-contracts/lesson.html#api-multipart-proof');
      await transport.press('Enter');
      await expect(reader.locator('#api-multipart-proof')).toBeFocused();
      await expect(reader.locator('#api-multipart-proof').locator('..')).toContainText('العيّنتان مستقلتان');
      await reader.getByRole('link',{name:'قارن مع النموذج متعدد الخيارات في UX'}).press('Enter');
      await expect(reader.locator('#'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(requests).toEqual([]);
    }
  } finally { await context.close(); }
});

test('focused UX materials do not present an omitted API lab as a local link',()=>{
  const topic=getAllTopics().find(t=>t.slug===slug)!;
  const pack=buildCourseMaterialsExportFiles('2026-12-27T00:00:00Z',[topic],[],[],[]);
  const file=pack.find(f=>f.path==='course/topics/'+slug+'/lesson.html')!;
  const html=typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
  expect(html).toContain('تابع مختبر نقل FormData وعقد الحقول');
  expect(html).toMatch(/<span class="archive-online-reference">تابع مختبر نقل FormData وعقد الحقول <small>على الموقع: <bdi dir="ltr">\/learn\/backend-architecture-api-contracts#api-multipart-proof/);
  expect(html).not.toContain('href="../backend-architecture-api-contracts/lesson.html#api-multipart-proof"');
});
