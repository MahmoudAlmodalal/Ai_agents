import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToString } from 'react-dom/server';
import RouteError from './error.tsx';
import GlobalError from './global-error.tsx';

test('RouteError renders an Arabic alert with retry and navigation links', () => {
  const html = renderToString(<RouteError error={new Error('boom')} reset={() => {}} />);
  assert.match(html, /role="alert"/);
  assert.match(html, /حدث خطأ غير متوقع/);
  assert.match(html, /إعادة المحاولة/);
  // Neutral wording only: no promise that the error is temporary or that data survived.
  assert.match(html, /إعادة المحاولة لا تمسح بياناتك المحفوظة/);
  assert.doesNotMatch(html, /خطأ مؤقت/);
  assert.doesNotMatch(html, /لم تتأثر/);
  assert.match(html, /href="\/"/);
  assert.match(html, /href="\/start"/);
  assert.match(html, /dir="rtl"/);
  // Never surface the raw error message to learners.
  assert.doesNotMatch(html, /boom/);
});

test('GlobalError renders a standalone Arabic page shell', () => {
  const html = renderToString(<GlobalError error={new Error('boom')} reset={() => {}} />);
  assert.match(html, /lang="ar"/);
  assert.match(html, /dir="rtl"/);
  assert.match(html, /حدث خطأ غير متوقع/);
  assert.match(html, /إعادة المحاولة/);
  assert.doesNotMatch(html, /boom/);
});
