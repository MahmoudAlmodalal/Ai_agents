import { dueCards, type Card } from './flashcards';
import type { Lesson } from './studyPlan';
import type { ProjectV1 } from './workspace/schema';
import { prerequisites, taskAnchor } from './workspace/tasks';

type Project = Pick<ProjectV1, 'tasks'> & { archived?: boolean };
type Study = { remaining: Lesson[] };
type Action = { type: 'card' | 'lesson' | 'task' | 'start'; id: string; href: string; label: string; reason: string };

export function nextAction(plan: Study | null, queue: Card[], project: Project | null, today: string): Action {
  const due = dueCards(queue, today)[0];
  if (due) return {
    type: 'card', id: due.key, href: '/plan/review#cards', label: 'راجع بطاقاتك',
    reason: 'حان موعد مراجعة بطاقة، لذلك نقترحها قبل بدء درس جديد.',
  };
  const lesson = plan?.remaining[0];
  if (lesson) return {
    type: 'lesson', id: lesson.href, href: lesson.href, label: 'تابع ' + lesson.title,
    reason: 'هذا أول درس أو تطبيق لم تحدّده كمنجز في خطتك.',
  };
  if (project && !project.archived) {
    const task = project.tasks.filter(t => t.status !== 'done' && !prerequisites(project.tasks, t).length)
      .sort((a, b) => a.status.localeCompare(b.status) || a.id.localeCompare(b.id))[0];
    if (task) return {
      type: 'task', id: task.id, href: '/projects#' + taskAnchor(project.tasks, task), label: 'نفّذ ' + task.title,
      reason: task.status === 'doing' ? 'بدأت هذه المهمة في المشروع النشط ويمكنك متابعتها.' :
        'هذه المهمة متاحة في مشروعك النشط ولا تنتظر متطلبات مفتوحة.',
    };
  }
  return {
    type: 'start', id: 'plan', href: '/plan', label: 'اختر نقطة البداية',
    reason: 'لا يوجد إجراء متاح الآن. يمكنك إعداد خطة أو تخطّي التشخيص واختيار درس بنفسك.',
  };
}
