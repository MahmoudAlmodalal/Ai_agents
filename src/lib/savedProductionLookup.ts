import { PRODUCTION_SUPPLEMENT_CATALOG, PRODUCTION_SUPPLEMENT_READER_PATH, productionSupplementReaderAnchor } from '@/src/data/productionSupplement';
import { PRODUCTION_WORKSHEETS, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { matchProductionRecoveryLecture, type RecoveryLecture } from '@/src/lib/topicRecovery';
import { normalizePastedFilename } from '@/src/utils/searchUtils';

// Catalog guidance only: neither a saved browser result nor proof that a ZIP
// exists on this device. All paths originate in the course's reviewed metadata.
export function matchSavedProductionMaterial(query: string, lectures: readonly RecoveryLecture[]) {
  const filename = normalizePastedFilename(query);
  const supplement = PRODUCTION_SUPPLEMENT_CATALOG.find(({ resource }) => filename === resource.filename || filename === resource.path);
  const worksheet = PRODUCTION_WORKSHEETS.find(item => filename === item.artifact || filename === 'resources/production-worksheets/' + item.artifact);
  const explicitLecture = matchProductionRecoveryLecture(query, lectures)?.lecture;
  const lecture = supplement
    ? lectures.find(item => item.number === String(supplement.resource.lesson))
    : worksheet ? lectures.find(item => item.number === String(worksheet.lesson)) : explicitLecture;
  if (!lecture) return null;
  const lesson = Number(lecture.number);
  const source = PRODUCTION_SUPPLEMENT_CATALOG.find(item => item.resource.lesson === lesson);
  const practice = PRODUCTION_WORKSHEETS.find(item => item.lesson === lesson);
  if (!source || !practice) return null;
  return {
    kind: supplement ? 'supplement' as const : worksheet ? 'worksheet' as const : 'lecture' as const,
    lecture,
    onlineHref: supplement ? source.lookup.href : worksheet ? productionWorksheetPath(practice.lesson, practice.id) : lecture.href,
    sourcePath: source.resource.path,
    sourceFilename: source.resource.filename,
    readerPath: PRODUCTION_SUPPLEMENT_READER_PATH,
    readerAnchor: productionSupplementReaderAnchor(lesson),
    worksheetPath: 'resources/production-worksheets/' + practice.artifact,
    worksheetFilename: practice.artifact,
  };
}
