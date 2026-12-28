import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the local example index opens the exact authored heading without saving a marker (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/srs');
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      const summary = contents.locator('summary').filter({ hasText: 'أمثلة وتمارين داخل الدرس' });
      await expect(summary).toBeVisible();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const index = summary.locator('..');
      await expect(index.getByRole('link')).toHaveCount(0);
      const jump = page.getByRole('link', { name: 'انتقل لفهرس أمثلة الدرس' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/srs#reader-example-index-open');
      const opened = page.locator('#reader-example-index-open');
      await expect(index).toHaveAttribute('open', '');
      await expect(opened).toBeFocused();
      await expect(opened).toBeInViewport();
      await expect.poll(() => opened.evaluate(node => node.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      const entries = index.locator('a[id^="reader-example-index-link-"]');
      await expect(entries).toHaveCount(6);
      expect(await entries.evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual([
        '#srs-last-unit-example','#srs-trace-evidence-title','#srs-active-limit-local-lab',
        '#srs-shared-resource-overlap','#srs-missing-report-proof','#srs-observation-case-proof',
      ]);
      await expect(index.locator('[data-reader-example-directory] a')).toHaveCount(1);
      await page.keyboard.press('Tab');
      await expect(entries.first()).toBeFocused();
      const exact = index.getByRole('link', { name: 'من قرار المتطلبات إلى اختبار تقدر تراجعه', exact: true });
      expect((await exact.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await exact.press('Enter');
      await expect(page).toHaveURL('/learn/srs#srs-trace-evidence-title');
      const destination = page.locator('#srs-trace-evidence-title');
      await expect(destination).toBeInViewport();
      await expect.poll(() => destination.evaluate(node => node.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      await expect(destination).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(summary).toBeHidden();
      await expect(destination).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('the separately rendered React simulation appears in the index and still opens a written example without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/react-components-state');
    const index = page.getByRole('navigation', { name: 'داخل الموضوع' }).locator('summary').filter({ hasText: 'أمثلة وتمارين داخل الدرس' });
    await index.press('Enter');
    await index.locator('..').getByRole('link', { name: 'جرّب توصل ردود البحث بترتيب مختلف', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state#react-search-practice');
    await expect(page.locator('#react-search-practice')).toBeFocused();
    await expect(page.getByText('اقرأ ترتيب الردود بدون تشغيل المحاكاة', { exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`SRS trace opens the empty project results draft and returns to the exact example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      const traceUrl = '/learn/srs#srs-trace-evidence-title';
      await page.goto(traceUrl);
      const trace = page.getByRole('region', { name: 'من قرار المتطلبات إلى اختبار تقدر تراجعه' });
      await expect(trace).toContainText('اترك النتيجة «لم يُشغّل» لحد ما تجرّبها');
      const next = trace.getByRole('link', { name: 'افتح مسودة سجلّ نتيجة الاختبار' });
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await next.press('Enter');
      await expect(page).toHaveURL('/templates#starter-test-results');
      const draft = page.locator('#starter-test-results');
      await expect(draft).toBeFocused();
      const panel = draft.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await draft.press('Enter');
      await expect(panel.locator('pre')).toContainText('المشاهَد فعليًا');
      await expect(panel.locator('pre')).not.toContainText('TEST-EX-01B');
      await panel.getByRole('link', { name: 'شوف كيف تربط معيار القبول بنتيجة الاختبار' }).press('Enter');
      await expect(page).toHaveURL(traceUrl);
      await expect(page.locator('#srs-trace-evidence-title')).toBeFocused();
      await expect(page.locator('#srs-trace-evidence-title')).toBeInViewport();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(next).toBeHidden();
    } finally {
      await context.close();
    }
  });
}


test('a shared example deep link and the return to the example index work while scripts are delayed', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, serviceWorkers: 'block', viewport: { width: 320, height: 800 } });
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  try {
    const page = await context.newPage();
    let blocked = 0;
    await page.route('**/_next/static/**/*.js', async route => {
      blocked++;
      await gate;
      await route.continue();
    });
    await page.goto('/learn/srs#srs-trace-evidence-title', { waitUntil: 'commit' });
    await expect.poll(() => blocked).toBeGreaterThan(0);
    const title = page.locator('#srs-trace-evidence-title');
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();
    await expect.poll(() => title.evaluate(el => el.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
    const back = page.getByRole('link', { name: 'ارجع لفهرس أمثلة الدرس', exact: true });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(page).toHaveURL('/learn/srs#reader-example-index-open');
    const summary = page.locator('summary#reader-example-index');
    const opened = page.locator('#reader-example-index-open');
    await expect(opened).toBeFocused();
    await expect(opened).toBeInViewport();
    const choices = summary.locator('..');
    await expect(choices).toHaveAttribute('open', '');
    await choices.getByRole('link', { name: 'من قرار المتطلبات إلى اختبار تقدر تراجعه', exact: true }).press('Enter');
    await expect(title).toBeFocused();
    const print = page.getByRole('button', { name: 'طباعة كملف PDF', exact: true });
    release();
    await expect(print).toBeVisible();
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.emulateMedia({ media: 'print' });
    await expect(back).toBeHidden();
  } finally {
    release();
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`header shortcuts reach the sections and examples independently at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 820 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/srs');
      const header = page.getByRole('navigation', { name: 'اختصارات قراءة الدرس' });
      const shortcut = header.getByRole('link', { name: 'افتح فهرس الدرس', exact: true });
      const lab = header.getByRole('link', { name: 'انتقل لمختبر التشغيل المحلي', exact: true });
      await expect(lab).toHaveAttribute('href', '#srs-active-limit-local-lab');
      const sections = page.getByRole('navigation', { name: 'داخل الموضوع', exact: true });
      for (const link of await header.getByRole('link').all()) {
        const box = (await link.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(320);
      }

      await header.getByRole('link', { name: 'ابدأ قراءة الشرح' }).focus();
      await page.keyboard.press('Tab');
      await expect(shortcut).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/learn/srs#reader-contents');
      await expect(sections).toBeFocused();
      await expect.poll(() => sections.evaluate(node => node.getBoundingClientRect().top -
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
      const example = sections.locator('#reader-example-index');
      await expect(example.locator('..')).not.toHaveAttribute('open', '');
      await expect(sections.getByRole('link', { name: 'خطوات التطبيق', exact: false }).first()).toBeVisible();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

      await header.getByRole('link', { name: 'انتقل لفهرس أمثلة الدرس' }).press('Enter');
      await expect(page).toHaveURL('/learn/srs#reader-example-index-open');
      await expect(page.locator('#reader-example-index-open')).toBeFocused();
      await expect(example.locator('..')).toHaveAttribute('open', '');
      await lab.press('Enter');
      await expect(page).toHaveURL('/learn/srs#srs-active-limit-local-lab');
      await expect(page.locator('#srs-active-limit-local-lab')).toBeFocused();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
      await page.emulateMedia({ media: 'print' });
      await expect(header).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`React search practice returns to its exact index row from a shared link (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const path = '/learn/react-components-state';
      await page.goto(path + '#react-search-practice');
      const practice = page.getByRole('region', { name: 'جرّب توصل ردود البحث بترتيب مختلف' });
      const back = practice.getByRole('link', { name: 'ارجع لنفس التمرين في فهرس الأمثلة', exact: true });
      const index = page.locator('summary#reader-example-index').locator('..');
      const entry = index.getByRole('link', { name: 'جرّب توصل ردود البحث بترتيب مختلف', exact: true });
      await expect(index).not.toHaveAttribute('open', '');
      if (javaScriptEnabled) {
        await practice.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true }).press('Enter');
        await expect(practice.locator('#search-practice-current-query')).toContainText('«كام»');
      }
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(path + '#reader-example-index-link-react-search-practice');
      await expect(index).toHaveAttribute('open', '');
      await expect(entry).toBeFocused();
      await expect(entry).toBeInViewport();
      await entry.press('Enter');
      await expect(page).toHaveURL(path + '#react-search-practice');
      await expect(practice.getByRole('heading', { level: 2, name: 'جرّب توصل ردود البحث بترتيب مختلف' })).toBeFocused();
      if (javaScriptEnabled) await expect(practice.locator('#search-practice-current-query')).toContainText('«كام»');
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(back).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

for (const focusElsewhere of [false, true]) {
  test(`the React practice deals with a shifted shared target after late scripts (learner moved: ${focusElsewhere})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, serviceWorkers: 'block', viewport: { width: 320, height: 800 } });
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    try {
      const page = await context.newPage();
      await page.route('**/_next/static/**/*.js', async route => {
        await gate;
        await route.continue();
      });
      await page.goto('/learn/react-components-state#react-search-practice', { waitUntil: 'commit' });
      const target = page.locator('#react-search-practice');
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      // Model an early scroll reset after routing, while the heading retains focus.
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
      await expect(target).not.toBeInViewport();
      if (focusElsewhere) {
        await page.locator('#reader-contents').focus();
        await expect(page.locator('#reader-contents')).toBeFocused();
      }
      release();
      await expect(page.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true })).toBeEnabled();
      await page.evaluate(() => new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))));
      if (focusElsewhere) {
        await expect(page.locator('#reader-contents')).toBeFocused();
        await expect(target).not.toBeInViewport();
      } else {
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        expect(await target.evaluate(node => node.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      }
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
    } finally {
      release();
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`all SRS examples return to their own index rows (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      for (const id of ['srs-last-unit-example', 'srs-trace-evidence-title', 'srs-active-limit-local-lab', 'srs-shared-resource-overlap', 'srs-missing-report-proof', 'srs-observation-case-proof']) {
        const page = await context.newPage();
        await page.goto('/learn/srs#' + id);
        const example = page.locator('section[aria-labelledby="' + id + '"]');
        const heading = example.locator('#' + id);
        await expect(heading).toBeFocused();
        const back = example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس', exact: true });
        const index = page.locator('summary#reader-example-index').locator('..');
        const entry = index.locator('a[href="#' + id + '"]');
        await expect(index).not.toHaveAttribute('open', '');
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/srs#reader-example-index-link-' + id);
        await expect(index).toHaveAttribute('open', '');
        await expect(entry).toBeFocused();
        await expect(entry).toBeInViewport();
        await entry.press('Enter');
        await expect(heading).toBeFocused();
        await expect(page).toHaveURL('/learn/srs#' + id);
        expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({ media: 'print' });
        await expect(back).toBeHidden();
        await page.close();
      }
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test('legacy example summary and direct open anchor both work at 320px, scripts ' + javaScriptEnabled, async ({browser,baseURL}) => {
    const context = await browser.newContext({baseURL, javaScriptEnabled, viewport:{width:320,height:800}});
    try {
      const page = await context.newPage();
      await page.goto('/learn/srs#reader-example-index');
      const summary = page.locator('#reader-example-index');
      const index = summary.locator('..');
      await expect(summary).toBeFocused();
      await expect(index).not.toHaveAttribute('open','');
      await summary.press('Enter');
      await expect(index).toHaveAttribute('open','');
      await summary.press('Enter');
      await expect(index).not.toHaveAttribute('open','');
      const opened = page.locator('#reader-example-index-open');
      await page.getByRole('link',{name:'انتقل لفهرس أمثلة الدرس'}).press('Enter');
      await expect(opened).toBeFocused();
      await expect(index).toHaveAttribute('open','');
      await summary.press('Enter');
      await expect(index).not.toHaveAttribute('open','');
      await page.getByRole('link',{name:'ارجع لفهرس أمثلة الدرس',exact:true}).press('Enter');
      await expect(opened).toBeFocused();
      await expect(index).toHaveAttribute('open','');
      // Reload may preserve/restore focus differently; test a newly opened deep link.
      const direct = await context.newPage();
      await direct.goto('/learn/srs#reader-example-index-open');
      await expect(direct.locator('#reader-example-index-open')).toBeFocused();
      await expect(direct.locator('#reader-example-index').locator('..')).toHaveAttribute('open','');
      await direct.close();
      expect(await page.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('a fresh genuinely offline saved reader opens its example list in one action', async ({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/srs');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();
  await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  await context.setOffline(true);
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  expect((await fresh.goto('/learn/srs'))?.fromServiceWorker()).toBe(true);
  const summary=fresh.locator('#reader-example-index');
  const index=summary.locator('..');
  await expect(index).not.toHaveAttribute('open','');
  await fresh.getByRole('link',{name:'انتقل لفهرس أمثلة الدرس'}).press('Enter');
  await expect(fresh.locator('#reader-example-index-open')).toBeFocused();
  await expect(index).toHaveAttribute('open','');
  await index.getByRole('link',{name:'من قرار المتطلبات إلى اختبار تقدر تراجعه',exact:true}).press('Enter');
  await expect(fresh.locator('#srs-trace-evidence-title')).toBeFocused();
  expect(await fresh.evaluate(()=>localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
