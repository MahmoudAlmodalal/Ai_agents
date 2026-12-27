import { AGENT_TASK_REVIEW_FILENAME, AGENT_TASK_REVIEW_STEPS, AGENT_TASK_REVIEW_TEXT, AGENT_TASK_REVIEW_TITLE, AGENT_TASK_REVIEW_SCENARIO, AGENT_TASK_REVIEW_DECISION, AGENT_TASK_STUDENT_FILENAME, AGENT_TASK_STUDENT_TEXT, AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT } from '../src/data/agentTaskReview';
import { LAB_EVIDENCE_ACTIVITY_FILENAME, LAB_EVIDENCE_HOST_TEXT, LAB_EVIDENCE_ROUNDS, LAB_EVIDENCE_STUDENT_FILENAME, LAB_EVIDENCE_STUDENT_TEXT } from '../src/data/labEvidenceActivity';
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { LAB_RUNTIME_GROUPS, LOCAL_LABS, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_STARTING_QUESTIONS, LOCAL_LAB_QUESTION_GROUPS } from '../src/data/localLabs';

const targetGroups = [
  ['01', '01', '01–06'],
  ['02', '04', '07–13'],
  ['03', '06', '14–17'],
  ['04', '07', '18–44'],
  ['05', '15', '45–49'],
  ['06', '17', '50–58'],
] as const;

async function expandProjectGroups(path: import('@playwright/test').Locator) {
  const collapsed = path.locator('article > details.studio-disclosure:not([open]) > summary');
  await expect(collapsed).toHaveCount(18);
  for (const toggle of await collapsed.elementHandles()) await toggle.press('Enter');
  await expect(collapsed).toHaveCount(0);
}

test('six summary stages link to the actual first group and matching topic ranges', async ({ page }) => {
  await page.goto('/learn');
  await expect(page.locator('main header').first()).toContainText('19 مجموعة تفصيلية');
  const navigation = page.getByRole('navigation', { name: 'اختصارات المراحل الست' });
  await expect(navigation.getByRole('link')).toHaveCount(6);
  for (const [stage, group, numbers] of targetGroups) {
    const overview = page.locator(`#overview-stage-${stage}`);
    await expect(navigation.locator(`a[href="#overview-stage-${stage}"]`)).toHaveCount(1);
    await expect(overview.locator('xpath=ancestor::article[1]')).toContainText(numbers);
    await expect(overview.locator('xpath=ancestor::article[1]').getByRole('link', { name: 'افتح بداية المرحلة في الخارطة' }))
      .toHaveAttribute('href', `/start#project-group-${group}`);
  }

  await page.goto('/start#project-path');
  const path = page.getByRole('region', { name: 'مسار مشروعك' });
  await expect(path.getByRole('article')).toHaveCount(19);
  await expandProjectGroups(path);
  await expect(path.locator('li.project-map-lesson-card:visible')).toHaveCount(58);
  for (const [stage, group] of targetGroups) {
    const chapter = path.locator(`#project-group-${group}`);
    await expect(chapter).toHaveCount(1);
    await expect(chapter.locator('xpath=ancestor::article[1]').locator(`a[href="/learn#overview-stage-${stage}"]`)).toHaveCount(1);
  }
});

test('keyboard jumps from overview to detailed data group and returns at 360px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn');
  const shortcut = page.getByRole('navigation', { name: 'اختصارات المراحل الست' }).getByRole('link', { name: /هندسة البيانات/ });
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await shortcut.focus();
  await shortcut.press('Enter');
  const overview = page.locator('#overview-stage-03');
  await expect(overview).toBeFocused();
  await expect(overview).toBeInViewport();
  const go = overview.locator('xpath=ancestor::article[1]').getByRole('link', { name: 'افتح بداية المرحلة في الخارطة' });
  await go.focus();
  await go.press('Enter');
  await expect(page).toHaveURL(/\/start#project-group-06$/);

  const chapter = page.locator('#project-group-06');
  await expect(chapter).toBeInViewport();
  await expect(chapter).toBeFocused();
  const group = chapter.locator('xpath=ancestor::article[1]');
  await expect(group.locator('ol a').first()).toHaveAttribute('href', '/learn/relational-erd-design');
  const back = group.getByRole('link', { name: 'هندسة البيانات', exact: true });
  await back.focus();
  await back.press('Enter');
  await expect(page).toHaveURL(/\/learn#overview-stage-03$/);
  await expect(overview).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test.describe('stage comparisons without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('a shared group returns to its own stage through the first tab stop after the heading', async ({ page }) => {
    await page.goto('/start#project-group-14');
    const heading = page.locator('#project-group-14');
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    for (const [i, [stage, first]] of targetGroups.entries()) {
      const end = Number(targetGroups[i + 1]?.[1] ?? 20);
      for (let number = Number(first); number < end; number++) {
        const id = String(number).padStart(2, '0');
        const group = page.locator(`#project-group-${id}`).locator('xpath=ancestor::article[1]');
        const stageLink = group.locator('a[href^="/learn#overview-stage-"]');
        await expect(stageLink).toHaveCount(1);
        await expect(stageLink).toHaveAttribute('href', `/learn#overview-stage-${stage}`);
        await expect(stageLink.locator('..')).toContainText(id === first ? 'بداية مرحلة' : 'ضمن مرحلة');
      }
    }
    const back = heading.locator('xpath=ancestor::article[1]').getByRole('link', { name: 'التصميم والتنفيذ', exact: true });
    await page.keyboard.press('Tab');
    await expect(back).toBeFocused();
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/learn#overview-stage-04');
    const stage = page.locator('#overview-stage-04');
    await expect(stage).toBeFocused();
    await expect(stage).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('each stage opens its actual group links without making the learner start at the first group', async ({ page }) => {
    await page.goto('/learn#overview-stage-04');
    const groups: string[] = [];
    for (const [stage] of targetGroups) {
      const article = page.locator(`#overview-stage-${stage}`).locator('xpath=ancestor::article[1]');
      const summary = article.locator('summary').filter({ hasText: /^مجموعات/ });
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      const links = summary.locator('..').getByRole('link');
      for (const link of await links.all()) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        groups.push((await link.getAttribute('href'))!);
      }
    }
    expect(groups).toEqual(Array.from({ length: 19 }, (_, i) => `/start#project-group-${String(i + 1).padStart(2, '0')}`));
    const implementation = page.locator('#overview-stage-04').locator('xpath=ancestor::article[1]');
    await implementation.locator('details a[href="/start#project-group-14"]').press('Enter');
    await expect(page).toHaveURL('/start#project-group-14');
    const target = page.locator('#project-group-14');
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the stage overview lets learners skip to the index and return from every stage to its exact shortcut by keyboard', async ({ page }) => {
    await page.goto('/learn');
    await expect(page).toHaveTitle('مسار التعلم الشامل | Ai_agents');
    const jump = page.getByRole('link', { name: 'انتقل مباشرة لاختصارات المراحل' });
    expect((await jump.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    const index = page.locator('#learn-stage-index');
    await jump.press('Enter');
    await expect(page).toHaveURL(/\/learn#learn-stage-index$/);
    await expect(index).toBeFocused();
    await expect(index).toBeInViewport();
    const menu = page.getByRole('navigation', { name: 'اختصارات المراحل الست' });
    const shortcuts = await menu.getByRole('link').all();
    expect(shortcuts).toHaveLength(6);
    for (const [position, shortcut] of shortcuts.entries()) {
      const destination = await shortcut.getAttribute('href');
      expect(destination).toBeTruthy();
      await shortcut.press('Enter');
      const stage = page.locator(destination!);
      await expect(stage).toBeFocused();
      await expect(stage).toBeInViewport();
      const back = stage.locator('xpath=ancestor::article[1]').getByRole('link', { name: 'ارجع لاختصارات المراحل' });
      expect((await back.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(shortcut).toBeFocused();
      await expect(shortcut).toBeInViewport();
      if (position + 1 < shortcuts.length) {
        await page.keyboard.press('Tab');
        await expect(shortcuts[position + 1]).toBeFocused();
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('stage deliverable directions without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('Arabic explanations are not code and real document paths stay left to right', async ({ page }) => {
    await page.goto('/learn#overview-stage-01');
    for (const summary of await page.locator('article > div details.studio-disclosure summary').all()) {
      await summary.press('Enter');
    }
    const first = page.locator('#overview-stage-01').locator('xpath=ancestor::article[1]');
    const prd = first.getByText('docs/PRD.md', { exact: true });
    await expect(prd).toHaveAttribute('dir', 'ltr');
    const deliverable = prd.locator('xpath=ancestor::li[1]');
    await expect(deliverable).toContainText('وثيقة المتطلبات');
    await expect(deliverable.locator('code')).toHaveText('docs/PRD.md');
    await expect(first.getByRole('link', { name: /^افتح الموضوع 01:/ })).toHaveAttribute('href', '/learn/project-idea-mvp');
    await expect(first.getByRole('link', { name: /افتح بداية المرحلة في الخارطة: .+/ })).toHaveAttribute('href', '/start#project-group-01');
    const second = page.locator('#overview-stage-02').locator('xpath=ancestor::article[1]');
    const uml = second.locator('li').filter({ hasText: /مخططات\s+UML/ }).filter({ hasText: 'Use Case' });
    await expect(uml).toBeVisible();
    await expect(uml.locator('code')).toHaveCount(0);
    await expect(uml.locator('bdi[dir="ltr"]').filter({ hasText: /Use Case/ })).toBeVisible();
    for (const code of await page.locator('section[aria-label="المراحل الست للمسار"] article code').all()) {
      const box = await code.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(320);
    }
  });
});

test('all 58 lesson links are available by stage without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn');
    const published: string[] = [];
    for (const [stage, , nums] of targetGroups) {
      const heading = page.locator(`#overview-stage-${stage}`);
      const card = heading.locator('xpath=ancestor::article[1]');
      const summary = card.locator('summary').filter({ hasText: /^كل دروس/ });
      await summary.press('Enter');
      const nav = summary.locator('..').getByRole('navigation');
      const links = nav.locator('ol a[id^="overview-topic-"]');
      const practices = nav.locator('ol a[href^="/learn/practice/"]');
      await expect(nav.locator('ol').getByRole('link')).toHaveCount(await links.count() + await practices.count());
      const [start, end] = nums.split('–').map(Number);
      await expect(links).toHaveCount(end - start + 1);
      for (const link of await links.all()) {
        const url = (await link.getAttribute('href'))!;
        expect(url).toMatch(/^\/learn\/[a-z0-9-]+$/);
        await expect(link).toHaveAttribute('id', `overview-topic-${url.slice(7)}`);
        published.push(url);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      await nav.getByRole('link', { name: 'ارجع لبداية المرحلة' }).press('Enter');
      await expect(heading).toBeFocused();
    }
    await expect(page.locator('ol a[href^="/learn/practice/"]')).toHaveCount(12);
    expect(new Set(published).size).toBe(58);
    expect(published[30]).toBe('/learn/react-components-state');
    const ui = page.getByRole('navigation', { name: 'دروس مرحلة التصميم والتنفيذ' });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await ui.locator('a[href="/learn/react-components-state"]').press('Enter');
    await expect(page).toHaveURL('/learn/react-components-state');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('React');
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`a deep-linked lesson returns to its exact row in the correct stage (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const [source, name, stage, group, another] of [
        ['github-docs-collaboration', 'الفكرة والتوثيق', '01', '03', 'project-idea-mvp'],
        ['mermaid-syntax', 'مسارات المستخدم', '02', '04', 'user-flow-modeling'],
        ['project-portfolio-entry', 'التشغيل والتسليم', '06', '19', 'linux-server-operations'],
      ]) {
        await page.goto(`/learn/${source}`);
        const region = page.getByRole('region', { name: 'موقع الدرس في خارطة المشروع' });
        await expect(region.getByRole('link', { name: `افتح المجموعة ${group} في الخارطة`, exact: true })).toHaveAttribute('href', `/start#project-group-${group}`);
        const stageLink = region.getByRole('link', { name: `اعرض مكان هذا الدرس في مرحلة ${name}`, exact: true });
        await expect(stageLink).toHaveAccessibleDescription(/يحتاج اتصالًا بالإنترنت/);
        expect((await stageLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await stageLink.press('Enter');
        await expect(page).toHaveURL(`/learn#overview-topic-${source}`);
        const summary = page.locator(`#overview-stage-${stage}-lessons`);
        await expect(summary.locator('..')).toHaveAttribute('open', '');
        const currentStage = summary.locator('..').getByRole('navigation', { name: `دروس مرحلة ${name}` });
        const current = currentStage.locator(`#overview-topic-${source}`);
        await expect(current).toHaveAttribute('href', `/learn/${source}`);
        await expect(current).toBeFocused();
        await expect(current).toBeInViewport();
        const following = current.locator('..').locator('xpath=following-sibling::li[1]/a');
        const nextTabStop = await following.count() ? following : currentStage.getByRole('link', { name: 'ارجع لبداية المرحلة' });
        await page.keyboard.press('Tab');
        await expect(nextTabStop).toBeFocused();
        await currentStage.locator(`a[href="/learn/${another}"]`).press('Enter');
        await expect(page).toHaveURL(`/learn/${another}`);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}

test('the end of the learning map points to the production entry check without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn');
    const bridge = page.getByRole('region', { name: 'عندك ميزة جاهزة للفحص؟' });
    await expect(bridge).toContainText('سجّل فحص الربط «لم يُنفّذ»');
    const next = bridge.getByRole('link', { name: 'افتح نقطة بداية المحاضرة ١٤', exact: true });
    expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await next.press('Enter');
    await expect(page).toHaveURL('/learn/production/14#lesson-entry');
    await expect(page.locator('#lesson-entry')).toBeFocused();
    await expect(page.getByText('عندك مواصفة وخطة ومهام، بس لسه ما في كود؟', { exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('each stage links to its own blank draft or reference card without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const resources = [
      ['01', 'افتح مسودة سياق المشروع', '/templates#starter-project-context', /مسودة فارغة/],
      ['02', 'راجع حقول مرجع تدفق المستخدم', '/templates#reference-user-flow', /مش ملفًا للتنزيل/],
      ['03', 'راجع حقول مرجع فحص ERD', '/templates#reference-erd-review', /مش مخطط قاعدة بيانات جاهز/],
      ['04', 'افتح مسودة توثيق أدلة التصميم', '/templates#starter-design-evidence', /مسودة فارغة/],
      ['05', 'افتح مسودة نتائج الاختبار', '/templates#starter-test-results', /مسودة فارغة/],
      ['06', 'افتح قالب فهرس أدلة التسليم', '/learn/production#portfolio-sheet-source', /مش إثبات نشر أو تسليم/],
    ] as const;
    const downloads: string[] = [];
    page.on('download', file => downloads.push(file.suggestedFilename()));
    for (const [id, name, href, description] of resources) {
      await page.goto(`/learn#overview-stage-${id}`);
      const stage = page.locator(`#overview-stage-${id}`).locator('xpath=ancestor::article[1]');
      await stage.locator('details.studio-disclosure summary').press('Enter');
      await expect(stage.getByRole('heading', { name: 'مخرجات تبنيها في مشروعك:' })).toBeVisible();
      const link = stage.getByRole('link', { name, exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(link).toHaveAccessibleDescription(description);
      await link.press('Enter');
      await expect(page).toHaveURL(href);
      const destination = page.locator(href.slice(href.indexOf('#')));
      await expect(destination).toBeInViewport();
      if (href.includes('#reference-')) {
        await expect(destination).toContainText('غير متاح للتنزيل');
        await expect(destination.locator('a[download]')).toHaveCount(0);
      }
      expect(downloads).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`a stage lesson has a direct reading shortcut before the tools (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn#overview-stage-01-lessons');
      const stage = page.locator('#overview-stage-01-lessons');
      await stage.press('Enter');
      await stage.locator('..').locator('#overview-topic-project-idea-mvp').press('Enter');
      await expect(page).toHaveURL('/learn/project-idea-mvp');

      const start = page.locator('.learning-reader-header').getByRole('link', { name: 'ابدأ قراءة الشرح', exact: true });
      const explanation = page.getByRole('region', { name: 'الشرح الكامل' });
      expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await start.evaluate(node => !!(node.compareDocumentPosition(document.querySelector('#reader-save-tools')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
      await start.press('Enter');
      await expect(page).toHaveURL('/learn/project-idea-mvp#reader-explanation');
      await expect(explanation).toBeFocused();
      await expect.poll(() => explanation.evaluate(node => {
        const top = node.getBoundingClientRect().top;
        return top >= (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0) && top < innerHeight;
      })).toBe(true);
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:project-idea-mvp'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(start).toBeHidden();
      await expect(explanation).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`learning overview opens materials only without starting a download (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn');
      const link = page.getByRole('link', { name: 'افتح خيار مواد المسار للمشاركة' });
      await expect(link).toHaveAccessibleDescription(/بدون محاولاتك أو مفضّلتك أو تخصيصاتك/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/dashboard#course-materials-download');
      await expect(page.getByRole('heading', { name: 'مواد للمشاركة' })).toBeFocused();
      await expect(page.getByRole('button', { name: 'تنزيل مواد المسار فقط' })).toHaveAccessibleDescription(/بدون سجلاتك أو تخصيصاتك/);
      if (!javaScriptEnabled) await expect(page.getByTestId('archive-readiness')).toContainText('تنزيل الحزم يحتاج JavaScript');
      const back = page.getByRole('link', { name: 'ارجع لفهرس الدروس', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn#learn-materials-link');
      await expect(link).toBeFocused();
      await expect(link).toBeInViewport();
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}

test('starter filenames open the exact learning destination without scripts or automatic downloads', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    await page.goto('/learn');
    await page.getByRole('link', { name: 'روح للدرس حسب اسم ملف البداية', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn#learn-starter-files');
    const index = page.getByRole('region', { name: 'دروس ملفات البداية الأربعة' });
    await expect(index.getByRole('heading')).toBeFocused();
    await expect(index.getByRole('listitem')).toHaveCount(4);
    await expect(index.getByRole('link', { name: /^شوف مخرجات الدرس / })).toHaveCount(3);
    for (const [file, href] of [
      ['docs/PROJECT_CONTEXT.md', '/learn/project-idea-mvp'],
      ['docs/user-flow.md', '/learn/user-flow-modeling'],
      ['docs/FRONTEND_TASKS.md', '/learn/frontend-architecture-planning'],
      ['qa-evidence.md', '/learn/production/15#qa-evidence-worksheet'],
    ] as const) {
      const link = index.getByRole('link').filter({ has: page.getByText(file, { exact: true }) });
      await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(href);
      await page.goBack();
      await expect(page).toHaveURL('/learn#learn-starter-files');
      const row = index.getByRole('listitem').filter({ has: page.getByText(file, { exact: true }) });
      const outputs = row.getByRole('link', { name: `شوف مخرجات الدرس ${file}`, exact: true });
      if (file === 'qa-evidence.md') {
        await expect(outputs).toHaveCount(0);
      } else {
        await expect(outputs).toHaveAccessibleName(`شوف مخرجات الدرس ${file}`);
        expect((await outputs.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await outputs.press('Enter');
        await expect(page).toHaveURL(href + '#reader-outputs');
        const target = page.getByRole('region', { name: 'المخرجات المطلوبة:' });
        await expect(target).toBeFocused();
        await expect(target.locator('bdi[dir="ltr"]').filter({ hasText: file }).first()).toBeVisible();
        await expect(target).toContainText('مش رابط لتنزيله');
        await expect(target.getByRole('link', { name: 'افتح خطوات إعداد هالمخرجات', exact: true })).toHaveAttribute('href', '#reader-steps');
        await page.goBack();
        await expect(page).toHaveURL('/learn#learn-starter-files');
      }
    }
    expect(downloads).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`the number index opens canonical topics and separates production lectures (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn');
      const toggle = page.getByText('بعرف رقم الموضوع', { exact: true });
      const index = page.getByRole('navigation', { name: 'بعرف رقم الموضوع' });
      const links = index.locator('ol').getByRole('link');
      await expect(index).toBeHidden();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      await expect(links).toHaveCount(58);
      const production = index.getByRole('link', { name: 'افتح فهرس محاضرات الإنتاج بدلًا منه' });
      await expect(production).toHaveAccessibleDescription(/الموضوع ٢٠ عن جرد الشاشات.*المحاضرة ٢٠ عن يوم العرض/);
      await page.keyboard.press('Tab');
      await expect(production).toBeFocused();
      await expect(production).toBeInViewport();
      const ranges = index.getByRole('list', { name: 'اقفز لنطاق الأرقام' }).getByRole('link');
      await expect(ranges).toHaveCount(6);
      await page.keyboard.press('Tab');
      await expect(index.getByRole('link', { name: 'تصفّح المواضيع حسب المرحلة بدل الرقم' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(ranges.first()).toBeFocused();
      const expectedRanges = ['01–10', '11–20', '21–30', '31–40', '41–50', '51–58'];
      for (const [i, range] of expectedRanges.entries()) {
        const shortcut = ranges.nth(i);
        const start = range.slice(0, 2);
        await expect(shortcut).toHaveAccessibleName(`انتقل إلى الأرقام ${range}`);
        await expect(shortcut.locator('bdi')).toHaveAttribute('dir', 'ltr');
        const box = (await shortcut.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
        await shortcut.press('Enter');
        await expect(page).toHaveURL(`/learn#learn-numbered-topic-${start}`);
        const target = links.nth(i * 10);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        await page.keyboard.press('Tab');
        await expect(links.nth(i * 10 + 1)).toBeFocused();
        const group = index.getByRole('region', { name: `المواضيع ${range}`, exact: true });
        await expect(group.locator('ol').getByRole('link')).toHaveCount(i === 5 ? 8 : 10);
        const back = group.getByRole('link', { name: 'ارجع لنفس اختصار النطاق', exact: true });
        await expect(back).toHaveAccessibleDescription(`المواضيع ${range}`);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(`/learn#learn-numbered-range-${start}`);
        await expect(shortcut).toBeFocused();
        await expect(shortcut).toBeInViewport();
      }
      const returnToRanges = index.getByRole('link', { name: 'ارجع لاختصارات الأرقام', exact: true });
      await returnToRanges.press('Enter');
      await expect(index.getByRole('heading', { name: 'اقفز لنطاق الأرقام' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(ranges.first()).toBeFocused();
      await expect(links.first()).toHaveAccessibleName(/^الموضوع 01\s*: .+/);
      const canonical = await page.locator('a[id^="overview-topic-"]').evaluateAll(nodes => nodes.map(node => node.getAttribute('href')));
      const numbered = await links.evaluateAll(nodes => nodes.map(node => ({
        href: node.getAttribute('href'),
        label: node.querySelector('bdi')?.textContent,
        direction: node.querySelector('bdi')?.dir,
        height: node.getBoundingClientRect().height,
        width: node.getBoundingClientRect().width,
      })));
      expect(numbered.map(item => item.href)).toEqual(canonical);
      expect(numbered.map(item => item.label)).toEqual(Array.from({ length: 58 }, (_, i) => String(i + 1).padStart(2, '0')));
      expect(numbered.every(item => item.direction === 'ltr' && item.height >= 44 && item.width >= 44)).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await production.press('Enter');
      const lectures = page.getByRole('region', { name: 'سبع خطوات لتسليم منتج' });
      await expect(lectures).toBeFocused();
      await expect(lectures.locator('#production-lecture-20')).toHaveAttribute('href', '/learn/production/20');

      const backToTopics = lectures.getByRole('link', { name: 'قصدي رقم موضوع أساسي: افتح فهرس المواضيع' });
      expect((await backToTopics.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await backToTopics.press('Enter');
      await expect(page).toHaveURL('/learn#learn-topic-number-index-open');
      await expect(page.locator('#learn-topic-number-index-open')).toBeFocused();
      await expect(index).toBeVisible();
      const topic20 = index.getByRole('link', { name: /^الموضوع 20\s*:/ });
      await expect(topic20).toHaveAccessibleName(/20\s*:.*جرد الشاشات/);
      await topic20.press('Enter');
      await expect(page).toHaveURL('/learn/screen-inventory');
      await expect(page.getByRole('heading', { level: 1 })).toContainText('جرد الشاشات');
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`the lesson footer returns to the exact stage row without browsing the whole overview (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const lesson = '/learn/mermaid-syntax';
      const stageRow = '#overview-topic-mermaid-syntax';
      await page.goto('/learn' + stageRow);
      const row = page.locator(stageRow);
      await expect(row).toBeFocused();
      await row.press('Enter');
      await expect(page).toHaveURL(lesson);
      const footer = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
      const back = footer.getByRole('link', { name: 'ارجع لموضع هذا الدرس في مرحلة مسارات المستخدم', exact: true });
      await expect(back).toHaveAccessibleDescription(/يحتاج اتصالًا بالإنترنت/);
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(footer.getByRole('link', { name: 'افتح فهرس مواضيع المسار', exact: true })).toHaveAttribute('href', '/learn');
      await page.emulateMedia({ media: 'print' });
      await expect(back).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
      if (javaScriptEnabled) {
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
          window.dispatchEvent(new Event('offline'));
        });
        await expect(back).toHaveCount(0);
        await expect(footer.getByRole('link', { name: 'عرض الدروس المحفوظة', exact: true })).toHaveAttribute('href', '/saved');
        await page.evaluate(() => {
          Reflect.deleteProperty(navigator, 'onLine');
          window.dispatchEvent(new Event('online'));
        });
      }
      await back.press('Enter');
      await expect(page).toHaveURL('/learn' + stageRow);
      await expect(row).toBeFocused();
      await expect(row).toBeInViewport();
      const following = row.locator('..').locator('xpath=following-sibling::li[1]/a');
      await page.keyboard.press('Tab');
      await expect(following).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`touch return highlights just the linked lesson row, including in high contrast (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({
      baseURL, javaScriptEnabled, hasTouch: true, viewport: { width: 320, height: 780 },
    });
    try {
      const page = await context.newPage();
      await page.emulateMedia({ forcedColors: 'active' });
      await page.goto('/learn/mermaid-syntax');
      const stageLink = page.getByRole('link', { name: 'اعرض مكان هذا الدرس في مرحلة مسارات المستخدم' });
      expect((await stageLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await stageLink.tap();
      const target = '#overview-topic-mermaid-syntax';
      await expect(page).toHaveURL('/learn' + target);
      const row = page.locator(target);
      const marker = page.getByText('موضع الرابط في الفهرس', { exact: true });
      await expect(row).toBeInViewport();
      await expect(row).toHaveCSS('outline-style', 'solid');
      expect(await row.evaluate(element => Number.parseFloat(getComputedStyle(element).outlineWidth))).toBeGreaterThanOrEqual(2);
      await expect(row).toHaveAccessibleName(/موضع الرابط في الفهرس/);
      await expect(row.getByText('موضع الرابط في الفهرس', { exact: true })).toBeInViewport();
      const visibleMarkers = () => page.getByText('موضع الرابط في الفهرس', { exact: true }).filter({ visible: true });
      await expect(visibleMarkers()).toHaveCount(1);
      const list = page.getByRole('navigation', { name: 'دروس مرحلة مسارات المستخدم' });
      const next = row.locator('..').locator('xpath=following-sibling::li[1]/a');
      await next.focus();
      await expect(next).toBeFocused();
      await expect(visibleMarkers()).toHaveCount(1);
      await expect(next).not.toHaveAccessibleName(/موضع الرابط في الفهرس/);
      await expect(row).toHaveCSS('outline-style', 'solid');
      await list.getByRole('link', { name: 'ارجع لبداية المرحلة' }).tap();
      await expect(page).toHaveURL('/learn#overview-stage-02');
      await expect(marker.filter({ visible: true })).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`switch between stage and number indexes without opening a lesson (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn#learn-stage-index');
      const stageHeading = page.locator('#learn-stage-index');
      const stages = page.getByRole('navigation', { name: 'اختصارات المراحل الست' });
      await expect(stageHeading).toBeInViewport();
      const toNumbers = page.getByRole('link', { name: 'انتقل لفهرس أرقام المواضيع', exact: true });
      expect((await toNumbers.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toNumbers.press('Enter');
      await expect(page).toHaveURL('/learn#learn-topic-number-index-open');
      const summary = page.locator('#learn-topic-number-index');
      await expect(page.locator('#learn-topic-number-index-open')).toBeFocused();
      const details = summary.locator('..');
      await expect(details).toHaveAttribute('open', '');
      const toStages = details.getByRole('link', { name: 'تصفّح المواضيع حسب المرحلة بدل الرقم', exact: true });
      expect((await toStages.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toStages.press('Enter');
      await expect(page).toHaveURL('/learn#learn-stage-index');
      await expect(stageHeading).toBeFocused();
      await expect(stageHeading).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(stages.getByRole('link').first()).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the directory of local labs opens each exact exercise, without starting or downloading anything (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn');
      const jump = page.getByRole('link', { name: 'جرّب مختبرات برمجية على جهازك' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn#learn-local-labs');
      const directory = page.getByRole('region', { name: 'مختبرات برمجية للتشغيل المحلي (56)' });
      await expect(directory.getByRole('heading', { level: 2 })).toBeFocused();
      await expect(directory).toContainText('ما بتشغّل أو تنزّل إشي تلقائيًا');
      await expect(directory).toContainText('نجاح كود التدريب لا يعني أنك اختبرت مشروعك الحقيقي');
      const labs = [
        ['/learn/project-idea-mvp#mvp-journey-local-lab', '01', 'Python 3.11+', 'لا يثبت قيمة المنتج أو اعتماد النطاق أو صلاحيات التطبيق'],
        ['/learn/discovery-grill-me#discovery-decision-local-lab', '02', 'Python 3.11+', 'لا يثبت صحة المصدر أو موافقة حقيقية أو تشغيل وكيل'],
        ['/learn/prd-specification#prd-acceptance-local-lab', '03', 'Python 3.11+', 'لا يثبت أداء المنتج أو رضا المستخدم أو اعتماد المعيار'],
        ['/learn/srs#srs-active-limit-local-lab', '04', 'Python 3.11+', 'لا يثبت صلاحيات التطبيق أو قاعدة البيانات أو سلامة التزامن'],
        ['/learn/git-project-docs#git-ignore-history-local-lab', '05', 'Git 2.32+', 'لا يفحص أسرار مشروعك ولا يمحو التاريخ ولا يرفع إلى GitHub'],
        ['/learn/github-docs-collaboration#github-local-remote-lab', '06', 'Git 2.32+', 'لا يرفع إلى GitHub'],
        ['/learn/user-flow-modeling#user-flow-coverage-local-lab', '08', 'Python 3.11+', 'لا يثبت تنفيذ الواجهة أو الخادم أو حفظ الحجز'],
        ['/learn/conceptual-domain-model#domain-multiplicity-local-lab', '09', 'Python 3.11+', 'لا تثبت قاعدة عمل من العينة أو قيود قاعدة البيانات الحقيقية'],
        ['/learn/use-case-diagram#use-case-relations-local-lab', '11', 'Python 3.11+', 'لا تثبت صلاحيات النظام أو ترتيب الاستدعاءات أو حفظ البيانات'],
        ['/learn/activity-diagram#activity-join-local-lab', '12', 'Python 3.11+', 'لا تثبت تنفيذ التزامن الفعلي أو تسجيل التسليم أو حفظ البيانات'],
        ['/learn/state-diagram#state-transition-local-lab', '13', 'Python 3.11+', 'لا يثبت صلاحيات الخادم أو قاعدة البيانات أو المخزون أو التزامن'],
        ['/learn/relational-erd-design#erd-foreign-key-local-lab', '14', 'SQLite', 'لا يثبت ترحيل PostgreSQL أو قيود المشروع'],
        ['/learn/dbml-dbdiagram-io#dbml-relationship-local-lab', '15', 'Node.js 22+ · npm · @dbml/core@13.1.1', 'لا يثبت عرض المخطط أو مشاركة الرابط أو تشغيل PostgreSQL وقيوده'],
        ['/learn/sequence-diagram-modeling#sequence-message-local-lab', '16', 'Python 3.11+', 'لا يثبت HTTP أو وجود ملف أو تشغيل خدمة أو قاعدة بيانات'],
        ['/learn/class-diagram-design#class-operation-local-lab', '17', 'Python 3.11+', 'لا يثبت تنفيذ العملية أو API أو قاعدة بيانات'],
        ['/learn/ui-ux-roles-navigation#role-navigation-local-lab', '18', 'Browser + JavaScript · HTML', 'لا يثبت تسجيل الدخول أو صلاحيات الخادم أو تنفيذ مسارات التطبيق'],
        ['/learn/ux-blueprint#ux-recovery-local-lab', '19', 'Browser + JavaScript · HTML', 'لا يثبت نجاح API أو الحفظ الدائم أو سلوك قارئ الشاشة الحقيقي'],
        ['/learn/screen-inventory#screen-inventory-local-lab', '20', 'Python 3.11+', 'لا يثبت تنفيذ الإرجاع أو تحديث المخزون أو صلاحيات المستخدم'],
        ['/learn/stitch-reference-screen#reference-refinement-local-lab', '21', 'Python 3.11+', 'لا يثبت تشغيل Stitch أو قياس التصميم الفعلي أو اعتماده'],
        ['/learn/design-system-rules#design-token-local-lab', '22', 'Browser · HTML/CSS · دون JavaScript', 'لا يثبت اعتماد الهوية أو مطابقة WCAG أو تنفيذ واجهة المشروع'],
        ['/learn/interactive-prototype#prototype-return-local-lab', '23', 'Browser + JavaScript · HTML', 'لا يثبت تشغيل Stitch أو صلاحيات التطبيق أو الحفظ الدائم أو اختبار قابلية الاستخدام مع مستخدم'],
        ['/learn/ai-coding-agent#agent-staged-review-local-lab', '24', 'Git 2.32+', 'لا يثبت تشغيل AI أو واجهة أو نشرًا'],
        ['/learn/google-ai-studio#mock-data-review-local-lab', '25', 'Node.js 22+', 'لا يثبت تشغيل AI Studio أو API أو عرض الواجهة أو وجود قاعدة بيانات'],
        ['/learn/agent-skills#skill-version-evidence-local-lab', '26', 'Python 3.11+', 'لا يثبت اكتشاف مهارة أو قراءة وكيل فعلي'],
        ['/learn/mcp-protocol#mcp-tool-result-local-lab', '27', 'Python 3.11+', 'لا يثبت اتصال MCP أو صلاحياته أو قراءة خادم فعلي'],
        ['/learn/stitch-mcp-integration#stitch-handoff-local-lab', '28', 'Python 3.11+', 'لا يثبت اتصال Stitch MCP أو صلاحياته أو جودة التصميم أو اعتماده'],
        ['/learn/design-md-spec#design-contrast-local-lab', '29', 'Browser + JavaScript · HTML', 'لا يثبت مطابقة WCAG الشاملة أو اعتماد اللون أو اختبار مشروع الطالب'],
        ['/learn/typescript-types#ts-json-list-local-lab', '30', 'Node.js 22+', 'لا يثبت API أو عرض React أو فحص TypeScript'],
        ['/learn/react-components-state#react-list-key-identity', '31', 'React 19', 'لا يثبت API أو حفظًا أو سلوك مكونات مشروعك'],
        ['/learn/tailwind-css-responsive#tailwind-focus-order-proof', '32', 'دون JavaScript', 'لا يثبت بناء Tailwind أو إمكانية وصول مشروعك كله'],
        ['/learn/nextjs-app-router#next-navigation-state-example', '33', 'Next.js 15 App Router', 'لا يثبت حفظ البيانات أو سرعة التنقل أو النشر'],
        ['/learn/frontend-architecture-planning#frontend-task-readiness-example', '34', 'Python 3.11+', 'لا يثبت بناءً فعليًا أو اعتماد مراجع أو تنفيذ البطاقة'],
        ['/learn/ui-ux-pro-max-review#ux-contrast-rounding-proof', '35', 'Node.js 22+', 'لا يثبت وصولية الصفحة'],
        ['/learn/spec-kit-workflow#spec-trace-local-lab', '36', 'Python 3.11+', 'لا يثبت تشغيل Spec Kit أو الاتساق الدلالي أو فحص المنتج'],
        ['/learn/frontend-incremental-implementation#frontend-catalog-local-lab', '37', 'JavaScript', 'لا يثبت بناء React أو ربط API أو سباق الردود'],
        ['/learn/python-backend-foundation#python-type-hints-lab', '38', 'Python 3.11+', 'دون حزم أو قاعدة بيانات'],
        ['/learn/postgresql-database-setup#migration-unique-local-lab', '39', 'SQLite', 'لا يثبت ترحيل PostgreSQL أو Django أو Alembic أو التزامن'],
        ['/learn/backend-architecture-api-contracts#api-pagination-tie-local-lab', '40', 'SQLite', 'لا يثبت API أو صلاحياته أو تجميد البيانات'],
        ['/learn/django-backend#django-choices-constraint-proof', '41', 'Django 5.2', 'لا يثبت ترحيلات مشروعك'],
        ['/learn/fastapi-backend#fastapi-strict-contract-proof', '42', 'Pydantic v2', 'لا يثبت اتصال HTTP خارجي'],
        ['/learn/auth-permissions#auth-current-role-local-lab', '43', 'Python 3.11+', 'لا يثبت JWT أو جلسة أو صلاحية endpoint حقيقي'],
        ['/learn/services-selectors#services-transaction-rollback-lab', '44', 'SQLite', 'لا يثبت قفل الصفوف أو التزامن'],
        ['/learn/frontend-backend-integration#fetch-status-local-lab', '45', 'Node.js 22+', 'لا يثبت API المشروع أو جلسة المتصفح'],
        ['/learn/full-stack-journey-testing#test-rejection-snapshot-proof', '46', 'SQLite', 'لا يثبت HTTP أو صلاحيات المشروع'],
        ['/learn/database-performance-engineering#db-query-count-lab', '47', 'SQLite', 'عدّ القراءة لا يثبت سرعة الشاشة'],
        ['/learn/redis-optional-infrastructure#cache-aside-clock-local-lab', '48', 'Python 3.11+', 'لا يختبر Redis أو الشبكة أو التزامن'],
        ['/learn/integrated-project-qa#qa-row-action-name-proof', '49', 'Accessibility Inspector', 'لا يثبت قارئ شاشة محددًا'],
        ['/learn/docker-container-workflow#docker-compose-config-proof', '50', 'Docker Compose', 'لا يثبت تشغيل المحرك'],
        ['/learn/linux-server-operations#linux-umask-local-lab', '51', 'GNU stat', 'لا يثبت وصول حساب الخدمة'],
        ['/learn/vercel-frontend-deployment#next-public-build-proof', '52', 'Next.js App Router', 'لا يثبت نشر Vercel'],
        ['/learn/netlify-frontend-deployment#netlify-deploy-identity-proof', '53', 'Node.js 22+', 'لا يثبت بناء أو نشر Netlify'],
        ['/learn/backend-database-deployment#backend-schema-readiness-proof', '54', 'FastAPI', 'لا يثبت نشر Render'],
        ['/learn/project-operations-runbook#operations-restore-local-lab', '55', 'SQLite', 'لا يثبت تعافي التطبيق أو زمن الإنتاج'],
        ['/learn/project-handoff-package#handoff-clean-clone-proof', '56', 'Git 2.32+', 'لا يثبت رفع GitHub أو صلاحياته'],
        ['/learn/project-demo-day#demo-repeatable-fixture-proof', '57', 'JavaScript', 'لا يثبت API أو حفظًا دائمًا'],
        ['/learn/project-portfolio-entry#portfolio-latency-correctness-proof', '58', 'Python 3.11+', 'لا يثبت قياس HTTP أو سرعة النظام'],
      ] as const;
      await expect(directory.getByRole('listitem')).toHaveCount(labs.length);
      const picker = directory.getByRole('navigation', { name: 'اختَر بيئة المختبر' });
      await page.keyboard.press('Tab');
      await expect(directory.getByRole('link', { name: 'افتح فهرس مختبرات الإنتاج الإضافية', exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      const starterLink = directory.getByRole('link', { name: 'أول تجربة؟ اختَر مختبرًا صغيرًا حسب الأداة اللي عندك' });
      await expect(starterLink).toBeFocused();
      await expect(starterLink).toHaveAttribute('href', '/start#start-local-lab');
      await page.keyboard.press('Tab');
      await expect(picker.getByRole('link').first()).toBeFocused();
      for (const [index, runtime] of LAB_RUNTIME_GROUPS.entries()) {
        const choice = picker.getByRole('link').nth(index);
        const count = [30, 3, 4, 6, 4, 9][index];
        const id = 'learn-lab-runtime-' + runtime.id;
        await expect(choice).toHaveAccessibleName(new RegExp(runtime.label.replace('.', '\\.')));
        expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await choice.press('Enter');
        await expect(page).toHaveURL('/learn#' + id);
        const heading = page.locator('#' + id);
        await expect(heading).toBeFocused();
        const group = heading.locator('..');
        await expect(group.getByRole('listitem')).toHaveCount(count);
        if (runtime.id === 'build') {
          await expect(group).toContainText('لمفاتيح React والتنقل بين صفحات Next.js يكفي أمر dev');
          await expect(group).toContainText('لا تحتاج تثبيت Compose من أجل مختبر React');
        }
        if (runtime.id === 'node') {
          await expect(group).toContainText('تثبيت @dbml/core@13.1.1 في مجلد تدريب مستقل أول مرة');
          await expect(group).toContainText('دون قاعدة بيانات أو خدمة عرض');
        }
        if (runtime.id === 'framework') {
          await expect(group).toContainText('ولا تحتاج تثبيتهما معًا');
          await expect(group).toContainText('بيئة Python افتراضية مستقلة');
        }
        const commands = group.getByLabel('أوامر التحقق من ' + runtime.label);
        if (runtime.commands.length) {
          await expect(commands).toBeHidden();
          await page.keyboard.press('Tab');
          await expect(group.locator('summary')).toBeFocused();
          await group.locator('summary').press('Enter');
          await expect(commands).toBeVisible();
          expect(await commands.textContent()).toBe(runtime.commands.join('\n'));
        } else {
          await expect(commands).toHaveCount(0);
          await expect(group.locator('summary')).toHaveCount(0);
          await expect(group).toContainText('لا تحتاج Terminal أو Node.js');
          await expect(group).toContainText('يعمل بـ HTML/CSS دون JavaScript');
          await expect(group).toContainText('وكذلك مختبر الرموز الدلالية');
          await expect(group).toContainText('البطاقات التي تذكر JavaScript تحتاج تفعيلها');
          await page.keyboard.press('Tab');
          await expect(group.locator('li a').first()).toBeFocused();
        }
        await group.getByRole('link', { name: 'ارجع لاختيار البيئة' }).press('Enter');
        await expect(directory.getByRole('heading', { level: 2 })).toBeFocused();
      }
      for (const [href, number, runtime, limit] of labs) {
        const link = directory.locator(`a[href="${href}"][aria-describedby="learn-lab-scope-${number}"]`);
        await expect(link).toHaveAccessibleName(new RegExp(number));
        await expect(link).toHaveAccessibleDescription(new RegExp(runtime.replaceAll('+', '\\+')));
        await expect(link).toHaveAccessibleDescription(new RegExp(limit));
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const target = page.locator(href.slice(href.indexOf('#')));
        await expect(target).toBeFocused();
        const code = target.locator('..').locator('pre code');
        await expect(code.first()).toBeVisible();
        if (href.includes('#frontend-task-readiness-example')) {
          await expect(code).toHaveCount(1);
          await expect(code.first()).toContainText('contract-review-stale');
          await expect(code.first()).toContainText('card-tests=not-run');
        }
        if (href.includes('#next-navigation-state-example')) {
          await expect(code).toHaveCount(4);
          await expect(code.nth(0)).toContainText('useState(0)');
          await expect(code.nth(2)).toContainText('<Link href="/layout-lab/two"');
          await expect(code.nth(3)).toContainText('<a href="/layout-lab/one"');
        }
        if (href.includes('#tailwind-focus-order-proof')) {
          await expect(code).toHaveCount(1);
          await expect(code.first()).toContainText('flex-direction: row-reverse');
        }
        if (href.includes('#react-list-key-identity')) {
          await expect(code).toHaveCount(2);
          await expect(code.nth(1)).toContainText('export default function Page()');
        }
        if (href.includes('#next-public-build-proof')) {
          await expect(code).toHaveCount(2);
          await expect(code.nth(1)).toContainText('NEXT_PUBLIC_LAB_TARGET=preview-v1 npm run build');
        }
        await expect(target).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        const exercise = target.locator('..');
        const header = page.getByRole('navigation', { name: 'اختصارات قراءة الدرس' });
        const labJump = header.getByRole('link', { name: 'انتقل لمختبر التشغيل المحلي', exact: true });
        const hrefHash = href.slice(href.indexOf('#'));
        await expect(labJump).toHaveAttribute('href', hrefHash);
        await expect(labJump).toHaveAccessibleDescription(new RegExp(runtime.replaceAll('+', '\\+')));
        await expect(labJump).toHaveAccessibleDescription(/لا يشغّل شيئًا ولا يحفظ موضع القراءة/);
        const backToHeader = exercise.getByRole('link', { name: 'ارجع لاختصار المختبر أعلى الدرس', exact: true });
        expect((await backToHeader.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await backToHeader.press('Enter');
        await expect(page).toHaveURL(href.split('#')[0] + '#reader-local-lab-jump');
        await expect(labJump).toBeFocused();
        await expect(labJump).toBeInViewport();
        const jumpBox = (await labJump.boundingBox())!;
        expect(jumpBox.height).toBeGreaterThanOrEqual(44);
        expect(jumpBox.x).toBeGreaterThanOrEqual(0);
        expect(jumpBox.x + jumpBox.width).toBeLessThanOrEqual(320);
        await labJump.press('Enter');
        await expect(page).toHaveURL(href);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        const blank = exercise.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true });
        await expect(blank).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
        expect((await blank.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        // Opening the lesson never starts a download.
        expect(downloads).toBe(0);
        const metadata = LOCAL_LABS.find(lab => href.endsWith('#' + lab.anchor))!;
        await expect(exercise).toContainText(metadata.projectNext);
        await expect(exercise).toContainText(metadata.projectOutput);
        const toOutputs = exercise.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر', exact: true });
        expect((await toOutputs.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await toOutputs.press('Enter');
        await expect(page).toHaveURL(href.split('#')[0] + '#reader-outputs');
        const outputs = page.getByRole('region', { name: 'المخرجات المطلوبة:' });
        await expect(outputs).toBeFocused();
        await expect(outputs).toContainText(metadata.projectOutput);
        await outputs.getByRole('link', { name: 'ارجع للمختبر التدريبي في الشرح' }).press('Enter');
        await expect(page).toHaveURL(href);
        await expect(target).toBeFocused();
        const toCard = exercise.getByRole('link', { name: 'ارجع لنفس المختبر في الفهرس عند الاتصال', exact: true });
        const cardId = 'learn-lab-' + href.split('/')[2].split('#')[0];
        await expect(toCard).toHaveAttribute('href', '/learn#' + cardId);
        expect((await toCard.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await toCard.press('Enter');
        await expect(page).toHaveURL('/learn#' + cardId);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
      }
      await directory.getByRole('link', { name: 'ارجع لاختصار المختبرات' }).press('Enter');
      await expect(jump).toBeFocused();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`problem-first lab shortcuts focus the matching card without executing anything (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-local-labs');
      const directory = page.getByRole('region', { name: 'مختبرات برمجية للتشغيل المحلي (56)' });
      const toggle = directory.getByText('عندك مشكلة محددة؟ اختَر سؤالًا من (46)', { exact: true });
      const nav = directory.getByRole('navigation', { name: 'اختَر المختبر من المشكلة', includeHidden: true });
      await expect(nav).toBeHidden();
      await expect(toggle).toHaveCSS('cursor', 'pointer');
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      await expect(nav.getByRole('link')).toHaveCount(46);
      for (const [index, group] of LOCAL_LAB_QUESTION_GROUPS.entries()) {
        const count = [14, 19, 7, 6][index];
        const region = nav.getByRole('region', { name: group.label + ' (' + count + ')' });
        await expect(region.getByRole('link')).toHaveCount(count);
        const expected = LOCAL_LAB_STARTING_QUESTIONS.filter(item => item.group === group.id).map(item => '#learn-lab-' + item.slug);
        expect(await region.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(expected);
      }
      for (const { slug, question } of LOCAL_LAB_STARTING_QUESTIONS) {
        const targetId = 'learn-lab-' + slug;
        const shortcut = nav.locator(`a[href="#${targetId}"]`);
        // A single text wrapper keeps punctuation within the question's accessible name.
        await expect(shortcut).toHaveAccessibleName(question);
        await expect(shortcut).toHaveAttribute('href', '#' + targetId);
        expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await shortcut.scrollIntoViewIfNeeded();
        await expect(shortcut).toBeInViewport();
        await shortcut.press('Enter');
        await expect(page).toHaveURL('/learn#' + targetId);
        const target = directory.locator('#' + targetId);
        await expect(target).toBeFocused();
        await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
        await expect(target).toBeInViewport();
        const lab = LOCAL_LABS.find(lab => lab.slug === slug)!;
        await expect(target.locator('..')).toContainText(lab.runtime);
        await expect(target).toHaveAttribute('href', `/learn/${slug}#${lab.anchor}`);
        await page.goBack();
        await expect(page).toHaveURL('/learn#learn-local-labs');
        await expect(nav).toBeVisible();
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`numbered lab shortcuts reveal and focus all 56 cards (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-local-labs');
      const directory = page.getByRole('region', { name: 'مختبرات برمجية للتشغيل المحلي (56)' });
      const toggle = directory.getByText('بتعرف رقم الموضوع؟ اختَر من (56) مختبر', { exact: true });
      const nav = directory.getByRole('navigation', { name: 'اختَر المختبر حسب رقم الموضوع', includeHidden: true });
      await expect(nav).toBeHidden();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      await expect(nav.getByRole('link')).toHaveCount(56);
      await expect(toggle.locator('..')).toContainText('وليست أرقام محاضرات الإنتاج');
      const numbers = ['01','02','03','04','05','06','08','09','11','12','13','14','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','51','52','53','54','55','56','57','58'];
      expect(await nav.locator('a > span:first-child bdi').allTextContents()).toEqual(numbers);
      for (const [index, lab] of LOCAL_LABS.entries()) {
        const shortcut = nav.getByRole('link').nth(index);
        const hash = 'learn-lab-' + lab.slug;
        await expect(shortcut).toHaveAttribute('href', '#' + hash);
        await expect(shortcut).toHaveAccessibleName(new RegExp(numbers[index]));
        expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await shortcut.press('Enter');
        await expect(page).toHaveURL('/learn#' + hash);
        const card = directory.locator('#' + hash);
        await expect(card).toBeFocused();
        await expect(card).toBeInViewport();
        await expect(card).toHaveAttribute('href', '/learn/' + lab.slug + '#' + lab.anchor);
        await page.goBack();
        await expect(page).toHaveURL('/learn#learn-local-labs');
        await expect(nav).toBeVisible();
      }
      await toggle.press('Enter');
      await expect(nav).toBeHidden();
      await expect(toggle).toBeFocused();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the blank local lab evidence worksheet can be previewed and downloaded without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    let downloads = 0;
    page.on('download', () => downloads++);
    await page.goto('/learn#learn-local-labs');
    const log = page.getByRole('complementary', { name: 'سجّل دليل مختبر واحد' });
    const download = log.getByRole('link', { name: `تنزيل سجل المختبر الفارغ: ${LOCAL_LAB_LOG_FILENAME}` });
    await expect(download).toHaveAccessibleDescription(/مش تقرير مشروعك الحقيقي/);
    expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(download).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
    const toggle = log.locator('summary').filter({ hasText: /^اقرأ القالب قبل التنزيل$/ });
    const preview = log.getByLabel('نص سجل المختبر الفارغ');
    await expect(preview).toBeHidden();
    await toggle.press('Enter');
    await expect(toggle).toBeFocused();
    await expect(preview).toBeVisible();
    expect(await preview.textContent()).toBe(LOCAL_LAB_LOG);
    expect(downloads).toBe(0);
    const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
    expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
    expect(readFileSync((await file.path())!, 'utf8')).toBe(LOCAL_LAB_LOG);
    expect(downloads).toBe(1);
    await expect(page).toHaveURL('/learn#learn-local-labs');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a directly opened local lab offers the exact blank worksheet without scripts or a network after loading', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/python-backend-foundation');
    const lab = page.locator('#python-type-hints-lab').locator('..');
    const shortcut = page.getByRole('navigation', { name: 'اختصارات قراءة الدرس' }).getByRole('link', { name: 'انتقل لمختبر التشغيل المحلي' });
    await context.setOffline(true);
    await shortcut.press('Enter');
    await expect(page).toHaveURL('/learn/python-backend-foundation#python-type-hints-lab');
    await expect(page.locator('#python-type-hints-lab')).toBeFocused();
    expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:python-backend-foundation'))).toBeNull();
    const blank = lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true });
    const [file] = await Promise.all([page.waitForEvent('download'), blank.press('Enter')]);
    expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
    expect(readFileSync((await file.path())!, 'utf8')).toBe(LOCAL_LAB_LOG);
    await expect(page).toHaveURL('/learn/python-backend-foundation#python-type-hints-lab');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.emulateMedia({ media: 'print' });
    await expect(shortcut).toBeHidden();
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`evidence auction reveals only the chosen answer and downloads the host card on request (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-local-labs');
      await page.getByRole('link', { name: 'جرّب مزاد الدليل: ثلاث جولات مراجعة' }).press('Enter');
      await expect(page).toHaveURL('/learn#learn-lab-evidence-auction');
      const auction = page.getByRole('region', { name: 'مزاد الدليل', exact: true });
      await expect(auction.getByRole('heading', { level: 2 })).toBeFocused();
      await auction.getByText('كيف نلعب أو نراجع لحالنا؟', { exact: true }).press('Enter');
      await expect(auction).toContainText('بدون مال أو رهانات');
      await expect(auction).toContainText('لا أسماء ولا تسليم ولا علامة على الجاهزية');
      const articles = auction.getByRole('article');
      await expect(articles).toHaveCount(3);
      expect(downloads).toBe(0);
      const student = auction.getByRole('link', { name: 'نزّل ورقة الطالب (بدون الإجابات)', exact: true });
      await expect(student).toHaveAccessibleDescription(/بدون مفتاح الإجابة أو سجلاتك.*شارك هذه الورقة وحدها/);
      const studentBox = (await student.boundingBox())!;
      expect(studentBox.width).toBeGreaterThanOrEqual(44);
      expect(studentBox.height).toBeGreaterThanOrEqual(44);
      await context.setOffline(true);
      try {
        const [file] = await Promise.all([page.waitForEvent('download'), student.press('Enter')]);
        expect(file.suggestedFilename()).toBe(LAB_EVIDENCE_STUDENT_FILENAME);
        const content = readFileSync((await file.path())!, 'utf8');
        expect(content).toBe(LAB_EVIDENCE_STUDENT_TEXT);
        for (const round of LAB_EVIDENCE_ROUNDS) {
          expect(content).toContain(round.question);
          expect(content).not.toContain(round.observation);
          expect(content).not.toContain(round.limitation);
        }
      } finally { await context.setOffline(false); }
      expect(downloads).toBe(1);
      await expect(student).toBeFocused();
      for (const [index, round] of LAB_EVIDENCE_ROUNDS.entries()) {
        const article = articles.nth(index);
        await expect(article).toHaveAccessibleName(round.title);
        const toggle = article.locator('summary');
        const answer = article.locator('details > div');
        await expect(answer).toBeHidden();
        expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await toggle.press('Enter');
        await expect(toggle).toBeFocused();
        await expect(answer).toBeVisible();
        await expect(answer.getByRole('link')).toHaveAttribute('href', `/learn/${round.slug}#${round.anchor}`);
        await expect(answer).toContainText('نقطة الملاحظة:');
        await expect(answer).toContainText('نقطة الحدّ:');
        for (let other = 0; other < 3; other++) {
          if (other !== index) await expect(articles.nth(other).locator('details > div')).toBeHidden();
        }
        await toggle.press('Enter');
        await expect(answer).toBeHidden();
      }
      expect(downloads).toBe(1);
      const link = auction.getByRole('link', { name: 'نزّل بطاقة المدرب (تشمل مفتاح الإجابة)', exact: true });
      await expect(link).toHaveAccessibleDescription(/مفتاح الإجابة.*لا توزعها بدل ورقة الطالب/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(file.suggestedFilename()).toBe(LAB_EVIDENCE_ACTIVITY_FILENAME);
      expect(readFileSync((await file.path())!, 'utf8')).toBe(LAB_EVIDENCE_HOST_TEXT);
      expect(downloads).toBe(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await auction.getByRole('link', { name: 'ارجع لفهرس المختبرات' }).press('Enter');
      await expect(page).toHaveURL('/learn#learn-local-labs');
      await expect(page.locator('#learn-local-labs')).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

for (const [width, javaScriptEnabled] of [[320, true], [320, false], [1280, true]] as const) {
  test(`quick routes offer purpose, working destinations and exact return at ${width}px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn');
      const routes = page.getByRole('navigation', { name: 'وين بدك تروح؟' });
      await expect(routes.getByRole('link')).toHaveCount(12);
      await expect(routes.locator('#learn-example-directory')).toHaveAttribute('href', '/learn/examples');
      await expect(routes.locator('#learn-quick-start')).toHaveAttribute('href', '/start#start-route-title');
      await expect(routes.locator('#learn-quick-search')).toHaveAttribute('href', '/#catalog-topic-search');
      for (const link of await routes.getByRole('link').all()) {
        const box = (await link.boundingBox())!;
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
        await expect(link).toHaveAccessibleDescription(/.+/);
      }
      const destinations = [
        ['learn-quick-number', 'learn-topic-number-index-open', 'ارجع لاختصار الأرقام أعلى الصفحة'],
        ['learn-quick-stage', 'learn-stage-index', 'ارجع لاختصار المراحل أعلى الصفحة'],
        ['learn-quick-files', 'learn-starter-files', 'ارجع لاختصار ملفات البداية'],
        ['learn-local-labs-jump', 'learn-local-labs', 'ارجع لاختصار المختبرات'],
        ['learn-diagram-sources-jump', 'learn-diagram-sources', 'ارجع لاختصار مصادر المخططات'],
        ['learn-quick-auction', 'learn-lab-evidence-auction', 'ارجع لاختصار المراجعة أعلى الصفحة'],
        ['learn-quick-production', 'production-callout-title', 'ارجع لاختصار الإنتاج أعلى الصفحة'],
      ] as const;
      for (const [id, target, backName] of destinations) {
        const entry = routes.locator('#' + id);
        await entry.press('Enter');
        await expect(page).toHaveURL('/learn#' + target);
        const destination = page.locator('#' + target);
        await expect(destination).toBeFocused();
        await expect(destination).toBeInViewport();
        const back = page.getByRole('link', { name: backName, exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/learn#' + id);
        await expect(entry).toBeFocused();
        await expect(entry).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      const production = page.getByRole('complementary', { name: 'ابنِ مشروعك خطوة بخطوة، ثم جهّزه للإطلاق' });
      await expect(production.getByRole('link', { name: 'افتح مسار الإنتاج', exact: true })).toHaveAttribute('href', '/learn/production');
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`agent task review connects three pieces of evidence and keeps the decision hidden until requested (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-local-labs');
      const jump = page.getByRole('link', { name: 'جرّب مراجعة مهمة وكيل كاملة' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn#learn-agent-task-review');
      const review = page.getByRole('region', { name: AGENT_TASK_REVIEW_TITLE });
      await expect(review.getByRole('heading', { level: 2 })).toBeFocused();
      await expect(review).toContainText('ولا يشمل دفعًا أو نشرًا');
      await expect(review.getByRole('article')).toHaveCount(3);
      for (const [index, step] of AGENT_TASK_REVIEW_STEPS.entries()) {
        const card = review.getByRole('article').nth(index);
        const link = card.getByRole('link');
        await expect(link).toHaveAttribute('href', `/learn/${step.slug}#${step.anchor}`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/learn/${step.slug}#${step.anchor}`);
        await expect(page.locator('#' + step.anchor)).toBeFocused();
        await page.goBack();
        await expect(page).toHaveURL('/learn#learn-agent-task-review');
      }
      const key = review.locator('details > div');
      await expect(key).toBeHidden();
      expect(downloads).toBe(0);
      const student = review.getByRole('link', { name: 'نزّل ورقة الطالب لمراجعة المهمة (بدون الإجابات)', exact: true });
      const project = review.getByRole('link', { name: 'نزّل قالب مراجعة مهمة مشروعك الفعلي', exact: true });
      await expect(student).toHaveAccessibleDescription(/بدون مفتاح المراجعة.*شارك هذا الملف وحده/);
      await expect(project).toHaveAccessibleDescription(/بدون معطيات BorrowHub أو نتيجة مفترضة/);
      await context.setOffline(true);
      try {
        for (const [link, filename, expected] of [
          [student, AGENT_TASK_STUDENT_FILENAME, AGENT_TASK_STUDENT_TEXT],
          [project, AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT],
        ] as const) {
          const box = (await link.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
          const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
          expect(download.suggestedFilename()).toBe(filename);
          const text = readFileSync((await download.path())!, 'utf8');
          expect(text).toBe(expected);
          expect(text).not.toContain(AGENT_TASK_REVIEW_DECISION);
          for (const step of AGENT_TASK_REVIEW_STEPS) expect(text).not.toContain(step.answer);
          await expect(key).toBeHidden();
          await expect(link).toBeFocused();
        }
      } finally { await context.setOffline(false); }
      expect(AGENT_TASK_STUDENT_TEXT).toContain(AGENT_TASK_REVIEW_SCENARIO);
      expect(AGENT_TASK_PROJECT_TEXT).not.toContain(AGENT_TASK_REVIEW_SCENARIO);
      expect(downloads).toBe(2);
      const reveal = review.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      await expect(key).toContainText('علّق الاعتماد والدفع');
      await expect(key).toContainText('عدم فحص السلوك');
      await expect(key).toContainText('لا ترجع الملف كاملًا');
      await reveal.press('Enter');
      await expect(key).toBeHidden();
      await expect(review.getByRole('complementary')).toContainText('حقول فارغة');
      expect(downloads).toBe(2);
      const [file] = await Promise.all([page.waitForEvent('download'), review.getByRole('link', { name: 'نزّل ورقة مراجعة المهمة (تشمل الإجابة)' }).press('Enter')]);
      expect(file.suggestedFilename()).toBe(AGENT_TASK_REVIEW_FILENAME);
      expect(readFileSync((await file.path())!, 'utf8')).toBe(AGENT_TASK_REVIEW_TEXT);
      expect(downloads).toBe(3);
      await review.getByRole('link', { name: 'ارجع لاختصار مراجعة المهمة' }).press('Enter');
      await expect(page).toHaveURL('/learn#learn-agent-task-jump');
      await expect(jump).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const [width, javaScriptEnabled] of [[320, true], [320, false], [1280, true]] as const) {
  test(`all project map lesson actions are distinct and reachable (width ${width}, scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#project-path');
      const path = page.getByRole('region', { name: 'مسار مشروعك' });
      const cards = path.locator('.project-map-lesson-card');
      await expect(cards).toHaveCount(58);
      await expandProjectGroups(path);
      const names = new Set<string>();
      for (const card of await cards.all()) {
        const primary = card.locator('[data-project-card-link]');
        const action = card.getByRole('link', { name: /^فتح الموضوع مباشرة: / });
        await expect(action).toHaveCount(1);
        const href = await primary.getAttribute('href');
        await expect(action).toHaveAttribute('href', href!);
        const name = await action.getAttribute('aria-label');
        expect(name).toMatch(/^فتح الموضوع مباشرة: \d{2} · /);
        names.add(name!);
        const box = (await action.boundingBox())!;
        const cardBox = (await card.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(Math.max(0, cardBox.x));
        expect(box.x + box.width).toBeLessThanOrEqual(Math.min(width, cardBox.x + cardBox.width));
      }
      expect(names.size).toBe(58);
      const home = page.getByRole('link', { name: /العودة إلى الرئيسية/ });
      expect((await home.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const resources = path.getByRole('navigation', { name: 'مراجع مسار المشروع' });
      await expect(resources.getByRole('link')).toHaveCount(4);
      for (const link of await resources.getByRole('link').all()) {
        const box = (await link.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width).toBeLessThanOrEqual(width);
        await link.focus();
        await expect(link).toBeFocused();
      }
      const firstLesson = cards.first().getByRole('link', { name: /^فتح الموضوع مباشرة: / });
      await firstLesson.press('Enter');
      await expect(page).toHaveURL('/learn/project-idea-mvp');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    } finally { await context.close(); }
  });
}
