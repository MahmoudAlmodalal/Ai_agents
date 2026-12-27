import {expect,test} from '@playwright/test';

const firstCommand='node -v && npm -v';
const secondCommand='npx create-next-app@latest my-project --ts --tailwind --eslint --app --src-dir --use-npm';

test('a pending clipboard write guards other tool commands even if filtering removes its card',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(()=>{
    const attempts:{text:string,finish:(success:boolean)=>void}[]=[];
    let clipboard='';
    Object.assign(window,{toolClipboardAttempts:attempts,toolClipboardValue:()=>clipboard});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText:(text:string)=>new Promise<void>((resolve,reject)=>{
        attempts.push({text,finish:success=>{
          if(success){clipboard=text;resolve();}
          else reject(new Error('synthetic clipboard denial'));
        }});
      }),
    }});
  });
  type State={toolClipboardAttempts:{text:string,finish:(success:boolean)=>void}[],toolClipboardValue:()=>string};
  const attempts=()=>page.evaluate(()=>(window as unknown as State).toolClipboardAttempts.map(a=>a.text));
  const value=()=>page.evaluate(()=>(window as unknown as State).toolClipboardValue());
  const finish=(index:number,success:boolean)=>page.evaluate(({index,success})=>(window as unknown as State).toolClipboardAttempts[index].finish(success),{index,success});
  await page.goto('/tools');
  const field=page.getByRole('searchbox',{name:'ابحث في الأدوات ودليل الوكلاء'});
  const guide=page.getByRole('region',{name:'دليل أدوات المسار'});
  const node=guide.getByRole('button',{name:'نسخ الأمر: Node.js + npm',exact:true});
  const next=guide.getByRole('button',{name:'نسخ الأمر: Next.js',exact:true});
  const nextCard=guide.getByRole('article').filter({has:page.getByRole('heading',{name:'Next.js',exact:true})});
  await expect(node).toBeEnabled();await expect(next).toBeEnabled();
  await node.press('Enter');
  await expect.poll(attempts).toEqual([firstCommand]);
  await expect(node).toHaveAttribute('aria-disabled','true');
  await expect(next).toHaveAttribute('aria-disabled','true');
  await expect(next).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await next.press('Enter');
  await expect(next).toBeFocused();
  expect(await attempts()).toEqual([firstCommand]);
  await field.fill('no matching synthetic tool');
  await expect(node).toHaveCount(0);await expect(next).toHaveCount(0);
  await field.fill('create-next-app@latest my-project');
  await expect(node).toHaveCount(0);
  await expect(next).toHaveCount(1);
  await expect(next).toHaveAttribute('aria-disabled','true');
  await next.press('Enter');
  expect(await attempts()).toEqual([firstCommand]);
  await finish(0,true);
  await expect(next).not.toHaveAttribute('aria-disabled','true');
  expect(await value()).toBe(firstCommand);
  expect(await attempts()).toEqual([firstCommand]);
  await expect(next).toBeFocused();
  await next.press('Enter');
  await expect.poll(attempts).toEqual([firstCommand,secondCommand]);
  await expect(nextCard.getByRole('status')).toContainText('بانتظار استجابة الحافظة');
  await finish(1,false);
  const manual=nextCard.getByRole('textbox',{name:'نص الأمر للنسخ اليدوي : Next.js'});
  await expect(manual).toHaveValue(secondCommand);
  expect(await value()).toBe(firstCommand);
  await next.press('Enter');await expect.poll(attempts).toEqual([firstCommand,secondCommand,secondCommand]);
  await nextCard.getByRole('button',{name:'تحديد نص الأمر : Next.js',exact:true}).press('Enter');
  await expect(manual).toBeFocused();
  await finish(2,true);
  await expect(nextCard.getByRole('status')).toContainText('تم نسخ الأمر');
  await expect(manual).toBeFocused();
  expect(await value()).toBe(secondCommand);
  await manual.press('Escape');
  await expect(next).toBeFocused();
  await expect(manual).toHaveCount(0);
  await field.fill('');
  await expect(node).toBeEnabled();
  await expect(node).not.toHaveAttribute('aria-disabled','true');
  expect(await attempts()).toEqual([firstCommand,secondCommand,secondCommand]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
