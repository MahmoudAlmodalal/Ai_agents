import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`dashboard status is reachable without treating unread records as zero (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      if (javaScriptEnabled) await page.addInitScript(() => {
        localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp']));
        const original = Storage.prototype.getItem;
        Storage.prototype.getItem = function (key) {
          if (key === 'ai-agents-quiz-attempts-v1') throw new DOMException('Test read failure', 'SecurityError');
          return original.call(this, key);
        };
      });
      await page.goto('/dashboard');
      if (javaScriptEnabled) await expect(page.getByTestId('metric-quizzes')).toContainText('العدد غير مؤكد');
      const link = page.getByRole('link', { name: 'افتح حالة السجلات المحلية', exact: true });
      await expect(link).toBeVisible();
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/dashboard#section-storage-status');
      const status = page.getByRole('region', { name: 'حالة السجلات المحلية', exact: true });
      await expect(status).toBeFocused();
      await expect(status.getByRole('heading')).toBeInViewport();
      const quizzes = status.getByRole('listitem').filter({ hasText: 'نتائج الاختبارات' });
      const bookmarks = status.getByRole('listitem').filter({ hasText: 'المفضلة' });
      if (javaScriptEnabled) {
        await expect(quizzes).toContainText('تعذرت القراءة');
        await expect(bookmarks).toContainText('متاح على هذا الجهاز');
        expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
      } else {
        await expect(quizzes).toContainText('قراءة السجل تحتاج JavaScript');
        await expect(bookmarks).toContainText('قراءة السجل تحتاج JavaScript');
      }
      await expect(page.getByTestId('metric-quizzes')).toContainText('—');
      await status.getByRole('link', { name: 'ارجع لملخص الأنشطة' }).press('Enter');
      await expect(page).toHaveURL('/dashboard#dashboard-activity-summary');
      await expect(page.getByRole('navigation', { name: 'ملخص محلي للأنشطة المسجلة' })).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a bookmark leads to the separate saved-copy list without creating a copy', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/dashboard');
  await page.evaluate(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp'])));
  await page.reload();
  const favorites = page.getByTestId('section-bookmarks');
  await expect(favorites.locator('a[href="/learn/project-idea-mvp"]')).toBeVisible();
  await expect(favorites).toContainText('المفضلة بتعرض روابط، مش نسخ');
  const saved = favorites.getByRole('link', { name: 'افتح قائمة الدروس المحفوظة بدون إنترنت', exact: true });
  expect((await saved.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await saved.press('Enter');
  await expect(page).toHaveURL('/saved');
  await expect(page.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["project-idea-mvp"]');
});

for (const javaScriptEnabled of [true, false]) {
  test(`dashboard detail links return focus to their exact metric card (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const record = '["project-idea-mvp"]';
      if (javaScriptEnabled) await page.addInitScript(value => {
        localStorage.setItem('engineering_guide_bookmarks', value);
      }, record);
      await page.goto('/dashboard');
      const summary = page.getByRole('navigation', { name: 'ملخص محلي للأنشطة المسجلة' });
      const returns = page.getByRole('link', { name: 'ارجع لنفس بطاقة الملخص', exact: true });
      await expect(returns).toHaveCount(0);
      for (const name of ['recent-views', 'bookmarks', 'quizzes', 'assessments', 'checklists']) {
        const card = summary.getByTestId(`metric-${name}`).getByRole('link');
        if (javaScriptEnabled) await expect(card).toContainText('محلي فقط');
        else await expect(card).toContainText('بحاجة إلى JavaScript');
        await card.press('Enter');
        await expect(page).toHaveURL(`/dashboard#section-${name}`);
        const section = page.getByTestId(`section-${name}`);
        await expect(section).toBeFocused();
        await expect(returns).toHaveCount(1);
        await page.keyboard.press('Tab');
        await expect(returns).toBeFocused();
        expect((await returns.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(`/dashboard#dashboard-metric-${name}`);
        await expect(card).toBeFocused();
        await expect(card).toBeInViewport();
        await expect(returns).toHaveCount(0);
        await expect.poll(() => card.evaluate(el => {
          const top = el.getBoundingClientRect().top;
          const headerBottom = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
          return top >= headerBottom && top < window.innerHeight;
        })).toBe(true);
      }
      if (javaScriptEnabled) expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe(record);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`local storage status links to the two distinct export choices (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads++; });
      await page.goto('/dashboard#section-storage-status');
      const nav = page.getByRole('navigation', { name: 'خيارات تنزيل المواد والسجلات' });
      const personal = [
        'افتح خيار الحزمة مع سجلاتي', 'نسخة لسجلاتك الخاصة', 'dashboard-personal-archive',
        'تنزيل الحزمة مع سجلاتي', /تخصيصات البرومبت اللي أمكن قراءتها.*قد يكون فيها تفاصيل مشروعك/,
      ] as const;
      const materials = [
        'افتح خيار مواد المسار للمشاركة', 'مواد للمشاركة', 'course-materials-download',
        'تنزيل مواد المسار فقط', /بدون سجلاتك أو تخصيصاتك/,
      ] as const;
      for (const [linkText, heading, hash, button, description] of [materials, personal]) {
        const link = nav.getByRole('link', { name: linkText, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/dashboard#${hash}`);
        const destination = page.getByRole('heading', { name: heading, exact: true });
        await expect(destination).toBeFocused();
        await expect(destination).toBeInViewport();
        const download = destination.locator('..').getByRole('button', { name: button, exact: true });
        await expect(download).toHaveAccessibleDescription(description);
        if (!javaScriptEnabled) await expect(download).toBeDisabled();
        await page.goBack();
        await expect(page).toHaveURL('/dashboard#section-storage-status');
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`self-assessment points to project evidence without exporting learner records (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', file => downloads.push(file.suggestedFilename()));
      await page.goto('/dashboard#section-assessments');
      const section = page.getByTestId('section-assessments');
      const summary = section.getByText('شو أشارك بدل حكم التقييم الذاتي؟', { exact: true });
      await summary.press('Enter');
      const example = summary.locator('..');
      await expect(example).toContainText('اربط نتيجة تجربة حفظ واحدة برقم النسخة');
      await expect(example).toContainText('إذا ما جرّبت الحفظ، سجّل «لم يُنفّذ»');
      const link = example.getByRole('link', { name: 'افتح قالب أدلة مشروعك الفارغ' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
      const draft = page.locator('#portfolio-sheet-source');
      await expect(draft).toBeFocused();
      const worksheet = draft.locator('..');
      // The hydrated fragment handler may open the disclosure after native focus.
      // Pressing Enter while waiting for that handler can close the newly open panel.
      if (!javaScriptEnabled && await worksheet.getAttribute('open') === null) await draft.press('Enter');
      await expect(worksheet).toHaveAttribute('open', '');
      const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      expect(await source.inputValue()).toContain('لم يُشغّل');
      expect(await source.inputValue()).not.toContain('قيّمت زر الحفظ');
      expect(downloads).toEqual([]);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`dashboard project evidence paths do not export or prefill local activity (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      const privateMarker = 'private-recent-learning-marker-only';
      page.on('download', file => downloads.push(file.suggestedFilename()));
      await page.addInitScript(marker => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify([marker])), privateMarker);
      for (const [label, description, href, fieldText] of [
        ['افتح قالب توثيق اختبار واحد', 'لم يُنفّذ', '/learn/production/15#qa-evidence-worksheet', 'النتيجة التي شاهدتها: [املأ بعد التشغيل فقط]'],
        ['افتح فهرس أدلة مشروعك', 'الفهرس ما بينشئ نتائج', '/learn/production#portfolio-sheet-source', 'لم يُشغّل'],
      ]) {
        await page.goto('/dashboard');
        const paths = page.getByRole('navigation', { name: 'بدك توثّق شغل مشروعك؟' });
        await expect(paths).toContainText('من غير ما ينقلوا سجلات المتصفح أو يبدؤوا تنزيلًا');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        const link = paths.getByRole('link', { name: label, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).toHaveAccessibleDescription(new RegExp(description));
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const target = page.locator(href.slice(href.indexOf('#')));
        await expect(target).toBeInViewport();
        const card = target.locator('..');
        if (!javaScriptEnabled && await card.getAttribute('open') === null) await target.press('Enter');
        const source = card.getByRole('textbox', { name: 'قالب Markdown' });
        await expect(source).toBeVisible();
        const contents = await source.inputValue();
        expect(contents).toContain(fieldText);
        expect(contents).not.toContain(privateMarker);
        expect(downloads).toEqual([]);
        expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe(JSON.stringify([privateMarker]));
      }
      await page.goto('/dashboard');
      const paths = page.getByRole('navigation', { name: 'بدك توثّق شغل مشروعك؟' });
      const directory = paths.getByRole('link', { name: 'اختَر قالب تشغيل أو نشر أو عرض' });
      await expect(directory).toHaveAccessibleDescription(/اختَر الملف حسب الإجراء/);
      expect((await directory.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await directory.press('Enter');
      await expect(page).toHaveURL('/templates#production-worksheets');
      const list = page.locator('#production-worksheets');
      await expect(list).toBeFocused();
      const run = list.getByRole('link', { name: /تجربة التشغيل من نسخة نظيفة.*local-deployment.md/ });
      await run.press('Enter');
      await expect(page).toHaveURL('/learn/production/17#clean-start-worksheet');
      const summary = page.locator('#clean-start-worksheet');
      const draft = summary.locator('..');
      if (!javaScriptEnabled && await draft.getAttribute('open') === null) await summary.press('Enter');
      const source = draft.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      await expect(source).not.toHaveValue(new RegExp(privateMarker));
      expect(downloads).toEqual([]);
      expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe(JSON.stringify([privateMarker]));
    } finally {
      await context.close();
    }
  });
}

test('an unread visit history stays unknown and is not labeled as unlinked', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const key = 'engineering_guide_recently_viewed';
    localStorage.setItem(key, JSON.stringify(['synthetic-unlinked-visit']));
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = function (name) {
      if (name === key) throw new DOMException('Test read failure', 'SecurityError');
      return original.call(this, name);
    };
  });
  await page.goto('/dashboard');
  const metric = page.getByTestId('metric-recent-views');
  await expect(metric).toContainText('العدد غير مؤكد');
  await expect(metric.locator('strong')).toHaveText('—');
  await expect(metric).not.toContainText('سجلات زيارة خارج العدد');
  await expect(page.getByRole('link', { name: 'افتح سجل الزيارات الأخيرة', exact: true })).toHaveCount(0);
  await expect(page.getByTestId('section-recent-views')).toContainText('لا يمكن تأكيد عدم وجود سجل');
});

test('a favorite opens its own save tools without downloading a lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const key = 'engineering_guide_bookmarks';
  const value = '["project-idea-mvp","discovery-grill-me","legacy-unlinked-fixture"]';
  await page.goto('/dashboard');
  await page.evaluate(([key, value]) => localStorage.setItem(key, value), [key, value]);
  await page.reload();
  const section = page.getByTestId('section-bookmarks');
  const actions = section.getByRole('link', { name: /^افتح أدوات حفظ الدرس رقم/ });
  await expect(actions).toHaveCount(2);
  const first = actions.nth(0);
  const second = actions.nth(1);
  await expect(first).toHaveAttribute('href', '/learn/project-idea-mvp#reader-save-tools');
  await expect(second).toHaveAttribute('href', '/learn/discovery-grill-me#reader-save-tools');
  await expect(second).toHaveAccessibleDescription(/Grill Me.*فتح أدوات الحفظ ما بينزّل الدرس لحاله/);
  expect((await second.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await second.press('Enter');
  await expect(page).toHaveURL('/learn/discovery-grill-me#reader-save-tools');
  const tools = page.getByRole('group', { name: 'قسم حفظ نسخة الدرس', exact: true });
  await expect(tools).toBeFocused();
  await expect(tools).toBeInViewport();
  await expect(tools.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeVisible();
  await expect(tools.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toHaveCount(0);
  await page.goto('/saved');
  await expect(page.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(value);
});
