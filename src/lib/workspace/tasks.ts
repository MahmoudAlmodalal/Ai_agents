import { invalidTaskPath, type Task } from './schema';

export function prerequisites(tasks: Task[], task: Task) {
  return tasks.filter(t => task.dependsOn.includes(t.id) && t.status !== 'done');
}

export function linked(tasks: Task[], task: Task) {
  return !!task.dependsOn.length || tasks.some(t => t.dependsOn.includes(task.id));
}

export function changeDependency(tasks: Task[], id: string, parent: string, add: boolean) {
  const next = tasks.map(t => t.id !== id ? t : {
    ...t, dependsOn: add ? [...t.dependsOn, parent] : t.dependsOn.filter(key => key !== parent),
  });
  if (invalidTaskPath(next)) throw Error('لا يمكن الربط. تجنّب الاعتماد الدائري وأعد المهمة إلى الانتظار قبل إضافة متطلب مفتوح.');
  return next;
}

// Compute the entire change before confirmation. One revision reopens the whole affected subgraph.
export function moveTask(tasks: Task[], id: string, status: Task['status']) {
  const task = tasks.find(t => t.id === id);
  if (!task || (status !== 'todo' && prerequisites(tasks, task).length)) throw Error('أنجز المتطلبات المفتوحة أولًا.');
  const reopen = new Set<string>();
  if (task.status === 'done' && status !== 'done') {
    const children = new Map<string, Task[]>();
    for (const t of tasks) for (const key of t.dependsOn) {
      if (!children.has(key)) children.set(key, []);
      children.get(key)!.push(t);
    }
    const pending = [id];
    for (const key of pending) for (const child of children.get(key) ?? []) {
      if (child.status === 'todo' || reopen.has(child.id)) continue;
      reopen.add(child.id);
      pending.push(child.id);
    }
  }
  const next = tasks.map(t => t.id === id ? { ...t, status } :
    reopen.has(t.id) ? { ...t, status: 'todo' as const } : t);
  return { next, affected: tasks.filter(t => reopen.has(t.id)) };
}

export function taskAnchor(tasks: Task[], task: Task) {
  return 'project-task-' + (tasks.indexOf(task) + 1);
}
