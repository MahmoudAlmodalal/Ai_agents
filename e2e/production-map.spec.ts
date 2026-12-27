import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';

const steps = [
  ['اربط واختبر', 14, 'integration-review.md'],
  ['أضف قيمة', 16, 'ai-evaluation.md'],
  ['انشر وشغّل', 17, 'local-deployment.md'],
  ['اعرض ما أنجزت', 20, 'case-study.md'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  test(`production map links to its four lesson cards on a phone (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 360, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production');
      const map = page.getByRole('navigation', { name: 'خريطة الرحلة' });
      await expect(map.getByRole('link')).toHaveCount(4);
      for (const [title, number, artifact] of steps) {
        const link = map.getByRole('link', { name: new RegExp(title) });
        const fragment = `#production-lecture-${number}`;
        await expect(link).toHaveAttribute('href', fragment);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(`/learn/production${fragment}`);
        const card = page.locator(fragment);
        await expect(card).toBeFocused();
        await expect(card).toBeInViewport();
        await expect.poll(() => card.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
        )).toBe(true);
        await expect(card.locator('code')).toHaveText(artifact);
        const back = card.locator('..').getByRole('link', { name: 'ارجع لنفس المرحلة بخريطة الرحلة' });
        await expect(back).toHaveAccessibleDescription(await link.innerText());
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(`/learn/production#production-map-step-${number}`);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
      await page.locator('#production-lecture-20').press('Enter');
      await expect(page).toHaveURL('/learn/production/20');
      await expect(page.getByRole('heading', { name: /مخرج المحاضرة/ })).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the seven-lecture index is a keyboard destination (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 740 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production');
      const browse = page.getByRole('link', { name: 'تصفّح المحاضرات السبع', exact: true });
      expect((await browse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await browse.press('Enter');
      await expect(page).toHaveURL('/learn/production#lectures');
      const index = page.getByRole('region', { name: 'سبع خطوات لتسليم منتج', exact: true });
      await expect(index).toBeFocused();
      const heading = index.getByRole('heading', { name: 'سبع خطوات لتسليم منتج', exact: true });
      await expect(heading).toBeInViewport();
      await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top -
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
      const returnToTopics = index.getByRole('link', { name: 'قصدي رقم موضوع أساسي: افتح فهرس المواضيع' });
      await expect(index.getByRole('link')).toHaveCount(1 + 4 * PRODUCTION_WORKSHEETS.length + steps.length);
      await page.keyboard.press('Tab');
      await expect(returnToTopics).toBeFocused();
      await page.keyboard.press('Tab');
      const first = index.locator('ol').getByRole('link').first();
      await expect(first).toBeFocused();
      await expect(first).toHaveAttribute('href', '/learn/production/14');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await first.press('Enter');
      await expect(page).toHaveURL('/learn/production/14');
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`each lecture card supports a keyboard round trip through its practice steps (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 740 } });
    try {
      const page = await context.newPage();
      for (let lecture = 14; lecture <= 20; lecture++) {
        const indexPath = `/learn/production#production-lecture-${lecture}`;
        await page.goto(indexPath);
        const card = page.locator(`#production-lecture-${lecture}`);
        await expect(card).toBeFocused();
        await expect(card).toHaveAttribute('href', `/learn/production/${lecture}`);
        const practice = card.locator('..').getByRole('link', { name: `طبّق المحاضرة ${lecture}`, exact: true });
        expect((await practice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await page.keyboard.press('Tab');
        await expect(practice).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lecture}#lab-title`);
        const lab = page.getByRole('region', { name: 'طبّق على مشروعك', exact: true });
        const heading = lab.getByRole('heading');
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect(lab.getByRole('list')).toBeVisible();
        await expect.poll(() => heading.evaluate(node => node.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

        const worksheet = lab.getByRole('link', { name: /^افتح قالب التطبيق:/ });
        const back = lab.getByRole('link', { name: `ارجع للخريطة عند محاضرة ${lecture}`, exact: true });
        await expect(back).toHaveAttribute('href', indexPath);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const review = lab.getByRole('link', { name: 'راجع شروط التسليم', exact: true });
        const gate = page.getByRole('region', { name: 'قبل أن تسلّم', exact: true });
        const returnToSteps = gate.getByRole('link', { name: 'ارجع لخطوات التطبيق', exact: true });
        await expect(lab).toContainText('فتح شروط التسليم ما بيسجّل إنك أنجزتها');
        for (const link of [review, returnToSteps]) {
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await expect(link).not.toHaveAttribute('download');
        }
        await page.keyboard.press('Tab');
        await expect(lab.getByRole('link', { name: 'راجع مثالًا قبل التطبيق' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(worksheet).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(review).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lecture}#gate-title`);
        await expect(gate.getByRole('heading')).toBeFocused();
        await expect(gate.getByRole('heading')).toBeInViewport();
        await page.keyboard.press('Tab');
        await expect(gate.getByRole('link', { name: /^وثّق اللي تحقّقت منه في:/ })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(returnToSteps).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lecture}#lab-title`);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await page.keyboard.press('Tab');
        await expect(lab.getByRole('link', { name: 'راجع مثالًا قبل التطبيق' })).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(worksheet).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(review).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(back).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(indexPath);
        await expect(card).toBeFocused();
        await expect(card).toBeInViewport();
        await page.keyboard.press('Tab');
        await expect(practice).toBeFocused();
      }
    } finally {
      await context.close();
    }
  });
}

test('each production card opens its exact blank worksheet without starting a download', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    for (const { lesson, artifact, id } of PRODUCTION_WORKSHEETS) {
      await page.goto(`/learn/production#production-lecture-${lesson}`);
      const card = page.locator(`#production-lecture-${lesson}`);
      await expect(card).toBeFocused();
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await expect(card.locator('..').getByRole('link', { name: `أمثلة المحاضرة ${lesson}`, exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      const link = card.locator('..').getByRole('link', { name: `قالب المحاضرة: ${artifact}`, exact: true });
      await expect(link).toBeFocused();
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(`/learn/production/${lesson}#${id}`);
      const summary = page.locator(`#${id}`);
      await expect(summary).toBeFocused();
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      await expect(summary.locator('..').getByRole('link', { name: `تنزيل القالب: ${artifact}`, exact: true })).toBeVisible();
      const back = summary.locator('..').getByRole('link', { name: `ارجع لبطاقة المحاضرة ${lesson} في الخريطة`, exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(`/learn/production#production-lecture-${lesson}`);
      await expect(card).toBeFocused();
    }
    expect(downloads).toBe(0);
  } finally {
    await context.close();
  }
});

test('a plan-only learner goes directly to the document check without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production');
    const start = page.getByRole('link', { name: 'عندي مواصفة وخطة بدون كود' });
    expect((await start.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(start).toHaveAccessibleDescription(/فحص التطبيق بظلّ «لم يُنفّذ»/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await start.press('Enter');
    await expect(page).toHaveURL('/learn/production/14#lesson-entry');
    await expect(page.locator('#lesson-entry')).toBeFocused();
    await expect(page.getByRole('region', { name: 'من وين أبدأ؟' })).toContainText('فحص الربط يظل «لم يُنفّذ»');
  } finally {
    await context.close();
  }
});

test('each production card gives a short distinct accessible name and the deliverable separately', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#lectures');
    for (const { lesson, artifact } of PRODUCTION_WORKSHEETS) {
      const card = page.locator(`#production-lecture-${lesson}`);
      const title = (await card.getByRole('heading', { level: 3 }).innerText()).trim();
      await expect(card).toHaveAccessibleName(`افتح المحاضرة ${lesson} ${title}`);
      await expect(card).toHaveAccessibleDescription(`شو رح تسلّم؟ ${artifact}`);
      await expect(card).toHaveAttribute('href', `/learn/production/${lesson}`);
    }
    const last = page.locator('#production-lecture-20');
    await last.press('Enter');
    await expect(page).toHaveURL('/learn/production/20');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
