import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {GIT_PRACTICE_CANDIDATES,GIT_PRACTICE_ID,GIT_PRACTICE_ARCHIVE_ENTRY_ID,gitPracticeExamples} from './gitPracticeExamples';
import {practicePurposeNavigation} from './practicePurposeNavigation';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {resolvePythonCopyOnlyPracticeExamples} from './pythonPracticeSelection';

test('Git practice group resolves authentic authored copy-only code, not core Git downloads',()=>{
  const topics=exampleDirectory(getAllTopics()),items=gitPracticeExamples(topics);
  assert.equal(items.length,15);
  assert.deepEqual(items.map(item=>[item.slug,item.anchor,item.filename]),GIT_PRACTICE_CANDIDATES.map(item=>[item.slug,item.anchor,item.filename]));
  assert.deepEqual(practicePurposeNavigation('git',items)!.groups.map(group=>[group.id,group.items.length]),[
    ['git-practice-purpose-branches',10],['git-practice-purpose-agent',2],['git-practice-purpose-delivery',3],
  ]);
  assert.deepEqual(resolvePythonCopyOnlyPracticeExamples(topics,[
    {slug:'github-docs-collaboration',anchor:'github-local-remote-lab',filename:'git_local_lab.sh'},
    {slug:'project-handoff-package',anchor:'handoff-clean-clone-proof',filename:'handoff_clone_lab.py'},
    {slug:'ai-coding-agent',anchor:'agent-staged-review-local-lab',filename:'agent_staged_review_lab.sh'},
  ]),[]);
  const subset=topics.filter(t=>t.slug==='agent-skills');
  assert.equal(gitPracticeExamples(subset).length,1);
  assert.equal(gitPracticeExamples([...subset,...subset]).length,0);
  const renamed=subset.map(topic=>({...topic,entries:topic.entries.map(entry=>entry.anchor==='skill-worktree-evidence-proof'?{...entry,codeFilenames:['other.py']}:entry)}));
  assert.equal(gitPracticeExamples(renamed).length,0);
  assert.doesNotMatch(renderArchiveExampleDirectory([],true),new RegExp('id="'+GIT_PRACTICE_ID+'"'));
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),new RegExp('index\\.html#'+GIT_PRACTICE_ARCHIVE_ENTRY_ID));
});

test('partial Git materials have a native return even with no Bash core lab',()=>{
  const topic=getAllTopics().find(item=>item.slug==='agent-skills')!;
  const files=buildCourseMaterialsExportFiles('2026-12-27T23:11:00Z',[topic],[],[],[]);
  const read=(path:string)=>{
    const f=files.find(file=>file.path===path);assert.ok(f,path);
    return typeof f.contents==='string'?f.contents:new TextDecoder().decode(f.contents);
  };
  const index=read('index.html'),examples=read('resources/examples.html');
  assert.match(index,new RegExp('id="'+GIT_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
  assert.match(index,/1 تجربة Git للنسخ/);
  assert.doesNotMatch(index,/id="archive-lab-runtime-bash"/);
  assert.match(examples,/id="git-practice-purpose-agent"/);
  assert.doesNotMatch(examples,/id="git-practice-purpose-branches"|id="git-practice-purpose-delivery"/);
  assert.match(examples,new RegExp('href="../index\\.html#'+GIT_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
  assert.equal((examples.match(/data-git-practice=/g)||[]).length,1);
  assert.ok(!files.some(file=>file.path.endsWith('/worktree_evidence_lab.py')));
});
