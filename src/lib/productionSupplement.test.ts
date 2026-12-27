import assert from 'node:assert/strict';
import test from 'node:test';
import { matchProductionSupplementFilename } from '@/src/utils/searchUtils';
import { PRODUCTION_VERSION_LAB_LOOKUP, PRODUCTION_VERSION_LAB_RESOURCE, PRODUCTION_ASSERTION_LAB_LOOKUP, PRODUCTION_ASSERTION_LAB_RESOURCE, PRODUCTION_DRAFT_LAB_LOOKUP, PRODUCTION_DRAFT_LAB_RESOURCE, PRODUCTION_CLEAN_START_LAB_LOOKUP, PRODUCTION_CLEAN_START_LAB_RESOURCE, PRODUCTION_ROLLBACK_LAB_LOOKUP, PRODUCTION_ROLLBACK_LAB_RESOURCE, PRODUCTION_INCIDENT_LAB_LOOKUP, PRODUCTION_INCIDENT_LAB_RESOURCE, PRODUCTION_HANDOFF_LAB_LOOKUP, PRODUCTION_HANDOFF_LAB_RESOURCE } from '@/src/data/productionSupplement';

test('production supplement lookup accepts an exact known filename or archive path only', () => {
  for (const query of ['version_guard_lab.py', '«VERSION_GUARD_LAB.PY»،', 'resources/production-labs/version_guard_lab.py', '`resources/production-labs/version_guard_lab.py`']) {
    assert.equal(matchProductionSupplementFilename(query), PRODUCTION_VERSION_LAB_LOOKUP);
  }
  for (const query of ['assertion_reach_lab.py', '«ASSERTION_REACH_LAB.PY»،', PRODUCTION_ASSERTION_LAB_RESOURCE.path]) {
    assert.equal(matchProductionSupplementFilename(query), PRODUCTION_ASSERTION_LAB_LOOKUP);
  }
  for (const query of ['draft_source_lab.py', '«DRAFT_SOURCE_LAB.PY»،', PRODUCTION_DRAFT_LAB_RESOURCE.path]) {
    assert.equal(matchProductionSupplementFilename(query), PRODUCTION_DRAFT_LAB_LOOKUP);
  }
  for (const query of ['clean_guide_lab.py', '«CLEAN_GUIDE_LAB.PY»،', PRODUCTION_CLEAN_START_LAB_RESOURCE.path]) {
    assert.equal(matchProductionSupplementFilename(query), PRODUCTION_CLEAN_START_LAB_LOOKUP);
  }
  for (const query of ['rollback_compatibility_lab.py', '«ROLLBACK_COMPATIBILITY_LAB.PY»،', PRODUCTION_ROLLBACK_LAB_RESOURCE.path]) {
    assert.equal(matchProductionSupplementFilename(query), PRODUCTION_ROLLBACK_LAB_LOOKUP);
  }
  for (const query of ['incident_coverage_lab.py', '«INCIDENT_COVERAGE_LAB.PY»،', PRODUCTION_INCIDENT_LAB_RESOURCE.path]) {
    assert.equal(matchProductionSupplementFilename(query), PRODUCTION_INCIDENT_LAB_LOOKUP);
  }
  for (const query of ['handoff_evidence_lab.py', '«HANDOFF_EVIDENCE_LAB.PY»،', PRODUCTION_HANDOFF_LAB_RESOURCE.path]) {
    assert.equal(matchProductionSupplementFilename(query), PRODUCTION_HANDOFF_LAB_LOOKUP);
  }
  for (const query of ['version_guard_lab.py.bak', '/tmp/version_guard_lab.py', 'course/topics/version_guard_lab.py', 'https://example.com/version_guard_lab.py', 'integration-review.md', 'مختبر 14', 'محاضرة 14']) {
    assert.equal(matchProductionSupplementFilename(query), null);
  }
  assert.equal(PRODUCTION_VERSION_LAB_LOOKUP.href, '/learn/production/14#integration-version-guard-lab');
  assert.equal(PRODUCTION_VERSION_LAB_RESOURCE.filename, PRODUCTION_VERSION_LAB_LOOKUP.title);
});
