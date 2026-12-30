import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/django-backend';
const id = 'django-choices-constraint-proof';
const title = 'مختبر Django: هل choices وحدها تمنع قيمة غير مسموحة من الحفظ؟';

for (const javaScriptEnabled of [true, false]) {
  test(`Django choices and storage constraint example is readable at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const source = await example.locator('pre code').textContent();
      expect(source).not.toBeNull();
      const compile = spawnSync('python3', ['-I', '-c', 'import ast, sys; ast.parse(sys.stdin.read())'], {
        input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
      });
      expect(compile.status, compile.stderr).toBe(0);
      expect(source).toContain('"NAME": ":memory:"');
      expect(source).toContain('assert Checked.objects.count() == 0');
      await expect(example).toContainText('لا يستدعي');
      await expect(example).toContainText('نجاح تشغيل هذا المختبر بالذاكرة ليس دليل تطبيق ترحيل PostgreSQL');
      const model = page.locator('.code-container').filter({ hasText: 'Python · apps/equipment/models.py' }).locator('pre code');
      await expect(model).toContainText('name="equipment_status_valid"');
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(example.locator('details')).not.toHaveAttribute('open', '');
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('صف واحد');
      await expect(example.locator('details')).toContainText('النص الفارغ قيمة نصية مختلفة عن NULL');
      await expect(example.locator('details')).toContainText('NOT NULL');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر خيارات Django وقيد التخزين' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('run the exact Django choices lab against an isolated installed Django 5.2 runtime', async ({ page }) => {
  test.skip(!process.env.AI_DJANGO_TEST_PATH, 'Supply a separate Django 5.2 package directory to run this optional integration check.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  expect(source).not.toBeNull();
  const execute=(code:string)=>spawnSync('python3', ['-s', '-c', 'import django; assert django.VERSION[:2] == (5, 2)\n' + code], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH!, PYTHONPATH: process.env.AI_DJANGO_TEST_PATH! }, encoding: 'utf8', timeout: 15000,
  });
  const run=execute(source!);
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'choices full_clean: rejected', 'choices save: invalid row stored',
    'constraint save: rejected', 'constraint valid save: one exact row',
    'NULL IN allowed: SQL NULL', 'nullable CHECK: NULL and maintenance stored',
    'nullable CHECK: empty string rejected', 'NOT NULL: missing status rejected',
    'all three tables unchanged after rejected writes',
  ]);
  for(const [before,after,diagnostic] of [
    ['class Checked(models.Model):\n    status = models.CharField(max_length=20, choices=choices)','class Checked(models.Model):\n    status = models.CharField(max_length=20, choices=choices, null=True)','Expected NOT NULL rejection'],
    ['choices=choices, null=True','choices=choices, null=False','NOT NULL constraint failed'],
    ['condition=models.Q(status__in=allowed),\n                name="nullable_training_status_valid"','condition=models.Q(status__in=allowed) | models.Q(status=""),\n                name="nullable_training_status_valid"','Expected rejection of empty string'],
    ['assert observed == (None,)','assert observed == (False,)','NULL predicate unknown'],
  ]){
    const changed=source!.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=execute(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
    expect(bad.stdout).not.toContain('all three tables unchanged after rejected writes');
  }
});
