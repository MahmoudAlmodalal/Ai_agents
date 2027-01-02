import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory} from './exampleDirectory';
import {renderArchiveExampleDirectory} from './archiveExampleDirectory';
import {buildCourseMaterialsExportFiles} from './learningExport';
import {resolvePythonCopyOnlyPracticeExamples} from './pythonPracticeSelection';
import {sqlitePracticeExamples} from './sqlitePracticeExamples';
import {PYTHON_DATA_PRACTICE_ID,PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID,PYTHON_DATA_PRACTICE_CANDIDATES,pythonDataPracticeExamples} from './pythonDataPracticeExamples';

test('Python data practice selects exact included code headers and excludes core and separate file sources',()=>{
  const topics=exampleDirectory(getAllTopics());
  const practices=pythonDataPracticeExamples(topics);
  assert.equal(practices.length,24);
  assert.deepEqual(practices.map(item=>[item.entry.slug,item.entry.anchor,item.entry.codeFilenames[0]]),PYTHON_DATA_PRACTICE_CANDIDATES.map(item=>[item.slug,item.anchor,item.filename]));
  assert.equal(new Set([...practices,...sqlitePracticeExamples(topics)].map(item=>item.slug+'#'+item.anchor)).size,45);
  assert.equal(practices.filter(item=>item.slug==='python-backend-foundation').length,13);
  assert.equal(practices.filter(item=>item.slug==='backend-architecture-api-contracts').length,5);
  const candidates=[
    {slug:'python-backend-foundation',anchor:'python-type-hints-lab',filename:'quantity_lab.py'},
    {slug:'auth-permissions',anchor:'auth-response-fields-proof',filename:'response_fields_lab.py'},
    {slug:'django-backend',anchor:'django-choices-constraint-proof',filename:'django_choices_lab.py'},
  ];
  assert.equal(resolvePythonCopyOnlyPracticeExamples(topics,candidates).length,0);
  const subset=topics.filter(topic=>topic.slug==='python-backend-foundation');
  const renamed=subset.map(topic=>({...topic,entries:topic.entries.map(entry=>entry.anchor==='python-csv-null-contract-proof'?{...entry,codeFilenames:['wrong.py']}:entry)}));
  assert.equal(pythonDataPracticeExamples(renamed).length,12);
  assert.equal(pythonDataPracticeExamples([...subset,...subset]).length,0);
  assert.doesNotMatch(renderArchiveExampleDirectory([],true),new RegExp('id="'+PYTHON_DATA_PRACTICE_ID+'"'));
  assert.doesNotMatch(renderArchiveExampleDirectory(subset,false),new RegExp('index\\.html#'+PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID));
});

test('focused materials count only Python data examples in the included lesson and keep native return',()=>{
  for(const [slug,count] of [['python-backend-foundation',13],['backend-architecture-api-contracts',5],['ai-coding-agent',3],['mcp-protocol',1],['google-ai-studio',1],['project-handoff-package',1]] as const){
    const topic=getAllTopics().find(item=>item.slug===slug)!;
    const files=buildCourseMaterialsExportFiles('2026-12-27T18:50:00Z',[topic],[],[],[]);
    const read=(path:string)=>{
      const file=files.find(file=>file.path===path);assert.ok(file,path);
      return typeof file.contents==='string'?file.contents:new TextDecoder().decode(file.contents);
    };
    const index=read('index.html'),examples=read('resources/examples.html');
    assert.match(index,new RegExp('id="'+PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
    assert.match(index,new RegExp(count+' تجربة Python للنسخ'));
    assert.match(examples,new RegExp('id="'+PYTHON_DATA_PRACTICE_ID+'"[^>]*>[^<]*\\('+count+'\\)'));
    assert.match(examples,new RegExp('href="../index\\.html#'+PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID+'"'));
    assert.equal((examples.match(/data-python-data-practice="/g)||[]).length,count);
    for(const item of PYTHON_DATA_PRACTICE_CANDIDATES){
      const expected=item.slug===slug;
      assert.equal(examples.includes('data-python-data-practice="'+item.slug+'#'+item.anchor+'"'),expected);
      assert.ok(!files.some(file=>file.path.endsWith('/'+item.filename)));
    }
  }
});
