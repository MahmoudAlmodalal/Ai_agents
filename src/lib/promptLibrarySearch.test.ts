import assert from 'node:assert/strict';
import test from 'node:test';
import { PROMPT_LIBRARY } from './promptLibrary';
import { buildPromptSearchIndex, createPromptSearchMatcher } from './promptLibrarySearch';

const index = buildPromptSearchIndex(PROMPT_LIBRARY);
const search = (query: string) => PROMPT_LIBRARY.filter(createPromptSearchMatcher(query, index)).map(prompt => prompt.slug);

test('matches Arabic variations, technical spelling, and prompt slugs', () => {
  assert.ok(search('إسْتِكْشَاف الْمُنْتَج').includes('prompt-01-grill-me-product-discovery'));
  assert.ok(search('M.C.P.').includes('prompt-22-stitch-mcp-connection-verification'));
  assert.deepEqual(search('prompt-22-stitch-mcp-connection-verification'), ['prompt-22-stitch-mcp-connection-verification']);
  assert.ok(search('DESIGN.md').includes('prompt-23-extract-design-md-from-stitch'));
});

test('differentiates build steps from prompt source numbers in either numeral system', () => {
  for (const query of ['٢٢', '۲۲', '#22', 'الخطوة ٢٢']) {
    assert.deepEqual(search(query), ['prompt-22-stitch-mcp-connection-verification']);
  }
  assert.deepEqual(search('الخطوة ٢٦'), ['prompt-31-frontend-phased-implementation-plan']);
  assert.deepEqual(search('برومبت رقم ٢٦'), ['prompt-26-select-next-implementation-phase']);
  assert.deepEqual(search('Prompt ۰۱'), ['prompt-01-grill-me-product-discovery']);
  assert.deepEqual(search('٩٩'), []);
  assert.ok(search('مرحلة ٥').includes('stage-example-backend-api'));
  assert.ok(search('Prompt A').includes('cheatsheet-a-prepare-and-execute'));
});
