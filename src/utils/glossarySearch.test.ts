import assert from 'node:assert/strict';
import test from 'node:test';
import { glossaryExactName, glossaryMatches } from './glossarySearch';

test('glossary search accepts punctuation, dotted abbreviations and word order', () => {
  assert.equal(glossaryMatches('PK/FK', ['PK / FK', 'مفاتيح أساسية وأجنبية']), true);
  assert.equal(glossaryMatches('E.R.D.', ['ERD', 'مخطط علاقات الكيانات']), true);
  assert.equal(glossaryMatches('flow-user', ['User Flow', 'رحلة المستخدم']), true);
  assert.equal(glossaryMatches('flow waterfall', ['User Flow', 'رحلة المستخدم']), false);
});

test('glossary search handles Arabic labels, mixed languages and empty queries', () => {
  const fields = ['PRD', 'لماذا وما المنتج الذي نبنيه ولمن.', 'وثيقة متطلبات المنتج (PRD)'];
  assert.equal(glossaryMatches('مُتَطَلَّبَات PRD', fields), true);
  assert.equal(glossaryMatches('وثيقه متطلبات المنتج', fields), true);
  assert.equal(glossaryMatches('  ', fields), true);
  assert.equal(glossaryMatches('123 غير موجود', fields), false);
});

test('exact glossary names ignore punctuation but not extra words or empty queries', () => {
  assert.equal(glossaryExactName('A.P.I.', ['API', 'واجهة برمجة التطبيقات']), true);
  assert.equal(glossaryExactName('واجهة برمجة التطبيقات', ['API', 'واجهَة برمجة التطبيقات']), true);
  assert.equal(glossaryExactName('API', ['API Contract']), false);
  assert.equal(glossaryExactName('...', ['', 'API']), false);
});
