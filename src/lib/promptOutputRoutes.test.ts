import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { PROMPT_LIBRARY } from './promptLibrary';
import { PROMPT_OUTPUT_SOURCES, promptOutputAnchor, promptOutputDestination, reviewedOutputAnchorForRow } from '@/src/data/promptOutputRoutes';

test('reviewed prompt output paths have one actual canonical owner and stable unique native targets', () => {
  const topics = getAllTopics();
  assert.equal(PROMPT_OUTPUT_SOURCES.length, 25);
  assert.equal(new Set(PROMPT_OUTPUT_SOURCES.map(([path]) => promptOutputAnchor(path))).size, 25);
  for (const [path, number, slug] of PROMPT_OUTPUT_SOURCES) {
    const owners = topics.filter(topic => topic.outputs.some(row => row === path || row.startsWith(path + ' ')));
    assert.equal(owners.length, 1, path);
    assert.equal(owners[0].slug, slug);
    assert.equal(owners[0].number, number);
    assert.equal(owners[0].outputs.filter(row => reviewedOutputAnchorForRow(owners[0], row) === promptOutputAnchor(path)).length, 1);
    assert.equal(promptOutputDestination(path, topics)?.status, 'linked');
    assert.equal(promptOutputDestination(path, [])?.status, 'unavailable');
  }
  const paths = PROMPT_LIBRARY.flatMap(prompt => prompt.outputFiles);
  const linked = paths.filter(path => promptOutputDestination(path, topics)?.status === 'linked');
  assert.equal(linked.length, 31);
  assert.equal(new Set(linked).size, PROMPT_OUTPUT_SOURCES.length);
});

test('ambiguous, absent and nonexact prompt outputs never point to a guessed file or lesson', () => {
  const topics = getAllTopics();
  assert.equal(promptOutputDestination('docs/STITCH_SCREEN_REFERENCES.md', topics)?.status, 'ambiguous');
  assert.equal(promptOutputDestination('docs/STITCH_SCREEN_REFERENCES.md', topics.filter(t => t.slug === 'stitch-reference-screen'))?.status, 'ambiguous');
  for (const value of ['docs/FINAL_FRONTEND_QA.md', 'docs/FRONTEND_DISCOVERY.md', 'docs/FRONTEND_PHASES.md']) assert.equal(promptOutputDestination(value, topics)?.status, 'unmapped');
  for (const value of ['PRD.md', 'docs/PRD.md.backup', 'docs/PRD.md عند توفره', 'https://example.com/docs/PRD.md', '/docs/PRD.md', 'docs/../PRD.md', 'مصدر Mermaid']) assert.equal(promptOutputDestination(value, topics), null);
});
