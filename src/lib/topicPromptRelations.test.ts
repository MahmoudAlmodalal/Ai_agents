import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { PROMPT_LIBRARY } from './promptLibrary';
import { topicPromptRelations, promptFileRowAnchor } from './topicPromptRelations';
import { promptInputDestination } from '@/src/data/promptInputRoutes';
import { promptOutputDestination } from '@/src/data/promptOutputRoutes';

test('reverse document guidance preserves the 31 output and 55 input relations without inventing authorization', () => {
  const topics = getAllTopics();
  let outputs = 0;
  let inputs = 0;
  let lessons = 0;
  for (const topic of topics) {
    const groups = topicPromptRelations(topic, PROMPT_LIBRARY);
    if (groups.length) lessons++;
    for (const group of groups) {
      for (const role of ['input','output'] as const) {
        const rows = role === 'input' ? group.inputs : group.outputs;
        for (const row of rows) {
          const prompt = PROMPT_LIBRARY.find(item => item.slug === row.slug)!;
          const original = role === 'input' ? prompt.inputFiles : prompt.outputFiles;
          assert.ok(original.includes(row.label));
          assert.equal(row.operation, prompt.operation);
          assert.equal(row.anchor, promptFileRowAnchor(role, row.label));
          const source = role === 'input' ? promptInputDestination(row.label, topics) : promptOutputDestination(row.label, topics);
          assert.equal(source?.status, 'linked');
          assert.equal(source.path, group.path);
          assert.equal(source.slug, topic.slug);
          if (role === 'input') inputs++; else outputs++;
        }
      }
    }
  }
  assert.deepEqual({lessons, outputs, inputs}, {lessons:19,outputs:31,inputs:55});
  const flow = topics.find(topic => topic.slug === 'user-flow-modeling')!;
  const partialPrompt = PROMPT_LIBRARY.find(prompt => prompt.slug === 'prompt-06-conceptual-domain-model-not-uml')!;
  const partial = topicPromptRelations(flow, [partialPrompt]);
  assert.equal(partial.length, 1);
  assert.equal(partial[0].outputs.length, 0);
  assert.equal(partial[0].inputs[0].match, 'optional-path');
  assert.equal(partial[0].inputs[0].label, 'docs/user-flow.md عند توفره');
  assert.deepEqual(topicPromptRelations(flow, []), []);
  assert.notEqual(promptFileRowAnchor('input','PRD'),promptFileRowAnchor('input','PRD معتمد'));
  assert.notEqual(promptFileRowAnchor('input','PRD'),promptFileRowAnchor('output','PRD'));
  assert.notEqual(promptFileRowAnchor('input','a_20_b'),promptFileRowAnchor('input','a b'));
});
