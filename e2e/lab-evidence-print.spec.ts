import { expect, test, type Page } from '@playwright/test';
import { copyFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { LAB_EVIDENCE_ROUNDS } from '../src/data/labEvidenceActivity';
import { LAB_EVIDENCE_PRINT_FILENAME, renderLabEvidencePrintSheet } from '../src/lib/labEvidencePrintSheet';

async function verifyHandout(page: Page, path: string, pdfPath: string) {
  expect(readFileSync(path, 'utf8')).toBe(renderLabEvidencePrintSheet());
  const local = pathToFileURL(path).href;
  const requests: string[] = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await page.goto(local);
  const rounds = page.locator('.round');
  await expect(rounds).toHaveCount(3);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  for (const [index, round] of LAB_EVIDENCE_ROUNDS.entries()) {
    const section = rounds.nth(index);
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(round.title);
    await expect(section).toContainText(round.situation);
    await expect(section).toContainText(round.question);
    await expect(section).not.toContainText(round.observation);
    await expect(section).not.toContainText(round.limitation);
    await expect(section.locator('dd .writing-line')).toHaveCount(10);
    expect(await section.locator('.writing-line').allTextContents()).toEqual(Array(await section.locator('.writing-line').count()).fill(''));
  }
  await expect(page.locator('script, form, input')).toHaveCount(0);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.screen-help')).toBeHidden();
  const printed = await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: false });
  expect(printed.subarray(0, 5).toString()).toBe('%PDF-');
  const info = spawnSync('pdfinfo', [pdfPath], { encoding: 'utf8' });
  expect(info.status, info.stderr).toBe(0);
  expect(info.stdout).toMatch(/Pages:\s+3\b/);
  expect(info.stdout).toMatch(/Page size:.*\(A4\)/);
  for (const [index, keyword] of ['Git', 'SELECT', 'SQLite'].entries()) {
    const n = String(index + 1);
    const content = spawnSync('pdftotext', ['-f', n, '-l', n, pdfPath, '-'], { encoding: 'utf8' });
    expect(content.status, content.stderr).toBe(0);
    expect(content.stdout).toContain(keyword);
  }
  expect(requests).toEqual([]);
}

for (const javaScriptEnabled of [true, false]) {
  test(`evidence auction print file is native and prints three blank A4 rounds (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-lab-evidence-auction');
      const auction = page.getByRole('region', { name: 'مزاد الدليل', exact: true });
      const print = auction.getByRole('link', { name: 'نزّل ورقة الطالب للطباعة (HTML)', exact: true });
      await expect(print).toHaveAccessibleDescription(/افتحها بالمتصفح واطبع على A4.*بدون إجابات/);
      expect((await print.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      await context.setOffline(true);
      const [download] = await Promise.all([page.waitForEvent('download'), print.press('Enter')]);
      expect(download.suggestedFilename()).toBe(LAB_EVIDENCE_PRINT_FILENAME);
      expect(downloads).toBe(1);
      const path = testInfo.outputPath(LAB_EVIDENCE_PRINT_FILENAME);
      copyFileSync((await download.path())!, path);
      const local = await context.newPage();
      await verifyHandout(local, path, testInfo.outputPath('rounds.pdf'));
    } finally { await context.close(); }
  });
}

test('the extracted materials index opens the same printable handout without the network or scripts', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click()]);
  const root = testInfo.outputPath('materials');
  const extraction = spawnSync('python3', ['-m', 'zipfile', '-e', (await download.path())!, root], { encoding: 'utf8' });
  expect(extraction.status, extraction.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/index.html').href + '#archive-local-labs');
    const link = reader.getByRole('link', { name: 'افتح ورقة الطالب للطباعة (HTML)', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const path = root + '/resources/local-labs/' + LAB_EVIDENCE_PRINT_FILENAME;
    await link.press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(path).href);
    await verifyHandout(reader, path, testInfo.outputPath('archive-rounds.pdf'));
  } finally { await context.close(); }
});

for(const javaScriptEnabled of [true,false]){
  test('three evidence auction rounds and exact related labs have native round-trip navigation (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn#learn-lab-evidence-auction');
      const auction=page.getByRole('region',{name:'مزاد الدليل',exact:true});
      const index=auction.getByRole('navigation',{name:'اختصارات جولات مزاد الدليل'});
      await expect(index.getByRole('link')).toHaveCount(3);
      let downloads=0;page.on('download',()=>downloads++);
      for(const round of LAB_EVIDENCE_ROUNDS){
        const shortcut=index.getByRole('link',{name:'الجولة '+round.position+': '+round.title,exact:true});
        expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await shortcut.press('Enter');
        await expect(page).toHaveURL('/learn#'+round.onlineAnchor);
        const heading=page.locator('#'+round.onlineAnchor);
        await expect(heading).toBeFocused();
        const card=heading.locator('..');
        await card.getByText('اكشف مفتاح الجولة '+round.position+' بعد جوابك',{exact:true}).press('Enter');
        // BidiText may space an embedded Latin token after Arabic conjunctions.
        expect((await card.locator('details').innerText()).replace(/\s+/g,'')).toContain(round.observation.replace(/\s+/g,''));
        await card.getByRole('link',{name:'راجع مختبر الموضوع '+round.number,exact:true}).press('Enter');
        await expect(page).toHaveURL('/learn/'+round.slug+'#'+round.anchor);
        await expect(page.locator('#'+round.anchor)).toBeFocused();
        const back=page.getByRole('group',{name:'جولة مزاد الدليل المرتبطة بالمختبر'}).getByRole('link',{name:'ارجع لجولة مزاد الدليل '+round.position+' عند الاتصال'});
        await expect(back).toHaveAttribute('href','/learn#'+round.onlineAnchor);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/learn#'+round.onlineAnchor);
        await expect(heading).toBeFocused();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}

for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
  test('each extracted '+kind+' lab opens its exact answer-free auction print round locally',async({page,browser},testInfo)=>{
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
    expect(unzip.status,unzip.stderr).toBe(0);
    const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const reader=await context.newPage(),network:string[]=[];
      reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
      for(const round of LAB_EVIDENCE_ROUNDS){
        await reader.goto(pathToFileURL(root+'/course/topics/'+round.slug+'/lesson.html').href+'#archive-lab-evidence');
        const link=reader.getByRole('link',{name:'افتح جولة مزاد الدليل '+round.position+' في ورقة الطالب',exact:true});
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root+'/resources/local-labs/'+LAB_EVIDENCE_PRINT_FILENAME).href+'#'+round.printAnchor);
        const heading=reader.locator('#'+round.printAnchor);
        await expect(heading).toBeFocused();
        await expect(heading).toHaveText(round.title);
        await expect(heading.locator('..')).not.toContainText(round.observation);
        await expect(heading.locator('..')).not.toContainText(round.limitation);
        await expect(heading.locator('..').locator('.writing-line')).toHaveCount(round.position===3?11:10);
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      expect(network).toEqual([]);
    }finally{await context.close();}
  });
}

for (const javaScriptEnabled of [true,false]) {
  test('sequential evidence rounds can be reviewed without revealing answers or recording progress (scripts '+javaScriptEnabled+')', async ({browser,baseURL}) => {
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page=await context.newPage();
      await page.goto('/learn#learn-lab-evidence-auction');
      const auction=page.getByRole('region',{name:'مزاد الدليل',exact:true});
      const index=auction.getByRole('navigation',{name:'اختصارات جولات مزاد الدليل'});
      const before=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
      let downloads=0;page.on('download',()=>downloads++);
      await index.getByRole('link').first().press('Enter');
      for (const [i,round] of LAB_EVIDENCE_ROUNDS.entries()) {
        const heading=page.locator('#'+round.onlineAnchor);
        const card=heading.locator('..');
        await expect(heading).toBeFocused();
        await expect(card.locator('details')).not.toHaveAttribute('open','');
        const nav=card.getByRole('navigation',{name:'التنقل من الجولة '+round.position,exact:true});
        const next=LAB_EVIDENCE_ROUNDS[i+1];
        const prev=LAB_EVIDENCE_ROUNDS[i-1];
        const indexLink=nav.getByRole('link',{name:'ارجع لاختصارات الجولات',exact:true});
        await expect(indexLink).toHaveAttribute('href','#lab-evidence-round-index');
        if(prev)await expect(nav.getByRole('link',{name:'الجولة السابقة: '+prev.title,exact:true})).toHaveAttribute('href','#'+prev.onlineAnchor);
        else await expect(nav.getByRole('link',{name:/الجولة السابقة/})).toHaveCount(0);
        const forward=next?nav.getByRole('link',{name:'الجولة التالية: '+next.title,exact:true}):nav.getByRole('link',{name:'انتقل للختام الخاص',exact:true});
        expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await forward.press('Enter');
        await expect(page).toHaveURL('/learn#'+(next?.onlineAnchor??'lab-evidence-private-exit'));
      }
      await expect(page.locator('#lab-evidence-private-exit')).toBeFocused();
      const exit=auction.getByRole('complementary',{name:'ختام خاص غير مُقيّم'});
      await expect(exit).toContainText('الموقع لا يطلب إجابات');
      await exit.getByRole('link',{name:'ارجع لاختصارات الجولات',exact:true}).press('Enter');
      await expect(index).toBeFocused();
      await index.getByRole('link').last().press('Enter');
      const third=page.locator('#'+LAB_EVIDENCE_ROUNDS[2].onlineAnchor).locator('..');
      await third.getByRole('link',{name:'الجولة السابقة: '+LAB_EVIDENCE_ROUNDS[1].title,exact:true}).press('Enter');
      await expect(page.locator('#'+LAB_EVIDENCE_ROUNDS[1].onlineAnchor)).toBeFocused();
      const keys=auction.locator('article details');
      await expect(keys).toHaveCount(3);
      for(const key of await keys.all())await expect(key).not.toHaveAttribute('open','');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(before);
      expect(downloads).toBe(0);
    } finally {await context.close();}
  });
}
