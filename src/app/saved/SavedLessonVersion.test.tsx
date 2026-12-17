import React from 'react';
import assert from 'node:assert/strict';
import test from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { SavedLessonVersion, savedLessonVersionLabelId } from './SavedLessonVersion';

test('saved reader labels an older readable version without claiming a live update check', () => {
  const older = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={4} online={false} slug="user-flow-modeling" />);
  assert.match(older, /إصدار المحتوى المحفوظ: <bdi dir="ltr">3<\/bdi>/);
  assert.match(older, /الفهرس المفتوح يعرض إصدارًا أحدث: <bdi dir="ltr">4<\/bdi>/);
  assert.match(older, /هاي النسخة لسه قابلة للقراءة/);
  assert.match(older, /saved-lesson-user-flow-modeling-version/);
  assert.match(older, /فتح الدرس ما بيستبدلها.*انتظر تأكيد الحفظ/);
  assert.match(older, /تحديث النسخة المحفوظة/);
  assert.doesNotMatch(older, /href=/);
  const online = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={4} online slug="user-flow-modeling" />);
  assert.match(online, /href="\/learn\/user-flow-modeling#reader-save-tools"/);
  assert.match(online, /افتح أدوات التحديث في الدرس/);
});

test('same or unknown catalog versions do not imply saved content is globally up to date', () => {
  for (const catalog of [undefined, 3, Infinity]) {
    const html = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={catalog} online slug="user-flow-modeling" />);
    assert.match(html, /إصدار المحتوى المحفوظ/);
    if (catalog === 3) assert.match(html, /رقم الإصدار مطابق للفهرس المفتوح، من غير فحص مباشر للموقع/);
    else {
      assert.match(html, /ما في رقم إصدار من الفهرس المفتوح للمقارنة/);
      assert.doesNotMatch(html, /مطابق/);
    }
    assert.doesNotMatch(html, /أحدث|تحديث|آخر إصدار|href=/);
  }
  assert.equal(renderToStaticMarkup(<SavedLessonVersion saved={0} catalog={4} online slug="user-flow-modeling" />), '');
});


test('an older open catalog does not recommend replacing the newer saved copy', () => {
  for (const online of [true, false]) {
    const html = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={2} online={online} slug="user-flow-modeling" />);
    assert.match(html, /الفهرس المفتوح يعرض إصدارًا أقدم من نسختك المحفوظة: <bdi dir="ltr">2<\/bdi>/);
    assert.match(html, /مش فحص لآخر إصدار على الموقع/);
    assert.doesNotMatch(html, /href=|تحديث/);
  }
});

test('the label shared by the reading links includes either direction of the comparison but not update instructions', () => {
  const slug = 'user-flow-modeling';
  const versionLabelId = savedLessonVersionLabelId(slug);
  for (const [catalog, expected] of [[4, 'إصدارًا أحدث'], [2, 'إصدارًا أقدم']] as const) {
    const html = renderToStaticMarkup(<SavedLessonVersion saved={3} catalog={catalog} online slug={slug} />);
    const label = html.split(`id="${versionLabelId}"`)[1]?.split('</p>')[0] ?? '';
    assert.ok(label.includes('إصدار المحتوى المحفوظ: <bdi dir="ltr">3</bdi>'));
    assert.ok(label.includes(expected));
    assert.ok(label.includes(`<bdi dir="ltr">${catalog}</bdi>`));
    assert.doesNotMatch(label, /href=|تحديث|انتظر/);
  }
});
