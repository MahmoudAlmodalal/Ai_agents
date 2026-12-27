import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { practiceBundle } from './offlineStorage';

test('the exported offline manifest matches all pinned worker assets, without private records or other labs', () => {
  const worker = readFileSync('public/sw.js', 'utf8');
  const { files, version } = runInNewContext(worker + '\n({files:PRACTICE_FILES,version:PRACTICE_VERSION})', {
    URL, self: { location: new URL('http://localhost'), addEventListener() {} },
  });
  assert.equal(version, practiceBundle.version);
  assert.deepEqual(Object.keys(files), practiceBundle.files);
  for (const path of practiceBundle.files) {
    const contents = readFileSync('public' + path);
    assert.equal(createHash('sha256').update(contents).digest('hex'), files[path]);
    assert.doesNotMatch(path, /booking|project|notes/);
  }
});
