import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readdirSync,readFileSync} from 'node:fs';

const groups=[
  ['github-docs-collaboration',['github-detached-commit-proof','github-tree-identity-proof','github-squash-snapshot-proof','github-stale-remote-proof','github-diverged-diff-proof','github-conflict-review-proof','github-revert-scope-proof','github-bisect-skip-proof','github-cherry-pick-history-proof','github-stash-scope-proof']],
  ['ai-coding-agent',['agent-path-scope-proof']],
  ['agent-skills',['skill-worktree-evidence-proof']],
  ['project-handoff-package',['handoff-clean-clone-proof','handoff-archive-attribute-proof','handoff-submodule-proof','handoff-executable-mode-proof']],
] as const;
const refused='Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.';

for(const [slug,ids] of groups)test('all reviewed Git proof labs refuse explicit and inherited optimization before creating a repository on '+slug,async({page},testInfo)=>{
  const root=testInfo.outputPath('isolated-optimization');
  mkdirSync(root,{recursive:true});
  const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
  const before=readdirSync(root);
  for(const id of ids){
    await page.goto('/learn/'+slug+'#'+id);
    const lab=page.locator('section[aria-labelledby="'+id+'"]');
    const source=(await lab.locator('pre code').textContent())!;
    if(id==='handoff-clean-clone-proof'){
      const [file]=await Promise.all([page.waitForEvent('download'),lab.locator('a[download="handoff_clone_lab.py"]').press('Enter')]);
      expect(file.suggestedFilename()).toBe('handoff_clone_lab.py');
      expect(readFileSync(await file.path(),'utf8')).toBe(source);
    }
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
    expect(ordinary.stdout.trim()).not.toBe('');
    expect(ordinary.stderr).toBe('');
    expect(readdirSync(root)).toEqual(before);
  }
});
