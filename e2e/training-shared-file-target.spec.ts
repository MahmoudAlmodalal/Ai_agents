import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { MERMAID_MEANING_EXAMPLES } from '../src/data/mermaidMeaningExamples';
import { readerTrainingFileLinkId } from '../src/lib/readerTrainingFileLinks';

const route='/learn/training-files';
const explanation='/learn/mermaid-syntax#mermaid-meaning-review-example';
const files=MERMAID_MEANING_EXAMPLES;

for(const javaScriptEnabled of [true,false]){
  test('shared diagram explanation has individual source targets scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route);
      const section=page.locator('section[aria-labelledby="diagram-files"]');
      for(const file of files){
        const primary=section.getByRole('link',{name:'افتح شرح الملف: '+file.filename,exact:true});
        await expect(primary).toHaveAttribute('href',explanation);
      }
      const exactLinks=section.locator('a[data-training-exact-source]');
      await expect(exactLinks).toHaveCount(files.length,{timeout:2000});
      for(const file of files){
        const exact=section.getByRole('link',{name:'اعرض خيار تنزيل الملف: '+file.filename,exact:true});
        const href='/learn/mermaid-syntax#'+readerTrainingFileLinkId(file.filename);
        await expect(exact).toHaveAttribute('href',href);
        await expect(exact).not.toHaveAttribute('download');
        await expect(exact).toHaveAccessibleDescription(/لا يبدأ تنزيل/);
        const bounds=(await exact.boundingBox())!;
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        const before=downloads;
        await exact.press('Enter');
        await expect(page).toHaveURL(href);
        const source=page.locator('[id="'+readerTrainingFileLinkId(file.filename)+'"]');
        await expect(source).toBeFocused();
        await expect(source).toHaveAttribute('download',file.filename);
        expect(downloads).toBe(before);
        const [download]=await Promise.all([page.waitForEvent('download'),source.press('Enter')]);
        expect(download.suggestedFilename()).toBe(file.filename);
        expect(readFileSync(await download.path(),'utf8')).toBe(file.source);
        await page.goBack();
        await expect(page).toHaveURL(route);
      }
      expect(downloads).toBe(files.length);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      for(const link of await exactLinks.all()){
        const rect=(await link.boundingBox())!;
        expect(rect.x).toBeGreaterThanOrEqual(0);expect(rect.x+rect.width).toBeLessThanOrEqual(320);
      }
    }finally{await context.close();}
  });
}

test('search source shortcut restores exact query disclosure and focus after Back',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const field=search.getByRole('searchbox');
  const file=files.find(item=>item.filename==='wrong-meaning.mmd')!;
  await field.fill(file.filename);
  const primary=search.locator('a[data-file-result]');
  await expect(primary).toHaveAttribute('href',explanation);
  const link=search.locator('a[data-training-exact-source-result]');
  await expect(link).toHaveAttribute('href','/learn/mermaid-syntax#'+readerTrainingFileLinkId(file.filename));
  const disclosure=search.getByRole('list').locator('summary');
  await disclosure.press('Enter');
  await expect(disclosure.locator('..')).toHaveAttribute('open','');
  await link.press('Enter');
  const target=page.locator('[id="'+readerTrainingFileLinkId(file.filename)+'"]');
  await expect(target).toBeFocused();
  await page.goBack();
  await expect(field).toHaveValue(file.filename);
  await expect(disclosure.locator('..')).toHaveAttribute('open','');
  await expect(link).toBeFocused();
  await link.press('Escape');
  await expect(field).toBeFocused();
  await field.fill('quantity_lab.py');
  await expect(search.locator('a[data-training-exact-source-result]')).toHaveCount(0);
  await field.fill('parallel_sequence_lab.py');
  await expect(search.locator('a[data-training-exact-source-result]')).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
