import { expect, test, type Locator } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/react-components-state';
const title = 'جرّب توصل ردود البحث بترتيب مختلف';

test('delivering a stale success does not replace the narrower search', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto(route);
  const link = page.getByRole('link', { name: 'جرّب ترتيب الردود بنفسك' });
  await link.press('Enter');
  await expect(page).toHaveURL(/#react-search-practice$/);
  await expect(page.getByRole('heading', { name: title })).toBeFocused();

  const activity = page.getByRole('region', { name: title });
  const start = activity.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true });
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await activity.getByRole('button', { name: 'ابدأ بحث «كاميرا»', exact: true }).press('Enter');
  await activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true }).press('Enter');
  const late = activity.getByRole('button', { name: 'وصّل النجاح للطلب 1', exact: true });
  await late.press('Enter');
  await expect(late).toBeFocused();
  await expect(late).toHaveAttribute('aria-disabled', 'true');
  await expect(activity.locator('#search-practice-reply-2')).toContainText('ترتيب الوصول: 1');
  await expect(activity.locator('#search-practice-reply-1')).toContainText('ترتيب الوصول: 2');

  const guarded = activity.getByRole('group', { name: 'مع فحص رقم الطلب' });
  const unguarded = activity.getByRole('group', { name: 'بدون فحص رقم الطلب' });
  await expect(activity.getByRole('status')).toContainText('تجاهلته');
  await expect(guarded).toContainText('نتائج «كاميرا»');
  await expect(guarded.getByText('كامكودر للتصوير')).toHaveCount(0);
  await expect(unguarded).toContainText('نتائج «كام»');
  await expect(unguarded.getByText('كامكودر للتصوير')).toBeVisible();
  await start.press('Enter');
  const deliveredOld = late.locator('xpath=ancestor::li[1]');
  const deliveredNew = activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true }).locator('xpath=ancestor::li[1]');
  await expect(deliveredOld).toContainText('عند وصوله: تجاهلته الواجهة');
  await expect(deliveredNew).toContainText('هذا الطلب لم يعد نشطًا');
  await expect(deliveredNew).toContainText('عند وصوله: حدّث النتائج');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('an old failure cannot hide newer loading; clearing prevents late repopulation', async ({ page }) => {
  await page.goto(route + '#react-search-practice');
  const activity = page.getByRole('region', { name: title });
  await activity.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true }).click();
  await activity.getByRole('button', { name: 'ابدأ بحث «كاميرا»', exact: true }).click();
  await activity.getByRole('button', { name: 'وصّل الخطأ للطلب 1', exact: true }).click();

  const guarded = activity.getByRole('group', { name: 'مع فحص رقم الطلب' });
  const unguarded = activity.getByRole('group', { name: 'بدون فحص رقم الطلب' });
  await expect(guarded).toContainText('بانتظار رد «كاميرا»');
  const old = activity.getByRole('button', { name: 'وصّل الخطأ للطلب 1', exact: true }).locator('xpath=ancestor::li[1]');
  const active = activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true }).locator('xpath=ancestor::li[1]');
  await expect(old).toContainText('هذا الطلب لم يعد نشطًا');
  await expect(active).toContainText('الطلب الحالي');
  await expect(active).toContainText('بانتظار ردّ');
  await expect(unguarded).toContainText('تعذّر تحميل نتائج «كام»');

  await activity.getByRole('button', { name: 'امسح البحث' }).click();
  await expect(active).toContainText('هذا الطلب لم يعد نشطًا');
  await activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true }).click();
  await expect(guarded).toContainText('لا يوجد بحث نشط');
  await expect(unguarded).toContainText('نتائج «كاميرا»');

  const reset = activity.getByRole('button', { name: 'ابدأ التجربة من جديد' });
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(activity.getByRole('status')).toContainText('لسّه ما أرسلت أي طلب');
  await expect(activity.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true })).toHaveCount(0);
});

for (const javaScriptEnabled of [true, false]) {
  test(`written reply ordering works by keyboard before scripts and keeps its state (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 820 } });
    try {
      const page = await context.newPage();
      let release = () => {};
      const scripts = new Promise<void>(resolve => { release = resolve; });
      if (javaScriptEnabled) await page.route('**/_next/static/**/*.js', async route => {
        await scripts;
        await route.continue();
      });
      const practice = page.getByRole('region', { name: title });
      const cue = practice.getByText('اقرأ ترتيب الردود بدون تشغيل المحاكاة', { exact: true });
      const details = cue.locator('..');
      try {
        await page.goto(route + '#react-search-practice', { waitUntil: 'commit' });
        await expect(practice.getByText(/المثال المكتوب متاح الآن/)).toBeVisible();
        await expect(practice.getByRole('button')).toHaveCount(0);
        expect((await cue.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await cue.press('Enter');
        await expect(details).toContainText('خليه بحالة التحميل');
        await expect(details).toContainText('وصول خطأ لطلب قديم ما يعني إن البحث الحالي فشل');
        await expect(details).toContainText('فراغ القائمة نتيجة ناجحة لهذا الطلب، مش خطأ');
        await expect(details).toContainText('إعادة إرسال النص نفسه تُنشئ رقم طلب جديدًا');
        await expect(cue).toBeFocused();
        await expect(details.getByRole('listitem')).toHaveCount(4);
        await expect(details.getByRole('listitem').nth(2)).toContainText('وصل الطلب ٢ أولًا');
        await expect(details).toContainText('الواجهة تتجاهل ردّ ١');
        await expect(details).toContainText('ما في طلب شبكة أو نتيجة محفوظة');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      } finally {
        release();
      }
      if (javaScriptEnabled) {
        await expect(practice.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true })).toBeEnabled();
        await expect(details).toHaveAttribute('open', '');
        await expect(cue).toBeFocused();
        await expect(practice.getByRole('status')).toHaveText('لسّه ما أرسلت أي طلب.');
      }
    } finally {
      await context.close();
    }
  });
}

test('keyboard delivery records the different outcomes after the comparisons have moved on', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto(route + '#react-search-practice');
  const practice = page.getByRole('region', { name: title });
  await practice.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true }).press('Enter');
  await practice.getByRole('button', { name: 'ابدأ بحث «كاميرا»', exact: true }).press('Enter');
  const history = practice.getByRole('list', { name: 'ردود الطلبات' });
  const error = history.getByRole('button', { name: 'وصّل الخطأ للطلب 1', exact: true });
  const otherAction = history.getByRole('button', { name: 'وصّل النجاح للطلب 1', exact: true });
  const success = history.getByRole('button', { name: 'وصّل النجاح للطلب 2', exact: true });
  await expect(error).toHaveAccessibleDescription('بانتظار ردّ');
  await error.press('Enter');
  await expect(error).toBeFocused();
  await expect(practice.getByRole('status')).toContainText('وصل ردّ خطأ للطلب 1');
  await expect(otherAction).toBeDisabled();
  await otherAction.press('Enter');
  await expect(otherAction).toHaveAccessibleDescription('وصل ردّ خطأ · ترتيب الوصول: 1');
  await success.press('Enter');
  await expect(practice.getByRole('status')).toContainText('وصل ردّ نجاح للطلب 2');
  await expect(success).toHaveAccessibleDescription('وصل ردّ نجاح · ترتيب الوصول: 2');
  await practice.getByRole('button', { name: 'امسح البحث' }).press('Enter');
  await expect(practice.getByRole('group', { name: 'مع فحص رقم الطلب' })).toContainText('لا يوجد بحث نشط');
  await expect(history.getByRole('listitem').first()).toContainText('وصل ردّ خطأ');
  await expect(history.getByRole('listitem').last()).toContainText('وصل ردّ نجاح');
  await practice.getByRole('button', { name: 'ابدأ التجربة من جديد' }).press('Enter');
  await expect(history).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the project handoff opens a blank evidence worksheet by keyboard without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 820 } });
  try {
    const page = await context.newPage();
    await page.goto(route + '#react-search-practice');
    const practice = page.getByRole('region', { name: title });
    await expect(practice.getByRole('heading', { name: 'انقل الفحص لمشروعك' })).toBeVisible();
    await expect(practice.getByText(/سجّل فحص مشروعك «لم يُنفّذ»/)).toBeVisible();
    const worksheet = practice.getByRole('link', { name: 'افتح ورقة توثيق الاختبار في المحاضرة ١٥' });
    expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await worksheet.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const summary = page.locator('#qa-evidence-worksheet');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const draft = summary.locator('..').locator('textarea');
    await expect(draft).toBeVisible();
    await expect(draft).not.toHaveValue(/كاميرا رقمية/);
  } finally {
    await context.close();
  }
});

test('the shortcut focuses the current request without delivering a reply or changing the URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#react-search-practice');
  const activity = page.getByRole('region', { name: title });
  const jump = activity.getByRole('button', { name: 'انتقل للطلب الحالي', exact: true });
  const startA = activity.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true });
  const startB = activity.getByRole('button', { name: 'ابدأ بحث «كاميرا»', exact: true });
  await expect(startA).toBeEnabled();
  await expect(jump).toHaveAttribute('aria-disabled', 'true');
  await startA.press('Enter');
  await startB.press('Enter');
  await startA.press('Enter');
  const current = activity.getByRole('listitem', { name: 'الطلب 3 · «كام»', exact: true });
  expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(jump).toHaveAccessibleDescription(/النص الحالي: «كام»/);
  await jump.press('Enter');
  await expect(current).toBeFocused();
  await expect(current).toBeInViewport();
  await expect(current).toContainText('بانتظار ردّ');
  await expect(activity.getByRole('status')).toContainText('أُرسل الطلب 3');
  await expect(page).toHaveURL(route + '#react-search-practice');
  await page.keyboard.press('Tab');
  await expect(current.getByRole('button', { name: 'وصّل النجاح للطلب 3' })).toBeFocused();

  await activity.getByRole('button', { name: 'امسح البحث', exact: true }).press('Enter');
  await expect(jump).toHaveAttribute('aria-disabled', 'true');
  await expect(jump).toHaveAccessibleDescription(/ما في طلب حالي/);
  await jump.press('Enter');
  await expect(jump).toBeFocused();
  await expect(current).toContainText('هذا الطلب لم يعد نشطًا');
  await expect(current).toContainText('بانتظار ردّ');
  await startB.press('Enter');
  await jump.press('Enter');
  await expect(activity.getByRole('listitem', { name: 'الطلب 5 · «كاميرا»', exact: true })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('identical old and current search terms still have different request identities', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const draft = '/learn/production/16#draft-case-stale';
  await page.goto(draft);
  const caseSummary = page.locator('#draft-case-stale');
  await expect(caseSummary).toBeFocused();
  await caseSummary.locator('..').getByRole('link', { name: 'جرّب رجوع عبارة البحث لمدخلها الأول' }).press('Enter');
  await expect(page).toHaveURL(route + '#react-search-practice');
  const activity = page.getByRole('region', { name: title });
  await expect(activity.getByRole('heading', { name: title, exact: true })).toBeFocused();
  const a = activity.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true });
  const b = activity.getByRole('button', { name: 'ابدأ بحث «كاميرا»', exact: true });
  await expect(a).toBeEnabled();
  await a.press('Enter');
  await b.press('Enter');
  await a.press('Enter');
  await activity.getByRole('button', { name: 'وصّل النجاح للطلب 3' }).press('Enter');
  await activity.getByRole('button', { name: 'وصّل الخطأ للطلب 1' }).press('Enter');
  await expect(activity.getByRole('group', { name: 'مع فحص رقم الطلب' })).toContainText('نتائج «كام»');
  await expect(activity.getByRole('group', { name: 'بدون فحص رقم الطلب' })).toContainText('تعذّر تحميل نتائج «كام»');
  await expect(activity.getByRole('status')).toContainText('للطلب 1');
  await expect(activity.getByRole('status')).toContainText('تجاهلته');
  await activity.getByRole('link', { name: 'قارنها مع مثال مسودة الذكاء في المحاضرة ١٦' }).press('Enter');
  await expect(page).toHaveURL(draft);
  await expect(caseSummary).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the matching-input examples and return links remain readable without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(route + '#react-search-practice');
    await expect(page.getByText(/النص في ١ و٣ نفسه، لكن الخطأ للطلب ١/)).toBeVisible();
    await page.getByRole('link', { name: 'قارنها مع مثال مسودة الذكاء في المحاضرة ١٦' }).press('Enter');
    const summary = page.locator('#draft-case-stale');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    await summary.locator('..').getByRole('link', { name: 'جرّب رجوع عبارة البحث لمدخلها الأول' }).press('Enter');
    await expect(page).toHaveURL(route + '#react-search-practice');
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeFocused();
    await expect(page.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true })).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('printing the reply simulation keeps written expectations and hides transient outcomes', async ({ page },testInfo) => {
  await page.setViewportSize({width:320,height:820});
  await page.goto(route+'#react-search-practice');
  const practice=page.getByRole('region',{name:title});
  const first=practice.getByRole('button',{name:'ابدأ بحث «كام»',exact:true});
  const second=practice.getByRole('button',{name:'ابدأ بحث «كاميرا»',exact:true});
  await first.press('Enter');
  await second.press('Enter');
  await practice.getByRole('button',{name:'وصّل النجاح للطلب 2',exact:true}).press('Enter');
  await practice.getByRole('button',{name:'وصّل الخطأ للطلب 1',exact:true}).press('Enter');
  const current=practice.locator('#search-practice-current-query');
  const guarded=practice.locator('#search-practice-guarded').locator('..');
  const notice=practice.getByRole('status');
  await expect(guarded).toContainText('نتائج «كاميرا»');
  await expect(notice).toContainText('وصل ردّ خطأ للطلب 1');
  const summary=practice.getByText('اقرأ ترتيب الردود بدون تشغيل المحاكاة',{exact:true});
  await expect(summary.locator('..')).not.toHaveAttribute('open','');
  await page.emulateMedia({media:'print'});
  await expect(current).toBeHidden({timeout:3000});
  await expect(guarded).toBeHidden();
  await expect(notice).toBeHidden();
  const print=practice.locator('[data-search-practice-print-scenario]');
  await expect(print).toBeVisible();
  await expect(print.getByText('هذه توقعات مكتوبة، لا نتائج تشغيل لطالب.')).toBeVisible();
  await expect(print.getByText(/وصل الطلب ٢ أولًا وعرض/)).toBeVisible();
  await expect(print.getByText(/وصول خطأ لطلب قديم/)).toBeVisible();
  await expect(print).toContainText('نجاح قديم بلا نتائج ما يمسح صفوف الطلب الحالي');
  await expect(summary).toBeHidden();
  const closedPath=testInfo.outputPath('closed.pdf');
  await page.pdf({path:closedPath,preferCSSPageSize:true});
  await page.emulateMedia({media:'screen'});
  await expect(current).toBeVisible();
  await expect(guarded).toContainText('نتائج «كاميرا»');
  await expect(notice).toContainText('وصل ردّ خطأ للطلب 1');
  await expect(print).toBeHidden();
  await summary.press('Enter');
  await expect(summary.locator('..')).toHaveAttribute('open','');
  await practice.getByRole('button',{name:'ابدأ التجربة من جديد'}).press('Enter');
  await expect(notice).toContainText('لسّه ما أرسلت أي طلب');
  await page.emulateMedia({media:'print'});
  await expect(print).toBeVisible();
  await expect(summary).toBeHidden();
  const openPath=testInfo.outputPath('open.pdf');
  await page.pdf({path:openPath,preferCSSPageSize:true});
  const {spawnSync}=await import('node:child_process');
  const a=spawnSync('pdftotext',['-layout',closedPath,'-'],{encoding:'utf8'});
  const b=spawnSync('pdftotext',['-layout',openPath,'-'],{encoding:'utf8'});
  expect(a.status,a.stderr).toBe(0);expect(b.status,b.stderr).toBe(0);
  expect(a.stdout).toBe(b.stdout);
  await page.emulateMedia({media:'screen'});
  await expect(summary.locator('..')).toHaveAttribute('open','');
  await expect(notice).toContainText('لسّه ما أرسلت أي طلب');
});

test('written print expectations are available without scripts or an opened disclosure',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route+'#react-search-practice');
    const practice=page.getByRole('region',{name:title});
    const print=practice.locator('[data-search-practice-print-scenario]');
    const summary=practice.getByText('اقرأ ترتيب الردود بدون تشغيل المحاكاة',{exact:true});
    await expect(summary).toBeVisible();
    await expect(print).toBeHidden();
    await page.emulateMedia({media:'print'});
    await expect(print).toBeVisible();
    await expect(print.getByRole('listitem')).toHaveCount(4);
    await expect(print.getByText('هذه توقعات مكتوبة، لا نتائج تشغيل لطالب.')).toBeVisible();
    await expect(summary).toBeHidden();
    await page.emulateMedia({media:'screen'});
    await expect(summary).toBeVisible();
    await expect(summary.locator('..')).not.toHaveAttribute('open','');
    await expect(print).toBeHidden();
  }finally{await context.close();}
});

test('fresh saved React lesson prints the written scenario without leaking temporary results offline',async({page,context})=>{
  await page.goto(route+'#react-search-practice');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#react-search-practice'))?.fromServiceWorker()).toBe(true);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('react-components-state')!.contentVersion));
  const practice=fresh.getByRole('region',{name:title});
  await practice.getByRole('button',{name:'ابدأ بحث «كام»',exact:true}).press('Enter');
  await practice.getByRole('button',{name:'وصّل النجاح للطلب 1',exact:true}).press('Enter');
  await expect(practice.getByRole('group',{name:'مع فحص رقم الطلب'})).toContainText('نتائج «كام»');
  await practice.getByRole('button',{name:'ابدأ بحث «كاميرا»',exact:true}).press('Enter');
  await practice.getByRole('button',{name:'وصّل نجاح بلا نتائج للطلب 2',exact:true}).press('Enter');
  await expect(practice.getByRole('group',{name:'مع فحص رقم الطلب'})).toContainText('لا توجد نتائج في هذه الاستجابة');
  await fresh.emulateMedia({media:'print'});
  await expect(practice.locator('#search-practice-guarded')).toBeHidden();
  await expect(practice.locator('[data-search-practice-print-scenario]')).toBeVisible();
  await expect(practice.locator('[data-search-practice-print-scenario]')).toContainText('نجاح قديم بلا نتائج ما يمسح صفوف الطلب الحالي');
  await fresh.emulateMedia({media:'screen'});
  await expect(practice.getByRole('group',{name:'مع فحص رقم الطلب'})).toContainText('لا توجد نتائج في هذه الاستجابة');
});

test('empty success is a distinct response that the latest request alone owns',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#react-search-practice');
  const practice=page.getByRole('region',{name:title});
  const a=practice.getByRole('button',{name:'ابدأ بحث «كام»',exact:true});
  const b=practice.getByRole('button',{name:'ابدأ بحث «كاميرا»',exact:true});
  const reset=practice.getByRole('button',{name:'ابدأ التجربة من جديد',exact:true});
  const guarded=practice.getByRole('group',{name:'مع فحص رقم الطلب'});
  const unguarded=practice.getByRole('group',{name:'بدون فحص رقم الطلب'});
  const empty=(id:number)=>practice.getByRole('button',{name:'وصّل نجاح بلا نتائج للطلب '+id,exact:true});
  const success=(id:number)=>practice.getByRole('button',{name:'وصّل النجاح للطلب '+id,exact:true});
  await expect(a).toBeEnabled();
  const before=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  await a.press('Enter');await b.press('Enter');
  expect((await empty(2).boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await empty(2).press('Enter');await expect(empty(2)).toBeFocused();
  await expect(empty(2)).toHaveAccessibleDescription('وصل ردّ نجاح بلا نتائج · ترتيب الوصول: 1');
  await expect(success(2)).toBeDisabled();
  await success(2).press('Enter'); // First response is immutable.
  await success(1).press('Enter');
  await expect(guarded).toContainText('اكتمل بحث «كاميرا»، لا توجد نتائج في هذه الاستجابة');
  await expect(guarded.getByRole('listitem')).toHaveCount(0);
  await expect(guarded).not.toContainText('تعذّر تحميل');
  await expect(guarded).not.toContainText('لا يوجد بحث نشط');
  await expect(unguarded.getByText('كامكودر للتصوير')).toBeVisible();
  await reset.press('Enter');await a.press('Enter');await b.press('Enter');await a.press('Enter');
  await success(3).press('Enter');await empty(1).press('Enter');
  await expect(guarded.getByText('كامكودر للتصوير')).toBeVisible();
  await expect(unguarded).toContainText('اكتمل بحث «كام»، لا توجد نتائج في هذه الاستجابة');
  await expect(practice.getByRole('status')).toContainText('تجاهلته');
  await reset.press('Enter');await a.press('Enter');await b.press('Enter');await empty(1).press('Enter');
  await expect(guarded).toContainText('بانتظار رد «كاميرا»');
  await practice.getByRole('button',{name:'امسح البحث',exact:true}).press('Enter');
  await empty(2).press('Enter');
  await expect(guarded).toContainText('لا يوجد بحث نشط');
  await expect(unguarded).toContainText('لا توجد نتائج في هذه الاستجابة');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(before);
  await page.reload();
  await expect(practice.getByRole('status')).toContainText('لسّه ما أرسلت أي طلب');
  await expect(empty(2)).toHaveCount(0);
});

test('both extracted React lesson snapshots explain empty success without pretending to include the simulator',async({page,browser},testInfo)=>{
  const {spawnSync}=await import('node:child_process');
  const {readFileSync}=await import('node:fs');
  const {pathToFileURL}=await import('node:url');
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [zip]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const run=spawnSync('python3',['-m','zipfile','-e',await zip.path(),root],{encoding:'utf8'});
      expect(run.status,run.stderr).toBe(0);
      const folder=root+'/course/topics/react-components-state/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href+'#react-search-response-order');
      const example=reader.locator('section[aria-labelledby="react-search-response-order"]');
      await expect(example).toContainText('رد قديم بلا صفوف لا يمسح نتائج البحث الجديد');
      await expect(example).toContainText('أعطِ المحاولة الجديدة رقمًا مستقلًا رغم تطابق النص');
      await expect(example).toContainText('توقعات على بيانات اصطناعية');
      await expect(reader.getByRole('button',{name:/وصّل نجاح بلا نتائج/})).toHaveCount(0);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نجاح أحدث طلب بلا صفوف يبقى empty لا error أو idle');
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await ctx.close();}
});

async function checkExplicitRetry(practice:Locator){
  const a=practice.getByRole('button',{name:'ابدأ بحث «كام»',exact:true});
  const b=practice.getByRole('button',{name:'ابدأ بحث «كاميرا»',exact:true});
  const retry=practice.getByRole('button',{name:'أعد البحث الحالي بعد الخطأ',exact:true});
  const guarded=practice.getByRole('group',{name:'مع فحص رقم الطلب'});
  const unguarded=practice.getByRole('group',{name:'بدون فحص رقم الطلب'});
  const error=(id:number)=>practice.getByRole('button',{name:'وصّل الخطأ للطلب '+id,exact:true});
  const success=(id:number)=>practice.getByRole('button',{name:'وصّل النجاح للطلب '+id,exact:true});
  const empty=(id:number)=>practice.getByRole('button',{name:'وصّل نجاح بلا نتائج للطلب '+id,exact:true});
  await expect(retry).toHaveAttribute('aria-disabled','true');
  await a.press('Enter');await b.press('Enter');await a.press('Enter');
  await error(2).press('Enter');
  await expect(unguarded).toContainText('تعذّر تحميل نتائج «كاميرا»');
  await expect(guarded).toContainText('بانتظار رد «كام»');
  await expect(retry).toHaveAttribute('aria-disabled','true');
  await error(3).press('Enter');
  await expect(retry).toHaveAttribute('aria-disabled','false');
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await retry.press('Space');await expect(retry).toBeFocused();
  await expect(retry).toHaveAttribute('aria-disabled','true');
  await expect(practice.getByRole('status')).toContainText('الطلب 4 كإعادة محاولة جديدة');
  await expect(practice.locator('#search-practice-reply-3')).toContainText('وصل ردّ خطأ');
  await expect(practice.locator('#search-practice-reply-4')).toContainText('بانتظار ردّ');
  await retry.press('Enter'); // disabled guard must not make another request
  await expect(success(5)).toHaveCount(0);
  await success(1).press('Enter');
  await expect(guarded).toContainText('بانتظار رد «كام»');
  await expect(unguarded).toContainText('نتائج «كام»');
  await expect(retry).toHaveAttribute('aria-disabled','true');
  await empty(4).press('Enter');
  await expect(guarded).toContainText('لا توجد نتائج في هذه الاستجابة');
  await expect(retry).toHaveAttribute('aria-disabled','true');
  await expect(practice.locator('#search-practice-reply-3')).toContainText('وصل ردّ خطأ');
  const oldSnapshot=practice.getByTestId('search-practice-snapshot-1');
  await oldSnapshot.locator('summary').press('Enter');
  await expect(oldSnapshot).toContainText('الطلب الحالي وقتها: 4 · «كام»');
  await expect(oldSnapshot.getByRole('group',{name:'لقطة مع فحص · رد 1'})).toContainText('بانتظار رد «كام»');
  await expect(oldSnapshot.getByRole('group',{name:'لقطة دون فحص · رد 1'})).toContainText('نتائج «كام»');
  await expect(guarded).toContainText('لا توجد نتائج في هذه الاستجابة');
}
test('explicit search retry gets a new identity and ignores an earlier same-text response',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#react-search-practice');
  const practice=page.getByRole('region',{name:title});
  await checkExplicitRetry(practice);
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('saved offline search practice allows explicit retry with current-request identity',async({page,context})=>{
  await page.goto(route+'#react-search-practice');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#react-search-practice'))?.fromServiceWorker()).toBe(true);
  const practice=fresh.getByRole('region',{name:title});
  await checkExplicitRetry(practice);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('react-components-state')!.contentVersion));
  await fresh.emulateMedia({media:'print'});
  await expect(practice.locator('[data-search-practice-print-scenario]')).toContainText('إعادة إرسال النص نفسه تُنشئ رقم طلب جديدًا');
  await expect(practice.getByRole('button',{name:'أعد البحث الحالي بعد الخطأ',exact:true})).toBeHidden();
});

test('delivered reply snapshots preserve actual simulated views after later searches and clear',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#react-search-practice');
  const practice=page.getByRole('region',{name:title});
  const a=practice.getByRole('button',{name:'ابدأ بحث «كام»',exact:true});
  const b=practice.getByRole('button',{name:'ابدأ بحث «كاميرا»',exact:true});
  await expect(a).toBeEnabled();
  const before=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  const snapshot=(id:number)=>practice.getByTestId('search-practice-snapshot-'+id);
  const open=async(id:number)=>{
    const trace=snapshot(id),summary=trace.locator('summary');
    await expect(trace).not.toHaveAttribute('open','');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');await expect(summary).toBeFocused();
    return trace;
  };
  await a.press('Enter');await b.press('Enter');
  await expect(snapshot(1)).toHaveCount(0);
  await practice.getByRole('button',{name:'وصّل الخطأ للطلب 1',exact:true}).press('Enter');
  const old=await open(1);
  await expect(old).toContainText('الطلب الحالي وقتها: 2 · «كاميرا»');
  await expect(old.getByRole('group',{name:'لقطة دون فحص · رد 1'})).toContainText('تعذّر تحميل نتائج «كام»');
  await expect(old.getByRole('group',{name:'لقطة مع فحص · رد 1'})).toContainText('بانتظار رد «كاميرا»');
  await practice.getByRole('button',{name:'وصّل نجاح بلا نتائج للطلب 2',exact:true}).press('Enter');
  const current=await open(2);
  for(const variant of ['لقطة دون فحص · رد 2','لقطة مع فحص · رد 2']){
    await expect(current.getByRole('group',{name:variant})).toContainText('اكتمل بحث «كاميرا»، لا توجد نتائج في هذه الاستجابة');
  }
  await a.press('Enter');
  await practice.getByRole('button',{name:'امسح البحث',exact:true}).press('Enter');
  await practice.getByRole('button',{name:'وصّل النجاح للطلب 3',exact:true}).press('Enter');
  const late=await open(3);
  await expect(late).toContainText('الطلب الحالي وقتها: لم يكن في طلب نشط');
  const unguarded=late.getByRole('group',{name:'لقطة دون فحص · رد 3'});
  await expect(unguarded.getByRole('listitem')).toHaveText(['كاميرا رقمية','كامكودر للتصوير']);
  await expect(late.getByRole('group',{name:'لقطة مع فحص · رد 3'})).toContainText('لا يوجد بحث نشط');
  await expect(old.getByRole('group',{name:'لقطة مع فحص · رد 1'})).toContainText('بانتظار رد «كاميرا»');
  await expect(current.getByRole('group',{name:'لقطة مع فحص · رد 2'})).toContainText('لا توجد نتائج في هذه الاستجابة');
  await expect(old).toHaveAttribute('open','');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(before);
  await page.emulateMedia({media:'print'});
  await expect(old).toBeHidden();await expect(current).toBeHidden();await expect(late).toBeHidden();
  await expect(practice.locator('[data-search-practice-print-scenario]')).toBeVisible();
  await page.emulateMedia({media:'screen'});
  await expect(old).toBeVisible();
  const reset=practice.getByRole('button',{name:'ابدأ التجربة من جديد',exact:true});
  await reset.press('Enter');await expect(reset).toBeFocused();
  await expect(snapshot(1)).toHaveCount(0);await expect(snapshot(3)).toHaveCount(0);
  await a.press('Enter');await practice.getByRole('button',{name:'وصّل النجاح للطلب 1',exact:true}).press('Enter');
  await expect(snapshot(1)).toBeVisible();
  await page.reload();
  await expect(practice.getByRole('status')).toContainText('لسّه ما أرسلت أي طلب');
  await expect(snapshot(1)).toHaveCount(0);
});

test('search practice keeps local trace when offline references are paused',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const origin=route+'#react-search-practice';
  await page.goto(origin);
  const lab=page.getByRole('region',{name:title,exact:true});
  const start=lab.getByRole('button',{name:'ابدأ بحث «كام»',exact:true});
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await lab.getByRole('button',{name:'وصّل النجاح للطلب 1',exact:true}).press('Enter');
  const draft=lab.getByRole('link',{name:'قارنها مع مثال مسودة الذكاء في المحاضرة ١٦'});
  const worksheet=lab.getByRole('link',{name:'افتح ورقة توثيق الاختبار في المحاضرة ١٥'});
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  for(const link of [draft,worksheet]){
    await link.focus();
    await expect(link).toHaveAttribute('aria-disabled','true',{timeout:1500});
    expect(await link.getAttribute('href')).toBeNull();
    await link.press('Enter');
    await expect(page).toHaveURL(origin);
    await expect(link).toBeFocused();
    await expect(lab.getByRole('group',{name:'مع فحص رقم الطلب'})).toContainText('نتائج «كام»');
  }
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(draft).toHaveAttribute('href','/learn/production/16#draft-case-stale');
  await expect(worksheet).toHaveAttribute('href','/learn/production/15#qa-evidence-worksheet');
  await expect(worksheet).toBeFocused();
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Back from search practice references restores only the local trace and opener; fresh visit clears it',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const origin=route+'#react-search-practice';
  await page.goto(origin);
  const lab=page.getByRole('region',{name:title,exact:true});
  const start=lab.getByRole('button',{name:'ابدأ بحث «كام»',exact:true});
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await lab.getByRole('button',{name:'ابدأ بحث «كاميرا»',exact:true}).press('Enter');
  await lab.getByRole('button',{name:'وصّل نجاح بلا نتائج للطلب 2',exact:true}).press('Enter');
  await lab.getByRole('button',{name:'وصّل الخطأ للطلب 1',exact:true}).press('Enter');
  const snapshot=lab.getByTestId('search-practice-snapshot-2');
  await snapshot.locator('summary').press('Enter');
  const draft=lab.getByRole('link',{name:'قارنها مع مثال مسودة الذكاء في المحاضرة ١٦'});
  const worksheet=lab.getByRole('link',{name:'افتح ورقة توثيق الاختبار في المحاضرة ١٥'});
  for(const [link,destination] of [[draft,'/learn/production/16#draft-case-stale'],[worksheet,'/learn/production/15#qa-evidence-worksheet']] as const){
    await link.press('Enter');
    await expect(page).toHaveURL(destination);
    await expect(page.locator('#'+destination.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(origin);
    await expect(link).toBeFocused();
    await expect(lab.getByRole('group',{name:'مع فحص رقم الطلب'})).toContainText('لا توجد نتائج في هذه الاستجابة');
    await expect(lab.getByRole('group',{name:'بدون فحص رقم الطلب'})).toContainText('تعذّر تحميل نتائج «كام»');
    await expect(snapshot).toHaveAttribute('open','');
  }
  await draft.press('Enter');
  await expect(page).toHaveURL('/learn/production/16#draft-case-stale');
  await page.locator('#draft-case-stale').locator('..').getByRole('link',{name:'جرّب رجوع عبارة البحث لمدخلها الأول'}).press('Enter');
  await expect(page).toHaveURL(origin);
  await expect(start).toBeEnabled();
  await expect(lab.getByRole('status')).toContainText('لسّه ما أرسلت أي طلب');
  await expect(snapshot).toHaveCount(0);
});
