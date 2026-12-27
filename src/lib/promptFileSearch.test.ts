import assert from 'node:assert/strict';
import test from 'node:test';
import { PROMPT_LIBRARY } from './promptLibrary';
import { buildPromptFileIndex, resolvePromptFileQuery, matchesPromptFileRole } from './promptFileSearch';

const index=buildPromptFileIndex(PROMPT_LIBRARY);

test('indexed prompt filenames distinguish documented inputs and outputs rather than body mentions',()=>{
  const prd=resolvePromptFileQuery('«DOCS/PRD.MD»،',index)!;
  assert.equal(prd.path,'docs/PRD.md');
  assert.equal(prd.prompts.size,23);
  assert.equal([...prd.prompts.values()].filter(value=>matchesPromptFileRole(value,'input')).length,22);
  const outputs=[...prd.prompts].filter(([,value])=>matchesPromptFileRole(value,'output')).map(([slug])=>slug);
  assert.deepEqual(outputs,['prompt-02-generate-prd-after-grill-me']);
  const userFlow=resolvePromptFileQuery('user-flow.md',index)!;
  assert.equal(userFlow.match,'filename');
  assert.equal(userFlow.path,'docs/user-flow.md');
  assert.deepEqual(userFlow.prompts.get('prompt-06-conceptual-domain-model-not-uml')?.inputs,[{label:'docs/user-flow.md عند توفره',match:'optional-path'}]);
  const design=resolvePromptFileQuery('DESIGN.md',index)!;
  assert.equal(design.prompts.size,8);
  assert.equal([...design.prompts.values()].filter(value=>matchesPromptFileRole(value,'output')).length,1);
});

test('path suffixes, unknown directories, URLs and ambiguous bare filenames cannot become exact file searches',()=>{
  for(const q of ['docs/PRD.md.bak','/tmp/docs/PRD.md','https://example.org/docs/PRD.md','docs/PRD.md عند توفره','PRD','unknown.md']) assert.equal(resolvePromptFileQuery(q,index),null);
  const artificial=buildPromptFileIndex([
    {slug:'a',inputFiles:[],outputFiles:['docs/a/shared.md']},
    {slug:'b',inputFiles:[],outputFiles:['docs/b/shared.md']},
  ]);
  assert.equal(resolvePromptFileQuery('shared.md',artificial),null);
  assert.equal(resolvePromptFileQuery('docs/a/shared.md',artificial)?.prompts.size,1);
  assert.equal(matchesPromptFileRole(undefined,'both'),false);
});
