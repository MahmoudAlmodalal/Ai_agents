import assert from 'node:assert/strict';
import test from 'node:test';
import { REFERENCE_TEMPLATES } from '@/src/data/reference-templates';
import { REFERENCE_PROMPT_ROUTES, referencePromptRoute, referencesForPrompt, referencePromptRouteForOutline } from '@/src/data/referencePromptRoutes';
import { PROMPT_LIBRARY } from './promptLibrary';

test('all fourteen reference cards have explicitly reviewed existing prompt pairings, with no fuzzy fallback', () => {
  assert.equal(REFERENCE_PROMPT_ROUTES.length, REFERENCE_TEMPLATES.length);
  assert.equal(new Set(REFERENCE_PROMPT_ROUTES.map(route => route.referenceId)).size, REFERENCE_TEMPLATES.length);
  for (const template of REFERENCE_TEMPLATES) {
    const route = referencePromptRoute(template.id)!;
    assert.ok(PROMPT_LIBRARY.find(prompt => prompt.slug === route.promptSlug));
    assert.deepEqual(referencePromptRouteForOutline(template), route);
    assert.deepEqual(referencesForPrompt(route.promptSlug).find(item => item.referenceId === template.id)?.template, template);
    assert.equal(referencePromptRouteForOutline({ ...template, topic: 'wrong-topic' }), undefined);
  }
  assert.equal(referencesForPrompt('prompt-01-grill-me-product-discovery').length, 2);
  assert.equal(referencesForPrompt('prompt-04-github-documentation-setup').length, 0);
  assert.match(referencePromptRoute('qa-checklist')!.guidance, /الواجهة فقط/);
  assert.match(referencePromptRoute('erd-review')!.guidance, /تدقيق، وليس توليد/);
});
