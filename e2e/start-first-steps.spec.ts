import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { COURSE_NEXT_ACTION_TEXT } from '../src/data/courseNextAction';

test('partial screen approval leads to blank design evidence without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start#start-design-route');
    const partial = page.getByRole('region', { name: 'الموافقة على لقطة وحدة، مش كل حالات الشاشة؟' });
    await expect(partial).toContainText('القائمة فاضية أو فشل التحميل');
    await expect(partial).toContainText('الحالات الباقية كأسئلة مفتوحة');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const link = partial.getByRole('link', { name: 'افتح مسودة أدلة التصميم وسجّل نطاق الموافقة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-design-evidence');
    const summary = page.locator('#starter-design-evidence');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const draft = summary.locator('..').locator('pre');
    await expect(draft).toContainText('الشاشات والحالات التي راجعناها فعلاً، وليس كل المشروع');
    await expect(draft).toContainText('داخل نطاق الموافقة / خارج النطاق / لم يُحسم');
    await expect(draft).not.toContainText('قائمة المعدات');
  } finally {
    await context.close();
  }
});

test('the starter workshop bounds the first coding task before storage is decided', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start');
    const summary = page.getByText('شو أول مهمة قبل ما تطلب من الوكيل يبني الميزة؟', { exact: true });
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('بدون إضافة تخزين أو تسجيل دخول');
    await expect(example).toContainText('ما ينادى إجراء الحفظ');
    await expect(example).toContainText('حفظ الواجب يظلّ «لم يُفحص»');
    await expect(example).toContainText('المتصفح منع الإرسال، لكن رسالة الحقل المطلوبة ما ظهرت');
    await expect(example).toContainText('الرسالة طابقت المتوقع؛ إجراء الحفظ لم يُفحص');
    await example.getByRole('link', { name: 'افتح خطوة بناء الميزة وحدّد أول مهمة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/start#step-build');
    await expect(page.locator('#step-build')).toBeInViewport();
    const evidence = example.getByRole('link', { name: 'سجّل دليل أول مهمة في قالب الاختبار' });
    expect((await evidence.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await evidence.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    await expect(page.locator('#qa-evidence-worksheet')).toBeInViewport();
  } finally {
    await context.close();
  }
});

test('workshop question shortcuts reach and open the exact exercise without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const route = '/learn/production/start';
    await page.goto(route);
    const links = page.getByRole('navigation', { name: 'اختَر مثال حسب سؤالك' }).getByRole('link');
    const ids = ['starter-first-task', 'starter-first-scope', 'starter-persistence-proof', 'starter-duplicate-save', 'starter-same-title-wrong-deadline', 'starter-test-account-blocker'];
    await expect(links).toHaveCount(ids.length);
    for (const [i, id] of ids.entries()) {
      const link = links.nth(i);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(route + '#' + id);
      const summary = page.locator('summary#' + id);
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open', '');
    }
    await page.getByRole('link', { name: 'ارجع لاختصارات أمثلة الورشة' }).press('Enter');
    await expect(page.locator('#starter-example-index')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

const lessons = [
  'project-idea-mvp', 'discovery-grill-me', 'git-project-docs', 'ux-blueprint',
  'ai-coding-agent', 'backend-architecture-api-contracts', 'full-stack-journey-testing', 'project-demo-day',
];

for (const javaScriptEnabled of [true, false]) {
  test(`first steps link to their own lessons (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/start');
      await page.getByRole('link', { name: 'خطوات الطالب الأولى', exact: true }).press('Enter');
      await expect(page).toHaveURL('/start#start-first-steps');
      const region = page.getByRole('region', { name: 'خطوات الطالب الأولى', exact: true });
      await expect(region.getByRole('heading')).toBeFocused();
      const links = region.getByRole('list').getByRole('link');
      await expect(links).toHaveCount(8);
      await page.keyboard.press('Tab');
      await expect(links.first()).toBeFocused();
      for (const [index, slug] of lessons.entries()) {
        const link = links.nth(index);
        await expect(link).toHaveAttribute('href', `/learn/${slug}`);
        const scope = region.locator(`#start-step-scope-${slug}`);
        await expect(link).toHaveAccessibleDescription(await scope.innerText());
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const response = await context.request.get(`/learn/${slug}`);
        expect(response.status()).toBe(200);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const back = region.getByRole('link', { name: 'ارجع لاختيار نقطة البداية', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/start#start-route-title');
      await expect(page.locator('#start-route-title')).toBeFocused();
      await expect(page.locator('#start-route-title')).toBeInViewport();
      await page.getByRole('link', { name: 'خطوات الطالب الأولى', exact: true }).press('Enter');
      await links.first().press('Enter');
      await expect(page).toHaveURL('/learn/project-idea-mvp');
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    } finally {
      await context.close();
    }
  });
}


test('the optional action card downloads blank and works without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start#start-first-steps');
    const entry = page.getByText('اختَر خطوة وحدة بتقدر تتحقّق منها', { exact: true });
    await entry.press('Enter');
    const card = entry.locator('..');
    await expect(card).toContainText('هذا دليل على التصميم، مش إن التطبيق فعلاً رفض الطلب');
    await expect(card).toContainText('جرّب طلبًا اصطناعيًا واحدًا ناقص حقل مطلوب');
    await expect(card).toContainText('إذا ما فحصت قاعدة الاختبار، ما بتقدر تقول إن الطلب ما انحفظ');
    await expect(card.locator('form, input, textarea')).toHaveCount(0);
    const link = card.getByRole('link', { name: 'نزّل بطاقة خطوتك الجاية' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe('course-next-action.txt');
    const body = readFileSync((await download.path())!, 'utf8');
    expect(body).toContain('الدليل اللي رح أراجعه بعدها: ____________________');
    expect(body).toContain('لم تُنفّذ الخطوة بعد');
    expect(body).not.toContain('استعارة');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(link).toBeFocused();
    await page.keyboard.press('Tab');
    const preview = card.getByText('اقرأ البطاقة الفارغة قبل التنزيل', { exact: true });
    await expect(preview).toBeFocused();
    await page.keyboard.press('Tab');
    const evidenceLink = card.getByRole('link', { name: 'افتح مسودة توثيق نتيجة الفحص', exact: true });
    await expect(evidenceLink).toBeFocused();
    expect((await evidenceLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    const summary = page.locator('#starter-test-results');
    await expect(summary).toBeFocused();
    await summary.press('Enter');
    const evidence = summary.locator('..').locator('pre');
    await expect(evidence).toContainText('Not Run: لم يُشغّل');
    await expect(evidence).not.toContainText('استعارة');
  } finally {
    await context.close();
  }
});

test('a draft PRD leads to one decision question before an approved flow', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const draft = page.getByRole('region', { name: 'معك مسودّة متطلبات ولسه ما اعتمدتوها؟' });
    await expect(draft).toContainText('مش دليل إن قواعده اتّفقتم عليها');
    await expect(draft).toContainText('اترك مسار الإلغاء مفتوحًا');
    await expect(draft).toContainText('بعد ما ينحسم، ارسم أول رحلة');
    const example = draft.getByRole('link', { name: 'شوف مثال حسم سؤال واحد' });
    const review = draft.getByRole('link', { name: 'سجّل القرار المفتوح في مسودة مراجعة المتطلبات' });
    for (const link of [example, review]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await example.press('Enter');
    await expect(page).toHaveURL('/learn/discovery-grill-me#grill-me-one-question-example');
    await expect(page.locator('#grill-me-one-question-example')).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL('/start');
    await review.press('Enter');
    await expect(page).toHaveURL('/templates#starter-prd-review');
    const summary = page.locator('#starter-prd-review');
    const panel = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const blank = panel.getByLabel('نص مسودة مراجعة PRD', { exact: true });
    await expect(blank).toContainText('صاحب القرار ومصدره');
    await expect(blank).not.toContainText('هل الطالب بقدر يلغي الطلب');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a learner without a project idea gets one bounded first version without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
    await expect(choices.getByRole('article')).toHaveCount(4);
    const fallback = choices.getByRole('region', { name: 'لسه ما عندك فكرة؟' });
    await expect(fallback).toContainText('الطالب يشوف قائمة المعدات ويعرف شو المتاح');
    await expect(fallback).toContainText('أجّل طلب الاستعارة والإشعارات بهاي النسخة التدريبية');
    const example = fallback.getByRole('link', { name: 'شوف دراسة الحالة الكاملة: BorrowHub', exact: true });
    expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await example.press('Enter');
    await expect(page).toHaveURL('/borrowhub');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('BorrowHub');
    await expect(page.getByText('مثال تعليمي — ليس مشروعًا إلزاميًا')).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/start');
    const draft = choices.getByRole('link', { name: 'افتح مسودة سياق المشروع', exact: true });
    await draft.press('Enter');
    await expect(page).toHaveURL('/templates#starter-project-context');
    await expect(page.locator('#starter-project-context')).toBeFocused();
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the finished example leads to an unchanged blank context draft (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start');
      const link = page.getByRole('link', { name: 'شوف كيف بتنكتب الفكرة في المسودة', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/templates#starter-context-worked-example');
      const example = page.getByRole('region', { name: 'مثال تعبئة مسودة سياق المشروع', exact: true });
      await expect(example.getByRole('heading', { name: 'مثال تعبئة مسودة سياق المشروع', exact: true })).toBeFocused();
      await expect(example).toContainText('مش نتيجة مقابلة أو فحص اتعمل');
      const question = example.getByText('كيف تسأل من غير ما تلقّن الإجابة؟', { exact: true }).locator('..');
      await expect(question).toContainText('مش أحسن لو عملنا قائمة توفر عليك المشوار؟');
      await expect(question).toContainText('آخر مرة احتجت كاميرا، شو عملت عشان تعرف إذا كانت متاحة؟');
      await expect(question).toContainText('كإجابة طالب واحد عن هالموقف، مش قاعدة لكل الطلاب');
      await expect(question).toContainText('خلّيها فرضية بحاجة للتحقّق');
      await expect(example).toContainText('حالة الفحص الآن: لم يُنفّذ');
      const existingDraft = example.getByText('عندك مسودة قديمة؟ عدّل السطر الناقص بس', { exact: true }).locator('..');
      await expect(existingDraft).toContainText('انقلها لخانة «افتراض يحتاج تحققًا»، مش لخانة «ملاحظة»');
      await expect(existingDraft).toContainText('خلّيهم زي ما هم');
      await expect(existingDraft).toContainText('ما تستبدل الملف بالمسودة الفارغة');
      await page.keyboard.press('Tab');
      const blankLink = example.getByRole('link', { name: 'ارجع للمسودة الفارغة واكتب سياق مشروعك' });
      await expect(blankLink).toBeFocused();
      expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (javaScriptEnabled) {
        await expect(page.getByRole('searchbox', { name: 'ابحث باسم المرجع أو اختصاره أو اسم الملف' })).toBeVisible();
        await page.evaluate(() => {
          window.addEventListener('click', event => {
            const link = (event.target as Element | null)?.closest('a[href="#starter-project-context"]');
            const details = document.getElementById('starter-project-context')?.closest('details');
            if (link) link.setAttribute('data-open-before-jump', String(details?.open));
          }, { once: true });
        });
      }
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/templates#starter-project-context');
      const summary = page.locator('#starter-project-context');
      await expect(summary).toBeFocused();
      const panel = summary.locator('..');
      if (javaScriptEnabled) {
        await expect(blankLink).toHaveAttribute('data-open-before-jump', 'true');
        await expect(panel).toHaveAttribute('open', '');
      } else if (await panel.getAttribute('open') === null) await summary.press('Enter');
      const blank = panel.locator('pre');
      await expect(blank).toContainText('[دور المستخدم]');
      await expect(blank).not.toContainText('الكاميرا');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

      const copy = panel.getByRole('button', { name: 'نسخ المسودة: PROJECT_CONTEXT.md', exact: true });
      if (javaScriptEnabled) await expect(copy).toBeEnabled();
      else await expect(copy).toBeDisabled();
      await page.keyboard.press('Tab');
      await expect(panel.getByRole('link', { name: 'تنزيل المسودة: PROJECT_CONTEXT.md', exact: true })).toBeFocused();
      if (javaScriptEnabled) {
        await page.keyboard.press('Tab');
        await expect(copy).toBeFocused();
      }
      await page.keyboard.press('Tab');
      await expect(panel.getByRole('link', { name: 'اقرأ نص المسودة قبل التنزيل', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(panel.getByRole('link', { name: 'ارجع لنفس الملف في فهرس المسودات', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(panel.getByRole('link', { name: 'افتح خطوات تطبيق المسودة في الدرس', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(panel.getByText('كيف أضيف المسودة لمشروعي بدون ما أضيّع شغلي؟', { exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(blank).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(panel.getByRole('link', { name: 'ارجع لخيار تنزيل نفس المسودة', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      const readExample = panel.getByRole('link', { name: 'شوف مثال تعبئة مسودة السياق', exact: true });
      await expect(readExample).toBeFocused();
      expect((await readExample.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/templates#starter-context-worked-example');
      await expect(example.getByRole('heading', { name: 'مثال تعبئة مسودة سياق المشروع', exact: true })).toBeFocused();
      await expect(panel).toHaveAttribute('open', '');
      await page.keyboard.press('Tab');
      await expect(blankLink).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(summary).toBeFocused();
      await expect(panel).toHaveAttribute('open', '');
    } finally {
      await context.close();
    }
  });
}

test('a workshop learner without an idea can reach the worked context and the blank draft without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start');
    const link = page.getByRole('link', { name: 'لسه ما عندك فكرة؟ شوف كيف تختار مشكلة صغيرة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/start#start-no-idea');
    await expect(page.locator('#start-no-idea')).toBeFocused();
    await expect(page.locator('#start-no-idea')).toBeInViewport();
    let downloads = 0;
    page.on('download', () => downloads++);
    const next = page.getByRole('region', { name: 'لسه ما عندك فكرة؟' }).getByRole('link', { name: 'شوف كيف بتنكتب الفكرة في المسودة' });
    await page.keyboard.press('Tab');
    await expect(next).toBeFocused();
    await page.keyboard.press('Enter');
    const example = page.getByRole('region', { name: 'مثال تعبئة مسودة سياق المشروع' });
    await expect(example).toContainText('مش نتيجة مقابلة أو فحص اتعمل');
    await example.getByRole('link', { name: 'ارجع للمسودة الفارغة واكتب سياق مشروعك' }).press('Enter');
    const target = page.locator('#starter-project-context');
    await expect(target).toBeFocused();
    const draft = target.locator('..');
    if (await draft.getAttribute('open') === null) await target.press('Enter');
    await expect(draft.locator('pre')).toContainText('ما نعرفه وما نفترضه');
    await expect(draft.locator('pre')).not.toContainText('كاميرا');
    expect(downloads).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('start distinguishes the seven-prompt workshop from the full course before opening either path', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const paths = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
    const full = paths.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true });
    const workshop = paths.getByRole('link', { name: 'افتح ورشة أول ميزة', exact: true });
    await expect(full).toHaveAttribute('href', '/learn/project-idea-mvp');
    await expect(workshop).toHaveAccessibleDescription(/سبعة برومبتات.*مش بديل عن دروس التصميم والربط والنشر والتسليم/);
    expect((await workshop.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await full.focus();
    await page.keyboard.press('Tab');
    await expect(workshop).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/learn/production/start');
    await expect(page.getByRole('heading', { level: 1, name: 'من فكرة بكلماتك إلى أول ميزة شغّالة' })).toBeVisible();
    await page.goBack();
    await full.press('Enter');
    await expect(page).toHaveURL('/learn/project-idea-mvp');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('اختيار فكرة المشروع');
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the start page opens the next-action exercise without downloading it (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/start');
      const action = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' }).getByRole('link', { name: 'اختَر خطوتك الجاية', exact: true });
      expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await action.press('Enter');
      await expect(page).toHaveURL('/start#start-next-action');
      const summary = page.locator('summary#start-next-action');
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      const exercise = summary.locator('..');
      if (!javaScriptEnabled && await exercise.getAttribute('open') === null) await summary.press('Enter');
      await expect(exercise).toHaveAttribute('open', '');
      await expect(exercise).toContainText('ما في إرسال أو تسجيل بالموقع');
      await page.keyboard.press('Tab');
      await expect(exercise.getByRole('link', { name: 'نزّل بطاقة خطوتك الجاية', exact: true })).toBeFocused();
      expect(downloads).toBe(0);
      await exercise.getByRole('link', { name: 'افتح مسودة توثيق نتيجة الفحص', exact: true }).press('Enter');
      await expect(page).toHaveURL('/templates#starter-test-results');
      await expect(page.locator('#starter-test-results')).toBeFocused();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the curriculum links to the exact starting choices (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads++; });
      await page.goto('/learn');
      await page.getByRole('link', { name: 'اختَر نقطة البداية حسب مشروعك', exact: true }).press('Enter');
      const chooser = '/start#start-route-title';
      await expect(page).toHaveURL(chooser);
      const title = page.locator('#start-route-title');
      await expect(title).toBeInViewport();
      const index = page.getByRole('navigation', { name: 'اختصارات حسب مرحلة مشروعك', exact: true });
      await expect(index.getByRole('link')).toHaveCount(5);
      for (const [label, id, href] of [
        ['عندي فكرة أو لسه بختارها', 'start-idea-route', '/learn/project-idea-mvp'],
        ['معي متطلبات متّفق عليها', 'start-requirements-route', '/learn/user-flow-modeling'],
        ['الشاشات معتمدة', 'start-design-route', '/learn/frontend-architecture-planning'],
        ['معي كود ولسه ما شغّلته', 'start-existing-code-route', '/learn/production/17#clean-start-worksheet'],
        ['عندي ميزة شغّالة', 'start-working-route', '/learn/production'],
      ]) {
        const link = index.getByRole('link', { name: label, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/start#${id}`);
        const heading = page.locator(`#${id}`);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect(heading.locator('..').locator(`a[href="${href}"]`)).toBeVisible();
        await page.goBack();
        await expect(page).toHaveURL(chooser);
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a local success points to handoff evidence, not a readiness claim (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#start-working-route');
      const route = page.getByRole('region', { name: 'الميزة اشتغلت عندك، بس لسه ما جرّبها زميل؟', exact: true });
      await expect(route).toContainText('اشتغل بمساعدة');
      await expect(route).toContainText('تجربة التسليم لسه ما صارت');
      const link = route.getByRole('link', { name: 'شوف مثال تشغيل المشروع بمساعدة', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-assisted');
      const summary = page.locator('summary#clean-start-assisted');
      await expect(summary).toBeFocused();
      const example = summary.locator('..');
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
      await expect(example.getByRole('link', { name: 'افتح قالب توثيق المساعدة وإعادة التشغيل' })).toBeVisible();
      // A directly shared example still has a return route, not only browser Back.
      const returnLink = example.getByRole('link', { name: 'ارجع لخيار تجربة التسليم في صفحة البداية', exact: true });
      expect((await returnLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await returnLink.press('Enter');
      await expect(page).toHaveURL('/start#start-local-handoff');
      const heading = route.getByRole('heading');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect.poll(() => heading.evaluate(node => node.getBoundingClientRect().top -
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`two ideas lead to a testable first choice and an unchanged context draft (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/start#start-no-idea');
      const region = page.getByRole('region', { name: 'لسه ما عندك فكرة؟' });
      const prior = region.getByRole('link', { name: 'شوف دراسة الحالة الكاملة: BorrowHub' });
      const summary = region.locator('summary').filter({ hasText: 'عندك فكرتين؟ اختَر وحدة لأول تجربة' });
      const example = summary.locator('..');
      await prior.focus();
      await page.keyboard.press('Tab');
      await expect(summary).toBeFocused();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(example.locator('p').first()).toBeHidden();
      await page.keyboard.press('Enter');
      await expect(example.locator('p').first()).toBeVisible();
      await expect(example).toContainText('ملاحظة طالب واحد ما بتثبت');
      await expect(example).toContainText('أي قطعة بتقدر تستعيرها الآن؟ شو في الرسم خلّاك تختارها؟');
      await expect(example).toContainText('اكتب اسم القطعة المتاحة عندك قبل التجربة');
      await expect(example).toContainText('لا تشير للصف ولا تشرح معنى الحالة قبل الجواب الأول');
      await expect(example).toContainText('إذا ما عملت الفحص، سجّله «لم يُنفّذ»');
      await expect(example).toContainText('هذا اختيار للتجربة الأولى، مش التزام بالمشروع كامل');
      const write = example.getByRole('link', { name: 'اكتب اختيار تجربتك في المسودة الفارغة' });
      await page.keyboard.press('Tab');
      await expect(write).toBeFocused();
      expect((await write.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/templates#starter-project-context');
      const draft = page.locator('#starter-project-context');
      await expect(draft).toBeFocused();
      const panel = draft.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await draft.press('Enter');
      const text = panel.locator('pre');
      await expect(text).toContainText('ما نعرفه وما نفترضه');
      await expect(text).not.toContainText('ثلاث معدات');
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the first sketch exercise separates independent and assisted observations (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#start-no-idea');
      const entry = page.locator('summary').filter({ hasText: 'عندك فكرتين؟ اختَر وحدة لأول تجربة' });
      await entry.press('Enter');
      const link = entry.locator('..').getByRole('link', { name: 'شوف كيف توثّق نتيجة تجربة الرسم' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/templates#starter-context-sketch-evidence');
      const note = page.getByRole('region', { name: 'القارئ عرف المتاح بعد تلميح. شو بنكتب؟' });
      await expect(note.getByRole('heading')).toBeFocused();
      await expect(note).toContainText('الاختيار خالف المتوقّع في المحاولة الأولى');
      await expect(note).toContainText('وصل للإجابة بمساعدة');
      await expect(note).toContainText('ما فحصنا التطبيق ولا مصدر بيانات التوفّر');
      await expect(note).toContainText('كمحاولة جديدة بدل ما تستبدل الأولى');
      await expect(note).toContainText('الاختيار طابق المتوقّع، لكن القارئ قال إنه خمّن');
      await expect(note).toContainText('سبب الاختيار غير معروف');
      await expect(note).toContainText('القطعة المتاحة بمكان مختلف من القائمة');
      await expect(note).toContainText('قال إنه كان متأكد');
      await expect(note).toContainText('اختار قطعة غير متاحة قبل التلميح');
      await expect(note).toContainText('الثقة مش دليل إن الاختيار طابق المتوقع');
      await expect(note.locator('form, input, textarea')).toHaveCount(0);
      await page.keyboard.press('Tab');
      const back = page.getByRole('link', { name: 'ارجع للمسودة الفارغة واكتب سياق مشروعك' });
      await expect(back).toBeFocused();
      await back.press('Enter');
      const draft = page.locator('#starter-project-context');
      await expect(page).toHaveURL('/templates#starter-project-context');
      await expect(draft).toBeFocused();
      const panel = draft.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await draft.press('Enter');
      await expect(panel.locator('pre')).toContainText('تجربة رسم مبكّرة (اختياري)');
      await expect(panel.locator('pre')).not.toContainText('وصل للإجابة بمساعدة');
      const source = panel.locator('pre');
      await expect(source).toContainText('موضع التوقّف أو الالتباس');
      await expect(source).toContainText('وصف القارئ لثقته إن ذكره');
      await expect(source).not.toContainText('قال إنه كان متأكد');
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل المسودة: PROJECT_CONTEXT.md', exact: true }).press('Enter'),
      ]);
      expect(readFileSync(await file.path(), 'utf8')).toBe(await source.textContent());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a learner can review a sketch alone without claiming a user test, even without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start#start-no-idea');
    const region = page.getByRole('region', { name: 'لسه ما عندك فكرة؟' });
    const summary = region.getByText('ما في مستخدم تقدر تجرّب معه اليوم؟', { exact: true });
    const example = summary.locator('..');
    await expect(example.getByRole('list')).toBeHidden();
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(example).toContainText('مثال افتراضي');
    await expect(example.getByRole('listitem').first()).toContainText('لبسًا في كلمة «جاهز»');
    await expect(example.getByRole('listitem').last()).toContainText('تجربة مع طالب: لم تُنفّذ');
    const draft = example.getByRole('link', { name: 'اكتب الافتراض اللي بدك تتحقّق منه في المسودة' });
    expect((await draft.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await draft.press('Enter');
    await expect(page).toHaveURL('/templates#starter-project-context');
    const target = page.locator('#starter-project-context');
    await expect(target).toBeFocused();
    if (await target.locator('..').getAttribute('open') === null) await target.press('Enter');
    const fields = target.locator('..').locator('pre');
    await expect(fields).toContainText('افتراض يحتاج تحققًا');
    await expect(fields).not.toContainText('لبسًا في كلمة');
  } finally {
    await context.close();
  }
});

test('an undecided rule remains a question instead of becoming the first coding task', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/start#starter-first-task');
    const first = page.locator('summary#starter-first-task');
    const panel = first.locator('..');
    if (await panel.getAttribute('open') === null) await first.press('Enter');
    const question = panel.getByText('طيب إذا شرط المهمة نفسه لسه مفتوح؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer).toContainText('افحص الاسم الفارغ وحده إذا ممكن تفصله');
    await expect(answer).toContainText('هل ينفع حفظ واجب بدون موعد؟');
    await expect(answer).toContainText('خلي مخرجك الأول توثيق السؤال، مش تغيير الكود');
    await expect(answer).toContainText('غير محسومة');
    await answer.getByRole('link', { name: 'افتح مسودة سجل قرار الموعد', exact: true }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const draft = page.locator('summary#starter-decisions-log');
    await expect(draft).toBeFocused();
    const sheet = draft.locator('..');
    if (await sheet.getAttribute('open') === null) await draft.press('Enter');
    const markdown = sheet.locator('pre');
    await expect(markdown).toContainText('[اسم المشروع]');
    await expect(markdown).not.toContainText('هل ينفع حفظ واجب بدون موعد؟');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('every starting point names one file and the working-feature card opens the exact blank QA worksheet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    await page.goto('/start');
    const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
    for (const [id, filename] of [
      ['start-idea-route', 'docs/PROJECT_CONTEXT.md'],
      ['start-requirements-route', 'docs/user-flow.md'],
      ['start-design-route', 'docs/FRONTEND_TASKS.md'],
      ['start-working-route', 'qa-evidence.md'],
    ] as const) {
      const card = choices.locator('#' + id).locator('..');
      const output = card.locator('p').filter({ hasText: 'أول مخرج:' });
      await expect(output.locator('bdi')).toHaveAttribute('dir', 'ltr');
      await expect(output.locator('code')).toHaveText(filename);
    }
    const card = choices.locator('#start-working-route').locator('..');
    await expect(card.locator('p').filter({ hasText: 'أول مخرج:' })).toContainText('لم يُنفّذ');
    const direct = card.getByRole('link', { name: 'افتح قالب أول بطاقة فحص', exact: true });
    expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await direct.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/الحالة: لم يُنفّذ/);
    expect(downloads).toBe(0);
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`a returning learner starts from checked evidence rather than the newest screenshot (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start');
      const toggle = page.getByText('راجع للمشروع بعد فترة؟', { exact: true });
      const guide = toggle.locator('..');
      const next = guide.getByRole('link', { name: 'افتح بطاقة الاستئناف وحدّد فحصًا واحدًا' });
      await expect(next).toBeHidden();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      await expect(guide).toContainText('مش من آخر ملف تغيّر أو آخر درس فتحته');
      await expect(guide).toContainText('أعد فحص تمييز القطعتين على «ب» بنفس بيانات الاختبار');
      await expect(guide).toContainText('لا تعتبر لقطة «ب» دليل إن الحجز اشتغل');
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await next.press('Enter');
      await expect(page).toHaveURL('/start#start-next-action');
      const summary = page.locator('#start-next-action');
      const card = summary.locator('..');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await card.getAttribute('open') === null) await summary.press('Enter');
      const download = card.getByRole('link', { name: 'نزّل بطاقة خطوتك الجاية' });
      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      const blank = readFileSync(await file.path(), 'utf8');
      expect(file.suggestedFilename()).toBe('course-next-action.txt');
      expect(blank).toContain('آخر نتيجة تأكّدت منها ونسختها ومرجع دليلها: ____________________');
      expect(blank).toContain('ما شاهدته فعلًا: لم تُنفّذ الخطوة بعد');
      expect(blank).not.toContain('قائمة المعدات');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the first-action card leads to distinct evidence for a sketch and an app test (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#start-next-action');
      const entry = page.locator('#start-next-action');
      const card = entry.locator('..');
      if (!javaScriptEnabled && await card.getAttribute('open') === null) await entry.press('Enter');
      const testResult = card.getByRole('link', { name: 'افتح مسودة توثيق نتيجة الفحص' });
      const design = card.getByRole('link', { name: 'افتح مسودة أدلة الرسم والتصميم' });
      await expect(testResult).toHaveAttribute('href', '/templates#starter-test-results');
      await expect(testResult).toHaveAccessibleDescription(/إذا جرّبت التطبيق:.*لم يُنفّذ/);
      await expect(design).toHaveAccessibleDescription(/إذا راجعت الرسم فقط:.*لا تنقل الملاحظة كنتيجة اختبار للتطبيق/);
      await testResult.focus();
      await page.keyboard.press('Tab');
      await expect(design).toBeFocused();
      expect((await design.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/templates#starter-design-evidence');
      const summary = page.locator('#starter-design-evidence');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const draft = summary.locator('..').locator('pre');
      await expect(draft).toBeVisible();
      await expect(draft).toContainText('الشاشات والحالات التي راجعناها فعلاً');
      await expect(draft).not.toContainText('طلب استعارة');
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`undecided starting routes jump to exact guidance and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#start-route-title');
      const shortcuts = page.getByRole('navigation', { name: 'اختصارات لما الموافقة لسه ناقصة' });
      for (const [name, id, file] of [
        ['معي مسودّة متطلبات', 'start-draft-prd', 'starter-prd-review'],
        ['الموافقة على جزء من التصميم', 'start-partial-design', 'starter-design-evidence'],
      ]) {
        const link = shortcuts.getByRole('link', { name, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/start#' + id);
        const target = page.locator('#' + id);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        const details = target.locator('..');
        const blank = details.locator(`a[href="/templates#${file}"]`);
        await expect(blank).toBeVisible();
        await expect(blank).not.toHaveAttribute('download');
        const back = details.getByRole('link', { name: 'ارجع لنفس اختيار البداية' });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/start#shortcut-' + id);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`existing code leads to first-run evidence without assuming the project already starts (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/start');
      const shortcut = page.getByRole('link', { name: 'معي كود ولسه ما شغّلته', exact: true });
      await shortcut.press('Enter');
      await expect(page).toHaveURL('/start#start-existing-code-route');
      const region = page.getByRole('region', { name: 'استلمت مشروعًا ولسه ما تأكّدت إنه بيشتغل؟' });
      await expect(region.getByRole('heading')).toBeFocused();
      await expect(region).toContainText('ولا تبدأ بإضافة ميزة');
      await expect(region).toContainText('اكتب العائق ولا تستعمل بيانات الإنتاج بدلها');
      await expect(region.locator('bdi[dir="ltr"] code')).toHaveText('local-deployment.md');
      const example = region.getByRole('link', { name: 'شوف مثال صفحة فتحت من نسخة ثانية' });
      const firstVisit = region.getByRole('link', { name: 'شوف مثال أول زيارة بالمتصفح', exact: true });
      const evidenceChoices = region.getByRole('list', { name: 'إذا الصفحة فتحت، شو الخطوة الجاية؟', exact: true });
      await expect(evidenceChoices.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'شوف مثال صفحة فتحت من نسخة ثانية' }) })).toContainText('مش متأكّد أي نسخة ردّت');
      await expect(evidenceChoices.getByRole('listitem').filter({ has: page.getByRole('link', { name: 'شوف مثال أول زيارة بالمتصفح' }) })).toContainText('فتح القائمة مباشرة ما بيفحص هالخطوة');
      const sourceChoice = evidenceChoices.getByRole('listitem').filter({ hasText: 'القائمة ظاهرة، بس مصدر بياناتها مش معروف' });
      await expect(evidenceChoices.getByRole('listitem')).toHaveCount(3);
      await expect(sourceChoice).toContainText('غير متحقق');
      await expect(sourceChoice).toContainText('فتح القائمة مش دليل إن الربط أو الحفظ اشتغل');
      const dataSource = sourceChoice.getByRole('link', { name: 'شوف مثال التحقّق من مصدر البيانات', exact: true });
      const worksheet = region.getByRole('link', { name: 'افتح قالب أول محاولة تشغيل' });
      const back = region.getByRole('link', { name: 'ارجع لنفس اختيار البداية', exact: true });
      for (const link of [example, firstVisit, dataSource, worksheet, back]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(shortcut).toBeFocused();
      await shortcut.press('Enter');
      await example.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-port-conflict');
      await expect(page.locator('#clean-start-port-conflict')).toBeFocused();
      await page.goBack();
      await firstVisit.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-first-browser-visit');
      const onboarding = page.getByRole('heading', { name: 'الكود جديد، بس المتصفح متذكّر الإعداد الأول', exact: true });
      await expect(onboarding).toBeFocused();
      await expect(onboarding).toBeInViewport();
      await expect(onboarding.locator('..')).toContainText('مسار أول زيارة لم يُفحص');
      await page.goBack();
      await dataSource.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-demo-data-source');
      const sourceHeading = page.locator('#clean-start-demo-data-source');
      await expect(sourceHeading).toBeFocused();
      await expect(sourceHeading).toBeInViewport();
      await expect(sourceHeading.locator('..')).toContainText('الربط بخدمة الاختبار لم يُفحص');
      await expect(sourceHeading.locator('..')).toContainText('غير متحقق');
      await page.goBack();
      await expect(worksheet).toHaveAccessibleDescription(/إذا ما شغّلته، سجّل «لم يُنفّذ»/);
      await worksheet.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
      const target = page.locator('#clean-start-worksheet');
      await expect(target).toBeFocused();
      const panel = target.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await target.press('Enter');
      const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      await expect(source).toHaveValue(/لم يُنفّذ/);
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a next action that needs a decision reaches the blank decision log without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start#start-next-action');
    const summary = page.locator('#start-next-action');
    const card = summary.locator('..');
    if (await card.getAttribute('open') === null) await summary.press('Enter');
    const design = card.getByRole('link', { name: 'افتح مسودة أدلة الرسم والتصميم' });
    const decision = card.getByRole('link', { name: 'افتح مسودة سجل القرارات للخطوة الجاية' });
    await expect(decision).toHaveAccessibleDescription(/سؤالًا مفتوحًا.*اقتراح الوكيل مش موافقة/);
    expect((await decision.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      card.getByRole('link', { name: 'نزّل بطاقة خطوتك الجاية' }).press('Enter'),
    ]);
    const emptyAction = readFileSync(await file.path(), 'utf8');
    expect(emptyAction).toContain('السؤال أو القرار، ومصدر الموافقة إن وُجد: ____________________');
    expect(emptyAction).not.toContain('موعد الغرفة');
    await design.focus();
    await page.keyboard.press('Tab');
    await expect(decision).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const log = page.locator('#starter-decisions-log');
    await expect(log).toBeFocused();
    if (await log.locator('..').getAttribute('open') === null) await log.press('Enter');
    const draft = log.locator('..').locator('pre');
    await expect(draft).toContainText('## سؤال مفتوح');
    await expect(draft).toContainText('مصدر الموافقة: [ملاحظة مقابلة أو مرجع معروف]');
    await expect(draft).not.toContainText('موعد الغرفة');
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`each primary entry returns to its exact choice on a phone (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/start#start-route-title');
      const choices = page.getByRole('navigation', { name: 'اختصارات حسب مرحلة مشروعك', exact: true });
      const links = choices.getByRole('link');
      await expect(links).toHaveCount(5);
      const paths = [
        ['start-idea-route', 'docs/PROJECT_CONTEXT.md'],
        ['start-requirements-route', 'docs/user-flow.md'],
        ['start-design-route', 'docs/FRONTEND_TASKS.md'],
        ['start-existing-code-route', 'local-deployment.md'],
        ['start-working-route', 'qa-evidence.md'],
      ] as const;
      for (const [i, [id, file]] of paths.entries()) {
        const choice = links.nth(i);
        const cardHeading = page.locator('#' + id);
        await choice.press('Enter');
        await expect(page).toHaveURL('/start#' + id);
        await expect(cardHeading).toBeFocused();
        const card = cardHeading.locator('..');
        await expect(card.getByText(file, { exact: true })).toBeVisible();
        const back = card.getByRole('link', { name: id === 'start-existing-code-route' ? 'ارجع لنفس اختيار البداية' : 'ارجع لنفس المسار بقائمة البداية', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/start#shortcut-' + id);
        await expect(choice).toBeFocused();
        await expect(choice).toBeInViewport();
        if (i < paths.length - 1) {
          await page.keyboard.press('Tab');
          await expect(links.nth(i + 1)).toBeFocused();
        }
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a blocked first action keeps its verdict unset and leads to the exact QA example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#start-next-action');
      const summary = page.locator('#start-next-action');
      const card = summary.locator('..');
      if (!javaScriptEnabled && await card.getAttribute('open') === null) await summary.press('Enter');
      const example = card.getByRole('region', { name: 'المحاولة وقفت قبل ما تجرّب الإجراء؟', exact: true });
      await expect(example).toContainText('إرسال الطلب لم يُنفّذ');
      await expect(example).toContainText('نتيجة الإرسال لسه غير معروفة');
      await expect(example).toContainText('مش تبديله بحساب مشرف أو استخدام حساب حقيقي');
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        card.getByRole('link', { name: 'نزّل بطاقة خطوتك الجاية', exact: true }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('course-next-action.txt');
      const source = readFileSync(await download.path(), 'utf8');
      expect(source).toContain('إذا توقّفت قبل الفحص: آخر خطوة تمت، العائق، وما يلزم لإعادة المحاولة: ____________________');
      expect(source).toContain('ما شاهدته فعلًا: لم تُنفّذ الخطوة بعد');
      expect(source).not.toContain('حساب الطالب التجريبي');
      const link = example.getByRole('link', { name: 'شوف مثال توثيق عائق قبل الفحص', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-blocked-setup');
      const target = page.locator('#qa-proof-blocked-setup');
      await expect(target).toBeFocused();
      const panel = target.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await target.press('Enter');
      await expect(panel.getByText(/النتيجة غير معروفة، مش «الحفظ فشل» ولا «نجح»/)).toBeVisible();
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`the blank next-action preview matches the downloaded bytes at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/start#start-next-action');
      const summary = page.locator('#start-next-action');
      const card = summary.locator('..');
      if (javaScriptEnabled) await expect(card).toHaveAttribute('open', '');
      else if (await card.getAttribute('open') === null) await summary.press('Enter');
      const filename = card.locator('#start-next-action-file bdi');
      const link = card.getByRole('link', { name: 'نزّل بطاقة خطوتك الجاية', exact: true });
      const previewToggle = card.getByText('اقرأ البطاقة الفارغة قبل التنزيل', { exact: true });
      const preview = card.locator('pre[aria-label="نص بطاقة الخطوة الجاية الفارغة"]');
      await expect(filename).toHaveText('course-next-action.txt');
      await expect(link).toHaveAccessibleDescription(/course-next-action.txt/);
      expect(await filename.evaluate(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return range.getClientRects().length;
      })).toBe(1);
      await expect(preview).toBeHidden();
      expect((await previewToggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await context.setOffline(true);
      await previewToggle.press('Enter');
      await expect(preview).toBeVisible();
      await expect(previewToggle).toBeFocused();
      expect(await preview.textContent()).toBe(COURSE_NEXT_ACTION_TEXT);
      await expect(card.locator('form, input, textarea, [contenteditable="true"]')).toHaveCount(0);
      await page.keyboard.press('Tab');
      await expect(preview).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(await preview.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
      expect((await preview.boundingBox())!.width).toBeGreaterThanOrEqual(200);
      expect(downloads).toBe(0);
      await preview.screenshot({ path: testInfo.outputPath('blank-next-action-preview.png') });
      const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(download.suggestedFilename()).toBe('course-next-action.txt');
      expect(readFileSync(await download.path(), 'utf8')).toBe(await preview.textContent());
      expect(downloads).toBe(1);
      await previewToggle.press('Enter');
      await expect(preview).toBeHidden();
      await expect(previewToggle).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`a working manual flow leads to a local AI decision exercise and blank evidence (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      await page.goto('/start#start-working-route');
      const card=page.locator('#start-working-route').locator('..');
      const summary=card.locator('#start-ai-decision');
      const guide=summary.locator('..');
      await expect(guide.getByRole('link',{name:'جرّب القاعدة قبل اختيار موديل'})).toBeHidden();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(guide).toContainText('ممكن تكون قاعدة برمجية كافية');
      await expect(guide).toContainText('إذا الموعد غير موجود، لا تخمّنه');
      const practice=guide.getByRole('link',{name:'جرّب القاعدة قبل اختيار موديل',exact:true});
      const worksheet=guide.getByRole('link',{name:'افتح قالب تقييم الميزة الفارغ',exact:true});
      await expect(practice).toHaveAccessibleDescription(/الحالات الستة المحلية.*المقارنة اختيارية.*مش دليل إن النموذج اشتغل/);
      for(const link of [practice,worksheet]){
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).not.toHaveAttribute('download');
      }
      await practice.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#draft-case-faq-baseline');
      const example=page.locator('#draft-case-faq-baseline');
      if(javaScriptEnabled)await expect(example.locator('..')).toHaveAttribute('open','');
      else if(await example.locator('..').getAttribute('open')===null)await example.press('Enter');
      await expect(example.locator('..').locator('[data-faq-alias-case]')).toHaveCount(6);
      await expect(example.locator('..')).toContainText('المقارنة مع نموذج: لم تُنفّذ');
      const back=example.locator('..').getByRole('link',{name:'ارجع لقرار إضافة ميزة ذكاء في صفحة البداية'});
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/start#start-ai-decision');
      if(javaScriptEnabled)await expect(guide).toHaveAttribute('open','');
      else if(await guide.getAttribute('open')===null)await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(practice).toBeVisible();
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await worksheet.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
      const target=page.locator('#ai-evaluation-worksheet');
      if(javaScriptEnabled)await expect(target.locator('..')).toHaveAttribute('open','');
      else if(await target.locator('..').getAttribute('open')===null)await target.press('Enter');
      const blank=target.locator('..').getByRole('textbox',{name:'قالب Markdown'});
      await expect(blank).toHaveValue(/إذا قارنت قاعدة أسئلة ونموذجًا/);
      await expect(blank).not.toHaveValue(/COURSE-DEMO-v1|Q1|المجموعة أ: الأربعاء/);
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}
