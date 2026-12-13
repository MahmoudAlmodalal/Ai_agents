import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import {
  getPromptLibraryRecord,
  PROMPT_BUILD_STEPS,
  PROMPT_BUILD_STEP_COUNT,
  PROMPT_LIBRARY,
  PROMPT_SUPPORTING,
} from './promptLibrary';

test('the prompt library keeps all 42 copyable prompts', () => {
  assert.equal(PROMPT_LIBRARY.length, 42);
  assert.equal(new Set(PROMPT_LIBRARY.map((prompt) => prompt.slug)).size, 42);
});

test('both copies of the Spec Kit analysis prompt require a read-only review', () => {
  const topic = getAllTopics().find(({ slug }) => slug === 'spec-kit-workflow');
  const prompt = getPromptLibraryRecord('prompt-28-spec-kit-per-feature');
  for (const text of [topic?.htmlContent, prompt?.body]) {
    assert.ok(text);
    assert.match(text, /Report documentation conflicts and suggest fixes without editing files/);
    assert.match(text, /Wait for approval before making corrections in a separate step/);
  }
  assert.match(prompt?.body ?? '', /remaining work in tasks\.md without editing code/);
});

test('the Stitch lesson and prompt library expose the same evidence-first instructions', () => {
  for (const [topicSlug, promptSlug] of [
    ['stitch-mcp-integration', 'prompt-22-stitch-mcp-connection-verification'],
    ['design-md-spec', 'prompt-23-extract-design-md-from-stitch'],
  ]) {
    const topic = getAllTopics().find(({ slug }) => slug === topicSlug);
    const prompt = getPromptLibraryRecord(promptSlug);
    assert.ok(prompt?.body);
    const instructions = prompt.body.replace(/^```text\n|\n```$/g, '');
    assert.ok(topic?.htmlContent?.includes(`<code>${instructions}</code>`), topicSlug);
    assert.match(instructions, /Do not enumerate other projects/i);
  }
});

test('every authored lesson prompt reference opens an existing library record', () => {
  for (const topic of getAllTopics()) {
    for (const slug of topic.promptRefs ?? []) {
      assert.ok(getPromptLibraryRecord(slug), `${topic.slug}: missing prompt ${slug}`);
    }
  }
});

test('build order is a contiguous 1..N sequence with no duplicates', () => {
  assert.deepEqual(
    PROMPT_BUILD_STEPS.map((prompt) => prompt.buildOrder),
    Array.from({ length: PROMPT_BUILD_STEP_COUNT }, (_, index) => index + 1),
  );
  assert.equal(new Set(PROMPT_BUILD_STEPS.map((prompt) => prompt.slug)).size, PROMPT_BUILD_STEP_COUNT);
});

test('the path starts at discovery and ends at handoff', () => {
  assert.equal(PROMPT_BUILD_STEPS[0].slug, 'prompt-01-grill-me-product-discovery');
  assert.equal(PROMPT_BUILD_STEPS.at(-1)?.slug, 'prompt-30-github-handoff');
});

test('supporting prompts are the four reusable templates and four supplementary examples', () => {
  assert.deepEqual(
    PROMPT_SUPPORTING.map((prompt) => prompt.slug).sort(),
    [
      'cheatsheet-a-prepare-and-execute',
      'cheatsheet-b-review',
      'cheatsheet-c-handoff',
      'cheatsheet-d-emergency-architecture-reset',
      'stage-example-database',
      'stage-example-nextjs-frontend',
      'stage-example-prd-planning',
      'stage-example-uiux',
    ],
  );
  for (const prompt of PROMPT_SUPPORTING) {
    assert.equal(prompt.buildOrder, null);
  }
});

test('every prompt carries a short Arabic title and a one-line benefit', () => {
  for (const prompt of PROMPT_LIBRARY) {
    assert.ok(prompt.titleAr.trim().length > 0, `${prompt.slug} is missing titleAr`);
    assert.ok(prompt.benefit.trim().length > 0, `${prompt.slug} is missing benefit`);
    assert.ok(prompt.benefit.length <= 110, `${prompt.slug} benefit is not a single short line (${prompt.benefit.length})`);
    if (prompt.sourceGroup === 'catalog' || prompt.sourceGroup === 'supplementary') {
      assert.ok(prompt.titleAr !== prompt.title, `${prompt.slug} titleAr must be a real Arabic subtitle`);
    }
  }
});

test('every catalog prompt number 01..31 appears exactly once in the library', () => {
  const catalogNumbers = PROMPT_LIBRARY
    .filter((prompt) => prompt.sourceGroup === 'catalog' || prompt.sourceGroup === 'supplementary')
    .map((prompt) => prompt.number)
    .sort();
  assert.deepEqual(catalogNumbers, Array.from({ length: 31 }, (_, index) => String(index + 1).padStart(2, '0')));
});

test('only the Stitch MCP step is marked optional', () => {
  assert.deepEqual(
    PROMPT_LIBRARY.filter((prompt) => prompt.optional).map((prompt) => prompt.slug),
    ['prompt-22-stitch-mcp-connection-verification'],
  );
});
