import { expect, test } from '@playwright/test';
import { getTopicLearningContent } from '../../src/lib/learningContent';

const deploymentTopics = [
  {
    slug: 'vercel-frontend-deployment',
    title: 'نشر واجهة Next.js على Vercel',
    publicCheck: 'NEXT_PUBLIC_API_BASE_URL',
    referenceHost: 'vercel.com',
    referencesMinimum: 5,
    skipSlugs: ['netlify-frontend-deployment', 'backend-database-deployment'],
  },
  {
    slug: 'netlify-frontend-deployment',
    title: 'نشر واجهة Next.js على Netlify',
    publicCheck: 'NEXT_PUBLIC_API_BASE_URL',
    referenceHost: 'docs.netlify.com',
    referencesMinimum: 5,
    skipSlugs: ['vercel-frontend-deployment', 'backend-database-deployment'],
  },
  {
    slug: 'backend-database-deployment',
    title: 'نشر Backend وربطه بقاعدة البيانات',
    publicCheck: 'DATABASE_URL',
    referenceHost: 'render.com',
    referencesMinimum: 7,
    skipSlugs: [],
  },
] as const;

test.describe('Sequential Project Path - Ticket 18: Cloud Deployment', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  for (const topic of deploymentTopics) {
    test(`${topic.slug}: renders deployment guidance, references, skip links, and copyable snippets`, async ({ page }) => {
      await page.goto(`/learn/${topic.slug}`);

      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.locator('h1')).toContainText(topic.title);

      const content = page.locator('article').first();
      await expect(content).toContainText(topic.publicCheck);

      for (const slug of topic.skipSlugs) {
        await expect(content.locator(`a[href="/learn/${slug}"]`).first()).toBeVisible();
      }

      const references = content.locator('.references-block a[target="_blank"]');
      expect(await references.count()).toBeGreaterThanOrEqual(topic.referencesMinimum);
      const hrefs = await references.evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
      expect(hrefs.every((href) => new URL(href).hostname.endsWith(topic.referenceHost))).toBeTruthy();
      await expect(references.first()).toHaveAttribute('rel', 'noopener noreferrer');

      const codeBlocks = content.locator('.code-container');
      const codeBlockCount = await codeBlocks.count();
      expect(codeBlockCount).toBeGreaterThan(0);

      for (let index = 0; index < codeBlockCount; index += 1) {
        const codeBlock = codeBlocks.nth(index);
        await expect(codeBlock).toHaveAttribute('dir', 'ltr');
        const code = codeBlock.locator('code');
        const expectedClipboardText = await code.innerText();
        const copyButton = codeBlock.locator('.copy-btn');
        await expect(copyButton).toBeVisible();
        await copyButton.click();
        await expect(copyButton).toContainText('✓ تم النسخ!');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expectedClipboardText);
      }
    });
  }
});

test('cloud deployment lesson separates evidence by environment and opens the published planning prompt', async ({ page, request }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/backend-database-deployment');
  const lesson = page.getByRole('region', { name: 'الشرح الكامل' });
  const decision = lesson.getByRole('region', { name: 'قرار النشر حسب البيئة' });
  await expect(decision.getByRole('heading', { name: 'أي بيئة؟ وأي دليل؟' })).toBeVisible();
  await expect(decision).toContainText('قاعدة منفصلة وأسرارًا منفصلة');
  await expect(decision).toContainText('DB: Not Run');
  await expect(decision).toContainText('أجّل رفع النسخة');
  await expect(lesson).toContainText('لا تعتبره بديلًا عن فحص المصادقة والصلاحيات');
  await expect(lesson.locator('a[href^="file:"]')).toHaveCount(0);
  const environment = lesson.getByRole('region', { name: 'مثال: رجع 200، بس من بيئة ثانية' });
  await expect(environment.locator('dd')).toHaveCount(2);
  await expect(environment.locator('dd').nth(0)).toContainText('staging-api.example.invalid');
  await expect(environment.locator('dd').nth(1)).toContainText('production-api.example.invalid · 200');
  await expect(environment.locator('details p').first()).toBeHidden();
  const question = environment.locator('summary');
  await question.press('Enter');
  await expect(question).toBeFocused();
  await expect(environment.locator('details p').first()).toBeVisible();
  await expect(environment.locator('details')).toContainText('لا تجرّب الحفظ على العنوان الخطأ');
  await expect(environment.locator('details')).toContainText('صحة عنوان API لا تثبت أنه متصل بقاعدة الاختبار الصحيحة');
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('backend-database-deployment')!.contentVersion));
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const practice = decision.getByRole('link', { name: /جرّب حالات قرار الإطلاق/ });
  await expect(practice).toHaveAttribute('href', '/learn/production/18#lesson-example');
  expect((await request.get('/learn/production/18')).status()).toBe(200);

  const prompt = lesson.getByRole('link', { name: 'برومبت خطة النشر في المكتبة', exact: true });
  await prompt.focus();
  await prompt.press('Enter');
  await expect(page).toHaveURL(/\/prompts\/stage-example-deployment$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('النشر');
  await expect(page.getByText(/اذكر أسماء المتغيرات فقط ولا تعرض قيم الأسرار/).first()).toBeVisible();
});
