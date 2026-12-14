import React from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { SavedLessonVersion } from './SavedLessonVersion';

test('saved reader labels an older readable version without claiming a live update check', () => {
  const older = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={4} online={false} slug="user-flow-modeling" />);
  assert.match(older, /إصدار المحتوى المحفوظ: <bdi dir="ltr">3<\/bdi>/);
  assert.match(older, /الفهرس المفتوح يعرض إصدارًا أحدث: <bdi dir="ltr">4<\/bdi>/);
  assert.match(older, /هاي النسخة لسه قابلة للقراءة/);
  assert.match(older, /تحديث النسخة المحفوظة/);
  assert.doesNotMatch(older, /href=/);
  const online = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={4} online slug="user-flow-modeling" />);
  assert.match(online, /href="\/learn\/user-flow-modeling#reader-save-tools"/);
  assert.match(online, /افتح أدوات التحديث في الدرس/);
});

test('same, unknown, or older catalog versions do not imply saved content is globally up to date', () => {
  for (const catalog of [undefined, 3, 2, Infinity]) {
    const html = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={catalog} online slug="user-flow-modeling" />);
    assert.match(html, /إصدار المحتوى المحفوظ/);
    assert.doesNotMatch(html, /أحدث|تحديث|آخر إصدار/);
  }
  assert.equal(renderToStaticMarkup(<SavedLessonVersion saved={0} catalog={4} online slug="user-flow-modeling" />), '');
});
