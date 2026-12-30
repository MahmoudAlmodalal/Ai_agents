import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from './topicRegistry';
import { authoredHeadingSections } from './readerPlace';
import { withReaderHeadingTargets } from './readerHeadingTargets';
import { onlineTopicTrainingFiles } from './onlineTrainingFiles';
import { addReaderTrainingFileLinks, readerTrainingFileLinkId, readerTrainingFileIndexId, sharedDiagramSourceTargets } from './readerTrainingFileLinks';
import { trainingFileEntryId } from './trainingFileIndex';

test('each published core and diagram source has exactly one real reader download and reciprocal links', () => {
  const topics = getAllTopics();
  let count = 0;
  for (const topic of topics) {
    const files = onlineTopicTrainingFiles([topic]);
    const html = withReaderHeadingTargets(topic.htmlContent, authoredHeadingSections(topic.htmlContent), topic.slug);
    const result = addReaderTrainingFileLinks(html, files);
    assert.deepEqual(result.entries, files, topic.slug);
    count += files.length;
    for (const file of files) {
      const download = ' download="' + file.filename + '"';
      assert.equal(result.html.split(download).length, 2);
      assert.equal(result.html.split('id="' + readerTrainingFileLinkId(file.filename) + '"').length, 2);
      assert.ok(result.html.includes('href="#' + readerTrainingFileIndexId(file.filename) + '"'));
      assert.ok(result.html.includes('href="/learn/training-files#' + trainingFileEntryId(file.path) + '"'));
    }
  }
  assert.equal(count, 61);
});

test('reader file index fails closed if actual download is absent, ambiguous or not a data link', () => {
  const file = { kind:'core-files' as const, filename:'example.py', path:'course/example.py',
    label:'Example', href:'/learn/example#lab' };
  const valid = '<a class="source" href="data:text/plain,abc" download="example.py">Source</a>';
  const result = addReaderTrainingFileLinks(valid, [file]);
  assert.equal(result.entries.length, 1);
  assert.ok(result.html.includes('href="data:text/plain,abc" download="example.py"'));
  for (const html of ['',valid+valid,valid.replace('data:text/plain,abc','/not-data'),valid.replace('example.py','wrong.py')]) {
    assert.deepEqual(addReaderTrainingFileLinks(html,[file]),{html,entries:[]});
  }
});

test('shared diagram explanation advertises only exact native source destinations', () => {
  const topic = getAllTopics().find(topic => topic.slug === 'mermaid-syntax')!;
  const files = onlineTopicTrainingFiles([topic]);
  const diagrams = files.filter(file => file.kind === 'diagram-files');
  assert.equal(diagrams.length, 3);
  const targets = sharedDiagramSourceTargets(topic.htmlContent, diagrams);
  assert.deepEqual(targets, Object.fromEntries(diagrams.map(file => [
    file.path, '/learn/mermaid-syntax#' + readerTrainingFileLinkId(file.filename),
  ])));
  const file = diagrams[0];
  assert.deepEqual(sharedDiagramSourceTargets(topic.htmlContent,[file]), {});
  const missing = topic.htmlContent.replace(' download="' + file.filename + '"', '');
  assert.equal(sharedDiagramSourceTargets(missing,diagrams)[file.path], undefined);
  const duplicate = topic.htmlContent +
    '<a href="data:text/plain,duplicate" download="' + file.filename + '">duplicate</a>';
  assert.equal(sharedDiagramSourceTargets(duplicate,diagrams)[file.path], undefined);
});
