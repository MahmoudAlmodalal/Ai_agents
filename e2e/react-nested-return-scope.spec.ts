import {expect,test} from '@playwright/test';

for(const entryKeysAvailable of [true,false]){
  test('fresh React lesson starts with unrun nested comparison after real Back; entry keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:820});
    const origin='/learn/react-components-state',target='/learn/typescript-types#ts-readonly-snapshot-proof';
    await page.goto(origin);
    const panel=page.getByRole('region',{name:'جرّب أثر النسخ السطحي على اللقطة السابقة',exact:true});
    const run=panel.getByRole('button',{name:'شغّل المقارنتين من نفس البداية'});
    const link=panel.getByRole('link',{name:'شوف الفرق بين readonly واللقطة المستقلة',exact:true});
    const shallow=panel.getByTestId('react-nested-shallow'),isolated=panel.getByTestId('react-nested-isolated');
    await expect(run).toBeEnabled();
    await run.press('Enter');
    await expect(shallow.locator('dd')).toHaveText(['second','updated','updated','2','نعم','نعم','لا']);
    await expect(isolated.locator('dd')).toHaveText(['second','second','updated','2','نعم','لا','نعم']);
    await page.evaluate(()=>Object.defineProperty(window,'__nestedStateNavigationFixture',{value:true}));
    await link.press('Enter');
    await expect(page).toHaveURL(target);
    await page.goBack();
    await expect(page).toHaveURL(origin);
    await expect(link).toBeFocused();
    await expect(shallow.locator('dd')).toHaveText(['second','updated','updated','2','نعم','نعم','لا']);
    await expect(isolated.locator('dd')).toHaveText(['second','second','updated','2','نعم','لا','نعم']);
    await link.press('Enter');
    await expect(page).toHaveURL(target);
    const next=page.getByRole('navigation',{name:'التنقل بين المواضيع'}).getByRole('link',{name:/الموضوع التالي/});
    await expect(next).toHaveAttribute('href',origin);
    await next.press('Enter');
    await expect(page).toHaveURL(origin);
    expect(await page.evaluate(()=>Boolean((window as Window & {__nestedStateNavigationFixture?:boolean}).__nestedStateNavigationFixture))).toBe(true);
    await expect(run).toBeEnabled();
    await expect(panel.getByRole('status')).toContainText('لم تشغّل المقارنة بعد');
    await expect(shallow).toHaveCount(0);
    await expect(isolated).toHaveCount(0);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
