import { expect, test } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/react-components-state';
const title = 'جرّب تبديل الصفوف مع مفتاح React مختلف';

test('real row state follows position with index keys and item identity with stable keys', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#react-list-key-identity');
  const written = page.getByRole('region', { name: 'مثال: اختياري انتقل لمعدّة ثانية بعد تغيير الترتيب' });
  await expect(written.locator('details')).not.toHaveAttribute('open', '');
  const source = await written.locator('pre code').last().textContent();
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await written.getByRole('button', { name: 'نسخ صفحة مختبر مفاتيح React' }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  await written.getByRole('link', { name: 'جرّب المفتاحين في الموقع' }).press('Enter');
  await expect(page).toHaveURL(route + '#react-row-key-practice');
  const practice = page.getByRole('region', { name: title });
  await expect(practice.getByRole('heading', { name: title })).toBeFocused();
  const position = practice.getByRole('region', { name: 'المفتاح حسب الموقع' });
  const identity = practice.getByRole('region', { name: 'المفتاح حسب المعرّف' });
  const camera = (group: typeof position) => group.getByRole('checkbox', { name: 'كاميرا BH-01', exact: true });
  const mic = (group: typeof position) => group.getByRole('checkbox', { name: 'ميكروفون BH-02', exact: true });
  for (const group of [position, identity]) {
    await expect(camera(group)).not.toBeChecked();
    await camera(group).press('Space');
    await expect(camera(group)).toBeChecked();
    await expect(mic(group)).not.toBeChecked();
    expect((await camera(group).locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const swap = practice.getByRole('button', { name: 'بدّل ترتيب الصفوف' });
  expect((await swap.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await swap.press('Enter');
  await expect(swap).toBeFocused();
  await expect(practice.getByRole('status')).toContainText('ميكروفون ثم كاميرا');
  await expect(position.getByRole('checkbox').first()).toHaveAccessibleName('ميكروفون BH-02');
  await expect(identity.getByRole('checkbox').first()).toHaveAccessibleName('ميكروفون BH-02');
  await expect(mic(position)).toBeChecked();
  await expect(camera(position)).not.toBeChecked();
  await expect(camera(identity)).toBeChecked();
  await expect(mic(identity)).not.toBeChecked();
  await swap.press('Enter');
  await expect(camera(position)).toBeChecked();
  await expect(camera(identity)).toBeChecked();
  await swap.press('Enter');
  const reset = practice.getByRole('button', { name: 'أعد التجربة من البداية' });
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(practice.getByRole('status')).toContainText('كاميرا ثم ميكروفون');
  for (const group of [position, identity]) {
    await expect(camera(group)).not.toBeChecked();
    await expect(mic(group)).not.toBeChecked();
    await camera(group).press('Space');
  }
  await page.reload();
  for (const group of [position, identity]) await expect(camera(group)).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('stable keys do not preserve an unmounted row but the surviving parent can own its ID', async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto(route + '#react-row-key-practice');
  const removal=page.getByRole('region',{name:'تجربة ثانية: اختفى الصف ورجع بنفس المفتاح'});
  const local=removal.getByRole('region',{name:'حالة داخل الصف'});
  const parent=removal.getByRole('region',{name:'حالة المعرّفات عند الأب'});
  const camera=(group:typeof local)=>group.getByRole('checkbox',{name:'كاميرا BH-01',exact:true});
  const mic=(group:typeof local)=>group.getByRole('checkbox',{name:'ميكروفون BH-02',exact:true});
  for(const group of [local,parent]){
    await expect(camera(group)).not.toBeChecked();
    await camera(group).press('Space');
    await mic(group).press('Space');
    await expect(camera(group)).toBeChecked();
    await expect(mic(group)).toBeChecked();
    await expect(group).toContainText('key = BH-01');
    expect((await camera(group).locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const hide=removal.getByRole('button',{name:'أخفِ الكاميرا بالفلتر'});
  expect((await hide.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await hide.press('Enter');
  const show=removal.getByRole('button',{name:'أظهر الكاميرا من جديد'});
  await expect(show).toBeFocused();
  await expect(removal).toContainText('الأب ما زال يحتفظ بمعرّف الكاميرا المحدد');
  for(const group of [local,parent]){
    await expect(camera(group)).toHaveCount(0);
    await expect(mic(group)).toBeChecked();
  }
  await show.press('Enter');
  await expect(hide).toBeFocused();
  await expect(camera(local)).not.toBeChecked();
  await expect(camera(parent)).toBeChecked();
  for(const group of [local,parent])await expect(mic(group)).toBeChecked();
  await hide.press('Enter');
  const clear=removal.getByRole('button',{name:'ألغِ تحديد المخفي عند الأب',exact:true});
  await expect(clear).toBeEnabled();
  await expect(clear).toHaveAccessibleDescription(/عدد المحدّد المخفي عند الأب: 1/);
  expect((await clear.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await clear.press('Enter');
  await expect(clear).toBeFocused();
  await expect(clear).toHaveAttribute('aria-disabled','true');
  await expect(clear).toHaveAccessibleDescription(/عدد المحدّد المخفي عند الأب: 0/);
  await expect(removal).not.toContainText('الأب ما زال يحتفظ بمعرّف الكاميرا المحدد');
  await clear.press('Space');
  await expect(clear).toBeFocused();
  await expect(mic(local)).toBeChecked();
  await expect(mic(parent)).toBeChecked();
  await expect(camera(parent)).toHaveCount(0);
  await show.press('Enter');
  await expect(hide).toBeFocused();
  await expect(camera(parent)).not.toBeChecked();
  await expect(camera(local)).not.toBeChecked();
  await expect(mic(parent)).toBeChecked();
  await expect(mic(local)).toBeChecked();
  await hide.press('Enter');
  await expect(clear).toHaveAttribute('aria-disabled','true');
  await removal.getByRole('button',{name:'صفّر تجربة الفلتر'}).press('Enter');
  await expect(hide).toBeVisible();
  for(const group of [local,parent]){
    await expect(camera(group)).not.toBeChecked();
    await expect(mic(group)).not.toBeChecked();
  }
  for(const size of [16,32]){
    await page.evaluate(size=>document.documentElement.style.setProperty('font-size',size+'px','important'),size);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
  await page.emulateMedia({media:'print'});
  await expect(removal).toBeHidden();
  await expect(page.getByRole('heading',{name:'حالة ثانية: مفتاح ثابت لكن الصف أُزيل من العرض'})).toBeVisible();
  await page.emulateMedia({media:'screen'});
  await camera(parent).press('Space');
  await page.reload();
  await expect(camera(parent)).not.toBeChecked();
});

test('the written key example and return remain usable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(route + '#react-row-key-practice');
    const practice = page.getByRole('region', { name: title });
    await expect(practice.getByRole('heading', { name: title })).toBeFocused();
    await expect(practice.getByRole('button')).toHaveCount(0);
    await expect(practice.getByRole('checkbox')).toHaveCount(0);
    await expect(practice).toContainText('التفاعل يحتاج JavaScript');
    await practice.getByRole('link', { name: 'ارجع للمثال المكتوب' }).press('Enter');
    await expect(page).toHaveURL(route + '#react-list-key-identity');
    const written = page.locator('#react-list-key-identity').locator('..');
    await expect(written.locator('pre code').last()).toContainText('export default function Page()');
    await expect(written).toContainText('لا تستبدل صفحة مشروعك الحقيقي');
    await expect(written).toContainText('قراءة النسخة المستخرجة من ZIP لا تشغّل JSX');
    await expect(written).toContainText('أُزيل المكوّن ففقد تحديده المحلي');
    await expect(written).toContainText('الأب الذي لم يُزل يحتفظ بمعرّف الكاميرا المحدد');
    await expect(written).toContainText('العدد المخفي من 1 إلى 0، الميكروفون يبقى محددًا');
    await expect(written).toContainText('حزمة المصادر أعلاه تخص تجربة تغيير الترتيب الأولى فقط');
    const question = written.locator('summary');
    await expect(written.locator('details ul')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(written.locator('details ul')).toContainText('صار يعرض الميكروفون BH-02');
    await expect(written.locator('details ul')).toContainText('BH-01 ينتقل مع حالته');
    await written.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
    await expect(page).toHaveURL(route + '#reader-example-index-link-react-list-key-identity');
    await expect(page.locator('#reader-example-index-link-react-list-key-identity')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('saved React lesson runs filtered unmount comparison in a fresh disconnected page', async ({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#react-row-key-practice');
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#react-row-key-practice'))?.fromServiceWorker()).toBe(true);
  const removal=fresh.getByRole('region',{name:'تجربة ثانية: اختفى الصف ورجع بنفس المفتاح'});
  const groups=[removal.getByRole('region',{name:'حالة داخل الصف'}),removal.getByRole('region',{name:'حالة المعرّفات عند الأب'})];
  const cameras=groups.map(group=>group.getByRole('checkbox',{name:'كاميرا BH-01',exact:true}));
  for(const camera of cameras){
    await expect(camera).not.toBeChecked();
    await camera.press('Space');
    await expect(camera).toBeChecked();
  }
  await removal.getByRole('button',{name:'أخفِ الكاميرا بالفلتر'}).press('Enter');
  for(const camera of cameras)await expect(camera).toHaveCount(0);
  await removal.getByRole('button',{name:'أظهر الكاميرا من جديد'}).press('Enter');
  await expect(cameras[0]).not.toBeChecked();
  await expect(cameras[1]).toBeChecked();
  const visibleMic=groups[1].getByRole('checkbox',{name:'ميكروفون BH-02',exact:true});
  await visibleMic.press('Space');
  await removal.getByRole('button',{name:'أخفِ الكاميرا بالفلتر'}).press('Enter');
  const clear=removal.getByRole('button',{name:'ألغِ تحديد المخفي عند الأب',exact:true});
  await expect(clear).toBeEnabled();
  await clear.press('Enter');
  await expect(clear).toBeFocused();
  await expect(clear).toHaveAttribute('aria-disabled','true');
  await expect(visibleMic).toBeChecked();
  await removal.getByRole('button',{name:'أظهر الكاميرا من جديد'}).press('Enter');
  await expect(cameras[1]).not.toBeChecked();
  await expect(visibleMic).toBeChecked();
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('react-components-state')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted ZIPs preserve the unmount explanation but make no claim of interactive execution',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/react-components-state/lesson.html').href);
      await reader.locator('#archive-example-link-react-list-key-identity').press('Enter');
      const written=reader.locator('#react-list-key-identity').locator('..');
      await expect(written).toContainText('أُزيل المكوّن ففقد تحديده المحلي');
      await expect(written).toContainText('الأب الذي لم يُزل يحتفظ بمعرّف الكاميرا المحدد');
      await expect(written).toContainText('العدد المخفي من 1 إلى 0، الميكروفون يبقى محددًا');
      await expect(written).toContainText('حزمة المصادر أعلاه تخص تجربة تغيير الترتيب الأولى فقط');
      await expect(written.locator('.archive-online-reference').filter({hasText:route+'#react-row-key-practice'})).toHaveCount(1);
      await expect(reader.locator('#row-key-removal')).toHaveCount(0);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

async function freeLoopbackPort(): Promise<number> {
  const listener = createServer();
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const address = listener.address();
  if (!address || typeof address === 'string') throw new Error('No TCP address');
  const port = address.port;
  await new Promise<void>((resolveClose, reject) => listener.close(err => err ? reject(err) : resolveClose()));
  return port;
}

test('the exact downloaded React page runs in an isolated prepared Next training project', async ({ page, browser }) => {
  test.skip(process.env.AI_NEXT_BUILD_LAB !== '1', 'Opt in to an isolated Next production build.');
  test.setTimeout(150000);
  await page.goto(route + '#react-list-key-identity');
  const source = await page.locator('#react-list-key-identity').locator('..').locator('pre code').last().textContent();
  expect(source).toContain('export default function Page()');
  const root = mkdtempSync(join(tmpdir(), 'course-react-keys-'));
  const modules = resolve(process.cwd(), 'node_modules');
  const next = join(modules, 'next', 'dist', 'bin', 'next');
  const dependencies = Object.fromEntries(['next', 'react', 'react-dom'].map(name => [
    name, JSON.parse(readFileSync(join(modules, name, 'package.json'), 'utf8')).version,
  ]));
  const env: NodeJS.ProcessEnv = { PATH: process.env.PATH!, HOME: root, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' };
  try {
    const downloadLink = page.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: react-row-keys-sources.zip', exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
    expect(extracted.status, extracted.stderr).toBe(0);
    symlinkSync(modules, join(root, 'node_modules'), 'dir');
    writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, dependencies }));
    writeFileSync(join(root, 'next.config.mjs'), 'export default { experimental: { cpus: 2 } };\n');
    writeFileSync(join(root, 'app', 'layout.jsx'), 'export default function Layout({children}) { return <html lang="ar" dir="rtl"><body>{children}</body></html> }\n');
    expect(readFileSync(join(root, 'app', 'page.jsx'), 'utf8')).toBe(source);
    const build = spawnSync(process.execPath, [next, 'build'], { cwd: root, env, encoding: 'utf8', timeout: 75000 });
    expect(build.status, build.stdout + '\n' + build.stderr).toBe(0);
    const port = await freeLoopbackPort();
    const url = 'http://127.0.0.1:' + port;
    const server = spawn(process.execPath, [next, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
      cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let logs = '';
    server.stdout.on('data', chunk => logs += String(chunk));
    server.stderr.on('data', chunk => logs += String(chunk));
    const exited = once(server, 'exit');
    const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
    try {
      await expect.poll(async () => {
        if (server.exitCode !== null) throw new Error(logs);
        try { return (await fetch(url)).status; } catch { return 0; }
      }, { timeout: 20000 }).toBe(200);
      const fixture = await context.newPage();
      await fixture.goto(url);
      // A controlled checkbox event must survive hydration before the test observes it.
      const position = fixture.getByRole('group', { name: 'الموقع', exact: true });
      const identity = fixture.getByRole('group', { name: 'المعرّف', exact: true });
      const camera = (group: typeof position) => group.getByRole('checkbox', { name: /BH-01/ });
      const mic = (group: typeof position) => group.getByRole('checkbox', { name: /BH-02/ });
      for (const group of [position, identity]) {
        await expect(camera(group)).not.toBeChecked();
        await camera(group).press('Space');
        await expect(camera(group)).toBeChecked();
      }
      const swap = fixture.getByRole('button', { name: 'بدّل الترتيب' });
      await swap.press('Enter');
      await expect(fixture.getByRole('status')).toContainText('BH-02 → BH-01');
      await expect(position.getByRole('checkbox').first()).toHaveAccessibleName(/BH-02/);
      await expect(identity.getByRole('checkbox').first()).toHaveAccessibleName(/BH-02/);
      await expect(mic(position)).toBeChecked();
      await expect(camera(position)).not.toBeChecked();
      await expect(camera(identity)).toBeChecked();
      await expect(mic(identity)).not.toBeChecked();
      await swap.press('Enter');
      await expect(camera(position)).toBeChecked();
      await expect(camera(identity)).toBeChecked();
      await swap.press('Enter');
      await fixture.getByRole('button', { name: 'ابدأ من جديد' }).press('Enter');
      await expect(fixture.getByRole('status')).toContainText('BH-01 → BH-02');
      for (const group of [position, identity]) {
        await expect(camera(group)).not.toBeChecked();
        await expect(mic(group)).not.toBeChecked();
      }
      expect(await fixture.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
      if (server.exitCode === null) server.kill('SIGTERM');
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([exited, new Promise<void>(done => { timer = setTimeout(done, 4000); })]);
      } finally { clearTimeout(timer); }
      if (server.exitCode === null && server.signalCode === null) {
        server.kill('SIGKILL');
        await exited;
      }
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
