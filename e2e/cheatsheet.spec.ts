import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';

test('two manual workflow copy panels announce distinct prompt names and select the correct text', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Clipboard blocked')) } }));
  await page.goto('/cheatsheet#cheatsheet-prompts');
  const titles = ['Prompt A — التحضير والتنفيذ', 'Prompt B — المراجعة'];
  for (const title of titles) {
    const copy = page.getByRole('button', { name: `نسخ الأصل: ${title}`, exact: true });
    await expect(copy).toBeEnabled();
    await copy.press('Enter');
  }
  for (const title of titles) {
    const select = page.getByRole('button', { name: `تحديد نص البرومبت : ${title}`, exact: true });
    const field = page.getByRole('textbox', { name: `نص البرومبت للنسخ اليدوي : ${title}`, exact: true });
    await select.press('Enter');
    await expect(field).toBeFocused();
    const source = await page.getByLabel(`نص ${title}`, { exact: true }).textContent();
    expect(await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(source);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the four Cheatsheet prompts download exact original text after disconnection without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/cheatsheet');
    await context.setOffline(true);
    for (const suffix of ['a', 'b', 'c', 'd']) {
      const id = `cheatsheet-prompt-${suffix}`;
      const card = page.locator(`article[aria-labelledby="${id}"]`);
      const title = await card.getByRole('heading').textContent();
      const link = card.getByRole('link', { name: `تنزيل النص: ${title}`, exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(file.suggestedFilename()).toBe(`${id}.txt`);
      expect(await readFile(await file.path(), 'utf8')).toBe(await card.locator('pre').textContent());
      await expect(link).toBeFocused();
    }
    await expect(page).toHaveURL('/cheatsheet');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test.describe('Cheatsheet Page E2E', () => {
  test('Cheatsheet presents source-approved 58 topics, canonical links, and faithful prompt copy availability', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/cheatsheet');

    // Page has exactly ONE main landmark and its existing #main-content target remains the skip-link destination
    const main = page.getByRole('main');
    await expect(main).toHaveCount(1);
    await expect(main).toHaveId('main-content');
    await expect(page.getByRole('link', { name: 'تخطي إلى المحتوى الرئيسي', exact: true })).toHaveAttribute('href', '#main-content');

    // Header & metadata
    await expect(page.locator('h1')).toContainText('Practical Prompts Cheatsheet');

    // Topic count badge must independently reflect source-approved 58 topics, not retired 20 lessons
    const mainHeader = page.locator('main header');
    await expect(mainHeader).toContainText('58 موضوعًا');
    await expect(mainHeader).not.toContainText('20 درسًا');

    // Navigation back link should lead to canonical project path, not retired roadmap reader.
    // Scoped to the page content so the global navigation item (its own label) cannot shadow it.
    const backLink = page.locator('main a[href="/start#project-path"]').first();
    await expect(backLink).toBeVisible();
    await expect(backLink).toContainText('مسار المشروع');

    // Zero links to retired roadmap reader /roadmap/[number]
    const retiredRoadmapLinks = page.locator('a[href^="/roadmap/"]');
    await expect(retiredRoadmapLinks).toHaveCount(0);

    // Generic copy prompts (Prompt A, B, C) are available
    await expect(page.locator('text=Prompt A — التحضير والتنفيذ')).toBeVisible();
    await expect(page.locator('text=Prompt B — المراجعة')).toBeVisible();
    await expect(page.locator('text=Prompt C — التسليم والتوثيق')).toBeVisible();

    // Section title uses canonical project/topic terminology, not retired lectures
    await expect(page.locator('text=السلسلة الأساسية لكل محاضرة')).toHaveCount(0);

    // Source-approved 58 topic details independently asserted
    const topicDetails = page.locator('details[data-cheatsheet-topic]');
    await expect(topicDetails).toHaveCount(58);

    // Canonical first topic (01 - project-idea-mvp): open details before testing enclosed link
    const firstTopicDetails = topicDetails.first();
    await expect(firstTopicDetails).toContainText('01');
    await expect(firstTopicDetails).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await firstTopicDetails.locator('summary').click();
    const firstTopicLink = firstTopicDetails.locator('a[href="/learn/project-idea-mvp"]');
    await expect(firstTopicLink).toBeVisible();

    // Canonical Activity Diagram topic (12 - activity-diagram):
    // open details before testing enclosed link, verify real accessible copy button and clipboard match to pre
    const activityDetails = page.locator('details').filter({ hasText: 'مخطط النشاط وسير العمليات' });
    await expect(activityDetails).toBeVisible();
    await activityDetails.locator('summary').click();
    const activityLink = activityDetails.locator('a[href="/learn/activity-diagram"]');
    await expect(activityLink).toBeVisible();

    const activityPre = activityDetails.locator('pre');
    await expect(activityPre).toBeVisible();
    await expect(activityPre).toContainText('Act as a Senior Business Process Analyst');
    const expectedActivityPrompt = await activityPre.textContent();

    const copyButton = activityDetails.getByRole('button', { name: 'نسخ الأصل: مخطط النشاط', exact: true });
    await expect(copyButton).toBeVisible();
    await copyButton.click();
    await expect(activityDetails.getByRole('status')).toHaveText('تم نسخ البرومبت.');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expectedActivityPrompt);
    await expect(activityDetails.getByRole('textbox', { name: 'نص البرومبت للنسخ اليدوي' })).toHaveCount(0);

    // Canonical Redis topic (48 - redis-optional-infrastructure):
    // open details before testing enclosed link, verify no-prompt message and no actual button
    const redisTopicDetails = page.locator('details').filter({ hasText: 'Redis: قرار مشروط' });
    await expect(redisTopicDetails).toBeVisible();
    await redisTopicDetails.locator('summary').click();
    const redisLink = redisTopicDetails.locator('a[href="/learn/redis-optional-infrastructure"]');
    await expect(redisLink).toBeVisible();

    await expect(redisTopicDetails).toContainText('لا يوجد برومبت مخصص');
    await expect(redisTopicDetails.locator('button')).toHaveCount(0);
    await expect(redisTopicDetails.getByRole('button', { name: /^نسخ (البرومبت|الأصل)/ })).toHaveCount(0);
    await expect(redisTopicDetails.locator('pre')).toHaveCount(0);
  });
  test('review and local handoff are separate mobile jump targets, with no push in the commands', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/cheatsheet');
    const jumps = page.getByRole('navigation', { name: 'داخل دليل البرومبتات' });
    for (const [label, fragment] of [['فحص التغييرات', 'cheatsheet-verify'], ['الحفظ والتسليم', 'cheatsheet-handoff']]) {
      const link = jumps.getByRole('link', { name: label, exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.focus();
      await link.press('Enter');
      await expect(page).toHaveURL(new RegExp(`#${fragment}$`));
      await expect(page.locator(`#${fragment}`)).toBeFocused();
      await expect(page.locator(`#${fragment}`)).toBeInViewport();
    }

    const verify = page.getByRole('region', { name: 'فحص التغييرات قبل التسليم' });
    await expect(verify.locator('pre').first()).toHaveText(/git diff --cached/);
    for (const block of await verify.locator('pre').all()) {
      await expect(block).not.toContainText(/git (?:add|commit|push)/);
    }
    const handoff = page.getByRole('region', { name: 'الحفظ المحلي والتسليم' });
    const staging = handoff.getByLabel('أمر تجهيز الملف', { exact: true });
    const stagedReview = handoff.getByLabel('أوامر فحص الملفات المجهّزة', { exact: true });
    const commit = handoff.getByLabel('أمر الحفظ المحلي', { exact: true });
    await expect(staging).toHaveText('git add -- path/to/reviewed-output');
    await expect(stagedReview).toContainText('git diff --cached --name-only');
    await expect(stagedReview).toContainText('git diff --cached --check');
    await expect(stagedReview).not.toContainText(/git (?:add|commit|push)/);
    await expect(commit).toContainText('git commit');
    await expect(handoff).not.toContainText('git push');
    await expect(handoff).toContainText('توقّف قبل التجهيز أو الحفظ');
    const example = verify.locator('summary').filter({ hasText: 'ينحفظ ملف ما جهّزته أنا' });
    await example.focus();
    await example.press('Enter');
    await expect(verify.getByText('docs/notes.md', { exact: true })).toBeVisible();
    await expect(verify.getByRole('link', { name: 'شوف الفرق لو الملف نفسه فيه تعديلين' })).toHaveAttribute('href', '/learn/git-project-docs#git-staged-snapshot-example');
    const django = page.getByRole('region', { name: 'حالة خاصة: مراجعة معمارية Django' });
    await expect(django.locator('pre')).toContainText('ابدأ بالقراءة فقط');
    await expect(django.locator('pre')).toContainText('انتظر الموافقة قبل التنفيذ');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  test('finds exact numbers and output paths on mobile without resetting expanded details', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/cheatsheet#cheatsheet-topics');
    const directory = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
    const search = directory.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
    const visibleCards = directory.locator('details:visible');
    const srs = directory.locator('details').filter({ hasText: 'مواصفات متطلبات النظام' });
    await expect(visibleCards).toHaveCount(58);

    await search.fill('۰۴');
    await expect(visibleCards).toHaveCount(1);
    const clear = directory.getByRole('button', { name: 'مسح البحث' });
    for (const control of [search, clear]) expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(directory.getByRole('status')).toHaveText('المعروض: 1 من 58 درسًا');
    await expect(srs).toBeVisible();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    const summary = srs.locator('summary');
    await expect(summary).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(srs).toHaveAttribute('open', '');
    await expect(srs.locator('a[href="/learn/srs"]')).toBeVisible();

    await search.fill('درس ٠٤');
    await expect(visibleCards).toHaveCount(1);
    await expect(srs).toHaveAttribute('open', '');
    await search.fill('docs/SRS.md');
    await expect(srs).toBeVisible();
    await expect(srs).toHaveAttribute('open', '');
    await search.press('Enter');
    await expect(summary).toBeFocused();
    await expect(srs).toHaveAttribute('open', '');
    expect((await summary.boundingBox())!.y).toBeGreaterThan(120);
    await search.fill('not-an-output-123.md');
    await expect(visibleCards).toHaveCount(0);
    await expect(directory.getByRole('status')).toContainText('ما لقينا درس مطابق');
    await expect(search).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(directory.getByRole('button', { name: 'مسح البحث' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('');
    await expect(visibleCards).toHaveCount(58);
    await expect(srs).toHaveAttribute('open', '');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('lists all native topic details with JavaScript disabled', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/cheatsheet#cheatsheet-topics');
      const directory = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
      await expect(directory.getByRole('searchbox')).toHaveCount(0);
      await expect(directory.getByText('إذا البحث مش متاح، كل الدروس موجودة بالقائمة أدناه.', { exact: false })).toBeVisible();
      await expect(directory.locator('details:visible')).toHaveCount(58);
      const first = directory.locator('details').first();
      await first.locator('summary').click();
      await expect(first.locator('a[href="/learn/project-idea-mvp"]')).toBeVisible();
      const plan = directory.locator('details[data-cheatsheet-topic="frontend-architecture-planning"]');
      await plan.locator('summary').press('Enter');
      await expect(plan.getByRole('link', { name: 'خطة تنفيذ الواجهة على مراحل' }))
        .toHaveAttribute('href', '/prompts/prompt-31-frontend-phased-implementation-plan');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });

  test('denied clipboard allows keyboard selection of the exact prompt on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('blocked')) } });
    });
    let releaseScripts!: () => void;
    const gate = new Promise<void>(resolve => { releaseScripts = resolve; });
    await page.route('**/_next/**', async route => {
      if (route.request().resourceType() === 'script') await gate;
      await route.continue();
    });
    try {
      await page.goto('/cheatsheet', { waitUntil: 'commit' });
      const django = page.getByRole('region', { name: 'حالة خاصة: مراجعة معمارية Django' });
      const prompt = (await django.locator('pre').textContent())!;
      expect(prompt).toContain('[ARCHITECTURE_DOC]');

      const copy = django.getByRole('button', { name: /نسخ الأصل: Prompt D/ });
      await expect(copy).toBeDisabled();
      // Before hydration, the real control cannot take focus. Release scripts
      // and wait for readiness before emulating a keyboard user.
      await copy.focus();
      await expect(copy).not.toBeFocused();
      releaseScripts();
      await expect(copy).toBeEnabled();
      await copy.focus();
      await expect(copy).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(copy).toBeFocused();
      await expect(django.getByRole('status')).toContainText('تعذر النسخ التلقائي');
      await expect(django.getByText('تم النسخ ✓', { exact: true })).toHaveCount(0);

      const select = django.getByRole('button', { name: 'تحديد نص البرومبت' });
      await page.keyboard.press('Tab');
      await expect(select).toBeFocused();
      expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Enter');

      const manual = django.getByRole('textbox', { name: 'نص البرومبت للنسخ اليدوي' });
      await expect(manual).toBeFocused();
      await expect(manual).toHaveAttribute('readonly', '');
      await expect(manual).toHaveValue(prompt);
      await expect.poll(() => manual.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd))).toBe(prompt);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    } finally {
      releaseScripts();
    }
  });

  test('missing Clipboard API leaves touch selection in the chosen topic only', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
    try {
      const page = await context.newPage();
      await page.addInitScript(() => {
        Object.defineProperty(navigator, 'clipboard', { value: undefined });
      });
      await page.goto('/cheatsheet');
      const activity = page.locator('details').filter({ hasText: 'مخطط النشاط وسير العمليات' });
      await activity.locator('summary').tap();
      const source = (await activity.locator('pre').textContent())!;
      await activity.getByRole('button', { name: 'نسخ الأصل: مخطط النشاط', exact: true }).tap();
      await activity.getByRole('button', { name: /^تحديد نص البرومبت\s*: مخطط النشاط$/ }).tap();
      const manual = activity.getByRole('textbox', { name: /^نص البرومبت للنسخ اليدوي\s*: مخطط النشاط$/ });
      await expect(manual).toBeFocused();
      await expect.poll(() => manual.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd))).toBe(source);
      await expect(page.getByRole('textbox', { name: 'نص البرومبت للنسخ اليدوي' })).toHaveCount(1);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    } finally {
      await context.close();
    }
  });
});

test('a multi-prompt topic offers its additional prompts without changing the quick copy', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 840 });
  await page.goto('/cheatsheet#cheatsheet-topics');
  const directory = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
  const finder = directory.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
  await finder.fill('خطة تنفيذ الواجهة على مراحل');
  await expect(directory.locator('details:visible')).toHaveCount(2);
  await finder.press('Escape');
  await expect(finder).toHaveValue('');
  await expect(finder).toBeFocused();
  await finder.fill('درس ٣٤');
  const card = directory.locator('details:visible');
  await expect(card).toHaveCount(1);
  const summary = card.locator('summary');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(summary).toBeFocused();
  const list = card.getByRole('list', { name: 'برومبتات مرتبطة في المكتبة' });
  await expect(list.getByRole('link')).toHaveCount(2);
  const benefits = [];
  for (const link of await list.getByRole('link').all()) {
    const benefit = (await link.locator('..').locator('p').innerText()).trim();
    benefits.push(benefit);
    await expect(link).toHaveAccessibleDescription(benefit);
  }
  expect(benefits[0]).not.toBe(benefits[1]);
  await expect(card).toContainText('للنسخ السريع: خطة Next.js للواجهة فقط');
  await expect(list.getByRole('link', { name: 'اختيار مرحلة التنفيذ التالية' })).toHaveAttribute('href', '/prompts/prompt-26-select-next-implementation-phase');
  const contents = await card.locator('pre').textContent();
  await card.getByRole('button', { name: 'نسخ الأصل: خطة Next.js للواجهة فقط', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(contents);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await list.getByRole('link', { name: 'خطة تنفيذ الواجهة على مراحل' }).press('Enter');
  await expect(page).toHaveURL('/prompts/prompt-31-frontend-phased-implementation-plan');
  await expect(page.getByRole('heading', { name: 'خطة تنفيذ الواجهة على مراحل', exact: true })).toBeVisible();
});

test('the quick-copy prompt also opens its own editor without replacing the original on the card', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  const from = '/cheatsheet#cheatsheet-topics';
  const target = '/prompts/prompt-24-frontend-only-next-js-plan';
  const customText = 'نص تجريبي محلي مختلف عن المصدر';
  await page.goto(from);
  const section = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
  const search = section.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
  await search.fill('درس ٣٤');
  const card = section.locator('details:visible');
  await card.locator('summary').press('Enter');
  const original = await card.locator('pre').textContent();
  expect(original?.trim()).toBeTruthy();
  const library = card.getByRole('link', { name: 'افتح البرومبت في المكتبة: خطة Next.js للواجهة فقط' });
  expect((await library.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await library.press('Enter');
  await expect(page).toHaveURL(target);
  await expect(page.getByRole('heading', { level: 1, name: 'خطة Next.js للواجهة فقط' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'تخصيصي', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
  const editor = page.getByRole('textbox', { name: 'تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت' });
  await editor.fill(customText);
  await page.getByRole('button', { name: 'حفظ التخصيص', exact: true }).press('Enter');
  await expect(page.getByText('حُفظ هذا التخصيص محليًا في المتصفح على هذا الجهاز.')).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(from);
  await expect(search).toHaveValue('درس ٣٤');
  await expect(card).toHaveAttribute('open', '');
  await expect(library).toBeFocused();
  const copyOriginal = card.getByRole('button', { name: 'نسخ الأصل: خطة Next.js للواجهة فقط', exact: true });
  await expect(copyOriginal).toHaveText('نسخ الأصل');
  await expect(card.getByText('الأصل للنسخ السريع: خطة Next.js للواجهة فقط', { exact: true })).toBeVisible();
  await copyOriginal.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(original);
  await expect(card.locator('pre')).not.toContainText(customText);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await library.press('Enter');
  await expect(page).toHaveURL(target);
  await expect(page.getByRole('button', { name: 'تخصيصي', exact: true })).toBeEnabled();
  await page.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
  await expect(editor).toHaveValue(customText);
});

test('returning from a linked prompt restores its searched topic card and exact link', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  const from = '/cheatsheet#cheatsheet-topics';
  const prompt = '/prompts/prompt-31-frontend-phased-implementation-plan';
  const query = 'درس ٣٤';
  await page.goto(from);
  const section = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
  const search = section.getByRole('searchbox');
  await search.fill(query);
  const card = section.locator('details:visible');
  await card.locator('summary').press('Enter');
  const reference = card.getByRole('link', { name: 'خطة تنفيذ الواجهة على مراحل' });
  await reference.press('Enter');
  await expect(page).toHaveURL(prompt);
  await page.goBack();
  await expect(page).toHaveURL(from);
  await expect(search).toHaveValue(query);
  await expect(card).toHaveAttribute('open', '');
  await expect(reference).toBeFocused();
  expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain(query);

  await page.reload();
  await expect(search).toHaveValue('');
  await expect(section.locator('details[open]')).toHaveCount(0);
});

test('Enter focuses the first matching lesson output on a small phone without opening it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/cheatsheet#cheatsheet-topics');
  const directory = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
  const search = directory.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
  await search.fill('not-a-real-output-zz');
  await expect(directory.getByRole('status')).toContainText('ما لقينا درس مطابق');
  await search.press('Shift+Enter');
  await expect(search).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(search).toHaveValue('');
  await search.fill('docs/SRS.md');
  const first = directory.locator('details[data-cheatsheet-topic]:visible').first();
  await expect(first).toHaveAttribute('data-cheatsheet-topic', 'srs');
  const srs = directory.locator('details[data-cheatsheet-topic="srs"]');
  const title = srs.locator('summary');
  await expect(srs).not.toHaveAttribute('open', '');
  await search.press('Enter');
  await expect(title).toBeFocused();
  await expect(title).toBeInViewport();
  await expect(srs).not.toHaveAttribute('open', '');
  await expect(page).toHaveURL(/\/cheatsheet#cheatsheet-topics$/);
  await page.keyboard.press('Enter');
  await expect(srs).toHaveAttribute('open', '');
  await search.focus();
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(srs).toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('cheatsheet no-match suggestions run real searches and keep already opened cards', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/cheatsheet#cheatsheet-topics');
  const section = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
  const search = section.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
  await search.fill('docs/SRS.md');
  const srs = section.locator('details[data-cheatsheet-topic="srs"]');
  await srs.locator('summary').press('Enter');
  await expect(srs).toHaveAttribute('open', '');
  const visible = section.locator('details[data-cheatsheet-topic]:visible');
  const samples = section.getByRole('region', { name: 'جرّب البحث برقم أو ملف أو اسم برومبت' });

  for (const phrase of ['درس ٣١', 'خطة تنفيذ الواجهة على مراحل', 'docs/SRS.md']) {
    await search.fill('zzz-غير-موجود');
    await expect(visible).toHaveCount(0);
    const suggestion = samples.getByRole('button', { name: phrase, exact: true });
    expect((await suggestion.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    if (phrase === 'درس ٣١') {
      await expect(search).toHaveAccessibleDescription(/أول اقتراح إذا ما في نتائج.*ما بيتطبّق لحد ما تختاره/);
      await search.focus();
      await page.keyboard.down('Enter');
      await expect(suggestion).toBeFocused();
      await expect(suggestion).toBeInViewport();
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
      await expect(search).toHaveValue('zzz-غير-موجود');
      await expect(visible).toHaveCount(0);
      await page.keyboard.down('Escape');
      try {
        await expect(search).toBeFocused();
        await expect(search).toBeInViewport();
        await page.keyboard.down('Escape');
        await expect(search).toHaveValue('zzz-غير-موجود');
      } finally {
        await page.keyboard.up('Escape');
      }
      await search.press('Escape');
      await expect(search).toHaveValue('');
      await search.fill('zzz-غير-موجود');
      await search.press('Enter');
      await expect(suggestion).toBeFocused();
      await page.keyboard.press('Enter');
    } else {
      await suggestion.press('Enter');
    }
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(phrase);
    await expect(samples).toHaveCount(0);
    expect(await visible.count()).toBeGreaterThan(0);
    await expect(page).toHaveURL('/cheatsheet#cheatsheet-topics');
  }
  await expect(srs).toBeVisible();
  await expect(srs).toHaveAttribute('open', '');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the review example distinguishes observed failure, missing requirements and unrun tests without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/cheatsheet#cheatsheet-review-verdict');
    const summary = page.locator('#cheatsheet-review-verdict');
    const example = summary.locator('..');
    await expect(summary).toBeInViewport();
    await expect(example.locator('dd').first()).toBeHidden();
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(example).toContainText('حالة افتراضية');
    const cases = example.locator('dl > div');
    await expect(cases).toHaveCount(4);
    await expect(cases.nth(0)).toContainText('ظهر بنفس الحالة بعد الإرسال');
    await expect(cases.nth(1)).toContainText('قبل الاستلام');
    await expect(cases.nth(2)).toContainText('ما في قاعدة معتمدة');
    await expect(cases.nth(3)).toContainText('المعيار معروف، بس ما شغّلنا الفحص');
    await expect(cases.nth(3)).toContainText('لم يُنفّذ على Firefox');
    await expect(example).toContainText('سجّله «لم يُنفّذ»');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق ما فُحص وما لم يُنفّذ' });
    expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await worksheetLink.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await worksheet.press('Enter');
    const source = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(source).not.toHaveValue(/Firefox|Chromium/);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the shared workflow prompts are independently readable on a phone (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      if (javaScriptEnabled) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const page = await context.newPage();
      await page.goto('/cheatsheet#cheatsheet-prompts');
      await expect(page.getByText(/بدّل .* في برومبت التنفيذ/)).toContainText('جدول لحالات قبول طلب استعارة واحد');
      const titles = [
        'Prompt A — التحضير والتنفيذ', 'Prompt B — المراجعة',
        'Prompt C — التسليم والتوثيق', 'Prompt D — مراجعة انحراف معماري قبل التعديل',
      ];
      for (const title of titles) {
        const card = page.getByRole('article', { name: title, exact: true });
        const source = card.getByLabel(`نص ${title}`, { exact: true });
        const copy = card.getByRole('button', { name: `نسخ الأصل: ${title}`, exact: true });
        await expect(source).toHaveAttribute('tabindex', '0');
        await expect(source).toHaveAttribute('dir', 'auto');
        if (javaScriptEnabled) {
          await expect(copy).toBeEnabled();
          await copy.press('Enter');
          await expect(copy).toBeFocused();
          await expect(card.getByRole('status')).toHaveText('تم نسخ البرومبت.');
          await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
          await page.keyboard.press('Tab');
          await expect(card.getByRole('link', { name: /^تنزيل النص:/ })).toBeFocused();
          await page.keyboard.press('Tab');
          await expect(source).toBeFocused();
        } else {
          await expect(copy).toBeDisabled();
          await expect(card.getByText(/تقدر تنزّل النص أو تحدّده وتنسخه يدويًا/)).toBeVisible();
          await source.focus();
        }
        await expect(source).toBeFocused();
        expect(await source.evaluate(el => el.scrollWidth)).toBe(await source.evaluate(el => el.clientWidth));
      }
      const longSource = page.getByLabel('نص Prompt D — مراجعة انحراف معماري قبل التعديل', { exact: true });
      await longSource.evaluate(el => { el.scrollTop = 0; });
      expect(await longSource.evaluate(el => el.scrollHeight)).toBeGreaterThan(await longSource.evaluate(el => el.clientHeight));
      await longSource.press('PageDown');
      await expect.poll(() => longSource.evaluate(el => el.scrollTop)).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a topic can return to its search without losing the phrase or open card', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/cheatsheet');
  const directory = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
  const search = directory.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
  await search.fill('docs/SRS.md');
  const srs = directory.locator('details[data-cheatsheet-topic="srs"]');
  const summary = srs.locator('summary');
  await search.focus();
  await page.keyboard.down('Enter');
  await expect(summary).toBeFocused();
  await expect(srs).not.toHaveAttribute('open');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(summary).toBeFocused();
  await expect(srs).not.toHaveAttribute('open');
  await summary.press('Enter');
  await expect(srs).toHaveAttribute('open', '');
  const back = srs.getByRole('link', { name: 'ارجع لفهرس مخرجات الدروس' });
  expect((await back.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  const historyLength = await page.evaluate(() => history.length);
  await back.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toBeInViewport();
  await expect(search).toHaveValue('docs/SRS.md');
  await expect(srs).toHaveAttribute('open', '');
  await expect(page).toHaveURL('/cheatsheet');
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await search.press('Enter');
  await expect(summary).toBeFocused();
  await expect(srs).toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the same return link reaches the directory heading in a scriptless topic without a custom prompt', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 760 } });
  try {
    const page = await context.newPage();
    await page.goto('/cheatsheet');
    const directory = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
    const redis = directory.locator('details[data-cheatsheet-topic="redis-optional-infrastructure"]');
    await redis.locator('summary').press('Enter');
    await expect(redis.getByText('لا يوجد برومبت مخصص', { exact: true })).toBeVisible();
    await redis.getByRole('link', { name: 'ارجع لفهرس مخرجات الدروس' }).press('Enter');
    await expect(page).toHaveURL('/cheatsheet#cheatsheet-topics');
    const heading = directory.getByRole('heading', { name: 'برومبت الموضوع ومخرجه' });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(redis).toHaveAttribute('open', '');
    await expect(directory.getByRole('searchbox')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('two open topic cards expose distinct copy and lesson targets at 320px', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/cheatsheet#cheatsheet-topics');
  const cases = [
    ['activity-diagram', 'مخطط النشاط', /فتح الموضوع الكامل: مخطط النشاط وسير العمليات/],
    ['discovery-grill-me', 'Grill Me: استكشاف المنتج', /فتح الموضوع الكامل: استجواب الفكرة/],
  ] as const;
  const sources: string[] = [];
  for (const [slug, name, lessonName] of cases) {
    const card = page.locator(`details[data-cheatsheet-topic="${slug}"]`);
    await card.locator('summary').press('Enter');
    await page.keyboard.press('Tab');
    const lesson = card.getByRole('link', { name: lessonName });
    await expect(lesson).toBeFocused();
    await expect(lesson).toHaveAttribute('href', `/learn/${slug}`);
    expect((await lesson.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Tab');
    const outputs = card.getByRole('link', { name: /شوف المخرجات داخل الدرس:/ });
    await expect(outputs).toBeFocused();
    await expect(outputs).toHaveAttribute('href', `/learn/${slug}#reader-outputs`);
    await page.keyboard.press('Tab');
    const copy = card.getByRole('button', { name: `نسخ الأصل: ${name}`, exact: true });
    await expect(copy).toBeFocused();
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.press('Enter');
    await expect(card.getByRole('status')).toHaveText('تم نسخ البرومبت.');
    const source = (await card.locator('pre').textContent())!;
    sources.push(source);
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  }
  expect(sources[0]).not.toBe(sources[1]);
  for (const [slug] of cases) await expect(page.locator(`details[data-cheatsheet-topic="${slug}"]`)).toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a missing rule leads to a single decision question and the blank log without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/cheatsheet#cheatsheet-prompts');
    const question = page.getByText('شو أطلب لو قاعدة العمل لسه مفتوحة؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    const example = question.locator('..');
    await expect(example).toContainText('مين بعتمد طلب تمديد الإعارة؟');
    await expect(example).toContainText('لا تطلب من الوكيل يبرمج التمديد');
    await expect(example).toContainText('سجّل السؤال كـ«مفتوح»');
    const link = example.getByRole('link', { name: 'افتح مسودة سجلّ القرارات' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const summary = page.locator('#starter-decisions-log');
    await expect(summary).toBeFocused();
    await summary.press('Enter');
    await expect(summary.locator('..').locator('pre')).not.toContainText('طلب تمديد الإعارة');
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the cheatsheet opens the actual blank decisions draft (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', file => downloads.push(file.suggestedFilename()));
      await page.goto('/cheatsheet');
      const search = page.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
      const card = page.locator('details[data-cheatsheet-topic="discovery-grill-me"]');
      const summary = card.locator('summary');
      const query = 'docs/DECISIONS_LOG.md';
      if (javaScriptEnabled) {
        await search.fill(query);
        await expect(card).toBeVisible();
      }
      await summary.press('Enter');
      const link = card.getByRole('link', { name: /افتح مسودة سجل القرارات الفارغة/ });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(link.locator('bdi')).toHaveText(query);
      await expect(card).toContainText('ملف تبدأ منه، مش مخرج جاهز');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/templates#starter-decisions-log');
      const destination = page.locator('#starter-decisions-log');
      await expect(destination).toBeFocused();
      if (await destination.locator('..').getAttribute('open') === null) await destination.press('Enter');
      await expect(destination.locator('..').locator('pre')).toContainText('[سؤال واحد]');
      expect(downloads).toEqual([]);
      if (javaScriptEnabled) {
        await page.goBack();
        await expect(search).toHaveValue(query);
        await expect(card).toHaveAttribute('open', '');
        await expect(link).toBeFocused();
      }
    } finally {
      await context.close();
    }
  });
}

test('a passing behavior check does not authorize unrelated edits', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/cheatsheet#cheatsheet-prompts');
    const jump = page.getByRole('link', { name: 'الفحص نجح بس الوكيل غيّر ملف خارج المهمة؟', exact: true });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/cheatsheet#cheatsheet-review-scope');
    const summary = page.locator('summary#cheatsheet-review-scope');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    for (const text of ['عرض النص: نجح في المثال', 'نطاق التعديل: غير مقبول', 'لا تنسبه للوكيل ولا تمسح شغلًا موجودًا', 'نجاح النسخة المختلطة ما بينتقل', 'لم يُنفّذ هون']) {
      await expect(example).toContainText(text);
    }
    await example.getByRole('link', { name: 'ارجع لأوامر فحص الفرق', exact: true }).press('Enter');
    await expect(page).toHaveURL('/cheatsheet#cheatsheet-verify');
    await expect(page.locator('#cheatsheet-verify')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the review prompt and example link both ways without acting on the prompt (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/cheatsheet');
      const review = page.getByRole('article', { name: 'Prompt B — المراجعة', exact: true });
      const source = review.getByLabel('نص Prompt B — المراجعة');
      const original = await source.textContent();
      const link = review.getByRole('link', { name: 'راجع مثال كيف تحكم على نتيجة الفحص' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/cheatsheet#cheatsheet-review-verdict');
      const summary = page.locator('#cheatsheet-review-verdict');
      await expect(summary).toBeFocused();
      const panel = summary.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
      const back = panel.getByRole('link', { name: 'ارجع لبرومبت المراجعة' });
      await back.press('Enter');
      await expect(page).toHaveURL('/cheatsheet#cheatsheet-prompt-b');
      await expect(review.getByRole('heading')).toBeFocused();
      expect(await source.textContent()).toBe(original);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the review example index opens exact exercises without touching prompt text (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/cheatsheet');
      const nav = page.getByRole('navigation', { name: 'أمثلة المراجعة حسب سؤالك' });
      const heading = nav.getByRole('heading');
      await expect(nav.getByRole('link')).toHaveCount(3);
      const prompt = page.getByLabel('نص Prompt B — المراجعة', { exact: true });
      const original = await prompt.textContent();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [label, id, expected] of [
        ['قاعدة الشغل لسه مش معتمدة', 'cheatsheet-open-rule', 'مين بعتمد طلب تمديد الإعارة؟'],
        ['بدي أحكم على نتيجة الفحص', 'cheatsheet-review-verdict', 'هاي مش نتائج فحوصات'],
        ['ظهر تعديل خارج المطلوب', 'cheatsheet-review-scope', 'نطاق التعديل: غير مقبول'],
      ]) {
        const link = nav.getByRole('link', { name: label, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/cheatsheet#' + id);
        const summary = page.locator('summary#' + id);
        await expect(summary).toBeFocused();
        await expect(summary).toBeInViewport();
        const panel = summary.locator('..');
        if (await panel.getAttribute('open') === null) await page.keyboard.press('Enter');
        await expect(panel).toHaveAttribute('open', '');
        await expect(panel).toContainText(expected);
        await panel.getByRole('link', { name: 'ارجع لفهرس أمثلة المراجعة', exact: true }).press('Enter');
        await expect(page).toHaveURL('/cheatsheet#cheatsheet-practice-index');
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
      }
      expect(await prompt.textContent()).toBe(original);
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the Cheatsheet opens the actual required outputs directly (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/cheatsheet#cheatsheet-topics');
      const directory = page.getByRole('region', { name: 'برومبت الموضوع ومخرجه' });
      const search = directory.getByRole('searchbox', { name: 'ابحث عن مخرج درس' });
      const cards = directory.locator('details[data-cheatsheet-topic]');
      const paths = await cards.evaluateAll(nodes => nodes.map(card => ({
        slug: card.getAttribute('data-cheatsheet-topic'),
        href: card.querySelector('a[data-cheatsheet-reference="outputs"]')?.getAttribute('href'),
      })));
      expect(paths).toHaveLength(58);
      expect(paths.every(({ slug, href }) => href === `/learn/${slug}#reader-outputs`)).toBe(true);
      const card = directory.locator('[data-cheatsheet-topic="srs"]');
      const summary = card.locator('summary');
      if (javaScriptEnabled) {
        await search.fill('docs/SRS.md');
        await search.press('Enter');
        await expect(summary).toBeFocused();
      } else {
        await expect(search).toHaveCount(0);
      }
      await expect(summary).toContainText('عدد المخرجات: 2');
      await expect(summary.locator('bdi[dir=ltr]').filter({ hasText: /^docs\/SRS\.md$/ })).toBeVisible();
      const previewList = card.getByRole('list', { name: 'المخرجات المطلوبة', exact: true });
      await expect(previewList).toBeHidden();
      await summary.press('Enter');
      const outputsList = previewList.getByRole('listitem');
      await expect(outputsList).toHaveCount(2);
      await expect(outputsList.first().locator('bdi[dir=ltr]').filter({ hasText: /^docs\/SRS\.md$/ })).toBeVisible();
      await expect(outputsList.nth(1)).toContainText('مصفوفة تتبع المتطلبات');
      await expect(previewList.locator('a, button')).toHaveCount(0);
      const link = card.getByRole('link', { name: /شوف المخرجات داخل الدرس:/ });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(card.getByRole('link', { name: /فتح الموضوع الكامل/ })).toHaveAttribute('href', '/learn/srs');
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/srs#reader-outputs');
      const outputs = page.getByRole('region', { name: 'المخرجات المطلوبة:' });
      await expect(outputs).toBeFocused();
      await expect(outputs).toBeInViewport();
      await expect(outputs).toContainText('docs/SRS.md');
      await expect(outputs).toContainText('مصفوفة تتبع المتطلبات');
      await expect(outputs.getByRole('link', { name: 'افتح خطوات إعداد هالمخرجات' })).toHaveAttribute('href', '#reader-steps');
      if (javaScriptEnabled) {
        await page.goBack();
        await expect(page).toHaveURL('/cheatsheet#cheatsheet-topics');
        await expect(search).toHaveValue('docs/SRS.md');
        await expect(card).toHaveAttribute('open', '');
        await expect(link).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test.describe('branch history example without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

  test('the branch history example separates an older commit from the current tip', async ({ page }) => {
    await page.goto('/cheatsheet#cheatsheet-handoff');
    const summary = page.locator('#cheatsheet-remote-history');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example.locator('bdi')).toHaveText(['A', 'B']);
    await expect(example).toContainText('التعديل A موجود في سجل الفرع وقت الفحص؛ آخر تعديل على الفرع B');
    await expect(example).toContainText('وجوده ضمن الفرع المقصود لم يُتحقّق منه');
    await expect(example).toContainText('لا يثبت دمج التعديل أو نشر الموقع');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});

test('Escape from the matching Cheatsheet heading returns to the unchanged search at enlarged mobile text',async({page})=>{
  await page.setViewportSize({width:320,height:480});
  await page.goto('/cheatsheet#cheatsheet-topics');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  const directory=page.getByRole('region',{name:'برومبت الموضوع ومخرجه'});
  const search=directory.getByRole('searchbox',{name:'ابحث عن مخرج درس'});
  const card=directory.locator('details[data-cheatsheet-topic="srs"]');
  const title=card.locator(':scope > summary');
  // Compare the hydrated entry, rather than initial browser history state
  // before the application has initialized it.
  await expect(search).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>history.state!==null)).toBe(true);
  const before=await page.evaluate(()=>JSON.stringify([history.length,history.state,{...localStorage},{...sessionStorage}]));
  const visibleFocus=async(target:typeof search)=>{
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport({ratio:1});
    await expect.poll(()=>target.evaluate(el=>{
      const r=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    }),{timeout:1500}).toBe(true);
  };
  await search.fill('docs/SRS.md');
  await expect(search).toHaveAccessibleDescription(/من عنوان البطاقة المطابقة أو الاقتراح/);
  await search.press('Enter');
  await visibleFocus(title);
  const geometry=await title.evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
  expect(geometry.width).toBeGreaterThanOrEqual(220);
  expect(geometry.height).toBeLessThanOrEqual(480);
  console.log('Enlarged mobile SRS summary:',geometry);
  await expect(card).not.toHaveAttribute('open','');
  await page.keyboard.press('Shift+Escape');
  await expect(title).toBeFocused();
  expect(await title.evaluate(node=>node.dispatchEvent(new KeyboardEvent('keydown',{
    key:'Escape',bubbles:true,cancelable:true,isComposing:true,
  })))).toBe(true);
  await expect(title).toBeFocused();
  await page.keyboard.down('Escape');
  await visibleFocus(search);
  await page.keyboard.down('Escape');
  await page.keyboard.up('Escape');
  await expect(search).toHaveValue('docs/SRS.md');
  await expect(card).not.toHaveAttribute('open','');
  await search.press('Enter');
  await title.press('Enter');
  await expect(card).toHaveAttribute('open','');
  const back=card.getByRole('link',{name:'ارجع لفهرس مخرجات الدروس'});
  await back.focus();
  expect(await back.evaluate(node=>node.dispatchEvent(new KeyboardEvent('keydown',{
    key:'Escape',bubbles:true,cancelable:true,
  })))).toBe(true);
  await expect(back).toBeFocused();
  await title.focus();
  await page.keyboard.press('Escape');
  await visibleFocus(search);
  await expect(card).toHaveAttribute('open','');
  await expect(search).toHaveValue('docs/SRS.md');
  await page.keyboard.press('Escape');
  await expect(search).toHaveValue('');
  await expect(card).toHaveAttribute('open','');
  await expect(page).toHaveURL('/cheatsheet#cheatsheet-topics');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await page.evaluate(()=>JSON.stringify([history.length,history.state,{...localStorage},{...sessionStorage}]))).toBe(before);
});
