import { getAllTopics } from '@/src/lib/topicRegistry';
import { exampleDirectory } from '@/src/lib/exampleDirectory';
import { trainingCodeReferences } from '@/src/lib/trainingFileSearch';
import { onlineTrainingFiles, onlineSupplementalTrainingFiles, onlineProductionDataFiles } from '@/src/lib/onlineTrainingFiles';

// Public static metadata only. No user query, learner record or authored body.
export const dynamic = 'force-static';
export function GET() {
  const topics = getAllTopics();
  const references = trainingCodeReferences(exampleDirectory(topics).flatMap(group => group.entries), [
    ...onlineTrainingFiles(topics), ...onlineSupplementalTrainingFiles(topics), ...onlineProductionDataFiles(),
  ]);
  return Response.json(references);
}
