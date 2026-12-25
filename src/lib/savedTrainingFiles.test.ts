import assert from 'node:assert/strict';
import test from 'node:test';
import { savedTrainingFilename } from './savedTrainingFiles';

test('saved filename search accepts only the complete rubric name, not project Markdown or archive paths',()=>{
  const name='rubric-evidence-project-idea-mvp.md';
  for(const value of [name,'«'+name.toUpperCase()+'»،','\u200e'+name+'\u200f']) assert.equal(savedTrainingFilename(value),name);
  for(const value of ['docs/PRD.md','qa-evidence.md','file.md','rubric-evidence-.md',name+'.bak',name.slice(0,-3),'course/topics/project-idea-mvp/'+name,'/tmp/'+name,'https://example.test/'+name]) assert.equal(savedTrainingFilename(value),null);
  for(const value of ['quantity_lab.py','next-layout-lab-sources.zip','plantuml-intro.puml','broken.mmd']) assert.equal(savedTrainingFilename(value),value);
});
