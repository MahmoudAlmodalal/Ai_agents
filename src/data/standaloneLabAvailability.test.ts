import { STANDALONE_COMPOSE_LAB } from './standaloneComposeLab';
import { STANDALONE_FRAMEWORK_LABS } from './standaloneFrameworkLabs';
import { STANDALONE_BASH_LABS } from './standaloneBashLabs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { includedLocalLabs } from './localLabs';
import { standaloneLabAvailability } from './standaloneLabAvailability';
import { STANDALONE_BROWSER_LABS } from './standaloneBrowserLabs';
import { STANDALONE_PYTHON_LABS } from './standalonePythonLabs';
import { STANDALONE_NODE_LABS } from './standaloneNodeLabs';

test('lab file availability projects only verified filenames and anchors, not sources', () => {
  const topics = getAllTopics();
  const files = standaloneLabAvailability(topics);
  assert.equal(files.size, 53);
  const expected = [...STANDALONE_BROWSER_LABS, ...STANDALONE_PYTHON_LABS, ...STANDALONE_NODE_LABS, ...STANDALONE_BASH_LABS, ...STANDALONE_FRAMEWORK_LABS, STANDALONE_COMPOSE_LAB];
  const labs = includedLocalLabs(topics);
  assert.equal(labs.filter(lab => !files.has(lab.slug)).length, 3);
  for (const entry of expected) {
    assert.deepEqual(files.get(entry.slug), { filename: entry.filename, anchor: entry.anchor });
    assert.ok(labs.some(lab => lab.slug === entry.slug && lab.anchor === entry.anchor));
    const topic = topics.find(item => item.slug === entry.slug)!;
    assert.equal(standaloneLabAvailability([{ ...topic, htmlContent: topic.htmlContent.replace(`id="${entry.anchor}"`, 'id="missing"') }]).size, 0);
    assert.equal(standaloneLabAvailability([{ ...topic, htmlContent: topic.htmlContent.replace(
      `<!-- reader-example-return:${entry.anchor} -->`,
      `<pre><code>ambiguous</code></pre><!-- reader-example-return:${entry.anchor} -->`,
    ) }]).size, 0);
  }
});
