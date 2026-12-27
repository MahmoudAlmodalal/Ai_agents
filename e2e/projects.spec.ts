import {readFile} from 'node:fs/promises';
import {test,expect,type Page} from '@playwright/test';
import {LAUNCH_KEY} from '../src/lib/launchGuide';

async function start(page:Page){
  await page.goto('/projects');
  await page.getByText('تفعيل الحفظ على هذا الجهاز').click();
  await expect(page.getByText(/الحفظ المحلي مفعّل/)).toBeVisible();
}
async function create(page:Page,idea:string){
  await page.getByLabel('عنوان المشروع',{exact:true}).fill('دفتر');
  await page.getByLabel('فكرة المشروع',{exact:true}).fill(idea);
  await page.getByText('إنشاء مشروع',{exact:true}).click();
}

for(const width of [360,1366])test('project lifecycle '+width,async({page})=>{
  await page.setViewportSize({width,height:800});
  await start(page);
  const idea=page.getByLabel('فكرة المشروع النشط');
  for(const text of ['عمل','بيت']){
    await create(page,text);
    await expect(idea).toHaveValue(text);
    await expect(page).toHaveURL(/\/projects$/);
  }
  await page.getByText('اختيار المشروع').click();
  await expect(idea).toHaveValue('عمل');
  await page.reload();
  await expect(idea).toHaveValue('عمل');
  await page.locator('article[aria-current=true]').getByText('أرشفة').click();
  await expect(idea).toHaveCount(0);
  await page.getByText('تراجع عن الأرشفة').click();
  await expect(page.getByText('اختيار المشروع')).toHaveCount(2);
  const remove=page.getByText('حذف نهائي').first();
  await remove.click();
  await expect(page.getByRole('dialog')).toContainText('دفتر');
  await page.keyboard.press('Escape');
  await expect(remove).toBeFocused();
  await remove.click();
  await page.getByText('تأكيد الحذف').click();
  await expect(page.getByText('حذف نهائي')).toHaveCount(1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
});

test('session and blocked database preserve reading data',async({page})=>{
  await page.addInitScript(()=>{
    localStorage.setItem('reading-sentinel','آمن');
    Object.defineProperty(window,'indexedDB',{get(){throw new DOMException('blocked','SecurityError');}});
  });
  await page.goto('/projects');
  await page.getByText('تفعيل الحفظ على هذا الجهاز').click();
  await expect(page.getByRole('alert').filter({hasText:'مؤقتة'})).toBeVisible();
  await create(page,'محلي');
  await expect(page.getByLabel('فكرة المشروع النشط')).toHaveValue('محلي');
  expect(await page.evaluate(()=>localStorage.getItem('reading-sentinel'))).toBe('آمن');
});

test('no durable writes before opting in and stale save offers a separate copy',async({page,context})=>{
  await page.goto('/projects');
  await create(page,'جلسة');
  await expect(page.getByLabel('فكرة المشروع النشط')).toHaveValue('جلسة');
  expect(await page.evaluate(async()=> (await indexedDB.databases()).map(d=>d.name))).not.toContain('ai-agents-workspace');
  await start(page);
  await create(page,'عمل');
  const field=page.getByLabel('فكرة المشروع النشط');
  await expect(field).toHaveValue('عمل');
  const other=await context.newPage();
  await other.goto('/projects');
  await other.getByLabel('فكرة المشروع النشط').fill('قديم');
  await field.fill('جديد');
  await page.getByText('حفظ التعديلات').click();
  await expect(page.getByText('تم تحديث المشروع.')).toBeVisible();
  await other.getByText('حفظ التعديلات').click();
  const draft=other.waitForEvent('download');
  await other.getByText('تنزيل المسودة').click();
  const file=await draft;
  expect(file.suggestedFilename()).toBe('project.v1.json');
  expect(JSON.parse(await readFile(await file.path(),'utf8')).project.launch.idea).toBe('قديم');
  await page.reload();
  await expect(field).toHaveValue('جديد');
  await other.getByRole('button',{name:'حفظ نسخة مستقلة'}).click();
  await expect(other.getByText('حذف نهائي')).toHaveCount(2);
});

test('invalid records never become an empty list or get overwritten',async({page})=>{
  await start(page);
  await page.evaluate(()=>new Promise<void>(resolve=>{
    const req=indexedDB.open('ai-agents-workspace');
    req.onsuccess=()=>{
      const tx=req.result.transaction('projects','readwrite');
      tx.objectStore('projects').put({id:'damaged'});
      tx.oncomplete=()=>resolve();
    };
  }));
  await page.reload();
  await expect(page.getByText(/بيانات غير صالحة/)).toBeVisible();
  await expect(page.getByText(/لا مشاريع بعد/)).toHaveCount(0);
});

for(const fault of ['quota','abort'])test('legacy import is atomic on '+fault,async({page})=>{
  await start(page);
  const raw=JSON.stringify({idea:'فكرة',hosting:'static',results:[],note:'خاص',url:''});
  await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:LAUNCH_KEY,raw});
  await page.reload();
  await page.evaluate(fault=>{
    const original=IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put=function(...args){
      if(this.name==='projects'){
        if(fault==='quota')throw new DOMException('full','QuotaExceededError');
        this.transaction.abort();
      }
      return original.apply(this,args);
    };
  },fault);
  await page.getByText('استيراد نسخة جديدة').click();
  await expect(page.getByText(/تعذّر الاستيراد/)).toBeVisible();
  await page.reload();
  await expect(page.getByText('استيراد نسخة جديدة')).toBeVisible();
  await expect(page.getByText(/لا مشاريع بعد/)).toBeVisible();
  expect(await page.evaluate(k=>localStorage.getItem(k),LAUNCH_KEY)).toBe(raw);
});

test('two tabs import the same original only once and leave malformed text untouched',async({page,context})=>{
  await start(page);
  await page.evaluate(k=>localStorage.setItem(k,'{'),LAUNCH_KEY);
  await page.reload();
  await expect(page.getByText(/تعذّرت قراءة المسودة/)).toBeVisible();
  expect(await page.evaluate(k=>localStorage.getItem(k),LAUNCH_KEY)).toBe('{');
  const raw=JSON.stringify({idea:'للتجربة',hosting:'static',results:['أ','ب'],note:'ملاحظة',url:''});
  await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:LAUNCH_KEY,raw});
  await page.reload();
  await page.getByText('تجاهل').click();
  await expect(page.getByText(/لا مشاريع بعد/)).toBeVisible();
  const other=await context.newPage();
  await Promise.all([other.goto('/projects'),page.reload()]);
  await Promise.all([page,other].map(p=>p.getByText('استيراد نسخة جديدة').waitFor()));
  await Promise.all([page,other].map(p=>p.getByText('استيراد نسخة جديدة').click()));
  for(const p of [page,other])await expect(p.getByText('حذف نهائي')).toHaveCount(1);
  expect(await page.evaluate(k=>localStorage.getItem(k),LAUNCH_KEY)).toBe(raw);
});

test('refresh never rebases a conflicting document onto a newer revision',async({page,context})=>{
  await start(page);
  await create(page,'عمل');
  const requirement=page.getByRole('textbox',{name:'المتطلب',exact:true});
  await requirement.fill('تعديل أول');
  const other=await context.newPage();
  await other.goto('/projects');
  await other.getByRole('textbox',{name:'المتطلب',exact:true}).fill('تعديل آخر');
  await other.getByText('حفظ المدخلات والمسودات').click();
  await expect(other.getByText(/حُفظت المدخلات/)).toBeVisible();
  await page.getByText('إعادة تحميل القائمة').click();
  await expect(page.getByText(/تغيّر مصدر الوثائق/)).toBeVisible();
  await page.getByText('حفظ المدخلات والمسودات').click();
  await expect(page.getByText('تنزيل المسودة')).toBeVisible();
  await expect(requirement).toHaveValue('تعديل أول');
  await other.reload();
  await expect(other.getByRole('textbox',{name:'المتطلب',exact:true})).toHaveValue('تعديل آخر');
});
