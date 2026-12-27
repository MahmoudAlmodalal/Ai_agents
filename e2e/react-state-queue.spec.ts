import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/react-components-state';
const title='جرّب تحديث الحالة مرتين في نفس الحدث';
const writtenId='react-state-snapshot-proof';
const practiceId='react-state-queue-practice';
test('real React event snapshots and queued updaters produce different visible counts',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto(route+'#'+writtenId);
  const written=page.locator('#'+writtenId).locator('..');
  const source=(await written.locator('pre code').textContent())!;
  expect(source.match(/setDirect\(direct \+ 1\);/g)).toHaveLength(2);
  expect(source.match(/setQueued\(value => value \+ 1\);/g)).toHaveLength(2);
  await written.getByRole('button',{name:'نسخ مقارنة تحديث الحالة'}).press('Enter');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
  await written.getByRole('link',{name:'جرّب تحديثي الحالة في الموقع'}).press('Enter');
  const practice=page.getByRole('region',{name:title,exact:true});
  await expect(practice.getByRole('heading')).toBeFocused();
  const direct=practice.getByTestId('react-direct-count');
  const queued=practice.getByTestId('react-queued-count');
  const add=practice.getByRole('button',{name:'اطلب زيادتين للعدادين'});
  const reset=practice.getByRole('button',{name:'أعد العدادين للصفر'});
  await expect(direct).toHaveText('0');
  await expect(queued).toHaveText('0');
  expect((await add.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await add.press('Enter');
  await expect(add).toBeFocused();
  await expect(direct).toHaveText('1');
  await expect(queued).toHaveText('2');
  await expect(practice.getByRole('status')).toContainText('0 / 0');
  await add.press('Space');
  await expect(direct).toHaveText('2');
  await expect(queued).toHaveText('4');
  await expect(practice.getByRole('status')).toContainText('1 / 2');
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(direct).toHaveText('0');
  await expect(queued).toHaveText('0');
  await expect(practice.getByRole('status')).toContainText('لم تطلب زيادة بعد');
  await add.press('Enter');
  await page.emulateMedia({media:'print'});
  await expect(direct).toBeHidden();
  await page.emulateMedia({media:'screen'});
  await page.reload();
  await expect(direct).toHaveText('0');
  await expect(queued).toHaveText('0');
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
  await practice.getByRole('link',{name:'ارجع لنفس التمرين في فهرس الأمثلة'}).press('Enter');
  await expect(page.locator('#reader-example-index-link-'+practiceId)).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('native written prediction and fallback are available without JS, with no fake interactive result',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route+'#'+practiceId);
    const practice=page.getByRole('region',{name:title,exact:true});
    await expect(practice.getByRole('heading')).toBeFocused();
    await expect(practice.getByRole('button')).toHaveCount(0);
    await expect(practice).toContainText('مش تشغيلًا مرصودًا');
    await practice.getByRole('link',{name:'ارجع للمثال المكتوب'}).press('Enter');
    await expect(page.locator('#'+writtenId)).toBeFocused();
    const written=page.locator('#'+writtenId).locator('..');
    await expect(written.locator('details')).not.toHaveAttribute('open','');
    await written.locator('summary').press('Enter');
    await expect(written.locator('details')).toContainText('بعد أول نقرة 1، وبعد الثانية 2');
    await expect(written.locator('details')).toContainText('بعد أول نقرة 2، وبعد الثانية 4');
    await expect(written.locator('details')).toContainText('مش لقطات عرض وسيطة مثبتة');
    await written.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
    await expect(page.locator('#reader-example-index-link-'+writtenId)).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('both real ZIPs preserve the written React queue example but not the live widget',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/react-components-state/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+writtenId);
      await entry.press('Enter');
      await expect(reader.locator('#'+writtenId)).toBeFocused();
      const written=reader.locator('#'+writtenId).locator('..');
      await written.locator(':scope > details > summary').press('Enter');
      await expect(written).toContainText('بعد أول نقرة 2، وبعد الثانية 4');
      await expect(written.locator('.archive-online-reference').filter({hasText:route+'#'+practiceId})).toHaveCount(1);
      await expect(reader.locator('#'+practiceId)).toHaveCount(0);
      await written.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
