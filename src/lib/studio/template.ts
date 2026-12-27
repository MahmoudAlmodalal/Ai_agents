// Only plain data crosses from the catalogue builder to the browser.
export const categories = {
  analysis: 'التحليل',
  architecture: 'المعمارية',
  ux: 'تجربة المستخدم والتصميم',
  frontend: 'الواجهة',
  backend: 'الخادم',
  database: 'قواعد البيانات',
  testing: 'الاختبارات والتصحيح',
  security: 'الأمان والمراجعة',
  deployment: 'النشر والصيانة',
  ai: 'ميزات الذكاء الاصطناعي',
} as const;

export interface StudioField {
  key: string;
  label: string;
  required: boolean;
}

interface Definition {
  id: string;
  version: number;
  category: keyof typeof categories;
  stage: string; // launchSteps id, independent of the legacy build order
  goal: string;
  fields: StudioField[];
  constraints: string;
  output: string;
  check: string;
  source: string;
  lessons: string[];
  example?: {
    values: Record<string, string>;
    expected: string;
    rejection: string;
    next: string;
  };
}

export type StudioTemplate = Definition & (
  | { body: string; sourceSlug?: never }
  | { body?: never; sourceSlug: string }
);

export interface StudioRecord extends Definition {
  body: string;
  sourceHref: string | null;
  stageTitle: string;
}

export const variablePattern = /\{\{([a-z][A-Za-z0-9_]*)\}\}/g;
