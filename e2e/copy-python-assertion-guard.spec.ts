import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readdirSync} from 'node:fs';

// Digests of the ordinary reference runs before protecting the course
// snippets; the associated domain-specific specs check the actual rows.
const cases=[
  ["database-performance-engineering","db-sort-field-proof","order_field_lab.py","a08fcdf997e154549d3fa951f142bd3c988f47e64f0d8dedfe765045f30f8826"],
  ["fastapi-backend","fastapi-alias-contract-proof","fastapi_alias_contract_lab.py","9d1fea3794c54b38a521ecb9f8e8b1ee9e56de54506229e726309d8be5ccae63"],
  ["fastapi-backend","fastapi-background-proof","fastapi_background_lab.py","e43878ee41e90a0f937ceb90a8e92b1b1c3b1822ab866aad331944c2680fb2da"],
  ["django-backend","django-delete-policy-proof","django_delete_policy_lab.py","a18ab9fa472f69ee63d05b36f8beeea0599a01a517e822c053576f537d911f5c"],
  ["django-backend","django-historical-model-proof","django_historical_model_lab.py","053bf81739b6629d033dafea4a0dc80a6e381afbe1bdf17561669203f277f898"],
  ["django-backend","django-related-filter-proof","django_related_filter_lab.py","55e573d2e2473d371b39d5817f486af1875986d2c758285a2bdf7b64ff91d7e8"],
  ["relational-erd-design","erd-quantity-storage-proof","quantity_storage_lab.py","1babcc7abf2347cb9736eb7f60fb25af97cf27019cbd85d8a22c440b50e77c30"],
  ["relational-erd-design","erd-one-to-one-proof","receipt_cardinality_lab.py","840c085e448ff5556ee42d295a2a854bc347a4f3c71dde566e02a2710bf1cd1c"],
  ["relational-erd-design","erd-optional-pair-proof","optional_pair_lab.py","0e983f0450148d1389a84b247c6a7bff719c5226ffd4a4bdaf3ebfeed793209c"],
  ["relational-erd-design","erd-partial-unique-proof","active_assignment_lab.py","aa849658dbd8a180ee92f75f9651412c113f61fc36d1d682c24e3598c958477a"],
  ["redis-optional-infrastructure","cache-late-refill-proof","cache_late_fill_lab.py","8a39851814f8a0d6f92bb08c52e6acce493d88cceda6711dbde754790c124de0"],
  ["redis-optional-infrastructure","cache-shared-miss-proof","cache_shared_miss_lab.py","973be45d8e8dde8035a6de4ea74d8835e77cb34f1a797066305ead3aa76be77b"],
  ["redis-optional-infrastructure","cache-confirmed-absence-proof","negative_cache_lab.py","4147fe341880f15c8d7995affc834734ba197ad8477018ef0bd85e8c90fb5fc6"],
  ["redis-optional-infrastructure","cache-filter-key-proof","cache_filter_key_lab.py","4f1ca02463d2690eff7f29e081cb1cbf589616785faee8005ec20f4b4fbb8ed8"],
  ["redis-optional-infrastructure","cache-schema-version-proof","cache_schema_version_lab.py","b0ac4189f3377e2d3312cf7ff926408a0c4ac57bbb5c8f209802f93a46d2c282"],
  ["auth-permissions","auth-cache-scope-proof","protected_cache_demo.py","be9dce3e30e11d6d1dc52bbc17b2c8d300184de675a2b6a5c46728669bdab912"],
  ["services-selectors","services-wal-snapshot-proof","wal_snapshot_lab.py","3d64efc0d9f6922d7281576876bf04f5cf2822fd3f6d0b934c0aaf9df5df5ce1"],
  ["services-selectors","services-conditional-stock-proof","conditional_stock.py","fa0029890d95c6753a187eaa8b651d53f2e8483e31063f74962f45af2123532c"],
  ["services-selectors","services-outbox-retry-proof","outbox_lab.py","37d8a97034aa602dc6d2e0d5c04082ce6b911bc94f78b8104ff3e942c4dd61c9"],
  ["services-selectors","services-seed-conflict-proof","seed_conflict_lab.py","54ba6852738fe97a5d25456aa56f8f9040c97ea1ccf0034e2f84e24a600a3f31"],
  ["services-selectors","services-replace-relation-proof","replace_relation_lab.py","f404ecdcc0849c61832bd858b57bcc42711fbf5ffe9c97179dbedbb773ba04d7"],
  ["services-selectors","services-batch-atomicity-proof","batch_atomicity_lab.py","e919c8caf2be88dfe91b04725bd1b2ff555f9397491a240f35b3b5bd56efafac"],
  ["services-selectors","services-replay-atomicity-proof","replay_atomicity_lab.py","77a1420ab87f4553c4faa895311ab581219375297959283d96ed9ff81dacba97"],
  ["services-selectors","services-read-failure-proof","selector_read_failure_lab.py","2b6eeff82a77568be9a21f7829ce660f5decbcacfb64cabd1f251cded0eaaa85"],
  ["database-performance-engineering","db-union-event-identity-proof","union_event_identity_lab.py","fbe15a208f252cbc60309ce077970f5f70c5bcd89ebe8c29a3f95bd3879c2639"],
  ["database-performance-engineering","db-join-aggregate-proof","join_aggregate_lab.py","75e25533d2e1f712a41859c65e71dd745a5b771ea7b27f6bf4088c7e45caa5d3"],
  ["database-performance-engineering","db-weighted-mean-proof","weighted_mean_lab.py","6f16452f34fa985c98291d3985d6a014475aa2a0db733e70e1ca28b1ba9ac27c"],
  ["database-performance-engineering","db-null-exclusion-proof","null_exclusion_lab.py","ff5e0023e511ccb13a54c8627581ee3f2a92d2b1401b362f9da81a8e5c652edd"],
  ["database-performance-engineering","db-left-join-filter-proof","outer_join_lab.py","dc5b297a1ebb9814bce2d054d64846d830251f1cc618e2ab5fd417eaa5a91b50"],
  ["database-performance-engineering","db-literal-like-proof","literal_search_lab.py","493813baf57aec55510be336a13923457fb8422b7c3f07ea3572e60b6b1646ef"],
  ["database-performance-engineering","db-latest-reading-proof","latest_reading_lab.py","a49e89a80ca8b5db121336c40fa0cb77b32c311e7885ce84aef42da1cfe514e3"],
  ["database-performance-engineering","db-order-contract-proof","order_contract_lab.py","52f928efd33be5371eb31a5738ed5b292de530c7d4590b1dc5e6d24f08fd3f11"],
  ["python-backend-foundation","python-decimal-policy-proof","decimal_policy_lab.py","67681240eea73af390fcc21b3a537bd354ad2faf3df862ca464331bddfff088e"],
  ["python-backend-foundation","python-unicode-search-proof","unicode_search_lab.py","87d5b351529aaa83c3817f9558fe13151d914643a51b00c3ac16274ce9e777c9"],
  ["python-backend-foundation","python-key-identity-proof","key_identity_lab.py","8c6d1030a4b627c9bd4989125151a05bf2c0d1dd6e6468de2c140364d3a4882c"],
  ["python-backend-foundation","python-csv-roundtrip-proof","csv_roundtrip_lab.py","a2d8ec857e06ff6a3b4376a14b5b2bd5261fe14a93a3933949d26d264869f110"],
  ["python-backend-foundation","python-csv-literal-cells-proof","csv_literal_cells_lab.py","48f6df564f9d4334f52599f929553d92d027c1f33b3641b4dc6397a308179fea"],
  ["python-backend-foundation","python-csv-null-contract-proof","csv_null_contract_lab.py","4531ac92b4603d35943b183956be88dcaf40ba0bee93a1b29c2e3e4fa4ccc36a"],
  ["python-backend-foundation","python-iterator-validation-proof","iterator_validation_lab.py","60cd24de31348e5345d13e7385f2dbcbdb0937c7f0bb1ca569d677774dc3f85b"],
  ["python-backend-foundation","python-async-task-scope-proof","async_task_scope_lab.py","e67790c6fb5d24eab677682bd97e413a9387cae639a789408f9016ac73fff25e"],
  ["python-backend-foundation","python-task-context-proof","task_context_lab.py","8356607ff15c43cdeb1d4b35211d03df06529a27b330ad01f5fbe6ca4c66ae51"],
  ["python-backend-foundation","python-zip-identity-proof","zip_identity_lab.py","fac176f9afb4baa2186a4815df4cb50ecf6f441bfd52c4fe77d2bed99cf7e62d"],
  ["python-backend-foundation","python-mutable-default-proof","mutable_default_lab.py","4d79114b71cb63f6eb684a4b5a29c6d69b3b117333d5b43baa3ba63e1c71e41b"],
  ["python-backend-foundation","python-runtime-mode-proof","runtime_mode_lab.py","06f85e39dead56d7d20a25141fdecb7454cb5a9139d2efacb311df82b4b54490"],
  ["ai-coding-agent","agent-process-evidence-proof","agent_process_evidence_lab.py","80c94026b47cd1f1648f479b36c495e4b68fec1b17d69beacbeda0df5dffbb24"],
  ["ai-coding-agent","agent-stop-effect-proof","agent_stop_effect_lab.py","43ef4f2d9a9e82ef5d5d5de73abd93b5b51d262901e3d26395867ed8f14f866a"],
  ["ai-coding-agent","agent-read-revision-proof","agent_read_evidence_lab.py","0c0cc0a7980b6b0146db041fd92f855a09f4d910ce6e9f583fdcfa86b046450b"],
  ["google-ai-studio","mock-atomic-artifact-proof","atomic_artifact_lab.py","957b08861d0bcfb5a640152b095de076886ff7132c420e4cdd82ebebd161a306"],
  ["project-handoff-package","handoff-archive-preflight-proof","handoff_archive_preflight_lab.py","2a12e2b25621ec92f86079ef15a3e59b721d93fb0f01847da018f94e5b08ab0e"],
  ["backend-architecture-api-contracts","api-request-contract-proof","request_contract_lab.py","762eee2d084860afbcb88bf756e7174a76c7b57d6a0719ba541b1009c478ab05"],
  ["backend-architecture-api-contracts","api-replay-body-meaning-proof","replay_body_meaning_lab.py","b2d38112114afe829396073538355ebb9badfff6bd0c4b3d2c4859a5d7c001fe"],
  ["backend-architecture-api-contracts","api-list-duplicate-proof","list_contract_lab.py","1fd7526e96c2e2d6a15d800fe482d471877531aa936a63199b7e751ee9a179ee"],
  ["backend-architecture-api-contracts","api-batch-result-proof","batch_result_lab.py","b7846acfbf7e81a90b85e3df7613435d2c9cebda0fddd23a07258aa82592df9f"],
  ["mcp-protocol","mcp-rpc-correlation-proof","mcp_rpc_correlation_lab.py","93ebab730ff66349c9b29254354bd098005eb747465eb3842931c47a32cb9d75"],
  ["backend-architecture-api-contracts","api-file-byte-contract-proof","file_contract_lab.py","8bece23b40a2a633183faf0b16ef07df0e506181e2710a06d9ee4d81d70fd7bc"],
  ["django-backend","django-f-expression-proof","django_f_expression_lab.py","fc1d54311b98b820913dcbbe9a2a366d63dda0322797bf8c03f4d9de7ebc407b"],
  ["django-backend","django-create-or-compare-proof","django_create_or_compare_lab.py","14d098ada4be5cc19d6a2ba121bff7be0b7413bb65eeb24bdfe8dfec917a968a"],
  ["django-backend","django-queryset-cache-proof","django_queryset_cache_lab.py","aede9259a1ff10957b377f316564de0acff0c9d383a43682f91335b126757e04"],
  ["django-backend","django-update-invariant-proof","django_update_invariant_lab.py","99d77c9069751911e81c66449628bb39dd784dc1cab91c35a03553f7889e4a3d"],
  ["django-backend","django-bulk-conflicts-proof","django_bulk_conflicts_lab.py","d86814c739c3e4f80e860bca49da1b628eff5c73422fda3def19ba5f0c3908fe"],
  ["django-backend","django-partial-save-proof","django_partial_save_lab.py","5e11bb86696b8b8d075db2523f3c9f2053c9aec61f23a6b0540e376ccb0e6aa5"],
  ["services-selectors","services-atomic-catch-proof","atomic_catch_lab.py","c8c68db91eac2b3b018821a25ead19a6f184558c90b3c964a2f6587e60a51480"],
  ["services-selectors","services-rollback-instance-proof","django_rollback_instance_lab.py","b6bf8b21e7e49647de474d26b25dcdef384b1d06ac1996d166b97909c5ccebc4"],
  ["services-selectors","services-on-commit-proof","commit_callback_lab.py","cf0a1ce6d29f857cb0f89d397f0e5757a7e701df91479d7662a2abc35e52351b"],
  ["database-performance-engineering","db-django-prefetch-filter-proof","django_prefetch_filter_lab.py","5cc4b313d19f162c4f78abbc8ed96c5f673fd1b71e6362e60e5c4da1650ac718"],
  ["fastapi-backend","fastapi-response-boundary-proof","fastapi_response_boundary_lab.py","04299689e68226b23acd5ec7d642491fa925679212d558345872dba9b79ead2a"],
  ["fastapi-backend","fastapi-partial-patch-proof","fastapi_patch_lab.py","52794a2b109985b75bb5956bd27ed19263c6a5bfd5eee51a84bd961ca493ed50"],
  ["fastapi-backend","fastapi-merged-invariant-proof","fastapi_merged_invariant_lab.py","b7f1ff0bce9f8adecb00670a930a18318311cb8117b6c24a86404bc01db1bd00"],
  ["fastapi-backend","fastapi-dependency-cleanup-proof","fastapi_dependency_lab.py","2755f958e004bebd4ee0394def871b560f1b75b1d41a16dea0d33d8c49d8d8eb"],
  ["fastapi-backend","fastapi-lifespan-proof","fastapi_lifespan_lab.py","4300fd78597f39d20ec49f8e5e28ddfad973babd4a9fca514ca8212d0684c55c"],
  ["fastapi-backend","fastapi-query-cardinality-proof","fastapi_query_cardinality_lab.py","fbd73e4ab4eb144ad0efef2cac88205780c3ca7722665cc42d2b67add16c5c33"],
  ["fastapi-backend","fastapi-route-order-proof","fastapi_route_order_lab.py","d69c432c85801f1f390736068e86352e53404f5f7ff564126abc8f89e6fdf20a"],
  ["auth-permissions","auth-action-scope-proof","auth_action_scope_lab.py","384b672c71114e30141ad2ad4d36ac40d2188a27297524d30eee37d000b12943"],
] as const;
const message='Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.';
const guard='if not __debug__:\n    raise SystemExit("'+message+'")\n';
const trap='import sqlite3, asyncio, tempfile, subprocess\ndef forbidden(*args, **kwargs):\n    raise RuntimeError("fixture should not start")\nsqlite3.connect = forbidden\nasyncio.run = forbidden\ntempfile.TemporaryDirectory = forbidden\ntempfile.NamedTemporaryFile = forbidden\ntempfile.mkstemp = forbidden\nsubprocess.run = forbidden\n';

for(const [slug,id,filename,digest] of cases){
  test('copy-only Python evidence refuses disabled assertions: '+filename,async({page},testInfo)=>{
    const root=testInfo.outputPath('isolated-fixture');
    mkdirSync(root,{recursive:true});
    const django=filename.startsWith('django_')||filename==='atomic_catch_lab.py'||filename==='commit_callback_lab.py';
    test.skip(django&&!process.env.AI_DJANGO_TEST_PATH,'Requires an isolated Django 5.2 package directory.');
    const fastapi=filename.startsWith('fastapi_')||filename==='auth_action_scope_lab.py';
    test.skip(fastapi&&process.env.AI_FASTAPI_TEST!=='1','Requires a local FastAPI/Pydantic v2/TestClient runtime.');
    const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const,...(django?{PYTHONPATH:process.env.AI_DJANGO_TEST_PATH!}:{})};
    await page.goto('/learn/'+slug+'#'+id);
    const lab=page.locator('section[aria-labelledby="'+id+'"]');
    await expect(lab.locator('.code-header .code-lang')).toContainText(filename);
    await expect(lab).toContainText('PYTHONOPTIMIZE');
    await expect(lab).toContainText('«لم يُنفّذ»، لا نجاحًا');
    await expect(lab.locator('a[download="'+filename+'"]')).toHaveCount(0);
    const source=(await lab.locator('pre.code-content code').textContent())!;
    expect(source.replace(/^(?:#[^\n]*\n)*/,'').startsWith(guard)).toBe(true);
    if(filename==='active_assignment_lab.py'){
      expect(source).toContain('inserted = insert(db, attempts[3])\n        assert inserted');
      expect(source).not.toContain('assert insert(');
    }
    if(filename==='fastapi_dependency_lab.py'){
      expect(source).toContain('contents = handle.read()');
      expect(source).not.toContain('assert handle.read()');
    }
    if(filename==='django_queryset_cache_lab.py'||filename==='django_update_invariant_lab.py'){
      expect(source.match(/affected = .*\.update\(/g)).toHaveLength(2);
      expect(source).not.toMatch(/assert .*\.update\(/);
    }
    if(filename==='django_create_or_compare_lab.py'){
      expect(source.match(/observed = create_or_compare\(/g)).toHaveLength(2);
      expect(source).not.toContain('assert create_or_compare(');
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
    if(fastapi&&ordinary.stderr.trim()){
      // Current installed TestClient emits this known warning. Preserve it
      // and reject any additional stderr rather than claim clean execution.
      expect(ordinary.stderr.trim()).toMatch(/^.+fastapi\/testclient\.py:\d+: StarletteDeprecationWarning: Using `httpx` with `starlette\.testclient` is deprecated; install `httpx2` instead\.\n\s+from starlette\.testclient import TestClient as TestClient\s+# noqa$/);
    }else expect(ordinary.stderr).toBe('');
    const normalized=ordinary.stdout.replace(/^SQLite \d+\.\d+\.\d+\n/,'SQLite VERSION\n');
    expect(createHash('sha256').update(normalized).digest('hex')).toBe(digest);
    expect(readdirSync(root)).toEqual([]);
  });
}


// The teaching observer intentionally exercises both modes and uses explicit
// checks of its own. Do not add the general guard to that special example.
test('assert optimization observer still verifies both modes even with inherited optimization',async({page})=>{
  await page.goto('/learn/python-backend-foundation#python-assert-optimization-proof');
  const lab=page.locator('section[aria-labelledby="python-assert-optimization-proof"]');
  await expect(lab).toContainText('استثناء تعليمي مقصود');
  const source=(await lab.locator('pre.code-content code').textContent())!;
  expect(source.startsWith(guard)).toBe(false);
  const expectedDigest='402206a6716aee923b68e93800ac7f890aec1df405554d2ece03c1ba0dc68e40';
  for(const [flags,extra] of [[[],{}],[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
    const result=spawnSync('python3',[...flags,'-B','-c',source],{
      env:{PATH:process.env.PATH!,NODE_ENV:'test',...extra},encoding:'utf8',timeout:20000
    });
    expect(result.status,result.stderr).toBe(0);
    expect(result.stderr).toBe('');
    expect(createHash('sha256').update(result.stdout).digest('hex')).toBe(expectedDigest);
  }
});
