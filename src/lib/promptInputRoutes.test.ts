import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { PROMPT_LIBRARY } from './promptLibrary';
import { promptInputDestination, PROMPT_INPUT_LABELS } from '@/src/data/promptInputRoutes';
import { PROMPT_INPUT_ONLY_SOURCES, promptOutputAnchor, reviewedOutputAnchorForRow, promptOutputDestination } from '@/src/data/promptOutputRoutes';

test('55 input references use exact paths, an explicit optional path, or reviewed named labels without implying a project path', () => {
  const topics = getAllTopics();
  const linked = PROMPT_LIBRARY.flatMap(prompt => prompt.inputFiles.map(input => ({ prompt: prompt.slug, input, to: promptInputDestination(input, topics) })))
    .filter(row => row.to?.status === 'linked');
  assert.equal(linked.length, 55);
  assert.equal(new Set(linked.map(row => row.prompt)).size, 26);
  assert.equal(linked.filter(row => row.to?.match === 'exact-path').length, 18);
  assert.equal(linked.filter(row => row.to?.match === 'optional-path').length, 1);
  assert.equal(linked.filter(row => row.to?.match === 'named-reference').length, 36);
  for (const row of linked) {
    const dest = row.to!;
    assert.equal(dest.status, 'linked');
    const topic = topics.find(item => item.slug === dest.slug)!;
    assert.ok(topic.outputs.some(output => reviewedOutputAnchorForRow(topic, output) === dest.anchor));
  }
  for (const [path, number, slug] of PROMPT_INPUT_ONLY_SOURCES) {
    const owners = topics.filter(topic => topic.outputs.some(row => row === path || row.startsWith(path + ' ')));
    assert.equal(owners.length, 1);
    assert.equal(owners[0].slug, slug);
    assert.equal(owners[0].number, number);
    assert.equal(owners[0].outputs.filter(row => reviewedOutputAnchorForRow(owners[0], row) === promptOutputAnchor(path)).length, 1);
    assert.equal(promptOutputDestination(path, topics)?.status, 'unmapped');
  }
  assert.equal(new Set(PROMPT_INPUT_LABELS.map(([label]) => label)).size, PROMPT_INPUT_LABELS.length);
});

test('input qualifier and named-label matches are explicit, not fuzzy or an approval claim', () => {
  const topics = getAllTopics();
  const conditional = promptInputDestination('docs/user-flow.md عند توفره', topics);
  assert.equal(conditional?.match, 'optional-path');
  assert.equal(conditional?.status, 'linked');
  assert.equal(promptInputDestination('PRD معتمد', topics)?.match, 'named-reference');
  assert.equal(promptInputDestination('PRD معتمد', [])?.status, 'unavailable');
  const ambiguous = topics.filter(t => t.slug === 'stitch-reference-screen');
  assert.equal(promptInputDestination('STITCH_SCREEN_REFERENCES.md', ambiguous)?.status, 'ambiguous');
  for (const value of ['my/PRD.md','PRD.md.bak','PRD وSRS أو التصميم والعقود المتاحة','docs/user-flow.md إذا ظهر','User Flow extra text','الوثيقة موجودة','https://example.test/docs/PRD.md']) assert.equal(promptInputDestination(value, topics), null);
});
