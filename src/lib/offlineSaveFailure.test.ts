import assert from 'node:assert/strict';
import { test } from 'node:test';
import { offlineSaveFailure } from './offlineSaveFailure';

test('offline messages route content mismatches to a reload', () => {
  for (const text of [
    'The loaded lesson and fetched page use different content versions. Reload before saving.',
    'تغير إصدار الدرس بعد فتحه. أعد تحميل الصفحة ثم حاول الحفظ مرة أخرى.',
  ]) {
    const failure = offlineSaveFailure(new Error(text));
    assert.equal(failure.recovery, 'reload');
    assert.match(failure.error, /نسخة الدرس المفتوحة تختلف/);
    assert.match(failure.error, /أعد تحميل الصفحة/);
  }
});

test('unproved asset coherence recommends reload without asserting a changed deployment, including old workers', () => {
  for (const text of [
    'Unable to verify the loaded app assets against the current lesson. Reload before saving offline.',
    'The app was updated after this lesson was opened. Reload before saving offline.',
  ]) {
    const failure = offlineSaveFailure(new Error(text));
    assert.equal(failure.recovery, 'reload');
    assert.match(failure.error, /تعذّر التأكد من تطابق ملفات الدرس المفتوح/);
    assert.match(failure.error, /أعد تحميل الصفحة وأنت متصل/);
    assert.doesNotMatch(failure.error, /نسخة الدرس المفتوحة تختلف|تغير إصدار الدرس|updated|assets/);
  }
});

test('offline messages distinguish capacity from unknown errors without exposing internal errors', () => {
  const quota = new Error('internal quota detail');
  quota.name = 'QuotaExceededError';
  assert.equal(offlineSaveFailure(quota).recovery, 'storage');
  const unknown = offlineSaveFailure(new Error('internal details: localhost/test'));
  assert.equal(unknown.recovery, 'retry');
  assert.doesNotMatch(unknown.error, /localhost|internal/);
});
