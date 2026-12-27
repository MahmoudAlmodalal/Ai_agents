import assert from 'node:assert/strict';
import test from 'node:test';
import {getAllTopics} from './topicRegistry';
import {prepareAuthoredTableFallback} from './authoredTableScroll';

const table='<table class="data-table"><thead><tr><th>اسم &quot;العنصر&quot;</th><th><bdi>القيمة</bdi></th></tr></thead><tbody><tr><td>A</td><td>B</td></tr></tbody></table>';
test('native table fallback labels actual headings and preserves authored semantics and encoded examples',()=>{
  const untouched='<div class="table-container" aria-label="Existing" tabindex="0">'+table+'</div>';
  const code='<pre><code>&lt;div class="table-container"&gt;&lt;table&gt;</code></pre>';
  const input='<div class="table-container my-4">'+table+'</div>'+untouched+code+'<div class="table-container"><h4>مقارنة</h4>'+table+'</div>';
  const prepared=prepareAuthoredTableFallback(input,'reader-test');
  assert.equal((prepared.match(/data-authored-table-fallback=""/g)??[]).length,2);
  assert.equal((prepared.match(/data-authored-table-fallback-label=""/g)??[]).length,2);
  assert.match(prepared,/aria-describedby="reader-test-native-table-1"/);
  assert.match(prepared,/aria-label="جدول: اسم &quot;العنصر&quot; · القيمة — جدول 1"/);
  assert.match(prepared,/aria-label="جدول: مقارنة — اسم &quot;العنصر&quot; · القيمة — جدول 3"/);
  assert.ok(prepared.includes(untouched));assert.ok(prepared.includes(code));
  assert.equal(prepareAuthoredTableFallback(prepared,'reader-test'),prepared);
  const captioned='<div class="table-container"><table><caption>Caption</caption><thead><tr><th>A</th></tr></thead></table></div>';
  const preserved=prepareAuthoredTableFallback(captioned,'caption');
  assert.match(preserved,/aria-label="جدول: Caption ·?[^"]*جدول 1"|aria-label="جدول: Caption — A — جدول 1"/);
  assert.doesNotMatch(preserved,/data-authored-table-fallback-label/);
  assert.match(preserved,/<caption>Caption<\/caption>/);
});

test('every actual authored table wrapper receives native conditional guidance without changing the table rows or code',()=>{
  let total=0;
  for(const topic of getAllTopics()){
    const source=topic.htmlContent;
    const prepared=prepareAuthoredTableFallback(source,'reader');
    const wrappers=(source.match(/<div\b[^>]*class="[^"]*\btable-container\b[^"]*"[^>]*>/g)??[]).length;
    const fallback=(prepared.match(/data-authored-table-fallback=""/g)??[]).length;
    assert.equal(fallback,wrappers,topic.slug);
    total+=fallback;
    assert.deepEqual([...prepared.matchAll(/<thead\b[^>]*>[\s\S]*?<\/thead>/g)].map(m=>m[0]),[...source.matchAll(/<thead\b[^>]*>[\s\S]*?<\/thead>/g)].map(m=>m[0]),topic.slug);
    assert.deepEqual([...prepared.matchAll(/<pre\b[^>]*>[\s\S]*?<\/pre>/g)].map(m=>m[0]),[...source.matchAll(/<pre\b[^>]*>[\s\S]*?<\/pre>/g)].map(m=>m[0]),topic.slug);
  }
  assert.ok(total>=40);
});
