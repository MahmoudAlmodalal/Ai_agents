import assert from 'node:assert/strict';
import { test } from 'node:test';
import { launchSteps, phases } from '@/src/data/launchPrompts';
import { getAllTopics } from './topicRegistry';
import {
  designIndex, emptyLaunch, launchCount, launchPrompt, launchReport, NOTE_LIMIT,
  publicAddress, readLaunch, resumeFrom, type LaunchDraft,
} from './launchGuide';

const done: LaunchDraft = {
  idea: 'متابعة الواجبات', hosting: 'static', url: 'https://my-project.netlify.app/',
  results: Array.from({length: launchCount}, (_, i) => 'نتيجتي رقم ' + (i + 1)), note: '',
};

test('each launch path leads through all phases to a visitor check with valid lessons', () => {
  const topics = new Set(getAllTopics().map(topic => topic.slug));
  const expected = ['idea','scope','design','setup','screen','build','data','finish','verify','handoff','preflight','release','host','preview','publish','live'];
  for (const hosting of ['server', 'static'] as const) {
    const steps = launchSteps(hosting);
    assert.deepEqual(steps.map(step => step.id), expected);
    assert.deepEqual([...new Set(steps.map(step => step.phase))], phases);
    steps.forEach((step, i) => {
      assert.ok(topics.has(step.lesson), step.lesson);
      const draft = {...resumeFrom(done, i), hosting};
      const text = launchPrompt(draft);
      for (const line of [draft.idea, ...draft.results, step.instruction, step.output, step.check]) assert.ok(text.includes(line));
      assert.ok(!text.includes(done.url));
      assert.ok(!text.includes(step.example));
    });
  }
  assert.equal(launchPrompt(done), '');
  assert.ok(launchReport(done).includes(done.url));
});

test('rewinding invalidates downstream work, including a stale URL, and reroutes prompts', () => {
  const change = resumeFrom(done, designIndex);
  assert.equal(change.url, '');
  assert.equal(change.note, done.results[designIndex]);
  assert.deepEqual(change.results, done.results.slice(0, designIndex));
  assert.equal(resumeFrom(done, 0).hosting, 'undecided');
  const host = resumeFrom(done, 12);
  assert.match(launchPrompt(host), /Netlify Drop/);
  assert.match(launchPrompt({...host, hosting:'server'}), /Render/);
  assert.doesNotMatch(launchReport(host), /netlify\.app/);
});

test('troubleshooting stays on the same task and separates observations from fixes', () => {
  const step = resumeFrom(done, 6);
  const prompt = launchPrompt(step, 'اختفت القائمة');
  assert.match(prompt, /اختفت القائمة/);
  assert.match(prompt, /للقراءة فقط/);
  assert.ok(prompt.includes(launchSteps('static')[6].check));
  assert.ok(!launchPrompt(step).includes('اختفت القائمة'));
});

test('public link validation rejects local addresses, unsafe schemes, credentials and link parameters', () => {
  for (const url of ['http://localhost:3000', 'javascript:alert(1)', 'https://127.0.0.1', 'https://[::1]',
    'https://test.localhost', 'https://a.test', 'https://user:pw@a.org', 'https://a.org/?access=abc',
    'https://a.org/#secret', 'https://a.org\\path', 'https://a..org']) assert.equal(publicAddress(url), null, url);
  assert.equal(publicAddress(' https://my-demo.onrender.com '), 'https://my-demo.onrender.com/');
});

test('only valid, contiguous progress can be restored', () => {
  for (const draft of [emptyLaunch, resumeFrom(done, 2), done]) assert.deepEqual(readLaunch(JSON.stringify(draft)), draft);
  assert.equal(readLaunch('{'), null);
  for (const patch of [{idea: ''}, {hosting:'undecided'}, {results: [' ']}, {results: [...done.results, 'extra']},
    {results: [5]}, {note:'a'.repeat(NOTE_LIMIT + 1)}, {url:'http://localhost'}]) {
    assert.equal(readLaunch(JSON.stringify({...done, ...patch})), null);
  }
});
