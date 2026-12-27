import assert from 'node:assert/strict';
import test from 'node:test';
import { COURSE_GLOSSARY, SUPPLEMENTAL_API_GLOSSARY, SUPPLEMENTAL_LESSON_TERMS, getGlossaryForLesson } from './courseGlossary';
import { GLOSSARY_TOOLTIP_TERMS } from './glossaryTerms';

test('every course glossary card has a unique anchor without replacing existing tooltip links', () => {
  assert.equal(COURSE_GLOSSARY.length, 35);
  const all = [...COURSE_GLOSSARY, SUPPLEMENTAL_API_GLOSSARY, ...SUPPLEMENTAL_LESSON_TERMS];
  assert.equal(new Set(all.map(item => item.anchor)).size, all.length);
  for (const definition of Object.values(GLOSSARY_TOOLTIP_TERMS)) {
    const item = all.find(term => term.term === definition.term);
    assert.equal(`/glossary#${item?.anchor}`, definition.href);
  }
});

test('lesson suggestions use only definitions attributed to that lesson', () => {
  const erd = getGlossaryForLesson('relational-erd-design');
  assert.ok(erd.some(item => item.anchor === 'erd'));
  assert.ok(erd.some(item => item.anchor === 'term-pk-fk'));
  assert.equal(getGlossaryForLesson('backend-architecture-api-contracts').find(item => item.term === 'API')?.anchor, 'api');
  assert.ok(getGlossaryForLesson('backend-architecture-api-contracts').some(item => item.anchor === 'term-api-contract'));
  assert.ok(getGlossaryForLesson('react-components-state').some(item => item.term === 'Hydration'));
  assert.ok(getGlossaryForLesson('backend-database-deployment').some(item => item.term === 'Staging'));
  assert.ok(getGlossaryForLesson('integrated-project-qa').some(item => item.term === 'Skipped'));
  assert.ok(getGlossaryForLesson('auth-permissions').some(item => item.term === 'JWT'));
  assert.ok(getGlossaryForLesson('postgresql-database-setup').some(item => item.term === 'TLS'));
  assert.ok(getGlossaryForLesson('postgresql-database-setup').some(item => item.term === 'Database Migration'));
  assert.ok(!getGlossaryForLesson('auth-permissions').some(item => item.term === 'Database Migration'));
  assert.ok(!getGlossaryForLesson('react-components-state').some(item => item.term === 'Skipped'));
  assert.deepEqual(getGlossaryForLesson('nextjs-app-router'), []);
});
