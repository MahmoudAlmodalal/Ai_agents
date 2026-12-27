import { expect, test } from '@playwright/test';

test('glossary help, supplemental links and suggestions have usable touch targets at 320 pixels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const main = page.getByRole('main');
  const links = main.getByRole('region', { name: 'تعريفات إضافية' }).getByRole('link');
  expect(await links.count()).toBeGreaterThan(0);
  for (const link of [...await links.all(), main.getByRole('link', { name: 'افتح الأسئلة الشائعة' }), main.getByRole('link', { name: /الرئيسية/ })]) {
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await main.getByRole('searchbox').fill('مصطلح غير موجود ذذذ');
  const examples = main.getByRole('group', { name: 'جرّب بحثًا جاهزًا' }).getByRole('button');
  expect(await examples.count()).toBeGreaterThan(0);
  for (const button of await examples.all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Arabic and English aliases route to the precise React and Tailwind practices', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  for (const example of [
    { query: 'سباق الردود', id: 'term-race-condition', label: 'جرّب توصل الردود بنفسك', href: '/learn/react-components-state#react-search-practice', heading: 'جرّب توصل ردود البحث بترتيب مختلف' },
    { query: 'design tokens', id: 'term-design-token', label: 'شوف الفرق بين لون الثيم وقيمة التصميم', href: '/learn/tailwind-css-responsive#tailwind-token-value-title', heading: 'نفس اسم اللون تقريبًا، هل القيمة نفسها؟' },
  ]) {
    await page.goto('/glossary');
    await expect(page.getByRole('status', { name: 'نتائج بحث القاموس' })).toContainText('35 من 35 مصطلحًا');
    await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill(example.query);
    const definition = page.getByRole('complementary').filter({ has: page.locator(`#${example.id}`) });
    const link = definition.getByRole('link', { name: example.label });
    await expect(link).toHaveAttribute('href', example.href);
    await link.press('Enter');
    await expect(page).toHaveURL(example.href);
    const heading = page.getByRole('heading', { name: example.heading });
    await expect(heading).toBeInViewport();
    await expect(heading).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  }
});

test('Back restores the exact glossary result and query without putting it in the URL or storage', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  for (const example of [
    { from: '/glossary', query: 'سباق الردود', result: 'term-race-condition', destination: '/learn/react-components-state#react-search-practice' },
    { from: '/glossary#term-prd', query: 'User Story', result: 'term-user-story', destination: '/learn/prd-specification' },
  ]) {
    // A direct fragment entry is a new document, not a hash change in a prior case.
    await page.goto('about:blank');
    await page.goto(example.from);
    const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
    await search.fill(example.query);
    const result = page.locator(`a[data-glossary-result=${example.result}]`);
    await result.press('Enter');
    await expect(page).toHaveURL(example.destination);
    await page.goBack();
    await expect(page).toHaveURL(example.from);
    await expect(search).toHaveValue(example.query);
    await expect(result).toBeFocused();

    const stored = await page.evaluate(() => JSON.stringify([window.history.state, { ...localStorage }, { ...sessionStorage }]));
    expect(stored).not.toContain(example.query);
    await page.reload();
    await expect(search).toHaveValue('');
  }
});

test('glossary no-result suggestions run a real search and Escape returns to all terms', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('مصطلح غير موجود ذذذ');
  const suggestions = page.getByRole('group', { name: 'جرّب بحثًا جاهزًا' });
  await expect(suggestions).toBeVisible();
  const first = suggestions.getByRole('button', { name: 'PK/FK', exact: true });
  await search.press('Control+Enter');
  await expect(search).toBeFocused();
  await page.keyboard.down('Enter');
  try {
    await expect(first).toBeFocused();
    await expect(first).toBeInViewport();
    await page.keyboard.down('Enter');
    await expect(search).toHaveValue('مصطلح غير موجود ذذذ');
    await expect(first).toBeFocused();
  } finally {
    await page.keyboard.up('Enter');
  }
  await page.keyboard.down('Escape');
  try {
    await expect(search).toBeFocused();
    await expect(search).toBeInViewport();
    await page.keyboard.down('Escape');
    await expect(search).toHaveValue('مصطلح غير موجود ذذذ');
  } finally {
    await page.keyboard.up('Escape');
  }
  await expect(suggestions).toBeVisible();
  await first.press('Enter');
  await expect(search).toHaveValue('PK/FK');
  await expect(search).toBeFocused();
  await search.fill('مصطلح غير موجود ذذذ');
  await suggestions.getByRole('button', { name: 'توكن التصميم' }).press('Enter');
  await expect(search).toHaveValue('توكن التصميم');
  await expect(search).toBeFocused();
  await expect(page.getByRole('heading', { name: /قيمة التصميم المسمّاة/ })).toBeVisible();
  await expect(suggestions).toHaveCount(0);
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(search).toBeFocused();
  await expect(page.getByRole('status', { name: 'نتائج بحث القاموس' })).toContainText('35 من 35 مصطلحًا');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('original glossary terms retain their lesson link and open exact practice examples', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  for (const example of [
    { term: 'Acceptance Criteria', label: 'شوف كيف تربط المعيار بالاختبار', lesson: '/learn/srs', anchor: 'srs-trace-evidence-title' },
    { term: 'Git', label: 'جرّب فحص أسماء الملفات المتتبّعة', lesson: '/learn/git-project-docs', anchor: 'git-ignore-tracked-title' },
  ]) {
    await page.goto('/glossary');
    const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
    await search.fill(example.term);
    const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: example.term, exact: true }) });
    await expect(card.getByRole('link', { name: `اقرأ الموضوع ${example.term}`, exact: true })).toHaveAttribute('href', example.lesson);
    const link = card.getByRole('link', { name: example.label });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL(example.lesson + '#' + example.anchor);
    await expect(page.locator('#' + example.anchor)).toBeFocused();
    await page.goBack();
    await expect(search).toHaveValue(example.term);
    await expect(link).toBeFocused();
  }
});

test('compatibility aliases find the supported older interface example without changing the 35 core terms', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  await expect(page.getByRole('status', { name: 'نتائج بحث القاموس' })).toContainText('35 من 35 مصطلحًا');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const definition = page.locator('#term-backward-compatibility');
  for (const alias of ['توافق الإصدارات', 'backwards compatibility']) {
    await search.fill(alias);
    await expect(definition).toBeVisible();
  }
  await search.press('Enter');
  await expect(definition).toBeFocused();
  const link = page.locator('a[data-glossary-result="term-backward-compatibility"]');
  await link.press('Enter');
  const path = '/learn/backend-architecture-api-contracts#api-old-client-example';
  await expect(page).toHaveURL(path);
  await expect(page.locator('#api-old-client-example')).toBeFocused();
  await expect(page.locator('#api-old-client-example')).toBeInViewport();
  await page.goBack();
  await expect(search).toHaveValue('backwards compatibility');
  await expect(link).toBeFocused();
});

test('the non-applicable status opens the exact release decision and shows why an unrun required check is different', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('غير منطبق');
  const definition = page.locator('#term-not-applicable');
  await expect(definition).toBeVisible();
  const destination = page.getByRole('link', { name: 'شوف متى تكتب «لا ينطبق» في فحص الترحيل' });
  await destination.press('Enter');
  await expect(page).toHaveURL('/learn/production/18#release-compatibility-status');
  const summary = page.locator('#release-compatibility-status');
  await expect(summary).toBeFocused();
  await expect(summary.locator('..')).toHaveAttribute('open', '');
  await expect(summary.locator('..')).toContainText('هذا الإصدار لا يتضمن ترحيلًا');
  await expect(summary.locator('..')).toContainText('لكن ما جرّبته، اكتب «لم يُفحص»');
  await page.goBack();
  await expect(search).toHaveValue('غير منطبق');
  await expect(destination).toBeFocused();
});


for (const javaScriptEnabled of [true, false]) {
  test(`feature flag glossary links to the exact enabled/disabled example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/glossary#term-feature-flag');
      const definition = page.locator('#term-feature-flag').locator('..');
      if (javaScriptEnabled) {
        const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
        for (const query of ['مفتاح التفعيل', 'feature toggle']) {
          await search.fill(query);
          await expect(definition).toBeVisible();
        }
      }
      await expect(definition).toContainText('إطفاء الميزة مش استرجاع للبيانات');
      const source = definition.getByRole('link', { name: 'شوف مثال ميزة مطفّية يوم الاختبار' });
      await source.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-feature-flag');
      const summary = page.locator('#release-feature-flag');
      if (javaScriptEnabled) await expect(summary.locator('..')).toHaveAttribute('open', '');
      else await summary.press('Enter');
      await expect(summary).toBeInViewport();
      await expect(summary).toBeFocused();
      await expect(summary.locator('..').getByText(/الحفظ الجماعي «لم يُفحص»/)).toBeVisible();
      await summary.locator('..').getByRole('link', { name: 'افتح تعريف مفتاح التفعيل' }).press('Enter');
      await expect(page).toHaveURL('/glossary#term-feature-flag');
      await expect(page.locator('#term-feature-flag')).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`request ID leads to the matching-save explanation (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/glossary#term-request-id');
      const definition = page.locator('#term-request-id').locator('..');
      if (javaScriptEnabled) await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('معرف الطلب');
      await expect(definition).toContainText('معرّف السجل فيعرّف الواجب المخزّن');
      await expect(definition).toContainText('ما يثبت الحفظ ولا يمنع التكرار');
      await definition.getByRole('link', { name: 'راجع مثال مطابقة الطلب قبل تأكيد الحفظ' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/14#save-preview-title');
      await expect(page.locator('#save-preview-title')).toBeFocused();
      await expect(page.getByText(/تطابق العنوان مش دليل/)).toBeVisible();
      await page.getByRole('link', { name: 'افتح تعريف معرّف الطلب' }).press('Enter');
      await expect(page).toHaveURL('/glossary#term-request-id');
      await expect(page.locator('#term-request-id')).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('synthetic test data is findable and links to the exact readback example', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('synthetic data');
  const term = page.locator('#term-synthetic-test-data').locator('..');
  await expect(term).toContainText('بدل نسخ بيانات المستخدمين');
  await expect(term).toContainText('اصطناعية المدخل لا تعني أن ردّ الخدمة تمثيلي');
  await term.getByRole('link', { name: 'شوف مثال بيانات البداية من اختبار الحفظ' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-proof-existing-record');
  const example = page.locator('#qa-proof-existing-record');
  await expect(example).toBeFocused();
  await expect(example.locator('..')).toHaveAttribute('open', '');
  await example.locator('..').getByRole('link', { name: 'افتح تعريف بيانات الاختبار الاصطناعية' }).press('Enter');
  await expect(page).toHaveURL('/glossary#term-synthetic-test-data');
  await expect(page.locator('#term-synthetic-test-data')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('rollback definition and its release example link in both directions without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-code-rollback');
    const summary = page.locator('#release-code-rollback');
    await summary.press('Enter');
    const glossaryLink = summary.locator('..').getByRole('link', { name: 'اقرأ تعريف الرجوع عن إصدار الكود' });
    expect((await glossaryLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await glossaryLink.press('Enter');
    await expect(page).toHaveURL('/glossary#term-code-rollback');
    const heading = page.locator('#term-code-rollback');
    await expect(heading).toBeInViewport();
    const definition = heading.locator('..');
    await expect(definition).toContainText('ما بيرجع أعمدة قاعدة البيانات');
    await expect(definition).toContainText('ما بيسحب إشعارًا وصل');
    await definition.getByRole('link', { name: 'شوف مثال رجوع الكود ومخطط القاعدة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-code-rollback');
    await expect(summary).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`a record version is distinct from its identifiers and opens the late response example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(javaScriptEnabled ? '/glossary' : '/glossary#term-record-version');
      if (javaScriptEnabled) {
        const field = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
        await field.fill('نسخة السجل');
        await expect(page.getByRole('heading', { name: 'إصدار السجل (Record Version)', exact: true })).toBeVisible();
        await field.fill('record revision');
      }
      const definition = page.getByRole('complementary', { name: 'إصدار السجل (Record Version)', exact: true });
      await expect(definition).toContainText('معرّف الطلب بيحدد أي محاولة');
      await expect(definition).toContainText('وليس حسب وقت وصول الرد');
      const example = definition.getByRole('link', { name: 'راجع مثال ترتيب تأكيدات الحفظ' });
      expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await example.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#save-response-after-edit');
      const summary = page.locator('#save-response-after-edit');
      const panel = summary.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(panel.getByRole('heading', { name: 'وصل تأكيد قديم بعد تأكيد تعديل أحدث. شو يضل ظاهر؟' })).toBeVisible();
      if (javaScriptEnabled) {
        await page.goBack();
        await expect(page.getByRole('searchbox')).toHaveValue('record revision');
        await expect(example).toBeFocused();
      } else {
        await panel.getByRole('link', { name: 'اقرأ تعريف إصدار السجل' }).press('Enter');
        await expect(page).toHaveURL('/glossary#term-record-version');
        await expect(definition.getByRole('heading')).toBeInViewport();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`release evidence links to the exact staging term (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18');
      const summary = page.locator('summary#release-observed-build');
      await summary.press('Enter');
      const example = summary.locator('..');
      await expect(example).toHaveAttribute('open', '');
      await expect(example).toContainText('تحقّق من شيئين منفصلين');
      const term = example.getByRole('link', { name: 'اقرأ تعريف بيئة التجربة قبل الإنتاج (Staging)', exact: true });
      expect((await term.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await term.press('Enter');
      await expect(page).toHaveURL('/glossary#term-staging');
      const heading = page.locator('#term-staging');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const definition = page.getByRole('complementary').filter({ has: heading });
      await expect(definition).toContainText('رد 200 من عنوان مختلف لا يكفي');
      const otherExample = definition.getByRole('link', { name: 'شوف مثال طلب نجح على عنوان مختلف', exact: true });
      await expect(otherExample).toHaveAttribute('href', '/learn/backend-database-deployment#expected-api-environment-title');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the API contract definition reaches the existing compatibility example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(javaScriptEnabled ? '/glossary' : '/glossary#term-api-contract');
      if (javaScriptEnabled) {
        await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('توافق العميل القديم');
      }
      const term = page.locator('#term-api-contract');
      const card = page.getByRole('complementary').filter({ has: term });
      await expect(term).toBeVisible();
      await expect(card).toContainText('ردّ 200 لحاله ما بيثبت التوافق');
      const link = card.getByRole('link', { name: 'شوف كيف تغيير اسم حقل بيأثر على الواجهة القديمة' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-old-client-example');
      const example = page.getByRole('region', { name: 'ردّ 200، ليش اختفى العدد من الواجهة القديمة؟' });
      await expect(example.locator('#api-old-client-example')).toBeFocused();
      await expect(example).toContainText('في الحالات الثلاث وصلت استجابة 200');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`a test assertion definition opens its exact QA example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(javaScriptEnabled ? '/glossary' : '/glossary#term-test-assertion');
      const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
      if (javaScriptEnabled) {
        await expect(page.getByRole('status', { name: 'نتائج بحث القاموس' })).toContainText('35 من 35 مصطلحًا');
        for (const alias of ['توكيد الاختبار', 'assertion']) {
          await search.fill(alias);
          await expect(page.locator('#term-test-assertion')).toBeVisible();
        }
        await search.press('Enter');
        await expect(page.locator('#term-test-assertion')).toBeFocused();
      }
      const definition = page.locator('#term-test-assertion').locator('..');
      await expect(definition).toContainText('الضغط على الزر إجراء، مش تحقّق من النتيجة');
      const exampleLink = definition.getByRole('link', { name: 'شوف كيف صار التقرير أخضر بدون ما يفحص الحفظ' });
      expect((await exampleLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await exampleLink.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-unreached-assertion');
      const heading = page.locator('#qa-proof-unreached-assertion');
      const example = heading.locator('..');
      await expect(heading).toBeFocused();
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await heading.press('Enter');
      await expect(example).toHaveAttribute('open', '');
      await expect(example).toContainText('التحقّق من ظهور الواجب لم يُنفّذ');
      if (javaScriptEnabled) {
        await page.goBack();
        await expect(search).toHaveValue('assertion');
        await expect(exampleLink).toBeFocused();
        await expect(page).toHaveURL('/glossary');
      } else {
        await example.getByRole('link', { name: 'ارجع لتعريف شرط التحقّق' }).press('Enter');
        await expect(page).toHaveURL('/glossary#term-test-assertion');
        await expect(page.locator('#term-test-assertion')).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the GitHub and Pull Request definitions reach different examples without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const path = '/learn/github-docs-collaboration';
    for (const [term, label, id] of [
      ['GitHub', 'شوف كيف تتحقّق من الفرع البعيد', 'github-remote-branch-evidence'],
      ['Pull Request', 'راجع مثال تعديل الفرع بعد دمج الطلب', 'github-after-merge-snapshot'],
    ]) {
      await page.goto('/glossary');
      const card = page.getByRole('article', { name: term, exact: true });
      await expect(card.getByRole('link', { name: 'اقرأ الموضوع ' + term })).toHaveAttribute('href', path);
      const example = card.getByRole('link', { name: label, exact: true });
      expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await example.press('Enter');
      await expect(page).toHaveURL(path + '#' + id);
      await expect(page.locator('#' + id)).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`record ID has its own definition and exact readback example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(javaScriptEnabled ? '/glossary' : '/glossary#term-record-id');
      const heading = page.locator('#term-record-id');
      const definition = heading.locator('..');
      if (javaScriptEnabled) {
        const field = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
        for (const term of ['معرّف السجل', 'Record ID']) {
          await field.fill(term);
          await field.press('Enter');
          await expect(heading).toBeFocused();
          await expect(page.locator('#term-request-id')).toHaveCount(0);
        }
      } else await expect(heading).toBeFocused();
      await expect(definition).toContainText('واجبان ممكن يكون لهم نفس العنوان');
      await expect(definition).toContainText('مش إنك عرفت أي طلب غيّره');
      const example = definition.getByRole('link', { name: 'شوف كيف تقرأ نفس الواجب من غير ما تفترض أي طلب غيّره' });
      const url = await example.getAttribute('href');
      expect(url).toMatch(/^\/learn\/production\/14#/);
      expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await example.press('Enter');
      await expect(page).toHaveURL(url!);
      const destination = page.locator('#' + url!.split('#')[1]);
      await expect(destination).toBeFocused();
      const panel = destination.locator('..');
      if (await panel.getAttribute('open') === null) await destination.press('Enter');
      await expect(panel).toContainText('نتيجة طلب التبويب الأول غير مؤكّدة');
      await panel.getByRole('link', { name: 'افتح تعريف معرّف السجل', exact: true }).press('Enter');
      await expect(page).toHaveURL('/glossary#term-record-id');
      await expect(heading).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
