import test from 'node:test';
import assert from 'node:assert/strict';
import { standaloneComposeLab, STANDALONE_COMPOSE_LAB } from './standaloneComposeLab';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { authoredHeadingSections } from '@/src/lib/readerPlace';
import { withReaderHeadingTargets } from '@/src/lib/readerHeadingTargets';

test('Compose download is anchored to the exact reviewed isolated config-only source', () => {
  const entry = STANDALONE_COMPOSE_LAB;
  for (const topic of getAllTopics()) {
    const file = standaloneComposeLab(topic.slug, topic.htmlContent);
    if (topic.slug !== entry.slug) { assert.equal(file, null); continue; }
    assert.ok(file);
    assert.equal(decodeURIComponent(file.dataUrl.split(',')[1]), file.source);
    assert.match(file.source, /"DOCKER_CONFIG": str\(docker_config\)/);
    assert.match(file.source, /"config", \*flags/);
    const rendered = withReaderHeadingTargets(topic.htmlContent, authoredHeadingSections(topic.htmlContent), topic.slug);
    assert.ok(rendered.includes(`download="${entry.filename}"`));
    assert.match(rendered, /يشغّل config فقط داخل مجلد تدريب مؤقت بإعداد Docker مستقل/);
    assert.equal(standaloneComposeLab(topic.slug, topic.htmlContent.replace(`id="${entry.anchor}"`, 'id="missing"')), null);
    assert.equal(standaloneComposeLab(topic.slug, topic.htmlContent.replace(
      `<!-- reader-example-return:${entry.anchor} -->`,
      `<pre><code>other</code></pre><!-- reader-example-return:${entry.anchor} -->`,
    )), null);
  }
});
