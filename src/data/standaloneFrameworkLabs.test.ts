import assert from 'node:assert/strict';
import test from 'node:test';
import { STANDALONE_FRAMEWORK_LABS, standaloneFrameworkLab } from './standaloneFrameworkLabs';
import { LOCAL_LABS } from './localLabs';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { authoredHeadingSections } from '@/src/lib/readerPlace';
import { withReaderHeadingTargets } from '@/src/lib/readerHeadingTargets';

test('the reviewed Framework downloads match exact authored anchors and omit incomplete or unreviewed code', () => {
  const topics = getAllTopics();
  assert.equal(STANDALONE_FRAMEWORK_LABS.length, 3);
  for (const topic of topics) {
    const entry = STANDALONE_FRAMEWORK_LABS.find(x => x.slug === topic.slug);
    const file = standaloneFrameworkLab(topic.slug, topic.htmlContent);
    const sections = authoredHeadingSections(topic.htmlContent);
    const rendered = withReaderHeadingTargets(topic.htmlContent, sections, topic.slug);
    if (!entry) {
      assert.equal(file, null);
      assert.doesNotMatch(rendered, /ملف Python تدريبي مستقل مطابق للكود أدناه، يحتاج تجهيز الاعتماديات/);
      continue;
    }
    assert.ok(file);
    assert.equal(LOCAL_LABS.find(lab => lab.slug === topic.slug && lab.anchor === entry.anchor)?.family, 'framework');
    assert.equal(file.filename, entry.filename);
    const guard = 'if not __debug__:\n    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")\n\n';
    assert.ok(file.source.includes(guard));
    const guardAt=topic.htmlContent.indexOf(guard,topic.htmlContent.indexOf('id="'+entry.anchor+'"'));
    assert.ok(guardAt>=0&&guardAt<topic.htmlContent.indexOf('<!-- reader-example-return:'+entry.anchor+' -->'));
    assert.equal(standaloneFrameworkLab(topic.slug,topic.htmlContent.slice(0,guardAt)+topic.htmlContent.slice(guardAt+guard.length)),null);

    assert.equal(decodeURIComponent(file.dataUrl.split(',')[1]), file.source);
    assert.ok(rendered.includes(`href="${file.dataUrl}" download="${file.filename}"`));
    assert.ok(rendered.includes('شغّله يدويًا من بيئة تدريب منفصلة'));
    assert.equal(standaloneFrameworkLab(topic.slug, topic.htmlContent.replace(`id="${entry.anchor}"`, 'id="missing"')), null);
    assert.equal(standaloneFrameworkLab(topic.slug, topic.htmlContent.replace(
      `<!-- reader-example-return:${entry.anchor} -->`,
      `<pre><code>other content</code></pre><!-- reader-example-return:${entry.anchor} -->`,
    )), null);
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([id]) => id !== entry.anchor), topic.slug).includes(`download="${file.filename}"`));
  }
});
