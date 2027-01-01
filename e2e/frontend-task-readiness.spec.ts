import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { observeWorkerReadiness } from './support/worker-readiness';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/frontend-architecture-planning';
const anchor = 'frontend-task-readiness-example';
const title = 'مثال: هل المهمة الثالثة جاهزة لمجرد أن البناء نجح؟';

for (const javaScriptEnabled of [true, false]) {
  test(`task readiness worked example and index at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('summary#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example).toContainText('SCR-02');
      await expect(example).toContainText('/equipment');
      await expect(example.locator('ol li')).toHaveCount(3);
      await expect(example.locator('ol li').nth(1)).toContainText('مسودة العقد لا تتضمن');
      const source = await example.locator('pre code').textContent();
      expect(source).toContain('contract-review-stale');
      expect(source).toContain('card-tests=not-run');
      const run = (code:string) => spawnSync('python3',['-I','-c',code],{encoding:'utf8', timeout:5000, env:{NODE_ENV:'test',PATH:process.env.PATH!}});
      const actual = run(source!);
      expect(actual.status,actual.stderr).toBe(0);
      expect(actual.stdout.trim().split('\n').slice(7)).toEqual([
        'No declarations blocked contract-declarations-unknown card-tests=not-run',
        'Unknown quantity declaration blocked declaration-unknown:availableQuantity card-tests=not-run',
        'Quantity text blocked declaration-mismatch:availableQuantity card-tests=not-run',
        'Quantity boxes blocked declaration-mismatch:availableQuantity card-tests=not-run',
        'Different status vocabulary blocked declaration-mismatch:status card-tests=not-run',
        'Matching but old review blocked contract-review-stale card-tests=not-run',
        'Matching declarations ready-to-start - card-tests=not-run',
      ]);
      for (const [before,after,label] of [
        ['elif actual != expected:', 'elif actual[0] != expected[0]:', 'Quantity boxes'],
        ['if actual is None:', 'if False:', 'Unknown quantity declaration'],
        ['if reasons:\n        return state, reasons', 'if reasons:\n        reasons.clear()', 'Matching but old review'],
      ]) {
        const changed=source!.replace(before,after);
        expect(changed).not.toBe(source);
        const bad=run(changed);
        expect(bad.status).not.toBe(0);
        expect(bad.stderr).toContain(label === 'Unknown quantity declaration' ? 'declaration-unknown:availableQuantity' : label);
      }
      await expect(example).toContainText('النوع نفسه والاسم نفسه، لكن الوحدة مختلفة');
      await expect(example).toContainText('لا محلّل TypeScript أو فحص قيم وقت التشغيل');
      await expect(example).toContainText('لا يقرأ المستودع');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر جاهزية المهمة' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }

      const details = example.locator('details');
      const summary = details.locator('summary');
      await expect(details).not.toHaveAttribute('open', '');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(details).toContainText('المهمة 03 غير جاهزة.');
      await expect(details.locator('ul')).toContainText('BH-01 / available');
      await expect(details.locator('ul')).toContainText('BH-02 / borrowed');
      await expect(details.locator('ul')).toContainText('لم يُشغّل');
      await expect(details.getByRole('link', { name: 'الموضوع 30' })).toHaveAttribute('href', '/learn/typescript-types');
      await expect(example.getByRole('link', { name: /في الموضوع 36/ })).toHaveAttribute('href', '/learn/spec-kit-workflow#spec-kit-analysis-example-title');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page).toHaveURL(route + '#reader-example-index-link-' + anchor);
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:frontend-architecture-planning'))).toBeNull();
    } finally {
      await context.close();
    }
  });
}


test('the saved task readiness lesson retains declared unit and vocabulary checks', async ({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const readiness=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+anchor);
  await readiness.wait();
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await expect(lab).toContainText('النوع نفسه والاسم نفسه، لكن الوحدة مختلفة');
  const run=spawnSync('python3',['-I','-c',source],{encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!}});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stdout).toContain('Quantity boxes blocked declaration-mismatch:availableQuantity card-tests=not-run');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('frontend-architecture-planning')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
