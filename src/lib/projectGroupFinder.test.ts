import assert from 'node:assert/strict';
import test from 'node:test';
import { findProjectGroups, projectGroupIndex } from './projectGroupFinder';

const groups = [
  { anchor: 'project-group-03', title: 'كتابة المواصفات', number: '03', lessons: [{ number: '04', slug: 'srs', title: 'مواصفات متطلبات النظام SRS' }] },
  { anchor: 'project-group-11', title: 'حزمة الفرونت إند', number: '11', lessons: [{ number: '31', slug: 'react-components-state', title: 'React: المكونات والحالة' }] },
];
const index = projectGroupIndex(groups);
const hits = (query: string) => findProjectGroups(query, index).map(group => group.anchor);

test('project group search separates exact group and contained lesson numbers', () => {
  for (const query of ['03', 'مجموعة ٠٣', 'مَجموعة رقم: ۰۳', 'Group 3']) assert.deepEqual(hits(query), ['project-group-03']);
  for (const query of ['درس ٣١', 'topic:31', '#۰۳۱', 'React']) assert.deepEqual(hits(query), ['project-group-11']);
  assert.deepEqual(hits('درس 11'), []);
  assert.deepEqual(hits('مجموعة 31'), []);
  assert.deepEqual(hits('S.R.S.'), ['project-group-03']);
  assert.deepEqual(hits(''), groups.map(group => group.anchor));
  assert.deepEqual(hits('nothing-is-in-here'), []);
});

test('the finder resolves all exact authored Markdown output lessons without guessing partial paths', async () => {
  const { matchingProjectOutputLessons } = await import('./projectGroupFinder');
  const fixture = [
    { anchor: 'one', title: 'First', number: '01', lessons: [
      { number: '03', slug: 'one-lesson', title: 'First lesson', outputs: ['docs/PRD.md', 'docs/TEST_RESULTS.md (review)'] },
      { number: '04', slug: 'two-lesson', title: 'Second lesson', outputs: ['docs/diagrams/README.md'] },
    ] },
    { anchor: 'two', title: 'Second', number: '02', lessons: [
      { number: '56', slug: 'handoff', title: 'Handoff', outputs: ['docs/TEST_RESULTS.md', 'README.md'] },
    ] },
  ];
  const search = (query: string) => findProjectGroups(query, projectGroupIndex(fixture));
  for (const query of ['docs/TEST_RESULTS.md', 'test_results.md', '`docs/test_results.md`']) {
    assert.deepEqual(search(query).map(group => group.anchor), ['one', 'two']);
    assert.deepEqual(search(query).flatMap(group => matchingProjectOutputLessons(query, group).map(hit => [hit.lesson.slug, hit.filename])),
      [['one-lesson', 'docs/TEST_RESULTS.md'], ['handoff', 'docs/TEST_RESULTS.md']]);
  }
  assert.deepEqual(search('README.md').map(group => group.anchor), ['one', 'two']);
  assert.deepEqual(search('docs/diagrams/README.md').map(group => group.anchor), ['one']);
  assert.deepEqual(search('wrong/README.md'), []);
  assert.deepEqual(search('docs/NOT_TEST_RESULTS.md'), []);
  assert.deepEqual(search('docs/NOT_PRD.md'), []);
});

test('literal non-Markdown outputs include every distinct authored path without inventing wildcard files', async () => {
  const { matchingProjectOutputLessons, projectOutputName } = await import('./projectGroupFinder');
  const { getAllTopics } = await import('./topicRegistry');
  const group = { anchor: 'all', title: 'All course lessons', number: '01', lessons: getAllTopics() };
  const matches = (query: string) => matchingProjectOutputLessons(query, group).map(hit => [hit.lesson.number, hit.filename]);
  for (const [query, expected] of [
    ['docs/database.dbml', [['15', 'docs/database.dbml']]],
    ['database.sql', [['15', 'docs/database.sql']]],
    ['use-case.puml', [['11', 'docs/diagrams/use-case.puml']]],
    ['«src/components/common/StatusBadge.tsx»', [['31', 'src/components/common/StatusBadge.tsx']]],
    ['src/types/project.ts', [['30', 'src/types/project.ts']]],
    ['.env.example', [['24', '.env.example'], ['38', '.env.example']]],
    ['.gitignore', [['05', '.gitignore'], ['24', '.gitignore']]],
    ['dockerfile', [['50', 'backend/Dockerfile'], ['50', 'frontend/Dockerfile']]],
    ['frontend/Dockerfile', [['50', 'frontend/Dockerfile']]],
    ['compose.yaml', [['50', 'compose.yaml']]],
    ['settings.py', [['41', 'backend/config/settings.py']]],
    ['permissions.py', [['43', 'backend/apps/users/permissions.py']]],
    ['models.py', []],
    ['services.py', []],
    ['wrong/settings.py', []],
    ['../backend/config/settings.py', []],
    ['/backend/config/settings.py', []],
    ['database.dbml.bak', []],
    ['quantity_lab.py', []],
  ] as const) assert.deepEqual(matches(query), expected, query);
  assert.equal(projectOutputName('backend/apps/*/models.py'), null);
  const repeated = { ...group, lessons: [{ slug: 'fixture', number: '01', title: 'Fixture',
    outputs: ['docs/README.md docs/README.md', 'README.md', 'docs/../unsafe.py', '/root/unsafe.py', 'examples/*/unsafe.py', 'examples?unsafe.py', 'C:\\private\\unsafe.py'] }] };
  assert.deepEqual(matchingProjectOutputLessons('README.md', repeated).map(x=>x.filename), ['docs/README.md', 'README.md']);
  assert.deepEqual(matchingProjectOutputLessons('unsafe.py', repeated), []);
});
