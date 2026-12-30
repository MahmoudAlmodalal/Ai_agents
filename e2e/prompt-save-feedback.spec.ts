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

test('a conflicting manual draft can explicitly adopt the reviewed saved version without writing it or losing the draft on cancel',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const panel=page.getByRole('region',{name:'نص البرومبت وأدواته'});
  await page.goto(route);
  await panel.getByRole('button',{name:'تخصيصي',exact:true}).press('Enter');
  const editor=panel.getByRole('textbox',{name:editorName});
  const save=panel.getByRole('button',{name:'حفظ التخصيص',exact:true});
  await editor.fill('محفوظ قبل التعارض');
  await save.press('Enter');
  await editor.fill('مسودة محلية لا أريد فقدانها بالخطأ');
  const draft=await editor.inputValue();
  const other=await context.newPage();
  try{
    await other.goto(route);
    const otherEditor=other.getByRole('textbox',{name:editorName});
    const otherSave=other.getByRole('button',{name:'حفظ التخصيص',exact:true});
    await otherEditor.fill('نسخة محفوظة ثانية');
    await otherSave.press('Enter');
    await expect(save).toBeDisabled();
    const summary=panel.getByText('راجع النص المحفوظ من التبويب الثاني',{exact:true});
    await summary.press('Enter');
    const preview=panel.getByRole('textbox',{name:'النص المحفوظ الآن (للقراءة فقط)'});
    await expect(preview).toHaveValue('نسخة محفوظة ثانية');
    const adopt=panel.getByRole('button',{name:'استخدم النص المحفوظ في المحرّر',exact:true});
    await expect(adopt).toBeVisible({timeout:5000});
    const stored=await other.evaluate(k=>localStorage.getItem(k),key);
    await adopt.press('Enter');
    const confirmation=panel.getByRole('region',{name:'تأكيد استبدال المسودة',exact:true});
    const cancel=confirmation.getByRole('button',{name:'احتفظ بمسودتي',exact:true});
    const confirm=confirmation.getByRole('button',{name:'استبدل المسودة فقط',exact:true});
    await expect(cancel).toBeFocused();
    await cancel.press('Escape');
    await expect(confirmation).toHaveCount(0);
    await expect(adopt).toBeFocused();
    await expect(editor).toHaveValue(draft);
    expect(await other.evaluate(k=>localStorage.getItem(k),key)).toBe(stored);

    // The reviewed record changes while the confirmation is open.
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    await adopt.press('Enter');
    await expect(cancel).toBeFocused();
    expect((await cancel.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await confirm.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await otherEditor.fill('نسخة محفوظة ثالثة');
    await otherSave.press('Enter');
    const newest=await other.evaluate(k=>localStorage.getItem(k),key);
    await expect(preview).toHaveValue('نسخة محفوظة ثالثة');
    await confirm.press('Enter');
    await expect(confirmation).toHaveCount(0);
    await expect(editor).toHaveValue(draft);
    await expect(save).toBeDisabled();
    await expect(panel.getByText(/مسودتك بقيت زي ما هي/)).toBeVisible();
    expect(await other.evaluate(k=>localStorage.getItem(k),key)).toBe(newest);

    await adopt.press('Enter');
    await confirm.press('Enter');
    await expect(editor).toHaveValue('نسخة محفوظة ثالثة');
    await expect(editor).toBeFocused();
    await expect(save).toBeEnabled();
    await expect(panel.getByText('المسودة الحالية تطابق التخصيص المحفوظ على هذا المتصفح.',{exact:true})).toBeVisible();
    await expect(panel.getByText(/بدون كتابة جديدة/)).toBeVisible();
    expect(await other.evaluate(k=>localStorage.getItem(k),key)).toBe(newest);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await other.close();}
});
