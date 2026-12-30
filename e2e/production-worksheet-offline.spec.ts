import {readFileSync} from 'node:fs';
import {expect,test} from '@playwright/test';
import {PRODUCTION_WORKSHEETS,productionLessonCardPath,productionWorksheetCardPath,PORTFOLIO_SHEET_PATH} from '../src/lib/productionAnchors';
import {PRODUCTION_WORKSHEET_TEXT} from '../src/data/productionWorksheets';

for(const worksheet of PRODUCTION_WORKSHEETS){
  for(const javaScriptEnabled of [true,false]){
    test('open worksheet '+worksheet.lesson+' keeps local evidence available when site indices are offline (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
      const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
      try{
        const page=await ctx.newPage();
        const path='/learn/production/'+worksheet.lesson+'#'+worksheet.id;
        await page.goto(path);
        const summary=page.locator('#'+worksheet.id);
        const panel=summary.locator('..');
        if(!javaScriptEnabled&&await panel.getAttribute('open')===null)await summary.press('Enter');
        const nav=panel.getByRole('navigation',{name:'من القالب إلى المحاضرة'});
        const links=[
          [nav.getByRole('link',{name:'ارجع لبطاقة المحاضرة '+worksheet.lesson+' في الخريطة',exact:true}),productionLessonCardPath(worksheet.lesson)],
          [nav.getByRole('link',{name:'ارجع لبطاقة القالب في الفهرس',exact:true}),productionWorksheetCardPath(worksheet.lesson)],
          [nav.getByRole('link',{name:'جهّز رابطًا لهالدليل في فهرس الإنجاز',exact:true}),PORTFOLIO_SHEET_PATH],
        ] as const;
        const source=panel.getByRole('textbox',{name:'قالب Markdown',exact:true});
        const download=panel.getByRole('link',{name:'تنزيل القالب: '+worksheet.artifact,exact:true});
        const text=PRODUCTION_WORKSHEET_TEXT[worksheet.lesson];
        await expect(source).toHaveValue(text);
        const index=worksheet.lesson%3;
        const chosen=links[index][0];
        for(const [link,href] of links){
          await expect(link).toHaveAttribute('href',href);
          await expect(link).toHaveAccessibleDescription(/صفحات أخرى تحتاج اتصالًا بالإنترنت/);
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        }
        if(javaScriptEnabled){
          await expect(panel.getByRole('button',{name:'نسخ القالب',exact:true})).toBeEnabled();
          await chosen.focus();
        }
        await ctx.setOffline(true);
        if(javaScriptEnabled){
          await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
          for(const [link] of links){
            await expect(link).toHaveAttribute('aria-disabled','true');
            await expect(link).not.toHaveAttribute('href',/.+/);
            await expect(link).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
          }
          await expect(chosen).toBeFocused();
          await chosen.press('Enter');
          await expect(page).toHaveURL(path);
          // All three remain reachable, but none initiates an offline page transition.
          for(const [link] of links){
            await link.press('Enter');await expect(page).toHaveURL(path);
          }
        }else{
          for(const [link,href] of links)await expect(link).toHaveAttribute('href',href);
        }
        const local=nav.getByRole('link',{name:'انتقل لخطوات التطبيق على مشروعك',exact:true});
        await expect(local).toHaveAttribute('href','#lab-title');
        await expect(local).not.toHaveAttribute('aria-disabled','true');
        await local.press('Enter');
        await expect(page.locator('#lab-title')).toBeFocused();
        await page.goBack();
        await expect(page).toHaveURL(path);
        await expect(source).toHaveValue(text);
        await expect(source).toHaveAttribute('readonly','');
        const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
        expect(file.suggestedFilename()).toBe(worksheet.artifact);
        expect(readFileSync(await file.path(),'utf8')).toBe(text);
        await page.evaluate(()=>document.documentElement.style.fontSize='32px');
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await chosen.focus();
        await ctx.setOffline(false);
        if(javaScriptEnabled){
          await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
          for(const [link,href] of links){
            await expect(link).toHaveAttribute('href',href);
            await expect(link).not.toHaveAttribute('aria-disabled','true');
          }
          await expect(chosen).toBeFocused();
        }
        await chosen.press('Enter');
        await expect(page).toHaveURL(links[index][1]);
        const target=links[index][1].split('#')[1];
        await expect(page.locator('#'+target)).toBeFocused();
      }finally{await ctx.close();}
    });
  }
}
