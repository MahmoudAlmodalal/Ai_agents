import { rubricPrintSheet } from '../src/lib/rubricPrintSheet';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';
import { getTopicBySlug } from '../src/lib/topicRegistry';
import { QUANTITY_LAB_EVIDENCE as evidence, QUANTITY_LAB_PREVIOUS_REFERENCE as previous, QUANTITY_RUBRIC_BRIDGE as bridge, QUANTITY_LAB_MODE_REFERENCE as modes } from '../src/data/quantityLabEvidence';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { NEXT_LAYOUT_SOURCE_PACK, NEXT_LAYOUT_SOURCE_README, REACT_ROW_SOURCE_PACK } from '../src/data/buildLabSourcePacks';
import { AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT, AGENT_TASK_REVIEW_ID } from '../src/data/agentTaskReview';
import { readFile } from 'node:fs/promises';
import { test, expect, type BrowserContext, type Page, type Locator } from '@playwright/test';
import { LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME } from '../src/data/localLabs';

const TOPIC = '/learn/user-flow-modeling';
const TOPIC_SLUG = 'user-flow-modeling';
const TEST_ORIGIN = new URL(process.env.E2E_BASE_URL ?? `http://127.0.0.1:${process.env.E2E_PORT ?? '3000'}`).origin;
type WorkerDiagnostics = {
  console: string[];
  pageErrors: string[];
  failures: string[];
  badResponses: string[];
  serviceWorkerResponses: Array<{ status: number; url: string }>;
};
const workerDiagnostics = new WeakMap<BrowserContext, WorkerDiagnostics>();
const observedPages = new WeakMap<BrowserContext, WeakSet<Page>>();

function observeWorker(context: BrowserContext, page?: Page): WorkerDiagnostics {
  const existing = workerDiagnostics.get(context);
  const diagnostics = existing ?? { console: [], pageErrors: [], failures: [], badResponses: [], serviceWorkerResponses: [] };
  if (!existing) {
    workerDiagnostics.set(context, diagnostics);
    context.on('serviceworker', (worker) => {
      diagnostics.console.push(`worker started: ${worker.url()}`);
      worker.on('console', (message) => diagnostics.console.push(message.text()));
      worker.on('close', () => diagnostics.console.push(`worker closed: ${worker.url()}`));
    });
    context.on('requestfailed', (request) => {
      if (request.url().startsWith(`${TEST_ORIGIN}/`)) {
        diagnostics.failures.push(`${request.url()} ${request.failure()?.errorText ?? ''}`);
      }
    });
    context.on('response', (response) => {
      if (response.fromServiceWorker()) {
        diagnostics.serviceWorkerResponses.push({ status: response.status(), url: response.url() });
      }
      if (response.url().startsWith(`${TEST_ORIGIN}/`) && response.status() >= 400) {
        diagnostics.badResponses.push(`${response.status()} ${response.url()}`);
      }
    });
  }
  if (page) {
    let pages = observedPages.get(context);
    if (!pages) {
      pages = new WeakSet<Page>();
      observedPages.set(context, pages);
    }
    if (!pages.has(page)) {
      pages.add(page);
      page.on('pageerror', (error) => diagnostics.pageErrors.push(error.message));
      page.on('console', (message) => {
        if (message.type() === 'error') diagnostics.console.push(`page console: ${message.text()}`);
      });
    }
  }
  return diagnostics;
}

async function openTopic(page: Page, search = '') {
  observeWorker(page.context(), page);
  await page.goto(TOPIC + search);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
}

async function waitForController(page: Page) {
  const diagnostics = observeWorker(page.context(), page);
  try {
    await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), {
      timeout: 20000,
    }).toBe(true);
  } catch (error) {
    const registration = await page.evaluate(async () => {
      const reg = await navigator.serviceWorker?.getRegistration('/');
      return {
        controlled: Boolean(navigator.serviceWorker?.controller),
        active: reg?.active?.state ?? null,
        installing: reg?.installing?.state ?? null,
        waiting: reg?.waiting?.state ?? null,
        caches: await caches.keys(),
      };
    }).catch((inspectionError) => ({ inspectionError: String(inspectionError) }));
    throw new Error(`${String(error)}\nService worker diagnostics: ${JSON.stringify({ registration, ...diagnostics })}`);
  }
}

async function saveCurrentTopic(page: Page) {
  const saveButton = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const failed = page.getByRole('button', { name: 'فشل الحفظ - انقر لإعادة المحاولة', exact: true })
    .or(page.getByRole('button', { name: 'أعد تحميل الدرس', exact: true }));
  try {
    await expect(saveButton.or(saved).or(failed)).toBeVisible({ timeout: 20000 });
    if (await saveButton.isVisible()) await saveButton.click();
    await expect(saved.or(failed)).toBeVisible({ timeout: 90000 });
    if (await failed.isVisible()) {
      const alert = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
      throw new Error(`Offline save was refused: ${await alert.innerText()}`);
    }
  } catch (error) {
    const ui = await page.evaluate(() => ({
      buttons: Array.from(document.querySelectorAll('button')).map((button) => ({
        label: button.getAttribute('aria-label'), text: button.innerText,
      })).filter((button) => button.label || /حفظ|تحديث|فشل/.test(button.text)),
      alerts: Array.from(document.querySelectorAll('[role="alert"], [role="status"]')).map((node) => node.textContent),
    })).catch((inspectionError) => ({ inspectionError: String(inspectionError) }));
    throw new Error(`${String(error)}\nSave UI: ${JSON.stringify(ui)}\nWorker diagnostics: ${JSON.stringify(workerDiagnostics.get(page.context()))}`);
  }
}

async function activeBundle(page: Page, topicSlug = TOPIC_SLUG) {
  return page.evaluate(async (slug) => {
    const index = await caches.open('ai-agents-topic-index-v2');
    const pointerResponse = await index.match(new URL('/__ai_agents_offline_v2__/topics/' + encodeURIComponent(slug), location.origin).href);
    if (!pointerResponse) return null;
    const pointer = await pointerResponse.json();
    const bundleCache = await caches.open(pointer.cacheName);
    const manifestResponse = await bundleCache.match(new URL('/__ai_agents_offline_v2__/bundle/' + encodeURIComponent(pointer.bundleId) + '/manifest.json', location.origin).href);
    const manifest = manifestResponse ? await manifestResponse.json() : null;
    const missingAssets: string[] = [];
    for (const asset of manifest?.assets ?? []) {
      if (!(await bundleCache.match(asset))) missingAssets.push(asset);
    }
    const html = await bundleCache.match(new URL('/learn/' + slug, location.origin).href);
    const payloadResponse = await bundleCache.match(new URL('/__ai_agents_offline_v2__/bundle/' + encodeURIComponent(pointer.bundleId) + '/payload.json', location.origin).href);
    return {
      pointer,
      manifest,
      hasHtml: Boolean(html),
      payload: payloadResponse ? await payloadResponse.json() : null,
      missingAssets,
    };
  }, topicSlug);
}

// Fresh saves must match the authored revision, the online reader, and the
// bytes/metadata actually stored. Do not derive the expectation from the
// browser itself or hardcode the number from the day a test was written.
async function assertFreshSavedRevision(page: Page, slug: string) {
  const expected = getTopicLearningContent(slug)?.contentVersion;
  expect(Number.isSafeInteger(expected) && expected! > 0, slug + ': authored content revision').toBe(true);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expected));
  const active = await activeBundle(page, slug);
  expect(active?.manifest.complete, slug + ': complete saved manifest').toBe(true);
  expect(active?.hasHtml).toBe(true);
  expect(active?.missingAssets).toEqual([]);
  expect(active?.payload.metadata.slug).toBe(slug);
  expect(active?.payload.contentVersion).toBe(expected);
  expect(active?.payload.metadata.contentVersion).toBe(expected);
  expect(active?.payload.learningContent.contentVersion).toBe(expected);
  return expected!;
}

async function expectFailedSaveStatus(page: Page, timeout: number) {
  try {
    const retry = page.getByRole('button', { name: 'فشل الحفظ - انقر لإعادة المحاولة', exact: true });
    const reload = page.getByRole('button', { name: 'أعد تحميل الدرس', exact: true });
    await expect(retry.or(reload)).toBeVisible({ timeout });
  } catch (error) {
    const state = await page.evaluate(() => ({
      url: location.href,
      buttons: Array.from(document.querySelectorAll('button')).map((button) => ({
        label: button.getAttribute('aria-label'), text: button.innerText,
      })).filter((button) => button.label || /حفظ|تحديث|فشل/.test(button.text)),
      statuses: Array.from(document.querySelectorAll('[role="alert"], [role="status"]')).map((node) => node.textContent),
    })).catch((inspectionError) => ({ inspectionError: String(inspectionError) }));
    const bundle = await activeBundle(page).catch((inspectionError) => ({ inspectionError: String(inspectionError) }));
    throw new Error(`${String(error)}\nUpdate state: ${JSON.stringify({ state, bundle, diagnostics: workerDiagnostics.get(page.context()) })}`);
  }
}

async function verifyNativeTrainingDownload(page: Page, lab: Locator, filename: string) {
  const link = lab.getByRole('link', { name: 'تنزيل ملف المختبر: ' + filename, exact: true });
  await expect(link).toHaveAttribute('download', filename);
  const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
  expect(download.suggestedFilename()).toBe(filename);
  expect(await readFile(await download.path(), 'utf8')).toBe(await lab.locator('pre code').textContent());
  await expect(link).toBeFocused();
}

function inspectDownloadedSourcePack(path: string) {
  const result = spawnSync('python3', ['-c', 'import zipfile,json,sys; z=zipfile.ZipFile(sys.argv[1]); assert z.testzip() is None; print(json.dumps({n:z.read(n).decode("utf-8") for n in z.namelist()}))', path], { encoding: 'utf8' });
  expect(result.status, result.stderr).toBe(0);
  return new Map<string, string>(Object.entries(JSON.parse(result.stdout)));
}

async function disableHttpCache(context: BrowserContext, page: Page) {
  const session = await context.newCDPSession(page);
  await session.send('Network.enable');
  await session.send('Network.setCacheDisabled', { cacheDisabled: true });
  return session;
}

test.describe('production offline bundles', () => {
  test.describe.configure({ timeout: 120_000 });

  test.afterEach(async ({ context }, testInfo) => {
    if (testInfo.status === testInfo.expectedStatus) return;
    const diagnostics = workerDiagnostics.get(context);
    if (!diagnostics) return;
    await testInfo.attach('offline-worker-and-network-diagnostics', {
      body: Buffer.from(JSON.stringify(diagnostics, null, 2)),
      contentType: 'application/json',
    });
    console.error(`[offline-worker-diagnostics] ${testInfo.title}: ${JSON.stringify(diagnostics)}`);
  });

  test('keeps online lesson and quiz readable when Service Worker storage is unavailable', async ({ page }) => {
    await page.addInitScript(() => {
      const originalNavigator = window.navigator;
      const navigatorWithoutServiceWorker = new Proxy(originalNavigator, {
        has(target, property) {
          return property === 'serviceWorker' ? false : Reflect.has(target, property);
        },
        get(target, property) {
          return property === 'serviceWorker' ? undefined : Reflect.get(target, property, target);
        },
      });
      Object.defineProperty(window, 'navigator', {
        configurable: true,
        get: () => navigatorWithoutServiceWorker,
      });
      if ('serviceWorker' in navigator) throw new Error('Service Worker capability was not hidden for the unsupported-browser case');
    });
    await openTopic(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('.learning-activities').getByRole('heading', { name: 'فحص ذاتي للمفاهيم' })).toBeVisible();
    await expect(page.getByText('الحفظ غير متاح في هذا المتصفح')).toBeVisible();
    await expect(page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toHaveCount(0);
    await page.goto('/saved');
    await expect(page.getByRole('heading', { name: 'الحفظ غير متاح في هذا المتصفح' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toHaveCount(0);
  });

  test('reopens the updated Services lesson and its concurrency caveat offline', async ({ page, context }) => {
    const slug = 'services-selectors';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    const saved = await activeBundle(page, slug);
    expect(saved?.manifest.complete).toBe(true);
    expect(saved?.hasHtml).toBe(true);
    expect(saved?.missingAssets).toEqual([]);

    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    const response = await fresh.goto(route);
    expect(response?.fromServiceWorker()).toBe(true);
    await expect(fresh.getByRole('region', { name: 'الشرح الكامل' })).toContainText('قفل المعدة وحدها لا يحميه');
    await expect(fresh.getByRole('region', { name: 'الشرح الكامل' })).toContainText('ارفض الإنتاج وأي هدف غير معلوم');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const localLab = fresh.locator('#services-transaction-rollback-lab').locator('..');
    const log = localLab.getByRole('link', { name: 'نزّل سجل المختبر قبل التشغيل', exact: true });
    const afterLog = localLab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true });
    await expect(log).toHaveAttribute('href', (await afterLog.getAttribute('href'))!);
    await expect(localLab.getByRole('complementary', { name: 'جهّز سجل التدريب قبل التشغيل' })).toContainText('شو تقيس:');
    await expect(localLab.getByRole('link', { name: 'ارجع لنفس المختبر في الفهرس عند الاتصال' })).toHaveAttribute('href', '/learn#learn-lab-services-selectors');
    const [file] = await Promise.all([fresh.waitForEvent('download'), log.press('Enter')]);
    expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
    expect(await readFile((await file.path())!, 'utf8')).toBe(LOCAL_LAB_LOG);
    await expect(fresh).toHaveURL(route);
    const callback = fresh.locator('#services-on-commit-proof').locator('..');
    await callback.locator('summary').press('Enter');
    await expect(callback.locator('details')).toContainText('لا تعاود تنفيذ عملية الحفظ');
    await expect(callback.locator('pre code')).toContainText('callback failure: committed row remains');
  });

  test('a saved Docker lesson teaches the volume restart decision without a network', async ({ page, context }) => {
    const slug = 'docker-container-workflow';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    const saved = await activeBundle(page, slug);
    expect(saved?.manifest.complete).toBe(true);
    expect(saved?.missingAssets).toEqual([]);

    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    const response = await fresh.goto(`${route}#docker-volume-restart`);
    expect(response?.fromServiceWorker()).toBe(true);
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const example = fresh.locator('#docker-volume-restart');
    await example.getByText('راجع قرار إعادة التشغيل', { exact: true }).press('Enter');
    await expect(example.getByText('لا، حذف وحدة التخزين يمسح البيانات الموجودة فيها.', { exact: true })).toBeVisible();
    await expect(example).toContainText('مع الإبقاء على نفس وحدة التخزين');
    const compose = fresh.locator('#docker-compose-config-proof').locator('..');
    await compose.locator('summary').press('Enter');
    await expect(compose.locator('details')).toContainText('المضيف 8181 بدل 8081');
    await expect(compose.locator('pre code')).toContainText('LAB_PORT:?set LAB_PORT');

    const fileLink = compose.getByRole('link', { name: 'تنزيل ملف المختبر: compose_config_lab.py', exact: true });
    const [composeDownload] = await Promise.all([fresh.waitForEvent('download'), fileLink.press('Enter')]);
    expect(composeDownload.suggestedFilename()).toBe('compose_config_lab.py');
    expect(await readFile(await composeDownload.path(), 'utf8')).toBe(await compose.locator('pre code').textContent());
  });

  test('hydrating a saved Docker deep link does not reclaim focus from its native disclosure', async ({ page, context }) => {
    const slug = 'docker-container-workflow';
    const route = '/learn/' + slug;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    // Force the learner's native disclosure focus into the timing window:
    // the authored reader mounts, but its deferred hash alignment has not
    // yet run. This models a keyboard user during slow hydration.
    await fresh.addInitScript(() => {
      const moveFocus = () => {
        const content=document.querySelector('.topic-authored-html[data-code-copy-ready]');
        const summary=content?.querySelector<HTMLElement>('#docker-volume-restart details > summary');
        if(!summary)return;
        summary.focus({preventScroll:true});
        document.documentElement.dataset.dockerDisclosureFocused='true';
        observer.disconnect();
      };
      const observer=new MutationObserver(moveFocus);
      observer.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['data-code-copy-ready']});
      moveFocus();
    });
    expect((await fresh.goto(route+'#docker-volume-restart'))?.fromServiceWorker()).toBe(true);
    await expect(fresh.locator('html')).toHaveAttribute('data-docker-disclosure-focused','true');
    // Wait for all deferred reader fragment alignment frames to run.
    await fresh.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())))));
    const example=fresh.locator('#docker-volume-restart');
    const summary=example.locator('details > summary');
    const answer=example.getByText('لا، حذف وحدة التخزين يمسح البيانات الموجودة فيها.',{exact:true});
    await expect(summary).toBeFocused();
    await expect(answer).toBeHidden();
    await fresh.keyboard.press('Enter');
    await expect(summary).toBeFocused();
    await expect(answer).toBeVisible();
  });

  test('the saved Netlify lesson retains deploy identity comparison offline', async ({ page, context }) => {
    const slug = 'netlify-frontend-deployment';
    const route = '/learn/' + slug;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    await assertFreshSavedRevision(fresh, slug);
    const lab = fresh.locator('#netlify-deploy-identity-proof').locator('..');
    await lab.locator('summary').press('Enter');
    await expect(lab.locator('details')).toContainText('المعاينة ما زالت 200 من A/c1');
    await expect(lab.locator('pre code')).toContainText('production unchanged');
  });

  test('the saved Vercel lesson retains its build variable comparison offline', async ({ page, context }) => {
    const slug = 'vercel-frontend-deployment';
    const route = '/learn/' + slug;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    await assertFreshSavedRevision(fresh, slug);
    const lab = fresh.locator('#next-public-build-proof').locator('..');
    await lab.locator('summary').press('Enter');
    await expect(lab.locator('details')).toContainText('ليست قيمة أمر التشغيل');
    await expect(lab.locator('pre code').first()).toContainText('process.env.NEXT_PUBLIC_LAB_TARGET');
  });

  test('the saved Linux lesson distinguishes file opening from directory listing offline', async ({ page, context }) => {
    const slug = 'linux-server-operations';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const lab = fresh.locator('#linux-parent-traversal-proof').locator('..');
    await lab.locator('summary').press('Enter');
    await expect(lab.locator('details')).toContainText('100: list=denied, open=ok');
    await expect(lab.locator('pre code')).toContainText('parent.chmod(0o700)');
    await expect(lab).toContainText('لا تفترض أن نجاح حسابك يثبت نجاحها');
    const location = fresh.locator('#linux-resolved-path-proof').locator('..');
    await location.locator('summary').press('Enter');
    await expect(location).toContainText('ليس sandbox أو حاجز صلاحيات');
    await expect(location.locator('pre code')).toContainText('path.resolve(strict=True)');
    const opened = fresh.getByRole('region', { name: 'مختبر Linux: الملف على القرص صار جديد، ليش العملية لسه معها القيمة القديمة؟' });
    await expect(opened.locator('pre code')).toContainText('identity(os.fstat(held.fileno())) == identity(path.stat())');
    await expect(opened.locator('pre code')).toContainText('Sequential local files only; live service reload NOT RUN');
    await opened.locator('summary').press('Enter');
    await expect(opened).toContainText('القيمة المحمّلة سابقًا تبقى A أيضًا');
  });

  test('opens the full-stack proof practice without an internet connection', async ({ page, context }) => {
    const slug = 'full-stack-journey-testing';
    const route = `/learn/${slug}`;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const exercise = fresh.getByRole('region', { name: 'تمرين قصير: ماذا يثبت هذا الفحص؟' });
    const answer = exercise.getByText('الدليل: سلوك الواجهة مع محاكاة.', { exact: true });
    await expect(answer).toBeHidden();
    await exercise.locator('summary').filter({ hasText: 'الحالة أ' }).press('Enter');
    await expect(answer).toBeVisible();
    const decision = fresh.getByRole('region', { name: 'مثال: العملية انرفضت، هل الاختبار فشل؟' });
    await expect(decision).toContainText('رجع الرفض المتوقع وما انضاف سجل');
    await expect(decision).toContainText('رجع الرفض المتوقع، بس انضاف سجل');
    await expect(decision).toContainText('عند الاتصال');
    await expect(decision.getByRole('link', { name: /افتح مسودة نتائج الاختبارات/ })).toHaveAttribute('href', '/templates#starter-test-results');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const snapshot = fresh.locator('#test-rejection-snapshot-proof').locator('..');
    await snapshot.locator('summary').press('Enter');
    await expect(snapshot.locator('details')).toContainText('الاختبار الضعيف نجح رغم الخلل');
    await expect(snapshot.locator('pre code')).toContainText('assert snapshot(db) == before');
    const pipeline=fresh.locator('#test-pipeline-status-proof').locator('..');
    await pipeline.locator('summary').press('Enter');
    await expect(pipeline.getByLabel('نتائج سلسلة الأوامر المتوقعة')).toContainText('without: pipeline=0');
    await expect(pipeline.locator('pre code')).toContainText('set -o pipefail');
    await expect(pipeline).toContainText('لم يختبر CI أو مشروعك الحقيقي');
  });

  test('a freshly saved offline reader downloads an unconfirmed checklist removal without a network', async ({ page, context }) => {
    const slug = 'project-idea-mvp';
    const route = '/learn/' + slug;
    const key = 'application-checklists-v1';
    await context.addInitScript(key => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key && Reflect.get(window, 'blockChecklistWrite')) throw new Error('Synthetic quota failure');
        return original.call(this, name, value);
      };
    }, key);
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    const group = page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
    await group.getByRole('checkbox').first().check();
    const original = await page.evaluate(key => localStorage.getItem(key), key);
    expect(original).not.toBeNull();
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route + '#reader-checklist'))?.fromServiceWorker()).toBe(true);
    const offlineGroup = fresh.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
    const first = offlineGroup.getByRole('checkbox').first();
    await expect(first).toBeChecked();
    const item = await first.evaluate(el => el.closest('label')!.innerText.trim());
    await fresh.evaluate(() => Reflect.set(window, 'blockChecklistWrite', true));
    await first.uncheck();
    await expect(offlineGroup.getByRole('status')).toContainText('تعذر حفظ الاختيارات');
    expect(await fresh.evaluate(key => localStorage.getItem(key), key)).toBe(original);
    const link = offlineGroup.getByRole('link', { name: 'نزّل اختيارات الجلسة' });
    const [file] = await Promise.all([fresh.waitForEvent('download'), link.press('Enter')]);
    const bytes = await readFile((await file.path())!, 'utf8');
    expect(bytes).toContain('لا توجد بنود محدّدة في الجلسة الحالية');
    expect(bytes).toContain('إلغاء تحديد لم يُؤكّد حفظه: ' + item);
    expect(await fresh.evaluate(key => localStorage.getItem(key), key)).toBe(original);
    await fresh.evaluate(() => Reflect.set(window, 'blockChecklistWrite', false));
    await offlineGroup.getByRole('button', { name: 'إعادة محاولة الحفظ' }).press('Enter');
    await expect(link).toHaveCount(0);
    expect(await fresh.evaluate(({ key, slug }) => JSON.parse(localStorage.getItem(key)!)[slug], { key, slug })).toEqual([]);
    await expect(first).not.toBeChecked();
    // The Chromium connection flag can remain true for a fresh tab even when
    // transport is blocked. Verify actual failed transport and the cached response.
    const diagnostics = observeWorker(context, fresh);
    expect(diagnostics.failures).toContain(TEST_ORIGIN + route + ' net::ERR_INTERNET_DISCONNECTED');
    expect(diagnostics.serviceWorkerResponses).toContainEqual({ status: 200, url: TEST_ORIGIN + route });
  });

  test('offers a reading place in a saved lesson without guessing completion', async ({ page, context }) => {
    const slug = 'full-stack-journey-testing';
    const route = `/learn/${slug}`;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await picker.locator('summary').press('Enter');
    await picker.getByRole('combobox').selectOption('reader-checklist');
    await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(picker.getByRole('status')).toHaveText('انحفظ موضعك: قائمة التحقق.');
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const offlinePicker = fresh.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await offlinePicker.getByRole('link', { name: 'تابع من: قائمة التحقق' }).press('Enter');
    await expect(fresh).toHaveURL(route + '#reader-checklist');
    await expect(fresh.locator('#reader-checklist')).toBeFocused();
    await expect(fresh.getByRole('complementary').getByRole('checkbox').first()).not.toBeChecked();
    const checklist = fresh.getByRole('region', { name: 'قائمة تحقق التطبيق' });
    const backToContents = checklist.getByRole('link', { name: 'الرجوع إلى فهرس الدرس' });
    await backToContents.press('Enter');
    await expect(fresh).toHaveURL(route + '#reader-contents');
    await expect(fresh.getByRole('navigation', { name: 'داخل الموضوع' })).toBeFocused();
    const offlineResume = offlinePicker.getByRole('link', { name: 'تابع من: قائمة التحقق' });
    await expect(offlineResume).toHaveAttribute('href', '#reader-checklist');
    await fresh.keyboard.press('Tab');
    await expect(offlineResume).toBeFocused();
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const saved = await context.newPage();
    await saved.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, saved);
    expect((await saved.goto('/saved'))?.fromServiceWorker()).toBe(true);
    const card = saved.getByRole('article').filter({ has: saved.locator(`#saved-lesson-${slug}`) });
    const savedResume = card.getByRole('link', { name: /تابع من: قائمة التحقق/ });
    await expect(savedResume).toHaveAttribute('href', route + '#reader-checklist');
    const read = card.getByRole('link', { name: /قراءة الدرس/ });
    const clearPlace = offlinePicker.getByRole('button', { name: 'امسح الموضع' });
    const savePlace = offlinePicker.getByRole('button', { name: 'احفظ الموضع' });
    const placeStatus = offlinePicker.getByRole('status');
    if (!await clearPlace.isVisible()) await offlinePicker.locator('summary').press('Enter');
    await savedResume.focus();
    await expect(savedResume).toBeFocused();
    await clearPlace.press('Enter');
    await expect(placeStatus).toHaveText('انمسح موضع الرجوع فقط.');
    await expect(savedResume).toHaveCount(0);
    await expect(read).toBeFocused();
    await offlinePicker.getByRole('combobox').selectOption('reader-checklist');
    await savePlace.press('Enter');
    await expect(savedResume).toBeVisible();
    await expect(read).toBeFocused();
    const search = saved.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await search.focus();
    await clearPlace.press('Enter');
    await expect(savedResume).toHaveCount(0);
    await expect(search).toBeFocused();
    await offlinePicker.getByRole('combobox').selectOption('reader-checklist');
    await savePlace.press('Enter');
    await expect(savedResume).toBeVisible();
    await search.fill(slug);
    const nextResume = card.locator('a[data-saved-resume-slug]');
    await offlinePicker.getByRole('combobox').selectOption('reader-explanation');
    await expect(savedResume).toHaveAttribute('href', route + '#reader-checklist');
    await savePlace.press('Enter');
    await expect(nextResume).toHaveAttribute('href', route + '#reader-explanation');
    await expect(search).toHaveValue(slug);
    await expect(search).toBeFocused();
    await expect(saved).toHaveURL('/saved');
    await offlinePicker.getByRole('combobox').selectOption('reader-checklist');
    await savePlace.press('Enter');
    await expect(savedResume).toHaveAttribute('href', route + '#reader-checklist');
    await savedResume.focus();
    await context.setOffline(false);
    await expect(saved.getByRole('navigation', { name: 'مساعدة الحفظ عند الاتصال' })).toBeVisible();
    await expect(savedResume).toBeFocused();
    await context.setOffline(true);
    await expect(saved.getByRole('navigation', { name: 'مساعدة الحفظ عند الاتصال' })).toHaveCount(0);
    await expect(savedResume).toBeFocused();
    await savedResume.press('Enter');
    await expect(saved).toHaveURL(route + '#reader-checklist');
    await expect(saved.locator('#reader-checklist')).toBeFocused();
    await expect.poll(() => saved.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    await saved.evaluate(slug => {
      localStorage.setItem(`ai-agents-reader-place-v1:${slug}`, '{"version":999,"anchor":"reader-checklist"}');
    }, slug);
    await saved.goto('/saved');
    await expect(card.getByRole('link', { name: 'قراءة الدرس' })).toBeVisible();
    await expect(savedResume).toHaveCount(0);
  });

  test('reopens field errors, conflicts and uncertain writes offline', async ({ page, context }) => {
    const slug = 'frontend-backend-integration';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    const savedBundle = await activeBundle(page, slug);
    expect(savedBundle?.manifest.complete).toBe(true);
    expect(savedBundle?.payload.contentVersion).toBe(expectedVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'انقطع الاتصال بعد الإرسال: هل سجّل الخادم الطلب؟' });
    await expect(example).toContainText('انتهاء المهلة لا يثبت أن الحفظ فشل');
    await expect(example).toContainText('لا تعِد الإرسال فورًا');
    const types = fresh.getByRole('region', { name: 'وين تحط رسالة الخطأ: عند الحقل ولا فوق الطلب؟' });
    await expect(types.getByRole('article', { name: /422/ })).toContainText('رسالة قرب الحقل');
    await expect(types.getByRole('article', { name: /409/ })).toContainText('رسالة على مستوى الطلب');
    const disclosure = types.locator('summary');
    await disclosure.press('Enter');
    await expect(disclosure).toBeFocused();
    await expect(types).toContainText('لا تمسح حقلاً صالحاً');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));

    const patchExample = fresh.getByRole('region', { name: 'فحص التكامل: هل بقي الحقل الذي لم تعدّله؟' });
    await expect(patchExample).toContainText('المحاولة الثانية لم تُحفظ');
    await expect(patchExample).toContainText('النتيجة «لم يُنفّذ»');
    await expect(patchExample.getByRole('link', { name: 'افتح تجربة الحقلين في محاضرة 14 (على الموقع عند الاتصال)' })).toHaveAttribute('href', '/learn/production/14#integration-field-patch-sequence');
    await expect(patchExample.getByRole('link', { name: 'ارجع لتعريف عقد تحديث الحقول في موضوع 40' })).toHaveAttribute('href', '/learn/backend-architecture-api-contracts#api-field-update-contract');
    const replay = fresh.locator('#api-replay-key-proof').locator('..');
    await replay.locator('summary').press('Enter');
    await expect(replay.locator('details')).toContainText('المفتاح الجديد قد ينشئ عملية ثانية');
    await expect(replay.locator('pre code')).toContainText('same key + changed body: 409 | original remains');
    const calendar=fresh.locator('#integration-calendar-form-proof').locator('..');
    await calendar.locator('summary').press('Enter');
    await expect(calendar.getByLabel('معاينة جسم النموذج المتوقعة')).toContainText('{"dueDate":"2027-01-03"}');
    await expect(calendar.locator('pre code')).toContainText('dueDate: day.value');
    await expect(calendar).toContainText('المثال يفترض صلاحية الرد التمثيلي');
  });

  test('reopens the aligned backend plan offline', async ({ page, context }) => {
    const slug = 'python-backend-foundation';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const plan = fresh.getByRole('list', { name: 'مراحل خطة الباك إند' });
    await expect(plan.getByRole('listitem')).toHaveCount(7);
    await expect(plan.getByRole('listitem').nth(3)).toContainText('عقود API مع الواجهة');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await fresh.setViewportSize({ width: 320, height: 800 });
    const mode = fresh.locator('#python-runtime-mode-proof').locator('..');
    await mode.locator('summary').press('Enter');
    await expect(mode.locator('summary')).toBeFocused();
    await expect(mode.locator('pre code')).toContainText('DEBUG must be disabled in production');
    await expect(mode.locator('details')).toContainText('لا تستنتج الوضع الفعلي من قراءة الملف وحده');
    const unicode = fresh.getByRole('region', { name: 'مختبر Python: الكلمتان تظهران بنفس الشكل، ليش البحث لقى نتيجة واحدة؟' });
    await expect(unicode.locator('pre code')).toContainText('normalize("NFC", text)');
    await unicode.locator('summary').press('Enter');
    await expect(unicode).toContainText('لا ندمجهما');
    await expect(unicode).toContainText('البحث الحرفي بالمعرّف يرجع كل اسم على حدة');
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('reopens the portfolio benchmark example offline', async ({ page, context }) => {
    const slug = 'project-portfolio-entry';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);

    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const benchmark = fresh.getByRole('region', { name: 'مثال محلول: قياس تقني لا يثبت أثرًا على المستخدم' });
    await expect(benchmark).toContainText('ليس نتيجة قياس حقيقية');
    await expect(benchmark).toContainText('لم أقس سرعة النظام في الإنتاج');
    await assertFreshSavedRevision(fresh, slug);
    const metric = fresh.locator('#portfolio-latency-correctness-proof').locator('..');
    await metric.locator('summary').press('Enter');
    await expect(metric.locator('details')).toContainText('24/30 حالة صحيحة');
    await expect(metric.locator('pre code')).toContainText('status == 200 and item == expected_item');

  });

  test('the saved handoff lesson distinguishes a file on your machine from a file in the delivered commit', async ({ page, context }) => {
    const slug = 'project-handoff-package';
    const route = `/learn/${slug}`;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: الرابط بيشتغل عندي، بس الملف مش عند المراجع' });
    await expect(example).toContainText('التقرير لم يدخل في الـ commit');
    await expect(example).toContainText('إذا الملف غير جاهز أو لا يمكن مشاركته، سجّل ذلك');
    const question = example.locator('summary');
    await expect(example.locator('details p')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.locator('details p')).toBeVisible();
    await expect(example.locator('details p')).toContainText('ولا أن المراجع عنده صلاحية الوصول على GitHub');
    await expect(fresh.getByRole('link', { name: /افتح مسودة تسليم المشروع/ })).toHaveAttribute('href', '/templates#starter-handoff');
    const share = fresh.getByRole('region', { name: 'بدك تشارك مرجعًا ولا تسلّم مشروعك؟' });
    await expect(share).toContainText('تنزيل مواد المسار فقط');
    await expect(share).toContainText('ليست دليلًا على عمل مشروعك');
    await expect(share.getByRole('link', { name: 'لوحة تعلّمي' })).toHaveAttribute('href', '/dashboard');
    const report = fresh.getByRole('region', { name: 'من الاختبار للتسليم: اربط نفس التقرير' });
    await expect(report).toContainText('احتفظ بالنتيجة القديمة مع نسختها');
    await expect(report).toContainText('Not Run للنسخة الحالية');
    await expect(report.getByRole('link', { name: 'افتح مسودة نتائج الاختبارات' })).toHaveAttribute('href', '/templates#starter-test-results');
    const outcomes = fresh.getByRole('region', { name: 'استلم الكود، بس هل استلم الموقع والنشر؟' });
    await expect(outcomes).toContainText('معرّف الـ commit مطابق');
    await expect(outcomes).toContainText('الرابط القديم لم يفتح في المثال');
    await expect(outcomes).toContainText('لم يُفحص في المثال');
    await assertFreshSavedRevision(fresh, slug);
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const clone = fresh.locator('#handoff-clean-clone-proof').locator('..');
    await clone.locator('summary').press('Enter');
    await expect(clone.locator('details')).toContainText('النسخة الأولى بقيت على معرّفها السابق');
    await expect(clone.locator('pre code')).toContainText('first clone exact commit: report missing');

    const archive=fresh.locator('#handoff-archive-attribute-proof').locator('..');
    await archive.locator('summary').press('Enter');
    await expect(archive.getByLabel('نتائج التصدير المتوقعة')).toContainText('uncommitted edit: still missing');
    await expect(archive.locator('pre code')).toContainText('archive(first)');
    await expect(archive).toContainText('ليس حماية للأسرار');
    const digest = fresh.locator('#handoff-independent-digest-proof').locator('..');
    await digest.locator('summary').press('Enter');
    await expect(digest).toContainText('match / different');
    await expect(digest).toContainText('لا يوجد دليل مستقل على النسخة');
    await expect(digest.locator('pre code')).toContainText('expected = digest(b"REV-A: Not Run")');
  });

  test('the saved Demo Day example identifies the version and fixture limits of the recording', async ({ page, context }) => {
    const slug = 'project-demo-day';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: العرض الحي تعطل، والتسجيل من نسخة أقدم' });
    await expect(example).toContainText('هذا تسجيل سابق من v1 ببيانات تمثيلية');
    await expect(example).toContainText('التسجيل لا يثبت أن v2 يعمل');
    const summary = example.locator('summary');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(example.getByText('لا تستخدم التسجيل لإثبات الشرط.', { exact: false })).toBeVisible();
    await expect(example.getByRole('link', { name: 'مسودة تسليم المشروع' })).toHaveAttribute('href', '/templates#starter-handoff');
    await expect(example.getByRole('link', { name: 'افتح مسودة عرض الثلاث دقائق' })).toHaveAttribute('href', '/learn/production/20#demo-case-study-worksheet');
    await expect(example).toContainText('لا تغيّر حالة العرض من مجرّد وجود خطة');
    await assertFreshSavedRevision(fresh, slug);
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const repeat = fresh.locator('#demo-repeatable-fixture-proof').locator('..');
    await repeat.locator('summary').press('Enter');
    await expect(repeat.locator('details')).toContainText('DEMO-2-1 accepted');
    await expect(repeat.locator('pre code')).toContainText('fixture = freshFixture()');

  });

  test('reopens the recovery objectives and request-ID log trace offline', async ({ page, context }) => {
    const slug = 'project-operations-runbook';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);

    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const drill = fresh.getByRole('region', { name: 'مثال محلول: هل تنجح الاستعادة ضمن الهدف؟' });
    await expect(drill).toContainText('فجوة فقد البيانات المحتملة: ٩٠ دقيقة');
    await expect(drill).toContainText('زمن التعافي في المحاكاة: ٣٣ دقيقة');
    const trace = fresh.getByRole('region', { name: 'مثال: طلبان بنفس الدقيقة، مين اللي فشل؟' });
    const rows = trace.getByRole('listitem');
    await expect(rows.nth(0)).toContainText('r-104 · HTTP 503');
    await expect(rows.nth(1)).toContainText('r-104 · storage timeout');
    await expect(rows.nth(2)).toContainText('r-105 · HTTP 200');
    const summary = trace.locator('summary');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(trace.getByText(/لا يحدّد السبب الجذري/)).toBeVisible();
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const backup = fresh.locator('#backup-identity-proof').locator('..');
    await backup.locator('summary').press('Enter');
    await expect(backup.locator('details')).toContainText('integrity=ok | count=2 | match=False');
    const targetProbe=fresh.locator('#restore-target-probe-proof').locator('..');
    await targetProbe.locator('summary').press('Enter');
    await expect(targetProbe.locator('details')).toContainText("wrong: ('source.sqlite3', True, False, False)");
    await expect(targetProbe.locator('pre code')).toContainText('PRAGMA database_list');
    await expect(backup.locator('pre code')).toContainText('assert not restored.exists()');
    const exportSnapshot = fresh.getByRole('region', { name: 'مختبر الاستعادة: القراءتان نجحتا، بس هل تمثلان نفس نقطة البيانات؟' });
    await expect(exportSnapshot.locator('pre code')).toContainText('PRAGMA journal_mode=WAL');
    await exportSnapshot.locator('summary').press('Enter');
    await expect(exportSnapshot).toContainText('rule-valid=False');
    await expect(exportSnapshot).toContainText('available=1 status=pending');

  });

  test('saves the deployment decision and compatible column rename example offline', async ({ page, context }) => {
    const slug = 'backend-database-deployment';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);

    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    await expect(fresh.getByRole('region', { name: 'قرار النشر حسب البيئة' })).toContainText('أجّل رفع النسخة');
    const rename = fresh.getByRole('region', { name: 'مثال: غيّر اسم العمود من غير ما تكسر النسخة القديمة' });
    await expect(rename.locator('li h4')).toHaveText(['١. أضف ثم انسخ', '٢. جرّب النسختين معًا', '٣. بدّل الكتابة ثم نظّف']);
    await expect(rename).toContainText('النسختان تكتبان في القديم');
    const question = rename.locator('summary');
    const answer = rename.locator('details p').first();
    await expect(answer).toBeHidden();
    await question.focus();
    await fresh.keyboard.press('Enter');
    await expect(answer).toBeVisible();
    await expect(question).toBeFocused();
    await expect(answer).toContainText('تساوي عدد الصفوف ونجاح فحص الصحة لا يكشفان اختلاف القيمة');
    await expect(rename.locator('details')).toContainText('لا يعيد العمود المحذوف أو قيمه');
    const renameProof=fresh.locator('#backend-column-rename-proof').locator('..');
    await expect(renameProof.locator('pre code')).toContainText('WHERE pickup_note IS NOT handover_note');
    await renameProof.locator('summary').press('Enter');
    await expect(renameProof).toContainText('الفرق الفعلي في 104 و105');

    const environment = fresh.getByRole('region', { name: 'مثال: رجع 200، بس من بيئة ثانية' });
    await expect(environment).toContainText('العنوان الخطأ');
    await environment.locator('summary').press('Enter');
    const environmentAnswer = environment.locator('details p').first();
    await expect(environmentAnswer).toBeVisible();
    await expect(environmentAnswer).toContainText('رحلة البيانات على البيئة المقصودة Not Run');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const readiness = fresh.locator('#backend-schema-readiness-proof').locator('..');
    await readiness.locator('summary').press('Enter');
    await expect(readiness.locator('details')).toContainText('الجدول موجود، لكن العمود status غير موجود');
    await expect(readiness.locator('pre code')).toContainText('PRAGMA query_only = ON');

  });

  test('the saved Docker example separates the built image from the running container offline', async ({ page, context }) => {
    const slug = 'docker-container-workflow';
    const route = `/learn/${slug}`;
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);
    const expectedVersion = getTopicLearningContent(slug)!.contentVersion;
    await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await waitForController(page);
    await saveCurrentTopic(page);
    const saved = await activeBundle(page, slug);
    expect(saved?.manifest.complete).toBe(true);
    expect(saved?.payload.contentVersion).toBe(expectedVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: الصورة الجديدة انبنت، ليش الحاوية بتعرض القديم؟' });
    const question = example.locator('summary');
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.locator('details p').first()).toBeVisible();
    await expect(example).toContainText('New runtime: Not Run');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved Tailwind lesson shows isolated reference codes, clipped controls and manual copy offline', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const slug = 'tailwind-css-responsive';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion=await assertFreshSavedRevision(page,slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);

    const example = fresh.getByRole('region', { name: 'شاهد الفرق: بداية النص ليست دائمًا اليسار' });
    await expect(example).toBeVisible();
    const padding = (demo: string) => example.locator(`[data-direction-demo="${demo}"]`).evaluate(el => {
      const css = getComputedStyle(el);
      return [parseFloat(css.paddingLeft), parseFloat(css.paddingRight)];
    });
    const rtl = await padding('rtl-logical');
    expect(rtl[0]).toBe(0);
    expect(rtl[1]).toBeGreaterThan(0);
    expect(await padding('ltr-logical')).toEqual([rtl[1], 0]);
    expect(await padding('rtl-fixed')).toEqual([rtl[1], 0]);
    await expect(example.locator('[data-direction-demo="ltr-logical"]')).toHaveAttribute('lang', 'en');
    const proof = fresh.getByRole('region', { name: 'تمرين: الصفحة ما بتتمرّر أفقيًا، بس الزر مقصوص' });
    const bounds = (mode: string) => proof.locator(`[data-toolbar-demo="${mode}"]`).evaluate(container => {
      const frame = container.getBoundingClientRect();
      const last = container.querySelector('[data-example-chip]')!.getBoundingClientRect();
      const first = container.firstElementChild!.getBoundingClientRect();
      return { outsideLeft: last.left < frame.left, outsideRight: last.right > frame.right, wrapped: last.top > first.top };
    });
    expect(await bounds('clipped')).toMatchObject({ outsideLeft: true, wrapped: false });
    expect(await bounds('wrapped')).toEqual({ outsideLeft: false, outsideRight: false, wrapped: true });
    const answer = proof.locator('details');
    await answer.locator('summary').press('Enter');
    await expect(answer.locator('summary')).toBeFocused();
    await expect(answer).toContainText('قارن حدود الزر الفعلي');
    const references = fresh.getByRole('region', { name: 'تمرين: الواجهة عربية، ليش رمزا الإعارة والرف تبدّلوا بصريًا؟' });
    const line = (example: string) => references.locator(`[data-reference-example="${example}"]`);
    const order = async (example: string) => line(example).evaluate(el => {
      const loan = el.querySelector('[data-reference=loan]')!.getBoundingClientRect();
      const shelf = el.querySelector('[data-reference=shelf]')!.getBoundingClientRect();
      return { direction: getComputedStyle(el).direction, loanFirstInRtl: loan.left > shelf.left };
    });
    expect(await order('plain')).toEqual({ direction: 'rtl', loanFirstInRtl: false });
    expect(await order('isolated')).toEqual({ direction: 'rtl', loanFirstInRtl: true });
    await expect(line('isolated').locator('bdi[dir=ltr]')).toHaveText(['BH-041', 'LAB-A12']);
    const selected = await line('isolated').evaluate(el => {
      const range = document.createRange();
      range.selectNodeContents(el);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      return selection.toString();
    });
    expect(selected).toBe('مرجع: BH-041 / LAB-A12');
    await fresh.keyboard.press('Control+c');
    await expect.poll(() => fresh.evaluate(() => navigator.clipboard.readText())).toBe(selected);
    const why = references.locator('summary');
    await why.press('Enter');
    await expect(why).toBeFocused();
    await expect(references.locator('details')).toContainText('لا تعكس الحروف ولا تبدّل القيم');
    const token = fresh.getByRole('region', { name: 'نفس اسم اللون تقريبًا، هل القيمة نفسها؟' });
    await expect(token.locator('[data-token-swatch=mapped]')).toHaveCSS('background-color', 'rgb(5, 150, 105)');
    await expect(token.locator('[data-token-swatch=default]')).not.toHaveCSS('background-color', 'rgb(5, 150, 105)');
    const focusExample = fresh.getByRole('region', { name: 'تمرين: غيّرت ترتيب العرض، هل تغيّر ترتيب Tab؟' });
    for (const [name, firstAtRight] of [['معكوس', false], ['متوافق', true]] as const) {
      const nav = focusExample.getByRole('navigation', { name: 'تدريب ترتيب ' + name });
      const first = nav.getByRole('link', { name: '١ اقرأ الطلب' });
      const second = nav.getByRole('link', { name: '٢ اقرأ القرار' });
      expect((await first.boundingBox())!.x > (await second.boundingBox())!.x).toBe(firstAtRight);
      await first.focus();
      await fresh.keyboard.press('Tab');
      await expect(second).toBeFocused();
    }
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const intrinsic=fresh.locator('#tailwind-intrinsic-width-proof').locator('..');
    await expect(intrinsic.locator('pre code')).toContainText('.fixed .info{min-inline-size:0}');
    await intrinsic.locator('summary').press('Enter');
    await expect(intrinsic).toContainText('محتواه أعرض من صندوقه');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    await fresh.evaluate(() => {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined });
    });
    const codeBlock = fresh.locator('article .code-container').filter({ has: fresh.locator('.copy-btn') }).first();
    const source = await codeBlock.locator('code').textContent();
    await expect(codeBlock.locator('.copy-btn')).toBeVisible();
    await codeBlock.locator('.copy-btn').click();
    const fallback = codeBlock.getByRole('group', { name: /^مساعدة نسخ الكود: المقطع \d+/ });
    const codeTitle = await codeBlock.locator('.code-lang').textContent();
    await expect(fallback).toContainText(codeTitle!);
    await expect(fallback.getByRole('button', { name: /^تحديد الكود للنسخ: المقطع \d+/ })).toBeVisible();
    await codeBlock.getByRole('button', { name: 'تحديد الكود للنسخ' }).click();
    await expect.poll(() => fresh.evaluate(() => window.getSelection()?.toString())).toBe(source);
    await expect(fresh.getByText('تم نسخ المحتوى إلى الحافظة بنجاح')).toHaveCount(0);

    await fresh.getByRole('button', { name: 'نسخ رابط الدرس' }).click();
    const manualLink = fresh.getByRole('textbox', { name: 'رابط الدرس للنسخ اليدوي' });
    await expect(manualLink).toHaveValue(new URL(route, fresh.url()).href);
  });

  test('the saved role navigation lesson keeps the exact local exercise and unresolved routes', async ({ page, context }) => {
    const slug = 'ui-ux-roles-navigation';
    const route = '/learn/' + slug;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(getTopicLearningContent(slug)!.contentVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: بدّل الدور وتحقّق من وجهة التنقل' });
    await expect(lab.locator('pre code')).toContainText('menu.replaceChildren()');
    await expect(lab.locator('pre code')).toContainText('مسار غير محسوم');
    await expect(lab).toContainText('فحص صلاحية الخادم منفصل ولم يُنفّذ');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved class lesson distinguishes association multiplicity from simultaneous availability', async ({ page, context }) => {
    const slug = 'class-diagram-design';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: اقرأ عدد الطلبات من الطرفين' });
    await expect(example.locator('pre')).toContainText('Equipment "1" --> "*" LoanRequest');
    await expect(example).toContainText('صفر أو أكثر');
    await expect(example).toContainText('كل طلب يرتبط بمعدة واحدة');
    await expect(example.getByRole('link', { name: 'افتح بطاقة الكلاسات في المختبر' })).toHaveAttribute('href', '/learn/diagram-lab#diagram-class');
    const question = example.locator('summary');
    await expect(example.locator('details p')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.locator('details p')).toBeVisible();
    await expect(example.locator('details p')).toContainText('لا توقيت الاستعارة ولا توفر القطع');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: هل العملية موجودة عند الكلاس المستقبِل؟' });
    await expect(lab.locator('pre code')).toContainText('parameters != PARAMETERS');
    await expect(lab.locator('pre code')).toContainText('mapping-unresolved');
    await expect(lab).toContainText('تبديل وسيطين من النوع نفسه يفشل مقارنة المعاني المرتّبة');
    await expect(lab.locator('pre code')).toContainText('listed-no-signature');
    await expect(lab.locator('pre code')).toContainText('zero-parameters');
    await expect(lab).toContainText('signature-unconfirmed');
    const source = lab.getByRole('link', { name: 'تنزيل ملف المختبر: class_operation_lab.py', exact: true });
    const [download] = await Promise.all([fresh.waitForEvent('download'), source.press('Enter')]);
    expect(await readFile(await download.path())).toEqual(Buffer.from((await lab.locator('pre code').textContent())!, 'utf8'));
    const history = fresh.getByRole('region', { name: 'مختبر الكلاسات: طلبان من نفس الكلاس، ليش ظهر سجل الأول عند الثاني؟' });
    await expect(history.locator('pre code')).toContainText('shared = a.events is b.events');
    await expect(history.locator('pre code')).toContainText('Synthetic Python objects only; persistence and API NOT RUN');
    await history.locator('summary').press('Enter');
    await expect(history).toContainText('وسجل C فارغ بالفعل');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved state lesson distinguishes handover, damaged returns, and manual overdue follow-up', async ({ page, context }) => {
    const slug = 'state-diagram';
    const route = `/learn/${slug}`;
    await page.goto(route);
    const version = await page.locator('.learning-activities').getAttribute('data-offline-content-version');
    expect(version).toBe('8');
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(Number(version));
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'جرّب المخطط: الطالب حضر، هل صار الطلب نشطًا؟' });
    const arrival = example.getByText('حضر الطالب بدون تسليم', { exact: true });
    const confirmed = example.getByText('المسؤول سجّل التسليم بعد التحقق', { exact: true });
    await arrival.press('Enter');
    await expect(arrival).toBeFocused();
    await expect(example.getByText(/يبقى الطلب Approved/)).toBeVisible();
    await expect(example.getByText(/ينتقل الطلب إلى Active/)).toBeHidden();
    await confirmed.press('Enter');
    await expect(example.getByText(/ينتقل الطلب إلى Active/)).toBeVisible();
    await expect(example.getByRole('link', { name: 'بطاقة State في المختبر' })).toHaveAttribute('href', '/learn/diagram-lab#diagram-state');
    const returned = fresh.getByRole('region', { name: 'تمرين: الطلب «مُرجع»، هل القطعة صارت متاحة؟' });
    const answer = returned.locator('details');
    await expect(answer).not.toHaveAttribute('open', '');
    await answer.locator('summary').press('Enter');
    await expect(answer.locator('summary')).toBeFocused();
    await expect(answer).toContainText('القطعة التالفة يُسجَّل تلفها ولا تزيد المتاح');
    await expect(answer).toContainText('التأخّر متابعة يدوية');
    const overdue = fresh.getByRole('row').filter({ hasText: 'تسجيل التأخّر للمتابعة اليدوية دون حظر تلقائي' });
    await expect(overdue).toContainText('Overdue');
    const expiry = fresh.getByRole('row').filter({ hasText: 'لم يتأكد التسليم الفعلي ضمن مهلة الاستلام' });
    await expect(expiry).toContainText('Cancelled');
    await expect(fresh.locator('#topic-13-state')).not.toContainText('إرسال تنبيه تأخير وفرض حظر إعارة');
    const rejected = fresh.getByRole('region', { name: 'ظهر رفض التسليم، هل ظلّ الطلب والمخزون زي ما كانوا؟' });
    await rejected.getByText('اكشف شو لازم نعيد قراءته بعد الرفض', { exact: true }).press('Enter');
    await expect(rejected).toContainText('أعد قراءة الكمية وسجل الحركات المرتبط');
    await expect(rejected).toContainText('النتيجة الفعلية: لم يُنفّذ');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', version!);
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: هل الحالة النهائية تثبت صحة الانتقالات؟' });
    await expect(lab.locator('pre code')).toContainText('RULES.get((current, event))');
    await expect(lab.locator('pre code')).toContainText('unknown-guard');
    await expect(lab).toContainText('سجل ناقص لا يعني أن التسليم لم يحصل');
    await lab.getByText('اكشف نتيجة التحقق من هوية القراءة',{exact:true}).press('Enter');
    await expect(lab).toContainText('حتى عند عدم وجود انتقالات، قراءة Approved لطلب آخر لا تكفي');
    const [download] = await Promise.all([fresh.waitForEvent('download'), lab.getByRole('link',{name:'تنزيل ملف المختبر: state_transition_lab.py',exact:true}).press('Enter')]);
    const source = await readFile(await download.path(),'utf8');
    expect(source).toBe(await lab.locator('pre code').textContent());
    const actual = spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
    expect(actual.status,actual.stderr).toBe(0);
    expect(actual.stdout).toContain('unidentified-snapshot unknown-snapshot-request product-test=not-run');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved design system lesson preserves six screen IDs and the local semantic token example', async ({ page, context }) => {
    const slug = 'design-system-rules';
    const route = '/learn/' + slug;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(getTopicLearningContent(slug)!.contentVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: لون واحد، معنيان مختلفان' });
    await expect(lab.locator('pre code')).toContainText('var(--status-available)');
    await expect(lab).toContainText('القيمة غير المرصودة تبقى UNKNOWN');
    const table = fresh.getByRole('table').filter({ hasText: 'معرف الشاشة' });
    await expect(table.locator('tbody tr')).toHaveCount(6);
    await expect(table.locator('tbody tr').nth(2)).toContainText('/equipment/[id]');
    await expect(table.locator('tbody tr').nth(5)).toContainText('/staff/inspections');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved reference screen lesson keeps the scoped local review without claiming a Stitch run', async ({ page, context }) => {
    const slug = 'stitch-reference-screen';
    const route = '/learn/' + slug;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(getTopicLearningContent(slug)!.contentVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: هل التنقيح أصلح المشكلة وحافظ على المرجع؟' });
    await expect(lab.locator('pre code')).toContainText('candidate[key] != BEFORE[key]');
    await expect(lab.locator('pre code')).toContainText('stitch-run=not-run');
    await expect(lab).toContainText('لا تثبت تطابق كل بكسل');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved screen inventory distinguishes a product rule from a proposed photo field', async ({ page, context }) => {
    const slug = 'screen-inventory';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(expectedVersion);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route + '#screen-inventory-rule-or-ui'))?.fromServiceWorker()).toBe(true);
    const panel = fresh.getByRole('region', { name: 'جرّب التتبّع: هل حقل الصور قاعدة عمل؟' });
    const answer = panel.locator('details');
    await expect(answer).not.toHaveAttribute('open', '');
    await answer.locator('summary').press('Enter');
    await expect(answer.locator('summary')).toBeFocused();
    await expect(answer).toContainText('إلزام الصورة قرار مفتوح');
    const request = fresh.locator('tr').filter({ has: fresh.locator('strong:text-is("SCR-03")') });
    await expect(request).toContainText('الطلب أُرسل للمراجعة، وليس أنه اعتُمد');
    const inspection = fresh.locator('tr').filter({ has: fresh.locator('strong:text-is("SCR-06")') });
    await expect(inspection).toContainText('لا تعود الوحدة التالفة للكمية المتاحة');
    const reference = fresh.getByRole('region', { name: 'باللقطة في قلب. هل اعتمدنا ميزة المفضّلة؟' });
    await reference.getByText('شو بكتب في الجرد قبل ما أطلب التنفيذ؟', { exact: true }).press('Enter');
    await expect(reference).toContainText('دوّن ملاحظة، مش ميزة معتمدة');
    const template = fresh.locator('.code-container').filter({ has: fresh.getByRole('button', { name: 'نسخ نموذج Screen Inventory', exact: true }) });
    await expect(template.locator('pre code')).toContainText('[غير محسوم حتى يُعتمد]');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: هل جرد الشاشة يغطي الإجراء دون شروط مخترعة؟' });
    await expect(lab.locator('pre code')).toContainText('fields - required');
    await expect(lab.locator('pre code')).toContainText('photo-decision-unconfirmed');
    await expect(lab).toContainText('عند غياب نتيجة الفحص لا نفترض أن القطعة سليمة');
    await expect(lab.locator('pre code')).toContainText('duplicate-field');
    await expect(lab).toContainText('راجع شكل الجرد قبل مقارنة الحقول');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('a saved sequence lesson distinguishes accepting work from producing a usable result', async ({ page, context }) => {
    const slug = 'sequence-diagram-modeling';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: قبول الطلب لا يعني اكتمال تنفيذه' });
    await expect(example).toContainText('تظهر «قيد التجهيز»، لا «التقرير جاهز»');
    await expect(example).toContainText('تعذّر التجهيز» دون رابط تحميل وهمي');
    await expect(example).toContainText('اربط الحالتين بنفس الطلب');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: افحص ترتيب الرسائل قبل عرض النتيجة' });
    await expect(lab.locator('pre code')).toContainText('messages == expected');
    await expect(lab.locator('pre code')).toContainText('wrong-request');
    await expect(lab).toContainText('وصول نتيجة صالحة للواجهة ليس دليلًا على عرض الرابط للمستخدم');
    await expect(lab.locator('pre code')).toContainText('numeric-coverage');
    await expect(lab.locator('pre code')).toContainText('malformed-partial');
    await expect(lab).toContainText('completeness-unconfirmed');
    const source = lab.getByRole('link', { name: 'تنزيل ملف المختبر: sequence_message_lab.py', exact: true });
    const [download] = await Promise.all([fresh.waitForEvent('download'), source.press('Enter')]);
    expect(await readFile(await download.path())).toEqual(Buffer.from((await lab.locator('pre code').textContent())!, 'utf8'));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved activity diagram lesson distinguishes alternate and parallel branches and keeps damaged items unavailable', async ({ page, context }) => {
    const slug = 'activity-diagram';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: هل ينتظر المخطط مسارًا واحدًا أم المسارين؟' });
    await expect(example).toContainText('ولا ينتظر المسار الذي لم يُنفّذ');
    await expect(example).toContainText('المزامنة تنتظر الفرعين المطلوبين');
    await expect(example).toContainText('هذه ليست سياسة إضافية');
    const lesson = fresh.locator('#topic-12-activity');
    const code = lesson.locator('pre code').filter({ hasText: 'ReturnPhysically' });
    await expect(code).toContainText('لا والمهلة مفتوحة');
    await expect(code).toContainText('تسجيل المسؤول التلف دون زيادة الكمية المتاحة');
    await expect(code).toContainText('إعادة القطعة السليمة إلى الكمية المتاحة');
    await expect(lesson).toContainText('وين ندمج فرعي الفحص؟');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: متى تستمر بعد دمج أو مزامنة؟' });
    await expect(lab.locator('pre code')).toContainText('required.issubset(reached)');
    await expect(lab.locator('pre code')).toContainText('mixed-runs');
    await expect(lab).toContainText('وصول حدثين مكررين لا يكملها');
    await expect(lab.locator('pre code')).toContainText('text-completeness');
    await expect(lab.locator('pre code')).toContainText('both-but-partial');
    await expect(lab).toContainText('ليست دليل اكتمال');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved coding agent lesson keeps approval and review of existing edits readable offline', async ({ page, context }) => {
    const slug = 'ai-coding-agent';
    const route = `/learn/${slug}`;
    await page.goto(route);
    const version = await page.locator('.learning-activities').getAttribute('data-offline-content-version');
    expect(version).toMatch(/^\d+$/);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(Number(version));
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const exercise = fresh.getByRole('region', { name: 'تمرين: متى يراجع الوكيل ومتى يطلب إذنًا؟' });
    await expect(exercise).toContainText('وليس إذنًا بالنشر');
    await expect(exercise).toContainText('صلاحية الأداة لا تعني موافقة المستخدم');
    await expect(exercise).toContainText('Not Run');
    const review = fresh.getByRole('region', { name: 'تمرين: مين غيّر السطر؟ قارن قبل وبعد شغل الوكيل' });
    await expect(review).toContainText('هذا التغيير ظاهر في لقطة الفروقات');
    const solution = review.locator('details');
    const summary = solution.locator('summary');
    await expect(solution).not.toHaveAttribute('open', '');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(solution).toHaveAttribute('open', '');
    await expect(solution).toContainText('لا ترجع الملف كاملًا');
    await expect(solution).toContainText('Not Run');
    const lab = fresh.locator('#agent-staged-review-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('git ls-files --others --exclude-standard');
    await expect(lab).toContainText('ما في نموذج AI حقيقي هنا');
    await expect(lab.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر' })).toHaveAttribute('href', '#reader-outputs');
    await verifyNativeTrainingDownload(fresh, lab, 'agent_staged_review_lab.sh');
    const projectReview = lab.getByRole('group', { name: 'مراجعة مهمة وكيل من مشروعك' });
    const template = projectReview.getByRole('link', { name: 'نزّل قالب مراجعة مهمة مشروعك الفعلي', exact: true });
    await expect(template).toHaveAttribute('download', AGENT_TASK_PROJECT_FILENAME);
    await expect(projectReview.getByRole('link', { name: 'راجع الحالة المتكاملة للوكيل عند الاتصال' })).toHaveAttribute('href', '/learn#' + AGENT_TASK_REVIEW_ID);
    const [download] = await Promise.all([fresh.waitForEvent('download'), template.press('Enter')]);
    expect(download.suggestedFilename()).toBe(AGENT_TASK_PROJECT_FILENAME);
    expect(await readFile(await download.path(), 'utf8')).toBe(AGENT_TASK_PROJECT_TEXT);
    await expect(template).toBeFocused();
    const checkpoint = fresh.getByRole('region', { name: 'قبل ما تكمّل: شو ضاع من ملخص الجلسة؟' });
    await expect(checkpoint).toContainText('اقتراح غير معتمد');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', version!);
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('a saved authentication lesson distinguishes reading, verification, and authorization without a network', async ({ page, context }) => {
    const route = '/learn/auth-permissions';
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, 'auth-permissions');
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const exercise = fresh.getByRole('region', { name: 'تمرين: قرأت حمولة الرمز، فهل أثبتّ الهوية؟' });
    const details = exercise.locator('details');
    await details.locator('summary').press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(details.locator('summary')).toBeFocused();
    await expect(details).toContainText('يفحص الخادم التوقيع');
    await expect(details).toContainText('حتى رمز صالح لا يسمح تلقائيًا بفتح طلب زميل');
    const lab = fresh.locator('#auth-current-role-local-lab').locator('..');
    const code = lab.locator('pre code');
    await expect(code).toContainText('old-staff-claim');
    await expect(code).toContainText('disabled-staff');
    await expect(code).toContainText('actual = read_request(identity, request_id)');
    await expect(lab).toContainText('هذا فحص دالة سياسة فقط');
    await expect(lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true })).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
    await lab.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر' }).press('Enter');
    await expect(fresh).toHaveURL(route + '#reader-outputs');
    const outputs = fresh.getByRole('region', { name: 'المخرجات المطلوبة:' });
    await expect(outputs).toContainText('tests/test_auth_permissions.py');
    await outputs.getByRole('link', { name: 'ارجع للمختبر التدريبي في الشرح' }).press('Enter');
    await expect(fresh).toHaveURL(route + '#auth-current-role-local-lab');
    await expect(fresh.locator('#auth-current-role-local-lab')).toBeFocused();
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const scoped = fresh.locator('#auth-scoped-pages-proof').locator('..');
    await scoped.locator('summary').press('Enter');
    await expect(scoped.locator('details')).toContainText('نفس رمز وجسم 404');
    await expect(scoped.locator('pre code')).toContainText('"total": len(scoped)');
  });

  test('a saved PostgreSQL lesson still explains how to confirm the database target without applying migrations', async ({ page, context }) => {
    const route = '/learn/postgresql-database-setup';
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const check = fresh.getByRole('region', { name: 'قبل أي ترحيل: تأكّد إنك على القاعدة الصح' });
    await expect(check.locator('code')).toContainText('current_database()');
    const decision = check.locator('summary');
    await decision.press('Enter');
    await expect(decision).toBeFocused();
    await expect(check.getByText('لا تشغّل ترحيل.', { exact: true })).toBeVisible();
    await expect(check).toContainText('Not Run');
    const tls = fresh.getByRole('region', { name: 'تشفير الاتصال غير التحقّق من هوية الخادم' });
    await expect(tls).toContainText('يتحقّق من الشهادة واسم الخادم');
    const provider = fresh.getByRole('region', { name: 'كيف تختار اتصال التشغيل أو الترحيل في Supabase؟' });
    await expect(provider).toContainText('Session pooler');
    const lab = fresh.locator('#migration-unique-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('assert rows() == before and unique_indexes() == []');
    await expect(lab.locator('pre code')).toContainText('assert rows() == corrected');
    await expect(lab).toContainText('لا تختَر رقمًا عشوائيًا');
    await expect(lab).toContainText('لا يثبت ترحيل PostgreSQL أو Django أو Alembic');
    await expect(lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true })).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
    await lab.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر' }).press('Enter');
    await expect(fresh).toHaveURL(route + '#reader-outputs');
    const outputs = fresh.getByRole('region', { name: 'المخرجات المطلوبة:' });
    await expect(outputs).toContainText('docs/MIGRATION_STRATEGY.md');
    await outputs.getByRole('link', { name: 'ارجع للمختبر التدريبي في الشرح' }).press('Enter');
    await expect(fresh).toHaveURL(route + '#migration-unique-local-lab');
    await expect(fresh.locator('#migration-unique-local-lab')).toBeFocused();
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('postgresql-database-setup')!.contentVersion));
    const defaults=fresh.locator('#migration-default-unknown-proof').locator('..');
    await defaults.locator('summary').press('Enter');
    await expect(defaults.getByLabel('مخرجات ترحيل القيم المجهولة المتوقعة')).toContainText('unresolved IDs: [102]');
    await expect(defaults).toContainText('ما في دليل كمية للسجل 102');
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const uri = fresh.locator('#postgres-uri-encoding-proof').locator('..');
    await uri.locator('summary').press('Enter');
    await expect(uri.locator('details')).toContainText('لا تطبع الرابط الكامل');
    await expect(uri.locator('pre code')).toContainText('explicit URI: unchanged');
  });

  test('saving a lesson reuses immutable shell chunks but leaves an independent offline bundle', async ({ page, context }) => {
    await page.goto('/learn/project-idea-mvp');
    await waitForController(page);
    const shell = await page.evaluate(async () => {
      const index = await caches.open('ai-agents-shell-index-v2');
      const pointer = await (await index.match('/__ai_agents_offline_v2__/shell-active'))!.json();
      const cache = await caches.open(pointer.cacheName);
      const manifest = await (await cache.match('/__ai_agents_offline_v2__/shell/' + pointer.bundleId + '/manifest.json'))!.json();
      return { cacheName: pointer.cacheName as string, runtime: (manifest.assets as string[]).find(url => /webpack-[a-f0-9]+\.js$/.test(url)) };
    });
    expect(shell.runtime).toBeTruthy();
    const requested = new Set<string>();
    context.on('request', request => {
      if (request.serviceWorker()) requested.add(request.url());
    });
    await saveCurrentTopic(page);
    expect(requested.has(shell.runtime!)).toBe(false);
    const saved = await activeBundle(page, 'project-idea-mvp');
    expect(saved?.missingAssets).toEqual([]);
    expect(saved?.payload.contentVersion).toBe(getTopicLearningContent('project-idea-mvp')!.contentVersion);
    expect(saved?.manifest.assets).toContain(shell.runtime);
    await page.evaluate(cacheName => caches.delete(cacheName), shell.cacheName);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await disableHttpCache(context, fresh);
    expect((await fresh.goto('/learn/project-idea-mvp'))?.fromServiceWorker()).toBe(true);
    await expect(fresh.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
    await expect(fresh.locator('#mvp-journey-local-lab').locator('..').locator('pre code')).toContainText('product-test=not-run');
    await assertFreshSavedRevision(fresh, 'project-idea-mvp');
    await expect(fresh.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible();
  });

  test('an already-open reader reflects a save or removal from the same lesson in another tab', async ({ page, context }) => {
    const route = '/learn/project-idea-mvp';
    await page.goto(route + '#reader-explanation');
    await waitForController(page);
    const save = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
    await expect(save).toBeVisible();
    const other = await context.newPage();
    await other.goto(route);
    await saveCurrentTopic(other);
    const remove = { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true };
    await expect(page.getByRole('button', remove)).toBeVisible();
    await expect(page.getByText('تم حفظ الموضوع بنجاح للمطالعة بدون إنترنت', { exact: true })).toHaveCount(0);
    await other.getByRole('button', remove).click();
    await expect(save).toBeVisible();
    await expect(page).toHaveURL(route + '#reader-explanation');
  });

  test('an already-open saved page reflects a lesson saved or removed in another tab', async ({ page, context }) => {
    await page.goto('/saved');
    const empty = page.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' });
    await expect(empty).toBeVisible();
    const lesson = await context.newPage();
    await lesson.goto('/learn/project-idea-mvp');
    await waitForController(lesson);
    await saveCurrentTopic(lesson);

    const saved = page.locator('#saved-lesson-project-idea-mvp');
    await expect(saved).toBeVisible();
    await expect(empty).toBeHidden();

    const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await search.fill('project-idea-mvp');
    const otherLesson = await context.newPage();
    await otherLesson.goto(TOPIC);
    await saveCurrentTopic(otherLesson);
    await expect(page.getByText('المعروض: 1 من 2', { exact: true })).toBeVisible();
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('project-idea-mvp');
    await expect(page.locator('#saved-lesson-user-flow-modeling')).toBeHidden();

    await lesson.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true }).click();
    await expect(saved).toBeHidden();
    await expect(search).toHaveValue('project-idea-mvp');
    await expect(page.getByText('المعروض: 0 من 1', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'مسح البحث', exact: true }).click();
    await expect(page.locator('#saved-lesson-user-flow-modeling')).toBeVisible();

    await otherLesson.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true }).click();
    await expect(empty).toBeVisible();
    await expect(page).toHaveURL('/saved');
  });

  test('the offline home shell opens a lazy preview and searches full lesson text without an HTTP-cache copy', async ({ page, context }) => {
    await page.goto('/');
    await waitForController(page);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await fresh.addInitScript(() => {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
        cancel() {},
        speak(utterance: SpeechSynthesisUtterance) { document.documentElement.dataset.testUtterance = utterance.text; },
      } });
    });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto('/'))?.fromServiceWorker()).toBe(true);
    const preview = fresh.locator('.home-hero-actions').getByRole('button', { name: 'معاينة سريعة' });
    const coldSearch = fresh.locator('.site-header-sub button[aria-label="البحث"]');
    await expect(coldSearch).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    // Cold full-text lookup must work before any preview has loaded its shared catalog.
    await coldSearch.press('Enter');
    const coldInput = fresh.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await coldInput.fill('TOKEN_UNDECIDED');
    await expect(fresh.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/agent-skills');
    await coldInput.fill('');
    await coldInput.press('Escape');
    await preview.press('Enter');
    const dialog = fresh.getByRole('dialog', { name: 'اختيار فكرة المشروع وتحديد MVP' });
    await expect(dialog.getByRole('button', { name: 'إغلاق', exact: true })).toBeFocused();
    await fresh.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(preview).toBeFocused();
    const search = fresh.locator('.site-header-sub button[aria-label="البحث"]');
    await search.press('Enter');
    await fresh.getByRole('searchbox', { name: 'ابحث في المواضيع' }).fill('TOKEN_UNDECIDED');
    const result = fresh.locator('#topics article').filter({ has: fresh.locator('h3 a[href="/learn/agent-skills"]') });
    await expect(result).toHaveCount(1);
    await expect(result.locator('h3 a')).toHaveAttribute('href', '/learn/agent-skills');
    await result.getByRole('button', { name: 'الاستماع الصوتي للموضوع 26' }).click();
    await expect(fresh.locator('html')).toHaveAttribute('data-test-utterance', /توجيه وكيل البرمجة/);
    await expect.poll(() => fresh.evaluate(() => (document.documentElement.dataset.testUtterance ?? '').length)).toBeGreaterThan(1100);
    await fresh.getByRole('searchbox', { name: 'ابحث في المواضيع' }).fill('#٣١');
    const numbered = fresh.locator('#topics article.topic-card h3 a');
    await expect(numbered).toHaveCount(1);
    await expect(numbered).toHaveAttribute('href', '/learn/react-components-state');
    // Leave text-search mode, then reopen it without network or HTTP cache.
    const input = fresh.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await input.fill('');
    await expect(fresh.locator('#topics article.topic-card h3 a').first()).toHaveAttribute('href', '/learn/project-idea-mvp');
    await input.fill('QA-07');
    await expect(numbered).toHaveCount(1);
    await expect(numbered).toHaveAttribute('href', '/learn/integrated-project-qa');
    await input.fill('');
    await input.fill('TOKEN_UNDECIDED');
    await expect(numbered).toHaveCount(1);
    await expect(numbered).toHaveAttribute('href', '/learn/agent-skills');
    // The omitted goal is still available in the cached lazy full preview.
    await input.fill('مختبر ٥٨');
    await expect(numbered).toHaveAttribute('href', '/learn/project-portfolio-entry');
    await expect(fresh.locator('#topics [data-catalog-result="project-portfolio-entry:lab"]')).toHaveAttribute('href', '/learn/project-portfolio-entry#portfolio-latency-correctness-proof');
    const portfolio = fresh.locator('article.topic-card').filter({ has: fresh.locator('h3 a[href="/learn/project-portfolio-entry"]') });
    const portfolioPreview = portfolio.getByRole('button', { name: 'معاينة سريعة', exact: true });
    await portfolioPreview.press('Enter');
    const portfolioDialog = fresh.getByRole('dialog');
    await expect(portfolioDialog.getByText('إعداد docs/PORTFOLIO_ENTRY.md أو بطاقة شخصية تشرح المشروع ومساهمة الطالب وقراراته ونتائجه وحدوده مع دليل لكل رابط أو ادعاء قابل للقياس.', { exact: true })).toBeVisible();
    await expect(portfolioDialog.getByRole('group', { name: 'قائمة تحقق التطبيق' })).toContainText('توضح البطاقة حالة المشروع ولا تساوي النموذج الأولي بالنشر الكامل.');
    await portfolioDialog.getByRole('button', { name: 'إغلاق', exact: true }).press('Enter');
    await expect(portfolioPreview).toBeFocused();
  });

  test('the saved AI Studio lesson separates JSON syntax from missing category references', async ({ page, context }) => {
    const slug = 'google-ai-studio';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 360, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route + '#ai-studio-json-foreign-key'))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'تمرين: الملف JSON صحيح، ليش المعدّة بتختفي من الفلتر؟' });
    const sample = JSON.parse((await example.locator('pre code').textContent())!) as Array<{ id: string; categoryId: string }>;
    const categoryIds = new Set(['cat-01', 'cat-02']);
    expect(sample.every(record => typeof record.categoryId === 'string')).toBe(true);
    expect(sample.filter(record => !categoryIds.has(record.categoryId)).map(record => record.id)).toEqual(['eq-102']);
    expect(sample.filter(record => record.categoryId === 'cat-02')).toEqual([]);
    const solution = example.locator('details');
    await expect(solution).not.toHaveAttribute('open', '');
    await solution.locator('summary').press('Enter');
    await expect(solution.locator('summary')).toBeFocused();
    await expect(solution).toHaveAttribute('open', '');
    await expect(solution).toContainText('categoryId: cat-02');
    await expect(solution).toContainText('مش أي معرّف موجود بيكون التصحيح الصحيح');
    await expect(solution).toContainText('ولا واحد يثبت تشغيل قاعدة بيانات');
    const prompt = fresh.locator('article pre').filter({ hasText: 'In your first reply' });
    await expect(prompt).toContainText('do not generate records yet');
    await expect(prompt).toContainText('Only after I confirm those decisions');
    await expect(prompt).toContainText('In the generation reply, return only a valid raw JSON array');
    await assertFreshSavedRevision(fresh, slug);
    const localLabLink = fresh.getByRole('link', { name: 'مختبر محلي: افحص البيانات قبل استيرادها للواجهة', exact: true });
    await fresh.locator('#reader-example-index').press('Enter');
    await localLabLink.press('Enter');
    await expect(fresh.locator('#mock-data-review-local-lab')).toBeFocused();
    await expect(fresh.locator('[aria-labelledby="mock-data-review-local-lab"] pre code')).toContainText('sourceCategory !== row.categoryId');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test('the saved skills lesson distinguishes discovery, stale source and rule adherence', async ({ page, context }) => {
    const slug = 'agent-skills';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw Error('Clipboard denied'); } }, configurable: true });
    });
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 360, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route + '#skill-discovery-version-proof'))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'تمرين: اسم المهارة ظهر، هل الوكيل قرأ النسخة اللي عدّلتها؟' });
    await expect(example).toContainText('TOKEN_UNDECIDED');
    await expect(example).toContainText('بدون تعديل ملفات');
    const solution = example.locator('details');
    await expect(solution).not.toHaveAttribute('open', '');
    await solution.locator('summary').press('Enter');
    await expect(solution.locator('summary')).toBeFocused();
    await expect(solution).toHaveAttribute('open', '');
    await expect(solution.locator('li')).toHaveCount(3);
    await expect(solution.locator('li').nth(0)).toContainText('النسخة غير مؤكدة');
    await expect(solution.locator('li').nth(1)).toContainText('النسخة الخطأ');
    await expect(solution.locator('li').nth(2)).toContainText('النسخة الجديدة وصلت');
    await expect(example).toContainText('التجربة اليدوية لا تثبت اكتشافها تلقائيًا');
    const lab = fresh.locator('#skill-version-evidence-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('sha256(data).hexdigest()');
    await expect(lab).toContainText('بصمة ملف على جهازك لا تثبت التحميل');
    await verifyNativeTrainingDownload(fresh, lab, 'skill_evidence_lab.py');
    await expect(lab.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر' })).toHaveAttribute('href', '#reader-outputs');
    await expect(fresh.getByRole('heading', { name: '2. البرومبت، قاعدة المشروع، ولا مهارة؟', exact: true })).toBeVisible();
    const skill = fresh.locator('.code-container').filter({ hasText: 'SKILL.md (source; host loading is separate)' });
    await skill.getByRole('button', { name: 'نسخ المهارة' }).click();
    await skill.getByRole('button', { name: 'تحديد الكود للنسخ' }).click();
    const selected = await fresh.evaluate(() => window.getSelection()?.toString());
    expect(selected).toBe(await skill.locator('code').textContent());
    expect(selected).toContain('Do not use for database-only or documentation-only tasks');
    const brief = fresh.getByRole('region', { name: 'قالب تذكرة لوكيل يعمل في Worktree منفصل' });
    const wrapBrief = brief.getByRole('button', { name: /^لفّ السطور:/ });
    await wrapBrief.press('Enter');
    await expect(wrapBrief).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => brief.locator('pre').evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
    const copyBrief = brief.getByRole('button', { name: 'نسخ قالب الـ Brief', exact: true });
    await copyBrief.press('Enter');
    await expect(copyBrief).not.toHaveClass(/copied/);
    await brief.getByRole('button', { name: 'تحديد الكود للنسخ' }).press('Enter');
    const selectedBrief = await fresh.evaluate(() => window.getSelection()?.toString());
    expect(selectedBrief).toBe(await brief.locator('pre code').textContent());
    expect(selectedBrief).toContain('<forbidden_scope>');
    expect(selectedBrief).toContain('</brief>');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    const specScope = fresh.getByRole('region', { name: 'قبل تشغيل /to-spec: بدك مسودّة ولا نشر؟' });
    await expect(specScope).toContainText('ولا تنشئ تذكرة أو ملفًا');
    await expect(specScope).toContainText('مش دليل إن في تذكرة منشورة');
    const scope = fresh.getByRole('region', { name: 'قبل تشغيل /implement: حدّد التذكرة والفرع' });
    await expect(scope).toContainText('قبل مراجعة الكود الداخلية');
    await expect(scope).toContainText('لا تشغّل المهارة الأصلية');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test('the saved MCP lesson keeps the read-only distinction and non-runnable configuration offline', async ({ page, context }) => {
    const slug = 'mcp-protocol';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 360, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(`${route}#mcp-folder-scope-title`))?.fromServiceWorker()).toBe(true);
    const scope = fresh.getByRole('region', { name: 'المجلد محدّد. هل صار للقراءة فقط؟' });
    await scope.getByText('افتح قرار حدود الوصول', { exact: true }).press('Enter');
    await expect(scope.getByText('المجلد يحدد أين، والقراءة فقط تحدد ماذا.', { exact: true })).toBeVisible();
    const lab = fresh.locator('#mcp-tool-result-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('return "unknown-outcome"');
    await expect(lab).toContainText('اتصال MCP الحقيقي «لم يُشغّل»');
    await verifyNativeTrainingDownload(fresh, lab, 'mcp_evidence_lab.py');
    await expect(lab.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر' })).toHaveAttribute('href', '#reader-outputs');
    await expect(fresh.locator('.code-container').filter({ hasText: 'Illustrative JSON placeholders — not runnable' })).toContainText('PLACEHOLDER_VERIFIED_EXECUTABLE');
    await expect(fresh.getByText('اخترت المسار اليدوي', { exact: true })).toBeVisible();
    await expect(fresh.locator('.learning-activities')).toContainText('Not Run لا يلغي المخرج اليدوي');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    const authority=fresh.locator('#mcp-result-authority-proof').locator('..');
    await authority.locator('summary').press('Enter');
    await expect(authority.getByLabel('نتائج تفويض رد الأداة المتوقعة')).toContainText('claimed: approval-required');
    await expect(authority.locator('pre code')).toContainText('proposal != approved');
    await expect(authority).toContainText('مش كاشفًا عامًا لحقن التعليمات');
  });

  test('the saved Stitch lesson shows scoped, non-live connection configuration', async ({ page, context }) => {
    const slug = 'stitch-mcp-integration';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 360, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const article = fresh.locator('article').first();
    const code = article.locator('pre code').filter({ hasText: 'https://stitch.googleapis.com/mcp' });
    expect(JSON.parse(await code.innerText()).mcpServers.stitch.headers).toEqual({
      'X-Goog-Api-Key': '<YOUR_STITCH_API_KEY>',
    });
    await expect(article).toContainText('Do not enumerate other projects.');
    await expect(article).toContainText('ليس دليلًا على نجاح الاتصال');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    await fresh.locator('#reader-example-index').press('Enter');
    await fresh.getByRole('link', { name: 'مختبر محلي: هل الملف المسترجع هو مرجع التصميم المعتمد؟', exact: true }).press('Enter');
    await expect(fresh.locator('#stitch-handoff-local-lab')).toBeFocused();
    await expect(fresh.locator('[aria-labelledby="stitch-handoff-local-lab"] pre code')).toContainText('digest(record.asset) != APPROVED["digest"]');
  });

  test('the saved design lesson checks text contrast separately for default and hover', async ({ page, context }) => {
    const slug = 'design-md-spec';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 360, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route + '#design-md-contrast-state'))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: لون الزر من الوثيقة، بس هل النص مقروء بالحالتين؟' });
    const adjust = (byte: number) => {
      const n = byte / 255;
      return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
    };
    const weights = [0.2126, 0.7152, 0.0722];
    const ratio = (rgb: string) => 1.05 / (
      rgb.match(/\d+/g)!.slice(0, 3).map(Number).map(adjust).reduce((sum, value, i) => sum + value * weights[i], 0) + 0.05
    );
    const normal = example.locator('[data-contrast-state=default]');
    const hover = example.locator('[data-contrast-state=hover]');
    const normalRatio = ratio(await normal.locator('[aria-hidden=true]').evaluate(el => getComputedStyle(el).backgroundColor));
    const hoverRatio = ratio(await hover.locator('[aria-hidden=true]').evaluate(el => getComputedStyle(el).backgroundColor));
    expect(normalRatio).toBeLessThan(4.5);
    expect(hoverRatio).toBeGreaterThan(4.5);
    await expect(normal).toContainText(normalRatio.toFixed(2) + ':1');
    await expect(hover).toContainText(hoverRatio.toFixed(2) + ':1');
    const answer = example.locator('details');
    await answer.locator('summary').press('Enter');
    await expect(answer.locator('summary')).toBeFocused();
    await expect(answer).toContainText('مش إثباتًا لظهور مؤشر التركيز');
    await expect(example.getByRole('link', { name: /مرجع W3C/ })).toHaveAttribute('href', 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const evidence = fresh.getByRole('region', { name: 'معك لقطة للزر، شو بتقدر تثبت منها؟' });
    const summary = evidence.locator('summary');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(evidence.getByText('قيمة التوكن:')).toBeVisible();
    await expect(evidence).toContainText('UNKNOWN');
    await fresh.locator('#reader-example-index').press('Enter');
    await fresh.getByRole('link', { name: 'مختبر محلي: قِس تباين الزر في حالته الفعلية', exact: true }).press('Enter');
    await expect(fresh.locator('#design-contrast-local-lab')).toBeFocused();
    await expect(fresh.locator('[aria-labelledby="design-contrast-local-lab"] pre code')).toContainText('ratio >= LIMIT');
    const aliases = fresh.locator('#design-token-alias-proof').locator('..');
    await aliases.locator('summary').press('Enter');
    await expect(aliases).toContainText('تظل على اللون القديم');
    await expect(aliases.locator('pre code')).toContainText('--button-bg: var(--brand)');

    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test('the saved Next.js lesson keeps missing-record and failed-load states distinct', async ({ page, context }) => {
    const slug = 'nextjs-app-router';
    const route = `/learn/${slug}`;
    await page.goto(route);
    const version = await page.locator('.learning-activities').getAttribute('data-offline-content-version');
    expect(version).toMatch(/^\d+$/);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(Number(version));
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: المعدّة غير موجودة أم تعذّر تحميلها؟' });
    await expect(example).toContainText('المصدر أكد غياب المعدّة');
    await expect(example).toContainText('انقطاع الاتصال لا يثبت أن المعدّة غير موجودة');
    await expect(example).toContainText('إعادة المحاولة لنفس الرابط');
    const group = fresh.getByRole('region', { name: 'مثال: اسم المجلد مش دايمًا جزء من الرابط' });
    await group.getByText('شوف الرابط وكيف تكتشف التعارض', { exact: true }).press('Enter');
    await expect(group).toContainText('الملفان يعرّفان الرابط نفسه');
    const navigation = fresh.getByRole('region', { name: 'مثال: أي عداد يبقى بعد التنقل بين الصفحات؟' });
    const answer = navigation.locator('summary');
    await fresh.setViewportSize({ width: 320, height: 844 });
    const target = (await answer.boundingBox())!;
    expect(target.height).toBeGreaterThanOrEqual(44);
    expect(target.width).toBeGreaterThanOrEqual(44);
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(navigation.locator('details ul')).toContainText('يبقى عداد التخطيط 1');
    await expect(navigation.getByRole('link', { name: 'افتح مختبر التنقل الفعلي (يحتاج اتصالًا)' })).toHaveAttribute('href', '/learn/nextjs-navigation-practice/one');
    await expect(navigation).toContainText('ما في قياس سرعة في المختبر');
    const fileMap = navigation.getByRole('navigation', { name: 'خريطة ملفات مختبر التنقل' });
    await expect(fileMap.getByRole('link')).toHaveCount(4);
    const fileLink = fileMap.getByRole('link', { name: 'app/layout-lab/two/page.jsx', exact: true });
    await fileLink.press('Enter');
    await expect(fresh.locator('#next-layout-file-two')).toBeFocused();
    await expect(fresh.locator('#next-layout-file-two')).toBeInViewport();
    await navigation.getByRole('link', { name: 'ارجع لنفس الملف في الخريطة: app/layout-lab/two/page.jsx', exact: true }).press('Enter');
    await expect(fileLink).toBeFocused();
    await expect(fileLink).toBeInViewport();

    const packLink = navigation.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: next-layout-lab-sources.zip', exact: true });
    const [packDownload] = await Promise.all([fresh.waitForEvent('download'), packLink.press('Enter')]);
    expect(packDownload.suggestedFilename()).toBe('next-layout-lab-sources.zip');
    const files = inspectDownloadedSourcePack((await packDownload.path())!);
    expect([...files.keys()]).toEqual(['README.md', ...NEXT_LAYOUT_SOURCE_PACK.files.map(file => file.path)]);
    expect(files.get('README.md')).toBe(NEXT_LAYOUT_SOURCE_README);
    for (const [index, file] of NEXT_LAYOUT_SOURCE_PACK.files.entries()) {
      expect(files.get(file.path)).toBe(await navigation.locator('pre code').nth(index).textContent());
    }
    await expect(packLink).toBeFocused();

    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved Spec Kit lesson preserves the revision-change evidence boundary', async ({ page, context }) => {
    const slug = 'spec-kit-workflow';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(getTopicLearningContent(slug)!.contentVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.locator('#spec-change-impact-example').locator('..');
    const answer = example.locator(':scope > details');
    await expect(answer).not.toHaveAttribute('open', '');
    await answer.locator('summary').press('Enter');
    await expect(answer).toContainText('V2 لم يُشغّل بعد');
    await expect(example.locator('pre code')).toContainText('Status: Not Run');
    await expect(example.locator('pre code')).not.toContainText('BH-01');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    await expect(fresh.locator('#spec-trace-local-lab').locator('..').locator('pre code')).toContainText('product-test=not-run');
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved UX audit distinguishes rounded contrast from the actual threshold', async ({ page, context }) => {
    const slug = 'ui-ux-pro-max-review';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(getTopicLearningContent(slug)!.contentVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.locator('#ux-contrast-rounding-proof').locator('..');
    await expect(example.locator('[data-ux-contrast-sample]')).toHaveCount(4);
    await example.locator('summary').press('Enter');
    await expect(example.locator('summary')).toBeFocused();
    await expect(example.locator('details')).toContainText('4.4781:1');
    await expect(example.locator('details')).toContainText('4.5422:1');
    await expect(example.locator('pre code')).toContainText("ratio >= 4.5");
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved frontend plan distinguishes a green build from accepted task dependencies', async ({ page, context }) => {
    const slug = 'frontend-architecture-planning';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(expectedVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.locator('#frontend-task-readiness-example').locator('..');
    await expect(example.locator('details')).not.toHaveAttribute('open', '');
    await example.locator('summary').press('Enter');
    await expect(example.locator('details')).toContainText('المهمة 03 غير جاهزة.');
    await expect(example.locator('details ul')).toContainText('لم يُشغّل');
    await expect(example.locator('pre code')).toContainText('contract-review-stale');
    await expect(example.locator('pre code')).toContainText('card-tests=not-run');
    await expect(example).toContainText('task_readiness_lab.py');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved TypeScript lesson shows a runtime data check without requiring an API', async ({ page, context }) => {
    const slug = 'typescript-types';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: كتبت النوع، فهل فحصت البيانات فعلًا؟' });
    await expect(example).toContainText('افتراض النوع فقط');
    await expect(example.locator('pre code')).toContainText('availableQuantity < 0');
    await expect(example).toContainText('بدل التخمين أن المخزون صفر');
    const lab = fresh.locator('#ts-json-list-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('value.every(isCard)');
    await expect(lab).toContainText('لا فحص مترجم TypeScript');
    await expect(lab.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر' })).toHaveAttribute('href', '#reader-outputs');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const coverage=fresh.locator('#ts-status-map-proof').locator('..');
    await coverage.locator('summary').press('Enter');
    await expect(coverage).toContainText('constructor وtoString ما زالتا UNKNOWN');
    await expect(coverage.locator('pre code')).toContainText('satisfies Record<Status, string>');
    const projection = fresh.getByRole('region', { name: 'مختبر TypeScript: النوع يذكر حقلين، ليش JSON فيه ثلاثة؟' });
    await expect(projection.locator('pre.code-content code')).toContainText('const checked = full satisfies Card;');
    await expect(projection.locator('pre.code-content code')).toContainText('Synthetic objects only; API and permissions NOT RUN');
    await projection.locator('summary').press('Enter');
    await expect(projection).toContainText('الانتشار ينسخ الحقول الإضافية كذلك');

    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved React lesson simulates stale replies and explains keyboard hydration', async ({ page, context }) => {
    const slug = 'react-components-state';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await picker.locator('summary').press('Enter');
    await picker.getByRole('combobox').selectOption('react-search-practice');
    await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
    await expect(picker.getByRole('status')).toContainText('انحفظ موضعك');
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: ماذا لو وصل رد البحث القديم بعد الرد الجديد؟' });
    await expect(example).toContainText('الرد الذي يحمل آخر رقم');
    await expect(example).toContainText('بخطأ قديم بدل الرد');
    await expect(example).toContainText('لا يلغي عملية كتابة نفّذها الخادم');
    const firstHtml = fresh.getByRole('region', { name: 'مثال: فلتر ظاهر قبل ما يصير تفاعلي' });
    await expect(firstHtml).toContainText('ضمن HTML الأولي');
    const question = firstHtml.locator('summary');
    await expect(firstHtml.locator('details p')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(firstHtml.locator('details p')).toBeVisible();
    await expect(firstHtml.locator('details p')).toContainText('مش أثناء توليد العرض الأول');
    const shortcut = fresh.getByRole('region', { name: 'تمرين: متى نقدر نوعد الطالب إن اختصار الكيبورد شغّال؟' });
    await expect(shortcut).toContainText('معالج الاختصار');
    const shortcutAnswer = shortcut.locator('details');
    await expect(shortcutAnswer).not.toHaveAttribute('open', '');
    await shortcutAnswer.locator('summary').press('Enter');
    await expect(shortcutAnswer.locator('summary')).toBeFocused();
    await expect(shortcutAnswer).toContainText('aria-keyshortcuts');
    await expect(shortcutAnswer).toContainText('انتقال التركيز فعلًا إلى البحث');
    const offlinePicker = fresh.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    const resume = offlinePicker.getByRole('link', { name: 'تابع من: جرّب توصل ردود البحث بترتيب مختلف' });
    await resume.press('Enter');
    await expect(fresh).toHaveURL(/#react-search-practice$/);
    const practice = fresh.getByRole('region', { name: 'جرّب توصل ردود البحث بترتيب مختلف' });
    const steps = practice.getByText('اقرأ ترتيب الردود بدون تشغيل المحاكاة', { exact: true });
    await steps.press('Enter');
    await expect(steps).toBeFocused();
    await expect(steps.locator('..')).toContainText('الواجهة تتجاهل ردّ ١');
    await steps.press('Enter');
    const start = practice.getByRole('button', { name: 'ابدأ بحث «كام»', exact: true });
    await expect(start).toBeEnabled();
    await start.press('Enter');
    await practice.getByRole('button', { name: 'امسح البحث' }).press('Enter');
    await practice.getByRole('button', { name: 'وصّل الخطأ للطلب 1' }).press('Enter');
    await expect(practice.getByRole('group', { name: 'مع فحص رقم الطلب' })).toContainText('لا يوجد بحث نشط');
    await expect(practice.getByRole('group', { name: 'بدون فحص رقم الطلب' })).toContainText('تعذّر تحميل نتائج «كام»');
    const rows = fresh.getByRole('region', { name: 'جرّب تبديل الصفوف مع مفتاح React مختلف' });
    const byIndex = rows.getByRole('region', { name: 'المفتاح حسب الموقع' });
    const byId = rows.getByRole('region', { name: 'المفتاح حسب المعرّف' });
    for (const group of [byIndex, byId]) await group.getByRole('checkbox', { name: 'كاميرا BH-01' }).press('Space');
    await rows.getByRole('button', { name: 'بدّل ترتيب الصفوف' }).press('Enter');
    await expect(byIndex.getByRole('checkbox', { name: 'ميكروفون BH-02' })).toBeChecked();
    await expect(byId.getByRole('checkbox', { name: 'كاميرا BH-01' })).toBeChecked();
    await expect(byId.getByRole('checkbox', { name: 'ميكروفون BH-02' })).not.toBeChecked();
    const lab = fresh.locator('#' + REACT_ROW_SOURCE_PACK.anchor).locator('..');
    const pack = lab.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: ' + REACT_ROW_SOURCE_PACK.filename, exact: true });
    const [download] = await Promise.all([fresh.waitForEvent('download'), pack.press('Enter')]);
    expect(download.suggestedFilename()).toBe(REACT_ROW_SOURCE_PACK.filename);
    const files = inspectDownloadedSourcePack((await download.path())!);
    expect([...files.keys()]).toEqual(['README.md', 'app/page.jsx']);
    expect(files.get('app/page.jsx')).toBe(await lab.locator('pre code').nth(REACT_ROW_SOURCE_PACK.blockIndex).textContent());
    await expect(pack).toBeFocused();
    const nested = fresh.getByRole('region', { name: 'مختبر الحالة المتداخلة: نسخت الصف، ليش تغيّرت اللقطة السابقة؟' });
    await expect(nested.locator('pre code')).toContainText('details: { ...row.details, note: "updated" }');
    await expect(nested.locator('pre code')).toContainText('Local JavaScript objects only; React render and API NOT RUN');
    await nested.locator('summary').press('Enter');
    await expect(nested).toContainText('لقطة البداية تغيرت');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('mobile save ignores unrelated CSS preloads but rejects an applied stylesheet mismatch', async ({ page, context, request }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openTopic(page);
    await waitForController(page);

    // Use a real stylesheet from another route, like Next's route prefetcher.
    const current = await (await request.get(TOPIC)).text();
    const other = await (await request.get('/learn/production')).text();
    const cssURLs = (html: string) => [...html.matchAll(/href="(\/_next\/static\/css\/[^"]+)"/g)].map((match) => match[1]);
    const prefetched = cssURLs(other).find((path) => !cssURLs(current).includes(path));
    expect(prefetched).toBeTruthy();
    await page.evaluate((path) => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'style';
      link.href = path;
      document.head.append(link);
    }, prefetched!);

    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, TOPIC_SLUG);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.manifest.assets.map((asset) => new URL(asset, TEST_ORIGIN).pathname)).not.toContain(prefetched);

    // The same URL becomes part of the active document once applied. Treat it
    // as a coherence mismatch rather than quietly replacing the saved copy.
    await page.evaluate((path) => new Promise<void>((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = path;
      link.onload = () => resolve();
      link.onerror = () => reject(new Error('Failed to apply test stylesheet'));
      document.head.append(link);
    }), prefetched!);
    await page.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).click();
    await expectFailedSaveStatus(page, 30000);
    const tools = page.locator('[aria-label="أدوات قراءة الموضوع"]');
    await expect(tools.getByRole('alert')).toContainText('تعذّر التأكد من تطابق ملفات الدرس المفتوح');
    await expect(tools.getByRole('alert')).not.toContainText('نسخة الدرس المفتوحة تختلف');
    await expect(tools.getByRole('button', { name: 'أعد تحميل الدرس' })).toHaveAccessibleDescription(/أعد تحميل الصفحة وأنت متصل/);
    const retained = await activeBundle(page, TOPIC_SLUG);
    expect(retained?.pointer.bundleId).toBe(bundle?.pointer.bundleId);
    expect(retained?.missingAssets).toEqual([]);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(TOPIC))?.fromServiceWorker()).toBe(true);
    await expect(fresh.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(fresh.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible();
  });

  test('the saved Spec Kit lesson separates analysis from fixing code', async ({ page, context }) => {
    const slug = 'spec-kit-workflow';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: المواصفة طلبت زر إعادة المحاولة، وين راح من المهام؟' });
    await expect(example).toContainText('يبلغ عن المهمة المفقودة ولا يحرّر الملفات');
    await expect(example).toContainText('لكنه لا يضيف الزر للكود');
    const question = example.locator('summary');
    await expect(example.locator('details p')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.locator('details p')).toBeVisible();
    await expect(example.locator('details p')).toContainText('تقرير الاتساق لا يُغني عن اختبار السلوك');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved frontend exercise differentiates empty, no-match and failed requests', async ({ page, context }) => {
    const slug = 'frontend-incremental-implementation';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'تمرين: القائمة فاضية، ولا التحميل فشل؟' });
    const phrases = ['مش قاعدة البيانات كلها', 'اعرض «مسح الفلاتر»', 'إعادة المحاولة على نفس البحث والفلاتر'];
    for (const [index, summary] of (await example.locator('summary').all()).entries()) {
      const solution = summary.locator('..').locator('p');
      await expect(solution).toBeHidden();
      await summary.focus();
      await summary.press('Enter');
      await expect(solution).toBeVisible();
      await expect(solution).toContainText(phrases[index]);
    }
    await expect(example.locator('details')).toHaveCount(3);
    await expect(example).toContainText('فحص بيانات تمثيلية لا يثبت ربط API الحقيقي');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect(fresh.locator('#frontend-catalog-local-lab').locator('..').locator('pre code')).toContainText('Catalog state lab');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const lab = fresh.getByRole('region', { name: 'جرّب حالات تحميل الكتالوج وإعادة المحاولة' });
    await lab.getByRole('searchbox', { name: 'كلمة البحث' }).fill('كاميرا');
    await lab.getByRole('combobox', { name: 'التصنيف' }).selectOption('photo');
    await lab.getByRole('button', { name: 'ابدأ التحميل التمثيلي' }).press('Enter');
    await lab.getByRole('button', { name: 'أرسل ردًا فاشلًا تمثيليًا' }).press('Enter');
    await expect(lab.getByRole('status')).toContainText('العدد غير معروف');
    await lab.getByRole('button', { name: 'إعادة المحاولة لنفس البحث' }).press('Enter');
    await lab.getByRole('button', { name: 'أرسل ردًا ناجحًا تمثيليًا' }).press('Enter');
    await expect(lab.getByRole('list', { name: 'المعدات المطابقة' })).toContainText('BH-01');
    await expect(lab.getByRole('searchbox', { name: 'كلمة البحث' })).toHaveValue('كاميرا');
  });

  test('the saved user flow keeps the same pickup clock across authored and rendered diagrams', async ({ page, context }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page);
    expect(bundle?.manifest.complete).toBe(true);
    for (const diagram of ['flow', 'sequence']) {
      const svg = bundle?.payload.diagramSnapshots[diagram];
      expect(svg).toContain('48 ساعة من تاريخ بداية الطلب');
      expect(svg).not.toContain('اعتماد الطلب وبدء مهلة التسليم');
    }
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(TOPIC))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'تمرين: أي لحظة تبدأ منها مهلة الاستلام؟' });
    await expect(example).toContainText('لا تبدأ المهلة مبكرًا بسبب الموافقة');
    await expect(example).toContainText('لا تفترض أنها تعيد العدّ من جديد');
    await expect(example).toContainText('اتركها سؤالًا');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(TOPIC_SLUG)!.contentVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: تتبّع كل فرع حتى نتيجة مفهومة للمستخدم' });
    await expect(lab.locator('pre code')).toContainText('product-test=not-run');
    await expect(lab.locator('pre code')).toContainText('decision-unresolved');
    await expect(lab).toContainText('نقطتا توقف للرصد في هذا النموذج');
    await expect(lab.locator('pre code')).toContainText('missing-expected-edge');
    await expect(lab.locator('pre code')).toContainText('explicit-null');
    await expect(lab).toContainText('المسار المارّ به فقط');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved domain model distinguishes approval from a physical handover', async ({ page, context }) => {
    const slug = 'conceptual-domain-model';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    const expected = 'يُوثّق بمحضر عند التسليم الفعلي';
    expect(bundle?.payload.diagramSnapshots.architecture).toContain(expected);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: اعتماد الطلب ما يعني إن المعدّة تسلّمت' });
    await expect(example).toContainText('ما عندك محضر تسليم');
    await expect(example).toContainText('أي واحدة خرجت وأي واحدة رجعت تالفة');
    const authoredDiagram = fresh.locator('.code-container').filter({ has: fresh.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي' }) });
    await expect(authoredDiagram.locator('pre')).toContainText(expected);
    await expect(authoredDiagram.locator('pre code')).toContainText('(Student)<br/>المستعير');
    await assertFreshSavedRevision(fresh, slug);
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: هل العينة تثبت تعددية العلاقة؟' });
    await expect(lab.locator('pre code')).toContainText('rule-open');
    await expect(lab.locator('pre code')).toContainText('incomplete-sample');
    await expect(lab).toContainText('لا نستخرج قاعدة من العينة');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved ERD example distinguishes zero, unknown and negative quantities', async ({ page, context }) => {
    const slug = 'relational-erd-design';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: الكمية صفر غير الكمية المجهولة' });
    await expect(example).toContainText('لا نعرضها للطالب كأنها صفر');
    await expect(example).toContainText('يسمح بـ NULL في PostgreSQL');
    await expect(example.locator('pre')).toContainText('INTEGER NOT NULL CHECK (available_count >= 0)');
    await expect(example).toContainText('لا تعبّيه بصفر');
    const lab = fresh.locator('#erd-foreign-key-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('assert rows == expected_rows');
    await expect(lab).toContainText('لا نفترض إعداد SQLite الافتراضي');
    await expect(lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true })).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const oldReferences=fresh.locator('#erd-existing-reference-proof').locator('..');
    await oldReferences.locator('summary').press('Enter');
    await expect(oldReferences.getByLabel('مخرجات فحص المراجع المتوقعة')).toContainText("foreign_key_check: [('items', 2, 'categories', 0)]");
    await expect(oldReferences).toContainText('لا يصلح الصف القديم 2 تلقائيًا');
    const partialUnique = fresh.locator('#erd-partial-unique-proof').locator('..');
    await expect(partialUnique.locator('pre code')).toContainText("WHERE state IN ('held', 'out')");
    await partialUnique.locator('summary').press('Enter');
    await expect(partialUnique).toContainText('محاولة إعادة فتح 2 تُرفض');

    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved FastAPI lesson preserves strict and flexible contract results', async ({ page, context }) => {
    const slug = 'fastapi-backend';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(getTopicLearningContent(slug)!.contentVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.locator('#fastapi-strict-contract-proof').locator('..');
    await example.locator('summary').press('Enter');
    await expect(example.locator('details')).toContainText('المرن 200، والصارم 422');
    await expect(example.locator('pre code')).toContainText('assert called[before:]');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved Django lesson distinguishes model choices from database constraints', async ({ page, context }) => {
    const slug = 'django-backend';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(getTopicLearningContent(slug)!.contentVersion);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.locator('#django-choices-constraint-proof').locator('..');
    await example.locator('summary').press('Enter');
    await expect(example.locator('summary')).toBeFocused();
    await expect(example.locator('details')).toContainText('دون فحص النموذج');
    await expect(example.locator('pre code')).toContainText('assert Checked.objects.count() == 0');
    await expect(example.locator('details')).toContainText('النص الفارغ قيمة نصية مختلفة عن NULL');
    await expect(example.locator('pre code')).toContainText('NOT NULL: missing status rejected');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved API contracts lesson explains overlap between mutable offset pages', async ({ page, context }) => {
    const slug = 'backend-architecture-api-contracts';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    const savedBundle = await activeBundle(page, slug);
    expect(savedBundle?.manifest.complete).toBe(true);
    expect(savedBundle?.payload.contentVersion).toBe(expectedVersion);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: ليش شفت نفس المعدّة في صفحتين؟' });
    await expect(example).toContainText('104, 103');
    await expect(example).toContainText('103, 102');
    await expect(example.locator('pre')).toContainText('WHERE id < 104');
    await expect(example).toContainText('لا يغيّر عقد page');
    await expect(example).toContainText('المؤشر لا يجمّد البيانات');
    const lab = fresh.locator('#api-pagination-tie-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('assert ids(composite_third) == [101]');
    await expect(lab).toContainText('لا تدّعي عرض لقطة ثابتة');
    await expect(lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true })).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
    await lab.getByRole('link', { name: 'شوف مخرجات الدرس المرتبطة بالمختبر' }).press('Enter');
    await expect(fresh).toHaveURL(route + '#reader-outputs');
    const outputs = fresh.getByRole('region', { name: 'المخرجات المطلوبة:' });
    await expect(outputs).toBeFocused();
    await expect(outputs).toContainText('docs/API_CONTRACTS.md');
    await outputs.getByRole('link', { name: 'ارجع للمختبر التدريبي في الشرح' }).press('Enter');
    await expect(fresh).toHaveURL(route + '#api-pagination-tie-local-lab');
    await expect(fresh.locator('#api-pagination-tie-local-lab')).toBeFocused();
    const noBody = fresh.getByRole('region', { name: 'مثال: ردّ 204 نجح، بس ما في JSON' });
    await expect(noBody).toContainText('فشل تحليل نص فارغ لا يعني أن الحفظ فشل');
    await expect(noBody).toContainText('هذه تجربة تفسير الرد، لا اختبار حفظ حقيقي');
    await expect(noBody.locator('pre')).toContainText("if (response.status === 204) return { kind: 'saved-no-body' };");
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    const patchExample = fresh.getByRole('region', { name: 'قرّر معنى تحديث الحقل قبل كتابة المسار' });
    await expect(patchExample).toContainText('قارن القيمتين');
    await expect(patchExample.getByRole('link', { name: 'جرّب مقارنة الحفظ في محاضرة 14 (على الموقع عند الاتصال)' })).toHaveAttribute('href', '/learn/production/14#integration-field-patch-sequence');
    await expect(patchExample.getByRole('link', { name: 'انتقل لفحص تحديث حقلين في موضوع 45' })).toHaveAttribute('href', '/learn/frontend-backend-integration#integration-field-update-check');
    const review = fresh.locator('#api-request-contract-proof').locator('..');
    await review.locator('summary').press('Enter');
    await expect(review.locator('details')).toContainText('كل رفض ينتج');
    await expect(review.locator('pre code')).toContainText('assert draft is None');
    await expect(review).toContainText('لم يثبت HTTP');
    const calendar=fresh.locator('#api-calendar-date-proof').locator('..');
    await calendar.locator('summary').press('Enter');
    await expect(calendar.getByLabel('مخرجات عقد التاريخ المتوقعة')).toContainText('UTC date: 2027-01-01');
    await expect(calendar.locator('pre code')).toContainText('offset required');
    await expect(calendar).toContainText('قاعدة بيانات');
    const wall = fresh.getByRole('region', { name: 'مختبر الموعد: نفس الساعة المحلية ممكن ما تكون موجودة أو تصير مرتين' });
    await expect(wall.locator('pre code')).toContainText('if back == wall:');
    await expect(wall.locator('pre code')).toContainText('Historical fixture only; scheduling, HTTP and storage NOT RUN');
    await wall.locator('summary').press('Enter');
    await expect(wall).toContainText('الاختيار معلّق حتى يحدد المستخدم المقصود');
  });

  test('the UX blueprint reopens the field versus service error example offline', async ({ page, context }) => {
    const slug = 'ux-blueprint';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    const bundle = await activeBundle(page, slug);
    expect(bundle?.manifest.complete).toBe(true);
    expect(bundle?.payload.contentVersion).toBe(expectedVersion);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: بيّن الخطأ من غير ما تضيّع اللي كتبه المستخدم' });
    await expect(example).toContainText('دون إعادة كتابة السبب');
    await expect(example).toContainText('لا تعلّم المدة بأنها خاطئة');
    await expect(example).toContainText('لم تستطع التأكد من التسجيل');
    await expect(example).toContainText('لا يثبت وحده سلوك قارئ الشاشة');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: صحّح الخطأ واحتفظ بالمسودة' });
    await expect(lab.locator('pre code')).toContainText('if (locked) return;');
    await expect(lab).toContainText('زر التحقق يحاكي نتيجة ما زالت مجهولة');
    await expect(lab).toContainText('فحص API وحفظ قاعدة البيانات وسلوك قارئ الشاشة الحقيقي لم يُنفّذ هنا');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const snippet = await example.locator('pre code').textContent();
    const fixture = await context.newPage();
    await fixture.setContent(`<html lang="ar" dir="rtl"><body>${snippet}</body></html>`);
    const duration = fixture.getByRole('spinbutton', { name: 'مدة الاستعارة (أيام)' });
    await expect(duration).toHaveAttribute('aria-invalid', 'true');
    await expect(duration).toHaveAccessibleDescription('اختَر مدة من يوم واحد إلى ١٠ أيام.');
    await expect(duration).toHaveValue('12');
    const snapshot=fresh.locator('#ux-form-snapshot-proof').locator('..');
    await snapshot.locator('summary').press('Enter');
    await expect(snapshot.getByLabel('بيانات النموذج أثناء القفل')).toHaveText('{}');
    await expect(snapshot.locator('pre code')).toContainText('new FormData(form)');
    await expect(snapshot).toContainText('الخادم يحتاج تحققًا مستقلاً');
    const multivalue=fresh.locator('#ux-form-multivalue-proof').locator('..');
    await expect(multivalue.locator('pre code')).toContainText('data.getAll("category")');
    await multivalue.locator('summary').press('Enter');
    await expect(multivalue).toContainText('هذه حالة مختلفة عن القفل');

  });

  test('the saved Grill Me example asks one question per turn and marks proposals', async ({ page, context }) => {
    const slug = 'discovery-grill-me';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: '3. مثال BorrowHub: سؤال واحد في كل دور' });
    const turns = await example.locator('ol li').allTextContents();
    expect(turns).toHaveLength(4);
    expect(turns.map((turn) => turn.match(/؟/g)?.length)).toEqual([1, 1, 1, 1]);
    await expect(example).toContainText('كلمة «ممكن» ليست موافقة');
    await expect(example).toContainText('لا تضِف التوقيف إلى PRD كمتطلب مؤكد');
    await expect(fresh.getByRole('link', { name: 'مسودة سجل القرارات في صفحة القوالب' })).toHaveAttribute('href', '/templates#template-starters');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect(fresh.locator('#discovery-decision-local-lab').locator('..').locator('pre code')).toContainText('product-test=not-run');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved PRD example counts failures as well as fast searches', async ({ page, context }) => {
    const slug = 'prd-specification';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: كيف تراجع جملة «البحث لازم يكون سريع»؟' });
    await expect(example).toContainText('٩٥ محاولة على الأقل من أصل ١٠٠');
    await expect(example).toContainText('لا تحذف المحاولات الفاشلة من المقام');
    await expect(example).toContainText('السرعة تحقق الشرط لكن الأخطاء تتجاوز الحد');
    await expect(example).toContainText('يمر في هذه التجربة فقط');
    await expect(example).toContainText('بوصفه مقترحًا');
    await expect(fresh.getByRole('link', { name: 'مسودة تقرير مراجعة PRD' })).toHaveAttribute('href', '/templates#starter-prd-review');
    const sources = fresh.getByRole('region', { name: 'أي ملف يجاوب على أي سؤال؟' });
    await expect(sources).toContainText('وجود الشرط في الوثيقة مش دليل إنه انختبر');
    const question = sources.locator('summary');
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(sources.getByText(/سجّل الفارق مقابل المعيار المعتمد/)).toBeVisible();
    await assertFreshSavedRevision(fresh, slug);
    await expect(fresh.locator('#prd-acceptance-local-lab').locator('..').locator('pre code')).toContainText('product-test=not-run');
    await expect(fresh.locator('#prd-acceptance-local-lab').locator('..').locator('pre code')).toContainText('Boolean attempt ID');
    await expect(fresh.locator('#prd-acceptance-local-lab').locator('..')).toContainText('صحة السجل قبل الحكم');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved SRS distinguishes a stale page from overlapping requests', async ({ page, context }) => {
    const slug = 'srs';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    const onlineVersion = await page.locator('.learning-activities').getAttribute('data-offline-content-version');
    expect(onlineVersion).toMatch(/^\d+$/);
    await saveCurrentTopic(page);
    const saved = await activeBundle(page, slug);
    expect(saved?.manifest.complete).toBe(true);
    expect(String(saved?.payload.contentVersion)).toBe(onlineVersion);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: هل المشكلة صفحة قديمة أم طلبان متزامنان؟' });
    const scenarios = example.getByRole('listitem');
    await expect(scenarios).toHaveCount(2);
    await expect(scenarios.first()).toContainText('يعتمد النظام على التوفّر الحالي');
    await expect(scenarios.last()).toContainText('يتداخل تنفيذ الطلبين');
    await expect(scenarios.last()).toContainText('ينجح طلب واحد فقط');
    await expect(scenarios.last()).toContainText('لا يشترط الاختبار فوز طالب بعينه');
    await expect(example).toContainText('لا يثبت سلامة التزامن');
    const trace = fresh.getByRole('region', { name: 'من قرار المتطلبات إلى اختبار تقدر تراجعه' });
    await expect(trace.getByRole('listitem').last()).toContainText('لم يُشغّل');
    const summary = trace.locator('summary');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(trace.getByText(/سجّله كسؤال مفتوح/)).toBeVisible();
    await expect(trace.locator('pre code')).toContainText('[ID أو لم يُكتب]');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('srs')!.contentVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: اختبر حد الطلبين والرفض بدون تغيير السجل' });
    await expect(lab.locator('pre code')).toContainText('assert after == expected_rows');
    await expect(lab.locator('pre code')).toContainText('product-test=not-run');
    await expect(lab).toContainText('التحقق من العدد وحده لا يكشف استبدال سجل أو تغيير حالته');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved GitHub lesson compares PR bases and separates resolved markup from approved content', async ({ page, context }) => {
    const slug = 'github-docs-collaboration';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    const onlineVersion = await page.locator('.learning-activities').getAttribute('data-offline-content-version');
    expect(Number(onlineVersion)).toBeGreaterThan(0);
    await saveCurrentTopic(page);
    const cached = await activeBundle(page, slug);
    expect(cached?.manifest.complete).toBe(true);
    expect(cached?.payload.contentVersion).toBe(Number(onlineVersion));
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: ليش ظهر ملف PRD وأنا عدّلت SRS بس؟' });
    await expect(example).toContainText('يظهر SRS فقط');
    await expect(example).toContainText('يظهر PRD وSRS');
    await expect(example.locator('pre')).toContainText('git diff --name-only main...docs/srs-specification');
    await expect(example).toContainText('راجع محتوى Files changed');
    await expect(example.getByRole('link', { name: 'مرجع المقارنة في GitHub' })).toHaveAttribute('href', /docs\.github\.com/);
    const conflict = fresh.getByRole('region', { name: 'مثال: شلت علامات التعارض، بس هل حُلّ الخلاف؟' });
    await expect(conflict.locator('pre')).toContainText('<<<<<<< HEAD');
    await expect(conflict).toContainText('git diff --cached --check');
    await expect(conflict).toContainText('لا يختبر صحة القاعدة');
    const question = conflict.locator('summary');
    await expect(conflict.locator('details p')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(conflict.locator('details p')).toBeVisible();
    await expect(conflict.locator('details p')).toContainText('يتوقع إشعارًا واحدًا لا أكثر');
    const review=fresh.locator('#github-conflict-review-proof').locator('..');
    await expect(review.locator('pre code')).toContainText('git("show", ":docs/SRS.md")');
    await review.locator('summary').press('Enter');
    await expect(review).toContainText('لا يزال يقرأ النص المجهز القديم ويفشل');
    const revert = fresh.getByRole('region', { name: 'مختبر Git: ألغي تعديلًا غير معتمد، كيف أحافظ على شغل الفريق اللي بعده؟' });
    await expect(revert.locator('pre code')).toContainText('git("revert", "--no-edit", bad)');
    await expect(revert.locator('pre code')).toContainText('Local revert and synthetic merges only; push, deployment and product tests NOT RUN');
    await revert.locator('summary').press('Enter');
    await expect(revert).toContainText('لم نرجع كل الشجرة إلى الأصل');
    await expect(revert).toContainText('إعادة الدمج لا تستعيد الأثر المعكوس');
    await expect(revert.locator('pre code')).toContainText('git("revert", "--no-edit", "-m", "1", merged)');

    const readme = fresh.locator('article pre code').filter({ hasText: 'الفرع والوجهة التي شملها الفحص' });
    await expect(readme).toContainText('المرجع الذي راجعناه، أو لم يُفحص');
    await expect(fresh.getByRole('link', { name: 'راجع الفرق بين قاعدة التجاهل والتتبّع' }))
      .toHaveAttribute('href', '/learn/git-project-docs#git-ignore-tracked-title');
    const remote = fresh.getByRole('region', { name: 'مثال: حفظت commit، بس وين الفرع على GitHub؟' });
    await expect(remote.locator('pre')).toContainText('git ls-remote --exit-code origin refs/heads/docs/srs-specification');
    await expect(remote).toContainText('هذا لا يعني أنها اندمجت');
    await expect(remote).toContainText('لم يجد مرجعًا مطابقًا');
    await expect(remote).toContainText('لا تستنتج وجود الفرع أو غيابه');
    const remoteAnswer = remote.getByText('شو بكتب في التسليم إذا الفرع مش مؤكد؟', { exact: true });
    await remoteAnswer.press('Enter');
    await expect(remoteAnswer).toBeFocused();
    await expect(remoteAnswer.locator('..').locator('p')).toBeVisible();
    const afterMerge = remote.locator('#github-after-merge-snapshot');
    await afterMerge.press('Enter');
    await expect(afterMerge).toBeFocused();
    const mergeCase = afterMerge.locator('..');
    await expect(mergeCase).toContainText('الدمج السابق لا يشمل B');
    await expect(mergeCase).toContainText('لا تعتبر الدمج دليلًا على نشر الموقع');
    await verifyNativeTrainingDownload(fresh, fresh.locator('#github-local-remote-lab').locator('..'), 'git_local_lab.sh');
    await expect(fresh.locator('#github-local-remote-lab').locator('..')).toContainText('دفع B إلى وجهة الدفع الثانية');
    await expect(fresh.locator('#github-local-remote-lab').locator('..').locator('pre code')).toContainText('Both remote paths and file contents checked');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', onlineVersion!);
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('saved Use Case lesson preserves relation evidence and its exact PlantUML source', async ({ page, context }) => {
    const slug = 'use-case-diagram';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    await assertFreshSavedRevision(fresh, slug);
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: الإلزامي والمشروط حتى عند الرفض' });
    await expect(lab.locator('pre code')).toContainText('incomplete-trace');
    await expect(lab.locator('pre code')).toContainText('condition-unknown');
    await expect(lab).toContainText('فحص الأهلية إلزامي حتى لو انتهت المحاولة بالرفض');
    const source = fresh.getByRole('region', { name: 'الشرح الكامل' }).locator('pre code').filter({ hasText: '@startuml' }).first();
    const link = fresh.getByRole('link', { name: 'تنزيل مصدر PlantUML: borrowhub-use-case.puml', exact: true });
    const [download] = await Promise.all([fresh.waitForEvent('download', { timeout: 10000 }), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe('borrowhub-use-case.puml');
    expect(await readFile(await download.path(), 'utf8')).toBe(await source.textContent());
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('a newly saved rubric downloads its blank worksheet from the actual offline HTML without writing a rating', async ({ page, context }) => {
    const slug='project-idea-mvp';
    const route='/learn/'+slug;
    const sheet=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh=await context.newPage();
    await fresh.setViewportSize({width:320,height:800});
    await disableHttpCache(context,fresh);
    expect((await fresh.goto(route+'#reader-rubric'))?.fromServiceWorker()).toBe(true);
    const footer=fresh.locator('#reader-lab-evidence');
    const back=fresh.getByRole('link',{name:'ارجع لسجل المختبر وخطوة مشروعك'});
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(footer).toBeFocused();
    await footer.getByRole('link',{name:'افتح معايير هذا الدرس وورقة الدليل الفارغة',exact:true}).press('Enter');
    await expect(fresh.locator('#reader-rubric')).toBeFocused();
    const link=fresh.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true});
    const before=await fresh.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
    const [download]=await Promise.all([fresh.waitForEvent('download'),link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(sheet.filename);
    expect(await readFile(await download.path(),'utf8')).toBe(sheet.text);
    const print=rubricPrintSheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
    const printLink=fresh.getByRole('link',{name:'تنزيل ورقة دليل التقييم للطباعة: '+print.filename,exact:true});
    const [printDownload]=await Promise.all([fresh.waitForEvent('download'),printLink.press('Enter')]);
    expect(printDownload.suggestedFilename()).toBe(print.filename);
    expect(await readFile(await printDownload.path(),'utf8')).toBe(print.html);
    expect(await fresh.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
    expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });

  test('freshly saved quantity lab keeps the historical reference and hash command in actual offline HTML', async ({ page, context }) => {
    const route = '/learn/' + evidence.slug;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, evidence.slug))?.manifest.complete).toBe(true);
    const expectedVersion = await assertFreshSavedRevision(page, evidence.slug);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route + '#' + evidence.anchor))?.fromServiceWorker()).toBe(true);
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const toggle = fresh.locator('#reader-quantity-evidence');
    await toggle.press('Enter');
    await expect(toggle).toBeFocused();
    const record = toggle.locator('..');
    await expect(record).toContainText(evidence.scope);
    await expect(record).toContainText(evidence.hashHelp);
    const older=record.getByRole('group',{name:'مرجع التشغيل السابق'});
    await expect(older).toContainText(previous.sourceSha256);
    await expect(older).toContainText(previous.time);
    await expect(older).not.toContainText(evidence.sourceSha256);
    await expect(record).toContainText(evidence.sourceSha256);
    expect(await record.getByLabel('أمر التحقق من بصمة المصدر').textContent()).toBe(evidence.hashCommand);
    for(const paragraph of bridge.paragraphs)await expect(record.getByRole('group',{name:'ربط سجل التدريب بمعايير التقييم'})).toContainText(paragraph);
    await expect(record.getByRole('link',{name:'افتح معايير الدرس والورقة الفارغة'})).toHaveAttribute('href','#reader-rubric');
    expect(await record.getByLabel('المخرجات المرصودة من تشغيل المرجع').textContent()).toBe(evidence.observed);
    const comparison = record.getByText('شوف فرق وضع المفسّر (4 محاولات)', {exact:true});
    await comparison.press('Enter');
    const groups = record.getByRole('group',{name:'مقارنة وضع تشغيل المفسّر'});
    await expect(groups).toBeVisible();
    await expect(groups).toContainText(modes.time);
    await expect(groups.getByLabel('رسالة التوقف المرجعية')).toHaveText(modes.guardMessage);
    await expect(groups.locator('[data-quantity-mode-observation]')).toHaveCount(4);
    await comparison.press('Enter');
    await expect(groups).toBeHidden();
    await record.getByRole('link', { name: 'ارجع لكود المختبر المرجعي: ' + evidence.filename }).press('Enter');
    await expect(fresh.locator('#' + evidence.anchor)).toBeFocused();
    const link = fresh.getByRole('link', { name: 'تنزيل ملف المختبر: ' + evidence.filename, exact: true });
    const [download] = await Promise.all([fresh.waitForEvent('download'), link.press('Enter')]);
    expect(createHash('sha256').update(await readFile(await download.path())).digest('hex')).toBe(evidence.sourceSha256);
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('saved PlantUML source downloads work offline without the PlantUML renderer', async ({ page, context }) => {
    const slug = 'plantuml';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    await assertFreshSavedRevision(fresh, slug);
    const code = fresh.getByRole('region', { name: 'الشرح الكامل' }).locator('pre code').filter({ hasText: '@startuml' }).first();
    const link = fresh.getByRole('link', { name: 'تنزيل مصدر PlantUML: plantuml-intro.puml', exact: true });
    const [download] = await Promise.all([fresh.waitForEvent('download', { timeout: 10000 }), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe('plantuml-intro.puml');
    expect(await readFile(await download.path(), 'utf8')).toBe(await code.textContent());
    await expect(fresh.getByRole('region', { name: 'تجربة مراجعة: السهم يحدد الدور المقصود، مش الصلاحية الفعلية' })).toContainText('التصيير لم يُشغّل');
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved Mermaid lesson retains all three syntax and meaning cases', async ({ page, context }) => {
    const slug = 'mermaid-syntax';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 320, height: 800 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const section = fresh.getByRole('region', { name: 'تجربة: المخطط اتصيّر، بس هل القرار صحيح؟' });
    await expect(section.locator('pre code')).toHaveCount(3);
    await expect(section.locator('pre code').nth(1)).toContainText('Check -- No --> Continue');
    await expect(section.locator('pre code').nth(2)).toContainText('Check -- No --> Unavailable');
    const source = section.getByRole('link', { name: 'تنزيل مصدر المثال C: expected-meaning.mmd', exact: true });
    await expect(source).toHaveAttribute('download', 'expected-meaning.mmd');
    const [download] = await Promise.all([fresh.waitForEvent('download', { timeout: 10000 }), source.press('Enter')]);
    expect(download.suggestedFilename()).toBe('expected-meaning.mmd');
    expect(await readFile(await download.path(), 'utf8')).toBe(await section.locator('pre code').nth(2).textContent());
    await section.locator('summary').press('Enter');
    await expect(section.locator('details')).toContainText('هذا لا يثبت وجود حجز فعلي');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('the saved Git lesson distinguishes staged edits and checks ignored files by name', async ({ page, context }) => {
    const slug = 'git-project-docs';
    const route = `/learn/${slug}`;
    await page.goto(route);
    const expectedVersion = getTopicLearningContent(slug)!.contentVersion;
    await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await waitForController(page);
    await saveCurrentTopic(page);
    const saved = await activeBundle(page, slug);
    expect(saved?.manifest.complete).toBe(true);
    expect(saved?.payload.contentVersion).toBe(expectedVersion);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: عدّلت نفس الملف بعد git add. شو اللي بينحفظ؟' });
    await expect(example).toContainText('MM docs/SRS.md');
    await expect(example).toContainText('يعرض B فقط');
    await expect(example).toContainText('يعرض A فقط');
    await expect(example).toContainText('يدخل A في السجل المحلي ويبقى B');
    await expect(example.getByRole('button', { name: 'نسخ أوامر مقارنة التعديلين' })).toBeVisible();
    const ignore = fresh.getByRole('region', { name: /هل الملف صار خارج Git/ });
    await expect(ignore.locator('pre code')).toContainText('git ls-files -- .env.local .env.production');
    const summary = ignore.locator('summary');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(ignore).toContainText('Git يتتبّع الملف');
    await expect(ignore).toContainText('أبطله أو دوّره أولًا');
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: التجاهل والتتبع والتاريخ ثلاث حالات مختلفة' });
    await expect(lab.locator('pre code')).toContainText('git rm -q --cached -- .env.production');
    await expect(lab.locator('pre code')).toContainText('git ls-tree --name-only "$old"');
    await expect(lab).toContainText('هذا لا يمحو التاريخ');
    await verifyNativeTrainingDownload(fresh, lab, 'git_ignore_history_lab.sh');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('the saved QA lesson retains its keyboard defect report and retest limits on mobile', async ({ page, context }) => {
    const slug = 'integrated-project-qa';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: زر التأكيد يعمل باللمس لكن لوحة المفاتيح تتجاوزه' });
    await expect(example).toContainText('بلاغ افتراضي');
    await expect(example).toContainText('المتوقع والفعلي');
    await expect(example).toContainText('لا يثبت حفظ الطلب في قاعدة البيانات');
    const filteredRun = fresh.getByRole('region', { name: 'مثال: ١٢ اختبار نجحوا، بس الحالة المطلوبة ما انشغّلت' });
    await expect(filteredRun.locator('dd').first()).toContainText('12 passed');
    await filteredRun.locator('summary').press('Enter');
    await expect(filteredRun.locator('details p').first()).toBeVisible();
    await expect(filteredRun.locator('details')).toContainText('QA-07: Not Run');
    const toc = fresh.getByRole('navigation', { name: 'داخل الموضوع' });
    await toc.getByRole('link', { name: 'مصطلحات هذا الدرس', exact: true }).press('Enter');
    const terms = fresh.getByRole('region', { name: 'مصطلحات هذا الدرس' });
    await expect(fresh).toHaveURL(route + '#reader-glossary-title');
    await expect(terms.getByRole('heading')).toBeFocused();
    await expect(terms).toContainText('الحالة المستبعَدة بفلتر ممكن ما تظهر في القائمة أصلًا');
    await expect(terms).toContainText('رابط «في القاموس» يفتح صفحة ثانية ويحتاج اتصالًا');
    const skippedTerm = terms.getByRole('link', { name: 'Skipped في القاموس', exact: true });
    await expect(skippedTerm).toHaveAttribute('aria-disabled', 'true');
    await expect(skippedTerm).not.toHaveAttribute('href', /.+/);
    await assertFreshSavedRevision(fresh, slug);
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const names = fresh.locator('#qa-row-action-name-proof').locator('..');
    await names.locator('summary').press('Enter');
    await expect(names.locator('details')).toContainText('في الفحص العام بالاسم يوجد تطابقان');
    await expect(names.locator('pre code')).toContainText('aria-labelledby="action-2 cam-2"');
  });

  test('the Redis stale-cache timeline remains readable on a saved lesson without a connection', async ({ page, context }) => {
    const slug = 'redis-optional-infrastructure';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: متى يظهر اسم الفئة القديم رغم تحديث قاعدة البيانات؟' });
    await expect(example.getByRole('listitem')).toHaveCount(3);
    await expect(example).toContainText('قد ترجع الزيارة «معدات التصوير» رغم نجاح الحفظ');
    await expect(example).toContainText('لا تضمن أن كل قراءة تعكس آخر تعديل');
    const lab = fresh.locator('#cache-aside-clock-local-lab').locator('..');
    await expect(lab.locator('pre code')).toContainText('assert at60 == ("Camera and lenses", "miss", 2)');
    await expect(lab).toContainText('ما اختبرنا Redis الحقيقي أو التزامن');
    await expect(lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true })).toHaveAttribute('download', LOCAL_LAB_LOG_FILENAME);
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const late = fresh.locator('#cache-late-refill-proof').locator('..');
    await late.locator('summary').press('Enter');
    await expect(late.locator('details')).toContainText('المفتاح القديم ما زال موجودًا');
    await expect(late.locator('pre code')).toContainText('removed = cache.pop(a_key)');
  });

  test('reopens the N+1 query-count example offline with the original limitations', async ({ page, context }) => {
    const slug = 'database-performance-engineering';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    const expectedVersion = await assertFreshSavedRevision(page, slug);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'مثال: لماذا تتحول ٢٠ معدّة إلى ٢١ استعلامًا؟' });
    await expect(example).toContainText('عند عرض ٥ معدات يصبح العدد ٦، وعند عرض ٢٠ يصبح ٢١');
    await expect(example).toContainText("select_related('category')");
    await expect(example).toContainText('عدد أقل لا يثبت زمنًا أقل');
    await example.getByRole('link', { name: 'جرّب عدّ الاستعلامات فعليًا في مختبر محلي' }).press('Enter');
    const lab = fresh.getByRole('region', { name: 'مختبر N+1: قِس عدد الاستعلامات وقارن النتائج بنفسك' });
    await expect(lab.getByRole('heading')).toBeFocused();
    await expect(lab.locator('pre code')).toContainText('db.set_trace_callback(queries.append)');
    await expect(lab).toContainText('لا تستنتج سرعة شاشة أو تحسّنًا في PostgreSQL');
    await lab.getByRole('link', { name: 'ارجع للمثال الخاص بتحميل العلاقات في ORM' }).press('Enter');
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(fresh.locator('.learning-reader-header time')).toHaveAttribute('datetime', /^PT[1-9]\d*M$/);
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(expectedVersion));

    const indexLab = fresh.locator('#db-index-plan-proof').locator('..');
    await indexLab.locator('summary').press('Enter');
    await expect(indexLab.locator('details')).toContainText('خطوة الترتيب المؤقت تبقى');
    await expect(indexLab.locator('pre code')).toContainText('assert rows == expected');
    const literalSearch = fresh.locator('#db-literal-like-proof').locator('..');
    await expect(literalSearch.locator('pre code')).toContainText("ESCAPE '!'");
    await literalSearch.locator('summary').press('Enter');
    await expect(literalSearch).toContainText('السجل 9 اسمه NULL');
    const pooled = fresh.getByRole('region', { name: 'مختبر الأداء: عندي p95 لكل مجموعة، هل متوسطهما هو p95 الكلي؟' });
    await expect(pooled.locator('pre code')).toContainText('pooled = p95(combined)');
    await pooled.locator('summary').press('Enter');
    await expect(pooled).toContainText('109/110');
    await expect(pooled).toContainText('95/110');
    await expect(pooled).toContainText('p95 الكلي غير مؤكّد');

  });

  test('reopens the neutral prototype usability test example on mobile offline', async ({ page, context }) => {
    const slug = 'interactive-prototype';
    const route = `/learn/${slug}`;
    await page.goto(route);
    await waitForController(page);
    await saveCurrentTopic(page);
    expect((await activeBundle(page, slug))?.manifest.complete).toBe(true);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
    const example = fresh.getByRole('region', { name: 'تمرين إرشادي: هل يجد المستخدم طريقه بعد بحث بلا نتائج؟' });
    await expect(example).toContainText('أعطِ الهدف، لا خطوات الحل');
    await expect(example).toContainText('أكمل بمساعدة');
    await expect(example).toContainText('لا تثبت أن البحث الفعلي يعمل');
    const matrix = fresh.getByRole('region', { name: /^جدول: .*مصفوفة فحص الرحلات/ });
    await expect(matrix).toHaveAccessibleDescription(/أعمدة إضافية/);
    await expect(matrix.getByRole('row').filter({ hasText: 'إرسال الطلب للمراجعة' })).toContainText('قيد المراجعة');
    await expect(matrix.getByRole('row').filter({ hasText: 'الموافقة وانتظار الاستلام' })).toContainText('مهلة الاستلام: القاعدة ٦');
    await expect(matrix.getByRole('row').filter({ hasText: 'الموافقة وانتظار الاستلام' })).toContainText('لا تعتبر الإرسال أو الموافقة نقطة البداية من دون توثيق');
    await expect(fresh.getByRole('link', { name: 'افتح تمرين تحديد بداية مهلة الاستلام' })).toHaveAttribute('href', '/borrowhub#borrowhub-case-pickup-start-unknown');
    await expect(matrix.getByRole('row').filter({ hasText: 'تأكيد التسليم الفعلي' })).toContainText('القاعدة ٧');
    await expect(matrix).not.toContainText('صدور رمز الاستلام');
    await matrix.focus();
    await matrix.press('ArrowLeft');
    await expect.poll(() => matrix.evaluate(el => el.scrollLeft)).toBeLessThan(0);
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(slug)!.contentVersion));
    const lab = fresh.getByRole('region', { name: 'مختبر محلي: الإلغاء والرجوع إلى نفس سياق الرحلة' });
    await expect(lab.locator('pre code')).toContainText('dialog.close("cancel")');
    await expect(lab).toContainText('إلغاء طلب مرسل إجراء آخر');
    await expect(lab).toContainText('بقي فلتر الكاميرات');
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('searches local lesson titles, slugs and exact numbers without an internet connection', async ({ page, context }) => {
    const firstLesson = '/learn/project-idea-mvp';
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    await page.goto(firstLesson);
    await saveCurrentTopic(page);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 375, height: 780 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto('/saved'))?.fromServiceWorker()).toBe(true);

    const search = fresh.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    const results = fresh.getByRole('search', { name: 'المحفوظات' }).getByRole('status');
    const links = fresh.getByRole('link', { name: /^قراءة الدرس :/ });
    await expect(search).toHaveAccessibleDescription(/Enter.*Escape/);
    await expect(search).toHaveAttribute('aria-keyshortcuts', 'Enter Escape');
    await search.scrollIntoViewIfNeeded();
    await expect(search).toBeInViewport();
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
    await expect(links).toHaveCount(2);
    for (const slug of ['user-flow-modeling', 'project-idea-mvp']) {
      const title = fresh.locator(`#saved-lesson-${slug}`);
      const read = title.locator('xpath=ancestor::article[1]').getByRole('link', { name: /^قراءة الدرس :/ });
      await expect(read).toHaveAccessibleName(`قراءة الدرس : ${await title.innerText()}`);
      await expect(read).toHaveAttribute('href', `/learn/${slug}`);
    }
    await expect(results).toHaveText('المعروض: 2 من 2');

    for (const [term, direction] of [
      ['نَمْذَجَة', 'rtl'], ['user flow model', 'ltr'], ['٨'], ['۰۸'], ['درس ۰۸', 'rtl'], ['#٨'],
    ] as const) {
      await search.fill(term);
      await expect(results).toHaveText('المعروض: 1 من 2');
      await expect(links).toHaveAttribute('href', TOPIC);
      if (direction) {
        await expect(search).toHaveCSS('direction', direction);
        const icon = search.locator('..').locator('svg[aria-hidden="true"]');
        const fieldBox = (await search.boundingBox())!;
        expect((await icon.boundingBox())!.x).toBeGreaterThanOrEqual(fieldBox.x + fieldBox.width);
      }
    }

    for (const term of ['٠', 'ما في كلمة زي هيك']) {
      await search.fill(term);
      await expect(fresh.getByRole('heading', { name: 'ما في درس محفوظ مطابق' })).toBeVisible();
      await expect(results).toHaveText('المعروض: 0 من 2');
      await expect(links).toHaveCount(0);
      await search.press('Control+Enter');
      await expect(search).toBeFocused();
      await search.press('Enter');
      const reset = fresh.getByRole('button', { name: 'امسح البحث واعرض القائمة' });
      await expect(reset).toBeFocused();
      await expect(reset).toBeInViewport();
      await expect(search).toHaveValue(term);
      await expect(fresh).toHaveURL('/saved');
    }
    await expect(fresh.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toHaveCount(0);
    const noResults = fresh.getByRole('heading', { name: 'ما في درس محفوظ مطابق' }).locator('..');
    await expect(noResults).toContainText('البحث هون في نسخ هذا المتصفح، مش في فهرس الدورة');
    const onlineCatalog = noResults.getByRole('link', { name: 'تصفّح فهرس الدورة على الموقع' });
    // Chromium's newly opened page may not dispatch an offline event until the
    // connection changes while that page is open (its requests already fail).
    await context.setOffline(false);
    await context.setOffline(true);
    await expect(onlineCatalog).toHaveCount(0);
    await expect(noResults).toContainText('لفتح فهرس الدورة، اتصل بالإنترنت أولًا');
    await context.setOffline(false);
    await expect(onlineCatalog).toHaveAttribute('href', '/learn');
    expect((await onlineCatalog.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(search).toHaveValue('ما في كلمة زي هيك');
    await context.setOffline(true);
    await expect(onlineCatalog).toHaveCount(0);
    const reset = noResults.getByRole('button', { name: 'امسح البحث واعرض القائمة' });
    expect((await reset.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await reset.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('');
    await expect(links).toHaveCount(2);
    await expect(results).toHaveText('المعروض: 2 من 2');
    await expect(noResults).toHaveCount(0);

    await search.fill('ما في كلمة زي هيك');
    await search.press('Escape');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('');
    await expect(links).toHaveCount(2);

    await search.fill('user flow model');
    await fresh.getByRole('button', { name: 'مسح البحث', exact: true }).press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('');
    await expect(links).toHaveCount(2);

    await search.fill('project-idea-mvp');
    await expect(links).toHaveAttribute('href', firstLesson);
    await search.press('Enter');
    await expect(links).toBeFocused();
    await expect(fresh).toHaveURL(/\/saved$/);
    await links.press('Enter');
    await expect(fresh).toHaveURL(new RegExp(`${firstLesson}$`));
    await expect(fresh.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();

    const directCopy = fresh.getByRole('link', { name: 'اعرض نسخة هذا الدرس في المحفوظات', exact: true });
    await expect(directCopy).toHaveAttribute('href', '/saved#saved-lesson-project-idea-mvp');
    const savedDocument = fresh.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === '/saved');
    await directCopy.press('Enter');
    expect((await savedDocument).fromServiceWorker()).toBe(true);
    await expect(fresh).toHaveURL(/\/saved#saved-lesson-project-idea-mvp$/);
    const title = fresh.locator('#saved-lesson-project-idea-mvp');
    await expect(title).toBeFocused();
    await expect(title).toBeInViewport();
    await expect(links).toHaveCount(2);
    await fresh.keyboard.press('Tab');
    const matchingCard = title.locator('xpath=ancestor::article[1]');
    // The existing per-card version explanation precedes the read action.
    await expect(matchingCard.getByRole('link', { name: /^كيف أقرأ رقم الإصدار؟/ })).toBeFocused();
    await fresh.keyboard.press('Tab');
    const matchingRead = matchingCard.getByRole('link', { name: /^قراءة الدرس :/ });
    await expect(matchingRead).toBeFocused();
    await matchingRead.press('Enter');
    await expect(fresh).toHaveURL(new RegExp(`${firstLesson}$`));
    await context.setOffline(false);
    await fresh.goto('/saved');
    await search.fill('ما في كلمة زي هيك');
    await onlineCatalog.press('Enter');
    await expect(fresh).toHaveURL('/learn');
    await expect(fresh.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('a direct saved-lesson link offers the exact online lesson, not a new saved copy', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/saved#saved-lesson-user-flow-modeling');
    const notice = page.getByText('ما في نسخة محفوظة تطابق هذا الرابط', { exact: false });
    await expect(notice).toBeVisible();
    const recovery = page.getByRole('region', { name: 'النسخة المطلوبة مش موجودة هون' });
    const catalogTitle = recovery.locator('#saved-missing-copy-catalog');
    await expect(catalogTitle.locator('bdi[dir="auto"]')).toHaveText('نمذجة مسارات تدفق المستخدم (User Flow)');
    await expect(recovery).toHaveAccessibleDescription(/عنوان الدرس حسب الفهرس المفتوح.*ظهور العنوان ما يعني إن في نسخة محفوظة هون/);
    await expect(recovery).toBeFocused();
    await expect(recovery).toBeInViewport();
    await expect(page.locator('#saved-lesson-user-flow-modeling')).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toBeVisible();
    const read = page.getByRole('link', { name: 'افتح نفس الدرس على الموقع', exact: true });
    await expect(read).toHaveAttribute('href', '/learn/user-flow-modeling');
    await expect(read).toHaveAccessibleDescription(/للقراءة من الموقع فقط.*انتظر تأكيد الحفظ/);
    expect((await read.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const setup = page.getByRole('link', { name: 'افتح أدوات حفظ نفس الدرس', exact: true });
    await expect(setup).toHaveAccessibleDescription(/ما بحفظ الدرس تلقائيًا/);
    expect((await setup.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Tab');
    await expect(read).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(setup).toBeFocused();
    await context.setOffline(true);
    await expect(notice).toBeVisible();
    await expect(read).toHaveCount(0);
    await expect(setup).toHaveCount(0);
    await expect(recovery.getByRole('status')).toContainText('أنت بدون اتصال');
    await expect(catalogTitle).toBeVisible();
    await expect(recovery).toBeFocused();
    await context.setOffline(false);
    await expect(setup).toBeFocused();

    await context.setOffline(true);
    await expect(recovery).toBeFocused();
    // Even an empty verified library can search public catalog guidance.
    // This native search input now precedes the guide in the tab order.
    const emptySearch = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await expect(emptySearch).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(emptySearch).toBeFocused();
    await page.keyboard.press('Tab');
    const guide = page.getByRole('link', { name: 'افتح دليل تجربة الدرس بدون نت', exact: true });
    await expect(guide).toBeFocused();
    await context.setOffline(false);
    await expect(read).toBeVisible();
    await expect(guide).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await read.press('Enter');
    await expect(page).toHaveURL(/\/learn\/user-flow-modeling$/);
    await page.goBack();
    await expect(page).toHaveURL('/saved#saved-lesson-user-flow-modeling');
    await expect(notice).toBeVisible();
    await expect(page.locator('#saved-lesson-user-flow-modeling')).toHaveCount(0);
    await setup.press('Enter');
    await expect(page).toHaveURL('/learn/user-flow-modeling#reader-save-tools');
    await expect(page.locator('#reader-save-tools')).toBeFocused();
    await expect(page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeVisible();
  });

  test('an unknown saved-lesson fragment never creates a dead online destination', async ({ page }) => {
    await page.goto('/saved#saved-lesson-constructor');
    await expect(page.getByText('ما في نسخة محفوظة تطابق هذا الرابط', { exact: false })).toBeVisible();
    await expect(page.locator('#saved-missing-copy-catalog')).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'افتح نفس الدرس على الموقع', exact: true })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'افتح أدوات حفظ نفس الدرس', exact: true })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true })).toBeVisible();
  });

  test('a saved-lesson link points back to its original browser profile without claiming to move the copy', async ({ page, browser, baseURL }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const route = '/saved#saved-lesson-user-flow-modeling';
    await page.goto(route);
    await expect(page.locator('#saved-lesson-user-flow-modeling')).toBeVisible();

    const separateProfile = await browser.newContext({ baseURL, viewport: { width: 360, height: 800 } });
    try {
      const other = await separateProfile.newPage();
      await other.goto(route);
      await expect(other.locator('#saved-lesson-user-flow-modeling')).toHaveCount(0);
      await expect(other.getByText('ما في نسخة محفوظة تطابق هذا الرابط', { exact: false })).toContainText('ملف المتصفح الحالي');
      await expect(other.getByText('ما في نسخة محفوظة تطابق هذا الرابط', { exact: false })).toContainText('الرابط بحدّ ذاته ما بينقل النسخة');
      await expect(other.locator('#saved-missing-copy-catalog')).toContainText('نمذجة مسارات تدفق المستخدم');
      await expect(page.locator('#saved-lesson-user-flow-modeling')).toBeVisible();
    } finally {
      await separateProfile.close();
    }
  });

  test('an unverified reader opens exact offline help without losing the saved copy', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      const open = CacheStorage.prototype.open;
      CacheStorage.prototype.open = function (name: string) {
        if (location.pathname.startsWith('/learn/') && name === 'ai-agents-topic-index-v2' &&
            sessionStorage.getItem('test-reader-index-denied') === 'yes') {
          return Promise.reject(new DOMException('Blocked reader index in test', 'SecurityError'));
        }
        return open.call(this, name);
      };
    });
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const original = await activeBundle(page);
    expect(original?.manifest.complete).toBe(true);
    await page.evaluate(() => sessionStorage.setItem('test-reader-index-denied', 'yes'));
    await page.reload();

    const toolbar = page.getByRole('group', { name: 'قسم حفظ نسخة الدرس' });
    await expect(toolbar.getByRole('button', { name: /^حالة الحفظ غير مؤكدة/ })).toBeVisible();
    const help = toolbar.getByRole('link', { name: 'شو يعني الحفظ غير مؤكد؟', exact: true });
    expect((await help.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await help.focus();
    await context.setOffline(true);
    await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
    await help.press('Enter');
    await expect(page).toHaveURL(TOPIC,{timeout:3000});
    await expect(help).toBeFocused();
    await expect(help).toHaveAttribute('aria-disabled','true');
    await expect(help).not.toHaveAttribute('href');
    await expect(help).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
    await expect(toolbar.getByRole('button', { name: /^حالة الحفظ غير مؤكدة/ })).toBeDisabled();
    await expect(page.getByRole('region',{name:'الشرح الكامل'})).toBeVisible();
    await context.setOffline(false);
    await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
    await expect(help).toBeFocused();
    await expect(help).toHaveAttribute('href','/faq#faq-question-offline-unverified');
    await help.press('Enter');
    await expect(page).toHaveURL('/faq#faq-question-offline-unverified');
    const question = page.locator('#faq-question-offline-unverified');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer).toHaveAttribute('open', '');
    await expect(answer).toContainText('ما بتعني إن الدرس انحفظ أو انحذف');
    await answer.getByRole('link', { name: 'افحص النسخ في المحفوظات' }).press('Enter');
    await expect(page).toHaveURL('/saved');
    await expect(page.locator(`#saved-lesson-${TOPIC_SLUG}`)).toBeVisible();
    const recovered = await activeBundle(page);
    expect(recovered?.pointer.bundleId).toBe(original?.pointer.bundleId);
    expect(recovered?.manifest.complete).toBe(true);
  });

  test('saved list distinguishes a blocked index from empty and retries without deleting a bundle', async ({ page }) => {
    await page.addInitScript(() => {
      const open = CacheStorage.prototype.open;
      CacheStorage.prototype.open = function (name: string) {
        if (location.pathname === '/saved' && name === 'ai-agents-topic-index-v2' &&
            sessionStorage.getItem('test-offline-read-denied') === 'yes') {
          return Promise.reject(new DOMException('Blocked index in test', 'SecurityError'));
        }
        return open.call(this, name);
      };
    });

    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const original = await activeBundle(page);
    expect(original).not.toBeNull();
    await page.evaluate(() => sessionStorage.setItem('test-offline-read-denied', 'yes'));
    await page.goto('/saved#saved-lesson-' + TOPIC_SLUG);
    await expect(page.getByRole('heading', { name: 'تعذّر عرض المحفوظات المحلية' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'النسخة المطلوبة مش موجودة هون' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'لا توجد مواضيع محفوظة حالياً' })).toHaveCount(0);
    await expect(page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'إفراغ كل المحفوظات' })).toHaveCount(0);
    await page.evaluate(() => sessionStorage.removeItem('test-offline-read-denied'));
    await page.getByRole('button', { name: 'أعد فحص المحفوظات' }).click();
    await expect(page.locator('article').getByRole('link', { name: 'قراءة الدرس' })).toHaveAttribute('href', TOPIC);
    await expect(page.getByRole('heading', { name: 'تعذّر عرض المحفوظات المحلية' })).toHaveCount(0);
    const recovered = await activeBundle(page);
    expect(recovered?.pointer.bundleId).toBe(original!.pointer.bundleId);
  });

  test('saved search explains a matching but unverified bundle and keeps the query through retry', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      const open = CacheStorage.prototype.open;
      CacheStorage.prototype.open = function (name: string) {
        if (location.pathname === '/saved' && sessionStorage.getItem('test-one-bundle-denied') === name) {
          return Promise.reject(new DOMException('Blocked bundle read in test', 'SecurityError'));
        }
        return open.call(this, name);
      };
    });
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const original = await activeBundle(page);
    expect(original).not.toBeNull();
    await page.evaluate(cacheName => sessionStorage.setItem('test-one-bundle-denied', cacheName), original!.pointer.cacheName);
    await disableHttpCache(context, page);
    await context.setOffline(true);
    expect((await page.goto('/saved'))?.fromServiceWorker()).toBe(true);
    const finder = page.getByRole('search', { name: 'المحفوظات' });
    const search = finder.getByRole('searchbox');
    const result = finder.getByRole('status');
    await search.fill(TOPIC_SLUG);
    await expect(result).toContainText('ما في منها نسخة جاهزة للقراءة');
    const card = page.getByRole('article');
    await expect(card.getByText('لم تُتحقّق هذه النسخة بعد')).toBeVisible();
    await expect(card.getByText(/العنوان من آخر بيانات محفوظة/)).toBeVisible();
    await expect(card.getByText('معاينات المخططات محفوظة', { exact: true })).toHaveCount(0);
    await expect(card.getByText(/اختبار هذه النسخة محفوظ|لا يتضمن هذا الحفظ اختباراً/)).toHaveCount(0);
    await expect(card.getByTestId('saved-video-scope')).toHaveCount(0);
    await expect(card.getByText(/بيانات الدرس التقريبية/)).toHaveCount(0);
    const retry = finder.getByRole('button', { name: 'أعد الفحص بدون مسح البحث' });
    await expect(result).toContainText('هذا مش دليل إن النسخ انحذفت');
    const absentQuery = 'unmatched-saved-topic-731';
    await search.fill(absentQuery);
    const incomplete = page.getByRole('heading', { name: 'ما في درس مطابق في القائمة المتاحة', exact: true });
    await expect(incomplete).toBeVisible();
    await expect(incomplete.locator('..')).toContainText('عدم ظهور تطابق هون ما بيحسم إن الدرس مش محفوظ');
    await expect(result).not.toContainText('في عناوين مطابقة');
    await search.press('Enter');
    await expect(retry).toBeFocused();
    await expect(search).toHaveValue(absentQuery);
    await search.fill(TOPIC_SLUG);
    await expect(incomplete).toHaveCount(0);
    await search.press('Enter');
    await expect(retry).toBeFocused();
    await expect(retry).toBeInViewport();
    await expect(result).toContainText('ما في منها نسخة جاهزة للقراءة');
    await expect(search).toHaveValue(TOPIC_SLUG);
    await expect(page.getByRole('link', { name: /^قراءة الدرس :/ })).toHaveCount(0);
    const order = finder.getByRole('combobox', { name: 'رتّب الدروس' });
    await order.selectOption('course');
    await search.focus();
    await page.keyboard.press('Tab');
    await expect(finder.getByRole('button', { name: 'مسح البحث', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(order).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(retry).toBeFocused();
    expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(retry).toHaveAccessibleDescription(/بيترك عبارة البحث والترتيب/);
    await page.keyboard.press('Enter');
    await expect(retry).toBeEnabled();
    await expect(retry).toBeFocused();
    await expect(result).toContainText('ما في منها نسخة جاهزة للقراءة');
    await expect(search).toHaveValue(TOPIC_SLUG);
    await expect(order).toHaveValue('course');
    await page.evaluate(() => sessionStorage.removeItem('test-one-bundle-denied'));
    await retry.press('Enter');
    await expect(result).toHaveText('المعروض: 1 من 1');
    await expect(card.getByText('معاينات المخططات محفوظة', { exact: true })).toBeVisible();
    await expect(card.getByText(/اختبار هذه النسخة محفوظ/)).toBeVisible();
    await expect(card.getByText(/العنوان من آخر بيانات محفوظة/)).toHaveCount(0);
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(TOPIC_SLUG);
    await expect(order).toHaveValue('course');
    await expect(retry).toHaveCount(0);
    await search.fill(absentQuery);
    const completeMiss = page.getByRole('heading', { name: 'ما في درس محفوظ مطابق', exact: true });
    await expect(completeMiss).toBeVisible();
    await expect(completeMiss.locator('..')).not.toContainText('القائمة لسه مش مكتملة');
    await search.fill(TOPIC_SLUG);
    await search.press('Enter');
    const read = page.getByRole('link', { name: /^قراءة الدرس :/ });
    await expect(read).toBeFocused();
    expect((await activeBundle(page))?.pointer.bundleId).toBe(original!.pointer.bundleId);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('an unverified saved card offers the exact online lesson without claiming offline readiness', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      // The harness can block transport without updating navigator.onLine on navigation.
      if (location.pathname === '/saved' && sessionStorage.getItem('test-saved-network-off') === 'yes') {
        Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      }
      const open = CacheStorage.prototype.open;
      CacheStorage.prototype.open = function (name: string) {
        return location.pathname === '/saved' && sessionStorage.getItem('test-one-bundle-denied') === name
          ? Promise.reject(new DOMException('Blocked bundle read in test', 'SecurityError'))
          : open.call(this, name);
      };
    });
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const original = await activeBundle(page);
    expect(original).not.toBeNull();
    await page.evaluate(cacheName => {
      sessionStorage.setItem('test-one-bundle-denied', cacheName);
      sessionStorage.setItem('test-saved-network-off', 'yes');
    }, original!.pointer.cacheName);
    await disableHttpCache(context, page);
    await context.setOffline(true);
    expect((await page.goto('/saved'))?.fromServiceWorker()).toBe(true);
    const card = page.getByRole('article');
    const onlineReader = card.getByRole('link', { name: /^افتح الدرس على الموقع :/ });
    const readSaved = card.locator('[data-saved-lesson-read]');
    await expect(card.getByText('لم تُتحقّق هذه النسخة بعد')).toBeVisible();
    await expect(onlineReader).toHaveCount(0);
    await expect(readSaved).toHaveCount(0);

    await context.setOffline(false);
    await page.evaluate(() => {
      sessionStorage.removeItem('test-saved-network-off');
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
      window.dispatchEvent(new Event('online'));
    });
    await expect(onlineReader).toHaveAttribute('href', TOPIC);
    await expect(onlineReader).toHaveAccessibleDescription(/ما بيأكّد سلامة النسخة المحلية ولا بيعيد حفظها/);
    expect((await onlineReader.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await search.fill(TOPIC_SLUG);
    await search.press('Enter');
    await expect(page.getByRole('button', { name: 'أعد الفحص بدون مسح البحث' })).toBeFocused();
    await expect(search).toHaveValue(TOPIC_SLUG);
    const order = page.getByRole('combobox', { name: 'رتّب الدروس' });
    const query = '  ' + TOPIC_SLUG + '  ';
    await search.fill(query);
    await order.selectOption('course');
    await onlineReader.press('Enter');
    await expect(page).toHaveURL(TOPIC);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('User Flow');
    await page.goBack();
    await expect(page).toHaveURL('/saved');
    await expect(search).toHaveValue(query);
    await expect(order).toHaveValue('course');
    await expect(card.getByText('لم تُتحقّق هذه النسخة بعد')).toBeVisible();
    await expect(readSaved).toHaveCount(0);
    await expect(onlineReader).toBeFocused();
    await context.setOffline(true);
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      window.dispatchEvent(new Event('offline'));
    });
    await expect(onlineReader).toHaveCount(0);
    await expect(page.getByRole('status', { name: 'حالة الاتصال للمساعدة' })).toBeFocused();
    await expect(search).toHaveValue(query);
    await expect(order).toHaveValue('course');
    // Disarm the test-only read denial before inspecting the underlying bundle.
    await page.evaluate(() => sessionStorage.removeItem('test-one-bundle-denied'));
    expect(await activeBundle(page)).toEqual(original);
  });

  test('adjacent lesson cards label verified offline copies and keep navigation working', async ({ page, context }) => {
    const previous = '/learn/mermaid-syntax';
    await page.goto(previous);
    await waitForController(page);
    await saveCurrentTopic(page);
    await openTopic(page);
    await saveCurrentTopic(page);
    const nav = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    await expect(nav.getByText('محفوظ بدون إنترنت', { exact: true })).toHaveCount(0);
    await page.close();

    // Network interception alone in this Chromium build can leave navigator.onLine true.
    // Drive its connection signal explicitly while the Service Worker uses genuinely offline transport.
    await context.addInitScript(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
    });
    await context.setOffline(true);
    const fresh = await context.newPage();
    observeWorker(context, fresh);
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    expect((await fresh.goto(TOPIC))?.fromServiceWorker()).toBe(true);
    await expect.poll(() => fresh.evaluate(() => navigator.onLine)).toBe(false);
    const offlineNav = fresh.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    const prev = offlineNav.getByRole('link', { name: /الموضوع السابق/ });
    const next = offlineNav.getByRole('link', { name: /الموضوع التالي/ });
    await expect(prev).toHaveAttribute('href', previous);
    await expect(prev).toContainText('محفوظ بدون إنترنت');
    await expect(prev.locator('bdi[dir=ltr]')).toHaveText('07');
    await expect(next).toHaveAttribute('href', '/learn/conceptual-domain-model');
    await expect(next).toContainText('لا توجد نسخة محلية متاحة');
    await expect(offlineNav.getByRole('link', { name: 'عرض الدروس المحفوظة' })).toHaveAttribute('href', '/saved');

    const blocked = await context.newPage();
    await blocked.addInitScript(() => {
      const open = CacheStorage.prototype.open;
      CacheStorage.prototype.open = function (name: string) {
        if (name === 'ai-agents-topic-index-v2') return Promise.reject(new DOMException('Blocked index in test', 'SecurityError'));
        return open.call(this, name);
      };
    });
    await disableHttpCache(context, blocked);
    await blocked.goto(TOPIC);
    const blockedPrevious = blocked.getByRole('navigation', { name: 'التنقل بين المواضيع' })
      .getByRole('link', { name: /الموضوع السابق/ });
    await expect(blockedPrevious).toContainText('لم يتم التحقّق من النسخة المحلية');
    await blocked.close();

    await context.setOffline(false);
    await fresh.evaluate(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
      window.dispatchEvent(new Event('online'));
    });
    await expect(offlineNav.getByText('محفوظ بدون إنترنت', { exact: true })).toHaveCount(0);
    await expect(offlineNav.getByRole('link', { name: 'عرض الدروس المحفوظة' })).toHaveCount(0);
    await context.setOffline(true);
    await fresh.evaluate(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      window.dispatchEvent(new Event('offline'));
    });
    await expect(prev).toContainText('محفوظ بدون إنترنت');
    await prev.press('Enter');
    await expect(fresh).toHaveURL(/\/learn\/mermaid-syntax$/);
    await expect(fresh.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
  });

  test('an offline neighbor link stops claiming a copy after another tab removes it', async ({ page, context }) => {
    const previous = '/learn/mermaid-syntax';
    await page.goto(previous);
    await waitForController(page);
    await saveCurrentTopic(page);
    await openTopic(page);
    await saveCurrentTopic(page);
    const other = await context.newPage();
    await other.goto(previous);
    const remove = other.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
    await expect(remove).toBeVisible();
    await context.setOffline(true);
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, value: false });
      window.dispatchEvent(new Event('offline'));
    });

    const prev = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prev).toContainText('محفوظ بدون إنترنت');
    await prev.focus();
    await remove.click();
    await expect(prev).toContainText('لا توجد نسخة محلية متاحة');
    await expect(prev).toBeFocused();
    await expect(prev).toHaveAttribute('href', previous);
  });

  test('offline fallback distinguishes a general page, an unsaved lesson, and the unavailable saved list', async ({ page, context }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    await page.close();

    await context.setOffline(true);
    const fresh = await context.newPage();
    await fresh.setViewportSize({ width: 390, height: 844 });
    await disableHttpCache(context, fresh);
    const unavailablePage = fresh.getByRole('heading', { name: 'هذه الصفحة غير متاحة بدون إنترنت' });
    const unsavedLesson = fresh.getByRole('heading', { name: 'هذا الموضوع غير محفوظ للمطالعة بدون إنترنت' });
    const savedLink = fresh.getByRole('link', { name: 'استعراض المواضيع المحفوظة محلياً' });
    const prompts = await fresh.goto('/prompts');
    expect(prompts?.fromServiceWorker()).toBe(true);
    expect(prompts?.headers()['x-ai-agents-offline']).toBe('unavailable');
    await expect(unavailablePage).toBeVisible();
    await expect(unsavedLesson).toHaveCount(0);
    await expect.poll(() => fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    await savedLink.focus();
    await expect(savedLink).toBeFocused();
    await savedLink.press('Enter');
    await expect(fresh).toHaveURL(/\/saved$/);
    await expect(fresh.getByRole('link', { name: /^قراءة الدرس :/ })).toHaveAttribute('href', TOPIC);

    await fresh.goto('/learn/production/start');
    await expect(unavailablePage).toBeVisible();
    await fresh.goto('/learn/discovery-grill-me');
    await expect(unsavedLesson).toBeVisible();

    await fresh.evaluate(async () => {
      const shells = (await caches.keys()).filter((key) => key.startsWith('ai-agents-shell-bundle-v2-'));
      for (const key of shells) await (await caches.open(key)).delete('/saved');
    });
    const savedResponse = await fresh.goto('/saved');
    expect(savedResponse?.fromServiceWorker()).toBe(true);
    expect(savedResponse?.headers()['x-ai-agents-offline']).toBe('unavailable');
    await fresh.setViewportSize({ width: 320, height: 800 });
    await expect(fresh.getByRole('heading', { name: 'تعذّر فتح صفحة المحفوظات بدون إنترنت' })).toBeVisible();
    await expect(fresh.getByText(/لا يعني أن الدروس المحفوظة اختفت/)).toBeVisible();
    const recovery = fresh.getByText(/إذا عندك عنوان درس سبق وحفظته بدون نت/);
    await expect(recovery).toContainText('عنوان الدرس مباشرةً من نفس ملف المتصفح');
    await expect(recovery).toContainText('إذا ما فتح أو ما عندك عنوانه');
    await expect(recovery).toContainText('بدون ما تمسح بيانات المتصفح');
    await expect(fresh.locator('a[href="/saved"]')).toHaveCount(0);
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    // Simulate opening the existing address from a browser bookmark.
    const cachedLesson = await fresh.goto(TOPIC);
    expect(cachedLesson?.fromServiceWorker()).toBe(true);
    await expect(fresh.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
    await fresh.keyboard.press('Tab');
    const skip = fresh.getByRole('link', { name: 'تخطي إلى المحتوى الرئيسي' });
    await expect(skip).toBeFocused();
    expect((await skip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await fresh.keyboard.press('Enter');
    await expect(fresh.getByRole('main')).toBeFocused();
    await fresh.keyboard.press('Tab');
    expect(await fresh.evaluate(() => Boolean(document.activeElement?.closest('#main-content')))).toBe(true);
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('reopens /saved and its diagram with HTTP cache disabled, rejects unsaved content, and removes only the bundle', async ({ page, context }) => {
    await openTopic(page);
    await waitForController(page);
    await page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' }).locator('.mermaid-viewport').scrollIntoViewIfNeeded();
    await expect(page.locator('[aria-label="المخطط الهندسي التفاعلي"] .mermaid-zoombox svg')).toBeVisible();
    const onlineViewer = page.locator('[aria-label="المخطط الهندسي التفاعلي"]');
    await onlineViewer.getByRole('button', { name: '⚡ تسلسل التفاعلات', exact: true }).press('Enter');
    const onlineCode = onlineViewer.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' });
    await onlineCode.press('Enter');
    const onlineSource = onlineViewer.locator('pre').filter({ hasText: 'sequenceDiagram' });
    await expect(onlineSource).toBeVisible();
    const sequenceSource = await onlineSource.textContent();
    expect(sequenceSource).toBeTruthy();
    await onlineCode.press('Enter');
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['user-flow-modeling']));
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['user-flow-modeling']));
      localStorage.setItem('application-checklists-v1', JSON.stringify({ 'user-flow-modeling': ['saved-checklist-record'] }));
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() { throw new DOMException('Storage denied after bundle preparation', 'SecurityError'); },
      });
    });

    await saveCurrentTopic(page);
    const saved = await activeBundle(page);
    expect(saved).not.toBeNull();
    expect(saved!.manifest.complete).toBe(true);
    expect(saved!.hasHtml).toBe(true);
    expect(saved!.manifest.assets.length).toBeGreaterThan(0);
    expect(saved!.missingAssets).toEqual([]);
    expect(saved!.payload.topic.slug).toBe(TOPIC_SLUG);
    const assetPaths = saved!.manifest.assets.map((asset: string) => new URL(asset).pathname);
    const appScriptChunks = assetPaths.filter((asset: string) => asset.startsWith('/_next/static/chunks/') && /\.js$/i.test(asset));
    expect(assetPaths.filter((asset: string) => asset.includes('/chunks/static/chunks/'))).toEqual([]);
    console.log(`[offline] cached ${appScriptChunks.length} production JavaScript chunks; examples: ${appScriptChunks.slice(0, 8).join(', ')}`);
    expect(appScriptChunks.length).toBeGreaterThan(0);
    await page.evaluate(() => Reflect.deleteProperty(window, 'localStorage'));

    expect(saved!.payload.diagramSources.sequence).toBe(sequenceSource);
    // Simulate a complete bundle written before inline source identity was added.
    // Its saved page contains the exact source, so it remains readable unchanged.
    await page.evaluate(async ({ cacheName, bundleId }) => {
      const cache = await caches.open(cacheName);
      const url = '/__ai_agents_offline_v2__/bundle/' + encodeURIComponent(bundleId) + '/payload.json';
      const response = (await cache.match(url))!;
      const payload = await response.json();
      delete payload.diagramSources;
      await cache.put(url, new Response(JSON.stringify(payload), { headers: response.headers }));
    }, saved!.pointer);

    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    // This Chromium harness disables HTTP caching through CDP below. Its
    // navigator.onLine can read true even while requests fail offline.
    await fresh.addInitScript(() => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false });
    });
    const diagnostics = observeWorker(context, fresh);
    const failedStaticRequests: string[] = [];
    fresh.on('requestfailed', (request) => {
      if (request.url().includes('/_next/static/')) failedStaticRequests.push(request.url());
    });
    await disableHttpCache(context, fresh);
    const offlineOpenStarted = Date.now();
    await fresh.goto('/saved');
    await expect(fresh.getByRole('heading', { name: 'المواضيع المحفوظة بدون إنترنت' })).toBeVisible();
    const savedLesson = fresh.locator(`a[href="${TOPIC}"]`).filter({ hasText: 'قراءة الدرس' });
    await expect(savedLesson).toBeVisible();
    console.log(`Fresh offline /saved hydrated in ${Date.now() - offlineOpenStarted} ms with ${saved!.manifest.assets.length} verified topic assets.`);
    await savedLesson.click();
    await expect(fresh).toHaveURL(new RegExp(`${TOPIC}$`));
    const related = fresh.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
    await expect(related.getByRole('link')).toHaveAttribute('aria-disabled', 'true');
    await expect(related.getByRole('link')).not.toHaveAttribute('href', /.+/);
    await expect(related.getByRole('link')).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
    await expect(related).toContainText('يحتاج اتصالًا بالإنترنت');
    const glossary = fresh.getByRole('region', { name: 'مصطلحات هذا الدرس' });
    const userFlowTerm = glossary.getByRole('link', { name: 'User Flow في القاموس', exact: true });
    await expect(userFlowTerm).toHaveAttribute('aria-disabled', 'true');
    await expect(userFlowTerm).not.toHaveAttribute('href', /.+/);
    await expect(glossary.locator('dd').first()).not.toHaveText('');
    const contents = fresh.getByRole('navigation', { name: 'داخل الموضوع' });
    await contents.getByRole('link', { name: 'المخطط التفاعلي', exact: true }).click();
    await expect(fresh.locator('#reader-diagram')).toBeFocused();
    await expect(fresh).toHaveURL(/#reader-diagram$/);
    const renderedDiagram = fresh.locator('[aria-label="المخطط الهندسي التفاعلي"] .mermaid-zoombox svg');
    await expect(renderedDiagram).toBeVisible();
    const diagramText = () => renderedDiagram.evaluate((svg) => (svg.textContent ?? '').replace(/\s+/g, ' ').trim());
    let previousDiagramText = '';
    const perspectiveContents = new Set<string>();
    for (const label of [
      '🏗️ بنية النظام',
      '🔄 مسار العمليات',
      '⚡ تسلسل التفاعلات',
    ]) {
      const perspectiveButton = fresh.getByRole('button', { name: label, exact: true });
      await perspectiveButton.click();
      await expect(perspectiveButton).toHaveAttribute('aria-pressed', 'true');
      await expect.poll(diagramText).not.toBe('');
      if (previousDiagramText) await expect.poll(diagramText).not.toBe(previousDiagramText);
      previousDiagramText = await diagramText();
      perspectiveContents.add(previousDiagramText);
    }
    expect(perspectiveContents.size).toBe(3);
    const offlineViewer = fresh.locator('[aria-label="المخطط الهندسي التفاعلي"]');
    await offlineViewer.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
    const offlineSource = offlineViewer.locator('pre').filter({ hasText: 'sequenceDiagram' });
    await expect(offlineSource).toBeVisible();
    expect(await offlineSource.textContent()).toBe(sequenceSource);
    const sourceFilename = `${TOPIC_SLUG}-sequence.mmd`;
    const exportSource = offlineViewer.getByRole('link', { name: `تنزيل مصدر المخطط: ${sourceFilename}`, exact: true });
    await expect(exportSource).toHaveAccessibleDescription(/فيه كود المنظور المختار، مش صورة/);
    const [sourceFile] = await Promise.all([fresh.waitForEvent('download'), exportSource.press('Enter')]);
    expect(sourceFile.suggestedFilename()).toBe(sourceFilename);
    expect(await sourceFile.failure()).toBeNull();
    expect(await readFile(await sourceFile.path())).toEqual(Buffer.from(sequenceSource!, 'utf8'));
    await expect(exportSource).toBeFocused();
    const exportSvg = offlineViewer.getByRole('button', { name: 'تنزيل كصورة SVG' });
    await expect(exportSvg).toBeEnabled();
    const [diagramFile] = await Promise.all([fresh.waitForEvent('download'), exportSvg.press('Enter')]);
    expect(diagramFile.suggestedFilename()).toBe(saved!.payload.topic.id + '-sequence-diagram.svg');
    expect((await readFile(await diagramFile.path(), 'utf8')) === saved!.payload.diagramSnapshots.sequence).toBe(true);

    await expect(fresh.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible();
    expect(diagnostics.pageErrors).toEqual([]);
    const serviceWorkerStaticResponses = new Set(diagnostics.serviceWorkerResponses
      .filter((response) => response.url.includes('/_next/static/'))
      .map((response) => response.url));
    const unsatisfiedStaticRequests = Array.from(new Set(failedStaticRequests))
      .filter((url) => !serviceWorkerStaticResponses.has(url));
    expect(unsatisfiedStaticRequests).toEqual([]);

    await fresh.goto('/learn/discovery-grill-me');
    await expect(fresh.getByRole('heading', { name: 'هذا الموضوع غير محفوظ للمطالعة بدون إنترنت' })).toBeVisible();

    await fresh.goto('/saved');
    const remove = fresh.locator('article').getByRole('button', { name: /إزالة موضوع/ });
    await remove.press('Enter');
    await fresh.getByRole('dialog', { name: 'إزالة النسخة المحفوظة لهذا الدرس؟' }).getByRole('button', { name: 'إزالة نسخة هذا الدرس' }).press('Enter');
    await expect(fresh.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();
    await expect(fresh.getByRole('heading', { name: 'المواضيع المحفوظة بدون إنترنت' })).toBeFocused();
    const connectionReportedOnline = await fresh.evaluate(() => navigator.onLine);
    await expect(fresh.getByText(connectionReportedOnline ? 'إذا كنت بدون إنترنت، أعد الاتصال أولًا حتى تفتح درسًا جديدًا.' : 'أنت بدون اتصال. أعد الاتصال أولًا لاختيار درس جديد من الفهرس.', { exact: true })).toBeVisible();
    const learnerRecords = await fresh.evaluate(() => ({
      bookmarks: localStorage.getItem('engineering_guide_bookmarks'),
      recent: localStorage.getItem('engineering_guide_recently_viewed'),
      checklist: localStorage.getItem('application-checklists-v1'),
    }));
    expect(learnerRecords).toEqual({
      bookmarks: JSON.stringify([TOPIC_SLUG]),
      recent: JSON.stringify([TOPIC_SLUG]),
      checklist: JSON.stringify({ [TOPIC_SLUG]: ['saved-checklist-record'] }),
    });
  });

  test('a first-time save with an older view explains reload in Arabic without claiming an old copy exists', async ({ page }) => {
    await openTopic(page, '?offline-test-source-version=999');
    await waitForController(page);
    await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
    await expectFailedSaveStatus(page, 30000);
    const tools = page.locator('[aria-label="أدوات قراءة الموضوع"]');
    await expect(tools.getByRole('alert')).toContainText('أعد تحميل الصفحة وأنت متصل');
    await expect(tools.getByRole('alert')).not.toContainText('The loaded lesson');
    await expect(tools.getByRole('button', { name: 'أعد تحميل الدرس' })).toHaveAccessibleDescription(/أعد تحميل الصفحة وأنت متصل/);
    await expect(tools.getByRole('button', { name: 'فشل الحفظ - انقر لإعادة المحاولة', exact: true })).toHaveCount(0);
    await expect(tools.getByRole('link', { name: 'عرض النسخة في المحفوظات' })).toHaveCount(0);
    expect(await activeBundle(page)).toBeNull();

    await Promise.all([
      page.waitForEvent('load'),
      tools.getByRole('button', { name: 'أعد تحميل الدرس' }).click(),
    ]);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });

  test('the offline test harness reports a rejected save without waiting for a success button', async ({ page }) => {
    await openTopic(page, '?offline-test-source-version=999');
    await waitForController(page);
    await expect(saveCurrentTopic(page)).rejects.toThrow(/Offline save was refused: .*نسخة الدرس المفتوحة تختلف/);
    expect(await activeBundle(page)).toBeNull();
  });

  test('quota, source mismatch, and interrupted updates preserve the previous complete bundle', async ({ page }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const original = await activeBundle(page);
    expect(original).not.toBeNull();

    const failingUpdates = [
      '?offline-test-failure=prepare-quota',
      '?offline-test-failure=commit-quota',
      '?offline-test-failure=activate-quota',
      '?offline-test-loaded-asset=%2F_next%2Fstatic%2Fchunks%2Fold-build.js',
      '?offline-test-source-version=999',
    ];
    for (const search of failingUpdates) {
      await openTopic(page, search);
      await page.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).click();
      await expectFailedSaveStatus(page, 30000);
      const current = await activeBundle(page);
      expect(current?.pointer.bundleId).toBe(original!.pointer.bundleId);
      expect(current?.manifest.complete).toBe(true);
      expect(current?.missingAssets).toEqual([]);
      const tools = page.locator('[aria-label="أدوات قراءة الموضوع"]');
      await expect(tools.getByRole('alert')).toContainText('ما زالت في نسخة محفوظة يمكنك فتحها');
      if (search.includes('quota')) {
        await expect(tools.getByRole('link', { name: 'إدارة النسخ المحفوظة' })).toHaveAttribute('href', '/saved');
        await expect(tools.getByRole('button', { name: 'فشل الحفظ - انقر لإعادة المحاولة', exact: true })).toBeVisible();
        await expect(tools.getByRole('link', { name: 'افتح شرح اختلاف نسخة الدرس', exact: true })).toHaveCount(0);
      } else {
        await expect(tools.getByRole('button', { name: 'أعد تحميل الدرس' })).toBeVisible();
        await expect(tools.getByRole('button', { name: 'فشل الحفظ - انقر لإعادة المحاولة', exact: true })).toHaveCount(0);
        await expect(tools.getByRole('link', { name: 'عرض النسخة في المحفوظات' })).toHaveAttribute('href', '/saved#saved-lesson-user-flow-modeling');
        const help = tools.getByRole('link', { name: 'افتح شرح اختلاف نسخة الدرس', exact: true });
        await expect(help).toHaveAttribute('href', '/faq#faq-question-offline-recovery');
        expect((await help.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        if (search.includes('source-version')) {
          await help.press('Enter');
          await expect(page).toHaveURL('/faq#faq-question-offline-recovery');
          const answer = page.locator('#faq-question-offline-recovery');
          await expect(answer).toBeFocused();
          await expect(answer.locator('..')).toContainText('انتظر تأكيد الحفظ');
          expect((await activeBundle(page))?.pointer.bundleId).toBe(original!.pointer.bundleId);
        }
      }
    }

    // The active-pointer write is the transaction boundary. If the browser
    // acknowledges a completed put as a quota failure, verification adopts the
    // complete new pointer rather than reporting failure with stale UI state.
    await openTopic(page, '?offline-test-failure=activate-committed-then-quota');
    await page.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).click();
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 30000 });
    const afterCommittedError = await activeBundle(page);
    expect(afterCommittedError?.pointer.bundleId).not.toBe(original!.pointer.bundleId);
    expect(afterCommittedError?.missingAssets).toEqual([]);

    // The client timeout can land during graph preparation or near activation.
    // The safe outcome is either the previous complete bundle plus retry state,
    // or a fully committed new bundle plus saved state.
    await openTopic(page, '?offline-test-commit-delay=1500&offline-test-timeout=500');
    await page.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).click();
    const savedStatus = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
    const failedStatus = page.getByRole('button', { name: 'فشل الحفظ - انقر لإعادة المحاولة', exact: true });
    await expect.poll(
      async () => await savedStatus.isVisible().catch(() => false) || await failedStatus.isVisible().catch(() => false),
      { timeout: 15000 }
    ).toBe(true);
    const savedVisible = await savedStatus.isVisible().catch(() => false);
    const failedVisible = await failedStatus.isVisible().catch(() => false);
    expect(savedVisible).not.toBe(failedVisible);

    const afterDelayedTimeout = await activeBundle(page);
    expect(afterDelayedTimeout?.manifest.complete).toBe(true);
    expect(afterDelayedTimeout?.missingAssets).toEqual([]);
    if (failedVisible) {
      expect(afterDelayedTimeout?.pointer.bundleId).toBe(afterCommittedError?.pointer.bundleId);
      console.log('[offline] delayed timeout retained the previous complete bundle and showed retry state');
    } else {
      expect(afterDelayedTimeout?.pointer.bundleId).not.toBe(afterCommittedError?.pointer.bundleId);
      console.log('[offline] delayed timeout completed the atomic pointer update and showed saved state');
    }
  });

  test('evicted Cache Storage dependencies make the saved status and /saved entry disappear', async ({ page }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const before = await activeBundle(page);
    expect(before?.manifest.assets.length).toBeGreaterThan(0);
    await page.evaluate(async ({ cacheName, asset }: { cacheName: string; asset: string }) => {
      const cache = await caches.open(cacheName);
      await cache.delete(asset);
    }, { cacheName: before!.pointer.cacheName, asset: before!.manifest.assets[0] });

    await page.goto('/saved');
    await expect(page.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();
    await page.goto(TOPIC);
    await expect(page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeVisible();
  });

  test('a hanging service worker activation returns a failed status instead of leaving the save spinner running', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(ServiceWorkerContainer.prototype, 'controller', {
        configurable: true,
        get() { return null; },
      });
      Object.defineProperty(ServiceWorkerContainer.prototype, 'ready', {
        configurable: true,
        get() { return new Promise<ServiceWorkerRegistration>(() => {}); },
      });
    });
    await openTopic(page, '?offline-test-ready-timeout=300');
    await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
    await expect(page.getByRole('button', { name: 'فشل الحفظ - انقر لإعادة المحاولة', exact: true })).toBeVisible({ timeout: 5000 });
  });

  test('saves a quiz with its lesson, grades offline attempts, retries, and restores them after reload and reconnect', async ({ page, context }) => {
    observeWorker(context);
    await openTopic(page);
    await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(TOPIC_SLUG)!.contentVersion));
    await waitForController(page);
    await expect(page.locator('.learning-activities').getByText('معاينة فحص ذاتي — لا تمثل إتقانًا')).toBeVisible();
    await saveCurrentTopic(page);

    const saved = await activeBundle(page);
    expect(saved?.payload.learningContent.quiz.questions.length).toBeGreaterThan(0);
    expect(saved?.payload.metadata.quiz?.approvalState).toBe('approved');
    expect(saved?.payload.learningContent.quiz.scoringPolicy.approval.state).toBe('approved');

    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    observeWorker(context, fresh);
    await disableHttpCache(context, fresh);
    await fresh.setViewportSize({ width: 390, height: 844 });
    expect((await fresh.goto('/saved#saved-lesson-user-flow-modeling'))?.fromServiceWorker()).toBe(true);
    const linkedLesson = fresh.locator('#saved-lesson-user-flow-modeling');
    await expect(linkedLesson).toBeFocused();
    await expect(linkedLesson).toBeInViewport();
    await expect.poll(() => linkedLesson.evaluate((element) => element.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
    )).toBe(true);
    const card = linkedLesson.locator('xpath=ancestor::article[1]');
    const read = card.getByRole('link', { name: /^قراءة الدرس/ });
    const quizLink = card.getByRole('link', { name: /^افتح فحص المفاهيم المحفوظ/ });
    // A fresh Chromium tab may report navigator.onLine separately from the
    // emulated network route; exercise both the signal and real cache-only navigation.
    const signalConnection = (online: boolean) => fresh.evaluate((value) => {
      Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => value });
      window.dispatchEvent(new Event(value ? 'online' : 'offline'));
    }, online);
    await signalConnection(false);
    await fresh.setViewportSize({ width: 320, height: 800 });
    await expect(quizLink).toHaveAttribute('href', `${TOPIC}#reader-quiz`);
    expect((await quizLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await quizLink.focus();
    await context.setOffline(false);
    await signalConnection(true);
    await expect(quizLink).toHaveCount(0);
    await expect(read).toBeFocused();
    await context.setOffline(true);
    await signalConnection(false);
    await expect(quizLink).toBeVisible();
    const [quizResponse] = await Promise.all([
      fresh.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === TOPIC),
      quizLink.press('Enter'),
    ]);
    expect(quizResponse.fromServiceWorker()).toBe(true);
    await expect(fresh).toHaveURL(new RegExp(`${TOPIC}#reader-quiz$`));
    await expect(fresh.locator('#reader-quiz')).toBeFocused();
    await expect(fresh.locator('#reader-quiz')).toBeInViewport();
    const activity = fresh.locator('.learning-activities');
    await expect(activity).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(TOPIC_SLUG)!.contentVersion));
    await expect(activity.getByText('معاينة فحص ذاتي — لا تمثل إتقانًا')).toBeVisible();
    const quizSection = activity.getByRole('heading', { name: 'فحص ذاتي للمفاهيم' }).locator('xpath=ancestor::section[1]');
    const actorQuestion = quizSection.getByRole('group', { name: /في رحلة طلب يوافق عليه مسؤول/ });
    await actorQuestion.getByRole('radio', { name: 'الطالب يغير الحالة بنفسه دائماً', exact: true }).check();
    const sourceQuestion = quizSection.getByRole('group', { name: /إلغاء تلقائي بعد يومين/ });
    const extra = sourceQuestion.getByRole('radio', { name: 'تحذفها أو تسجلها سؤالاً حتى يعتمدها صاحب المنتج', exact: true });
    await extra.check();
    await expect(quizSection.getByText(/اخترت إجابة لـ/)).toContainText('2 من 2');
    const clear = sourceQuestion.getByRole('button', { name: 'مسح إجابة السؤال 2' });
    await clear.focus();
    await fresh.keyboard.press('Enter');
    await expect(extra).toBeFocused();
    await expect(extra).not.toBeChecked();
    await expect(quizSection.getByText(/اخترت إجابة لـ/)).toContainText('1 من 2');
    await quizSection.getByRole('button', { name: 'إرسال الإجابات', exact: true }).click();
    await expect(quizSection.getByText(/صحيح: 0 · غير صحيح: 1 · بلا إجابة: 1/)).toBeVisible();
    await expect(quizSection.getByText('نتيجة معاينة فحص ذاتي')).toBeVisible();
    const result = quizSection.getByRole('status', { name: /نتيجة معاينة فحص ذاتي/ });
    await expect(result).toBeFocused();
    await fresh.keyboard.press('Tab');
    const review = quizSection.getByRole('button', { name: 'راجع السؤال 1' });
    await expect(review).toBeFocused();
    await fresh.keyboard.press('Enter');
    await expect(actorQuestion).toBeFocused();

    await quizSection.getByRole('button', { name: 'إعادة المحاولة', exact: true }).click();
    await actorQuestion.getByRole('radio', { name: 'المسؤول يسجل التسليم؛ وتظهر النتيجة للطالب', exact: true }).check();
    await quizSection.getByRole('button', { name: 'إرسال الإجابات', exact: true }).click();
    await expect(quizSection.getByText(/صحيح: 1 · غير صحيح: 0 · بلا إجابة: 1/)).toBeVisible();
    await expect(quizSection.getByText(/عرض سجل المحاولات \(2\)/)).toBeVisible();

    await fresh.reload();
    const restored = fresh.locator('.learning-activities');
    const restoredQuiz = restored.getByRole('heading', { name: 'فحص ذاتي للمفاهيم' }).locator('xpath=ancestor::section[1]');
    await expect(restoredQuiz.getByText(/صحيح: 1 · غير صحيح: 0 · بلا إجابة: 1/)).toBeVisible();
    await expect(restoredQuiz.getByText(/آخر نتيجة محفوظة في هذا المتصفح/)).toBeVisible();
    await expect(restoredQuiz.getByRole('status', { name: /نتيجة معاينة فحص ذاتي/ })).not.toBeFocused();
    await expect(restoredQuiz.getByText(/عرض سجل المحاولات \(2\)/)).toBeVisible();

    await context.setOffline(false);
    await fresh.reload();
    await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(TOPIC_SLUG)!.contentVersion));
    await expect(fresh.locator('.learning-activities').getByText(/آخر نتيجة محفوظة في هذا المتصفح/)).toBeVisible();

    // Matching counts and HTML cannot make a bundle ready if its offline answer
    // key is missing.
    await fresh.evaluate(async (slug) => {
      const index = await caches.open('ai-agents-topic-index-v2');
      const pointerResponse = await index.match(new URL('/__ai_agents_offline_v2__/topics/' + encodeURIComponent(slug), location.origin).href);
      if (!pointerResponse) throw new Error('Expected an active saved-topic pointer');
      const pointer = await pointerResponse.json();
      const bundleCache = await caches.open(pointer.cacheName);
      const payloadUrl = new URL('/__ai_agents_offline_v2__/bundle/' + encodeURIComponent(pointer.bundleId) + '/payload.json', location.origin).href;
      const payloadResponse = await bundleCache.match(payloadUrl);
      if (!payloadResponse) throw new Error('Expected a saved quiz payload');
      const payload = await payloadResponse.json();
      delete payload.learningContent.quiz.questions[0].correctOptionId;
      await bundleCache.put(payloadUrl, new Response(JSON.stringify(payload), {
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      }));
    }, TOPIC_SLUG);

    await context.setOffline(true);
    await fresh.goto(TOPIC);
    await expect(fresh.getByRole('heading', { name: 'هذا الموضوع غير محفوظ للمطالعة بدون إنترنت' })).toBeVisible();
    await fresh.goto('/saved');
    await expect(fresh.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();
    await expect(fresh.getByRole('link', { name: /^افتح فحص المفاهيم المحفوظ/ })).toHaveCount(0);
  });

  test('validates actual cached HTML/assets for project-idea-mvp, rejecting orphaned localStorage records when cache is deleted', async ({ page }) => {
    // 1. Simulate legacy localStorage entry without actual Cache Storage content
    await page.goto('/learn/project-idea-mvp');
    await waitForController(page);
    await page.evaluate(() => {
      localStorage.setItem('ai_agents_offline_manifest_v1', JSON.stringify({
        'project-idea-mvp': {
          slug: 'project-idea-mvp',
          id: 'topic-01',
          number: '01',
          title: 'اختيار فكرة المشروع وتحديد MVP',
          savedAt: Date.now(),
          version: '1',
          contentVersion: 1,
          diagramCount: 1,
        },
      }));
      localStorage.setItem('ai_agents_offline_topic_v1:project-idea-mvp', JSON.stringify({
        metadata: { slug: 'project-idea-mvp' },
        topic: { slug: 'project-idea-mvp' },
      }));
    });

    // 2. Reload: because ai-agents-topics-v1 does not exist, status must be unsaved
    await page.reload();
    await expect(page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true })).toHaveCount(0);

    // 3. /saved must not list the orphaned topic
    await page.goto('/saved');
    await expect(page.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();

    // 4. Save project-idea-mvp with real service worker
    await page.goto('/learn/project-idea-mvp');
    await waitForController(page);
    await saveCurrentTopic(page);
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible();

    await page.goto('/saved');
    await expect(page.locator('a[href="/learn/project-idea-mvp"]').filter({ hasText: 'قراءة الدرس' })).toBeVisible();

    // 5. Delete its bundle cache from Cache Storage to simulate eviction / deletion
    await page.evaluate(async () => {
      const index = await caches.open('ai-agents-topic-index-v2');
      const pointerRes = await index.match(new URL('/__ai_agents_offline_v2__/topics/project-idea-mvp', location.origin).href);
      if (pointerRes) {
        const pointer = await pointerRes.json();
        await caches.delete(pointer.cacheName);
      }
    });

    // 6. Reload: UI must immediately report unsaved and controls must disappear
    await page.goto('/learn/project-idea-mvp');
    await expect(page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toHaveCount(0);

    // 7. /saved must honestly report no saved topics
    await page.goto('/saved');
    await expect(page.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();
  });

  test('safe update commits atomically, retains previous bundle in cache, and rollback restores previous version', async ({ page, context }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const before = await activeBundle(page);
    expect(before).not.toBeNull();
    const originalBundleId = before!.pointer.bundleId;

    // Confirm that when only 1 version exists, /saved does not offer rollback
    await page.goto('/saved');
    await expect(page.getByRole('button', { name: /استعادة النسخة السابقة/ })).toHaveCount(0);

    // Jump to the same tools address used by the saved-version notice.
    await page.goto(TOPIC + '#reader-save-tools');
    await waitForController(page);
    const tools = page.getByRole('group', { name: 'قسم حفظ نسخة الدرس' });
    await expect(tools).toBeInViewport();
    const update = tools.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true });
    await expect(update).toBeVisible();
    const versionPair = tools.getByText(/الإصدار المفتوح:.*الإصدار المحفوظ في هذا المتصفح:/);
    await expect(versionPair.locator('bdi[dir="ltr"]')).toHaveText([String(before!.payload.contentVersion), String(before!.payload.contentVersion)]);
    await expect(update).toHaveAccessibleDescription(new RegExp('الإصدار المفتوح: ' + before!.payload.contentVersion + '.*الإصدار المحفوظ في هذا المتصفح: ' + before!.payload.contentVersion + '.*فتح أدوات الحفظ ما بيحدّث'));
    expect((await activeBundle(page))?.pointer.bundleId).toBe(originalBundleId);
    await tools.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).press('Enter');
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 45000 });

    const after = await activeBundle(page);
    expect(after).not.toBeNull();
    const updatedBundleId = after!.pointer.bundleId;
    expect(updatedBundleId).not.toBe(originalBundleId);
    expect(after!.manifest.complete).toBe(true);
    expect(after!.missingAssets).toEqual([]);

    // Both the previous and new bundle caches must remain in Cache Storage
    const cacheNames = await page.evaluate(async () => await caches.keys());
    expect(cacheNames).toContain(before!.pointer.cacheName);
    expect(cacheNames).toContain(after!.pointer.cacheName);

    // Open /saved: now that a previous complete bundle exists, the rollback button appears
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/saved');
    const savedHeading = page.locator(`#saved-lesson-${TOPIC_SLUG}`);
    const savedArticle = savedHeading.locator('xpath=ancestor::article');
    const onlineRead = savedArticle.getByRole('link', { name: /^قراءة الدرس :/ });
    await expect(onlineRead).toHaveAccessibleDescription(/القراءة ممكن تفتح نسخة الموقع.*ما بيحدّث النسخة المحفوظة/);
    await onlineRead.press('Enter');
    await expect(page).toHaveURL(TOPIC);
    expect((await activeBundle(page))?.pointer.bundleId).toBe(updatedBundleId);
    await page.goBack();
    await expect(page).toHaveURL('/saved');
    const rollbackBtn = savedArticle.getByRole('button', { name: /استعادة النسخة السابقة.*إصدار المحتوى/ });
    await expect(rollbackBtn).toBeVisible();
    await expect(rollbackBtn).toContainText(`إصدار المحتوى ${before!.payload.contentVersion}`);
    const scope = savedArticle.locator(`#saved-lesson-${TOPIC_SLUG}-rollback-scope`);
    await expect(scope).toBeVisible();
    const shownDate = await page.evaluate(savedAt => new Date(savedAt).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }), before!.payload.metadata.savedAt);
    await expect(scope.locator('bdi')).toHaveText(shownDate);
    await expect(rollbackBtn).toHaveAccessibleDescription(/الاستعادة بتغيّر نسخة القراءة بدون نت لهالدرس في هذا المتصفح فقط.*ما بتغيّر نسخة الموقع ولا بتمسح المفضلة أو محاولات الاختبار/);
    expect((await activeBundle(page))?.pointer.bundleId).toBe(updatedBundleId);
    const bookmark = JSON.stringify([TOPIC_SLUG]);
    await page.evaluate(value => localStorage.setItem('engineering_guide_bookmarks', value), bookmark);
    expect((await rollbackBtn.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    // Click rollback in the UI
    await rollbackBtn.press('Enter');
    await expect(page.getByText(/تمت استعادة النسخة السابقة/)).toBeVisible();
    await expect(savedHeading).toBeFocused();

    // Verify active bundle is safely restored to original
    const restored = await activeBundle(page);
    expect(restored?.pointer.bundleId).toBe(originalBundleId);
    expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe(bookmark);

    // Reopen offline in a fresh page to confirm the restored bundle works completely
    await page.close();
    await context.setOffline(true);
    const fresh = await context.newPage();
    observeWorker(context, fresh);
    await disableHttpCache(context, fresh);
    await fresh.goto('/saved');
    await expect(fresh.getByRole('heading', { name: 'المواضيع المحفوظة بدون إنترنت' })).toBeVisible();
    const savedCard = fresh.locator(`#saved-lesson-${TOPIC_SLUG}`).locator('xpath=ancestor::article');
    await expect(savedCard.getByText(/إصدار المحتوى المحفوظ/)).toContainText(String(before!.payload.contentVersion));
    await expect(savedCard).not.toContainText('الفهرس المفتوح يعرض إصدارًا أحدث');
    const offlineRead = savedCard.getByRole('link', { name: /^قراءة الدرس :/ });
    await expect(offlineRead).toHaveAccessibleDescription(/بدون نت، بتفتح النسخة المحفوظة في هذا المتصفح/);
    await offlineRead.press('Enter');
    await expect(fresh).toHaveURL(new RegExp(`${TOPIC}$`));
    await expect(fresh.locator('[aria-label="المخطط الهندسي التفاعلي"] .mermaid-zoombox svg')).toBeVisible();
    await expect(fresh.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible();

    // This isolated browser has both bundles even after restoration.
    const beforeRemoval = await fresh.evaluate(() => caches.keys());
    expect(beforeRemoval).toContain(before!.pointer.cacheName);
    expect(beforeRemoval).toContain(after!.pointer.cacheName);
    await fresh.goto('/saved');
    const card = fresh.locator(`#saved-lesson-${TOPIC_SLUG}`).locator('xpath=ancestor::article');
    const remove = card.getByRole('button', { name: /^إزالة موضوع/ });
    await remove.press('Enter');
    const dialog = fresh.getByRole('dialog', { name: 'إزالة النسخة المحفوظة لهذا الدرس؟' });
    await expect(dialog).toHaveAccessibleDescription(/نسخة سابقة كانت متاحة للاستعادة.*نسخة الموقع مش جزء من الحذف/);
    const cancel = dialog.getByRole('button', { name: 'إلغاء', exact: true });
    await expect(cancel).toBeFocused();
    await cancel.press('Enter');
    await expect(remove).toBeFocused();
    expect((await activeBundle(fresh))?.pointer.bundleId).toBe(originalBundleId);
    expect(await fresh.evaluate(() => caches.keys())).toContain(after!.pointer.cacheName);
    await remove.press('Enter');
    await dialog.getByRole('button', { name: 'إزالة نسخة هذا الدرس', exact: true }).press('Enter');
    await expect(card).toHaveCount(0);
    expect(await activeBundle(fresh)).toBeNull();
    const afterRemoval = await fresh.evaluate(() => caches.keys());
    expect(afterRemoval).not.toContain(before!.pointer.cacheName);
    expect(afterRemoval).not.toContain(after!.pointer.cacheName);
    expect(await fresh.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe(bookmark);
  });

  test('single remove preflight refuses a silently switched offline bundle and an unreadable index before any purge', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const before = (await activeBundle(page))!;
    await page.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).press('Enter');
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 45000 });
    const after = (await activeBundle(page))!;
    expect(after.pointer.bundleId).not.toBe(before.pointer.bundleId);
    await page.evaluate(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['user-flow-modeling'])));
    const other = await context.newPage();
    await other.goto('/learn');
    await page.goto('/saved');
    const card = page.locator('#saved-lesson-'+TOPIC_SLUG).locator('xpath=ancestor::article');
    const opener = card.getByRole('button',{name:/^إزالة موضوع/});
    const dialog = page.getByRole('dialog',{name:'إزالة النسخة المحفوظة لهذا الدرس؟'});
    const confirm = dialog.getByRole('button',{name:'إزالة نسخة هذا الدرس'});
    const cancel = dialog.getByRole('button',{name:'إلغاء',exact:true});
    await page.evaluate(() => {
      Reflect.set(window,'savedRemovePurges',0);
      const original=ServiceWorker.prototype.postMessage;
      ServiceWorker.prototype.postMessage = function(message,...args:unknown[]){
        if (message?.type==='PURGE_TOPIC_CACHE') Reflect.set(window,'savedRemovePurges',Reflect.get(window,'savedRemovePurges')+1);
        return Reflect.apply(original,this,[message,...args]);
      };
    });
    const purges = () => page.evaluate(()=>Reflect.get(window,'savedRemovePurges'));
    await opener.press('Enter');
    await expect(confirm).toBeEnabled();
    // Simulated external pointer replacement, deliberately without change
    // notifications. Both complete bundles are genuine saved fixtures.
    await other.evaluate(async ({slug,pointer})=>{
      const index=await caches.open('ai-agents-topic-index-v2');
      await index.put(new URL('/__ai_agents_offline_v2__/topics/'+slug,location.origin).href,
        new Response(JSON.stringify(pointer),{headers:{'Content-Type':'application/json'}}));
    },{slug:TOPIC_SLUG,pointer:before.pointer});
    await expect(confirm).toBeEnabled();
    await confirm.press('Enter');
    await expect(dialog.getByRole('alert')).toContainText('تغيّرت النسخة التي كنت تراجعها');
    await expect(dialog.getByRole('alert')).toContainText('لم نبدأ الحذف');
    await expect(cancel).toBeFocused();
    await expect(confirm).toHaveAttribute('aria-disabled','true');
    expect(await purges()).toBe(0);
    expect((await activeBundle(other))?.pointer.bundleId).toBe(before.pointer.bundleId);
    expect(await other.evaluate(()=>caches.keys())).toEqual(expect.arrayContaining([before.pointer.cacheName,after.pointer.cacheName]));
    await cancel.press('Enter');
    await expect(opener).toBeFocused();

    // A transient read error is distinct from a confirmed replacement.
    await opener.press('Enter');
    await expect(confirm).toBeEnabled();
    await page.evaluate((slug)=>{
      const original=Cache.prototype.match;
      Cache.prototype.match=async function(request,options){
        const url=request instanceof Request ? request.url : String(request);
        if(url.endsWith('/__ai_agents_offline_v2__/topics/'+slug)){
          Cache.prototype.match=original;
          throw new Error('synthetic preflight read failure');
        }
        return original.call(this,request,options);
      };
    },TOPIC_SLUG);
    await confirm.press('Enter');
    await expect(dialog.getByRole('alert')).toContainText('لم نتمكّن من تأكيد النسخة الحالية قبل الإزالة');
    await expect(cancel).toBeFocused();
    await expect(confirm).toHaveAttribute('aria-disabled','true');
    expect(await purges()).toBe(0);
    expect((await activeBundle(other))?.pointer.bundleId).toBe(before.pointer.bundleId);
    expect(await other.evaluate(()=>caches.keys())).toEqual(expect.arrayContaining([before.pointer.cacheName,after.pointer.cacheName]));
    await cancel.press('Enter');

    // Fresh explicit approval works if the verified copy remains the same.
    await opener.press('Enter');
    await expect(confirm).toBeEnabled();
    await confirm.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(card).toHaveCount(0);
    expect(await purges()).toBe(1);
    expect(await activeBundle(other)).toBeNull();
    expect(await other.evaluate(()=>localStorage.getItem('engineering_guide_bookmarks'))).toBe('["user-flow-modeling"]');
    await other.close();
  });

  test('an evicted rollback candidate refreshes the saved card without replacing its active copy', async ({ page }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    const before = await activeBundle(page);
    expect(before?.pointer.cacheName).toBeTruthy();
    await page.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true }).press('Enter');
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({ timeout: 45_000 });
    const active = await activeBundle(page);
    expect(active?.pointer.bundleId).not.toBe(before?.pointer.bundleId);

    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/saved');
    const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await search.fill(TOPIC_SLUG);
    const heading = page.locator(`#saved-lesson-${TOPIC_SLUG}`);
    const card = heading.locator('xpath=ancestor::article');
    const restore = card.getByRole('button', { name: /استعادة النسخة السابقة/ });
    await expect(restore).toBeVisible();
    expect(await page.evaluate(cacheName => caches.delete(cacheName), before!.pointer.cacheName)).toBe(true);
    await restore.press('Enter');
    await expect(page.getByText(/النسخة السابقة ما عادت متاحة للاستعادة/)).toBeVisible();
    await expect(restore).toHaveCount(0);
    await expect(heading).toBeFocused();
    await expect(search).toHaveValue(TOPIC_SLUG);
    await expect(card.getByRole('link', { name: /^قراءة الدرس :/ })).toBeVisible();
    expect((await activeBundle(page))?.pointer.bundleId).toBe(active?.pointer.bundleId);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });

  test('clear-all reports storage failure instead of success and offers a safe exit', async ({ page }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    await page.evaluate(() => localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['user-flow-modeling'])));
    await page.goto('/saved');

    const trigger = page.getByRole('button', { name: 'إفراغ كل المحفوظات' });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: 'إفراغ كل الدروس المحفوظة بدون إنترنت؟' });
    type CleanupFixture = Window & { unblockOfflineCleanup?: () => void };
    await page.evaluate(() => {
      // Stop the synthetic worker purge and make the window Cache Storage cleanup reject.
      const originalPost = ServiceWorker.prototype.postMessage;
      ServiceWorker.prototype.postMessage = function (message, ...args: unknown[]) {
        if (message?.type !== 'PURGE_ALL_TOPICS') return Reflect.apply(originalPost, this, [message, ...args]);
        // Arm the Cache Storage fault at the action's worker request, not
        // during preflight or the asynchronous saved-list load.
        ServiceWorker.prototype.postMessage = originalPost;
        caches.keys = async () => {
          await new Promise<void>(resolve => { (window as unknown as CleanupFixture).unblockOfflineCleanup = resolve; });
          Reflect.deleteProperty(caches, 'keys');
          throw new Error('injected cache enumeration failure');
        };
        throw new Error('injected purge failure');
      };
    });
    const confirm = dialog.getByRole('button', { name: 'إفراغ النسخ فقط' });
    const cancel = dialog.getByRole('button', { name: 'إلغاء' });
    await confirm.press('Enter');
    await expect(dialog.getByRole('status')).toContainText('جاري إفراغ النسخ');
    await expect(confirm).toBeFocused();
    await expect(confirm).toHaveAttribute('aria-disabled', 'true');
    await expect(cancel).toHaveAttribute('aria-disabled', 'true');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Escape');
    await expect(confirm).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await page.waitForFunction(() => Boolean((window as unknown as CleanupFixture).unblockOfflineCleanup));
    await page.evaluate(() => (window as unknown as CleanupFixture).unblockOfflineCleanup?.());
    await expect(dialog.getByRole('alert')).toContainText('تعذّر إكمال الإفراغ');
    await expect(page.getByText(/تم إفراغ .*موضوعاً/)).toHaveCount(0);
    await expect(cancel).toBeFocused();
    await cancel.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe('["user-flow-modeling"]');
    expect((await activeBundle(page))?.manifest.complete).toBe(true);
  });

  test('removing one saved lesson focuses the next card without touching its offline copy', async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    await page.goto('/learn/project-idea-mvp');
    await saveCurrentTopic(page);
    await page.goto('/saved');
    const cards = page.locator('article');
    await expect(cards).toHaveCount(2);

    const remainingHeading = cards.nth(1).getByRole('heading');
    const remainingTitle = await remainingHeading.innerText();
    const remainingSlug = (await cards.nth(1).getByRole('link', { name: 'قراءة الدرس' }).getAttribute('href'))?.split('/').at(-1);
    expect(remainingSlug).toBeTruthy();
    await context.setOffline(true);
    const opener = cards.first().getByRole('button', { name: /إزالة موضوع/ });
    const removedTitle = await cards.first().getByRole('heading').innerText();
    await opener.focus();
    const dialog = page.getByRole('dialog', { name: 'إزالة النسخة المحفوظة لهذا الدرس؟' });
    const cancel = dialog.getByRole('button', { name: 'إلغاء', exact: true });
    await page.keyboard.down('Enter');
    try {
      await expect(cancel).toBeFocused();
      await page.keyboard.down('Enter');
      await expect(dialog).toBeVisible({ timeout: 800 });
      await expect(cancel).toBeFocused();
    } finally {
      await page.keyboard.up('Enter');
    }
    await expect(dialog).toHaveAccessibleDescription(new RegExp(removedTitle.split(' ')[0] + '.*المفضلة وموضع القراءة وإجاباتك'));
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(cards).toHaveCount(2);
    await opener.press('Enter');
    await expect(cancel).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'إزالة نسخة هذا الدرس' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(cards).toHaveCount(1);
    await expect(cards.getByRole('heading', { name: remainingTitle, exact: true })).toBeFocused();
    expect((await activeBundle(page, remainingSlug!))?.manifest.complete).toBe(true);
  });

  test('clear-all keyboard dialog cancels or removes only offline copies, regardless of the filter', async ({ page, context }) => {
    await openTopic(page);
    await waitForController(page);
    await saveCurrentTopic(page);
    await page.goto('/learn/project-idea-mvp');
    await saveCurrentTopic(page);
    await page.setViewportSize({ width: 320, height: 800 });

    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['user-flow-modeling', 'project-idea-mvp']));
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['user-flow-modeling']));
      localStorage.setItem('application-checklists-v1', JSON.stringify({ 'user-flow-modeling': ['check-offline-1'] }));
    });

    await page.goto('/saved');
    await expect(page.locator(`a[href="${TOPIC}"]`).filter({ hasText: 'قراءة الدرس' })).toBeVisible();
    const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await search.fill('درس غير موجود');
    await expect(page.getByRole('heading', { name: 'ما في درس محفوظ مطابق' })).toBeVisible();
    const clearSearch = page.getByRole('button', { name: 'مسح البحث', exact: true });
    for (const target of [search, clearSearch, page.getByRole('link', { name: 'شو أعمل لو ما زبط الحفظ؟' })]) {
      const box = (await target.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }

    await context.setOffline(true);
    const trigger = page.getByRole('button', { name: 'إفراغ كل المحفوظات' });
    expect((await trigger.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await trigger.focus();
    const dialog = page.getByRole('dialog', { name: 'إفراغ كل الدروس المحفوظة بدون إنترنت؟' });
    const cancel = dialog.getByRole('button', { name: 'إلغاء', exact: true });
    await page.keyboard.down('Enter');
    try {
      await expect(cancel).toBeFocused();
      await page.keyboard.down('Enter');
      await expect(dialog).toBeVisible({ timeout: 800 });
    } finally {
      await page.keyboard.up('Enter');
    }
    for (const target of [dialog.getByRole('button', { name: 'إلغاء' }), dialog.getByRole('button', { name: 'إفراغ النسخ فقط' })]) {
      const box = (await target.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
    }
    await expect(dialog.getByRole('button', { name: 'إلغاء' })).toBeFocused();
    await expect(dialog).toContainText('عدد الدروس المحفوظة: 2');
    await expect(dialog).toContainText('حتى النسخ اللي مش ظاهرة بسبب البحث');
    await expect(dialog).toContainText('المفضلة وسجل القراءة وإجاباتك واختياراتك تبقى كما هي');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    await page.keyboard.down('Enter');
    try {
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await page.keyboard.down('Enter');
      await expect(dialog).toBeHidden({ timeout: 800 });
      await expect(trigger).toBeFocused();
    } finally {
      await page.keyboard.up('Enter');
    }
    expect((await activeBundle(page, TOPIC_SLUG))?.manifest.complete).toBe(true);
    expect((await activeBundle(page, 'project-idea-mvp'))?.manifest.complete).toBe(true);

    await page.keyboard.press('Enter');
    await expect(dialog.getByRole('button', { name: 'إلغاء' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(dialog.getByRole('button', { name: 'إفراغ النسخ فقط' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
    await expect(page.getByText('لا توجد مواضيع محفوظة حالياً')).toBeVisible();

    const remainingTopicCaches = await page.evaluate(async () => {
      const keys = await caches.keys();
      return keys.filter((key) => key.startsWith('ai-agents-topic-v2-') || key.startsWith('ai-agents-topic-stage-v2-'));
    });
    expect(remainingTopicCaches).toEqual([]);

    const indexKeys = await page.evaluate(async () => {
      const index = await caches.open('ai-agents-topic-index-v2');
      return await index.keys();
    });
    expect(indexKeys).toEqual([]);

    const shellCachePresent = await page.evaluate(async () => {
      const keys = await caches.keys();
      return keys.some((key) => key.startsWith('ai-agents-shell-bundle-v2-'));
    });
    expect(shellCachePresent).toBe(true);

    const learnerRecords = await page.evaluate(() => ({
      bookmarks: localStorage.getItem('engineering_guide_bookmarks'),
      recent: localStorage.getItem('engineering_guide_recently_viewed'),
      checklist: localStorage.getItem('application-checklists-v1'),
    }));
    expect(learnerRecords).toEqual({
      bookmarks: JSON.stringify(['user-flow-modeling', 'project-idea-mvp']),
      recent: JSON.stringify(['user-flow-modeling']),
      checklist: JSON.stringify({ 'user-flow-modeling': ['check-offline-1'] }),
    });
  });
});


test('saved lesson order works offline and search Enter follows the selected order', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  const first = 'project-idea-mvp';
  const later = 'git-project-docs';
  for (const slug of [first, later]) {
    await page.goto(`/learn/${slug}`);
    await waitForController(page);
    await saveCurrentTopic(page);
  }
  const originalBundles = await Promise.all([first, later].map(slug => activeBundle(page, slug)));
  expect(originalBundles.every(bundle => bundle?.manifest.complete)).toBe(true);
  await page.goto('/saved');
  const order = page.getByRole('combobox', { name: 'رتّب الدروس' });
  const cards = page.getByRole('region', { name: 'المحفوظات المحلية' }).getByRole('article');
  await expect(cards).toHaveCount(2);
  await disableHttpCache(context, page);
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(order).toHaveValue('recent');
  await expect(cards.first().locator('h2')).toHaveId(`saved-lesson-${later}`);
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  await search.fill('project');
  await expect(cards).toHaveCount(2);
  await order.focus();
  await page.keyboard.press('ArrowDown');
  await expect(order).toHaveValue('course');
  await expect(order).toBeFocused();
  expect((await order.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(search).toHaveValue('project');
  await expect(cards.first().locator('h2')).toHaveId(`saved-lesson-${first}`);
  const editSearch = page.getByRole('button', { name: 'ارجع لتعديل بحث المحفوظات', exact: true });
  expect((await editSearch.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await cards.last().getByRole('button', { name: /إزالة موضوع/ }).focus();
  await page.keyboard.press('Tab');
  await expect(editSearch).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toBeInViewport();
  await expect(search).toHaveValue('project');
  await expect(order).toHaveValue('course');
  await expect(cards.first().locator('h2')).toHaveId(`saved-lesson-${first}`);
  await expect(page).toHaveURL('/saved');
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(editSearch).toHaveCount(0);
  await expect(order).toHaveValue('course');
  await search.fill('project');
  await search.press('Enter');
  const firstRead = cards.first().locator('a[data-saved-lesson-read]');
  await expect(firstRead).toBeFocused();
  await expect(firstRead).toHaveAttribute('href', `/learn/${first}`);
  const afterBundles = await Promise.all([first, later].map(slug => activeBundle(page, slug)));
  expect(afterBundles).toEqual(originalBundles);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await firstRead.press('Enter');
  await expect(page).toHaveURL(`/learn/${first}`);
  await expect(page.getByRole('region', { name: 'الشرح الكامل' })).toBeVisible();
});

test('an interrupted saved-version update keeps keyboard focus on the cached lesson', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const saved = await activeBundle(page);
  expect(saved?.manifest.complete).toBe(true);
  const version = saved!.payload.contentVersion;

  // Make a deliberately older fixture from the locally saved synthetic copy.
  // Keep the manifest, asset list and bundle pointer; set coherent versions.
  const oldVersion = version - 1;
  expect(oldVersion).toBeGreaterThan(0);
  await page.evaluate(async ({ cacheName, bundleId, path, oldVersion }) => {
    const cache = await caches.open(cacheName);
    const htmlUrl = new URL(path, location.origin).href;
    const payloadUrl = new URL('/__ai_agents_offline_v2__/bundle/' + encodeURIComponent(bundleId) + '/payload.json', location.origin).href;
    const html = await cache.match(htmlUrl);
    const payloadResponse = await cache.match(payloadUrl);
    if (!html || !payloadResponse) throw new Error('Missing saved fixture');
    const source = await html.text();
    const older = source.replace(/data-offline-content-version="[0-9]+"/, `data-offline-content-version="${oldVersion}"`);
    if (older === source) throw new Error('Missing saved version marker');
    const payload = await payloadResponse.json();
    payload.contentVersion = oldVersion;
    payload.metadata.contentVersion = oldVersion;
    payload.metadata.version = String(oldVersion);
    payload.learningContent.contentVersion = oldVersion;
    await cache.put(htmlUrl, new Response(older, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    await cache.put(payloadUrl, new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } }));
  }, { cacheName: saved!.pointer.cacheName, bundleId: saved!.pointer.bundleId, path: TOPIC, oldVersion });
  const fixture = await activeBundle(page);
  expect(fixture?.payload.contentVersion).toBe(oldVersion);
  const placeKey = `ai-agents-reader-place-v1:${TOPIC_SLUG}`;
  const place = JSON.stringify({ version: oldVersion, anchor: 'reader-steps' });
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), { key: placeKey, value: place });
  await page.goto('/saved');
  const card = page.locator(`#saved-lesson-${TOPIC_SLUG}`).locator('xpath=ancestor::article');
  const update = card.getByRole('link', { name: 'افتح أدوات التحديث في الدرس', exact: true });
  const read = card.getByRole('link', { name: /^قراءة الدرس :/ });
  await expect(update).toBeVisible();
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  const order = page.getByRole('combobox', { name: 'رتّب الدروس' });
  await search.fill(TOPIC_SLUG);
  await order.selectOption('course');
  const updateHref = await update.getAttribute('href');
  expect(updateHref).toMatch(new RegExp('^' + TOPIC + '#'));
  await update.press('Enter');
  await expect(page).toHaveURL(updateHref!);
  await page.goBack();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue(TOPIC_SLUG);
  await expect(order).toHaveValue('course');
  await expect(update).toBeVisible();
  // Opening the update tools does not replace the older bundle or reading place.
  expect(await activeBundle(page)).toEqual(fixture);
  expect(await page.evaluate(key => localStorage.getItem(key), placeKey)).toBe(place);

  await update.focus();
  await context.setOffline(true);
  await expect(update).toHaveCount(0);
  await expect(read).toBeFocused();
  await expect(read).toBeInViewport();
  await expect(read).toHaveAccessibleDescription(/بدون نت، بتفتح النسخة المحفوظة في هذا المتصفح/);
  // The older fixture retains the actual native reader targets. Read them
  // from its cached HTML rather than withholding them based on edition alone.
  await expect(card.getByRole('link', { name: /^افتح فحص المفاهيم المحفوظ/ })).toHaveAttribute('href', TOPIC + '#reader-quiz');
  await expect(card.getByRole('link', { name: /^افتح الشرح المحفوظ مباشرة/ })).toHaveAttribute('href', TOPIC + '#reader-explanation');
  await expect(card.getByRole('link', { name: /^افتح المخطط المحفوظ/ })).toHaveAttribute('href', TOPIC + '#reader-diagram');
  await expect(read).not.toHaveAccessibleDescription(/رابط القسم المباشر مش مؤكّد/);
  expect(await activeBundle(page)).toEqual(fixture);
  const resume = card.getByRole('link', { name: /^تابع من: خطوات التطبيق/ });
  await expect(resume).toHaveAttribute('href', TOPIC + '#reader-steps');
  await resume.focus();
  await context.setOffline(false);
  await expect(update).toBeVisible();
  await expect(resume).toHaveCount(0);
  await expect(read).toBeFocused();
  expect(await page.evaluate(key => localStorage.getItem(key), placeKey)).toBe(place);

  await update.focus();
  await context.setOffline(true);
  await expect(read).toBeFocused();
  await expect(resume).toHaveAttribute('href', TOPIC + '#reader-steps');
  const [cached] = await Promise.all([
    page.waitForResponse(r => r.request().isNavigationRequest() && new URL(r.url()).pathname === TOPIC),
    page.keyboard.press('Enter'),
  ]);
  expect(cached.fromServiceWorker()).toBe(true);
  await page.waitForURL(TOPIC, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { level: 1 }).first()).toContainText('نمذجة مسارات تدفق المستخدم');
  await expect(page.getByRole('heading', { name: 'فحص ذاتي للمفاهيم', exact: true })).toBeVisible();
  expect(await activeBundle(page)).toEqual(fixture);
});

test('an offline saved card jumps to its verified diagram and Back restores that exact shortcut', async ({ page, context }) => {
  test.setTimeout(90_000);
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = await activeBundle(page);
  expect(original?.payload.metadata.diagramCount).toBeGreaterThan(0);
  await page.goto('/saved');
  const name = /^افتح المخطط المحفوظ/;
  await expect(page.getByRole('link', { name })).toHaveCount(0);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await page.setViewportSize({ width: 320, height: 800 });
  const card = page.getByRole('article');
  const diagramLink = card.getByRole('link', { name });
  const read = card.getByRole('link', { name: /^قراءة الدرس/ });
  await expect(diagramLink).toHaveAttribute('href', TOPIC + '#reader-diagram');
  expect((await diagramLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await diagramLink.focus();
  await context.setOffline(false);
  const signal = (value: boolean) => page.evaluate(online => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: online });
    window.dispatchEvent(new Event(online ? 'online' : 'offline'));
  }, value);
  await signal(true);
  await expect(diagramLink).toHaveCount(0);
  await expect(read).toBeFocused();
  await context.setOffline(true);
  await signal(false);
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  await search.fill(TOPIC_SLUG);
  const [response] = await Promise.all([
    page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === TOPIC),
    diagramLink.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL(TOPIC + '#reader-diagram');
  await expect(page.locator('#reader-diagram')).toBeFocused();
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await expect(diagram.locator('.mermaid-zoombox svg')).toBeVisible({ timeout: 20_000 });
  await page.goBack();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue(TOPIC_SLUG);
  await expect(diagramLink).toBeFocused();
  expect(await activeBundle(page)).toEqual(original);
  expect(await page.evaluate(key => localStorage.getItem(key), 'ai-agents-reader-place-v1:' + TOPIC_SLUG)).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('saved practice steps open from verified offline HTML and Back preserves search and focus', async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = await activeBundle(page);
  await page.goto('/saved');
  const name = /^افتح خطوات التطبيق المحفوظة/;
  const shortcut = page.getByRole('link', { name });
  await expect(shortcut).toHaveCount(0);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  await search.fill(TOPIC_SLUG);
  await expect(shortcut).toHaveAttribute('href', TOPIC + '#reader-steps');
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [response] = await Promise.all([
    page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === TOPIC),
    shortcut.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL(TOPIC + '#reader-steps');
  const steps = page.locator('#reader-steps');
  await expect(steps).toBeFocused();
  await expect(steps).toBeInViewport();
  await page.goBack();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue(TOPIC_SLUG);
  await expect(shortcut).toBeFocused();
  await context.setOffline(false);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    window.dispatchEvent(new Event('online'));
  });
  await expect(shortcut).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^قراءة الدرس/ })).toBeFocused();
  expect(await activeBundle(page)).toEqual(original);
  expect(await page.evaluate(key => localStorage.getItem(key), 'ai-agents-reader-place-v1:' + TOPIC_SLUG)).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('returning from a saved quiz restores its own shortcut from the list and a direct card link', async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = await activeBundle(page);
  expect(original?.payload.metadata.quiz?.questionCount).toBeGreaterThan(0);
  await page.goto('/saved');
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  for (const savedPath of ['/saved', '/saved#saved-lesson-user-flow-modeling']) {
    const loaded = await page.goto(savedPath);
    expect((loaded ?? await page.reload())?.fromServiceWorker()).toBe(true);
    const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    await search.fill(TOPIC_SLUG);
    const link = page.getByRole('link', { name: /^افتح فحص المفاهيم المحفوظ/ });
    await expect(link).toHaveAttribute('href', TOPIC + '#reader-quiz');
    const [response] = await Promise.all([
      page.waitForResponse(res => res.request().isNavigationRequest() && new URL(res.url()).pathname === TOPIC),
      link.press('Enter'),
    ]);
    expect(response.fromServiceWorker()).toBe(true);
    await expect(page.getByRole('heading', { name: 'فحص ذاتي للمفاهيم', exact: true })).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(savedPath);
    await expect(search).toHaveValue(TOPIC_SLUG);
    await expect(link).toBeFocused();
  }
  expect(await activeBundle(page)).toEqual(original);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a saved rubric opens on the same local lesson and returns to its own shortcut', async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = await activeBundle(page);
  const records = () => page.evaluate(() => ({
    attempts: localStorage.getItem('ai-agents-quiz-attempts-v1'),
    rubric: localStorage.getItem('ai-agents-practical-assessments-v1'),
    place: localStorage.getItem('ai-agents-reader-place-v1:user-flow-modeling'),
  }));
  const before = await records();
  await page.goto('/saved');
  const shortcut = page.getByRole('link', { name: /^افتح معايير التمرين المحفوظة/ });
  await expect(shortcut).toHaveCount(0);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  await search.fill(TOPIC_SLUG);
  await expect(shortcut).toHaveAttribute('href', TOPIC + '#reader-rubric');
  await expect(shortcut).toHaveAccessibleDescription(/إصدار المحتوى المحفوظ/);
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [response] = await Promise.all([
    page.waitForResponse(res => res.request().isNavigationRequest() && new URL(res.url()).pathname === TOPIC),
    shortcut.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL(TOPIC + '#reader-rubric');
  const rubric = page.locator('#reader-rubric');
  await expect(rubric).toBeFocused();
  await expect(rubric).toBeInViewport();
  await expect(rubric.locator('xpath=ancestor::section[1]').getByText('مخرجات المشروع لمراجعتها', { exact: true })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL('/saved');
  await expect(search).toHaveValue(TOPIC_SLUG);
  await expect(shortcut).toBeFocused();
  await context.setOffline(false);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    window.dispatchEvent(new Event('online'));
  });
  await expect(shortcut).toHaveCount(0);
  await expect(page.getByRole('link', { name: /^قراءة الدرس/ })).toBeFocused();
  expect(await activeBundle(page)).toEqual(original);
  expect(await records()).toEqual(before);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('saved explanation opens verified offline HTML directly and Back restores the exact shortcut', async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = await activeBundle(page);
  const marker = 'ai-agents-reader-place-v1:' + TOPIC_SLUG;
  expect(original?.manifest.complete).toBe(true);
  await page.goto('/saved');
  const card = page.locator('#saved-lesson-' + TOPIC_SLUG).locator('xpath=ancestor::article');
  const shortcut = card.getByRole('link', { name: /^افتح الشرح المحفوظ مباشرة/ });
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  const order = page.getByRole('combobox', { name: 'رتّب الدروس' });
  await expect(card.getByRole('link', { name: /^قراءة الدرس/ })).toBeVisible();
  await expect(shortcut).toHaveCount(0);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(TOPIC_SLUG);
  await order.selectOption('course');
  await expect(shortcut).toHaveAttribute('href', TOPIC + '#reader-explanation');
  await expect(shortcut).toHaveAccessibleDescription(/إصدار المحتوى المحفوظ/);
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [response] = await Promise.all([
    page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === TOPIC),
    shortcut.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL(TOPIC + '#reader-explanation');
  const region = page.getByRole('region', { name: 'الشرح الكامل', exact: true });
  await expect(region).toBeFocused();
  await expect(region).toBeInViewport();
  await page.goBack();
  await expect(search).toHaveValue(TOPIC_SLUG);
  await expect(order).toHaveValue('course');
  await expect(shortcut).toBeFocused();
  expect(await activeBundle(page)).toEqual(original);
  expect(await page.evaluate(key => localStorage.getItem(key), marker)).toBeNull();

  await context.setOffline(false);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, value: true });
    window.dispatchEvent(new Event('online'));
  });
  await expect(shortcut).toHaveCount(0);
  await expect(card.getByRole('link', { name: /^قراءة الدرس/ })).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Back from a saved reading place restores the same link only if its target is unchanged', async ({ page, context }) => {
  test.setTimeout(110_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = await activeBundle(page);
  expect(original?.manifest.complete).toBe(true);
  const key = 'ai-agents-reader-place-v1:' + TOPIC_SLUG;
  const setMarker = (anchor: string) => page.evaluate(({ key, anchor, version }) =>
    localStorage.setItem(key, JSON.stringify({ anchor, version })), { key, anchor, version: original!.payload.contentVersion });
  await setMarker('reader-steps');
  await page.goto('/saved');
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  for (const [savedPath, nextAnchor] of [
    ['/saved#saved-lesson-user-flow-modeling', 'reader-steps'],
    ['/saved', 'reader-explanation'],
    ['/saved#saved-lesson-user-flow-modeling', null],
  ] as const) {
    await setMarker('reader-steps');
    const loaded = await page.goto(savedPath);
    expect((loaded ?? await page.reload())?.fromServiceWorker()).toBe(true);
    const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
    const order = page.getByRole('combobox', { name: 'رتّب الدروس' });
    await search.fill(TOPIC_SLUG);
    await order.selectOption('course');
    const resume = page.locator('a[data-saved-resume-slug="' + TOPIC_SLUG + '"]');
    const read = page.getByRole('link', { name: /^قراءة الدرس :/ });
    await expect(resume).toHaveAttribute('href', TOPIC + '#reader-steps');
    const [offlineResponse] = await Promise.all([
      page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === TOPIC),
      resume.press('Enter'),
    ]);
    expect(offlineResponse.fromServiceWorker()).toBe(true);
    await expect(page).toHaveURL(TOPIC + '#reader-steps');
    await expect(page.locator('#reader-steps')).toBeFocused();
    if (nextAnchor === null) await page.evaluate(name => localStorage.removeItem(name), key);
    else if (nextAnchor !== 'reader-steps') await setMarker(nextAnchor);
    await page.goBack();
    await expect(page).toHaveURL(savedPath);
    await expect(search).toHaveValue(TOPIC_SLUG);
    await expect(order).toHaveValue('course');
    if (nextAnchor === null) await expect(resume).toHaveCount(0);
    else await expect(resume).toHaveAttribute('href', TOPIC + '#' + nextAnchor);
    if (nextAnchor !== 'reader-steps') {
      await expect(read).toBeFocused();
      if (nextAnchor !== null) await expect(resume).not.toBeFocused();
    } else {
      await expect(resume).toBeFocused();
    }
    expect(await activeBundle(page)).toEqual(original);
    const marker = await page.evaluate(name => JSON.parse(localStorage.getItem(name) ?? 'null'), key);
    expect(marker?.anchor ?? null).toBe(nextAnchor);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});

test('a known newer saved lesson cannot be updated from the older open reader', async ({ page, context }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const saved = await activeBundle(page);
  expect(saved?.manifest.complete).toBe(true);
  const currentVersion = saved!.payload.contentVersion;
  const newerVersion = currentVersion + 1;

  // Controlled fixture: the old reader still comes from the real local build,
  // while the coherent browser copy advertises a newer content edition.
  await page.evaluate(async ({ pointer, path, newerVersion }) => {
    const cache = await caches.open(pointer.cacheName);
    const htmlUrl = new URL(path, location.origin).href;
    const payloadUrl = new URL('/__ai_agents_offline_v2__/bundle/' + encodeURIComponent(pointer.bundleId) + '/payload.json', location.origin).href;
    const html = await cache.match(htmlUrl);
    const payloadResponse = await cache.match(payloadUrl);
    if (!html || !payloadResponse) throw new Error('Missing saved fixture');
    const source = await html.text();
    const marked = source.replace(/data-offline-content-version="[0-9]+"/, `data-offline-content-version="${newerVersion}"`);
    if (marked === source) throw new Error('Missing saved content marker');
    const payload = await payloadResponse.json();
    payload.contentVersion = newerVersion;
    payload.metadata.contentVersion = newerVersion;
    payload.metadata.version = String(newerVersion);
    payload.learningContent.contentVersion = newerVersion;
    await cache.put(htmlUrl, new Response(marked, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    await cache.put(payloadUrl, new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } }));
  }, { pointer: saved!.pointer, path: TOPIC, newerVersion });
  const fixture = await activeBundle(page);
  expect(fixture?.payload.contentVersion).toBe(newerVersion);
  await openTopic(page);
  const tools = page.getByRole('group', { name: 'أدوات قراءة الموضوع' });
  const update = tools.getByRole('button', { name: 'تحديث النسخة المحفوظة', exact: true });
  await expect(tools.getByText(/الصفحة المفتوحة تعرض إصدارًا أقدم من نسختك المحفوظة/)).toBeVisible();
  await expect(update).toBeDisabled();
  await expect(update).toHaveAccessibleDescription(new RegExp('الإصدار المفتوح: ' + currentVersion + '.*المحفوظ.*' + newerVersion + '.*ما بنطلب تحديث'));
  await page.evaluate(() => {
    const post = ServiceWorker.prototype.postMessage;
    Reflect.set(window, 'testOldReaderWrites', 0);
    ServiceWorker.prototype.postMessage = function (message: unknown, ...rest: unknown[]) {
      if (message && typeof message === 'object' && 'type' in message && message.type === 'CACHE_TOPIC_UNIT') Reflect.set(window, 'testOldReaderWrites', Number(Reflect.get(window, 'testOldReaderWrites')) + 1);
      return Reflect.apply(post, this, [message, ...rest]);
    };
  });
  await update.focus();
  await page.keyboard.press('Enter');
  await update.dispatchEvent('click');
  await expect(update).toBeFocused();
  expect(await page.evaluate(() => Reflect.get(window, 'testOldReaderWrites'))).toBe(0);
  expect(await activeBundle(page)).toEqual(fixture);
  await expect(tools.getByRole('link', { name: 'اعرض نسخة هذا الدرس في المحفوظات', exact: true })).toHaveAttribute('href', '/saved#saved-lesson-' + TOPIC_SLUG);
  const help = tools.getByRole('link', { name: 'ليش تحديث الدرس المحفوظ متوقّف؟', exact: true });
  expect((await help.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await help.focus();
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(help).toHaveAttribute('aria-disabled','true',{timeout:3000});
  await expect(help).toBeFocused();
  await expect(help).not.toHaveAttribute('href');
  await expect(help).toHaveAccessibleDescription(/المتصفح بدون اتصال/);
  await help.press('Enter');
  await expect(page).toHaveURL(TOPIC);
  expect(await activeBundle(page)).toEqual(fixture);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(help).toBeFocused();
  await expect(help).toHaveAttribute('href','/faq#faq-question-offline-restore');
  await expect(update).toBeDisabled();
  await help.press('Enter');
  await expect(page).toHaveURL('/faq#faq-question-offline-restore');
  const answer = page.locator('#faq-question-offline-restore');
  await expect(answer).toBeFocused();
  await expect(answer.locator('..')).toHaveAttribute('open', '');
  await expect(answer.locator('..')).toContainText('زر التحديث بيتعطّل من الصفحة الأقدم حتى لو أنت متصل');
  expect(await activeBundle(page)).toEqual(fixture);
});

test('saved filename search uses links from the verified local HTML, not the newer catalog', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  const packSlug = 'nextjs-app-router';
  const composeSlug = 'docker-container-workflow';
  for (const slug of [packSlug, composeSlug]) {
    await page.goto('/learn/' + slug);
    await waitForController(page);
    await saveCurrentTopic(page);
  }
  const before = await activeBundle(page, composeSlug);
  expect(before?.manifest.complete).toBe(true);
  const oldVersion = before!.payload.contentVersion - 1;
  expect(oldVersion).toBeGreaterThan(0);
  // Synthetic older cache fixture: same coherent bundle and authored course,
  // but no native download link. Do not mutate live content or learner data.
  await page.evaluate(async ({ cacheName, bundleId, oldVersion, slug }) => {
    const cache = await caches.open(cacheName);
    const htmlUrl = new URL('/learn/' + slug, location.origin).href;
    const payloadUrl = new URL('/__ai_agents_offline_v2__/bundle/' + encodeURIComponent(bundleId) + '/payload.json', location.origin).href;
    const html = await cache.match(htmlUrl);
    const response = await cache.match(payloadUrl);
    if (!html || !response) throw Error('Missing saved fixture');
    const text = await html.text();
    const removed = text.replace(/<a\b[^>]*\bdownload="compose_config_lab\.py"[^>]*>[\s\S]*?<\/a>/, '');
    if (removed === text) throw Error('Expected native link in original fixture');
    const older = removed.replace(/data-offline-content-version="[0-9]+"/, `data-offline-content-version="${oldVersion}"`);
    const payload = await response.json();
    payload.contentVersion = oldVersion;
    payload.metadata.contentVersion = oldVersion;
    payload.metadata.version = String(oldVersion);
    payload.learningContent.contentVersion = oldVersion;
    await cache.put(htmlUrl, new Response(older, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    await cache.put(payloadUrl, new Response(JSON.stringify(payload), { headers: { 'Content-Type': 'application/json' } }));
  }, { cacheName: before!.pointer.cacheName, bundleId: before!.pointer.bundleId, oldVersion, slug: composeSlug });
  await page.goto('/saved');
  const finder = page.getByRole('search', { name: 'المحفوظات' });
  const search = finder.getByRole('searchbox');
  const cards = page.getByRole('region', { name: 'المحفوظات المحلية' }).getByRole('article');
  await expect(cards).toHaveCount(2);
  await search.fill('next-layout-lab-sources.zip');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('ملف مطابق في هذه النسخة');
  await expect(cards.first()).toContainText('القراءة أثناء الاتصال قد تعرض نسخة الموقع المختلفة');
  await expect(page.getByRole('link', { name: /افتح مختبر الملف المحفوظ:/ })).toHaveCount(0);
  const directPack = cards.first().getByRole('button', { name: 'نزّل الملف من النسخة المحفوظة: next-layout-lab-sources.zip', exact: true });
  await search.press('Enter');
  await expect(directPack).toBeFocused();
  const [directPackDownload] = await Promise.all([page.waitForEvent('download'), directPack.press('Enter')]);
  expect(directPackDownload.suggestedFilename()).toBe('next-layout-lab-sources.zip');
  expect(inspectDownloadedSourcePack((await directPackDownload.path())!).get('README.md')).toBe(NEXT_LAYOUT_SOURCE_README);
  await expect(page).toHaveURL('/saved');
  await search.focus();

  await search.press('Escape');
  await disableHttpCache(context, page);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(cards).toHaveCount(2);
  await search.fill('compose_config_lab.py');
  await expect(cards).toHaveCount(0);
  await expect(page.getByText(/قد يكون الدرس محفوظًا بإصدار ما فيه هذا الملف/)).toBeVisible();
  const olderGuide=page.getByRole('complementary',{name:'ملف تدريب من الفهرس، مش نتيجة محفوظة'});
  await expect(olderGuide).toContainText('ما لقينا رابط تنزيل الملف المطلوب في النسخة المفحوصة');
  await expect(olderGuide.getByRole('link')).toHaveCount(0);
  await expect(cards).toHaveCount(0);
  await search.fill(composeSlug);
  await expect(cards).toHaveCount(1);
  await expect(cards.first().locator('h2')).toHaveId('saved-lesson-' + composeSlug);
  await search.fill('«NEXT-LAYOUT-LAB-SOURCES.ZIP»،');
  await expect(cards).toHaveCount(1);
  const shortcut = page.getByRole('link', { name: 'افتح مختبر الملف المحفوظ: next-layout-lab-sources.zip', exact: true });
  await expect(shortcut).toHaveAttribute('href', '/learn/nextjs-app-router#next-navigation-state-example');
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await search.press('Enter');
  await expect(shortcut).toBeFocused();
  let downloads = 0;
  page.on('download', () => downloads++);
  const [response] = await Promise.all([page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === '/learn/nextjs-app-router'), shortcut.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL('/learn/nextjs-app-router#next-navigation-state-example');
  await expect(page.locator('#next-navigation-state-example')).toBeFocused();
  expect(downloads).toBe(0);
  const source = page.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: next-layout-lab-sources.zip', exact: true });
  const [download] = await Promise.all([page.waitForEvent('download'), source.press('Enter')]);
  expect(download.suggestedFilename()).toBe('next-layout-lab-sources.zip');
  expect((await readFile(await download.path())).subarray(0, 4)).toEqual(Buffer.from([0x50, 0x4b, 3, 4]));
  await page.goBack();
  await expect(search).toHaveValue('«NEXT-LAYOUT-LAB-SOURCES.ZIP»،');
  await expect(shortcut).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('saved diagram filename search uses actual source links and downloads text without a renderer', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  for (const slug of ['mermaid-syntax', 'plantuml', 'use-case-diagram']) {
    await page.goto('/learn/' + slug);
    await waitForController(page);
    await saveCurrentTopic(page);
  }
  await page.goto('/saved');
  const finder = page.getByRole('search', { name: 'المحفوظات' });
  const search = finder.getByRole('searchbox');
  const cards = page.getByRole('region', { name: 'المحفوظات المحلية' }).getByRole('article');
  await expect(cards).toHaveCount(3);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  for (const [filename, slug, anchor, label] of [
    ['broken.mmd', 'mermaid-syntax', 'mermaid-meaning-review-example', 'تنزيل مصدر المثال A: broken.mmd'],
    ['wrong-meaning.mmd', 'mermaid-syntax', 'mermaid-meaning-review-example', 'تنزيل مصدر المثال B: wrong-meaning.mmd'],
    ['expected-meaning.mmd', 'mermaid-syntax', 'mermaid-meaning-review-example', 'تنزيل مصدر المثال C: expected-meaning.mmd'],
    ['plantuml-intro.puml', 'plantuml', 'plantuml-intro-source', 'تنزيل مصدر PlantUML: plantuml-intro.puml'],
    ['borrowhub-use-case.puml', 'use-case-diagram', 'borrowhub-use-case-source', 'تنزيل مصدر PlantUML: borrowhub-use-case.puml'],
  ] as const) {
    await search.fill(filename);
    await expect(cards).toHaveCount(1);
    const shortcut = page.getByRole('link', { name: 'افتح مصدر المخطط المحفوظ: ' + filename, exact: true });
    await expect(shortcut).toHaveAttribute('href', '/learn/' + slug + '#' + anchor);
    if (filename === 'expected-meaning.mmd' || filename === 'borrowhub-use-case.puml') {
      const direct = cards.first().getByRole('button', { name: 'نزّل الملف من النسخة المحفوظة: ' + filename, exact: true });
      const [download] = await Promise.all([page.waitForEvent('download'), direct.press('Enter')]);
      expect(download.suggestedFilename()).toBe(filename);
      expect((await readFile(await download.path(), 'utf8')).startsWith(filename.endsWith('.puml') ? '@startuml' : 'flowchart TD')).toBe(true);
      await expect(page).toHaveURL('/saved');
    }

    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await search.press('Enter');
    await expect(shortcut).toBeFocused();
    const [response] = await Promise.all([
      page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === '/learn/' + slug),
      shortcut.press('Enter'),
    ]);
    expect(response.fromServiceWorker()).toBe(true);
    await expect(page.locator('#' + anchor)).toBeFocused();
    const source = page.getByRole('link', { name: label, exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), source.press('Enter')]);
    expect(download.suggestedFilename()).toBe(filename);
    const content = await readFile(await download.path(), 'utf8');
    expect(content.startsWith(filename.endsWith('.puml') ? '@startuml' : 'flowchart TD')).toBe(true);
    await page.goBack();
    await expect(search).toHaveValue(filename);
    await expect(shortcut).toBeFocused();
  }
});

test('an explicit saved filename download uses the verified local bytes even online and refuses a changed link', async ({ page, context }, testInfo) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'python-backend-foundation';
  const name = 'quantity_lab.py';
  await page.goto('/learn/' + slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  const bundle = await activeBundle(page, slug);
  expect(bundle?.manifest.complete).toBe(true);
  // Browser-local synthetic fixture only. The online source stays unchanged.
  const fixture = await page.evaluate(async ({ cacheName, slug, name }) => {
    const cache = await caches.open(cacheName);
    const url = new URL('/learn/' + slug, location.origin).href;
    const response = await cache.match(url);
    if (!response) throw Error('no saved HTML');
    const original = await response.text();
    const template = document.createElement('template');
    template.innerHTML = original;
    const link = template.content.querySelector<HTMLAnchorElement>('a[download="' + name + '"]');
    const href = link?.getAttribute('href');
    if (!href?.startsWith('data:application/octet-stream;charset=utf-8,')) throw Error('no reviewed source');
    const originalSource = decodeURIComponent(href.slice(href.indexOf(',') + 1));
    const source = originalSource + '\n# Synthetic saved-copy verification marker\n';
    const marker = href.slice(0, href.indexOf(',') + 1) + encodeURIComponent(source);
    const modified = original.replace(href, marker);
    if (modified === original) throw Error('fixture not applied');
    await cache.put(url, new Response(modified, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    return { original, modified, source, marker, originalSource };
  }, { cacheName: bundle!.pointer.cacheName, slug, name });
  expect(fixture.source).not.toBe(fixture.originalSource);
  await page.goto('/saved');
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  await search.fill(name);
  const card = page.locator('article').filter({ has: page.locator('#saved-lesson-' + slug) });
  const button = card.getByRole('button', { name: 'نزّل الملف من النسخة المحفوظة: ' + name, exact: true });
  const status = card.locator('#saved-training-download-status-' + slug);
  await expect(button).toBeVisible();
  expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await search.press('Enter');
  await expect(button).toBeFocused();
  let downloads = 0;
  page.on('download', () => downloads++);
  expect(downloads).toBe(0);
  const [online] = await Promise.all([page.waitForEvent('download'), button.press('Enter')]);
  expect(online.suggestedFilename()).toBe(name);
  expect(await readFile(await online.path(), 'utf8')).toBe(fixture.source);
  await expect(status).toContainText('طُلب تنزيل الملف');
  await expect(page).toHaveURL('/saved');
  await expect(button).toBeFocused();
  expect(downloads).toBe(1);
  await button.locator('..').screenshot({ path: testInfo.outputPath('cached-download-320.png') });

  await context.setOffline(true);
  // Keep the result displayed, then replace only its target with a non-native
  // URL. A fresh read must refuse it rather than fall back to the web or the
  // original catalog. No mutation of the pointer or learner data is allowed.
  await page.evaluate(async ({ cacheName, slug, modified, marker }) => {
    const cache = await caches.open(cacheName);
    await cache.put(new URL('/learn/' + slug, location.origin).href,
      new Response(modified.replace(marker, '/unreviewed-download'), { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  }, { cacheName: bundle!.pointer.cacheName, slug, modified: fixture.modified, marker: fixture.marker });
  await button.press('Enter');
  await expect(status).toContainText('لم نطلب تنزيلًا');
  expect(downloads).toBe(1);
  expect((await activeBundle(page, slug))!.pointer.bundleId).toBe(bundle!.pointer.bundleId);
  await expect(button).toBeFocused();
  await page.evaluate(async ({ cacheName, slug, modified }) => {
    const cache = await caches.open(cacheName);
    await cache.put(new URL('/learn/' + slug, location.origin).href,
      new Response(modified, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
  }, { cacheName: bundle!.pointer.cacheName, slug, modified: fixture.modified });
  const [offline] = await Promise.all([page.waitForEvent('download'), button.press('Enter')]);
  expect(await readFile(await offline.path(), 'utf8')).toBe(fixture.source);
  expect(downloads).toBe(2);
  await expect(status).toContainText('راجع تنزيلات المتصفح');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  expect((await activeBundle(page, slug))!.pointer).toEqual(bundle!.pointer);
});

test('saved file preparation cancels stale requests and rechecks the active pointer without writing it', async ({ page, context }, testInfo) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'python-backend-foundation';
  const name = 'quantity_lab.py';
  await page.goto('/learn/' + slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = (await activeBundle(page, slug))!;
  expect(original.manifest.complete).toBe(true);

  // These gates delay exactly one cache read at a time. The subsequent pointer
  // read is separately observed, so the test never assumes a slow read ended.
  const installGate = async (target: 'html' | 'pointer') => page.evaluate(({ slug, target }) => {
    const state = window as typeof window & {
      savedFileGate?: { entered: boolean; released: boolean; finalRead: boolean; release: () => void; restore: () => void };
    };
    state.savedFileGate?.restore();
    const originalMatch = Cache.prototype.match;
    const htmlPath = '/learn/' + slug;
    const pointerPath = '/__ai_agents_offline_v2__/topics/' + slug;
    let pointerReads = 0;
    let resolveGate: () => void = () => {};
    const gate = new Promise<void>(resolve => { resolveGate = resolve; });
    const control = {
      entered: false, released: false, finalRead: false,
      release() { control.released = true; resolveGate(); },
      restore() { control.release(); Cache.prototype.match = originalMatch; },
    };
    state.savedFileGate = control;
    Cache.prototype.match = async function(request, options) {
      const path = new URL(typeof request === 'string' ? request : request instanceof URL ? request.href : request.url, location.origin).pathname;
      if (path === pointerPath) pointerReads += 1;
      const mustDelay = target === 'html' ? path === htmlPath : path === pointerPath && pointerReads === 2;
      if (mustDelay && !control.entered) {
        control.entered = true;
        await gate;
        const response = await originalMatch.call(this, request, options);
        if (target === 'pointer') control.finalRead = true;
        return response;
      }
      const response = await originalMatch.call(this, request, options);
      if (target === 'html' && control.released && path === pointerPath) control.finalRead = true;
      return response;
    };
  }, { slug, target });
  const waitForGate = async () => {
    await expect.poll(() => page.evaluate(() => (window as any).savedFileGate?.entered)).toBe(true);
  };
  const releaseGate = async () => {
    await page.evaluate(() => (window as any).savedFileGate.release());
    await expect.poll(() => page.evaluate(() => (window as any).savedFileGate?.finalRead)).toBe(true);
    // Let the completed cache response reach the awaiting click handler.
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
    await page.evaluate(() => (window as any).savedFileGate.restore());
  };

  await page.goto('/saved');
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  await search.fill(name);
  const card = page.locator('article').filter({ has: page.locator('#saved-lesson-' + slug) });
  const downloadButton = card.getByRole('button', { name: 'نزّل الملف من النسخة المحفوظة: ' + name, exact: true });
  const cancel = card.getByRole('button', { name: 'إلغاء طلب تجهيز الملف', exact: true });
  const status = card.locator('#saved-training-download-status-' + slug);
  await expect(downloadButton).toBeVisible();
  let downloads = 0;
  page.on('download', () => downloads++);

  await installGate('html');
  await downloadButton.press('Enter');
  await waitForGate();
  await expect(downloadButton).toHaveAttribute('aria-disabled', 'true');
  expect((await cancel.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(status).toContainText('جارٍ التحقّق');
  await cancel.screenshot({ path: testInfo.outputPath('cancel-320.png') });
  await cancel.press('Enter');
  await expect(downloadButton).toBeFocused();
  await expect(status).toContainText('أُلغي تجهيز الملف');
  await expect(search).toHaveValue(name);
  // Retry while the cancelled operation is still blocked.
  const [retry] = await Promise.all([page.waitForEvent('download'), downloadButton.press('Enter')]);
  expect(retry.suggestedFilename()).toBe(name);
  await expect(status).toContainText('طُلب تنزيل الملف');
  await releaseGate();
  expect(downloads).toBe(1);
  await expect(status).toContainText('طُلب تنزيل الملف');

  await installGate('html');
  await downloadButton.press('Enter');
  await waitForGate();
  await search.fill('not-a-saved-filename');
  await expect(downloadButton).toHaveCount(0);
  await releaseGate();
  expect(downloads).toBe(1);
  await search.fill(name);
  await expect(downloadButton).toBeVisible();
  await expect(status).toContainText('يقرأ رابط الملف');

  // Create a second coherent versioned copy in the test browser. The first
  // copy remains readable; only the active index pointer switches from a
  // second tab before the final check. No actual student files are involved.
  const other = await context.newPage();
  await other.goto('/learn/' + slug);
  const nextPointer = await other.evaluate(async ({ slug, current }) => {
    const id = current.pointer.bundleId + '-replacement';
    const cacheName = 'ai-agents-topic-v2-' + slug + '-' + id;
    const from = await caches.open(current.pointer.cacheName);
    const to = await caches.open(cacheName);
    const prefix = '/__ai_agents_offline_v2__/bundle/';
    for (const request of await from.keys()) {
      const response = await from.match(request);
      if (!response) throw Error('copy incomplete');
      if (new URL(request.url).pathname.startsWith(prefix)) continue;
      await to.put(request, response);
    }
    const metadata = { ...current.payload.metadata, bundleId: id };
    const payload = { ...current.payload, metadata, bundleId: id };
    const manifest = { ...current.manifest, bundleId: id, payloadPath: prefix + encodeURIComponent(id) + '/payload.json' };
    await to.put(new URL(prefix + encodeURIComponent(id) + '/payload.json', location.origin).href, new Response(JSON.stringify(payload)));
    await to.put(new URL(prefix + encodeURIComponent(id) + '/manifest.json', location.origin).href, new Response(JSON.stringify(manifest)));
    return { ...current.pointer, bundleId: id, cacheName, metadata };
  }, { slug, current: original });
  await installGate('pointer');
  await downloadButton.press('Enter');
  await waitForGate();
  await other.evaluate(async ({ slug, nextPointer }) => {
    const index = await caches.open('ai-agents-topic-index-v2');
    await index.put(new URL('/__ai_agents_offline_v2__/topics/' + slug, location.origin).href, new Response(JSON.stringify(nextPointer)));
  }, { slug, nextPointer });
  await cancel.focus();
  await releaseGate();
  await expect(status).toContainText('لم نطلب تنزيلًا');
  await expect(downloadButton).toBeFocused();
  expect(downloads).toBe(1);
  expect((await activeBundle(page, slug))!.pointer).toEqual(nextPointer);
  expect(await other.evaluate(name => caches.has(name), original.pointer.cacheName)).toBe(true);
  await page.reload();
  await search.fill(name);
  await expect(downloadButton).toBeVisible();
  const [current] = await Promise.all([page.waitForEvent('download'), downloadButton.press('Enter')]);
  expect(current.suggestedFilename()).toBe(name);
  expect(downloads).toBe(2);
  await expect(status).toContainText('طُلب تنزيل الملف');
  expect((await activeBundle(page, slug))!.pointer).toEqual(nextPointer);
  await other.close();
});

test('saved search guides explicit production lectures and files separately without claiming a local copy', async ({ page, context }, testInfo) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'screen-inventory';
  await page.goto('/learn/' + slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  await page.goto('/saved');
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  const cards = page.getByRole('region', { name: 'المحفوظات المحلية' }).getByRole('article');
  const guide = page.getByRole('complementary', { name: 'من فهرس الإنتاج، مش نتيجة محفوظة' });
  const count = page.getByRole('search', { name: 'المحفوظات' }).getByRole('status');
  let downloads = 0;
  page.on('download', () => downloads++);
  await search.fill('درس ٢٠');
  await expect(cards).toHaveCount(1);
  await expect(cards.first().locator('h2')).toHaveId('saved-lesson-' + slug);
  await expect(guide).toHaveCount(0);
  for (const [query, label, href] of [
    ['محاضرة ٢٠', 'افتح محاضرة الإنتاج على الموقع', '/learn/production/20'],
    ['Lecture #۲۰', 'افتح محاضرة الإنتاج على الموقع', '/learn/production/20'],
    ['«HANDOFF_EVIDENCE_LAB.PY»،', 'افتح شرح ملف مختبر الإنتاج على الموقع', '/learn/production/20#demo-handoff-evidence-lab'],
    ['resources/production-labs/handoff_evidence_lab.py', 'افتح شرح ملف مختبر الإنتاج على الموقع', '/learn/production/20#demo-handoff-evidence-lab'],
    ['case-study.md', 'افتح قالب محاضرة الإنتاج على الموقع', '/learn/production/20#demo-case-study-worksheet'],
    ['resources/production-worksheets/case-study.md', 'افتح قالب محاضرة الإنتاج على الموقع', '/learn/production/20#demo-case-study-worksheet'],
  ] as const) {
    await search.fill(query);
    await expect(cards).toHaveCount(0);
    await expect(count).toHaveText('المعروض: 0 من 1');
    await expect(guide).toContainText('رقم المحاضرة منفصل عن رقم الموضوع الأساسي');
    await expect(guide).toContainText('المحاضرة التفاعلية نفسها غير مرفقة');
    await expect(guide).toContainText('resources/production-labs/read.html');
    await expect(guide).toContainText('resources/production-labs/handoff_evidence_lab.py');
    await expect(guide).toContainText('resources/production-worksheets/case-study.md');
    await expect(guide).toContainText('ليس فحصًا لوجودها على جهازك');
    const link = guide.getByRole('link', { name: label, exact: true });
    await expect(link).toHaveAttribute('href', href);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await search.press('Enter');
    await expect(link).toBeFocused();
    await expect(page).toHaveURL('/saved');
    expect(downloads).toBe(0);
  }
  await search.fill('handoff_evidence_lab.py');
  const supplement = guide.getByRole('link', { name: 'افتح شرح ملف مختبر الإنتاج على الموقع', exact: true });
  await search.press('Enter');
  await expect(supplement).toBeFocused();
  await context.setOffline(true);
  await expect(supplement).toHaveCount(0);
  await expect(guide).toContainText('تحتاج اتصالًا');
  await expect(page.locator('#saved-production-guidance-help')).toBeVisible();
  await guide.screenshot({ path: testInfo.outputPath('production-guidance-320-offline.png') });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  await expect(supplement).toBeVisible();
  await expect(supplement).toBeFocused();
  await supplement.press('Enter');
  await expect(page).toHaveURL('/learn/production/20#demo-handoff-evidence-lab');
  await page.goBack();
  await expect(search).toHaveValue('handoff_evidence_lab.py');
  await expect(guide).toBeVisible();
  await search.fill('/tmp/handoff_evidence_lab.py');
  await expect(guide).toHaveCount(0);
  await search.fill('درس ٢٠');
  await expect(cards).toHaveCount(1);
  expect(downloads).toBe(0);
});

test('saved search distinguishes shared blank templates from verified cached lesson files', async ({ page, context }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'screen-inventory';
  await page.goto('/learn/' + slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  await page.goto('/saved');
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  const cards = page.getByRole('region', { name: 'المحفوظات المحلية' }).getByRole('article');
  const guide = page.getByRole('complementary', { name: 'قالب عام من فهرس المواد، مش نتيجة محفوظة' });
  const count = page.getByRole('search', { name: 'المحفوظات' }).getByRole('status');
  let downloads = 0;
  page.on('download', () => downloads++);
  const cases = [
    ['«COURSE-NEXT-ACTION.TXT»،', 'resources/project-drafts/course-next-action.txt', 'بطاقة خطوتي الجاية', '/start#start-next-action'],
    ['local-lab-evidence.md', 'resources/local-labs/local-lab-evidence.md', 'سجل المختبر الفارغ', '/learn#learn-local-lab-log-title'],
  ] as const;
  for (const [query, path, title, href] of cases) {
    await search.fill(query);
    await expect(cards).toHaveCount(0);
    await expect(count).toHaveText('المعروض: 0 من 1');
    await expect(guide).toContainText(path);
    await expect(guide).toContainText('مش فحص لوجودها على جهازك');
    const link = guide.getByRole('link', { name: 'افتح ' + title + ' على الموقع' });
    await expect(link).toHaveAttribute('href', href);
    await search.press('Enter');
    await expect(link).toBeFocused();
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await search.fill(path);
    await expect(link).toHaveAttribute('href', href);
    await search.press('Enter');
    await expect(link).toBeFocused();
    await context.setOffline(true);
    await expect(link).toHaveCount(0);
    await expect(guide).toContainText('تحتاج اتصالًا');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await guide.screenshot({path:testInfo.outputPath(title+'-320.png')});
    await context.setOffline(false);
    await expect(link).toBeFocused();
    await link.press('Enter');
    await expect(page).toHaveURL(href);
    await page.goBack();
    await expect(search).toHaveValue(path);
    await expect(guide).toBeVisible();
  }
  await search.fill('/tmp/course-next-action.txt');
  await expect(guide).toHaveCount(0);
  await search.fill('درس ٢٠');
  await expect(cards).toHaveCount(1);
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('saved rubric filename lookup reads actual verified worksheet links, refuses absent or changed files, and downloads exact offline bytes',async({page,context},testInfo)=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  const slug='project-idea-mvp', oldSlug='frontend-architecture-planning';
  const sheet=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
  const oldSheet=rubricEvidenceWorksheet(getTopicBySlug(oldSlug)!,getTopicLearningContent(oldSlug))!;
  for(const topicSlug of [slug,oldSlug]){
    await page.goto('/learn/'+topicSlug);
    await waitForController(page);
    await saveCurrentTopic(page);
  }
  const original=(await activeBundle(page,slug))!;
  const older=(await activeBundle(page,oldSlug))!;
  expect(original.manifest.complete).toBe(true);
  expect(older.manifest.complete).toBe(true);
  // Synthetic local fixture, not a modification to course content. Remove the
  // older copy's native link to model a save made before the worksheet existed.
  const fixture=await page.evaluate(async({cacheName,slug,filename})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const response=await cache.match(url);
    if(!response)throw Error('no saved HTML');
    const html=await response.text();
    const pattern=new RegExp('<a\\b[^>]*\\bdownload="'+filename.replace(/\./g,'\\.')+'"[^>]*>[\\s\\S]*?<\\/a>');
    const removed=html.replace(pattern,'');
    if(removed===html)throw Error('no native worksheet link');
    await cache.put(url,new Response(removed,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return {removed:true};
  },{cacheName:older.pointer.cacheName,slug:oldSlug,filename:oldSheet.filename});
  expect(fixture.removed).toBe(true);
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await expect(cards).toHaveCount(2);
  await search.fill(oldSheet.filename);
  await expect(cards).toHaveCount(0);
  await expect(page.getByText(/قد يكون الدرس محفوظًا بإصدار ما فيه هذا الملف/)).toBeVisible();
  const oldGuide=page.getByRole('complementary',{name:'ورقة دليل من فهرس المواد، مش نتيجة محفوظة'});
  await expect(oldGuide).toContainText('ما لقينا رابط تنزيل الورقة المطلوب في النسخة المفحوصة');
  await expect(oldGuide).toContainText(oldSheet.path);
  await expect(oldGuide.getByRole('link')).toHaveAttribute('href','/learn/'+oldSlug+'#reader-rubric');
  await search.fill(oldSlug);
  await expect(cards).toHaveCount(1);
  await expect(cards.first().locator('h2')).toHaveId('saved-lesson-'+oldSlug);
  await search.fill('«'+sheet.filename.toUpperCase()+'»،');
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText('ورقة دليل تقييم ذاتي فارغة من نفس الحفظ');
  const direct=cards.first().getByRole('button',{name:'نزّل ورقة الدليل من النسخة المحفوظة: '+sheet.filename,exact:true});
  const status=cards.first().locator('#saved-training-download-status-'+slug);
  const shortcut=cards.first().getByRole('link',{name:'افتح معايير الورقة المحفوظة: '+sheet.filename,exact:true});
  await expect(shortcut).toHaveCount(0);
  const ratingsBefore=await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
  await search.press('Enter');
  await expect(direct).toBeFocused();
  expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  let downloads=0;
  page.on('download',()=>downloads++);
  const [online]=await Promise.all([page.waitForEvent('download'),direct.press('Enter')]);
  expect(online.suggestedFilename()).toBe(sheet.filename);
  expect(await readFile(await online.path(),'utf8')).toBe(sheet.text);
  expect(downloads).toBe(1);
  await expect(status).toContainText('ما تغيّر تقييمك');
  // Change only the local native link to a non-data URL while the result
  // stays displayed. A new explicit request must not use the stale link.
  const savedHtml=await page.evaluate(async({cacheName,slug,filename})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const response=await cache.match(url);
    if(!response)throw Error('no saved HTML');
    const html=await response.text();
    const template=document.createElement('template');
    template.innerHTML=html;
    const link=template.content.querySelector('a[download="'+filename+'"]');
    const href=link?.getAttribute('href');
    if(!href?.startsWith('data:text/plain;charset=utf-8,'))throw Error('no worksheet data');
    const modified=html.replace(href,'/unreviewed-worksheet-download');
    if(modified===html)throw Error('fixture not applied');
    await cache.put(url,new Response(modified,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return html;
  },{cacheName:original.pointer.cacheName,slug,filename:sheet.filename});
  await direct.press('Enter');
  await expect(status).toContainText('لم نطلب تنزيلًا');
  expect(downloads).toBe(1);
  expect((await activeBundle(page,slug))!.pointer).toEqual(original.pointer);
  await page.evaluate(async({cacheName,slug,html})=>{
    const cache=await caches.open(cacheName);
    await cache.put(new URL('/learn/'+slug,location.origin).href,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:original.pointer.cacheName,slug,html:savedHtml});
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await disableHttpCache(context,page);
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(cards).toHaveCount(2);
  await search.fill(oldSheet.filename);
  await expect(cards).toHaveCount(0);
  await search.fill('«'+sheet.filename.toUpperCase()+'»،');
  await expect(cards).toHaveCount(1);
  await expect(shortcut).toHaveAttribute('href','/learn/'+slug+'#reader-rubric');
  expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [offline]=await Promise.all([page.waitForEvent('download'),direct.press('Enter')]);
  expect(await readFile(await offline.path(),'utf8')).toBe(sheet.text);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await direct.locator('..').screenshot({path:testInfo.outputPath('saved-rubric-download.png')});
  await search.press('Enter');
  await expect(shortcut).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+slug),shortcut.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page.locator('#reader-rubric')).toBeFocused();
  const [native]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'تنزيل ورقة دليل التقييم الذاتي: '+sheet.filename,exact:true}).press('Enter')]);
  expect(await readFile(await native.path(),'utf8')).toBe(sheet.text);
  await page.goBack();
  await expect(search).toHaveValue('«'+sheet.filename.toUpperCase()+'»،');
  await expect(shortcut).toBeFocused();
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(ratingsBefore);
  expect((await activeBundle(page,slug))!.pointer).toEqual(original.pointer);
  expect((await activeBundle(page,oldSlug))!.pointer).toEqual(older.pointer);
});

test('saved rubric catalog guidance distinguishes missing local topic, exact ZIP path, and real saved filename',async({page,context},testInfo)=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  const savedSlug='project-idea-mvp',otherSlug='frontend-architecture-planning';
  const sheet=rubricEvidenceWorksheet(getTopicBySlug(savedSlug)!,getTopicLearningContent(savedSlug))!;
  const other=rubricEvidenceWorksheet(getTopicBySlug(otherSlug)!,getTopicLearningContent(otherSlug))!;
  await page.goto('/learn/'+savedSlug);
  await waitForController(page);
  await saveCurrentTopic(page);
  const pointer=(await activeBundle(page,savedSlug))!.pointer;
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await expect(cards).toHaveCount(1);
  const guide=page.getByRole('complementary',{name:'ورقة دليل من فهرس المواد، مش نتيجة محفوظة'});
  const link=guide.getByRole('link',{name:'افتح معايير الورقة على الموقع'});
  let downloads=0;
  page.on('download',()=>downloads++);
  await search.fill(other.filename);
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText('ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة');
  await expect(guide).toContainText(other.path);
  await expect(guide).toContainText('مش فحصًا لملفات جهازك');
  await expect(link).toHaveAttribute('href','/learn/'+otherSlug+'#reader-rubric');
  await search.press('Enter');
  await expect(link).toBeFocused();
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await context.setOffline(true);
  await expect(link).toHaveCount(0);
  await expect(guide).toContainText('تحتاج اتصالًا');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await guide.screenshot({path:testInfo.outputPath('missing-rubric-320.png')});
  await context.setOffline(false);
  await expect(link).toBeFocused();
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/'+otherSlug+'#reader-rubric');
  await expect(page.locator('#reader-rubric')).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(search).toHaveValue(other.filename);
  await expect(guide).toBeVisible();
  // A ZIP-relative path is precisely identified, but is not itself proof
  // of a cached file. The user's explicit name-search action finds the copy.
  await search.fill(sheet.path);
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText('هذا مسار داخل الحزمة المفكوكة');
  await expect(page.getByRole('heading',{name:'هذا مسار في الحزمة المفكوكة',exact:true})).toBeVisible();
  await expect(guide).not.toContainText('ما لقينا رابط تنزيل الورقة');
  const nameSearch=guide.getByRole('button',{name:'ابحث باسم الورقة في المحفوظات'});
  await search.press('Enter');
  await expect(nameSearch).toBeFocused();
  await nameSearch.press('Enter');
  await expect(search).toHaveValue(sheet.filename);
  await expect(cards).toHaveCount(1);
  await expect(guide).toHaveCount(0);
  await expect(cards.first()).toContainText('ورقة دليل تقييم ذاتي فارغة من نفس الحفظ');
  expect(downloads).toBe(0);
  await search.fill('/tmp/'+sheet.filename);
  await expect(guide).toHaveCount(0);
  await search.fill('rubric-evidence-not-a-topic.md');
  await expect(guide).toHaveCount(0);
  expect((await activeBundle(page,savedSlug))!.pointer).toEqual(pointer);
  expect(await activeBundle(page,otherSlug)).toBeNull();
});

test('incomplete saved rubric scan offers retry before catalog and never claims its absent copy',async({page,context})=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  const slug='project-idea-mvp';
  const sheet=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
  await page.addInitScript(()=>{
    const open=CacheStorage.prototype.open;
    CacheStorage.prototype.open=function(name:string){
      return location.pathname==='/saved'&&sessionStorage.getItem('test-rubric-bundle-denied')===name?Promise.reject(new DOMException('Blocked bundle read in test','SecurityError')):open.call(this,name);
    };
  });
  await page.goto('/learn/'+slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  const pointer=(await activeBundle(page,slug))!.pointer;
  await page.evaluate(name=>sessionStorage.setItem('test-rubric-bundle-denied',name),pointer.cacheName);
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  await disableHttpCache(context,page);
  expect((await page.goto('/saved'))?.fromServiceWorker()).toBe(true);
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await search.fill(sheet.filename);
  const guide=page.getByRole('complementary',{name:'ورقة دليل من فهرس المواد، مش نتيجة محفوظة'});
  await expect(guide).toContainText('فحص النسخ المحلية مش مكتمل؛ لسه ما بنقدر نحسم وجود الورقة');
  await expect(guide).not.toContainText('ما في نسخة محفوظة من هذا الموضوع');
  await expect(guide).not.toContainText('ما لقينا رابط تنزيل الورقة');
  await expect(guide.getByRole('link')).toHaveCount(0);
  const retry=page.getByRole('button',{name:'أعد الفحص بدون مسح البحث'});
  await search.press('Enter');
  await expect(retry).toBeFocused();
  await page.evaluate(()=>sessionStorage.removeItem('test-rubric-bundle-denied'));
  await retry.press('Enter');
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await expect(cards).toHaveCount(1);
  await expect(guide).toHaveCount(0);
  await expect(search).toHaveValue(sheet.filename);
  await expect(search).toBeFocused();
  await expect(cards.first().getByRole('link',{name:'افتح معايير الورقة المحفوظة: '+sheet.filename,exact:true})).toBeVisible();
  expect((await activeBundle(page,slug))!.pointer).toEqual(pointer);
});

test('saved training catalog explains missing local file and archive path separately from verified cached filename',async({page,context},testInfo)=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  const slug='python-backend-foundation',otherSlug='nextjs-app-router';
  const filename='quantity_lab.py',path='course/topics/python-backend-foundation/labs/quantity_lab.py';
  const packPath='course/topics/nextjs-app-router/build-sources/README.md';
  await page.goto('/learn/'+slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  const pointer=(await activeBundle(page,slug))!.pointer;
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await expect(cards).toHaveCount(1);
  const guide=page.getByRole('complementary',{name:'ملف تدريب من الفهرس، مش نتيجة محفوظة'});
  const link=guide.getByRole('link',{name:'افتح شرح ملف التدريب على الموقع'});
  let downloads=0;
  page.on('download',()=>downloads++);
  await search.fill('next-layout-lab-sources.zip');
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText('ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة');
  await expect(guide).toContainText(packPath);
  await expect(guide).toContainText('مش ZIP داخل الحزمة');
  await expect(guide).toContainText('مش فحصًا لملفات جهازك');
  await expect(link).toHaveAttribute('href','/learn/'+otherSlug+'#next-navigation-state-example');
  await search.press('Enter');
  await expect(link).toBeFocused();
  await context.setOffline(true);
  await expect(link).toHaveCount(0);
  await expect(guide).toContainText('تحتاج اتصالًا');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await guide.screenshot({path:testInfo.outputPath('missing-training-file-320.png')});
  await context.setOffline(false);
  await expect(link).toBeFocused();
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/'+otherSlug+'#next-navigation-state-example');
  await expect(page.locator('#next-navigation-state-example')).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(search).toHaveValue('next-layout-lab-sources.zip');

  // Even if the owning topic is saved, a ZIP-relative path is guidance only.
  await search.fill(path);
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText('هذا مسار داخل الحزمة المفكوكة');
  await expect(guide).not.toContainText('ما لقينا رابط تنزيل الملف المطلوب');
  const nameSearch=guide.getByRole('button',{name:'ابحث باسم الملف في المحفوظات'});
  await search.press('Enter');
  await expect(nameSearch).toBeFocused();
  await nameSearch.press('Enter');
  await expect(search).toHaveValue(filename);
  await expect(cards).toHaveCount(1);
  await expect(guide).toHaveCount(0);
  await expect(cards.first()).toContainText('ملف مطابق في هذه النسخة');
  expect(downloads).toBe(0);
  await search.fill('/tmp/'+filename);
  await expect(guide).toHaveCount(0);
  await expect(cards).toHaveCount(0);
  const directory=page.getByRole('link',{name:'افتح فهرس أسماء ملفات التدريب',exact:true});
  await expect(directory).toHaveAttribute('href','/learn/training-files');
  await directory.press('Enter');
  await expect(page).toHaveURL('/learn/training-files');
  await expect(page.locator('[data-training-kind]')).toHaveCount(77);
  await page.goBack();
  await expect(search).toHaveValue('/tmp/'+filename);
  expect((await activeBundle(page,slug))!.pointer).toEqual(pointer);
  expect(await activeBundle(page,otherSlug)).toBeNull();
});

test('incomplete saved training file scan offers retry without claiming the file is absent',async({page,context})=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  const slug='python-backend-foundation',filename='quantity_lab.py';
  await page.addInitScript(()=>{
    const open=CacheStorage.prototype.open;
    CacheStorage.prototype.open=function(name:string){
      return location.pathname==='/saved'&&sessionStorage.getItem('test-training-bundle-denied')===name?Promise.reject(new DOMException('Blocked bundle read in test','SecurityError')):open.call(this,name);
    };
  });
  await page.goto('/learn/'+slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  const pointer=(await activeBundle(page,slug))!.pointer;
  await page.evaluate(name=>sessionStorage.setItem('test-training-bundle-denied',name),pointer.cacheName);
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  await disableHttpCache(context,page);
  expect((await page.goto('/saved'))?.fromServiceWorker()).toBe(true);
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await search.fill(filename);
  const guide=page.getByRole('complementary',{name:'ملف تدريب من الفهرس، مش نتيجة محفوظة'});
  await expect(guide).toContainText('فحص النسخ المحلية مش مكتمل؛ لسه ما بنقدر نحسم وجود الملف');
  await expect(guide).not.toContainText('ما في نسخة محفوظة من هذا الموضوع');
  await expect(guide).not.toContainText('ما لقينا رابط تنزيل الملف');
  await expect(guide.getByRole('link')).toHaveCount(0);
  const retry=page.getByRole('button',{name:'أعد الفحص بدون مسح البحث'});
  await search.press('Enter');
  await expect(retry).toBeFocused();
  await page.evaluate(()=>sessionStorage.removeItem('test-training-bundle-denied'));
  await retry.press('Enter');
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await expect(cards).toHaveCount(1);
  await expect(guide).toHaveCount(0);
  await expect(search).toHaveValue(filename);
  await expect(search).toBeFocused();
  const download=cards.first().getByRole('button',{name:'نزّل الملف من النسخة المحفوظة: '+filename,exact:true});
  const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
  expect(file.suggestedFilename()).toBe(filename);
  expect(createHash('sha256').update(await readFile(await file.path())).digest('hex')).toBe(evidence.sourceSha256);
  expect((await activeBundle(page,slug))!.pointer).toEqual(pointer);
});

test('confirmed empty saved library now offers exact catalog guidance without creating a saved copy',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  const slug='python-backend-foundation';
  const filename='quantity_lab.py';
  const sheet=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
  let downloads=0;
  page.on('download',()=>downloads++);
  await page.goto('/learn/training-files');
  const check=page.getByRole('link',{name:'افحص المحفوظات في هذا المتصفح',exact:true});
  await expect(check).toHaveAccessibleDescription(/مش دليل إنه محفوظ عندك/);
  expect((await check.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await check.press('Enter');
  await expect(page).toHaveURL('/saved#saved-local-library');
  await expect(page.getByRole('heading',{name:'لا توجد مواضيع محفوظة حالياً'})).toBeVisible();
  const field=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await expect(field).toBeVisible();
  await expect(page.getByRole('combobox',{name:'رتّب الدروس'})).toHaveCount(0);
  await field.fill(filename);
  const training=page.getByRole('complementary',{name:'ملف تدريب من الفهرس، مش نتيجة محفوظة'});
  await expect(training).toContainText('ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة');
  await expect(training.getByRole('link',{name:'افتح شرح ملف التدريب على الموقع'})).toHaveAttribute('href','/learn/'+slug+'#python-type-hints-lab');
  await expect(page.locator('[data-saved-training-download]')).toHaveCount(0);
  await expect(page.getByText('المعروض: 0 من 0',{exact:true})).toBeVisible();
  await field.fill(sheet.path);
  const rubric=page.getByRole('complementary',{name:'ورقة دليل من فهرس المواد، مش نتيجة محفوظة'});
  await expect(rubric).toContainText('هذا مسار داخل الحزمة المفكوكة');
  await rubric.getByRole('button',{name:'ابحث باسم الورقة في المحفوظات'}).press('Enter');
  await expect(field).toHaveValue(sheet.filename);
  await expect(rubric).toContainText('ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة');
  await expect(rubric.getByRole('link',{name:'افتح معايير الورقة على الموقع'})).toHaveAttribute('href','/learn/'+slug+'#reader-rubric');
  expect(downloads).toBe(0);
  expect(await activeBundle(page,slug)).toBeNull();
  await page.getByRole('button',{name:'امسح البحث واعرض القائمة'}).press('Enter');
  await expect(field).toHaveValue('');
  await expect(field).toBeFocused();
  await expect(page.getByRole('heading',{name:'لا توجد مواضيع محفوظة حالياً'})).toBeVisible();
  const directory=page.getByRole('link',{name:'افتح فهرس أوراق دليل التقييم',exact:true});
  expect((await directory.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await directory.press('Enter');
  await expect(page).toHaveURL('/learn/rubric-worksheets');
  await page.getByRole('link',{name:'افحص المحفوظات في هذا المتصفح',exact:true}).press('Enter');
  await expect(page).toHaveURL('/saved#saved-local-library');
  await expect(field).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(downloads).toBe(0);
});

test('confirmed empty saved library still searches public names offline without claiming downloads or local files',async({page,context})=>{
  await page.goto('/saved');
  await waitForController(page);
  await expect(page.getByRole('heading',{name:'لا توجد مواضيع محفوظة حالياً'})).toBeVisible();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  await disableHttpCache(context,page);
  expect((await page.goto('/saved'))?.fromServiceWorker()).toBe(true);
  await page.setViewportSize({width:320,height:800});
  const field=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  await expect(field).toBeVisible();
  const slug='python-backend-foundation';
  const sheet=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
  await field.fill(sheet.filename);
  const guide=page.getByRole('complementary',{name:'ورقة دليل من فهرس المواد، مش نتيجة محفوظة'});
  await expect(guide).toContainText('ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة');
  await expect(guide).toContainText('تحتاج اتصالًا لفتح ورقة الموقع إذا ما كانت الحزمة عندك');
  await expect(guide.getByRole('link')).toHaveCount(0);
  await expect(guide.locator('bdi').filter({hasText:sheet.path})).toHaveCount(1);
  await expect(page.locator('[data-saved-training-download]')).toHaveCount(0);
  await field.press('Enter');
  await expect(page.getByRole('button',{name:'امسح البحث واعرض القائمة'})).toBeFocused();
  await context.setOffline(false);
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'onLine',{configurable:true,value:true});
    window.dispatchEvent(new Event('online'));
  });
  await expect(guide.getByRole('link',{name:'افتح معايير الورقة على الموقع'})).toHaveAttribute('href','/learn/'+slug+'#reader-rubric');
  await expect(field).toHaveValue(sheet.filename);
  expect(await activeBundle(page,slug)).toBeNull();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('saved print name rechecks actual scriptless HTML, distinct from Markdown, and downloads exact offline bytes',async({page,context},testInfo)=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  const slug='project-idea-mvp',oldSlug='frontend-architecture-planning',otherSlug='python-backend-foundation';
  const form=rubricPrintSheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
  const markdown=rubricEvidenceWorksheet(getTopicBySlug(slug)!,getTopicLearningContent(slug))!;
  const oldForm=rubricPrintSheet(getTopicBySlug(oldSlug)!,getTopicLearningContent(oldSlug))!;
  const otherForm=rubricPrintSheet(getTopicBySlug(otherSlug)!,getTopicLearningContent(otherSlug))!;
  for(const topicSlug of [slug,oldSlug]){
    await page.goto('/learn/'+topicSlug);
    await waitForController(page);
    await saveCurrentTopic(page);
  }
  const original=(await activeBundle(page,slug))!;
  const older=(await activeBundle(page,oldSlug))!;
  // A synthetic older saved copy with the original Markdown still present.
  const modified=await page.evaluate(async({cacheName,slug,filename})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const response=await cache.match(url);
    if(!response)throw Error('no saved HTML');
    const html=await response.text();
    const pattern=new RegExp('<a\\b[^>]*\\bdownload="'+filename.replace(/\./g,'\\.')+'"[^>]*>[\\s\\S]*?<\\/a>');
    const next=html.replace(pattern,'');
    if(next===html)throw Error('no native print link');
    await cache.put(url,new Response(next,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return {removed:next!==html,html};
  },{cacheName:older.pointer.cacheName,slug:oldSlug,filename:oldForm.filename});
  expect(modified.removed).toBe(true);
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await expect(cards).toHaveCount(2);
  const guide=page.getByRole('complementary',{name:'نسخة طباعة من فهرس المواد، مش نتيجة محفوظة'});
  await search.fill(oldForm.filename);
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText('ما لقينا رابط تنزيل الورقة المطلوب في النسخة المفحوصة');
  await expect(guide).toContainText('وجود رابط Markdown أو نفس رقم الإصدار لا يثبت أن نسخة الطباعة موجودة');
  const site=guide.getByRole('link',{name:'افتح خيار الطباعة على الموقع'});
  await expect(site).toHaveAttribute('href','/learn/'+oldSlug+'#reader-rubric-print');
  await search.fill(otherForm.filename);
  await expect(guide).toContainText('ما في نسخة محفوظة من هذا الموضوع في القائمة المفحوصة');
  await expect(site).toHaveAttribute('href','/learn/'+otherSlug+'#reader-rubric-print');
  await search.fill(form.path);
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText('هذا مسار داخل الحزمة المفكوكة');
  await guide.getByRole('button',{name:'ابحث باسم الورقة في المحفوظات'}).press('Enter');
  await expect(search).toHaveValue(form.filename);
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText('نسخة HTML فارغة للطباعة من نفس الحفظ');
  const direct=cards.getByRole('button',{name:'نزّل نسخة الطباعة من النسخة المحفوظة: '+form.filename,exact:true});
  const status=cards.locator('#saved-training-download-status-'+slug);
  await search.press('Enter');
  await expect(direct).toBeFocused();
  expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  let downloads=0;
  page.on('download',()=>downloads++);
  const ratings=await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
  const [file]=await Promise.all([page.waitForEvent('download'),direct.press('Enter')]);
  expect(file.suggestedFilename()).toBe(form.filename);
  expect(await readFile(await file.path(),'utf8')).toBe(form.html);
  await expect(status).toContainText('ما تغيّر تقييمك');
  // Replace the data bytes inside the currently displayed local cache fixture.
  // Neither a non-data destination nor executable markup is the blank print file.
  const savedHtml=await page.evaluate(async({cacheName,slug,filename})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const response=await cache.match(url);
    if(!response)throw Error('no saved HTML');
    const html=await response.text();
    const template=document.createElement('template');
    template.innerHTML=html;
    const href=template.content.querySelector('a[download="'+filename+'"]')?.getAttribute('href');
    if(!href?.startsWith('data:text/html;charset=utf-8,'))throw Error('no print data');
    await cache.put(url,new Response(html.replace(href,'/not-a-print-file'),{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return {html,href};
  },{cacheName:original.pointer.cacheName,slug,filename:form.filename});
  await direct.press('Enter');
  await expect(status).toContainText('لم نطلب تنزيلًا');
  await page.evaluate(async({cacheName,slug,html,href})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const invalid='data:text/html;charset=utf-8,'+encodeURIComponent('<!doctype html><main><section data-print-criterion="1"><script>/* synthetic test marker */</script></section></main>');
    await cache.put(url,new Response(html.replace(href,invalid),{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:original.pointer.cacheName,slug,...savedHtml});
  await direct.press('Enter');
  await expect(status).toContainText('لم نطلب تنزيلًا');
  expect(downloads).toBe(1);
  await page.evaluate(async({cacheName,slug,html})=>{
    const cache=await caches.open(cacheName);
    await cache.put(new URL('/learn/'+slug,location.origin).href,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:original.pointer.cacheName,slug,html:savedHtml.html});
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await disableHttpCache(context,page);
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(cards).toHaveCount(2);
  await search.fill(markdown.filename);
  await expect(cards).toHaveCount(1);
  await expect(cards.getByRole('button',{name:'نزّل ورقة الدليل من النسخة المحفوظة: '+markdown.filename,exact:true})).toBeVisible();
  await search.fill('«'+form.filename.toUpperCase()+'»،');
  await expect(cards).toHaveCount(1);
  const offline=cards.getByRole('link',{name:'افتح خيار الطباعة المحفوظ: '+form.filename,exact:true});
  await expect(offline).toHaveAttribute('href','/learn/'+slug+'#reader-rubric-print');
  await direct.locator('..').screenshot({path:testInfo.outputPath('saved-print-download.png')});
  const [local]=await Promise.all([page.waitForEvent('download'),direct.press('Enter')]);
  expect(await readFile(await local.path(),'utf8')).toBe(form.html);
  await search.press('Enter');
  await expect(offline).toBeFocused();
  const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+slug),offline.press('Enter')]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page.locator('#reader-rubric-print')).toBeFocused();
  const [native]=await Promise.all([page.waitForEvent('download'),page.getByRole('link',{name:'تنزيل ورقة دليل التقييم للطباعة: '+form.filename,exact:true}).press('Enter')]);
  expect(await readFile(await native.path(),'utf8')).toBe(form.html);
  await page.goBack();
  await expect(search).toHaveValue('«'+form.filename.toUpperCase()+'»،');
  await expect(offline).toBeFocused();
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(ratings);
  // Model the first print-enabled saved version, before it gained a dedicated
  // print anchor. It can still download its exact file, but the jump is rubric.
  await page.evaluate(async({cacheName,slug,html})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const legacy=html.replace(/<div\b[^>]*\bid="reader-rubric-print"[^>]*>/,'<div class="no-print">');
    if(legacy===html)throw Error('missing current print group');
    await cache.put(url,new Response(legacy,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:older.pointer.cacheName,slug:oldSlug,html:modified.html});
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(oldForm.filename);
  await expect(cards).toHaveCount(1);
  const oldLink=cards.getByRole('link',{name:'افتح خيار الطباعة المحفوظ: '+oldForm.filename,exact:true});
  await expect(oldLink).toHaveAttribute('href','/learn/'+oldSlug+'#reader-rubric');
  const [legacyFile]=await Promise.all([page.waitForEvent('download'),cards.getByRole('button',{name:'نزّل نسخة الطباعة من النسخة المحفوظة: '+oldForm.filename,exact:true}).press('Enter')]);
  expect(await readFile(await legacyFile.path(),'utf8')).toBe(oldForm.html);
  expect((await activeBundle(page,slug))!.pointer).toEqual(original.pointer);
  expect((await activeBundle(page,oldSlug))!.pointer).toEqual(older.pointer);
  expect(await activeBundle(page,otherSlug)).toBeNull();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('offline section shortcuts require unique focusable actual anchors even when catalog version matches',async({page,context})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:320,height:800});
  await openTopic(page);
  await waitForController(page);
  await saveCurrentTopic(page);
  const saved=await activeBundle(page);
  expect(saved?.manifest.complete).toBe(true);
  const htmlFixture=await page.evaluate(async({cacheName,path})=>{
    const cache=await caches.open(cacheName);
    const url=new URL(path,location.origin).href;
    const response=await cache.match(url);
    if(!response)throw Error('Missing fixture');
    const actual=await response.text();
    // Keep a valid saved bundle/edition. Omit quiz target, duplicate
    // diagram target, and hide steps. Other real sections stay intact.
    const one=actual.replace(/<h3\b([^>]*\bid="reader-quiz"[^>]*)>/,'<h3$1 data-fixture="no-quiz-target">').replace('id="reader-quiz"','id="fixture-quiz-no-anchor"');
    const two=one.replace(/(<h2\b[^>]*\bid="reader-diagram"[^>]*>)/,'<span id="reader-diagram" tabindex="-1">duplicate fixture</span>$1');
    const three=two.replace(/(<h2\b[^>]*\bid="reader-steps"[^>]*)(>)/,'$1 hidden$2');
    if(!three.includes('id="fixture-quiz-no-anchor"')||!three.includes('duplicate fixture')||!three.match(/<h2[^>]*id="reader-steps"[^>]* hidden>/))throw Error('Missing source targets');
    await cache.put(url,new Response(three,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return three;
  },{cacheName:saved!.pointer.cacheName,path:TOPIC});
  await page.goto('/saved');
  const card=page.locator('#saved-lesson-'+TOPIC_SLUG).locator('xpath=ancestor::article');
  await expect(card.getByRole('link',{name:/^قراءة الدرس/})).toBeVisible();
  await disableHttpCache(context,page);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const read=card.getByRole('link',{name:/^قراءة الدرس/});
  await expect(card.getByRole('link',{name:/^افتح فحص المفاهيم المحفوظ/})).toHaveCount(0);
  await expect(card.getByRole('link',{name:/^افتح المخطط المحفوظ/})).toHaveCount(0);
  await expect(card.getByRole('link',{name:/^افتح خطوات التطبيق المحفوظة/})).toHaveCount(0);
  await expect(read).toHaveAccessibleDescription(/فحص المفاهيم موجود في هذا الحفظ.*رابط القسم المباشر مش مؤكّد.*معاينات المخططات محفوظة/);
  const explanation=card.getByRole('link',{name:/^افتح الشرح المحفوظ مباشرة/});
  await expect(explanation).toHaveAttribute('href',TOPIC+'#reader-explanation');
  const rubric=card.getByRole('link',{name:/^افتح معايير التمرين المحفوظة/});
  await expect(rubric).toHaveAttribute('href',TOPIC+'#reader-rubric');
  const [response]=await Promise.all([
    page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname===TOPIC),
    explanation.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page.locator('#reader-explanation')).toBeFocused();
  await page.goBack();
  await expect(explanation).toBeFocused();
  expect(await activeBundle(page)).toEqual(saved);
  const after=await page.evaluate(async({cacheName,path})=>(await (await caches.open(cacheName)).match(new URL(path,location.origin).href))?.text(),{cacheName:saved!.pointer.cacheName,path:TOPIC});
  expect(after).toBe(htmlFixture);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('saved additional example sources use exact cached bytes and open their own lesson section offline',async({page,context})=>{
  test.setTimeout(180_000);
  await page.setViewportSize({width:320,height:800});
  const {SUPPLEMENTAL_EXAMPLE_SOURCES,supplementalExampleSources,supplementalExampleSourcePath}=await import('../src/data/supplementalExampleSources');
  const saved=[];
  for(const example of SUPPLEMENTAL_EXAMPLE_SOURCES){
    await page.goto('/learn/'+example.slug);
    await waitForController(page);
    await saveCurrentTopic(page);
    const bundle=(await activeBundle(page,example.slug))!;
    expect(bundle.manifest.complete).toBe(true);
    const source=supplementalExampleSources(example.slug,getTopicBySlug(example.slug)!.htmlContent)[0].source;
    saved.push({example,bundle,source});
  }
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await expect(cards).toHaveCount(3);
  const first=saved[0].example;
  await search.fill(supplementalExampleSourcePath(first));
  const guide=page.getByRole('complementary',{name:'مصدر مثال إضافي من الدرس، مش نتيجة محفوظة'});
  await expect(cards).toHaveCount(0);
  await expect(guide).toContainText('هذا مسار داخل الحزمة المفكوكة');
  await expect(guide.getByRole('link',{name:'افتح شرح المثال الإضافي على الموقع'})).toHaveAttribute('href','/learn/'+first.slug+'#'+first.anchor);
  await search.press('Enter');
  const nameSearch=guide.getByRole('button',{name:'ابحث باسم الملف في المحفوظات'});
  await expect(nameSearch).toBeFocused();
  await nameSearch.press('Enter');
  await expect(search).toHaveValue(first.filename);
  await expect(cards).toHaveCount(1);
  const online=cards.getByRole('button',{name:'نزّل مصدر المثال الإضافي من النسخة المحفوظة: '+first.filename,exact:true});
  const [onlineFile]=await Promise.all([page.waitForEvent('download'),online.press('Enter')]);
  expect(await readFile(await onlineFile.path(),'utf8')).toBe(saved[0].source);
  await search.fill('');
  await disableHttpCache(context,page);
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(cards).toHaveCount(3);
  let downloads=0;
  page.on('download',()=>downloads++);
  for(const {example,bundle,source} of saved){
    const {slug,anchor,filename}=example;
    const query='«'+filename.toUpperCase()+'»،';
    await search.fill(query);
    await expect(cards).toHaveCount(1);
    await expect(cards.first()).toContainText('مصدر مثال إضافي مطابق للكود المعروض في نفس الحفظ');
    const direct=cards.getByRole('button',{name:'نزّل مصدر المثال الإضافي من النسخة المحفوظة: '+filename,exact:true});
    const shortcut=cards.getByRole('link',{name:'افتح شرح المثال الإضافي المحفوظ: '+filename,exact:true});
    await expect(shortcut).toHaveAttribute('href','/learn/'+slug+'#'+anchor);
    expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const before=downloads;
    await search.press('Enter');
    await expect(shortcut).toBeFocused();
    const [response]=await Promise.all([page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+slug),shortcut.press('Enter')]);
    expect(response.fromServiceWorker()).toBe(true);
    await expect(page.locator('#'+anchor)).toBeFocused();
    expect(downloads).toBe(before);
    const native=page.getByRole('link',{name:'تنزيل مصدر المثال الإضافي: '+filename,exact:true});
    const [file]=await Promise.all([page.waitForEvent('download'),native.press('Enter')]);
    expect(file.suggestedFilename()).toBe(filename);
    expect(await readFile(await file.path(),'utf8')).toBe(source);
    await page.goBack();
    await expect(search).toHaveValue(query);
    await expect(shortcut).toBeFocused();
    const [directFile]=await Promise.all([page.waitForEvent('download'),direct.press('Enter')]);
    expect(directFile.suggestedFilename()).toBe(filename);
    expect(await readFile(await directFile.path(),'utf8')).toBe(source);
    expect(downloads).toBe(before+2);
    expect((await activeBundle(page,slug))!.pointer).toEqual(bundle.pointer);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
});

test('saved extra example search refuses absent or mismatching native source in an otherwise readable same-version cache',async({page,context})=>{
  test.setTimeout(120_000);
  await page.setViewportSize({width:320,height:800});
  const slug='auth-permissions',filename='response_fields_lab.py',anchor='auth-response-fields-proof';
  await page.goto('/learn/'+slug);
  await waitForController(page);
  await saveCurrentTopic(page);
  const bundle=(await activeBundle(page,slug))!;
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  await search.fill(filename);
  await expect(cards).toHaveCount(1);
  const direct=cards.getByRole('button',{name:'نزّل مصدر المثال الإضافي من النسخة المحفوظة: '+filename,exact:true});
  await expect(direct).toBeVisible();
  let downloads=0;
  page.on('download',()=>downloads++);
  const fixture=await page.evaluate(async({cacheName,slug,filename})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const response=await cache.match(url);
    if(!response)throw Error('missing saved fixture');
    const html=await response.text();
    const template=document.createElement('template');
    template.innerHTML=html;
    const link=template.content.querySelector('a[download="'+filename+'"]');
    const href=link?.getAttribute('href');
    if(!href?.startsWith('data:application/octet-stream;charset=utf-8,'))throw Error('missing native source');
    const bad=html.replace(href,'data:application/octet-stream;charset=utf-8,'+encodeURIComponent('print("different source")'));
    if(bad===html)throw Error('fixture not changed');
    await cache.put(url,new Response(bad,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return {html,bad};
  },{cacheName:bundle.pointer.cacheName,slug,filename});
  // A stale visible button must revalidate, and not substitute current online code.
  await direct.press('Enter');
  await expect(cards.locator('#saved-training-download-status-'+slug)).toContainText('لم نطلب تنزيلًا');
  expect(downloads).toBe(0);
  await search.fill('');
  await disableHttpCache(context,page);
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await expect(cards).toHaveCount(1);
  await search.fill(filename);
  await expect(cards).toHaveCount(0);
  const guide=page.getByRole('complementary',{name:'مصدر مثال إضافي من الدرس، مش نتيجة محفوظة'});
  await expect(guide).toContainText('ما لقينا رابط تنزيل الملف المطلوب في النسخة المفحوصة');
  await expect(guide.getByRole('link')).toHaveCount(0);
  // Same revision with the link missing models a copy made before file support.
  const variants=[
    fixture.html.replace(/<a\b[^>]*\bdownload="response_fields_lab\.py"[^>]*>[\s\S]*?<\/a>/,''),
    fixture.html.replace('id="reader-supplemental-source-'+filename+'"','id="reader-supplemental-source-'+filename+'" hidden'),
    fixture.html.replace('</h4>','</h4><span id="'+anchor+'"></span>'),
  ];
  for(const html of variants){
    expect(html).not.toBe(fixture.html);
    await page.evaluate(async({cacheName,slug,html})=>{
      const cache=await caches.open(cacheName);
      await cache.put(new URL('/learn/'+slug,location.origin).href,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    },{cacheName:bundle.pointer.cacheName,slug,html});
    expect((await page.reload())?.fromServiceWorker()).toBe(true);
    await search.fill(slug);
    await expect(cards).toHaveCount(1);
    await search.fill(filename);
    await expect(cards).toHaveCount(0);
    await expect(guide).toBeVisible();
  }
  expect(downloads).toBe(0);
  expect((await activeBundle(page,slug))!.pointer).toEqual(bundle.pointer);
});

test('saved example address opens the exact verified authored heading offline and refuses missing index or heading', async ({ page, context }) => {
  test.setTimeout(120_000);
  const slug = 'srs';
  const route = '/learn/' + slug;
  const anchor = 'srs-trace-evidence-title';
  const title = 'من قرار المتطلبات إلى اختبار تقدر تراجعه';
  const path = route + '#' + anchor;
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(path);
  await waitForController(page);
  await saveCurrentTopic(page);
  const original = (await activeBundle(page, slug))!;
  expect(original.manifest.complete).toBe(true);
  const address = new URL(page.url()).origin + path;
  await page.goto('/saved');
  const search = page.getByRole('searchbox', { name: 'ابحث في الدروس المحفوظة' });
  const card = page.locator('#saved-lesson-' + slug).locator('xpath=ancestor::article');
  const direct = card.getByRole('link', { name: 'افتح القسم المحفوظ: ' + title, exact: true });
  await expect(card).toBeVisible();
  await search.fill(address);
  await expect(card).toContainText('عنوان مطابق في فهرس هذه النسخة المحفوظة: ' + title);
  await expect(card).toContainText('افصل الاتصال لفتح عنوان النسخة المحفوظة مباشرةً');
  await expect(direct).toHaveCount(0);
  const current=card.getByRole('link',{name:'افتح القسم على الموقع: '+title,exact:true});
  await expect(current).toHaveAttribute('href',path);
  await expect(current).toHaveAccessibleDescription(/نسخة الموقع قد تختلف عن النسخة المحفوظة/);
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  const currentBox=(await current.boundingBox())!;
  expect(currentBox.height).toBeGreaterThanOrEqual(44);
  expect(currentBox.x).toBeGreaterThanOrEqual(0);
  expect(currentBox.x+currentBox.width).toBeLessThanOrEqual(320.1);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await page.getByRole('combobox',{name:'رتّب الدروس'}).selectOption('course');
  await search.press('Enter');
  await expect(current).toBeFocused();
  await expect(page).toHaveURL('/saved');
  await current.press('Enter');
  await expect(page).toHaveURL(path);
  await expect(page.locator('#'+anchor)).toBeFocused();
  await page.goBack();
  await expect(search).toHaveValue(address);
  await expect(current).toBeFocused();
  await expect(page.getByRole('combobox',{name:'رتّب الدروس'})).toHaveValue('course');
  expect(await activeBundle(page,slug)).toEqual(original);
  // The same verified destination stays focused as its available reading mode
  // changes; it must be relabeled rather than left pretending to be a site link.
  await context.setOffline(true);
  await expect(direct).toBeFocused();
  await expect(current).toHaveCount(0);
  await expect(direct).toHaveAttribute('href',path);
  await context.setOffline(false);
  await expect(current).toBeFocused();
  await expect(direct).toHaveCount(0);
  // A missing section in the current local index is distinct from a missing
  // lesson, even while the network is available.
  await search.fill(route+'#missing-synthetic-section');
  const onlineRecovery=page.getByRole('button',{name:'ابحث عن الدرس المحفوظ نفسه',exact:true});
  await search.press('Enter');
  await expect(onlineRecovery).toBeFocused();
  await expect(page).toHaveURL('/saved');
  await onlineRecovery.press('Enter');
  await expect(search).toHaveValue(slug);
  await expect(search).toBeFocused();
  await expect(card).toBeVisible();
  expect(await activeBundle(page,slug)).toEqual(original);
  await search.fill(address);
  await context.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, value: false }));
  await context.setOffline(true);
  await disableHttpCache(context, page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(address);
  await expect(direct).toHaveAttribute('href',path);
  await expect(direct).toHaveAccessibleDescription(/إصدار المحتوى المحفوظ/);
  await page.getByRole('combobox', { name: 'رتّب الدروس' }).selectOption('course');
  await search.press('Enter');
  await expect(direct).toBeFocused();
  await expect(page).toHaveURL('/saved');
  expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [response] = await Promise.all([
    page.waitForResponse(r => r.request().isNavigationRequest() && new URL(r.url()).pathname === route),
    direct.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL(path);
  await expect(page.locator('#' + anchor)).toBeFocused();
  await page.goBack();
  await expect(search).toHaveValue(address);
  await expect(direct).toBeFocused();
  await expect(page.getByRole('combobox', { name: 'رتّب الدروس' })).toHaveValue('course');
  expect(await activeBundle(page, slug)).toEqual(original);

  // Cache-only synthetic fixtures. Recheck from the actual local HTML, not
  // from today's catalog or the existence of a heading in the payload.
  const html = await page.evaluate(async ({ cacheName, route }) => {
    const cache = await caches.open(cacheName);
    const response = await cache.match(new URL(route, location.origin).href);
    if (!response) throw Error('missing saved HTML');
    return response.text();
  }, { cacheName: original.pointer.cacheName, route });
  for (const kind of ['missing-index', 'hidden-heading', 'duplicate-heading'] as const) {
    await page.evaluate(async ({ cacheName, route, html, anchor, kind }) => {
      const cache = await caches.open(cacheName);
      const url = new URL(route, location.origin).href;
      const heading = new RegExp('<h[34]\\b[^>]*id="' + anchor + '"[^>]*>');
      const index = new RegExp('<a\\b[^>]*id="reader-example-index-link-' + anchor + '"[^>]*>[\\s\\S]*?<\\/a>');
      const modified = kind === 'missing-index' ? html.replace(index, '')
        : kind === 'hidden-heading' ? html.replace(heading, tag => tag.slice(0, -1) + ' hidden>')
        : html.replace(heading, tag => tag + '<span id="' + anchor + '"></span>');
      if (modified === html) throw Error('fixture not applied: ' + kind);
      await cache.put(url, new Response(modified, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    }, { cacheName: original.pointer.cacheName, route, html, anchor, kind });
    expect((await page.reload())?.fromServiceWorker()).toBe(true);
    await search.fill(path);
    await expect(page.locator('a[data-saved-offline-example-slug]')).toHaveCount(0);
    await expect(page.getByText(/ما لقينا عنوان القسم في نسخة متحقق منها هنا/)).toBeVisible();
    const recover=page.getByRole('button',{name:'ابحث عن الدرس المحفوظ نفسه',exact:true});
    await expect(recover).toHaveAccessibleDescription(/عنوان القسم المطلوب غير متحقق منه/);
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    const recoveryBox=(await recover.boundingBox())!;
    expect(recoveryBox.height).toBeGreaterThanOrEqual(44);
    expect(recoveryBox.x).toBeGreaterThanOrEqual(0);
    expect(recoveryBox.x+recoveryBox.width).toBeLessThanOrEqual(320.1);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    await search.press('Enter');
    await expect(recover).toBeFocused();
    await expect(search).toHaveValue(path);
    await recover.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(slug);
    await expect(card.getByRole('link', { name: /^قراءة الدرس/ })).toBeVisible();
    await expect(page).toHaveURL('/saved');
    expect(await activeBundle(page,slug)).toEqual(original);
    await search.fill('/learn/react-components-state#react-sort-snapshot-proof');
    await expect(recover).toHaveCount(0);
  }
  await page.evaluate(async ({ cacheName, route, html }) => {
    const cache = await caches.open(cacheName);
    await cache.put(new URL(route, location.origin).href,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  }, { cacheName: original.pointer.cacheName, route, html });
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(path);
  await expect(direct).toBeVisible();
  await search.press('Enter');
  await expect(direct).toBeFocused();
  expect(await activeBundle(page,slug)).toEqual(original);
  expect(await page.evaluate(slug => localStorage.getItem('ai-agents-reader-place-v1:' + slug), slug)).toBeNull();
  await context.setOffline(false);
  await page.evaluate(() => {
    Object.defineProperty(navigator,'onLine',{configurable:true,value:true});
    window.dispatchEvent(new Event('online'));
  });
  await expect(direct).toHaveCount(0);
  await expect(current).toBeFocused();
  await expect(current).toHaveAttribute('href',path);
  // With a verified local-only heading, do not invent an online anchor.
  const oldAnchor='synthetic-retired-srs-heading';
  const oldPath=route+'#'+oldAnchor;
  const oldHtml=html.replaceAll(anchor,oldAnchor);
  await page.evaluate(async({cacheName,route,oldHtml})=>{
    const cache=await caches.open(cacheName);
    await cache.put(new URL(route,location.origin).href,new Response(oldHtml,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:original.pointer.cacheName,route,oldHtml});
  await page.reload();
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'onLine',{configurable:true,value:true});
    window.dispatchEvent(new Event('online'));
  });
  await search.fill(oldPath);
  await expect(card).toContainText('عنوان مطابق في فهرس هذه النسخة المحفوظة: '+title);
  await expect(card).toContainText('عنوان محفوظ لا يظهر في الفهرس الحالي');
  await expect(card.locator('a[data-saved-online-example-slug]')).toHaveCount(0);
  await search.press('Enter');
  await expect(card.getByRole('link',{name:/^قراءة الدرس/})).toBeFocused();
  await context.setOffline(true);
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'onLine',{configurable:true,value:false});
    window.dispatchEvent(new Event('offline'));
  });
  const oldDirect=card.locator('a[data-saved-offline-example-slug][href="'+oldPath+'"]');
  await expect(oldDirect).toBeVisible();
  await search.press('Enter');
  await expect(oldDirect).toBeFocused();
  await context.setOffline(false);
  await page.evaluate(()=>{
    Object.defineProperty(navigator,'onLine',{configurable:true,value:true});
    window.dispatchEvent(new Event('online'));
  });
  await expect(oldDirect).toHaveCount(0);
  await expect(card.getByRole('link',{name:/^قراءة الدرس/})).toBeFocused();
  // Return the synthetic cache fixture to the original bytes.
  await page.evaluate(async({cacheName,route,html})=>{
    const cache=await caches.open(cacheName);
    await cache.put(new URL(route,location.origin).href,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:original.pointer.cacheName,route,html});
  expect(await activeBundle(page,slug)).toEqual(original);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('saved title search finds multiple verified cached examples and Back restores the exact second result', async ({ page, context }) => {
  test.setTimeout(120_000);
  const slugs = ['database-performance-engineering','class-diagram-design'];
  const expected: Record<string,{anchor:string;label:string}[]> = {};
  const originals: Record<string,NonNullable<Awaited<ReturnType<typeof activeBundle>>>> = {};
  await page.setViewportSize({width:320,height:800});
  for (const slug of slugs) {
    await page.goto('/learn/'+slug);
    await waitForController(page);
    expected[slug] = await page.locator('.topic-authored-html :is(h3,h4)[id][tabindex="-1"]').evaluateAll(elements=>elements.flatMap(el=>{
      const label=el.textContent?.replace(/\s+/g,' ').trim()??'';
      const native=document.getElementById('reader-example-index-link-'+el.id);
      return label.includes('مختبر')&&native?.getAttribute('href')==='#'+el.id?[{anchor:el.id,label}]:[];
    }));
    expect(expected[slug].length).toBeGreaterThanOrEqual(2);
    await saveCurrentTopic(page);
    originals[slug]=(await activeBundle(page,slug))!;
    expect(originals[slug].manifest.complete).toBe(true);
  }
  const total=slugs.reduce((n,slug)=>n+expected[slug].length,0);
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const order=page.getByRole('combobox',{name:'رتّب الدروس'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  const status=page.getByRole('status').filter({hasText:'عناوين مطابقة من النسخ المتحقق منها'});
  const query='مثال: مختبر';
  await expect(cards).toHaveCount(2);
  await search.fill(query);
  await expect(status).toContainText(String(total));
  await expect(page.locator('a[data-saved-offline-example-slug]')).toHaveCount(0);
  for(const slug of slugs)await expect(page.locator('#saved-lesson-'+slug).locator('..')).toContainText('افصل الاتصال لفتح عنوان النسخة المحفوظة مباشرةً');
  await order.selectOption('course');
  const onlineLinks=page.locator('a[data-saved-online-example-slug]');
  await expect(onlineLinks).toHaveCount(total);
  const onlineTarget='/learn/'+slugs[0]+'#'+expected[slugs[0]][1].anchor;
  const onlineSecond=page.locator('a[data-saved-online-example-slug][href="'+onlineTarget+'"]');
  await onlineSecond.press('Enter');
  await expect(page).toHaveURL(onlineTarget);
  await page.goBack();
  await expect(search).toHaveValue(query);
  await expect(order).toHaveValue('course');
  await expect(onlineSecond).toBeFocused();
  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  await disableHttpCache(context,page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(query);
  await order.selectOption('course');
  const links=page.locator('a[data-saved-offline-example-slug]');
  await expect(links).toHaveCount(total);
  const exactOrder=[...slugs].reverse().flatMap(slug=>expected[slug].map(example=>'/learn/'+slug+'#'+example.anchor));
  expect(await links.evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))).toEqual(exactOrder);
  await search.press('Enter');
  await expect(links.first()).toBeFocused();

  const slug=slugs[0];
  const selected=expected[slug][1]; // intentionally not the first result
  const path='/learn/'+slug+'#'+selected.anchor;
  const second=page.locator('a[data-saved-offline-example-slug="'+slug+'"][href="'+path+'"]');
  await expect(second).toHaveCount(1);
  const [response]=await Promise.all([
    page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+slug),
    second.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL(path);
  await expect(page.locator('#'+selected.anchor)).toBeFocused();
  await page.goBack();
  await expect(search).toHaveValue(query);
  await expect(order).toHaveValue('course');
  await expect(second).toBeFocused();

  // Change only the cached index row; current catalog/payload still contain
  // the heading. The local search must omit that one result after rechecking.
  const originalHtml=await page.evaluate(async({cacheName,slug,anchor})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const response=await cache.match(url);
    if(!response)throw Error('missing HTML');
    const html=await response.text();
    const pattern=new RegExp('<a\\b[^>]*id="reader-example-index-link-'+anchor+'"[^>]*>[\\s\\S]*?<\\/a>');
    const modified=html.replace(pattern,'');
    if(modified===html)throw Error('fixture not applied');
    await cache.put(url,new Response(modified,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return html;
  },{cacheName:originals[slug].pointer.cacheName,slug,anchor:selected.anchor});
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(query);
  await expect(links).toHaveCount(total-1);
  await expect(second).toHaveCount(0);
  await expect(status).toContainText(String(total-1));
  await search.fill('مثال:');
  await expect(links).toHaveCount(0);
  await expect(page.getByText('اكتب كلمة من عنوان المثال بعد مثال:، مثل مثال: مختبر.')).toBeVisible();
  await search.fill('مثال: SELECT');
  await expect(links).toHaveCount(0);
  await search.fill(slug);
  await expect(cards).toHaveCount(1); // conventional lesson search unchanged
  await page.evaluate(async({cacheName,slug,html})=>{
    const cache=await caches.open(cacheName);
    await cache.put(new URL('/learn/'+slug,location.origin).href,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:originals[slug].pointer.cacheName,slug,html:originalHtml});
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(query);
  await expect(links).toHaveCount(total);
  for(const item of slugs)expect(await activeBundle(page,item)).toEqual(originals[item]);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('saved code filename search reads the actual cached code header separately from download links',async({page,context})=>{
  test.setTimeout(120000);
  await page.setViewportSize({width:320,height:800});
  const slug='frontend-backend-integration', anchor='api-read-revalidation-proof', name='read_revalidation_lab.mjs';
  const path='/learn/'+slug+'#'+anchor;
  const coreSlug='python-backend-foundation', coreName='quantity_lab.py';
  for(const item of [slug,coreSlug]){
    await page.goto('/learn/'+item);
    await waitForController(page);
    await saveCurrentTopic(page);
  }
  const original=(await activeBundle(page,slug))!;
  const coreOriginal=(await activeBundle(page,coreSlug))!;
  expect(original.manifest.complete).toBe(true);
  expect(coreOriginal.manifest.complete).toBe(true);
  await page.goto('/saved');
  const search=page.getByRole('searchbox',{name:'ابحث في الدروس المحفوظة'});
  const cards=page.getByRole('region',{name:'المحفوظات المحلية'}).getByRole('article');
  const link=page.locator('a[data-saved-offline-example-slug="'+slug+'"][href="'+path+'"]');
  const result=page.locator('#saved-lesson-'+slug).locator('..');
  await expect(cards).toHaveCount(2);
  await search.fill(name);
  await expect(cards).toHaveCount(0);
  const convert=page.getByRole('button',{name:'ابحث عنه كاسم في رأس الكود',exact:true});
  await page.keyboard.down('Enter');
  try {
    await expect(convert).toBeFocused();
    await page.keyboard.down('Enter'); // held Enter must not activate the new search mode
    await expect(convert).toBeFocused();
    await expect(search).toHaveValue(name);
  } finally { await page.keyboard.up('Enter'); }
  await expect(page.getByText('لقينا اسم الكود في 1 عنوان من النسخ المتحقق منها محليًا.',{exact:true})).toBeVisible();
  await expect(convert).toHaveAccessibleDescription(/لقينا اسم الكود في 1 عنوان/);
  expect((await convert.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await convert.press('Enter');
  await expect(search).toHaveValue('code: '+name);
  await expect(cards).toHaveCount(1);
  await expect(result).toContainText('اسم مطابق في رأس الكود:');
  await expect(result).toContainText(name);
  await expect(result).toContainText('ليس رابط تنزيل');
  await expect(link).toHaveCount(0);
  await expect(result).toContainText('افصل الاتصال لفتح عنوان النسخة المحفوظة مباشرةً');
  await expect(page.locator('button[data-saved-training-download]')).toHaveCount(0);
  await search.fill(coreName);
  await expect(cards).toHaveCount(1);
  await expect(page.locator('button[data-saved-training-download]')).toHaveCount(1);
  await search.fill('code: '+coreName);
  await expect(cards).toHaveCount(1);
  await expect(page.locator('button[data-saved-training-download]')).toHaveCount(0);
  await expect(page.locator('#saved-lesson-'+coreSlug).locator('..')).toContainText('اسم مطابق في رأس الكود:');
  for(const invalid of ['code: folder/'+name,'كود: https://other.invalid/'+name,'code:','كود: unlisted.mjs']){
    await search.fill(invalid);
    await expect(cards).toHaveCount(0);
    await expect(link).toHaveCount(0);
  }

  await context.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);
  await disableHttpCache(context,page);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(name);
  await expect(cards).toHaveCount(0);
  await search.press('Enter');
  await expect(convert).toBeFocused();
  await convert.press('Enter');
  await expect(link).toHaveCount(1);
  await search.fill('كود: “READ_REVALIDATION_LAB.MJS”');
  await expect(link).toHaveCount(1);
  const partial='كود: “READ_REVALIDATION_LAB”';
  await search.fill(partial);
  await expect(link).toHaveCount(1);
  await expect(result).toContainText('اسم مطابق في رأس الكود: '+name);
  await expect(page.locator('button[data-saved-training-download]')).toHaveCount(0);
  await search.fill('code: read_revalidation_lab.m');
  await expect(link).toHaveCount(1);
  await search.fill('code: read_revalidation_lab.py');
  await expect(link).toHaveCount(0);
  const query=partial;
  await search.fill(query);
  await expect(link).toHaveCount(1);
  await search.press('Enter');
  await expect(link).toBeFocused();
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [response]=await Promise.all([
    page.waitForResponse(r=>r.request().isNavigationRequest()&&new URL(r.url()).pathname==='/learn/'+slug),
    link.press('Enter'),
  ]);
  expect(response.fromServiceWorker()).toBe(true);
  await expect(page).toHaveURL(path);
  await expect(page.locator('#'+anchor)).toBeFocused();
  await expect(page.locator('#'+anchor).locator('..').locator('.code-header .code-lang')).toContainText(name);
  await page.goBack();
  await expect(search).toHaveValue(query);
  await expect(link).toBeFocused();

  // Change only the true cached header. The current lesson catalog and
  // cached learning payload still contain the original name, so a hit
  // for the original name would indicate an unsupported inference.
  const oldLabel='JavaScript · '+name+' · HTTP محلي';
  const alternate='older_read_lab.mjs';
  const originalHtml=await page.evaluate(async({cacheName,slug,oldLabel,name,alternate})=>{
    const cache=await caches.open(cacheName);
    const url=new URL('/learn/'+slug,location.origin).href;
    const saved=await cache.match(url);
    if(!saved)throw Error('missing saved HTML');
    const html=await saved.text();
    const exact='<span class="code-lang">'+oldLabel+'</span>';
    const changed=html.replace(exact,exact.replace(name,alternate));
    if(changed===html)throw Error('native header fixture absent');
    await cache.put(url,new Response(changed,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
    return html;
  },{cacheName:original.pointer.cacheName,slug,oldLabel,name,alternate});
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(query);
  await expect(cards).toHaveCount(0);
  await expect(link).toHaveCount(0);
  await expect(page.getByText(/ما لقينا اسم الكود في رأس مثال/)).toBeVisible();
  await search.fill(name);
  await expect(page.locator('[data-saved-verified-code-match]')).toHaveCount(0);
  await search.press('Enter');
  await expect(page.getByRole('button',{name:'امسح البحث واعرض القائمة',exact:true})).toBeFocused();
  await search.fill(alternate);
  await search.press('Enter');
  await expect(convert).toBeFocused();
  await convert.press('Enter');
  await expect(link).toHaveCount(1);
  await expect(result).toContainText(alternate);
  await page.evaluate(async({cacheName,slug,oldLabel,html})=>{
    const cache=await caches.open(cacheName);
    const exact='<span class="code-lang">'+oldLabel+'</span>';
    const changed=html.replace(exact,exact.replace('<span','<span hidden'));
    if(changed===html)throw Error('hidden header fixture absent');
    await cache.put(new URL('/learn/'+slug,location.origin).href,new Response(changed,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:original.pointer.cacheName,slug,oldLabel,html:originalHtml});
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(query);
  await expect(link).toHaveCount(0);
  await search.fill('مثال: 304');
  await expect(link).toHaveCount(1); // actual native heading still readable, just not by hidden code name
  await page.evaluate(async({cacheName,slug,html})=>{
    const cache=await caches.open(cacheName);
    await cache.put(new URL('/learn/'+slug,location.origin).href,new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
  },{cacheName:original.pointer.cacheName,slug,html:originalHtml});
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  await search.fill(query);
  await expect(link).toHaveCount(1);
  expect(await activeBundle(page,slug)).toEqual(original);
  expect(await activeBundle(page,coreSlug)).toEqual(coreOriginal);
  expect(await page.evaluate(slug=>localStorage.getItem('ai-agents-reader-place-v1:'+slug),slug)).toBeNull();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
