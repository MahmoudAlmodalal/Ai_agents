'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { CARD_KEY, readDeck, type Deck } from '@/src/lib/flashcards';
import { nextAction } from '@/src/lib/nextAction';
import { buildStudyPlan, localDay, readStudyPlan, STUDY_PLAN_KEY, type Lesson } from '@/src/lib/studyPlan';
import { useWorkspace } from '@/src/lib/workspace/useWorkspace';
import { BidiText } from './BidiText';

export function TodayAction({ lessons, versions }: { lessons: Lesson[]; versions: Record<string, string> }) {
  const { active, ready, store, refresh, error } = useWorkspace();
  const [action, setAction] = useState<ReturnType<typeof nextAction> | null>(null);
  const [version, setVersion] = useState(0);
  const [partial, setPartial] = useState(false);

  useEffect(() => {
    const reload = () => { void refresh().then(() => setVersion(v => v + 1)); };
    window.addEventListener('focus', reload);
    window.addEventListener('pageshow', reload);
    window.addEventListener('storage', reload);
    return () => {
      window.removeEventListener('focus', reload);
      window.removeEventListener('pageshow', reload);
      window.removeEventListener('storage', reload);
    };
  }, [refresh]);

  useEffect(() => {
    if (!ready) return;
    let stale = false;
    async function load() {
      const today = localDay();
      const [saved, archive] = await Promise.all([
        store.readMeta<Deck>(CARD_KEY), active ? store.readMeta<boolean>('archived:' + active.id) : null,
      ]);
      if (stale) return;
      const deck = saved.status === 'ok' ? readDeck(saved.value) : null;
      const available = (deck?.cards ?? []).filter(c => versions[c.key] === c.version);
      let limited = !deck || (archive && archive.status !== 'ok');
      let plan = null;
      try {
        const stored = readStudyPlan(localStorage.getItem(STUDY_PLAN_KEY), lessons);
        if (stored) plan = buildStudyPlan(lessons, stored, today);
      } catch { limited = true; }
      setPartial(!!limited);
      setAction(nextAction(plan, available, archive?.status === 'ok' && !archive.value ? active : null, today));
    }
    void load();
    return () => { stale = true; };
  }, [ready, active, store, lessons, versions, version]);

  return <section aria-labelledby="today-action" className="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--primary-light)] p-4">
    <h2 id="today-action" className="text-xl font-bold">مهمتي اليوم</h2>
    {(partial || error) && <p>تعذّرت قراءة بعض السجلات. راجع خطتك ومشاريعك قبل الاعتماد على الاقتراح.</p>}
    {action ? <>
      <p className="my-3">{action.reason}</p>
      <Link className="studio-button [overflow-wrap:anywhere]" prefetch={false} href={action.href}>
        <span><BidiText text={action.label} /></span>
      </Link>
    </> : <p>جارٍ فحص الخطة والبطاقات والمهام…</p>}
  </section>;
}
