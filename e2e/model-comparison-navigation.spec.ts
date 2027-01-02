import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { FAQ_EVALUATION_INPUT, FAQ_EVALUATION_INPUT_FILENAME } from '../src/data/productionFaqBaseline';
import { MODELS } from '../src/data/models';

for (const javaScriptEnabled of [true, false]) {
  test(`model reference and personal comparison connect by keyboard (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/models');
      const jump = page.getByRole('link', { name: 'انتقل لجدول الموديلات ↓', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/models#model-comparison-title');
      const heading = page.getByRole('heading', { name: /جدول المقارنة الكامل/ });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await expect.poll(() => heading.evaluate(node => node.getBoundingClientRect().top -
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
      const comparison = page.getByRole('region', { name: 'جدول الموديلات قابل للتمرير' });
      await page.keyboard.press('Tab');
      const skip = page.getByRole('link', { name: 'تخطّ الجدول واقرأ البطاقات عموديًا', exact: true });
      await expect(skip).toBeFocused();
      expect((await skip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const tableScroll = await comparison.evaluate(el => el.scrollLeft);
      await skip.press('Enter');
      await expect(page).toHaveURL('/models#model-cards-title');
      const cardsHeading = page.getByRole('heading', { name: 'بطاقات الموديلات', exact: true });
      await expect(cardsHeading).toBeFocused();
      await expect(cardsHeading).toBeInViewport();
      const cards = page.getByRole('region', { name: 'بطاقات الموديلات', exact: true });
      await expect(cards.getByRole('article')).toHaveCount(MODELS.length);
      expect(await comparison.evaluate(el => el.scrollLeft)).toBe(tableScroll);
      await cards.getByRole('link', { name: 'ارجع لجدول المقارنة بين الموديلات', exact: true }).press('Enter');
      await expect(heading).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(skip).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(comparison).toBeFocused();
      await expect(comparison).toHaveAccessibleDescription(/مش قياس مستقل.*حرّكه بالأسهم/);
      const left = await comparison.evaluate(el => el.scrollLeft);
      await page.keyboard.press('ArrowLeft');
      await expect.poll(() => comparison.evaluate(el => el.scrollLeft)).not.toBe(left);
      const providerLinks = comparison.getByRole('link', { name: /مرجع المزوّد، يفتح في تبويب جديد/ });
      await expect(providerLinks).toHaveCount(MODELS.length);
      await page.keyboard.press('Tab');
      await expect(providerLinks.first()).toBeFocused();
      for (const [i, model] of MODELS.entries()) {
        const provider = providerLinks.nth(i);
        await expect(provider).toHaveAccessibleName(`${model.modelAr} (مرجع المزوّد، يفتح في تبويب جديد)`);
        await expect(provider).toHaveAttribute('href', model.officialUrl);
        await expect(provider).toHaveAttribute('target', '_blank');
        const size = (await provider.boundingBox())!;
        expect(size.height).toBeGreaterThanOrEqual(44);
        expect(size.width).toBeGreaterThanOrEqual(44);
        if (model.retired) await expect(provider.locator('xpath=..').getByText('إصدار قديم', { exact: true })).toBeVisible();
        const cardJump = comparison.getByRole('link', { name: `افتح بطاقة ${model.modelAr}`, exact: true });
        expect((await cardJump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await cardJump.press('Enter');
        await expect(page).toHaveURL(`/models#model-card-heading-${model.slug}`);
        const card = page.getByRole('article', { name: model.modelAr, exact: true });
        await expect(card.getByRole('heading')).toBeFocused();
        await expect(card.getByRole('heading')).toBeInViewport();
        const returnToRow = card.getByRole('link', { name: `ارجع لصف ${model.modelAr} بالجدول`, exact: true });
        expect((await returnToRow.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await returnToRow.press('Enter');
        await expect(page).toHaveURL(`/models#model-row-card-${model.slug}`);
        await expect(cardJump).toBeFocused();
        await expect(cardJump).toBeInViewport();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

      const back = page.getByRole('link', { name: 'ارجع لقالب تجربة موديلين على مهمّتك' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-template');
      const summary = page.locator('summary#model-trial-template');
      await expect(summary).toBeFocused();
      const details = summary.locator('..');
      if (!javaScriptEnabled && !(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      await expect(details.getByRole('link', { name: /تنزيل قالب المقارنة/ })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('model cards show the same fields as the table without horizontal scrolling or scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 820 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    const jump = page.getByRole('link', { name: 'اقرأ بطاقات الموديلات بدون تمرير أفقي ↓', exact: true });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    const heading = page.getByRole('heading', { name: 'بطاقات الموديلات', exact: true });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    const cards = page.getByRole('region', { name: 'بطاقات الموديلات', exact: true });
    await expect(cards).toContainText('القيم مش قياس جديد');
    await expect(cards.getByRole('article')).toHaveCount(MODELS.length);
    const table = page.getByRole('region', { name: 'جدول الموديلات قابل للتمرير' }).getByRole('table');
    for (const [index, model] of MODELS.entries()) {
      const card = cards.getByRole('article', { name: model.modelAr, exact: true });
      const disclosure = card.locator('summary');
      await expect(disclosure).toHaveAccessibleName(`تفاصيل الجدول: ${model.modelAr}`);
      expect((await disclosure.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await disclosure.press('Enter');
      await expect(disclosure).toBeFocused();
      await expect(card.locator('dt')).toHaveText(['الشركة', 'السياق', 'البرمجة', 'العربية', 'الاستدلال', 'التكلفة', 'المجاني']);
      await expect(card.locator('dd')).toHaveText(await table.getByRole('row').nth(index + 1).getByRole('cell').allTextContents());
      const provider = card.getByRole('link', { name: `مرجع المزوّد: ${model.modelAr} (يفتح في تبويب جديد)` });
      await expect(provider).toHaveAttribute('href', model.officialUrl);
      await expect(provider).toHaveAttribute('target', '_blank');
      expect((await provider.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (model.retired) await expect(card.getByText('إصدار قديم', { exact: true })).toBeVisible();
      await disclosure.press('Enter');
      await expect(card.locator('dl')).toBeHidden();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await cards.getByRole('link', { name: 'ارجع لجدول المقارنة بين الموديلات' }).press('Enter');
    await expect(page.getByRole('heading', { name: /جدول المقارنة الكامل/ })).toBeFocused();
  } finally {
    await context.close();
  }
});

test('the model trial preserves conflicting sources as unresolved without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    await page.locator("#model-trial-template").press("Enter");
    await page.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
    const question = page.getByText('المصدران مختلفان. كيف بنقيّم الجواب؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const example = question.locator('..');
    await expect(example).toContainText('وينسب كل وحدة لمصدرها');
    await expect(example).toContainText('المدة المعتمدة غير محسومة');
    await expect(example).toContainText('ما شغّلنا موديلات حقيقية');
    await expect(page.getByLabel('نص قالب مقارنة الموديلات')).not.toContainText('ثلاثة أيام');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`unequal model trial coverage separates blocked access from answer quality (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/models');
      const template = page.locator('summary#model-trial-template');
      await template.press('Enter');
      await expect(template.locator('..')).toHaveAttribute('open', '');
      await page.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
      await page.getByText('إذا تبدّلت النتيجة بالمحاولة الثانية، أي محاولة نحسب؟', { exact: true }).press('Enter');
      const mixed = page.getByRole('region', { name: 'لما عدد المحاولات القابلة للمقارنة يختلف' });
      await expect(mixed).toBeVisible();
      await expect(mixed.locator('dd')).toHaveText([
        '٣ من ٥ أجوبة طابقت المعيار؛ جوابان لم يطابقاه، وما تعذّرت أي محاولة.',
        '٣ من ٣ أجوبة قابلة للمقارنة طابقت المعيار؛ محاولتان تعذّر فيهما فتح المرفق.',
      ]);
      await expect(mixed).toContainText('خلّي حكم الجودة معلّق');
      await expect(page.getByLabel('نص قالب مقارنة الموديلات')).not.toContainText('٣ من ٣');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`model trials distinguish prompt changes from model changes (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/models');
      await page.locator('summary#model-trial-template').press('Enter');
      await page.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
      const question = page.locator('summary').filter({ hasText: 'غيّرنا الموديل والبرومبت سوا. شو اللي حسّن الجواب؟' });
      const example = question.locator('..');
      expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(example.locator('p').first()).toBeHidden();
      await question.press('Enter');
      await expect(question).toBeFocused();
      await expect(example.locator('p').first()).toBeVisible();
      await expect(example).toContainText('تغيّر عاملان، فما بنعرف');
      await expect(example).toContainText('نفس البرومبت على أ وب');
      await expect(example).toContainText('البرومبت الأول والمعدّل على نفس الموديل');
      await expect(example).toContainText('المحاولات الإضافية لم تُنفّذ في المثال');
      await expect(page.getByLabel('نص قالب مقارنة الموديلات')).not.toContainText('لخّص الملاحظة');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the model trial can hand off a simpler solution without prefilling results (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/models');
      const worksheet = page.locator('summary#model-trial-template');
      await worksheet.press('Enter');
      const question = page.locator('summary').filter({ hasText: 'هل بدنا موديل أصلًا لهالمهمة؟' });
      await question.press('Enter');
      const example = question.locator('..');
      await expect(question).toBeFocused();
      await expect(example.locator('p').first()).toBeVisible();
      await expect(example).toContainText('جرّب القاعدة والموديل بنفس السجلّين');
      await expect(example).toContainText('مش قيمة معتمدة في حقل الأيام');
      await expect(example).toContainText('ولا واحد من الخيارين شغّلناه في المثال');
      await expect(page.getByLabel('نص قالب مقارنة الموديلات')).not.toContainText('يمكن يومين');
      await page.keyboard.press('Tab');
      const record = example.getByRole('link', { name: 'وثّق قرارك في قالب تقييم الحل الأبسط' });
      await expect(record).toBeFocused();
      expect((await record.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
      const target = page.locator('#ai-evaluation-worksheet');
      await expect(target).toBeFocused();
      if (!javaScriptEnabled && await target.locator('..').getAttribute('open') === null) await target.press('Enter');
      const template = target.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(template).toHaveValue(/الحل المختار: \[قاعدة أو إدخال يدوي \/ نموذج للمساعدة\]/);
      await expect(template).not.toHaveValue(/يمكن يومين/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a matching model reply does not certify the feature workflow without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models#model-trial-template');
    await page.locator('#model-trial-template').press('Enter');
    const summary = page.getByText('الموديل طابق المعيار. هل نعتمد الميزة؟', { exact: true });
    await summary.press('Enter');
    const panel = summary.locator('..');
    await expect(panel).toContainText('الجواب طابق المعيار');
    await expect(panel).toContainText('سلوك نموذج التطبيق لم يُفحص');
    await expect(panel).toContainText('قرار الاعتماد معلّق');
    await expect(page.locator('#model-trial-blank-text')).not.toContainText('الجواب طابق المعيار');
    const link = panel.getByRole('link', { name: 'افتح قالب تقييم الميزة، مش مقارنة الموديلات' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
    await expect(page.locator('#ai-evaluation-worksheet')).toBeFocused();
  } finally {
    await context.close();
  }
});

test('equal scores on disjoint inputs do not establish a head-to-head tie', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models#model-trial-template');
    await page.locator('#model-trial-template').press('Enter');
    await page.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
    await page.getByText('إذا تبدّلت النتيجة بالمحاولة الثانية، أي محاولة نحسب؟', { exact: true }).press('Enter');
    const example = page.getByRole('region', { name: 'نفس العدد، بس هل جرّبوا نفس الحالات؟' });
    await expect(example).toContainText('٣ من ٣، بس ولا مدخل مشترك');
    await expect(example).toContainText('لا تعتبرهما تعادلًا');
    const link = example.getByRole('link', { name: 'ارجع للقالب وسجّل المدخلات المشتركة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/models#model-trial-blank-text');
    const blank = page.locator('#model-trial-blank-text');
    await expect(blank).toBeFocused();
    await expect(blank).toContainText('معرّفات المدخلات التي جرّبها الخياران بالشروط نفسها: [اذكرها أو اكتب لا توجد مدخلات مشتركة]');
    await expect(blank).not.toContainText('ثلاث صور');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the written model cost example counts unacceptable attempts but never fills the learner worksheet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models#model-trial-template');
    await page.locator('#model-trial-template').press('Enter');
    await page.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
    const question = page.getByText('المحاولة أرخص. هل الجواب المقبول أرخص كمان؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer.locator('dd')).toHaveText([
      '٦ وحدات إجمالًا، وثلاثة أجوبة مقبولة. وحدتان للمحاولة بالمتوسط، ووحدتان للجواب المقبول.',
      '٣ وحدات إجمالًا، وجواب مقبول واحد. وحدة للمحاولة بالمتوسط، وثلاث وحدات للجواب المقبول.',
    ]);
    await expect(answer).toContainText('بما فيها اللي ما طابقت');
    await expect(answer).toContainText('الإجمالي ناقص وما تعتبرها صفر');
    await expect(answer).toContainText('لا توجد نتيجة مقبولة لحساب التكلفة لكل جواب');
    await expect(answer).toContainText('ما شغّلنا موديلًا أو قسنا فاتورة');
    const source = page.getByLabel('نص قالب مقارنة الموديلات');
    await expect(source).toContainText('إجمالي تكلفة المحاولات بما فيها غير المطابقة');
    await expect(source).not.toContainText('٦ وحدات');
    await expect(source).not.toContainText('ثلاث وحدات للجواب المقبول');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the comparison separates a shared file from different extracted inputs without live model calls', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    await page.locator('#model-trial-template').press('Enter');
    await page.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
    const summary = page.locator('#model-trial-extracted-text');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example).toContainText('أ استلم السطر وب استلم نصًا من دونه');
    await expect(example).toContainText('مش دليل إن الموديل ب ما بيفهم السطر لو وصله');
    await expect(example).toContainText('نفس النص ونفس الطلب');
    await expect(example).toContainText('النص الواصل غير مؤكّد');
    await expect(example).toContainText('ما شغّلنا موديلًا');
    const link = example.getByRole('link', { name: 'ارجع للقالب وسجّل نطاق المقارنة', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/models#model-trial-blank-text');
    const blank = page.locator('#model-trial-blank-text');
    await expect(blank).toBeFocused();
    await expect(blank).toContainText('قراءة الملف كاملةً أو جواب على نص موحّد');
    await expect(blank).toContainText('نتيجة التجربة: لم يُختبر');
    await expect(blank).not.toContainText('loan-fixture.pdf');
    const { readFile } = await import('node:fs/promises');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: /تنزيل قالب المقارنة/ }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('model-comparison.md');
    expect(await readFile(await download.path(), 'utf8')).toBe(await blank.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the displayed model option does not identify the version behind every response', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    await page.locator('#model-trial-template').press('Enter');
    await page.getByText('مثال: كيف تقارن جوابين بدون ما تغيّر شروط التجربة؟', { exact: true }).press('Enter');
    const summary = page.locator('#model-trial-unconfirmed-version');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('الأول «لم يطابق» والثاني «طابق»');
    await expect(example).toContainText('إصدار المحاولة الثانية «غير مؤكّد»');
    await expect(example).toContainText('اختلاف الجواب ما بيثبت إنه تغيّر');
    await expect(example).toContainText('إعادة الفحص ما انعملت هون');
    await example.getByRole('link', { name: 'ارجع للقالب وسجّل دليل الإصدار' }).press('Enter');
    const blank = page.locator('#model-trial-blank-text');
    await expect(blank).toBeFocused();
    await expect(blank).toContainText('الإصدار الذي خدمها ودليله أو غير مؤكّد');
    await expect(blank).not.toContainText(/TRY-1|TRY-2|MODEL-A/);
    const { readFile } = await import('node:fs/promises');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: /تنزيل قالب المقارنة/ }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('model-comparison.md');
    expect(await readFile(await download.path(), 'utf8')).toBe(await blank.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`model comparison example shortcuts open the right case and return to its exact link (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/models');
      const root = page.locator('#model-trial-template');
      await root.press('Enter');
      const downloads: string[] = [];
      page.on('download', download => downloads.push(download.suggestedFilename()));
      const skip = page.getByRole('link', { name: 'تخطّ الأمثلة واقرأ القالب الفارغ', exact: true });
      expect((await skip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await skip.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-blank-text');
      const blank = page.getByLabel('نص قالب مقارنة الموديلات', { exact: true });
      await expect(blank).toBeFocused();
      await expect(blank).toBeInViewport();
      await expect(blank).toContainText('نتيجة التجربة: لم يُختبر');
      const returnBefore = page.getByRole('link', { name: 'ارجع قبل أمثلة المقارنة', exact: true });
      expect((await returnBefore.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await returnBefore.press('Enter');
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();

      const nav = page.getByRole('navigation', { name: 'اختصارات لأمثلة المقارنة', exact: true });
      const links = nav.getByRole('link');
      const targets = ['model-trial-extracted-text', 'model-trial-repeated-runs', 'model-trial-hidden-names', 'model-trial-settings', 'model-trial-two-changes', 'model-trial-unconfirmed-version', 'model-trial-conflicting-sources', 'model-trial-accepted-cost', 'model-trial-reply-timing', 'model-trial-required-check', 'model-trial-simpler-rule'];
      await expect(links).toHaveCount(targets.length);
      for (const [position, id] of targets.entries()) {
        const link = links.nth(position);
        await expect(link).toHaveAttribute('href', '#' + id);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/models#' + id);
        const summary = page.locator('summary#' + id);
        await expect(summary).toBeFocused();
        const details = summary.locator('..');
        if (!javaScriptEnabled && (await details.getAttribute('open')) === null) await summary.press('Enter');
        const back = details.getByRole('link', { name: 'ارجع لنفس المثال في الفهرس', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(details).toHaveAttribute('open', '');
        if (position + 1 < targets.length) {
          await page.keyboard.press('Tab');
          await expect(links.nth(position + 1)).toBeFocused();
        }
      }
      expect(downloads).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('visible reply start and usable completion are distinct in the model worksheet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    await page.locator('summary#model-trial-template').press('Enter');
    const index = page.getByRole('navigation', { name: 'اختصارات لأمثلة المقارنة', exact: true });
    const entry = index.getByRole('link', { name: 'أول نص أو جواب كامل: أيهما أسرع؟', exact: true });
    await entry.press('Enter');
    const summary = page.locator('summary#model-trial-reply-timing');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd')).toHaveText([
      'أول نص بعد ثانية واحدة؛ الجواب الكامل بعد ٩ ثوانٍ.',
      'أول نص بعد ٣ ثوانٍ؛ الجواب الكامل بعد ٥ ثوانٍ.',
    ]);
    await expect(example).toContainText('«لم يكتمل»، مش اكتمالًا بزمن صفر');
    const origin = example.getByRole('region', { name: 'الجواب ظهر فورًا. هل تولّد من جديد؟' });
    await expect(origin).toContainText('جوابًا محفوظًا من تجربة سابقة خلال نصف ثانية');
    await expect(origin).toContainText('ولّد جوابًا جديدًا خلال خمس ثوانٍ');
    await expect(origin).toContainText('ما تقارن جوابًا محفوظًا بتوليد جديد');
    await expect(origin).toContainText('المصدر غير مؤكّد');
    await example.getByRole('link', { name: 'ارجع لنفس المثال في الفهرس', exact: true }).press('Enter');
    await expect(entry).toBeFocused();
    const source = page.locator('#model-trial-blank-text');
    await expect(source).toContainText('الزمن حتى أول نص ظاهر والزمن حتى اكتمال الجواب');
    await expect(source).not.toContainText('أول نص بعد ثانية واحدة');
    await expect(source).toContainText('جواب محفوظ سابقًا / توليد جديد / غير مؤكّد');
    await expect(source).not.toContainText('خلال نصف ثانية');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: /تنزيل قالب المقارنة/ }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('model-comparison.md');
    expect(readFileSync(await download.path(), 'utf8')).toBe(await source.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('reviewer disagreement stays unresolved when a model criterion was ambiguous', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    await page.locator('#model-trial-template').press('Enter');
    const shortcut = page.getByRole('link', { name: 'كيف أحكم بدون معرفة اسم الموديل؟', exact: true });
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await shortcut.press('Enter');
    const summary = page.locator('#model-trial-hidden-names');
    await expect(summary).toBeFocused();
    if ((await summary.locator('..').getAttribute('open')) === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'نفس الجواب، بس المراجعين اختلفوا. شو نسجّل؟', exact: true });
    await expect(example.locator('bdi')).toHaveText('R-12');
    await expect(example.getByRole('definition')).toHaveText([
      'طابق: الجواب ما اخترع مدة.',
      'لم يطابق: الجواب ما ذكر صراحةً إن المدة غير محدّدة.',
    ]);
    await expect(example).toContainText('الحكم معلّق');
    await expect(example).toContainText('خَلّي الجولة الأولى بسجلّها الأصلي');
    await expect(example).toContainText('ما شغّلنا موديلات ولا أعدنا الفحص');
    const blank = page.locator('#model-trial-blank-text');
    await expect(blank).not.toContainText('R-12');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the model worksheet keeps pending judgments out of scored attempts (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/models');
      await page.locator('#model-trial-template').press('Enter');
      const text = page.locator('#model-trial-blank-text');
      await expect(text).toContainText('معرّف الرد، المعيار وقت الفحص، حكم كل مراجع وسببه، ما بقي معلّقًا');
      await expect(text).toContainText('القابلة للمقارنة التي حُسم حكمها');
      await expect(text).toContainText('اترك النسبة غير محسوبة');
      await expect(text).not.toContainText('R-12');
      const exampleLink = page.getByRole('link', { name: 'راجع مثال اختلاف الحكم بين المراجعين', exact: true });
      expect((await exampleLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await exampleLink.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-reviewer-disagreement');
      const example = page.getByRole('region', { name: 'نفس الجواب، بس المراجعين اختلفوا. شو نسجّل؟', exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      await example.getByRole('link', { name: 'ارجع للقالب وسجّل سبب اختلاف الحكم', exact: true }).press('Enter');
      await expect(text).toBeFocused();
      expect(downloads).toBe(0);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('link', { name: /تنزيل قالب المقارنة/ }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('model-comparison.md');
      expect(readFileSync(await download.path(), 'utf8')).toBe(await text.textContent());
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('model comparison applies required checks before preferences and downloads a blank rubric', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models');
    await page.locator('#model-trial-template').press('Enter');
    const nav = page.getByRole('navigation', { name: 'اختصارات لأمثلة المقارنة' });
    await nav.getByRole('link', { name: 'شرط لازم أو تفضيل في الجواب؟' }).press('Enter');
    const summary = page.locator('#model-trial-required-check');
    await expect(summary).toBeFocused();
    const answer = summary.locator('..');
    if (await answer.getAttribute('open') === null) await summary.press('Enter');
    await expect(answer).toContainText('الجواب غير مقبول لهذه المهمة');
    await expect(answer).toContainText('سجّل إن الجدول المفضّل غاب');
    await expect(answer).toContainText('جرّب الخيارين من جديد');
    await answer.getByRole('link', { name: 'ارجع للقالب واكتب شروط القبول والتفضيلات' }).press('Enter');
    const blank = page.getByLabel('نص قالب مقارنة الموديلات', { exact: true });
    await expect(blank).toBeFocused();
    await expect(blank).toContainText('الشروط الإلزامية والتفضيلات: [');
    await expect(blank).not.toContainText(/LOAN-41|LOAN-42/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: /تنزيل قالب المقارنة/ }).press('Enter'),
    ]);
    const { readFile } = await import('node:fs/promises');
    expect(download.suggestedFilename()).toBe('model-comparison.md');
    expect(await readFile(await download.path(), 'utf8')).toBe(await blank.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test('equal totals do not hide a predeclared critical case (scripts '+javaScriptEnabled+')', async ({ browser, baseURL }) => {
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800},acceptDownloads:true});
    try {
      const page=await context.newPage();
      await page.goto('/models#model-trial-template');
      const summary=page.locator('#model-trial-template');
      if(javaScriptEnabled) await expect(summary.locator('..')).toHaveAttribute('open','');
      else if(await summary.locator('..').getAttribute('open')===null) await summary.press('Enter');
      const jump=page.getByRole('link',{name:'راجع مثال تعادل النسبة والحالة الحرجة',exact:true});
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-critical-cases');
      const example=page.getByRole('region',{name:'نفس النسبة، بس مين طابق الحالة الحرجة؟'});
      await expect(example.getByRole('heading')).toBeFocused();
      const cases=example.getByRole('list',{name:'الحالات الثلاث المشتركة ونتيجة كل خيار'}).getByRole('listitem');
      await expect(cases).toHaveCount(3);
      await expect(cases.nth(0)).toContainText('أ: طابق · ب: طابق');
      await expect(cases.nth(1)).toContainText('CASE-2');
      await expect(cases.nth(1)).toContainText('أ: لم يطابق · ب: طابق');
      await expect(cases.nth(2)).toContainText('أ: طابق · ب: لم يطابق');
      await expect(example).toContainText('كلا الخيارين ٢ من ٣ في نفس المجموعة');
      await expect(example).toContainText('أ لا يجتاز شرط الحالة الحرجة');
      await expect(example).toContainText('ما زال عنده فشل في الحالة الثالثة');
      await expect(example).toContainText('اترك قرار المتابعة معلّقًا');
      await expect(example).toContainText('لا يعني ذلك اعتماد الميزة');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const back=example.getByRole('link',{name:'ارجع للقالب وحدّد الحالات الحرجة قبل الجولة'});
      await back.press('Enter');
      const blank=page.getByLabel('نص قالب مقارنة الموديلات',{exact:true});
      await expect(blank).toBeFocused();
      await expect(blank).toContainText('الحالات الحرجة قبل الجولة وقاعدة القرار: [');
      await expect(blank).toContainText('نتيجة كل حالة حرجة للخيارين: [');
      await expect(blank).not.toContainText(/CASE-[123]|٢ من ٣/);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await page.getByRole('button',{name:'نسخ المسودة',exact:true}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(await blank.textContent());
      }
      await context.setOffline(true);
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:/تنزيل قالب المقارنة/}).press('Enter')]);
      expect(file.suggestedFilename()).toBe('model-comparison.md');
      expect(readFileSync(await file.path(),'utf8')).toBe(await blank.textContent());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('the blank model comparison download shows its filename before downloading', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/models#model-trial-template');
    const summary = page.locator('#model-trial-template');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const hint = page.locator('#model-trial-download-help');
    await expect(hint.locator('bdi[dir="ltr"] code')).toHaveText('model-comparison.md');
    const downloadLink = page.getByRole('link', { name: /تنزيل قالب المقارنة/ });
    await expect(downloadLink).toHaveAccessibleDescription(/model-comparison\.md.*القالب الفارغ.*ما فيه نتائج تجارب أو بيانات محفوظة/);
    expect((await downloadLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    expect(download.suggestedFilename()).toBe('model-comparison.md');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


for(const javaScriptEnabled of [true,false]){
  test(`the shared fictional FAQ input is identical on models and lecture without provider access (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,acceptDownloads:true,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/models#model-trial-template');
      const summary=page.locator('#model-trial-template');
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      else await expect(summary.locator('..')).toHaveAttribute('open','');
      const aside=page.getByRole('complementary',{name:'مدخل تدريبي موحّد للمقارنة'});
      const download=aside.getByRole('link',{name:/نزّل مدخل الأسئلة الأربعة/});
      const review=aside.getByRole('link',{name:'راجع الأسئلة ومعيارها والقاعدة البسيطة'});
      expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await context.setOffline(true);
      const fromModels=page.waitForEvent('download');
      await download.press('Enter');
      const first=await fromModels;
      expect(first.suggestedFilename()).toBe(FAQ_EVALUATION_INPUT_FILENAME);
      expect(readFileSync((await first.path())!)).toEqual(Buffer.from(FAQ_EVALUATION_INPUT,'utf8'));
      await expect(aside).toContainText('المقارنة على نموذج لم تُنفّذ');
      await context.setOffline(false);
      await review.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#draft-case-faq-baseline');
      const caseSummary=page.locator('#draft-case-faq-baseline');
      if(!javaScriptEnabled&&await caseSummary.locator('..').getAttribute('open')===null)await caseSummary.press('Enter');
      else await expect(caseSummary.locator('..')).toHaveAttribute('open','');
      const region=page.getByRole('region',{name:'جهّز نفس المصدر والأسئلة لمقارنة اختيارية'});
      await expect(region.getByLabel('المصدر والأسئلة الأربعة للنسخ')).toHaveText(FAQ_EVALUATION_INPUT);
      const lectureDownload=region.getByRole('link',{name:/نزّل مدخل الأسئلة الأربعة/});
      expect((await lectureDownload.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await context.setOffline(true);
      const fromLecture=page.waitForEvent('download');
      await lectureDownload.press('Enter');
      const second=await fromLecture;
      expect(second.suggestedFilename()).toBe(FAQ_EVALUATION_INPUT_FILENAME);
      expect(readFileSync((await second.path())!)).toEqual(readFileSync((await first.path())!));
      await expect(region).toContainText('النص الواصل غير مؤكّد');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await context.setOffline(false);
      await region.getByRole('link',{name:'راجع طريقة المقارنة في دليل الموديلات'}).press('Enter');
      await expect(page).toHaveURL('/models#model-trial-template');
      const returned=page.locator('#model-trial-template');
      if(!javaScriptEnabled&&await returned.locator('..').getAttribute('open')===null)await returned.press('Enter');
      else await expect(returned.locator('..')).toHaveAttribute('open','');
      await expect(page.getByRole('complementary',{name:'مدخل تدريبي موحّد للمقارنة'})).toBeVisible();
    }finally{await context.close();}
  });
}


for(const javaScriptEnabled of [true,false]){
  test('new model example shortcuts reveal the exact case on a fresh deep entry at enlarged mobile text, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:480}});
    try{
      const examples=[
        ['model-trial-repeated-runs','سجّل ٢ من ٣ لكل خيار'],
        ['model-trial-settings','هو نفسه أصلًا'],
        ['model-trial-two-changes','تغيّر عاملان'],
        ['model-trial-conflicting-sources','المدة المعتمدة غير محسومة'],
        ['model-trial-simpler-rule','ولا واحد من الخيارين شغّلناه'],
      ];
      const downloads:string[]=[];
      for(const [id,evidence] of examples){
        const page=await context.newPage();
        page.on('download',file=>downloads.push(file.suggestedFilename()));
        await page.goto('/models#'+id);
        await page.evaluate(()=>document.documentElement.style.fontSize='32px');
        const summary=page.locator('summary#'+id);
        await expect(summary).toBeFocused();
        const details=summary.locator('..');
        if(!javaScriptEnabled&&!await details.evaluate(node=>(node as HTMLDetailsElement).open))await summary.press('Enter');
        await expect(details).toHaveAttribute('open','');
        await expect(details).toContainText(evidence);
        const back=details.getByRole('link',{name:'ارجع لنفس المثال في الفهرس',exact:true});
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        const link=page.locator('#model-example-link-'+id);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect.poll(()=>link.evaluate(node=>{
          const r=node.getBoundingClientRect();
          const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return node.contains(hit);
        })).toBe(true);
        await expect(page).toHaveURL('/models#model-example-link-'+id);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.close();
      }
      expect(downloads).toEqual([]);
    }finally{await context.close();}
  });
}
