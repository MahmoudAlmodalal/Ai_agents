import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const route='/learn/production/18#release-csv-id-preview';
const title='هل الملفان مختلفان بالبايتات أو بالسجلات؟';
const field='إذا قارنت ملف CSV أصليًا بنسخة أخرى أو إعادة تصدير:';

for(const javaScriptEnabled of [true,false]){
  test('CSV byte identity and logical value comparison stay separate, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const summary=page.locator('#release-csv-id-preview');
      await expect(summary).toBeFocused();
      // Hydrated fragment helper opens the details on navigation; don't
      // toggle it during its initial hydration. No-script uses native Enter.
      if(javaScriptEnabled)await expect(summary.locator('..')).toHaveAttribute('open','');
      else if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example).toContainText('اختلاف البصمة لا يثبت وحده أن قيم السجلات تغيّرت');
      await expect(example).toContainText('إذا كان شكل نهايات الأسطر جزءًا من العقد');
      await expect(example).toContainText('الأداة التي سيستخدمها المراجع لم تُفحص هنا');
      await expect(example).toContainText('لا تفترض أن تشغيله فحص هذين الملفين');
      await context.setOffline(true);
      const downloads=[];
      for(const [label,filename] of [
        ['نزّل عينة CSV للتجربة','assignment-id-sample.csv'],
        ['نزّل العينة بنهايات LF','assignment-id-lf-sample.csv'],
      ] as const){
        const link=example.getByRole('link',{name:label,exact:true});
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).toHaveAttribute('download',filename);
        const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(file.suggestedFilename()).toBe(filename);
        downloads.push(await file.path());
      }
      const original=readFileSync(downloads[0]);
      const variant=readFileSync(downloads[1]);
      const expected='assignment_id,title\r\n00017,واجب المختبر\r\n17,واجب القراءة\r\n';
      expect(original.toString('utf8')).toBe(expected);
      expect(variant.toString('utf8')).toBe(expected.replaceAll('\r\n','\n'));
      const sha=(bytes:Buffer)=>createHash('sha256').update(bytes).digest('hex');
      expect(sha(original)).not.toBe(sha(variant));
      expect(original.equals(variant)).toBe(false);
      const parsed=spawnSync('python3',['-I','-c',`import csv,json,sys
def read(path):
    with open(path,encoding="utf-8",newline="") as file:
        return list(csv.reader(file,strict=True))
print(json.dumps([read(path) for path in sys.argv[1:]],ensure_ascii=False))`,...downloads],{encoding:'utf8',timeout:5000});
      expect(parsed.status,parsed.stderr).toBe(0);
      const rows=[['assignment_id','title'],['00017','واجب المختبر'],['17','واجب القراءة']];
      expect(JSON.parse(parsed.stdout)).toEqual([rows,rows]);
      expect(readFileSync(downloads[0]).equals(original)).toBe(true);

      await example.getByRole('link',{name:'افتح قالب توثيق مقارنة الملف والقيم',exact:true}).press('Enter');
      const sheet=page.locator('#release-decision-worksheet');
      await expect(sheet).toBeFocused();
      if(await sheet.locator('..').getAttribute('open')===null)await sheet.press('Enter');
      await expect(sheet.locator('..').getByRole('textbox',{name:'قالب Markdown'})).toHaveValue(PRODUCTION_WORKSHEET_TEXT[18]);
      expect(PRODUCTION_WORKSHEET_TEXT[18]).toContain(field+' [مرجع الملفين وطريقة التحقق من البايتات أو البصمة');
      expect(PRODUCTION_WORKSHEET_TEXT[18]).not.toContain('00017');
      expect(PRODUCTION_WORKSHEET_TEXT[18]).not.toContain(sha(original));
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await context.setOffline(false);
      await page.goto(route);
      // Hydrated fragment helper opens the details on navigation; don't
      // toggle it during its initial hydration. No-script uses native Enter.
      if(javaScriptEnabled)await expect(summary.locator('..')).toHaveAttribute('open','');
      else if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const labLink=example.getByRole('link',{name:'افتح مختبر Python لقراءة CSV في الموضوع 38',exact:true});
      expect((await labLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await labLink.press('Enter');
      await expect(page).toHaveURL('/learn/python-backend-foundation#python-csv-roundtrip-proof');
      await expect(page.locator('#python-csv-roundtrip-proof')).toBeFocused();
      await page.getByRole('link',{name:'راجع قرار الإصدار وفحص CSV في محاضرة 18 عند الاتصال',exact:true}).press('Enter');
      await expect(page).toHaveURL(route);
      await expect(summary).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual ZIPs retain the blank CSV comparison worksheet without sample results',async({page},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
    expect(unzip.status,unzip.stderr).toBe(0);
    const sheet=readFileSync(root+'/resources/production-worksheets/release-checklist.md','utf8');
    expect(sheet).toBe(PRODUCTION_WORKSHEET_TEXT[18]);
    expect(sheet).toContain(field);
    expect(sheet).not.toContain('00017');
    expect(sheet).not.toContain('assignment-id-lf-sample.csv');
  }
});

for(const javaScriptEnabled of [true,false]){
  test('release evidence separates nullable source, actual file and restored record, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const summary=page.locator('#release-csv-id-preview');
      if(javaScriptEnabled)await expect(summary.locator('..')).toHaveAttribute('open','');
      else if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'رجع نفس عدد السجلات، هل رجع نفس معنى الملاحظات؟',exact:true});
      await expect(example).toBeVisible();
      await expect(example.locator('dt')).toHaveText(['المصدر قبل التصدير','الحالة أ: الفرق ضاع في الملف','الحالة ب: الملف صحيح، والاستيراد لا','قرار الإصدار']);
      await expect(example).toContainText('N-01 ملاحظة مجهولة (None)، وN-02 نص فارغ مقصود، وN-03 النص الحرفي NULL');
      await expect(example).toContainText('عدد السجلات يطابق المصدر، لكن عقد التصدير خالف الشرط');
      await expect(example).toContainText('فحص الملف نجح وشرط الاستعادة فشل');
      await expect(example).toContainText('ليست تشغيلًا لملف مشروع أو برنامج جداول أو قاعدة بيانات');
      const lab=example.getByRole('link',{name:'افتح مختبر Python للقيم المجهولة والفارغة',exact:true});
      expect((await lab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await lab.press('Enter');
      await expect(page).toHaveURL('/learn/python-backend-foundation#python-csv-null-contract-proof');
      await expect(page.locator('#python-csv-null-contract-proof')).toBeFocused();
      await page.goto(route);
      if(javaScriptEnabled)await expect(summary.locator('..')).toHaveAttribute('open','');
      else if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const worksheet=example.getByRole('link',{name:'افتح قالب توثيق استعادة معنى القيم',exact:true});
      expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheet.press('Enter');
      const sheet=page.locator('#release-decision-worksheet');
      await expect(sheet).toBeFocused();
      if(await sheet.locator('..').getAttribute('open')===null)await sheet.press('Enter');
      const template=sheet.locator('..').getByRole('textbox',{name:'قالب Markdown'});
      await expect(template).toHaveValue(PRODUCTION_WORKSHEET_TEXT[18]);
      await expect(template).toHaveValue(/إذا اشترط عقد CSV التمييز بين القيمة المجهولة والنص الفارغ: .*نتيجة القراءة المستقلة بعد الاستيراد/);
      await expect(template).not.toHaveValue(/N-01|N-02|N-03|note_present/);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
