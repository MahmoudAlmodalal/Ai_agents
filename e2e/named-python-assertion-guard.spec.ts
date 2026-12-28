import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,readdirSync} from 'node:fs';

// Named runnable examples outside the curated runtime practice groups.
const cases=[
  ["discovery-grill-me","discovery-decision-chain-proof","decision_chain_lab.py","b4fd1af9e7e19c2232ec2256a22dcdcef7b9b0545ad4b0aad8c757d81e3a94ca"],
  ["srs","srs-missing-report-proof","srs_missing_report_lab.py","c4aba7dfe2f1db828e669b079f22e28a8ba992e485aeeb3bc8bd4a8e4a6f7db8"],
  ["srs","srs-observation-case-proof","srs_observation_case_lab.py","15fb8911ea4a9d82901ac81e661d1900568ed29a4f473431a941d24728e9ee91"],
  ["user-flow-modeling","user-flow-review-loop-proof","user_flow_review_loop_lab.py","d03a58040b2ad05b788ba959a822147e9748049aea7f7869738729895606bb5f"],
  ["activity-diagram","activity-guard-coverage-proof","activity_guard_table.py","a8e18012e1c1bedf066b879ce5b6ba28c64ed3b8ac1cd6cd1e727b98924482ac"],
  ["dbml-dbdiagram-io","dbml-delete-history-proof","delete_history_lab.py","0937fc3d20434ce9b74f2a5d7fe11c431d17f974b6a09c212a5ed66135d52880"],
  ["class-diagram-design","class-instance-history-proof","class_history_lab.py","ebb0274740e29ac61db87b237559e4c231ccf18e0d2ab07ba3599534c559d932"],
  ["screen-inventory","screen-case-trace-proof","screen_trace_lab.py","d1e5a5c986c89081e70f1f245c1ae055cd37e1e8d5e570cca6c32e81f3bd77e4"],
  ["screen-inventory","screen-address-state-proof","screen_inventory_states_lab.py","167df6c91a3deaeafabe3db98a97e7341be8f60307a70c883f42ebd57016985f"],
  ["ai-coding-agent","agent-test-contract-proof","agent_test_contract.py","70e2d257685904c3eb48b0a1ceba8e6da4c56de1e39b0dc186db35f33ca8d8da"],
  ["ai-coding-agent","agent-context-budget-proof","agent_context_budget_lab.py","02c0ed6fa139702a0ebe6b5c90387a9489f013138ade141175badd92d3b81ef4"],
  ["agent-skills","skill-reference-fingerprint-proof","skill_package_lab.py","863a1a5c4eb4203a0ab9bfdbb8a5980f1e20b1792bc4562dd45225e765dfe429"],
  ["agent-skills","skill-trigger-matrix-proof","skill_trigger_matrix_lab.py","ba571c654c8b7f9784e5d0a3d8b523b3b7f12947c5e2b7415b214d2b66c06e0a"],
  ["mcp-protocol","mcp-result-authority-proof","mcp_authority_lab.py","b3a9d59abb1cd8728fcd3da542c85bcb77ce56559b10d8ac6c9725fefd305224"],
  ["mcp-protocol","mcp-page-coverage-proof","mcp_page_review_lab.py","9793fa34d86185c7da4e099450b2bb51ad4af5cad4fcb796efd9f612139781bf"],
  ["mcp-protocol","mcp-trace-scope-proof","mcp_trace_scope_lab.py","3429bfe3538f525bb9ac5d0dfe1c28f86bfed2accd48bf91ee4e20567f6d787d"],
  ["mcp-protocol","mcp-tool-binding-proof","mcp_tool_binding_lab.py","a7a11a2bc871e120408198617137c1fc2f93b1e73a14395493d616c1896f63bf"],
  ["frontend-architecture-planning","frontend-task-dependency-proof","task_dependency_lab.py","d7a649674deea80822ac0adb30b50ce7085311e691be1b31d40bb0137f322687"],
  ["frontend-architecture-planning","frontend-parallel-scope-proof","frontend_parallel_scope_lab.py","324522103ecb0ab570674c2431559e7985e623625dcde9edefa9c95b03dfd616"],
  ["frontend-architecture-planning","frontend-change-impact-proof","frontend_change_impact_lab.py","36ac591975249383e5dbde6362a7fc665c3f41e321cfaf2c319ccf9c47f7ca10"],
  ["spec-kit-workflow","spec-acceptance-matrix-proof","spec_acceptance_matrix_lab.py","a40aaee65d34421f0393174fa77f237ee28317be7bcba6fca46acadb64bf7ca0"],
] as const;

const message='Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.';
const guard='if not __debug__:\n    raise SystemExit("'+message+'")\n';
const trap='import sqlite3, tempfile, subprocess\ndef forbidden(*args, **kwargs):\n    raise RuntimeError("fixture should not start")\nsqlite3.connect = forbidden\ntempfile.TemporaryDirectory = forbidden\nsubprocess.run = forbidden\n';

for(const [slug,id,filename,digest] of cases){
  test('named Python proof refuses disabled assertions: '+filename,async({page},testInfo)=>{
    const root=testInfo.outputPath('isolated');
    mkdirSync(root,{recursive:true});
    const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
    await page.goto('/learn/'+slug+'#'+id);
    const lab=page.locator('section[aria-labelledby="'+id+'"]');
    await expect(lab.locator('.code-header .code-lang')).toContainText(filename);
    await expect(lab).toContainText('«لم يُنفّذ»، لا نجاحًا');
    await expect(lab.locator('a[download="'+filename+'"]')).toHaveCount(0);
    const source=(await lab.locator('pre.code-content code').textContent())!;
    expect(source.replace(/^(?:#[^\n]*\n)*/,'').startsWith(guard)).toBe(true);
    for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
      for(const code of [source,trap+source]){
        const blocked=spawnSync('python3',[...flags,'-B','-c',code],{cwd:root,env:{...env,...extra},encoding:'utf8',timeout:10000});
        expect(blocked.status,blocked.stderr).toBe(1);
        expect(blocked.stdout).toBe('');
        expect(blocked.stderr.trim()).toBe(message);
        expect(readdirSync(root)).toEqual([]);
      }
    }
    const ordinary=spawnSync('python3',['-B','-c',source],{cwd:root,env,encoding:'utf8',timeout:10000});
    expect(ordinary.status,ordinary.stderr).toBe(0);
    expect(ordinary.stderr).toBe('');
    expect(createHash('sha256').update(ordinary.stdout).digest('hex')).toBe(digest);
    expect(readdirSync(root)).toEqual([]);
  });
}
