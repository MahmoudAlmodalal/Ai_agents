import { notFound } from 'next/navigation';
import { SessionPage } from '@/src/components/SessionPage';
import { getLearningSession } from '@/src/lib/learningSessions';

const SESSION_SLUG = 'idea-to-documented-plan';

export async function generateMetadata() {
  const session = getLearningSession(SESSION_SLUG);
  return session
    ? {
        title: `${session.title} — جلسة تطبيقية`,
        description: session.summary,
      }
    : {};
}

export default function IdeaToDocumentedPlanSessionPage() {
  if (!getLearningSession(SESSION_SLUG)) notFound();
  return <SessionPage slug={SESSION_SLUG} />;
}
