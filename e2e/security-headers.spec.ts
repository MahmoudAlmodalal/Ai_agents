import { test, expect } from '@playwright/test';

test.describe('security headers', () => {
  test('pages ship baseline hardening headers', async ({ page }) => {
    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response).not.toBeNull();
    const headers = response!.headers();
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(headers['permissions-policy']).toContain('camera=()');
    expect(headers['permissions-policy']).toContain('microphone=()');
    expect(headers['permissions-policy']).toContain('geolocation=()');
    expect(headers['x-frame-options']).toBe('DENY');
    expect(headers['strict-transport-security']).toContain('max-age=');
  });

  test('static assets ship the same headers', async ({ page }) => {
    const response = await page.goto('/manifest.webmanifest', { waitUntil: 'domcontentloaded' });
    expect(response).not.toBeNull();
    expect(response!.headers()['x-content-type-options']).toBe('nosniff');
  });
});
