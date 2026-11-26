import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractTopicToc, injectTopicSectionIds } from '@/src/lib/topicToc.ts';

const SAMPLE = `
<div class="step-title-wrap">
  <h2 class="step-title">عنوان الدرس</h2>
</div>
<p>محتوى</p>
<h3>1. القسم <strong>الأول</strong></h3>
<h3>2. القسم الثاني</h3>
<h2>عنوان عادي بدون كلاس</h2>
<h2 id="custom" class="step-title">يحمل id مسبقًا</h2>
<h3 id="kept">قسم يحمل id</h3>
`;

test('extract lists the lesson h2 then h3 sections in order, keeping authored ids', () => {
  const toc = extractTopicToc(SAMPLE);
  assert.deepEqual(toc, [
    { id: 'topic-section-1', title: 'عنوان الدرس', level: 2 },
    { id: 'topic-section-2', title: '1. القسم الأول', level: 3 },
    { id: 'topic-section-3', title: '2. القسم الثاني', level: 3 },
    { id: 'custom', title: 'يحمل id مسبقًا', level: 2 },
    { id: 'kept', title: 'قسم يحمل id', level: 3 },
  ]);
});

test('generated ids skip numbers taken by authored topic-section-N ids', () => {
  const html = '<h3 id="topic-section-1">مثبّت</h3><h3>بلا معرّف</h3>';
  assert.deepEqual(extractTopicToc(html).map((i) => i.id), ['topic-section-1', 'topic-section-2']);
  const out = injectTopicSectionIds(html);
  assert.equal(out.match(/id="topic-section-1"/g)?.length, 1);
  assert.ok(out.includes('<h3 id="topic-section-2" style="scroll-margin-top:5.5rem">بلا معرّف</h3>'));
});

test('inject adds the same ids extraction lists and leaves other markup alone', () => {
  const out = injectTopicSectionIds(SAMPLE);
  assert.ok(out.includes('<h2 id="topic-section-1" class="step-title" style="scroll-margin-top:5.5rem">عنوان الدرس</h2>'));
  assert.ok(out.includes('<h3 id="topic-section-2" style="scroll-margin-top:5.5rem">1. القسم <strong>الأول</strong></h3>'));
  // Authored ids are kept and gain only the sticky-header scroll offset.
  assert.ok(out.includes('<h2 id="custom" class="step-title" style="scroll-margin-top:5.5rem">'));
  assert.ok(out.includes('<h3 id="kept" style="scroll-margin-top:5.5rem">'));
  assert.ok(out.includes('<h2>عنوان عادي بدون كلاس</h2>'));
  const extracted = extractTopicToc(SAMPLE).map((i) => i.id);
  const injected = [...out.matchAll(/id="(topic-section-\d+)"/g)].map((m) => m[1]);
  assert.deepEqual(injected, extracted.filter((id) => id.startsWith('topic-section-')));
});

test('inject is idempotent over already-injected html', () => {
  const once = injectTopicSectionIds(SAMPLE);
  assert.equal(injectTopicSectionIds(once), once);
});

test('empty input yields an empty toc and unchanged html', () => {
  assert.deepEqual(extractTopicToc('<p>لا عناوين</p>'), []);
  assert.equal(injectTopicSectionIds('<p>لا عناوين</p>'), '<p>لا عناوين</p>');
});
