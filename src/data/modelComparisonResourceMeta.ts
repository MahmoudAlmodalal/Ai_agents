import { FAQ_BASELINE_CASE_ID } from '@/src/lib/productionAnchors';

export const FAQ_EVALUATION_INPUT_FILENAME='course-faq-demo-v1.txt';
export const MODEL_TRIAL_TEMPLATE_FILENAME='model-comparison.md';

export const MODEL_COMPARISON_LINKS = [
  {
    filename: FAQ_EVALUATION_INPUT_FILENAME,
    path: 'resources/model-comparison/' + FAQ_EVALUATION_INPUT_FILENAME,
    label: 'مدخل أسئلة المواعيد الاصطناعي، بدون أحكام أو ردود',
    href: '/learn/production/16#' + FAQ_BASELINE_CASE_ID,
    scope: 'synthetic-input-not-evaluation-results',
  },
  {
    filename: MODEL_TRIAL_TEMPLATE_FILENAME,
    path: 'resources/model-comparison/' + MODEL_TRIAL_TEMPLATE_FILENAME,
    label: 'قالب مقارنة موديلين فارغ للتعبئة، بدون نتائج',
    href: '/models#model-trial-template',
    scope: 'blank-authored-comparison-template',
  },
] as const;

export const MODEL_COMPARISON_RESOURCES=MODEL_COMPARISON_LINKS.map(({href,...resource})=>resource);
