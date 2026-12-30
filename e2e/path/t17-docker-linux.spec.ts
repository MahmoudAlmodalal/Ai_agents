import { test, expect } from '@playwright/test';
import { getTopicLearningContent } from '../../src/lib/learningContent';

test.describe('Sequential Project Path - Topic 17: Docker and Linux', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  test('Topic 50 (Docker): conditional framework-specific examples, copy and official references', async ({ page }) => {
    await page.goto('/learn/docker-container-workflow');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText('Docker');
    await expect(page.locator('header.rounded-3xl')).toContainText('موضوع 50');
    await expect(page.locator('header.rounded-3xl')).toContainText('docs/DOCKER_DECISION.md');

    const article = page.locator('article').first();
    await expect(article).toContainText('هل يحتاج مشروعك Docker؟');
    await expect(article).toContainText('FastAPI أو Django');
    await expect(article).toContainText('Next.js');
    await expect(article).toContainText('build context');
    await expect(article).toContainText('.dockerignore');
    await expect(article).toContainText('BuildKit secret mount');
    await expect(article).toContainText('USER app');
    await expect(article).toContainText('127.0.0.1:8000:8000');
    await expect(article).toContainText('الموقع لا يثبت Docker ولا يبني صورة ولا يشغّل حاوية');
    await expect(page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ })).toHaveAttribute('href', '/learn/linux-server-operations');

    const dockerfileBlock = article.locator('.code-container').first();
    await expect(dockerfileBlock).toHaveAttribute('dir', 'ltr');
    const expectedText = await dockerfileBlock.locator('code').textContent();
    const copyButton = dockerfileBlock.getByRole('button', { name: 'نسخ مثال Dockerfile' });
    await copyButton.click();
    await expect(copyButton).toContainText('✓ تم النسخ!');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expectedText);

    const references = [
      { name: /Dockerfile reference/, href: 'https://docs.docker.com/reference/dockerfile/' },
      { name: /Docker build best practices/, href: 'https://docs.docker.com/build/building/best-practices/' },
      { name: /Build secrets/, href: 'https://docs.docker.com/build/building/secrets/' },
      { name: /docker run reference/, href: 'https://docs.docker.com/reference/cli/docker/container/run/' },
      { name: /Compose environment variables/, href: 'https://docs.docker.com/compose/how-tos/environment-variables/set-environment-variables/' },
      { name: /Docker rootless mode/, href: 'https://docs.docker.com/engine/security/rootless/' },
      { name: /Next.js standalone output/, href: 'https://nextjs.org/docs/app/api-reference/config/next-config-js/output' },
    ];
    for (const reference of references) {
      const link = article.getByRole('link', { name: reference.name });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', reference.href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  test('Topic 51 (Linux): conditional host operations, permission safety, copy and Linux references', async ({ page }) => {
    await page.goto('/learn/linux-server-operations');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText('Linux');
    await expect(page.locator('header.rounded-3xl')).toContainText('موضوع 51');
    await expect(page.locator('header.rounded-3xl')).toContainText('docs/LINUX_RUNTIME_NOTES.md');

    const article = page.locator('article').first();
    await expect(article).toContainText('متى تتعلم تشغيل Linux؟');
    await expect(article).toContainText('إذا كانت الاستضافة مُدارة');
    await expect(article).toContainText('ما يمكن للمالك والمجموعة والآخرين فعله');
    await expect(article).toContainText('chmod -R 777');
    await expect(article).toContainText('حساب خدمة مخصص غير root');
    await expect(article).toContainText('مدير أسرار المنصة');
    await expect(page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ })).toHaveAttribute('href', '/learn/docker-container-workflow');

    const readOnlyBlock = article.locator('.code-container').first();
    await expect(readOnlyBlock).toHaveAttribute('dir', 'ltr');
    await expect(readOnlyBlock.locator('code')).toContainText('id');
    await expect(readOnlyBlock.locator('code')).toContainText('stat -c');
    const expectedText = await readOnlyBlock.locator('code').textContent();
    const copyButton = readOnlyBlock.getByRole('button', { name: 'نسخ أوامر فحص Linux للقراءة' });
    await copyButton.click();
    await expect(copyButton).toContainText('✓ تم النسخ!');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(expectedText);

    const references = [
      { name: /Linux man-pages: ls\(1\)/, href: 'https://man7.org/linux/man-pages/man1/ls.1.html' },
      { name: /Linux man-pages: chmod\(1\)/, href: 'https://man7.org/linux/man-pages/man1/chmod.1.html' },
      { name: /Linux man-pages: chown\(1\)/, href: 'https://man7.org/linux/man-pages/man1/chown.1.html' },
      { name: /Linux man-pages: umask\(2\)/, href: 'https://man7.org/linux/man-pages/man2/umask.2.html' },
    ];
    for (const reference of references) {
      const link = article.getByRole('link', { name: reference.name });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', reference.href);
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });
});


test('a successful Docker build and matching tag do not prove the running container uses the new image', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/docker-container-workflow');
  const example = page.getByRole('region', { name: 'مثال: الصورة الجديدة انبنت، ليش الحاوية بتعرض القديم؟' });
  await expect(example.locator('dd')).toHaveText(['sha256:b2…', 'sha256:a1…']);
  await expect(example).toContainText('مش مخرجات تشغيل');
  const question = example.locator('summary');
  const answer = example.locator('details p').first();
  await expect(answer).toBeHidden();
  await question.press('Enter');
  await expect(question).toBeFocused();
  await expect(answer).toBeVisible();
  await expect(answer).toContainText('New runtime: Not Run');
  await expect(example).toContainText('ليس إذنًا لإيقاف حاوية مشتركة أو حذف وحدة تخزين');
  await expect(example.getByRole('link', { name: 'مرجع Docker: الصورة والحاوية والوسم' })).toHaveAttribute('href', 'https://docs.docker.com/learn/content/what-is-a-container/');
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('docker-container-workflow')!.contentVersion));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the Docker volume example distinguishes a restart from deletion with JavaScript disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/docker-container-workflow#docker-volume-restart');
    const example = page.getByRole('region', { name: 'مثال: بدنا نعيد التشغيل، مش نمسح بيانات الاختبار' });
    const answer = example.getByText('لا، حذف وحدة التخزين يمسح البيانات الموجودة فيها.', { exact: true });
    await expect(example).toContainText('BorrowHub الافتراضي');
    await expect(answer).toBeHidden();
    const question = example.getByText('راجع قرار إعادة التشغيل', { exact: true });
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(answer).toBeVisible();
    await expect(example).toContainText('مع الإبقاء على نفس وحدة التخزين');
    await expect(example).toContainText('مش دليل على إمكانية استعادته من نسخة احتياطية');
    await expect(example.getByRole('link', { name: 'مرجع Docker: ماذا يزيل Compose؟' })).toHaveAttribute('href', 'https://docs.docker.com/reference/cli/docker/compose/down/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`Linux local umask lab limits writes to its own training files (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn/linux-server-operations#reader-example-index');
      await page.locator('#reader-example-index').press('Enter');
      const link = page.getByRole('link', { name: 'جرّب umask: وضع الملف الجديد مش نفس إذن الوصول الفعلي', exact: true });
      await link.press('Enter');
      const lab = page.getByRole('region', { name: 'جرّب umask: وضع الملف الجديد مش نفس إذن الوصول الفعلي' });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('lab=$(mktemp -d)');
      expect(source).toContain('umask 077');
      expect(source).toContain('umask 027');
      expect(source).toContain('Previously created file:');
      expect(source).toContain('027 mktemp file:');
      expect(source).toContain('077 after rewriting existing file:');
      await expect(lab).toContainText('القناع يحذف بتات من الوضع المطلوب عند الإنشاء، ولا يضيف بتات');
      await expect(lab).toContainText('القناع وحده ليس طريقة لحماية ملف موجود');
      expect(source).not.toMatch(/sudo|chmod|chown|rm -rf|\/etc\//);
      await expect(lab).toContainText('المجلد 700 والملف 600');
      await expect(lab).toContainText('المجلد 750 والملف 640');
      await expect(lab).toContainText('لا يثبت أن مستخدم خدمة آخر يستطيع الوصول إليه');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر umask المحلي', exact: true }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(link).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
