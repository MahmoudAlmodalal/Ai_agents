import { expect, type Page, type Request } from '@playwright/test';

// Test-only observation. Do not register, reload, retry or fake readiness.
export function observeWorkerReadiness(page: Page, origin: string) {
  const context = page.context();
  const start = Date.now();
  const events: Array<{ ms: number; event: string }> = [];
  const pending = new Map<Request, { path: string; ms: number; worker: boolean }>();
  const record = (event: string) => {
    events.push({ ms: Date.now() - start, event: event.slice(0, 400) });
    if (events.length > 40) events.shift();
  };
  const localPath = (url: string) => {
    try {
      const parsed = new URL(url);
      return parsed.origin === origin ? parsed.pathname : null;
    } catch {
      return null;
    }
  };

  context.on('serviceworker', worker => {
    record('worker started: ' + (localPath(worker.url()) ?? 'other origin'));
    worker.on('console', message => {
      if (message.type() === 'error' || message.type() === 'warning') {
        record('worker console: ' + message.text());
      }
    });
    worker.on('close', () => record('worker closed'));
  });
  page.on('console', message => {
    if (message.type() === 'error' || message.type() === 'warning') {
      record('page console: ' + message.text());
    }
  });
  page.on('pageerror', error => record('page error: ' + error.message));
  context.on('request', request => {
    const path = localPath(request.url());
    if (path !== null) pending.set(request, {
      path, ms: Date.now() - start, worker: Boolean(request.serviceWorker()),
    });
  });
  context.on('requestfinished', request => pending.delete(request));
  context.on('requestfailed', request => {
    const path = localPath(request.url());
    if (path !== null) record('request failed: ' + path + ' ' + request.failure()?.errorText);
    pending.delete(request);
  });
  context.on('response', response => {
    const path = localPath(response.url());
    if (path !== null && response.status() >= 400) record('response: ' + response.status() + ' ' + path);
  });

  return {
    async wait(timeout = 20000) {
      try {
        await expect.poll(
          () => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)),
          { timeout },
        ).toBe(true);
      } catch (error) {
        // Keep investigation bounded, including when the page is unresponsive.
        let timer: ReturnType<typeof setTimeout> | undefined;
        const snapshot = await Promise.race([
          page.evaluate(async () => {
            const registration = await navigator.serviceWorker?.getRegistration('/');
            return {
              controlled: Boolean(navigator.serviceWorker?.controller),
              installing: registration?.installing?.state ?? null,
              waiting: registration?.waiting?.state ?? null,
              active: registration?.active?.state ?? null,
              cacheNames: await caches.keys(),
            };
          }).catch(error => ({ inspectionError: String(error) })),
          new Promise<{ inspectionError: string }>(resolve => {
            timer = setTimeout(() => resolve({ inspectionError: 'snapshot timed out' }), 2000);
          }),
        ]).finally(() => { if (timer !== undefined) clearTimeout(timer); });
        const diagnostics = {
          timeout, elapsedMs: Date.now() - start, snapshot,
          events, pending: Array.from(pending.values()).slice(-40),
        };
        throw new Error(String(error) + '\nWorker readiness diagnostics: ' + JSON.stringify(diagnostics));
      }
      if (process.env.AI_WORKER_READINESS_TRACE === '1') {
        console.log('[worker readiness]', JSON.stringify({
          elapsedMs: Date.now() - start, events,
        }));
      }
    },
  };
}
