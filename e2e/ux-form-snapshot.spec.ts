import { expect,test,type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='ux-blueprint',anchor='ux-form-snapshot-proof';
const title='الحقل ظاهر، بس هل قيمته موجودة في بيانات النموذج؟';

async function runFixture(browser:Browser,source:string){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    const requests:string[]=[];
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    await page.setContent(source);
    const field=page.getByLabel('Title',{exact:true});
    const record=page.getByLabel('Record ID (read only)',{exact:true});
    const owner=page.getByLabel('Owner ID (disabled)',{exact:true});
    const compare=page.getByRole('button',{name:'Compare snapshots'});
    await expect(field).toHaveValue('Draft');
    await expect(record).toHaveValue('R-1');
    await expect(record).toHaveAttribute('readonly','');
    await expect(owner).toHaveValue('O-1');
    await expect(owner).toBeDisabled();
    await field.focus();
    await page.keyboard.press('Tab');
    await expect(record).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(compare).toBeFocused();
    // Read-only remains in the original snapshot, disabled does not.
    await page.keyboard.press('Enter');
    const before=page.getByLabel('Before lock',{exact:true});
    const whileLocked=page.getByLabel('While locked',{exact:true});
    const allowed=page.getByLabel('Allowed preview',{exact:true});
    await expect(before).toHaveText('{"title":"Draft","recordId":"R-1"}');
    await expect(whileLocked).toHaveText('{}');
    await expect(allowed).toHaveText('{"title":"Draft"}');
    await expect(page.locator('#status')).toHaveText('Previewed, not submitted.');
    await expect(field).toBeEnabled();
    await expect(owner).toBeDisabled();
    await field.fill('Edited');
    await compare.press('Enter');
    await expect(before).toHaveText('{"title":"Edited","recordId":"R-1"}');
    await expect(whileLocked).toHaveText('{}');
    await expect(allowed).toHaveText('{"title":"Edited"}');
    await expect(field).toHaveValue('Edited');
    await expect(record).toHaveValue('R-1');
    await expect(owner).toHaveValue('O-1');
    await field.fill('');
    await compare.press('Enter');
    await expect(before).toHaveText('{"title":"","recordId":"R-1"}');
    await expect(whileLocked).toBeEmpty();
    await expect(allowed).toBeEmpty();
    await expect(page.locator('#status')).toHaveText('Title required. No submission.');
    await expect(field).toBeEnabled();
    expect(requests).toEqual([]);
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test(`native field snapshot differs from allowed preview (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      expect(source).toContain('new FormData(form)');
      expect(source).toContain('const allowed = { title: before.title }');
      expect(source).not.toContain('fetch(');
      await runFixture(browser,source);
      await lab.locator('summary').press('Enter');
      expect(JSON.parse((await lab.getByLabel('بيانات النموذج قبل القفل').textContent())!)).toEqual({title:"Draft",recordId:"R-1"});
      await expect(lab.getByLabel('بيانات النموذج أثناء القفل')).toHaveText('{}');
      const expected=lab.getByLabel('معاينة الحقل المسموح');
      await expect(expected).toHaveText('{"title":"Draft"}');
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await lab.locator('details').screenshot({path:testInfo.outputPath('form-snapshot-320.png')});
      await expect(lab).toContainText('لا تستخدم readonly أو disabled كحماية صلاحيات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مثال لقطة الحقول'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'راجع عقد الحقول المسموحة في الموضوع 40'}).press('Enter');
      await expect(page.locator('#api-request-contract-proof')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/learn/'+slug+'#'+anchor);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted archives preserve the native field snapshot example',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await runFixture(browser,(await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab.getByLabel('بيانات النموذج أثناء القفل')).toHaveText('{}');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('التقط الحقول المسموحة حسب العقد قبل تجميد المجموعة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
