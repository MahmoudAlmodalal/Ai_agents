import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from './topicRegistry';
import { getTopicLearningContent } from './learningContent';
import { rubricPrintSheet } from './rubricPrintSheet';
import { printBidiText } from './studentPrintLayout';

test('every canonical rubric has a separate blank print format with exact authored criteria and version labels',()=>{
  let fields=0;
  for(const topic of getAllTopics()){
    const content=getTopicLearningContent(topic.slug)!;
    const sheet=rubricPrintSheet(topic,content)!;
    assert.equal(sheet.path,'course/topics/'+topic.slug+'/'+sheet.filename);
    assert.equal(sheet.filename,'rubric-evidence-'+topic.slug+'-print.html');
    assert.equal(sheet.criteria,content.practicalAssessment.criteria.length);
    assert.equal((sheet.html.match(/class="round"/g)||[]).length,sheet.criteria+1);
    for(const criterion of content.practicalAssessment.criteria){
      assert.ok(sheet.html.includes(printBidiText(criterion.name)));
      assert.ok(sheet.html.includes(printBidiText(criterion.description)));
      assert.ok(sheet.html.includes(printBidiText(criterion.evidencePrompt)));
      assert.ok(sheet.html.includes(printBidiText(content.practicalAssessment.outputs.find(output=>output.id===criterion.outputId)!.description)));
    }
    for(const level of content.practicalAssessment.scale.levels)assert.ok(sheet.html.includes(printBidiText(level.description)));
    assert.doesNotMatch(sheet.html,/<script\b|<form\b|<input\b|learner-data\/|href="https?:/);
    assert.ok(sheet.html.includes('@page { size: A4'));
    fields+=(sheet.html.match(/data-print-criterion=/g)||[]).length;
  }
  assert.equal(fields,116);
});
test('print rendering refuses absent or inconsistent metadata and does not invent fields',()=>{
  const topic=getAllTopics()[0];
  const content=getTopicLearningContent(topic.slug)!;
  assert.equal(rubricPrintSheet(topic,undefined),null);
  assert.equal(rubricPrintSheet(topic,{...content,topicSlug:'different'}),null);
  assert.equal(rubricPrintSheet(topic,{...content,practicalAssessment:{...content.practicalAssessment,outputs:[]}}),null);
});
