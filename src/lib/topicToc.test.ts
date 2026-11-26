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

test('extract lists the lesson h2 then h3 sections in order, with clean titles and levels', () => {
  const toc = extractTopicToc(SAMPLE);
  assert.deepEqual(toc, [
    { id: 'topic-section-1', title: 'عنوان الدرس', level: 2 },
    { id: 'topic-section-2', title: '1. القسم الأول', level: 3 },
    { id: 'topic-section-3', title: '2. القسم الثاني', level: 3 },
  ]);
});

test('inject adds the same ids extraction lists and leaves other markup alone', () => {
  const out = injectTopicSectionIds(SAMPLE);
  assert.ok(out.includes('<h2 id="topic-section-1" style="scroll-margin-top:5.5rem" class="step-title">عنوان الدرس</h2>'));
  assert.ok(out.includes('<h3 id="topic-section-2" style="scroll-margin-top:5.5rem">1. القسم <strong>الأول</strong></h3>'));
  assert.ok(out.includes('<h2 id="custom" class="step-title">'));
  assert.ok(out.includes('<h3 id="kept">'));
  assert.ok(out.includes('<h2>عنوان عادي بدون كلاس</h2>'));
  const extracted = extractTopicToc(SAMPLE).map((i) => i.id);
  const injected = [...out.matchAll(/id="(topic-section-\d+)"/g)].map((m) => m[1]);
  assert.deepEqual(injected, extracted);
});

test('inject is idempotent over already-injected html', () => {
  const once = injectTopicSectionIds(SAMPLE);
  assert.equal(injectTopicSectionIds(once), once);
});

test('empty input yields an empty toc and unchanged html', () => {
  assert.deepEqual(extractTopicToc('<p>لا عناوين</p>'), []);
  assert.equal(injectTopicSectionIds('<p>لا عناوين</p>'), '<p>لا عناوين</p>');
});
