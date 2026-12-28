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
  ["services-selectors","services-conditional-stock-proof","conditional_stock.py","fa0029890d95c6753a187eaa8b651d53f2e8483e31063f74962f45af2123532c"],
  ["services-selectors","services-outbox-retry-proof","outbox_lab.py","37d8a97034aa602dc6d2e0d5c04082ce6b911bc94f78b8104ff3e942c4dd61c9"],
  ["services-selectors","services-seed-conflict-proof","seed_conflict_lab.py","54ba6852738fe97a5d25456aa56f8f9040c97ea1ccf0034e2f84e24a600a3f31"],
  ["services-selectors","services-batch-atomicity-proof","batch_atomicity_lab.py","93cba9d27bab283aa37713448d1734a90f434a42513c032d0b74b09275233d0b"],
  ["services-selectors","services-replay-atomicity-proof","replay_atomicity_lab.py","77a1420ab87f4553c4faa895311ab581219375297959283d96ed9ff81dacba97"],
  ["services-selectors","services-read-failure-proof","selector_read_failure_lab.py","2b6eeff82a77568be9a21f7829ce660f5decbcacfb64cabd1f251cded0eaaa85"],
  ["database-performance-engineering","db-join-aggregate-proof","join_aggregate_lab.py","e8f2837b8e297bfb42e6d1b493fed913da15b03bd2ba5decdd9819d3dcb4e2d1"],
  ["database-performance-engineering","db-weighted-mean-proof","weighted_mean_lab.py","3c3cf35fbe8e28affd5537c0b50337cc13fc020065ae70487c34757644168749"],
  ["database-performance-engineering","db-null-exclusion-proof","null_exclusion_lab.py","ff5e0023e511ccb13a54c8627581ee3f2a92d2b1401b362f9da81a8e5c652edd"],
  ["database-performance-engineering","db-left-join-filter-proof","outer_join_lab.py","82b8e777e5ebab2a77c51ae8e6a17f10417774644da8cc09978e51d0a7ecc117"],
  ["database-performance-engineering","db-literal-like-proof","literal_search_lab.py","527acde5970506fb32198dba32fe7fba09e73cfcaba9fc423e135cd8fe78de42"],
  ["database-performance-engineering","db-latest-reading-proof","latest_reading_lab.py","a49e89a80ca8b5db121336c40fa0cb77b32c311e7885ce84aef42da1cfe514e3"],
  ["database-performance-engineering","db-order-contract-proof","order_contract_lab.py","b720c84f6cb4e678ec8b9763320052c8ea548f1a376a0b86b8942f34b3147ceb"],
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
    if(filename==='replay_atomicity_lab.py'){
      expect(source.match(/observed = submit\(/g)).toHaveLength(5);
      expect(source).not.toMatch(/assert submit\(/);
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
    const normalized=ordinary.stdout.replace(/^SQLite \d+\.\d+\.\d+\n/,'SQLite VERSION\n');
    expect(createHash('sha256').update(normalized).digest('hex')).toBe(digest);
    expect(readdirSync(root)).toEqual([]);
  });
}
