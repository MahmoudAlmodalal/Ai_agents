import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../scripts/measure-reader-build.cjs', import.meta.url));
const routes = ['index', 'learn/project-idea-mvp', 'learn/user-flow-modeling', 'learn/project-portfolio-entry', 'learn/diagram-lab', 'saved', 'dashboard'];
const guards = ['--check-no-lab-catalog', '--check-home-no-motion', '--check-no-production-catalog'];

function fixture(t: TestContext) {
  const root = mkdtempSync(join(tmpdir(), 'course-build-check-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const folder = join(root, '.next');
  const chunks = join(folder, 'static/chunks');
  mkdirSync(chunks, { recursive: true });
  writeFileSync(join(chunks, 'initial.js'), 'console.log("initial");');
  const html = '<link rel="preload" href="/_next/static/chunks/initial.js" as="script"><script src="/_next/static/chunks/initial.js"></script>';
  for (const route of routes) {
    const page = join(folder, 'server/app', route + '.html');
    mkdirSync(join(page, '..'), { recursive: true });
    writeFileSync(page, html);
  }
  const run = (...flags: string[]) => spawnSync(process.execPath, [script, ...flags, root], { encoding: 'utf8' });
  return { chunks, root, run };
}

test('build-output guards ignore deferred files and selected HTML lesson text', t => {
  const { chunks, root, run } = fixture(t);
  const lessonProse = 'اختَر ادعاء أداء لمشروعك\nافترض حدوث تأخير بعد إصدار تجريبي لمشروعك\nMotionValue';
  writeFileSync(join(chunks, 'deferred.js'), lessonProse);
  const page = join(root, '.next/server/app/learn/project-idea-mvp.html');
  writeFileSync(page, '<script src="/_next/static/chunks/initial.js"></script><p>' + lessonProse + '</p>');
  const result = run(...guards);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /\/learn\/project-idea-mvp/);
});

test('build-output guards fail for each demonstrated initial-bundle regression', t => {
  const { chunks, run } = fixture(t);
  for (const [flag, marker, diagnostic] of [
    [guards[0], 'اختَر ادعاء أداء لمشروعك', 'local lab catalog prose'],
    [guards[1], 'MotionValue', 'motion runtime marker'],
    [guards[2], 'افترض حدوث تأخير بعد إصدار تجريبي لمشروعك', 'production lesson prose'],
  ]) {
    writeFileSync(join(chunks, 'initial.js'), marker);
    const result = run(flag);
    assert.equal(result.status, 1, result.stdout);
    assert.ok(result.stderr.includes(diagnostic), result.stderr);
    // Measurement without an explicit guard still reports the bytes.
    assert.equal(run().status, 0);
  }
});

test('build-output check fails rather than passing when a referenced chunk is absent', t => {
  const { chunks, run } = fixture(t);
  rmSync(join(chunks, 'initial.js'));
  const result = run(...guards);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /initial\.js/);
});
