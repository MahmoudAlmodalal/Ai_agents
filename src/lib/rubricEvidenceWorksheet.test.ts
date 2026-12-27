import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { getTopicLearningContent } from './learningContent';
import { rubricEvidenceWorksheet } from './rubricEvidenceWorksheet';

test('every canonical lesson has a blank versioned evidence worksheet from its actual rubric, not a self-rating',()=>{
  const topics=getAllTopics();
  let criteria=0;
  const names=new Set<string>();
  for(const topic of topics){
    const content=getTopicLearningContent(topic.slug)!;
    const worksheet=rubricEvidenceWorksheet(topic,content)!;
    assert.ok(worksheet);
    assert.equal(worksheet.criteria,content.practicalAssessment.criteria.length);
    assert.equal(worksheet.contentVersion,content.contentVersion);
    assert.equal(worksheet.assessmentVersion,content.practicalAssessment.version);
    assert.equal(worksheet.path,'course/topics/'+topic.slug+'/'+worksheet.filename);
    names.add(worksheet.filename);
    criteria+=worksheet.criteria;
    for(const criterion of content.practicalAssessment.criteria){
      assert.ok(worksheet.text.includes(criterion.evidencePrompt));
      assert.ok(worksheet.text.includes(criterion.name));
      assert.ok(worksheet.text.includes('معرّف المعيار وإصداره: '+criterion.id+' · '+criterion.version));
      assert.ok(worksheet.text.includes(content.practicalAssessment.outputs.find(o=>o.id===criterion.outputId)!.description));
    }
    assert.equal((worksheet.text.match(/تقييمي الذاتي بعد الفحص: \[لم أحدد تقييمًا\]/g)||[]).length,worksheet.criteria);
    assert.equal((worksheet.text.match(/ما راجعته أو اختبرته فعلاً: \[لم يُفحص بعد\]/g)||[]).length,worksheet.criteria);
    assert.ok(!worksheet.text.includes('learner-data/'));
  }
  assert.equal(names.size,58);
  assert.equal(criteria,116);
});
test('no worksheet is invented for absent or inconsistent rubric metadata',()=>{
  const topic=getAllTopics()[0];
  const content=getTopicLearningContent(topic.slug)!;
  assert.equal(rubricEvidenceWorksheet(topic,undefined),null);
  assert.equal(rubricEvidenceWorksheet(topic,{...content,topicSlug:'different'}),null);
  assert.equal(rubricEvidenceWorksheet(topic,{...content,practicalAssessment:{...content.practicalAssessment,outputs:[]}}),null);
  assert.equal(rubricEvidenceWorksheet(topic,{...content,practicalAssessment:{...content.practicalAssessment,criteria:[]}}),null);
});
