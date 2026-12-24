import assert from 'node:assert/strict';
import test from 'node:test';
import { STANDALONE_BROWSER_LABS, standaloneBrowserLab } from './standaloneBrowserLabs';
import { LOCAL_LABS } from './localLabs';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { authoredHeadingSections } from '@/src/lib/readerPlace';
import { withReaderHeadingTargets } from '@/src/lib/readerHeadingTargets';

test('only reviewed standalone browser labs receive a native file download', () => {
  const topics = getAllTopics();
  assert.equal(STANDALONE_BROWSER_LABS.length, 9);
  assert.deepEqual(STANDALONE_BROWSER_LABS.map(x => [x.slug, x.anchor]),
    LOCAL_LABS.filter(x => x.family === 'browser').map(x => [x.slug, x.anchor]));
  for (const topic of topics) {
    const file = standaloneBrowserLab(topic.slug, topic.htmlContent);
    const entry = STANDALONE_BROWSER_LABS.find(x => x.slug === topic.slug);
    const sections = authoredHeadingSections(topic.htmlContent);
    const rendered = withReaderHeadingTargets(topic.htmlContent, sections, topic.slug);
    if (!entry) {
      assert.equal(file, null);
      assert.doesNotMatch(rendered, /aria-label="تنزيل ملف المختبر:[^"]+\.html"/);
      continue;
    }
    assert.ok(file);
    assert.equal(file.filename, entry.filename);
    assert.match(file.source, /^<!doctype html>/i);
    assert.match(file.source, /<\/html>$/i);
    assert.equal(decodeURIComponent(file.dataUrl.split(',').slice(1).join(',')), file.source);
    assert.ok(rendered.includes(`href="${file.dataUrl}" download="${file.filename}"`));
    assert.ok(rendered.includes('التنزيل لا يشغّله'));
    assert.equal(standaloneBrowserLab(topic.slug, topic.htmlContent.replace(`id="${entry.anchor}"`, 'id="missing"')), null);
    assert.equal(standaloneBrowserLab(topic.slug, topic.htmlContent.replace(
      `<!-- reader-example-return:${entry.anchor} -->`,
      `<pre><code>other content</code></pre><!-- reader-example-return:${entry.anchor} -->`,
    )), null);
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([id]) => id !== entry.anchor), topic.slug).includes(`download="${file.filename}"`));
  }
});
