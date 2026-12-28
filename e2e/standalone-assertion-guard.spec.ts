import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync,mkdirSync,readdirSync,writeFileSync} from 'node:fs';
import {STANDALONE_PYTHON_LABS} from '../src/data/standalonePythonLabs';

const samples=STANDALONE_PYTHON_LABS.slice(0,14);
const message='Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.';
for(const sample of samples)test('downloaded core Python evidence lab refuses optimized interpreter: '+sample.filename,async({page},testInfo)=>{
  const root=testInfo.outputPath('local-run');
  mkdirSync(root,{recursive:true});
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/'+sample.slug+'#'+sample.anchor);
  const lab=page.locator('section[aria-labelledby="'+sample.anchor+'"]');
  const source=(await lab.locator('pre code').textContent())!;
  await expect(lab).toContainText('PYTHONOPTIMIZE');
  await expect(lab).toContainText('الفحوص لم تُنفّذ');
  const [file]=await Promise.all([page.waitForEvent('download'),lab.locator('a[download="'+sample.filename+'"]').press('Enter')]);
  expect(file.suggestedFilename()).toBe(sample.filename);
  expect(readFileSync(await file.path(),'utf8')).toBe(source);
  const path=root+'/'+sample.filename;
  writeFileSync(path,readFileSync(await file.path()));
  const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
  const before=readdirSync(root);
  for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
    const result=spawnSync('python3',[...flags,'-B',path],{env:{...env,...extra},cwd:root,encoding:'utf8',timeout:15000});
    expect(result.status,result.stderr).toBe(1);
    expect(result.stdout).toBe('');
    expect(result.stderr.trim()).toBe(message);
    expect(readdirSync(root)).toEqual(before);
  }
  const ordinary=spawnSync('python3',['-B',path],{env,cwd:root,encoding:'utf8',timeout:15000});
  expect(ordinary.status,ordinary.stderr).toBe(0);
  const expected=sample.filename==='fk_lab.py'?'required_items':(['class_operation_lab.py','screen_inventory_lab.py'].includes(sample.filename)?'implementation-test=not-run':sample.filename==='reference_refinement_lab.py'?'stitch-run=not-run':'product-test=not-run');
  expect(ordinary.stdout).toContain(expected);
  expect(ordinary.stderr).toBe('');
  expect(readdirSync(root)).toEqual(before);
});
