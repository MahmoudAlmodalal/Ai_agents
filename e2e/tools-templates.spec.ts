import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test('tool choice starts with the task and links to the exact lesson without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/tools');
    const question = page.getByText('محادثة ولا وكيل؟ اختَر حسب المطلوب', { exact: true });
    await question.press('Enter');
    const example = question.locator('..');
    await expect(example).toContainText('ما بتحتاج صلاحية تعديل الملفات');
    await expect(example).toContainText('حدّد الملف والتغيير');
    await expect(example).toContainText('ما بتحتاج ربط خدمة خارجية لمجرد تعديله');
    await expect(example).toContainText('قراءة الفرق بتأكد إن العبارة دخلت بالوثيقة');
    await expect(example).toContainText('معيار القبول روجع؛ سلوك التطبيق لم يُفحص');
    const link = example.getByRole('link', { name: 'راجع الفرق بين المحادثة ووكيل البرمجة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/ai-coding-agent');
    for (const [label, id, placeholder] of [
      ['سجّل السؤال المفتوح في مسودة القرارات', 'starter-decisions-log', 'ما الذي لم يُحسم؟'],
      ['وثّق فرق معيار القبول في مسودة المراجعة', 'starter-prd-review', 'الوثيقة محل المراجعة'],
    ] as const) {
      await page.goto('/tools');
      await question.press('Enter');
      const task = example.getByRole('link', { name: label, exact: true });
      expect((await task.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await task.press('Enter');
      await expect(page).toHaveURL('/templates#' + id);
      const summary = page.locator('#' + id);
      await expect(summary).toBeFocused();
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const draft = summary.locator('..').locator('pre');
      await expect(draft).toContainText(placeholder);
      await expect(draft).not.toContainText('مين بوافق على طلب الاستعارة');
    }
  } finally {
    await context.close();
  }
});

test('reference templates expose fourteen honest availability states and copyable fields', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/templates');
  await expect(page.getByRole('heading', { name: 'القوالب المرجعية الأربعة عشر' })).toBeVisible();
  await expect(page.locator('article')).toHaveCount(14);
  await expect(page.getByText('غير متاح للتنزيل', { exact: true })).toHaveCount(14);
  await expect(page.locator('article a[download]')).toHaveCount(0);
  const sequence = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Sequence Template', exact: true }) });
  await sequence.getByRole('button', { name: 'نسخ الحقول المرجعية' }).click();
  await expect(sequence.getByRole('status')).toHaveText('تم نسخ الحقول المرجعية.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe('Sequence Template\nParticipants + Messages + Alternatives.');
  await sequence.getByRole('link', { name: 'موضوع الاستخدام' }).click();
  await expect(page).toHaveURL(/\/learn\/sequence-diagram-modeling$/, { timeout: 15000 });
});

test('template stage guide reaches the right references by keyboard on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/templates');
  const guide = page.getByRole('navigation', { name: 'بأي مرحلة أنت؟' });
  await expect(guide.getByRole('link')).toHaveCount(4);
  const references = [
    ['الفكرة والمتطلبات', 'template-discovery', 'Project Brief', 4],
    ['رحلة المستخدم ونمذجة النظام', 'template-modeling', 'User Flow Template', 5],
    ['الشاشات والتصميم', 'template-interface', 'Screens Inventory CSV/Markdown', 2],
    ['التنفيذ والمراجعة', 'template-build', 'Frontend Plan Template', 3],
  ] as const;
  for (const [stage, id, startHere, count] of references) {
    const shortcut = guide.getByRole('link', { name: new RegExp(stage) });
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.focus();
    await shortcut.press('Enter');
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    const section = page.getByRole('region', { name: stage });
    await expect(section).toBeFocused();
    const heading = section.getByRole('heading', { name: stage });
    await expect(heading).toBeInViewport();
    await expect.poll(() => heading.evaluate((element) => element.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
    )).toBe(true);
    await expect(section.getByText('خطوتك الأولى:', { exact: true })).toBeVisible();
    await expect(section.getByRole('article')).toHaveCount(count);
    await expect(section.getByRole('article').first().getByRole('heading')).toHaveText(startHere);
  }
  await page.reload();
  await expect(page.getByRole('heading', { name: 'التنفيذ والمراجعة' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator('article a[download]')).toHaveCount(0);
});

test('copy denial allows exact keyboard selection in the chosen reference card only', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Blocked')) } });
  });
  await page.goto('/templates#template-modeling');
  const sequence = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Sequence Template', exact: true }) });
  const copy = sequence.getByRole('button', { name: 'نسخ الحقول المرجعية' });
  await expect(copy).toBeEnabled();
  await copy.focus();
  await page.keyboard.press('Enter');
  await expect(sequence.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(sequence.getByRole('status')).not.toContainText('تم نسخ');
  await expect(copy).toBeFocused();
  await page.keyboard.press('Tab');
  const select = sequence.getByRole('button', { name: 'تحديد نص الحقول المرجعية' });
  await expect(select).toBeFocused();
  await page.keyboard.press('Enter');
  const text = sequence.getByRole('textbox', { name: 'نص الحقول المرجعية للنسخ اليدوي' });
  await expect(text).toBeFocused();
  await expect(text).toHaveAttribute('readonly', '');
  await expect.poll(() => text.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd)))
    .toBe('Sequence Template\nParticipants + Messages + Alternatives.');
  await expect(page.getByRole('textbox', { name: 'نص الحقول المرجعية للنسخ اليدوي' })).toHaveCount(1);
  await expect(page.locator('article a[download]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the template finder opens the exact reference by keyboard without hiding other cards', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox', { name: 'ابحث باسم المرجع أو اختصاره' });
  await field.fill('جرد الشاشات');
  const result = finder.getByRole('link', { name: /Screens Inventory CSV\/Markdown/ });
  await expect(result).toHaveAttribute('href', '#reference-screen-inventory');
  await result.press('Enter');
  await expect(page).toHaveURL('/templates#reference-screen-inventory');
  const card = page.locator('#reference-screen-inventory');
  await expect(card).toBeFocused();
  await expect(card.getByRole('heading')).toBeInViewport();
  await expect(card).toContainText('غير متاح للتنزيل');
  await expect(page.getByRole('article')).toHaveCount(14);
  await expect(field).toHaveValue('جرد الشاشات');

  await card.getByRole('link', { name: 'ارجع لفهرس القوالب' }).press('Enter');
  await expect(page).toHaveURL('/templates#reference-template-finder-title');
  const title = page.getByRole('heading', { name: 'بدك بطاقة مرجع معيّنة؟' });
  await expect(title).toBeFocused();
  await expect(title).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('جرد الشاشات');
  await expect(result).toBeVisible();

  await field.fill('غير موجود zzq');
  await expect(finder.getByRole('status')).toContainText('ما لقينا مرجع مطابق');
  await field.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a missing template query offers a working example and Enter reaches its first result', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox', { name: 'ابحث باسم المرجع أو اختصاره' });
  await field.fill('غير موجود zzq');
  await expect(finder.getByRole('status')).toContainText('ما لقينا مرجع مطابق');
  await field.press('Enter');
  const suggestion = finder.getByRole('button', { name: 'جرد الشاشات', exact: true });
  await expect(suggestion).toBeFocused();
  await expect(field).toHaveValue('غير موجود zzq');
  await suggestion.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('جرد الشاشات');
  const link = finder.getByRole('link', { name: /Screens Inventory CSV\/Markdown/ });
  await expect(link).toHaveAttribute('href', '#reference-screen-inventory');
  await field.press('Enter');
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#reference-screen-inventory');
  await expect(page.locator('#reference-screen-inventory')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('reference card bookmarks and the direct template index work without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#reference-sequence');
    await expect(page.getByRole('search', { name: 'بحث القوالب المرجعية' })).toHaveCount(0);
    const card = page.locator('#reference-sequence');
    await expect(card.getByRole('heading', { name: 'Sequence Template' })).toBeInViewport();
    await expect(page.getByRole('article')).toHaveCount(14);
    await card.getByRole('link', { name: 'ارجع لفهرس القوالب' }).press('Enter');
    await expect(page).toHaveURL('/templates#reference-template-finder-title');
    const title = page.getByRole('heading', { name: 'بدك بطاقة مرجع معيّنة؟' });
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();
    await page.keyboard.press('Tab');
    const index = page.getByText('افتح فهرس أسماء القوالب بدون بحث', { exact: true });
    await expect(index).toBeFocused();
    expect((await index.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await index.press('Enter');
    const direct = page.getByRole('navigation', { name: 'روابط بطاقات القوالب المرجعية' });
    await expect(direct.getByRole('link')).toHaveCount(14);
    expect((await direct.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))).sort()).toEqual(
      (await page.getByRole('article').evaluateAll(cards => cards.map(card => '#' + card.id))).sort(),
    );
    const design = direct.getByRole('link', { name: /DESIGN\.md/ });
    await expect(design).toHaveCount(1);
    expect((await design.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await design.press('Enter');
    await expect(page).toHaveURL('/templates#reference-design-md');
    await expect(page.locator('#reference-design-md')).toBeFocused();
    await expect(page.locator('#reference-design-md').getByRole('heading')).toBeInViewport();
    await page.locator('#reference-design-md').getByRole('link', { name: 'ارجع لفهرس القوالب' }).press('Enter');
    await expect(title).toBeFocused();
    await expect(index.locator('..')).toHaveAttribute('open', '');
    await page.keyboard.press('Tab');
    await expect(index).toBeFocused();
    await index.press('Enter');
    const downloadNav = page.getByRole('navigation', { name: 'تصفّح الملفات المتاحة بدون بحث' });
    for (const link of await downloadNav.getByRole('link').all()) {
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
    }
    const examples = page.getByRole('navigation', { name: 'أمثلة محلولة قبل ما تعبّي المسودة' });
    for (const link of await examples.getByRole('link').all()) {
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
    }
    await page.keyboard.press('Tab');
    const stages = page.getByRole('navigation', { name: 'بأي مرحلة أنت؟' });
    await expect(stages.getByRole('link').first()).toBeFocused();
    await stages.getByRole('link', { name: /التنفيذ والمراجعة/ }).press('Enter');
    await expect(page).toHaveURL('/templates#template-build');
    await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
    const build = page.locator('#template-build');
    const heading = build.getByRole('heading', { name: 'التنفيذ والمراجعة', exact: true });
    await expect(build).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect.poll(() => heading.evaluate(element => element.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
    const backToStage = build.getByRole('link', { name: 'ارجع لاختصار «التنفيذ والمراجعة»', exact: true });
    await backToStage.press('Enter');
    await expect(page).toHaveURL('/templates#template-build-shortcut');
    await expect(stages.getByRole('link', { name: /التنفيذ والمراجعة/ })).toBeFocused();
    await expect(stages.getByRole('link', { name: /التنفيذ والمراجعة/ })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('tools guide delays coding setup and supports verified command copy and directory filtering', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tools');
  await expect(page.getByRole('heading', { name: 'الأدوات — ماذا تستخدم؟ ومتى؟' })).toBeVisible();
  await expect(page.getByText('إعداد أدوات التنفيذ يبدأ عند بدء كود الفرونت')).toBeVisible();
  const next = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Next.js', exact: true }) });
  await expect(next).toContainText('المدخلات');
  await expect(next).toContainText('دورة الحياة');
  await next.getByRole('button', { name: 'نسخ الأمر' }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('npx create-next-app@latest');
  await expect(next.getByRole('link', { name: 'المصدر الرسمي' })).toHaveAttribute('href', 'https://nextjs.org/docs/app/api-reference/cli/create-next-app');
  await page.getByRole('button', { name: /إضافة VS Code/ }).click();
  const directory = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });
  await expect(directory.getByRole('heading', { name: /كلاين/ })).toBeVisible();
  await expect(directory.getByRole('heading', { name: /كلود كود/ })).toHaveCount(0);
});

test('blocked command copy reveals an exact LTR selection in the chosen tool card', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: undefined });
  });
  await page.goto('/tools');
  const guide = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const next = guide.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Next.js', exact: true }) });
  const original = await next.locator('pre').textContent();
  expect(original).toContain('npx create-next-app@latest');
  const button = next.getByRole('button', { name: 'نسخ الأمر' });
  await expect(button).toBeEnabled();
  await button.focus();
  await page.keyboard.press('Enter');
  await expect(next.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(next.getByRole('status')).not.toContainText('تم نسخ');
  await expect(button).toBeFocused();
  await page.keyboard.press('Tab');
  const select = next.getByRole('button', { name: 'تحديد نص الأمر' });
  await expect(select).toBeFocused();
  await page.keyboard.press('Enter');
  const manual = next.getByRole('textbox', { name: 'نص الأمر للنسخ اليدوي' });
  await expect(manual).toBeFocused();
  await expect(manual).toHaveAttribute('dir', 'ltr');
  await expect.poll(() => manual.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd))).toBe(original);
  await expect(guide.getByRole('textbox', { name: 'نص الأمر للنسخ اليدوي' })).toHaveCount(1);
  await expect(next.getByRole('link', { name: 'المصدر الرسمي' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('tool command controls identify their command even when two manual panels are open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/tools');
  const guide = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const names = ['DESIGN.md', 'Node.js + npm', 'Next.js', 'UI/UX Pro Max', 'GitHub Spec Kit', 'Python 3.11 + uv'];
  await expect(guide.getByRole('button', { name: /^نسخ الأمر/ })).toHaveCount(names.length);
  for (const name of names) await expect(guide.getByRole('button', { name: `نسخ الأمر: ${name}`, exact: true })).toHaveCount(1);
  async function show(name: string) {
    const card = guide.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) });
    const original = await card.locator('pre').textContent();
    const copy = guide.getByRole('button', { name: `نسخ الأمر: ${name}`, exact: true });
    await expect(copy).toBeEnabled();
    await copy.press('Enter');
    await expect(copy).toBeFocused();
    const select = guide.getByRole('button', { name: `تحديد نص الأمر : ${name}`, exact: true });
    await select.press('Enter');
    const field = guide.getByRole('textbox', { name: `نص الأمر للنسخ اليدوي : ${name}`, exact: true });
    await expect(field).toBeFocused();
    await expect(field).toHaveAttribute('dir', 'ltr');
    await expect(field).toHaveValue(original!);
    const chosen = await field.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd));
    expect(chosen).toBe(original);
    return { copy, field, original };
  }
  const next = await show('Next.js');
  const node = await show('Node.js + npm');
  expect(next.original).not.toBe(node.original);
  await expect(next.field).toBeVisible();
  await expect(node.field).toBeVisible();
  await guide.getByRole('button', { name: 'إغلاق النسخ اليدوي : الأمر، Node.js + npm', exact: true }).press('Enter');
  await expect(node.field).toHaveCount(0);
  await expect(node.copy).toBeFocused();
  await expect(next.field).toHaveValue(next.original!);
  await expect(guide.getByRole('status').filter({ hasText: 'تم نسخ الأمر' })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('tools guide presents sixteen tools with usage stages, review dates, pitfalls, examples, and non-color-reliant verification badges', async ({ page }) => {
  await page.goto('/tools');
  const toolsSection = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const articles = toolsSection.locator('article');
  await expect(articles).toHaveCount(16);

  const expectedTools = [
    'Grill Me',
    'Google AI Studio',
    'Git',
    'GitHub',
    'Mermaid Live',
    'PlantUML / PlantText',
    'dbdiagram.io',
    'Google Stitch',
    'Stitch MCP',
    'DESIGN.md',
    'Node.js + npm',
    'Next.js',
    'UI/UX Pro Max',
    'GitHub Spec Kit',
    'Python 3.11 + uv',
    'Antigravity CLI / IDE',
  ];

  for (let i = 0; i < expectedTools.length; i++) {
    const card = articles.nth(i);
    await expect(card.getByRole('heading', { level: 2 })).toHaveText(expectedTools[i]);
    await expect(card).toContainText('مرحلة الاستخدام');
    await expect(card).toContainText('تاريخ مراجعة المصدر');
    await expect(card).toContainText('أشهر عقبة عملية');
    await expect(card).toContainText('مثال تطبيقي');
    await expect(card).toContainText('متى تستخدمها');
    await expect(card).toContainText('المدخلات');
    await expect(card).toContainText('المخرجات');
    await expect(card).toContainText('دورة الحياة');
    await expect(card.getByRole('link', { name: 'المصدر الرسمي' })).toBeVisible();
    await expect(card.getByRole('link', { name: 'موضوع الاستخدام' })).toBeVisible();

    const badge = card.locator('[data-verification-status]');
    await expect(badge).toBeVisible();
    const statusText = await badge.innerText();
    const validStatuses = ['موثّق من مصدر رسمي', 'اختياري', 'لم يُختبر التثبيت'];
    expect(validStatuses.some((s) => statusText.includes(s))).toBe(true);
    expect(/^[✓◇⚠]/.test(statusText.trim())).toBe(true);
  }
});

test('tools guide displays seven-stage decision table, filters cards by row or chip, and restores full count', async ({ page }) => {
  await page.goto('/tools');

  // Verify decision table is visible before the cards
  const tableSection = page.getByRole('region', { name: 'جدول قرار الأداة — أي أداة في أي مرحلة' });
  await expect(tableSection).toBeVisible();

  const table = tableSection.getByRole('table');
  await expect(table).toBeVisible();

  // Verify headers with scope="col"
  await expect(table.locator('th[scope="col"]')).toHaveText([
    'مرحلة الاستخدام',
    'متى تحتاجها',
    'الأدوات',
    'شرط تخطيها',
  ]);

  // Verify 7 rows with scope="row" in the required order
  const stageRows = table.locator('tbody tr');
  await expect(stageRows).toHaveCount(7);

  const expectedStages = [
    'اكتشاف المتطلبات',
    'التوثيق وإدارة الإصدارات',
    'النمذجة والمخططات',
    'التصميم',
    'نقل التصميم إلى الكود',
    'تنفيذ الفرونت إند',
    'وكيل التنفيذ',
  ];

  for (let i = 0; i < expectedStages.length; i++) {
    const row = stageRows.nth(i);
    await expect(row.locator('th[scope="row"]')).toContainText(expectedStages[i]);
    const cells = row.locator('td');
    await expect(cells).toHaveCount(3);
    await expect(cells.nth(0)).not.toBeEmpty();
    await expect(cells.nth(1)).not.toBeEmpty();
    await expect(cells.nth(2)).not.toBeEmpty();
  }

  const toolsSection = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const articles = toolsSection.locator('article');
  await expect(articles).toHaveCount(16);

  // Filter by clicking a table row (النمذجة والمخططات -> 3 tools)
  const modelingRow = stageRows.filter({ hasText: 'النمذجة والمخططات' });
  await modelingRow.click();
  await expect(articles).toHaveCount(3);
  await expect(page.getByText('عدّاد الأدوات المعروضة: 3 من 16 أداة')).toBeVisible();

  // Return to all stages via «كل المراحل» button
  await page.getByRole('button', { name: /كل المراحل/ }).first().click();
  await expect(articles).toHaveCount(16);
  await expect(page.getByText('عدّاد الأدوات المعروضة: 16 من 16 أداة')).toBeVisible();

  // Filter by stage chip (التصميم -> 1 tool: Google Stitch)
  await page.getByRole('button', { name: /التصميم \(\d+\)/ }).click();
  await expect(articles).toHaveCount(1);
  await expect(articles.first().getByRole('heading', { level: 2 })).toHaveText('Google Stitch');
  await expect(page.getByText('عدّاد الأدوات المعروضة: 1 من 16 أداة')).toBeVisible();

  // Filter by another chip (وكيل التنفيذ -> 1 tool: Antigravity CLI / IDE)
  await page.getByRole('button', { name: /وكيل التنفيذ \(\d+\)/ }).click();
  await expect(articles).toHaveCount(1);
  await expect(articles.first().getByRole('heading', { level: 2 })).toHaveText('Antigravity CLI / IDE');

  // Filter by row button for اكتشاف المتطلبات -> 2 tools
  const discoveryRow = stageRows.filter({ hasText: 'اكتشاف المتطلبات' });
  await discoveryRow.getByRole('button', { name: 'اكتشاف المتطلبات' }).click();
  await expect(articles).toHaveCount(2);

  // Return to all stages via reset control
  await page.getByRole('button', { name: /عرض كل المراحل/ }).click();
  await expect(articles).toHaveCount(16);

  // Responsive check for 390px viewport width: table stays in horizontally scrollable container without page overflow
  await page.setViewportSize({ width: 390, height: 844 });
  const container = tableSection.locator('.table-container');
  await expect(container).toBeVisible();
  const isContainerScrollable = await container.evaluate((el) => el.scrollWidth > el.clientWidth);
  expect(isContainerScrollable).toBe(true);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('diagrams guide displays eight diagrams with core questions, decision rules, inputs, and editor links', async ({ page }) => {
  await page.goto('/diagrams');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('دليل اختيار المخططات الثمانية');
  const articles = page.locator('article');
  await expect(articles).toHaveCount(8);
  for (const card of await articles.all()) {
    await expect(card.getByText('السؤال المحوري:', { exact: true })).toBeVisible();
    await expect(card.locator('ul li')).toHaveCount(3);
    await expect(card.getByText('المدخلات المطلوبة قبل الرسم:', { exact: true })).toBeVisible();
    await expect(card.getByText('المحرر المناسب:', { exact: true })).toBeVisible();
    await expect(card.getByRole('link', { name: 'موضوع الاستخدام' })).toBeVisible();
    await expect(card.getByRole('link', { name: 'المختبر التفاعلي' })).toBeVisible();
  }
});

test('reference topic destinations resolve and reference pages fit phone and desktop widths', async ({ page, request }) => {
  for (const route of ['/templates', '/tools', '/diagrams']) {
    await page.goto(route);
    const destinations = await page.getByRole('link', { name: /^موضوع الاستخدام(?::|$)/ }).evaluateAll((links) => links.map((link) => link.getAttribute('href')!));
    for (const destination of new Set(destinations)) {
      const response = await request.get(destination);
      expect(response.status(), destination).toBe(200);
    }
    for (const width of [390, 768, 1024, 1366, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    }
  }
});

test('Tailwind lesson prepares versioned token mapping before Next project bootstrap', async ({ page }) => {
  await page.goto('/learn/tailwind-css-responsive');
  await expect(page.locator('article').first()).toContainText('Tailwind v4');
  await expect(page.locator('article').first()).toContainText('@theme');
  await expect(page.locator('article').first()).toContainText('الموضوع 33');
  await expect(page.locator('article').first()).toContainText('قيم توضيحية');
  await expect(page.locator('header.rounded-3xl')).toContainText('src/app/globals.css');
  await page.goto('/learn/typescript-types');
  await expect(page.locator('article').first()).toContainText("'student' | 'staff' | 'admin'");
  await expect(page.locator('article').first()).not.toContainText("'faculty'");
});

test('ticket 84: unified search filters both tools and agents, normalizes Arabic, shows counters and empty states, and exposes agent details under editorial caveat', async ({ page }) => {
  await page.goto('/tools');

  // Verify exactly one search input on the page
  const searchInputs = page.locator('input[type="search"]');
  await expect(searchInputs).toHaveCount(1);
  const searchInput = searchInputs.first();

  const toolsSection = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const directorySection = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });

  // Baseline counts before search
  await expect(toolsSection.locator('article')).toHaveCount(16);
  await expect(toolsSection.getByText('عدّاد الأدوات المعروضة: 16 من 16 أداة')).toBeVisible();
  await expect(directorySection.locator('article')).toHaveCount(13);
  await expect(directorySection.getByText(/عدّاد وكلاء البرمجة المعروضين: 13 من 13 وكيل/)).toBeVisible();

  // 1. Unified search: Search "Stitch" - matches tools and agents mentioning Stitch
  await searchInput.fill('Stitch');
  await expect(toolsSection.locator('article')).toHaveCount(2); // Google Stitch, Stitch MCP
  await expect(toolsSection.getByText('عدّاد الأدوات المعروضة: 2 من 16 أداة')).toBeVisible();
  await expect(directorySection.locator('article')).toHaveCount(1); // Antigravity CLI / IDE
  await expect(directorySection.getByText(/عدّاد وكلاء البرمجة المعروضين: 1 من 13 وكيل/)).toBeVisible();
  await expect(directorySection.getByRole('heading', { name: /أنتي جرافيتي/ })).toBeVisible();

  // 2. Arabic normalization: tatweel, tashkeel, hamza
  // Search with tatweel "كـلايـن" -> matches Cline
  await searchInput.fill('كـلايـن');
  await expect(toolsSection.locator('article')).toHaveCount(0);
  const toolsEmptyState = toolsSection.getByRole('status').filter({ hasText: 'لا توجد أدوات تطابق البحث الحالي' });
  await expect(toolsEmptyState).toContainText('لا توجد أدوات تطابق البحث الحالي');
  await expect(toolsEmptyState).toContainText('اقتراح الخطوة التالية');
  await expect(directorySection.locator('article')).toHaveCount(1);
  await expect(directorySection.getByRole('heading', { name: /كلاين/ })).toBeVisible();

  // Search with hamza variation "ادارة" -> matches every tool whose text normalises to it:
  // the documentation stage pair (Git, GitHub) plus the two tools that mention package management.
  await searchInput.fill('ادارة');
  await expect(toolsSection.locator('article')).toHaveCount(4);
  await expect(toolsSection.getByRole('heading', { name: 'Git', exact: true })).toBeVisible();
  await expect(toolsSection.getByRole('heading', { name: 'GitHub', exact: true })).toBeVisible();
  await expect(toolsSection.getByText('عدّاد الأدوات المعروضة: 4 من 16 أداة')).toBeVisible();

  // Search with tashkeel "مُخَطَّط" -> matches diagram tools
  await searchInput.fill('مُخَطَّط');
  await expect(toolsSection.locator('article')).toHaveCount(3); // Mermaid, PlantUML, dbdiagram

  // 3. Complete mismatch -> both sections show explicit empty state with suggested next step
  await searchInput.fill('كلمةغيرموجودة123');
  await expect(toolsSection.locator('article')).toHaveCount(0);
  await expect(toolsSection.getByText('عدّاد الأدوات المعروضة: 0 من 16 أداة')).toBeVisible();
  const toolsEmpty = toolsSection.getByRole('status').filter({ hasText: 'لا توجد أدوات تطابق البحث الحالي' });
  await expect(toolsEmpty).toContainText('لا توجد أدوات تطابق البحث الحالي');
  await expect(toolsEmpty).toContainText('اقتراح الخطوة التالية');
  await expect(toolsEmpty.getByRole('button', { name: 'عرض كل الأدوات' })).toBeVisible();

  await expect(directorySection.locator('article')).toHaveCount(0);
  await expect(directorySection.getByText(/عدّاد وكلاء البرمجة المعروضين: 0 من 13 وكيل/)).toBeVisible();
  const agentsEmpty = directorySection.getByRole('status').filter({ hasText: 'لا يوجد وكلاء يطابقون' });
  await expect(agentsEmpty).toContainText('لا يوجد وكلاء يطابقون خيارات البحث والتصفية الحالية');
  await expect(agentsEmpty).toContainText('اقتراح الخطوة التالية');
  await expect(agentsEmpty.getByRole('button', { name: 'مسح كلمة البحث' })).toBeVisible();

  // Clear search using the empty state button
  await toolsEmpty.getByRole('button', { name: 'عرض كل الأدوات' }).click();
  await expect(toolsSection.locator('article')).toHaveCount(16);
  await expect(directorySection.locator('article')).toHaveCount(13);

  // 4. Agent directory details, pricing, freeOffer, install, and review date
  const clineCard = directorySection.getByRole('article').filter({ has: page.getByRole('heading', { name: /كلاين/ }) });
  await expect(clineCard).toBeVisible();
  const details = clineCard.locator('details');
  await expect(details).toBeVisible();
  await details.locator('summary').click();
  await expect(details).toContainText('حذر تحريري');
  await expect(details).toContainText('2026-10-18');
  await expect(details).toContainText('السعر:');
  await expect(details).toContainText('الإضافة مجانية — تدفع لمزود الـ API الذي تختاره');
  await expect(details).toContainText('العرض المجاني:');
  await expect(details).toContainText('مجانية كإضافة؛ اربطها بمزود له طبقة مجانية');
  await expect(details).toContainText('التثبيت:');
  await expect(details).toContainText('ext install saoudrizwan.claude-dev');

  // Verify review date is displayed beside the agent counter
  await expect(directorySection).toContainText('تاريخ آخر مراجعة تحريرية: 18 أكتوبر 2026 (2026-10-18)');

  // 5. Category filtering combined with search
  await directorySection.getByRole('button', { name: /إضافة VS Code/ }).click();
  await searchInput.fill('كود');
  const vscodeShown = directorySection.locator('article');
  const count = await vscodeShown.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await expect(vscodeShown.nth(i)).toContainText('إضافة VS Code');
  }
  await expect(directorySection.getByRole('heading', { name: /كلود كود/ })).toHaveCount(0);
  await expect(directorySection.getByRole('heading', { name: /أوبن كود/ })).toHaveCount(0);
});

test('old setup terms lead to current migration guidance or an explicit archive', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const directory = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });

  await search.fill('Gemini CLI');
  const google = directory.getByRole('article').filter({ has: page.getByRole('heading', { name: /Antigravity CLI \/ IDE/ }) });
  await expect(google).toBeVisible();
  await expect(google).toContainText('18 يونيو 2026');
  const quickstart = google.getByRole('link', { name: 'دليل بدء Antigravity CLI' });
  await expect(quickstart).toHaveAttribute('href', 'https://antigravity.google/docs/getting-started/?tab=cli&app=antigravity');
  expect((await quickstart.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(google.getByRole('link', { name: 'إعلان Google عن الانتقال' })).toHaveAttribute('href', /developers.googleblog.com/);
  await google.locator('summary').click();
  await expect(google.locator('code')).toHaveCount(0);
  await expect(google).toContainText('لا تفترض وجود حصة مجانية');

  await search.fill('Roo Code');
  const roo = directory.getByRole('article').filter({ has: page.getByRole('heading', { name: /Roo Code/ }) });
  await expect(roo).toBeVisible();
  await expect(roo).toContainText('مرجع تاريخي: توقف الدعم');
  await expect(roo).toContainText('15 مايو 2026');
  await expect(roo.getByRole('link', { name: 'إعلان إيقاف Roo Code' })).toHaveAttribute('href', /Roo-Code-Docs.*sunset/);
  await roo.locator('summary').click();
  await expect(roo.locator('code')).toHaveCount(0);
  await expect(roo.getByRole('link').and(roo.locator('a[target="_blank"]'))).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('agent category filters expose their selected state and recover keyboard focus after clearing a category', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/tools');
  const directory = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });
  const filters = directory.getByRole('group', { name: 'تصفية حسب نوع الوكيل' });
  const all = filters.getByRole('button', { name: /^الكل/ });
  const cli = filters.getByRole('button', { name: /^وكيل طرفية CLI/ });
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(cli).toHaveAttribute('aria-pressed', 'false');
  await cli.press('Enter');
  await expect(cli).toBeFocused();
  await expect(cli).toHaveAttribute('aria-pressed', 'true');
  await expect(all).toHaveAttribute('aria-pressed', 'false');
  await expect(cli).toHaveAttribute('aria-controls', 'agent-directory-results');
  expect(await cli.evaluate(node => node.getBoundingClientRect().height)).toBeGreaterThanOrEqual(44);
  await expect(page.locator('#agent-directory-results article').first()).toBeVisible();

  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  await search.fill('لا يطابق أي وكيل 123');
  await expect(directory.getByText('ما في نتائج مطابقة حتى في الفئات الأخرى', { exact: false })).toBeVisible();
  await directory.getByRole('button', { name: 'ألغِ فلتر الفئة فقط' }).press('Enter');
  await expect(all).toBeFocused();
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(search).toHaveValue('لا يطابق أي وكيل 123');
  await directory.getByRole('button', { name: 'مسح كلمة البحث', exact: true }).press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await search.fill('Stitch');
  await page.getByRole('region', { name: 'دليل أدوات المسار' }).getByRole('button', { name: 'مسح كلمة البحث', exact: true }).press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  const setupHelp = directory.getByRole('navigation', { name: 'مراجعة قبل توصيل الأدوات' });
  await expect(setupHelp.getByRole('link', { name: 'ميّز بين البرومبت والقاعدة والمهارة' })).toHaveAttribute('href', '/learn/agent-skills#skill-prompt-rule-title');
  await setupHelp.getByRole('link', { name: 'راجع صلاحية القراءة قبل توصيل MCP' }).press('Enter');
  await expect(page).toHaveURL(/\/learn\/mcp-protocol#mcp-folder-scope-title$/);
  await expect(page.getByRole('heading', { name: 'المجلد محدّد. هل صار للقراءة فقط؟' })).toBeInViewport();
});

test('returning from a tool reference restores the search and agent category without persisting query text', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const filters = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' });
  const stages = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' });
  const cli = filters.getByRole('button', { name: /^وكيل طرفية CLI/ });
  const design = stages.getByRole('button', { name: /^التصميم \(/ });
  await search.fill('Stitch');
  await cli.press('Enter');
  await design.press('Enter');
  await expect(cli).toHaveAttribute('aria-pressed', 'true');
  await expect(design).toHaveAttribute('aria-pressed', 'true');
  for (const [label, href] of [
    ['راجع صلاحية القراءة قبل توصيل MCP', '/learn/mcp-protocol#mcp-folder-scope-title'],
    ['دليل الموديلات التكميلي', '/models'],
  ]) {
    const reference = page.getByRole('link', { name: new RegExp(label) });
    expect((await reference.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await reference.press('Enter');
    await expect(page).toHaveURL(href);
    await page.goBack();
    await expect(page).toHaveURL('/tools');
    await expect(search).toHaveValue('Stitch');
    await expect(cli).toHaveAttribute('aria-pressed', 'true');
    await expect(design).toHaveAttribute('aria-pressed', 'true');
    await expect(reference).toBeFocused();
  }
  const serialized = await page.evaluate(() => JSON.stringify({ history: window.history.state, local: { ...localStorage }, session: { ...sessionStorage } }));
  expect(serialized).not.toContain('Stitch');
  await page.reload();
  await expect(search).toHaveValue('');
  await expect(filters.getByRole('button', { name: /^الكل/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(stages.getByRole('button', { name: /^كل المراحل/ })).toHaveAttribute('aria-pressed', 'true');
});

for (const scroll of ['normal', 'late restoration', 'learner scroll'] as const) {
  test(`the exact tool lesson link restores both filters and its card focus on Back (${scroll})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/tools');
    const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
    const cli = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
    const design = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^التصميم \(/ });
    await search.fill('Stitch');
    await cli.press('Enter');
    await design.press('Enter');
    const link = page.getByRole('link', { name: 'موضوع الاستخدام: Google Stitch', exact: true });
    await expect(link).toHaveAttribute('href', '/learn/stitch-reference-screen');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/stitch-reference-screen');
    if (scroll !== 'normal') {
      await page.evaluate(learnerScroll => {
        // Simulate a browser restoring a stale scroll position after app focus.
        const onFocus = (event: FocusEvent) => {
          if (!(event.target instanceof HTMLAnchorElement) || event.target.dataset.courseToolTopic !== 'Google Stitch') return;
          document.removeEventListener('focusin', onFocus);
          requestAnimationFrame(() => requestAnimationFrame(() => {
            if (learnerScroll) window.dispatchEvent(new WheelEvent('wheel', { deltaY: -1000 }));
            window.scrollTo({ top: 0, behavior: 'instant' });
            document.documentElement.dataset.testToolsLateScroll = 'yes';
          }));
        };
        document.addEventListener('focusin', onFocus);
      }, scroll === 'learner scroll');
    }
    await page.goBack();
    await expect(page).toHaveURL('/tools');
    await expect(search).toHaveValue('Stitch');
    await expect(cli).toHaveAttribute('aria-pressed', 'true');
    await expect(design).toHaveAttribute('aria-pressed', 'true');
    await expect(link).toBeFocused();
    if (scroll !== 'normal') await expect(page.locator('html')).toHaveAttribute('data-test-tools-late-scroll', 'yes');
    if (scroll === 'learner scroll') {
      const positions = await page.evaluate(() => new Promise<number[]>(resolve => {
        const samples: number[] = [];
        const start = performance.now();
        function sample() {
          samples.push(window.scrollY);
          if (performance.now() - start > 220) resolve(samples);
          else requestAnimationFrame(sample);
        }
        requestAnimationFrame(sample);
      }));
      expect(positions.every(position => position === 0)).toBe(true);
    } else {
      await expect(link).toBeInViewport();
      await expect.poll(() => link.evaluate(node => {
        const { top, bottom } = node.getBoundingClientRect();
        const header = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
        return top >= header && bottom <= innerHeight;
      })).toBe(true);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const serialized = await page.evaluate(() => JSON.stringify({ history: window.history.state, local: { ...localStorage }, session: { ...sessionStorage } }));
    expect(serialized).not.toContain('Stitch');
  });
}

test('the model directory labels Gemini 2.5 Pro historical without recommending it for new work', async ({ page }) => {
  await page.goto('/models');
  await expect(page.getByRole('heading', { name: 'ابدأ بموديل مدعوم ومتاح لحسابك' })).toBeVisible();
  await expect(page.getByRole('heading', { name: /ابدأ بـ Gemini 2.5 Pro/ })).toHaveCount(0);
  const legacy = page.getByRole('row').filter({ hasText: 'Gemini 2.5 Pro' });
  await expect(legacy).toContainText('إصدار قديم');
  await expect(legacy).toContainText('غير متاح للاختيار في Google AI Studio');
  await expect(legacy.getByRole('link', { name: /مرجع المزوّد/ })).toHaveAttribute('href', 'https://aistudio.google.com/docs/deprecations');
});

test('the model directory guides by task and keeps retired Claude models out of recommendations', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/models');
  await expect(page).toHaveTitle('مؤشر الموديلات | Ai_agents');
  const guide = page.getByRole('region', { name: 'ابدأ حسب المهمة' });
  await expect(guide.getByRole('article')).toHaveCount(4);
  await expect(guide.getByRole('heading', { name: 'ابدأ بتعديل صغير واختبار واضح' })).toBeVisible();
  await expect(guide).not.toContainText(/Claude Sonnet 4\.5|Claude Opus 4\.1|Qwen3 Max/);
  for (const [model, date] of [['Claude Sonnet 4.5', '30 نوفمبر 2026'], ['Claude Opus 4.1', '5 أغسطس 2026']]) {
    const legacy = page.getByRole('row').filter({ hasText: model });
    await expect(legacy).toContainText('إصدار قديم');
    await expect(legacy).toContainText(date);
    await expect(legacy.getByRole('link', { name: /مرجع المزوّد/ })).toHaveAttribute('href', 'https://platform.claude.com/docs/en/about-claude/model-deprecations');
  }
  const qwen = page.getByRole('article').filter({ has: page.getByRole('heading', { name: /Qwen3 Max/ }) });
  await expect(qwen).toContainText('مثال على موديل Qwen مستضاف');
  await expect(qwen).not.toContainText('أفضل مفتوح المصدر');
  await expect(page.getByRole('link', { name: 'يوضّح Ollama الفرق بين التشغيل المحلي والخدمة السحابية' })).toHaveAttribute('href', 'https://ollama.com/privacy');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the model table keeps the row name visible when a narrow RTL viewport scrolls by keyboard', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    const scroller = page.getByRole('region', { name: 'جدول الموديلات قابل للتمرير' });
    await expect(scroller).toHaveAccessibleDescription(/اسم الموديل بيضل ظاهر/);
    const table = scroller.getByRole('table');
    const columnTitle = table.getByRole('columnheader', { name: 'الموديل', exact: true });
    const rowName = table.getByRole('rowheader').first();
    const vendor = table.getByRole('cell').first();
    const x = async (locator: typeof vendor) => locator.evaluate(node => node.getBoundingClientRect().x);
    const before = { title: await x(columnTitle), name: await x(rowName), vendor: await x(vendor) };
    await scroller.focus();
    await scroller.press('ArrowLeft');
    await expect(scroller).toBeFocused();
    await expect.poll(async () => (await x(vendor)) - before.vendor).toBeGreaterThan(10);
    expect(Math.abs((await x(columnTitle)) - before.title)).toBeLessThan(2);
    expect(Math.abs((await x(rowName)) - before.name)).toBeLessThan(2);
    expect((await rowName.boundingBox())!.width).toBeLessThan((await scroller.boundingBox())!.width * 0.65);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the model comparison worksheet is blank and copies the same task criteria exactly', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/models');
  const summary = page.getByText('افتح قالب تجربة موديلين على نفس المهمة', { exact: true });
  const panel = summary.locator('..');
  await summary.press('Enter');
  const source = panel.locator('pre');
  await expect(source).toContainText('نفس الطلب والملفات والصلاحيات');
  expect((await source.textContent())?.match(/نتيجة التجربة: لم يُختبر/g)).toHaveLength(2);
  await panel.getByRole('button', { name: 'نسخ المسودة' }).click();
  await expect(panel.getByRole('status')).toContainText('تم نسخ المسودة');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the model worksheet opens at its direct link and receives keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/models');
  const link = page.getByRole('link', { name: 'انتقل لقالب المقارنة ↓' });
  const summary = page.locator('#model-trial-template');
  await expect(summary.locator('..')).not.toHaveAttribute('open', '');
  await link.press('Enter');
  await expect(page).toHaveURL('/models#model-trial-template');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await expect(summary.locator('..').locator('pre')).toBeVisible();
  await expect.poll(() => summary.evaluate((el) => el.getBoundingClientRect().top >=
    (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
  )).toBe(true);
  await page.goBack();
  await expect(page).toHaveURL('/models');
  await page.goto('/models#model-trial-template');
  await page.reload();
  await expect(summary).toBeFocused();
  await expect(summary.locator('..').locator('pre')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the worksheet still expands with JavaScript disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    await page.getByRole('link', { name: 'انتقل لقالب المقارنة ↓' }).click();
    await expect(page).toHaveURL('/models#model-trial-template');
    const summary = page.locator('#model-trial-template');
    await summary.press('Enter');
    await expect(summary.locator('..').locator('pre')).toContainText('نفس الطلب والملفات والصلاحيات');
  } finally {
    await context.close();
  }
});

test('ticket 87: the guide is keyboard operable, keeps Arabic RTL with LTR code, and shows distinct badges in both themes', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tools');
  const toolsRegion = page.getByRole('region', { name: 'دليل أدوات المسار' });

  // Arabic reading order for the page, Latin direction for code and technical links
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const codeBlock = toolsRegion.locator('pre[dir="ltr"]').first();
  await expect(codeBlock).toBeVisible();
  const reviewDate = toolsRegion.locator('dd[dir="ltr"]').first();
  await expect(reviewDate).toBeVisible();
  await expect(reviewDate).toHaveText(/\d{4}-\d{2}-\d{2}/);

  // Keyboard: the labelled search field drives the filter, the clear button works with Enter,
  // and a stage chip is operable from the keyboard.
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  await search.focus();
  await page.keyboard.type('mermaid');
  await expect(toolsRegion.getByRole('heading', { level: 2, name: 'Mermaid Live' })).toBeVisible();
  await expect.poll(async () => await toolsRegion.locator('article').count()).toBeLessThan(16);

  const clear = toolsRegion.getByRole('button', { name: 'مسح كلمة البحث' });
  await clear.focus();
  await page.keyboard.press('Enter');
  await expect(toolsRegion.locator('article')).toHaveCount(16);

  const stageChip = page.getByRole('button', { name: /التصميم \(\d+\)/ });
  await stageChip.focus();
  await page.keyboard.press('Enter');
  await expect(toolsRegion.locator('article')).toHaveCount(1);
  await expect(toolsRegion.getByRole('heading', { level: 2, name: 'Google Stitch' })).toBeVisible();

  // Copying an install command from the guide reports its own confirmation.
  await toolsRegion.getByRole('button', { name: /عرض كل المراحل/ }).click();
  await expect(toolsRegion.locator('article')).toHaveCount(16);
  const nextCard = toolsRegion.locator('article').filter({ has: page.getByRole('heading', { level: 2, name: 'Next.js' }) });
  await nextCard.getByRole('button', { name: 'نسخ الأمر' }).click();
  await expect(toolsRegion.getByRole('status').filter({ hasText: 'تم نسخ الأمر' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('npx create-next-app@latest');

  // The verification state is readable as text and stays distinct from the card in both themes.
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => document.documentElement.setAttribute('data-theme', value), theme);
    const badge = toolsRegion.locator('[data-verification-status]').first();
    await expect(badge).toBeVisible();
    const label = (await badge.innerText()).trim();
    expect(['موثّق من مصدر رسمي', 'اختياري', 'لم يُختبر التثبيت'].some((state) => label.includes(state))).toBe(true);

    const { badgeBackground, cardBackground } = await badge.evaluate((element) => {
      const card = element.closest('article');
      return {
        badgeBackground: getComputedStyle(element).backgroundColor,
        cardBackground: card ? getComputedStyle(card).backgroundColor : '',
      };
    });
    expect(badgeBackground, `badge background in ${theme} theme`).not.toBe(cardBackground);
  }
});

test('the tool search clears just the phrase on a 320px phone and retains both filters', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/tools');
  const mainSearch = page.getByRole('search', { name: 'بحث دليل الأدوات', exact: true });
  const input = mainSearch.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const clear = mainSearch.getByRole('button', { name: 'مسح كلمة البحث', exact: true });
  const stage = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^التصميم \(/ });
  const agent = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
  await stage.click();
  await agent.click();
  for (const query of ['Google Stitch', 'تصميم']) {
    await input.fill(query);
    await expect(clear).toBeVisible();
    expect((await clear.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (query === 'تصميم') await clear.click();
    else await input.press('Escape');
    await expect(input).toHaveValue('');
    await expect(input).toBeFocused();
    await expect(clear).toHaveCount(0);
    await expect(stage).toHaveAttribute('aria-pressed', 'true');
    await expect(agent).toHaveAttribute('aria-pressed', 'true');
  }
});

test('one tools search jumps by keyboard to either result list without putting the phrase in the URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/tools');
  const input = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const quickLinks = page.getByRole('navigation', { name: 'انتقل لنتائج البحث' });
  await expect(quickLinks).toHaveCount(0);
  const query = 'no-tool-match-zz';
  await input.fill(query);
  const first = quickLinks.getByRole('link', { name: 'نتائج أدوات المسار', exact: true });
  await input.press('Control+Enter');
  await expect(input).toBeFocused();
  await page.keyboard.down('Enter');
  try {
    await expect(first).toBeFocused();
    await expect(first).toBeInViewport();
    await page.keyboard.down('Enter');
    await expect(page).toHaveURL('/tools');
    await expect(input).toHaveValue(query);
  } finally {
    await page.keyboard.up('Enter');
  }
  await page.keyboard.press('Tab');
  await expect(quickLinks.getByRole('link', { name: 'نتائج دليل الوكلاء', exact: true })).toBeFocused();
  for (const [label, fragment, empty] of [
    ['نتائج أدوات المسار', 'course-tool-results-heading', 'لا توجد أدوات تطابق البحث الحالي'],
    ['نتائج دليل الوكلاء', 'agent-directory-results-heading', 'لا يوجد وكلاء يطابقون'],
  ] as const) {
    const link = quickLinks.getByRole('link', { name: label });
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const target = page.getByRole('heading', { name: label, exact: true });
    await expect(target).toHaveId(fragment);
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    await expect(page).toHaveURL(new RegExp('/tools#' + fragment + '$'));
    await expect(page.getByText(empty, { exact: false })).toBeVisible();
    await expect(input).toHaveValue(query);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('long Arabic and Latin phrases stay readable in all four search messages at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const echoes = page.locator('bdi[data-tools-query-echo]');
  for (const query of ['كتابة'.repeat(24), 'NoCourseToolHere'.repeat(12)]) {
    await search.fill(query);
    await expect(echoes).toHaveCount(4);
    await expect(echoes.first()).toHaveText('«' + query + '»');
    const visibleLines = await echoes.evaluateAll(nodes => nodes.map(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      return [...range.getClientRects()].filter(rect => rect.width > 0).map(rect => ({
        left: rect.left,
        right: rect.right,
        viewport: innerWidth,
      }));
    }));
    expect(visibleLines.every(lines => lines.length > 1 && lines.every(({ left, right, viewport }) => left >= -1 && right <= viewport + 1))).toBe(true);
    await expect(search).toHaveValue(query);
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`model comparison separates a synthetic example from the blank controlled-trial worksheet (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      if (javaScriptEnabled) await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const page = await context.newPage();
      await page.goto('/models');
      const summary = page.locator('#model-trial-template');
      await summary.press('Enter');
      const panel = summary.locator('..');
      const toggle = panel.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true });
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      const example = toggle.locator('..');
      await expect(example).toContainText('مش قياس لموديلات حقيقية');
      await expect(example).toContainText('المدة غير محدّدة');
      await expect(example).toContainText('اخترع مدة');
      await expect(example).toContainText('ما قدر يفتحه بسبب الصلاحيات');
      const blockedToggle = example.getByText('اكشف جواب حالة المرفق', { exact: true });
      const blockedAnswer = blockedToggle.locator('..').getByText(/سجّل «تعذّر التشغيل بنفس المدخلات»/);
      await expect(blockedAnswer).toBeHidden();
      await page.keyboard.press('Tab');
      await expect(blockedToggle).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(blockedAnswer).toBeVisible();
      await expect(blockedAnswer).toContainText('خلّي القرار معلّق');
      const extractedText = example.locator('#model-trial-extracted-text');
      await page.keyboard.press('Tab');
      await expect(extractedText).toBeFocused();
      const repeated = example.getByText('إذا تبدّلت النتيجة بالمحاولة الثانية، أي محاولة نحسب؟', { exact: true });
      await page.keyboard.press('Tab');
      await expect(repeated).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(repeated.locator('..')).toContainText('٢ من ٣ لكل خيار');
      await expect(repeated.locator('..')).toContainText('سجّلها منفصلة مع السبب');
      await expect(repeated.locator('..')).toContainText('الرد الأول «لم يطابق» والتصحيح «طابق بعد تلميح»');
      await expect(repeated.locator('..')).toContainText('ما تستبدل نتيجته بالتصحيح');
      const backToText = repeated.locator('..').getByRole('link', { name: 'ارجع للنص الفارغ وسجّل الردّين' });
      await page.keyboard.press('Tab');
      await expect(backToText).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(repeated.locator('..').getByRole('link', { name: 'ارجع للقالب وسجّل المدخلات المشتركة' })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(example.getByText('شو بتختار لو ما بتعرف اسم الموديل؟', { exact: true })).toBeFocused();
      const settings = example.getByText('نفس الموديل بإعدادين. ليش جواب واحد ناقص؟', { exact: true });
      await page.keyboard.press('Tab');
      await expect(settings).toBeFocused();
      expect((await settings.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Enter');
      await expect(settings.locator('..')).toContainText('ما طابق معيار المهمة بهالإعداد');
      await expect(settings.locator('..')).toContainText('ما بتنسب فرق هالتجربة للموديل');
      await expect(settings.locator('..')).toContainText('السبب غير مؤكّد');
      const changedBoth = example.getByText('غيّرنا الموديل والبرومبت سوا. شو اللي حسّن الجواب؟', { exact: true });
      await page.keyboard.press('Tab');
      await expect(changedBoth).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(example.locator('#model-trial-unconfirmed-version')).toBeFocused();
      const conflicting = example.getByText('المصدران مختلفان. كيف بنقيّم الجواب؟', { exact: true });
      await page.keyboard.press('Tab');
      await expect(conflicting).toBeFocused();
      expect((await conflicting.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const conflictAnswer = conflicting.locator('..').locator('p').first();
      await expect(conflictAnswer).toBeHidden();
      await page.keyboard.press('Enter');
      await expect(conflictAnswer).toBeVisible();
      await expect(conflictAnswer).toContainText('الملاحظة أ بتقول مدة الاستعارة يومان، والملاحظة ب بتقول ثلاثة أيام');
      await expect(conflicting.locator('..')).toContainText('ينسب كل وحدة لمصدرها، ويقول إن المدة المعتمدة غير محسومة');
      await expect(conflicting.locator('..')).toContainText('ما شغّلنا موديلات حقيقية في هالمثال');
      const cost = example.getByText('المحاولة أرخص. هل الجواب المقبول أرخص كمان؟', { exact: true });
      await page.keyboard.press('Tab');
      await expect(cost).toBeFocused();
      expect((await cost.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const timing = example.locator('summary#model-trial-reply-timing');
      await page.keyboard.press('Tab');
      await expect(timing).toBeFocused();
      await expect(timing).toBeInViewport();
      expect((await timing.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const timingDetails = timing.locator('..');
      await expect(timingDetails).not.toHaveAttribute('open', '');
      await page.keyboard.press('Enter');
      await expect(timingDetails).toHaveAttribute('open', '');
      await expect(timingDetails.locator('dd')).toHaveText([
        'أول نص بعد ثانية واحدة؛ الجواب الكامل بعد ٩ ثوانٍ.',
        'أول نص بعد ٣ ثوانٍ؛ الجواب الكامل بعد ٥ ثوانٍ.',
      ]);
      await page.keyboard.press('Tab');
      await expect(timingDetails.getByRole('link', { name: 'ارجع لنفس المثال في الفهرس', exact: true })).toBeFocused();
      const privacy = example.getByText('ملف التجربة فيه بيانات طلاب حقيقية. شو نرسل للموديلين؟', { exact: true });
      await page.keyboard.press('Tab');
      await expect(example.locator('#model-trial-required-check')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(privacy).toBeFocused();
      expect((await privacy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Enter');
      await expect(privacy.locator('..')).toContainText('لا ترفع الملف الحقيقي');
      await expect(privacy.locator('..')).toContainText('نفس الملف الاصطناعي ونفس الطلب');
      await expect(privacy.locator('..')).toContainText('خلّي المقارنة معلّقة');
      const source = panel.getByLabel('نص قالب مقارنة الموديلات', { exact: true });
      await page.keyboard.press('Tab');
      const simple = panel.locator('summary').filter({ hasText: 'هل بدنا موديل أصلًا لهالمهمة؟' });
      await expect(simple).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(source).toBeFocused();
      await expect(source).toContainText('جلستان جديدتان بنفس التعليمات والأدوات');
      await expect(source).not.toContainText('٧ أيام');
      await expect(source).not.toContainText('المدة المعتمدة غير محسومة');
      await panel.getByRole('link', { name: 'شوف مثال التصحيح بعد تلميح' }).press('Enter');
      await expect(page.locator('#model-trial-assisted-answer')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(backToText).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-blank-text');
      await expect(source).toBeFocused();
      if (javaScriptEnabled) {
        await panel.getByRole('button', { name: 'نسخ المسودة' }).click();
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
      }
      // Download uses the already-rendered template, not a network request or clipboard.
      await context.setOffline(true);
      await source.focus();
      await page.keyboard.press('Tab');
      const downloadLink = panel.getByRole('link', { name: 'تنزيل قالب المقارنة Markdown' });
      await expect(downloadLink).toBeFocused();
      expect((await downloadLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
      expect(download.suggestedFilename()).toBe('model-comparison.md');
      const file = await download.path();
      expect(file).not.toBeNull();
      const text = readFileSync(file!, 'utf8');
      expect(text).toBe(await source.textContent());
      expect(text.match(/نتيجة التجربة: لم يُختبر/g)).toHaveLength(2);
      expect(text.match(/إعدادات تؤثّر على الجواب/g)).toHaveLength(2);
      expect(text).not.toContain('ما طابق معيار المهمة');
      expect(text.match(/إذا تعذّر التشغيل بنفس المدخلات/g)).toHaveLength(2);
      expect(text).toContain('لا قرار حتى تتساوى الشروط');
      expect(text).not.toContain('٧ أيام');
      expect(text).not.toContain('عائق الصلاحيات');
      expect(text).toContain('عدد المحاولات المخطّط لكل خيار قبل البدء');
      expect(text).toContain('اذكر المعلّقة والمتعذّرة وغير المبدوءة منفصلة');
      expect(text).toContain('طابق المعيار / لم يطابقه / الحكم معلّق / تعذّرت المقارنة / لم تبدأ');
      expect(text).toContain('ما الذي أقارنه؟ [الموديل / البرومبت / إعدادان كاملان؛ وما الذي سأثبّته؟]');
      expect(text.match(/نسخة البرومبت: \[/g)).toHaveLength(2);
      expect(text).toContain('لا تستبدل نتيجة المحاولة السابقة');
      expect(text).toContain('| الخيار ورقم المحاولة | نسخة الموديل والبرومبت | الحالة | الدليل أو السبب |\n| --- | --- | --- | --- |\n| ___ | ___ | ___ | ___ |');
      expect(text).not.toContain('لخّص الملاحظة');
      expect(text.match(/المخطّط ___؛ القابل للمقارنة ___؛ المطابق ___؛ الحكم معلّق ___؛ المتعذّر ___؛ لم يبدأ ___\./g)).toHaveLength(2);
      expect(text).toContain('معرّف المحاولة الأولى ونتيجتها: [القيمة والدليل]');
      expect(text).toContain('نتيجة الرد بعد المساعدة: [المشاهَد والدليل / لم يُفحص]');
      expect(text).toContain('لا تحسب التصحيح بدل الرد الأول في الخلاصة');
      expect(text).not.toContain('طابق بعد تلميح');
      expect(text).not.toContain('٣ من ٣');
      expect(text).not.toContain('٢ من ٣');
      expect(text).toContain('نسخة مادة الاختبار المسموح بمشاركتها:');
      expect(text).not.toContain('DEMO-01');
      await expect(page).toHaveURL('/models#model-trial-blank-text');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('tools and agent directories retain working reading paths without dead filters', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/tools');
    const tools = page.getByRole('region', { name: 'دليل أدوات المسار' });
    const agents = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });
    await expect(tools.getByRole('searchbox')).toHaveCount(0);
    await expect(tools.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' })).toHaveCount(0);
    await expect(agents.getByRole('group', { name: 'تصفية حسب نوع الوكيل' })).toHaveCount(0);
    const stageTable = tools.getByRole('region', { name: 'جدول الأدوات القابل للتمرير' });
    await expect(stageTable.getByRole('button')).toHaveCount(0);
    await expect(stageTable.getByRole('row')).toHaveCount(8);
    await expect(stageTable).toHaveAccessibleDescription(/اسم المرحلة بيضل ظاهر/);
    const stageColumn = stageTable.getByRole('columnheader', { name: 'مرحلة الاستخدام', exact: true });
    const firstStage = stageTable.getByRole('rowheader', { name: 'اكتشاف المتطلبات', exact: true });
    const lastStage = stageTable.getByRole('rowheader', { name: 'وكيل التنفيذ', exact: true });
    const skipColumn = stageTable.getByRole('columnheader', { name: 'شرط تخطيها', exact: true });
    const columns = [stageColumn, firstStage, lastStage];
    const x = async (col: typeof firstStage) => col.evaluate(el => el.getBoundingClientRect().x);
    const pinnedBefore = await Promise.all(columns.map(x));
    const movingBefore = await x(skipColumn);
    await stageTable.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(stageTable).toBeFocused();
    await expect.poll(async () => (await x(skipColumn)) - movingBefore).toBeGreaterThan(10);
    for (const [i, header] of columns.entries()) {
      expect(Math.abs((await x(header)) - pinnedBefore[i])).toBeLessThan(2);
      expect((await header.boundingBox())!.width).toBeLessThan((await stageTable.boundingBox())!.width * 0.65);
    }

    const browse = tools.getByRole('navigation', { name: 'تصفّح أدلة الأدوات والوكلاء' });
    for (const [name, id] of [
      ['نتائج أدوات المسار', 'course-tool-results-heading'],
      ['نتائج دليل الوكلاء', 'agent-directory-results-heading'],
    ]) {
      const jump = browse.getByRole('link', { name, exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(`/tools#${id}`);
      await expect(page.locator(`#${id}`)).toBeFocused();
      await expect(page.locator(`#${id}`)).toBeInViewport();
    }
    await expect(tools.locator('article')).toHaveCount(16);
    await expect(agents.locator('article')).toHaveCount(13);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('a stage-filtered tools search reveals hidden hits without losing the query, agent filter, or focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const tools = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const design = tools.getByRole('button', { name: /^التصميم \(/ });
  await design.press('Enter');
  const agent = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
  await agent.press('Enter');
  const empty = tools.getByRole('status').filter({ hasText: 'لا توجد أدوات تطابق البحث الحالي' });
  await search.fill('no-tool-match-zz');
  await expect(empty).toBeVisible();
  const reveal = empty.getByRole('button', { name: 'اعرض النتائج في كل المراحل' });
  await expect(reveal).toHaveCount(0);

  const query = 'github-docs-collaboration';
  await search.fill(query);
  await expect(empty).toContainText('عدد النتائج في المراحل الأخرى: 1');
  expect((await reveal.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await reveal.press('Enter');
  const heading = tools.getByRole('heading', { name: 'نتائج أدوات المسار', exact: true });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(empty).toHaveCount(0);
  await expect(tools.getByRole('heading', { name: 'GitHub', exact: true })).toBeVisible();
  await expect(design).toHaveAttribute('aria-pressed', 'false');
  await expect(agent).toHaveAttribute('aria-pressed', 'true');
  await expect(search).toHaveValue(query);
  await expect(page).toHaveURL(/\/tools$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('agent results from another category are revealed without changing the shared query or tool stage', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const stage = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^التصميم \(/ });
  await stage.press('Enter');
  const directory = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });
  const filters = directory.getByRole('group', { name: 'تصفية حسب نوع الوكيل' });
  const cli = filters.getByRole('button', { name: /^وكيل طرفية CLI/ });
  await cli.press('Enter');
  await search.fill('كـلايـن');
  const empty = directory.getByRole('status').filter({ hasText: 'لا يوجد وكلاء يطابقون' });
  await expect(empty).toContainText('عدد النتائج في الفئات الأخرى: 1');
  const reveal = empty.getByRole('button', { name: 'اعرض النتائج في كل الفئات' });
  expect((await reveal.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await reveal.press('Enter');
  const heading = directory.getByRole('heading', { name: 'نتائج دليل الوكلاء', exact: true });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(directory.getByRole('heading', { name: /كلاين.*Cline/ })).toBeVisible();
  await expect(filters.getByRole('button', { name: /^الكل/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(stage).toHaveAttribute('aria-pressed', 'true');
  await expect(search).toHaveValue('كـلايـن');
  await expect(page).toHaveURL(/\/tools$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the reference finder offers a reading path to downloadable files (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/templates#reference-template-finder-title');
      if (javaScriptEnabled) {
        const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
        const input = finder.getByRole('searchbox');
        // A known filename now has its own shortcut; use an unpublished
        // name to exercise discovery when no shortcut or reference matches.
        await input.fill('unlisted-runbook.md');
        await expect(finder.getByRole('status')).toContainText('ما لقينا مرجع مطابق ضمن البطاقات');
        await expect(finder.getByRole('link', { name: /^افتح (قالب|مسودة)/ })).toHaveCount(0);
        await expect(finder.getByRole('list', { name: 'نتائج بحث القوالب' })).toHaveCount(0);
      }
      const nav = page.getByRole('navigation', { name: 'تصفّح الملفات المتاحة بدون بحث' });
      const starters = nav.getByRole('link', { name: 'مسودات لبدء المشروع' });
      expect((await starters.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await starters.press('Enter');
      await expect(page).toHaveURL('/templates#template-starters');
      await expect(page.locator('#template-starters')).toBeFocused();
      const production = nav.getByRole('link', { name: 'قوالب محاضرات الإنتاج' });
      expect((await production.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await production.press('Enter');
      await expect(page).toHaveURL('/templates#production-worksheets');
      const index = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
      await expect(index).toBeFocused();
      const runbook = index.locator('#production-worksheet-card-19');
      await expect(runbook).toHaveAccessibleName(/runbook\.md/);
      await expect(runbook).toHaveAttribute('href', '/learn/production/19#incident-runbook-worksheet');
      await expect(index.getByRole('link', { name: 'نزّل القالب الفارغ: runbook.md', exact: true })).toHaveAttribute('download', 'runbook.md');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const portfolio = nav.getByRole('link', { name: 'افتح فهرس أدلة ملف الإنجاز: portfolio-evidence.md', exact: true });
      expect((await portfolio.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(portfolio.locator('bdi')).toHaveAttribute('dir', 'ltr');
      await expect(portfolio).not.toHaveAttribute('download');
      const downloads: string[] = [];
      page.on('download', download => downloads.push(download.suggestedFilename()));
      await portfolio.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
      const summary = page.locator('#portfolio-sheet-source');
      await expect(summary).toBeInViewport();
      const sheet = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
      await expect(sheet).toContainText('فهرس فارغ لروابط أدلتك، مش حزمة ملفات المحاضرات');
      if (!javaScriptEnabled && !await summary.locator('..').evaluate((element: HTMLDetailsElement) => element.open)) {
        await summary.press('Enter');
      }
      const source = sheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      expect(downloads).toEqual([]);
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        sheet.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md', exact: true }).press('Enter'),
      ]);
      expect(file.suggestedFilename()).toBe('portfolio-evidence.md');
      expect(readFileSync((await file.path())!, 'utf8')).toBe(await source.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`reference cards distinguish separate blank project drafts at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const pairs = [
        ['project-brief', 'project-context', 'PROJECT_CONTEXT.md'],
        ['decision-log', 'decisions-log', 'DECISIONS_LOG.md'],
        ['requirements-review', 'prd-review', 'PRD_REVIEW.md'],
        ['design-md', 'design-evidence', 'DESIGN_TOKENS.md'],
        ['qa-checklist', 'test-results', 'TEST_RESULTS.md'],
      ] as const;
      const downloads: string[] = [];
      page.on('download', download => downloads.push(download.suggestedFilename()));
      await page.goto('/templates#reference-project-brief');
      await expect(page.getByRole('article')).toHaveCount(14);
      await expect(page.getByRole('article').getByText('غير متاح للتنزيل', { exact: true })).toHaveCount(14);
      await expect(page.locator('article a[download]')).toHaveCount(0);
      await expect(page.locator('#reference-prd').getByRole('link', { name: /افتح مسودة/ })).toHaveCount(0);
      for (const [reference, draft, filename] of pairs) {
        const card = page.locator(`#reference-${reference}`);
        await expect(card).toContainText('مسودة فارغة منفصلة عن المرجع');
        await expect(card).toContainText(`docs/${filename}`);
        const link = card.getByRole('link', { name: /افتح مسودة/ });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/templates#starter-${draft}`);
        const summary = page.locator(`#starter-${draft}`);
        await expect(summary).toBeFocused();
        await expect(summary).toBeInViewport();
        expect(downloads).toEqual([]);
        const details = summary.locator('..');
        if (!javaScriptEnabled && !await details.evaluate((element: HTMLDetailsElement) => element.open)) {
          await summary.press('Enter');
        }
        await expect(details).toHaveAttribute('open', '');
        const guideToggle = details.getByText('كيف أضيف المسودة لمشروعي بدون ما أضيّع شغلي؟', { exact: true });
        const guide = guideToggle.locator('..');
        await expect(guide).not.toHaveAttribute('open', '');
        expect((await guideToggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await guideToggle.press('Enter');
        await expect(guide.getByRole('listitem')).toHaveCount(3);
        await expect(guide.getByRole('listitem').nth(0)).toContainText(`docs/${filename}`);
        await expect(guide.getByRole('listitem').nth(1)).toContainText('إذا الملف مش موجود');
        await expect(guide.getByRole('listitem').nth(2)).toContainText('انقل الحقل أو القسم الناقص فقط');
        if (draft === 'decisions-log') {
          await expect(guide.getByText(/موعد الإرجاع لسه معلّق/)).toContainText('خلي القرار المعتمد ورقمه زي ما هم');
        }
        expect(downloads).toEqual([]);
        const download = details.getByRole('link', { name: `تنزيل المسودة: ${filename}` });
        await expect(download).toHaveAttribute('download', filename);
        const preview = await details.locator('pre').textContent();
        expect(preview).toContain('[');
        const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
        expect(file.suggestedFilename()).toBe(filename);
        expect(readFileSync((await file.path())!, 'utf8')).toBe(preview);
        downloads.length = 0;
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('tool results repeat the selected stage decision without requiring horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const guide = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const decision = guide.getByRole('region', { name: /^قرار المرحلة:/ });
  const search = guide.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const filters = guide.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' });
  await expect(decision).toHaveCount(0);
  await filters.getByRole('button', { name: /^نقل التصميم إلى الكود \(/ }).press('Enter');
  await expect(decision).toHaveAccessibleName('قرار المرحلة: نقل التصميم إلى الكود');
  await expect(decision).toContainText('بعد اعتماد التصميم');
  await expect(decision).toContainText('يمكن استخراج قيم التصميم وكتابة DESIGN.md يدويًا');
  await search.fill('مافي-مطابقة-zz');
  await expect(decision).toContainText('لا حاجة لـ Stitch MCP');
  const backToTable = guide.getByRole('link', { name: 'ارجع لجدول قرار الأدوات', exact: true });
  await backToTable.press('Enter');
  await expect(page).toHaveURL('/tools#course-tools-stage-table');
  await expect(page.locator('#course-tools-stage-table')).toBeFocused();
  await expect(search).toHaveValue('مافي-مطابقة-zz');
  await expect(filters.getByRole('button', { name: /^نقل التصميم إلى الكود \(/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(decision).toHaveAccessibleName('قرار المرحلة: نقل التصميم إلى الكود');
  await filters.getByRole('button', { name: /^وكيل التنفيذ \(/ }).press('Enter');
  await expect(decision).toHaveAccessibleName('قرار المرحلة: وكيل التنفيذ');
  await expect(decision).toContainText('كتابة كود المكونات والواجهات يدويًا');
  await expect(decision).not.toContainText('يمكن استخراج قيم التصميم');
  const all = guide.getByRole('button', { name: /^عرض كل المراحل \(/ });
  expect((await all.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await all.press('Enter');
  await expect(guide.getByRole('heading', { name: 'نتائج أدوات المسار', exact: true })).toBeFocused();
  await expect(decision).toHaveCount(0);
  await expect(search).toHaveValue('مافي-مطابقة-zz');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`tool guide start choices distinguish stage decisions from tool cards (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools');
      const nav = page.getByRole('navigation', { name: 'من وين أبدأ في دليل الأدوات؟' });
      for (const [label, id] of [
        ['اعرف شو تحتاج بمرحلتك', 'course-tools-stage-table'],
        ['راجع بطاقات أدوات المسار', 'course-tool-results-heading'],
      ] as const) {
        const link = nav.getByRole('link', { name: label, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/tools#${id}`);
        const heading = page.locator(`#${id}`);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect.poll(() => heading.evaluate(node => node.getBoundingClientRect().top -
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
      }
      const back = page.getByRole('link', { name: 'ارجع لجدول قرار الأدوات', exact: true });
      await page.keyboard.press('Tab');
      await expect(back).toBeFocused();
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/tools#course-tools-stage-table');
      await expect(page.locator('#course-tools-stage-table')).toBeFocused();
      await expect(page.getByRole('table', { name: 'جدول قرار الأداة — أي أداة في أي مرحلة' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const agents = nav.getByRole('link', { name: 'قارن وكلاء البرمجة' });
      expect((await agents.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await agents.press('Enter');
      await expect(page).toHaveURL('/tools#coding-agent-guide-title');
      await expect(page.locator('#coding-agent-guide-title')).toBeFocused();
      const backFromAgents = page.getByRole('link', { name: 'ارجع لجدول اختيار الأداة حسب المرحلة' });
      expect((await backFromAgents.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await backFromAgents.press('Enter');
      await expect(page).toHaveURL('/tools#course-tools-stage-table');
      await expect(page.locator('#course-tools-stage-table')).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`reference stage chooser opens from the header and returns to the chosen shortcut (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/templates');
      const heroLink = page.getByRole('link', { name: 'اختَر القوالب حسب المرحلة', exact: true });
      const chooser = page.getByRole('navigation', { name: 'بأي مرحلة أنت؟' });
      expect((await heroLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await heroLink.press('Enter');
      await expect(chooser.getByRole('heading')).toBeFocused();
      await expect(chooser).toContainText('أربع مجموعات للبطاقات المرجعية، مش مراحل مسار التعلّم الست');
      await page.keyboard.press('Tab');
      await expect(chooser.getByRole('link').first()).toBeFocused();
      await page.keyboard.press('Tab');
      const modeling = chooser.getByRole('link', { name: /رحلة المستخدم ونمذجة النظام/ });
      await expect(modeling).toBeFocused();
      await modeling.press('Enter');
      const section = page.getByRole('region', { name: 'رحلة المستخدم ونمذجة النظام' });
      await expect(section).toBeFocused();
      await expect(section.getByRole('article')).toHaveCount(5);
      await expect(section.locator('a[download]')).toHaveCount(0);
      const back = section.getByRole('link', { name: 'ارجع لاختصار «رحلة المستخدم ونمذجة النظام»' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/templates#template-modeling-shortcut');
      await expect(modeling).toBeFocused();
      await expect(modeling).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(chooser.getByRole('link', { name: /الشاشات والتصميم/ })).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`agent choice and model answer comparison stay separate (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools');
      const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
      if (javaScriptEnabled) await search.fill('Stitch');
      let downloads = 0;
      page.on('download', () => downloads++);
      const agentGuide = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });
      const compare = agentGuide.getByRole('link', { name: 'افتح قالب مقارنة الجواب على نفس المهمة', exact: true });
      await expect(compare).toHaveAccessibleDescription(/قارن إعدادات الوكيل نفسه.*نفس المهمة والمدخلات.*ما بتعزل أثر الموديل/);
      expect((await compare.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await compare.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-template');
      const summary = page.locator('summary#model-trial-template');
      await expect(summary).toBeFocused();
      const panel = summary.locator('..');
      if (await panel.getAttribute('open') === null) await summary.press('Enter');
      await expect(panel.locator('#model-trial-blank-text')).toContainText('نفس الطلب والملفات والصلاحيات');
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      if (javaScriptEnabled) {
        await page.goBack();
        await expect(page).toHaveURL('/tools');
        await expect(search).toHaveValue('Stitch');
        await expect(compare).toBeFocused();
        await compare.press('Enter');
      }
      const back = page.getByRole('link', { name: 'قارن الوكلاء في /tools' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/tools#coding-agent-guide-title');
      await expect(agentGuide.getByRole('heading', { name: 'دليل وكلاء البرمجة التكميلي', exact: true })).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

test('searching DESIGN.md separates its reference card from the blank design evidence draft', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const search = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const input = search.getByRole('searchbox');
  await input.fill('DESIGN.md');
  await expect(search.getByRole('status')).toContainText('بطاقة مرجعية، مش ملف جاهز للتنزيل');
  const reference = search.getByRole('link', { name: /DESIGN\.md Template/ });
  const draft = search.getByRole('link', { name: 'افتح مسودة أدلة التصميم: docs/DESIGN_TOKENS.md', exact: true });
  await expect(reference).toHaveAttribute('href', '#reference-design-md');
  await expect(draft).toHaveAttribute('href', '#starter-design-evidence');
  await expect(draft).toHaveAccessibleDescription(/مش نسخة معتمدة/);
  await expect(draft.locator('bdi')).toHaveAttribute('dir', 'ltr');
  for (const link of [reference, draft]) {
    await expect(link).not.toHaveAttribute('download');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }

  await input.press('Enter');
  await expect(reference).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#reference-design-md')).toBeFocused();
  await page.locator('#reference-design-md').getByRole('link', { name: 'ارجع لفهرس القوالب' }).press('Enter');
  await expect(input).toHaveValue('DESIGN.md');

  let downloads = 0;
  page.on('download', () => downloads++);
  await draft.press('Enter');
  await expect(page).toHaveURL('/templates#starter-design-evidence');
  const summary = page.locator('summary#starter-design-evidence');
  await expect(summary).toBeFocused();
  await expect(summary.locator('..').locator('pre')).toContainText('UNKNOWN');
  expect(downloads).toBe(0);
  await input.fill('DESIGN_TOKENS.md');
  await expect(draft).toHaveCount(0);
  await expect(search.getByRole('link', { name: /افتح مسودة المشروع.*DESIGN_TOKENS.md/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the seven tool decisions link to exact application steps without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const destinations = [
      '/prompts/prompt-01-grill-me-product-discovery#prompt-first-interview',
      '/learn/git-project-docs#git-staged-snapshot-example',
      '/diagrams#diagram-guide-index',
      '/learn/screen-inventory#screen-reference-scope',
      '/templates#starter-design-evidence',
      '/learn/stitch-to-frontend#plan-partial-design',
      '/learn/production/start#starter-first-task',
    ];
    for (const [i, path] of destinations.entries()) {
      await page.goto('/tools');
      const table = page.getByRole('table', { name: 'جدول قرار الأداة — أي أداة في أي مرحلة' });
      const links = table.getByRole('link');
      await expect(links).toHaveCount(7);
      const link = links.nth(i);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(link).toHaveAttribute('href', path);
      await link.press('Enter');
      await expect(page).toHaveURL(path);
      await expect(page.locator(path.slice(path.indexOf('#')))).toBeInViewport();
    }
  } finally {
    await context.close();
  }
});

test('a stage practice link returns to the selected decision without clearing the search', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const stage = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^نقل التصميم إلى الكود \(/ });
  await stage.press('Enter');
  await search.fill('تدريب تجريبي بلا مطابقة');
  const decision = page.getByRole('region', { name: 'قرار المرحلة: نقل التصميم إلى الكود', exact: true });
  const link = decision.getByRole('link', { name: 'وثّق قيمة تصميم واحدة ومصدرها', exact: true });
  await expect(decision).toContainText('فتح التدريب ما بثبّت أي أداة');
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#starter-design-evidence');
  await page.goBack();
  await expect(page).toHaveURL('/tools');
  await expect(search).toHaveValue('تدريب تجريبي بلا مطابقة');
  await expect(stage).toHaveAttribute('aria-pressed', 'true');
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`a first agent trial uses a known fictional input rather than real project accounts (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools#coding-agent-guide-title');
      if (javaScriptEnabled) await expect(page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' })).toBeVisible();
      const trial = page.getByRole('region', { name: 'قبل الشغل الحقيقي: جرّب قراءة ملف واحد', exact: true });
      await expect(trial.locator('bdi[dir="ltr"] code')).toHaveText('sample-scope.md');
      await expect(trial).toContainText('لا تكتب الحالة المتوقّعة في نص الطلب');
      await expect(trial).toContainText('تطابقه دليل على هذه القراءة فقط');
      await expect(trial).toContainText('القراءة تعذّرت؛ نتيجة المقارنة غير مؤكّدة');
      await expect(trial).toContainText('كتابة «لا تعدّل» مش قفل للكتابة');
      const link = trial.getByRole('link', { name: 'راجع تمرين تحديد صلاحيات الوكيل', exact: true });
      await expect(link).toHaveAccessibleDescription(/ما شغّلنا وكيلًا ولا فحصنا صلاحيات أداة بعينها/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/ai-coding-agent#agent-scope-exercise');
      await expect(page.locator('#agent-scope-exercise')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/tools#coding-agent-guide-title');
      if (javaScriptEnabled) await expect(link).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

test('the first agent exercise offers exact synthetic file bytes without including the answer in the prompt', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const route = '/tools#first-agent-trial';
    let downloads = 0;
    page.on('download', () => { downloads++; });
    await page.goto(route);
    const trial = page.getByRole('region', { name: 'قبل الشغل الحقيقي: جرّب قراءة ملف واحد', exact: true });
    const summary = trial.locator('summary');
    await expect(summary).toHaveText('حضّر ملف التدريب الاصطناعي');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const preview = trial.getByLabel('محتوى ملف التدريب الاصطناعي');
    await expect(preview).toBeHidden();
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(preview).toBeVisible();
    const expected = '# سجل قرارات تدريبي\n\n- حالة قرار تمديد الإعارة: التمديد غير محسوم.\n';
    expect(await preview.textContent()).toBe(expected);
    const prompt = trial.getByText('الطلب:', { exact: true }).locator('..');
    await expect(prompt).toContainText('sample-scope.md');
    await expect(prompt).not.toContainText('التمديد غير محسوم');
    const downloadLink = trial.getByRole('link', { name: 'نزّل ملف التدريب: sample-scope.md', exact: true });
    await expect(downloadLink).toHaveAccessibleDescription(/لا تلصقه في الطلب/);
    expect((await downloadLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(downloads).toBe(0);
    await context.setOffline(true);
    const [file] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    expect(file.suggestedFilename()).toBe('sample-scope.md');
    expect(readFileSync(await file.path(), 'utf8')).toBe(expected);
    await expect(page).toHaveURL(route);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the model exercise rates unchanged answers before revealing the source and leaves the worksheet blank', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models#model-trial-template');
    const worksheet = page.locator('#model-trial-template');
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    await panel.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
    const summary = panel.getByText('شو بتختار لو ما بتعرف اسم الموديل؟', { exact: true });
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    for (const [id, wording] of [['R-04', 'سبعة أيام'], ['R-09', 'مدة الاستعارة لسه غير محددة']]) {
      await expect(example.locator('dt bdi[dir="ltr"]').getByText(id, { exact: true })).toBeVisible();
      await expect(example.getByText(new RegExp(wording))).toBeVisible();
    }
    const reveal = example.getByText('اكشف الحكم حسب المعيار', { exact: true });
    const verdict = reveal.locator('..').locator('p').first();
    await expect(verdict).toBeHidden();
    expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await reveal.press('Enter');
    await expect(verdict).toContainText('R-09 طابق المعيار الافتراضي');
    await expect(reveal.locator('..')).toContainText('لا تقص المحتوى لتخفيه');
    await expect(reveal.locator('..')).toContainText('ما شغّلنا أي موديل حقيقي');
    await example.getByRole('link', { name: 'ارجع للقالب وسجّل الحكم قبل كشف الاسم' }).press('Enter');
    const blank = page.locator('#model-trial-blank-text');
    await expect(blank).toBeFocused();
    await expect(blank).toContainText('الحكم قبل كشف المصدر ومرجعه');
    await expect(blank).not.toContainText('R-09');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل قالب المقارنة Markdown', exact: true }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('model-comparison.md');
    expect(readFileSync(await download.path(), 'utf8')).toBe(await blank.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('both tools result sections return to the same search without changing the query, filters or URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const stage = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^التصميم \(/ });
  const cli = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
  await stage.press('Enter');
  await cli.press('Enter');
  await search.fill('Google Stitch');
  const jump = page.getByRole('navigation', { name: 'انتقل لنتائج البحث' });
  for (const [title, list, query] of [
    ['نتائج أدوات المسار', 'الأدوات', 'Google Stitch'],
    ['نتائج دليل الوكلاء', 'الوكلاء', 'كـلايـن'],
  ] as const) {
    await search.fill(query);
    await jump.getByRole('link', { name: title, exact: true }).press('Enter');
    const target = page.getByRole('heading', { name: title, exact: true });
    await expect(target).toBeFocused();
    const back = page.getByRole('button', { name: 'ارجع لحقل البحث المشترك من نتائج ' + list, exact: true });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const before = page.url();
    const historyLength = await page.evaluate(() => history.length);
    await back.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toBeInViewport();
    await expect.poll(() => search.evaluate(el => el.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
    await expect(search).toHaveValue(query);
    await expect(stage).toHaveAttribute('aria-pressed', 'true');
    await expect(cli).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL(before);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('scriptless result lists do not offer a jump to a missing search field', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/tools');
    const index = page.getByRole('navigation', { name: 'تصفّح أدلة الأدوات والوكلاء' });
    for (const title of ['نتائج أدوات المسار', 'نتائج دليل الوكلاء']) {
      await index.getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeFocused();
    }
    await expect(page.getByRole('button', { name: /ارجع لحقل البحث المشترك/ })).toHaveCount(0);
    await expect(page.locator('[data-tools-search-return]')).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('manual template copy can be dismissed and a delayed failed retry cannot reopen it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const failures: Array<() => void> = [];
    Object.assign(window, { templateClipboardFailures: failures });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => new Promise<void>((_, reject) => failures.push(() => reject(new Error('Blocked')))),
    } });
    // Model a browser that focuses the textarea but does not select its contents.
    HTMLTextAreaElement.prototype.select = function () { this.setSelectionRange(0, 0); };
  });
  await page.goto('/templates#template-modeling');
  const sequence = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Sequence Template', exact: true }) });
  const copy = sequence.getByRole('button', { name: 'نسخ الحقول المرجعية: Sequence Template', exact: true });
  const select = sequence.getByRole('button', { name: /^تحديد نص الحقول المرجعية\s*:\s*Sequence Template$/ });
  const close = sequence.getByRole('button', { name: /^إغلاق النسخ اليدوي\s*:\s*الحقول المرجعية، Sequence Template$/ });
  const status = sequence.getByRole('status');
  const field = sequence.getByRole('textbox', { name: 'نص الحقول المرجعية للنسخ اليدوي' });
  const rejectAttempt = async (index: number) => {
    await expect.poll(() => page.evaluate(() => (window as unknown as { templateClipboardFailures: Array<() => void> }).templateClipboardFailures.length)).toBe(index + 1);
    await page.evaluate(async i => {
      (window as unknown as { templateClipboardFailures: Array<() => void> }).templateClipboardFailures[i]();
      await new Promise(requestAnimationFrame);
    }, index);
  };

  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await rejectAttempt(0);
  await expect(status).toContainText('تعذر النسخ التلقائي');
  await select.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('Sequence Template\nParticipants + Messages + Alternatives.');
  await expect(status).toContainText('تعذّر تحديد النص تلقائيًا');
  expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await field.press('Escape');
  await expect(copy).toBeFocused();
  await expect(field).toHaveCount(0);
  await expect(status).toBeEmpty();

  await copy.press('Enter');
  await rejectAttempt(1);
  await expect(close).toBeVisible();
  await copy.press('Enter');
  await close.press('Enter');
  await expect(copy).toBeFocused();
  await expect(field).toHaveCount(0);
  await copy.press('Enter');
  expect(await page.evaluate(() => (window as unknown as { templateClipboardFailures: Array<() => void> }).templateClipboardFailures.length)).toBe(3);
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await expect(status).toContainText('بانتظار استجابة الحافظة');
  await rejectAttempt(2);
  await expect(field).toHaveCount(0);
  await expect(status).toBeEmpty();
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await rejectAttempt(3);
  await expect(field).toHaveValue('Sequence Template\nParticipants + Messages + Alternatives.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the tool results index links only to displayed cards (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools');
      const guide = page.getByRole('region', { name: 'دليل أدوات المسار' });
      const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
      if (javaScriptEnabled) {
        await search.fill('stitch');
        await guide.getByRole('button', { name: /^التصميم \(/ }).press('Enter');
      }
      const summary = guide.getByText('افتح فهرس البطاقات المعروضة', { exact: true });
      await summary.press('Enter');
      const index = guide.getByRole('navigation', { name: 'روابط بطاقات الأدوات المعروضة' });
      await expect(index.getByRole('link')).toHaveCount(javaScriptEnabled ? 1 : 16);
      if (javaScriptEnabled) await expect(index.getByRole('link', { name: 'Stitch MCP', exact: true })).toHaveCount(0);
      const jump = index.getByRole('link', { name: 'Google Stitch', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/tools#course-tool-card-google-stitch');
      const heading = page.locator('#course-tool-card-google-stitch');
      await expect(heading).toBeFocused();
      await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      const back = guide.getByRole('article').filter({ has: heading }).getByRole('link', { name: 'ارجع لنفس الأداة في الفهرس', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (javaScriptEnabled) await page.evaluate(() => {
        window.addEventListener('hashchange', () => {
          requestAnimationFrame(() => {
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
            document.body.dataset.toolReturnScrollReset = 'true';
          });
        }, { once: true });
      });
      await back.press('Enter');
      await expect(page).toHaveURL('/tools#tools-result-index-entry-course-tool-card-google-stitch');
      if (javaScriptEnabled) await expect(page.locator('body')).toHaveAttribute('data-tool-return-scroll-reset', 'true');
      await expect(jump).toBeFocused();
      await expect(jump).toBeInViewport();
      const next = jump.locator('xpath=../following-sibling::li[1]/a');
      if (await next.count()) {
        await page.keyboard.press('Tab');
        await expect(next).toBeFocused();
      }
      if (javaScriptEnabled) {
        await expect(search).toHaveValue('stitch');
        await expect(guide.getByRole('button', { name: /^التصميم \(/ })).toHaveAttribute('aria-pressed', 'true');
        await search.fill('no-card-match-xyz');
        await expect(summary).toHaveCount(0);
        await search.fill('stitch');
        await expect(summary).toBeVisible();
      }
      if (!javaScriptEnabled) {
        const fresh = await context.newPage();
        await fresh.goto('/tools#course-tool-card-google-stitch');
        const freshIndex = fresh.getByRole('navigation', { name: 'روابط بطاقات الأدوات المعروضة', exact: true });
        await expect(freshIndex).toBeHidden();
        const freshCard = fresh.locator('#course-tool-card-google-stitch').locator('xpath=ancestor::article[1]');
        await freshCard.getByRole('link', { name: 'ارجع لنفس الأداة في الفهرس', exact: true }).press('Enter');
        await expect(freshIndex.getByRole('link', { name: 'Google Stitch', exact: true })).toBeFocused();
        await fresh.close();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the agent card index preserves both directory filters (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools');
      const tools = page.getByRole('region', { name: 'دليل أدوات المسار' });
      const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
      const stage = tools.getByRole('button', { name: /^التصميم \(/ });
      const category = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
      if (javaScriptEnabled) {
        await search.fill('opencode');
        await stage.press('Enter');
        await category.press('Enter');
      }
      const summary = page.locator('#agent-directory-card-index');
      await summary.press('Enter');
      const index = page.getByRole('navigation', { name: 'روابط بطاقات الوكلاء المعروضة' });
      await expect(index.getByRole('link')).toHaveCount(javaScriptEnabled ? 1 : 13);
      const jump = index.getByRole('link', { name: 'OpenCode', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/tools#agent-directory-card-opencode');
      const heading = page.locator('#agent-directory-card-opencode');
      await expect(heading).toBeFocused();
      await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      await page.keyboard.press('Tab');
      const article = page.getByRole('article').filter({ has: heading });
      const details = article.getByText('المميزات والحدود والسعر والتثبيت والأنسب', { exact: true });
      await expect(details).toBeFocused();
      expect((await details.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await article.getByRole('link', { name: 'ارجع لنفس الوكيل في الفهرس', exact: true }).press('Enter');
      await expect(page).toHaveURL('/tools#tools-result-index-entry-agent-directory-card-opencode');
      await expect(jump).toBeFocused();
      await expect(jump).toBeInViewport();
      const next = jump.locator('xpath=../following-sibling::li[1]/a');
      if (await next.count()) {
        await page.keyboard.press('Tab');
        await expect(next).toBeFocused();
      }
      if (javaScriptEnabled) {
        await expect(search).toHaveValue('opencode');
        await expect(stage).toHaveAttribute('aria-pressed', 'true');
        await expect(category).toHaveAttribute('aria-pressed', 'true');
        await search.fill('no-agent-card-xyz');
        await expect(summary).toHaveCount(0);
      }
      if (!javaScriptEnabled) {
        const fresh = await context.newPage();
        await fresh.goto('/tools#agent-directory-card-opencode');
        const freshIndex = fresh.getByRole('navigation', { name: 'روابط بطاقات الوكلاء المعروضة', exact: true });
        await expect(freshIndex).toBeHidden();
        const freshCard = fresh.locator('#agent-directory-card-opencode').locator('xpath=ancestor::article[1]');
        await freshCard.getByRole('link', { name: 'ارجع لنفس الوكيل في الفهرس', exact: true }).press('Enter');
        await expect(freshIndex.getByRole('link', { name: 'OpenCode', exact: true })).toBeFocused();
        await fresh.close();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a reading-only reference returns to its own index row, not to a download (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/templates#reference-design-md');
      const index = page.getByRole('navigation', { name: 'روابط بطاقات القوالب المرجعية' });
      await expect(index).toBeHidden();
      const card = page.locator('#reference-design-md');
      await expect(card).toContainText('غير متاح للتنزيل');
      await expect(card.locator('a[download]')).toHaveCount(0);
      await expect(card.getByRole('link', { name: 'افتح مسودة أدلة التصميم' })).toHaveAttribute('href', '#starter-design-evidence');
      const back = card.getByRole('link', { name: 'ارجع لنفس المرجع بقائمة الأسماء' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/templates#reference-name-index-design-md');
      const row = index.locator('#reference-name-index-design-md');
      await expect(row).toBeFocused();
      await expect(row).toBeInViewport();
      await expect(index.locator('..')).toContainText('مش لملفات تنزيل');
      await expect(index.getByRole('link')).toHaveCount(14);
      expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const next = index.locator('#reference-name-index-frontend-plan');
      await page.keyboard.press('Tab');
      await expect(next).toBeFocused();
      await row.press('Enter');
      await expect(page).toHaveURL('/templates#reference-design-md');
      await expect(card).toBeFocused();
      await expect(index).toBeVisible();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(back).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

test('template finder suggestions can be undone without storing or sharing the original wording', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox');
  const undo = finder.getByRole('button', { name: 'استرجع بحثك قبل الاقتراح' });
  const reference = finder.getByRole('button', { name: 'جرد الشاشات', exact: true });
  const file = finder.getByRole('button', { name: 'قالب محاضرة: runbook.md', exact: true });
  const original = 'ملف تجريبي QR-ZZ-221 غير موجود';
  let downloads = 0;
  page.on('download', () => downloads++);
  await field.fill(original);
  for (const [suggestion, query] of [[reference, 'جرد الشاشات'], [file, 'runbook.md']] as const) {
    await suggestion.press('Enter');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(query);
    await expect(undo).toBeVisible();
    expect((await undo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await undo.press('Enter');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(original);
    await expect(undo).toHaveCount(0);
    await expect(finder.getByRole('status')).toContainText('ما لقينا مرجع مطابق');
  }
  await file.press('Enter');
  await field.fill('DESIGN.md');
  await expect(undo).toHaveCount(0);
  await expect(field).toHaveValue('DESIGN.md');
  await field.fill(original);
  await reference.press('Enter');
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(undo).toHaveCount(0);
  await field.fill(original);
  await file.press('Enter');
  await expect(undo).toBeVisible();
  await expect(page).toHaveURL('/templates');
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain('QR-ZZ-221');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  await expect(field).toHaveValue('');
  await expect(undo).toHaveCount(0);
  expect(downloads).toBe(0);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the Stitch card opens the design prompt and keeps the route back distinct (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools');
      const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
      const cli = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
      const design = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^التصميم \(/ });
      if (javaScriptEnabled) {
        await search.fill('Stitch');
        await cli.press('Enter');
        await design.press('Enter');
      }
      const card = page.getByRole('heading', { name: 'Google Stitch', exact: true }).locator('xpath=ancestor::article[1]');
      const guide = card.getByRole('link', { name: 'موضوع الاستخدام: Google Stitch', exact: true });
      const prompt = card.getByRole('link', { name: 'افتح برومبت توثيق DESIGN.md', exact: true });
      const target = '/prompts/prompt-23-extract-design-md-from-stitch';
      await expect(guide).toHaveAttribute('href', '/learn/stitch-reference-screen');
      await expect(prompt).toHaveAttribute('href', target);
      await expect(prompt).toHaveAccessibleDescription(/فتح البرومبت ما بينسخ النص أو بيشغّل الأداة/);
      await expect(prompt.locator('bdi[dir="ltr"]')).toHaveText('DESIGN.md');
      expect((await prompt.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await prompt.press('Enter');
      await expect(page).toHaveURL(target);
      await expect(page.getByRole('heading', { level: 1 })).toContainText('DESIGN.md');
      await page.goBack();
      await expect(page).toHaveURL('/tools');
      await expect(prompt).toBeVisible();
      if (javaScriptEnabled) {
        await expect(search).toHaveValue('Stitch');
        await expect(cli).toHaveAttribute('aria-pressed', 'true');
        await expect(design).toHaveAttribute('aria-pressed', 'true');
        await expect(prompt).toBeFocused();
        await expect(prompt).toBeInViewport();
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('stage counts reflect the current tool search without hiding empty-stage guidance', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const guide = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const search = guide.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const filters = guide.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' });
  await expect(filters.getByRole('button', { name: 'كل المراحل (16)', exact: true })).toBeVisible();
  await search.fill('Stitch');
  await expect(filters).toHaveAccessibleDescription(/الأعداد حسب عبارة البحث الحالية/);
  await expect(filters.getByRole('button', { name: 'كل المراحل (2)', exact: true })).toBeVisible();
  await expect(filters.getByRole('button', { name: 'التصميم (1)', exact: true })).toBeVisible();
  const emptyStage = filters.getByRole('button', { name: 'وكيل التنفيذ (0)', exact: true });
  await emptyStage.press('Enter');
  await expect(emptyStage).toHaveAttribute('aria-pressed', 'true');
  await expect(guide.getByRole('region', { name: 'قرار المرحلة: وكيل التنفيذ', exact: true })).toBeVisible();
  await expect(guide.locator('article')).toHaveCount(0);
  await guide.getByRole('button', { name: 'عرض كل المراحل (2)', exact: true }).press('Enter');
  await expect(guide.getByRole('heading', { name: 'نتائج أدوات المسار', exact: true })).toBeFocused();
  await expect(search).toHaveValue('Stitch');
  await expect(guide.locator('article')).toHaveCount(2);
  const clear = guide.getByRole('button', { name: 'إلغاء البحث', exact: true });
  expect((await clear.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await clear.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(filters.getByRole('button', { name: 'كل المراحل (16)', exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Back from a worksheet restores the template filename suggestion and its original query', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox');
  const synthetic = 'بحث خاص تجريبي ZZ-812';
  let downloads = 0;
  page.on('download', () => downloads++);
  await field.fill(synthetic);
  await finder.getByRole('button', { name: 'قالب محاضرة: runbook.md', exact: true }).press('Enter');
  await expect(field).toHaveValue('runbook.md');
  const match = finder.getByRole('link', { name: /افتح قالب المحاضرة.*runbook\.md/ });
  await field.press('Enter');
  await expect(match).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
  await expect(page.locator('#incident-runbook-worksheet')).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL('/templates');
  await expect(field).toHaveValue('runbook.md');
  await expect(match).toBeFocused();
  await expect(match).toBeInViewport();
  await finder.getByRole('button', { name: 'استرجع بحثك قبل الاقتراح', exact: true }).press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(synthetic);
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain('ZZ-812');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('agent category totals reflect the shared query even outside the selected category', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const stages = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' });
  const design = stages.getByRole('button', { name: /^التصميم/ });
  await design.press('Enter');
  const directory = page.getByRole('region', { name: 'دليل وكلاء البرمجة التكميلي' });
  const filters = directory.getByRole('group', { name: 'تصفية حسب نوع الوكيل' });
  const all = filters.getByRole('button', { name: /^الكل/ });
  const cli = filters.getByRole('button', { name: /^وكيل طرفية CLI/ });
  const ide = filters.getByRole('button', { name: /^بيئة IDE/ });
  await expect(all).toHaveAccessibleName('الكل (13)');
  await ide.press('Enter');
  await search.fill('OpenCode');
  await expect(filters).toHaveAccessibleDescription(/كم وكيل بطابق بحثك في كل فئة/);
  await expect(ide).toHaveAccessibleName('بيئة IDE (0)');
  await expect(ide).toHaveAttribute('aria-pressed', 'true');
  await expect(cli).toHaveAccessibleName('وكيل طرفية CLI (1)');
  await expect(all).toHaveAccessibleName('الكل (1)');
  await expect(directory.locator('#agent-directory-results article')).toHaveCount(0);
  const other = directory.getByRole('button', { name: 'اعرض النتائج في كل الفئات', exact: true });
  await other.press('Enter');
  await expect(all).toHaveAttribute('aria-pressed', 'true');
  await expect(directory.getByRole('heading', { name: 'نتائج دليل الوكلاء', exact: true })).toBeFocused();
  await expect(directory.locator('#agent-directory-results article')).toHaveCount(1);
  await expect(directory.locator('#agent-directory-results article')).toContainText('OpenCode');
  await expect(search).toHaveValue('OpenCode');
  await expect(design).toHaveAttribute('aria-pressed', 'true');
  await search.fill('');
  await expect(all).toHaveAccessibleName('الكل (13)');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('held Enter copies a tool command once even when the clipboard responds immediately', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const writes: string[] = [];
    Object.assign(window, { repeatCommandCopies: writes });
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: async (value: string) => { writes.push(value); },
    } });
  });
  await page.goto('/tools');
  const copy = page.getByRole('button', { name: 'نسخ الأمر: Next.js', exact: true });
  const readWrites = () => page.evaluate(() => (window as unknown as { repeatCommandCopies: string[] }).repeatCommandCopies);
  const status = page.getByRole('status').filter({ hasText: 'تم نسخ الأمر' });
  await expect(copy).toBeEnabled();
  await copy.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(status).toBeVisible();
    expect(await readWrites()).toHaveLength(1);
    await page.keyboard.down('Enter');
    await page.keyboard.down('Enter');
    expect(await readWrites()).toHaveLength(1);
    await expect(copy).toBeFocused();
  } finally {
    await page.keyboard.up('Enter');
  }
  await copy.press('Enter');
  const copies = await readWrites();
  expect(copies).toHaveLength(2);
  expect(copies[0]).toContain('npx create-next-app@latest');
  expect(copies[1]).toBe(copies[0]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('template matches let keyboard users edit the search without losing the suggestion or their wording', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox');
  const back = finder.getByRole('button', { name: 'ارجع لتعديل البحث', exact: true });
  const original = 'ملف مشروع تجريبي بديل';
  let downloads = 0;
  page.on('download', () => downloads++);
  await expect(back).toHaveCount(0);
  await field.fill(original);
  await expect(back).toHaveCount(0);
  await finder.getByRole('button', { name: 'قالب محاضرة: runbook.md', exact: true }).press('Enter');
  await field.press('Enter');
  const exact = finder.getByRole('link', { name: /افتح قالب المحاضرة.*runbook\.md/ });
  await expect(exact).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(back).toBeFocused();
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toBeInViewport();
  await expect(field).toHaveValue('runbook.md');
  await expect(exact).toBeVisible();
  await finder.getByRole('button', { name: 'استرجع بحثك قبل الاقتراح', exact: true }).press('Enter');
  await expect(field).toHaveValue(original);
  await expect(back).toHaveCount(0);
  await field.fill('DESIGN.md');
  await expect(finder.getByRole('list', { name: 'نتائج بحث القوالب' })).toBeVisible();
  await back.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('DESIGN.md');
  await expect(finder.getByRole('list', { name: 'نتائج بحث القوالب' })).toBeVisible();
  await expect(page).toHaveURL('/templates');
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('tool search examples replace the phrase without resetting the selected stage', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const guide = page.getByRole('region', { name: 'دليل أدوات المسار' });
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const design = guide.getByRole('button', { name: /^التصميم \(/ });
  await design.press('Enter');
  await search.fill('missing-tool-example-xyz');
  const samples = guide.getByRole('list', { name: 'أمثلة بحث في الأدوات', exact: true });
  await expect(samples.getByRole('button')).toHaveCount(2);
  const stitch = samples.getByRole('button', { name: 'جرّب Stitch', exact: true });
  expect((await stitch.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await stitch.press('Enter');
  await expect(search).toHaveValue('Stitch');
  await expect(search).toBeFocused();
  await expect(design).toHaveAttribute('aria-pressed', 'true');
  await expect(guide.getByRole('heading', { name: 'Google Stitch', exact: true })).toBeVisible();
  await expect(samples).toHaveCount(0);
  await expect(page).toHaveURL('/tools');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the empty agent list lets learners edit the current phrase without clearing filters', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const cli = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
  const design = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^التصميم \(/ });
  await cli.press('Enter');
  await design.press('Enter');
  await search.fill('no-agent-example-xyz');
  const edit = page.locator('#agent-directory-results').getByRole('button', { name: 'عدّل عبارة البحث بدون مسحها', exact: true });
  expect((await edit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await edit.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toBeInViewport();
  await expect(search).toHaveValue('no-agent-example-xyz');
  await expect(cli).toHaveAttribute('aria-pressed', 'true');
  await expect(design).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL('/tools');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('reference template actions identify their card, including two open manual copy fields', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => Promise.reject(new DOMException('Denied', 'NotAllowedError')),
    } });
  });
  await page.goto('/templates');
  const cards = page.locator('article[id^="reference-"]');
  await expect(cards).toHaveCount(14);
  const names = new Set<string>();
  for (const card of await cards.all()) {
    const title = (await card.getByRole('heading').textContent())!.trim();
    names.add(title);
    const copy = card.getByRole('button', { name: `نسخ الحقول المرجعية: ${title}`, exact: true });
    const topic = card.getByRole('link', { name: `موضوع الاستخدام: ${title}`, exact: true });
    await expect(copy).toBeEnabled();
    await expect(topic).toHaveAttribute('href', /^\/learn\//);
  }
  expect(names.size).toBe(14);
  const copyFor = (name: string) => page.getByRole('button', { name: `نسخ الحقول المرجعية: ${name}`, exact: true });
  const fieldFor = (name: string) => page.getByRole('textbox', { name: new RegExp(`^نص الحقول المرجعية للنسخ اليدوي\\s*:\\s*${name.replace('.', '\\.')}$`) });
  await copyFor('Sequence Template').press('Enter');
  await copyFor('DESIGN.md Template').press('Enter');
  const sequence = fieldFor('Sequence Template');
  const design = fieldFor('DESIGN.md Template');
  await expect(sequence).toHaveValue('Sequence Template\nParticipants + Messages + Alternatives.');
  await expect(design).toHaveValue(/^DESIGN\.md Template\n/);
  await page.getByRole('button', { name: /^تحديد نص الحقول المرجعية\s*:\s*DESIGN\.md Template$/ }).press('Enter');
  await expect(design).toBeFocused();
  await design.press('Escape');
  await expect(copyFor('DESIGN.md Template')).toBeFocused();
  await expect(design).toHaveCount(0);
  await expect(sequence).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the stage decision table jumps to cards without changing selection (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/tools#course-tools-stage-table');
      const guide = page.getByRole('region', { name: 'دليل أدوات المسار' });
      const table = guide.getByRole('region', { name: 'جدول الأدوات القابل للتمرير' });
      const search = guide.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
      const chosen = table.getByRole('button', { name: 'اكتشاف المتطلبات', exact: true });
      const cards = guide.locator('article');
      if (javaScriptEnabled) {
        await expect(search).toBeVisible();
        await search.fill('PRD');
        await chosen.press('Enter');
        await expect(chosen).toHaveAttribute('aria-pressed', 'true');
      }
      const before = await cards.count();
      const jump = guide.getByRole('link', { name: javaScriptEnabled ? 'انتقل لبطاقات الأدوات حسب اختيارك' : 'انتقل لكل بطاقات الأدوات', exact: true });
      if (!javaScriptEnabled) {
        expect(before).toBe(16);
        await expect(jump).toHaveAccessibleDescription(/التصفية تحتاج JavaScript/);
      } else {
        await expect(jump).toHaveAccessibleDescription(/من غير ما يغيّر مرحلة الاستخدام أو عبارة البحث/);
      }
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/tools#course-tool-results-heading');
      await expect(page.locator('#course-tool-results-heading')).toBeFocused();
      await expect(page.locator('#course-tool-results-heading')).toBeInViewport();
      await expect(cards).toHaveCount(before);
      const back = guide.getByRole('link', { name: 'ارجع لجدول قرار الأدوات', exact: true });
      await back.press('Enter');
      await expect(page.locator('#course-tools-stage-table')).toBeFocused();
      if (javaScriptEnabled) {
        await expect(search).toHaveValue('PRD');
        await expect(chosen).toHaveAttribute('aria-pressed', 'true');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('Escape returns from template matches to the query without activating or clearing it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox');
  const undo = finder.getByRole('button', { name: 'استرجع بحثك قبل الاقتراح' });
  const original = 'عبارة تجريبية بلا نتيجة ZZZ';
  let downloads = 0;
  page.on('download', () => downloads++);

  await field.fill(original);
  await finder.getByRole('button', { name: 'قالب محاضرة: runbook.md', exact: true }).press('Enter');
  await field.press('Enter');
  const worksheet = finder.getByRole('link', { name: /افتح قالب المحاضرة.*runbook\.md/ });
  await expect(worksheet).toBeFocused();
  await page.keyboard.down('Escape');
  try {
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('runbook.md');
    await page.keyboard.down('Escape'); // Same physical key: do not clear the restored field.
    await expect(field).toHaveValue('runbook.md');
    await expect(undo).toBeVisible();
    await expect(worksheet).toBeVisible();
  } finally {
    await page.keyboard.up('Escape');
  }
  await undo.press('Enter');
  await expect(field).toHaveValue(original);

  await field.fill('DESIGN.md');
  const exact = finder.getByRole('list', { name: 'نتائج بحث القوالب' }).getByRole('link', { name: /DESIGN\.md/ });
  const related = finder.getByRole('link', { name: /افتح مسودة أدلة التصميم/ });
  await field.press('Enter');
  await expect(exact).toBeFocused();
  await exact.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('DESIGN.md');
  await related.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toBeInViewport();
  await expect(field).toHaveValue('DESIGN.md');
  await finder.getByRole('button', { name: 'ارجع لتعديل البحث', exact: true }).press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('DESIGN.md');
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(page).toHaveURL('/templates');
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Escape returns from tool and agent result navigation without changing search or filters', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/tools');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأدوات ودليل الوكلاء' });
  const stage = page.getByRole('group', { name: 'تصفية الأدوات بحسب مرحلة الاستخدام' }).getByRole('button', { name: /^التصميم \(/ });
  const cli = page.getByRole('group', { name: 'تصفية حسب نوع الوكيل' }).getByRole('button', { name: /^وكيل طرفية CLI/ });
  await stage.press('Enter');
  await cli.press('Enter');
  const nav = page.getByRole('navigation', { name: 'انتقل لنتائج البحث' });
  for (const [query, title, indexId, cardId, name] of [
    ['Google Stitch', 'نتائج أدوات المسار', 'course-tool-card-index', 'course-tool-card-google-stitch', 'Google Stitch'],
    ['OpenCode', 'نتائج دليل الوكلاء', 'agent-directory-card-index', 'agent-directory-card-opencode', 'OpenCode'],
  ] as const) {
    await search.fill(query);
    const shortcut = nav.getByRole('link', { name: title, exact: true });
    await expect(shortcut).toHaveAttribute('aria-keyshortcuts', 'Escape');
    await shortcut.focus();
    await page.keyboard.down('Escape');
    try {
      await expect(search).toBeFocused();
      await page.keyboard.down('Escape');
      await expect(search).toHaveValue(query);
    } finally { await page.keyboard.up('Escape'); }
    await shortcut.press('Enter');
    const heading = page.getByRole('heading', { name: title, exact: true });
    await expect(heading).toBeFocused();
    const url = page.url();
    const historyLength = await page.evaluate(() => history.length);
    await heading.press('Escape');
    await expect(search).toBeFocused();
    const summary = page.locator('#' + indexId);
    await summary.press('Enter');
    const entry = page.locator('#tools-result-index-entry-' + cardId);
    await expect(entry).toHaveAccessibleName(name);
    await entry.press('Escape');
    await expect(search).toBeFocused();
    await expect(page).toHaveURL(url);
    expect(await page.evaluate(() => history.length)).toBe(historyLength);
    await entry.press('Enter');
    const card = page.locator('#' + cardId);
    await expect(card).toBeFocused();
    await card.press('Escape');
    await expect(search).toBeFocused();
    await expect(search).toBeInViewport();
    await expect(search).toHaveValue(query);
    await expect(stage).toHaveAttribute('aria-pressed', 'true');
    await expect(cli).toHaveAttribute('aria-pressed', 'true');
    await expect(page).toHaveURL('/tools#' + cardId);
  }
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(stage).toHaveAttribute('aria-pressed', 'true');
  await expect(cli).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
