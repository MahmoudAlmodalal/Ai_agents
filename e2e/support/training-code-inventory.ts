import {expect,type Locator} from '@playwright/test';

// Independent expected public inventory used by the training finder tests.
// Update deliberately when a new named FastAPI copy-only lab is authored;
// never derive the expected titles from the production search implementation.
export const fastapiCopyOnlyFiles=[
  'fastapi_response_boundary_lab.py',
  'fastapi_patch_lab.py',
  'fastapi_merged_invariant_lab.py',
  'fastapi_dependency_lab.py',
  'fastapi_lifespan_lab.py',
  'fastapi_alias_contract_lab.py',
  'fastapi_background_lab.py',
  'fastapi_query_cardinality_lab.py',
  'fastapi_route_order_lab.py',
] as const;

export async function expectFastapiCopyOnlyResults(code:Locator){
  await expect(code).toHaveCount(fastapiCopyOnlyFiles.length);
  expect(await code.evaluateAll(links=>links.map(link=>
    link.parentElement!.querySelector('bdi[dir=ltr].font-mono')!.textContent
  ))).toEqual([...fastapiCopyOnlyFiles]);
}
