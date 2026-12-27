import { getDiagramTopicLinks } from '@/src/lib/diagramLabTopicLinks';
import DiagramLabClient from './DiagramLabClient';

export default function DiagramLabPage() {
  return <DiagramLabClient topicLinks={getDiagramTopicLinks()} />;
}
