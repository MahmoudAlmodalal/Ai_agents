import assert from 'node:assert/strict';
import test from 'node:test';
import { STANDALONE_PYTHON_LABS, standalonePythonLab } from './standalonePythonLabs';
import { LOCAL_LABS } from './localLabs';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { authoredHeadingSections } from '@/src/lib/readerPlace';
import { withReaderHeadingTargets } from '@/src/lib/readerHeadingTargets';

test('the reviewed Python downloads match exact authored anchors and omit incomplete or unreviewed code', () => {
  const topics = getAllTopics();
  assert.equal(STANDALONE_PYTHON_LABS.length, 30);
  assert.deepEqual(STANDALONE_PYTHON_LABS.map(lab => lab.slug), LOCAL_LABS.filter(lab => lab.family === 'python').map(lab => lab.slug));
  for (const topic of topics) {
    const entry = STANDALONE_PYTHON_LABS.find(x => x.slug === topic.slug);
    const file = standalonePythonLab(topic.slug, topic.htmlContent);
    const sections = authoredHeadingSections(topic.htmlContent);
    const rendered = withReaderHeadingTargets(topic.htmlContent, sections, topic.slug);
    if (!entry) {
      assert.equal(file, null);
      assert.doesNotMatch(rendered, /ملف Python تدريبي مستقل مطابق للكود أدناه\. التنزيل/);
      continue;
    }
    assert.ok(file);
    assert.equal(LOCAL_LABS.find(lab => lab.slug === topic.slug && lab.anchor === entry.anchor)?.family, 'python');
    assert.equal(file.filename, entry.filename);
    assert.equal(decodeURIComponent(file.dataUrl.split(',')[1]), file.source);
    assert.ok(rendered.includes(`href="${file.dataUrl}" download="${file.filename}"`));
    assert.ok(rendered.includes('نفّذ أمر التشغيل المكتوب في الشرح بنفسك'));
    if (entry.slug === 'project-handoff-package') assert.match(rendered, /يحتاج Git 2.32\+ على Linux\/macOS\/WSL/);
    if (entry.slug === 'project-operations-runbook') assert.match(rendered, /ينشئ ثلاث قواعد SQLite تعليمية داخل مجلد مؤقت/);
    assert.equal(standalonePythonLab(topic.slug, topic.htmlContent.replace(`id="${entry.anchor}"`, 'id="missing"')), null);
    assert.equal(standalonePythonLab(topic.slug, topic.htmlContent.replace(
      `<!-- reader-example-return:${entry.anchor} -->`,
      `<pre><code>other content</code></pre><!-- reader-example-return:${entry.anchor} -->`,
    )), null);
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([id]) => id !== entry.anchor), topic.slug).includes(`download="${file.filename}"`));
  }
});

test('every assertion-based core Python download refuses optimization before any fixture work',()=>{
  const topics=getAllTopics();
  let assertionBased=0;
  for(const entry of STANDALONE_PYTHON_LABS){
    const topic=topics.find(t=>t.slug===entry.slug)!;
    const source=standalonePythonLab(topic.slug,topic.htmlContent)!.source;
    if(!/^\s*assert\b/m.test(source))continue;
    assertionBased++;
    assert.match(source,/^(?:#[^\n]*\n|\n)*if not __debug__:\n    raise SystemExit\("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun\."\)\n/,entry.filename);
    assert.ok(source.indexOf('if not __debug__:')<source.search(/^\s*assert\b/m),entry.filename);
  }
  assert.equal(assertionBased,30);
});
