import assert from 'node:assert/strict';
import test from 'node:test';
import { APPLICATION_CHECKLIST_STORAGE_KEY } from './applicationChecklist';
import { readChecklistStorageStatus, readDashboardChecklistSnapshot } from './dashboardRecords';
import type { TopicItem } from '@/src/types/topic';

test('dashboard checklist status distinguishes invalid documents from blocked reads', () => {
  assert.equal(readChecklistStorageStatus({ getItem: () => '{broken' }), 'invalid');
  assert.equal(readChecklistStorageStatus({ getItem: () => '{"topic-a":["valid"]}' }), 'available');
  assert.equal(readChecklistStorageStatus({ getItem: (key) => { assert.equal(key, APPLICATION_CHECKLIST_STORAGE_KEY); throw new Error('blocked'); } }), 'read-error');
});

test('readDashboardChecklistSnapshot returns no entries for untouched topics and preserves unresolved keys', () => {
  const store = new Map<string, string>();
  store.set('checklist_123', 'true');
  store.set('application-html-checklist-v1:["nonexistent-topic","step-1"]', 'true');

  const mockStorage = {
    get length() { return store.size; },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };

  const originalWindow = globalThis.window;
  (globalThis as unknown as { window: unknown }).window = { localStorage: mockStorage };

  try {
    const mockTopics: TopicItem[] = [
      {
        id: 'topic-1',
        slug: 'topic-1',
        number: '01',
        title: 'الموضوع الأول',
        subtitle: 'المقدمة',
        category: 'foundations',
        categoryName: 'الأساسيات',
        stageTag: 'بداية',
        summary: 'ملخص',
        tags: [],
        contentTypes: [],
        diagramCount: 0,
        promptCount: 0,
        codeSnippetCount: 0,
        checklistCount: 1,
        readingTimeMinutes: 5,
        htmlContent: '<p>محتوى</p>',
        goal: 'هدف',
        prerequisites: [],
        steps: [],
        promptRefs: [],
        outputs: [],
        checklist: ['خطوة 1'],
        publicationStatus: 'unified-complete',
      },
    ];

    const snapshot = readDashboardChecklistSnapshot(mockTopics);
    // No entries invented for untouched topic-1
    assert.equal(snapshot.entries.length, 0);
    // Unresolved historical keys preserved
    assert.equal(snapshot.unresolvedHistoricalKeys.length, 2);
    assert.ok(snapshot.unresolvedHistoricalKeys.includes('checklist_123'));
    assert.ok(snapshot.unresolvedHistoricalKeys.includes('application-html-checklist-v1:["nonexistent-topic","step-1"]'));
  } finally {
    (globalThis as unknown as { window: unknown }).window = originalWindow;
  }
});

test('readDashboardChecklistSnapshot resolves session checklist keys to session entries', () => {
  const store = new Map<string, string>();
  store.set('application-html-checklist-v1:["backend-to-production","عقد API موثق في docs/API_CONTRACT.md ومرتبط باحتياجات الواجهة."]', 'true');
  store.set('application-html-checklist-v1:["backend-to-production","قرار الإطار مكتوب بجملة واحدة قابلة للمراجعة."]', 'false');
  store.set('application-html-checklist-v1:["stitch-to-frontend","بند غير موجود في الجلسة"]', 'true');

  const mockStorage = {
    get length() { return store.size; },
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, v); },
    removeItem: (k: string) => { store.delete(k); },
    clear: () => { store.clear(); },
  };

  const originalWindow = globalThis.window;
  (globalThis as unknown as { window: unknown }).window = { localStorage: mockStorage };

  try {
    const snapshot = readDashboardChecklistSnapshot([]);
    const backend = snapshot.entries.find((entry) => entry.topicSlug === 'backend-to-production');
    assert.ok(backend, 'session entry should be present');
    assert.equal(backend.kind, 'session-checklist');
    assert.equal(backend.topicTitle, 'من الواجهة الجاهزة إلى Backend منشور');
    const stitch = snapshot.entries.find((entry) => entry.topicSlug === 'stitch-to-frontend');
    assert.ok(stitch, 'second session entry should be present');
    assert.equal(stitch.kind, 'session-checklist');
  } finally {
    (globalThis as unknown as { window: unknown }).window = originalWindow;
  }
});
