import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { matchesRubricRating } from './rubricRatingEdition';

test('match a rubric rating by assessment identity, criterion version and scale, not overall assessment version',()=>{
  const record={assessmentId:'assessment',assessmentVersion:1,scaleId:'scale',scaleVersion:2};
  const rating={criterionId:'criterion-a',criterionVersion:3,scaleId:'scale',scaleVersion:2,ratingId:'ready',ratedAt:'2026-12-25T12:00:00Z'};
  const current={id:'assessment',version:2,scale:{id:'scale',version:2},criteria:[{id:'criterion-a',version:3},{id:'criterion-b',version:4}]};
  assert.equal(matchesRubricRating(record,rating,current),true);
  assert.equal(matchesRubricRating(record,{...rating,criterionVersion:2},current),false);
  assert.equal(matchesRubricRating(record,{...rating,criterionId:'criterion-c'},current),false);
  assert.equal(matchesRubricRating({...record,assessmentId:'other'},rating,current),false);
  assert.equal(matchesRubricRating({...record,scaleVersion:1},rating,current),false);
  assert.equal(matchesRubricRating(record,{...rating,scaleId:'different'},current),false);
  assert.equal(matchesRubricRating(record,rating,undefined),false);
});
