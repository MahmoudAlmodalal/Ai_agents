import assert from 'node:assert/strict';
import test from 'node:test';
import {renderTrainingFileIndex,trainingExtraGroupLinkId,trainingFileEntryId,SUPPLEMENTAL_TRAINING_SECTION_ID,PRODUCTION_DATA_TRAINING_SECTION_ID,CASE_STUDY_TRAINING_SECTION_ID,TRAINING_EXTRA_NAV_LABEL} from './trainingFileIndex';
import {PRODUCTION_CSV_SAMPLE_RESOURCES} from '../data/productionCsvSamples';

test('archive training extra groups are rendered only when the corresponding included resource exists',()=>{
  const sections=[SUPPLEMENTAL_TRAINING_SECTION_ID,PRODUCTION_DATA_TRAINING_SECTION_ID,CASE_STUDY_TRAINING_SECTION_ID];
  const empty=renderTrainingFileIndex([],false);
  assert.ok(!empty.includes(TRAINING_EXTRA_NAV_LABEL));
  for(const id of sections)assert.ok(!empty.includes('id="'+trainingExtraGroupLinkId(id)+'"'));
  const data=renderTrainingFileIndex([],false,[],true,false);
  assert.ok(data.includes('aria-label="'+TRAINING_EXTRA_NAV_LABEL+'"'));
  assert.ok(data.includes('id="'+trainingExtraGroupLinkId(PRODUCTION_DATA_TRAINING_SECTION_ID)+'"'));
  assert.ok(data.includes('href="#'+trainingExtraGroupLinkId(PRODUCTION_DATA_TRAINING_SECTION_ID)+'"'));
  for(const id of [SUPPLEMENTAL_TRAINING_SECTION_ID,CASE_STUDY_TRAINING_SECTION_ID])assert.ok(!data.includes('id="'+trainingExtraGroupLinkId(id)+'"'));
  assert.equal((data.match(/data-training-kind=/g)||[]).length,0);
  assert.equal((data.match(/data-production-data-path=/g)||[]).length,3);
  for(const sample of PRODUCTION_CSV_SAMPLE_RESOURCES){
    assert.ok(data.includes('id="'+trainingFileEntryId(sample.path)+'" href="../'+sample.path+'" download="'+sample.filename+'"'));
    assert.ok(data.includes('data-extracted-path>'+sample.path+'</code>'));
  }
});
