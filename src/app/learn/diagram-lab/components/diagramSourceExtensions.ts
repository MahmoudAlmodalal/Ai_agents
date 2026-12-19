import type { DiagramFamily } from '@/src/data/diagram-lab';

export const diagramSourceExtensions: Record<DiagramFamily, string> = {
  Mermaid: 'mmd',
  PlantUML: 'puml',
  DBML: 'dbml',
};
