import test from 'node:test';
import assert from 'node:assert/strict';
import { explicitPrerequisiteTopics, prerequisiteReferences } from './prerequisiteReferences';
import { getAllTopics } from './topicRegistry';

test('recognizes explicit numbered topic references, conjunctions, alternatives, and ranges without guessing', () => {
  assert.deepEqual(explicitPrerequisiteTopics('مخرج الموضوع 01، وثيقة أخرى (موضوع 07)'), [1, 7]);
  assert.deepEqual(explicitPrerequisiteTopics('الموضوعان ٢٠ و۲۳'), [20, 23]);
  assert.deepEqual(explicitPrerequisiteTopics('اختيار إطار خادم واحد (الموضوع 41 أو الموضوع 42)'), [41, 42]);
  assert.deepEqual(explicitPrerequisiteTopics('المواضيع 4–17، الموضوع 14'), Array.from({ length: 14 }, (_, i) => i + 4));
  assert.deepEqual(explicitPrerequisiteTopics('الموضوع 39 و41 أو 42'), [39, 41, 42]);
  assert.deepEqual(explicitPrerequisiteTopics('الدرس السابق (45–46)، Node.js 22، PRD.md، محاضرة 20'), []);
  assert.deepEqual(explicitPrerequisiteTopics('المواضيع السابقة (1–23)، لا يلزم إعداد MCP'), []);
  assert.deepEqual(explicitPrerequisiteTopics('الموضوع 2026، الموضوع 0، المواضيع 58–90، المواضيع 42–41'), []);
});

test('resolves canonical titles and only available topics, retaining absent references for a partial archive', () => {
  const all = getAllTopics();
  const auth = all.find(t => t.slug === 'auth-permissions')!;
  const refs = prerequisiteReferences(auth.prerequisites[0], all, auth.number);
  assert.deepEqual(refs.map(ref => ref.topic?.slug), ['django-backend', 'fastapi-backend']);
  const partial = prerequisiteReferences(auth.prerequisites[0], [all.find(t => t.slug === 'fastapi-backend')!], auth.number);
  assert.deepEqual(partial.map(ref => [ref.number, ref.topic?.slug ?? null]), [['41', null], ['42', 'fastapi-backend']]);
  assert.deepEqual(prerequisiteReferences('الموضوع 43', all, '43'), []);
  const design = all.find(t => t.slug === 'tailwind-css-responsive')!;
  assert.deepEqual(prerequisiteReferences(design.prerequisites[2], all, design.number).map(ref => ref.topic?.slug), ['nextjs-app-router']);
  for (const t of all) for (const p of t.prerequisites) {
    const resolved = prerequisiteReferences(p, all, t.number);
    assert.equal(new Set(resolved.map(ref => ref.number)).size, resolved.length);
    for (const ref of resolved) assert.ok(ref.topic && ref.topic.number === ref.number, t.slug);
  }
});
