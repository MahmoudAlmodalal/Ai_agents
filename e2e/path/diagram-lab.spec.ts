import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

test('the diagram guide marks an undocumented clock as unresolved without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-undocumented-clock');
    const question = page.locator('#diagram-guide-undocumented-clock');
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer.getByText(/انتقالًا مقترحًا من «بانتظار الاستلام»/)).toBeVisible();
    await expect(answer).toContainText('تمام ٤٨ ساعة');
    await expect(answer).toContainText('ما بحسم أيّهما تستخدم');
    await expect(answer).toContainText('من الإرسال: مرّت ٥٠ ساعة');
    await expect(answer).toContainText('من الموافقة: مرّت ٢٦ ساعة');
    await expect(answer).toContainText('نتيجتان مشروطتان، مش قرار');
    await expect(answer).toContainText('قبل الحدّ وعنده وبعده');
    const link = answer.getByRole('link', { name: 'افتح تمرين التحقق من بداية مهلة الاستلام' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL('/borrowhub#borrowhub-case-pickup-start-unknown');
    await expect(page.getByRole('heading', { name: 'مهلة الاستلام وبدايتها مش واضحة', exact: true })).toBeInViewport();
  } finally {
    await context.close();
  }
});

test.describe('Ticket 21 / 25: Diagram Lab (مختبر المخططات الثمانية) E2E Journey', () => {
  test.beforeEach(async ({ context }) => {
    // Grant clipboard permissions for copy tests
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  test('Diagram Lab page loads with hero, title, breadcrumbs and metrics', async ({ page }) => {
    await page.goto('/learn/diagram-lab');

    // Title and Breadcrumb
    await expect(page.locator('h1')).toContainText('مختبر المخططات الثمانية');
    const breadcrumb = page.locator('nav[aria-label="مسار الصفحة"]');
    await expect(breadcrumb).toBeVisible();
    await expect(breadcrumb).toContainText('مسار التعلم');
    await expect(breadcrumb).toContainText('مختبر المخططات الثمانية');

    // Metrics strip in header
    const hero = page.getByTestId('diagram-lab-hero');
    await expect(hero).toBeVisible();
    await expect(hero.locator('text=مخططات معمارية').first()).toBeVisible();
    await expect(hero.locator('text=عائلات رسم').first()).toBeVisible();
    await expect(hero.locator('text=محررات حية معتمدة').first()).toBeVisible();
    await expect(hero.locator('text=مواضيع منشورة بالمسار').first()).toBeVisible();
  });

  test('practice distinguishes message order from state changes and opens the exact diagram', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/learn/diagram-lab');
    const practice = page.getByRole('region', { name: 'لنفس رحلة الاستعارة: تختار Sequence ولا State؟' });
    const messages = practice.getByRole('group', { name: 'مين يرسل النتيجة للطالب؟' });
    const lifecycle = practice.getByRole('group', { name: 'متى يتحول الطلب إلى نشط؟' });
    const sequence = messages.getByRole('button', { name: 'Sequence', exact: true });
    await expect(messages.getByRole('status')).toBeEmpty();
    await messages.getByRole('button', { name: 'State', exact: true }).press('Enter');
    await expect(messages.getByRole('status')).toContainText('مين يرسل الرسالة لمين');
    await expect(messages.getByRole('link')).toHaveCount(0);
    await sequence.press('Enter');
    await expect(sequence).toHaveAttribute('aria-pressed', 'true');
    await expect(messages.getByRole('status')).toContainText('ترتيب إرسالها والرد عليها');
    await expect(lifecycle.getByRole('status')).toBeEmpty();
    await expect(messages.getByRole('link', { name: 'افتح بطاقة Sequence' })).toHaveAttribute('href', '#diagram-sequence');

    await lifecycle.getByRole('button', { name: 'State', exact: true }).press('Enter');
    await expect(lifecycle.getByRole('status')).toContainText('الموافقة وحدها ما بتخليه «نشط»');
    const filters = page.getByRole('group', { name: 'تصفية المخططات حسب الصيغة' });
    const dbml = filters.getByRole('button', { name: 'DBML (1)', exact: true });
    await dbml.click();
    await expect(dbml).toHaveAttribute('aria-pressed', 'true');
    const target = page.getByRole('article', { name: /مخطط الحالات ودورة حياة الكيانات/ });
    await expect(target).toHaveCount(0);
    await lifecycle.getByRole('link', { name: 'افتح بطاقة State' }).press('Enter');
    await expect(page).toHaveURL(/#diagram-state$/);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await expect(filters.getByRole('button', { name: 'الكل (8)' })).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await page.reload();
    await expect(lifecycle.getByRole('status')).toBeEmpty();
  });

  test('All 8 diagram types are present with core questions, purposes and families', async ({ page }) => {
    await page.goto('/learn/diagram-lab');

    // Expected 8 diagrams
    const expectedDiagrams = [
      { id: 'user-flow', title: 'User Flow', question: 'ماذا يفعل المستخدم وبأي ترتيب؟', family: 'Mermaid' },
      { id: 'domain-model', title: 'Domain Model', question: 'ما مفاهيم العمل وعلاقاتها؟', family: 'Mermaid' },
      { id: 'use-case', title: 'Use Case', question: 'من المستخدم وما الذي يحق له فعله؟', family: 'PlantUML' },
      { id: 'activity', title: 'Activity', question: 'ما سير العملية وقراراتها؟', family: 'Mermaid' },
      { id: 'sequence', title: 'Sequence', question: 'من يرسل ماذا ولمن وبأي ترتيب؟', family: 'Mermaid' },
      { id: 'state', title: 'State', question: 'ما حالات الكائن ومتى تتغير؟', family: 'Mermaid' },
      { id: 'class', title: 'Class', question: 'ما الكلاسات وعلاقاتها التصميمية؟', family: 'Mermaid' },
      { id: 'erd', title: 'ERD', question: 'كيف تنظم بيانات النظام وجداولها؟', family: 'DBML' },
    ];

    for (const d of expectedDiagrams) {
      const card = page.locator(`article#diagram-${d.id}`);
      await expect(card).toBeVisible();
      await expect(card).toContainText(d.title);
      await expect(card).toContainText(d.question);
      await expect(card).toContainText(`عائلة ${d.family}`);
      await expect(card.locator('text=الغرض الهندسي الأساسي:')).toBeVisible();
      await expect(card.locator('text=متى تختار هذا المخطط؟')).toBeVisible();
    }
  });

  test('Mermaid supported diagrams render live SVG in the viewport', async ({ page }) => {
    await page.goto('/learn/diagram-lab');

    // User Flow card (Mermaid flowchart)
    const userFlowCard = page.locator('article#diagram-user-flow');
    await expect(userFlowCard).toBeVisible();
    const svg = userFlowCard.locator('svg[id^="mermaid-"]').first();
    await userFlowCard.getByRole('tabpanel', { name: /المعاينة البصرية/ }).scrollIntoViewIfNeeded();
    await expect(svg).toBeVisible();

    const activity = page.locator('article#diagram-activity');
    const activitySvg = activity.locator('svg[id^="mermaid-"]').first();
    await activity.getByRole('tabpanel', { name: /المعاينة البصرية/ }).scrollIntoViewIfNeeded();
    await expect(activitySvg).toBeVisible();
    await expect(activitySvg).toContainText('تسجيل التلف دون زيادة للمتاح');
    await expect(activitySvg).toContainText('زيادة الكمية المتاحة');
    await expect(activitySvg).toContainText('تسجيل الطلب كمُرجع');
    await expect(activitySvg).not.toContainText('غرامة');

    // Sequence Diagram card (Mermaid sequenceDiagram)
    const seqCard = page.locator('article#diagram-sequence');
    await expect(seqCard).toBeVisible();
    const seqSvg = seqCard.locator('svg[id^="mermaid-"]').first();
    await seqCard.getByRole('tabpanel', { name: /المعاينة البصرية/ }).scrollIntoViewIfNeeded();
    await expect(seqSvg).toBeVisible();

    // State Diagram card (Mermaid stateDiagram-v2)
    const stateCard = page.locator('article#diagram-state');
    await expect(stateCard).toBeVisible();
    const stateSvg = stateCard.locator('svg[id^="mermaid-"]').first();
    await stateCard.getByRole('tabpanel', { name: /المعاينة البصرية/ }).scrollIntoViewIfNeeded();
    await expect(stateSvg).toBeVisible();
    await expect(stateSvg).toContainText('لا تسليم مؤكد ضمن المهلة');
    await expect(stateSvg).toContainText('تسجيل التلف إن وجد');
    await expect(stateSvg).not.toContainText('تسوية');
  });

  test('Mermaid waits for the live preview to approach the mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 600 });
    await page.goto('/learn/diagram-lab');
    const flow = page.locator('article#diagram-user-flow');
    const preview = flow.getByRole('tabpanel', { name: /المعاينة البصرية/ });
    const svg = preview.locator('svg[id^="mermaid-"]');
    expect(await preview.evaluate(node => node.getBoundingClientRect().top - innerHeight)).toBeGreaterThan(120);
    await expect(preview).toContainText('تُحمّل المعاينة عند الاقتراب من المخطط.');
    await expect(svg).toHaveCount(0);

    await preview.scrollIntoViewIfNeeded();
    await expect(svg).toBeVisible();
    const state = page.locator('article#diagram-state').getByRole('tabpanel', { name: /المعاينة البصرية/ });
    await expect(state.locator('svg[id^="mermaid-"]')).toHaveCount(0);
    await state.scrollIntoViewIfNeeded();
    await expect(state.locator('svg[id^="mermaid-"]')).toBeVisible();
  });

  test('Mermaid still renders when the browser has no IntersectionObserver', async ({ page }) => {
    await page.addInitScript(() => { Reflect.deleteProperty(window, 'IntersectionObserver'); });
    await page.goto('/learn/diagram-lab');
    const first = page.locator('article#diagram-user-flow').getByRole('tabpanel', { name: /المعاينة البصرية/ });
    await expect(first.locator('svg[id^="mermaid-"]')).toBeVisible();
  });

  test('Non-Mermaid diagrams (PlantUML & DBML) show source and dedicated editor without executing in Mermaid', async ({ page }) => {
    await page.goto('/learn/diagram-lab');

    // 1. PlantUML (Use Case)
    const useCaseCard = page.locator('article#diagram-use-case');
    await expect(useCaseCard).toBeVisible();

    // Must NOT execute or render in Mermaid (zero mermaid-rendered SVGs)
    await expect(useCaseCard.locator('svg[id^="mermaid-"]')).toHaveCount(0);

    // Displays external editor notice
    await expect(useCaseCard).toContainText('عائلة PlantUML — محرك خارجي متخصص');
    await expect(useCaseCard).toContainText('PlantText');

    // Has editor link to PlantText
    const plantTextLink = useCaseCard.locator('a[href*="planttext.com"]').first();
    await expect(plantTextLink).toBeVisible();

    // Switch to Engine Boundary tab and verify grounded error state
    const boundaryTab = useCaseCard.getByRole('tab', { name: /حدود المحرك/ });
    await boundaryTab.click();
    await expect(useCaseCard).toContainText('الحد الهندسي الفاصل');
    await expect(useCaseCard).toContainText('محاكاة خطأ المحرك');

    const toggleErrorBtn = useCaseCard.getByRole('button', { name: 'عرض الخطأ الصياغي' });
    await toggleErrorBtn.click();
    await expect(useCaseCard.locator('pre').filter({ hasText: '@startuml' }).first()).toBeVisible();

    // 2. DBML (ERD)
    const erdCard = page.locator('article#diagram-erd');
    await expect(erdCard).toBeVisible();
    await expect(erdCard.locator('svg[id^="mermaid-"]')).toHaveCount(0);
    await expect(erdCard).toContainText('عائلة DBML — محرك خارجي متخصص');
    await expect(erdCard).toContainText('dbdiagram.io');

    const dbdiagramLink = erdCard.locator('a[href*="dbdiagram.io"]').first();
    await expect(dbdiagramLink).toBeVisible();
  });

  test('Copy code button triggers copy feedback and clipboard update', async ({ page }) => {
    await page.goto('/learn/diagram-lab');

    const userFlowCard = page.locator('article#diagram-user-flow');
    const copyBtn = userFlowCard.getByRole('button', { name: /نسخ كود/ }).first();
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();

    await expect(userFlowCard.locator('text=تم النسخ ✓').first()).toBeVisible();
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    await userFlowCard.getByRole('tab', { name: /كود المصدر/ }).click();
    expect(clipboard).toBe(await userFlowCard.locator('pre code').textContent());
  });

  test('blocked clipboard offers the active source for manual selection without reporting success', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => { throw new DOMException('Blocked', 'NotAllowedError'); } },
      });
      document.execCommand = () => false;
    });
    await page.goto('/learn/diagram-lab');
    const erd = page.locator('article#diagram-erd');
    const copy = erd.getByRole('button', { name: /نسخ كود/ });
    const manual = erd.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي' });
    await copy.click();
    await expect(erd.getByRole('status', { name: 'حالة النسخ' })).toContainText('تعذّر النسخ التلقائي');
    await expect(erd.getByText('تم النسخ ✓', { exact: true })).toHaveCount(0);
    await expect(erd.getByRole('tab', { name: 'المحرر المعتمد' })).toHaveAttribute('aria-selected', 'true');
    await expect(manual).toHaveValue(/^Table /);
    await expect(manual).toBeFocused();
    expect(await manual.evaluate((field: HTMLTextAreaElement) => [field.selectionStart, field.selectionEnd])).toEqual([0, (await manual.inputValue()).length]);

    const mermaid = erd.getByRole('button', { name: 'Mermaid', exact: true });
    await mermaid.click();
    await expect(mermaid).toHaveAttribute('aria-pressed', 'true');
    await expect(manual).toHaveCount(0);
    await copy.click();
    await expect(manual).toHaveValue(/^erDiagram/);
    await expect(manual).toBeFocused();
  });

  test('a late clipboard result does not label the new diagram variant as copied', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: () => new Promise<void>(resolve => {
          Reflect.set(window, '__finishOldDiagramCopy', resolve);
        }) },
      });
    });
    await page.goto('/learn/diagram-lab');
    await expect(page.getByText(/المقارنة الجانبية تحتاج JavaScript/)).toHaveCount(0);
    const erd = page.locator('article#diagram-erd');
    await erd.getByRole('button', { name: /نسخ كود/ }).click();
    await expect.poll(() => page.evaluate(() => typeof Reflect.get(window, '__finishOldDiagramCopy'))).toBe('function');
    const mermaid = erd.getByRole('button', { name: 'Mermaid', exact: true });
    await mermaid.click();
    await expect(mermaid).toHaveAttribute('aria-pressed', 'true');
    await page.evaluate(async () => {
      Reflect.get(window, '__finishOldDiagramCopy')();
      await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    });
    await expect(erd.getByRole('status', { name: 'حالة النسخ' })).toBeEmpty();
    await expect(erd.getByText('تم النسخ ✓', { exact: true })).toHaveCount(0);
  });

  test('direct ERD link keeps DBML independent, explains scope, and changes editor with the format', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/learn/diagram-lab#diagram-erd');
    const erd = page.locator('article#diagram-erd');
    const primaryEditor = erd.getByRole('link', { name: 'فتح الصيغة الحالية في dbdiagram.io Database Designer' });
    await expect(primaryEditor).toHaveAttribute('href', 'https://dbdiagram.io/');
    const guide = erd.getByRole('link', { name: 'افتح درس ١٥: نموذج BorrowHub الكامل وقيود المخزون' });
    await expect(guide).toHaveAttribute('href', '/learn/dbml-dbdiagram-io');
    const copy = erd.getByRole('button', { name: 'نسخ كود ERD', exact: true });
    await expect(copy).toHaveAccessibleDescription(/لا يتضمن كل عدّادات المخزون/);
    const codeTab = erd.getByRole('tab', { name: /كود المصدر/ });
    await codeTab.click();
    await expect(erd.locator('pre code')).toContainText('Table equipment');
    await expect(erd.locator('svg[id^="mermaid-"]')).toHaveCount(0);
    await copy.click();
    await expect(erd.getByRole('status', { name: 'حالة النسخ' })).toContainText('تم نسخ');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/^Table users/);

    await erd.getByRole('button', { name: 'Mermaid', exact: true }).click();
    const alternativeEditor = erd.getByRole('link', { name: 'فتح الصيغة الحالية في Mermaid Live Editor', exact: true });
    await expect(alternativeEditor).toHaveAttribute('href', 'https://mermaid.live/');
    await expect(alternativeEditor).toHaveAttribute('rel', 'noopener noreferrer');
    await expect(primaryEditor).toHaveCount(0);
    await expect(erd.locator('pre code')).toContainText('erDiagram');
    const preview = erd.getByRole('tab', { name: /المعاينة البصرية/ });
    await preview.click();
    const panel = erd.getByRole('tabpanel', { name: /المعاينة البصرية/ });
    await panel.scrollIntoViewIfNeeded();
    await expect(panel.locator('svg[id^="mermaid-"]')).toBeVisible();

    await guide.click();
    await expect(page).toHaveURL(/\/learn\/dbml-dbdiagram-io\/?$/);
    await expect(page.getByRole('heading', { name: /كود DBML الكامل والجاهز للنسخ/ })).toBeVisible();
  });

  test('downloads the exact active diagram source as a local text file', async ({ page, context }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/learn/diagram-lab#diagram-erd');
    const erd = page.locator('article#diagram-erd');
    await erd.getByRole('tab', { name: /كود المصدر/ }).click();
    await context.setOffline(true);

    async function verify(article: typeof erd, family: string, filename: string, expected: RegExp) {
      const link = article.getByRole('link', { name: new RegExp(`تنزيل مصدر .* بصيغة ${family}`) });
      const code = await article.locator('pre code').textContent();
      expect(code).toMatch(expected);
      await expect(link).toHaveAttribute('download', filename);
      await expect(link).toHaveAttribute('href', /^blob:/);
      await link.focus();
      const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
      expect(download.suggestedFilename()).toBe(filename);
      expect(await download.failure()).toBeNull();
      expect(await readFile(await download.path(), 'utf8')).toBe(code);
      await expect(link).toBeFocused();
    }

    await verify(erd, 'DBML', 'erd.dbml', /^Table users/);
    await erd.getByRole('button', { name: 'Mermaid', exact: true }).press('Enter');
    await expect(erd.getByRole('link', { name: /تنزيل مصدر .* بصيغة DBML/ })).toHaveCount(0);
    await verify(erd, 'Mermaid', 'erd.mmd', /^erDiagram/);
    await expect(erd.getByRole('status', { name: 'حالة النسخ' })).toBeEmpty();

    const plantuml = page.locator('article#diagram-use-case');
    await plantuml.getByRole('tab', { name: /كود المصدر/ }).click();
    await verify(plantuml, 'PlantUML', 'use-case.puml', /^@startuml/);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test('keeps real source copying available if the browser refuses local download URLs', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      Object.defineProperty(URL, 'createObjectURL', {
        value: () => { throw new DOMException('Blocked local URL', 'NotSupportedError'); },
      });
    });
    await page.goto('/learn/diagram-lab#diagram-erd');
    const erd = page.locator('article#diagram-erd');
    await erd.getByRole('tab', { name: /كود المصدر/ }).click();
    const source = await erd.locator('pre code').textContent();
    expect(source).toMatch(/^Table users/);
    await expect(erd.getByRole('link', { name: /تنزيل مصدر/ })).toHaveCount(0);
    await erd.getByRole('button', { name: 'نسخ كود ERD', exact: true }).click();
    await expect(erd.getByRole('status', { name: 'حالة النسخ' })).toContainText('تم نسخ');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
    const warning = erd.getByText(/المتصفح ما قدر يجهّز ملف/);
    await expect(warning).toContainText('erd.dbml');
    await expect(warning.locator('bdi')).toHaveAttribute('dir', 'ltr');
    await erd.getByRole('button', { name: 'Mermaid', exact: true }).press('Enter');
    await expect(warning).toContainText('erd.mmd');
    await expect(warning).not.toContainText('erd.dbml');
    await expect(erd.getByRole('link', { name: /تنزيل مصدر/ })).toHaveCount(0);
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
        writeText: async () => { throw new DOMException('Denied', 'NotAllowedError'); },
      } });
    });
    await erd.getByRole('button', { name: 'نسخ كود ERD', exact: true }).press('Enter');
    const status = erd.getByRole('status', { name: 'حالة النسخ', exact: true });
    await expect(status).toContainText('تعذّر النسخ التلقائي');
    await expect(status).not.toContainText('نزّل المصدر');
    await expect(erd.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي' })).toHaveValue(await erd.locator('pre code').textContent() ?? '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('Diagram cards link directly to published topics in the path', async ({ page }) => {
    await page.goto('/learn/diagram-lab');

    // Check all 8 topic links exist and point to valid /learn/[slug] routes
    const expectedLinks = [
      { id: 'user-flow', expectedUrl: '/learn/user-flow-modeling' },
      { id: 'domain-model', expectedUrl: '/learn/conceptual-domain-model' },
      { id: 'use-case', expectedUrl: '/learn/use-case-diagram' },
      { id: 'activity', expectedUrl: '/learn/activity-diagram' },
      { id: 'sequence', expectedUrl: '/learn/sequence-diagram-modeling' },
      { id: 'state', expectedUrl: '/learn/state-diagram' },
      { id: 'class', expectedUrl: '/learn/class-diagram-design' },
      { id: 'erd', expectedUrl: '/learn/relational-erd-design' },
    ];

    for (const linkInfo of expectedLinks) {
      const card = page.locator(`article#diagram-${linkInfo.id}`);
      const topicLink = card.locator(`a[href="${linkInfo.expectedUrl}"]`).first();
      await expect(topicLink).toBeVisible();
    }

    // Click User Flow topic link and verify navigation
    const userFlowTopicLink = page.locator('article#diagram-user-flow a[href="/learn/user-flow-modeling"]').first();
    await userFlowTopicLink.click();
    await expect(page).toHaveURL(/.*\/learn\/user-flow-modeling/);
    await expect(page.locator('h1')).toContainText('User Flow');
  });

  test('Family filters filter cards count correctly', async ({ page }) => {
    await page.goto('/learn/diagram-lab');
    await expect(page.getByText(/المقارنة الجانبية تحتاج JavaScript/)).toHaveCount(0);

    // Filter Mermaid (6)
    const mermaidFilter = page.getByRole('button', { name: 'Mermaid (6)' });
    await mermaidFilter.click();
    await expect(page.locator('article[id^="diagram-"]')).toHaveCount(6);

    // Filter PlantUML (1)
    const plantFilter = page.getByRole('button', { name: 'PlantUML (1)' });
    await plantFilter.click();
    await expect(page.locator('article[id^="diagram-"]')).toHaveCount(1);
    await expect(page.locator('article#diagram-use-case')).toBeVisible();

    // Filter DBML (1)
    const dbmlFilter = page.getByRole('button', { name: 'DBML (1)' });
    await dbmlFilter.click();
    await expect(page.locator('article[id^="diagram-"]')).toHaveCount(1);
    await expect(page.locator('article#diagram-erd')).toBeVisible();

    // Reset to ALL (8)
    const allFilter = page.getByRole('button', { name: 'الكل (8)' });
    await allFilter.click();
    await expect(page.locator('article[id^="diagram-"]')).toHaveCount(8);
  });

  test('Comparison matrix table displays all 8 diagrams side-by-side', async ({ page }) => {
    await page.goto('/learn/diagram-lab');

    // Switch to Matrix tab
    const matrixTab = page.getByRole('tab', { name: /جدول المقارنة الشاملة/ });
    await matrixTab.click();

    const table = page.locator('table');
    await expect(table).toBeVisible();
    // 8 data rows
    await expect(table.locator('tbody tr')).toHaveCount(8);

    // Table contains headers
    await expect(table).toContainText('نوع المخطط');
    await expect(table).toContainText('السؤال المحوري الذي يجيب عنه');
    await expect(table).toContainText('عائلة الصيغة');
    await expect(table).toContainText('التصيير في العارض');
    await expect(table).toContainText('المحرر المعتمد');
  });

  test('main lab tabs support RTL arrows, manual activation, and labelled panels', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/learn/diagram-lab');
    const list = page.getByRole('tablist', { name: 'أقسام مختبر المخططات' });
    const cards = list.getByRole('tab', { name: /بطاقات المخططات/ });
    const matrix = list.getByRole('tab', { name: /جدول المقارنة الشاملة/ });
    const side = list.getByRole('tab', { name: /المقارنة المزدوجة/ });
    // The server markup intentionally disables interactive tabs until hydration.
    // Wait for their actual enabled state before dispatching a keyboard event.
    for (const tab of [cards, matrix, side]) await expect(tab).toBeEnabled();
    await expect(list.locator('[tabindex="0"]')).toHaveCount(1);
    await expect(cards).toHaveAttribute('aria-selected', 'true');
    await cards.focus();
    await expect(cards).toBeFocused();
    await cards.press('ArrowLeft');
    await expect(matrix).toBeFocused();
    await expect(matrix).toHaveAttribute('aria-selected', 'false');
    await expect(cards).toHaveAttribute('aria-selected', 'true');
    await matrix.press('End');
    await expect(side).toBeFocused();
    await side.press('Home');
    await expect(cards).toBeFocused();
    await cards.press('ArrowRight');
    await expect(side).toBeFocused();
    await side.press('ArrowRight');
    await expect(matrix).toBeFocused();
    await matrix.press('Space');
    await expect(matrix).toHaveAttribute('aria-selected', 'true');
    const panel = page.getByRole('tabpanel', { name: /جدول المقارنة الشاملة/ });
    await expect(panel).toHaveId((await matrix.getAttribute('aria-controls'))!);
    await expect(panel).toHaveAttribute('aria-labelledby', (await matrix.getAttribute('id'))!);
    await expect(panel.getByRole('table')).toBeVisible();
    await expect(page.locator('article#diagram-user-flow')).toHaveCount(0);
    await page.keyboard.press('Tab');
    await expect(panel).toBeFocused();
    await expect(list.locator('[tabindex="0"]')).toHaveCount(1);
    await expect(matrix).toHaveAttribute('tabindex', '0');
  });

  test('each diagram keeps its own keyboard tab focus and source panel', async ({ page }) => {
    await page.goto('/learn/diagram-lab');
    const erd = page.locator('article#diagram-erd');
    const list = erd.getByRole('tablist', { name: 'أوضاع عرض المخطط' });
    const preview = list.getByRole('tab', { name: 'المحرر المعتمد' });
    const code = list.getByRole('tab', { name: /كود المصدر/ });
    const boundary = list.getByRole('tab', { name: /حدود المحرك/ });
    await expect(preview).toBeEnabled();
    await preview.press('End');
    await expect(boundary).toBeFocused();
    await expect(preview).toHaveAttribute('aria-selected', 'true');
    await boundary.press('ArrowRight');
    await expect(code).toBeFocused();
    await code.press('Enter');
    await expect(code).toHaveAttribute('aria-selected', 'true');
    const panel = erd.getByRole('tabpanel', { name: /كود المصدر/ });
    await expect(panel).toHaveId((await code.getAttribute('aria-controls'))!);
    await expect(panel.locator('pre code')).toContainText('Table users');
    const other = page.locator('article#diagram-user-flow').getByRole('tablist');
    await expect(other.locator('[aria-selected="true"]')).toContainText('المعاينة البصرية');
    await expect(other.locator('[aria-selected="true"]')).toHaveAttribute('tabindex', '0');
    await preview.click();
    await erd.getByRole('button', { name: 'معاينة كود المصدر' }).click();
    await expect(code).toBeFocused();
    await expect(panel).toBeVisible();
  });

  test('Side-by-side comparator enables direct comparison of two diagrams', async ({ page }) => {
    await page.goto('/learn/diagram-lab');
    await expect(page.getByText(/المقارنة الجانبية تحتاج JavaScript/)).toHaveCount(0);

    // Switch to Side-by-Side tab
    const sideBySideTab = page.getByRole('tab', { name: /المقارنة المزدوجة/ });
    await sideBySideTab.click();

    // Presets exist
    await expect(page.locator('text=مقارنات منهجية شائعة')).toBeVisible();
    const presetBtn = page.getByRole('button', { name: /Domain Model مقابل ERD/ });
    await expect(presetBtn).toBeVisible();
    await presetBtn.click();

    // Right card: Domain Model, Left card: ERD
    await expect(page.locator('h4').filter({ hasText: 'Domain Model' }).first()).toBeVisible();
    await expect(page.locator('h4').filter({ hasText: 'ERD' }).first()).toBeVisible();

    // Both questions visible
    await expect(page.locator('text=ما مفاهيم العمل وعلاقاتها؟').first()).toBeVisible();
    await expect(page.locator('text=كيف تنظم بيانات النظام وجداولها؟').first()).toBeVisible();
  });

  test('the comparator explains its active pair and never leaves a previous explanation on a custom pair', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/learn/diagram-lab');
    const comparator = page.getByRole('tab', { name: /المقارنة المزدوجة/ });
    await expect(comparator).toBeEnabled();
    await comparator.press('Enter');
    const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
    const preset = panel.getByRole('button', { name: 'Sequence مقابل State', exact: true });
    const first = panel.getByRole('combobox', { name: 'المخطط الأول:' });
    const second = panel.getByRole('combobox', { name: 'المخطط الثاني:' });
    const takeaway = panel.getByRole('status', { name: '', exact: true });
    await preset.press('Enter');
    await expect(preset).toHaveAttribute('aria-pressed', 'true');
    await expect(preset).toBeFocused();
    await expect(first).toHaveValue('sequence');
    await expect(second).toHaveValue('state');
    await expect(takeaway).toContainText('الموافقة في رسالة لا تعني أن التسليم حصل');
    await second.selectOption('sequence');
    await expect(preset).toHaveAttribute('aria-pressed', 'false');
    await expect(takeaway).toContainText('أنت تقارن المخطط نفسه');
    await second.selectOption('class');
    await expect(takeaway).toContainText('هذه مقارنة من اختيارك');
    await expect(takeaway).not.toContainText('التسليم حصل');
    await panel.getByRole('button', { name: 'ERD مقابل Class Diagram', exact: true }).press('Enter');
    await expect(first).toHaveValue('erd');
    await expect(second).toHaveValue('class');
    await expect(takeaway).toContainText('لا يفرض أن كل جدول هو كلاس واحد');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test('the State and ERD preset opens both questions and links to the worked example', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/learn/diagram-lab');
    const comparator = page.getByRole('tab', { name: /المقارنة المزدوجة/ });
    await expect(comparator).toBeEnabled();
    await comparator.press('Enter');
    const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
    const preset = panel.getByRole('button', { name: 'State مقابل ERD', exact: true });
    const exercise = panel.getByRole('link', { name: 'افتح تمرين طلب الاستعارة في دليل المخططات' });
    await expect(exercise).toHaveCount(0);
    expect((await preset.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await preset.press('Enter');
    await expect(preset).toBeFocused();
    await expect(preset).toHaveAttribute('aria-pressed', 'true');
    const first = panel.getByRole('combobox', { name: 'المخطط الأول:' });
    const second = panel.getByRole('combobox', { name: 'المخطط الثاني:' });
    await expect(first).toHaveValue('state');
    await expect(second).toHaveValue('erd');
    const takeaway = panel.getByRole('status', { name: '', exact: true });
    await expect(takeaway).toContainText('وجود حقل حالة ما بيثبت حفظ تاريخ الانتقالات');
    const swap = panel.getByRole('button', { name: 'بدّل ترتيب المخططين', exact: true });
    expect((await swap.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await swap.press('Enter');
    await expect(swap).toBeFocused();
    await expect(first).toHaveValue('erd');
    await expect(second).toHaveValue('state');
    await expect(preset).toHaveAttribute('aria-pressed', 'true');
    await expect(takeaway).toContainText('وجود حقل حالة ما بيثبت حفظ تاريخ الانتقالات');
    await expect(exercise).toBeVisible();
    await preset.press('Enter');
    await expect(first).toHaveValue('erd');
    await expect(second).toHaveValue('state');
    await second.selectOption('erd');
    await expect(swap).toBeDisabled();
    await second.selectOption('class');
    await expect(exercise).toHaveCount(0);
    await expect(takeaway).not.toContainText('تاريخ الانتقالات');
    await preset.press('Enter');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await exercise.press('Enter');
    await expect(page).toHaveURL('/diagrams#diagram-guide-state-or-erd');
    await expect(page.locator('#diagram-guide-state-or-erd')).toBeInViewport();
  });

});

test.describe('diagram guide and lab navigation without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the choice guide, hands-on lab, and course overview are distinct keyboard destinations', async ({ page }) => {
    await page.goto('/diagrams');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('دليل اختيار المخططات الثمانية');
    const lab = page.getByRole('link', { name: /^افتح المختبر التفاعلي الشامل/ });
    expect((await lab.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await lab.press('Enter');
    await expect(page).toHaveURL(/\/learn\/diagram-lab$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مختبر المخططات الثمانية');
    const back = page.getByRole('link', { name: 'ارجع لدليل اختيار المخطط' });
    expect((await back.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(page).toHaveURL(/\/diagrams$/);
    await lab.press('Enter');
    const breadcrumb = page.getByRole('navigation', { name: 'مسار الصفحة' });
    await expect(breadcrumb.getByText('مختبر المخططات الثمانية', { exact: true })).toHaveAttribute('aria-current', 'page');
    await breadcrumb.getByRole('link', { name: 'مسار التعلم', exact: true }).press('Enter');
    await expect(page).toHaveURL(/\/learn$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مسار التعلم الشامل');
  });
});

test.describe('diagram decision shortcuts without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the decision questions jump to the right source card and return to the index', async ({ page }) => {
    await page.goto('/diagrams');
    const shortcuts = page.getByRole('navigation', { name: 'اختصارات دليل اختيار المخططات' });
    await expect(shortcuts.getByRole('link')).toHaveCount(8);
    const shortcut = shortcuts.getByRole('link', { name: /مخطط تسلسل التفاعلات/ });
    await expect(shortcut).toContainText('Sequence Diagram');
    expect((await shortcut.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    await expect(page).toHaveURL(/\/diagrams#diagram-guide-sequence$/);
    const target = page.locator('#diagram-guide-sequence');
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    const card = target.locator('xpath=ancestor::article[1]');
    await expect(card.getByRole('heading', { name: 'المدخلات المطلوبة قبل الرسم:' })).toBeVisible();
    await expect(card.getByRole('link', { name: /^المختبر التفاعلي: مخطط تسلسل التفاعلات/ })).toHaveAttribute('href', '/learn/diagram-lab#diagram-sequence');
    await card.getByRole('link', { name: /^ارجع لنفس السؤال في الاختصارات/ }).press('Enter');
    await expect(page).toHaveURL('/diagrams#diagram-guide-question-sequence');
    await expect(shortcut).toBeFocused();
    await expect(shortcut).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('diagram practice with scripts disabled', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('a shortcut leads to real native self-checks for sequence and state', async ({ page }) => {
    await page.goto('/diagrams');
    await page.getByRole('link', { name: 'جرّب اختيار مخطط لطلب استعارة' }).press('Enter');
    await expect(page).toHaveURL(/\/learn\/diagram-lab#diagram-choice-title$/);
    const exercise = page.getByRole('region', { name: 'لنفس رحلة الاستعارة: تختار Sequence ولا State؟' });
    await expect(exercise.getByRole('heading', { level: 2 })).toBeInViewport();
    await expect(exercise.getByRole('button')).toHaveCount(0);
    const messages = exercise.getByRole('group', { name: 'مين يرسل النتيجة للطالب؟' });
    const lifecycle = exercise.getByRole('group', { name: 'متى يتحول الطلب إلى نشط؟' });
    await expect(messages.getByText('Sequence أنسب', { exact: false })).toBeHidden();
    await messages.getByText('افتح التفسير', { exact: true }).press('Enter');
    await expect(messages.getByText('Sequence أنسب', { exact: false })).toBeVisible();
    await expect(lifecycle.getByText('State أنسب', { exact: false })).toBeHidden();
    await lifecycle.getByText('افتح التفسير', { exact: true }).press('Enter');
    await expect(lifecycle.getByText('State أنسب', { exact: false })).toBeVisible();
    await lifecycle.getByRole('link', { name: 'افتح بطاقة State' }).press('Enter');
    await expect(page).toHaveURL(/#diagram-state$/);
    await expect(page.locator('#diagram-state')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

test.describe('the diagram guide explains a process branch without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the learner reveals the Activity rationale and follows it to the corresponding card', async ({ page }) => {
    await page.goto('/diagrams#diagram-guide-branch-example');
    const exercise = page.getByRole('region', { name: 'مثال: كيف نرسم مسارين بعد فحص الطلب؟' });
    await expect(exercise).toContainText('مثال BorrowHub تدريبي');
    const explanation = exercise.getByText('Activity أنسب هون:', { exact: true });
    await expect(explanation).toBeHidden();
    const choice = exercise.getByText('تختار Activity ولا Sequence؟', { exact: true });
    await choice.press('Enter');
    await expect(choice).toBeFocused();
    await expect(explanation).toBeVisible();
    await expect(exercise).toContainText('وسمِّ كل مسار بشرطه');
    await expect(exercise).toContainText('سجّله كسؤال مفتوح');
    await exercise.getByRole('link', { name: 'افتح مدخلات مخطط النشاط' }).press('Enter');
    await expect(page).toHaveURL(/\/diagrams#diagram-guide-activity$/);
    const diagram = page.locator('#diagram-guide-activity');
    await expect(diagram).toBeFocused();
    await expect(diagram).toBeInViewport();
    await expect(diagram.locator('xpath=ancestor::article[1]').getByRole('heading', { name: 'المدخلات المطلوبة قبل الرسم:' })).toBeVisible();
  });
});

test('each diagram card has distinct, touch-sized actions in the 320px guide', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/diagrams');
  const cards = page.getByRole('main').locator('article');
  await expect(cards).toHaveCount(8);
  const names = new Set<string>();
  for (const card of await cards.all()) {
    const lab = card.getByRole('link', { name: /^المختبر التفاعلي: / });
    const topic = card.getByRole('link', { name: /^موضوع الاستخدام: / });
    const editor = card.locator('a[target="_blank"]');
    await expect(editor).toHaveAttribute('href', /^https:\/\//);
    for (const action of [lab, topic, editor]) {
      const name = await action.getAttribute('aria-label');
      expect(name).toBeTruthy();
      names.add(name!);
      expect((await action.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    }
    await lab.focus();
    await expect(lab).toBeFocused();
  }
  expect(names.size).toBe(24);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});


test('the same loan request leads to different State and ERD inputs without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-state-or-erd');
    const exercise = page.getByRole('region', { name: 'نفس طلب الاستعارة، بس سؤالين مختلفين' });
    const summary = exercise.locator('summary').filter({ hasText: 'أي سؤال إله State وأي سؤال إله ERD؟' });
    await expect(exercise.locator('dd').first()).toBeHidden();
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(exercise).toContainText('الحدث اللي يسبب الانتقال');
    await expect(exercise).toContainText('ما بيعني إنك خزّنت تاريخ كل تغيير');
    for (const [label, id] of [
      ['افتح مدخلات مخطط الحالة', 'diagram-guide-state'],
      ['افتح مدخلات مخطط قاعدة البيانات', 'diagram-guide-erd'],
    ]) {
      const link = exercise.getByRole('link', { name: label, exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(`/diagrams#${id}`);
      await expect(page.locator(`#${id}`)).toBeFocused();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`guide link opens the State and ERD comparison or its static alternative (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/diagrams#diagram-guide-state-or-erd');
      const exercise = page.getByRole('region', { name: 'نفس طلب الاستعارة، بس سؤالين مختلفين' });
      await exercise.getByText('أي سؤال إله State وأي سؤال إله ERD؟', { exact: true }).press('Enter');
      await expect(exercise).toContainText('أو استخدم المخطط الموجود إذا بيجاوب السؤال');
      await expect(exercise.locator('bdi[dir="ltr"] code').filter({ hasText: /^loan_requests\.status$/ })).toBeVisible();
      await expect(exercise).toContainText('لا توحّد الاسمين بالتخمين');
      await expect(exercise).toContainText('خلّي شروط الانتقال بمخطط الحالة بدل ما تكررها بالمخططين');
      const direct = exercise.getByRole('link', { name: 'افتح مقارنة State وERD في المختبر', exact: true });
      await direct.press('Enter');
      await expect(page).toHaveURL('/learn/diagram-lab#compare-state-erd');
      const target = page.locator('#compare-state-erd');
      await expect(target).toBeInViewport();
      if (javaScriptEnabled) {
        const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
        await expect(target).toBeFocused();
        await expect(panel.getByRole('combobox', { name: 'المخطط الأول:' })).toHaveValue('state');
        await expect(panel.getByRole('combobox', { name: 'المخطط الثاني:' })).toHaveValue('erd');
        await page.reload();
        await expect(panel.getByRole('button', { name: 'State مقابل ERD', exact: true })).toHaveAttribute('aria-pressed', 'true');
      } else {
        await expect(target).toContainText('المقارنة الجانبية تحتاج JavaScript');
        await target.getByRole('link', { name: 'تمرين State وERD في الدليل', exact: true }).press('Enter');
        await expect(page).toHaveURL('/diagrams#diagram-guide-state-or-erd');
        await expect(exercise.getByRole('heading')).toBeInViewport();
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('opening a known diagram hash restores its card, not an unrelated filter or tab', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab#diagram-sequence');
  const sequence = page.locator('#diagram-sequence');
  await expect(sequence).toBeFocused();
  const filter = page.getByRole('group', { name: 'تصفية المخططات حسب الصيغة' });
  const plant = filter.getByRole('button', { name: 'PlantUML (1)', exact: true });
  // The browser can focus a fragment before React enables the filter.
  await expect(plant).toBeEnabled();
  await plant.press('Enter');
  await expect(sequence).toHaveCount(0);
  const matrix = page.getByRole('tab', { name: /جدول المقارنة الشاملة/ });
  await matrix.press('Enter');
  await expect(matrix).toHaveAttribute('aria-selected', 'true');

  // Same-document deep link, as when opening a shared fragment from history.
  await page.evaluate(() => { location.hash = 'diagram-erd'; });
  const erd = page.locator('#diagram-erd');
  await expect(erd).toBeFocused();
  await expect(erd).toBeInViewport();
  await expect(filter.getByRole('button', { name: 'الكل (8)' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.goBack();
  await expect(page).toHaveURL('/learn/diagram-lab#diagram-sequence');
  await expect(sequence).toBeFocused();
  await expect(sequence).toBeInViewport();

  const mermaid = filter.getByRole('button', { name: 'Mermaid (6)', exact: true });
  await mermaid.press('Enter');
  await page.evaluate(() => { location.hash = 'diagram-state'; });
  await expect(page.locator('#diagram-state')).toBeFocused();
  await expect(mermaid).toHaveAttribute('aria-pressed', 'true');
  await page.evaluate(() => { location.hash = 'diagram-not-in-the-course'; });
  await expect(mermaid).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#diagram-not-in-the-course')).toHaveCount(0);
});

test('diagram comparison and filters wait for scripts without hiding readable cards', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let resume = () => {};
  const delayed = new Promise<void>(resolve => { resume = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await delayed;
    await route.continue();
  });
  await page.goto('/learn/diagram-lab', { waitUntil: 'commit' });
  const region = page.getByRole('group', { name: 'اختيار طريقة مقارنة المخططات' });
  const comparison = region.getByRole('tab', { name: /المقارنة المزدوجة/ });
  const filter = region.getByRole('button', { name: 'DBML (1)', exact: true });
  const erd = page.locator('article#diagram-erd');
  try {
    await expect(region).toHaveAccessibleDescription(/البطاقات تحت متاحة للقراءة من الآن/);
    await expect(region.getByRole('link', { name: 'تمرين State وERD في الدليل' })).toBeVisible();
    for (const control of [comparison, filter]) {
      await expect(control).toBeDisabled();
      expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await expect(erd.getByRole('heading', { level: 3 })).toBeVisible();
  } finally {
    resume();
  }
  await expect(filter).toBeEnabled();
  await filter.press('Enter');
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('article[id^="diagram-"]')).toHaveCount(1);
  await expect(erd).toBeVisible();
  await expect(comparison).toBeEnabled();
  await comparison.press('Enter');
  await expect(comparison).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('diagram clipboard fallback does not claim selection when the browser leaves it collapsed', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async () => { throw new DOMException('Blocked', 'NotAllowedError'); } },
    });
    const select = HTMLTextAreaElement.prototype.select;
    HTMLTextAreaElement.prototype.select = function () {
      if (document.documentElement.hasAttribute('data-test-selection-enabled')) select.call(this);
      else this.setSelectionRange(0, 0);
    };
  });
  await page.goto('/learn/diagram-lab');
  const erd = page.locator('article#diagram-erd');
  const copy = erd.getByRole('button', { name: /نسخ كود/ });
  const manual = erd.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي' });
  const status = erd.getByRole('status', { name: 'حالة النسخ' });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(manual).toBeFocused();
  await expect(status).toContainText('الكود ظاهر بالأسفل');
  await expect(status).not.toContainText('تم تحديد الكود');
  expect(await manual.evaluate((field: HTMLTextAreaElement) => [field.selectionStart, field.selectionEnd])).toEqual([0, 0]);
  const select = erd.getByRole('button', { name: 'حدّد كود المخطط' });
  expect((await select.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => document.documentElement.setAttribute('data-test-selection-enabled', 'true'));
  await select.press('Enter');
  await expect(manual).toBeFocused();
  await expect(status).toContainText('تم تحديد الكود؛ انسخه يدويًا');
  expect(await manual.evaluate((field: HTMLTextAreaElement) => field.value.slice(field.selectionStart, field.selectionEnd))).toBe(await manual.inputValue());
  await manual.press('Escape');
  await expect(manual).toHaveCount(0);
  await expect(copy).toBeFocused();
  await expect(status).not.toContainText('تم نسخ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('all eight guide cards open the right worked example without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const [cardId, exampleId] of [
      ['activity', 'branch-example'], ['sequence', 'branch-example'],
      ['state', 'state-or-erd'], ['erd', 'state-or-erd'],
      ['use-case', 'role-or-flow'], ['user-flow', 'role-or-flow'],
      ['domain-model', 'domain-or-class'], ['class', 'domain-or-class'],
    ]) {
      await page.goto(`/diagrams#diagram-guide-${cardId}`);
      const heading = page.locator(`#diagram-guide-${cardId}`);
      const card = heading.locator('xpath=ancestor::article[1]');
      const example = card.getByRole('link', { name: /^مثال اختيار المخطط:/ });
      expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await example.press('Enter');
      await expect(page).toHaveURL(`/diagrams#diagram-guide-${exampleId}`);
      await expect(page.locator(`#diagram-guide-${exampleId}`)).toBeFocused();
      await expect(page.locator(`#diagram-guide-${exampleId}`)).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    await expect(page.getByRole('link', { name: /^مثال اختيار المخطط:/ })).toHaveCount(8);
  } finally {
    await context.close();
  }
});

test('the state preparation example distinguishes names from transition rules without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-index');
    const summary = page.getByText('عندي أسماء الحالات بس. بكفّوا عشان أرسم؟', { exact: true });
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('الحالة الحالية، الحدث، مين بينفّذه');
    await expect(example).toContainText('صاحب الموافقة: سؤال مفتوح');
    const link = example.getByRole('link', { name: 'اقرأ مدخلات مخطط الحالة قبل الرسم', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/diagrams#diagram-guide-state-inputs');
    const inputs = page.locator('#diagram-guide-state-inputs');
    await expect(inputs).toBeFocused();
    await expect(inputs).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('each comparison result is reachable before returning to the selectors of a swapped pair', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab#compare-state-erd');
  const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
  const first = panel.getByRole('combobox', { name: 'المخطط الأول:', exact: true });
  const second = panel.getByRole('combobox', { name: 'المخطط الثاني:', exact: true });
  await expect(first).toHaveValue('state');
  await panel.getByRole('button', { name: 'بدّل ترتيب المخططين' }).press('Enter');
  const resultsJump = panel.getByRole('group', { name: 'انتقل لنتائج المقارنة' });
  for (const [label, id, title] of [
    ['اقرأ نتيجة المخطط الأول', 'diagram-comparison-result-first', /ERD/],
    ['اقرأ نتيجة المخطط الثاني', 'diagram-comparison-result-second', /State/],
  ] as const) {
    const jump = resultsJump.getByRole('button', { name: label, exact: true });
    const heading = panel.locator('#' + id);
    await expect(jump).toHaveAccessibleDescription(title);
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
    await expect(page).toHaveURL('/learn/diagram-lab#compare-state-erd');
  }
  const back = panel.getByRole('button', { name: 'ارجع لاختيار المخططين', exact: true });
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await back.press('Enter');
  await expect(first).toBeFocused();
  await expect(first).toBeInViewport();
  await expect(first).toHaveValue('erd');
  await expect(second).toHaveValue('state');
  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  await expect(page).toHaveURL('/learn/diagram-lab#compare-state-erd');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the diagram-card index opens and returns to exact cards at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/diagram-lab');
      const index = page.getByRole('navigation', { name: 'فهرس بطاقات المختبر' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(8);
      const filter = page.getByRole('button', { name: 'Mermaid (6)', exact: true });
      if (javaScriptEnabled) {
        await expect(filter).toBeEnabled();
        await filter.press('Enter');
        await expect(filter).toHaveAttribute('aria-pressed', 'true');
        await expect(links).toHaveCount(6);
        await expect(index.locator('a[href="#diagram-use-case"]')).toHaveCount(0);
      }
      const id = javaScriptEnabled ? 'diagram-sequence' : 'diagram-use-case';
      const jump = index.locator(`a[href="#${id}"]`);
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/diagram-lab#' + id);
      const card = page.locator('#' + id);
      await expect(card).toBeFocused();
      await expect(card).toBeInViewport();
      await expect(card.locator('h3')).toBeInViewport();
      const codeTab = card.getByRole('tab', { name: /كود المصدر/ });
      if (javaScriptEnabled) {
        await codeTab.press('Enter');
        await expect(codeTab).toHaveAttribute('aria-selected', 'true');
      }
      const questionLink = card.getByRole('link', { name: 'ارجع لسؤال هذا المخطط', exact: true });
      expect((await questionLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await questionLink.press('Enter');
      const question = card.getByRole('heading', { name: 'السؤال المحوري الذي يجيب عنه المخطط:', exact: true });
      await expect(question).toBeFocused();
      await expect(question).toBeInViewport();
      const back = card.getByRole('link', { name: 'ارجع لنفس البطاقة في الفهرس', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/diagram-lab#diagram-lab-index-' + id.slice('diagram-'.length));
      await expect(jump).toBeFocused();
      await expect(jump).toBeInViewport();
      await page.keyboard.press('Tab');
      const next = index.locator(`a[href="#${javaScriptEnabled ? 'diagram-state' : 'diagram-activity'}"]`);
      await expect(next).toBeFocused();
      await expect(links).toHaveCount(javaScriptEnabled ? 6 : 8);
      if (javaScriptEnabled) {
        await expect(filter).toHaveAttribute('aria-pressed', 'true');
        await expect(codeTab).toHaveAttribute('aria-selected', 'true');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the Activity and Sequence guide opens its exact comparison or text fallback (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const guide = '/diagrams#diagram-guide-branch-example';
      await page.goto(guide);
      const exercise = page.getByRole('region', { name: 'مثال: كيف نرسم مسارين بعد فحص الطلب؟' });
      await exercise.getByText('تختار Activity ولا Sequence؟', { exact: true }).press('Enter');
      await expect(exercise).toContainText('الطالب يكمل البيانات الناقصة، والمراجع يستلم الطلب المكتمل');
      await expect(exercise).toContainText('السهم بين المسارين يبيّن انتقال المسؤولية');
      await expect(exercise).toContainText('مسؤول الخطوة «لم يُحسم»');
      await expect(exercise.getByRole('heading', { name: 'من السهم إلى شرط قبول قابل للاختبار' })).toBeVisible();
      await expect(exercise).toContainText('ولا يظهر رقم الطلب في قائمة المراجع');
      await expect(exercise).toContainText('يظهر رقم الطلب نفسه مرة واحدة في قائمة المراجع');
      await expect(exercise).toContainText('هاي نتائج متوقعة، مش اختبار منفّذ');
      const direct = exercise.getByRole('link', { name: 'افتح مقارنة Activity وSequence في المختبر' });
      expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await direct.press('Enter');
      await expect(page).toHaveURL('/learn/diagram-lab#compare-activity-sequence');
      const comparisonNavigation = page.getByRole('group', { name: 'اختيار طريقة مقارنة المخططات', exact: true });
      if (javaScriptEnabled) {
        await expect(comparisonNavigation).toBeFocused();
        const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
        const first = panel.getByRole('combobox', { name: 'المخطط الأول:' });
        const second = panel.getByRole('combobox', { name: 'المخطط الثاني:' });
        const preset = panel.getByRole('button', { name: 'Activity مقابل Sequence', exact: true });
        await expect(first).toHaveValue('activity');
        await expect(second).toHaveValue('sequence');
        await panel.getByRole('button', { name: 'بدّل ترتيب المخططين', exact: true }).press('Enter');
        await expect(first).toHaveValue('sequence');
        await expect(second).toHaveValue('activity');
        await expect(preset).toHaveAttribute('aria-pressed', 'true');
        await expect(panel.getByRole('status', { name: '', exact: true })).toContainText('شرط القرار والمسارات الناتجة');
        await panel.getByRole('link', { name: 'افتح تمرين تفرّع المسارات في دليل المخططات' }).press('Enter');
      } else {
        const fallback = comparisonNavigation.getByRole('link', { name: 'تمرين Activity وSequence في الدليل' });
        await expect(fallback).toBeInViewport();
        await fallback.press('Enter');
      }
      await expect(page).toHaveURL(guide);
      await expect(exercise.getByRole('heading', { level: 2 })).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const worksheet = exercise.getByRole('link', { name: 'افتح قالب توثيق شو شفت بكل مسار' });
      if (!(await worksheet.isVisible())) await exercise.getByText('تختار Activity ولا Sequence؟', { exact: true }).press('Enter');
      expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheet.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      await expect(page.locator('#qa-evidence-worksheet')).toBeInViewport();
      const worksheetSummary = page.locator('#qa-evidence-worksheet');
      const worksheetDetails = worksheetSummary.locator('..');
      if (!javaScriptEnabled && (await worksheetDetails.getAttribute('open')) === null) await worksheetSummary.press('Enter');
      await expect(worksheetDetails).toContainText('استلام المراجع لم يُفحص');
      const returnToExample = worksheetDetails.getByRole('link', { name: 'ارجع لشرط قبول تسليم الطلب في دليل المخططات' });
      expect((await returnToExample.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await returnToExample.press('Enter');
      await expect(page).toHaveURL('/diagrams#diagram-guide-handoff-criteria');
      const criteria = page.getByRole('heading', { name: 'من السهم إلى شرط قبول قابل للاختبار' });
      await expect(criteria).toBeVisible();
      await expect(criteria).toBeInViewport();
      await expect(criteria).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the comparison downloads exactly each displayed source offline and updates it when swapped', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab#compare-state-erd');
  const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
  const first = panel.getByRole('combobox', { name: 'المخطط الأول:', exact: true });
  const second = panel.getByRole('combobox', { name: 'المخطط الثاني:', exact: true });
  await expect(first).toHaveValue('state');
  await expect(second).toHaveValue('erd');
  const downloads: string[] = [];
  page.on('download', download => downloads.push(download.suggestedFilename()));
  const grab = async (side: 'first' | 'second', label: string, filename: string) => {
    const card = panel.locator('#diagram-comparison-result-' + side).locator('../..');
    const source = await card.locator('pre code').textContent();
    expect(source?.length).toBeGreaterThan(0);
    const link = card.getByRole('link', { name: label, exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(filename);
    expect(await readFile(await download.path(), 'utf8')).toBe(source);
  };
  await context.setOffline(true);
  await grab('first', 'تنزيل مصدر المخطط الأول: State', 'state.mmd');
  await grab('second', 'تنزيل مصدر المخطط الثاني: ERD', 'erd.dbml');
  await panel.getByRole('button', { name: 'بدّل ترتيب المخططين', exact: true }).press('Enter');
  expect(downloads).toEqual(['state.mmd', 'erd.dbml']);
  await grab('first', 'تنزيل مصدر المخطط الأول: ERD', 'erd.dbml');
  await grab('second', 'تنزيل مصدر المخطط الثاني: State', 'state.mmd');
  await second.selectOption('use-case');
  await grab('second', 'تنزيل مصدر المخطط الثاني: Use Case', 'use-case.puml');
  expect(downloads).toEqual(['state.mmd', 'erd.dbml', 'erd.dbml', 'state.mmd', 'use-case.puml']);
  await expect(page).toHaveURL('/learn/diagram-lab#compare-state-erd');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the diagram matrix filters keep keyboard focus and expose horizontal scrolling at phone width', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab');
  const matrixTab = page.getByRole('tab', { name: /جدول المقارنة الشاملة/ });
  await expect(matrixTab).toBeEnabled();
  await matrixTab.press('Enter');
  const panel = page.getByRole('tabpanel', { name: /جدول المقارنة الشاملة/ });
  const filters = panel.getByRole('group', { name: 'تصفية جدول المقارنة حسب الصيغة' });
  const all = filters.getByRole('button', { name: /الكل/ });
  const dbml = filters.getByRole('button', { name: /DBML/ });
  const table = panel.getByRole('table', { name: 'مقارنة صيغ المخططات وأسئلتها' });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(table.getByRole('row')).toHaveCount(9);
  for (const control of await filters.getByRole('button').all()) {
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await dbml.press('Enter');
  await expect(dbml).toBeFocused();
  await expect(dbml).toHaveAttribute('aria-pressed', 'true');
  await expect(all).toHaveAttribute('aria-pressed', 'false');
  await expect(panel.getByRole('status')).toHaveText('المعروض في الجدول: 1 من 8 مخططات.');
  await expect(table.getByRole('row')).toHaveCount(2);
  await expect(table.getByRole('row').nth(1)).toContainText('DBML');

  await page.keyboard.press('Tab');
  const scroller = panel.getByRole('region', { name: 'تمرير جدول مقارنة المخططات' });
  await expect(scroller).toBeFocused();
  await expect(scroller).toHaveAccessibleDescription(/سهمَي اليمين واليسار/);
  const initial = await scroller.evaluate(element => element.scrollLeft);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => scroller.evaluate(element => element.scrollLeft)).toBeLessThan(initial);
  const moved = await scroller.evaluate(element => element.scrollLeft);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => scroller.evaluate(element => element.scrollLeft)).toBeGreaterThan(moved);
  await page.keyboard.press('Tab');
  const editor = table.getByRole('link', { name: /مرجع المحرر: .*تبويب جديد/ });
  await expect(editor).toBeFocused();
  expect((await editor.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await all.press('Enter');
  await expect(table.getByRole('row')).toHaveCount(9);
  await expect(panel.getByRole('status')).toHaveText('المعروض في الجدول: 8 من 8 مخططات.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('both compared sources offer named keyboard scroll regions at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab');
  await page.getByRole('tab', { name: /المقارنة المزدوجة/ }).click();
  const first = page.getByRole('region', { name: /^مصدر المخطط الأول:/ });
  const second = page.getByRole('region', { name: /^مصدر المخطط الثاني:/ });
  const before = await Promise.all([first.locator('code').textContent(), second.locator('code').textContent()]);
  expect(before[0]).not.toBe(before[1]);
  for (const source of [first, second]) {
    await expect(source).toHaveAccessibleDescription(/الأسهم للتمرير داخله/);
    await expect(source).toHaveAttribute('tabindex', '0');
    await source.focus();
    await expect(source).toBeFocused();
    const metrics = await source.evaluate(el => ({ width: el.scrollWidth - el.clientWidth, height: el.scrollHeight - el.clientHeight }));
    expect(Math.max(metrics.width, metrics.height)).toBeGreaterThan(0);
    const direction = metrics.width > 0 ? 'ArrowRight' : 'ArrowDown';
    await page.keyboard.press(direction);
    await expect.poll(() => source.evaluate(el => el.scrollLeft + el.scrollTop)).toBeGreaterThan(0);
  }
  await page.getByRole('button', { name: 'بدّل ترتيب المخططين' }).press('Enter');
  await expect(first.locator('code')).toHaveJSProperty('textContent', before[1]);
  await expect(second.locator('code')).toHaveJSProperty('textContent', before[0]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('each comparison result returns to its own selector on a small screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/learn/diagram-lab#compare-state-erd');
  const first = page.getByRole('combobox', { name: 'المخطط الأول:', exact: true });
  const second = page.getByRole('combobox', { name: 'المخطط الثاني:', exact: true });
  await expect(first).toHaveValue('state');
  await expect(second).toHaveValue('erd');
  const before = page.url();

  for (const [label, resultId, changeLabel, selector, id] of [
    ['اقرأ نتيجة المخطط الأول', 'diagram-comparison-result-first', 'غيّر المخطط الأول', first, 'select-diagram-a'],
    ['اقرأ نتيجة المخطط الثاني', 'diagram-comparison-result-second', 'غيّر المخطط الثاني', second, 'select-diagram-b'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).press('Enter');
    await expect(page.locator('#' + resultId)).toBeFocused();
    await page.keyboard.press('Tab');
    const change = page.getByRole('button', { name: changeLabel, exact: true });
    await expect(change).toBeFocused();
    await expect(change).toHaveAttribute('aria-controls', id);
    expect((await change.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    await expect(selector).toBeFocused();
    await expect(selector).toBeInViewport();
    await expect(page).toHaveURL(before);
    await expect(first).toHaveValue('state');
    await expect(second).toHaveValue('erd');
  }
  await second.selectOption('sequence');
  await expect(second).toBeFocused();
  await expect(first).toHaveValue('state');
  await expect(page.locator('#diagram-comparison-result-first')).toContainText('State');
  await expect(page.locator('#diagram-comparison-result-second')).toContainText('Sequence');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the matrix and card family filters remain independent when switching diagram views', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab');
  const cards = page.getByRole('tab', { name: /بطاقات المخططات التفصيلية/ });
  const matrix = page.getByRole('tab', { name: /جدول المقارنة الشاملة/ });
  const sides = page.getByRole('tab', { name: /المقارنة المزدوجة المباشرة/ });
  const cardFilters = page.getByRole('group', { name: 'تصفية المخططات حسب الصيغة', exact: true });
  const matrixPanel = page.getByRole('tabpanel', { name: /جدول المقارنة الشاملة/ });
  const matrixFilters = matrixPanel.getByRole('group', { name: 'تصفية جدول المقارنة حسب الصيغة' });
  const table = matrixPanel.getByRole('table');
  await expect(cards).toBeEnabled();
  await cardFilters.getByRole('button', { name: 'PlantUML (1)', exact: true }).press('Enter');
  await expect(cards).toContainText('(1)');
  await matrix.press('Enter');
  await expect(matrix).toBeFocused();
  await expect(table.getByRole('row')).toHaveCount(9);
  await matrixFilters.getByRole('button', { name: 'DBML (1)', exact: true }).press('Enter');
  await expect(table.getByRole('row')).toHaveCount(2);
  await expect(table.getByRole('row').nth(1)).toContainText('DBML');
  await sides.press('Enter');
  await expect(matrixPanel).toBeHidden();
  await cards.press('Enter');
  await expect(cardFilters.getByRole('button', { name: 'PlantUML (1)', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await matrix.press('Enter');
  await expect(matrix).toBeFocused();
  await expect(matrixFilters.getByRole('button', { name: 'DBML (1)', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(table.getByRole('row')).toHaveCount(2);
  await expect(matrixPanel.getByRole('status')).toHaveText('المعروض في الجدول: 1 من 8 مخططات.');
  await expect(page).toHaveURL('/learn/diagram-lab');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  await matrix.press('Enter');
  await expect(matrixFilters.getByRole('button', { name: /^الكل/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(table.getByRole('row')).toHaveCount(9);
});

test('a chosen diagram pair survives lab view changes but an explicit comparison link takes precedence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const path = '/learn/diagram-lab';
  await page.goto(path + '#compare-state-erd');
  const sides = page.getByRole('tab', { name: /المقارنة المزدوجة المباشرة/ });
  const matrix = page.getByRole('tab', { name: /جدول المقارنة الشاملة/ });
  const cards = page.getByRole('tab', { name: /بطاقات المخططات التفصيلية/ });
  const first = page.getByRole('combobox', { name: 'المخطط الأول:', exact: true });
  const second = page.getByRole('combobox', { name: 'المخطط الثاني:', exact: true });
  await expect(first).toHaveValue('state');
  await expect(second).toHaveValue('erd');
  await page.getByRole('button', { name: 'بدّل ترتيب المخططين' }).press('Enter');
  await second.selectOption('activity');
  await expect(first).toHaveValue('erd');
  await expect(second).toHaveValue('activity');
  for (const other of [matrix, cards]) {
    await other.press('Enter');
    await expect(first).toHaveCount(0);
    await sides.press('Enter');
    await expect(sides).toBeFocused();
    await expect(first).toHaveValue('erd');
    await expect(second).toHaveValue('activity');
    await expect(page).toHaveURL(path + '#compare-state-erd');
  }
  expect((await first.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect((await second.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => { location.hash = 'compare-activity-sequence'; });
  await expect(page).toHaveURL(path + '#compare-activity-sequence');
  await expect(first).toHaveValue('activity');
  await expect(second).toHaveValue('sequence');
  await first.selectOption('class');
  await expect(first).toHaveValue('class');
  await page.reload();
  await expect(first).toHaveValue('activity');
  await expect(second).toHaveValue('sequence');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('published diagram lessons have named 44px targets without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/diagram-lab');
    const links = page.getByRole('link', { name: /^موضوع \d+ في المسار/ });
    expect(await links.count()).toBeGreaterThan(1);
    for (const link of await links.all()) {
      const card = link.locator('xpath=ancestor::article[1]');
      const title = card.getByRole('heading', { level: 3 }).first();
      const label = (await link.innerText()).trim();
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(link).toHaveAccessibleName(label + ' ' + await title.innerText());
      await expect(link).toHaveAttribute('href', /^\/learn\/[^/#]+$/);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const first = links.first();
    const destination = (await first.getAttribute('href'))!;
    await first.press('Enter');
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('the lab card footer has usable lesson and external editor targets on a narrow screen', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/diagram-lab#diagram-erd');
    const cards = page.locator('article[id^="diagram-"]');
    await expect(cards).toHaveCount(8);
    for (const card of await cards.all()) {
      const footer = card.getByRole('link', { name: 'ارجع لنفس البطاقة في الفهرس', exact: true }).locator('..');
      const editor = footer.locator('a[target="_blank"]');
      const lesson = footer.getByRole('link', { name: /^انتقل للموضوع التفصيلي:/ });
      for (const link of [editor, lesson]) {
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
      await expect(editor).toHaveAccessibleName(/يفتح في تبويب جديد/);
      await expect(editor).toHaveAttribute('rel', 'noopener noreferrer');
      await expect(editor).toHaveAttribute('href', /^https:\/\//);
      await expect(lesson).toHaveAttribute('href', /^\/learn\/[^/#]+$/);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const erd = page.locator('#diagram-erd');
    const lesson = erd.getByRole('link', { name: /^انتقل للموضوع التفصيلي:/ });
    await lesson.press('Enter');
    await expect(page).toHaveURL('/learn/relational-erd-design');
  } finally {
    await context.close();
  }
});

test('the production diagram lab initial scripts exclude unrelated lesson bodies', async ({ request }) => {
  test.skip(process.env.E2E_SERVER !== 'production', 'Checks emitted production chunks only');
  const response = await request.get('/learn/diagram-lab');
  expect(response.ok()).toBe(true);
  const pageHtml = await response.text();
  const chunkPaths = [...new Set(Array.from(pageHtml.matchAll(/(?:src|href)="(\/_next\/static\/chunks\/[^"]+?\.js)"/g), entry => entry[1]))];
  expect(chunkPaths.length).toBeGreaterThan(0);
  const scripts = await Promise.all(chunkPaths.map(async path => {
    const script = await request.get(path);
    expect(script.ok(), path).toBe(true);
    return script.text();
  }));
  const code = scripts.join('\n');
  // These are unrelated authored lesson sections, not diagram data.
  expect(code).not.toContain('agent-staged-review-local-lab');
  expect(code).not.toContain('skill-version-evidence-local-lab');
  expect(code).not.toContain('mcp-tool-result-local-lab');
  expect(code).not.toContain('api-pagination-tie-local-lab');
});
