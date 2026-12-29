import assert from 'node:assert/strict';
import test from 'node:test';
import {savedExampleFragment,readSavedExampleFragment,savedExampleFragmentFromReaderHref,readSavedLessonFragment,savedLessonFragment} from './savedLessonFragment';

test('an example pointer encodes only a canonical public section and stays separate from lesson cards',()=>{
  const slug='frontend-backend-integration',anchor='api-read-revalidation-proof';
  const fragment=savedExampleFragment(slug,anchor);
  assert.equal(fragment,'saved-example/frontend-backend-integration/api-read-revalidation-proof');
  assert.deepEqual(readSavedExampleFragment('#'+fragment),{slug,anchor});
  assert.equal(savedExampleFragmentFromReaderHref('/learn/'+slug+'#'+anchor),fragment);
  assert.equal(readSavedLessonFragment('#'+fragment),null);
  assert.equal(readSavedLessonFragment('#'+savedLessonFragment(slug)),slug);
  assert.equal(readSavedExampleFragment('#'+savedLessonFragment(slug)),null);
  for(const invalid of [
    '#saved-example/'+slug+'/reader-rubric',
    '#saved-example/'+slug+'/%61pi-read-revalidation-proof',
    '#saved-example/'+slug+'/'+anchor+'/extra',
    '#saved-example/../'+anchor,
    '#saved-example/'+slug+'/'+anchor+'?query=private',
    '#saved-example/'+slug+'/A',
  ])assert.equal(readSavedExampleFragment(invalid),null,invalid);
  for(const invalid of ['https://example.test/learn/'+slug+'#'+anchor,'/learn/'+slug+'?q=x#'+anchor,'/learn/'+slug+'#reader-rubric','/learn/'+slug+'#%61pi-read-revalidation-proof'])
    assert.equal(savedExampleFragmentFromReaderHref(invalid),null,invalid);
});
