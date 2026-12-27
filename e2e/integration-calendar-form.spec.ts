import { expect, test, type Browser } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='frontend-backend-integration', anchor='integration-calendar-form-proof';
const title='اختبر النموذج: هل تغيّر يوم الموعد في المتصفح؟';
const values=['{"dueDate":"2027-01-02"}','{"dueDate":"2027-01-03"}','Date required'];

async function runFixture(browser:Browser,source:string){
  for (const [timezoneId,wrong,saved] of [
    ['America/Los_Angeles','01/01/2027','01/01/2027, 14:30'],
    ['Asia/Tokyo','02/01/2027','02/01/2027, 07:30'],
  ] as const){
    const context=await browser.newContext({timezoneId,locale:'en-GB',offline:true,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      const requests:string[]=[];
      page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
      await page.setContent(source);
      await expect(page.locator('#zone')).toHaveText(timezoneId);
      await expect(page.locator('#wrong')).toHaveText(wrong);
      await expect(page.locator('#saved')).toHaveText(saved);
      const field=page.getByLabel('Due date',{exact:true});
      const preview=page.getByRole('button',{name:'Preview JSON',exact:true});
      const output=page.getByLabel('Local preview',{exact:true});
      await expect(field).toHaveValue('2027-01-02');
      await expect(output).toBeEmpty();
      await preview.press('Enter');
      await expect(output).toHaveText(values[0]);
      await field.fill('2027-01-03');
      await preview.press('Enter');
      await expect(output).toHaveText(values[1]);
      await field.fill('');
      await preview.press('Enter');
      await expect(output).toHaveText(values[2]);
      expect(requests).toEqual([]);
    }finally{await context.close();}
  }
}

for(const javaScriptEnabled of [true,false]){
  test(`calendar form preserves selected day in two zones (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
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
      expect(source).toContain('dueDate: day.value');
      expect(source).toContain('new Date(fixture.dueDate)');
      expect(source).not.toContain('fetch(');
      await runFixture(browser,source);
      await lab.locator('summary').press('Enter');
      const expected=lab.getByLabel('معاينة جسم النموذج المتوقعة');
      expect(await expected.textContent()).toBe(values.join('\n'));
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expected.screenshot({path:testInfo.outputPath('calendar-form-320.png')});
      await expect(lab).toContainText('المثال يفترض صلاحية الرد التمثيلي');
      await expect(lab).toContainText('لا API أو حفظًا أو صلاحيات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ نموذج التاريخ المحلي'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لعقد التاريخ في الموضوع 40'}).press('Enter');
      await expect(page.locator('#api-calendar-date-proof')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/learn/'+slug+'#'+anchor);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted archives preserve the calendar form source and actual local preview',async({page,browser},testInfo)=>{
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
      expect(await lab.getByLabel('معاينة جسم النموذج المتوقعة').textContent()).toBe(values.join('\n'));
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('المعاينة المحلية لا تثبت API أو حفظًا');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
