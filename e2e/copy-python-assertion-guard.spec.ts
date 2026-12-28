import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readdirSync} from 'node:fs';

// Digests of the ordinary reference runs before protecting the course
// snippets; the associated domain-specific specs check the actual rows.
const cases=[
  ["relational-erd-design","erd-one-to-one-proof","receipt_cardinality_lab.py","840c085e448ff5556ee42d295a2a854bc347a4f3c71dde566e02a2710bf1cd1c"],
  ["relational-erd-design","erd-optional-pair-proof","optional_pair_lab.py","0e983f0450148d1389a84b247c6a7bff719c5226ffd4a4bdaf3ebfeed793209c"],
  ["relational-erd-design","erd-partial-unique-proof","active_assignment_lab.py","aa849658dbd8a180ee92f75f9651412c113f61fc36d1d682c24e3598c958477a"],
  ["redis-optional-infrastructure","cache-late-refill-proof","cache_late_fill_lab.py","8a39851814f8a0d6f92bb08c52e6acce493d88cceda6711dbde754790c124de0"],
  ["redis-optional-infrastructure","cache-shared-miss-proof","cache_shared_miss_lab.py","aaf07be3fbedfbcacdf964bf64ac888fea9695a61acc875b1c811c6c631b307c"],
  ["redis-optional-infrastructure","cache-confirmed-absence-proof","negative_cache_lab.py","d368e1574dc805a47aca999156045c092135a364ed04090eca99973311255b62"],
  ["redis-optional-infrastructure","cache-filter-key-proof","cache_filter_key_lab.py","15db305c0d9ac531683809b60413878ed454521e9fbee6201a406b998d9b976e"],
  ["redis-optional-infrastructure","cache-schema-version-proof","cache_schema_version_lab.py","25ba7b57f15c99de5de443d6aa1c051716eb6daac112adfb7f06e8a1b329abf7"],
  ["auth-permissions","auth-cache-scope-proof","protected_cache_demo.py","20f589ac349b84265009e919eb1da38af395e9cec158302bd56caffc87a44baa"],
] as const;
const message='Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.';
const guard='if not __debug__:\n    raise SystemExit("'+message+'")\n';
const trap='import sqlite3, asyncio, tempfile\ndef forbidden(*args, **kwargs):\n    raise RuntimeError("fixture should not start")\nsqlite3.connect = forbidden\nasyncio.run = forbidden\ntempfile.TemporaryDirectory = forbidden\n';

for(const [slug,id,filename,digest] of cases){
  test('copy-only Python evidence refuses disabled assertions: '+filename,async({page},testInfo)=>{
    const root=testInfo.outputPath('isolated-fixture');
    mkdirSync(root,{recursive:true});
    const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
    await page.goto('/learn/'+slug+'#'+id);
    const lab=page.locator('section[aria-labelledby="'+id+'"]');
    await expect(lab.locator('.code-header .code-lang')).toContainText(filename);
    await expect(lab).toContainText('PYTHONOPTIMIZE');
    await expect(lab).toContainText('«لم يُنفّذ»، لا نجاحًا');
    await expect(lab.locator('a[download="'+filename+'"]')).toHaveCount(0);
    const source=(await lab.locator('pre.code-content code').textContent())!;
    expect(source.startsWith(guard)).toBe(true);
    if(filename==='active_assignment_lab.py'){
      expect(source).toContain('inserted = insert(db, attempts[3])\n        assert inserted');
      expect(source).not.toContain('assert insert(');
    }
    if(filename==='cache_shared_miss_lab.py'){
      expect(source).toContain('recovered = await get()');
      expect(source).toContain('hit = await get()');
      expect(source).not.toContain('assert await get()');
    }
    for(const [flags,extra] of [
      [['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]
    ] as const){
      // Do not use -I or -E: they suppress a caller's PYTHONOPTIMIZE.
      for(const code of [source,trap+source]){
        const result=spawnSync('python3',[...flags,'-B','-c',code],{
          env:{...env,...extra},cwd:root,encoding:'utf8',timeout:20000
        });
        expect(result.status,result.stderr).toBe(1);
        expect(result.stdout).toBe('');
        expect(result.stderr.trim()).toBe(message);
        expect(readdirSync(root)).toEqual([]);
      }
    }
    const ordinary=spawnSync('python3',['-B','-c',source],{env,cwd:root,encoding:'utf8',timeout:20000});
    expect(ordinary.status,ordinary.stderr).toBe(0);
    expect(ordinary.stderr).toBe('');
    expect(createHash('sha256').update(ordinary.stdout).digest('hex')).toBe(digest);
    expect(readdirSync(root)).toEqual([]);
  });
}
