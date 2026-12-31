import { expect, test } from '@playwright/test';
import { observeWorkerReadiness } from './support/worker-readiness';

test('worker readiness diagnostics preserve failure without registering or retrying the worker', async ({ page, baseURL }) => {
  const observed = observeWorkerReadiness(page, new URL(baseURL!).origin);
  // Deliberately refuse registration in this fresh synthetic browser only.
  await page.addInitScript(() => {
    Object.defineProperty(ServiceWorkerContainer.prototype, 'register', {
      configurable: true,
      value() { return Promise.reject(new Error('synthetic registration refused')); },
    });
  });
  const refused = page.waitForEvent('console', { predicate: message => message.text().includes('synthetic registration refused'), timeout: 20000 });
  await page.goto('/learn/ai-coding-agent#agent-test-contract-proof');
  await refused;
  let detail = '';
  try {
    await observed.wait(3000);
  } catch (error) {
    detail = String(error);
  }
  expect(detail).toContain('Worker readiness diagnostics:');
  expect(detail).toContain('synthetic registration refused');
  const diagnostics = JSON.parse(detail.split('Worker readiness diagnostics: ')[1]);
  expect(diagnostics.timeout).toBe(3000);
  expect(diagnostics.snapshot).toMatchObject({ controlled: false, installing: null, waiting: null, active: null });
  expect(diagnostics.events.some((item: { event: string }) => item.event.includes('worker started:'))).toBe(false);
  expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(false);
});
