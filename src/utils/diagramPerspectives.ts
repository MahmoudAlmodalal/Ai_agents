export type DiagramPerspective = 'architecture' | 'flow' | 'sequence';

export interface DiagramPerspectiveOption {
  id: DiagramPerspective;
  label: string;
  icon: string;
  description: string;
}

export const DIAGRAM_PERSPECTIVES: DiagramPerspectiveOption[] = [
  {
    id: 'architecture',
    label: 'بنية النظام',
    icon: '🏗️',
    description: 'المعمارية الهندسية، الطبقات، والحدود البنيوية بين المكونات',
  },
  {
    id: 'flow',
    label: 'مسار العمليات',
    icon: '🔄',
    description: 'خطوات العمل المتتابعة، نقاط اتخاذ القرار، ومسارات النجاح والفشل',
  },
  {
    id: 'sequence',
    label: 'تسلسل التفاعلات',
    icon: '⚡',
    description: 'التفاعل الزمني الدقيق وتبادل الرسائل بين الفواعل والأنظمة',
  },
];

export type DiagramSources = Record<DiagramPerspective, string>;
