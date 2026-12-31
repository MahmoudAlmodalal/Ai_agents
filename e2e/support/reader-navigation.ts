import { expect, type Frame, type Page, type Request, type Response } from '@playwright/test';

type NetworkKind = 'request' | 'response' | 'finished' | 'failed';
type NetworkEvent = {
  ms: number; event: NetworkKind; id: number; path: string;
  rsc: boolean; document: boolean; startedObserved: boolean;
  status?: number; fromServiceWorker?: boolean;
};
type NavigationEvent = { ms: number; event: 'navigation'; targetPath: boolean; exactDestination: boolean };
export type ReaderNavigationEvidence = {
  targetPath: string; elapsedMs: number; activationFinishedMs: number | null;
  exactDestination: boolean; droppedEvents: number;
  events: (NetworkEvent | NavigationEvent)[];
};

const LIMIT = 80;

// Observe the same assertion and activation, without prefetch, reload, retry,
// longer deadlines, or an error-suppressing fallback. Event times reflect
// delivery to the test runner, not precise browser paint or causal attribution.
export async function expectReaderNavigation(
  page: Page,
  target: string,
  activate: () => Promise<void>,
  report: (evidence: ReaderNavigationEvidence) => void = evidence =>
    console.warn('[reader navigation]', JSON.stringify(evidence)),
) {
  const origin = new URL(page.url()).origin;
  const destination = new URL(target, origin);
  if (destination.origin !== origin) throw new Error('Reader navigation diagnostic requires a same-origin destination');
  const start = performance.now();
  const elapsed = () => Math.round(performance.now() - start);
  const events: ReaderNavigationEvidence['events'] = [];
  let droppedEvents = 0, sequence = 0;
  const requests = new WeakMap<Request, { id: number; startedObserved: boolean }>();
  let activationFinishedMs: number | null = null;
  const record = (event: ReaderNavigationEvidence['events'][number]) => {
    if (events.length >= LIMIT) { events.shift(); droppedEvents++; }
    events.push(event);
  };
  const local = (request: Request) => {
    const url = new URL(request.url());
    return url.origin === origin && (url.pathname === destination.pathname ||
      url.pathname.startsWith('/_next/static/')) ? url : null;
  };
  const network = (event: NetworkKind, request: Request, response?: Response) => {
    const url = local(request);
    if (!url) return;
    let info = requests.get(request);
    if (!info) {
      info = { id: ++sequence, startedObserved: event === 'request' };
      requests.set(request, info);
    }
    // Do not emit query strings, fragments, headers, response bodies, error
    // text, page content, browser state or cross-origin requests.
    record({
      ms: elapsed(), event, ...info, path: url.pathname,
      rsc: request.headers().rsc === '1' || url.searchParams.has('_rsc'),
      document: request.isNavigationRequest(),
      ...(response ? { status: response.status(), fromServiceWorker: response.fromServiceWorker() } : {}),
    });
  };
  const onRequest = (request: Request) => network('request', request);
  const onResponse = (response: Response) => network('response', response.request(), response);
  const onFinished = (request: Request) => network('finished', request);
  const onFailed = (request: Request) => network('failed', request);
  const onNavigation = (frame: Frame) => {
    if (frame !== page.mainFrame()) return;
    const url = new URL(frame.url());
    record({ ms: elapsed(), event: 'navigation',
      targetPath: url.origin === origin && url.pathname === destination.pathname,
      exactDestination: url.href === destination.href });
  };
  const snapshot = (): ReaderNavigationEvidence => ({
    targetPath: destination.pathname, elapsedMs: elapsed(), activationFinishedMs,
    exactDestination: page.url() === destination.href, droppedEvents, events: [...events],
  });
  page.on('request', onRequest);
  page.on('response', onResponse);
  page.on('requestfinished', onFinished);
  page.on('requestfailed', onFailed);
  page.on('framenavigated', onNavigation);
  try {
    await activate();
    activationFinishedMs = elapsed();
    await expect(page).toHaveURL(target);
  } catch (error) {
    // Reporting must never turn an assertion failure into a success or
    // replace the original Playwright assertion / activation error.
    try { report(snapshot()); } catch { /* preserve original error */ }
    throw error;
  } finally {
    page.off('request', onRequest);
    page.off('response', onResponse);
    page.off('requestfinished', onFinished);
    page.off('requestfailed', onFailed);
    page.off('framenavigated', onNavigation);
  }
  if (process.env.AI_READER_NAVIGATION_TRACE === '1') {
    try { report(snapshot()); } catch { /* observation only */ }
  }
}
