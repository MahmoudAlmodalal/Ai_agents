import {expect,test,type Locator} from '@playwright/test';

async function preserveManualSelection(field:Locator,expected:string){
  await expect(field).toBeFocused();
  const cases:readonly [{keyCode?:number;isComposing?:boolean;repeat?:boolean;altKey?:boolean;ctrlKey?:boolean;metaKey?:boolean;shiftKey?:boolean},boolean][]=[
    [{keyCode:229,isComposing:false},true],
    [{isComposing:true},true],
    [{altKey:true},true],
    [{ctrlKey:true},true],
    [{metaKey:true},true],
    [{shiftKey:true},true],
    [{repeat:true},false],
  ];
  for(const [flags,accepted] of cases){
    const observed=await field.evaluate((element,flags)=>{
      const event=new KeyboardEvent('keydown',{...flags,key:'Escape',bubbles:true,cancelable:true});
      return {keyCode:event.keyCode,isComposing:event.isComposing,repeat:event.repeat,accepted:element.dispatchEvent(event)};
    },flags);
    expect(observed).toEqual({keyCode:flags.keyCode??0,isComposing:flags.isComposing??false,repeat:flags.repeat??false,accepted});
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(expected);
    expect(await field.evaluate((element:HTMLTextAreaElement|HTMLInputElement)=>[element.selectionStart,element.selectionEnd])).toEqual([0,expected.length]);
  }
}

test.use({viewport:{width:320,height:800}});

test('manual training path keeps selection during composition and repeated Escape',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new DOMException('Denied','NotAllowedError'))}}));
  await page.goto('/learn/training-files');
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'}),query=search.getByRole('searchbox');
  const path='course/topics/python-backend-foundation/labs/quantity_lab.py';
  await query.fill(path);
  const result=search.getByRole('list',{name:'نتائج بحث أسماء الملفات'}).locator('details');
  const copy=result.getByRole('button',{name:'نسخ المسار: quantity_lab.py',exact:true});
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  const field=result.getByRole('textbox',{name:'نص المسار للنسخ اليدوي : quantity_lab.py'});
  await expect(field).toHaveValue(path);
  await result.getByRole('button',{name:'تحديد نص المسار : quantity_lab.py'}).press('Enter');
  await preserveManualSelection(field,path);
  const status=result.getByText('تم نسخ المسار.',{exact:true});
  await expect(status).toHaveCount(0);
  // A deliberate new press closes only the fallback, not the surrounding search.
  await field.press('Escape');
  await expect(field).toHaveCount(0);
  await expect(copy).toBeFocused();
  await page.keyboard.down('Escape');
  await expect(query).toBeFocused();
  await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  await expect(query).toHaveValue(path);
  await expect(page).toHaveURL('/learn/training-files');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('manual public prompt link keeps selection without changing private draft during composition and repeat',async({page,baseURL})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new DOMException('Denied','NotAllowedError'))}}));
  const route='/prompts/prompt-01-grill-me-product-discovery';
  await page.goto(route+'?fixture=private-query#prompt-text-tools');
  await page.getByRole('button',{name:'تخصيصي',exact:true}).press('Enter');
  const draft=page.getByRole('textbox',{name:/تخصيص منفصل/});
  await draft.fill('مسودة تدريبية خاصة');
  const copy=page.getByRole('button',{name:'نسخ رابط البرومبت العام',exact:true});
  await copy.press('Enter');
  const field=page.getByRole('textbox',{name:'رابط البرومبت العام للنسخ اليدوي'});
  const expected=new URL(route,baseURL).href;
  await expect(field).toHaveValue(expected);
  await page.getByRole('button',{name:'تحديد رابط البرومبت العام',exact:true}).press('Enter');
  await preserveManualSelection(field,expected);
  await expect(page.getByText('تم نسخ رابط البرومبت العام.',{exact:true})).toHaveCount(0);
  await field.press('Escape');
  await expect(field).toHaveCount(0);
  await expect(copy).toBeFocused();
  await expect(draft).toHaveValue('مسودة تدريبية خاصة');
  await expect(page).toHaveURL(route+'?fixture=private-query#prompt-text-tools');
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-prompt-customizations-v1'))).toBeNull();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
