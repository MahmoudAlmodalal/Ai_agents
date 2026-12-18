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
        await page.keyboard.press('Tab');
        await expect(contents.getByRole('link').first()).toBeFocused();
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
