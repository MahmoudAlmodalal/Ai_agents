import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';

const route='/learn/production#portfolio-evidence';
const title='اجمع أدلة مشروعك لملف الإنجاز';
const refLabel='راجع الفرق بين الوصول للزر وتفعيله';

test('portfolio external-to-index links pause offline but same-page evidence and download remain available',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const sheet=page.getByRole('region',{name:title,exact:true});
  await expect(sheet.locator('#portfolio-reference-status')).toContainText('الرجوع بزر المتصفح');
  const summary=sheet.locator('#portfolio-sheet-source');
  await summary.press('Enter');
  const panel=summary.locator('..');
  const retest=sheet.locator('#portfolio-retest-evidence');
  await retest.press('Enter');
  const ref=retest.locator('..').getByRole('link',{name:refLabel,exact:true});
  await expect(ref).toHaveAttribute('href','/learn/production/15#qa-proof-keyboard-path');
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(ref).toHaveAttribute('aria-disabled','true',{timeout:1500});
  expect(await ref.getAttribute('href')).toBeNull();
  await expect(sheet.locator('a[data-portfolio-reference][aria-disabled="true"]:not([href])')).toHaveCount(21);
  await expect(sheet.locator('#portfolio-reference-status')).toContainText('بدون اتصال');
  await ref.press('Enter');
  await expect(ref).toBeFocused();
  await expect(page).toHaveURL(route);
  await expect(retest.locator('..')).toHaveAttribute('open','');
  await panel.getByRole('link',{name:'انتقل للقالب الفارغ',exact:true}).press('Enter');
  await expect(page).toHaveURL('/learn/production#portfolio-blank-template');
  const field=panel.getByRole('textbox',{name:'قالب Markdown'});
  await expect(field).not.toHaveValue(/FOCUS-01-A|FOCUS-01-B/);
  const download=panel.getByRole('link',{name:'تنزيل القالب: portfolio-evidence.md',exact:true});
  const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
  expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(sheet.locator('a[data-portfolio-reference][href]:not([aria-disabled])')).toHaveCount(21);
  await expect(ref).toHaveAttribute('href','/learn/production/15#qa-proof-keyboard-path');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('portfolio Back restores the open reading and exact reference, including the directory opener',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const sheet=page.getByRole('region',{name:title,exact:true});
  await expect(sheet.locator('#portfolio-reference-status')).toContainText('الرجوع بزر المتصفح');
  const summary=sheet.locator('#portfolio-sheet-source');
  await summary.press('Enter');
  const panel=summary.locator('..');
  const retest=sheet.locator('#portfolio-retest-evidence').locator('..');
  await retest.locator(':scope > summary').press('Enter');
  const measure=panel.getByText('قست وقت النسخة الجديدة بس. بقدر أقول إنها أسرع؟',{exact:true}).locator('..');
  await measure.locator(':scope > summary').press('Enter');
  const ref=retest.getByRole('link',{name:refLabel,exact:true});
  await ref.press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-proof-keyboard-path');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(ref).toBeFocused({timeout:2000});
  await expect(panel).toHaveAttribute('open','');
  await expect(retest).toHaveAttribute('open','');
  await expect(measure).toHaveAttribute('open','');
  const directory=sheet.getByRole('navigation',{name:'ارجع إلى مخرجات المحاضرات'});
  const worksheet=directory.getByRole('link',{name:'افتح قالب المحاضرة الفارغ: local-deployment.md',exact:true});
  await worksheet.press('Enter');
  await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(worksheet).toBeFocused();
  await expect(panel).toHaveAttribute('open','');
  await expect(retest).toHaveAttribute('open','');
  await expect(measure).toHaveAttribute('open','');
  await page.reload();
  await expect(panel).not.toHaveAttribute('open','');
});

test('all 21 portfolio reference links preserve native destinations without scripts',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);
    const sheet=page.getByRole('region',{name:title,exact:true});
    await expect(sheet).toBeFocused();
    const refs=sheet.locator('a[data-portfolio-reference]');
    await expect(refs).toHaveCount(21);
    expect(await refs.evaluateAll(items=>items.every(link=>link.getAttribute('href')?.startsWith('/')&&!link.hasAttribute('aria-disabled')))).toBe(true);
    expect(await refs.evaluateAll(items=>new Set(items.map(link=>link.getAttribute('data-portfolio-reference'))).size)).toBe(21);
    const output=sheet.getByRole('link',{name:'راجع المخرج المطلوب: qa-evidence.md',exact:true});
    await output.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#evidence-title');
    await expect(page.locator('#evidence-title')).toBeFocused();
  }finally{await context.close();}
});

test('explicit link from Lecture 20 to same portfolio URL starts fresh rather than restoring Back state',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const sheet=page.getByRole('region',{name:title,exact:true});
  await expect(sheet.locator('#portfolio-reference-status')).toContainText('الرجوع بزر المتصفح');
  const summary=sheet.locator('#portfolio-sheet-source');
  await summary.press('Enter');
  const panel=summary.locator('..');
  const retest=sheet.locator('#portfolio-retest-evidence').locator('..');
  await retest.locator(':scope > summary').press('Enter');
  await panel.getByRole('link',{name:'شوف مثال فحص الرابط بصلاحيات المشاهد',exact:true}).press('Enter');
  await expect(page).toHaveURL('/learn/production/20#demo-sharing-check');
  await page.getByRole('link',{name:'افتح قالب أدلة ملف الإنجاز',exact:true}).press('Enter');
  await expect(page).toHaveURL(route);
  await expect(sheet.locator('#portfolio-reference-status')).toContainText('الرجوع بزر المتصفح');
  await expect(panel).not.toHaveAttribute('open','');
  await expect(retest).not.toHaveAttribute('open','');
  await expect(sheet).toBeFocused();
});
