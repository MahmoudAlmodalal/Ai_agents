export const BACKEND_GENERATOR_ID = 'backend-generator';
export const PROMPT_CATALOG_ID = 'prompt-catalog';
export const BACKEND_GENERATOR_PATH = `/prompts#${BACKEND_GENERATOR_ID}`;
export const PROMPT_LIBRARY_ANCHORS = new Set([
  BACKEND_GENERATOR_ID, PROMPT_CATALOG_ID, 'prompt-build-path', 'prompt-templates', 'prompt-examples',
]);

/** Exact location of a prompt in the public, unfiltered library. */
export const promptCatalogCardId = (slug: string) => `catalog-card-${slug}`;
