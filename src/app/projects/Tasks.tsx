'use client';

import { useEffect, useState } from 'react';
import { changeDependency, linked, moveTask, prerequisites, taskAnchor } from '@/src/lib/workspace/tasks';
import type { ProjectV1, Task } from '@/src/lib/workspace/schema';

const states = { todo: 'بانتظار التنفيذ', doing: 'قيد التنفيذ', done: 'منجزة' };
const columns = Object.keys(states) as Task['status'][];

export function Tasks({ project, save }: { project: ProjectV1; save: (p: ProjectV1) => Promise<boolean> }) {
  const { tasks } = project;
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState('');
  useEffect(() => {
    if (location.hash.startsWith('#project-task-')) {
      const item = document.getElementById(location.hash.slice(1));
      item?.focus();
      item?.scrollIntoView({ block: 'start' });
    }
  }, [project.id]);
  const finished = tasks.filter(t => t.status === 'done').length;
  async function commit(next: Task[]) {
    if (busy) return false;
    setError('');
    setBusy(true);
    try {
      if (await save({ ...project, tasks: next })) return true;
      setError('لم يتغيّر سجل المهام. راجع تنبيه المشروع وأعد المحاولة.');
      return false;
    } finally { setBusy(false); }
  }
  async function move(id: string, status: Task['status']) {
    try {
      const { next, affected } = moveTask(tasks, id, status);
      if (affected.length && !window.confirm('ستعود المهام التالية إلى الانتظار معًا. هل تتابع؟\n' +
        affected.map(t => t.title).join('\n'))) return;
      if (await commit(next)) {
        requestAnimationFrame(() => document.getElementById(taskAnchor(next, next.find(t => t.id === id)!))?.focus());
      }
    } catch (err) { setError((err as Error).message); }
  }

  return <section aria-labelledby="tasks">
    <h2 id="tasks" className="scroll-mt-28">مهام المشروع</h2>
    <p role="status">{tasks.length ? 'أنجزت ' + finished + ' من ' + tasks.length + ' · ' +
      Math.round(finished / tasks.length * 100) + '٪ من المهام' : 'لا مهام بعد'}</p>
    <form onSubmit={async e => {
      e.preventDefault();
      const form = e.currentTarget;
      const title = String(new FormData(form).get('title')).trim();
      if (!title) return setError('اكتب اسم المهمة قبل إضافتها.');
      if (await commit([...tasks, { id: crypto.randomUUID(), title, status: 'todo', dependsOn: [] }])) form.reset();
    }}>
      <label>اسم المهمة<input name="title" maxLength={100} required /></label>
      <button type="submit" disabled={busy}>إضافة مهمة</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {!!tasks.length && <p>انقل المهمة بالأزرار أو اسحبها إلى حالة أخرى. افصل كل الروابط قبل حذفها.</p>}
    {!!tasks.length && <div className="grid gap-3 lg:grid-cols-3">
      {columns.map(status => <div key={status} className="min-w-0 rounded-xl bg-[var(--bg-card-subtle)] p-2"
        onDragOver={e => { if (dragging) e.preventDefault(); }}
        onDrop={e => {
          e.preventDefault();
          if (dragging && tasks.some(t => t.id === dragging && t.status !== status)) void move(dragging, status);
          setDragging('');
        }}>
        <h3>{states[status]}</h3>
        {tasks.filter(t => t.status === status).map(task => {
          const waiting = prerequisites(tasks, task);
          const anchor = taskAnchor(tasks, task);
          return <article key={task.id} id={anchor} aria-labelledby={anchor + '-title'} tabIndex={-1}
            draggable={!busy} className="scroll-mt-28"
            onDragStart={e => { e.dataTransfer.setData('text/plain', anchor); setDragging(task.id); }}
            onDragEnd={() => setDragging('')}>
            <h4 className="font-bold" id={anchor + '-title'}><bdi dir="auto">{task.title}</bdi></h4>
            {!!waiting.length && <p>متوقفة حتى إنجاز المتطلبات المفتوحة</p>}
            {tasks.filter(t => task.dependsOn.includes(t.id)).map(parent =>
              <a key={parent.id} href={'#' + taskAnchor(tasks, parent)}><bdi dir="auto">{parent.title}</bdi> · {states[parent.status]}</a>)}
            {tasks.length > 1 && <details>
              <summary>تعديل المتطلبات</summary>
              {tasks.filter(t => t.id !== task.id).map(parent => <label key={parent.id}>
                <input type="checkbox" disabled={busy} checked={task.dependsOn.includes(parent.id)}
                  onChange={e => {
                    try { void commit(changeDependency(tasks, task.id, parent.id, e.target.checked)); }
                    catch (err) { setError((err as Error).message); }
                  }} />
                <bdi dir="auto">{parent.title}</bdi>
              </label>)}
            </details>}
            {columns.filter(key => key !== status).map(key =>
              <button key={key} disabled={busy || !!waiting.length} onClick={() => void move(task.id, key)}>
                نقل إلى {states[key]}
              </button>)}
            <button disabled={busy || linked(tasks, task)} onClick={() => {
              if (window.confirm('حذف مهمة «' + task.title + '»؟')) void commit(tasks.filter(t => t.id !== task.id));
            }}>حذف المهمة</button>
          </article>;
        })}
      </div>)}
    </div>}
  </section>;
}
