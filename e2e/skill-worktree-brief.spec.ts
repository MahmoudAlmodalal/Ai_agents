import { expect, test } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';

test('the worktree brief displays literal XML and copies all scope boundaries verbatim', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/agent-skills#bounded-agent-brief-title');
  const example = page.getByRole('region', { name: 'قالب تذكرة لوكيل يعمل في Worktree منفصل' });
  await expect(example).toContainText('لا تمنع الوكيل من الوصول تقنيًا');
  const code = example.locator('pre code');
  await expect(code).toHaveText(/<brief>[\s\S]*<allowed_scope>[\s\S]*<forbidden_scope>[\s\S]*<\/brief>/);
  await expect(code.locator('brief, goal, allowed_scope, forbidden_scope')).toHaveCount(0);
  const parsed = await code.evaluate(node => {
    const xml = new DOMParser().parseFromString(node.textContent ?? '', 'application/xml');
    return {
      error: xml.querySelector('parsererror')?.textContent ?? null,
      root: xml.documentElement.tagName,
      children: [...xml.documentElement.children].map(child => child.tagName),
      allowed: xml.querySelector('allowed_scope')?.textContent,
      forbidden: xml.querySelector('forbidden_scope')?.textContent,
    };
  });
  expect(parsed.error).toBeNull();
  expect(parsed.root).toBe('brief');
  expect(parsed.children).toEqual(['goal', 'context', 'allowed_scope', 'forbidden_scope', 'instructions', 'verification', 'contract']);
  expect(parsed.allowed).toContain('backend/apps/[اسم_التطبيق]/');
  expect(parsed.forbidden).toContain('backend/config/');

  const button = example.getByRole('button', { name: 'نسخ قالب الـ Brief', exact: true });
  const text = await code.textContent();
  await button.press('Enter');
  await expect(button).toBeFocused();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  expect(text).toContain('docs/API_CONTRACTS.md');
  expect(text).toContain('إذا احتجت ملفًا خارج النطاق، توقف');
  expect(text).not.toContain('API.md');
});

test('the native skill note distinguishes its local commit from review and remote actions', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/agent-skills#implement-branch-scope');
    const note = page.getByRole('region', { name: 'قبل تشغيل /implement: حدّد التذكرة والفرع' });
    await expect(note.getByRole('heading')).toBeInViewport();
    await expect(note).toContainText('تذكرة واحدة باسمها');
    await expect(note).toContainText('فرع تدريب منفصل');
    await expect(note).toContainText('قبل مراجعة الكود الداخلية');
    await expect(note).toContainText('لا تشغّل المهارة الأصلية');
    await expect(note).toContainText('ولا إن التذكرة تسكّرت أو الفرع انرفع أو اندمج');
    const source = note.getByRole('link', { name: 'راجع تعريف المهارة الأصلي' });
    await expect(source).toHaveAttribute('href', 'https://github.com/mattpocock/skills/blob/main/skills/engineering/implement/SKILL.md');
    expect((await source.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('agent-skills')!.contentVersion));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the native specification note separates draft-only work from a configured tracker write', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/agent-skills#to-spec-draft-or-publish');
    const note = page.getByRole('region', { name: 'قبل تشغيل /to-spec: بدك مسودّة ولا نشر؟' });
    await expect(note.getByRole('heading')).toBeInViewport();
    await expect(note).toContainText('ready-for-agent');
    await expect(note).toContainText('docs/agents/issue-tracker.md');
    await expect(note).toContainText('GitHub أو GitLab أو ملف مهام محلي');
    await expect(note).toContainText('لا تعتمد على المهارة إنها توقف تلقائيًا');
    await expect(note).toContainText('ولا تنشئ تذكرة أو ملفًا، ولا تضِف وسْمًا');
    await expect(note).toContainText('مش دليل إن في تذكرة منشورة');
    const skill = note.getByRole('link', { name: 'راجع تعليمات مهارة كتابة المواصفة' });
    const tracker = note.getByRole('link', { name: 'راجع خيارات متتبّع المهام' });
    await expect(skill).toHaveAttribute('href', 'https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md');
    await expect(tracker).toHaveAttribute('href', 'https://github.com/mattpocock/skills/blob/main/skills/engineering/setup-matt-pocock-skills/SKILL.md');
    await skill.focus();
    await expect(skill).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(tracker).toBeFocused();
    for (const source of [skill, tracker]) expect((await source.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await expect(page.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('agent-skills')!.contentVersion));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
