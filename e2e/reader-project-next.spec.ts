import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`after the explanation, project steps, concept check and project review are separate destinations (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      const route = '/learn/project-idea-mvp';
      await page.goto(route);
      const path = page.getByRole('navigation', { name: 'بعد الشرح: طبّق وراجع' });
      await expect(path).toContainText('إجابات فحص المفاهيم ما بتغني عن دليل من مشروعك');
      const steps = path.getByRole('link', { name: 'ارجع لخطوات تطبيق الدرس' });
      const quiz = path.getByRole('link', { name: 'افتح فحص المفاهيم', exact: true });
      const review = path.getByRole('link', { name: 'راجع مخرجات تمرينك' });
      for (const link of [steps, quiz, review]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await steps.press('Enter');
      await expect(page).toHaveURL(route + '#reader-steps');
      await expect(page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك', exact: true })).toBeFocused();
      await quiz.press('Enter');
      await expect(page).toHaveURL(route + '#reader-quiz');
      const conceptCheck = page.locator('h3#reader-quiz');
      await expect(conceptCheck).toBeFocused();
      await expect(conceptCheck).toBeInViewport();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:project-idea-mvp'))).toBeNull();
      await review.press('Enter');
      await expect(page).toHaveURL(route + '#reader-rubric');
      await expect(page.getByRole('heading', { name: 'مراجعة ذاتية لمخرجات التمرين' })).toBeFocused();
      await expect(page.getByRole('heading', { name: 'مخرجات المشروع لمراجعتها' })).toBeVisible();
      const handoff = page.getByRole('region', { name: 'بعد مراجعة أول تمرين: وثّق فكرتك' });
      await expect(handoff).toContainText('كفرضية بدها تحقق، مش كنتيجة');
      const draftLink = handoff.getByRole('link', { name: 'افتح مسودة سياق المشروع الفارغة', exact: true });
      expect((await draftLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.emulateMedia({ media: 'print' });
      await expect(handoff).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
      await draftLink.press('Enter');
      await expect(page).toHaveURL('/templates#starter-project-context');
      const summary = page.locator('#starter-project-context');
      await expect(summary).toBeFocused();
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const draft = summary.locator('..').locator('pre');
      await expect(draft).toContainText('ما نعرفه وما نفترضه');
      await expect(draft).not.toContainText('كفرضية بدها تحقق');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`project steps and checklist each return to the lesson contents (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      const route = '/learn/project-idea-mvp';
      await page.goto(route);
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      const sections = [
        ['reader-steps', 'خطوات التطبيق على مشروعك'],
        ['reader-checklist', 'قائمة تحقق التطبيق'],
      ];
      for (const [id, name] of sections) {
        await contents.locator(`a[href="#${id}"]`).press('Enter');
        await expect(page).toHaveURL(`${route}#${id}`);
        const section = page.getByRole('region', { name, exact: true });
        await expect(section.getByRole('heading', { name, exact: true })).toBeFocused();
        const back = section.getByRole('link', { name: 'الرجوع إلى فهرس الدرس', exact: true });
        expect((await back.boundingBox())?.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(route + '#reader-contents');
        await expect(contents).toBeFocused();
        await expect(contents).toBeInViewport();
        if (javaScriptEnabled) {
          // On an empty profile the reading-place picker comes before the section links.
          const picker = contents.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' }).locator('summary');
          await expect(picker).toBeVisible();
          await page.keyboard.press('Tab');
          await expect(picker).toBeFocused();
        }
        await page.keyboard.press('Tab');
        await expect(contents.getByRole('link', { name: 'خطوات التطبيق', exact: true })).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      for (const [, name] of sections) {
        const section = page.getByRole('region', { name, exact: true });
        await expect(section.getByRole('heading', { name, exact: true })).toBeVisible();
        await expect(section.getByRole('link', { name: 'الرجوع إلى فهرس الدرس', exact: true })).toBeHidden();
      }
    } finally {
      await context.close();
    }
  });
}

const reportPath = 'docs/DATABASE_PERFORMANCE_REPORT.md';
const reportSlug = 'database-performance-engineering';

test('mobile lesson paths stay left to right with exact source text, even without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(`/learn/${reportSlug}#reader-steps`);
    const steps = page.getByRole('region', { name: 'خطوات التطبيق على مشروعك', exact: true });
    const step = steps.getByRole('listitem').filter({ hasText: reportPath });
    const path = step.locator('bdi[dir="ltr"]');
    await expect(path).toHaveText(reportPath);
    expect(await path.evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return range.toString();
    })).toBe(reportPath);
    await expect(page.locator('header code bdi[dir="ltr"]').filter({ hasText: reportPath })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.goto('/learn/integrated-project-qa');
    const arabic = page.locator('header code[dir="auto"]').getByText('قائمة عيوب قابلة لإعادة الإنتاج أو قرار جاهزية مع فجوات معلنة', { exact: true });
    expect(await arabic.evaluate(node => getComputedStyle(node).direction)).toBe('rtl');
  } finally {
    await context.close();
  }
});

test('the quick preview keeps the same file spelling and direction as the full reader', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/');
  const search = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(search).toBeEnabled();
  await search.press('Enter');
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true }).fill('درس ٤٧');
  const card = page.locator('article.topic-card').filter({ has: page.locator(`a[data-catalog-result="${reportSlug}:read"]`) });
  await card.getByRole('button', { name: 'معاينة سريعة' }).press('Enter');
  const dialog = page.getByRole('dialog');
  const step = dialog.getByRole('listitem').filter({ has: page.locator('bdi[dir="ltr"]', { hasText: reportPath }) });
  await expect(step.locator('bdi[dir="ltr"]')).toHaveText(reportPath);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`after reading, continuation jumps within the lesson and does not mark it complete (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const cases = [
        ['project-idea-mvp', 'شوف بطاقة الموضوع التالي', '/learn/discovery-grill-me'],
        ['discovery-grill-me', 'شوف بطاقة الموضوع التالي', '/learn/prd-specification'],
        ['project-portfolio-entry', 'شوف خيارات متابعة مشروعك', null],
      ] as const;
      for (const [slug, label, nextPath] of cases) {
        const route = `/learn/${slug}`;
        await page.goto(route);
        const choice = page.getByRole('navigation', { name: 'بعد الشرح: طبّق وراجع' });
        const jump = choice.getByRole('link', { name: label, exact: true });
        const footer = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
        const back = footer.getByRole('link', { name: 'ارجع لخيارات التطبيق والمراجعة', exact: true });
        for (const link of [jump, back]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const snapshot = () => page.evaluate(() => ({
          readingPlace: localStorage.getItem(`ai-agents-reader-place-v1:${location.pathname.split('/').pop()}`),
          keys: Object.keys(localStorage).filter(key => /checklist|progress/i.test(key)).sort().map(key => [key, localStorage.getItem(key)]),
        }));
        const before = await snapshot();
        await jump.press('Enter');
        const next = footer.getByRole('link', { name: /الموضوع التالي/ });
        if (nextPath) {
          await expect(page).toHaveURL(route + '#reader-next-neighbor');
          await expect(next).toBeFocused();
          await expect(next).toBeInViewport();
          await expect(next).toHaveAttribute('href', nextPath);
          expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        } else {
          await expect(page).toHaveURL(route + '#reader-neighbors');
          await expect(footer).toBeFocused();
          await expect(footer).toBeInViewport();
          await expect(next).toHaveCount(0);
          await expect(footer.getByRole('link', { name: 'قالب أدلة ملف الإنجاز' })).toHaveAttribute('href', '/learn/production#portfolio-evidence');
        }
        await back.press('Enter');
        await expect(page).toHaveURL(route + '#reader-project-next-title');
        await expect(choice.getByRole('heading')).toBeFocused();
        expect(await snapshot()).toEqual(before);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (nextPath) {
          await jump.press('Enter');
          await expect(next).toBeFocused();
          await page.keyboard.press('Enter');
          await expect(page).toHaveURL(nextPath);
        }
      }
    } finally {
      await context.close();
    }
  });
}

test('the review offers only the authored matching blank draft, with scripts off', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const cases = [
      ['discovery-grill-me', 'starter-decisions-log', 'docs/DECISIONS_LOG.md', 'السؤال تحت المفتوح'],
      ['prd-specification', 'starter-prd-review', 'docs/PRD_REVIEW.md', 'التصحيح المقترح'],
      ['design-md-spec', 'starter-design-evidence', 'docs/DESIGN_TOKENS.md', 'القيمة من المصدر المعتمد'],
      ['full-stack-journey-testing', 'starter-test-results', 'docs/TEST_RESULTS.md', 'تطابق المشاهَد مع المتوقع'],
      ['project-handoff-package', 'starter-handoff', 'docs/HANDOFF.md', 'صلاحية الوصول'],
    ] as const;
    let downloads = 0;
    page.on('download', () => downloads++);
    for (const [slug, target, filename, guidance] of cases) {
      await page.goto(`/learn/${slug}#reader-rubric`);
      const card = page.getByRole('region', { name: 'بعد المراجعة: وثّق مخرج مشروعك' });
      await expect(card).toContainText(guidance);
      await expect(card).toContainText('مش نتيجة تقييم أو دليل جاهز');
      const link = card.getByRole('link', { name: `افتح المسودة الفارغة: ${filename}`, exact: true });
      await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
      await expect(link).not.toHaveAttribute('download');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL(`/templates#${target}`);
      const summary = page.locator(`summary#${target}`);
      await expect(summary).toBeFocused();
      const panel = summary.locator('..');
      if (await panel.getAttribute('open') === null) await summary.press('Enter');
      await expect(panel.locator('pre').first()).toContainText('[اسم المشروع]');
    }
    expect(downloads).toBe(0);
    await page.goto('/learn/srs#reader-rubric');
    await expect(page.getByRole('region', { name: 'بعد المراجعة: وثّق مخرج مشروعك' })).toHaveCount(0);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`application steps lead straight to checklist and review without marking progress (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const slug = 'project-idea-mvp';
      const route = '/learn/' + slug;
      await page.goto(route + '#reader-steps');
      const steps = page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك' });
      const actions = page.getByRole('navigation', { name: 'بعد خطوات التطبيق' });
      const checklistLink = actions.getByRole('link', { name: 'افتح قائمة تحقق التطبيق', exact: true });
      const review = actions.getByRole('link', { name: 'راجع ناتج الخطوات', exact: true });
      const localState = () => page.evaluate(slug => [
        localStorage.getItem('application-checklists-v1'),
        localStorage.getItem('ai-agents-reader-place-v1:' + slug),
      ], slug);
      const initial = await localState();
      for (const link of [checklistLink, review]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await checklistLink.press('Enter');
      await expect(page).toHaveURL(route + '#reader-checklist');
      const checklist = page.getByRole('region', { name: 'قائمة تحقق التطبيق', exact: true });
      await expect(checklist.getByRole('heading')).toBeFocused();
      const back = checklist.getByRole('link', { name: 'ارجع من القائمة لخطوات التطبيق', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(route + '#reader-steps');
      await expect(steps).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(checklistLink).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(review).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(route + '#reader-rubric');
      await expect(page.getByRole('heading', { name: 'مراجعة ذاتية لمخرجات التمرين' })).toBeFocused();
      expect(await localState()).toEqual(initial);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(actions).toBeHidden();
      await expect(back).toBeHidden();
      await expect(steps).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the project checklist leads to the same lesson rubric without marking or requiring any item (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const slug of ['project-idea-mvp', 'srs']) {
        const route = '/learn/' + slug;
        await page.goto(route + '#reader-steps');
        const steps = page.getByRole('navigation', { name: 'بعد خطوات التطبيق' });
        await steps.getByRole('link', { name: 'افتح قائمة تحقق التطبيق', exact: true }).press('Enter');
        await expect(page).toHaveURL(route + '#reader-checklist');
        const checklist = page.getByRole('region', { name: 'قائمة تحقق التطبيق', exact: true });
        await expect(checklist.getByRole('heading', { name: 'قائمة تحقق التطبيق', exact: true })).toBeFocused();
        const marks = checklist.getByRole('checkbox');
        const count = await marks.count();
        expect(count).toBeGreaterThan(0);
        if (javaScriptEnabled) {
          await expect(marks.first()).toBeEnabled();
          await marks.first().press('Space');
          await expect(marks.first()).toBeChecked();
        } else await expect(marks.first()).toBeDisabled();
        const snapshot = () => page.evaluate(() => Object.keys(localStorage).filter(key => /checklist|assessment|reader-place/i.test(key))
          .sort().map(key => [key, localStorage.getItem(key)]));
        const before = await snapshot();
        const review = checklist.getByRole('link', { name: 'افتح معايير مراجعة مخرجك', exact: true });
        expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(review).toHaveAccessibleDescription(/مش لازم تحدّد كل البنود.*علامات القائمة مش دليل/);
        await review.press('Enter');
        await expect(page).toHaveURL(route + '#reader-rubric');
        const target = page.getByRole('heading', { name: 'مراجعة ذاتية لمخرجات التمرين', exact: true });
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        expect(await snapshot()).toEqual(before);
        await expect(checklist.locator('input:checked')).toHaveCount(javaScriptEnabled ? 1 : 0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({ media: 'print' });
        await expect(review).toBeHidden();
        await expect(checklist.getByRole('heading', { name: 'قائمة تحقق التطبيق', exact: true })).toBeVisible();
        await page.emulateMedia({ media: 'screen' });
      }
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`project steps and required outputs link directly to each other (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/project-idea-mvp';
      const downloads: string[] = [];
      page.on('download', download => downloads.push(download.suggestedFilename()));
      await page.goto(route + '#reader-steps');
      const steps = page.getByRole('region', { name: 'خطوات التطبيق على مشروعك', exact: true });
      const outputs = page.getByRole('region', { name: 'المخرجات المطلوبة:', exact: true });
      const toOutputs = steps.getByRole('link', { name: 'شوف شو لازم تطلّع من الخطوات', exact: true });
      const toSteps = outputs.getByRole('link', { name: 'افتح خطوات إعداد هالمخرجات', exact: true });
      for (const link of [toOutputs, toSteps]) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      await toOutputs.press('Enter');
      await expect(page).toHaveURL(route + '#reader-outputs');
      await expect(outputs).toBeFocused();
      await expect(outputs).toBeInViewport();
      await expect(outputs.locator('#reader-output-file-docs-project-context-md').getByText('docs/PROJECT_CONTEXT.md', { exact: true })).toBeVisible();
      await expect(outputs.getByRole('link')).toHaveCount(2);
      await expect(outputs.getByRole('link', {name:'ارجع للمختبر التدريبي في الشرح',exact:true})).toHaveAttribute('href','#mvp-journey-local-lab');
      await page.keyboard.press('Tab');
      await expect(toSteps).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(route + '#reader-steps');
      await expect(steps.getByRole('heading')).toBeFocused();
      expect(downloads).toEqual([]);
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:project-idea-mvp'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(toOutputs).toBeHidden();
      await expect(toSteps).toBeHidden();
      await expect(outputs.locator('#reader-output-file-docs-project-context-md').getByText('docs/PROJECT_CONTEXT.md', { exact: true })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`rubric output links reach their own criteria and return without changing ratings (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/project-idea-mvp#reader-rubric');
      const rubric = page.getByRole('region', { name: 'مراجعة ذاتية لمخرجات التمرين', exact: true });
      const projectContext = rubric.locator('#reader-rubric-output-project-context');
      const followup = rubric.locator('#reader-rubric-output-next-topic-input');
      await expect(projectContext).toContainText('docs/PROJECT_CONTEXT.md');
      await expect(followup).toContainText('مخرج مطلوب، لكن ما إله معيار منفصل');
      await expect(followup.getByRole('link')).toHaveCount(0);
      const criteria = projectContext.getByRole('list', { name: 'معايير هذا المخرج' }).getByRole('link');
      await expect(criteria).toHaveCount(2);
      const form = rubric.getByRole('group', { name: 'اكتمال رحلة MVP وحدودها', exact: true });
      if (javaScriptEnabled) await form.getByLabel('اختيارك للتقييم الذاتي').selectOption('in-progress');
      const saved = () => page.evaluate(() => localStorage.getItem('ai-agents-practical-assessments-v1'));
      const before = await saved();
      if (javaScriptEnabled) expect(before).not.toBeNull();
      for (const [name, id] of [['صياغة المشكلة ودليلها', 'idea-mvp-r-problem'], ['اكتمال رحلة MVP وحدودها', 'idea-mvp-r-scope']]) {
        const link = projectContext.getByRole('link', { name: `راجع معيار: ${name}`, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        const legend = rubric.locator(`#reader-rubric-criterion-${id}`);
        await expect(legend).toBeFocused();
        await expect(legend).toBeInViewport();
        await expect(page).toHaveURL(`/learn/project-idea-mvp#reader-rubric-criterion-${id}`);
        const back = rubric.getByRole('group', { name, exact: true }).getByRole('link', { name: 'ارجع لوصف المخرج المرتبط' });
        await expect(back).toHaveAccessibleDescription(/PROJECT_CONTEXT[.]md/);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(projectContext).toBeFocused();
        await expect(page).toHaveURL('/learn/project-idea-mvp#reader-rubric-output-project-context');
      }
      expect(await saved()).toBe(before);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(criteria.first()).toBeHidden();
      await expect(projectContext).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
