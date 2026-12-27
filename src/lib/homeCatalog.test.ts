import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { createHomeSearchIndex, matchCatalogMetadataShortcut, matchCatalogOutputShortcuts, toHomeCatalogTopic } from './homeCatalog';
import { buildHomeSearchIndex } from './homeSearchBodies';
import { homeCatalogTopicsWithLabs } from './homeCatalogServer';
import { includedLocalLabs } from '@/src/data/localLabs';
import { buildTopicSearchFields, compileTopicMatcher, normalizeArabic, stripHtml, topicMatches, parseCatalogLessonAddress, matchLabDownloadFilename, matchDiagramDownloadFilename, matchRubricWorksheetFilename, matchRubricPrintFilename } from '@/src/utils/searchUtils';

test('the home projection keeps the exact speech excerpt without full search text or authored HTML', () => {
  const topics = getAllTopics();
  for (const original of topics) {
    const item = toHomeCatalogTopic(original);
    assert.equal(Object.hasOwn(item, 'htmlContent'), false);
    assert.equal(Object.hasOwn(item, 'searchBody'), false);
    assert.equal(item.speechExcerpt, stripHtml(original.htmlContent).slice(0, 1500));
    assert.equal(item.slug, original.slug);
    assert.equal(item.id, original.id);
    assert.equal(Object.hasOwn(item, 'goal'), false);
    assert.deepEqual(item.outputs, original.outputs);
    assert.deepEqual(item.checklist, original.checklist);
    assert.equal(item.checklistCount, original.checklistCount);
    assert.equal(item.publicationStatus, original.publicationStatus);
  }
  const projection = topics.map(toHomeCatalogTopic);
  const index = buildHomeSearchIndex(projection);
  for (const query of ['TOKEN_UNDECIDED', 'QA-07', 'E.R.D.', 'مشكلة تخمة المهارات']) {
    const matches = (body: (topic: typeof topics[number]) => string) => topics
      .filter(topic => topicMatches(query, buildTopicSearchFields([
        topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary, topic.tags.join(' '), body(topic),
      ]))).map(topic => topic.slug);
    assert.deepEqual(projection.filter(topic => compileTopicMatcher(query)(index.get(topic.id)!)).map(topic => topic.slug), matches(topic => stripHtml(topic.htmlContent)));
  }
});

test('the home search index is lazy, reused across clears, and belongs only to its topic list', () => {
  const original = toHomeCatalogTopic(getAllTopics()[0]);
  let bodyReads = 0;
  const getIndex = createHomeSearchIndex([original], () => { bodyReads += 1; return 'isolated body marker'; });
  assert.equal(bodyReads, 0);
  const first = getIndex();
  assert.equal(bodyReads, 1);
  assert.equal(compileTopicMatcher('body marker')(first.get(original.id)!), true);
  assert.equal(getIndex(), first);
  assert.equal(bodyReads, 1);

  const replacement = createHomeSearchIndex([original], () => 'another edition')();
  assert.notEqual(first, replacement);
  assert.equal(compileTopicMatcher('body marker')(replacement.get(original.id)!), false);
  assert.equal(compileTopicMatcher('another edition')(replacement.get(original.id)!), true);
});

test('the compiled local index preserves original raw and technical matches for the entire catalog', () => {
  const authored = getAllTopics();
  const topics = authored.map(toHomeCatalogTopic);
  const index = buildHomeSearchIndex(topics);
  // The earlier comparison normalized each field and each query separately.
  const legacyTechnical = (value: string) => normalizeArabic(value)
    .replace(/\b(?:[a-z]\.)+[a-z]\b\.?/g, acronym => acronym.replace(/\./g, ''))
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  for (const query of ['TOKEN_UNDECIDED', 'QA-07', 'E.R.D.', 'مشكلة تخمة المهارات', '«docs/SRS.MD»،',
    'use-case-diagram', 'لا يوجد شيء مطلقا', 'rollback', 'MCP', 'API', '  ', '--', 'أَسئلة']) {
    const raw = normalizeArabic(query);
    const tech = legacyTechnical(query);
    const expected = topics.filter(topic => !raw || [
      topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary, topic.tags.join(' '), stripHtml(authored.find(item => item.slug === topic.slug)!.htmlContent),
    ].some(field => normalizeArabic(field).includes(raw) || Boolean(tech && legacyTechnical(field).includes(tech))))
      .map(topic => topic.slug);
    const matches = compileTopicMatcher(query);
    assert.deepEqual(topics.filter(topic => matches(index.get(topic.id)!)).map(topic => topic.slug), expected);
  }
});


test('home lab shortcuts include only existing authored anchors and no full directory metadata', () => {
  const topics = getAllTopics();
  const labs = includedLocalLabs(topics);
  const projected = homeCatalogTopicsWithLabs(topics);
  assert.equal(projected.filter(topic => topic.localLabAnchor).length, 56);
  assert.deepEqual(projected.filter(topic => topic.localLabAnchor).map(({ slug, localLabAnchor }) => [slug, localLabAnchor]),
    labs.map(({ slug, anchor }) => [slug, anchor]));
  for (const topic of projected) {
    const source = topics.find(item => item.slug === topic.slug)!;
    const plain = toHomeCatalogTopic(source);
    const { localLabAnchor, diagramSourceAnchor, labDownloadFilename, diagramDownloadFiles, supplementalExampleDownloadFiles, rubricWorksheetFilename, rubricPrintFilename, ...rest } = topic;
    assert.deepEqual(rest, plain);
    for (const file of supplementalExampleDownloadFiles ?? []) {
      assert.deepEqual(Object.keys(file).sort(), ['anchor', 'filename']);
      assert.ok(source.htmlContent.includes(`id="${file.anchor}"`));
    }
    assert.equal(rubricWorksheetFilename, 'rubric-evidence-'+topic.slug+'.md');
    assert.equal(rubricPrintFilename, 'rubric-evidence-'+topic.slug+'-print.html');
    if (localLabAnchor) {
      assert.ok(source.htmlContent.includes(`id="${localLabAnchor}"`));
      assert.ok(labDownloadFilename);
      assert.equal(matchLabDownloadFilename(labDownloadFilename, projected)?.slug, topic.slug);
    } else assert.equal(labDownloadFilename, undefined);
    if (diagramSourceAnchor) assert.ok(source.htmlContent.includes(`id="${diagramSourceAnchor}"`));
    for (const file of diagramDownloadFiles ?? []) assert.equal(matchDiagramDownloadFilename(file.filename, projected)?.file.anchor, file.anchor);
  }
  assert.deepEqual(projected.filter(topic => topic.diagramSourceAnchor).map(({ slug, diagramSourceAnchor }) => [slug, diagramSourceAnchor]), [
    ['mermaid-syntax', 'mermaid-meaning-review-example'],
    ['plantuml', 'plantuml-role-review-example'],
  ]);
  assert.ok(projected.every(topic => !topic.localLabAnchor || !topic.diagramSourceAnchor));
  const mermaid = topics.find(topic => topic.slug === 'mermaid-syntax')!;
  assert.equal(homeCatalogTopicsWithLabs([{ ...mermaid, htmlContent: mermaid.htmlContent.replace('id="mermaid-meaning-review-example"', 'id="missing"') }])[0].diagramSourceAnchor, undefined);
  const git = topics.find(topic => topic.slug === 'github-docs-collaboration')!;
  const missing = { ...git, htmlContent: git.htmlContent.replace('id="github-local-remote-lab"', 'id="missing"') };
  assert.equal(homeCatalogTopicsWithLabs([missing])[0].localLabAnchor, undefined);
  assert.deepEqual(homeCatalogTopicsWithLabs([]), []);
});

test('deferred full search refuses to claim complete results when a topic is missing', () => {
  const item = toHomeCatalogTopic(getAllTopics()[0]);
  assert.throws(() => buildHomeSearchIndex([{ ...item, slug: 'not-published' }]), /Missing authored search body/);
});


test('metadata rescue returns only unique exact title, slug or authored output matches', () => {
  const topics = getAllTopics().map(toHomeCatalogTopic);
  const project = topics.find(topic => topic.slug === 'project-idea-mvp')!;
  assert.equal(matchCatalogMetadataShortcut(project.title, topics)?.topic.slug, project.slug);
  assert.equal(matchCatalogMetadataShortcut(project.slug, topics)?.topic.slug, project.slug);
  const output = matchCatalogMetadataShortcut('«docs/SRS.MD»،', topics);
  assert.equal(output?.topic.slug, 'srs');
  assert.deepEqual(output?.outputs, ['docs/SRS.md']);
  for (const query of ['TOKEN_UNDECIDED', 'SRS.md.old', 'SRS.md in text', 'project', '??']) {
    assert.equal(matchCatalogMetadataShortcut(query, topics), null);
  }
  assert.equal(matchCatalogMetadataShortcut(project.title, [project, { ...project, slug: 'other-topic' }]), null);
  assert.equal(matchCatalogMetadataShortcut('docs/SRS.md', [topics.find(topic => topic.slug === 'srs')!,
    { ...project, outputs: ['docs/SRS.md'] }]), null);
});

test('pasted canonical lesson paths decode only the slug and never forward arbitrary URL parts', () => {
  for (const input of ['/learn/react-components-state', 'https://example.invalid/learn/%72EACT-components-state/?token=private#draft']) {
    assert.equal(parseCatalogLessonAddress(input), 'react-components-state');
  }
  for (const input of ['javascript:/learn/react-components-state', '/learn/react-components-state%2Fother',
    'https://example.invalid?path=/learn/react-components-state', '/learn/react-components-state/other',
    '/learn/%00', '/learn/%ZZ', '/learn/production/20', '/learn/%2e%2e', 'react-components-state']) {
    assert.equal(parseCatalogLessonAddress(input), null);
  }
});

test('a reviewed filename resolves uniquely without any full-text index or arbitrary paths', () => {
  const topics = homeCatalogTopicsWithLabs(getAllTopics());
  assert.equal(topics.filter(topic => topic.labDownloadFilename).length, 56);
  assert.equal(matchLabDownloadFilename('«NEXT-LAYOUT-LAB-SOURCES.ZIP»،', topics)?.slug, 'nextjs-app-router');
  assert.equal(matchLabDownloadFilename('compose_config_lab.py', topics)?.slug, 'docker-container-workflow');
  assert.equal(matchLabDownloadFilename('app/page.jsx', topics), null);
  assert.equal(matchLabDownloadFilename('/tmp/compose_config_lab.py', topics), null);
  assert.equal(matchLabDownloadFilename('compose_config_lab.py.bak', topics), null);
  const compose = topics.find(topic => topic.slug === 'docker-container-workflow')!;
  assert.equal(matchLabDownloadFilename('compose_config_lab.py', [compose, { ...compose, slug: 'duplicate' }]), null);
  assert.equal(matchLabDownloadFilename('compose_config_lab.py', [{ ...compose, localLabAnchor: 'bad#anchor' }]), null);
});

test('the five exact diagram source downloads target their actual sources separately from local labs', () => {
  const topics = homeCatalogTopicsWithLabs(getAllTopics());
  assert.equal(topics.flatMap(topic => topic.diagramDownloadFiles ?? []).length, 5);
  assert.equal(matchDiagramDownloadFilename('«WRONG-MEANING.MMD»،', topics)?.topic.slug, 'mermaid-syntax');
  assert.equal(matchDiagramDownloadFilename('plantuml-intro.puml', topics)?.file.anchor, 'plantuml-intro-source');
  assert.equal(matchDiagramDownloadFilename('borrowhub-use-case.puml', topics)?.file.anchor, 'borrowhub-use-case-source');
  assert.equal(matchLabDownloadFilename('borrowhub-use-case.puml', topics), null);
  assert.equal(matchDiagramDownloadFilename('/tmp/broken.mmd', topics), null);
  const source = getAllTopics().find(topic => topic.slug === 'plantuml')!;
  assert.equal(homeCatalogTopicsWithLabs([{ ...source, htmlContent: source.htmlContent.replace('download="plantuml-intro.puml"', 'download="missing.puml"') }])[0].diagramDownloadFiles, undefined);
});

test('the exact 58 authored rubric worksheet filenames and archive paths resolve without complete search bodies',()=>{
  const projected=homeCatalogTopicsWithLabs(getAllTopics());
  for(const topic of projected){
    const filename=topic.rubricWorksheetFilename!;
    const path='course/topics/'+topic.slug+'/'+filename;
    for(const input of [filename,path,'«'+filename.toUpperCase()+'»،','\u200e'+path+'\u200f']){
      const match=matchRubricWorksheetFilename(input,projected)!;
      assert.equal(match.filename,filename);
      assert.equal(match.path,path);
      assert.equal(match.href,'/learn/'+topic.slug+'#reader-rubric');
      assert.equal(match.topic.slug,topic.slug);
    }
    for(const input of [filename+'.bak',filename.slice(0,-3),'/tmp/'+filename,'/'+path,'https://example.test/'+filename,filename+'?download=1','course/topics/other/'+filename]){
      assert.equal(matchRubricWorksheetFilename(input,projected),null,input);
    }
  }
  const one=projected[0];
  assert.equal(matchRubricWorksheetFilename(one.rubricWorksheetFilename!,[one,one]),null);
  assert.equal(matchRubricWorksheetFilename(one.rubricWorksheetFilename!,[{...one,rubricWorksheetFilename:undefined}]),null);
  assert.equal(matchRubricWorksheetFilename(one.rubricWorksheetFilename!,[{...one,slug:'other'}]),null);
  assert.equal(matchRubricWorksheetFilename('rubric-evidence-not-a-topic.md',projected),null);
});


test('all 58 public print filename lookups resolve exact authored names and paths without a full search body',()=>{
  const projected=homeCatalogTopicsWithLabs(getAllTopics());
  for(const row of projected){
    const filename=row.rubricPrintFilename!;
    const path='course/topics/'+row.slug+'/'+filename;
    for(const query of [filename,'«'+filename.toUpperCase()+'»،',path]){
      const found=matchRubricPrintFilename(query,projected)!;
      assert.equal(found.filename,filename);
      assert.equal(found.path,path);
      assert.equal(found.href,'/learn/'+row.slug+'#reader-rubric-print');
    }
    assert.equal(matchRubricPrintFilename('/tmp/'+filename,projected),null);
    assert.equal(matchRubricPrintFilename('https://example.test/'+path,projected),null);
    assert.equal(matchRubricPrintFilename(filename+'.bak',projected),null);
  }
  const first=projected[0];
  assert.equal(matchRubricPrintFilename(first.rubricPrintFilename!,[first,first]),null);
  assert.equal(matchRubricPrintFilename(first.rubricPrintFilename!,[{...first,rubricPrintFilename:undefined}]),null);
});


test('metadata fallback offers all exact output choices even when the body index is unavailable', () => {
  const topics = getAllTopics().map(toHomeCatalogTopic);
  const choice = (name: string) => matchCatalogOutputShortcuts(name, topics).flatMap(({ topic, outputs })=>outputs.map(output=>[topic.number, output]));
  assert.deepEqual(choice('docs/test_results.md'), [['46','docs/TEST_RESULTS.md'],['56','docs/TEST_RESULTS.md']]);
  assert.deepEqual(choice('readme.md').map(([number])=>number), ['05','06','07','56']);
  assert.deepEqual(choice('docs/diagrams/readme.md'), [['07','docs/diagrams/README.md']]);
  for(const name of ['other/readme.md','never-mentioned.md','srs.md.old','srs']) assert.deepEqual(choice(name), []);
  assert.deepEqual(matchCatalogOutputShortcuts(null,topics), []);
});

test('home catalog shares exact non-Markdown output matching with the project map, grouping same-topic paths', () => {
  const topics = getAllTopics().map(toHomeCatalogTopic);
  const cases = [
    ['docs/database.dbml', '15', ['docs/database.dbml']],
    ['database.sql', '15', ['docs/database.sql']],
    ['Dockerfile', '50', ['backend/Dockerfile','frontend/Dockerfile']],
    ['frontend/Dockerfile', '50', ['frontend/Dockerfile']],
    ['settings.py','41',['backend/config/settings.py']],
    ['use-case.puml','11',['docs/diagrams/use-case.puml']],
  ] as const;
  for (const [query, number, outputs] of cases) {
    const [hit,...others]=matchCatalogOutputShortcuts(query,topics);
    assert.equal(others.length,0);
    assert.equal(hit.topic.number,number);
    assert.deepEqual(hit.outputs,outputs);
    assert.deepEqual(matchCatalogMetadataShortcut(query,topics),hit);
  }
  assert.deepEqual(matchCatalogOutputShortcuts('.env.example',topics).map(hit=>hit.topic.number),['24','38']);
  assert.equal(matchCatalogMetadataShortcut('.env.example',topics),null);
  for(const invalid of ['models.py','backend/apps/*/models.py','../backend/config/settings.py','quantity_lab.py','broken.mmd']){
    assert.deepEqual(matchCatalogOutputShortcuts(invalid,topics),[]);
    assert.equal(matchCatalogMetadataShortcut(invalid,topics),null);
  }
});
