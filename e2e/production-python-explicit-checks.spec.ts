import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {PRODUCTION_SUPPLEMENT_CATALOG} from '../src/data/productionSupplement';
import {PRODUCTION_VERSION_LAB_SOURCE,PRODUCTION_VERSION_LAB_OUTPUT} from '../src/data/productionVersionLab';
import {PRODUCTION_ASSERTION_LAB_SOURCE,PRODUCTION_ASSERTION_LAB_OUTPUT} from '../src/data/productionAssertionLab';
import {PRODUCTION_DRAFT_LAB_SOURCE,PRODUCTION_DRAFT_LAB_OUTPUT} from '../src/data/productionDraftLab';
import {PRODUCTION_CLEAN_START_LAB_SOURCE,PRODUCTION_CLEAN_START_LAB_OUTPUT} from '../src/data/productionCleanStartLab';
import {PRODUCTION_ROLLBACK_LAB_SOURCE,PRODUCTION_ROLLBACK_LAB_OUTPUT} from '../src/data/productionRollbackLab';
import {PRODUCTION_INCIDENT_LAB_SOURCE,PRODUCTION_INCIDENT_LAB_OUTPUT} from '../src/data/productionIncidentLab';
import {PRODUCTION_HANDOFF_LAB_SOURCE,PRODUCTION_HANDOFF_LAB_OUTPUT} from '../src/data/productionHandoffLab';

// Each companion verifies its own expected outcomes with explicit checks or
// unittest, not a bare assert. Change one actual fixture operation/input so
// an optimized run must detect a mismatch, not just reproduce green output.
const cases=[
  {lesson:14,source:PRODUCTION_VERSION_LAB_SOURCE,output:PRODUCTION_VERSION_LAB_OUTPUT,
    before:'rows = save_date(db, "Wednesday", 1)',after:'rows = save_date(db, "Wednesday", 2)',diagnostic:'stale write'},
  {lesson:15,source:PRODUCTION_ASSERTION_LAB_SOURCE,output:PRODUCTION_ASSERTION_LAB_OUTPUT,
    before:'{EXPECTED_ID: "Wrong chapter"}',after:'{EXPECTED_ID: EXPECTED_TITLE}',diagnostic:'The training outcomes did not match the plan'},
  {lesson:16,source:PRODUCTION_DRAFT_LAB_SOURCE,output:PRODUCTION_DRAFT_LAB_OUTPUT,
    before:'proposal("NOTE-01", "slides", "2027-04-31")',after:'proposal("NOTE-01", "slides", "2027-04-30")',diagnostic:'impossible date'},
  {lesson:17,source:PRODUCTION_CLEAN_START_LAB_SOURCE,output:PRODUCTION_CLEAN_START_LAB_OUTPUT,
    before:'create_fixture(a, OLD_GUIDE)',after:'create_fixture(a, NEW_GUIDE)',diagnostic:'initial guide failed differently'},
  {lesson:18,source:PRODUCTION_ROLLBACK_LAB_SOURCE,output:PRODUCTION_ROLLBACK_LAB_OUTPUT,
    before:'SET due_date = NEW.due_on',after:'SET due_date = OLD.due_on',diagnostic:'C old write'},
  {lesson:19,source:PRODUCTION_INCIDENT_LAB_SOURCE,output:PRODUCTION_INCIDENT_LAB_OUTPUT,
    before:'for key in ids[:60]',after:'for key in ids[:61]',diagnostic:'partial'},
  {lesson:20,source:PRODUCTION_HANDOFF_LAB_SOURCE,output:PRODUCTION_HANDOFF_LAB_OUTPUT,
    before:'current_pass + b" "',after:'current_pass',diagnostic:'changed bytes'},
] as const;

for(const fixture of cases){
  test('production '+fixture.lesson+' downloaded proof catches wrong outcomes in every optimization mode',async({page},testInfo)=>{
    const entry=PRODUCTION_SUPPLEMENT_CATALOG.find(item=>item.resource.lesson===fixture.lesson)!;
    await page.goto(entry.lookup.href);
    const lab=page.locator('section[aria-labelledby="'+entry.id+'"]');
    const link=lab.locator('a[download="'+entry.resource.filename+'"]');
    await expect(link).toHaveCount(1);
    const [download]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(entry.resource.filename);
    const bytes=readFileSync(await download.path());
    expect(bytes.toString('utf8')).toBe(fixture.source);
    const root=testInfo.outputPath('isolated-training');
    mkdirSync(root,{recursive:true});
    const file=join(root,entry.resource.filename),changed=join(root,'mutated-fixture.py');
    writeFileSync(file,bytes);
    expect(fixture.source.split(fixture.before)).toHaveLength(2);
    const broken=fixture.source.replace(fixture.before,fixture.after);
    expect(broken).not.toBe(fixture.source);
    writeFileSync(changed,broken,'utf8');
    const expectedFiles=readdirSync(root).sort();
    const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
    for(const [flags,extra] of [[[],{}],[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
      // No -I or -E on the parent: inherited PYTHONOPTIMIZE must take effect.
      const options={cwd:root,env:{...env,...extra},encoding:'utf8' as const,timeout:20000};
      const good=spawnSync('python3',[...flags,'-B',file],options);
      expect(good.status,good.stderr).toBe(0);
      expect(good.stderr).toBe('');
      expect(good.stdout.trimEnd()).toBe(fixture.output);
      const bad=spawnSync('python3',[...flags,'-B',changed],options);
      expect(bad.status,bad.stderr).not.toBe(0);
      expect(bad.stderr).toContain('AssertionError');
      expect(bad.stderr).toContain(fixture.diagnostic);
      expect(bad.stdout.trimEnd()).not.toBe(fixture.output);
      expect(readdirSync(root).sort()).toEqual(expectedFiles);
    }
  });
}
