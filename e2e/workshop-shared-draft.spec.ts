import { expect, test, type Page } from '@playwright/test';

const key = 'ai-agents:beginner-workshop:v1';

function workshop(page: Page) {
  const region = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  return {
    region,
    idea: region.getByRole('textbox', { name: 'فكرة المشروع' }),
    remember: region.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' }),
  };
}

async function saveFirstDraft(page: Page) {
  await page.goto('/learn/production/start');
  const view = workshop(page);
  await expect(view.remember).toBeEnabled();
  await view.idea.fill('فكرة المسودة الأولى');
  await view.remember.check();
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), key)).toContain('فكرة المسودة الأولى');
  return view;
}

test('a second open workshop keeps local edits but does not overwrite a newer draft from another tab', async ({ page, context }) => {
  const first = await saveFirstDraft(page);
  const secondPage = await context.newPage();
  await secondPage.goto('/learn/production/start');
  const second = workshop(secondPage);
  await expect(second.idea).toHaveValue('فكرة المسودة الأولى');
  await expect(second.remember).toBeChecked();
  await first.idea.fill('النسخة الأحدث من التبويب الأول');
  await expect(second.region.getByRole('alert')).toContainText('في نسخة أحدث محفوظة');
  await expect(second.remember).not.toBeChecked();
  await expect(second.remember).toBeDisabled();
  await second.idea.fill('ملاحظتي الحالية من التبويب الثاني');
  await second.region.getByRole('button', { name: 'افتح ملخّص الجلسة الحالية' }).press('Enter');
  await expect(second.region.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل', { exact: true })).toBeFocused();
  await expect(second.region.getByRole('textbox', { name: 'نص ملخّص الورشة' })).toHaveValue(/ملاحظتي الحالية من التبويب الثاني/);
  expect(await secondPage.evaluate(key => localStorage.getItem(key), key)).toContain('النسخة الأحدث من التبويب الأول');
});

for (const action of ['save', 'remove'] as const) {
  test(`the workshop checks for a changed saved draft before ${action} even without a storage event`, async ({ page }) => {
    const view = await saveFirstDraft(page);
    const newer = '{"context":{"idea":"نسخة أحدث لم تُحمّل","stack":"","status":""},"completed":[]}';
    await page.evaluate(({ key, newer }) => localStorage.setItem(key, newer), { key, newer });
    if (action === 'save') await view.idea.fill('محاولة حفظ من الحالة الأقدم');
    else await view.remember.uncheck();
    await expect(view.region.getByRole('alert')).toContainText('في نسخة أحدث محفوظة');
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(newer);
    await expect(view.remember).not.toBeChecked();
  });
}

for(const kind of ['newer','invalid','removed'] as const){
  test(`cross-tab workshop recovery keeps a lost control focused safely (${kind})`,async({page,context})=>{
    await page.setViewportSize({width:320,height:800});
    await saveFirstDraft(page);
    const other=await context.newPage();
    await other.setViewportSize({width:320,height:800});
    await other.goto('/learn/production/start');
    const view=workshop(other);
    await expect(view.idea).toHaveValue('فكرة المسودة الأولى');
    await expect(view.remember).toBeChecked();
    await other.bringToFront();
    await view.remember.focus();
    await expect(view.remember).toBeFocused();
    const raw=await page.evaluate(({key,kind})=>{
      if(kind==='removed'){localStorage.removeItem(key);return null;}
      const value=kind==='invalid'?'{not-json}':JSON.stringify({context:{idea:'نسخة أحدث خارجية',stack:'',status:''},completed:[]});
      localStorage.setItem(key,value);return value;
    },{key,kind});
    await expect(view.remember).not.toBeChecked();
    if(kind==='removed'){
      await expect(view.remember).toBeEnabled();
      // Still present and enabled: no need to move the learner.
      await expect(view.remember).toBeFocused();
    }else{
      await expect(view.remember).toBeDisabled();
      const recovery=view.region.getByRole('button',{name:'افتح ملخّص الجلسة الحالية'});
      await expect(recovery).toBeFocused();
      await expect(recovery).toHaveAccessibleDescription(/في نسخة أحدث محفوظة|النسخة المحفوظة غير قابلة للقراءة/);
      await recovery.press('Enter');
      await expect(view.region.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل',{exact:true})).toBeFocused();
      await expect(view.region.getByRole('textbox',{name:'نص ملخّص الورشة'})).toHaveValue(/فكرة المسودة الأولى/);
    }
    await expect(view.idea).toHaveValue('فكرة المسودة الأولى');
    expect(await other.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);
    await view.idea.fill('تعديل محلي لا يستبدل النسخة الأخرى');
    await expect(view.idea).toBeFocused();
    expect(await other.evaluate(k=>localStorage.getItem(k),key)).toBe(raw);
    expect(await other.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await other.close();
  });
}

test('a cross-tab pause never steals focus from the project field being edited',async({page,context})=>{
  const first=await saveFirstDraft(page);
  const other=await context.newPage();await other.goto('/learn/production/start');
  const view=workshop(other);
  await expect(view.remember).toBeChecked();
  await other.bringToFront();await view.idea.focus();
  await expect(view.idea).toBeFocused();
  await first.idea.fill('تغيير خارجي مستقل');
  await expect(view.region.getByRole('alert')).toContainText('في نسخة أحدث محفوظة');
  await expect(view.idea).toBeFocused();
  await expect(view.idea).toHaveValue('فكرة المسودة الأولى');
});

test('a retry button removed by a different tab moves focus to the session backup without writing',async({page,context})=>{
  await page.addInitScript((key)=>{
    const set=Storage.prototype.setItem;
    Storage.prototype.setItem=function(name,value){
      if(name===key&&sessionStorage.getItem('workshop-test-deny')==='yes')throw new DOMException('fixture','QuotaExceededError');
      return set.call(this,name,value);
    };
  },key);
  await page.setViewportSize({width:320,height:800});
  const view=await saveFirstDraft(page);
  await page.evaluate(()=>sessionStorage.setItem('workshop-test-deny','yes'));
  await view.idea.fill('تعديل محلي غير محفوظ');
  const retry=view.region.getByRole('button',{name:'أعد محاولة حفظ التغييرات'});
  await expect(retry).toBeVisible();
  const other=await context.newPage();await other.goto('/learn/production/start');
  await page.bringToFront();await retry.focus();
  const next=JSON.stringify({context:{idea:'نسخة محفوظة من مكان آخر',stack:'',status:''},completed:[]});
  await other.evaluate(({key,next})=>localStorage.setItem(key,next),{key,next});
  await expect(retry).toHaveCount(0);
  const recovery=view.region.getByRole('button',{name:'افتح ملخّص الجلسة الحالية'});
  await expect(recovery).toBeFocused();
  await expect(recovery).toHaveAccessibleDescription(/في نسخة أحدث محفوظة/);
  await expect(view.idea).toHaveValue('تعديل محلي غير محفوظ');
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(next);
});
