import assert from 'node:assert/strict';
import test from 'node:test';
import { PRODUCTION_LESSONS, productionLectureIndex } from '@/src/data/productionTrack';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { matchCurrentRecoveryPath, matchLegacyLessonGroup, matchLegacyLessonRecovery, matchLocalLabRecovery, matchProductionRecoveryLecture, matchPromptRecovery, matchRecoveryTopics } from './topicRecovery';

const topics = getAllTopics().map(({ slug, title, number }) => ({ slug, title, number }));
const lectures = productionLectureIndex();
const matchLecture = (input: string) => matchProductionRecoveryLecture(input, lectures);
const slugs = (q: string) => matchRecoveryTopics(q, topics).map(({ slug }) => slug);

test('finds canonical lesson results from a number, copied URL, slug, or Arabic title', () => {
  assert.equal(topics.length, 58);
  for (const digits of ['01', '1', '٠١', '۱']) assert.equal(slugs(digits)[0], 'project-idea-mvp');
  assert.equal(slugs('user-flow-modeling')[0], 'user-flow-modeling');
  assert.equal(slugs('https://example.test/learn/user-flow-modeling?view=old#section')[0], 'user-flow-modeling');
  assert.equal(slugs('اختيار فكرة المشروع')[0], 'project-idea-mvp');
  for (const query of ['درس ٣١', 'موضوع رقم ۰۳۱', '#31']) assert.deepEqual(slugs(query), ['react-components-state']);
  assert.deepEqual(slugs('#999'), []);
  assert.ok(slugs('E.R.D.').includes('relational-erd-design'));
});

test('empty and unknown input never produces a new or guessed destination', () => {
  for (const query of ['  ', '??', '/learn/never-published-zzz', 'javascript:never-learn-zzz']) {
    assert.deepEqual(slugs(query), []);
  }
});

test('explicit production lecture wording does not change core number lookups', () => {
  for (const query of ['محاضرة ٢٠', 'محاضرة رقم ۰۲۰', 'Lecture #20']) {
    assert.equal(matchLecture(query)?.lecture?.href, '/learn/production/20');
  }
  for (const query of ['٢٠', 'درس ٢٠', 'موضوع ٢٠', 'نص محاضرة ٢٠ إضافي']) {
    assert.equal(matchLecture(query), null);
  }
  assert.deepEqual(matchLecture('محاضرة ٢١'), { lecture: null });
  assert.deepEqual(slugs('درس ٢٠'), ['screen-inventory']);
});

test('production links resolve only to a published course lecture, discarding host, query and fragment', () => {
  for (const query of ['/learn/production/20', ' https://example.invalid/learn/production/20/?draft=example#old ']) {
    assert.equal(matchLecture(query)?.lecture?.href, '/learn/production/20');
  }
  assert.deepEqual(matchLecture('/learn/production/21'), { lecture: null });
  for (const query of ['/learn/production/20/unpublished', 'https://example.invalid/?url=/learn/production/20', 'javascript:/learn/production/20']) {
    assert.equal(matchLecture(query), null);
  }
});

test('a pasted production link accepts localized digits without interpreting encoded separators', () => {
  for (const digits of ['020', '٠٢٠', '۰۲۰', '0٢0', '%D9%A2%D9%A0', '%DB%B2%DB%B0', '%32%30']) {
    assert.equal(matchLecture(`https://example.invalid/learn/production/${digits}?old=1#part`)?.lecture?.href, '/learn/production/20');
  }
  assert.deepEqual(matchLecture('/learn/production/٢١'), { lecture: null });
  for (const segment of ['20%2F', '20%3F', '20%23', '20%00', '%D9', '%25D9%25A2', '20%ZZ', '٢٠/١٤']) {
    assert.equal(matchLecture(`/learn/production/${segment}`), null);
  }
  for (const suffix of ['?redirect=', '#']) {
    assert.equal(matchLecture(`https://example.invalid${suffix}/learn/production/٢٠`), null);
  }
});

test('pasted prompt URLs look up an exact public slug without using the host or route suffix', () => {
  const prompt = { slug: 'prompt-04-demo', title: 'عرض المشروع' };
  for (const input of ['/prompts/prompt-04-demo', ' HTTPS://example.invalid/prompts/%70rompt-04-demo/?private=value#draft ']) {
    assert.deepEqual(matchPromptRecovery(input, [prompt]), { prompt });
  }
  for (const input of ['/prompts/unknown', '/prompts/%ZZ', '/prompts/prompt-04-demo%2f', '/prompts/prompt-04-demo%00']) {
    assert.deepEqual(matchPromptRecovery(input, [prompt]), { prompt: null });
  }
  for (const input of ['04', '/learn/prompt-04-demo', 'javascript:/prompts/prompt-04-demo', 'https://example.invalid/?url=/prompts/prompt-04-demo', '/prompts/prompt-04-demo/child']) {
    assert.equal(matchPromptRecovery(input, [prompt]), null);
  }
});


test('resolved lesson aliases use only the trusted destination and discard private URL parts', () => {
  const aliases = { '/learn/prd': 'prd-specification', '/learn/lecture-04-pending': 'git-project-docs', '/learn/retired-group': 'not-a-topic' };
  assert.equal(matchLegacyLessonRecovery(' https://example.invalid/learn/prd/?key=private#old ', aliases, topics)?.slug, 'prd-specification');
  assert.equal(matchLegacyLessonRecovery('/learn/lecture-04-pending', aliases, topics)?.slug, 'git-project-docs');
  for (const query of ['/learn/retired-group', '/learn/prd/nested', 'https://example.invalid?url=/learn/prd', 'https://example.invalid#/learn/prd', 'javascript:/learn/prd', '/learn/constructor']) {
    assert.equal(matchLegacyLessonRecovery(query, aliases, topics), null);
  }
});


test('historical group recovery returns known choices without turning a partial group into a recommendation', () => {
  const groups = { '/learn/topic-04': { title: 'مخططات', choices: ['use-case-diagram', 'state-diagram', 'unpublished', 'state-diagram'] } };
  const query = 'https://example.invalid/learn/topic-04/?draft=private#old';
  assert.deepEqual(matchLegacyLessonGroup(query, groups, topics)?.matches.map(topic => topic.slug), ['use-case-diagram', 'state-diagram']);
  assert.equal(matchLegacyLessonGroup(query, groups, topics.filter(topic => topic.slug === 'state-diagram')), null);
  assert.equal(matchLegacyLessonGroup('درس ٤', groups, topics), null);
  assert.equal(matchLegacyLessonGroup('https://example.invalid/?url=/learn/topic-04', groups, topics), null);
});

test('the current failed path suggests only exact public course addresses', () => {
  const prompts = [{ slug: 'prompt-04-demo', title: 'عرض المشروع' }];
  const aliases = { '/learn/prd': 'prd-specification' };
  const match = (path: string) => matchCurrentRecoveryPath(path, topics, prompts, aliases, lectures);
  assert.deepEqual(match('/learn/REACT-COMPONENTS-STATE')?.href, '/learn/react-components-state');
  assert.deepEqual(match('/learn/production/%D9%A2%D9%A0')?.href, '/learn/production/20');
  assert.deepEqual(match('/prompts/PROMPT-04-DEMO')?.href, '/prompts/prompt-04-demo');
  assert.deepEqual(match('/learn/prd')?.href, '/learn/prd-specification');
  for (const path of ['', '/learn/react-components', '/learn/react-components-state/old', '/learn/production/99', '/prompts/unknown', '/learn/topic-04', '/unrelated']) {
    assert.equal(match(path), null);
  }
});


test('explicit lab recovery uses only a known indexed topic target and separates missing cases', () => {
  const sample = [
    { slug: 'vercel-frontend-deployment', title: 'Next.js', number: '52', localLabAnchor: 'next-public-build-proof' },
    { slug: 'tailwind-css-responsive', title: 'Tailwind', number: '32', localLabAnchor: 'tailwind-focus-order-proof' },
    { slug: 'nextjs-app-router', title: 'Next.js App Router', number: '33', localLabAnchor: 'next-navigation-state-example' },
    { slug: 'frontend-architecture-planning', title: 'Frontend Planning', number: '34', localLabAnchor: 'frontend-task-readiness-example' },
    { slug: 'spec-kit-workflow', title: 'Spec Kit', number: '36', localLabAnchor: 'spec-trace-local-lab' },
    { slug: 'frontend-incremental-implementation', title: 'Frontend Implementation', number: '37', localLabAnchor: 'frontend-catalog-local-lab' },
    { slug: 'project-idea-mvp', title: 'Project Idea', number: '01', localLabAnchor: 'mvp-journey-local-lab' },
    { slug: 'discovery-grill-me', title: 'Grill Me', number: '02', localLabAnchor: 'discovery-decision-local-lab' },
    { slug: 'prd-specification', title: 'PRD', number: '03', localLabAnchor: 'prd-acceptance-local-lab' },
    { slug: 'srs', title: 'SRS', number: '04', localLabAnchor: 'srs-active-limit-local-lab' },
    { slug: 'git-project-docs', title: 'Git', number: '05', localLabAnchor: 'git-ignore-history-local-lab' },
    { slug: 'mermaid-syntax', title: 'Mermaid', number: '07' },
    { slug: 'user-flow-modeling', title: 'User Flow', number: '08', localLabAnchor: 'user-flow-coverage-local-lab' },
    { slug: 'conceptual-domain-model', title: 'Domain Model', number: '09', localLabAnchor: 'domain-multiplicity-local-lab' },
    { slug: 'use-case-diagram', title: 'Use Case', number: '11', localLabAnchor: 'use-case-relations-local-lab' },
    { slug: 'activity-diagram', title: 'Activity', number: '12', localLabAnchor: 'activity-join-local-lab' },
    { slug: 'state-diagram', title: 'State', number: '13', localLabAnchor: 'state-transition-local-lab' },
    { slug: 'dbml-dbdiagram-io', title: 'DBML', number: '15', localLabAnchor: 'dbml-relationship-local-lab' },
    { slug: 'sequence-diagram-modeling', title: 'Sequence', number: '16', localLabAnchor: 'sequence-message-local-lab' },
    { slug: 'class-diagram-design', title: 'Class', number: '17', localLabAnchor: 'class-operation-local-lab' },
    { slug: 'ui-ux-roles-navigation', title: 'UI/UX', number: '18', localLabAnchor: 'role-navigation-local-lab' },
    { slug: 'ux-blueprint', title: 'UX Blueprint', number: '19', localLabAnchor: 'ux-recovery-local-lab' },
    { slug: 'screen-inventory', title: 'Screen Inventory', number: '20', localLabAnchor: 'screen-inventory-local-lab' },
    { slug: 'stitch-reference-screen', title: 'Stitch Reference', number: '21', localLabAnchor: 'reference-refinement-local-lab' },
    { slug: 'design-system-rules', title: 'Design System', number: '22', localLabAnchor: 'design-token-local-lab' },
    { slug: 'interactive-prototype', title: 'Interactive Prototype', number: '23', localLabAnchor: 'prototype-return-local-lab' },
    { slug: 'google-ai-studio', title: 'Google AI Studio', number: '25', localLabAnchor: 'mock-data-review-local-lab' },
    { slug: 'stitch-mcp-integration', title: 'Stitch MCP', number: '28', localLabAnchor: 'stitch-handoff-local-lab' },
    { slug: 'design-md-spec', title: 'DESIGN.md', number: '29', localLabAnchor: 'design-contrast-local-lab' },
  ];
  for (const query of ['مختبر ٥٢', 'Lab #52', 'مختبر رقم ۰۵۲']) {
    assert.equal(matchLocalLabRecovery(query, sample)?.href, '/learn/vercel-frontend-deployment#next-public-build-proof');
    assert.deepEqual(matchRecoveryTopics(query, sample), []);
  }
  assert.equal(matchLocalLabRecovery('مختبر ٣٢', sample)?.href, '/learn/tailwind-css-responsive#tailwind-focus-order-proof');
  assert.equal(matchLocalLabRecovery('مختبر ٣٣', sample)?.href, '/learn/nextjs-app-router#next-navigation-state-example');
  assert.equal(matchLocalLabRecovery('مختبر ٣٤', sample)?.href, '/learn/frontend-architecture-planning#frontend-task-readiness-example');
  assert.equal(matchLocalLabRecovery('مختبر ٣٦', sample)?.href, '/learn/spec-kit-workflow#spec-trace-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٣٧', sample)?.href, '/learn/frontend-incremental-implementation#frontend-catalog-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٠٢', sample)?.href, '/learn/discovery-grill-me#discovery-decision-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٠١', sample)?.href, '/learn/project-idea-mvp#mvp-journey-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٠٣', sample)?.href, '/learn/prd-specification#prd-acceptance-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٠٤', sample)?.href, '/learn/srs#srs-active-limit-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٠٥', sample)?.href, '/learn/git-project-docs#git-ignore-history-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٠٨', sample)?.href, '/learn/user-flow-modeling#user-flow-coverage-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٠٩', sample)?.href, '/learn/conceptual-domain-model#domain-multiplicity-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١١', sample)?.href, '/learn/use-case-diagram#use-case-relations-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١٢', sample)?.href, '/learn/activity-diagram#activity-join-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١٣', sample)?.href, '/learn/state-diagram#state-transition-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١٥', sample)?.href, '/learn/dbml-dbdiagram-io#dbml-relationship-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١٦', sample)?.href, '/learn/sequence-diagram-modeling#sequence-message-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١٧', sample)?.href, '/learn/class-diagram-design#class-operation-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١٨', sample)?.href, '/learn/ui-ux-roles-navigation#role-navigation-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ١٩', sample)?.href, '/learn/ux-blueprint#ux-recovery-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٢٠', sample)?.href, '/learn/screen-inventory#screen-inventory-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٢١', sample)?.href, '/learn/stitch-reference-screen#reference-refinement-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٢٢', sample)?.href, '/learn/design-system-rules#design-token-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٢٣', sample)?.href, '/learn/interactive-prototype#prototype-return-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٢٥', sample)?.href, '/learn/google-ai-studio#mock-data-review-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٢٨', sample)?.href, '/learn/stitch-mcp-integration#stitch-handoff-local-lab');
  assert.equal(matchLocalLabRecovery('مختبر ٢٩', sample)?.href, '/learn/design-md-spec#design-contrast-local-lab');
  assert.deepEqual(matchLocalLabRecovery('مختبر ٠٧', sample), { number: '7', topic: sample[11], href: null });
  const mermaid = { ...sample[11], diagramSourceAnchor: 'mermaid-meaning-review-example' };
  const plantuml = { slug: 'plantuml', title: 'PlantUML', number: '10', diagramSourceAnchor: 'plantuml-role-review-example' };
  assert.deepEqual(matchLocalLabRecovery('تمرين ٠٧', [mermaid, plantuml]), { number: '7', topic: mermaid, href: '/learn/mermaid-syntax#mermaid-meaning-review-example', kind: 'diagram-source' });
  assert.equal(matchLocalLabRecovery('Lab #10', [mermaid, plantuml])?.href, '/learn/plantuml#plantuml-role-review-example');
  assert.equal(matchLocalLabRecovery('Exercise #10', [{ ...plantuml, diagramSourceAnchor: 'bad#anchor' }])?.href, null);
  assert.equal(matchLocalLabRecovery('Lab #10', [plantuml, { ...plantuml, slug: 'duplicate' }])?.href, null);
  assert.deepEqual(matchLocalLabRecovery('مختبر ٩٩', sample), { number: '99', topic: null, href: null });
  assert.equal(matchLocalLabRecovery('درس ٥٢', sample), null);
  assert.equal(matchLocalLabRecovery('محاضرة ٢٠', sample), null);
  assert.equal(matchLocalLabRecovery('Lab 52 Next.js', sample), null);
  assert.equal(matchLocalLabRecovery('Lab 52', [...sample, { ...sample[0], slug: 'duplicate' }])?.href, null);
  assert.equal(matchLocalLabRecovery('Lab 52', [{ ...sample[0], localLabAnchor: 'bad#other' }])?.href, null);
});


test('recovery and home lookup receive only the published lecture number, title and path', () => {
  assert.deepEqual(lectures, PRODUCTION_LESSONS.map(({ number, title }) => ({
    number: String(number), title, href: `/learn/production/${number}`,
  })));
  for (const lecture of lectures) {
    assert.deepEqual(matchLecture(lecture.href), { lecture });
    assert.deepEqual(matchCurrentRecoveryPath(lecture.href, topics, [], {}, lectures), {
      title: lecture.title, href: lecture.href, kind: 'محاضرة إنتاج',
    });
  }
  assert.deepEqual(matchProductionRecoveryLecture('محاضرة ٢٠', []), { lecture: null });
  assert.equal(matchCurrentRecoveryPath('/learn/production/20', topics, [], {}, []), null);
});

test('recovery opens the exact known lab source filename, never its pasted path', () => {
  const topic = { slug: 'nextjs-app-router', title: 'Next.js', number: '33', localLabAnchor: 'next-navigation-state-example', labDownloadFilename: 'next-layout-lab-sources.zip' };
  assert.equal(matchLocalLabRecovery('«NEXT-LAYOUT-LAB-SOURCES.ZIP»،', [topic])?.href, '/learn/nextjs-app-router#next-navigation-state-example');
  assert.equal(matchLocalLabRecovery('next-layout-lab-sources.zip', [topic])?.kind, 'lab-file');
  assert.equal(matchLocalLabRecovery('/tmp/next-layout-lab-sources.zip', [topic]), null);
});

test('recovery distinguishes diagram source filenames from the same lesson’s programming lab', () => {
  const topic = { slug: 'use-case-diagram', title: 'Use Case', number: '11', localLabAnchor: 'use-case-relations-local-lab', diagramDownloadFiles: [{ filename: 'borrowhub-use-case.puml', anchor: 'borrowhub-use-case-source' }] };
  assert.equal(matchLocalLabRecovery('borrowhub-use-case.puml', [topic])?.href, '/learn/use-case-diagram#borrowhub-use-case-source');
  assert.equal(matchLocalLabRecovery('borrowhub-use-case.puml', [topic])?.kind, 'diagram-file');
  assert.equal(matchLocalLabRecovery('Lab 11', [topic])?.href, '/learn/use-case-diagram#use-case-relations-local-lab');
});

test('exact project output filenames return every authored match but not guessed paths', async () => {
  const { matchRecoveryOutputFile } = await import('./topicRecovery');
  const catalog = getAllTopics().map(({ slug, title, number, outputs }) => ({ slug, title, number, outputs }));
  for (const query of ['TEST_RESULTS.md', '«docs/TEST_RESULTS.MD»،']) {
    assert.deepEqual(matchRecoveryOutputFile(query,catalog)?.map(result=>[result.topic.number,result.filenames[0],result.href]),[
      ['46','docs/TEST_RESULTS.md','/learn/full-stack-journey-testing#reader-outputs'],
      ['56','docs/TEST_RESULTS.md','/learn/project-handoff-package#reader-outputs'],
    ]);
  }
  assert.deepEqual(matchRecoveryOutputFile('docs/PERMISSIONS_MATRIX.md',catalog)?.map(r=>r.topic.number),['40']);
  assert.deepEqual(matchRecoveryOutputFile('README.md',catalog)?.map(r=>r.topic.number),['05','06','07','56']);
  assert.deepEqual(matchRecoveryOutputFile('docs/diagrams/README.md',catalog)?.map(r=>r.topic.number),['07']);
  assert.deepEqual(matchRecoveryOutputFile('other/README.md',catalog),[]);
  assert.deepEqual(matchRecoveryOutputFile('never-published.md',catalog),[]);
  assert.equal(matchRecoveryOutputFile('https://example.invalid/docs/README.md',catalog),null);
  assert.equal(matchRecoveryOutputFile('درس ٤٠',catalog),null);
});

test('recovery uses exact shared project file paths with one navigation link per topic', async () => {
  const { matchRecoveryOutputFile } = await import('./topicRecovery');
  const { getAllTopics } = await import('./topicRegistry');
  const catalog = getAllTopics();
  const hits = (query:string) => matchRecoveryOutputFile(query,catalog)?.map(result=>[result.topic.number,result.filenames,result.href]);
  assert.deepEqual(hits('Dockerfile'),[['50',['backend/Dockerfile','frontend/Dockerfile'],'/learn/docker-container-workflow#reader-outputs']]);
  assert.deepEqual(hits('frontend/Dockerfile'),[['50',['frontend/Dockerfile'],'/learn/docker-container-workflow#reader-outputs']]);
  assert.deepEqual(hits('docs/database.dbml'),[['15',['docs/database.dbml'],'/learn/dbml-dbdiagram-io#reader-outputs']]);
  assert.deepEqual(hits('settings.py'),[['41',['backend/config/settings.py'],'/learn/django-backend#reader-outputs']]);
  assert.deepEqual(hits('.env.example')?.map(x=>x[0]),['24','38']);
  for(const query of ['models.py','other/settings.py','quantity_lab.py','broken.mmd','nonexistent.py'])assert.deepEqual(hits(query),[],query);
  for(const query of ['http://example.invalid/docs/database.dbml','../backend/config/settings.py','backend/apps/*/models.py','محاضرة ٢٠'])assert.equal(hits(query),undefined,query);
});
