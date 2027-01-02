import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const choices = [
  { name: 'دليل اختيار المخططات', href: '/diagrams', heading: 'دليل اختيار المخططات الثمانية' },
  { name: 'مختبر المخططات التفاعلي', href: '/learn/diagram-lab', heading: 'مختبر المخططات الثمانية' },
] as const;

for (const width of [1366, 320]) {
  test(`diagram choice and practice are separate in the ${width}px keyboard menu`, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    for (const choice of choices) {
      await page.goto('/');
      const mobile = width === 320;
      const opener = page.getByRole('button', { name: mobile ? 'فتح قائمة التنقل الرئيسية' : 'عرض المزيد من أقسام Ai_agents', exact: true });
      await expect(opener).toBeEnabled();
      await opener.press('Enter');
      await expect(opener).toHaveAttribute('aria-expanded', 'true');
      const nav = mobile ? page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' }) : page.locator('#desktop-more-navigation');
      const link = nav.getByRole('link', { name: new RegExp(`^${choice.name}`) });
      await expect(link).toHaveAttribute('href', choice.href);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(choice.href);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(choice.heading);
    }
  });
}

test('diagram paths on the homepage match the action labels and fit a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  for (const [index, label] of ['افتح دليل اختيار المخططات', 'جرّب مختبر المخططات التفاعلي'].entries()) {
    await page.goto('/');
    const choice = choices[index];
    const link = page.getByRole('main').getByRole('link', { name: label, exact: true });
    await expect(link).toHaveAttribute('href', choice.href);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL(choice.href);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(choice.heading);
  }
});

test('diagram destinations are distinct in the native navigation and footer with JavaScript off', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 820 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const choice of choices) {
      await page.goto('/');
      const footerLink = page.getByRole('contentinfo').getByRole('link', { name: choice.name, exact: true });
      await expect(footerLink).toHaveAttribute('href', choice.href);
      expect((await footerLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await footerLink.press('Enter');
      await expect(page).toHaveURL(choice.href);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(choice.heading);

      await page.goto('/');
      const disclosure = page.getByText('تصفّح الأقسام بدون JavaScript', { exact: true });
      await disclosure.press('Enter');
      await expect(disclosure).toBeFocused();
      const native = page.getByRole('navigation', { name: 'أقسام الموقع دون JavaScript' }).getByRole('link', { name: choice.name, exact: true });
      await expect(native).toHaveAttribute('href', choice.href);
      expect((await native.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await native.press('Enter');
      await expect(page).toHaveURL(choice.href);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(choice.heading);
      if (choice.href === '/learn/diagram-lab') await expect(page.getByText(/المقارنة الجانبية تحتاج JavaScript/)).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

test('role boundaries and the student journey link to different diagram inputs without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 820 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams');
    const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط' });
    const jump = index.getByRole('link', { name: 'مين بيعمل الإجراء؟ ولا كيف بيمشي؟' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    const heading = page.locator('#diagram-guide-role-or-flow');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    await expect(example).toContainText('المسؤول بهدف «راجع الطلب»');
    await expect(example).toContainText('يشوف إن الطلب وصل للمراجعة، مش إنه اتقبل');
    await expect(example).toContainText('مين بيلغي الطلب، سجّله سؤالًا مفتوحًا');
    await expect(example).toContainText('ولا تعتبر إخفاء زر دليل');
    const condition = example.getByText('الطالب نفسه عنده طلبان. هل دوره وحده بكفّي؟', { exact: true });
    expect((await condition.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await condition.press('Enter');
    await expect(condition).toBeFocused();
    const answer = condition.locator('..');
    await expect(answer).toHaveAttribute('open', '');
    await expect(answer).toContainText('وسجّل الملكية وحالة «بانتظار المراجعة» كشرطين');
    await expect(answer).toContainText('سبب عدم السماح للطلب الموافق عليه');
    await expect(answer).toContainText('ما بيثبت إن التطبيق نفّذه');
    for (const [id, label] of [
      ['use-case', 'افتح مدخلات مخطط حالات الاستخدام'],
      ['user-flow', 'افتح مدخلات مخطط تدفق المستخدم'],
    ]) {
      const link = example.getByRole('link', { name: label, exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const target = page.locator(`#diagram-guide-${id}`);
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      const card = target.locator('xpath=ancestor::article[1]');
      await card.getByRole('link', { name: /^مثال اختيار المخطط:/ }).press('Enter');
      await expect(heading).toBeFocused();
    }
    await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس المخططات' }).press('Enter');
    await expect(page.locator('#diagram-index-entry-diagram-guide-role-or-flow')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the domain and class questions reach different authored inputs without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 820 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams');
    const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط' });
    await index.getByRole('link', { name: 'مفاهيم الاستعارة ولا مسؤوليات الكود؟' }).press('Enter');
    const heading = page.locator('#diagram-guide-domain-or-class');
    await expect(heading).toBeFocused();
    const section = heading.locator('..');
    const question = section.getByText('أي مخطط يجاوب كل سؤال؟', { exact: true });
    const domain = section.getByRole('link', { name: 'افتح مدخلات نموذج المجال' });
    await expect(domain).toBeHidden();
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(section).toContainText('مش كل مفهوم لازم يصير كلاس لحاله');
    const representations = section.getByText('ثلاثة أشكال بالكود. هل صاروا ثلاثة مفاهيم؟', { exact: true });
    const outcome = representations.locator('..').getByText(/«طلب الاستعارة» لسه مفهوم واحد/);
    await expect(outcome).toBeHidden();
    expect((await representations.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await representations.press('Enter');
    await expect(representations).toBeFocused();
    await expect(outcome).toContainText('ما بيعني إن عندك ثلاثة طلبات أو ثلاثة جداول');
    await expect(representations.locator('..').getByText(/من دون حالة يقررها الطالب/)).toBeVisible();
    for (const [label, id] of [['افتح مدخلات نموذج المجال', 'diagram-guide-domain-model'], ['افتح مدخلات مخطط الكلاسات', 'diagram-guide-class']]) {
      const link = section.getByRole('link', { name: label });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/diagrams#' + id);
      await expect(page.locator('#' + id)).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the domain and class example opens its exact comparison or written fallback (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 820 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/diagrams#diagram-guide-domain-or-class');
      const example = page.locator('#diagram-guide-domain-or-class').locator('..');
      await example.getByText('أي مخطط يجاوب كل سؤال؟', { exact: true }).press('Enter');
      await example.getByRole('link', { name: 'قارن نموذج المجال والكلاسات في المختبر' }).press('Enter');
      await expect(page).toHaveURL('/learn/diagram-lab#compare-domain-class');
      if (javaScriptEnabled) {
        await expect(page.getByRole('group', { name: 'اختيار طريقة مقارنة المخططات' })).toBeFocused();
        const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
        const left = panel.getByRole('combobox', { name: 'المخطط الأول:' });
        const right = panel.getByRole('combobox', { name: 'المخطط الثاني:' });
        await expect(left).toHaveValue('domain-model');
        await expect(right).toHaveValue('class');
        await panel.getByRole('button', { name: 'بدّل ترتيب المخططين' }).press('Enter');
        await expect(left).toHaveValue('class');
        await expect(right).toHaveValue('domain-model');
        await expect(panel.getByRole('status').filter({ hasText: 'تحويل كل مفهوم إلى كلاس مستقل مش شرط' })).toBeVisible();
        await panel.getByRole('link', { name: 'افتح تمرين الفرق بين مفاهيم المجال ومسؤوليات الكود' }).press('Enter');
      } else {
        await expect(page.locator('#diagram-comparison-readiness')).toBeInViewport();
        await page.getByRole('link', { name: 'تمرين نموذج المجال والكلاسات في الدليل' }).press('Enter');
      }
      await expect(page).toHaveURL('/diagrams#diagram-guide-domain-or-class');
      await expect(example.getByRole('heading')).toBeInViewport();
      await expect(example.getByRole('heading')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`diagram choice separates message order from visible confirmation (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/diagrams');
      const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط' });
      const link = index.getByRole('link', { name: 'الصف ظهر قبل تأكيد الحفظ', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading = page.locator('#diagram-guide-unconfirmed-save');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const example = heading.locator('..');
      await expect(example).toContainText('وغياب ردّ التأكيد');
      await expect(example).toContainText('إجراء يستعلم عن نفس الطلب وإجراء يرسل واحدًا جديدًا');
      await expect(example).toContainText('غير مؤكّد');
      const sequence = example.getByRole('link', { name: 'راجع مدخلات مخطط التسلسل' });
      await expect(sequence).toHaveAttribute('href', '#diagram-guide-sequence');
      await expect(example.getByRole('link', { name: 'راجع مدخلات تدفق المستخدم' })).toHaveAttribute('href', '#diagram-guide-user-flow');
      await example.getByRole('link', { name: 'طبّق الفرق في مثال تأكيد الحفظ' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/14#save-preview-title');
      await expect(page.locator('#save-preview-title')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the pending save example round-trips through the matching comparison (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/diagrams#diagram-guide-unconfirmed-save');
      const launch = page.getByRole('link', { name: 'قارن تدفق المستخدم والتسلسل في المختبر' });
      expect((await launch.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await launch.press('Enter');
      await expect(page).toHaveURL('/learn/diagram-lab#compare-userflow-sequence');
      if (javaScriptEnabled) {
        await expect(page.getByRole('group', { name: 'اختيار طريقة مقارنة المخططات' })).toBeFocused();
        const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
        const first = panel.getByRole('combobox', { name: 'المخطط الأول:' });
        const second = panel.getByRole('combobox', { name: 'المخطط الثاني:' });
        await expect(first).toHaveValue('user-flow');
        await expect(second).toHaveValue('sequence');
        await panel.getByRole('button', { name: 'بدّل ترتيب المخططين' }).press('Enter');
        await expect(first).toHaveValue('sequence');
        await expect(second).toHaveValue('user-flow');
        await expect(panel.getByRole('status').filter({ hasText: 'ظهور صف مؤقّت قبل الردّ ما بيثبت إن الطلب انحفظ' })).toBeVisible();
        await panel.getByRole('link', { name: 'افتح تمرين الصف قبل تأكيد الحفظ' }).press('Enter');
      } else {
        await expect(page.locator('#diagram-comparison-readiness')).toBeInViewport();
        await page.getByRole('link', { name: 'تمرين تدفق المستخدم والتسلسل في الدليل' }).press('Enter');
      }
      await expect(page).toHaveURL('/diagrams#diagram-guide-unconfirmed-save');
      await expect(page.locator('#diagram-guide-unconfirmed-save')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a rendered diagram is not acceptance evidence (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/diagrams');
      const summary = page.locator('#diagram-guide-render-or-test');
      const example = summary.locator('..');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(example.locator('p').first()).toBeHidden();
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('p').first()).toBeVisible();
      await expect(example).toContainText('مش إن الفرع طابق القاعدة');
      await expect(example).toContainText('فحص التطبيق لم يُنفّذ');
      await page.keyboard.press('Tab');
      const verify = example.getByRole('link', { name: 'شوف كيف تفحص الرفض المتوقع' });
      await expect(verify).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-expected-rejection');
      await expect(page.locator('#qa-proof-expected-rejection')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('an unresolved diagram role leads to the actual blank decision log without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-role-or-flow');
    const example = page.getByRole('region', { name: 'طلب واحد: مين يقدر ينفّذه، وكيف بيمشي؟' });
    const link = example.getByRole('link', { name: 'سجّل الصلاحية المفتوحة قبل الرسم' });
    await expect(link).toHaveAccessibleDescription(/صاحب القرار والجزء المتأثّر من التدفق/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const draft = page.locator('#starter-decisions-log');
    await expect(draft).toBeFocused();
    const fields = draft.locator('..').locator('pre');
    await expect(fields).toContainText('سؤال مفتوح');
    await expect(fields).not.toContainText('فرع الإلغاء');
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`the diagram practice offers a separate blank worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/diagram-lab');
      const jump = page.getByRole('link', { name: 'ابدأ تمرين اختيار المخطط', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/diagram-lab#diagram-choice-title');
      await expect(page.locator('#diagram-choice-title')).toBeFocused();
      const practice = page.getByRole('group', { name: 'مين يرسل النتيجة للطالب؟' });
      if (javaScriptEnabled) {
        await practice.getByRole('button', { name: 'Sequence', exact: true }).press('Enter');
        await expect(practice.getByRole('status')).toContainText('Sequence أنسب');
      } else {
        await practice.getByText('افتح التفسير', { exact: true }).press('Enter');
        await expect(practice.getByText(/Sequence أنسب:/)).toBeVisible();
      }
      const toggle = page.getByText('ورقة فارغة لاختيار مخطط لمشروعك', { exact: true });
      const worksheet = toggle.locator('..');
      const source = worksheet.locator('pre');
      await expect(source).toBeHidden();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      await expect(worksheet).toContainText('الرسم ما بيثبت إن التطبيق نفّذها');
      await expect(source).toContainText('حالة الفحص العملي: [لم يُنفّذ');
      await expect(source).not.toContainText('Sequence أنسب');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const download = worksheet.getByRole('link', { name: /نزّل ورقة اختيار المخطط.*diagram-choice.md/ });
      expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(download.locator('bdi')).toHaveAttribute('dir', 'ltr');
      await context.setOffline(true);
      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      expect(file.suggestedFilename()).toBe('diagram-choice.md');
      expect(await readFile(await file.path(), 'utf8')).toBe(await source.textContent());
      await expect(page).toHaveURL('/learn/diagram-lab#diagram-choice-title');
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`all eight diagram cards return to their own shortcut (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/diagrams');
      // The native focus and fragment jumps must not compete with an earlier smooth scroll.
      await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'auto');
      const shortcuts = page.getByRole('navigation', { name: 'اختصارات دليل اختيار المخططات' }).getByRole('link');
      await expect(shortcuts).toHaveCount(8);
      const examples: Record<string, string> = {
        activity: 'branch-example', sequence: 'branch-example',
        state: 'state-or-erd', erd: 'state-or-erd',
        'use-case': 'role-or-flow', 'user-flow': 'role-or-flow',
        'domain-model': 'domain-or-class', class: 'domain-or-class',
      };
      for (let i = 0; i < 8; i++) {
        const shortcut = shortcuts.nth(i);
        const href = (await shortcut.getAttribute('href'))!;
        const id = (await shortcut.getAttribute('id'))!;
        await shortcut.press('Enter');
        await expect(page).toHaveURL('/diagrams' + href);
        const heading = page.locator(href);
        await expect(heading).toBeFocused();
        const card = heading.locator('xpath=ancestor::article[1]');
        const diagram = href.replace('#diagram-guide-', '');
        expect(examples[diagram]).toBeTruthy();
        await expect(card.getByRole('link', { name: /^مثال اختيار المخطط:/ }))
          .toHaveAttribute('href', '#diagram-guide-' + examples[diagram]);
        const back = card.getByRole('link', { name: /^ارجع لنفس السؤال في الاختصارات/ });
        const titleWord = (await heading.innerText()).trim().split(' ').slice(0, 2).join(' ');
        await expect(back).toHaveAccessibleName(new RegExp(titleWord));
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/diagrams#' + id);
        await expect(shortcut).toBeFocused();
        await expect(shortcut).toBeInViewport();
        await expect.poll(() => shortcut.evaluate(node => {
          const { top, bottom } = node.getBoundingClientRect();
          return top >= (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0) && bottom <= innerHeight;
        })).toBe(true);
        if (i < 7) {
          await page.keyboard.press('Tab');
          await expect(shortcuts.nth(i + 1)).toBeFocused();
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}

test('the guide distinguishes external editors from its built-in practice without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 820 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams');
    const editors = page.getByRole('link', { name: / — محرر / });
    await expect(editors).toHaveCount(8);
    for (const editor of await editors.all()) {
      await expect(editor).toHaveAttribute('target', '_blank');
      await expect(editor).toHaveAccessibleDescription(/خارج الموقع.*ما بيبعث نص مشروعك.*بيانات اصطناعية/);
    }
    const practice = page.getByRole('link', { name: 'جرّب اختيار مخطط لطلب استعارة', exact: true });
    expect((await practice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await practice.press('Enter');
    await expect(page).toHaveURL('/learn/diagram-lab#diagram-choice-title');
    await expect(page.locator('#diagram-choice-title')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('parallel activity checks distinguish the first result from permission to continue', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 820 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams');
    const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط' });
    const link = index.getByRole('link', { name: 'فحصان بالتوازي: متى نكمّل؟', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const section = page.getByRole('region', { name: 'فحصان بالتوازي: متى نكمّل؟', exact: true });
    await expect(page).toHaveURL('/diagrams#diagram-guide-parallel-review');
    await expect(section.getByRole('heading')).toBeFocused();
    await expect(section.getByRole('heading')).toBeInViewport();
    await expect(section).toContainText('لسه ما خلص» مش رفض، ومش إذن بالتأكيد');
    await expect(section).toContainText('لو فشل واحد، ما منكمّل للتأكيد حتى لو الثاني نجح');
    await expect(section).toContainText('سجّل شرط المتابعة سؤالًا مفتوحًا بالمتطلبات');
    await expect(section).toContainText('فحص التطبيق لم يُنفّذ');
    await expect(section).toContainText('النتيجتان ناجحتان، بس مش لنفس البيانات');
    await expect(section).toContainText('الفحصان نجحا للنسخة الحالية');
    await expect(section).toContainText('فحص توفّر الساعة ١١ لم يتأكّد بعد');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.keyboard.press('Tab');
    await expect(section.getByRole('link', { name: 'راجع مدخلات مخطط النشاط' })).toBeFocused();
    await page.keyboard.press('Tab');
    const sheet = section.getByRole('link', { name: 'افتح قالب تسجيل نتيجة الفحصين' });
    await expect(sheet).toBeFocused();
    await expect(sheet).not.toHaveAttribute('download');
    await sheet.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const summary = page.locator('#qa-evidence-worksheet');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const draft = summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(draft).not.toHaveValue(/توفّر القاعة/);
    await expect(draft).toHaveValue(/إذا كان التأكيد يتطلّب فحوصًا متوازية: .*نسخة مدخلات كل فحص ونتيجته، نسخة الطلب لحظة التأكيد/);
    await expect(draft).not.toHaveValue(/طلب الساعة ١٠|للساعة ١١/);
  } finally {
    await context.close();
  }
});

test('the equipment example separates a requested type from an assigned physical unit without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-example-index');
    const nav = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط' });
    const jump = nav.getByRole('link', { name: 'طلب نوع الكاميرا ولا تعيين قطعة محدّدة؟', exact: true });
    await jump.press('Enter');
    await expect(page).toHaveURL('/diagrams#diagram-guide-type-or-unit');
    const example = page.getByRole('region', { name: 'كاميرتان بنفس الاسم: هل الطلب على النوع أم على قطعة؟' });
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(example).toContainText('مش قاعدة BorrowHub');
    await expect(example.getByText('CAM-01', { exact: true })).toBeVisible();
    await expect(example.getByText('CAM-02', { exact: true })).toHaveCount(2);
    await expect(example).toContainText('وقت التعيين، اربط سجل التسليم بمعرّف القطعة الفعلية');
    await expect(example).toContainText('ما بثبت إن التطبيق نفّذه');
    for (const [label, target] of [
      ['راجع مدخلات نموذج المجال', 'diagram-guide-domain-model'],
      ['راجع مدخلات مخطط قاعدة البيانات', 'diagram-guide-erd'],
    ]) {
      const link = example.getByRole('link', { name: label, exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/diagrams#' + target);
      await expect(page.locator('#' + target)).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/diagrams#diagram-guide-type-or-unit');
    }
    await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس المخططات', exact: true }).press('Enter');
    await expect(page.locator('#diagram-index-entry-diagram-guide-type-or-unit')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('diagram practice preserves an explanation opened before scripts are ready', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let resume = () => {};
  const pause = new Promise<void>(resolve => { resume = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await pause;
    await route.continue();
  });
  await page.goto('/learn/diagram-lab#diagram-choice-title', { waitUntil: 'commit' });
  const practice = page.getByRole('region', { name: 'لنفس رحلة الاستعارة: تختار Sequence ولا State؟', exact: true });
  const question = practice.getByRole('group', { name: 'مين يرسل النتيجة للطالب؟', exact: true });
  const details = question.locator('details');
  const nativeLink = question.getByRole('link', { name: 'افتح بطاقة Sequence', exact: true });
  try {
    await question.getByText('افتح التفسير', { exact: true }).press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await page.keyboard.press('Tab');
    await expect(nativeLink).toBeFocused();
    await expect(question.getByRole('button', { name: 'Sequence', exact: true })).toHaveCount(0);
  } finally {
    resume();
  }
  const switchMode = practice.getByRole('button', { name: 'انتقل لاختيار المخطط تفاعليًا', exact: true });
  await expect(switchMode).toBeVisible();
  expect((await switchMode.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(details).toHaveAttribute('open', '');
  await expect(nativeLink).toBeFocused();
  await switchMode.press('Enter');
  await expect(practice.getByRole('heading', { level: 2 })).toBeFocused();
  await expect(details).toBeHidden();
  await expect(details).toHaveAttribute('open', '');
  await expect(nativeLink).toHaveCount(0);
  const select = question.getByRole('button', { name: 'Sequence', exact: true });
  await expect(select).toHaveAttribute('aria-pressed', 'false');
  await select.press('Enter');
  await expect(question.getByRole('status')).toContainText('Sequence أنسب');
  await expect(page).toHaveURL('/learn/diagram-lab#diagram-choice-title');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the guide separates a history relationship from the active-request cap without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-example-index');
    const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط', exact: true });
    const entry = index.getByRole('link', { name: 'سجل الطلبات ولا حدّ النشط منها؟', exact: true });
    await entry.press('Enter');
    await expect(page).toHaveURL('/diagrams#diagram-guide-active-versus-total');
    const example = page.getByRole('region', { name: 'هل حدّ الطلبات النشطة يغيّر علاقة الطالب بطلباته؟', exact: true });
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(example.getByText('٣ طلبات في السجل، منها ١ نشط', { exact: true }).locator('..')).toContainText('يوصل للمراجعة');
    await expect(example.getByText('٣ طلبات في السجل، منها ٢ نشطان', { exact: true }).locator('..')).toContainText('ما يوصل للمراجعة');
    await expect(example).toContainText('إذا تعريف «نشط» لسه مش موثّق');
    await expect(example).toContainText('مش دليل إن التطبيق يطبّق القاعدة');
    const back = example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس المخططات' });
    const practice = example.getByRole('link', { name: 'جرّب حالة الطلب النشط الثالث' });
    for (const link of [entry, back, practice]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(page.locator('#diagram-index-entry-diagram-guide-active-versus-total')).toBeFocused();
    await entry.press('Enter');
    await practice.press('Enter');
    await expect(page).toHaveURL('/borrowhub#borrowhub-case-active-limit');
    await expect(page.getByRole('heading', { name: 'محاولة تقديم طلب ثالث', exact: true })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('each linked comparison offers only its matching written exercise without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 820 }, javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    const path = '/learn/diagram-lab';
    const fallback = page.getByRole('list', { name: 'تمارين المقارنة النصية', exact: true });
    await page.goto(path);
    await expect(fallback.getByRole('link')).toHaveCount(4);
    for (const [pair, guide] of [
      ['state-erd', 'state-or-erd'],
      ['activity-sequence', 'branch-example'],
      ['domain-class', 'domain-or-class'],
      ['userflow-sequence', 'unconfirmed-save'],
    ]) {
      await page.goto(`${path}#compare-${pair}`);
      const exercise = `/diagrams#diagram-guide-${guide}`;
      const link = fallback.getByRole('link');
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', exercise);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(exercise);
      await expect(page.locator('#diagram-guide-' + guide)).toBeFocused();
    }
  } finally {
    await context.close();
  }
});

test('a failed screen load and the request state lead to different diagram cards without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-example-index');
    const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط' });
    await index.getByRole('link', { name: 'خطأ تحميل الشاشة ولا تغيير حالة الطلب؟', exact: true }).press('Enter');
    const heading = page.locator('#diagram-guide-screen-or-record');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    const question = example.getByText('أي مخطط يحكي عن حالة الطلب وأي واحد عن الشاشة؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText('BH-27');
    await expect(example).toContainText('آخر حالة معروفة، مش تأكيد للحالة الحالية');
    await expect(example).toContainText('يعيد القراءة، ما بيرسل طلب استعارة جديد');
    for (const [name, fragment] of [
      ['راجع مدخلات مخطط حالة الطلب', 'diagram-guide-state'],
      ['راجع مدخلات تدفق شاشة الطلب', 'diagram-guide-user-flow'],
    ]) {
      const action = example.getByRole('link', { name, exact: true });
      expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await action.press('Enter');
      await expect(page).toHaveURL('/diagrams#' + fragment);
      await expect(page.locator('#' + fragment)).toBeFocused();
      await page.goBack();
      await expect(example.locator('details')).toHaveAttribute('open', '');
    }
    await example.getByRole('link', { name: 'اكتب سؤالك في ورقة اختيار المخطط' }).press('Enter');
    await expect(page).toHaveURL('/learn/diagram-lab#diagram-choice-worksheet');
    const blank = page.locator('#diagram-choice-worksheet');
    if (await blank.locator('..').getAttribute('open') === null) await blank.press('Enter');
    const worksheetText = blank.locator('..').locator('pre');
    await expect(worksheetText).toBeVisible();
    await expect(worksheetText).not.toContainText('BH-27');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a card deep link does not pull focus back after a reader reaches its lesson link before hydration', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let resume = () => {};
  const pause = new Promise<void>(resolve => { resume = resolve; });
  await page.route(url => url.pathname.includes('/_next/static/chunks/') && url.pathname.endsWith('.js'), async route => {
    await pause;
    await route.continue();
  });
  await page.goto('/learn/diagram-lab#diagram-erd', { waitUntil: 'commit' });
  const card = page.locator('article#diagram-erd');
  const link = card.getByRole('link', { name: /موضوع .* في المسار/ });
  const destination = await link.getAttribute('href');
  expect(destination).toMatch(/^\/learn\//);
  try {
    await expect(card).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(link).toBeFocused();
    await expect(page.getByRole('tab', { name: /بطاقات المخططات التفصيلية/ })).toBeDisabled();
  } finally {
    resume();
  }

  await expect(page.getByRole('tab', { name: /بطاقات المخططات التفصيلية/ })).toBeEnabled();
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(destination!);
});

test('an interactive diagram learner can read explanations and return to both unsaved choices', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab#diagram-choice-title');
  const practice = page.getByRole('region', { name: 'لنفس رحلة الاستعارة: تختار Sequence ولا State؟', exact: true });
  const message = practice.getByRole('group', { name: 'مين يرسل النتيجة للطالب؟', exact: true });
  const lifecycle = practice.getByRole('group', { name: 'متى يتحول الطلب إلى نشط؟', exact: true });
  const messagesChoice = message.getByRole('button', { name: 'Sequence', exact: true });
  const stateChoice = lifecycle.getByRole('button', { name: 'Sequence', exact: true });
  await messagesChoice.press('Enter');
  await stateChoice.press('Enter');
  const before = await page.evaluate(() => JSON.stringify(localStorage));
  await expect(message.getByRole('status')).toContainText('Sequence أنسب');
  await expect(lifecycle.getByRole('status')).toContainText('ممكن ترسم رسائل الموافقة');
  const reading = practice.getByRole('button', { name: 'اقرأ التفسير بدون اختيار', exact: true });
  expect((await reading.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reading.press('Enter');
  const heading = practice.getByRole('heading', { level: 2 });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(messagesChoice).toHaveCount(0);
  const solution = lifecycle.getByText('افتح التفسير', { exact: true });
  await expect(solution.locator('..')).not.toHaveAttribute('open');
  await solution.press('Enter');
  await expect(solution.locator('..')).toContainText('الموافقة وحدها ما بتخليه «نشط»');
  await practice.getByRole('button', { name: 'انتقل لاختيار المخطط تفاعليًا', exact: true }).press('Enter');
  await expect(heading).toBeFocused();
  await expect(messagesChoice).toHaveAttribute('aria-pressed', 'true');
  await expect(stateChoice).toHaveAttribute('aria-pressed', 'true');
  await expect(lifecycle.getByRole('status')).toContainText('ممكن ترسم رسائل الموافقة');
  await reading.press('Enter');
  await expect(heading).toBeFocused();
  await expect(solution.locator('..')).toHaveAttribute('open', '', { timeout: 1200 });
  await expect(message.getByText('افتح التفسير', { exact: true }).locator('..')).not.toHaveAttribute('open');
  expect(await page.evaluate(() => JSON.stringify(localStorage))).toBe(before);
  await expect(page).toHaveURL('/learn/diagram-lab#diagram-choice-title');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a person acting in two roles does not resolve self-review by diagram alone', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/diagrams#diagram-guide-example-index');
    const index = page.getByRole('navigation', { name: 'أمثلة اختيار المخطط', exact: true });
    const link = index.getByRole('link', { name: 'نفس الشخص يقدّم طلب ويراجع طلبات', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/diagrams#diagram-guide-two-roles');
    const example = page.getByRole('region', { name: 'نفس الشخص طالب ومساعد مختبر. هل نرسمه بدور واحد؟', exact: true });
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(example).toContainText('ما يعني إن كل طالب مراجع');
    await expect(example).toContainText('خلّيها نقطة قرار');
    await expect(example).toContainText('الرسم مش دليل إن التطبيق نفّذ القاعدة');
    await expect(example.getByRole('link', { name: 'راجع مدخلات مخطط حالات الاستخدام' })).toHaveAttribute('href', '#diagram-guide-use-case');
    await example.getByRole('link', { name: 'افتح سجل قرار مراجعة الطلب الشخصي' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    await expect(page.locator('#starter-decisions-log')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('held Enter swaps the diagram order once and reports both positions without moving focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/learn/diagram-lab#compare-domain-class');
  const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
  const left = panel.getByRole('combobox', { name: 'المخطط الأول:' });
  const right = panel.getByRole('combobox', { name: 'المخطط الثاني:' });
  const swap = panel.getByRole('button', { name: 'بدّل ترتيب المخططين', exact: true });
  const order = panel.getByRole('status', { name: 'ترتيب المخططين الحالي', exact: true });
  const contents = order.locator('bdi[dir="ltr"]');
  await expect(contents).toHaveText(['Domain Model', 'Class']);
  expect((await swap.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await swap.focus();
  await page.keyboard.down('Enter');
  try {
    await expect(contents).toHaveText(['Class', 'Domain Model']);
    for (let i = 0; i < 3; i++) {
      await page.keyboard.down('Enter');
      await expect(left).toHaveValue('class');
      await expect(right).toHaveValue('domain-model');
    }
    await expect(swap).toBeFocused();
    await expect(panel.getByRole('status').filter({ hasText: 'تحويل كل مفهوم إلى كلاس مستقل مش شرط' })).toBeVisible();
  } finally {
    await page.keyboard.up('Enter');
  }
  await page.keyboard.press('Enter');
  await expect(contents).toHaveText(['Domain Model', 'Class']);
  await right.selectOption('domain-model');
  await expect(swap).toBeDisabled();
  await expect(contents).toHaveText(['Domain Model', 'Domain Model']);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('all interactive comparison links use document navigation to the exact guide heading', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const cases = [
    ['compare-state-erd', 'افتح تمرين طلب الاستعارة في دليل المخططات', 'diagram-guide-state-or-erd'],
    ['compare-activity-sequence', 'افتح تمرين تفرّع المسارات في دليل المخططات', 'diagram-guide-branch-example'],
    ['compare-userflow-sequence', 'افتح تمرين الصف قبل تأكيد الحفظ', 'diagram-guide-unconfirmed-save'],
    ['compare-domain-class', 'افتح تمرين الفرق بين مفاهيم المجال ومسؤوليات الكود', 'diagram-guide-domain-or-class'],
  ] as const;
  for (const [preset, name, id] of cases) {
    await page.goto('/learn/diagram-lab#' + preset);
    const panel = page.getByRole('tabpanel', { name: /المقارنة المزدوجة/ });
    const link = panel.getByRole('link', { name, exact: true });
    await expect(link).toBeVisible();
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [documentRequest] = await Promise.all([
      page.waitForRequest(req => req.isNavigationRequest() && req.resourceType() === 'document' && new URL(req.url()).pathname === '/diagrams'),
      link.press('Enter'),
    ]);
    expect(documentRequest.method()).toBe('GET');
    await expect(page).toHaveURL('/diagrams#' + id);
    const heading = page.locator('#' + id);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test('Back from the comparison guide preserves the actual diagram order without changing the shared preset URL',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/learn/diagram-lab#compare-state-erd';
  await page.goto(route);
  const panel=page.getByRole('tabpanel',{name:/المقارنة المزدوجة/});
  const first=panel.getByRole('combobox',{name:'المخطط الأول:'});
  const second=panel.getByRole('combobox',{name:'المخطط الثاني:'});
  const link=panel.getByRole('link',{name:'افتح تمرين طلب الاستعارة في دليل المخططات',exact:true});
  await expect(first).toHaveValue('state');
  await expect(second).toHaveValue('erd');
  await panel.getByRole('button',{name:'بدّل ترتيب المخططين',exact:true}).press('Enter');
  await expect(first).toHaveValue('erd');
  await expect(second).toHaveValue('state');
  const storage=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  const [request]=await Promise.all([
    page.waitForRequest(req=>req.isNavigationRequest()&&req.resourceType()==='document'&&new URL(req.url()).pathname==='/diagrams'),
    link.press('Enter'),
  ]);
  expect(request.method()).toBe('GET');
  await expect(page).toHaveURL('/diagrams#diagram-guide-state-or-erd');
  await expect(page.locator('#diagram-guide-state-or-erd')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(first).toHaveValue('erd',{timeout:5000});
  await expect(second).toHaveValue('state');
  await expect(link).toBeFocused();
  await expect(link).toBeInViewport();
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(storage);
  const fresh=await context.newPage();
  await fresh.goto(route);
  await expect(fresh.getByRole('combobox',{name:'المخطط الأول:'})).toHaveValue('state');
  await expect(fresh.getByRole('combobox',{name:'المخطط الثاني:'})).toHaveValue('erd');
  await fresh.close();
  await page.reload();
  await expect(first).toHaveValue('state');
  await expect(second).toHaveValue('erd');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Back restores a comparison chosen from the plain lab URL; an explicit guide link still opens its preset',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/learn/diagram-lab';
  await page.goto(route);
  const comparisonTab=page.getByRole('tab',{name:/المقارنة المزدوجة المباشرة/});
  // Native press does not wait for a disabled pre-hydration control.
  await expect(comparisonTab).toBeEnabled();
  await comparisonTab.press('Enter');
  await expect(comparisonTab).toHaveAttribute('aria-selected','true');
  const panel=page.getByRole('tabpanel',{name:/المقارنة المزدوجة/});
  await expect(panel).toBeVisible();
  await panel.getByRole('button',{name:'Domain Model مقابل Class',exact:true}).press('Enter');
  await panel.getByRole('button',{name:'بدّل ترتيب المخططين',exact:true}).press('Enter');
  const link=panel.getByRole('link',{name:'افتح تمرين الفرق بين مفاهيم المجال ومسؤوليات الكود',exact:true});
  const first=panel.getByRole('combobox',{name:'المخطط الأول:'});
  const second=panel.getByRole('combobox',{name:'المخطط الثاني:'});
  await expect(first).toHaveValue('class');
  await expect(second).toHaveValue('domain-model');
  await expect(page).toHaveURL(route);
  await link.press('Enter');
  await expect(page).toHaveURL('/diagrams#diagram-guide-domain-or-class');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(first).toHaveValue('class');
  await expect(second).toHaveValue('domain-model');
  await expect(link).toBeFocused();
  await link.press('Enter');
  await expect(page).toHaveURL('/diagrams#diagram-guide-domain-or-class');
  const example=page.locator('#diagram-guide-domain-or-class').locator('..');
  await example.getByText('أي مخطط يجاوب كل سؤال؟',{exact:true}).press('Enter');
  const guide=example.getByRole('link',{name:'قارن نموذج المجال والكلاسات في المختبر',exact:true});
  await expect(guide).toBeVisible();
  await guide.press('Enter');
  await expect(page).toHaveURL(route+'#compare-domain-class');
  await expect(first).toHaveValue('domain-model');
  await expect(second).toHaveValue('class');
});
