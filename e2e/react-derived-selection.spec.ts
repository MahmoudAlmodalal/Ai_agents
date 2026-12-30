import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='react-components-state',route='/learn/'+slug;
const writtenId='react-derived-selection-proof',practiceId='react-derived-selection-practice';
const title='جرّب الاختيار مع تحديث بيانات القائمة';
const practice=(page:Page)=>page.getByRole('region',{name:title,exact:true});
async function checkTransitions(page:Page){
  const group=practice(page);
  const copied=group.getByTestId('react-copied-selection'),derived=group.getByTestId('react-derived-selection');
  const button=(label:string)=>group.getByRole('button',{name:label,exact:true});
  for(const label of ['القائمة الأولى','تحديث A إلى صفر','قائمة بدون A','إعادة A بكمية 4','اختر كاميرا A','اختر حامل B','أعد التجربة من البداية']){
    const locator=button(label);await expect(locator).toBeVisible();expect((await locator.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await expect(copied).toContainText('الكمية: 2');await expect(derived).toContainText('الكمية: 2');
  const update=button('تحديث A إلى صفر');
  await update.press('Enter');await expect(update).toBeFocused();await expect(update).toHaveAttribute('aria-pressed','true');
  await expect(copied).toContainText('الكمية: 2');await expect(derived).toContainText('الكمية: 0');
  await expect(derived).not.toContainText('غير موجود');
  const remove=button('قائمة بدون A');
  await remove.press('Space');await expect(remove).toBeFocused();
  await expect(copied).toContainText('الكمية: 2');await expect(derived).toContainText('السجل غير موجود في القائمة الحالية');
  await expect(group.getByRole('status')).toContainText('المعرّف المختار: A');
  await expect(button('اختر كاميرا A')).toBeDisabled();await expect(button('اختر كاميرا A')).toHaveAttribute('aria-pressed','true');
  const restore=button('إعادة A بكمية 4');
  await restore.press('Enter');await expect(restore).toBeFocused();
  await expect(derived).toContainText('الكمية: 4');await expect(copied).toContainText('الكمية: 2');
  await expect(button('اختر كاميرا A')).toBeEnabled();
  await button('اختر كاميرا A').press('Enter');
  await expect(copied).toContainText('الكمية: 4');await expect(derived).toContainText('الكمية: 4');
  await button('اختر حامل B').press('Enter');
  await expect(copied).toContainText('حامل B');await expect(derived).toContainText('حامل B');
  await expect(copied).toContainText('الكمية: 3');await expect(derived).toContainText('الكمية: 3');
  await remove.press('Enter');await expect(derived).toContainText('الكمية: 3');
  const reset=button('أعد التجربة من البداية');await reset.press('Enter');await expect(reset).toBeFocused();
  await expect(copied).toContainText('الكمية: 2');await expect(derived).toContainText('الكمية: 2');
  await expect(button('القائمة الأولى')).toHaveAttribute('aria-pressed','true');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
}

async function checkDraftIdentity(page: Page) {
  const group=practice(page);
  const disclosure=group.getByText('تجربة إضافية: هل مسودة تحرير A تنتقل إلى B؟',{exact:true});
  await disclosure.press('Enter');
  const identity=group.getByTestId('react-draft-identity');
  await expect(identity).toBeVisible();
  const unkeyed=identity.getByTestId('react-draft-unkeyed'),keyed=identity.getByTestId('react-draft-keyed');
  const edit=(panel:typeof keyed)=>panel.getByRole('button',{name:/عدّل المسودة إلى 5/});
  const state=async (panel:typeof keyed,id:string,read:number,source:string,draft:number)=>{
    await expect(panel).toContainText('السجل المعروض: '+id+' · آخر كمية قراءة: '+read);
    await expect(panel.getByRole('status')).toContainText('مصدر المسودة: '+source+' · كمية المسودة: '+draft);
  };
  for(const button of await identity.getByRole('button').all())expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await state(unkeyed,'A',2,'A',2);await state(keyed,'A',2,'A',2);
  await edit(unkeyed).press('Enter');await edit(keyed).press('Space');
  await state(unkeyed,'A',2,'A',5);await state(keyed,'A',2,'A',5);
  const update=identity.getByRole('button',{name:'حدّث قراءة A إلى 4'});
  await update.press('Enter');await expect(update).toBeFocused();await expect(update).toHaveAttribute('aria-disabled','true');
  await state(unkeyed,'A',4,'A',5);await state(keyed,'A',4,'A',5);
  const toB=identity.getByRole('button',{name:'بدّل إلى B (اترك المسودة التجريبية)'});
  await toB.press('Enter');
  const toA=identity.getByRole('button',{name:'بدّل إلى A (اترك المسودة التجريبية)'});
  await expect(toA).toBeFocused();
  await state(unkeyed,'B',3,'A',5);await state(keyed,'B',3,'B',3);
  await expect(unkeyed).toContainText('المسودة تخص سجلًا آخر؛ لا تحفظها.');
  await expect(keyed).not.toContainText('المسودة تخص سجلًا آخر');
  await edit(keyed).press('Enter');await state(keyed,'B',3,'B',5);
  await toA.press('Space');await state(keyed,'A',4,'A',4);
  await state(unkeyed,'A',4,'A',5);
  const reset=identity.getByRole('button',{name:'أعد تجربة المسودة'});
  await reset.press('Enter');await expect(reset).toBeFocused();
  await state(unkeyed,'A',2,'A',2);await state(keyed,'A',2,'A',2);
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await disclosure.press('Enter');
}

test('actual React editor identity preserves draft on same row and resets keyed draft only when switching records',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+writtenId);
  const written=page.locator('#'+writtenId).locator('..');
  await written.getByText('لكن لو عندي مسودة تحرير، هل أشتقها من القائمة كل مرة؟',{exact:true}).press('Enter');
  const snippet=await written.locator('pre code').nth(1).textContent();
  expect(snippet).toContain('<Editor key={row.id} row={row} />');
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await written.getByRole('button',{name:'نسخ مثال هوية مسودة React'}).press('Enter');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(snippet);
  await written.getByRole('link',{name:'جرّب الاختيار مع تحديث القائمة في الموقع'}).press('Enter');
  await expect(practice(page).getByRole('button',{name:'تحديث A إلى صفر'})).toBeVisible();
  await checkDraftIdentity(page);
  await page.reload();
  const disclosure=practice(page).getByText('تجربة إضافية: هل مسودة تحرير A تنتقل إلى B؟',{exact:true});
  await disclosure.press('Enter');
  await expect(practice(page).getByTestId('react-draft-keyed').getByRole('status')).toContainText('مصدر المسودة: A · كمية المسودة: 2');
});

test('derived selection uses actual React updates, keeps zero distinct from missing and resets',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+writtenId);
  const written=page.locator('#'+writtenId).locator('..');
  const source=(await written.locator('pre code').first().textContent())!;
  expect(source).toContain('rows.find(row => row.id === selectedId)');
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await written.getByRole('button',{name:'نسخ مقارنة اشتقاق اختيار React'}).press('Enter');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
  await written.getByRole('link',{name:'جرّب الاختيار مع تحديث القائمة في الموقع'}).press('Enter');
  await expect(page).toHaveURL(route+'#'+practiceId);
  const group=practice(page);await expect(group.getByRole('heading',{name:title,exact:true})).toBeFocused();
  await checkTransitions(page);
  await group.getByRole('button',{name:'تحديث A إلى صفر'}).press('Enter');
  await page.emulateMedia({media:'print'});await expect(group.getByTestId('react-derived-selection')).toBeHidden();
  await page.emulateMedia({media:'screen'});
  await page.reload();await expect(group.getByTestId('react-derived-selection')).toContainText('الكمية: 2');
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
  await group.getByRole('link',{name:'ارجع لنفس التمرين في فهرس الأمثلة'}).press('Enter');
  await expect(page.locator('#reader-example-index-link-'+practiceId)).toBeFocused();
});

test('derived selection scriptless reader has prediction, no fake result and reciprocal navigation',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route+'#'+practiceId);
    const group=practice(page);await expect(group.getByRole('heading',{name:title,exact:true})).toBeFocused();
    await expect(group.getByRole('button')).toHaveCount(0);await expect(group.getByRole('status')).toHaveCount(0);
    await expect(group).toContainText('مش تشغيلًا مرصودًا');
    await group.getByText('تجربة إضافية: هل مسودة تحرير A تنتقل إلى B؟',{exact:true}).press('Enter');
    await expect(group).toContainText('هذه نتائج متوقعة فقط؛ التفاعل يحتاج JavaScript.');
    await expect(group.getByTestId('react-draft-identity')).toHaveCount(0);
    await group.getByRole('link',{name:'ارجع للمثال المكتوب'}).press('Enter');await expect(page.locator('#'+writtenId)).toBeFocused();
    const written=page.locator('#'+writtenId).locator('..');await written.locator(':scope > details > summary').first().press('Enter');
    await expect(written).toContainText('المشتق 4، والمخزّن 2 حتى تختار البطاقة مجددًا');
    await written.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
    await expect(page.locator('#reader-example-index-link-'+writtenId)).toBeFocused();expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('derived selection actual saved lesson works offline and remembers only selected reading position',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+practiceId);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const picker=page.getByRole('region',{name:'موضع الرجوع في هذا الدرس'});await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption(practiceId);await picker.getByRole('button',{name:'احفظ الموضع'}).press('Enter');
  await practice(page).getByRole('button',{name:'تحديث A إلى صفر'}).press('Enter');
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await page.close();await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  await fresh.getByRole('link',{name:'تابع من: '+title,exact:true}).press('Enter');
  await expect(fresh.locator('#'+practiceId)).toBeFocused();
  await checkTransitions(fresh);await checkDraftIdentity(fresh);await checkIndependentAdoption(fresh);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both ZIPs preserve derived selection written prediction, exact snippet and online-only reference',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+writtenId);const source=(await page.locator('#'+writtenId).locator('..').locator('pre code').first().textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+writtenId);await entry.press('Enter');await expect(reader.locator('#'+writtenId)).toBeFocused();
      const written=reader.locator('#'+writtenId).locator('..');expect(await written.locator('pre code').first().textContent()).toBe(source);
      await written.locator(':scope > details > summary').first().press('Enter');await expect(written).toContainText('المشتق 4، والمخزّن 2 حتى تختار البطاقة مجددًا');
      await written.getByText('لكن لو عندي مسودة تحرير، هل أشتقها من القائمة كل مرة؟',{exact:true}).press('Enter');
      await expect(written.locator('pre code').nth(1)).toContainText('<Editor key={row.id} row={row} />');
      await expect(written).toContainText('المسودة 5 والقراءة 4');
      await expect(written).toContainText('كمية البداية 2');
      await expect(written).toContainText('ويبقى الآخر 5');
      await expect(written.locator('.archive-online-reference').filter({hasText:route+'#'+practiceId})).toHaveCount(1);
      await expect(reader.locator('#'+practiceId)).toHaveCount(0);
      await written.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

async function checkIndependentAdoption(page: Page) {
  const group=practice(page);
  const disclosure=group.getByText('تجربة إضافية: هل مسودة تحرير A تنتقل إلى B؟',{exact:true});
  await disclosure.press('Enter');
  const identity=group.getByTestId('react-draft-identity');
  const unkeyed=identity.getByTestId('react-draft-unkeyed'),keyed=identity.getByTestId('react-draft-keyed');
  const adopt=unkeyed.getByRole('button',{name:'ابدأ مسودة جديدة من القراءة الحالية'});
  const keyedAdopt=keyed.getByRole('button',{name:'ابدأ مسودة جديدة من القراءة الحالية'});
  const update=identity.getByRole('button',{name:'حدّث قراءة A إلى 4'});
  const confirmation=unkeyed.getByRole('group',{name:'استبدال هذه المسودة التجريبية؟'});
  const keep=confirmation.getByRole('button',{name:'خلي المسودة'});
  const apply=confirmation.getByRole('button',{name:'ابدأ من القراءة'});
  await expect(adopt).toHaveAttribute('aria-disabled','true');
  await expect(keyedAdopt).toHaveAttribute('aria-disabled','true');
  await unkeyed.getByRole('button',{name:/عدّل المسودة إلى 5/}).press('Enter');
  await keyed.getByRole('button',{name:/عدّل المسودة إلى 5/}).press('Enter');
  await expect(unkeyed.getByRole('status')).toContainText('كمية المسودة: 5');
  await adopt.press('Enter');
  await expect(keep).toBeFocused();
  await expect(confirmation).toContainText('A · 2');
  // A newer read arrives while the confirmation is open.
  await update.press('Enter');
  await expect(confirmation).toBeHidden();
  await expect(update).toBeFocused();
  await expect(unkeyed.getByRole('status')).toContainText('كمية البداية: 2');
  await expect(unkeyed.getByRole('status')).toContainText('تغيّرت القراءة منذ بدء المسودة');
  await expect(keyed.getByRole('status')).toContainText('كمية المسودة: 5');
  await adopt.press('Enter');
  await expect(confirmation).toContainText('A · 4');
  expect(await keep.evaluate(node=>!node.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true})))).toBe(true);
  await keep.press('Escape');
  await expect(adopt).toBeFocused();
  await expect(unkeyed.getByRole('status')).toContainText('كمية المسودة: 5');
  await adopt.press('Enter');
  await apply.press('Enter');
  await expect(confirmation).toBeHidden();
  await expect(adopt).toHaveAttribute('aria-disabled','true');
  await expect(adopt).toBeFocused();
  await expect(unkeyed.getByRole('status')).toContainText('مصدر المسودة: A · كمية المسودة: 4');
  await expect(unkeyed.getByRole('status')).toContainText('كمية البداية: 4');
  await expect(unkeyed.getByRole('status')).toContainText('بدأت مسودة جديدة محليًا');
  await expect(keyed.getByRole('status')).toContainText('مصدر المسودة: A · كمية المسودة: 5');
  await expect(keyed.getByRole('status')).toContainText('كمية البداية: 2');
  await identity.getByRole('button',{name:'بدّل إلى B (اترك المسودة التجريبية)'}).press('Enter');
  await expect(unkeyed.getByRole('status')).toContainText('المسودة تخص سجلًا آخر');
  await expect(keyed.getByRole('status')).toContainText('مصدر المسودة: B · كمية المسودة: 3');
  await adopt.press('Enter');
  await expect(confirmation).toContainText('B · 3');
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  for(const button of [keep,apply]) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await apply.press('Enter');
  await expect(unkeyed.getByRole('status')).toContainText('مصدر المسودة: B · كمية المسودة: 3');
  await expect(unkeyed.getByRole('status')).not.toContainText('المسودة تخص سجلًا آخر');
  await expect(keyedAdopt).toHaveAttribute('aria-disabled','true');
  await expect(adopt).toHaveAttribute('aria-disabled','true');
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await disclosure.press('Enter');
}

test('the draft identity exercise allows choosing a fresh read for just one editor',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+practiceId);
  await expect(practice(page).getByRole('button',{name:'تحديث A إلى صفر'})).toBeVisible();
  await checkIndependentAdoption(page);
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
});
