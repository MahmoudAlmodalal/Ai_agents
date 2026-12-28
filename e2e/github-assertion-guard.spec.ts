import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readdirSync} from 'node:fs';

const route='/learn/github-docs-collaboration';
const ids=['github-detached-commit-proof','github-tree-identity-proof'];
const refused='Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.';

test('both Git proof labs refuse explicit optimization and inherited optimization before creating a repository',async({page},testInfo)=>{
  const root=testInfo.outputPath('isolated-optimization');
  mkdirSync(root,{recursive:true});
  const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
  const before=readdirSync(root);
  for(const id of ids){
    await page.goto(route+'#'+id);
    const lab=page.locator('section[aria-labelledby="'+id+'"]');
    const source=(await lab.locator('pre code').textContent())!;
    await expect(lab).toContainText('PYTHONOPTIMIZE');
    await expect(lab).toContainText('الفحوص لم تُنفّذ');
    for(const [flags,extra] of [
      [['-O'],{}],
      [[],{PYTHONOPTIMIZE:'1'}],
      [[],{PYTHONOPTIMIZE:'2'}],
    ] as const){
      // Intentionally no -I or -E: those would ignore inherited PYTHONOPTIMIZE.
      for(const code of [
        source,
        // Fail with a distinct message if the lab tries to create any temp repo.
        'import tempfile\ndef forbidden(*args, **kwargs):\n    raise RuntimeError("unexpected temporary repository creation")\ntempfile.TemporaryDirectory = forbidden\n'+source,
      ]){
        const result=spawnSync('python3',[...flags,'-B','-c',code],{
          env:{...env,...extra},cwd:root,encoding:'utf8',timeout:15000,
        });
        expect(result.status,result.stderr).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr.trim()).toBe(refused);
        expect(readdirSync(root)).toEqual(before);
      }
    }
    const ordinary=spawnSync('python3',['-B','-c',source],{env,cwd:root,encoding:'utf8',timeout:30000});
    expect(ordinary.status,ordinary.stderr).toBe(0);
    expect(ordinary.stdout).toMatch(/no remote, (?:no push, no deployment|merge, push or deployment)/);
    expect(readdirSync(root)).toEqual(before);
  }
});
