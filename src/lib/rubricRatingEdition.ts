import type { PracticalAssessment, PracticalAssessmentRecord, VersionedRubricRating } from '@/src/types/learning';

type RubricEdition = Pick<PracticalAssessment, 'id'> & {
  scale: Pick<PracticalAssessment['scale'], 'id' | 'version'>;
  criteria: readonly Pick<PracticalAssessment['criteria'][number], 'id' | 'version'>[];
};
type RecordEdition = Pick<PracticalAssessmentRecord, 'assessmentId' | 'scaleId' | 'scaleVersion'>;

/**
 * A revision of the overall assessment need not retire every criterion.
 * Both the reader and dashboard use the existing assessment identity,
 * criterion version and scoring scale boundaries; history stays historical.
 */
export function matchesRubricRating(record: RecordEdition, rating: VersionedRubricRating, current?: RubricEdition): boolean {
  return Boolean(current && record.assessmentId === current.id
    && record.scaleId === current.scale.id && record.scaleVersion === current.scale.version
    && rating.scaleId === current.scale.id && rating.scaleVersion === current.scale.version
    && current.criteria.some(criterion => criterion.id === rating.criterionId && criterion.version === rating.criterionVersion));
}
