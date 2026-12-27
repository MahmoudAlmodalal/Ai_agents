import { expect, test } from '@playwright/test';
const route = '/prompts/prompt-01-grill-me-product-discovery';
const key = 'ai-agents-prompt-customizations-v1';
const editorName = /تخصيص منفصل/;

test('a saved confirmation cannot survive another tab changing the record, even when the text later matches', async ({ page, context }) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
  const custom=panel.getByRole('button',{name:'تخصيصي',exact:true});
  await expect(custom).toBeEnabled();
  await custom.press('Enter');
  const editor=panel.getByRole('textbox',{name:editorName});
  const save=panel.getByRole('button',{name:'حفظ التخصيص',exact:true});
  const confirmation=panel.getByRole('status').filter({hasText:'حُفظ هذا التخصيص محليًا'});
  const old='نص محفوظ في التبويب الأول';
  const updated='نص جديد في التبويب الثاني';
  await editor.fill(old);
  await save.press('Enter');
  await expect(confirmation).toBeVisible();
  const other=await context.newPage();
  try {
    await other.goto(route);
    const otherEditor=other.getByRole('textbox',{name:editorName});
    const otherSave=other.getByRole('button',{name:'حفظ التخصيص',exact:true});
    await expect(otherEditor).toHaveValue(old);
    await otherEditor.fill(updated);
    await otherSave.press('Enter');
    await expect(save).toBeDisabled();
    await expect(confirmation).toHaveCount(0);
    await expect(editor).toHaveValue(old);
    await panel.getByRole('button',{name:'الأصل',exact:true}).press('Enter');
    const conflict=panel.getByRole('status').filter({hasText:'النسخة المحفوظة في «تخصيصي» تغيّرت'});
    const review=panel.getByRole('button',{name:'راجع تعارض التخصيص',exact:true});
    await expect(conflict).toBeVisible();
    expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(custom).toHaveAccessibleDescription(/النسخة المحفوظة في «تخصيصي» تغيّرت/);
    // Another save returns to the same text but is a new record/revision.
    await otherEditor.fill(old);
    await otherSave.press('Enter');
    const savedBefore=await other.evaluate(k=>localStorage.getItem(k),key);
    await expect(panel.getByRole('button',{name:'ارجع لمسودتي غير المحفوظة'})).toHaveCount(0);
    await expect(conflict).toBeVisible();
    await expect(confirmation).toHaveCount(0);
    await review.press('Enter');
    await expect(editor).toBeFocused();
    await expect(editor).toHaveValue(old);
    await expect(save).toBeDisabled();
    await expect(confirmation).toHaveCount(0);
    await panel.getByText('راجع النص المحفوظ من التبويب الثاني',{exact:true}).press('Enter');
    await expect(panel.getByRole('textbox',{name:'النص المحفوظ الآن (للقراءة فقط)'})).toHaveValue(old);
    expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(savedBefore);
    await panel.getByRole('button',{name:'كمّل بمسودتي بعد المراجعة'}).press('Enter');
    await expect(save).toBeEnabled();
    await expect(editor).toBeFocused();
    expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(savedBefore);
    await expect(confirmation).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  } finally { await other.close(); }
});

test('read failure invalidates a previous customization save confirmation without changing the editor',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(storageKey=>{
    const state=window as unknown as {blockedCustomizationRead:boolean};
    state.blockedCustomizationRead=false;
    const get=Storage.prototype.getItem;
    Storage.prototype.getItem=function(k:string){
      if(k===storageKey && state.blockedCustomizationRead) throw new DOMException('Test read denied','SecurityError');
      return get.call(this,k);
    };
  },key);
  await page.goto(route);
  const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
  const custom=panel.getByRole('button',{name:'تخصيصي',exact:true});
  await expect(custom).toBeEnabled();
  await custom.press('Enter');
  const editor=panel.getByRole('textbox',{name:editorName});
  await editor.fill('تخصيص تدريبي سابق');
  await panel.getByRole('button',{name:'حفظ التخصيص',exact:true}).press('Enter');
  const confirmation=panel.getByRole('status').filter({hasText:'حُفظ هذا التخصيص محليًا'});
  await expect(confirmation).toBeVisible();
  const before=await page.evaluate(k=>localStorage.getItem(k),key);
  await page.evaluate(()=>{
    (window as unknown as {blockedCustomizationRead:boolean}).blockedCustomizationRead=true;
    dispatchEvent(new Event('focus'));
  });
  await expect(panel.getByText('الحفظ المحلي غير مؤكّد.',{exact:false})).toBeVisible();
  await expect(confirmation).toHaveCount(0);
  await expect(editor).toHaveValue('تخصيص تدريبي سابق');
  await page.evaluate(()=>{
    (window as unknown as {blockedCustomizationRead:boolean}).blockedCustomizationRead=false;
    dispatchEvent(new Event('focus'));
  });
  await expect(panel.getByText('المسودة الحالية تطابق التخصيص المحفوظ على هذا المتصفح.',{exact:true})).toBeVisible();
  await expect(confirmation).toHaveCount(0);
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(before);
});
