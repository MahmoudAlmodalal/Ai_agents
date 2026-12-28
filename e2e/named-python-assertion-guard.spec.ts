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
