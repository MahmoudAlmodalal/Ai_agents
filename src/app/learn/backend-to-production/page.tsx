import { notFound } from 'next/navigation';
import { SessionPage } from '@/src/components/SessionPage';
import { getLearningSession } from '@/src/lib/learningSessions';

const SESSION_SLUG = 'backend-to-production';

export async function generateMetadata() {
  const session = getLearningSession(SESSION_SLUG);
  return session
    ? {
        title: `${session.title} — جلسة تطبيقية`,
        description: session.summary,
      }
    : {};
}

export default function BackendToProductionSessionPage() {
  if (!getLearningSession(SESSION_SLUG)) notFound();
  return <SessionPage slug={SESSION_SLUG} />;
}
