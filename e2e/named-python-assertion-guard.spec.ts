import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readdirSync} from 'node:fs';

// Named runnable examples outside the curated runtime practice groups.
const cases=[
  ["discovery-grill-me","discovery-decision-chain-proof","decision_chain_lab.py","71660307ac44307fdaaf461d5771143e4eabf6eddee661e30abba3d731d4f09d"],
  ["srs","srs-missing-report-proof","srs_missing_report_lab.py","d4b2af904a6b3407b0699097debfbdd122fa02040e5593e63860cb8f5999f27d"],
  ["srs","srs-observation-case-proof","srs_observation_case_lab.py","15fb8911ea4a9d82901ac81e661d1900568ed29a4f473431a941d24728e9ee91"],
  ["user-flow-modeling","user-flow-review-loop-proof","user_flow_review_loop_lab.py","d03a58040b2ad05b788ba959a822147e9748049aea7f7869738729895606bb5f"],
  ["activity-diagram","activity-guard-coverage-proof","activity_guard_table.py","a8e18012e1c1bedf066b879ce5b6ba28c64ed3b8ac1cd6cd1e727b98924482ac"],
  ["dbml-dbdiagram-io","dbml-delete-history-proof","delete_history_lab.py","0937fc3d20434ce9b74f2a5d7fe11c431d17f974b6a09c212a5ed66135d52880"],
  ["class-diagram-design","class-instance-history-proof","class_history_lab.py","5d960f0649dda2a132fdd2a69aad64ad024f4fa6e8ac164733e7ce14cc214c4c"],
  ["screen-inventory","screen-case-trace-proof","screen_trace_lab.py","d1e5a5c986c89081e70f1f245c1ae055cd37e1e8d5e570cca6c32e81f3bd77e4"],
  ["screen-inventory","screen-address-state-proof","screen_inventory_states_lab.py","84b4f62af27e4a5b958f22280372affddf47914bb9b678a72adc7c5751d27768"],
  ["ai-coding-agent","agent-test-contract-proof","agent_test_contract.py","aefce5c57ec573739121cc6cfb891d2c5c3c3fb5695d132f257ff9b2e0916ce0"],
  ["ai-coding-agent","agent-context-budget-proof","agent_context_budget_lab.py","7b4a70862407b5ddceb838cdab3c472a9c98a5376173de361d2050463da80580"],
  ["agent-skills","skill-reference-fingerprint-proof","skill_package_lab.py","20507730f595cd179a2889f08fb944ba0ab7c784126c38ff0deb848d0c36d6d3"],
  ["agent-skills","skill-trigger-matrix-proof","skill_trigger_matrix_lab.py","ba571c654c8b7f9784e5d0a3d8b523b3b7f12947c5e2b7415b214d2b66c06e0a"],
  ["mcp-protocol","mcp-result-authority-proof","mcp_authority_lab.py","b3a9d59abb1cd8728fcd3da542c85bcb77ce56559b10d8ac6c9725fefd305224"],
  ["mcp-protocol","mcp-page-coverage-proof","mcp_page_review_lab.py","80f56bdebaaafbfb68bf709239ebb504c84a5c4a7154b1277ac15e5a488da6b9"],
  ["mcp-protocol","mcp-trace-scope-proof","mcp_trace_scope_lab.py","45fed541193c9418aca6683d1ddc1b44cd15d26e15ba6f2c46196b55394e468b"],
  ["mcp-protocol","mcp-tool-binding-proof","mcp_tool_binding_lab.py","9ab9e92b0e7309148713faaaa2536040825dd0da64cedfeaf31b4aac4528f941"],
  ["frontend-architecture-planning","frontend-task-dependency-proof","task_dependency_lab.py","65a691c0b44835df3383bfe677e178fd0c7142715deb85da308b513d39e7284a"],
  ["frontend-architecture-planning","frontend-parallel-scope-proof","frontend_parallel_scope_lab.py","74162989e33fc50975ee22169a80cfe0afede5fd290f3116d564a2ab53448719"],
  ["frontend-architecture-planning","frontend-change-impact-proof","frontend_change_impact_lab.py","36ac591975249383e5dbde6362a7fc665c3f41e321cfaf2c319ccf9c47f7ca10"],
  ["spec-kit-workflow","spec-acceptance-matrix-proof","spec_acceptance_matrix_lab.py","d862fbcd787b9e97c7401b6bf35fcb30ebdf9fd08ed72c7ae1090a57190d3cbb"],
  ["postgresql-database-setup","postgres-uri-encoding-proof","uri_parts_lab.py","ad653ba66e3e3b7f527da63c61153a176294fd06bd560995e14064e8ceb39136"],
  ["backend-architecture-api-contracts","api-local-wall-time-proof","wall_time_lab.py","92055d9441ef11b5e8d7983e5ab81dd34d6d0d1bb4a93933c3c291651c1e761b"],
  ["backend-architecture-api-contracts","api-pagination-mutable-proof","mutable_cursor_lab.py","b48ababf3dcf2c036900193023231eb271f072bfef9bb5f253b3fc8d7d724be9"],
  ["auth-permissions","auth-scoped-pages-proof","scoped_requests_lab.py","8cc4608a15c89d8e3967f52e0494bb0963da062de8809a3e91af5b0c1d2ab5d0"],
  ["full-stack-journey-testing","test-fixture-isolation-proof","test_isolation_lab.py","eb718650d8fb8c15bdeb6f081efe2ce1dfae54a660c5baff3227090e5e5c8b59"],
  ["full-stack-journey-testing","test-mock-lookup-contract-proof","mock_lookup_contract_lab.py","f6bbf690d8db567869b6db6a2c3c2c9524ed30af4669206ac9cdcb5873a7787b"],
  ["full-stack-journey-testing","test-assertion-strength-proof","test_strength_lab.py","8bdf16714c5fb3be8c64f69e1774455bac74a05198c2f1270c88f5a7e1b99dd0"],
  ["full-stack-journey-testing","test-pairwise-coverage-proof","pairwise_coverage_lab.py","cb3e6c1def225fd5f3d6dbf842d2ee75868b8592117f13a8da2c7fe061240578"],
  ["full-stack-journey-testing","test-expected-failure-proof","expected_failure_lab.py","6dbe6842171ac1694fc54b69214081fce5c133cbb134e4af134140592f9c2415"],
  ["database-performance-engineering","db-index-plan-proof","index_plan_lab.py","0b1ff44de38ec280874cf53018d1829d6d93e1b84274ecd26264b846204f3e5b"],
  ["database-performance-engineering","db-date-range-index-proof","date_range_index_lab.py","9fb58602116b7c09ca6660ec0bd13db4630af383f795b42e030cff3bbdab013c"],
  ["database-performance-engineering","db-coverage-aggregate-proof","coverage_aggregate.py","d221e9c8a36957a5e9a6daa796005bdc8934fa98fc3f6c0ec642f3cdb9b2451d"],
  ["database-performance-engineering","db-pooled-percentile-proof","percentile_pool_lab.py","521a508ce56d450bc564acc263b9e9cdd8b35eb092888ac399d6c95fa8c688f6"],
  ["docker-container-workflow","docker-layer-removal-proof","oci_layer_lab.py","693519b7c12a5f60e505e0d3bee355f7bf57bf2fb27c785fa453b22ce6562ce9"],
  ["docker-container-workflow","docker-compose-config-proof","compose_config_lab.py",null],
  ["docker-container-workflow","docker-compose-network-proof","compose_network_lab.py",null],
  ["docker-container-workflow","docker-readiness-budget-proof","readiness_budget_lab.py","37364f1268e625a88cc049de2760f9602728182696133ba32e93866a1fb971f2"],
  ["linux-server-operations","linux-parent-traversal-proof","path_permission_lab.py","c19e7b4b66ee5d033fb0d9c208c15bc45d0420a4fec112849695be21d556fb06"],
  ["linux-server-operations","linux-working-directory-proof","working_directory_lab.py","a148af8ce439862a6f7fc5eb1bb15a12a635de478b46766ffe881d040f601c87"],
  ["linux-server-operations","linux-resolved-path-proof","path_identity.py","38fb102740938b15ff59c8714ba5dee5233917bc1e23ba6e9e08f3bb6a04e661"],
  ["linux-server-operations","linux-open-config-proof","open_config_lab.py","12d0af217a71fbe67dd23b2e07ff52dbde69dbd59a9de0b9f60bf28d5a8d1ddd"],
  ["linux-server-operations","linux-process-env-proof","linux_env_snapshot.py","9d9fdd7461deb12f786f97eb885212438bed290426260616f65de4e03908d914"],
  ["backend-database-deployment","backend-cors-preflight-proof","cors_preflight_lab.py","39d03f32730dc5dab247b6fcb9f47bab5a146bb01b1fa952bc2bd035a3d03305"],
  ["backend-database-deployment","backend-column-rename-proof","column_rename_lab.py","19a02a59c79f573f3a2bb8571dbe928323df54e952dea9951763cf579ce9b7d8"],
  ["project-operations-runbook","backup-identity-proof","backup_identity_lab.py","1bd1a4ccf706b0fce2cecd72319b9029d8de97c05c9593c8497d479068f354d3"],
  ["project-operations-runbook","restore-relation-proof","restore_relations_lab.py","9b42967eed9c30dea1a262410a0eb69e18f8f7035e59cc48279241132ab619db"],
  ["project-operations-runbook","restore-id-history-proof","restore_id_history_lab.py","5e41e54e5daa5eb8904342277c47683a5fd5f0be8fad79e41ad358ba83c25779"],
  ["project-operations-runbook","backup-export-snapshot-proof","export_snapshot_lab.py","a7752d1ef5c1cbeb8509a1b1c47b46300d204119d490f67bc2aeee8588c5d2b7"],
  ["project-handoff-package","handoff-archive-name-case-proof","handoff_name_case.py","23c4bfcd091a2163b910a23d1608febc97d89d589a80f703b11a0518ebd60130"],
  ["project-handoff-package","handoff-npm-lock-proof","handoff_npm_lock_lab.py","c682374213945ef5c13029459c6623ddafe3085e12729dc35ede65c4246ac4d5"],
  ["project-handoff-package","handoff-independent-digest-proof","handoff_digest.py","5b0009aec2c2c89799102af6f9f2c82d1234081eb75126216c2f0be8997ac00c"],
  ["project-portfolio-entry","portfolio-sample-mix-proof","portfolio_sample_mix_lab.py","dfc21b7786f679959ff00ca83957c64656e1b0601c56966f9267f703693e87a1"],
  ["sequence-diagram-modeling","sequence-parallel-order-proof","parallel_sequence_lab.py","01c6c015d851535a60693f8200471277cc2728db15e8f7c78b2a570af0960d82"],
] as const;

const message='Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.';
const guard='if not __debug__:\n    raise SystemExit("'+message+'")\n';
const trap='import sqlite3, tempfile, subprocess\ndef forbidden(*args, **kwargs):\n    raise RuntimeError("fixture should not start")\nsqlite3.connect = forbidden\ntempfile.TemporaryDirectory = forbidden\nsubprocess.run = forbidden\n';

for(const [slug,id,filename,digest] of cases){
  test('named Python proof refuses disabled assertions: '+filename,async({page},testInfo)=>{
    const root=testInfo.outputPath('isolated');
    mkdirSync(root,{recursive:true});
    const fastapi=filename==='scoped_requests_lab.py'||filename==='cors_preflight_lab.py';
    test.skip(fastapi&&process.env.AI_FASTAPI_TEST!=='1','Requires a local FastAPI/Pydantic v2/TestClient runtime.');
    test.skip(filename==='path_permission_lab.py'&&(process.platform!=='linux'||process.geteuid?.()===0),'Requires a non-root Linux account.');
    test.skip(filename==='linux_env_snapshot.py'&&process.platform!=='linux','Requires Linux.');
    const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
    await page.goto('/learn/'+slug+'#'+id);
    const lab=page.locator('section[aria-labelledby="'+id+'"]');
    const block=lab.locator('.code-container').filter({has:page.locator('.code-header .code-lang',{hasText:filename})});
    await expect(block).toHaveCount(1);
    await expect(block.locator('.code-header .code-lang')).toContainText(filename);
    await expect(lab).toContainText('«لم يُنفّذ»، لا نجاحًا');
    await expect(lab.locator('a[download="'+filename+'"]')).toHaveCount(filename==='compose_config_lab.py'?1:0);
    const source=(await block.locator('pre.code-content code').textContent())!;
    expect(source.replace(/^(?:#[^\n]*\n)*/,'').startsWith(guard)).toBe(true);
    if(filename==='export_snapshot_lab.py'){
      expect(source).toContain('journal_mode = writer.execute("PRAGMA journal_mode=WAL").fetchone()[0]');
      expect(source).not.toContain('assert writer.execute(');
    }
    if(filename==='expected_failure_lab.py'){
      expect(source.match(/observed = run\(/g)).toHaveLength(5);
      expect(source).not.toContain('assert run(');
      expect(source.match(/observed = run_subtests\(/g)).toHaveLength(2);
      expect(source).not.toContain('assert run_subtests(');
    }
    if(filename==='scoped_requests_lab.py'){
      expect(source.match(/observed = client.get\(/g)).toHaveLength(3);
      expect(source).not.toContain('assert client.get(');
    }
    for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
      for(const code of [source,trap+source]){
        const blocked=spawnSync('python3',[...flags,'-B','-c',code],{cwd:root,env:{...env,...extra},encoding:'utf8',timeout:10000});
        expect(blocked.status,blocked.stderr).toBe(1);
        expect(blocked.stdout).toBe('');
        expect(blocked.stderr.trim()).toBe(message);
        expect(readdirSync(root)).toEqual([]);
      }
    }
    // Compose's guard is checked above without a CLI. Its exact ordinary
    // configuration behavior has separate optional real-CLI integration specs.
    if(digest===null)return;
    const ordinary=spawnSync('python3',['-B','-c',source],{cwd:root,env,encoding:'utf8',timeout:10000});
    expect(ordinary.status,ordinary.stderr).toBe(0);
    if(fastapi&&ordinary.stderr.trim()){
      expect(ordinary.stderr.trim()).toMatch(/^.+fastapi\/testclient\.py:\d+: StarletteDeprecationWarning: Using `httpx` with `starlette\.testclient` is deprecated; install `httpx2` instead\.\n\s+from starlette\.testclient import TestClient as TestClient\s+# noqa$/);
    }else expect(ordinary.stderr).toBe('');
    const normalized=ordinary.stdout.replace(/^SQLite:? \d+\.\d+\.\d+\n/,'SQLite VERSION\n');
    expect(createHash('sha256').update(normalized).digest('hex')).toBe(digest);
    expect(readdirSync(root)).toEqual([]);
  });
}


test('explicit calendar contract validation remains active in all Python optimization modes',async({page})=>{
  await page.goto('/learn/backend-architecture-api-contracts#api-calendar-date-proof');
  const lab=page.locator('section[aria-labelledby="api-calendar-date-proof"]');
  const block=lab.locator('.code-container').filter({has:page.locator('.code-header .code-lang',{hasText:'calendar_contract.py'})});
  await expect(block).toHaveCount(1);
  const source=(await block.locator('pre.code-content code').textContent())!;
  expect(source).not.toMatch(/^if not __debug__:/);
  for(const [flags,extra] of [[[],{}],[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
    const result=spawnSync('python3',[...flags,'-B','-c',source],{env:{PATH:process.env.PATH!,NODE_ENV:'test',...extra},encoding:'utf8',timeout:10000});
    expect(result.status,result.stderr).toBe(0);
    expect(result.stderr).toBe('');
    expect(createHash('sha256').update(result.stdout).digest('hex')).toBe('3cb8036d975d2f04c943670ae0507028ecc3862a85b91127c4be02856b98e60c');
    for(const broken of [
      source.replace('return day.isoformat()','return "2027-01-01"'),
      source.replace('return instant.astimezone(timezone.utc)','return instant')
    ]){
      expect(broken).not.toBe(source);
      const bad=spawnSync('python3',[...flags,'-B','-c',broken],{env:{PATH:process.env.PATH!,NODE_ENV:'test',...extra},encoding:'utf8',timeout:10000});
      expect(bad.status).not.toBe(0);
      expect(bad.stderr).toContain('positive calendar cases mismatch');
    }

  }
});
