// Isolated in-memory teaching fixture. No API, browser storage or database.
export const FIELD_UPDATE_FIXTURE = {
  id: 'HW-LOCAL-41',
  title: 'قراءة الفصل',
  dueDate: 'الاثنين',
} as const;

export type FieldUpdateMode = 'replace' | 'patch';

export const FIELD_UPDATE_REQUESTS = {
  first: { title: 'قراءة الفصل الثاني' },
  replace: { title: FIELD_UPDATE_FIXTURE.title, dueDate: 'الأربعاء' },
  patch: { dueDate: 'الأربعاء' },
} as const;

export function runFieldUpdateExample(mode: FieldUpdateMode) {
  // A completed first. B still has the old form. Each run starts fresh.
  const afterA = { ...FIELD_UPDATE_FIXTURE, ...FIELD_UPDATE_REQUESTS.first };
  const afterB = mode === 'replace'
    ? { id: afterA.id, ...FIELD_UPDATE_REQUESTS.replace }
    : { ...afterA, ...FIELD_UPDATE_REQUESTS.patch };
  return {
    mode,
    afterA,
    afterB,
    titlePreserved: afterB.title === afterA.title,
    dateUpdated: afterB.dueDate === FIELD_UPDATE_REQUESTS.patch.dueDate,
  };
}
