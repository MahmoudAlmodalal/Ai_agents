import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

test('portfolio starts blank, exports the exact preview offline and resets consent',async({page,browser},info)=>{
  await page.goto('/projects');
  const title='عنوان <script> & "اختبار"';
  async function create(name:string){
    await page.getByLabel('عنوان المشروع',{exact:true}).fill(name);
    await page.getByLabel('فكرة المشروع',{exact:true}).fill('PRIVATE');
    await page.getByText('إنشاء مشروع',{exact:true}).click();
    await expect(page.getByLabel('عنوان المشروع النشط')).toHaveValue(name);
  }
  await create(title);
  const region=page.getByRole('region',{name:'ملف الأعمال'});
  const show=region.getByLabel('عرض العنوان');
  await expect(show).not.toBeChecked();
  await show.check();
  const button=region.getByText('تنزيل صفحة الأعمال');
  await expect(button).toBeDisabled();
  await region.getByLabel(/راجعت المعاينة/).check();
  const preview=await region.locator('iframe').getAttribute('srcdoc');
  const pending=page.waitForEvent('download');
  await button.click();
  const dest=info.outputPath('portfolio.html');
  await (await pending).saveAs(dest);
  const text=await readFile(dest,'utf8');
  expect(text).toBe(preview);
  expect(text).not.toMatch(/PRIVATE|<script>/);
  for(const width of [320,1366]){
    const clean=await browser.newPage({viewport:{width,height:750},offline:true});
    const requests:string[]=[];
    clean.on('request',r=>{if(!r.url().startsWith('file:'))requests.push(r.url());});
    await clean.goto(pathToFileURL(dest).href);
    await expect(clean.locator('h1')).toHaveText(title);
    expect(requests).toEqual([]);
    await clean.close();
  }
  await create('آخر');
  await expect(show).not.toBeChecked();
});
