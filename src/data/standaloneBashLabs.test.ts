import assert from 'node:assert/strict';
import test from 'node:test';
import { STANDALONE_BASH_LABS, standaloneBashLab } from './standaloneBashLabs';
import { LOCAL_LABS } from './localLabs';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { authoredHeadingSections } from '@/src/lib/readerPlace';
import { withReaderHeadingTargets } from '@/src/lib/readerHeadingTargets';

test('the reviewed Bash downloads match exact authored anchors and omit incomplete or unreviewed code', () => {
  const topics = getAllTopics();
  assert.equal(STANDALONE_BASH_LABS.length, 4);
  for (const topic of topics) {
    const entry = STANDALONE_BASH_LABS.find(x => x.slug === topic.slug);
    const file = standaloneBashLab(topic.slug, topic.htmlContent);
    const sections = authoredHeadingSections(topic.htmlContent);
    const rendered = withReaderHeadingTargets(topic.htmlContent, sections, topic.slug);
    if (!entry) {
      assert.equal(file, null);
      assert.doesNotMatch(rendered, /aria-label="تنزيل ملف المختبر:[^"]+\.sh"/);
      continue;
    }
    assert.ok(file);
    assert.equal(LOCAL_LABS.find(lab => lab.slug === topic.slug && lab.anchor === entry.anchor)?.family, 'bash');
    assert.equal(file.filename, entry.filename);
    assert.equal(decodeURIComponent(file.dataUrl.split(',')[1]), file.source);
    assert.ok(rendered.includes(`href="${file.dataUrl}" download="${file.filename}"`));
    assert.ok(rendered.includes('شغّله يدويًا من مجلد تدريب منفصل'));
    assert.equal(standaloneBashLab(topic.slug, topic.htmlContent.replace(`id="${entry.anchor}"`, 'id="missing"')), null);
    assert.equal(standaloneBashLab(topic.slug, topic.htmlContent.replace(
      `<!-- reader-example-return:${entry.anchor} -->`,
      `<pre><code>other content</code></pre><!-- reader-example-return:${entry.anchor} -->`,
    )), null);
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([id]) => id !== entry.anchor), topic.slug).includes(`download="${file.filename}"`));
  }
});
