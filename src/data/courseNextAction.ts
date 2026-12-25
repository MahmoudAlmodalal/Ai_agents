// One authored blank card for the Start page and both extracted ZIP variants.
import { COURSE_NEXT_ACTION_RESOURCE as METADATA } from './sharedTrainingResources';
export const COURSE_NEXT_ACTION_FILENAME = METADATA.filename;
export const COURSE_NEXT_ACTION_RESOURCE = { filename: METADATA.filename, path: METADATA.path };
export const COURSE_NEXT_ACTION_READER_ID = 'course-next-action-card';

export const COURSE_NEXT_ACTION_TEXT = [
  'بطاقة خطوتي الجاية',
  '',
  'فكرة وحدة فهمتها بكلماتي: ____________________',
  'إذا كنت راجع للمشروع: آخر نتيجة تأكّدت منها ونسختها ومرجع دليلها: ____________________',
  'إجراء واحد رح أعمله على مشروعي: ____________________',
  'الدليل اللي رح أراجعه بعدها: ____________________',
  'إذا الخطوة قرار: السؤال أو القرار، ومصدر الموافقة إن وُجد: ____________________',
  'ما شاهدته فعلًا: لم تُنفّذ الخطوة بعد',
  'إذا توقّفت قبل الفحص: آخر خطوة تمت، العائق، وما يلزم لإعادة المحاولة: ____________________',
  '',
].join('\n');
