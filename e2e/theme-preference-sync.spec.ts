import {expect,test} from '@playwright/test';

test('theme choice is reflected in the same browser across home and reader tabs without reload',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,colorScheme:'light',viewport:{width:320,height:800}});
  try{
    const home=await context.newPage(),reader=await context.newPage();
    await home.goto('/');
    await reader.goto('/learn/project-idea-mvp');
    const homeToggle=home.getByRole('button',{name:'تبديل النمط',exact:true});
    const headerToggle=(page:typeof home,dark:boolean)=>page.getByRole('button',{name:dark?'التحويل إلى النمط النهاري':'التحويل إلى النمط الليلي',exact:true});
    await expect(home.locator('html')).toHaveAttribute('data-theme','light');
    await expect(reader.locator('html')).toHaveAttribute('data-theme','light');
    await homeToggle.press('Enter');
    await expect(home.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(reader.locator('html')).toHaveAttribute('data-theme','dark');
    await expect(headerToggle(reader,true)).toBeVisible();
    await expect(headerToggle(home,true)).toBeVisible();
    await expect(homeToggle).toHaveAttribute('aria-pressed','true');
    const readerScroll=await reader.evaluate(()=>window.scrollY);
    await headerToggle(reader,true).press('Enter');
    await expect(reader.locator('html')).toHaveAttribute('data-theme','light');
    await expect(home.locator('html')).toHaveAttribute('data-theme','light');
    await expect(homeToggle).toHaveAttribute('aria-pressed','false');
    await expect(headerToggle(reader,false)).toBeFocused();
    expect(await reader.evaluate(()=>localStorage.getItem('theme'))).toBe('light');
    expect(await reader.evaluate(()=>window.scrollY)).toBe(readerScroll);
    expect(await home.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('unselected theme follows system changes; explicit preference stays and removing it resumes the system',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,colorScheme:'light',viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),other=await context.newPage();
    await page.goto('/learn/project-idea-mvp');
    await other.goto('/about');
    const stored=()=>page.evaluate(()=>localStorage.getItem('theme'));
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    expect(await stored()).toBeNull();
    await page.emulateMedia({colorScheme:'dark'});
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    expect(await stored()).toBeNull();
    await page.getByRole('button',{name:'التحويل إلى النمط النهاري',exact:true}).press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    expect(await stored()).toBe('light');
    await page.emulateMedia({colorScheme:'light'});
    await page.emulateMedia({colorScheme:'dark'});
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    // A second browser tab removes only the preference key; no learner data.
    await other.evaluate(()=>localStorage.removeItem('theme'));
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    expect(await stored()).toBeNull();
    await page.emulateMedia({colorScheme:'light'});
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  }finally{await context.close();}
});

test('invalid theme value is not silently rewritten and falls back to the system',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,colorScheme:'dark',viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.addInitScript(()=>localStorage.setItem('theme','unknown-theme-fixture'));
    await page.goto('/about');
    await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
    expect(await page.evaluate(()=>localStorage.getItem('theme'))).toBe('unknown-theme-fixture');
    await page.emulateMedia({colorScheme:'light'});
    await expect(page.locator('html')).toHaveAttribute('data-theme','light');
    expect(await page.evaluate(()=>localStorage.getItem('theme'))).toBe('unknown-theme-fixture');
  }finally{await context.close();}
});

for(const failure of ['read','write'] as const){
  test('theme remains usable in-session when local theme '+failure+' fails, without automatic writes on system changes',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,colorScheme:'light',viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.addInitScript(({failure})=>{
        const read=Storage.prototype.getItem,write=Storage.prototype.setItem;
        write.call(localStorage,'theme','light');
        Reflect.set(window,'readThemeFixture',()=>read.call(localStorage,'theme'));
        Reflect.set(window,'themeWriteAttempts',0);
        Storage.prototype.getItem=function(key){
          if(failure==='read'&&key==='theme')throw new Error('Synthetic theme read denied');
          return read.call(this,key);
        };
        Storage.prototype.setItem=function(key,value){
          if(key==='theme'){
            Reflect.set(window,'themeWriteAttempts',Reflect.get(window,'themeWriteAttempts')+1);
            throw new Error('Synthetic theme write denied');
          }
          return write.call(this,key,value);
        };
      },{failure});
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      const home=page.getByRole('button',{name:'تبديل النمط',exact:true});
      await home.press('Enter');
      await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
      await expect(home).toHaveAttribute('aria-pressed','true');
      await expect(page.getByRole('button',{name:'التحويل إلى النمط النهاري',exact:true})).toBeVisible();
      await page.emulateMedia({colorScheme:'dark'});
      await page.emulateMedia({colorScheme:'light'});
      await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
      expect(await page.evaluate(()=>Reflect.get(window,'readThemeFixture')())).toBe('light');
      expect(await page.evaluate(()=>Reflect.get(window,'themeWriteAttempts'))).toBe(1);
      await page.getByRole('button',{name:'التحويل إلى النمط النهاري',exact:true}).press('Enter');
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      await expect(home).toHaveAttribute('aria-pressed','false');
      expect(await page.evaluate(()=>Reflect.get(window,'themeWriteAttempts'))).toBe(2);
    }finally{await context.close();}
  });
}
