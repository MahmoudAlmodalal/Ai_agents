import {expect,test} from '@playwright/test';

for(const item of [
  {path:'/learn/production/14#integration-review-worksheet',label:'شوف مثال قراءة القيمة بدون تأكيد المحاولة',target:'save-value-without-request',ready:'integration-review-worksheet'},
  {path:'/learn/production/16#ai-evaluation-worksheet',label:'جرّب فحص القاعدة في الذاكرة',target:'no-model-routing-proof',ready:'ai-evaluation-worksheet'},
  {path:'/learn/production/16#ai-evaluation-worksheet',label:'جرّب فحص تكرار الحدث',target:'no-model-routing-redelivery',ready:'ai-evaluation-worksheet'},
  {path:'/learn/production/16#ai-evaluation-worksheet',label:'جرّب تدقيق مجموعات الضبط والتقييم',target:'ai-evaluation-source-audit',ready:'ai-evaluation-worksheet'},
  {path:'/learn/production/19#incident-runbook-worksheet',label:'راجع فحص إنشاء سجل جديد بعد الاستعادة',target:'incident-restore-new-write',ready:'incident-runbook-worksheet'},
  {path:'/learn/production/15#qa-evidence-example-index',label:'فشل ثم نجاح عند الإعادة',target:'qa-proof-retry',ready:'qa-evidence-worksheet',practiceReady:true},
  {path:'/learn/production/19#incident-case-index',label:'صفر أخطاء أو لا بيانات',target:'incident-example-no-errors',ready:'incident-runbook-worksheet'},
  {path:'/learn/production/19#incident-case-index',label:'نتائج ناقصة',target:'incident-coverage-example',ready:'incident-runbook-worksheet'},
  {path:'/learn/production/19#incident-case-index',label:'الطلبات العالقة',target:'incident-pending-before-recovery',ready:'incident-runbook-worksheet'},
  {path:'/learn/production/14#save-preview-title',label:'افتح قالب الحفظ الفارغ بعد المحاكاة',target:'integration-review-worksheet',ready:'integration-review-worksheet'},
  {path:'/learn/production/15#test-level-title',label:'افتح قالب توثيق الاختبار بعد التمرين',target:'qa-evidence-worksheet',ready:'qa-evidence-worksheet'},
  {path:'/learn/production/19#incident-example-before-request',label:'افتح قالب توثيق التعطّل قبل الإرسال',target:'incident-runbook-worksheet',ready:'incident-runbook-worksheet'},
  {path:'/learn/production/20#demo-planned-not-shown',label:'افتح قالب توثيق ما لم يُعرض',target:'demo-case-study-worksheet',ready:'demo-case-study-worksheet'},
  {path:'/learn/production/17#clean-start-calendar-zone',label:'افتح قالب توثيق يوم العرض',target:'clean-start-worksheet',ready:'clean-start-worksheet'},
  {path:'/learn/production/20#demo-first-case-study',label:'ارجع لمثال ما لم يُعرض',target:'demo-planned-not-shown',ready:'demo-case-study-worksheet'},
]){
  test('hydrated '+item.target+' opens before native navigation and preserves explicit closing',async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto(item.path);
    const ready=page.locator('#'+item.ready).locator('..').locator('button').filter({hasText:'نسخ القالب'});
    await expect(ready).toBeEnabled();
    if(item.practiceReady) await expect(page.getByRole('button',{name:'وضع القراءة بدون تصحيح',exact:true})).toBeVisible();
    const summary=page.locator('#'+item.target),panel=summary.locator('..');
    await expect(panel).not.toHaveAttribute('open','');
    await page.evaluate(id=>{
      delete document.documentElement.dataset.revealedAtNativeClick;
      window.addEventListener('click',()=>{
        const target=document.getElementById(id)?.closest('details');
        document.documentElement.dataset.revealedAtNativeClick=String(target?.open===true);
      },{once:true});
    },item.target);
    await page.getByRole('link',{name:item.label,exact:true}).press('Enter');
    await expect(page.locator('html')).toHaveAttribute('data-revealed-at-native-click','true',{timeout:3000});
    await expect(summary).toBeFocused();
    await expect(panel).toHaveAttribute('open','');
    await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
    await summary.press('Enter');
    await expect(panel).not.toHaveAttribute('open','');
    await expect(summary).toBeFocused();
    await summary.press('Enter');
    await expect(panel).toHaveAttribute('open','');
    await expect(summary).toBeFocused();
  });
}
