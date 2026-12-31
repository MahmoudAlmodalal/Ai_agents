import {expect,test} from '@playwright/test';

const variants=[
  {lesson:15,index:'qa-evidence-example-index',search:'بحث أمثلة أدلة الاختبار',foreign:16},
  {lesson:16,index:'draft-case-index',search:'بحث أمثلة مراجعة اقتراح الذكاء',foreign:18},
  {lesson:18,index:'release-case-index',search:'بحث أمثلة قرار الإصدار',foreign:19},
  {lesson:19,index:'incident-case-index',search:'بحث أمثلة قراءة الأعطال',foreign:15},
] as const;
const label='راجع فهارس أمثلة المحاضرات الأخرى عند الاتصال';

for(const variant of variants){
  test('production no-match recovery keeps exact source and query for lecture '+variant.lesson,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    const origin='/learn/production/'+variant.lesson+'#'+variant.index;
    const phrase='private-fixture-'+variant.lesson+'-xyz';
    await page.goto(origin);
    const search=page.getByRole('search',{name:variant.search,exact:true});
    const field=search.getByRole('searchbox'),recovery=search.getByRole('link',{name:label,exact:true});
    await field.fill(phrase);
    await expect(search.locator('[data-production-case-result]')).toHaveCount(0);
    await expect(recovery).toHaveAttribute('href','/learn/production#lectures');
    await expect(recovery).toHaveAccessibleDescription(/مش بحث في كل الحالات أو نتيجة مؤكدة/);
    expect((await recovery.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await field.press('Enter');
    await expect(recovery).toBeFocused();
    await expect(page).toHaveURL(origin);
    // Holding Enter after focusing must not activate the new link.
    const heldPrevented=await recovery.evaluate(node=>!node.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true})));
    expect(heldPrevented).toBe(true);
    await expect(page).toHaveURL(origin);
    await recovery.press('Enter');
    await expect(page).toHaveURL('/learn/production#lectures');
    await expect(page.locator('#lectures')).toBeInViewport();
    const index=page.locator('#lectures');
    const destination=index.getByRole('link',{name:'أمثلة المحاضرة '+variant.foreign,exact:true});
    await expect(destination).toHaveAttribute('href',/^\/learn\/production\//);
    await expect(page.locator('body')).not.toContainText(phrase);
    await page.goBack();
    await expect(page).toHaveURL(origin);
    await expect(field).toHaveValue(phrase);
    await expect(recovery).toBeFocused();
    await recovery.press('Escape');
    await expect(field).toBeFocused();
    expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}))).not.toContain(phrase);
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await field.press('Escape');
    await expect(field).toHaveValue('');
    await expect(recovery).toHaveCount(0);
    await page.reload();
    await expect(field).toHaveValue('');
  });
}

test('a disconnected production no-match does not navigate or lose the local phrase',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const origin='/learn/production/15#qa-evidence-example-index';
  await page.goto(origin);
  const search=page.getByRole('search',{name:variants[0].search,exact:true});
  const field=search.getByRole('searchbox'),recovery=search.getByRole('link',{name:label,exact:true});
  await field.fill('private-offline-case');
  await expect(recovery).toHaveAttribute('href','/learn/production#lectures');
  // The offline signal may arrive after a native click. Block immediately using
  // navigator.onLine; the actual network is disconnected as well.
  await context.setOffline(true);
  await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const prevented=await recovery.evaluate(node=>!node.dispatchEvent(new MouseEvent('auxclick',{bubbles:true,cancelable:true,button:1})));
  expect(prevented).toBe(true);
  await expect(recovery).toHaveAttribute('aria-disabled','true');
  await expect(recovery).not.toHaveAttribute('href',/.+/);
  await field.press('Enter');
  await expect(recovery).toBeFocused();
  await recovery.press('Enter');
  await expect(page).toHaveURL(origin);
  await expect(field).toHaveValue('private-offline-case');
  await expect(search).toContainText('المتصفح بدون اتصال');
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(recovery).toHaveAttribute('href','/learn/production#lectures');
  await expect(recovery).toBeFocused();
  await recovery.press('Enter');
  await expect(page).toHaveURL('/learn/production#lectures');
  await page.goBack();
  await expect(field).toHaveValue('private-offline-case');
  await expect(recovery).toBeFocused();
});

for(const entryKeysAvailable of [true,false]){
  for(const variant of variants){
    test('fresh lecture card does not restore obsolete case phrase: '+variant.lesson+' keys '+entryKeysAvailable,async({page})=>{
      if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
      await page.setViewportSize({width:320,height:800});
      const origin='/learn/production/'+variant.lesson;
      const phrase='Private_Fixture_'+variant.lesson+'_XYZ';
      await page.goto(origin);
      const search=page.getByRole('search',{name:variant.search,exact:true});
      const field=search.getByRole('searchbox');
      await field.fill(phrase);
      await field.press('Enter');
      const recovery=search.getByRole('link',{name:label,exact:true});
      await expect(recovery).toBeFocused();
      await page.evaluate(()=>Object.defineProperty(window,'__caseNavigationFixture',{value:true}));
      await recovery.press('Enter');
      await expect(page).toHaveURL('/learn/production#lectures');
      await page.goBack();
      await expect(page).toHaveURL(origin);
      await expect(field).toHaveValue(phrase);
      await expect(recovery).toBeFocused();
      await recovery.press('Enter');
      await expect(page).toHaveURL('/learn/production#lectures');
      await page.locator('#production-lecture-'+variant.lesson).press('Enter');
      await expect(page).toHaveURL(origin);
      expect(await page.evaluate(()=>Boolean((window as Window & {__caseNavigationFixture?:boolean}).__caseNavigationFixture))).toBe(true);
      await expect(field).toHaveValue('');
      await expect(recovery).toHaveCount(0);
      await expect(search.locator('[data-production-case-result]')).toHaveCount(0);
      expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(phrase);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    });
  }
}
