import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from '@/src/lib/topicRegistry';

test('copyable lesson code treats markup and diagram delimiters as literal source', () => {
  const unescaped: string[] = [];
  for (const topic of getAllTopics()) {
    const blocks = topic.htmlContent.matchAll(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi);
    for (const block of blocks) {
      // TopicHtmlContent copies textContent, so raw elements inside source
      // would drop delimiters (XML tags, generics, Mermaid line breaks).
      const tags = block[1].match(/<\/?[a-z][\w:-]*(?=[\s/>])[^<>]*>/gi) ?? [];
      if (tags.length) unescaped.push(topic.slug + ': ' + tags.join(', '));
    }
  }
  assert.deepEqual(unescaped, [], 'Escape literal angle brackets in copyable source.');
});
