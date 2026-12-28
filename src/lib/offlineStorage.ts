import type { TopicItem } from '@/src/types/topic';
import { DIAGRAM_PERSPECTIVES, type DiagramPerspective, type DiagramSources } from '@/src/utils/diagramPerspectives';
import type { TopicLearningContent } from '@/src/types/learning';
import { resolveCanonicalSlug } from '@/src/lib/topicIdentity';
import { savedReaderMetadataFromHtml, savedTrainingFileDownloadFromHtml, type SavedTrainingFile, type SavedReaderExample } from '@/src/lib/savedTrainingFiles';
import { offlineSaveFailure, type OfflineSaveRecovery } from '@/src/lib/offlineSaveFailure';

export type TopicOfflineStatus = 'unsaved' | 'saving' | 'saved' | 'updating' | 'failed' | 'unsupported' | 'unverified';

export interface SavedTopicQuizMetadata {
  id: string;
  version: number;
  title: string;
  questionCount: number;
  approvalState: 'proposed' | 'approved';
}

export interface SavedTopicMetadata {
  slug: string;
  id: string;
  number: string;
  title: string;
  subtitle?: string;
  summary?: string;
  categoryName?: string;
  stageTag?: string;
  savedAt: number;
  version: string;
  contentVersion: number;
  bundleId?: string;
  diagramCount: number;
  sizeBytes?: number;
  quiz?: SavedTopicQuizMetadata | null;
  onlineOnlyVideoCount?: number;
}

export interface OfflineTopicPayload {
  metadata: SavedTopicMetadata;
  topic: TopicItem;
  diagramSnapshots?: Record<string, string>;
  diagramSources?: DiagramSources;
  learningContent?: TopicLearningContent;
  contentVersion: number;
  bundleId?: string;
  savedAt: number;
}

export const OFFLINE_STORAGE_KEYS = {
  // Read only for compatibility with bundles written before the versioned worker.
  MANIFEST: 'ai_agents_offline_manifest_v1',
  TOPIC_PREFIX: 'ai_agents_offline_topic_v1:',
  STATUS_PREFIX: 'ai_agents_offline_status_v1:',
} as const;

export const OFFLINE_CACHE_NAMES = {
  SHELL: 'ai-agents-shell-v2',
  SHELL_INDEX: 'ai-agents-shell-index-v2',
  TOPICS: 'ai-agents-topic-index-v2',
  LEGACY_TOPICS: 'ai-agents-topics-v1',
  TOPIC_BUNDLE_PREFIX: 'ai-agents-topic-v2-',
} as const;

export const OFFLINE_STORAGE_CHANGE_EVENT = 'ai-agents-offline-storage-change';
const OFFLINE_CHANGES_CHANNEL = 'ai-agents-offline-bundles-v2';
const BUNDLE_INDEX_CHANGED = 'verified-index-may-have-changed';
let offlineChangesSender: string | undefined;

function offlineChangesSenderId() {
  return offlineChangesSender ??= Math.random().toString(36).slice(2) + '-' + Date.now().toString(36);
}

const META_PATH = '/__ai_agents_offline_v2__/';
const TRANSIENT_FLAG_TTL_MS = 45000;
const SERVICE_WORKER_TIMEOUT_MS = 90000;
const SERVICE_WORKER_READY_TIMEOUT_MS = 20000;
const REQUIRED_DIAGRAM_PERSPECTIVES = ['architecture', 'flow', 'sequence'] as const;

interface OfflineBundlePointer {
  slug: string;
  bundleId: string;
  cacheName: string;
  savedAt: number;
  metadata?: SavedTopicMetadata;
}

interface VerifiedBundle {
  html: string;
  pointer: OfflineBundlePointer;
  payload: OfflineTopicPayload;
  cache: Cache;
}

function safelyGetTransientStatus(slug: string): TopicOfflineStatus | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.sessionStorage.getItem(OFFLINE_STORAGE_KEYS.STATUS_PREFIX + slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    if (Date.now() - Number(parsed.timestamp || 0) > TRANSIENT_FLAG_TTL_MS) {
      window.sessionStorage.removeItem(OFFLINE_STORAGE_KEYS.STATUS_PREFIX + slug);
      return null;
    }
    return parsed.status as TopicOfflineStatus;
  } catch {
    return null;
  }
}

function setTransientStatus(slug: string, status: TopicOfflineStatus): void {
  try {
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(
        OFFLINE_STORAGE_KEYS.STATUS_PREFIX + slug,
        JSON.stringify({ status, timestamp: Date.now() })
      );
    }
  } catch {
    // Transient UI state is optional and never gates reading.
  }
}

function clearTransientStatus(slug: string): void {
  try {
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(OFFLINE_STORAGE_KEYS.STATUS_PREFIX + slug);
  } catch {
    // Transient UI state is optional and never gates reading.
  }
}

export function broadcastOfflineStorageChange(slug: string, status: TopicOfflineStatus): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(OFFLINE_STORAGE_CHANGE_EVENT, {
      detail: { slug: resolveCanonicalSlug(slug), status },
    }));
  } catch {
    // Events are only a best-effort UI refresh signal.
  }
  if (status !== 'saved' && status !== 'unsaved') return;
  try {
    const channel = new BroadcastChannel(OFFLINE_CHANGES_CHANNEL);
    try {
      // No lesson data or operation result crosses tabs; this only requests a reread.
      channel.postMessage({ type: BUNDLE_INDEX_CHANGED, sender: offlineChangesSenderId() });
    } finally {
      channel.close();
    }
  } catch {
    // Optional notifications never affect the result of saving or removing a lesson.
  }
}

export function subscribeOfflineChangesFromOtherTabs(onChange: () => void): () => void {
  try {
    const channel = new BroadcastChannel(OFFLINE_CHANGES_CHANNEL);
    const sender = offlineChangesSenderId();
    let scheduled: ReturnType<typeof setTimeout> | undefined;
    channel.onmessage = (event: MessageEvent<unknown>) => {
      const notice = event.data as { type?: unknown; sender?: unknown } | null;
      if (notice?.type !== BUNDLE_INDEX_CHANGED || typeof notice.sender !== 'string' || notice.sender === sender ||
          scheduled !== undefined) return;
      // A collection-wide removal can invalidate several lessons at once.
      scheduled = setTimeout(() => {
        scheduled = undefined;
        onChange();
      }, 40);
    };
    return () => {
      clearTimeout(scheduled);
      channel.close();
    };
  } catch {
    // Even without a cross-tab channel, returning to this tab can refresh it.
    const onVisible = () => { if (document.visibilityState === 'visible') onChange(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }
}

/** Cache Storage and a service worker are the authoritative offline bundle store. */
export function isOfflineStorageSupported(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  try {
    return 'serviceWorker' in navigator && 'caches' in window;
  } catch {
    return false;
  }
}

export async function registerOfflineServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return null;
  try {
    if (!('serviceWorker' in navigator)) return null;
    const registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    if (navigator.serviceWorker.controller) {
      try {
        navigator.serviceWorker.controller.postMessage({ type: 'ENSURE_SHELL' });
      } catch {
        // Best effort background shell verification
      }
    }
    return registration;
  } catch (error) {
    console.warn('Service Worker registration failed:', error);
    return null;
  }
}

/** Read the old manifest so previously saved topics can be checked and migrated. */
export function readOfflineManifest(): Record<string, SavedTopicMetadata> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(OFFLINE_STORAGE_KEYS.MANIFEST);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as Record<string, SavedTopicMetadata>;
  } catch {
    return {};
  }
}

function topicIndexUrl(slug: string): string {
  return new URL(META_PATH + 'topics/' + encodeURIComponent(slug), window.location.origin).href;
}

function bundleManifestUrl(bundleId: string): string {
  return new URL(META_PATH + 'bundle/' + encodeURIComponent(bundleId) + '/manifest.json', window.location.origin).href;
}

function bundlePayloadUrl(bundleId: string): string {
  return new URL(META_PATH + 'bundle/' + encodeURIComponent(bundleId) + '/payload.json', window.location.origin).href;
}

async function parseJson<T>(cache: Cache, url: string): Promise<T | null> {
  try {
    const response = await cache.match(url);
    return response ? await response.json() as T : null;
  } catch {
    return null;
  }
}

function contentVersionFromHtml(html: string): string | null {
  const match = html.match(/data-offline-content-version\s*=\s*["']([^"']+)["']/i);
  return match ? match[1] : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return Number.isInteger(value) && Number(value) >= 0;
}

function hasUsableOfflineQuiz(value: unknown): boolean {
  if (!isRecord(value) || !isNonEmptyString(value.id) || !isNonEmptyString(value.title) ||
      !isNonNegativeInteger(value.version) || !Array.isArray(value.questions) || value.questions.length === 0 ||
      !isRecord(value.scoringPolicy)) return false;

  const policy = value.scoringPolicy;
  if (!isNonEmptyString(policy.id) || !isNonNegativeInteger(policy.version) ||
      policy.correctAnswerPoints !== 1 || policy.incorrectAnswerPoints !== 0 || policy.unansweredAnswerPoints !== 0 ||
      policy.retryPolicy !== 'unlimited' || policy.feedbackTiming !== 'after-submit' ||
      policy.retainedAttempts !== 'all' || !isNonEmptyString(policy.summary) || !isRecord(policy.approval) ||
      (policy.approval.state !== 'proposed' && policy.approval.state !== 'approved')) return false;

  const questionIds = new Set<string>();
  for (const question of value.questions) {
    if (!isRecord(question) || !isNonEmptyString(question.id) || !isNonNegativeInteger(question.version) ||
        !isNonEmptyString(question.objectiveId) || !isNonEmptyString(question.prompt) ||
        !Array.isArray(question.options) || question.options.length < 2 ||
        !isNonEmptyString(question.correctOptionId) || !isNonEmptyString(question.explanation) ||
        questionIds.has(question.id)) return false;

    const optionIds = new Set<string>();
    for (const option of question.options) {
      if (!isRecord(option) || !isNonEmptyString(option.id) || !isNonEmptyString(option.text) || optionIds.has(option.id)) {
        return false;
      }
      optionIds.add(option.id);
    }
    if (!optionIds.has(question.correctOptionId)) return false;
    questionIds.add(question.id);
  }
  return true;
}

function hasCoherentSavedQuiz(payload: OfflineTopicPayload): boolean {
  const learningContent = payload.learningContent;
  const metadataQuiz = payload.metadata.quiz;
  if (!learningContent) return metadataQuiz == null;

  const quiz = learningContent.quiz;
  const approvalState = quiz?.scoringPolicy?.approval?.state;
  return hasUsableOfflineQuiz(quiz) && !!metadataQuiz
    && Number.isInteger(metadataQuiz.questionCount) &&
    (approvalState === 'proposed' || approvalState === 'approved')
    && metadataQuiz.id === quiz.id
    && metadataQuiz.version === quiz.version
    && metadataQuiz.title === quiz.title
    && metadataQuiz.questionCount === quiz.questions.length
    && metadataQuiz.approvalState === approvalState;
}

export type BundleVerificationResult =
  | { status: 'valid'; bundle: VerifiedBundle }
  | { status: 'missing' }
  | { status: 'corrupt'; reason: string }
  | { status: 'error'; error: unknown };

async function verifyBundleSafe(
  cacheName: string,
  slug: string,
  bundleId: string
): Promise<BundleVerificationResult> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { status: 'error', error: new Error('caches not supported') };
  }
  let exists = false;
  try {
    exists = typeof window.caches.has === 'function' ? await window.caches.has(cacheName) : true;
  } catch (error) {
    return { status: 'error', error };
  }
  if (!exists) {
    return { status: 'missing' };
  }

  let cache: Cache;
  try {
    cache = await window.caches.open(cacheName);
  } catch (error) {
    return { status: 'error', error };
  }

  try {
    const manifest = await parseJson<{
      complete: boolean;
      slug: string;
      bundleId: string;
      htmlPath: string;
      payloadPath: string;
      assets: string[];
    }>(cache, bundleManifestUrl(bundleId));
    if (!manifest || manifest.complete !== true || manifest.slug !== slug || manifest.bundleId !== bundleId ||
      !manifest.htmlPath || !manifest.payloadPath || !Array.isArray(manifest.assets)) {
      return { status: 'corrupt', reason: 'invalid-manifest' };
    }

    const htmlUrl = new URL(manifest.htmlPath, window.location.origin).href;
    const htmlResponse = await cache.match(htmlUrl);
    if (!htmlResponse) return { status: 'corrupt', reason: 'missing-html' };
    const html = await htmlResponse.clone().text();

    const payload = await parseJson<OfflineTopicPayload>(cache, bundlePayloadUrl(bundleId));
    if (!payload || !payload.topic || !payload.metadata || payload.metadata.slug !== slug ||
      payload.topic.slug !== slug || payload.bundleId !== bundleId || payload.metadata.bundleId !== bundleId ||
      payload.contentVersion !== payload.metadata.contentVersion) {
      return { status: 'corrupt', reason: 'invalid-payload' };
    }

    if (payload.metadata.diagramCount > 0) {
      const snapshots = payload.diagramSnapshots;
      if (!snapshots || REQUIRED_DIAGRAM_PERSPECTIVES.some((perspective) =>
        typeof snapshots[perspective] !== 'string' || !snapshots[perspective].toLowerCase().includes('<svg')
      )) {
        return { status: 'corrupt', reason: 'missing-diagram-snapshots' };
      }
    }

    if (!hasCoherentSavedQuiz(payload)) {
      return { status: 'corrupt', reason: 'inconsistent-quiz-payload' };
    }

    if (payload.learningContent && (payload.learningContent.topicSlug !== slug ||
      payload.learningContent.contentVersion !== payload.contentVersion ||
      !payload.learningContent.quiz || !Array.isArray(payload.learningContent.quiz.questions) ||
      contentVersionFromHtml(html) !== String(payload.contentVersion))) {
      return { status: 'corrupt', reason: 'invalid-learning-content' };
    }

    for (const assetUrl of manifest.assets) {
      if (!(await cache.match(assetUrl))) {
        return { status: 'corrupt', reason: 'missing-asset: ' + assetUrl };
      }
    }

    return {
      status: 'valid',
      bundle: { cache, html, payload, pointer: { slug, bundleId, cacheName, savedAt: payload.savedAt, metadata: payload.metadata } },
    };
  } catch (error) {
    return { status: 'error', error };
  }
}

async function verifyBundle(cacheName: string, slug: string, bundleId: string): Promise<VerifiedBundle | null> {
  const result = await verifyBundleSafe(cacheName, slug, bundleId);
  return result.status === 'valid' ? result.bundle : null;
}

async function readActiveBundleSafe(slug: string, repairCopies = true): Promise<BundleVerificationResult> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { status: 'error', error: new Error('caches not supported') };
  }
  let index: Cache;
  try {
    if (!repairCopies && typeof window.caches.has === 'function' && !(await window.caches.has(OFFLINE_CACHE_NAMES.TOPICS))) {
      return { status: 'missing' };
    }
    index = await window.caches.open(OFFLINE_CACHE_NAMES.TOPICS);
  } catch (error) {
    return { status: 'error', error };
  }

  const url = topicIndexUrl(slug);
  let pointer: OfflineBundlePointer | null = null;
  try {
    const response = await index.match(url);
    if (!response) {
      return { status: 'missing' };
    }
    pointer = await response.json() as OfflineBundlePointer;
  } catch (error) {
    return { status: 'error', error };
  }

  if (!pointer || pointer.slug !== slug || !pointer.bundleId || !pointer.cacheName) {
    try {
      if (repairCopies) await index.delete(url);
    } catch {
      // ignore
    }
    return { status: 'corrupt', reason: 'invalid-pointer' };
  }

  const result = await verifyBundleSafe(pointer.cacheName, slug, pointer.bundleId);
  if (result.status === 'valid') {
    return result;
  }
  if (result.status === 'missing' || result.status === 'corrupt') {
    // Only delete pointer when the bundle cache is confirmed absent or corrupted
    try {
      if (repairCopies) await index.delete(url);
    } catch {
      // ignore
    }
    return result;
  }
  // Transient error: do NOT delete pointer
  return result;
}

async function readActiveBundle(slug: string): Promise<VerifiedBundle | null> {
  const result = await readActiveBundleSafe(slug);
  return result.status === 'valid' ? result.bundle : null;
}

async function readHistoricalBundle(slug: string, bundleId: string): Promise<VerifiedBundle | null> {
  return verifyBundle(OFFLINE_CACHE_NAMES.TOPIC_BUNDLE_PREFIX + slug + '-' + bundleId, slug, bundleId);
}

function readLegacyPayload(slug: string): OfflineTopicPayload | null {
  try {
    const raw = window.localStorage.getItem(OFFLINE_STORAGE_KEYS.TOPIC_PREFIX + slug);
    if (!raw) return null;
    const payload = JSON.parse(raw) as OfflineTopicPayload;
    return payload && payload.metadata && payload.metadata.slug === slug && payload.topic ? payload : null;
  } catch {
    return null;
  }
}

/** Retrieve the Cache Storage snapshot or a readable snapshot from the prior format. */
export async function getSavedTopicOfflinePayload(
  slugOrId: string,
  bundleId?: string,
  { repairCopies = true }: { repairCopies?: boolean } = {}
): Promise<OfflineTopicPayload | null> {
  if (typeof window === 'undefined') return null;
  const slug = resolveCanonicalSlug(slugOrId);
  if (!slug) return null;
  if (bundleId) return (await readHistoricalBundle(slug, bundleId))?.payload ?? readLegacyPayload(slug);
  const active = await readActiveBundleSafe(slug, repairCopies);
  return active.status === 'valid' ? active.bundle.payload : readLegacyPayload(slug);
}

/** Only use a saved image if the opened lesson and this perspective's source both match. */
export async function getMatchingSavedTopicDiagram(
  slug: string, version: number | null, perspective: DiagramPerspective, source: string,
): Promise<string | null> {
  if (version === null) return null;
  const active = await readActiveBundleSafe(slug, false);
  if (active.status !== 'valid' || active.bundle.payload.contentVersion !== version) return null;
  const { html, payload } = active.bundle;
  const svg = payload.diagramSnapshots?.[perspective];
  if (!svg) return null;
  if (payload.diagramSources) return payload.diagramSources[perspective] === source ? svg : null;

  // Existing complete bundles may not store the source alongside the image.
  // Compare the exact native source download in their saved lesson instead.
  const filename = slug + '-' + perspective + '.mmd';
  try {
    const template = document.createElement('template');
    for (const section of html.matchAll(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi)) {
      if (!section[1].includes(filename)) continue;
      template.innerHTML = section[1];
      const link = Array.from(template.content.querySelectorAll('a[download]'))
        .find(anchor => anchor.getAttribute('download') === filename);
      if (link?.getAttribute('href') === 'data:text/plain;charset=utf-8,' + encodeURIComponent(source)) {
        return svg;
      }
    }
  } catch {
    // Do not show an image whose saved source could not be established.
  }
  return null;
}

function makeBundleId(contentVersion: number): string {
  const random = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  return String(contentVersion) + '-' + random;
}

async function getActiveWorker(readyTimeoutMs = SERVICE_WORKER_READY_TIMEOUT_MS): Promise<ServiceWorker | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  try {
    if (navigator.serviceWorker.controller) return navigator.serviceWorker.controller;
    let registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) registration = await navigator.serviceWorker.register('/sw.js', { scope: '/' });
    let timeoutId: number | undefined;
    try {
      registration = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<never>((_, reject) => {
          timeoutId = window.setTimeout(() => reject(new Error('Service worker activation timed out')), readyTimeoutMs);
        }),
      ]);
    } finally {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    }
    return registration.active || null;
  } catch (error) {
    if (error instanceof Error && error.message.includes('activation timed out')) throw error;
    return null;
  }
}

function testOptionsFromLocalUrl(): {
  testFailureAt?: string;
  testResponseDelayMs?: number;
  testTimeoutMs?: number;
  testWorkerReadyTimeoutMs?: number;
  testSourceVersion?: number;
  testLoadedAsset?: string;
  testCommitDelayMs?: number;
} {
  if (typeof window === 'undefined' || !['localhost', '127.0.0.1', '::1'].includes(window.location.hostname)) return {};
  const params = new URLSearchParams(window.location.search);
  const failure = params.get('offline-test-failure');
  const allowed = new Set(['prepare-quota', 'commit-quota', 'activate-quota', 'activate-committed-then-quota']);
  const testFailureAt = failure && allowed.has(failure) ? failure : undefined;
  const delay = Number(params.get('offline-test-response-delay') || 0);
  const timeout = Number(params.get('offline-test-timeout') || 0);
  const readyTimeout = Number(params.get('offline-test-ready-timeout') || 0);
  const sourceVersion = Number(params.get('offline-test-source-version') || 0);
  const loadedAsset = params.get('offline-test-loaded-asset');
  const commitDelay = Number(params.get('offline-test-commit-delay') || 0);
  return {
    ...(testFailureAt ? { testFailureAt } : {}),
    ...(Number.isFinite(delay) && delay > 0 ? { testResponseDelayMs: Math.min(delay, 5000) } : {}),
    ...(Number.isFinite(timeout) && timeout > 0 ? { testTimeoutMs: Math.min(timeout, 10000) } : {}),
    ...(Number.isFinite(readyTimeout) && readyTimeout > 0 ? { testWorkerReadyTimeoutMs: Math.min(readyTimeout, 10000) } : {}),
    ...(Number.isFinite(sourceVersion) && sourceVersion > 0 ? { testSourceVersion: sourceVersion } : {}),
    ...(loadedAsset && loadedAsset.length < 300 ? { testLoadedAsset: loadedAsset } : {}),
    ...(Number.isFinite(commitDelay) && commitDelay > 0 ? { testCommitDelayMs: Math.min(commitDelay, 5000) } : {}),
  };
}

async function postWorkerMessage<T extends { success?: boolean; error?: string }>(
  worker: ServiceWorker,
  message: Record<string, unknown>,
  timeoutMs = SERVICE_WORKER_TIMEOUT_MS
): Promise<T> {
  const requestId = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
  return new Promise<T>((resolve, reject) => {
    const channel = new MessageChannel();
    const timer = window.setTimeout(() => {
      channel.port1.close();
      reject(new Error('Service worker cache request timed out'));
    }, timeoutMs);
    channel.port1.onmessage = (event) => {
      if (event.data && event.data.requestId && event.data.requestId !== requestId) return;
      window.clearTimeout(timer);
      channel.port1.close();
      const result = event.data as T;
      if (result && result.success === false) {
        const error = new Error(result.error || 'Offline storage operation failed') as Error & { name?: string };
        const errorName = (result as T & { errorName?: string }).errorName;
        if (errorName) error.name = errorName;
        reject(error);
      } else {
        resolve(result);
      }
    };
    try {
      worker.postMessage({ ...message, requestId }, [channel.port2]);
    } catch (error) {
      window.clearTimeout(timer);
      channel.port1.close();
      reject(error);
    }
  });
}

function isCachedAssetPath(pathname: string): boolean {
  return pathname.startsWith('/_next/static/') ||
    /\.(?:js|mjs|css|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|otf|json)$/i.test(pathname);
}

function addCachedAsset(candidate: string, baseUrl: string, assets: Set<string>): void {
  if (!candidate || /^(?:data:|blob:|#|javascript:)/i.test(candidate)) return;
  try {
    const url = new URL(candidate, baseUrl);
    if (url.origin === window.location.origin && isCachedAssetPath(url.pathname) &&
        !/(?:\/\.\.\.|%24|%7b|\$\{)/i.test(url.pathname)) assets.add(url.href);
  } catch {
    // Ignore malformed generated references.
  }
}

function assetsFromHtml(html: string, pageUrl: string): Set<string> {
  const assets = new Set<string>();
  const pattern = /(?:src|href)\s*=\s*["']([^"']+)["']/gi;
  let match;
  while ((match = pattern.exec(html))) addCachedAsset(match[1], pageUrl, assets);
  return assets;
}

function assetsFromCss(css: string, stylesheetUrl: string): Set<string> {
  const urls = new Set<string>();
  const urlPattern = /url\(\s*["']?([^"')]+)["']?\s*\)/gi;
  let match;
  while ((match = urlPattern.exec(css))) addCachedAsset(match[1].trim(), stylesheetUrl, urls);
  const importPattern = /@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?/gi;
  while ((match = importPattern.exec(css))) addCachedAsset(match[1].trim(), stylesheetUrl, urls);
  return urls;
}

function assetsFromJavaScript(js: string, scriptUrl: string): Set<string> {
  const urls = assetsFromHtml(js, scriptUrl);
  const pattern = /(\/_next\/|_next\/|static\/)(?:static\/)?(?:chunks|css|media)\/[A-Za-z0-9_./@-]+\.(?:js|mjs|css|svg|png|webp|woff2?|ttf|otf)(?:\?[A-Za-z0-9_%=&-]+)?/gi;
  let match;
  while ((match = pattern.exec(js))) {
    let candidate = match[0];
    if (candidate.includes('/...')) continue;
    if (candidate.startsWith('static/')) candidate = '/_next/' + candidate;
    else if (candidate.startsWith('_next/')) candidate = '/' + candidate;
    addCachedAsset(candidate, scriptUrl, urls);
  }
  // Next's Webpack runtime may encode lazy chunk URLs as numeric ids and
  // hashes instead of literal paths. Parse that mapping without executing JS
  // so readiness checks cover lazy dependencies as well as initial scripts.
  const runtimeStart = js.match(/\.u\s*=\s*[A-Za-z_$][\w$]*\s*=>/);
  if (runtimeStart && runtimeStart.index !== undefined) {
    const expressionStart = runtimeStart.index + runtimeStart[0].length;
    const remaining = js.slice(expressionStart);
    const runtimeEnd = /\.miniCssF\s*=/.exec(remaining);
    const runtime = runtimeEnd ? remaining.slice(0, runtimeEnd.index) : '';
    const maps: Array<Map<string, string>> = [];
    const objectPattern = /\(\{([^{}]+)\}\)/g;
    let objectMatch;
    while ((objectMatch = objectPattern.exec(runtime))) {
      const entries = new Map<string, string>();
      const pairPattern = /(?:"(\d+)"|(\d+))\s*:\s*["']([A-Za-z0-9_-]+)["']/g;
      let pair;
      while ((pair = pairPattern.exec(objectMatch[1]))) entries.set(pair[1] || pair[2], pair[3]);
      if (entries.size > 1) maps.push(entries);
    }
    const hashMap = maps.find((entries) => Array.from(entries.values()).some((value) => /^[a-f0-9]{16}$/i.test(value)));
    const fileStemMap = maps.find((entries) => entries !== hashMap &&
      Array.from(entries.values()).some((value) => /^[a-f0-9]{8}$/i.test(value)));
    const extensionMatch = runtime.match(/\+\s*["']\.(js|mjs)["']/i);
    const extension = extensionMatch ? extensionMatch[1] : 'js';
    if (hashMap && extensionMatch) {
      for (const [chunkId, hash] of hashMap) {
        if (!/^[a-f0-9]{16}$/i.test(hash)) continue;
        const stem = fileStemMap && fileStemMap.get(chunkId) || chunkId;
        addCachedAsset('/_next/static/chunks/' + stem + '.' + hash + '.' + extension, scriptUrl, urls);
      }
    }
  }
  return urls;
}

// Next navigation can retain scripts and styles from the original document.
// Only pass an exact allowed public entry and its actual document build marker;
// do not send the navigation URL, query, or any learner input.
function loadedShellDocument(): { path: '/' | '/saved' | '/start' | '/learn'; buildId: string } | undefined {
  if (typeof document === 'undefined') return;
  try {
    const entry = performance.getEntriesByType('navigation')[0];
    if (!entry) return;
    const url = new URL(entry.name, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname === window.location.pathname ||
        (url.pathname !== '/' && url.pathname !== '/saved' && url.pathname !== '/start' && url.pathname !== '/learn')) return;
    const marker = document.documentElement.previousSibling;
    const buildId = marker?.nodeType === Node.COMMENT_NODE ? marker.nodeValue?.trim() : undefined;
    if (!buildId || !/^[A-Za-z0-9_-]{8,128}$/.test(buildId)) return;
    return { path: url.pathname, buildId };
  } catch {
    // Missing or unfamiliar browser/framework markers keep the strict check.
    return;
  }
}

function loadedPageAssets(): string[] {
  if (typeof document === 'undefined') return [];
  const assets = new Set<string>();
  // Route prefetches can insert preload links for CSS from a different lesson.
  // Only scripts and applied stylesheets describe the currently loaded page;
  // the worker discovers its complete dependency graph from fresh HTML.
  const elements = document.querySelectorAll<HTMLScriptElement | HTMLLinkElement>('script[src],link[rel~="stylesheet"][href]');
  for (const element of Array.from(elements)) {
    try {
      const value = element instanceof HTMLScriptElement ? element.src : element.href;
      const url = new URL(value, window.location.origin);
      if (url.origin === window.location.origin && url.pathname.startsWith('/_next/static/')) {
        assets.add(url.pathname + url.search);
      }
    } catch {
      // Ignore malformed DOM URLs.
    }
  }
  return Array.from(assets).sort();
}

async function legacyTopicBundleCheck(slug: string): Promise<{
  status: 'valid' | 'missing' | 'corrupt' | 'error';
  metadata?: SavedTopicMetadata;
  html?: string;
}> {
  if (typeof window === 'undefined' || !('caches' in window)) {
    return { status: 'error' };
  }
  const manifest = readOfflineManifest();
  const metadata = manifest[slug];
  const payload = readLegacyPayload(slug);
  if (!metadata || !payload) {
    return { status: 'missing' };
  }
  let exists = false;
  try {
    exists = typeof window.caches.has === 'function' ? await window.caches.has(OFFLINE_CACHE_NAMES.LEGACY_TOPICS) : true;
  } catch {
    return { status: 'error' };
  }
  if (!exists) {
    return { status: 'missing' };
  }

  let cache: Cache;
  try {
    cache = await window.caches.open(OFFLINE_CACHE_NAMES.LEGACY_TOPICS);
  } catch {
    return { status: 'error' };
  }

  try {
    const pageUrl = new URL('/learn/' + slug, window.location.origin).href;
    const htmlResponse = await cache.match(pageUrl) || await cache.match(pageUrl + '/');
    if (!htmlResponse) return { status: 'corrupt' };
    const html = await htmlResponse.clone().text();
    const queue = Array.from(assetsFromHtml(html, pageUrl));
    const visited = new Set<string>();
    while (queue.length) {
      const assetUrl = queue.shift()!;
      if (visited.has(assetUrl)) continue;
      visited.add(assetUrl);
      const response = await cache.match(assetUrl);
      if (!response) return { status: 'corrupt' };
      const type = response.headers.get('content-type') || '';
      const pathname = new URL(assetUrl).pathname;
      let dependencies = new Set<string>();
      if (type.includes('text/css') || pathname.endsWith('.css')) {
        dependencies = assetsFromCss(await response.clone().text(), assetUrl);
      } else if (type.includes('javascript') || /\.(?:mjs|js)$/i.test(pathname)) {
        dependencies = assetsFromJavaScript(await response.clone().text(), assetUrl);
      }
      for (const dependency of dependencies) {
        if (!visited.has(dependency)) queue.push(dependency);
      }
    }
    return { status: 'valid', metadata, html };
  } catch {
    return { status: 'error' };
  }
}

async function legacyTopicBundleIsComplete(slug: string): Promise<boolean> {
  const result = await legacyTopicBundleCheck(slug);
  return result.status === 'valid';
}

/** Render SVG snapshots for each Mermaid perspective before saving the unit. */
export async function generateDiagramSnapshots(topic: TopicItem, diagramSources: DiagramSources): Promise<Record<string, string>> {
  const snapshots: Record<string, string> = {};
  if (!topic || !topic.diagramCount || topic.diagramCount < 1 || typeof window === 'undefined') return snapshots;
  try {
    const mermaidModule = await import('mermaid');
    const mermaid: any = mermaidModule.default || mermaidModule;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: 'neutral',
      fontFamily: 'inherit, system-ui, -apple-system, sans-serif',
      fontSize: 13,
    });
    for (const perspective of DIAGRAM_PERSPECTIVES) {
      const code = diagramSources[perspective.id];
      if (!code) continue;
      try {
        const result = await mermaid.render(
          'snapshot-' + topic.id + '-' + perspective.id + '-' + Date.now(),
          code
        );
        snapshots[perspective.id] = result.svg;
      } catch (error) {
        console.warn('Snapshot render failed for perspective ' + perspective.id + ':', error);
      }
    }
    const missing = DIAGRAM_PERSPECTIVES.filter((perspective) => !snapshots[perspective.id]);
    if (missing.length) {
      throw new Error('تعذر تصيير جميع مخططات الموضوع: ' + missing.map((item) => item.label).join('، '));
    }
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('تعذر تصيير جميع مخططات')) throw error;
    console.warn('Could not generate diagram snapshots:', error);
  }
  return snapshots;
}

async function verifyActiveBundle(slug: string, expectedBundleId?: string): Promise<VerifiedBundle | null> {
  const active = await readActiveBundle(slug);
  return active && (!expectedBundleId || active.pointer.bundleId === expectedBundleId) ? active : null;
}

/** Save a complete, version-matched lesson, diagram, quiz, and app-asset bundle. */
export async function saveTopicOffline(
  topic: TopicItem,
  options: { learningContent: TopicLearningContent | null; diagramSources: DiagramSources | null; diagramSnapshots?: Record<string, string>; isUpdate?: boolean }
): Promise<{ success: boolean; error?: string; recovery?: OfflineSaveRecovery }> {
  if (typeof window === 'undefined') return { success: false, ...offlineSaveFailure(null) };
  if (!isOfflineStorageSupported()) {
    return { success: false, error: 'المتصفح لا يوفر دعم الحفظ بدون إنترنت (PWA/Service Worker)' };
  }
  const canonical = resolveCanonicalSlug(topic && topic.slug);
  if (!canonical) return { success: false, error: 'تعذر تحديد الموضوع المطلوب حفظه' };
  const learningContent = options.learningContent ?? undefined;
  if (learningContent && (learningContent.topicSlug !== canonical || !Number.isSafeInteger(learningContent.contentVersion) || learningContent.contentVersion < 1)) {
    return { success: false, ...offlineSaveFailure(new Error('تغير إصدار الدرس بعد فتحه.')) };
  }


  setTransientStatus(canonical, options.isUpdate ? 'updating' : 'saving');
  broadcastOfflineStorageChange(canonical, options.isUpdate ? 'updating' : 'saving');
  let bundleId = '';
  let worker: ServiceWorker | null = null;

  try {
    let diagramSnapshots = options.diagramSnapshots;
    if (!diagramSnapshots && topic.diagramCount > 0 && options.diagramSources) {
      diagramSnapshots = await generateDiagramSnapshots(topic, options.diagramSources);
    }
    if (topic.diagramCount > 0) {
      const missing = DIAGRAM_PERSPECTIVES.filter((perspective) => !diagramSnapshots?.[perspective.id]);
      if (missing.length) {
        throw new Error('تعذر تصيير جميع مخططات الموضوع. لا يمكن حفظ الموضوع بدونها.');
      }
    }

    const contentVersion = learningContent ? learningContent.contentVersion : 1;
    bundleId = makeBundleId(contentVersion);
    const payloadText = JSON.stringify({ topic, diagramSnapshots, diagramSources: options.diagramSources ?? undefined, learningContent });
    const savedAt = Date.now();
    const quiz = learningContent && learningContent.quiz ? {
      id: learningContent.quiz.id,
      version: learningContent.quiz.version,
      title: learningContent.quiz.title,
      questionCount: learningContent.quiz.questions.length,
      approvalState: learningContent.quiz.scoringPolicy.approval.state,
    } : null;
    const metadata: SavedTopicMetadata = {
      slug: canonical,
      id: topic.id,
      number: topic.number,
      title: topic.title,
      subtitle: topic.subtitle,
      summary: topic.summary,
      categoryName: topic.categoryName,
      stageTag: topic.stageTag,
      savedAt,
      version: String(contentVersion),
      contentVersion,
      bundleId,
      diagramCount: topic.diagramCount || 0,
      sizeBytes: new Blob([payloadText]).size,
      quiz,
      onlineOnlyVideoCount: learningContent ? learningContent.candidateVideos.length : 0,
    };
    const payload: OfflineTopicPayload = {
      metadata,
      topic,
      diagramSnapshots,
      diagramSources: options.diagramSources ?? undefined,
      learningContent,
      contentVersion,
      bundleId,
      savedAt,
    };

    const versionMarker = document.querySelector('[data-offline-content-version]');
    const loadedContentVersion = versionMarker && versionMarker.getAttribute('data-offline-content-version');
    if (learningContent && loadedContentVersion !== String(contentVersion)) {
      throw new Error('تغير إصدار الدرس بعد فتحه. أعد تحميل الصفحة ثم حاول الحفظ مرة أخرى.');
    }
    const optionsForTest = testOptionsFromLocalUrl();
    worker = await getActiveWorker(optionsForTest.testWorkerReadyTimeoutMs);
    if (!worker) throw new Error('تعذر تشغيل خدمة الحفظ بدون إنترنت');

    const request = {
      type: 'CACHE_TOPIC_UNIT',
      slug: canonical,
      bundleId,
      payload,
      contentVersion,
      loadedShellDocument: loadedShellDocument(),
      loadedAssets: [
        ...loadedPageAssets(),
        ...(optionsForTest.testLoadedAsset ? [optionsForTest.testLoadedAsset] : []),
      ],
      ...optionsForTest,
    };
    try {
      const response = await postWorkerMessage<{
        type: string;
        success?: boolean;
        error?: string;
        errorName?: string;
      }>(worker, request, optionsForTest.testTimeoutMs || SERVICE_WORKER_TIMEOUT_MS);
      if (!response.success) throw new Error(response.error || 'تعذر تنزيل ملفات الموضوع للعمل بدون إنترنت');
    } catch (error) {
      if (error instanceof Error && error.message.includes('timed out')) {
        // The write acknowledgment can lag behind its single pointer commit.
        if (await verifyActiveBundle(canonical, bundleId)) {
          clearTransientStatus(canonical);
          broadcastOfflineStorageChange(canonical, 'saved');
          return { success: true };
        }
        try {
          await postWorkerMessage(worker, {
            type: 'CANCEL_TOPIC_UNIT',
            slug: canonical,
            bundleId,
          }, 5000);
        } catch {
          // The worker checks this token before publishing the bundle pointer.
        }
        if (await verifyActiveBundle(canonical, bundleId)) {
          clearTransientStatus(canonical);
          broadcastOfflineStorageChange(canonical, 'saved');
          return { success: true };
        }
      }
      throw error;
    }

    if (!(await verifyActiveBundle(canonical, bundleId))) {
      throw new Error('تعذر التحقق من اكتمال الحزمة المحفوظة');
    }
    clearTransientStatus(canonical);
    broadcastOfflineStorageChange(canonical, 'saved');
    return { success: true };
  } catch (error) {
    clearTransientStatus(canonical);
    // The active bundle remains unchanged after failure. Subscribers consume
    // this operation state directly instead of asynchronously rereading the
    // old bundle and replacing the retry state with "saved".
    broadcastOfflineStorageChange(canonical, 'failed');
    console.error('Failed saving topic offline [' + canonical + ']:', error);
    return { success: false, ...offlineSaveFailure(error) };
  }
}

/** Remove downloaded material without touching local learner records. */
export async function removeTopicOffline(slugOrId: string): Promise<{ success: boolean }> {
  if (typeof window === 'undefined' || !('caches' in window)) return { success: false };
  const slug = resolveCanonicalSlug(slugOrId);
  if (!slug) return { success: false };
  try {
    const worker = await getActiveWorker();
    if (worker) {
      try {
        await postWorkerMessage(worker, { type: 'PURGE_TOPIC_CACHE', slug });
      } catch {
        // Complete cleanup through Cache Storage if the worker stopped.
      }
    }
    const index = await window.caches.open(OFFLINE_CACHE_NAMES.TOPICS);
    await index.delete(topicIndexUrl(slug));
    const names = await window.caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(OFFLINE_CACHE_NAMES.TOPIC_BUNDLE_PREFIX + slug + '-'))
      .map((name) => window.caches.delete(name)));
    const legacy = await window.caches.open(OFFLINE_CACHE_NAMES.LEGACY_TOPICS);
    await legacy.delete(new URL('/learn/' + slug, window.location.origin).href);
    await legacy.delete(new URL('/learn/' + slug + '/', window.location.origin).href);
    try {
      window.localStorage.removeItem(OFFLINE_STORAGE_KEYS.TOPIC_PREFIX + slug);
      const oldManifest = readOfflineManifest();
      delete oldManifest[slug];
      window.localStorage.setItem(OFFLINE_STORAGE_KEYS.MANIFEST, JSON.stringify(oldManifest));
    } catch {
      // New bundles do not rely on localStorage; learner records remain separate.
    }
    clearTransientStatus(slug);
    broadcastOfflineStorageChange(slug, 'unsaved');
    return { success: true };
  } catch (error) {
    console.error('Failed removing topic offline [' + slug + ']:', error);
    return { success: false };
  }
}

export interface SavedTopicsReadResult {
  status: 'ready' | 'partial' | 'unavailable';
  topics: SavedTopicMetadata[];
  unverifiedSlugs: string[];
  trainingFiles?: Record<string, SavedTrainingFile[]>;
  readerAnchors?: Record<string, string[]>;
  readerExamples?: Record<string, SavedReaderExample[]>;
}

/** Report when the local index could not be read or not every entry could be checked. */
export async function readSavedTopicsOffline({ repairCopies = true, includeTrainingFiles = false }: { repairCopies?: boolean; includeTrainingFiles?: boolean } = {}): Promise<SavedTopicsReadResult> {
  const unavailable: SavedTopicsReadResult = { status: 'unavailable', topics: [], unverifiedSlugs: [] };
  if (typeof window === 'undefined' || !('caches' in window)) return unavailable;
  const saved = new Map<string, SavedTopicMetadata>();
  const trainingFiles: Record<string, SavedTrainingFile[]> = Object.create(null);
  const readerAnchors: Record<string, string[]> = Object.create(null);
  const readerExamples: Record<string, SavedReaderExample[]> = Object.create(null);
  const unverified = new Set<string>();
  let incomplete = false;
  function recordTrainingFiles(slug: string, html: string | undefined) {
    if (!includeTrainingFiles) return;
    try {
      if (html === undefined) incomplete = true;
      else {
        const metadata = savedReaderMetadataFromHtml(html, slug);
        trainingFiles[slug] = metadata.trainingFiles;
        readerAnchors[slug] = metadata.anchors;
        readerExamples[slug] = metadata.examples;
      }
    }
    catch { incomplete = true; }
  }
  try {
    const index = await window.caches.open(OFFLINE_CACHE_NAMES.TOPICS);
    const oldManifest = readOfflineManifest();
    for (const request of await index.keys()) {
      let pointer: OfflineBundlePointer | null = null;
      try {
        const response = await index.match(request);
        pointer = response ? await response.json() as OfflineBundlePointer : null;
      } catch {
        incomplete = true;
        continue;
      }
      if (!pointer || !pointer.slug) continue;
      const result = await verifyBundleSafe(pointer.cacheName, pointer.slug, pointer.bundleId);
      if (result.status === 'valid') {
        saved.set(pointer.slug, result.bundle.payload.metadata);
        recordTrainingFiles(pointer.slug, result.bundle.html);
      } else if (result.status === 'missing' || result.status === 'corrupt') {
        // A background reread from another tab must not repair shared copies.
        if (repairCopies) {
          try {
            await index.delete(request);
          } catch {
            // ignore
          }
        }
      } else {
        // Transient error reading cache: retain pointer and keep metadata visible, but unverified.
        incomplete = true;
        unverified.add(pointer.slug);
        const metadata = pointer.metadata || oldManifest[pointer.slug];
        if (metadata) {
          saved.set(pointer.slug, metadata);
        }
      }
    }

    let manifestChanged = false;
    for (const [slug, metadata] of Object.entries(oldManifest)) {
      if (!saved.has(slug)) {
        const legacy = await legacyTopicBundleCheck(slug);
        if (legacy.status === 'valid') {
          saved.set(slug, metadata);
          recordTrainingFiles(slug, legacy.html);
        } else if (repairCopies && (legacy.status === 'missing' || legacy.status === 'corrupt')) {
          delete oldManifest[slug];
          manifestChanged = true;
          try {
            window.localStorage.removeItem(OFFLINE_STORAGE_KEYS.TOPIC_PREFIX + slug);
          } catch {
            // Ignore storage removal errors
          }
        }
        // If legacy.status === 'error', do NOT delete from oldManifest.
        if (legacy.status === 'error') incomplete = true;
      }
    }
    if (manifestChanged) {
      try {
        window.localStorage.setItem(OFFLINE_STORAGE_KEYS.MANIFEST, JSON.stringify(oldManifest));
      } catch {
        // Ignore storage update errors
      }
    }
  } catch {
    return unavailable;
  }
  return {
    status: incomplete ? 'partial' : 'ready',
    topics: Array.from(saved.values()).sort((a, b) => b.savedAt - a.savedAt),
    unverifiedSlugs: Array.from(unverified),
    ...(includeTrainingFiles ? { trainingFiles, readerAnchors, readerExamples } : {}),
  };
}

/** Recheck the active exact bundle before requesting an explicit file download.
 * This is a read-only operation; a missing/corrupt copy never repairs the index. */
export async function readSavedTrainingDownload(item: Pick<SavedTopicMetadata, 'slug' | 'bundleId' | 'contentVersion'>, file: SavedTrainingFile): Promise<string | null> {
  if (!item.bundleId) return null;
  const result = await readActiveBundleSafe(item.slug, false);
  if (result.status !== 'valid' || result.bundle.pointer.bundleId !== item.bundleId
    || result.bundle.payload.contentVersion !== item.contentVersion) return null;
  try {
    const dataUrl = savedTrainingFileDownloadFromHtml(result.bundle.html, item.slug, file);
    if (!dataUrl) return null;
    // Verification can take time. Re-read the pointer, without repairing or
    // changing it, so a switch/removal during the check won't use stale bytes.
    if (typeof window.caches.has === 'function' && !(await window.caches.has(OFFLINE_CACHE_NAMES.TOPICS))) return null;
    const index = await window.caches.open(OFFLINE_CACHE_NAMES.TOPICS);
    const response = await index.match(topicIndexUrl(item.slug));
    const current = response ? await response.json() as OfflineBundlePointer : null;
    if (!current || current.slug !== item.slug || current.bundleId !== item.bundleId
      || current.cacheName !== result.bundle.pointer.cacheName) return null;
    return dataUrl;
  } catch { return null; }
}

/** Compatibility list for callers that only need topic metadata. */
export async function listSavedTopicsOffline(): Promise<SavedTopicMetadata[]> {
  return (await readSavedTopicsOffline()).topics;
}

/** A topic is saved only when its active pointer and entire referenced bundle validate. */
export async function getTopicOfflineStatus(slugOrId: string, { repairCopies = true }: { repairCopies?: boolean } = {}): Promise<TopicOfflineStatus> {
  if (typeof window === 'undefined') return 'unsaved';
  if (!isOfflineStorageSupported()) return 'unsupported';
  const slug = resolveCanonicalSlug(slugOrId);
  if (!slug) return 'unsaved';
  const transient = safelyGetTransientStatus(slug);
  if (transient === 'saving' || transient === 'updating') return transient;

  const activeResult = await readActiveBundleSafe(slug, repairCopies);
  if (activeResult.status === 'valid') return 'saved';
  if (activeResult.status === 'error') {
    // Transient or blocked storage error: do not destroy data, report honestly
    return 'unverified';
  }

  const legacyResult = await legacyTopicBundleCheck(slug);
  if (legacyResult.status === 'valid') return 'saved';
  if (legacyResult.status === 'error') {
    // Transient error reading legacy cache: do not destroy localStorage mirror
    return 'unverified';
  }

  if (!repairCopies) return 'unsaved';

  // If legacy localStorage has an orphaned entry without actual cached bundle, clean it up honestly
  try {
    const manifest = readOfflineManifest();
    if (manifest[slug]) {
      delete manifest[slug];
      window.localStorage.setItem(OFFLINE_STORAGE_KEYS.MANIFEST, JSON.stringify(manifest));
      window.localStorage.removeItem(OFFLINE_STORAGE_KEYS.TOPIC_PREFIX + slug);
    }
  } catch {
    // Non-blocking cleanup
  }
  return 'unsaved';
}

/**
 * Find the most recent verified complete historical bundle for this topic, excluding the active bundle.
 */
export async function getTopicRollbackCandidate(slugOrId: string, { repairCopies = true }: { repairCopies?: boolean } = {}): Promise<SavedTopicMetadata | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  const slug = resolveCanonicalSlug(slugOrId);
  if (!slug) return null;

  try {
    const activeResult = await readActiveBundleSafe(slug, repairCopies);
    if (activeResult.status !== 'valid') return null;
    const active = activeResult.bundle;

    const allCacheNames = await window.caches.keys();
    const prefix = OFFLINE_CACHE_NAMES.TOPIC_BUNDLE_PREFIX + slug + '-';
    const candidates: Array<{ metadata: SavedTopicMetadata; savedAt: number }> = [];

    for (const name of allCacheNames) {
      if (!name.startsWith(prefix)) continue;
      const bundleId = name.slice(prefix.length);
      if (bundleId === active.pointer.bundleId) continue;

      const verified = await readHistoricalBundle(slug, bundleId);
      if (verified && verified.payload && verified.payload.metadata) {
        candidates.push({
          metadata: verified.payload.metadata,
          savedAt: verified.payload.savedAt || verified.payload.metadata.savedAt || 0,
        });
      }
    }

    if (candidates.length === 0) return null;
    candidates.sort((a, b) => b.savedAt - a.savedAt);
    return candidates[0].metadata;
  } catch {
    return null;
  }
}

/** Roll back an active topic pointer to a previously verified historical bundle. */
export async function rollbackTopicOffline(
  slugOrId: string,
  targetBundleId?: string
): Promise<{ success: boolean; error?: string; reason?: 'target-unavailable' }> {
  if (typeof window === 'undefined' || !isOfflineStorageSupported()) {
    return { success: false, error: 'المتصفح لا يوفر دعم التخزين بدون إنترنت' };
  }
  const slug = resolveCanonicalSlug(slugOrId);
  if (!slug) return { success: false, error: 'تعذر تحديد الموضوع المطلوب استعادته' };

  try {
    let resolvedBundleId = targetBundleId;
    if (!resolvedBundleId) {
      const candidate = await getTopicRollbackCandidate(slug);
      if (!candidate || !candidate.bundleId) {
        return { success: false, reason: 'target-unavailable', error: 'لا توجد نسخة سابقة مكتملة ومؤكدة لهذا الموضوع' };
      }
      resolvedBundleId = candidate.bundleId;
    }

    const historical = await readHistoricalBundle(slug, resolvedBundleId);
    if (!historical) {
      return { success: false, reason: 'target-unavailable', error: 'النسخة السابقة المطلوبة غير مكتملة أو غير متوفرة' };
    }

    const worker = await getActiveWorker();
    if (worker) {
      try {
        await postWorkerMessage(worker, {
          type: 'ROLLBACK_TOPIC_UNIT',
          slug,
          bundleId: resolvedBundleId,
        });
      } catch {
        // Fall back to direct Cache Storage pointer update below
      }
    }

    const index = await window.caches.open(OFFLINE_CACHE_NAMES.TOPICS);
    const pointerUrl = topicIndexUrl(slug);
    const cacheName = OFFLINE_CACHE_NAMES.TOPIC_BUNDLE_PREFIX + slug + '-' + resolvedBundleId;
    const pointer = {
      slug,
      bundleId: resolvedBundleId,
      cacheName,
      savedAt: historical.payload.savedAt || Date.now(),
      metadata: historical.payload.metadata,
    };
    const response = new Response(JSON.stringify(pointer), {
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
    await index.put(pointerUrl, response);
    clearTransientStatus(slug);
    broadcastOfflineStorageChange(slug, 'saved');
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'تعذرت استعادة النسخة السابقة'
    };
  }
}

export async function clearAllOfflineSavedTopics(): Promise<{ success: boolean; clearedCount: number }> {
  if (typeof window === 'undefined' || !('caches' in window)) return { success: false, clearedCount: 0 };
  try {
    const topics = await listSavedTopicsOffline();
    const worker = await getActiveWorker();
    if (worker) {
      try {
        await postWorkerMessage(worker, { type: 'PURGE_ALL_TOPICS' });
      } catch {
        // Cache Storage cleanup below handles a stopped worker.
      }
    }
    const names = await window.caches.keys();
    await Promise.all(names
      .filter((name) => name === OFFLINE_CACHE_NAMES.TOPICS ||
        name === OFFLINE_CACHE_NAMES.LEGACY_TOPICS ||
        name.startsWith(OFFLINE_CACHE_NAMES.TOPIC_BUNDLE_PREFIX) ||
        name.startsWith('ai-agents-topic-stage-v2-'))
      .map((name) => window.caches.delete(name)));
    try {
      window.localStorage.removeItem(OFFLINE_STORAGE_KEYS.MANIFEST);
      for (const topic of topics) window.localStorage.removeItem(OFFLINE_STORAGE_KEYS.TOPIC_PREFIX + topic.slug);
    } catch {
      // Learner records use separate keys and are never cleared here.
    }
    for (const topic of topics) {
      clearTransientStatus(topic.slug);
      broadcastOfflineStorageChange(topic.slug, 'unsaved');
    }
    return { success: true, clearedCount: topics.length };
  } catch (error) {
    console.error('Failed clearing offline topics:', error);
    return { success: false, clearedCount: 0 };
  }
}
