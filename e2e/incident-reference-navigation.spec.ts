import {expect,test} from '@playwright/test';

const route='/learn/production/19#incident-coverage-example';
const title='أخطاء أقل، بس نسبة الفشل أعلى؟';

test('incident reading references pause offline, keep native report download and worksheet',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('searchbox',{name:'ابحث في أمثلة قراءة الأعطال'})).toBeVisible();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const coverage=region.locator('#incident-coverage-example').locator('..');
  if(await coverage.getAttribute('open')===null)await coverage.locator(':scope > summary').press('Enter');
  const link=coverage.getByRole('link',{name:'ارجع لمثال فجوة القياس في ملف التصدير',exact:true});
  await expect(link).toHaveAttribute('href','/learn/production/18#release-report-missing-interval');
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(link).toHaveAttribute('aria-disabled','true',{timeout:1500});
  expect(await link.getAttribute('href')).toBeNull();
  await expect(page.locator('a[data-incident-reference][aria-disabled="true"]:not([href]),a[data-recovery-clock-reference][aria-disabled="true"]:not([href]),a[data-recovery-write-reference][aria-disabled="true"]:not([href]),a[data-incident-runbook-reference][aria-disabled="true"]:not([href])')).toHaveCount(5);
  await link.press('Enter');
  await expect(link).toBeFocused();
  await expect(page).toHaveURL(route);
  await expect(coverage).toHaveAttribute('open','');
  await expect(coverage.getByRole('link',{name:'افتح قالب سجل الحادث الفارغ',exact:true})).toHaveAttribute('href','#incident-runbook-worksheet');
  const download=coverage.getByRole('link',{name:'نزّل مثال التقرير (Markdown)',exact:true});
  await expect(download).toHaveAttribute('download','incident-coverage-example.md');
  await expect(download).toHaveAttribute('href',/^data:text\/plain/);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(link).toHaveAttribute('href','/learn/production/18#release-report-missing-interval');
  await expect(link).toBeFocused();
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('incident Back restores specific reading case and the whole opened recovery worksheet scope',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('searchbox',{name:'ابحث في أمثلة قراءة الأعطال'})).toBeVisible();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const coverage=region.locator('#incident-coverage-example').locator('..');
  if(await coverage.getAttribute('open')===null)await coverage.locator(':scope > summary').press('Enter');
  const pending=region.locator('#incident-pending-before-recovery').locator('..');
  if(await pending.getAttribute('open')===null)await pending.locator(':scope > summary').press('Enter');
  const ref=pending.getByRole('link',{name:'راجع توافق الطلبات المعلّقة عند تغيير الإصدار',exact:true});
  await ref.press('Enter');
  await expect(page).toHaveURL('/learn/production/18#release-queued-job-version');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(ref).toBeFocused();
  await expect(coverage).toHaveAttribute('open','');
  await expect(pending).toHaveAttribute('open','');

  const runbook=page.locator('#incident-runbook-worksheet').locator('..');
  if(await runbook.getAttribute('open')===null)await runbook.locator(':scope > summary').press('Enter');
  const report=runbook.getByText('القالب طويل؟ ابدأ بسجل مراقبة واحد',{exact:true}).locator('..');
  await report.locator(':scope > summary').press('Enter');
  const guide=runbook.getByRole('link',{name:'افتح المثال المحلول لاستعادة البيانات',exact:true});
  await guide.press('Enter');
  await expect(page).toHaveURL('/learn/project-operations-runbook#restore-drill-title');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(guide).toBeFocused();
  await expect(runbook).toHaveAttribute('open','');
  await expect(report).toHaveAttribute('open','');
  const field=runbook.getByRole('textbox',{name:'قالب Markdown'});
  await expect(field).toHaveValue(/السبب: غير مؤكّد/);
  await expect(field).not.toHaveValue(/١٬٨٠٠/);
  await page.reload();
  await expect(runbook).not.toHaveAttribute('open','');
});

test('all five incident cross references are native before scripts and recovery detail is still a disclosure',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto('/learn/production/19#incident-restore-clock');
    const links=page.locator('a[data-incident-reference],a[data-recovery-clock-reference],a[data-recovery-write-reference],a[data-incident-runbook-reference]');
    await expect(links).toHaveCount(5);
    expect(await links.evaluateAll(items=>items.every(link=>link.getAttribute('href')?.startsWith('/')&&!link.hasAttribute('aria-disabled')))).toBe(true);
    const clock=page.locator('#incident-restore-clock').locator('..');
    if(await clock.getAttribute('open')===null)await clock.locator(':scope > summary').press('Enter');
    const ref=clock.getByRole('link',{name:'جرّب مثال هوية اتصال الاستعادة (الموضوع 55)',exact:true});
    await ref.press('Enter');
    await expect(page).toHaveURL('/learn/project-operations-runbook#restore-target-probe-proof');
    await expect(page.locator('#restore-target-probe-proof')).toBeFocused();
  }finally{await context.close();}
});

test('both recovery links restore their native root disclosure and exact opener after Back',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const source='/learn/production/19#incident-restore-clock';
  await page.goto(source);
  const clock=page.locator('#incident-restore-clock').locator('..');
  await expect(page.getByRole('searchbox',{name:'ابحث في أمثلة قراءة الأعطال'})).toBeVisible();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  if(await clock.getAttribute('open')===null)await clock.locator(':scope > summary').press('Enter');
  const clockCalc=clock.getByText('اعرض الحساب وحدود الدليل',{exact:true}).locator('..');
  await clockCalc.locator(':scope > summary').press('Enter');
  const clockRef=clock.getByRole('link',{name:'جرّب مثال هوية اتصال الاستعادة (الموضوع 55)',exact:true});
  await clockRef.press('Enter');
  await expect(page).toHaveURL('/learn/project-operations-runbook#restore-target-probe-proof');
  await page.goBack();
  await expect(page).toHaveURL(source);
  await expect(clockRef).toBeFocused();
  await expect(clock).toHaveAttribute('open','');
  await expect(clockCalc).toHaveAttribute('open','');
  const write=page.locator('#incident-restore-new-write').locator('..');
  if(await write.getAttribute('open')===null)await write.locator(':scope > summary').press('Enter');
  const writeRef=write.getByRole('link',{name:'جرّب مختبر تاريخ المعرّفات (الموضوع 55)',exact:true});
  await writeRef.press('Enter');
  await expect(page).toHaveURL('/learn/project-operations-runbook#restore-id-history-proof');
  await page.goBack();
  await expect(page).toHaveURL(source);
  await expect(writeRef).toBeFocused();
  await expect(write).toHaveAttribute('open','');
  await page.reload();
  await expect(write).not.toHaveAttribute('open','');
});

test('an explicit return from release gap to same incident URL starts fresh reading',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.locator('#incident-reference-status')).toContainText('الرجوع بزر المتصفح');
  await expect(region.getByRole('searchbox',{name:'ابحث في أمثلة قراءة الأعطال'})).toBeVisible();
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const coverage=region.locator('#incident-coverage-example').locator('..');
  if(await coverage.getAttribute('open')===null)await coverage.locator(':scope > summary').press('Enter');
  const pending=region.locator('#incident-pending-before-recovery').locator('..');
  await pending.locator(':scope > summary').press('Enter');
  await expect(pending).toHaveAttribute('open','');
  await coverage.getByRole('link',{name:'ارجع لمثال فجوة القياس في ملف التصدير',exact:true}).press('Enter');
  await expect(page).toHaveURL('/learn/production/18#release-report-missing-interval');
  await expect(page.locator('#release-reference-status')).toContainText('الرجوع بزر المتصفح');
  await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const release=page.locator('#release-report-missing-interval').locator('..');
  if(await release.getAttribute('open')===null)await release.locator(':scope > summary').press('Enter');
  await release.getByRole('link',{name:'راجع مثال نتائج الحادث الناقصة',exact:true}).press('Enter',{timeout:7000});
  await expect(page).toHaveURL(route);
  await expect(region.locator('#incident-reference-status')).toContainText('الرجوع بزر المتصفح');
  await expect(pending).not.toHaveAttribute('open','');
  await expect(region.locator('#incident-coverage-example')).toBeFocused();
});
