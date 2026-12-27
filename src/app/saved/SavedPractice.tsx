'use client';

import { useEffect, useState } from 'react';
import { practiceBundle, updatePracticeBundle, type PracticeState } from '@/src/lib/offlineStorage';

const control = 'inline-flex min-h-11 items-center rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)]';

export function SavedPractice() {
  const [state, setState] = useState<PracticeState>();
  const [busy, setBusy] = useState(true);
  const [message, setMessage] = useState('');

  async function update(action: Parameters<typeof updatePracticeBundle>[0]) {
    setMessage('');
    setBusy(true);
    try {
      setState(await updatePracticeBundle(action));
      if (action === 'remove') setMessage('حُذفت ملفات التمرينين فقط.');
      if (action === 'rollback') setMessage('عادت النسخة السابقة بعد فحصها.');
    } catch (error) {
      setMessage(error instanceof Error && error.name === 'QuotaExceededError'
        ? 'المساحة غير كافية. حرّر بعض المساحة ثم جرّب مجددًا.'
        : 'تعذّر إكمال العملية. راجع الاتصال وأذونات الحفظ ثم أعد الفحص.');
      try { setState(action === 'status' ? undefined : await updatePracticeBundle('status')); }
      catch { setState(undefined); }
    } finally { setBusy(false); }
  }

  useEffect(() => { void update('status'); }, []);

  return <section aria-labelledby="saved-practice" className="my-5 space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
    <h2 id="saved-practice" className="text-xl font-bold">حزمة الواجبات وتمرين الواجهة</h2>
    <p>تشمل ملفات المثالين فقط. لا تشمل مشروعك أو تعديلاتك أو بيانات الواجبات. افتحها هنا بعد فحصها في هذا المتصفّح.</p>
    <p role="status">{busy ? 'جارٍ فحص ملفات التمرينين…' : <>
      {message}{' '}
      {state?.version ? 'نسخة متاحة دون إنترنت · الإصدار ' + state.version :
        state?.present ? 'النسخة غير مكتملة. حدّثها أو استعد النسخة السابقة إن توفّرت.' : ''}
    </>}</p>
    <div className="flex flex-wrap gap-2">
      {!busy && state?.version && <>
        <a href={practiceBundle.files[0]} className={control}>افتح قائمة الواجبات</a>
        <a href={practiceBundle.files[1]} className={control}>افتح تمرين الواجهة</a>
      </>}
      <button type="button" className={control} disabled={busy} onClick={() => update('save')}>
        {state?.present ? 'تحديث حزمة التمرينين' : 'حفظ حزمة التمرينين'}
      </button>
      <button type="button" className={control} disabled={busy} onClick={() => update('status')}>أعد فحص الحزمة</button>
      {state?.rollback && <button type="button" className={control} disabled={busy} onClick={() => update('rollback')}>استعد الحزمة السابقة</button>}
      {state?.present && <button type="button" className={control} disabled={busy} onClick={() => {
        if (window.confirm('حذف نسخ التمرينين دون حذف بياناتك أو دروسك؟')) void update('remove');
      }}>حذف حزمة التمرينين</button>}
    </div>
  </section>;
}
