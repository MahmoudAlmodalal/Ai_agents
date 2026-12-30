import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from './topicRegistry';
import { getTopicLearningContent } from './learningContent';
import { rubricPrintSheet } from './rubricPrintSheet';
import { rubricEvidenceWorksheet } from './rubricEvidenceWorksheet';
import { PRODUCTION_WORKSHEETS } from './productionAnchors';
import { searchRubricDirectory,type RubricDirectoryEntry } from './rubricDirectorySearch';

const items:RubricDirectoryEntry[]=getAllTopics().flatMap(topic=>{
  const content=getTopicLearningContent(topic.slug);
  const sheet=rubricEvidenceWorksheet(topic,content);
  const print=rubricPrintSheet(topic,content);
  return sheet?[{slug:topic.slug,number:topic.number,title:topic.title,rubricWorksheetFilename:sheet.filename,printFilename:print?.filename,criteria:sheet.criteria,contentVersion:sheet.contentVersion}]:[];
});
test('rubric finder matches exact canonical number across Arabic, Persian and Latin forms, never production lecture numbering',()=>{
  for(const query of ['38','٣٨','۳۸','موضوع ٠٣٨','درس 38','topic:38','#۳۸']){
    const result=searchRubricDirectory(query,items);
    assert.equal(result.mode,'topic-number');
    assert.deepEqual(result.entries.map(e=>e.slug),['python-backend-foundation']);
  }
  for(const worksheet of PRODUCTION_WORKSHEETS){
    const result=searchRubricDirectory('محاضرة '+worksheet.lesson,items);
    assert.equal(result.mode,'production');
    if(result.mode==='production')assert.equal(result.worksheet,worksheet);
    assert.deepEqual(result.entries,[]);
    const core=searchRubricDirectory('درس '+worksheet.lesson,items);
    assert.equal(core.mode,'topic-number');
    assert.equal(Number(core.entries[0]?.number),worksheet.lesson);
  }
  for(const query of ['محاضرة ١٦','Lecture #16'])assert.equal(searchRubricDirectory(query,items).mode,'production');
  for(const query of ['محاضرة ١٣','Lecture #21','محاضرة 999'])assert.equal(searchRubricDirectory(query,items).mode,'production-not-found');
  assert.equal(searchRubricDirectory('59',items).mode,'none');
  assert.equal(searchRubricDirectory('  ',items).mode,'idle');
});
test('exact rubric name or actual extracted path selects the matching authored worksheet; arbitrary paths do not resolve',()=>{
  for(const query of ['«RUBRIC-EVIDENCE-PYTHON-BACKEND-FOUNDATION.MD»،','\u200erubric-evidence-python-backend-foundation.md\u200f']){
    const result=searchRubricDirectory(query,items);
    assert.equal(result.mode,'exact-name');
    assert.deepEqual(result.entries.map(e=>e.slug),['python-backend-foundation']);
  }
  const path='course/topics/python-backend-foundation/rubric-evidence-python-backend-foundation.md';
  assert.equal(searchRubricDirectory(path,items).mode,'exact-path');
  for(const input of ['https://example.test/'+path,'/tmp/'+path,'wrong/'+path,'rubric-evidence-python-backend-foundation.md.bak','quantity_lab.py','\\tmp\\rubric-evidence-python-backend-foundation.md']){
    assert.equal(searchRubricDirectory(input,items).mode,'none',input);
  }
});
test('partial authored title and filename search returns real metadata only, never ratings or contents',()=>{
  const python=items.find(e=>e.slug==='python-backend-foundation')!;
  for(const query of [python.title,'python backend','python-backend','rubric evidence python']){
    const found=searchRubricDirectory(query,items);
    assert.equal(found.mode,'partial');
    assert.ok(found.entries.some(entry=>entry.slug===python.slug));
    assert.ok(found.entries.every(entry=>items.includes(entry)));
  }
  assert.equal(searchRubricDirectory('private-custom-work-XYZ',items).mode,'none');
});


test('print filenames and actual extracted paths resolve separately from Markdown; no missing print is invented',()=>{
  const item=items.find(entry=>entry.slug==='python-backend-foundation')!;
  const filename=item.printFilename!;
  const path='course/topics/'+item.slug+'/'+filename;
  for(const query of [filename,'«'+filename.toUpperCase()+'»،']){
    const result=searchRubricDirectory(query,items);
    assert.equal(result.mode,'exact-print-name');
    assert.deepEqual(result.entries,[item]);
  }
  assert.equal(searchRubricDirectory(path,items).mode,'exact-print-path');
  assert.equal(searchRubricDirectory(item.rubricWorksheetFilename,items).mode,'exact-name');
  assert.equal(searchRubricDirectory(filename,[{...item,printFilename:undefined}]).mode,'none');
  for(const query of ['/tmp/'+filename,'https://example.test/'+path,'wrong/'+path,filename+'.bak']){
    assert.equal(searchRubricDirectory(query,items).mode,'none');
  }
});


test('seven production templates resolve exact published names and paths separately from core rubric entries',()=>{
  for(const worksheet of PRODUCTION_WORKSHEETS){
    const path='resources/production-worksheets/'+worksheet.artifact;
    for(const [query,match] of [[worksheet.artifact,'name'],['«'+worksheet.artifact.toUpperCase()+'»،','name'],[path,'path'],['\u200e'+path+'\u200f','path']] as const){
      const result=searchRubricDirectory(query,items);
      assert.equal(result.mode,'production',query);
      if(result.mode==='production'){
        assert.equal(result.worksheet,worksheet);
        assert.equal(result.match,match);
        assert.equal(result.archivePath,path);
      }
      assert.deepEqual(result.entries,[]);
    }
    for(const query of ['/tmp/'+worksheet.artifact,'https://example.invalid/'+path,'docs/'+worksheet.artifact,worksheet.artifact+'.bak',path+'?download=1']){
      assert.equal(searchRubricDirectory(query,items).mode,'none',query);
    }
  }
  assert.equal(searchRubricDirectory('resources/production-worksheets/private-practice.md',items).mode,'none');
});
