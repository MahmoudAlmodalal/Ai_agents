import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`FAQ explains update and restore without changing local copies (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(javaScriptEnabled ? '/faq' : '/faq#faq-question-offline-restore');
      if (javaScriptEnabled) {
        await page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' }).fill('ارجع لنسخة قديمة');
        await expect(page.locator('#faq-question-offline-recovery')).toBeHidden();
      }
      const question = page.locator('#faq-question-offline-restore');
      expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await question.press('Enter');
      const answer = question.locator('..');
      await expect(answer.getByText(/ما بيحدّث النسخة لحاله/)).toBeVisible();
      await expect(answer).toContainText('رقم إصدار المحتوى قبل الضغط');
      await expect(answer).toContainText('إذا الإصدار المفتوح ٢ والمحفوظ ٣، زر التحديث بيتعطّل من الصفحة الأقدم حتى لو أنت متصل');
      await expect(answer).toContainText('إذا أنت بدون نت، ارجع للاتصال قبل طلب التحديث');
      await expect(answer).toContainText('أعد تحميل صفحة الدرس وأنت متصل وقارن الرقمين من جديد');
      await expect(answer).toContainText('هالرقمين ما بيقولوا لحالهم شو آخر إصدار على الموقع');
      await expect(answer).toContainText('ما تفترض إن النسخة القديمة قابلة للاستعادة');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await answer.getByRole('link', { name: 'شوف النسخ المتوفرة للاستعادة' }).press('Enter');
      await expect(page).toHaveURL('/saved');
      await expect(page.getByRole('heading', { name: 'المواضيع المحفوظة بدون إنترنت', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: /استعادة النسخة السابقة/ })).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
}

test('FAQ finds the offline scope guidance using the private browsing wording', async ({ page }) => {
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('نافذة خاصة');
  const summary = page.locator('#faq-question-offline');
  await expect(summary).toBeVisible();
  await summary.press('Enter');
  await expect(summary.locator('..')).toContainText('نفس ملف المتصفح');
  await expect(summary.locator('..')).toContainText('لا تعتمد على التصفح الخفي');
});

test('the model and agent answer leads to the exact comparison worksheet', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('Model vs Agent');
  const answer = page.locator('#faq-question-model-vs-agent');
  await answer.press('Enter');
  const panel = answer.locator('..');
  await expect(panel).toContainText('الشرح مش نتيجة اختبار');
  await expect(panel).toContainText('ثبّت الوكيل والطلب والملفات والصلاحيات');
  const reference = panel.getByRole('link', { name: 'افتح قالب مقارنة موديلين' });
  await reference.press('Enter');
  await expect(page).toHaveURL('/models#model-trial-template');
  const worksheet = page.locator('#model-trial-template');
  await expect(worksheet).toBeFocused();
  await expect(worksheet.locator('..').locator('pre')).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('Model vs Agent');
  await expect(reference).toBeFocused();
});

test('a mocked response answer opens the precise example of what a browser test proved', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq');
  const field = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await field.fill('Mocked API');
  await field.press('Enter');
  const answer = page.locator('#faq-question-stubbed-proof');
  const panel = answer.locator('..');
  await expect(answer).toBeFocused();
  await expect(answer).toBeInViewport();
  await expect(panel).not.toHaveAttribute('open', '');
  await expect(page).toHaveURL('/faq');
  await page.keyboard.press('Enter');
  await expect(panel).toContainText('الواجهة تتصرف صح مع هالرد فقط');
  await panel.getByRole('link', { name: 'شوف حدود الدليل في المحاضرة ١٥' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-proof-stubbed-response');
  const summary = page.locator('#qa-proof-stubbed-response');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await expect(summary.locator('..').getByText(/خدمة الحفظ الحقيقية وقاعدة البيانات ما انجرّبوا/)).toBeVisible();
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
});

test('the repo transfer question leads to the exact handoff example', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('نقل ملكية المستودع');
  const answer = page.locator('#faq-question-repo-site-handoff');
  await answer.press('Enter');
  const panel = answer.locator('..');
  await expect(panel).toContainText('خارج النطاق');
  await panel.getByRole('link', { name: 'شوف مثال تسليم الكود والموقع والنشر' }).press('Enter');
  await expect(page).toHaveURL('/learn/project-handoff-package#handoff-three-deliverables');
  const example = page.getByRole('region', { name: 'استلم الكود، بس هل استلم الموقع والنشر؟' });
  await expect(example).toBeInViewport();
  await expect(example).toContainText('لم يُفحص في المثال');
});

test('a missing FAQ result offers a working suggested query and returns keyboard focus to search', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  const original = 'zzXQ سؤال غريب جدًا';
  await search.fill(original);
  const choices = page.getByRole('region', { name: 'جرّب عبارة أقصر' });
  const first = choices.getByRole('button', { name: 'حفظ بدون نت', exact: true });
  const suggestion = choices.getByRole('button', { name: 'متابعة القراءة', exact: true });
  await page.keyboard.down('Enter');
  try {
    await expect(first).toBeFocused();
    await expect(first).toBeInViewport();
    await page.keyboard.down('Enter');
    await expect(search).toHaveValue(original);
    await expect(first).toBeFocused();
  } finally {
    await page.keyboard.up('Enter');
  }
  await page.keyboard.down('Escape');
  try {
    await expect(search).toBeFocused();
    await expect(search).toBeInViewport();
    await page.keyboard.down('Escape');
    await expect(search).toHaveValue(original);
  } finally {
    await page.keyboard.up('Escape');
  }
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await search.fill(original);
  await search.press('Enter');
  await expect(first).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(suggestion).toBeFocused();
  expect((await suggestion.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await suggestion.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('متابعة القراءة');
  await expect(page.locator('#faq-question-reading-place')).toBeVisible();
  await expect(page.locator('#faq-question-grill-me')).toBeHidden();
  await expect(choices).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a missing GitHub branch leads to read-only evidence, not a push or deploy', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('ما لقيت الفرع على githup?');
  await search.press('Enter');
  const question = page.locator('#faq-question-remote-branch');
  await expect(question).toBeFocused();
  await expect(question).toBeInViewport();
  await expect(question.locator('..')).not.toHaveAttribute('open', '');
  await page.keyboard.press('Enter');
  const answer = question.locator('..');
  await expect(answer).toContainText('لم يُتحقق');
  await expect(answer).toContainText('مش الدمج ولا نشر الموقع');
  const reference = answer.getByRole('link', { name: 'افتح مثال التحقق من الفرع البعيد' });
  expect((await reference.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reference.press('Enter');
  await expect(page).toHaveURL('/learn/github-docs-collaboration#github-remote-branch-evidence');
  const example = page.getByRole('region', { name: 'مثال: حفظت commit، بس وين الفرع على GitHub؟' });
  await expect(example.getByRole('heading')).toBeInViewport();
  await expect(example).toContainText('قراءة المرجع فقط، بدون رفع');
  await expect(example).toContainText('رسالة اتصال أو صلاحيات');
  await page.goBack();
  await expect(search).toHaveValue('ما لقيت الفرع على githup?');
  await expect(reference).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the FAQ answer returns to the same search without closing the answer or changing history', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq#faq-question-remote-branch');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('ما لقيت الفرع على GitHub');
  await search.press('Enter');
  const summary = page.locator('#faq-question-remote-branch');
  const answer = summary.locator('..');
  await expect(summary).toBeFocused();
  if (await answer.getAttribute('open') === null) await page.keyboard.press('Enter');
  const historyLength = await page.evaluate(() => history.length);
  const back = answer.getByRole('button', { name: 'ارجع للبحث', exact: true });
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await back.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toBeInViewport();
  await expect(search).toHaveValue('ما لقيت الفرع على GitHub');
  await expect(answer).toHaveAttribute('open', '');
  await expect(page).toHaveURL('/faq#faq-question-remote-branch');
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  await page.keyboard.press('Enter');
  await expect(summary).toBeFocused();
  await expect(answer).toHaveAttribute('open', '');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the merged PR question links a student to the exact A/B lesson example', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/faq');
  const field = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await field.fill('commit بعد الدمج');
  await field.press('Enter');
  const answer = page.locator('#faq-question-merge-snapshot');
  await expect(answer).toBeFocused();
  await expect(answer).toBeInViewport();
  const panel = answer.locator('..');
  await expect(panel).not.toHaveAttribute('open', '');
  await page.keyboard.press('Enter');
  await expect(panel).toContainText('ما بيدخله تلقائيًا في الدمج القديم');
  await panel.getByRole('link', { name: 'افتح مثال تعديل الفرع بعد الدمج' }).press('Enter');
  await expect(page).toHaveURL(/\/learn\/github-docs-collaboration#github-after-merge-snapshot$/);
  const prompt = page.locator('#github-after-merge-snapshot');
  await expect(prompt).toBeInViewport();
  const casePanel = prompt.locator('..');
  if (await casePanel.getAttribute('open') === null) await prompt.press('Enter');
  await expect(casePanel).toHaveAttribute('open', '');
  await expect(casePanel).toContainText('الدمج السابق لا يشمل B');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('a question about a passing old build leads to the exact retest evidence example', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('نتيجة اختبار قديمة');
  await search.press('Enter');
  const question = page.locator('#faq-question-qa-retest');
  await expect(question).toBeFocused();
  await question.press('Enter');
  const answer = question.locator('..');
  await expect(answer).toContainText('سجّله «لم يُنفّذ» وأعده قبل النشر');
  const link = answer.getByRole('link', { name: 'افتح مثال توثيق إعادة الاختبار' });
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#starter-qa-retest-example');
  const example = page.locator('#starter-qa-retest-example');
  await expect(example).toBeFocused();
  await expect(example.locator('..')).toHaveAttribute('open', '');
  await expect(example.locator('..').getByText('لم يُنفّذ.', { exact: true })).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('نتيجة اختبار قديمة');
  await expect(link).toBeFocused();
});

test('the release decision links to a readable retest example without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const decision = page.getByRole('region', { name: 'ننشر النسخة ولا نوقف؟' });
    const link = decision.getByRole('link', { name: 'افتح مثال توثيق إعادة الاختبار' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-qa-retest-example');
    const example = page.locator('#starter-qa-retest-example');
    await expect(example).toBeInViewport();
    await example.press('Enter');
    await expect(example.locator('..').getByText('لم يُنفّذ.', { exact: true })).toBeVisible();
  } finally {
    await context.close();
  }
});


test('FAQ draft download guidance opens the exact blank Markdown at 320px without starting a download', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let downloads = 0;
  page.on('download', () => { downloads += 1; });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('نزل ملف md');
  const question = page.locator('#faq-question-project-draft-file');
  await question.press('Enter');
  const answer = question.locator('..');
  await expect(answer).toContainText('القوالب المرجعية الأربعة عشر مش ملفات مرفوعة');
  await expect(answer).toContainText('تنزيل مواد المسار فقط');
  const link = answer.getByRole('link', { name: 'افتح مسودة سياق المشروع للتنزيل', exact: true });
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#starter-project-context');
  const summary = page.locator('#starter-project-context');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await expect(summary.locator('..').getByRole('link', { name: 'تنزيل المسودة: PROJECT_CONTEXT.md' })).toHaveAttribute('download', 'PROJECT_CONTEXT.md');
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.goBack();
  await expect(search).toHaveValue('نزل ملف md');
  await expect(link).toBeFocused();
});

test('FAQ explains a disabled diagram download and links to the current preview', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('زر تنزيل svg معطل');
  await search.press('Enter');
  const question = page.locator('#faq-question-diagram-download-wait');
  await expect(question).toBeFocused();
  await page.keyboard.press('Enter');
  const answer = question.locator('..');
  await expect(answer).toContainText('استنّى تظهر الصورة الجديدة');
  await expect(answer).toContainText('مصدر المنظور الحالي');
  const reference = answer.getByRole('link', { name: 'افتح معاينة مخطط مسار المستخدم' });
  await reference.press('Enter');
  await expect(page).toHaveURL('/learn/user-flow-modeling#reader-diagram');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await expect(diagram.getByRole('heading')).toBeInViewport();
  // The FAQ jumps to the heading; the deferred renderer starts when its
  // canvas, rather than the heading above it, approaches the viewport.
  await diagram.locator('.mermaid-viewport').scrollIntoViewIfNeeded();
  await expect(diagram.getByRole('button', { name: 'تنزيل كصورة SVG' })).toBeEnabled({ timeout: 20_000 });
  await page.goBack();
  await expect(search).toHaveValue('زر تنزيل svg معطل');
  await expect(reference).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`FAQ separates the portfolio checklist from the demo worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const fragment = '#faq-question-portfolio-evidence';
      await page.goto(javaScriptEnabled ? '/faq' : `/faq${fragment}`);
      if (javaScriptEnabled) {
        const field = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
        await field.fill('قالب البورتفوليو');
        await field.press('Enter');
      }
      const question = page.locator(fragment);
      if (javaScriptEnabled) await expect(question).toBeFocused();
      await question.press('Enter');
      const answer = question.locator('..');
      await expect(answer).toContainText('تجمع روابط أدلتك من المحاضرات السبعة');
      await expect(answer).toContainText('لتخطط للعرض وتوثّق شو عرضت فعلًا');
      await expect(answer).toContainText('بدون سجلاتك الخاصة');
      await expect(answer).toContainText('index.html');
      const link = answer.getByRole('link', { name: 'افتح قالب فهرس أدلة ملف الإنجاز' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
      const target = page.locator('summary#portfolio-sheet-source');
      await expect(target).toBeFocused();
      const panel = target.locator('..');
      if (!javaScriptEnabled && !(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await target.press('Enter');
      await expect(panel.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const mode of ['normal', 'disabled', 'blocked'] as const) {
  test(`FAQ answers return to their exact stage without closing or clearing them (${mode})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: mode !== 'disabled', viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      if (mode === 'blocked') await page.route('**/_next/**', route => route.request().resourceType() === 'script' ? route.abort() : route.continue());
      await page.goto('/faq');
      const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
      if (mode === 'normal') await search.fill('قالب البورتفوليو');
      else await expect(page.getByText(/إذا البحث مش متاح، اختَر مرحلة/)).toBeVisible();
      const question = page.locator('#faq-question-portfolio-evidence');
      await question.press('Enter');
      const answer = question.locator('..');
      const group = question.locator('xpath=ancestor::section[1]');
      const groupHeading = group.getByRole('heading', { level: 2 });
      const groupId = await groupHeading.getAttribute('id');
      const related = answer.getByRole('link', { name: 'أسئلة مرحلة: ' + await groupHeading.innerText(), exact: true });
      expect((await related.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await related.press('Enter');
      await expect(page).toHaveURL('/faq#' + groupId);
      await expect(groupHeading).toBeFocused();
      await expect(groupHeading).toBeInViewport();
      await expect(answer).toHaveAttribute('open', '');
      if (mode === 'normal') await expect(search).toHaveValue('قالب البورتفوليو');
      const back = answer.getByRole('link', { name: 'ارجع لنفس المرحلة في الفهرس' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      const returnFragment = '#faq-index-entry-' + groupId;
      await expect(back).toHaveAttribute('href', returnFragment);
      await expect(page).toHaveURL('/faq' + returnFragment);
      const entry = page.locator(returnFragment);
      await expect(entry).toBeFocused();
      await expect(entry).toBeInViewport();
      await expect(answer).toHaveAttribute('open', '');
      if (mode === 'normal') {
        await expect(search).toHaveValue('قالب البورتفوليو');
        await expect(answer.getByRole('button', { name: 'ارجع للبحث' })).toBeVisible();
      } else {
        await expect(search).toHaveCount(0);
        await expect(page.getByRole('navigation', { name: 'اختَر المرحلة اللي أنت فيها' })).not.toContainText(/الأسئلة المطابقة|فتح المرحلة يشيل عبارة البحث مؤقتًا/);
      }
      const nextStage = entry.locator('xpath=../following-sibling::li[1]/a');
      await page.keyboard.press('Tab');
      if (await nextStage.count()) await expect(nextStage).toBeFocused();
      else await expect(page.getByRole('navigation', { name: 'اختصارات لأسئلة عملية', exact: true }).getByRole('link').first()).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('each FAQ stage has a native return from its answers to the matching shortcut', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/faq');
    const navigation = page.getByRole('navigation', { name: 'اختَر المرحلة اللي أنت فيها', exact: true });
    const entries = navigation.getByRole('link');
    await expect(entries).toHaveCount(4);
    for (const entry of await entries.all()) {
      const stage = (await entry.getAttribute('href'))!;
      await entry.press('Enter');
      const section = page.locator(stage).locator('..');
      const question = section.locator('summary').first();
      await question.press('Enter');
      const back = question.locator('..').getByRole('link', { name: 'ارجع لنفس المرحلة في الفهرس', exact: true });
      await expect(back).toHaveAttribute('href', '#faq-index-entry-' + stage.slice(1));
      await back.press('Enter');
      await expect(entry).toBeFocused();
      await expect(entry).toBeInViewport();
    }
  } finally {
    await context.close();
  }
});

test('stage shortcuts preview matching counts and disclose when opening will clear the search', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  const index = page.getByRole('navigation', { name: 'اختَر المرحلة اللي أنت فيها' });
  const verify = index.getByRole('link', { name: /^الفحص والمتابعة/ });
  const start = index.getByRole('link', { name: /^ابدأ المشروع/ });
  await expect(verify).not.toContainText('الأسئلة المطابقة');
  await search.fill('كيف أرجع للمثال؟');
  await expect(verify).toContainText(/الأسئلة المطابقة:\s*1 من \d+/);
  await expect(start).toContainText('ما في نتائج هون. فتح المرحلة يشيل عبارة البحث مؤقتًا.');
  expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await verify.press('Enter');
  await expect(page).toHaveURL('/faq#faq-stage-verify');
  await expect(page.locator('#faq-stage-verify')).toBeFocused();
  await expect(search).toHaveValue('كيف أرجع للمثال؟');
  await expect(page.locator('#faq-question-reading-place')).toBeVisible();
  await expect(page.locator('#faq-question-grill-me')).toBeHidden();

  await start.press('Enter');
  await expect(page).toHaveURL('/faq#faq-stage-start');
  await expect(page.locator('#faq-stage-start')).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(page.locator('#faq-question-grill-me')).toBeVisible();
  await expect(index.getByText(/فتح المرحلة يشيل عبارة البحث مؤقتًا/)).toHaveCount(0);

  await search.fill('كيف أرجع للمثال؟');
  const historyLength = await page.evaluate(() => history.length);
  await start.press('Enter');
  await expect(search).toHaveValue('');
  await expect(page.locator('#faq-stage-start')).toBeFocused();
  await expect(page).toHaveURL('/faq#faq-stage-start');
  expect(await page.evaluate(() => history.length)).toBe(historyLength);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('an unverified-save message has its own FAQ result and safe recheck destination', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('حالة الحفظ غير مؤكدة');
  await search.press('Enter');
  const summary = page.locator('#faq-question-offline-unverified');
  await expect(summary).toBeFocused();
  const answer = summary.locator('..');
  if (await answer.getAttribute('open') === null) await summary.press('Enter');
  await expect(answer).toContainText('ما بتعني إن الدرس انحفظ أو انحذف');
  await expect(answer).toContainText('إذا ظهر الخيار');
  const link = answer.getByRole('link', { name: 'افحص النسخ في المحفوظات' });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL('/saved');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the saved page links to a real offline preflight rather than an open-tab check (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/saved');
      const help = page.getByRole('link', { name: 'كيف أتأكد من النسخة قبل ما أفصل النت؟', exact: true });
      expect((await help.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await help.press('Enter');
      await expect(page).toHaveURL('/faq#faq-question-offline-preflight');
      const question = page.locator('#faq-question-offline-preflight');
      await expect(question).toBeFocused();
      const answer = question.locator('..');
      if (!await answer.evaluate((element: HTMLDetailsElement) => element.open)) await question.press('Enter');
      await expect(answer).toContainText('افصل اتصال الجهاز مؤقتًا');
      await expect(answer).toContainText('من نفس ملف المتصفح');
      await expect(answer).toContainText('بدل الاكتفاء بتبويب ظل مفتوحًا');
      await expect(answer).toContainText('افتح تبويب المصدر وتأكد إن النص ظاهر وقابل للتحديد');
      await expect(answer).toContainText('الفيديو والمحرّر الخارجيان يحتاجان اتصالًا');
      await expect(answer).toContainText('شرح مكتوب بدل الفيديو، تأكد إنه بيفتح');
      await expect(answer).toContainText('جرّب عنوان الدرس المحفوظ مباشرةً من نفس ملف المتصفح');
      await expect(answer).toContainText('من غير ما تمسح بيانات المتصفح');
      await answer.getByRole('link', { name: 'ارجع لقائمة الدروس المحفوظة' }).press('Enter');
      await expect(page).toHaveURL('/saved');
      if (javaScriptEnabled) {
        await page.goto('/faq');
        const query = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
        await query.fill('افحص النسخة قبل قطع النت');
        await expect(question).toBeVisible();
        await expect(page.locator('#faq-question-qa-retest')).toBeHidden();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the upload-versus-preview FAQ opens the exact release evidence case (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const question = page.locator('#faq-question-branch-preview');
      await page.goto(javaScriptEnabled ? '/faq' : '/faq#faq-question-branch-preview');
      if (javaScriptEnabled) {
        const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
        await search.fill('رفعت بس الموقع ما تغير');
        await search.press('Enter');
        await expect(question).toBeFocused();
        await expect(page.locator('#faq-question-remote-branch')).toBeHidden();
      }
      expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const answer = question.locator('..');
      if (await answer.getAttribute('open') === null) await question.press('Enter');
      await expect(answer).toContainText('وجود معرّف التعديل على الفرع الصحيح يثبت الرفع');
      await expect(answer).toContainText('حالة النشر المرتبطة بنفس المعرّف');
      await expect(answer).toContainText('الشخص المقصود يقدر يفتحها');
      await expect(answer).toContainText('ما تدمج الفرع لمجرد إن المعاينة ما ظهرت');
      const next = answer.getByRole('link', { name: 'افتح مثال التحقق من النسخة التي يعرضها الموقع', exact: true });
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await next.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-observed-build');
      const summary = page.locator('#release-observed-build');
      await expect(summary).toBeFocused();
      const example = summary.locator('..');
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
      await expect(example).toContainText('فحص الحفظ على B لم يُنفّذ');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the exact offline version warning points to safe manual recovery', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  await page.getByRole('searchbox').fill('نسخة الدرس المفتوحة تختلف عن النسخة المتاحة للحفظ');
  const question = page.locator('summary#faq-question-offline-recovery');
  await expect(question).toBeVisible();
  await question.press('Enter');
  const answer = question.locator('..');
  await expect(answer).toHaveAttribute('open', '');
  await expect(answer).toContainText('أعد تحميل صفحة الدرس وأنت متصل');
  await expect(answer).toContainText('تطابق الملفات غير مؤكّد');
  await expect(answer).toContainText('مش بالضرورة إنه اننشر إصدار جديد');
  await expect(answer).toContainText('«تحديث النسخة المحفوظة» إذا عندك نسخة');
  await expect(answer).toContainText('«حفظ للمطالعة بدون إنترنت» إذا هذا أول حفظ');
  await expect(answer).toContainText('انتظر تأكيد الحفظ');
  await expect(answer).toContainText('النسخة السابقة ما زالت قابلة للفتح');
  await expect(answer.getByRole('link', { name: 'إدارة النسخ المحفوظة' })).toHaveAttribute('href', '/saved');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('searchbox').fill('تعذّر التأكد من تطابق ملفات الدرس المفتوح مع النسخة المتاحة للحفظ');
  await expect(question).toBeVisible();
  await expect(answer).toContainText('انتظر تأكيد الحفظ');
});

for (const javaScriptEnabled of [true, false]) {
  test(`FAQ distinguishes a shared section link from personal reading state (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const question = page.locator('#faq-question-share-lesson-section');
      await page.goto(javaScriptEnabled ? '/faq' : '/faq#faq-question-share-lesson-section');
      if (javaScriptEnabled) {
        const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
        await search.fill('ابعث رابط الفقرة');
        await search.press('Enter');
      }
      await expect(question).toBeFocused();
      await question.press('Enter');
      const panel = question.locator('..');
      await expect(panel).toContainText('«نسخ رابط الدرس» يفتح بداية الصفحة');
      await expect(panel).toContainText('ما بينقل موضع قراءتك الشخصي أو إجاباتك أو النسخة المحفوظة بدون نت');
      const link = panel.getByRole('link', { name: 'جرّب فتح مثال من منتصف الدرس' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/srs#srs-trace-evidence-title');
      await expect(page.locator('#srs-trace-evidence-title')).toBeFocused();
      await expect(page.locator('#srs-trace-evidence-title')).toBeInViewport();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:srs'))).toBeNull();
    } finally {
      await context.close();
    }
  });
}

test('the empty FAQ glossary fallback keeps the query and exact link on Back in this tab only', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const field = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  const sample = 'اختبار-سياق-faq-4732';
  await field.fill(sample);
  const empty = page.getByRole('region', { name: 'جرّب عبارة أقصر' });
  const glossary = empty.getByRole('link', { name: 'ابحث في القاموس', exact: true });
  expect((await glossary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await glossary.press('Enter');
  await expect(page).toHaveURL('/glossary');
  await expect(page.getByRole('searchbox').first()).toHaveValue('');
  await page.goBack();
  await expect(page).toHaveURL('/faq');
  await expect(field).toHaveValue(sample);
  await expect(glossary).toBeFocused();
  await expect(glossary).toBeInViewport();
  expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain(sample);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const other = await context.newPage();
  try {
    await other.goto('/faq');
    await expect(other.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' })).toHaveValue('');
    await expect(other.getByRole('region', { name: 'جرّب عبارة أقصر' })).toHaveCount(0);
  } finally {
    await other.close();
  }
  await field.press('Escape');
  await expect(field).toHaveValue('');
  await expect(empty).toHaveCount(0);
});

for (const javaScriptEnabled of [true, false]) {
  test(`practical FAQs can be reached from direct shortcuts (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/faq');
      const search = page.getByRole('searchbox');
      if (javaScriptEnabled) await search.fill('API Key');
      const nav = page.getByRole('navigation', { name: 'اختصارات لأسئلة عملية' });
      for (const id of ['project-draft-file', 'offline-preflight', 'branch-preview']) {
        const link = nav.locator(`a[href="#faq-question-${id}"]`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/faq#faq-question-' + id);
        const summary = page.locator('#faq-question-' + id);
        await expect(summary).toBeFocused();
        const answer = summary.locator('..');
        if (!javaScriptEnabled && await answer.getAttribute('open') === null) await summary.press('Enter');
        await expect(answer).toHaveAttribute('open', '');
        if (id === 'project-draft-file') await expect(answer).toContainText('«تنزيل المسودة»');
      }
      if (javaScriptEnabled) await expect(search).toHaveValue('');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the lost save reply FAQ reaches the actual practice or its written cases (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const key = 'انقطع النت بعد الحفظ';
      const id = 'faq-question-save-response-lost';
      const query = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
      const question = page.locator('#' + id);
      await page.goto(javaScriptEnabled ? '/faq' : '/faq#' + id);
      if (javaScriptEnabled) {
        await query.fill(key);
        await query.press('Enter');
        await expect(question).toBeFocused();
        await expect(page.locator('#faq-question-offline-unverified')).toBeHidden();
      } else {
        await expect(query).toHaveCount(0);
        await expect(question).toBeInViewport();
      }
      await question.press('Enter');
      const answer = question.locator('..');
      await expect(answer).toContainText('انقطاع الرد بعد الإرسال مش رفض صريح');
      await expect(answer).toContainText('معرّف نفس الطلب');
      await expect(answer).toContainText('قراءة ما لقت السجل، ما بيحسموا النتيجة');
      const practiceLink = answer.getByRole('link', { name: 'جرّب حالة انقطاع رد الحفظ في المحاضرة ١٤' });
      expect((await practiceLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await practiceLink.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#save-preview-title');
      const practice = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
      await expect(practice.getByRole('heading', { level: 2 })).toBeInViewport();
      await expect(practice).toContainText('المحاكاة لا ترسل طلبًا ولا تحفظ بيانات');
      if (javaScriptEnabled) {
        const networkWrites: string[] = [];
        page.on('request', req => {
          if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method())) networkWrites.push(req.url());
        });
        await practice.getByRole('button', { name: 'حاكِ ضغط زر الحفظ' }).press('Enter');
        await practice.getByRole('button', { name: 'حاكِ انقطاع الرد' }).press('Enter');
        await expect(practice.getByRole('status')).toContainText('ما وصل تأكيد ولا رفض');
        await practice.getByRole('button', { name: 'حاكِ قراءة لقت واجب بنفس العنوان' }).press('Enter');
        await expect(practice.getByRole('status')).toContainText('الحفظ ما زال غير مؤكّد');
        await practice.getByRole('button', { name: 'حاكِ قراءة لقت السجل المطابق' }).press('Enter');
        await expect(practice.getByRole('status')).toContainText('من غير إرسال الطلب مرة ثانية');
        expect(networkWrites).toEqual([]);
        await page.goBack();
        await expect(query).toHaveValue(key);
        await expect(practiceLink).toBeFocused();
      } else {
        await expect(practice.getByRole('button')).toHaveCount(0);
        const written = practice.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة', { exact: true });
        await written.press('Enter');
        const disclosure = written.locator('..');
        await expect(disclosure.getByText(/إذا لقيت نفس العنوان من طلب مختلف/)).toBeVisible();
        await expect(disclosure.getByText(/هاي نتائج الحالات الافتراضية/)).toBeVisible();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a practical shortcut can temporarily clear the FAQ search without losing its private phrase', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  const shortcut = page.getByRole('navigation', { name: 'اختصارات لأسئلة عملية' }).getByRole('link', { name: 'كيف أفحص الدرس قبل ما أفصل النت؟', exact: true });
  const restore = page.getByRole('button', { name: 'استرجع البحث السابق', exact: true });
  const oldQuery = '  zz-private-synthetic-query  ';
  await search.fill(oldQuery);
  await expect(restore).toHaveCount(0);
  await shortcut.press('Enter');
  const destination = page.locator('#faq-question-offline-preflight');
  await expect(destination).toBeFocused();
  await expect(destination.locator('..')).toHaveAttribute('open', '');
  await expect(search).toHaveValue('');
  await expect(restore).toHaveAccessibleDescription(/مؤقتًا/);
  expect((await restore.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(page.url()).not.toContain(oldQuery.trim());
  expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain(oldQuery.trim());
  await restore.press('Enter');
  await expect(search).toHaveValue(oldQuery);
  await expect(search).toBeFocused();
  await expect(destination).toBeHidden();
  await expect(restore).toHaveCount(0);

  // Same-fragment selection reveals the answer again without duplicating history.
  const historyLength = await page.evaluate(() => history.length);
  await shortcut.press('Enter');
  await expect(destination).toBeFocused();
  await expect(restore).toBeVisible();
  expect(await page.evaluate(() => history.length)).toBe(historyLength);

  await search.fill('نافذة خاصة');
  await expect(restore).toHaveCount(0);
  await expect(page.locator('#faq-question-offline')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`FAQ opens the exact print panel without printing (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      if (javaScriptEnabled) await page.addInitScript(() => { window.print = () => { document.body.dataset.printCalled = 'true'; }; });
      await page.goto(javaScriptEnabled ? '/faq' : '/faq#faq-question-print-without-marks');
      const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
      const question = page.locator('#faq-question-print-without-marks');
      if (javaScriptEnabled) {
        await search.fill('مشاركة بي دي اف بدون علامات');
        await search.press('Enter');
        await expect(question).toBeFocused();
      }
      const answer = question.locator('..');
      if (await answer.getAttribute('open') === null) await question.press('Enter');
      await expect(answer).toContainText('وبتضل اختياراتك في المتصفح');
      await expect(answer).toContainText('PDF نسخة للقراءة، مش طريقة لاستعادة تقدّمك');
      const link = answer.getByRole('link', { name: 'افتح خيارات الطباعة في درس اختيار الفكرة', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/project-idea-mvp#reader-print');
      const print = page.getByRole('group', { name: 'طباعة هذا الدرس', exact: true });
      await expect(print).toBeInViewport();
      await expect(print).toBeFocused();
      await expect(page.locator('body')).not.toHaveAttribute('data-print-called');
      if (javaScriptEnabled) {
        await expect(print.getByRole('checkbox', { name: 'اطبع قائمة التطبيق بدون علاماتي' })).not.toBeChecked();
        await page.goBack();
        await expect(search).toHaveValue('مشاركة بي دي اف بدون علامات');
        await expect(link).toBeFocused();
      } else {
        await expect(print).toContainText('العلامات المحفوظة مش محمّلة');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('holding Enter from the FAQ search focuses without opening or toggling the answer', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  const question = page.locator('summary#faq-question-branch-preview');
  const answer = question.locator('..');
  await search.fill('رفعت بس الموقع ما تغير');
  await page.keyboard.down('Enter');
  try {
    await expect(question).toBeFocused();
    await expect(answer).not.toHaveAttribute('open', '');
    await page.keyboard.down('Enter');
    await expect(answer).not.toHaveAttribute('open', '', { timeout: 800 });
  } finally {
    await page.keyboard.up('Enter');
  }
  await expect(search).toHaveValue('رفعت بس الموقع ما تغير');
  await expect(page).toHaveURL('/faq');
  await question.press('Enter');
  await expect(answer).toHaveAttribute('open', '');
  await search.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(question).toBeFocused();
    await page.keyboard.down('Enter');
    await expect(answer).toHaveAttribute('open', '', { timeout: 800 });
  } finally {
    await page.keyboard.up('Enter');
  }
  await question.press('Enter');
  await expect(answer).not.toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a newer GitHub branch tip does not mean the older commit is absent', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('رأس الفرع مختلف عن commit المحلي');
  await search.press('Enter');
  const question = page.locator('#faq-question-remote-branch');
  await expect(question).toBeFocused();
  await question.press('Enter');
  await expect(question.locator('..')).toContainText('نسختك جزء من سجل الفرع حتى لو مش آخر تعديل');
  await expect(question.locator('..')).toContainText('فتح رابط الـcommit وحده ما بيثبت إنه ضمن الفرع المقصود');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`FAQ sharing controls describe their own question (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/faq');
      const ids = ['faq-question-offline', 'faq-question-model-vs-agent'];
      for (const id of ids) {
        const summary = page.locator(`#${id}`);
        const answer = summary.locator('..');
        await summary.press('Enter');
        const title = (await summary.innerText()).trim();
        const link = answer.getByRole('link', { name: 'رابط هذا السؤال', exact: true });
        await expect(link).toHaveAttribute('href', `#${id}`);
        await expect(link).toHaveAccessibleDescription(title);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const copy = answer.getByRole('button', { name: 'نسخ رابط السؤال', exact: true });
        if (javaScriptEnabled) {
          await expect(copy).toHaveAccessibleDescription(title);
        } else {
          await expect(copy).toHaveCount(0);
        }
      }
      const target = page.locator(`#${ids[1]}`);
      await target.locator('..').getByRole('link', { name: 'رابط هذا السؤال', exact: true }).press('Enter');
      await expect(page).toHaveURL(`/faq#${ids[1]}`);
      await expect(target).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('FAQ prompt archive scope links to the shareable option without downloading private data', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.goto('/faq');
  const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
  await search.fill('متغيرات البرومبت');
  const question = page.locator('#faq-question-course-archive');
  await expect(question).toBeVisible();
  await question.press('Enter');
  const answer = question.locator('..');
  await expect(answer).toContainText(/الحزمتان لا تضمّان قيم حقول المتغيرات.*مولّد الباك إند.*المسودات غير المحفوظة/);
  await expect(answer).toContainText('نزّل النص المعدّل (خاص)');
  await expect(answer).toContainText('إذا ضغطت «حفظ التخصيص» وفشل الحفظ');
  await expect(answer).toContainText('التصدير لا يعيد حفظه');
  await expect(answer).toContainText('الحزمتان لا تضمّان فكرة ورشة البداية');
  await answer.getByRole('link', { name: 'انتقل لخيار مواد المسار فقط', exact: true }).press('Enter');
  await expect(page).toHaveURL('/dashboard#course-materials-download');
  await expect(page.locator('#course-materials-download')).toBeFocused();
  await expect(page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true })).toHaveAccessibleDescription(/بدون سجلاتك أو تخصيصاتك أو قيم حقول مشروعك/);
  expect(downloads).toBe(0);
});

test('FAQ workshop snapshot search opens the exact workshop guidance without a download', async ({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto('/faq');
  const search=page.getByRole('searchbox',{name:'ابحث في الأسئلة الشائعة'});
  await search.fill('project-workshop-notes.txt');
  const question=page.locator('#faq-question-workshop-notes');
  await expect(question).toBeVisible();
  await question.press('Enter');
  await question.locator('..').getByRole('link',{name:'افتح دليل ملخّص الورشة',exact:true}).press('Enter');
  await expect(page).toHaveURL('/learn/production/start#workshop-export-guide');
  await expect(page.locator('#workshop-export-guide')).toBeFocused();
  expect(downloads).toBe(0);
});

for (const javaScriptEnabled of [true, false]) {
  test(`Python guard refusal is searchable and leads to the exact comparison (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(javaScriptEnabled ? '/faq' : '/faq#faq-question-python-checks-not-run');
      const question = page.locator('#faq-question-python-checks-not-run');
      const panel = question.locator('..');
      if (javaScriptEnabled) {
        const search = page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' });
        for (const term of ['PYTHONOPTIMIZE', 'تعطيل فحوصات بايثون', 'Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.']) {
          await search.fill(term);
          await search.press('Enter');
          await expect(question).toBeFocused();
          await expect(page.locator('summary[id^="faq-question-"]:visible')).toHaveCount(1);
        }
      }
      if (await panel.getAttribute('open') === null) await question.press('Enter');
      await expect(panel).toContainText('توقف قبل التجربة');
      await expect(panel).toContainText('لم يُنفّذ');
      await expect(panel).toContainText('unset PYTHONOPTIMIZE');
      await expect(panel).toContainText('لا تغيّر بيئة الإنتاج');
      const go = panel.getByRole('link', { name: 'افتح تجربة التأكيدات في Python' });
      expect((await go.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await go.press('Enter');
      await expect(page).toHaveURL('/learn/python-backend-foundation#python-assert-optimization-proof');
      const example = page.locator('#python-assert-optimization-proof');
      await expect(example).toBeInViewport();
      await expect(example.locator('..')).toContainText('ValueError');
      await expect(example.locator('..')).toContainText('لا تجعل رفض مدخل خارجي');
    } finally {
      await context.close();
    }
  });
}

for(const entryKeysAvailable of [true,false]){
  test('global FAQ visit starts fresh after a related answer, entry keys '+entryKeysAvailable,async({page})=>{
    if(!entryKeysAvailable)await page.addInitScript(()=>Object.defineProperty(window,'navigation',{configurable:true,value:undefined}));
    await page.setViewportSize({width:320,height:800});
    await page.goto('/faq');
    const search=page.getByRole('searchbox',{name:'ابحث في الأسئلة الشائعة'});
    const query='نتيجة اختبار قديمة';
    const unrelated=page.locator('#faq-question-grill-me');
    await expect(search).toBeVisible();
    await search.fill(query);
    const question=page.locator('#faq-question-qa-retest');
    await question.press('Enter');
    const link=question.locator('..').getByRole('link',{name:'افتح مثال توثيق إعادة الاختبار'});
    await expect(unrelated).toBeHidden();
    await page.evaluate(()=>Reflect.set(window,'syntheticFaqVisitFixture',true));
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-qa-retest-example');
    await page.goBack();
    await expect(page).toHaveURL('/faq');
    await expect(search).toHaveValue(query);
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-qa-retest-example');
    await page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية'}).press('Enter');
    const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
    await drawer.getByRole('link',{name:/الأسئلة الشائعة/}).press('Enter');
    await expect(page).toHaveURL('/faq');
    await expect(search).toHaveValue('');
    await expect(unrelated).toBeVisible();
    await expect(page.getByRole('button',{name:'استرجع البحث السابق'})).toHaveCount(0);
    expect(await page.evaluate(()=>Reflect.get(window,'syntheticFaqVisitFixture'))).toBe(true);
    expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(query);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
