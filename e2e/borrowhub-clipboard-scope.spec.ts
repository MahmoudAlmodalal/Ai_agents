import {expect,test} from '@playwright/test';
import {ACCEPTANCE_SCENARIOS,borrowHubCaseId} from '../src/app/borrowhub/scenarioLab';
import {scenarioAcceptanceDraft} from '../src/app/borrowhub/scenarioDraft';
import {flow,reviewPrompt} from '../src/app/borrowhub/caseStudy';

test('BorrowHub serializes acceptance draft, public case link and original source clipboard writes',async({page})=>{
  await page.addInitScript(()=>{
    const calls:string[]=[], completed:string[]=[], pending:(()=>void)[]=[];
    let immediate=false;
    Reflect.set(window,'copyCalls',calls);
    Reflect.set(window,'copyCompleted',completed);
    Reflect.set(window,'settleCopy',()=>pending.shift()?.());
    Reflect.set(window,'nextCopyImmediate',()=>{immediate=true;});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
      writeText:(value:string)=>{
        calls.push(value);
        if(immediate){immediate=false;completed.push(value);return Promise.resolve();}
        return new Promise<void>(resolve=>pending.push(()=>{completed.push(value);resolve();}));
      },
    }});
  });
  const settle=()=>page.evaluate(()=>Reflect.get(window,'settleCopy')());
  const calls=()=>page.evaluate(()=>Reflect.get(window,'copyCalls'));
  await page.setViewportSize({width:320,height:800});
  await page.goto('/borrowhub?private=fixture#borrowhub-scenario-lab');
  const scenario=ACCEPTANCE_SCENARIOS[2];
  const card=page.locator('#'+borrowHubCaseId(scenario.id)).locator('..');
  const other=page.locator('#'+borrowHubCaseId(ACCEPTANCE_SCENARIOS[0].id)).locator('..');
  const diagram=page.getByRole('region',{name:'مسار الطالب الأساسي'});
  const review=page.getByRole('region',{name:'برومبت مراجعة الحالة'});
  const diagramButton=diagram.getByRole('button',{name:'نسخ كود مسار الطالب',exact:true});
  const reviewButton=review.getByRole('button',{name:'نسخ برومبت مراجعة BorrowHub',exact:true});
  const link=card.getByRole('button',{name:'نسخ رابط الحالة',exact:true});
  const otherLink=other.getByRole('button',{name:'نسخ رابط الحالة',exact:true});
  const draft=card.getByRole('button',{name:'نسخ المسودة: '+scenario.title,exact:true});
  const url=new URL(page.url()).origin+'/borrowhub#'+borrowHubCaseId(scenario.id);
  const text=scenarioAcceptanceDraft(scenario);
  async function prepareDraft(){
    await card.getByRole('radio',{name:scenario.choices.find(x=>x.id===scenario.expected)!.label,exact:true}).check();
    await card.getByRole('button',{name:'راجع اختياري'}).press('Enter');
    await card.getByText('افتح مسودة اختبار القبول',{exact:true}).press('Enter');
    await expect(draft).toBeEnabled();
  }
  await prepareDraft();
  await draft.press('Enter');
  await expect.poll(calls).toEqual([text]);
  // Another copy control cannot start, even though the first will be unmounted.
  await link.press('Enter');
  expect(await calls()).toEqual([text]);
  await expect(link).toHaveAttribute('aria-disabled','true');
  await expect(link).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  await card.getByRole('button',{name:/^امسح اختياري/}).press('Enter');
  await expect(draft).toHaveCount(0);
  await diagramButton.press('Enter');
  await otherLink.press('Enter');
  expect(await calls()).toEqual([text]);
  await expect(diagramButton).toHaveAccessibleDescription(/في عملية نسخ أخرى جارية/);
  await settle();
  await expect(link).toBeEnabled();
  await link.press('Enter');
  await expect.poll(calls).toEqual([text,url]);
  await reviewButton.press('Enter');
  expect(await calls()).toEqual([text,url]);
  await settle();
  await expect(card.getByText('تم نسخ رابط الحالة.',{exact:true})).toBeVisible();
  await diagramButton.press('Enter');
  await expect.poll(calls).toEqual([text,url,flow]);
  await expect(card.getByText('تم نسخ رابط الحالة.',{exact:true})).toHaveCount(0);
  await link.press('Enter');
  expect(await calls()).toEqual([text,url,flow]);
  await settle();
  await expect(diagram.getByText('تم النسخ إلى الحافظة.',{exact:true})).toBeVisible();
  // Immediate settlement must also supersede affirmative feedback from a different source.
  await prepareDraft();
  await page.evaluate(()=>Reflect.get(window,'nextCopyImmediate')());
  await draft.press('Enter');
  await expect(card.getByText('تم نسخ المسودة.',{exact:true})).toBeVisible();
  await expect(diagram.getByText('تم النسخ إلى الحافظة.',{exact:true})).toHaveCount(0);
  await page.evaluate(()=>Reflect.get(window,'nextCopyImmediate')());
  await reviewButton.press('Enter');
  await expect(review.getByText('تم النسخ إلى الحافظة.',{exact:true})).toBeVisible();
  await expect(card.getByText('تم نسخ المسودة.',{exact:true})).toHaveCount(0);
  expect(await calls()).toEqual([text,url,flow,text,reviewPrompt]);
  expect(await page.evaluate(()=>Reflect.get(window,'copyCompleted'))).toEqual([text,url,flow,text,reviewPrompt]);
  await expect(card.getByRole('textbox',{name:'نص مسودة اختبار القبول'})).toHaveValue(text);
  await expect(page).toHaveURL('/borrowhub?private=fixture#borrowhub-scenario-lab');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
