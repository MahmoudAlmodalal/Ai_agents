import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/github-docs-collaboration';
const id='github-stale-remote-proof';
const title='مختبر: ليش رفض Git الرفع مع إن origin يبدو قديمًا؟';
function run(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "Before fetch: cached A; remote B; local C",
    "Push rejected: remote B and local C preserved",
    "After fetch: local only 1; remote only 1",
    "Both changes inspectable; no merge or force push",
    "Dry-run exit 0: review ref absent; remote training still B",
    "Explicit local push: review ref C; SRS verified; training still B",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('stale remote tracking and rejected push at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      for(const [before,after,diagnostic] of [
        ['    git(bob, "push", "origin", "training")\n','','AssertionError'],
        ['"push", "--dry-run", "origin", "HEAD:" + review','"push", "origin", "HEAD:" + review','dry run wrote ref'],
        ['git(alice, "push", "origin", "HEAD:" + review)','git(alice, "push", "--dry-run", "origin", "HEAD:" + review)','AssertionError'],
      ] as const){
        const mutation=source.replace(before,after);
        expect(mutation).not.toBe(source);
        const failed=spawnSync('python3',['-I','-c',mutation],{
          env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
        });
        expect(failed.status).not.toBe(0);
        expect(failed.stderr).toContain(diagnostic);
      }
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('الطرف البعيد لا يزال B');
      await expect(lab.locator('details')).toContainText('HEAD بقي C');
      await expect(lab.locator('details')).toContainText('التعديلين');
      await expect(lab.locator('details')).toContainText('لا ينشئ مرجعًا');
      await expect(lab).toContainText('ليس اختبارًا لصلاحيات GitHub');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر المرجع البعيد القديم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لفحص الفرع البعيد الصحيح'}).press('Enter');
      await expect(page.locator('#github-remote-branch-evidence')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the stale remote tracking example',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/github-docs-collaboration/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الطرف البعيد لا يزال B');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
