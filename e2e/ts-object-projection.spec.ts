import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const slug = 'typescript-types';
const route = '/learn/' + slug;
const id = 'ts-object-projection-proof';
const title = 'مختبر TypeScript: النوع يذكر حقلين، ليش JSON فيه ثلاثة؟';

function compile(source: string) {
  const root = mkdtempSync(join(tmpdir(), 'course-card-projection-'));
  try {
    const input = join(root, 'card_projection_lab.ts');
    const output = join(root, 'out/card_projection_lab.js');
    writeFileSync(input, source, 'utf8');
    const tsc = resolve('node_modules/typescript/bin/tsc');
    const options = { env: { NODE_ENV: 'test' as const, PATH: process.env.PATH! }, encoding: 'utf8' as const, timeout: 30000 };
    const result = spawnSync(process.execPath, [tsc,'--strict','--target','ES2022','--module','commonjs','--skipLibCheck','--noEmitOnError','--outDir',join(root,'out'),input],options);
    const emitted = existsSync(output);
    const runtime = result.status === 0 && emitted ? spawnSync(process.execPath,[output],options) : null;
    return { result, emitted, runtime };
  } finally { rmSync(root,{ recursive: true, force: true }); }
}

function verify(source: string) {
  const base = compile(source);
  expect(base.result.status,base.result.stdout+base.result.stderr).toBe(0);
  expect(base.emitted).toBe(true);
  expect(base.runtime?.status,base.runtime?.stderr).toBe(0);
  expect(base.runtime?.stderr).toBe('');
  expect(base.runtime?.stdout.trim().split('\n')).toEqual([
    'annotated and satisfies refer to original: true',
    'annotated: {"id":"BH-01","name":"Meter","internalNote":"TRAINING-ONLY"}',
    'satisfies: {"id":"BH-01","name":"Meter","internalNote":"TRAINING-ONLY"}',
    'projected: {"id":"BH-01","name":"Meter"}',
    'Synthetic objects only; API and permissions NOT RUN',
  ]);
  const direct = source.replace('// const direct: Card', 'const direct: Card');
  expect(direct).not.toBe(source);
  const badLiteral = compile(direct);
  expect(badLiteral.result.status).not.toBe(0);
  expect(badLiteral.result.stdout+badLiteral.result.stderr).toContain('TS2353');
  expect(badLiteral.result.stdout+badLiteral.result.stderr).toContain('internalNote');
  expect(badLiteral.emitted).toBe(false);
  expect(badLiteral.runtime).toBeNull();
  for (const [replacement, output] of [
    ['const explicit: Card = { ...full };','projected: {"id":"BH-01","name":"Meter","internalNote":"TRAINING-ONLY"}'],
    ['const explicit: Card = { id: full.id, name: full.id };','projected: {"id":"BH-01","name":"BH-01"}'],
  ]) {
    const changed = source.replace('const explicit: Card = { id: full.id, name: full.name };', replacement);
    expect(changed).not.toBe(source);
    const badRuntime = compile(changed);
    expect(badRuntime.result.status,badRuntime.result.stdout+badRuntime.result.stderr).toBe(0);
    expect(badRuntime.emitted).toBe(true);
    expect(badRuntime.runtime?.status).not.toBe(0);
    expect(badRuntime.runtime?.stderr).toContain('Error: '+output);
  }
}

for (const javaScriptEnabled of [true,false]) {
  test('actual TS structural compatibility is not runtime JSON projection scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('الانتشار ينسخ الحقول الإضافية كذلك');
      await expect(lab.locator('details')).toContainText('لا تشغّل ملف إخراج قديم');
      await expect(lab).toContainText('إذا وصل الحقل إلى المتصفح فقد وصل بالفعل');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر حقول كائن TypeScript'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص شكل البيانات الواردة'}).press('Enter');
      await expect(page.locator('#ts-runtime-input-example')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted archives preserve TypeScript object projection and independent compiler/runtime evidence',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(), network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre.code-content code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الانتشار ينسخ الحقول الإضافية كذلك');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('التوافق البنيوي لا يحذف الخصائص الفعلية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});
