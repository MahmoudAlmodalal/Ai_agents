import { PRODUCTION_SUPPLEMENT_READER_PATH, PRODUCTION_SUPPLEMENT_READER_RESOURCE } from '../src/lib/productionSupplementReader';
import { PRODUCTION_HANDOFF_LAB_RESOURCE, PRODUCTION_HANDOFF_LAB_SOURCE } from '../src/data/productionHandoffLab';
import { PRODUCTION_INCIDENT_LAB_RESOURCE, PRODUCTION_INCIDENT_LAB_SOURCE } from '../src/data/productionIncidentLab';
import { PRODUCTION_ROLLBACK_LAB_RESOURCE, PRODUCTION_ROLLBACK_LAB_SOURCE } from '../src/data/productionRollbackLab';
import { PRODUCTION_CLEAN_START_LAB_RESOURCE, PRODUCTION_CLEAN_START_LAB_SOURCE } from '../src/data/productionCleanStartLab';
import { PRODUCTION_DRAFT_LAB_RESOURCE, PRODUCTION_DRAFT_LAB_SOURCE } from '../src/data/productionDraftLab';
import { PRODUCTION_ASSERTION_LAB_RESOURCE, PRODUCTION_ASSERTION_LAB_SOURCE } from '../src/data/productionAssertionLab';
import { PRODUCTION_VERSION_LAB_RESOURCE, PRODUCTION_VERSION_LAB_SOURCE } from '../src/data/productionVersionLab';
import { PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS, PROMPT_ARCHIVE_KEEP_TEXT, PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS, WORKSHOP_ARCHIVE_EXCLUSION, WORKSHOP_ARCHIVE_GUIDE_PATH, promptArchiveScope } from '../src/lib/promptArchiveScope';
import { BACKEND_PROMPT_PROJECT_KEY } from '../src/lib/backendPromptProjectStorage';
import { BEGINNER_WORKSHOP_KEY } from '../src/lib/beginnerWorkshop';
import { LEARNER_PROFILE_STORAGE_KEY, PROMPT_VARIABLES_STORAGE_KEY } from '../src/lib/promptVariables';
import { AGENT_TASK_PRINT_FILENAME, renderAgentTaskPrintSheet } from '../src/lib/agentTaskPrintSheet';
import { NEXT_LAYOUT_SOURCE_PACK, NEXT_LAYOUT_SOURCE_README } from '../src/data/buildLabSourcePacks';
import { STANDALONE_COMPOSE_LAB, standaloneComposeLabArchivePath } from '../src/data/standaloneComposeLab';
import { STANDALONE_FRAMEWORK_LABS, standaloneFrameworkLabArchivePath } from '../src/data/standaloneFrameworkLabs';
import { STANDALONE_BASH_LABS, standaloneBashLabArchivePath } from '../src/data/standaloneBashLabs';
import { STANDALONE_NODE_LABS, standaloneNodeLabArchivePath } from '../src/data/standaloneNodeLabs';
import { STANDALONE_PYTHON_LABS, standalonePythonLabArchivePath } from '../src/data/standalonePythonLabs';
import { AGENT_TASK_REVIEW_FILENAME, AGENT_TASK_REVIEW_TEXT, AGENT_TASK_STUDENT_FILENAME, AGENT_TASK_STUDENT_TEXT, AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT, AGENT_TASK_REVIEW_SCENARIO, AGENT_TASK_REVIEW_DECISION } from '../src/data/agentTaskReview';
import { LAB_EVIDENCE_ACTIVITY_FILENAME, LAB_EVIDENCE_HOST_TEXT, LAB_EVIDENCE_ROUNDS, LAB_EVIDENCE_STUDENT_FILENAME, LAB_EVIDENCE_STUDENT_TEXT } from '../src/data/labEvidenceActivity';
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { test, expect, type Page } from '@playwright/test';
import { AUTHORED_PROJECT_DRAFTS } from '../src/data/projectStarterDrafts';
import { getAllTopics } from '../src/lib/topicRegistry';
import { LEARNER_EXPORT_READ_ONLY_NOTICE } from '../src/lib/learningArchiveScope';
import { SUPPLEMENTAL_EXAMPLE_SOURCES, supplementalExampleSources, supplementalExampleSourcePath } from '../src/data/supplementalExampleSources';
import { PROMPT_LIBRARY } from '../src/lib/promptLibrary';
import { dashboardPromptPath, dashboardPromptRevision } from '../src/lib/dashboardPromptPayload';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';
import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';
import { LAB_RUNTIME_GROUPS, LOCAL_LABS, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_STARTING_QUESTIONS, LOCAL_LAB_QUESTION_GROUPS, LOCAL_LAB_STARTER_OPTIONS, localLabDirectoryLinkId } from '../src/data/localLabs';

test('the seven production worksheets, portfolio index and four original prompts open from the extracted archive offline', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  await page.goto('/learn/production#portfolio-sheet-source');
  const onlinePortfolio = page.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md', exact: true });
  const [onlineFile] = await Promise.all([page.waitForEvent('download'), onlinePortfolio.press('Enter')]);
  const onlineBytes = readFileSync(await onlineFile.path(), 'utf8');
  expect(onlineBytes.match(/: لم يُشغّل/g)).toHaveLength(7);
  const root = testInfo.outputPath('worksheet-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const index = pathToFileURL(`${root}/index.html`).href;
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    await reader.goto(index + '#production-worksheets');
    const worksheets = reader.getByRole('region', { name: 'قوالب محاضرات الإنتاج' });
    for (const worksheet of PRODUCTION_WORKSHEETS) {
      const summary = worksheets.locator('summary').filter({ hasText: worksheet.artifact });
      await summary.press('Enter');
      const link = summary.locator('..').getByRole('link', { name: `افتح الملف المرفق: ${worksheet.artifact}`, exact: true });
      const path = `resources/production-worksheets/${worksheet.artifact}`;
      await expect(link).toHaveAttribute('href', `./${path}`);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const destination = new URL(path, index).href;
      const opened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'download' as const, file })),
        reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ kind: 'page' as const })),
      ]);
      await link.press('Enter');
      const result = await opened;
      if (result.kind === 'download') {
        expect(result.file.url()).toBe(destination);
        expect(readFileSync(await result.file.path(), 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[worksheet.lesson]);
      } else {
        await expect(reader).toHaveURL(destination);
        await reader.goBack();
      }
      expect(readFileSync(`${root}/${path}`, 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[worksheet.lesson]);
    }
    const portfolio = worksheets.getByRole('complementary', { name: 'فهرس أدلة ملف الإنجاز' });
    await expect(portfolio).toContainText('منفصل عن قوالب المحاضرات السبعة');
    await expect(worksheets.locator('summary')).toHaveCount(7);
    const portfolioLink = portfolio.getByRole('link', { name: 'افتح الفهرس المرفق: portfolio-evidence.md', exact: true });
    const portfolioPath = 'resources/portfolio/portfolio-evidence.md';
    await expect(portfolioLink).toHaveAttribute('href', `./${portfolioPath}`);
    expect((await portfolioLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const portfolioDestination = new URL(portfolioPath, index).href;
    const portfolioOpened = Promise.any([
      reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'download' as const, file })),
      reader.waitForURL(portfolioDestination, { timeout: 6000 }).then(() => ({ kind: 'page' as const })),
    ]);
    await portfolioLink.press('Enter');
    const result = await portfolioOpened;
    if (result.kind === 'download') {
      expect(result.file.url()).toBe(portfolioDestination);
      expect(readFileSync(await result.file.path(), 'utf8')).toBe(onlineBytes);
    } else {
      await expect(reader).toHaveURL(portfolioDestination);
      await reader.goBack();
    }
    expect(readFileSync(`${root}/${portfolioPath}`, 'utf8')).toBe(onlineBytes);
    const prompts = [
      ['A', 'cheatsheet-a-prepare-and-execute'], ['B', 'cheatsheet-b-review'],
      ['C', 'cheatsheet-c-handoff'], ['D', 'cheatsheet-d-emergency-architecture-reset'],
    ] as const;
    await reader.getByRole('link', { name: 'البرومبتات الأصلية الأساسية', exact: true }).press('Enter');
    await expect(reader).toHaveURL(index + '#original-core-prompts');
    const originals = reader.getByRole('region', { name: 'البرومبتات الأصلية الأساسية' });
    await expect(originals.getByRole('list').getByRole('link')).toHaveCount(4);
    await expect(originals.getByRole('link', { name: 'ارجع لاختصارات أقسام الحزمة', exact: true })).toHaveAttribute('href', '#archive-section-nav');
    const files = inspectWithPythonZipfile(await archive.path());
    for (const [letter, slug] of prompts) {
      const prompt = originals.getByRole('link', { name: new RegExp(`^Prompt ${letter} `) });
      const path = `prompts/original/${slug}.txt`;
      await expect(prompt).toHaveAttribute('href', `./${path}`);
      expect((await prompt.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const destination = new URL(path, index).href;
      const loaded = reader.waitForURL(destination);
      await prompt.press('Enter');
      await loaded;
      expect((await reader.locator('body').textContent())?.trim()).toBe(files.get(path)?.trim());
      await reader.goBack();
    }
    expect(requests).toEqual([]);
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

function inspectWithPythonZipfile(path: string) {
  const folder = mkdtempSync(join(tmpdir(),'course-zip-inspection-'));
  const outputPath = join(folder,'contents.json');
  const script = [
    'import json, sys, zipfile',
    'with zipfile.ZipFile(sys.argv[1]) as archive:',
    '    bad = archive.testzip()',
    '    if bad is not None: raise ValueError(f"CRC failure: {bad}")',
    '    names = archive.namelist()',
    '    if len(names) != len(set(names)): raise ValueError("Duplicate archive names")',
    '    with open(sys.argv[2], "w", encoding="utf-8") as output:',
    '        json.dump({name: archive.read(name).decode("utf-8") for name in names}, output, ensure_ascii=False)',
  ].join('\n');
  try {
    // Arabic course content exceeds the old 20 MiB ASCII-escaped stdout cap.
    // Transfer exact strings through a private temporary UTF-8 file instead.
    const result = spawnSync('python3', ['-c', script, path, outputPath], { encoding: 'utf8', maxBuffer: 1024 * 1024 });
    expect(result.error, result.error?.message).toBeUndefined();
    expect(result.status, result.stderr).toBe(0);
    return new Map<string, string>(Object.entries(JSON.parse(readFileSync(outputPath,'utf8'))));
  } finally {
    rmSync(folder,{recursive:true,force:true});
  }
}

test('ZIP inspection preserves large Arabic content without the previous stdout buffer limit',async({},testInfo)=>{
  const path=testInfo.outputPath('large-synthetic.zip');
  mkdirSync(dirname(path),{recursive:true});
  const size=3_600_000; // 21.6 MB as escaped JSON, 7.2 MB in UTF-8.
  const create=spawnSync('python3',['-c','import sys, zipfile\nwith zipfile.ZipFile(sys.argv[1], "w") as z: z.writestr("arabic.txt", "ع"*int(sys.argv[2]))', path, String(size)],{encoding:'utf8'});
  expect(create.error,create.error?.message).toBeUndefined();
  expect(create.status,create.stderr).toBe(0);
  const inspected=inspectWithPythonZipfile(path);
  expect([...inspected.keys()]).toEqual(['arabic.txt']);
  expect(inspected.get('arabic.txt')==='ع'.repeat(size)).toBe(true);
});

async function downloadDashboardArchive(page: Page, keepCopyAt?: string) {
  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('learning-export').click();
  const download = await downloadPromise;
  const path = await download.path();
  if (!path) throw new Error('The browser did not provide the downloaded archive path.');
  if (keepCopyAt) {
    mkdirSync(dirname(keepCopyAt), { recursive: true });
    copyFileSync(path, keepCopyAt);
  }
  return inspectWithPythonZipfile(path);
}

test.describe('Learner dashboard and export', () => {
  test('empty profile downloads a ZIP with real content and honest missing-resource entries', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 1, name: 'لوحة تعلّمي' })).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'لا توجد أنشطة مسجلة بعد' })).toBeVisible();

    const files = await downloadDashboardArchive(page);
    const manifest = JSON.parse(files.get('manifest.json')!);
    const records = JSON.parse(files.get('learner-data/records.json')!);
    const availability = JSON.parse(files.get('resources/availability-manifest.json')!);
    expect(manifest.fileCount).toBe(files.size);
    expect(manifest.recordsStatus).toBe('readable-from-current-browser');
    expect(Object.values(manifest.recordStorageStatus).every((status) => status === 'available')).toBe(true);
    expect(records.quizAttempts).toEqual([]);
    expect(records.practicalAssessments).toEqual([]);
    expect(files.get('course/topics/project-idea-mvp/lesson.html')).toContain('اختيار فكرة المشروع وتحديد MVP');
    expect(files.get('prompts/original/prompt-01-grill-me-product-discovery.txt')).toContain('Act as a Senior Product Manager');
    expect(files.get('course/topics/user-flow-modeling/diagrams/flow.mmd')).toContain('flowchart TD');
    expect(files.get('course/topics/user-flow-modeling/learning-summary.md')).toContain('نمذجة مسارات تدفق المستخدم');
    expect(files.get('course/topics/user-flow-modeling/learning-summary.md')).toContain('صياغة مسار تدفق مستخدم كامل');
    expect(availability.referenceTemplates.length).toBeGreaterThan(0);
    expect(availability.includedDiagramSources.length).toBeGreaterThan(0);
    expect(availability.includedDiagramSources.every((entry: { path: string }) => files.has(entry.path))).toBe(true);
    expect(availability.renderedDiagramFilesIncluded).toBe(false);
    expect(availability.referenceTemplates.every((item: { completeTemplateFile: string }) => item.completeTemplateFile === 'not-available')).toBe(true);
    expect(availability.learnerProjectFilesNotAccessible).toBe(true);
    expect(files.get('README.md')).toContain('ليست أداة استيراد أو استعادة');
    const statusMsg = page.getByRole('status').first();
    await expect(statusMsg).toContainText(/طلبت تنزيل حزمة سجلاتك الخاصة.*ai-agents-learning-[0-9]+[.]zip.*راجع محتواها قبل مشاركتها.*تأكّد من اكتمال التنزيل في قائمة تنزيلات المتصفح.*افتح README[.]md/);
  });

  test('both ZIPs still download after disconnecting an already prepared dashboard', async ({ page, context }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/dashboard');
    const readiness = page.getByTestId('archive-readiness');
    await expect(readiness).toContainText('حتى لو انقطع النت وأبقيت هذه الصفحة مفتوحة');
    // Record a new local detail after the module has loaded. The personal
    // archive must use the values at the time of export, not during preload.
    const recordTab = await context.newPage();
    await recordTab.goto('/about');
    await recordTab.evaluate(() => localStorage.setItem(
      'engineering_guide_bookmarks',
      JSON.stringify(['project-idea-mvp', 'late-learner-only-offline-marker']),
    ));
    await recordTab.close();
    await expect(page.getByTestId('section-bookmarks').getByText('late-learner-only-offline-marker')).toBeVisible();
    await context.setOffline(true);

    const materials = page.getByTestId('course-materials-export');
    const [publicDownload] = await Promise.all([page.waitForEvent('download'), materials.press('Enter')]);
    const publicFiles = inspectWithPythonZipfile(await publicDownload.path());
    expect(publicFiles.get('course/topics/project-idea-mvp/lesson.html')).toContain('اختيار فكرة المشروع');
    expect(publicFiles.has('learner-data/records.json')).toBe(false);
    expect(publicFiles.has('learner-data/activity-summary.md')).toBe(false);
    expect(publicFiles.get('README.md')).toContain('افتح `index.html`');
    expect(publicFiles.has('index.html')).toBe(true);
    expect([...publicFiles.values()].join('')).not.toContain('late-learner-only-offline-marker');
    await expect(materials).toBeFocused();

    const personalFiles = await downloadDashboardArchive(page);
    expect(personalFiles.get('learner-data/records.json')).toContain('late-learner-only-offline-marker');
    expect(personalFiles.get('learner-data/activity-summary.md')).toBeTruthy();
    expect(personalFiles.get('README.md')).toContain('افتح `learner-data/activity-summary.md`');
    expect(personalFiles.get('README.md')).toContain('`learner-data/records.json`');
    expect(personalFiles.get('README.md')).toContain('فهرس `index.html` خاص بحزمة مواد المسار فقط');
    expect(personalFiles.has('index.html')).toBe(false);
    const publicLesson = publicFiles.get('course/topics/project-idea-mvp/lesson.html')!;
    expect(publicLesson).toContain('../../../index.html#group-01');
    // Only the materials archive includes index.html. Strip exactly its
    // two index-return controls, not the shared local lab evidence navigation.
    const personalLesson = personalFiles.get('course/topics/project-idea-mvp/lesson.html')!;
    expect(publicLesson).toContain('href="../../../index.html#archive-lab-project-idea-mvp"');
    expect(personalLesson).not.toContain('../../../index.html#');
    for (const html of [publicLesson, personalLesson]) {
      expect(html).toContain('href="../../../resources/local-labs/local-lab-evidence.md"');
      expect(html).toContain('href="#archive-local-lab-jump"');
    }
    expect(personalLesson).toBe(
      publicLesson
        .replace(/<nav class="archive-adjacent archive-group-return" aria-label="فهرس الحزمة">.*?<\/nav>/, '')
        .replace(/<a href="\.\.\/\.\.\/\.\.\/index\.html#archive-lab-project-idea-mvp">.*?<\/a>/, ''),
    );
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  test('an unavailable archive module leaves records readable and can retry without reload', async ({ page }) => {
    let blockArchive = true;
    let blocked = 0;
    // Match the export-only code by its archive path, not a hashed chunk name.
    // The dashboard still gets all normal route assets.
    await page.route('**/_next/static/chunks/**/*.js', async route => {
      const response = await route.fetch();
      if (blockArchive && response.ok() && (await response.text()).includes('resources/availability-manifest.json')) {
        blocked += 1;
        await route.abort();
      } else {
        await route.fulfill({ response });
      }
    });
    await page.addInitScript(() => localStorage.setItem(
      'engineering_guide_bookmarks',
      JSON.stringify(['project-idea-mvp']),
    ));
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    await page.goto('/dashboard');
    await expect(page.getByTestId('section-bookmarks').getByRole('link', { name: /اختيار فكرة المشروع/ })).toBeVisible();
    const readiness = page.getByTestId('archive-readiness');
    await expect(readiness).toContainText('ملفات تجهيز الحزم غير جاهزة');
    expect(blocked).toBeGreaterThan(0);
    const materials = page.getByTestId('course-materials-export');
    await materials.press('Enter');
    await expect(page.getByRole('status').first()).toContainText('سجلاتك لم تتغير');
    expect(downloads).toBe(0);
    await expect(materials).toBeFocused();

    blockArchive = false;
    await expect(materials).toBeEnabled();
    const [download] = await Promise.all([page.waitForEvent('download'), materials.press('Enter')]);
    expect(JSON.parse(inspectWithPythonZipfile(await download.path()).get('manifest.json')!).scope).toBe('course-materials-only');
    await expect(readiness).toContainText('حتى لو انقطع النت');
    expect(downloads).toBe(1);
  });

  test('initial dashboard omits authored prompt bodies and mismatched deferred data cannot produce a ZIP', async ({ page, request }) => {
    const payload = JSON.stringify(PROMPT_LIBRARY);
    const revision = dashboardPromptRevision(payload);
    const path = dashboardPromptPath(revision);
    const initial = await request.get('/dashboard');
    expect(initial.ok()).toBe(true);
    expect(await initial.text()).not.toContain('Act as a Senior Product Manager');
    const authored = await request.get(path);
    expect(authored.ok()).toBe(true);
    expect(await authored.text()).toBe(payload);
    expect((await request.get(dashboardPromptPath('wrong-edition'))).status()).toBe(404);

    let wrongEdition = true;
    let payloadRequests = 0;
    await page.route('**/dashboard/archive-prompts/*', async route => {
      payloadRequests += 1;
      expect(new URL(route.request().url()).pathname).toBe(path);
      expect(route.request().method()).toBe('GET');
      expect(route.request().postData()).toBeNull();
      if (wrongEdition) {
        await route.fulfill({ contentType: 'application/json', body: JSON.stringify(PROMPT_LIBRARY.slice(1)) });
      } else {
        await route.continue();
      }
    });
    await page.addInitScript(() => localStorage.setItem(
      'engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp']),
    ));
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    await page.goto('/dashboard');
    const readiness = page.getByTestId('archive-readiness');
    await expect(readiness).toContainText('ملفات تجهيز الحزم غير جاهزة');
    await expect(page.getByTestId('section-bookmarks').getByRole('link', { name: /اختيار فكرة المشروع/ })).toBeVisible();
    const materials = page.getByTestId('course-materials-export');
    await materials.press('Enter');
    await expect(page.getByRole('status').first()).toContainText('سجلاتك لم تتغير');
    expect(downloads).toBe(0);
    await expect(materials).toBeFocused();

    wrongEdition = false;
    const [download] = await Promise.all([page.waitForEvent('download'), materials.press('Enter')]);
    const files = inspectWithPythonZipfile(await download.path());
    for (const prompt of PROMPT_LIBRARY) {
      expect(files.get(`prompts/original/${prompt.slug}.txt`)).toBe(prompt.body);
    }
    expect(files.has('learner-data/records.json')).toBe(false);
    await expect(readiness).toContainText('حتى لو انقطع النت');
    expect(payloadRequests).toBeGreaterThanOrEqual(3);
    expect(downloads).toBe(1);
  });

  test('the export explains private contents and snapshot limits before any download', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    await page.goto('/dashboard');
    const exportButton = page.getByTestId('learning-export');
    await expect(exportButton).toHaveAccessibleDescription(/تخصيصات البرومبت.*تفاصيل مشروعك.*مش مزامنة أو استعادة.*راجع الملف قبل المشاركة/);
    await expect(exportButton).toHaveAccessibleDescription(/الحزمتان لا تضمّان قيم حقول المتغيرات المشتركة أو الخاصة بالبرومبت.*مولّد الباك إند.*المسودات غير المحفوظة/);
    await expect(page.locator('#learning-export-generated-text')).toHaveText(PROMPT_ARCHIVE_KEEP_TEXT);
    await expect(page.locator('#learning-export-pending-customizations')).toHaveText(PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS);
    await expect(exportButton).toHaveAccessibleDescription(/ضغطت «حفظ التخصيص» وفشل الحفظ.*وسم غير مؤكد/);
    await expect(exportButton).toHaveAccessibleDescription(/الحزمتان لا تضمّان فكرة ورشة البداية/);
    await expect(page.getByRole('link', {name:'افتح دليل تنزيل ملخّص ورشة البداية',exact:true})).toHaveAttribute('href', WORKSHOP_ARCHIVE_GUIDE_PATH);
    const promptLibrary = page.getByRole('link', { name: 'افتح مكتبة البرومبتات', exact: true });
    const backend = page.getByRole('link', { name: 'افتح مولّد الباك إند', exact: true });
    await expect(promptLibrary).toHaveAttribute('href', '/prompts');
    await expect(backend).toHaveAttribute('href', '/prompts#backend-generator');
    for (const link of [promptLibrary, backend]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const info = page.getByText('شو جوّا حزمة التعلّم؟', { exact: true });
    const details = info.locator('..');
    await expect(details).not.toHaveAttribute('open', '');
    await info.press('Enter');
    await expect(info).toBeFocused();
    await expect(details).toHaveAttribute('open', '');
    await expect(details.getByText(/مواد المسار فقط:.*بدون سجلاتك أو تخصيصاتك/)).toBeVisible();
    await expect(details.getByText(/الحزمة مع سجلاتي:.*تضيف سجلات هذا المتصفح/)).toBeVisible();
    await expect(details.getByText(/معلومات خاصة في تخصيص/)).toBeVisible();
    await expect(details.getByText(/اختر الملف المطلوب من الحزمة بدل إرسالها كاملة/)).toBeVisible();
    expect(downloads).toBe(0);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  test('the materials ZIP excludes seeded browser records and prompt text while the personal ZIP keeps them', async ({ page, browser }, testInfo) => {
    // This case downloads and extracts both complete archives, then follows
    // dozens of real local lesson and worksheet links. Give the entire
    // journey a separate budget; individual URL/content assertions keep
    // their ordinary deadlines.
    test.setTimeout(360000);
    const privatePromptMarker = 'PRIVATE-COURSE-ONLY-PROMPT-673';
    const privateRecordMarker = 'private-course-only-bookmark-217';
    const privateQuizMarker = 'private-course-only-attempt-780';
    const privateSharedMarker = 'PRIVATE-SHARED-VAR-629';
    const privateOverrideMarker = 'PRIVATE-PROMPT-OVERRIDE-823';
    const privateBackendMarker = 'PRIVATE-BACKEND-FIELD-091';
    const privateDraftMarker = 'PRIVATE-UNSAVED-DRAFT-509';
    const privateWorkshopMarker = 'PRIVATE-WORKSHOP-CONTEXT-317';
    const excludedKeys = [LEARNER_PROFILE_STORAGE_KEY, PROMPT_VARIABLES_STORAGE_KEY, BACKEND_PROMPT_PROJECT_KEY, BEGINNER_WORKSHOP_KEY];
    await page.addInitScript(({ privatePromptMarker, privateRecordMarker, privateQuizMarker, privateSharedMarker, privateOverrideMarker, privateBackendMarker, privateWorkshopMarker, excludedKeys }) => {
      localStorage.setItem(excludedKeys[0], JSON.stringify({ projectName: privateSharedMarker }));
      localStorage.setItem(excludedKeys[1], JSON.stringify({ 'prompt-01-grill-me-product-discovery': { focusTopic: privateOverrideMarker } }));
      localStorage.setItem(excludedKeys[2], JSON.stringify({ projectName: privateBackendMarker }));
      localStorage.setItem(excludedKeys[3], JSON.stringify({context:{idea:privateWorkshopMarker,stack:'',status:''},completed:['idea']}));
      const excludedReads: string[] = [];
      Reflect.set(window, 'archiveExcludedReads', excludedReads);
      const originalRead = Storage.prototype.getItem;
      Storage.prototype.getItem = function(key) {
        if (excludedKeys.includes(key)) excludedReads.push(key);
        return originalRead.call(this, key);
      };
      localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp', privateRecordMarker]));
      localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify({
        schemaVersion: 1,
        byTopic: {
          'project-idea-mvp': [{
            attemptId: privateQuizMarker, topicSlug: 'project-idea-mvp', quizId: 'scope-check', quizVersion: 2,
            policyId: 'scoring-proposal', policyVersion: 1,
            answers: [{ questionId: 'scope-question', questionVersion: 2, selectedOptionId: 'mvp', correctness: 'correct' }],
            correctCount: 1, incorrectCount: 0, unansweredCount: 0, score: 1, maxScore: 1,
            submittedAt: '2026-12-01T00:00:00.000Z', selfCheck: true, previewOnly: true,
          }],
        },
      }));
      localStorage.setItem('ai-agents-prompt-customizations-v1', JSON.stringify({
        schemaVersion: 1,
        records: {
          'prompt-01-grill-me-product-discovery': {
            promptSlug: 'prompt-01-grill-me-product-discovery',
            text: privatePromptMarker,
            sourceRevision: 'fnv1a-obsolete',
            updatedAt: '2026-12-01T00:00:00.000Z',
          },
        },
      }));
    }, { privatePromptMarker, privateRecordMarker, privateQuizMarker, privateSharedMarker, privateOverrideMarker, privateBackendMarker, privateWorkshopMarker, excludedKeys });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/dashboard');
    await expect(page.getByRole('button', { name: 'تنزيل الحزمة مع سجلاتي', exact: true })).toBeVisible();
    const promptTab = await page.context().newPage();
    await promptTab.goto('/prompts/prompt-01-grill-me-product-discovery');
    const promptPanel = promptTab.getByRole('region', { name: 'نص البرومبت وأدواته' });
    const variablesMode = promptPanel.getByRole('button', { name: /^تخصيص بالمتغيرات/ });
    await expect(variablesMode).toBeEnabled();
    await variablesMode.press('Enter');
    await expect(variablesMode).toHaveAttribute('aria-pressed','true');
    const privatePreview = promptPanel.getByRole('region',{name:'معاينة النص المولّد بالمتغيرات',exact:true});
    await expect(privatePreview).toContainText(privateSharedMarker);
    await expect(privatePreview).toContainText(privateOverrideMarker);
    const [exactPrivateFile] = await Promise.all([promptTab.waitForEvent('download'), promptPanel.getByRole('button', { name: 'نزّل النص المعدّل (خاص)' }).press('Enter')]);
    expect(exactPrivateFile.suggestedFilename()).toBe('prompt-01-grill-me-product-discovery-private.txt');
    expect(readFileSync(await exactPrivateFile.path(), 'utf8')).toBe(await privatePreview.textContent());
    await promptPanel.getByRole('button', { name: 'تخصيصي', exact: true }).press('Enter');
    await promptPanel.getByRole('textbox', { name: /تخصيص منفصل/ }).fill(privateDraftMarker);
    const materials = page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true });
    await expect(materials).toBeEnabled();
    await expect(materials).toHaveAccessibleDescription(/بدون سجلاتك أو تخصيصاتك/);
    const [download] = await Promise.all([page.waitForEvent('download'), materials.press('Enter')]);
    expect(download.suggestedFilename()).toMatch(/^ai-agents-course-materials-\d{8}\.zip$/);
    const publicFiles = inspectWithPythonZipfile(await download.path());
    expect(publicFiles.get('course/topics/project-idea-mvp/lesson.html')).toContain('اختيار فكرة المشروع');
    expect(publicFiles.get('README.md')).toContain('course/topics/<topic-slug>/');
    expect(publicFiles.get('prompts/original/prompt-01-grill-me-product-discovery.txt')).toContain('Act as a Senior Product Manager');
    const productionPath = 'resources/production-worksheets/qa-evidence.md';
    expect([...publicFiles.keys()].filter(path => path.startsWith('resources/production-worksheets/'))).toHaveLength(7);
    expect(publicFiles.get(productionPath)).toContain('الحالة: لم يُنفّذ');
    expect(publicFiles.get(productionPath)).toContain('الوصول للزر: [نقطة البداية، ترتيب التركيز الظاهر');
    expect(publicFiles.get(productionPath)).toContain('تفعيل الزر: [المفتاح المستخدم');
    expect(publicFiles.get(productionPath)).not.toContain('تفعيل الزر لو كان مركّز: نجح');
    expect(publicFiles.get(productionPath)).toBe(PRODUCTION_WORKSHEET_TEXT[15]);
    const evaluation = publicFiles.get('resources/production-worksheets/ai-evaluation.md');
    expect(evaluation).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
    expect(evaluation).toContain('وهل تخص هذه المهمة فعلًا أم مهمة ثانية');
    expect(publicFiles.get(productionPath)).toContain('الإصدار الفعلي وقت محاولة الكتابة ومصدره أو غير مؤكّد');
    const demoSheet = publicFiles.get('resources/production-worksheets/case-study.md');
    expect(demoSheet).toBe(PRODUCTION_WORKSHEET_TEXT[20]);
    expect(demoSheet).toContain('عدد محاولات الفحص: [الناجحة من إجمالي المحاولات');
    expect(demoSheet).toContain('عدد الأشخاص المختلفين الذين نفّذوا الفحص');
    expect(demoSheet).not.toContain('١٠ من ١٠ محاولات');
    const releaseWorksheet = publicFiles.get('resources/production-worksheets/release-checklist.md');
    expect(releaseWorksheet).toBe(PRODUCTION_WORKSHEET_TEXT[18]);
    expect(releaseWorksheet).toContain('مرجع غير حسّاس يربط الملف بالمحاولة');
    expect(publicFiles.get('resources/production-worksheets/case-study.md')).toContain('ملاحظات التدريب فقط (خارج نص العرض)');
    const portfolioFile = 'resources/portfolio/portfolio-evidence.md';
    expect(publicFiles.get(portfolioFile)?.match(/: لم يُشغّل/g)).toHaveLength(7);
    const qaPath = 'resources/project-drafts/TEST_RESULTS.md';
    const qaDraft = publicFiles.get(qaPath);
    expect(qaDraft).toContain('الدليل أو سبب عدم التشغيل');
    expect(publicFiles.has('docs/TEST_RESULTS.md')).toBe(false);
    const availability = JSON.parse(publicFiles.get('resources/availability-manifest.json')!);
    expect(availability.includedProjectDrafts).toContainEqual({
      title: 'نتائج الاختبارات',
      topicSlug: 'full-stack-journey-testing',
      path: qaPath,
      suggestedProjectPath: 'docs/TEST_RESULTS.md',
    });
    const manifest = JSON.parse(publicFiles.get('manifest.json')!);
    expect(manifest.scope).toBe('course-materials-only');
    expect(manifest.promptDataScope).toEqual(promptArchiveScope('materials'));
    expect(publicFiles.get('README.md')).toContain(PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS);
    expect(publicFiles.get('README.md')).toContain(WORKSHOP_ARCHIVE_EXCLUSION);
    expect(manifest.promptDataScope.workshopDraftAndSelfChecks).toBe('not-exported');
    expect(manifest.files).toEqual([...publicFiles.keys()]);
    expect([...publicFiles.keys()].some(path => path.startsWith('learner-data/') || path.startsWith('prompts/customiz'))).toBe(false);
    expect([...publicFiles.values()].join('')).not.toContain(privatePromptMarker);
    expect([...publicFiles.values()].join('')).not.toContain(privateRecordMarker);
    expect([...publicFiles.values()].join('')).not.toContain(privateQuizMarker);
    await expect(page.getByRole('status').first()).toContainText('طلبت تنزيل مواد المسار فقط');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

    const personalFiles = await downloadDashboardArchive(page);
    expect(personalFiles.get('prompts/customized/prompt-01-grill-me-product-discovery.txt')).toBe(privatePromptMarker);
    expect(JSON.parse(personalFiles.get('manifest.json')!).promptDataScope).toEqual(promptArchiveScope('personal'));
    expect(personalFiles.get('README.md')).toContain(PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS);
    expect(personalFiles.get('README.md')).toContain(PROMPT_ARCHIVE_KEEP_TEXT);
    expect(personalFiles.get('README.md')).toContain(WORKSHOP_ARCHIVE_EXCLUSION);
    expect(personalFiles.get('learner-data/activity-summary.md')).toContain(WORKSHOP_ARCHIVE_EXCLUSION);
    expect(personalFiles.get('learner-data/activity-summary.md')).toContain(PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS);
    for (const files of [publicFiles, personalFiles]) {
      for (const marker of [privateSharedMarker, privateOverrideMarker, privateBackendMarker, privateDraftMarker, privateWorkshopMarker]) {
        expect([...files.values()].join('')).not.toContain(marker);
      }
    }
    expect(await page.evaluate(() => Reflect.get(window, 'archiveExcludedReads'))).toEqual([]);
    await expect(promptPanel.getByRole('textbox', { name: /تخصيص منفصل/ })).toHaveValue(privateDraftMarker);
    await promptTab.close();
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    const backendTab = await page.context().newPage();
    await backendTab.goto('/prompts#backend-generator');
    const backendName = backendTab.getByRole('textbox', { name: 'اسم المشروع', exact: true });
    await expect(backendName).toHaveValue(privateBackendMarker);
    const backendPreview = backendTab.locator('#backend-generator pre code').first();
    await expect(backendPreview).toContainText(privateBackendMarker);
    await backendTab.getByRole('button', { name: 'نسخ البرومبت 1', exact: true }).press('Enter');
    await expect(backendTab.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toContainText('تم نسخ النص');
    expect(await backendTab.evaluate(() => navigator.clipboard.readText())).toBe(await backendPreview.textContent());
    await backendTab.close();
    expect(personalFiles.get('learner-data/records.json')).toContain(privateRecordMarker);
    expect(personalFiles.get('learner-data/records.json')).toContain(privateQuizMarker);
    expect(personalFiles.get('learner-data/records.json')).toContain(privatePromptMarker);
    expect(personalFiles.get('README.md')).toContain('حذف ملف النص لا يزيله من السجلات');
    expect(publicFiles.get('README.md')).not.toContain('حذف ملف النص لا يزيله من السجلات');
    expect(personalFiles.get(qaPath)).toBe(qaDraft);
    expect(personalFiles.get(productionPath)).toBe(publicFiles.get(productionPath));
    expect(personalFiles.get(portfolioFile)).toBe(publicFiles.get(portfolioFile));
    expect(personalFiles.get('course/topics/project-idea-mvp/lesson.html')).not.toContain('../../../index.html#');

    const localLabs = [
      ['project-idea-mvp', 'mvp-journey-local-lab', 'listed-paths-present'],
      ['discovery-grill-me', 'discovery-decision-local-lab', 'product-test=not-run'],
      ['prd-specification', 'prd-acceptance-local-lab', 'criterion-met'],
      ['srs', 'srs-active-limit-local-lab', 'LIMIT_REACHED'],
      ['git-project-docs', 'git-ignore-history-local-lab', 'git rm -q --cached'],
      ['github-docs-collaboration', 'github-local-remote-lab', 'git init --bare'],
      ['user-flow-modeling', 'user-flow-coverage-local-lab', 'decision-unresolved'],
      ['conceptual-domain-model', 'domain-multiplicity-local-lab', 'rule-open'],
      ['use-case-diagram', 'use-case-relations-local-lab', 'missing-include'],
      ['activity-diagram', 'activity-join-local-lab', 'mixed-runs'],
      ['state-diagram', 'state-transition-local-lab', 'unknown-guard'],
      ['relational-erd-design', 'erd-foreign-key-local-lab', 'trial(True)'],
      ['dbml-dbdiagram-io', 'dbml-relationship-local-lab', 'exporter.export(dbml, "postgres")'],
      ['sequence-diagram-modeling', 'sequence-message-local-lab', 'wrong-request'],
      ['class-diagram-design', 'class-operation-local-lab', 'mapping-unresolved'],
      ['ui-ux-roles-navigation', 'role-navigation-local-lab', 'menu.replaceChildren()'],
      ['ux-blueprint', 'ux-recovery-local-lab', 'if (locked) return;'],
      ['screen-inventory', 'screen-inventory-local-lab', 'photo-decision-unconfirmed'],
      ['stitch-reference-screen', 'reference-refinement-local-lab', 'stitch-run=not-run'],
      ['design-system-rules', 'design-token-local-lab', 'var(--status-available)'],
      ['interactive-prototype', 'prototype-return-local-lab', 'dialog.close("cancel")'],
      ['ai-coding-agent', 'agent-staged-review-local-lab', 'git ls-files --others --exclude-standard'],
      ['google-ai-studio', 'mock-data-review-local-lab', 'sourceCategory !== row.categoryId'],
      ['agent-skills', 'skill-version-evidence-local-lab', 'fingerprint(captured_bytes)'],
      ['mcp-protocol', 'mcp-tool-result-local-lab', 'unknown-outcome'],
      ['stitch-mcp-integration', 'stitch-handoff-local-lab', 'digest(record.asset) != APPROVED["digest"]'],
      ['design-md-spec', 'design-contrast-local-lab', 'ratio >= LIMIT'],
      ['typescript-types', 'ts-json-list-local-lab', 'JSON.parse(raw)'],
      ['react-components-state', 'react-list-key-identity', 'key={index}'],
      ['tailwind-css-responsive', 'tailwind-focus-order-proof', 'flex-direction: row-reverse'],
      ['nextjs-app-router', 'next-navigation-state-example', 'useState(0)'],
      ['frontend-architecture-planning', 'frontend-task-readiness-example', 'contract-review-stale'],
      ['ui-ux-pro-max-review', 'ux-contrast-rounding-proof', 'ratio.toFixed(4)'],
      ['spec-kit-workflow', 'spec-trace-local-lab', 'product-test=not-run'],
      ['frontend-incremental-implementation', 'frontend-catalog-local-lab', 'عدد النتائج غير معروف'],
      ['python-backend-foundation', 'python-type-hints-lab', 'def validate_quantity'],
      ['postgresql-database-setup', 'migration-unique-local-lab', 'CREATE UNIQUE INDEX serial_unique ON items(serial)'],
      ['backend-architecture-api-contracts', 'api-pagination-tie-local-lab', 'Composite second'],
      ['django-backend', 'django-choices-constraint-proof', 'bad.full_clean()'],
      ['fastapi-backend', 'fastapi-strict-contract-proof', 'ConfigDict(extra="forbid")'],
      ['auth-permissions', 'auth-current-role-local-lab', 'actual = read_request(identity, request_id)'],
      ['services-selectors', 'services-transaction-rollback-lab', 'sqlite3.connect'],
      ['frontend-backend-integration', 'fetch-status-local-lab', 'server.listen(0, "127.0.0.1")'],
      ['full-stack-journey-testing', 'test-rejection-snapshot-proof', 'assert snapshot(db) == before'],
      ['database-performance-engineering', 'db-query-count-lab', 'db.set_trace_callback'],
      ['redis-optional-infrastructure', 'cache-aside-clock-local-lab', 'trial(False)'],
      ['integrated-project-qa', 'qa-row-action-name-proof', 'aria-labelledby="action-1 cam-1"'],
      ['docker-container-workflow', 'docker-compose-config-proof', 'LAB_PORT:?set LAB_PORT'],
      ['linux-server-operations', 'linux-umask-local-lab', 'umask 027'],
      ['vercel-frontend-deployment', 'next-public-build-proof', 'process.env.NEXT_PUBLIC_LAB_TARGET'],
      ['netlify-frontend-deployment', 'netlify-deploy-identity-proof', 'server.listen(0, "127.0.0.1")'],
      ['backend-database-deployment', 'backend-schema-readiness-proof', 'SELECT id, status FROM loans LIMIT 0'],
      ['project-operations-runbook', 'operations-restore-local-lab', 'backup.backup(restored)'],
      ['project-handoff-package', 'handoff-clean-clone-proof', 'assert not report_link(review1).exists()'],
      ['project-demo-day', 'demo-repeatable-fixture-proof', 'fixture = freshFixture()'],
      ['project-portfolio-entry', 'portfolio-latency-correctness-proof', 'assert new == (24, 3, 3, 120)'],
    ] as const;
    expect(availability.includedLocalLabExamples.map((lab: { topicSlug: string }) => lab.topicSlug)).toEqual(localLabs.map(lab => lab[0]));
    const labLogPath = `resources/local-labs/${LOCAL_LAB_LOG_FILENAME}`;
    expect(availability.includedLocalLabWorksheet).toEqual({ filename: LOCAL_LAB_LOG_FILENAME, path: labLogPath });
    const inventory = { coreExamples: 56, coreStandaloneFiles: 53, coreSourcePacks: 3,
      coreExamplesWithoutSeparateDownload: 0, productionSupplementFiles: 7,
      productionWorksheetFiles: 7, sharedTrainingLogFiles: 1 };
    for (const files of [publicFiles, personalFiles]) {
      const actual = JSON.parse(files.get('resources/availability-manifest.json')!);
      expect(actual.trainingInventory).toEqual(inventory);
      expect([...files.keys()].filter(path => /^course\/topics\/[^/]+\/labs\/[^/]+$/.test(path))).toHaveLength(53);
      expect(new Set([...files.keys()].filter(path => /^course\/topics\/[^/]+\/build-sources\//.test(path)).map(path => path.split('/').slice(0, 4).join('/'))).size).toBe(3);
      expect([...files.keys()].filter(path => /^resources\/production-labs\/[^/]+\.py$/.test(path))).toHaveLength(7);
      expect([...files.keys()].filter(path => /^resources\/production-worksheets\/[^/]+\.md$/.test(path))).toHaveLength(7);
      expect(files.get('README.md')).toContain('أمثلة المختبرات الأساسية المرفقة: 56');
      expect(files.get('README.md')).toContain('ملفات تدريب أساسية مستقلة: 53');
      expect(files.get('README.md')).toContain('حزم مصادر تحتاج مشروع تدريب مهيأ: 3');
      expect(files.get('README.md')).toContain('ملفات مختبرات الإنتاج الإضافية: 7');
    }

    expect(publicFiles.get(labLogPath)).toBe(LOCAL_LAB_LOG);
    expect(personalFiles.get(labLogPath)).toBe(LOCAL_LAB_LOG);
    const hostPath = `resources/local-labs/${LAB_EVIDENCE_ACTIVITY_FILENAME}`;
    expect(availability.includedLabEvidenceHostCard).toEqual({ filename: LAB_EVIDENCE_ACTIVITY_FILENAME, path: hostPath });
    expect(publicFiles.get(hostPath)).toBe(LAB_EVIDENCE_HOST_TEXT);
    expect(personalFiles.get(hostPath)).toBe(LAB_EVIDENCE_HOST_TEXT);
    const studentPath = `resources/local-labs/${LAB_EVIDENCE_STUDENT_FILENAME}`;
    expect(availability.includedLabEvidenceStudentWorksheet).toEqual({ filename: LAB_EVIDENCE_STUDENT_FILENAME, path: studentPath });
    for (const files of [publicFiles, personalFiles]) {
      expect(files.get(studentPath)).toBe(LAB_EVIDENCE_STUDENT_TEXT);
      expect(files.get('README.md')).toContain('الحزمة الكاملة تضمّ الملفين');
      for (const round of LAB_EVIDENCE_ROUNDS) {
        expect(files.get(studentPath)).not.toContain(round.observation);
        expect(files.get(studentPath)).not.toContain(round.limitation);
      }
    }
    const taskReviewPath = `resources/local-labs/${AGENT_TASK_REVIEW_FILENAME}`;
    expect(availability.includedAgentTaskReview).toEqual({ filename: AGENT_TASK_REVIEW_FILENAME, path: taskReviewPath });
    expect(publicFiles.get(taskReviewPath)).toBe(AGENT_TASK_REVIEW_TEXT);
    expect(personalFiles.get(taskReviewPath)).toBe(AGENT_TASK_REVIEW_TEXT);
    const taskStudentPath = `resources/local-labs/${AGENT_TASK_STUDENT_FILENAME}`;
    const taskPrintPath = `resources/local-labs/${AGENT_TASK_PRINT_FILENAME}`;
    const taskProjectPath = `resources/local-labs/${AGENT_TASK_PROJECT_FILENAME}`;
    expect(availability.includedAgentTaskStudentWorksheet).toEqual({ filename: AGENT_TASK_STUDENT_FILENAME, path: taskStudentPath });
    expect(availability.includedAgentTaskPrintWorksheet).toEqual({ filename: AGENT_TASK_PRINT_FILENAME, path: taskPrintPath });
    expect(availability.includedAgentTaskProjectWorksheet).toEqual({ filename: AGENT_TASK_PROJECT_FILENAME, path: taskProjectPath });
    for (const files of [publicFiles, personalFiles]) {
      expect(files.get(taskStudentPath)).toBe(AGENT_TASK_STUDENT_TEXT);
      expect(files.get(taskPrintPath)).toBe(renderAgentTaskPrintSheet());
      expect(files.get('README.md')).toContain(taskPrintPath);
      expect(files.get(taskProjectPath)).toBe(AGENT_TASK_PROJECT_TEXT);
      expect(files.get(taskStudentPath)).not.toContain(AGENT_TASK_REVIEW_DECISION);
      expect(files.get(taskProjectPath)).not.toContain(AGENT_TASK_REVIEW_SCENARIO);
      expect(files.get('README.md')).toContain(taskStudentPath);
      expect(files.get('README.md')).toContain(taskProjectPath);
    }
    const additionalExamples = getAllTopics().flatMap(topic => supplementalExampleSources(topic.slug, topic.htmlContent));
    expect(additionalExamples.map(file => file.filename)).toEqual(SUPPLEMENTAL_EXAMPLE_SOURCES.map(file => file.filename));
    const expectedExecutableFiles = [...STANDALONE_PYTHON_LABS.map(standalonePythonLabArchivePath), ...STANDALONE_NODE_LABS.map(standaloneNodeLabArchivePath), ...STANDALONE_BASH_LABS.map(standaloneBashLabArchivePath), ...STANDALONE_FRAMEWORK_LABS.map(standaloneFrameworkLabArchivePath), standaloneComposeLabArchivePath(STANDALONE_COMPOSE_LAB), PRODUCTION_VERSION_LAB_RESOURCE.path, PRODUCTION_ASSERTION_LAB_RESOURCE.path, PRODUCTION_DRAFT_LAB_RESOURCE.path, PRODUCTION_CLEAN_START_LAB_RESOURCE.path, PRODUCTION_ROLLBACK_LAB_RESOURCE.path, PRODUCTION_INCIDENT_LAB_RESOURCE.path, PRODUCTION_HANDOFF_LAB_RESOURCE.path, ...additionalExamples.map(supplementalExampleSourcePath)].sort();
    for (const files of [publicFiles, personalFiles]) {
      expect([...files.keys()].filter(path => /\.(sh|py|mjs|cjs)$/.test(path)).sort()).toEqual(expectedExecutableFiles);
      const manifest = JSON.parse(files.get('resources/availability-manifest.json')!);
      expect(manifest.includedSupplementalExampleSources.map((example: { path: string }) => example.path).sort()).toEqual(additionalExamples.map(supplementalExampleSourcePath).sort());
      for (const example of additionalExamples) {
        expect(files.get(supplementalExampleSourcePath(example))).toBe(example.source);
      }
    }
    expect(availability.includedProductionSupplementLabs).toEqual([PRODUCTION_VERSION_LAB_RESOURCE, PRODUCTION_ASSERTION_LAB_RESOURCE, PRODUCTION_DRAFT_LAB_RESOURCE, PRODUCTION_CLEAN_START_LAB_RESOURCE, PRODUCTION_ROLLBACK_LAB_RESOURCE, PRODUCTION_INCIDENT_LAB_RESOURCE, PRODUCTION_HANDOFF_LAB_RESOURCE]);
    expect(availability.includedProductionSupplementReader).toEqual(PRODUCTION_SUPPLEMENT_READER_RESOURCE);
    for (const files of [publicFiles, personalFiles]) {
      expect(files.get(PRODUCTION_SUPPLEMENT_READER_PATH)).toContain('id="read-production-lab-20"');
      expect(files.get('README.md')).toContain(PRODUCTION_SUPPLEMENT_READER_PATH);
    }
    expect(publicFiles.get(PRODUCTION_SUPPLEMENT_READER_PATH)).toContain('../../index.html#archive-production-supplements');
    expect(personalFiles.get(PRODUCTION_SUPPLEMENT_READER_PATH)).not.toContain('../../index.html');
    for (const files of [publicFiles, personalFiles]) {
      expect(files.get(PRODUCTION_VERSION_LAB_RESOURCE.path)).toBe(PRODUCTION_VERSION_LAB_SOURCE);
      expect(files.get('README.md')).toContain(PRODUCTION_VERSION_LAB_RESOURCE.path);
      expect(files.get(PRODUCTION_ASSERTION_LAB_RESOURCE.path)).toBe(PRODUCTION_ASSERTION_LAB_SOURCE);
      expect(files.get('README.md')).toContain(PRODUCTION_ASSERTION_LAB_RESOURCE.path);
      expect(files.get(PRODUCTION_DRAFT_LAB_RESOURCE.path)).toBe(PRODUCTION_DRAFT_LAB_SOURCE);
      expect(files.get('README.md')).toContain(PRODUCTION_DRAFT_LAB_RESOURCE.path);
      expect(files.get(PRODUCTION_CLEAN_START_LAB_RESOURCE.path)).toBe(PRODUCTION_CLEAN_START_LAB_SOURCE);
      expect(files.get('README.md')).toContain(PRODUCTION_CLEAN_START_LAB_RESOURCE.path);
      expect(files.get(PRODUCTION_ROLLBACK_LAB_RESOURCE.path)).toBe(PRODUCTION_ROLLBACK_LAB_SOURCE);
      expect(files.get('README.md')).toContain(PRODUCTION_ROLLBACK_LAB_RESOURCE.path);
      expect(files.get(PRODUCTION_INCIDENT_LAB_RESOURCE.path)).toBe(PRODUCTION_INCIDENT_LAB_SOURCE);
      expect(files.get('README.md')).toContain(PRODUCTION_INCIDENT_LAB_RESOURCE.path);
      expect(files.get(PRODUCTION_HANDOFF_LAB_RESOURCE.path)).toBe(PRODUCTION_HANDOFF_LAB_SOURCE);
      expect(files.get('README.md')).toContain(PRODUCTION_HANDOFF_LAB_RESOURCE.path);
    }
    for (const lab of STANDALONE_PYTHON_LABS) {
      const path = standalonePythonLabArchivePath(lab);
      expect(personalFiles.get(path)).toBe(publicFiles.get(path));
    }
    for (const lab of STANDALONE_NODE_LABS) {
      const path = standaloneNodeLabArchivePath(lab);
      expect(personalFiles.get(path)).toBe(publicFiles.get(path));
    }
    for (const lab of STANDALONE_BASH_LABS) {
      const path = standaloneBashLabArchivePath(lab);
      expect(personalFiles.get(path)).toBe(publicFiles.get(path));
    }
    for (const lab of STANDALONE_FRAMEWORK_LABS) {
      const path = standaloneFrameworkLabArchivePath(lab);
      expect(personalFiles.get(path)).toBe(publicFiles.get(path));
    }
    const composePath = standaloneComposeLabArchivePath(STANDALONE_COMPOSE_LAB);
    expect(personalFiles.get(composePath)).toBe(publicFiles.get(composePath));
    const sourceGroups = [
      ['react-components-state', ['app/page.jsx']],
      ['nextjs-app-router', ['app/layout-lab/Counter.jsx', 'app/layout-lab/layout.jsx', 'app/layout-lab/one/page.jsx', 'app/layout-lab/two/page.jsx']],
      ['vercel-frontend-deployment', ['app/page.jsx']],
    ] as const;
    const sourcePaths = sourceGroups.flatMap(([slug, files]) => files.map(file => `course/topics/${slug}/build-sources/${file}`));
    expect([...publicFiles.keys()].filter(path => path.endsWith('.jsx')).sort()).toEqual(sourcePaths.sort());
    for (const [slug, files] of sourceGroups) for (const file of ['README.md', ...files]) {
      const path = `course/topics/${slug}/build-sources/${file}`;
      expect(personalFiles.get(path)).toBe(publicFiles.get(path));
    }
    for (const [slug, anchor] of localLabs) {
      const path = `course/topics/${slug}/lesson.html`;
      expect(publicFiles.get(path)).toContain(`id="${anchor}"`);
      expect(personalFiles.get(path)).not.toContain('index.html#archive-lab-');
      expect(publicFiles.get(path)).toContain('href="../../../' + labLogPath + '"');
      expect(personalFiles.get(path)).toContain('href="../../../' + labLogPath + '"');
    }
    // Open the selectively extracted public files like a learner, without the app server.
    for (const file of new Set(['index.html', 'course/topics/project-idea-mvp/lesson.html', 'course/topics/discovery-grill-me/lesson.html', 'course/topics/frontend-backend-integration/lesson.html', 'course/topics/full-stack-journey-testing/lesson.html', 'resources/project-drafts/read.html', qaPath, productionPath, labLogPath, hostPath, studentPath, taskReviewPath, taskStudentPath, taskProjectPath, ...localLabs.flatMap(([slug]) => [`course/topics/${slug}/lesson.html`, `course/topics/${slug}/learning-summary.md`]), ...AUTHORED_PROJECT_DRAFTS.flatMap(draft => [`resources/project-drafts/${draft.path.split('/').at(-1)}`, `course/topics/${draft.topic}/lesson.html`])])) {
      const destination = testInfo.outputPath('opened-materials', file);
      mkdirSync(dirname(destination), { recursive: true });
      writeFileSync(destination, publicFiles.get(file)!, 'utf8');
    }
    const archiveContext = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
    const reader = await archiveContext.newPage();
    const localIndex = pathToFileURL(testInfo.outputPath('opened-materials', 'index.html')).href;
    await reader.setViewportSize({ width: 320, height: 800 });
    await reader.goto(localIndex);
    const sectionNav = reader.getByRole('navigation', { name: 'أقسام الحزمة', exact: true });
    const scopeInventory = reader.getByRole('list', { name: 'محتويات التدريب في هذه الحزمة' });
    for (const [key, count] of Object.entries(inventory)) {
      await expect(scopeInventory.locator(`[data-training-inventory="${key}"] strong`)).toHaveText(String(count));
      const row = scopeInventory.locator(`[data-training-inventory="${key}"]`);
      const [labelBox, countBox] = await Promise.all([row.locator('span').boundingBox(), row.locator('bdi').boundingBox()]);
      expect(countBox!.x + countBox!.width).toBeLessThanOrEqual(labelBox!.x + 1);
      expect(Math.abs(countBox!.y - labelBox!.y)).toBeLessThanOrEqual(2);

    }
    await expect(scopeInventory.getByRole('listitem')).toHaveCount(7);
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await scopeInventory.screenshot({ path: testInfo.outputPath('training-inventory-320.png') });

    const sectionLinks = [
      ['شو بيفتح بدون نت؟', 'archive-resource-scope'],
      ['مسودات Markdown', 'drafts'],
      ['قوالب محاضرات الإنتاج', 'production-worksheets'],
      ['مختبرات الإنتاج الإضافية', 'archive-production-supplements'],
      ['مختبرات التشغيل المحلي', 'archive-local-labs'],
      ['تمارين مصادر المخططات', 'archive-diagram-sources'],
      ['البرومبتات الأصلية الأساسية', 'original-core-prompts'],
      ['الدروس', 'lessons'],
      ['أرقام المواضيع', 'archive-number-index'],
    ] as const;
    await expect(sectionNav.getByRole('listitem')).toHaveCount(sectionLinks.length);
    await expect(sectionNav.getByRole('link')).toHaveCount(sectionLinks.length);
    for (const [name, targetId] of sectionLinks) {
      const link = sectionNav.getByRole('link', { name, exact: true });
      await expect(link).toHaveAttribute('href', '#' + targetId);
      const box = (await link.boundingBox())!;
      expect(box.height, name).toBeGreaterThanOrEqual(44);
      expect(box.width, name).toBeGreaterThanOrEqual(44);
      expect(await link.evaluate(element => element.getClientRects().length), name).toBe(1);
      await link.press('Enter');
      await expect(reader).toHaveURL(localIndex + '#' + targetId);
      const target = reader.locator('#' + targetId);
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      if (targetId === 'archive-number-index' && (await target.locator('..').getAttribute('open')) === null) {
        await target.press('Enter');
      }
      const back = target.locator('..').getByRole('link', { name: 'ارجع لاختصارات أقسام الحزمة', exact: true });
      await expect(back).toHaveAttribute('href', '#archive-section-nav');
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(sectionNav).toBeFocused();
      await expect(sectionNav).toBeInViewport();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    const numberSummary = reader.locator('#archive-number-index');
    if ((await numberSummary.locator('..').getAttribute('open')) !== null) await numberSummary.press('Enter');
    const starterJump = reader.getByRole('link', { name: 'ابدأ بمختبر صغير حسب الأداة المتوفرة', exact: true });
    expect((await starterJump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await starterJump.press('Enter');
    await expect(reader).toHaveURL(/index\.html#archive-first-lab$/);
    const starterTitle = reader.locator('#archive-first-lab');
    const starterSection = reader.getByRole('region', { name: 'جرّب مختبرًا صغيرًا قبل مشروعك', exact: true });
    await expect(starterTitle).toBeFocused();
    await expect(starterTitle).toBeInViewport();
    await expect(starterSection.getByRole('listitem')).toHaveCount(5);
    for (const [index, option] of LOCAL_LAB_STARTER_OPTIONS.entries()) {
      const lab = LOCAL_LABS.find(item => item.slug === option.slug)!;
      const card = starterSection.getByRole('listitem').nth(index);
      await expect(card).toContainText(option.question);
      await expect(card).toContainText(lab.runtime);
      await expect(card).toContainText(lab.limit);
      await expect(card).toContainText('قراءة أم تشغيل؟');
      await expect(card).toContainText(option.runNote);
      const shortcut = card.locator('a[href="#archive-lab-' + lab.slug + '"]');
      const setup = card.getByRole('link', { name: /افتح فحص التجهيز للموضوع/ });
      await expect(setup).toHaveAttribute('href', '#archive-lab-runtime-' + lab.family);
      expect((await setup.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await setup.press('Enter');
      const runtime = reader.locator('#archive-lab-runtime-' + lab.family);
      await expect(runtime).toBeFocused();
      await expect(runtime).toBeInViewport();
      if (lab.family === 'python') {
        await reader.keyboard.press('Tab');
        await expect(runtime.locator('..').locator('summary')).toBeFocused();
        await reader.keyboard.press('Enter');
        await expect(runtime.locator('..').locator('[data-python-assert-mode-help]')).toBeVisible();
      }
      await reader.goBack();
      await expect(reader).toHaveURL(localIndex+'#archive-first-lab');
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(shortcut).toHaveAttribute('href', '#archive-lab-' + lab.slug);
      await expect(shortcut).toHaveAccessibleDescription(/حدود التجربة/);
      await shortcut.press('Enter');
      const directoryLink = reader.locator('#archive-lab-' + lab.slug);
      await expect(directoryLink).toBeFocused();
      await expect(directoryLink).toBeInViewport();
      await expect(directoryLink).toHaveAttribute('href', './' + 'course/topics/' + lab.slug + '/lesson.html#' + lab.anchor);
      await directoryLink.press('Enter');
      await expect(reader).toHaveURL(localIndex.replace(/index\.html$/, 'course/topics/' + lab.slug + '/lesson.html#' + lab.anchor));
      await expect(reader.locator('#' + lab.anchor)).toBeFocused();
      await expect(reader.locator('#' + lab.anchor)).toBeInViewport();
      if (lab.slug === 'tailwind-css-responsive') {
        const source = await reader.locator('#' + lab.anchor).locator('..').locator('pre code').textContent();
        expect(source).toContain('flex-direction: row-reverse');
        expect(source).not.toMatch(/<script|https?:\/\//i);
        // This first option is actually runnable with scripts disabled, unlike the demo below.
        const fixturePath = testInfo.outputPath('separate-training-fixture', 'focus_order_lab.html');
        mkdirSync(dirname(fixturePath), { recursive: true });
        writeFileSync(fixturePath, source!, 'utf8');
        const fixtureUrl = pathToFileURL(fixturePath).href;
        const fixture = await archiveContext.newPage();
        await fixture.setViewportSize({ width: 320, height: 800 });
        const networkRequests: string[] = [];
        fixture.on('request', request => { if (/^https?:/i.test(request.url())) networkRequests.push(request.url()); });
        try {
          await fixture.goto(fixtureUrl);
          for (const [mode, firstAtRight] of [['معكوس', false], ['متوافق', true]] as const) {
            const nav = fixture.getByRole('navigation', { name: 'تدريب ترتيب ' + mode });
            const one = nav.getByRole('link', { name: '١ اقرأ الطلب' });
            const two = nav.getByRole('link', { name: '٢ اقرأ القرار' });
            expect((await one.boundingBox())!.x > (await two.boundingBox())!.x).toBe(firstAtRight);
            await one.focus();
            await fixture.keyboard.press('Tab');
            await expect(two).toBeFocused();
            await fixture.keyboard.press('Shift+Tab');
            await expect(one).toBeFocused();
            await one.press('Enter');
            await expect(fixture).toHaveURL(fixtureUrl + '#request');
            await expect(fixture.getByRole('heading', { name: '١. نص الطلب التدريبي' })).toBeFocused();
          }
          expect(await fixture.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
          expect(networkRequests).toEqual([]);
        } finally { await fixture.close(); }
      } else if (lab.slug === 'project-demo-day') {
        // Reading proof: the actual extracted lesson can be read without scripts.
        const source = await reader.locator('#' + lab.anchor).locator('..').locator('pre code').textContent();
        expect(source).toContain('fixture = freshFixture()');
        expect(source).toContain('fixture.records.push(id)');
        // Execution proof: manually copy those exact bytes to a separate training HTML file.
        const fixturePath = testInfo.outputPath('separate-training-fixture', 'demo_rehearsal_lab.html');
        mkdirSync(dirname(fixturePath), { recursive: true });
        writeFileSync(fixturePath, source!, 'utf8');
        const fixtureUrl = pathToFileURL(fixturePath).href;
        const withoutScripts = await archiveContext.newPage();
        try {
          await withoutScripts.goto(fixtureUrl);
          await expect(withoutScripts.locator('#state')).toBeEmpty();
          await withoutScripts.getByRole('button', { name: 'نفّذ طلب التدريب' }).press('Enter');
          await expect(withoutScripts.locator('#state')).toBeEmpty();
          await expect(withoutScripts.getByRole('list', { name: 'سجل المحاولات' }).getByRole('listitem')).toHaveCount(0);
        } finally { await withoutScripts.close(); }

        const fixtureContext = await browser.newContext({ offline: true, javaScriptEnabled: true, viewport: { width: 320, height: 800 } });
        try {
          const fixture = await fixtureContext.newPage();
          const networkRequests: string[] = [];
          fixture.on('request', request => {
            if (/^https?:/i.test(request.url())) networkRequests.push(request.url());
          });
          await fixture.goto(fixtureUrl);
          const state = fixture.locator('#state');
          const status = fixture.getByRole('status');
          const submit = fixture.getByRole('button', { name: 'نفّذ طلب التدريب' });
          const reset = fixture.getByRole('button', { name: 'جهّز محاولة عرض جديدة' });
          await expect(state).toHaveText('Run 1 | available=1 | records=0');
          await submit.press('Enter');
          await expect(status).toHaveText('DEMO-1-1: accepted | one training record');
          await expect(state).toHaveText('Run 1 | available=0 | records=1');
          await submit.press('Enter');
          await expect(status).toHaveText('DEMO-1-2: rejected | no new record');
          await expect(state).toHaveText('Run 1 | available=0 | records=1');
          await reset.press('Enter');
          await expect(state).toHaveText('Run 2 | available=1 | records=0');
          await submit.press('Enter');
          await expect(status).toHaveText('DEMO-2-1: accepted | one training record');
          await expect(state).toHaveText('Run 2 | available=0 | records=1');
          await expect(fixture.getByRole('list', { name: 'سجل المحاولات' }).getByRole('listitem')).toHaveText([
            'Run 1: ready | fresh training fixture',
            'DEMO-1-1: accepted | one training record',
            'DEMO-1-2: rejected | no new record',
            'Run 2: ready | fresh training fixture',
            'DEMO-2-1: accepted | one training record',
          ]);
          expect(networkRequests).toEqual([]);
          expect(await fixture.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        } finally { await fixtureContext.close(); }
      } else {
        // Copy the exact archived code into fresh local training files, never
        // run the printed shell fragment in the course checkout.
        const source = await reader.locator('#' + lab.anchor).locator('..').locator('pre code').textContent();
        expect(source).toBeTruthy();
        const directory = testInfo.outputPath('separate-training-fixture', lab.slug);
        mkdirSync(directory, { recursive: true });
        const env: NodeJS.ProcessEnv = {
          NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, TMPDIR: directory,
          GIT_ALLOW_PROTOCOL: 'file', PYTHONNOUSERSITE: '1',
        };
        if (lab.slug === 'github-docs-collaboration') {
          const file = directory + '/git_local_lab.sh';
          expect(source).toContain('lab=$(mktemp -d)');
          expect(source).toContain('git -C "$lab/work" remote add origin "$lab/remote.git"');
          expect(source).not.toMatch(/https?:\/\/|git push --force|rm -rf/);
          writeFileSync(file, source!, 'utf8');
          const run = spawnSync('bash', [file], { cwd: directory, env, encoding: 'utf8', timeout: 15000 });
          expect(run.status, run.stderr).toBe(0);
          const lines = run.stdout.trim().split('\n');
          const localRefs = lines.filter(line => /^[a-f0-9]{40,64}$/.test(line));
          const remoteRefs = lines.flatMap(line => line.match(/^([a-f0-9]{40,64})\trefs\/heads\/docs\/srs-specification$/)?.[1] ?? []);
          expect(lines).toContain('No matching ref (exit 2)');
          expect(lines).toContain('End of local exercise; no GitHub upload');
          expect(localRefs).toHaveLength(3);
          expect(localRefs[0]).toBe(localRefs[1]);
          expect(localRefs[2]).not.toBe(localRefs[0]);
          expect(remoteRefs).toEqual([localRefs[0], localRefs[0]]);
          expect(lines).toContain('Read origin (fetch): '+localRefs[0]+'\trefs/heads/docs/srs-specification');
          expect(lines).toContain('Verified push destination: '+localRefs[2]+'\trefs/heads/docs/srs-specification');
          expect(lines).toContain('Local tracking ref: '+localRefs[2]);
          expect(lines).toContain('Both remote paths and file contents checked');
          const trainingDir = lines.find(line => line.startsWith('Training folder: '))!.slice('Training folder: '.length);
          expect(trainingDir.startsWith(directory + '/')).toBe(true);
          expect(readFileSync(trainingDir + '/work/docs/SRS.md', 'utf8')).toBe('Decision A\nDecision B\n');
        } else if (lab.slug === 'python-backend-foundation') {
          const file = directory + '/quantity_lab.py';
          expect(source).toContain('type(raw) is not int');
          writeFileSync(file, source!, 'utf8');
          const run = spawnSync('python3', [file], { cwd: directory, env, encoding: 'utf8', timeout: 5000 });
          expect(run.status, run.stderr).toBe(0);
          expect(run.stdout.trim().split('\n')).toEqual([
            'Hint only: Quantity: abc', '2: accept', '"2": reject', 'true: reject',
            '0: reject', '-1: reject', '2.5: reject', 'null: reject',
          ]);
        } else if (lab.slug === 'typescript-types') {
          const file = directory + '/json_list_lab.mjs';
          expect(source).toContain('Number.isSafeInteger(value.availableQuantity)');
          writeFileSync(file, source!, 'utf8');
          const run = spawnSync(process.execPath, [file], { cwd: directory, env, encoding: 'utf8', timeout: 5000 });
          expect(run.status, run.stderr).toBe(0);
          expect(run.stdout.trim().split('\n')).toEqual([
            'Naive Map: 3 input rows, 2 keys, A=4',
            'Malformed invalid-json no list', 'Null contract-error no list', 'Wrong envelope contract-error no list',
            'Empty empty []', 'Zero stock ready [["A",0]]', 'Mixed invalid contract-error no list',
            'Missing field contract-error no list', 'Two valid ready [["A",0],["B",3]]',
            'Duplicate identical contract-error duplicate-id', 'Duplicate conflicting contract-error duplicate-id',
            'Case-sensitive IDs ready [["A",0],["a",1]]',
          ]);
        } else throw new Error('Unreviewed starter fixture: ' + lab.slug);
      }
      await reader.locator('#' + lab.anchor).locator('..').getByRole('link', { name: 'ارجع لنفس المختبر في فهرس الحزمة' }).press('Enter');
      await expect(directoryLink).toBeFocused();
      await reader.goto(localIndex + '#archive-first-lab');
      await expect(starterTitle).toBeInViewport();
    }
    await expect(starterSection).toContainText('مش دليل إن مشروعك نجح');
    await expect(starterSection).toContainText('لم يُنفّذ');
    const firstLog = starterSection.getByRole('link', { name: 'افتح سجل أول تجربة', exact: true });
    await firstLog.press('Enter');
    await expect(reader.locator('#archive-lab-log-title')).toBeFocused();
    await reader.getByRole('link', { name: 'افتح سجل المختبر المرفق: ' + LOCAL_LAB_LOG_FILENAME, exact: true }).press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', labLogPath)).href);
    await expect(reader.locator('body')).toContainText('حالة التنفيذ: لم يُنفّذ');
    await reader.goto(localIndex + '#archive-first-lab');
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await reader.setViewportSize({ width: 360, height: 800 });
    await reader.getByRole('link', { name: 'مختبرات التشغيل المحلي', exact: true }).press('Enter');
    const labDirectory = reader.getByRole('region', { name: 'مختبرات التشغيل المحلي (56)', exact: true });
    await expect(labDirectory.getByRole('heading', { level: 2 })).toBeFocused();
    await expect(labDirectory).toContainText('يتوفر أيضًا 9 ملف HTML تدريبي مستقل');
    const runtimeNav = labDirectory.getByRole('navigation', { name: 'اختَر بيئة المختبر' });
    for (const [index, runtime] of LAB_RUNTIME_GROUPS.entries()) {
      const choice = runtimeNav.getByRole('link').nth(index);
      expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await choice.press('Enter');
      const title = reader.locator('#archive-lab-runtime-' + runtime.id);
      await expect(title).toBeFocused();
      const group = title.locator('..');
      await expect(group.getByRole('listitem')).toHaveCount([30, 3, 4, 6, 4, 9][index]);
      if (runtime.id === 'build') {
        await expect(group).toContainText('لمفاتيح React والتنقل بين صفحات Next.js يكفي أمر dev');
        await expect(group).toContainText('لا تحتاج تثبيت Compose من أجل مختبر React');
      }
      if (runtime.id === 'node') {
        await expect(group).toContainText('تثبيت @dbml/core@13.1.1 في مجلد تدريب مستقل أول مرة');
        await expect(group).toContainText('دون قاعدة بيانات أو خدمة عرض');
      }
      if (runtime.id === 'framework') {
        await expect(group).toContainText('ولا تحتاج تثبيتهما معًا');
        await expect(group).toContainText('بيئة Python افتراضية مستقلة');
      }
      const commands = group.getByLabel('أوامر التحقق من ' + runtime.label);
      if (runtime.commands.length) {
        await expect(commands).toBeHidden();
        await group.locator('summary').press('Enter');
        await expect(commands).toBeVisible();
        expect(await commands.textContent()).toBe(runtime.commands.join('\n'));
      } else {
        await expect(commands).toHaveCount(0);
        await expect(group.locator('summary')).toHaveCount(0);
        await expect(group).toContainText('لا تحتاج Terminal أو Node.js');
        await expect(group).toContainText('يعمل بـ HTML/CSS دون JavaScript');
        await expect(group).toContainText('وكذلك مختبر الرموز الدلالية');
        await expect(group).toContainText('البطاقات التي تذكر JavaScript تحتاج تفعيلها');
        await reader.keyboard.press('Tab');
        await expect(group.locator('li a').first()).toBeFocused();
      }
      await group.getByRole('link', { name: 'ارجع لاختيار البيئة' }).press('Enter');
      await expect(labDirectory.getByRole('heading', { level: 2 })).toBeFocused();
    }
    const labProblemToggle = labDirectory.getByText('عندك مشكلة محددة؟ اختَر سؤالًا من (46)', { exact: true });
    const problemNav = labDirectory.getByRole('navigation', { name: 'اختَر المختبر من المشكلة', includeHidden: true });
    await expect(problemNav).toBeHidden();
    await labProblemToggle.press('Enter');
    await expect(labProblemToggle).toBeFocused();
    await expect(problemNav.getByRole('link')).toHaveCount(46);
    for (const [index, group] of LOCAL_LAB_QUESTION_GROUPS.entries()) {
      const count = [14, 19, 7, 6][index];
      const region = problemNav.getByRole('region', { name: group.label + ' (' + count + ')' });
      await expect(region.getByRole('link')).toHaveCount(count);
      const expected = LOCAL_LAB_STARTING_QUESTIONS.filter(item => item.group === group.id).map(item => '#archive-lab-' + item.slug);
      expect(await region.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(expected);
    }
    for (const { slug, question } of LOCAL_LAB_STARTING_QUESTIONS) {
      const shortcut = problemNav.getByRole('link', { name: question, exact: true });
      const hash = 'archive-lab-' + slug;
      await expect(shortcut).toHaveAttribute('href', '#' + hash);
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.press('Enter');
      await expect(reader).toHaveURL(new RegExp('index\\.html#' + hash + '$'));
      const card = labDirectory.locator('#' + hash);
      await expect(card).toBeFocused();
      const lab = LOCAL_LABS.find(lab => lab.slug === slug)!;
      await expect(card).toHaveAttribute('href', `./course/topics/${slug}/lesson.html#${lab.anchor}`);
    }
    await labProblemToggle.press('Enter');
    await expect(problemNav).toBeHidden();
    await labDirectory.getByRole('link', { name: 'ارجع لاختيار البيئة' }).first().press('Enter');
    await expect(reader).toHaveURL(/index\.html#archive-local-labs$/);
    const numberToggle = labDirectory.getByText('بتعرف رقم الموضوع؟ اختَر من (56) مختبر', { exact: true });
    const numberNav = labDirectory.getByRole('navigation', { name: 'اختَر المختبر حسب رقم الموضوع', includeHidden: true });
    await expect(numberNav).toBeHidden();
    expect((await numberToggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await numberToggle.press('Enter');
    await expect(numberToggle).toBeFocused();
    await expect(numberNav.getByRole('link')).toHaveCount(56);
    expect(await numberNav.locator('a bdi').allTextContents()).toEqual(['01','02','03','04','05','06','08','09','11','12','13','14','15','16','17','18','19','20','21','22','23','24','25','26','27','28','29','30','31','32','33','34','35','36','37','38','39','40','41','42','43','44','45','46','47','48','49','50','51','52','53','54','55','56','57','58']);
    for (const [index, [slug, anchor]] of localLabs.entries()) {
      const shortcut = numberNav.getByRole('link').nth(index);
      const hash = 'archive-lab-' + slug;
      await expect(shortcut).toHaveAttribute('href', '#' + hash);
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.press('Enter');
      await expect(reader).toHaveURL(new RegExp('index\\.html#' + hash + '$'));
      const card = labDirectory.locator('#' + hash);
      await expect(card).toBeFocused();
      await expect(card).toBeInViewport();
      await expect(card).toHaveAttribute('href', './course/topics/' + slug + '/lesson.html#' + anchor);
    }
    await numberToggle.press('Enter');
    await expect(numberNav).toBeHidden();
    await labDirectory.getByRole('link', { name: 'ارجع لاختيار البيئة' }).first().press('Enter');
    await expect(reader).toHaveURL(/index\.html#archive-local-labs$/);
    const labLog = labDirectory.getByRole('complementary', { name: 'سجّل دليل مختبر واحد' });
    await expect(labLog.getByRole('link', { name: `افتح سجل المختبر المرفق: ${LOCAL_LAB_LOG_FILENAME}` })).toHaveAttribute('href', './' + labLogPath);
    await expect(labLog.locator('pre')).toBeHidden();
    await labLog.locator('summary').press('Enter');
    await expect(labLog.locator('pre')).toBeVisible();
    expect(await labLog.locator('pre').textContent()).toBe(readFileSync(testInfo.outputPath('opened-materials', labLogPath), 'utf8'));
    expect(await labLog.locator('pre').textContent()).toBe(LOCAL_LAB_LOG);
    const student = labDirectory.getByRole('link', { name: 'افتح ورقة الطالب (بدون الإجابات)' });
    await expect(student).toHaveAttribute('href', './' + studentPath);
    expect((await student.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await student.press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', studentPath)).href);
    await expect(reader.locator('body')).toContainText('ادّعائي المدعوم: [ ]');
    await expect(reader.locator('body')).not.toContainText('## مفتاح المدرب');
    for (const round of LAB_EVIDENCE_ROUNDS) {
      await expect(reader.locator('body')).toContainText(round.question);
      await expect(reader.locator('body')).not.toContainText(round.observation);
    }
    await reader.goBack();
    await expect(reader).toHaveURL(/index\.html#archive-local-labs$/);
    const host = labDirectory.getByRole('link', { name: 'افتح بطاقة المدرب (تشمل مفتاح الإجابة)' });
    await expect(host).toHaveAttribute('href', './' + hostPath);
    await host.press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', hostPath)).href);
    await expect(reader.locator('body')).toContainText('مفتاح المدرب (بعد الإجابات)');
    await reader.goBack();
    await expect(reader).toHaveURL(/index\.html#archive-local-labs$/);
    for (const [name, path, included, excluded] of [
      ['افتح ورقة الطالب لمراجعة المهمة (بدون الإجابات)', taskStudentPath, 'قراري وسببه: [ ]', AGENT_TASK_REVIEW_DECISION],
      ['افتح قالب مراجعة مهمة مشروعك الفعلي', taskProjectPath, 'نسخة الفحص والبيئة والمدخلات التدريبية أو المأذونة: [ ]', AGENT_TASK_REVIEW_SCENARIO],
    ] as const) {
      const link = labDirectory.getByRole('link', { name, exact: true });
      await expect(link).toHaveAttribute('href', './' + path);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', path)).href);
      await expect(reader.locator('body')).toContainText(included);
      await expect(reader.locator('body')).not.toContainText(excluded);
      await reader.goBack();
      await expect(reader).toHaveURL(/index\.html#archive-local-labs$/);
    }
    const taskReview = labDirectory.getByRole('link', { name: 'افتح ورقة مراجعة المهمة (تشمل الإجابة)' });
    await expect(taskReview).toHaveAttribute('href', './' + taskReviewPath);
    await taskReview.press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', taskReviewPath)).href);
    await expect(reader.locator('body')).toContainText('علّق الاعتماد والدفع');
    await reader.goBack();
    await expect(reader).toHaveURL(/index\.html#archive-local-labs$/);
    for (const [slug, anchor, snippet] of localLabs) {
      const link = labDirectory.locator(`#archive-lab-${slug}`);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(reader).toHaveURL(new RegExp(`/course/topics/${slug}/lesson\\.html#${anchor}$`));
      const heading = reader.locator(`#${anchor}`);
      await expect(heading).toBeFocused();
      const lab = heading.locator('..');
      const code = lab.locator('pre code');
      await expect(code.first()).toContainText(snippet);
      if (slug === 'nextjs-app-router') {
        await expect(code).toHaveCount(4);
        await expect(code.nth(2)).toContainText('<Link href="/layout-lab/two"');
        await expect(code.nth(3)).toContainText('<a href="/layout-lab/one"');
      }
      if (slug === 'react-components-state') {
        await expect(code).toHaveCount(2);
        await expect(code.nth(1)).toContainText('export default function Page()');
        await expect(code.nth(1)).toContainText('key={byId ? item.id : index}');
      }
      if (slug === 'vercel-frontend-deployment') {
        await expect(code).toHaveCount(2);
        await expect(code.nth(1)).toContainText('NEXT_PUBLIC_LAB_TARGET=preview-v1 npm run build');
      }
      const metadata = LOCAL_LABS.find(item => item.slug === slug)!;
      const jump = reader.getByRole('navigation', { name: 'اختصار المختبر' }).getByRole('link', { name: 'انتقل لمختبر التشغيل المحلي', exact: true });
      await expect(jump).toHaveAttribute('href', '#' + anchor);
      await expect(jump).toHaveAccessibleDescription(/لا يشغّل شيئًا ولا يحفظ موضع القراءة/);
      await expect(jump).toHaveAccessibleDescription(new RegExp(metadata.runtime.replaceAll('+', '\\+').replaceAll('(', '\\(').replaceAll(')', '\\)')));
      const backToHeader = lab.getByRole('link', { name: 'ارجع لاختصار المختبر أعلى الدرس', exact: true });
      expect((await backToHeader.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await backToHeader.press('Enter');
      await expect(reader).toHaveURL(/lesson\.html#archive-local-lab-jump$/);
      await expect(jump).toBeFocused();
      await expect(jump).toBeInViewport();
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(reader).toHaveURL(new RegExp('/lesson\\.html#' + anchor + '$'));
      await expect(heading).toBeFocused();
      const project = lab.getByRole('complementary', { name: 'خطوتك في مشروعك بعد التدريب' });
      await expect(project).toContainText(metadata.projectNext);
      await expect(project).toContainText(metadata.projectOutput);
      const summaryLink = project.getByRole('link', { name: 'اقرأ مخرجات وخطوات الدرس من الملخص المرفق' });
      await expect(summaryLink).toHaveAttribute('href', './learning-summary.md');
      const reviewGroup = lab.getByRole('complementary', { name: 'مراجعة مهمة وكيل من مشروعك' });
      if (['ai-coding-agent', 'agent-skills', 'mcp-protocol'].includes(slug)) {
        const reviewTemplate = reviewGroup.getByRole('link', { name: 'افتح قالب مراجعة مهمة مشروعك الفعلي', exact: true });
        const integrated = reviewGroup.getByRole('link', { name: 'افتح أوراق الحالة المتكاملة من فهرس الحزمة', exact: true });
        await expect(reviewTemplate).toHaveAttribute('href', '../../../' + taskProjectPath);
        await expect(integrated).toHaveAttribute('href', '../../../index.html#archive-agent-task-review');
        expect((await reviewTemplate.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect((await integrated.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        if (slug === 'ai-coding-agent') {
          await reviewTemplate.press('Enter');
          await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', taskProjectPath)).href);
          await expect(reader.locator('body')).toContainText('معرّف المهمة والمرجع المأذون: [ ]');
          await expect(reader.locator('body')).not.toContainText(AGENT_TASK_REVIEW_SCENARIO);
          await reader.goBack();
          await expect(reader).toHaveURL(new RegExp('/lesson\\.html#' + anchor + '$'));
          await integrated.press('Enter');
          await expect(reader).toHaveURL(/index\.html#archive-agent-task-review$/);
          await expect(reader.locator('#archive-agent-task-review')).toBeFocused();
          await reader.goBack();
          await expect(reader).toHaveURL(new RegExp('/lesson\\.html#' + anchor + '$'));
        }
      } else {
        await expect(reviewGroup).toHaveCount(0);
      }
      if (slug === localLabs[0][0]) {
        await summaryLink.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', `course/topics/${slug}/learning-summary.md`)).href);
        await expect(reader.locator('body')).toContainText(metadata.projectOutput);
        await reader.goBack();
        await expect(reader).toHaveURL(new RegExp(`/course/topics/${slug}/lesson\\.html#${anchor}$`));
      }
      const worksheet = lab.getByRole('link', { name: 'افتح سجل المختبر الفارغ المرفق' });
      await expect(worksheet).toHaveAttribute('href', '../../../' + labLogPath);
      expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (slug === localLabs[0][0]) {
        await worksheet.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', labLogPath)).href);
        await expect(reader.locator('body')).toContainText('حالة التنفيذ: لم يُنفّذ');
        await reader.goBack();
        await expect(reader).toHaveURL(new RegExp(`/course/topics/${slug}/lesson\\.html#${anchor}$`));
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المختبر في فهرس الحزمة' }).press('Enter');
      await expect(reader).toHaveURL(new RegExp(`index\\.html#archive-lab-${slug}$`));
      await expect(link).toBeFocused();
    }
    await reader.getByRole('link', { name: 'قوالب محاضرات الإنتاج', exact: true }).press('Enter');
    const production = reader.getByRole('region', { name: 'قوالب محاضرات الإنتاج', exact: true });
    await expect(production.locator('summary')).toHaveCount(7);
    const chooser = production.getByRole('complementary', { name: 'أي قالب فحص أستخدم؟' });
    await expect(chooser).toContainText('اربط بطاقة الحالة بدل ما تنسخ النتيجة');
    const productionDraft = production.locator('details').filter({ has: reader.locator('summary').filter({ hasText: 'qa-evidence.md' }) });
    const worksheetToggle = productionDraft.locator('summary');
    const preview = productionDraft.locator('pre');
    await expect(preview).toBeHidden();
    await chooser.getByRole('link', { name: 'قالب المحاضرة ١٥', exact: true }).press('Enter');
    await expect(reader).toHaveURL(/file:.*index\.html#production-worksheet-15$/);
    await expect(worksheetToggle).toBeInViewport();
    await expect(worksheetToggle).toBeFocused();
    await reader.keyboard.press('Enter');
    await expect(worksheetToggle).toBeFocused();
    await expect(preview).toBeVisible();
    await expect(productionDraft).toContainText(productionPath);
    expect(await preview.textContent()).toBe(readFileSync(testInfo.outputPath('opened-materials', productionPath), 'utf8'));
    await chooser.getByRole('link', { name: 'مسودة نتائج الاختبارات للمشروع', exact: true }).press('Enter');
    await expect(reader).toHaveURL(/file:.*\/resources\/project-drafts\/read\.html#starter-test-results$/);
    const report = reader.getByRole('region', { name: 'نتائج الاختبارات', exact: true });
    await expect(report.getByRole('heading')).toBeFocused();
    await expect(report.getByRole('heading')).toBeInViewport();
    await expect(report.locator('pre')).toContainText('معرّف المحاولة');
    expect(await report.locator('pre').textContent()).toBe(readFileSync(testInfo.outputPath('opened-materials', qaPath), 'utf8'));
    await expect.poll(() => reader.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await reader.goBack();
    await expect(reader.getByRole('heading', { name: 'فهرس مواد المسار' })).toBeVisible();
    await reader.getByRole('link', { name: 'مسودات Markdown', exact: true }).press('Enter');
    await expect(reader).toHaveURL(/file:.*#drafts$/);
    // The release worksheet can also mention test results in its body.
    // Identify the actual authored draft by its own labelled text block, not prose in other files.
    const draft = reader.locator('details').filter({ has: reader.locator('pre[aria-label="نص مسودة نتائج الاختبارات"]') });
    await expect(draft.locator('pre')).toBeHidden();
    await draft.locator('summary').press('Enter');
    await expect(draft.locator('summary')).toBeFocused();
    await expect(draft.locator('pre')).toBeVisible();
    expect(await draft.locator('pre').textContent()).toBe(qaDraft);
    await expect(draft).toContainText(qaPath);
    await expect.poll(() => reader.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    const stages = reader.getByRole('navigation', { name: 'اقفز إلى مجموعة دروس' });
    await expect(stages.getByRole('link')).toHaveCount(19);
    await stages.getByRole('link', { name: /دليل التشغيل وتسليم المشروع/ }).press('Enter');
    await expect(reader).toHaveURL(/file:.*#group-19$/);
    await expect(reader.locator('#group-19')).toBeFocused();
    await reader.getByRole('region', { name: /دليل التشغيل وتسليم المشروع/ }).getByRole('link', { name: /ارجع لفهرس المجموعات/ }).press('Enter');
    await expect(reader.locator('#lessons')).toBeFocused();
    await stages.getByRole('link', { name: /الفكرة ونطاق النسخة الأولى/ }).press('Enter');
    await expect(reader).toHaveURL(/file:.*#group-01$/);
    await reader.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true }).press('Enter');
    await expect(reader).toHaveURL(/file:.*project-idea-mvp\/lesson\.html$/);
    await expect(reader.getByRole('heading', { level: 1, name: 'اختيار فكرة المشروع وتحديد MVP' })).toBeVisible();
    const returnToGroup = reader.getByRole('link', { name: /ارجع لمجموعة الدرس في الفهرس.*الفكرة ونطاق النسخة الأولى/ });
    await expect(returnToGroup).toHaveAttribute('href', '../../../index.html#group-01');
    await returnToGroup.press('Enter');
    await expect(reader).toHaveURL(/file:.*index\.html#group-01$/);
    await expect(reader.locator('#group-01')).toBeInViewport();
    await expect(reader.locator('#group-01')).toBeFocused();
    await reader.keyboard.press('Tab');
    const firstLesson = reader.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true });
    await expect(firstLesson).toBeFocused();
    await reader.keyboard.press('Enter');
    await expect(reader).toHaveURL(/file:.*project-idea-mvp\/lesson\.html$/);
    const navigation = reader.getByRole('navigation', { name: 'التنقل بين الدروس المرفقة' });
    await expect(navigation.getByRole('link')).toHaveCount(1);
    await navigation.getByRole('link', { name: /الدرس التالي/ }).press('Enter');
    await expect(reader).toHaveURL(/file:.*discovery-grill-me\/lesson\.html$/);
    await navigation.getByRole('link', { name: /الدرس السابق/ }).press('Enter');
    await expect(reader).toHaveURL(/file:.*project-idea-mvp\/lesson\.html$/);

    await reader.goto(pathToFileURL(testInfo.outputPath('opened-materials', 'course/topics/full-stack-journey-testing/lesson.html')).href);
    const exercise = reader.getByRole('region', { name: 'مثال: العملية انرفضت، هل الاختبار فشل؟' });
    await exercise.getByRole('link', { name: /افتح مسودة نتائج الاختبارات/ }).press('Enter');
    await expect(reader).toHaveURL(/file:.*\/resources\/project-drafts\/read\.html#starter-test-results$/);
    const qaSection = reader.getByRole('region', { name: 'نتائج الاختبارات', exact: true });
    await expect(qaSection.getByRole('heading')).toBeInViewport();
    expect(await qaSection.locator('pre').textContent()).toBe(qaDraft);
    await reader.setViewportSize({ width: 320, height: 800 });
    const draftIndex = reader.getByRole('navigation', { name: 'فهرس مسودات المشروع' });
    await qaSection.getByRole('link', { name: /ارجع لفهرس المسودات/ }).press('Enter');
    await expect(draftIndex.getByRole('heading')).toBeFocused();
    await expect(draftIndex.getByRole('link')).toHaveCount(6);
    await reader.keyboard.press('Tab');
    await expect(draftIndex.getByRole('link', { name: 'سياق المشروع', exact: true })).toBeFocused();
    const handoffLink = draftIndex.getByRole('link', { name: 'تسليم المشروع', exact: true });
    expect((await handoffLink.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await handoffLink.press('Enter');
    const handoff = reader.getByRole('region', { name: 'تسليم المشروع', exact: true });
    await expect(handoff.getByRole('heading')).toBeFocused();
    await expect(handoff.getByRole('heading')).toBeInViewport();
    await expect(handoff.locator('pre')).toContainText('النسخة');
    await handoff.getByRole('link', { name: /ارجع لفهرس المسودات/ }).press('Enter');
    await expect(draftIndex.getByRole('heading')).toBeFocused();
    await draftIndex.getByRole('link', { name: 'نتائج الاختبارات', exact: true }).press('Enter');
    await expect(qaSection.getByRole('heading')).toBeFocused();
    await expect.poll(() => reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    // The separate reader gives each of the six actual files its suggested
    // project path and a distinct full-sized related lesson link.
    const names = new Set<string>();
    const draftReaderUrl = pathToFileURL(testInfo.outputPath('opened-materials', 'resources/project-drafts/read.html')).href;
    for (const draft of AUTHORED_PROJECT_DRAFTS) {
      await reader.goto(draftReaderUrl + '#draft-picker-title');
      const pick = draftIndex.getByRole('link', { name: draft.title, exact: true });
      await pick.press('Enter');
      const section = reader.getByRole('region', { name: draft.title, exact: true });
      await expect(section.getByRole('heading')).toBeFocused();
      await expect(section).toContainText('المسار المقترح لنسختك داخل مشروعك:');
      await expect(section.locator('p code').last()).toHaveText(draft.path);
      const filename = draft.path.split('/').at(-1)!;
      const fileLink = section.getByRole('link', { name: 'افتح الملف المرفق: ' + filename, exact: true });
      await expect(fileLink).toHaveAttribute('href', './' + filename);
      expect((await fileLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await section.locator('pre').textContent()).toBe(publicFiles.get('resources/project-drafts/' + filename));
      const related = section.getByRole('link', { name: /^الدرس المرتبط: / });
      await expect(related).toHaveAttribute('href', '../../course/topics/' + draft.topic + '/lesson.html');
      const relatedBox = (await related.boundingBox())!;
      expect(relatedBox.height).toBeGreaterThanOrEqual(44);
      expect(relatedBox.width).toBeGreaterThanOrEqual(44);
      names.add((await related.textContent())!.trim());
      await related.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(testInfo.outputPath('opened-materials', 'course/topics/' + draft.topic + '/lesson.html')).href);
      await reader.goBack();
      await expect(reader).toHaveURL(draftReaderUrl + '#' + draft.id);
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    expect(names.size).toBe(AUTHORED_PROJECT_DRAFTS.length);
    const toArchive = reader.getByRole('link', { name: 'ارجع لقسم المسودات في فهرس الحزمة', exact: true });
    await expect(toArchive).toHaveAttribute('href', '../../index.html#drafts');
    await toArchive.press('Enter');
    await expect(reader).toHaveURL(localIndex + '#drafts');
    await expect(reader.locator('#drafts')).toBeFocused();
    await reader.getByRole('link', { name: 'افتح قارئ مسودات المشروع المرفق', exact: true }).press('Enter');
    await expect(reader).toHaveURL(draftReaderUrl + '#draft-picker-title');
    await expect(draftIndex.getByRole('heading')).toBeFocused();
    expect(personalFiles.get('resources/project-drafts/read.html')).not.toContain('../../index.html#drafts');
    await draftIndex.getByRole('link', { name: 'نتائج الاختبارات', exact: true }).press('Enter');
    await qaSection.getByRole('link', { name: /^الدرس المرتبط: / }).press('Enter');
    await expect(reader).toHaveURL(/file:.*full-stack-journey-testing\/lesson\.html$/);
    await reader.getByRole('link', { name: 'مثال فقدان الرد بعد طلب الإعارة' }).press('Enter');
    await expect(reader).toHaveURL(/file:.*frontend-backend-integration\/lesson\.html$/);
    await expect(reader.getByRole('region', { name: 'انقطع الاتصال بعد الإرسال: هل سجّل الخادم الطلب؟' })).toBeVisible();
    await archiveContext.close();
  });

  test('course materials remain downloadable when learner storage is unreadable', async ({ page }) => {
    await page.addInitScript(() => {
      const original = Storage.prototype.getItem;
      Storage.prototype.getItem = function (key: string) {
        if (key === 'engineering_guide_bookmarks' || key === 'ai-agents-prompt-customizations-v1') {
          throw new DOMException('Storage denied', 'SecurityError');
        }
        return original.call(this, key);
      };
    });
    await page.goto('/dashboard');
    await expect(page.getByText('قد لا تعرض هذه اللوحة كل السجلات المحلية.')).toBeVisible();
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
    ]);
    const files = inspectWithPythonZipfile(await download.path());
    expect(JSON.parse(files.get('manifest.json')!).scope).toBe('course-materials-only');
    expect(files.has('learner-data/records.json')).toBe(false);
    expect(files.has('prompts/customizations.json')).toBe(false);
    await expect(page.getByRole('status').first()).toContainText('طلبت تنزيل مواد المسار فقط');
  });

  test('seeded learner records survive reload and remain isolated to their browser profile', async ({ page }) => {
    const submittedAt = '2026-10-20T10:00:00.000Z';
    await page.addInitScript(({ submittedAt }) => {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp']));
      localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp']));
      localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify({
        schemaVersion: 1,
        byTopic: {
          'project-idea-mvp': [{
            attemptId: 'e2e-attempt-1', topicSlug: 'project-idea-mvp', quizId: 'scope-check', quizVersion: 2,
            policyId: 'scoring-proposal', policyVersion: 1,
            answers: [{ questionId: 'scope-question', questionVersion: 2, selectedOptionId: 'mvp', correctness: 'correct' }],
            correctCount: 1, incorrectCount: 0, unansweredCount: 0, score: 1, maxScore: 1,
            submittedAt, selfCheck: true, previewOnly: true,
          }],
        },
      }));
      localStorage.setItem('ai-agents-practical-assessments-v1', JSON.stringify({
        schemaVersion: 1,
        byTopic: {
          'project-idea-mvp': {
            topicSlug: 'project-idea-mvp', assessmentId: 'scope-rubric', assessmentVersion: 1,
            scaleId: 'descriptive-three-level', scaleVersion: 1,
            criteria: [{ criterionId: 'problem-statement', criterionVersion: 1 }],
            ratings: [{ criterionId: 'problem-statement', criterionVersion: 1, scaleId: 'descriptive-three-level', scaleVersion: 1, ratingId: 'in-progress', ratedAt: submittedAt }],
            history: [{
              criterionId: 'problem-statement-v0', criterionVersion: 0,
              scaleId: 'archived-scale-v0', scaleVersion: 0, ratingId: 'legacy-ready',
              assessmentId: 'scope-rubric-v0', assessmentVersion: 0, ratedAt: submittedAt,
            }], updatedAt: submittedAt, selfAssessment: true, previewOnly: true,
          },
        },
      }));
      localStorage.setItem('ai-agents-prompt-customizations-v1', JSON.stringify({
        schemaVersion: 1,
        records: {
          'prompt-01-grill-me-product-discovery': {
            promptSlug: 'prompt-01-grill-me-product-discovery',
            text: 'CUSTOM EXPORT TEXT — preserve this learner copy exactly.',
            sourceRevision: 'fnv1a-obsolete',
            updatedAt: submittedAt,
          },
        },
      }));
    }, { submittedAt });

    await page.goto('/dashboard');
    const seededQuizRecord = await page.evaluate(() => localStorage.getItem('ai-agents-quiz-attempts-v1'));
    expect(seededQuizRecord).toContain('e2e-attempt-1');
    const quizCard = page.getByTestId('quiz-attempt-row');
    await expect(quizCard).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(quizCard).toContainText('نسخة الاختبار 2');
    await expect(quizCard).toContainText('1 / 1');
    await expect(quizCard).toContainText('نتيجة معاينة');
    const assessmentCard = page.getByTestId('practical-assessment-row');
    await expect(assessmentCard).toContainText('نسخة التقييم 1');
    await expect(assessmentCard).toContainText('نسخة سلم التقدير 1');
    await expect(assessmentCard.locator('[data-rubric-match-summary]')).toContainText('مطابقة للمعايير والسلم المعروضَين: 0 · غير مطابقة: 1');
    const unmatched = assessmentCard.locator('[data-rating-match="nonmatching"]');
    await expect(unmatched).toContainText('معيار محفوظ لإصدار سابق أو مختلف');
    await expect(unmatched).toContainText('معرّف الحكم: in-progress');
    await expect(unmatched).toContainText('النص الأصلي غير محفوظ هنا');
    await expect(assessmentCard).toContainText('تقييم ذاتي محفوظ كمعاينة وفق سلم التقييم المعتمد');
    const assessmentSection = page.getByTestId('section-assessments');
    await expect(assessmentSection).toContainText('وفق سلم التقييم المعتمد');
    await expect(assessmentSection).toContainText('التقييم الذاتي هو تقدير المتعلم الخاص وليس تقييمًا مستقلاً');
    await expect(assessmentSection).not.toContainText('مرشح');
    await expect(assessmentSection).not.toContainText('مقترح');
    await assessmentCard.getByText(/أحكام محفوظة لإصدارات أقدم/).click();
    await expect(assessmentCard.locator('details')).toContainText('scope-rubric-v0');
    await expect(assessmentCard.locator('details')).toContainText('archived-scale-v0');
    await expect(quizCard.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true })).toBeVisible();
    await expect(quizCard.getByRole('link', { name: /افتح الإصدار الحالي من الفحص/ })).toHaveAttribute('href', '/learn/project-idea-mvp#reader-quiz');
    await expect(assessmentCard.getByRole('link', { name: /افتح التقييم الذاتي الحالي/ })).toHaveAttribute('href', '/learn/project-idea-mvp#reader-rubric');
    await expect(page.getByText('previewOnly', { exact: false })).toHaveCount(0);
    await expect(page.getByText('e2e-attempt-1', { exact: false })).toHaveCount(0);
    await expect(quizCard).toContainText('scope-check');
    await expect(unmatched.locator('bdi[dir="ltr"]')).toHaveText(['problem-statement', 'in-progress', 'descriptive-three-level']);
    await page.reload();
    await expect(page.getByTestId('quiz-attempt-row')).toContainText('نسخة الاختبار 2');
    await expect(page.getByTestId('practical-assessment-row')).toContainText('نسخة التقييم 1');
    const files = await downloadDashboardArchive(page, process.env.EXPERIENCE_REVIEW_ARCHIVE_PATH);
    const exportedRecords = JSON.parse(files.get('learner-data/records.json')!);
    expect(exportedRecords.quizAttempts[0].attemptId).toBe('e2e-attempt-1');
    expect(exportedRecords.practicalAssessments[0].assessmentId).toBe('scope-rubric');
    expect(files.get('prompts/customized/prompt-01-grill-me-product-discovery.txt')).toContain('CUSTOM EXPORT TEXT — preserve this learner copy exactly.');
    expect(files.get('prompts/original/prompt-01-grill-me-product-discovery.txt')).toContain('Act as a Senior Product Manager');
    const exportedAvailability = JSON.parse(files.get('resources/availability-manifest.json')!);
    expect(exportedAvailability.learnerProjectFilesNotAccessible).toBe(true);

    const isolatedPage = await page.context().browser()!.newPage();
    await isolatedPage.goto(new URL('/dashboard', page.url()).toString());
    await expect(isolatedPage.getByRole('heading', { level: 2, name: 'لا توجد أنشطة مسجلة بعد' })).toBeVisible();
    await expect(isolatedPage.getByTestId('quiz-attempt-row')).toHaveCount(0);
    await isolatedPage.close();
  });

  test('dashboard and reader distinguish older, newer and same-number mismatched attempts', async ({ page }) => {
    type FixtureAnswer = { questionId: string; questionVersion: number; selectedOptionId: string | null; correctness: 'correct' | 'incorrect' | 'unanswered' };
    const currentAnswers = [
      { questionId: 'idea-mvp-q-evidence', questionVersion: 1, selectedOptionId: 'answer-a', correctness: 'correct' as const },
      { questionId: 'idea-mvp-q-journey', questionVersion: 1, selectedOptionId: 'answer-b', correctness: 'incorrect' as const },
    ] satisfies FixtureAnswer[];
    const makeAttempt = (attemptId: string, overrides: Record<string, unknown> = {}) => {
      const answers = (overrides.answers as FixtureAnswer[] | undefined) ?? currentAnswers;
      const correctCount = answers.filter((answer) => answer.correctness === 'correct').length;
      const incorrectCount = answers.filter((answer) => answer.correctness === 'incorrect').length;
      const unansweredCount = answers.filter((answer) => answer.correctness === 'unanswered').length;
      return {
        attemptId,
        topicSlug: 'project-idea-mvp',
        quizId: 'project-idea-mvp-objective-quiz',
        quizVersion: 1,
        policyId: 'project-idea-mvp-quiz-scoring-policy',
        policyVersion: 1,
        answers,
        correctCount,
        incorrectCount,
        unansweredCount,
        score: correctCount,
        maxScore: answers.length,
        submittedAt: '2026-10-20T10:00:00.000Z',
        selfCheck: true,
        previewOnly: true,
        ...overrides,
      };
    };
    const current = makeAttempt('current-attempt');
    const older = makeAttempt('lower-quiz-version', { quizVersion: 0 });
    const newer = makeAttempt('higher-quiz-version', { quizVersion: 2 });
    const policyIdChanged = makeAttempt('policy-id-changed', { policyId: 'retired-policy' });
    const policyVersionChanged = makeAttempt('policy-version-changed', { policyVersion: 0 });
    const questionIdChanged = makeAttempt('question-id-changed', {
      answers: [{ ...currentAnswers[0], questionId: 'retired-question' }, currentAnswers[1]],
    });
    const questionVersionChanged = makeAttempt('question-version-changed', {
      answers: [currentAnswers[0], { ...currentAnswers[1], questionVersion: 0 }],
    });
    const questionCountChanged = makeAttempt('question-count-changed', { answers: [currentAnswers[0]] });
    await page.addInitScript(({ attempts }) => {
      localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify({
        schemaVersion: 1,
        byTopic: { 'project-idea-mvp': attempts },
      }));
    }, { attempts: [current, older, newer, policyIdChanged, policyVersionChanged, questionIdChanged, questionVersionChanged, questionCountChanged] });

    await page.goto('/dashboard');
    const quizRows = page.getByTestId('quiz-attempt-row');
    await expect(quizRows).toHaveCount(8);
    await expect(quizRows.filter({ hasText: 'فحص ذاتي للمفاهيم' })).toHaveCount(1);
    const mismatch = 'رقم النسخة نفسه لكن الأسئلة أو سياسة التصحيح مختلفة';
    await expect(quizRows.filter({ hasText: mismatch })).toHaveCount(5);
    await expect(quizRows.filter({ hasText: 'نسخة أقدم من المعروضة' })).toHaveCount(1);
    const newerRow = quizRows.filter({ hasText: 'نسخة أحدث من المعروضة' });
    await expect(newerRow).toContainText('نسخة الاختبار 2');
    await expect(newerRow).not.toContainText('نسخة أقدم');
    const key = 'ai-agents-quiz-attempts-v1';
    const savedBytes = await page.evaluate(key => localStorage.getItem(key), key);
    const openCurrent = newerRow.getByRole('link', { name: /افتح الإصدار الحالي من الفحص/ });
    await openCurrent.press('Enter');
    await expect(page).toHaveURL('/learn/project-idea-mvp#reader-quiz');
    const section = page.locator('section[aria-labelledby="reader-quiz"]');
    await section.getByText('عرض سجل المحاولات (8)', { exact: true }).press('Enter');
    await expect(section.getByText(/نسخة أحدث من المعروضة/)).toBeVisible();
    await expect(section.getByText(new RegExp(mismatch))).toHaveCount(5);
    expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(savedBytes);
  });

  test('malformed browser data is marked unconfirmed in the dashboard and exported manifest', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('engineering_guide_recently_viewed', '{ broken history');
      localStorage.setItem('ai-agents-quiz-attempts-v1', '{ broken attempts');
      localStorage.setItem('application-checklists-v1', '{ broken checklists');
      localStorage.setItem('ai-agents-prompt-customizations-v1', '{ broken customizations');
    });
    await page.goto('/dashboard');
    await expect(page.getByText('قد لا تعرض هذه اللوحة كل السجلات المحلية.')).toBeVisible();
    const quizzes = page.getByTestId('section-quizzes');
    await expect(quizzes).toContainText('تعذرت قراءة نتائج الاختبارات');
    await expect(quizzes).not.toContainText('لم تُقرأ السجلات بعد');
    await expect(quizzes).not.toContainText('لا توجد محاولات اختبار مسجلة');
    const files = await downloadDashboardArchive(page);
    const manifest = JSON.parse(files.get('manifest.json')!);
    expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
    expect(manifest.recordStorageStatus.recentlyViewed).toBe('invalid');
    expect(manifest.recordStorageStatus.learningRecords).toBe('invalid');
    expect(manifest.recordStorageStatus.quizAttempts).toBe('invalid');
    expect(manifest.recordStorageStatus.practicalAssessments).toBe('available');
    expect(manifest.recordStorageStatus.checklists).toBe('invalid');
    expect(manifest.recordStorageStatus.promptCustomizations).toBe('invalid');
    await expect(page.locator('[aria-label="ملخص محلي للأنشطة المسجلة"]').getByText('العدد غير مؤكد')).toHaveCount(4);
    await expect(page.getByText('لا توجد تقييمات ذاتية مسجلة.')).toBeVisible();
    await expect(page.getByText(/نتيجة الشروط غير مؤكدة/)).toHaveCount(2);
    const statusMsg = page.getByRole('status').first();
    await expect(statusMsg).toContainText(/طلبت تنزيل حزمة سجلاتك الخاصة.*ملف السجلات يوضّح حالة التخزين، وقد تكون بعض البيانات غير متاحة/);
    await expect(statusMsg).not.toContainText('افتح README.md');
    await expect(statusMsg.locator('bdi[dir="ltr"] code').last()).toHaveText('learner-data/records.json');
    await expect(statusMsg).toContainText('سجلّ فارغ مع تعذّر القراءة ما بيثبت إن البيانات انمسحت');
    const fileRecords = JSON.parse(files.get('learner-data/records.json')!);
    expect(fileRecords.storageStatus.quizAttempts).toBe('invalid');
    const jump = page.getByRole('link', { name: 'راجع حالة السجلات هون بدون إعادة تنزيل', exact: true });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const additional: string[] = [];
    page.on('download', file => additional.push(file.suggestedFilename()));
    await jump.press('Enter');
    await expect(page).toHaveURL('/dashboard#section-storage-status');
    await expect(page.getByTestId('section-storage-status')).toBeFocused();
    await expect(page.getByTestId('section-storage-status')).toBeInViewport();
    expect(additional).toEqual([]);
  });

  test('failed package generation displays honest error status without reporting a successful export', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 1, name: 'لوحة تعلّمي' })).toBeVisible();

    await page.evaluate(() => {
      window.URL.createObjectURL = () => {
        throw new Error('Simulated package download failure');
      };
    });

    await page.getByTestId('learning-export').click();
    const statusMsg = page.getByRole('status').first();
    await expect(statusMsg).toBeVisible();
    await expect(statusMsg).toContainText('تعذر إنشاء الحزمة أو بدء تنزيلها. لم يتم تأكيد نجاح التصدير.');
    await expect(statusMsg).not.toContainText('طلبت تنزيل');
  });

  test('frozen legacy HTML checklist fixture stays visible after a blocked write and same-tab dashboard transition', async ({ page }) => {
    test.setTimeout(120000);
    await page.addInitScript(() => {
      const originalSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key.startsWith('application-html-checklist-v1:')) throw new DOMException('blocked write', 'QuotaExceededError');
        return originalSetItem.call(this, key, value);
      };
      const insertLegacyFixture = () => {
        const prose = document.querySelector('main .prose');
        if (!prose || prose.querySelector('[data-e2e-legacy-checklist]')) return Boolean(prose);
        prose.insertAdjacentHTML('beforeend', `<div class="checklist-card" data-step="topic-03-flow" data-e2e-legacy-checklist>
          <ul class="checklist-items"><li class="checklist-item"><input type="checkbox" id="e2e-legacy-check-1"><label for="e2e-legacy-check-1">وضوح المخرج لكل قرار: يوجد مسار واضح ومعنون بالكامل لكل خيار نعم/لا في جميع المعينات.</label></li></ul>
        </div>`);
        return true;
      };
      const observer = new MutationObserver(() => {
        if (insertLegacyFixture()) observer.disconnect();
      });
      observer.observe(document, { childList: true, subtree: true });
      document.addEventListener('DOMContentLoaded', () => {
        if (insertLegacyFixture()) observer.disconnect();
      }, { once: true });
      insertLegacyFixture();
    });
    await page.goto('/learn/user-flow-modeling', { waitUntil: 'domcontentloaded', timeout: 120000 });
    const checkbox = page.locator('[data-e2e-legacy-checklist] input[type="checkbox"]').first();
    await expect(checkbox).toBeVisible();
    const itemText = await checkbox.locator('xpath=following-sibling::label').innerText();
    await checkbox.check();
    await expect(page.locator('.checklist-card [role="status"]')).toContainText('تعذر حفظ');

    await page.getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ }).click();
    await page.getByRole('banner').getByRole('link', { name: /لوحة التقدم/ }).click();
    const checklistCard = page.locator('section').filter({
      has: page.getByRole('heading', { level: 2, name: 'قوائم التحقق العملية' }),
    });
    await expect(checklistCard).toContainText('تغييرات جلسة غير مؤكدة الحفظ');
    await expect(checklistCard).toContainText(itemText);
    await expect(checklistCard).toContainText('الذاكرة فقط');
    await expect(checklistCard.getByRole('link', { name: /افتح قائمة التحقق/ })).toHaveCount(0);
    const files = await downloadDashboardArchive(page);
    const manifest = JSON.parse(files.get('manifest.json')!);
    const records = JSON.parse(files.get('learner-data/records.json')!);
    expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
    expect(manifest.recordStorageStatus.checklists).toBe('write-error');
    expect(records.checklistActivity.entries.some((entry: { sessionOnly: boolean; sessionOnlyChanges?: Array<{ item: string; checked: boolean }> }) => entry.sessionOnly
      && entry.sessionOnlyChanges?.some((change) => change.item === itemText && change.checked))).toBe(true);
    const statusMsg = page.getByRole('status').first();
    await expect(statusMsg).toContainText(/طلبت تنزيل حزمة سجلاتك الخاصة.*ملف السجلات يوضّح حالة التخزين، وقد تكون بعض البيانات غير متاحة/);
  });

  test('prompt customization survives reload, copies the full custom text, resets, and flags a stale source revision', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const promptUrl = '/prompts/prompt-01-grill-me-product-discovery';
    await page.goto(promptUrl);
    const original = await page.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent();
    const custom = `${original}\n\nCUSTOM FULL TEXT — Keep project scope explicit.`;
    await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
    const editor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
    await editor.fill(custom);
    await page.getByRole('button', { name: 'حفظ التخصيص' }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('حُفظ هذا التخصيص محليًا');
    await page.reload();
    await expect(page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت')).toHaveValue(custom);
    await page.getByRole('button', { name: 'نسخ النسخة المحددة' }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('تم نسخ النص الكامل للنسخة المحددة.');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(custom);
    await page.getByRole('button', { name: 'إعادة إلى الأصل وحذف التخصيص' }).click();
    await page.getByRole('button', { name: 'احذف التخصيص الآن', exact: true }).click();
    await expect(page.getByRole('region', { name: 'نص البرومبت وأدواته' }).getByRole('status')).toContainText('حُذف تخصيص هذا البرومبت');
    await page.reload();
    await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
    await expect(page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت')).toHaveValue(original);

    const stalePage = await page.context().browser()!.newPage();
    await stalePage.addInitScript(() => {
      localStorage.setItem('ai-agents-prompt-customizations-v1', JSON.stringify({
        schemaVersion: 1,
        records: {
          'prompt-01-grill-me-product-discovery': {
            promptSlug: 'prompt-01-grill-me-product-discovery', text: 'Saved prompt revision',
            sourceRevision: 'fnv1a-obsolete', updatedAt: '2026-10-20T10:00:00.000Z',
          },
        },
      }));
    });
    await stalePage.goto(new URL(promptUrl, page.url()).toString());
    await expect(stalePage.getByText('تغير النص الأصلي منذ حفظ هذا التخصيص.')).toBeVisible();
    await stalePage.close();
  });

  test('browser journey from Topic activity through reload to dashboard and back preserves distinct records without inventing untouched activity', async ({ page }) => {
    test.setTimeout(90000);
    // 1. Visit Topic 01
    await page.goto('/learn/project-idea-mvp');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('اختيار فكرة المشروع وتحديد MVP');

    // 2. Bookmark Topic
    const bookmarkBtn = page.getByRole('button', { name: 'حفظ في المفضلة' });
    await expect(bookmarkBtn).toBeVisible();
    await bookmarkBtn.click();
    await expect(page.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();

    // 3. Check an item in Application Checklist
    const checklistGroup = page.getByRole('group', { name: 'قائمة تحقق التطبيق' });
    const firstCheckbox = checklistGroup.getByRole('checkbox').first();
    await expect(firstCheckbox).toBeVisible();
    await firstCheckbox.check();
    await expect(firstCheckbox).toBeChecked();

    // 4. Complete Quiz
    await page.getByLabel('افتراض يحتاج تحققاً مع ذكر من يمكن سؤاله').check();
    await page.getByLabel('رحلة حجز واحدة من اختيار وقت إلى تأكيد واضح، مع تأجيل التوصيات').check();
    await page.getByRole('button', { name: 'إرسال الإجابات' }).click();
    await expect(page.getByText('آخر نتيجة محفوظة في هذا المتصفح: 2 / 2')).toBeVisible();

    // 5. Select practical assessment rating
    const ratingSelect = page.getByLabel('اختيارك للتقييم الذاتي').first();
    await ratingSelect.selectOption('in-progress');
    await expect(page.getByText('تُحفظ اختيارات التقييم الذاتي في هذا المتصفح على هذا الجهاز فقط.')).toBeVisible();

    // 6. Reload topic page to verify persistence on topic side
    await page.reload();
    await expect(page.getByRole('button', { name: 'إزالة من المفضلة' })).toBeVisible();
    await expect(page.getByText('آخر نتيجة محفوظة في هذا المتصفح: 2 / 2')).toBeVisible();
    await expect(page.getByLabel('اختيارك للتقييم الذاتي').first()).toHaveValue('in-progress');

    // 7. Navigate to dashboard
    await page.getByRole('banner').getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ }).click();
    await page.getByRole('banner').getByRole('link', { name: /لوحة التقدم/ }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'لوحة تعلّمي' })).toBeVisible();

    // 8. Verify dashboard labels, local scope pill, and owner decision
    await expect(page.getByText('سجلات هذا المتصفح فقط')).toBeVisible();
    await expect(page.getByText('مؤشر الإكمال العام غير معروض')).toBeVisible();
    await expect(page.getByTestId('section-storage-status').getByText(/قرار صاحب المقرر المعتمد/)).toBeVisible();
    await expect(page.getByText(/لا يتضمن التطبيق مؤشر إكمال عام/)).toBeVisible();

    // 9. Verify each record category is distinguishable
    // Recent views
    const recentSection = page.getByTestId('section-recent-views');
    await expect(recentSection).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(recentSection).toContainText('زيارة محفوظة');
    await expect(recentSection).toContainText('وفق قرار صاحب المقرر، فتح الموضوع يسجل زيارة حديثة فقط ولا يسجل إكماله.');

    // Bookmarks
    const bookmarkSection = page.getByTestId('section-bookmarks');
    await expect(bookmarkSection).toContainText('اختيار فكرة المشروع وتحديد MVP');

    // Quiz attempts
    const quizSection = page.getByTestId('section-quizzes');
    const quizRow = quizSection.getByTestId('quiz-attempt-row');
    await expect(quizRow).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(quizRow).toContainText('2 / 2');
    await expect(quizRow).toContainText('صحيح: 2 · غير صحيح: 0 · بلا إجابة: 0');

    // Checklists
    const checklistCard = page.getByTestId('section-checklists');
    await expect(checklistCard).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(checklistCard).toContainText('قائمة الموضوع الحالية');

    // Practical self-assessment
    const practicalSection = page.getByTestId('section-assessments');
    const practicalRow = practicalSection.getByTestId('practical-assessment-row');
    await expect(practicalRow).toContainText('اختيار فكرة المشروع وتحديد MVP');
    await expect(practicalRow).toContainText('قيد العمل');

    // Metric counters: exactly 1 recorded per category, labeled local
    await expect(page.getByTestId('metric-recent-views').locator('strong')).toHaveText('1');
    await expect(page.getByTestId('metric-bookmarks').locator('strong')).toHaveText('1');
    await expect(page.getByTestId('metric-quizzes').locator('strong')).toHaveText('1');
    await expect(page.getByTestId('metric-assessments').locator('strong')).toHaveText('1');
    await expect(page.getByTestId('metric-checklists').locator('strong')).toHaveText('1');

    // Untouched topics: no activity invented for untouched topics
    await expect(page.locator('main').getByRole('link', { name: 'مقابلة استكشاف المنتج Grill Me' })).toHaveCount(0);

    // 10. Reload dashboard and verify all records survive
    await page.reload();
    await expect(page.getByTestId('metric-quizzes').locator('strong')).toHaveText('1');
    await expect(quizRow).toContainText('2 / 2');
    await expect(bookmarkSection).toContainText('اختيار فكرة المشروع وتحديد MVP');

    // 11. Support navigation back to the relevant Topic
    await quizRow.getByRole('link', { name: 'اختيار فكرة المشروع وتحديد MVP', exact: true }).click();
    await expect(page).toHaveURL(/\/learn\/project-idea-mvp$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('اختيار فكرة المشروع وتحديد MVP');
  });

  test('activity shortcuts open the exact part of the lesson and preserve saved choices', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/learn/project-idea-mvp');
    const checkbox = page.getByRole('group', { name: 'قائمة تحقق التطبيق' }).getByRole('checkbox').first();
    const rating = page.getByLabel('اختيارك للتقييم الذاتي').first();
    await checkbox.check();
    await rating.selectOption('in-progress');
    await page.getByLabel('افتراض يحتاج تحققاً مع ذكر من يمكن سؤاله').check();
    await page.getByRole('button', { name: 'إرسال الإجابات' }).click();
    await expect(page.getByText(/آخر نتيجة محفوظة في هذا المتصفح/)).toBeVisible();

    const checks = [
      { section: 'section-quizzes', link: /افتح الفحص الذاتي/, id: 'reader-quiz' },
      { section: 'section-assessments', link: /راجع تقييم تمرينك/, id: 'reader-rubric' },
      { section: 'section-checklists', link: /افتح قائمة التحقق/, id: 'reader-checklist' },
    ];
    for (const { section, link, id } of checks) {
      await page.goto('/dashboard');
      const shortcut = page.getByTestId(section).getByRole('link', { name: link });
      await expect(shortcut).toHaveAttribute('href', `/learn/project-idea-mvp#${id}`);
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.focus();
      await shortcut.press('Enter');
      await expect(page).toHaveURL(new RegExp(`/learn/project-idea-mvp#${id}$`));

      const heading = page.locator(`#${id}`);
      await expect(heading).toHaveCount(1);
      await expect(heading).toBeInViewport();
      await expect(heading).toBeFocused();
      await expect.poll(() => heading.evaluate((element) => element.getBoundingClientRect().top >=
        (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)
      )).toBe(true);
      await expect(checkbox).toBeChecked();
      await expect(rating).toHaveValue('in-progress');
    }
    await page.reload();
    await expect(page.locator('#reader-checklist')).toBeInViewport();
    await expect(checkbox).toBeChecked();

    const missingSlug = 'retired-unknown-e2e-lesson';
    await page.evaluate((slug) => {
      const key = 'ai-agents-quiz-attempts-v1';
      const quiz = JSON.parse(localStorage.getItem(key)!);
      quiz.byTopic[slug] = [{ ...quiz.byTopic['project-idea-mvp'][0], topicSlug: slug }];
      localStorage.setItem(key, JSON.stringify(quiz));
    }, missingSlug);
    await page.goto('/dashboard');
    const oldRecord = page.getByTestId('quiz-attempt-row').filter({ hasText: missingSlug });
    await expect(oldRecord).toBeVisible();
    await expect(oldRecord.getByRole('link')).toHaveCount(0);
  });

  test('empty profile accurately displays zero activity, labels local scope, and navigates to topic exploration', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 1, name: 'لوحة تعلّمي' })).toBeVisible();
    await expect(page.getByTestId('empty-dashboard-notice')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2, name: 'لا توجد أنشطة مسجلة بعد' })).toBeVisible();
    await expect(page.getByText('ستظهر هنا السجلات التي تسجلها فقط؛ لا تُنشأ سجلات للموضوعات التي لم تفتحها.')).toBeVisible();

    // Verify all 6 metric counters show 0 and label local scope
    for (const testId of ['metric-recent-views', 'metric-bookmarks', 'metric-quizzes', 'metric-assessments', 'metric-checklists', 'metric-prompts']) {
      const card = page.getByTestId(testId);
      await expect(card.locator('strong')).toHaveText('0');
      await expect(card).toContainText('محلي فقط');
    }

    // Verify empty messages across all sections
    await expect(page.getByText('لا توجد زيارات حديثة محفوظة.')).toBeVisible();
    await expect(page.getByText('لا توجد موضوعات مفضلة محفوظة.')).toBeVisible();
    await expect(page.getByText('لا توجد محاولات اختبار مسجلة.')).toBeVisible();
    await expect(page.getByText('لا توجد اختيارات قائمة تحقق مسجلة.')).toBeVisible();
    await expect(page.getByText('لا توجد تقييمات ذاتية مسجلة.')).toBeVisible();

    // Verify local storage scope disclaimer
    await expect(page.getByText('لا تعرض اللوحة إحصاءات منصة أو نتائج متعلمين آخرين أو مزامنة بين الأجهزة.')).toBeVisible();

    // Navigate to topic exploration
    await page.getByRole('link', { name: 'استعراض الموضوعات' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('dashboard provides visible keyboard focus and interactive navigation via keyboard', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 1, name: 'لوحة تعلّمي' })).toBeVisible();

    // Press Tab to reach first focusable element
    await page.keyboard.press('Tab');
    const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
    expect(['A', 'BUTTON']).toContain(focusedTag);

    // Verify that the prompt library link can be focused and activated via keyboard
    const promptsLink = page.getByRole('link', { name: /انتقل إلى مكتبة البرومبتات/ });
    await promptsLink.focus();
    await expect(promptsLink).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/prompts$/);
    await expect(page.getByRole('heading', { level: 1, name: 'مكتبة البرومبتات' })).toBeVisible();
  });

  test('dashboard summary cards jump to named records with keyboard focus and mobile spacing', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto('/dashboard');
    const summary = page.getByRole('navigation', { name: 'ملخص محلي للأنشطة المسجلة' });
    const visit = summary.getByRole('link', { name: /مواضيع زرتها مؤخرًا/ });
    const rating = summary.getByRole('link', { name: /مواضيع قيّمتها ذاتيًا/ });

    await expect(visit).toContainText('عدد المواضيع المرتبطة بالفهرس، مش مرات الفتح');
    await expect(rating).toContainText('موضوعات لها حكم واحد على الأقل');
    const box = await rating.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);

    await rating.focus();
    await expect(rating).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#section-assessments$/);

    const target = page.getByRole('region', { name: 'التقييم العملي الذاتي' });
    await expect(target).toBeFocused();
    await expect(target.getByRole('heading', { name: 'التقييم العملي الذاتي' })).toBeInViewport();
    await page.reload();
    await expect(target.getByRole('heading', { name: 'التقييم العملي الذاتي' })).toBeInViewport();
  });

  test('dashboard renders responsive mobile layout with RTL direction and no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { level: 1, name: 'لوحة تعلّمي' })).toBeVisible();

    // Verify RTL direction
    const containerDir = await page.locator('[dir="rtl"]').first().getAttribute('dir');
    expect(containerDir).toBe('rtl');

    // Verify no horizontal overflow at 390px
    const hasHorizontalOverflow = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      return doc.scrollWidth > doc.clientWidth || body.scrollWidth > body.clientWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);

    // Verify touch target dimensions for interactive action buttons (min-height >= 44px)
    const exportBtn = page.getByTestId('learning-export');
    const box = await exportBtn.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);

    // Verify all key sections remain visible
    await expect(page.getByTestId('section-recent-views')).toBeVisible();
    await expect(page.getByTestId('section-bookmarks')).toBeVisible();
    await expect(page.getByTestId('section-quizzes')).toBeVisible();
    await expect(page.getByTestId('section-checklists')).toBeVisible();
    await expect(page.getByTestId('section-assessments')).toBeVisible();
    await expect(page.getByTestId('section-badges')).toBeVisible();
    await expect(page.getByTestId('section-storage-status')).toBeVisible();
  });

  test('empty profile displays explainable approved badge rules with unearned states and no accreditation meaning', async ({ page }) => {
    await page.goto('/dashboard');
    const badgeSection = page.getByTestId('section-badges');
    await expect(badgeSection).toBeVisible();
    await expect(badgeSection.getByRole('heading', { level: 2, name: 'شارات الإنجاز المحلية المعتمدة' })).toBeVisible();
    await expect(badgeSection).toContainText('التقييم مفعّل بقرار موثق');
    await expect(badgeSection).toContainText('لا تدل على اعتماد رسمي أو شهادة أو تحقق خارجي من جودة المشروع');

    // Rule 1: explore-topics
    const cardExplore = page.getByTestId('badge-card-explore-topics');
    await expect(cardExplore).toBeVisible();
    await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-explore-topics')).toContainText('0 / 3 (غير مكتملة)');
    await expect(cardExplore).toContainText('زيارة 3 موضوعات مختلفة على الأقل في هذا المتصفح.');
    await expect(cardExplore).toContainText('سجل الزيارات الأخيرة المحفوظ محليًا');
    await expect(cardExplore).toContainText('لا يقيس إتمام القراءة ولا يعتمد مدة زمنية ولا يمنح اعتمادًا أو شهادة');

    // Rule 2: practice-quizzes
    const cardQuiz = page.getByTestId('badge-card-practice-quizzes');
    await expect(cardQuiz).toBeVisible();
    await expect(page.getByTestId('badge-state-practice-quizzes')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-practice-quizzes')).toContainText('0 / 3 (غير مكتملة)');
    await expect(cardQuiz).toContainText('تسجيل 3 محاولات فحص ذاتي موضوعية محفوظة على الأقل.');
    await expect(cardQuiz).toContainText('سجلات محاولات الفحص الذاتي المحفوظة محليًا');
    await expect(cardQuiz).toContainText('لا يثبت إتقان المادة ولا يمنح اعتمادًا رسميًا');

    // Rule 3: reflect-on-practice
    const cardReflect = page.getByTestId('badge-card-reflect-on-practice');
    await expect(cardReflect).toBeVisible();
    await expect(page.getByTestId('badge-state-reflect-on-practice')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-reflect-on-practice')).toContainText('0 / 3 (غير مكتملة)');
    await expect(cardReflect).toContainText('تسجيل تقييم ذاتي حالي مكتمل بواقع حكم واحد على الأقل لثلاثة موضوعات مختلفة.');
    await expect(cardReflect).toContainText('سجلات التقييم العملي الذاتي الحالية المحفوظة محليًا');
    await expect(cardReflect).toContainText('لا تمثل تدقيقًا مستقلًا أو اعتمادًا لصحة المخرج');

    // Verify storage has not written dummy award events on empty profile
    const badgeEventsRaw = await page.evaluate(() => localStorage.getItem('ai-agents-badge-awards-v1'));
    if (badgeEventsRaw) {
      const doc = JSON.parse(badgeEventsRaw);
      expect(doc.events).toEqual([]);
    }
  });

  test('boundary verification for explore-topics rule: just below, at threshold, above threshold, revision on drop, and reload idempotency', async ({ page }) => {
    // 1. Boundary: Just below threshold (2 topics)
    await page.goto('/dashboard');
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp', 'discovery-grill-me']));
    });
    await page.reload();
    const cardExplore = page.getByTestId('badge-card-explore-topics');
    await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-explore-topics')).toContainText('2 / 3 (غير مكتملة)');
    await expect(cardExplore).toContainText('2 من 3 أدلة مؤهلة وفق قاعدة استكشاف موضوعات الإصدار 1.');

    // 2. Boundary: Exactly at threshold (3 topics)
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp', 'discovery-grill-me', 'prd-specification']));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('ممنوحة · v1');
    await expect(page.getByTestId('badge-progress-explore-topics')).toContainText('3 / 3 (مكتملة وممنوحة)');
    await expect(cardExplore).toContainText('اكتملت قاعدة استكشاف موضوعات وفق الإصدار 1 وقرار docs/edu-review/owner-decision-package-70.md.');
    await expect(cardExplore).toContainText('تاريخ التسجيل:');
    await expect(cardExplore).toContainText('3 أدلة مؤهلة مسجلة');

    const firstAwardsDoc = await page.evaluate(() => JSON.parse(localStorage.getItem('ai-agents-badge-awards-v1')!));
    expect(firstAwardsDoc.events.length).toBe(1);
    expect(firstAwardsDoc.events[0].badgeId).toBe('explore-topics');
    expect(firstAwardsDoc.events[0].status).toBe('awarded');
    const originalAwardId = firstAwardsDoc.events[0].awardId;
    const originalAwardedAt = firstAwardsDoc.events[0].awardedAt;

    // 3. Boundary: Just above threshold (4 topics)
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp', 'discovery-grill-me', 'prd-specification', 'user-stories-mvp']));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('ممنوحة · v1');
    await expect(page.getByTestId('badge-progress-explore-topics')).toContainText('4 / 3 (مكتملة وممنوحة)');

    // Verify reload idempotency: no duplicate award event is created
    const aboveDoc = await page.evaluate(() => JSON.parse(localStorage.getItem('ai-agents-badge-awards-v1')!));
    expect(aboveDoc.events.length).toBe(1);
    expect(aboveDoc.events[0].awardId).toBe(originalAwardId);
    expect(aboveDoc.events[0].awardedAt).toBe(originalAwardedAt);

    // 4. Evidence revision: drop evidence below threshold (from 4 down to 1 topic)
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp']));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-explore-topics')).toContainText('1 / 3 (غير مكتملة)');

    // Verify historical audit log fold appears with revoked event details
    const historyFold = page.getByTestId('section-badges').locator('details');
    await expect(historyFold).toBeVisible();
    await expect(historyFold.locator('summary')).toContainText('سجل تغييرات الشارات السابقة (1)');
    await historyFold.locator('summary').click();
    await expect(historyFold).toContainText('استكشاف موضوعات · أُلغيت بعد تغير الأدلة (انخفاض الأدلة دون الحد المطلوب) · إصدار القاعدة 1');

    const revokedDoc = await page.evaluate(() => JSON.parse(localStorage.getItem('ai-agents-badge-awards-v1')!));
    expect(revokedDoc.events.length).toBe(1);
    expect(revokedDoc.events[0].status).toBe('revoked');
    expect(revokedDoc.events[0].endReason).toBe('evidence-below-threshold');

    // 5. Re-earning: restore evidence back to threshold (3 topics)
    await page.evaluate(() => {
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp', 'discovery-grill-me', 'prd-specification']));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('ممنوحة · v1');
    await expect(page.getByTestId('badge-progress-explore-topics')).toContainText('3 / 3 (مكتملة وممنوحة)');
    const restoredDoc = await page.evaluate(() => JSON.parse(localStorage.getItem('ai-agents-badge-awards-v1')!));
    expect(restoredDoc.events.length).toBe(2);
    expect(restoredDoc.events[0].status).toBe('revoked');
    expect(restoredDoc.events[1].status).toBe('awarded');
  });

  test('boundary verification for practice-quizzes and reflect-on-practice rules, preview exclusion, and rating changes', async ({ page }) => {
    await page.goto('/dashboard');
    // Seed 3 preview-only quiz attempts -> must be excluded from award eligibility
    await page.evaluate(() => {
      function mkPreview(id: string, slug: string) {
        return {
          attemptId: id, topicSlug: slug, quizId: 'q-check', quizVersion: 1,
          policyId: 'p1', policyVersion: 1,
          answers: [{ questionId: 'q1', questionVersion: 1, selectedOptionId: 'a', correctness: 'correct' as const }],
          correctCount: 1, incorrectCount: 0, unansweredCount: 0,
          score: 1, maxScore: 1, submittedAt: '2026-10-20T10:00:00.000Z', selfCheck: true, previewOnly: true,
        };
      }
      localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify({
        schemaVersion: 1,
        byTopic: {
          'project-idea-mvp': [mkPreview('prev-1', 'project-idea-mvp')],
          'discovery-grill-me': [mkPreview('prev-2', 'discovery-grill-me')],
          'prd-specification': [mkPreview('prev-3', 'prd-specification')],
        },
      }));
    });

    await page.reload();
    // Preview-only records must not earn the practice-quizzes badge
    await expect(page.getByTestId('badge-state-practice-quizzes')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-practice-quizzes')).toContainText('0 / 3 (غير مكتملة)');

    // Seed 2 non-preview quiz attempts (just below threshold)
    await page.evaluate(() => {
      function mkAppr(id: string, slug: string) {
        return {
          attemptId: id, topicSlug: slug, quizId: 'q-check', quizVersion: 1,
          policyId: 'p1', policyVersion: 1,
          answers: [{ questionId: 'q1', questionVersion: 1, selectedOptionId: 'a', correctness: 'correct' as const }],
          correctCount: 1, incorrectCount: 0, unansweredCount: 0,
          score: 1, maxScore: 1, submittedAt: '2026-10-20T10:00:00.000Z', selfCheck: true, previewOnly: false,
        };
      }
      localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify({
        schemaVersion: 1,
        byTopic: {
          'project-idea-mvp': [mkAppr('appr-1', 'project-idea-mvp')],
          'discovery-grill-me': [mkAppr('appr-2', 'discovery-grill-me')],
        },
      }));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-practice-quizzes')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-practice-quizzes')).toContainText('2 / 3 (غير مكتملة)');

    // Seed 3rd non-preview quiz attempt (exactly at threshold)
    await page.evaluate(() => {
      const doc = JSON.parse(localStorage.getItem('ai-agents-quiz-attempts-v1')!);
      doc.byTopic['prd-specification'] = [{
        attemptId: 'appr-3', topicSlug: 'prd-specification', quizId: 'q-check', quizVersion: 1,
        policyId: 'p1', policyVersion: 1,
        answers: [{ questionId: 'q1', questionVersion: 1, selectedOptionId: 'a', correctness: 'correct' as const }],
        correctCount: 1, incorrectCount: 0, unansweredCount: 0,
        score: 1, maxScore: 1, submittedAt: '2026-10-20T10:00:00.000Z', selfCheck: true, previewOnly: false,
      }];
      localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify(doc));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-practice-quizzes')).toHaveText('ممنوحة · v1');
    await expect(page.getByTestId('badge-progress-practice-quizzes')).toContainText('3 / 3 (مكتملة وممنوحة)');

    // Test reflect-on-practice:
    // Seed 2 topics with practical assessment ratings (below threshold)
    await page.evaluate(() => {
      function mkPractical(slug: string, id: string, hasRatings: boolean) {
        return {
          topicSlug: slug, assessmentId: id, assessmentVersion: 1,
          scaleId: 'descriptive-three-level', scaleVersion: 1,
          criteria: [{ criterionId: 'c1', criterionVersion: 1 }],
          ratings: hasRatings ? [{ criterionId: 'c1', criterionVersion: 1, scaleId: 'descriptive-three-level', scaleVersion: 1, ratingId: 'ready-for-review', ratedAt: '2026-10-20T10:00:00.000Z' }] : [],
          history: [], updatedAt: '2026-10-20T10:00:00.000Z', selfAssessment: true, previewOnly: false,
        };
      }
      localStorage.setItem('ai-agents-practical-assessments-v1', JSON.stringify({
        schemaVersion: 1,
        byTopic: {
          'project-idea-mvp': mkPractical('project-idea-mvp', 'a1', true),
          'discovery-grill-me': mkPractical('discovery-grill-me', 'a2', true),
        },
      }));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-reflect-on-practice')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-reflect-on-practice')).toContainText('2 / 3 (غير مكتملة)');

    // Add 3rd topic with ratings (exactly at threshold)
    await page.evaluate(() => {
      const doc = JSON.parse(localStorage.getItem('ai-agents-practical-assessments-v1')!);
      doc.byTopic['prd-specification'] = {
        topicSlug: 'prd-specification', assessmentId: 'a3', assessmentVersion: 1,
        scaleId: 'descriptive-three-level', scaleVersion: 1,
        criteria: [{ criterionId: 'c1', criterionVersion: 1 }],
        ratings: [{ criterionId: 'c1', criterionVersion: 1, scaleId: 'descriptive-three-level', scaleVersion: 1, ratingId: 'ready-for-review', ratedAt: '2026-10-20T10:00:00.000Z' }],
        history: [], updatedAt: '2026-10-20T10:00:00.000Z', selfAssessment: true, previewOnly: false,
      };
      localStorage.setItem('ai-agents-practical-assessments-v1', JSON.stringify(doc));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-reflect-on-practice')).toHaveText('ممنوحة · v1');
    await expect(page.getByTestId('badge-progress-reflect-on-practice')).toContainText('3 / 3 (مكتملة وممنوحة)');

    // Revise self-assessment: clear ratings on 1 topic (drop below threshold)
    await page.evaluate(() => {
      const doc = JSON.parse(localStorage.getItem('ai-agents-practical-assessments-v1')!);
      doc.byTopic['prd-specification'].ratings = [];
      localStorage.setItem('ai-agents-practical-assessments-v1', JSON.stringify(doc));
    });
    await page.reload();
    await expect(page.getByTestId('badge-state-reflect-on-practice')).toHaveText('لم تُمنح · v1');
    await expect(page.getByTestId('badge-progress-reflect-on-practice')).toContainText('2 / 3 (غير مكتملة)');

    // Confirm that repeatedly reloading the page preserves deterministic states
    await page.reload();
    await expect(page.getByTestId('badge-state-practice-quizzes')).toHaveText('ممنوحة · v1');
    await expect(page.getByTestId('badge-state-reflect-on-practice')).toHaveText('لم تُمنح · v1');
  });

  test('rule version transition retires previous award and evaluates fresh version under audit trail', async ({ page }) => {
    await page.goto('/dashboard');
    await page.evaluate(() => {
      // Seed a retired award event from version 99
      localStorage.setItem('ai-agents-badge-awards-v1', JSON.stringify({
        schemaVersion: 1,
        events: [{
          awardId: 'learner-activity-badges:1:explore-topics:99:1',
          policyId: 'learner-activity-badges',
          policyVersion: 1,
          approvalDecisionReference: 'docs/edu-review/owner-decision-package-70.md',
          badgeId: 'explore-topics',
          ruleVersion: 99,
          status: 'awarded',
          evidenceKeys: ['project-idea-mvp'],
          awardedAt: '2026-10-19T10:00:00.000Z',
        }],
      }));
      // Only 1 topic in recent views (below threshold for current v1)
      localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(['project-idea-mvp']));
    });

    await page.reload();
    // The previous rule version 99 award must be retired because ruleVersion does not match current v1
    await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('لم تُمنح · v1');
    const historyFold = page.getByTestId('section-badges').locator('details');
    await expect(historyFold).toBeVisible();
    await historyFold.locator('summary').click();
    await expect(historyFold).toContainText('استكشاف موضوعات · أُحيلت إلى سجل الإصدارات السابقة (تغير إصدار السياسة أو القاعدة) · إصدار القاعدة 99');
  });
});

test('extracted lessons remain readable and keyboard-friendly with network and JavaScript disabled', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const files = inspectWithPythonZipfile(await download.path());
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const reader = await context.newPage();
    const remoteRequests: string[] = [];
    reader.on('request', req => { if (/^https?:/.test(req.url())) remoteRequests.push(req.url()); });
    for (const slug of ['full-stack-journey-testing', 'typescript-types', 'github-docs-collaboration', 'tailwind-css-responsive']) {
      const file = `course/topics/${slug}/lesson.html`;
      const destination = testInfo.outputPath('offline-reader', file);
      mkdirSync(dirname(destination), { recursive: true });
      writeFileSync(destination, files.get(file)!, 'utf8');
      await reader.goto(pathToFileURL(destination).href);
      await expect(reader.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(reader.getByText('درس من الحزمة المحلية', { exact: true })).toBeVisible();
      await expect(reader.locator('button.copy-btn')).toHaveCount(0);
      await expect(reader.getByText('حدّد النص لنسخه يدويًا').first()).toBeVisible();
      await expect.poll(() => reader.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
      if (slug === 'full-stack-journey-testing') {
        const table = reader.getByRole('region', { name: 'جدول 1 · المستوى · ما الذي يشغله؟', exact: true });
        await expect(table).toHaveAccessibleDescription(/إذا لم تظهر كل الأعمدة/);
        await expect(table.getByRole('table')).toBeVisible();
        await table.focus();
        await expect(table).toBeFocused();
        expect(await table.evaluate(el => el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX === 'auto')).toBe(true);
        await table.press('ArrowLeft');
        await expect.poll(() => table.evaluate(el => Math.abs(el.scrollLeft))).toBeGreaterThan(0);
        const code = reader.locator('pre').filter({ hasText: 'page.route' }).first();
        const original = await code.locator('code').textContent();
        const control = code.locator('xpath=preceding-sibling::label[1]');
        const toggle = control.getByRole('checkbox');
        await expect(toggle).toHaveAccessibleName(/لفّ سطور المقطع \d+ للقراءة/);
        await expect(toggle).toBeChecked();
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(code.locator('code')).toHaveCSS('white-space', 'pre-wrap');
        expect(await code.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        await toggle.press('Space');
        await expect(toggle).toBeFocused();
        await expect(toggle).not.toBeChecked();
        await expect(code.locator('code')).toHaveCSS('white-space', 'pre');
        await reader.keyboard.press('Tab');
        await expect(code).toBeFocused();
        expect(await code.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
        await code.press('ArrowRight');
        await expect.poll(() => code.evaluate(el => Math.abs(el.scrollLeft))).toBeGreaterThan(0);
        await toggle.press('Space');
        await expect(toggle).toBeChecked();
        expect(await code.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        expect(await code.locator('code').textContent()).toBe(original);
        await toggle.press('Space');
        await reader.emulateMedia({ media: 'print' });
        await expect(control).toBeHidden();
        await expect(code.locator('code')).toHaveCSS('white-space', 'pre-wrap');
        await reader.emulateMedia({ media: 'screen' });
        await toggle.press('Space');
        const keyboardCopy = reader.locator('.archive-keyboard-copy').first();
        const field = keyboardCopy.getByRole('textbox', { name: /نص المقطع \d+ للنسخ اليدوي/ });
        await expect(field).toBeHidden();
        const copySummary = keyboardCopy.locator('summary');
        await copySummary.press('Enter');
        await expect(copySummary).toBeFocused();
        await reader.keyboard.press('Tab');
        await expect(field).toBeFocused();
        await expect(field).toHaveAttribute('readonly', '');
        await field.press('Control+a');
        expect(await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd)))
          .toBe(await code.locator('code').textContent());
        const exercise = reader.getByRole('region', { name: 'تمرين قصير: ماذا يثبت هذا الفحص؟' });
        const answer = exercise.getByText('الدليل: سلوك الواجهة مع محاكاة.', { exact: true });
        await expect(answer).toBeHidden();
        await exercise.locator('summary').first().press('Enter');
        await expect(answer).toBeVisible();
      } else if (slug === 'github-docs-collaboration') {
        // Arabic comment is the first strong character, but the code is LTR.
        const code = reader.locator('pre').filter({ hasText: '# 1. ضبط اسم الفرع الافتراضي إلى main' }).first();
        await expect(code).toHaveCSS('direction', 'ltr');
        const keyboardCopy = code.locator('xpath=following-sibling::details[1]');
        const summary = keyboardCopy.locator('summary');
        await summary.press('Enter');
        const field = keyboardCopy.getByRole('textbox', { name: /نص المقطع \d+ للنسخ اليدوي/ });
        await expect(field).toHaveCSS('direction', 'ltr');
        await reader.keyboard.press('Tab');
        await expect(field).toBeFocused();
        await field.press('Control+a');
        const original = await code.locator('code').textContent();
        expect(await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(original);
        const direction = keyboardCopy.getByRole('checkbox', { name: /^اعرض النص من اليمين إلى اليسار \(المقطع \d+\)$/ });
        await expect(direction).not.toBeChecked();
        await reader.keyboard.press('Tab');
        await expect(direction).toBeFocused();
        expect((await direction.locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await direction.press('Space');
        await expect(field).toHaveCSS('direction', 'rtl');
        const second = reader.locator('.archive-keyboard-copy').nth(1);
        await second.locator('summary').press('Enter');
        await expect(second.getByRole('textbox')).toHaveCSS('direction', 'ltr');
        await expect(second.getByRole('checkbox')).not.toBeChecked();
        await field.press('Control+a');
        expect(await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(original);
        await direction.press('Space');
        await expect(field).toHaveCSS('direction', 'ltr');
      } else if (slug === 'tailwind-css-responsive') {
        await reader.setViewportSize({ width: 320, height: 800 });
        const tables = reader.locator('.archive-table-scroll');
        await expect(tables).toHaveCount(2);
        const labels = ['جدول 1 · عنصر التصميم · قيم توضيحية — استبدلها بقيم DESIGN.md لمشروعك',
          'جدول 2 · عرض الشاشة المستهدف · بادئة Tailwind'];
        for (const [i, label] of labels.entries()) {
          const region = reader.getByRole('region', { name: label, exact: true });
          await expect(region).toHaveAccessibleDescription(/إذا لم تظهر كل الأعمدة/);
          await expect(region).toHaveAttribute('tabindex', '0');
          await expect(region.getByRole('table')).toBeVisible();
          await region.focus();
          await expect(region).toBeFocused();
          const box = (await region.boundingBox())!;
          expect(box.width).toBeLessThanOrEqual(320);
          expect(await region.evaluate(el => el.scrollWidth > el.clientWidth)).toBe(true);
          await region.press('ArrowLeft');
          await expect.poll(() => region.evaluate(el => Math.abs(el.scrollLeft))).toBeGreaterThan(0);
          await expect(region.getByRole('columnheader')).toHaveCount(4);
          expect(await region.getAttribute('aria-labelledby')).toBe('archive-table-' + (i + 1) + '-title');
        }
        expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await reader.emulateMedia({ media: 'print' });
        await expect(reader.locator('.archive-table-help').first()).toBeHidden();
        await expect(reader.locator('.archive-table-scroll table').first()).toBeVisible();
        await reader.emulateMedia({ media: 'screen' });
      } else {
        await expect(reader.getByRole('img', { name: 'مخطط تدفق عقود TypeScript' })).toBeVisible();
        const lab = reader.locator('#ts-json-list-local-lab').locator('..');
        const pre = lab.locator('pre').first();
        await expect(pre.locator('code')).toHaveCSS('white-space', 'pre-wrap');
        expect(await pre.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
        await expect(lab.getByRole('checkbox')).toBeChecked();
      }
    }
    await reader.emulateMedia({ colorScheme: 'dark' });
    await expect(reader.locator('body')).toHaveCSS('background-color', 'rgb(16, 23, 37)');
    expect(remoteRequests).toEqual([]);
  } finally {
    await context.close();
  }
});

test('dashboard reading links keep keyboard focus in the same card after another tab clears a place', async ({ page, context }) => {
  const reader = await context.newPage();
  try {
    await page.setViewportSize({ width: 320, height: 800 });
    const lesson = '/learn/project-idea-mvp';
    await reader.goto(lesson);
    const picker = reader.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
    await expect(picker.locator('summary')).toBeVisible();
    await picker.locator('summary').press('Enter');
    const setPlace = async () => {
      await picker.getByRole('combobox').selectOption('reader-checklist');
      await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
      await expect(picker.getByRole('status')).toHaveText('انحفظ موضعك: قائمة التحقق.');
    };
    await setPlace();
    await page.goto('/dashboard');
    const headerResume = page.getByRole('link', { name: /تابع آخر موضوع من:/ });
    const headerStart = page.getByRole('link', { name: /افتح آخر موضوع زرته:/ });
    const recent = page.getByRole('region', { name: 'زيارات المواضيع الأخيرة' });
    const recentResume = recent.getByRole('link', { name: /تابع من:/ });
    const recentStart = recent.locator(`a[href="${lesson}"]`);
    const clear = picker.getByRole('button', { name: 'امسح الموضع' });
    for (const [resume, start] of [[headerResume, headerStart], [recentResume, recentStart]]) {
      await expect(resume).toHaveAttribute('href', lesson + '#reader-checklist');
      await resume.focus();
      await expect(resume).toBeFocused();
      await clear.press('Enter');
      await expect(headerResume).toHaveCount(0);
      await expect(recentResume).toHaveCount(0);
      await expect(start).toBeFocused();
      await setPlace();
      await expect(resume).toBeVisible();
      await expect(start).toBeFocused();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await reader.close();
  }
});

test('recent visits surface an explicitly saved reading place but do not export it as progress', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/project-idea-mvp');
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  await picker.getByRole('combobox').selectOption('reader-checklist');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toHaveText('انحفظ موضعك: قائمة التحقق.');
  // Other recent visits should not acquire a marker just because a lesson was opened.
  await page.goto('/learn/discovery-grill-me');
  await page.evaluate(() => {
    localStorage.setItem('ai-agents-reader-place-v1:discovery-grill-me', '{"version":999,"anchor":"reader-explanation"}');
  });
  await page.goto('/dashboard');
  const recent = page.getByRole('region', { name: 'زيارات المواضيع الأخيرة' });
  const links = recent.getByRole('link', { name: /تابع من:/ });
  await expect(links).toHaveCount(1);
  await expect(links.first()).toHaveAttribute('href', '/learn/project-idea-mvp#reader-checklist');
  await expect(recent).toContainText('دون مؤشر إنجاز');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  const exported = await downloadDashboardArchive(page);
  const records = JSON.parse(exported.get('learner-data/records.json')!);
  expect(records.recentlyViewed).toContain('project-idea-mvp');
  expect(records.quizAttempts).toEqual([]);
  expect(records.practicalAssessments).toEqual([]);
  expect(Object.keys(records).some(key => /readerPlace|readingPosition/.test(key))).toBe(false);
  expect(exported.get('learner-data/records.json')).not.toContain('reader-checklist');
  await links.first().press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-checklist');
  await expect(page.locator('#reader-checklist')).toBeFocused();
});

test('reopening a lesson updates recency without adding a duplicate or a completion', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const first = 'project-idea-mvp';
  const second = 'discovery-grill-me';
  const storedVisits = () => page.evaluate(() => JSON.parse(localStorage.getItem('engineering_guide_recently_viewed') ?? '[]'));
  for (const [slug, expected] of [[first, [first]], [second, [second, first]], [first, [first, second]]] as const) {
    await page.goto(`/learn/${slug}`);
    await expect.poll(storedVisits).toEqual(expected);
  }
  const unknown = 'retired-lesson-visit-fixture';
  await page.evaluate((visits) => localStorage.setItem('engineering_guide_recently_viewed', JSON.stringify(visits)), [first, second, unknown]);
  await page.goto('/dashboard');
  const metric = page.getByTestId('metric-recent-views');
  await expect(metric.getByRole('link')).toHaveAccessibleName(/مواضيع زرتها مؤخرًا.*عدد المواضيع المرتبطة بالفهرس، مش مرات الفتح/);
  await expect(metric.locator('strong')).toHaveText('2');
  const recent = page.getByRole('region', { name: 'زيارات المواضيع الأخيرة' });
  await expect(recent).toContainText(unknown);
  await expect(recent.getByRole('link', { name: new RegExp(unknown) })).toHaveCount(0);
  await expect.poll(storedVisits).toEqual([first, second, unknown]);
  const rows = recent.locator('[data-dashboard-reading-entry]');
  await expect(rows).toHaveCount(2);
  // A visit row now also contains a separate blank rubric shortcut; the
  // recency check must identify the actual title link, not every child anchor.
  for (const [index, slug] of [first, second].entries()) {
    const title = getAllTopics().find(topic => topic.slug === slug)!.title;
    const row = rows.nth(index);
    await expect(row.getByRole('link', { name: title, exact: true })).toHaveAttribute('href', `/learn/${slug}`);
    const blankRubric = row.getByRole('link', { name: `افتح ورقة الدليل الفارغة الحالية : ${title}`, exact: true });
    await expect(blankRubric).toHaveAttribute('href', `/learn/rubric-worksheets#rubric-worksheet-${slug}`);
    await expect(blankRubric).toHaveAccessibleDescription(/لا تنقل أحكامك المحفوظة ولا تبدأ تنزيلًا/);
  }
  const guide = recent.getByText('شو الفرق بين الزيارة وموضع القراءة والمحاولة؟', { exact: true });
  expect((await guide.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await guide.press('Enter');
  await expect(guide).toBeFocused();
  await expect(guide.locator('..')).toContainText('بيرجع لأول القائمة بدون سطر مكرّر');
  await expect(guide.locator('..')).toContainText('مش عدد مرات الفتح ولا عدد الدروس اللي خلّصتها');
  await expect(rows.getByRole('link', { name: /تابع من|اعرض آخر محاولة/ })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('optional five-minute sheet works from the extracted materials ZIP with no network or scripts', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const materials = page.getByTestId('course-materials-export');
  await expect(materials).toBeEnabled();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    materials.press('Enter'),
  ]);
  const files = inspectWithPythonZipfile(await download.path());
  for (const file of [
    'index.html', 'first-five-minutes.html', 'course/topics/integrated-project-qa/lesson.html',
    'resources/project-drafts/read.html',
  ]) {
    const path = testInfo.outputPath('practice-sheet', file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, files.get(file)!, 'utf8');
  }
  const readerContext = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const reader = await readerContext.newPage();
    await reader.goto(pathToFileURL(testInfo.outputPath('practice-sheet', 'index.html')).href);
    await reader.getByRole('link', { name: 'جرّب المسار في ٥ دقايق' }).press('Enter');
    await expect(reader).toHaveURL(/first-five-minutes\.html$/);
    await expect(reader.getByRole('heading', { level: 1 })).toHaveText('جرّب المسار في ٥ دقايق');
    await expect(reader.getByText(/مش علامة ولا دليل على نجاح الاختبار/)).toBeVisible();
    await expect(reader.getByRole('textbox')).toHaveCount(0);

    const details = reader.locator('details');
    await expect(details).not.toHaveAttribute('open', '');
    await details.locator('summary').press('Enter');
    await expect(details.locator('summary')).toBeFocused();
    await expect(details).toHaveAttribute('open', '');
    await expect(details).toContainText('QA-07: Not Run');
    const breadcrumb = reader.locator('.print-only');
    await expect(breadcrumb).toBeHidden();
    await expect(reader.locator('dd')).toHaveCount(5);
    // Chromium's print layout hides the worked answer even if already opened.
    await reader.emulateMedia({ media: 'print', colorScheme: 'light' });
    await expect(details).toBeHidden();
    await expect(reader.getByRole('link', { name: 'افتح المثال في الدرس المرفق' })).toBeHidden();
    await expect(reader.getByRole('heading', { name: '٢. اكتب سطر دليل' })).toBeVisible();
    await expect(breadcrumb).toBeVisible();
    await expect(breadcrumb).toContainText('index.html');
    await expect(breadcrumb).toContainText('جرّب المسار في ٥ دقايق');
    await expect(breadcrumb).toContainText('اكشف مثالًا للجواب بعد المحاولة');
    for (const line of await reader.locator('dd').all()) {
      expect((await line.boundingBox())!.height).toBeGreaterThanOrEqual(24);
    }
    await reader.pdf({ path: testInfo.outputPath('practice-sheet-a4.pdf'), preferCSSPageSize: true, printBackground: false });
    await reader.emulateMedia({ media: 'screen' });

    await reader.getByRole('link', { name: 'افتح المثال في الدرس المرفق' }).press('Enter');
    await expect(reader).toHaveURL(/integrated-project-qa\/lesson\.html#qa-filtered-test-evidence$/);
    await expect(reader.getByRole('heading', { name: /١٢ اختبار نجحوا/ })).toBeInViewport();
    await reader.goBack();
    await reader.getByRole('link', { name: 'افتح مسودة نتائج الاختبارات من الحزمة' }).press('Enter');
    await expect(reader).toHaveURL(/project-drafts\/read\.html#starter-test-results$/);
    await expect(reader.getByRole('region', { name: 'نتائج الاختبارات', exact: true }).getByRole('heading')).toBeInViewport();
    await reader.goBack();
    await reader.getByRole('link', { name: 'ارجع لفهرس مواد المسار' }).press('Enter');
    await expect(reader.getByRole('heading', { level: 1 })).toHaveText('فهرس مواد المسار');
    // Follow the printed path from the extracted index back to the solution.
    await reader.getByRole('link', { name: 'جرّب المسار في ٥ دقايق' }).press('Enter');
    const answerToggle = reader.getByText('اكشف مثالًا للجواب بعد المحاولة', { exact: true });
    await answerToggle.press('Enter');
    await expect(reader.getByText('QA-07: Not Run', { exact: true })).toBeVisible();
  } finally {
    await readerContext.close();
  }
});

test('the learner sees a sharing choice before the private archive on a 320px phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  let downloads = 0;
  page.on('download', () => { downloads += 1; });
  await page.goto('/dashboard');
  const choices = page.getByRole('region', { name: 'أي حزمة بدك تنزّل؟' });
  await expect(choices.getByRole('heading', { name: 'مواد للمشاركة', exact: true })).toBeVisible();
  await expect(choices.getByRole('heading', { name: 'نسخة لسجلاتك الخاصة', exact: true })).toBeVisible();
  const materials = choices.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true });
  const personal = choices.getByRole('button', { name: 'تنزيل الحزمة مع سجلاتي', exact: true });
  await expect(personal).toBeEnabled();
  await expect(materials).toHaveAccessibleDescription(/ملفات المختبرات وحزم مصادر البناء، بدون سجلاتك أو تخصيصاتك/);
  await expect(materials).toHaveAccessibleDescription(/أدوات التشغيل والمكتبات مش مرفقة/);
  await expect(personal).toHaveAccessibleDescription(/مش مزامنة أو استعادة/);
  await expect(materials).toHaveAccessibleDescription(/ai-agents-course-materials-/);
  await expect(personal).toHaveAccessibleDescription(/ai-agents-learning-/);
  await expect(choices.locator('bdi[dir="ltr"]')).toHaveText(['ai-agents-course-materials-', 'ai-agents-learning-']);
  await expect(choices.getByRole('link', { name: 'افتح دليل تنزيل ملخّص ورشة البداية', exact: true })).toHaveAttribute('href','/learn/production/start#workshop-export-guide');
  await expect(choices.getByRole('link', { name: 'افتح مواد مقارنة الموديلات', exact: true })).toHaveAttribute('href','/learn/training-files#model-comparison-materials');
  await materials.focus();
  for (const next of [
    choices.getByRole('link', { name: 'ابحث باسم ملف التدريب', exact: true }),
    choices.getByRole('link', { name: 'اختَر ورقة دليل التقييم', exact: true }),
    choices.getByRole('link', { name: 'افتح فهرس القوالب المنفردة', exact: true }),
    choices.getByRole('link', { name: 'افتح فهرس ملفات المختبرات', exact: true }),
    choices.getByRole('link', { name: 'افتح مواد مقارنة الموديلات', exact: true }),
    choices.getByRole('link', { name: 'افتح فهرس مختبرات الإنتاج الإضافية', exact: true }),
    choices.getByRole('link', { name: 'ارجع لفهرس الدروس', exact: true }),
    choices.getByRole('link', { name: 'افتح مكتبة البرومبتات', exact: true }),
    choices.getByRole('link', { name: 'افتح مولّد الباك إند', exact: true }),
    choices.getByRole('link', { name: 'افتح دليل تنزيل ملخّص ورشة البداية', exact: true }),
    choices.getByRole('link', { name: 'افتح خيار المشاركة بدون سجلاتك', exact: true }),
    personal,
  ]) {
    await page.keyboard.press('Tab');
    await expect(next).toBeFocused();
  }
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test.describe('dashboard exports without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('both inactive downloads explain the limitation and point to working course materials', async ({ page }) => {
    await page.goto('/dashboard');
    const materials = page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true });
    const personal = page.getByRole('button', { name: 'تنزيل الحزمة مع سجلاتي', exact: true });
    await expect(materials).toBeDisabled();
    await expect(personal).toBeDisabled();
    const status = page.getByTestId('archive-readiness');
    await expect(status).toContainText('تنزيل الحزم يحتاج JavaScript');
    await expect(status).toContainText('فهرس القوالب أو المختبرات');
    await expect(status).toContainText('لتنزيل ملف واحد حتى بدون JavaScript');
    await expect(status).not.toContainText('جارٍ تحميل');
    await expect(page.getByTestId('scriptless-record-notice')).toContainText('مش إنها صفر');
    for (const id of ['recent-views', 'bookmarks', 'quizzes', 'checklists', 'assessments', 'badges']) {
      const section = page.getByTestId('section-' + id);
      await expect(section).toContainText('لم تُقرأ السجلات بعد. القراءة تحتاج JavaScript.');
      await expect(section).not.toContainText('تعذرت قراءة');
    }
    const badges = page.getByTestId('section-badges');
    await expect(badges).not.toContainText('لا توجد شارات ممنوحة');
    const bookmarks = page.getByTestId('metric-bookmarks');
    await expect(bookmarks).toContainText('—');
    await expect(bookmarks).toContainText('بحاجة إلى JavaScript');
    await expect(page.getByText('جارٍ تحميل السجلات المحلية.', { exact: true })).toHaveCount(0);
    await status.getByRole('link', { name: 'تفتح فهرس الدروس' }).press('Enter');
    await expect(page).toHaveURL(/\/#topics$/);
    await expect(page.locator('#topics')).toBeVisible();
  });
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(`individual worksheet navigation (scripts ${javaScriptEnabled})`, () => {
    test.use({ javaScriptEnabled, viewport: { width: 320, height: 780 } });
    test('the materials card leads to an exact individual worksheet without automatic downloads', async ({ page }) => {
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/dashboard#course-materials-download');
      const materials = page.getByRole('heading', { name: 'مواد للمشاركة', exact: true });
      await expect(materials).toBeFocused();
      const templates = materials.locator('..').getByRole('link', { name: 'افتح فهرس القوالب المنفردة', exact: true });
      await expect(templates).toHaveAccessibleDescription(/قالب واحد.*بدل الحزمة الكاملة/);
      expect((await templates.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await templates.press('Enter');
      await expect(page).toHaveURL('/templates#production-worksheets');
      const directory = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
      await expect(directory).toBeFocused();
      await directory.getByRole('link', { name: /توثيق أدلة الاختبار/ }).press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      const worksheet = page.locator('#qa-evidence-worksheet');
      await expect(worksheet).toBeFocused();
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled) await worksheet.press('Enter');
      await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();
      expect(downloads).toBe(0);
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 15000 }),
        panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('qa-evidence.md');
      expect(readFileSync(await download.path(), 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[15]);
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  });
}


for (const javaScriptEnabled of [true, false]) {
  test.describe(`individual lab navigation (scripts ${javaScriptEnabled})`, () => {
    test.use({ javaScriptEnabled, viewport: { width: 320, height: 780 } });

    test('the materials card opens one standalone file or source pack without downloading the course', async ({ page, context }) => {
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      const standalone = STANDALONE_PYTHON_LABS[0];
      for (const [i, lab] of [standalone, NEXT_LAYOUT_SOURCE_PACK].entries()) {
        await page.goto('/dashboard#course-materials-download');
        const materials = page.getByRole('heading', { name: 'مواد للمشاركة', exact: true });
        await expect(materials).toBeFocused();
        const index = materials.locator('..').getByRole('link', { name: 'افتح فهرس ملفات المختبرات', exact: true });
        await expect(index).toHaveAccessibleDescription(/ملف مختبر واحد.*بدل الحزمة الكاملة.*لا تعمل تلقائيًا/);
        const box = (await index.boundingBox())!;
        expect(box.width).toBeGreaterThanOrEqual(44);
        expect(box.height).toBeGreaterThanOrEqual(44);
        await index.press('Enter');
        await expect(page).toHaveURL('/learn#learn-local-labs');
        const directory = page.locator('#learn-local-labs');
        await expect(directory).toBeFocused();
        const choice = page.locator('#' + localLabDirectoryLinkId(lab.slug));
        await expect(choice.locator('..').locator('[data-lab-file-kind]')).toHaveAttribute('data-lab-file-kind', i === 0 ? 'download' : 'pack');
        await expect(choice).toHaveAccessibleDescription(new RegExp(lab.filename.replace('.', '\\.')));
        expect(downloads).toBe(i);
        await choice.press('Enter');
        await expect(page).toHaveURL('/learn/' + lab.slug + '#' + lab.anchor);
        await expect(page.locator('#' + lab.anchor)).toBeFocused();
        const section = page.locator(`[aria-labelledby="${lab.anchor}"]`);
        const link = section.getByRole('link', { name: (i === 0 ? 'تنزيل ملف المختبر: ' : 'تنزيل حزمة مصادر المختبر: ') + lab.filename, exact: true });
        await expect(link).toHaveAttribute('download', lab.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(downloads).toBe(i);
        await context.setOffline(true);
        try {
          const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
          expect(download.suggestedFilename()).toBe(lab.filename);
          if (i === 0) {
            expect(readFileSync(await download.path(), 'utf8')).toBe(await section.locator('pre code').textContent());
          } else {
            const files = inspectWithPythonZipfile(await download.path());
            expect([...files.keys()]).toEqual(['README.md', ...NEXT_LAYOUT_SOURCE_PACK.files.map(file => file.path)]);
            expect(files.get('README.md')).toBe(NEXT_LAYOUT_SOURCE_README);
            for (const [index, file] of NEXT_LAYOUT_SOURCE_PACK.files.entries()) {
              expect(files.get(file.path)).toBe(await section.locator('pre code').nth(index).textContent());
            }
          }
        } finally {
          await context.setOffline(false);
        }
        await expect(link).toBeFocused();
        expect(downloads).toBe(i + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    });
  });
}

test.describe('dashboard handoff exercises without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the sharing choice links to a usable Demo Day evidence check, not a download', async ({ page }) => {
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    await page.goto('/dashboard');
    const summary = page.getByText('شو جوّا حزمة التعلّم؟', { exact: true });
    await summary.press('Enter');
    const choices = summary.locator('..');
    await expect(choices).toContainText('مش دليل إنك نفّذت الاختبار');
    await expect(choices).toContainText('فكّ ضغط الحزمة كاملة');
    const materialsHelp = choices.locator('p').filter({ hasText: 'إذا نزّلت مواد المسار:' });
    await expect(materialsHelp.locator('bdi[dir="ltr"] code')).toHaveText('index.html');
    const personalHelp = choices.locator('p').filter({ hasText: 'إذا نزّلت الحزمة مع سجلاتك:' });
    await expect(personalHelp.locator('bdi[dir="ltr"] code')).toHaveText(['README.md', 'learner-data/activity-summary.md', 'learner-data/records.json']);
    await expect(personalHelp).toContainText('فهرس مواد المسار مش مرفق بهالحزمة');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(choices).toContainText('نقل الفهرس لحاله بيقطع روابط الملفات');
    await expect(choices).toContainText('الفيديوهات الخارجية فبتحتاج اتصالًا');
    const link = choices.getByRole('link', { name: 'راجع مثال مشاركة الدليل في يوم العرض' });
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL(/\/learn\/production\/20#demo-sharing-check$/);
    const check = page.locator('#demo-sharing-check');
    await expect(check).toBeInViewport();
    const details = check.locator('..');
    await expect(details).not.toHaveAttribute('open', '');
    await check.press('Enter');
    await expect(details).toHaveAttribute('open', '');
    await expect(details).toContainText('من حساب بصلاحيات المشاهد');
    await expect(details).toContainText('إخفاء التبويب ما بشيل البيانات');
    await expect(details).toContainText('من القيم المسموح مشاركتها فقط');
    await expect(details).toContainText('النتيجة والنسخة وحدود الفحص، بدون بيانات المشاركين');
    expect(downloads).toBe(0);
  });
});

test('the extracted materials archive links to exact Mermaid files without network or scripts', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const archivePath = await archive.path();
  const files = inspectWithPythonZipfile(archivePath);
  const root = testInfo.outputPath('mermaid-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', archivePath, root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const remoteRequests: string[] = [];
    reader.on('request', req => { if (/^https?:/.test(req.url())) remoteRequests.push(req.url()); });
    const base = 'course/topics/user-flow-modeling';
    const mainPath = pathToFileURL(`${root}/${base}/lesson.html`).href;
    await reader.goto(mainPath);
    const navig = reader.getByRole('navigation', { name: 'ملفات Mermaid المرفقة' });
    await expect(navig.getByRole('link')).toHaveCount(3);
    await expect(reader.getByRole('complementary', { name: 'مصادر مخططات الدرس' })).toContainText('ليست صورًا جاهزة');
    for (const [id, label] of [['architecture', 'بنية النظام'], ['flow', 'مسار العمليات'], ['sequence', 'تسلسل التفاعلات']]) {
      const link = navig.getByRole('link', { name: `افتح مصدر ${label} (${id}.mmd)`, exact: true });
      const destination = `diagrams/${id}.mmd`;
      await expect(link).toHaveAttribute('href', `./${destination}`);
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      const destinationUrl = new URL(destination, mainPath).href;
      const opened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'download' as const, file })),
        reader.waitForURL(destinationUrl, { timeout: 6000 }).then(() => ({ kind: 'document' as const })),
      ]);
      await link.press('Enter');
      const result = await opened;
      const expectedText = files.get(`${base}/${destination}`);
      if (result.kind === 'download') {
        expect(result.file.url()).toBe(destinationUrl);
        expect(result.file.suggestedFilename()).toBe(`${id}.mmd`);
        expect(readFileSync(await result.file.path(), 'utf8')).toBe(expectedText);
      } else {
        await expect(reader).toHaveURL(destinationUrl);
        expect(await reader.locator('body').textContent()).toContain(expectedText?.trim());
        await reader.goBack();
      }
      expect(readFileSync(`${root}/${base}/${destination}`, 'utf8')).toBe(expectedText);
    }
    await expect(reader).toHaveURL(mainPath);
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await reader.goto(pathToFileURL(`${root}/course/topics/discovery-grill-me/lesson.html`).href);
    await expect(navig).toHaveCount(0);
    await expect(reader.locator('a[href^="./diagrams/"]')).toHaveCount(0);
    expect(remoteRequests).toEqual([]);
  } finally {
    await context.close();
  }
});

test('saving an unchanged customization keeps old source provenance in the editor and personal ZIP', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const slug = 'prompt-01-grill-me-product-discovery';
  const key = 'ai-agents-prompt-customizations-v1';
  const text = 'UNIQUE SYNTHETIC CUSTOMIZATION FROM EDITION A';
  const record = { promptSlug: slug, text, sourceRevision: 'fnv1a-obsolete', updatedAt: '2026-10-20T10:00:00.000Z' };
  const raw = JSON.stringify({ schemaVersion: 1, records: { [slug]: record } });
  await page.goto(`/prompts/${slug}`);
  const currentOriginal = await page.getByLabel('نص البرومبت الأصلي', { exact: true }).textContent();
  await page.evaluate(({ key, raw }) => localStorage.setItem(key, raw), { key, raw });
  await page.reload();
  const warning = page.getByRole('status').filter({ hasText: 'تغير النص الأصلي منذ حفظ هذا التخصيص' });
  const editor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
  await expect(editor).toHaveValue(text);
  await expect(warning).toBeVisible();
  await page.getByRole('button', { name: 'حفظ التخصيص', exact: true }).press('Enter');
  expect(await page.evaluate(key => localStorage.getItem(key), key)).toBe(raw);
  await expect(page.getByRole('status').filter({ hasText: 'التخصيص محفوظ من قبل. ما تغيّر النص ولا مرجع الأصل.' })).toBeVisible();
  await expect(warning).toBeVisible();
  await page.reload();
  await expect(editor).toHaveValue(text);
  await expect(warning).toBeVisible();
  await page.goto('/dashboard');
  const files = await downloadDashboardArchive(page);
  const customizations = JSON.parse(files.get('prompts/customizations.json')!);
  expect(customizations.records).toContainEqual({ ...record, storageEvidence: 'durable-read', sourcePromptAvailable: true, sourceRevisionMatches: false });
  expect(files.get(`prompts/customized/${slug}.txt`)).toBe(text);
  expect(files.get(`prompts/original/${slug}.txt`)).toBe(currentOriginal);
  const [materials] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).press('Enter'),
  ]);
  const publicFiles = inspectWithPythonZipfile(await materials.path());
  expect(publicFiles.has(`prompts/customized/${slug}.txt`)).toBe(false);
  expect(publicFiles.has('prompts/customizations.json')).toBe(false);
  expect(publicFiles.get(`prompts/original/${slug}.txt`)).toBe(currentOriginal);
});

test('both dashboard ZIP actions ask the browser but do not confirm a suppressed download', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز');
  await page.evaluate(() => {
    document.addEventListener('click', event => {
      const link = event.target;
      if (link instanceof HTMLAnchorElement && link.download.startsWith('ai-agents-') && document.body.dataset.allowZip !== 'yes') {
        event.preventDefault();
        document.body.dataset.suppressedZip = link.download;
      }
    }, true);
  });
  const downloads: string[] = [];
  page.on('download', file => downloads.push(file.suggestedFilename()));
  const status = page.getByRole('status').first();
  for (const [id, filePrefix, requested] of [
    ['course-materials-export', 'ai-agents-course-materials-', 'طلبت تنزيل مواد المسار فقط'],
    ['learning-export', 'ai-agents-learning-', 'طلبت تنزيل حزمة سجلاتك الخاصة'],
  ]) {
    const button = page.getByTestId(id);
    await button.press('Enter');
    await expect(page.locator('body')).toHaveAttribute('data-suppressed-zip', new RegExp('^' + filePrefix));
    await expect(status).toContainText(requested);
    await expect(status).toContainText('تأكّد من اكتمال التنزيل في قائمة تنزيلات المتصفح.');
    await expect(status).toContainText('اسم الملف المقترح ممكن يتكرّر بنفس اليوم');
    await expect(status).toContainText('طابِق وقت المحاولة بدل الاعتماد على وجود ملف أقدم بالاسم نفسه');
    const filename = await page.locator('body').getAttribute('data-suppressed-zip');
    await expect(status).toContainText(filename!);
    await expect(status.locator('bdi[dir="ltr"] code').first()).toHaveText(filename!);
    await expect(status).toContainText('إذا اكتمل التنزيل، فكّ الضغط');
    if (id === 'learning-export') {
      await expect(status.locator('bdi[dir="ltr"] code').last()).toHaveText('README.md');
      await expect(status).not.toContainText('index.html');
      await expect(status).toContainText('راجع محتواها قبل مشاركتها');
      await expect(status).not.toContainText('مواد المسار فقط');
    } else {
      await expect(status).toContainText('بدون سجلاتك أو تخصيصات البرومبت');
      await expect(status).not.toContainText('حزمة سجلاتك الخاصة');
      await expect(status.locator('bdi[dir="ltr"] code').last()).toHaveText('index.html');
      await expect(status).not.toContainText('README.md');
    }
    await expect(button).toBeFocused();
    await expect(button).toBeEnabled();
  }
  expect(downloads).toEqual([]);
  await page.evaluate(() => { document.body.dataset.allowZip = 'yes'; });
  const [actual] = await Promise.all([page.waitForEvent('download'), page.getByTestId('learning-export').press('Enter')]);
  expect(actual.suggestedFilename()).toMatch(/^ai-agents-learning-[0-9]+\.zip$/);
  expect(inspectWithPythonZipfile(await actual.path()).has('learner-data/records.json')).toBe(true);
  await expect(status).toContainText('تأكّد من اكتمال التنزيل في قائمة تنزيلات المتصفح.');
  await expect(status).toContainText('طابِق وقت المحاولة');
  await expect(status).toContainText('طلبت تنزيل حزمة سجلاتك الخاصة');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the extracted archive index opens the selected summary separately from the full lesson', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('lesson summary archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    const index = pathToFileURL(`${root}/index.html`).href;
    await reader.goto(index);
    await reader.getByRole('navigation', { name: 'أقسام الحزمة' })
      .getByRole('link', { name: 'شو بيفتح بدون نت؟', exact: true }).press('Enter');
    const scope = reader.getByRole('complementary', { name: 'شو بيفتح بدون نت؟' });
    await expect(scope.getByRole('heading', { name: 'شو بيفتح بدون نت؟', exact: true })).toBeFocused();
    await expect(scope).toContainText('الحزمة ما بتولّد صور SVG');
    await expect(scope).toContainText('وجود رابط أو عنوان فيديو ما يعني إن المحتوى نفسه مرفق');
    await expect(scope).toContainText('المحاضرات التفاعلية نفسها بتفتح على الموقع');
    const repair = scope.getByText('فتح الفهرس، بس رابط الملف قال إنه مش موجود. شو أعمل؟', { exact: true });
    const guidance = repair.locator('..');
    await expect(guidance.getByRole('list')).toBeHidden();
    expect((await repair.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await repair.press('Enter');
    await expect(repair).toBeFocused();
    for (const text of ['مش من معاينة ملف ZIP', 'لا تستبدل مجلدًا فيه ملاحظاتك', 'إعادة فك الضغط ما بتضيفه']) {
      await expect(guidance).toContainText(text);
    }
    await guidance.getByRole('link', { name: 'ارجع لقائمة الدروس المرفقة' }).press('Enter');
    await expect(reader).toHaveURL(index + '#lessons');
    await expect(reader.getByRole('heading', { name: 'الدروس حسب مجموعات المسار' })).toBeFocused();
    const manifestLink = scope.getByRole('link', { name: /افتح قائمة الملفات وحدود التوفّر/ });
    expect((await manifestLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const manifestUrl = new URL('./resources/availability-manifest.json', index).href;
    await manifestLink.press('Enter');
    await expect(reader).toHaveURL(manifestUrl);
    const availability = JSON.parse(await reader.locator('pre').innerText());
    expect(availability.renderedDiagramFilesIncluded).toBe(false);
    expect(availability.includedTopicSummaries.some((item: { topicSlug: string }) => item.topicSlug === 'project-idea-mvp')).toBe(true);
    await reader.goto(index);
    const quickNumber = reader.getByRole('navigation', { name: 'أقسام الحزمة' }).getByRole('link', { name: 'أرقام المواضيع', exact: true });
    await quickNumber.press('Enter');
    await expect(reader).toHaveURL(index + '#archive-number-index');
    const numberSummary = reader.locator('#archive-number-index');
    await expect(numberSummary).toBeFocused();
    const numberNav = reader.getByRole('navigation', { name: 'اختصارات أرقام المواضيع المرفقة', includeHidden: true });
    await expect(numberNav).toBeHidden();
    await numberSummary.press('Enter');
    await expect(numberNav.getByRole('link')).toHaveCount(58);
    await expect(numberNav).toHaveAccessibleDescription(/مش أرقام محاضرات الإنتاج/);
    const shortcutChecks = await numberNav.getByRole('link').evaluateAll(links => links.map(link => ({
      number: link.textContent?.trim(),
      exists: document.querySelectorAll(link.getAttribute('href')!).length === 1,
      card: document.querySelector(link.getAttribute('href')!)?.closest('.archive-lesson-links') !== null,
    })));
    expect(shortcutChecks).toEqual(Array.from({ length: 58 }, (_, i) => ({
      number: String(i + 1).padStart(2, '0'), exists: true, card: true,
    })));
    for (const [number, slug] of [
      ['06', 'github-docs-collaboration'], ['20', 'screen-inventory'],
      ['39', 'postgresql-database-setup'], ['43', 'auth-permissions'], ['58', 'project-portfolio-entry'], ['01', 'project-idea-mvp'],
    ] as const) {
      const link = numberNav.getByRole('link', { name: new RegExp('^موضوع ' + number + ':') });
      const box = (await link.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(reader).toHaveURL(index + '#archive-lesson-' + slug);
      const row = reader.locator('#archive-lesson-' + slug);
      await expect(row).toBeFocused();
      await expect(row).toBeInViewport();
      await expect(row).toHaveAttribute('href', 'course/topics/' + slug + '/lesson.html');
      if (number !== '01') {
        await row.locator('xpath=ancestor::section[1]').getByRole('link', { name: 'ارجع لفهرس أرقام المواضيع' }).press('Enter');
        await expect(reader).toHaveURL(index + '#archive-number-index');
        await expect(numberSummary).toBeFocused();
        await expect(numberNav).toBeVisible();
      }
    }
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const group = reader.locator('section[aria-labelledby="group-01"]');
    const path = 'course/topics/project-idea-mvp';
    const full = group.locator(`a[href="${path}/lesson.html"]`);
    const title = (await full.textContent())!.trim();
    const summary = group.getByRole('link', { name: `ملخص Markdown: ${title}`, exact: true });
    await expect(summary).toHaveAttribute('href', `${path}/learning-summary.md`);
    for (const link of [full, summary]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await full.focus();
    await reader.keyboard.press('Tab');
    await expect(summary).toBeFocused();
    const destination = new URL(`${path}/learning-summary.md`, index).href;
    const opened = Promise.any([
      reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'file' as const, file })),
      reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ kind: 'page' as const })),
    ]);
    await reader.keyboard.press('Enter');
    const result = await opened;
    const content = readFileSync(`${root}/${path}/learning-summary.md`, 'utf8');
    expect(content).toContain('### خطوات التطبيق');
    expect(content).toContain('### المخرجات');
    if (result.kind === 'file') {
      expect(result.file.url()).toBe(destination);
      expect(readFileSync(await result.file.path(), 'utf8')).toBe(content);
    } else {
      await expect(reader).toHaveURL(destination);
      await reader.goBack();
    }
    await full.press('Enter');
    await expect(reader).toHaveURL(new URL(`${path}/lesson.html`, index).href);
    const returnToRow = reader.getByRole('navigation', { name: 'فهرس الحزمة', exact: true }).getByRole('link', { name: /^ارجع لنفس الدرس في الفهرس/ });
    expect((await returnToRow.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await returnToRow.press('Enter');
    await expect(reader).toHaveURL(index + '#archive-lesson-project-idea-mvp');
    await expect(full).toBeFocused();
    await expect(full).toBeInViewport();
    await reader.keyboard.press('Tab');
    await expect(summary).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await reader.goto(index);
    await reader.getByRole('navigation', { name: 'أقسام الحزمة' }).getByRole('link', { name: 'مسودات Markdown', exact: true }).press('Enter');
    const drafts = reader.getByRole('region', { name: 'مسودات Markdown', exact: true });
    await expect(drafts.getByRole('heading')).toBeFocused();
    await expect(drafts).toContainText('مش مجلدًا فكّيت ضغطه وضفت فيه ملاحظات أو أدلة خاصة');
    const draftSummary = drafts.locator('summary').filter({ hasText: /سياق المشروع.*PROJECT_CONTEXT[.]md/ });
    const draft = draftSummary.locator('..');
    await draftSummary.press('Enter');
    const filename = 'PROJECT_CONTEXT.md';
    const relativePath = 'resources/project-drafts/' + filename;
    const draftUrl = new URL(relativePath, index).href;
    const expectedDraft = readFileSync(`${root}/${relativePath}`, 'utf8');
    expect(await draft.locator('pre').textContent()).toBe(expectedDraft);

    async function assertLocalFile(link: ReturnType<typeof reader.getByRole>, href: string) {
      await expect(link).toHaveAttribute('href', href);
      await expect(link.locator('bdi[dir="ltr"]')).toHaveText(filename);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const opened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'file' as const, file })),
        reader.waitForURL(draftUrl, { timeout: 6000 }).then(() => ({ kind: 'page' as const })),
      ]);
      await link.press('Enter');
      const result = await opened;
      if (result.kind === 'file') {
        expect(result.file.url()).toBe(draftUrl);
        expect(readFileSync(await result.file.path(), 'utf8')).toBe(expectedDraft);
      } else {
        await expect(reader.locator('pre')).toHaveText(expectedDraft.trim());
      }
    }

    await assertLocalFile(draft.getByRole('link', { name: `افتح الملف المرفق: ${filename}`, exact: true }), './' + relativePath);
    await reader.goto(new URL('resources/project-drafts/read.html#starter-project-context', index).href);
    const readerDraft = reader.getByRole('region', { name: 'سياق المشروع', exact: true });
    await expect(readerDraft.getByRole('heading')).toBeFocused();
    await assertLocalFile(readerDraft.getByRole('link', { name: `افتح الملف المرفق: ${filename}`, exact: true }), './' + filename);
    expect(requests).toEqual([]);
  } finally {
    await context.close();
  }
});

test('personal export explains duplicate private text and links to the separate materials option without downloading', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const downloads: string[] = [];
  page.on('download', file => downloads.push(file.suggestedFilename()));
  await page.goto('/dashboard');
  const personal = page.getByRole('button', { name: 'تنزيل الحزمة مع سجلاتي' });
  await expect(personal).toHaveAccessibleDescription(/حذف ملف واحد بعد فك الضغط ما بيحوّل الحزمة الشخصية لمواد مشاركة/);
  const summary = page.getByText('شو جوّا حزمة التعلّم؟', { exact: true });
  await summary.press('Enter');
  const help = summary.locator('..');
  const privacy = help.locator('p').filter({ hasText: 'ليش حذف ملف البرومبت مش كفاية؟' });
  await expect(privacy.locator('bdi code')).toHaveText('learner-data/records.json');
  const safeOption = privacy.getByRole('link', { name: 'ارجع لخيار مواد المسار فقط' });
  expect((await safeOption.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await safeOption.press('Enter');
  await expect(page).toHaveURL('/dashboard#course-materials-download');
  await expect(page.locator('#course-materials-download')).toBeFocused();
  expect(downloads).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`a personal archive link offers a separate shareable option without downloading (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/dashboard#dashboard-personal-archive');
      const personal = page.getByRole('heading', { name: 'نسخة لسجلاتك الخاصة', exact: true });
      const alternate = personal.locator('..').getByRole('link', { name: 'افتح خيار المشاركة بدون سجلاتك', exact: true });
      await expect(alternate).toHaveAccessibleDescription(/بدون سجلاتك أو تخصيصاتك/);
      expect((await alternate.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await alternate.press('Enter');
      await expect(page).toHaveURL('/dashboard#course-materials-download');
      const materials = page.getByRole('heading', { name: 'مواد للمشاركة', exact: true });
      await expect(materials).toBeFocused();
      await expect(materials).toBeInViewport();
      const download = materials.locator('..').getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true });
      if (javaScriptEnabled) {
        await expect(download).toBeEnabled();
        await page.keyboard.press('Tab');
        await expect(download).toBeFocused();
      } else await expect(download).toBeDisabled();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

// Derive the expected inventory from the original authored HTML, NOT the
// generated archive, rendered reader, or production heading/index helper.
// A detached template is inert: no executable source, subresource loads, or
// running interactive widgets. Its HTML parser treats code text and comments
// as such. Pinned historical destinations below still cannot silently vanish.
async function inspectAuthoredExampleTargets(page: Page, html: string) {
  return page.evaluate(source => {
    const template = document.createElement('template');
    template.innerHTML = source;
    const content = template.content;
    const ids = new Map<string, number>();
    for (const element of content.querySelectorAll('[id]')) {
      ids.set(element.id, (ids.get(element.id) ?? 0) + 1);
    }
    const slots = new Map<string, number>();
    const comments = document.createTreeWalker(content, NodeFilter.SHOW_COMMENT);
    while (comments.nextNode()) {
      const match = comments.currentNode.nodeValue?.match(/^ reader-example-return:([a-z][a-z0-9_-]*) $/);
      if (match) slots.set(match[1], (slots.get(match[1]) ?? 0) + 1);
    }
    return [...content.querySelectorAll('h3[id], h4[id]')].flatMap(heading => {
      const id = heading.id;
      if (!/^[a-z][a-z0-9_-]*$/.test(id) || id.startsWith('reader-') || ids.get(id) !== 1) return [];
      const textNodes = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
      const parts: string[] = [];
      while (textNodes.nextNode()) parts.push(textNodes.currentNode.nodeValue ?? '');
      const label = parts.join(' ').replace(/\s+/g, ' ').trim();
      return label ? [{id,label,returnSlots:slots.get(id) ?? 0}] : [];
    });
  }, html);
}

for (const [kind, button] of [
  ['materials', 'تنزيل مواد المسار فقط'],
  ['personal', 'تنزيل الحزمة مع سجلاتي'],
] as const) {
test('extracted lessons have their own authored example index with native returns and no fictitious interactive targets: ' + kind, async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', {timeout:30000});
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: button, exact: true }).click(),
  ]);
  const root = testInfo.outputPath('authored examples archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    const lesson = (slug: string) => pathToFileURL(`${root}/course/topics/${slug}/lesson.html`).href;
    const pinnedExamples = [
      ['srs', ['srs-last-unit-example', 'srs-trace-evidence-title', 'srs-active-limit-local-lab', 'srs-missing-report-proof', 'srs-observation-case-proof']],
      ['postgresql-database-setup', ['postgres-uri-encoding-proof', 'postgres-tls-mode', 'postgres-provider-choice', 'postgres-target-check', 'migration-unique-local-lab', 'migration-default-unknown-proof']],
      ['python-backend-foundation', ['python-type-hints-lab', 'python-runtime-mode-proof']],
      ['react-components-state', ['react-search-response-order', 'react-list-key-identity', 'react-first-html-example', 'react-shortcut-readiness']],
      ['tailwind-css-responsive', ['tailwind-token-value-title', 'direction-padding-demo', 'rtl-isolated-reference-demo', 'tailwind-clipped-control-proof', 'tailwind-focus-order-proof']],
      ['nextjs-app-router', ['next-route-group-url', 'next-equipment-route-outcomes', 'next-navigation-state-example']],
      ['frontend-architecture-planning', ['frontend-task-readiness-example']],
      ['ui-ux-pro-max-review', ['ux-contrast-rounding-proof']],
      ['spec-kit-workflow', ['spec-kit-analysis-example-title', 'spec-change-impact-example', 'spec-trace-local-lab']],
      ['frontend-incremental-implementation', ['frontend-empty-vs-failure', 'frontend-catalog-local-lab', 'frontend-visible-selection-proof']],
      ['backend-architecture-api-contracts', ['api-field-update-contract', 'api-request-contract-proof', 'api-calendar-date-proof', 'api-no-content-example', 'api-pagination-insert-example', 'api-pagination-tie-local-lab', 'api-old-client-example']],
      ['django-backend', ['django-choices-constraint-proof']],
      ['fastapi-backend', ['fastapi-strict-contract-proof']],
      ['auth-permissions', ['signed-token-reading', 'auth-current-role-local-lab', 'auth-scoped-pages-proof', 'auth-cache-scope-proof']],
      ['services-selectors', ['services-transaction-rollback-lab', 'services-on-commit-proof']],
      ['frontend-backend-integration', ['integration-calendar-form-proof', 'fetch-status-local-lab', 'api-field-vs-conflict-title', 'api-field-error-title', 'api-state-conflict-title', 'integration-field-update-check', 'uncertain-write-title', 'api-replay-key-proof']],
      ['full-stack-journey-testing', ['test-proof-practice', 'test-results-example', 'test-rejection-snapshot-proof', 'test-fixture-isolation-proof', 'test-pipeline-status-proof']],
      ['database-performance-engineering', ['db-n-plus-one-example', 'db-query-count-lab', 'db-index-plan-proof', 'db-join-aggregate-proof']],
      ['redis-optional-infrastructure', ['redis-stale-example', 'cache-aside-clock-local-lab', 'cache-late-refill-proof']],
      ['integrated-project-qa', ['qa-filtered-test-evidence', 'qa-row-action-name-proof', 'qa-keyboard-issue-example']],
      ['docker-container-workflow', ['docker-build-vs-running', 'docker-volume-restart-title', 'docker-compose-config-proof']],
      ['linux-server-operations', ['linux-umask-local-lab', 'linux-parent-traversal-proof', 'linux-working-directory-proof']],
      ['vercel-frontend-deployment', ['next-public-build-proof']],
      ['netlify-frontend-deployment', ['netlify-deploy-identity-proof']],
      ['backend-database-deployment', ['expected-api-environment-title', 'backend-schema-readiness-proof', 'compatible-column-rename-title']],
      ['project-operations-runbook', ['runbook-log-trace-title', 'restore-drill-title', 'operations-restore-local-lab', 'backup-identity-proof', 'restore-target-probe-proof']],
      ['project-handoff-package', ['handoff-test-report-title', 'handoff-fresh-clone-title', 'handoff-clean-clone-proof', 'handoff-archive-attribute-proof', 'handoff-archive-name-case-proof', 'handoff-three-deliverables-title', 'handoff-course-or-project-title']],
      ['project-demo-day', ['demo-fallback-version-title', 'demo-repeatable-fixture-proof']],
      ['project-portfolio-entry', ['portfolio-benchmark-title', 'portfolio-latency-correctness-proof']],
    ] as const;
    const topics = getAllTopics();
    expect(topics).toHaveLength(58);
    const pinned = new Map<string, readonly string[]>(pinnedExamples);
    let checkedExamples = 0;
    let checkedReturns = 0;
    let checkedLessons = 0;
    for (const topic of topics) {
      const slug = topic.slug;
      const file = lesson(slug);
      await reader.goto(file);
      const expected = await inspectAuthoredExampleTargets(reader, topic.htmlContent);
      const ids = expected.map(example => example.id);
      const old = pinned.get(slug);
      if (old) {
        expect(ids.filter(id => old.includes(id)), slug + ': preserve historical destinations and order').toEqual(old);
      }
      checkedLessons++;
      if (!ids.length) {
        await expect(reader.locator('#archive-example-index'), slug + ': no fictitious index').toHaveCount(0);
        await expect(reader.locator('[id^="archive-example-link-"]')).toHaveCount(0);
        continue;
      }
      const index = reader.getByRole('complementary', { name: `أمثلة وتمارين مرفقة (${ids.length})` });
      const nav = index.getByRole('navigation', { name: 'أمثلة هذا الملف' });
      await expect(nav.getByRole('link'), slug + ': exact authored count').toHaveCount(ids.length);
      await expect(index).toContainText('فتح الرابط لا يشغّل كودًا أو يحفظ موضع القراءة');
      const links = await nav.getByRole('link').evaluateAll(nodes => nodes.map(node => ({
        href: node.getAttribute('href'), id: node.id,
        label: node.textContent?.replace(/\s+/g, ' ').trim(),
      })));
      expect(links, slug + ': source inventory matched exactly').toEqual(expected.map(({id,label}) => ({
        href:'#'+id, id:'archive-example-link-'+id, label,
      })));
      for (const {id, returnSlots} of expected) {
        checkedExamples++;
        expect(returnSlots, slug + '#' + id + ': duplicate authored return slot').toBeLessThanOrEqual(1);
        const link = nav.locator(`#archive-example-link-${id}`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(reader).toHaveURL(file + '#' + id);
        const heading = reader.locator('#' + id);
        await expect(heading).toHaveCount(1);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        if (returnSlots === 1) {
          checkedReturns++;
          const back = heading.locator('..').getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true });
          await expect(back).toHaveCount(1);
          await expect(back).toHaveAttribute('href', '#archive-example-link-' + id);
          expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await back.press('Enter');
          await expect(reader).toHaveURL(file + '#archive-example-link-' + id);
          await expect(link).toBeFocused();
          await expect(link).toBeInViewport();
        } else {
          await expect(reader.locator('article a[href="#archive-example-link-' + id + '"]')).toHaveCount(0);
          await reader.getByRole('link', { name: 'ارجع لفهرس أمثلة هذا الملف', exact: true }).press('Enter');
          await expect(reader).toHaveURL(file + '#archive-example-index');
          await expect(index.getByRole('heading')).toBeFocused();
        }
      }
      if (slug === 'project-portfolio-entry') {
        const example = reader.locator('#portfolio-latency-correctness-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('24/30 حالة صحيحة');
        await expect(example.locator('pre code')).toContainText('status == 200 and item == expected_item');
      }
      if (slug === 'project-demo-day') {
        const example = reader.locator('#demo-repeatable-fixture-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('DEMO-2-1 accepted');
        await expect(example.locator('pre code')).toContainText('fixture = freshFixture()');
      }
      if (slug === 'project-handoff-package') {
        const example = reader.locator('#handoff-clean-clone-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('النسخة الأولى بقيت على معرّفها السابق');
        await expect(example.locator('pre code')).toContainText('first clone exact commit: report missing');
      }
      if (slug === 'project-operations-runbook') {
        const example = reader.locator('#backup-identity-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('integrity=ok | count=2 | match=False');
        await expect(example.locator('pre code')).toContainText('assert not restored.exists()');
      }
      if (slug === 'backend-database-deployment') {
        const example = reader.locator('#backend-schema-readiness-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('الجدول موجود، لكن العمود status غير موجود');
        await expect(example.locator('pre code')).toContainText('PRAGMA query_only = ON');
      }
      if (slug === 'netlify-frontend-deployment') {
        const example = reader.locator('#netlify-deploy-identity-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('المعاينة ما زالت 200 من A/c1');
        await expect(example.locator('pre code')).toContainText('production unchanged');
        await reader.getByRole('link', { name: 'مختبر Next.js المحلي لقيمة البناء' }).press('Enter');
        await expect(reader).toHaveURL(lesson('vercel-frontend-deployment') + '#next-public-build-proof');
        await expect(reader.locator('#next-public-build-proof')).toBeFocused();
        await reader.goto(file);
      }
      if (slug === 'vercel-frontend-deployment') {
        const example = reader.locator('#next-public-build-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('ليست قيمة أمر التشغيل');
        await expect(example.locator('pre code').first()).toContainText('process.env.NEXT_PUBLIC_LAB_TARGET');
      }
      if (slug === 'linux-server-operations') {
        const example = reader.locator('#linux-parent-traversal-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('400: list=ok, open=denied');
        await expect(example.locator('pre code')).toContainText('parent.chmod(0o700)');
      }
      if (slug === 'docker-container-workflow') {
        const example = reader.locator('#docker-compose-config-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('المضيف 8181 بدل 8081');
        await expect(example.locator('pre code')).toContainText('LAB_PORT:?set LAB_PORT');
      }
      if (slug === 'integrated-project-qa') {
        const example = reader.locator('#qa-row-action-name-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('في الفحص العام بالاسم يوجد تطابقان');
        await expect(example.locator('pre code')).toContainText('aria-labelledby="action-2 cam-2"');
      }
      if (slug === 'redis-optional-infrastructure') {
        const example = reader.locator('#cache-late-refill-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('المفتاح القديم ما زال موجودًا');
        await expect(example.locator('pre code')).toContainText('removed = cache.pop(a_key)');
      }
      if (slug === 'database-performance-engineering') {
        const example = reader.locator('#db-index-plan-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('خطوة الترتيب المؤقت تبقى');
        await expect(example.locator('pre code')).toContainText('assert rows == expected');
      }
      if (slug === 'full-stack-journey-testing') {
        const example = reader.locator('#test-rejection-snapshot-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('الاختبار الضعيف نجح رغم الخلل');
        await expect(example.locator('pre code')).toContainText('assert snapshot(db) == before');
      }
      if (slug === 'frontend-backend-integration') {
        const example = reader.locator('#api-replay-key-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('المفتاح الجديد قد ينشئ عملية ثانية');
        await expect(example.locator('pre code')).toContainText('same key + changed body: 409 | original remains');
      }
      if (slug === 'services-selectors') {
        const example = reader.locator('#services-on-commit-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('لا تعاود تنفيذ عملية الحفظ');
        await expect(example.locator('pre code')).toContainText('callback failure: committed row remains');
      }
      if (slug === 'auth-permissions') {
        const example = reader.locator('#auth-scoped-pages-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('نفس رمز وجسم 404');
        await expect(example.locator('pre code')).toContainText('"total": len(scoped)');
      }
      if (slug === 'fastapi-backend') {
        const example = reader.locator('#fastapi-strict-contract-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('المرن 200، والصارم 422');
        await expect(example.locator('pre code')).toContainText('assert called[before:]');
      }
      if (slug === 'django-backend') {
        const example = reader.locator('#django-choices-constraint-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('دون فحص النموذج');
        await expect(example.locator('pre code')).toContainText('"NAME": ":memory:"');
      }
      if (slug === 'backend-architecture-api-contracts') {
        const example = reader.locator('#api-request-contract-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('كل رفض ينتج');
        await expect(example.locator('pre code')).toContainText('assert draft is None');
      }
      if (slug === 'postgresql-database-setup') {
        const uri = reader.locator('#postgres-uri-encoding-proof').locator('..');
        await uri.locator(':scope > details > summary').press('Enter');
        await expect(uri.locator(':scope > details')).toContainText('لا تطبع الرابط الكامل');
        await expect(uri.locator('pre code')).toContainText('explicit URI: unchanged');
      }
      if (slug === 'python-backend-foundation') {
        const example = reader.locator('#python-runtime-mode-proof').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('لا تستنتج الوضع الفعلي من قراءة الملف وحده');
        await expect(example.locator('pre code')).toContainText('DEBUG must be disabled in production');
      }
      if (slug === 'frontend-incremental-implementation') {
        const example = reader.locator('#frontend-empty-vs-failure').locator('..');
        await expect(example.locator('.archive-online-reference')).toContainText('/learn/frontend-incremental-implementation#frontend-catalog-practice');
        await expect(example.getByRole('link', { name: 'جرّب الحالات التمثيلية في الموقع' })).toHaveCount(0);
        await example.getByText('راجع الحالة الثالثة', { exact: true }).press('Enter');
        await expect(example.locator('details').last()).toContainText('لا تحوّل فشل الطلب إلى قائمة فارغة');
      }
      if (slug === 'spec-kit-workflow') {
        const example = reader.locator('#spec-change-impact-example').locator('..');
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('V2 لم يُشغّل بعد');
        const source = example.locator('pre code');
        await expect(source).toContainText('Historical evidence / revision:');
        await expect(source).toContainText('Status: Not Run');
        await expect(source).not.toContainText('BH-01');
      }
      if (slug === 'ui-ux-pro-max-review') {
        const example = reader.locator('#ux-contrast-rounding-proof').locator('..');
        await expect(example.locator('[data-ux-contrast-sample]')).toHaveCount(4);
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details')).toContainText('4.4781:1');
        await expect(example.locator(':scope > details')).toContainText('4.5422:1');
        await expect(example.locator('pre code')).toContainText('ratio >= 4.5');
      }
      if (slug === 'frontend-architecture-planning') {
        const example = reader.locator('#frontend-task-readiness-example').locator('..');
        const answer = example.locator(':scope > details');
        await expect(answer).not.toHaveAttribute('open', '');
        await answer.locator('summary').press('Enter');
        await expect(answer).toContainText('المهمة 03 غير جاهزة.');
        await expect(answer.locator('ul')).toContainText('لم يُشغّل');
        const source = await example.locator('pre code').textContent();
        expect(source).toContain('contract-review-stale');
        const directory = testInfo.outputPath('readiness-training');
        mkdirSync(directory, { recursive: true });
        const filename = directory + '/task_readiness_lab.py';
        writeFileSync(filename, source!, 'utf8');
        const run = spawnSync('python3', [filename], {
          cwd: directory, encoding: 'utf8', timeout: 5000,
          env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, PYTHONNOUSERSITE: '1' },
        });
        expect(run.status, run.stderr).toBe(0);
        expect(run.stdout.trim().split('\n')).toEqual([
          'Missing field blocked missing:status,contract-review-unconfirmed card-tests=not-run',
          'Fields only blocked contract-review-unconfirmed card-tests=not-run',
          'Old review blocked contract-review-stale card-tests=not-run',
          'Prerequisite pending blocked TASK-FE-01-not-confirmed card-tests=not-run',
          'Unknown fields blocked contract-fields-unknown card-tests=not-run',
          'Unknown revision blocked contract-revision-unknown card-tests=not-run',
          'Current accepted inputs ready-to-start - card-tests=not-run',
          'No declarations blocked contract-declarations-unknown card-tests=not-run',
          'Unknown quantity declaration blocked declaration-unknown:availableQuantity card-tests=not-run',
          'Quantity text blocked declaration-mismatch:availableQuantity card-tests=not-run',
          'Quantity boxes blocked declaration-mismatch:availableQuantity card-tests=not-run',
          'Different status vocabulary blocked declaration-mismatch:status card-tests=not-run',
          'Matching but old review blocked contract-review-stale card-tests=not-run',
          'Matching declarations ready-to-start - card-tests=not-run',
        ]);
      }
      if (slug === 'nextjs-app-router') {
        const example = reader.locator('#next-navigation-state-example').locator('..');
        await expect(example.locator('.archive-online-reference')).toContainText('/learn/nextjs-navigation-practice/one');
        const blocks = example.locator('.code-container');
        await expect(blocks.locator('.code-lang')).toHaveText([
          'app/layout-lab/Counter.jsx', 'app/layout-lab/layout.jsx',
          'app/layout-lab/one/page.jsx', 'app/layout-lab/two/page.jsx',
        ]);
        await expect(blocks.nth(0).locator('pre code')).toContainText('useState(0)');
        await expect(blocks.nth(1).locator('pre code')).toContainText('Counter label="التخطيط"');
        await expect(blocks.nth(2).locator('pre code')).toContainText('<Link href="/layout-lab/two"');
        await expect(blocks.nth(3).locator('pre code')).toContainText('<a href="/layout-lab/one"');
        const fileMap = example.getByRole('navigation', { name: 'خريطة ملفات مختبر التنقل' });
        await expect(fileMap.getByRole('link')).toHaveCount(4);
        const names = new Set<string>();
        for (const [i, filename] of ['app/layout-lab/Counter.jsx', 'app/layout-lab/layout.jsx',
          'app/layout-lab/one/page.jsx', 'app/layout-lab/two/page.jsx'].entries()) {
          const key = ['counter', 'layout', 'one', 'two'][i];
          const fileLink = fileMap.getByRole('link', { name: filename, exact: true });
          expect((await fileLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await fileLink.press('Enter');
          await expect(reader).toHaveURL(file + '#next-layout-file-' + key);
          await expect(reader.locator('#next-layout-file-' + key)).toBeFocused();
          await expect(reader.locator('#next-layout-file-' + key)).toBeInViewport();
          const details = blocks.nth(i).locator('.archive-keyboard-copy');
          const copyLabel = details.locator('summary');
          const position = (await copyLabel.textContent())!.match(/تحديد المقطع (\d+)/)![1];
          const summaryName = 'تحديد المقطع ' + position + ' للنسخ بالكيبورد · ' + filename;
          const fieldName = 'نص المقطع ' + position + ' للنسخ اليدوي · ' + filename;
          names.add(fieldName);
          await expect(copyLabel).toHaveAccessibleName(summaryName);
          expect((await copyLabel.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          const field = details.getByRole('textbox', { name: fieldName, exact: true });
          await expect(field).toBeHidden();
          await copyLabel.press('Enter');
          await expect(copyLabel).toBeFocused();
          await reader.keyboard.press('Tab');
          await expect(field).toBeFocused();
          await expect(field).toHaveAttribute('readonly', '');
          await field.press('Control+a');
          const source = await blocks.nth(i).locator('pre code').textContent();
          expect(await field.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(source);
          await copyLabel.press('Enter');
          await expect(field).toBeHidden();
          const back = example.getByRole('link', { name: 'ارجع لنفس الملف في الخريطة: ' + filename, exact: true });
          expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await back.press('Enter');
          await expect(reader).toHaveURL(file + '#next-layout-file-link-' + key);
          await expect(fileLink).toBeFocused();
          await expect(fileLink).toBeInViewport();
        }
        expect(names.size).toBe(4);
        await expect(example.getByRole('link', { name: 'افتح مختبر التنقل الفعلي (يحتاج اتصالًا)' })).toHaveCount(0);
        await example.locator(':scope > details > summary').press('Enter');
        await expect(example.locator(':scope > details ul')).toContainText('عداد التخطيط 1');
      }
      if (slug === 'tailwind-css-responsive') {
        const exercise = reader.locator('#tailwind-focus-order-proof').locator('..');
        // Save the actual extracted HTML source, then open it as an independent local page.
        const source = await exercise.locator('pre code').textContent();
        expect(source).toContain('<!doctype html>');
        expect(source).not.toMatch(/<script|https?:\/\//i);
        const practiceFile = testInfo.outputPath('focus_order_lab.html');
        writeFileSync(practiceFile, source!, 'utf8');
        const practiceUrl = pathToFileURL(practiceFile).href;
        const practice = await context.newPage();
        practice.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
        try {
          for (const width of [320, 1024]) {
            await practice.setViewportSize({ width, height: 800 });
            await practice.goto(practiceUrl);
            await expect(practice.getByRole('heading', { name: 'ترتيب العرض والتركيز', exact: true })).toBeVisible();
            for (const [mode, firstAtRight] of [['معكوس', false], ['متوافق', true]] as const) {
              const nav = practice.getByRole('navigation', { name: 'تدريب ترتيب ' + mode });
              const one = nav.getByRole('link', { name: '١ اقرأ الطلب' });
              const two = nav.getByRole('link', { name: '٢ اقرأ القرار' });
              const firstBox = (await one.boundingBox())!;
              const secondBox = (await two.boundingBox())!;
              expect(firstBox.x > secondBox.x).toBe(firstAtRight);
              for (const box of [firstBox, secondBox]) {
                expect(box.width).toBeGreaterThanOrEqual(44);
                expect(box.height).toBeGreaterThanOrEqual(44);
              }
              await one.focus();
              await practice.keyboard.press('Tab');
              await expect(two).toBeFocused();
              await practice.keyboard.press('Shift+Tab');
              await expect(one).toBeFocused();
              await one.press('Enter');
              await expect(practice).toHaveURL(practiceUrl + '#request');
              await expect(practice.getByRole('heading', { name: '١. نص الطلب التدريبي' })).toBeFocused();
              await two.press('Enter');
              await expect(practice).toHaveURL(practiceUrl + '#decision');
              await expect(practice.getByRole('heading', { name: '٢. نص القرار التدريبي' })).toBeFocused();
            }
            expect(await practice.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
            await expect(practice.locator('script')).toHaveCount(0);
          }
        } finally { await practice.close(); }
        for (const [mode, firstAtRight] of [['معكوس', false], ['متوافق', true]] as const) {
          const nav = exercise.getByRole('navigation', { name: 'تدريب ترتيب ' + mode });
          const first = nav.getByRole('link', { name: '١ اقرأ الطلب' });
          const second = nav.getByRole('link', { name: '٢ اقرأ القرار' });
          expect((await first.boundingBox())!.x > (await second.boundingBox())!.x).toBe(firstAtRight);
          await first.focus();
          await reader.keyboard.press('Tab');
          await expect(second).toBeFocused();
          await second.press('Enter');
          await expect(reader).toHaveURL(file + '#tailwind-order-read-decision');
          await expect(reader.locator('#tailwind-order-read-decision')).toBeFocused();
        }
      }
      if (slug === 'react-components-state') {
        const lab = reader.locator('#react-list-key-identity').locator('..');
        await expect(lab.locator('pre code').last()).toContainText('export default function Page()');
        await expect(lab.locator('pre code').last()).toContainText('key={byId ? item.id : index}');
        await expect(lab).toContainText('قراءة النسخة المستخرجة من ZIP لا تشغّل JSX');
        for (const id of ['react-search-practice', 'react-row-key-practice']) {
          await expect(reader.locator(`a[href="#${id}"]`)).toHaveCount(0);
          await expect(reader.locator('.archive-online-reference').filter({ hasText: '/learn/react-components-state#' + id })).toHaveCount(1);
        }
      }
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await reader.emulateMedia({ media: 'print' });
      await expect(index).toBeHidden();
      await expect(reader.locator('#' + ids[0])).toBeVisible();
      await reader.emulateMedia({ media: 'screen' });
    }
    expect(checkedLessons).toBe(58);
    expect(checkedExamples).toBeGreaterThanOrEqual(pinnedExamples.reduce((sum, [, ids]) => sum + ids.length, 0));
    expect(checkedReturns).toBeGreaterThanOrEqual(90);
    console.log(`${kind}: reviewed ${checkedLessons} archived lessons, ${checkedExamples} exact authored destinations, ${checkedReturns} native per-example returns.`);
    expect(requests).toEqual([]);
  } finally {
    await context.close();
  }
});
}

test('a personal archive rechecks topic storage at download time without writing or claiming stale history is available', async ({ page }) => {
  const history = 'engineering_guide_recently_viewed', favorites = 'engineering_guide_bookmarks';
  await page.addInitScript(([h, f]) => {
    localStorage.setItem(h, '["project-idea-mvp","topic-04"]');
    localStorage.setItem(f, '["discovery-grill-me"]');
  }, [history, favorites]);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  await expect(page.getByTestId('section-recent-views')).toContainText('اختيار فكرة المشروع وتحديد MVP');
  await page.evaluate(([h, f]) => {
    const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
    Reflect.set(window, '__topicExportProbe', { reads: [], writes: [], blockHistory: true, focusEvents: 0, visibilityEvents: 0 });
    const probe = () => Reflect.get(window, '__topicExportProbe');
    Storage.prototype.getItem = function (key) {
      if (key === h || key === f) probe().reads.push(key);
      if (key === h && probe().blockHistory) throw new DOMException('Synthetic late read failure', 'SecurityError');
      return get.call(this, key);
    };
    Storage.prototype.setItem = function (key, value) {
      if (key === h || key === f) probe().writes.push(key);
      set.call(this, key, value);
    };
    window.addEventListener('focus', () => probe().focusEvents++);
    document.addEventListener('visibilitychange', () => probe().visibilityEvents++);
  }, [history, favorites]);

  const [materials] = await Promise.all([page.waitForEvent('download'), page.getByTestId('course-materials-export').press('Enter')]);
  const publicFiles = inspectWithPythonZipfile((await materials.path())!);
  expect(publicFiles.has('learner-data/records.json')).toBe(false);
  expect(await page.evaluate(() => Reflect.get(window, '__topicExportProbe'))).toMatchObject({ reads: [], writes: [], focusEvents: 0, visibilityEvents: 0 });

  const files = await downloadDashboardArchive(page);
  const manifest = JSON.parse(files.get('manifest.json')!);
  const records = JSON.parse(files.get('learner-data/records.json')!);
  const summary = files.get('learner-data/activity-summary.md')!;
  expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
  expect(manifest.recordStorageStatus.recentlyViewed).toBe('read-error');
  expect(records.storageStatus.recentlyViewed).toBe('read-error');
  expect(records.recentlyViewed).toEqual(['project-idea-mvp', 'topic-04']);
  expect(records.storageStatus.bookmarks).toBe('available');
  expect(records.bookmarks).toEqual(['discovery-grill-me']);
  expect(summary).toContain('recentlyViewed: read-error');
  expect(summary).toContain('bookmarks: available');
  expect(summary).toContain('غير مؤكدة (read-error)');
  const probe = await page.evaluate(() => Reflect.get(window, '__topicExportProbe'));
  expect(probe.reads).toEqual(expect.arrayContaining([history, favorites]));
  expect(probe.writes).toEqual([]);
  expect(probe.focusEvents).toBe(0);
  expect(probe.visibilityEvents).toBe(0);

  // Same-tab storage changes without a reload or a storage/focus event.
  await page.evaluate(key => {
    const probe = Reflect.get(window, '__topicExportProbe');
    probe.blockHistory = false;
    localStorage.setItem(key, '["prd-specification","topic-04"]');
    probe.reads = [];
    probe.writes = [];
  }, history);
  const recovered = await downloadDashboardArchive(page);
  const recoveredManifest = JSON.parse(recovered.get('manifest.json')!);
  const recoveredRecords = JSON.parse(recovered.get('learner-data/records.json')!);
  expect(recoveredManifest.recordStorageStatus.recentlyViewed).toBe('available');
  expect(recoveredRecords.recentlyViewed).toEqual(['prd-specification', 'topic-04']);
  expect(recoveredRecords.bookmarks).toEqual(['discovery-grill-me']);
  expect(await page.evaluate(() => Reflect.get(window, '__topicExportProbe'))).toMatchObject({ writes: [], focusEvents: 0, visibilityEvents: 0 });
});

test('personal export includes an unconfirmed pending visit without retrying its write', async ({ page }) => {
  const history = 'engineering_guide_recently_viewed', favorites = 'engineering_guide_bookmarks';
  await page.addInitScript(([h, f]) => {
    localStorage.setItem(h, '["topic-04"]');
    localStorage.setItem(f, '["discovery-grill-me"]');
    const set = Storage.prototype.setItem;
    Reflect.set(window, '__archivePendingHistory', { blocked: true, writes: [] });
    Storage.prototype.setItem = function (key, value) {
      const probe = Reflect.get(window, '__archivePendingHistory');
      if (key === h || key === f) probe.writes.push(key);
      if (key === h && probe.blocked) throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
      set.call(this, key, value);
    };
  }, [history, favorites]);
  await page.goto('/');
  const card = page.locator('article.topic-card').filter({ has: page.locator('[data-catalog-result="project-idea-mvp:title"]') });
  const previewButton = card.getByRole('button', { name: 'معاينة سريعة', exact: true });
  await previewButton.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page.getByRole('status', { name: 'حالة سجل القراءات', exact: true })).toContainText('تعذّر تأكيد حفظ آخر تغيير');
  expect(await page.evaluate(k => localStorage.getItem(k), history)).toBe('["topic-04"]');

  await page.getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ }).click();
  await page.getByRole('banner').getByRole('link', { name: /لوحة التقدم/ }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  await expect(page.getByTestId('section-recent-views')).toContainText('اختيار فكرة المشروع وتحديد MVP');
  // Restore storage access but do not trigger any retry or window focus.
  await page.evaluate(() => {
    const probe = Reflect.get(window, '__archivePendingHistory');
    probe.blocked = false;
    probe.writes = [];
  });
  const files = await downloadDashboardArchive(page);
  const manifest = JSON.parse(files.get('manifest.json')!);
  const records = JSON.parse(files.get('learner-data/records.json')!);
  expect(manifest.recordStorageStatus.recentlyViewed).toBe('write-error');
  expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
  expect(records.recentlyViewed).toEqual(['project-idea-mvp', 'topic-04']);
  expect(records.storageStatus.bookmarks).toBe('available');
  expect(records.bookmarks).toEqual(['discovery-grill-me']);
  expect(files.get('learner-data/activity-summary.md')).toContain('غير مؤكدة (write-error)');
  expect(await page.evaluate(([h, f]) => [localStorage.getItem(h), localStorage.getItem(f)], [history, favorites])).toEqual(['["topic-04"]', '["discovery-grill-me"]']);
  expect(await page.evaluate(() => Reflect.get(window, '__archivePendingHistory').writes)).toEqual([]);

  // An independent normal recovery may persist the pending visit afterwards.
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect.poll(() => page.evaluate(k => JSON.parse(localStorage.getItem(k) || '[]'), history)).toEqual(['project-idea-mvp', 'topic-04']);
});

test('personal export does not silently commit a pending prompt customization', async ({ page }) => {
  const key = 'ai-agents-prompt-customizations-v1';
  const marker = 'SYNTHETIC UNSAVED EXPORT CHECK — only an explicit save was attempted.';
  const durableSlug = 'prompt-02-generate-prd-after-grill-me';
  const durableMarker = 'SYNTHETIC DURABLE TEXT';
  await page.addInitScript(({storageKey, durableSlug, durableMarker}) => {
    const set = Storage.prototype.setItem;
    set.call(localStorage, storageKey, JSON.stringify({schemaVersion:1, records:{
      [durableSlug]: {promptSlug:durableSlug, text:durableMarker, sourceRevision:'seeded', updatedAt:'2026-12-01T09:00:00.000Z'},
    }}));
    Reflect.set(window, '__promptArchiveProbe', { blocked: true, writes: 0 });
    Storage.prototype.setItem = function (k, value) {
      const probe = Reflect.get(window, '__promptArchiveProbe');
      if (k === storageKey) {
        probe.writes++;
        if (probe.blocked) throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
      }
      set.call(this, k, value);
    };
  }, {storageKey:key,durableSlug,durableMarker});
  await page.goto('/prompts/prompt-01-grill-me-product-discovery');
  const beforeRaw = await page.evaluate(k => localStorage.getItem(k), key);
  expect(beforeRaw).toContain(durableMarker);
  await page.getByRole('button', { name: 'تخصيصي', exact: true }).click();
  const editor = page.getByLabel('تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت');
  await editor.fill(marker);
  await page.getByRole('button', { name: 'حفظ التخصيص' }).click();
  const panel = page.getByRole('region', { name: 'نص البرومبت وأدواته' });
  await expect(panel.getByRole('status').filter({ hasText: 'تعذر حفظه محليًا' })).toBeVisible();
  await expect(panel.getByRole('status').filter({ hasText: 'هناك تخصيصات في الجلسة لم يتم حفظها' })).toBeVisible();
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe(beforeRaw);

  await page.getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ }).click();
  await page.getByRole('banner').getByRole('link', { name: /لوحة التقدم/ }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe(beforeRaw);
  await page.evaluate(() => {
    const probe = Reflect.get(window, '__promptArchiveProbe');
    probe.blocked = false;
    probe.writes = 0;
  });
  const files = await downloadDashboardArchive(page);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe(beforeRaw);
  expect(await page.evaluate(() => Reflect.get(window, '__promptArchiveProbe').writes)).toBe(0);
  const manifest = JSON.parse(files.get('manifest.json')!);
  expect(manifest.recordStorageStatus.promptCustomizations).toBe('write-error');
  expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
  expect(files.get('prompts/customized/prompt-01-grill-me-product-discovery.txt')).toBe(marker);
  expect(manifest.promptDataScope.pendingManualCustomizationSaveRequests).toBe('included-if-retained-and-compatible-unconfirmed');
  expect(manifest.promptDataScope.unsavedPromptDrafts).toBe('not-exported');
  expect(files.get('README.md')).toContain(PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS);
  expect(files.get('learner-data/activity-summary.md')).toContain(PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS);
  const records = JSON.parse(files.get('learner-data/records.json')!);
  expect(records.storageStatus.promptCustomizations).toBe('write-error');
  const metadata = JSON.parse(files.get('prompts/customizations.json')!);
  expect(metadata.records).toEqual(expect.arrayContaining([
    expect.objectContaining({promptSlug:durableSlug, text:durableMarker, storageEvidence:'durable-read'}),
    expect.objectContaining({promptSlug:'prompt-01-grill-me-product-discovery', text:marker, storageEvidence:'pending-save-unconfirmed'}),
  ]));
  expect(metadata.pendingRemovalSlugs).toEqual([]);
  expect(metadata.conflictSlugs).toEqual([]);
  expect(files.get('prompts/customized/' + durableSlug + '.txt')).toBe(durableMarker);
  expect(records.promptCustomizationExportEvidence.records[durableSlug]).toBe('durable-read');
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe(beforeRaw);

  // Simulate a fresh durable text arriving without a focus/storage notification.
  // The pending text is deliberately different; the export must not replay it.
  const pendingSlug = 'prompt-01-grill-me-product-discovery';
  const newerMarker = 'SYNTHETIC NEWER DURABLE RECORD';
  const newerRaw = await page.evaluate(({ key, pendingSlug, newerMarker }) => {
    const parsed = JSON.parse(localStorage.getItem(key)!);
    parsed.records[pendingSlug] = {promptSlug:pendingSlug,text:newerMarker,sourceRevision:'newer',updatedAt:'2026-12-02T09:00:00.000Z'};
    const raw = JSON.stringify(parsed);
    localStorage.setItem(key, raw);
    Reflect.get(window, '__promptArchiveProbe').writes = 0;
    return raw;
  }, {key,pendingSlug,newerMarker});
  const conflictingFiles = await downloadDashboardArchive(page);
  const conflictingMeta = JSON.parse(conflictingFiles.get('prompts/customizations.json')!);
  expect(conflictingMeta.conflictSlugs).toEqual([pendingSlug]);
  expect(conflictingMeta.records).toEqual(expect.arrayContaining([
    expect.objectContaining({promptSlug:pendingSlug,text:newerMarker,storageEvidence:'durable-read'}),
  ]));
  expect(conflictingFiles.get('prompts/customized/' + pendingSlug + '.txt')).toBe(newerMarker);
  expect(await page.evaluate(k => localStorage.getItem(k), key)).toBe(newerRaw);
  expect(await page.evaluate(() => Reflect.get(window, '__promptArchiveProbe').writes)).toBe(0);
});

test('personal export snapshots pending quiz and rubric evidence without committing either record', async ({ page }) => {
  const quizKey = 'ai-agents-quiz-attempts-v1', rubricKey = 'ai-agents-practical-assessments-v1';
  await page.addInitScript(keys => {
    const set = Storage.prototype.setItem;
    Reflect.set(window, '__learningExportProbe', { blocked: true, writes: [] });
    Storage.prototype.setItem = function (key, value) {
      const probe = Reflect.get(window, '__learningExportProbe');
      if (keys.includes(key)) {
        probe.writes.push(key);
        if (probe.blocked) throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
      }
      set.call(this, key, value);
    };
  }, [quizKey, rubricKey]);
  await page.goto('/learn/project-idea-mvp');
  await page.getByLabel('افتراض يحتاج تحققاً مع ذكر من يمكن سؤاله').check();
  await page.getByLabel('رحلة حجز واحدة من اختيار وقت إلى تأكيد واضح، مع تأجيل التوصيات').check();
  await page.getByRole('button', { name: 'إرسال الإجابات' }).click();
  const quiz = page.locator('section[aria-labelledby="reader-quiz"]');
  await expect(quiz.getByText(/تعذر حفظ السجل على هذا الجهاز/)).toBeVisible();
  await page.getByLabel('اختيارك للتقييم الذاتي').first().selectOption('in-progress');
  const assessment = page.locator('section[aria-labelledby="reader-rubric"]');
  await expect(assessment.getByText(/تعذر حفظ السجل على هذا الجهاز/)).toBeVisible();
  expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [quizKey, rubricKey])).toEqual([null, null]);

  await page.getByRole('banner').getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ }).click();
  await page.getByRole('banner').getByRole('link', { name: /لوحة التقدم/ }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  await expect(page.getByTestId('quiz-attempt-row')).toHaveCount(1);
  await expect(page.getByTestId('practical-assessment-row')).toHaveCount(1);
  expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [quizKey, rubricKey])).toEqual([null, null]);

  await page.evaluate(() => {
    const probe = Reflect.get(window, '__learningExportProbe');
    probe.blocked = false;
    probe.writes = [];
  });
  const files = await downloadDashboardArchive(page);
  expect(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), [quizKey, rubricKey])).toEqual([null, null]);
  expect(await page.evaluate(() => Reflect.get(window, '__learningExportProbe').writes)).toEqual([]);
  const manifest = JSON.parse(files.get('manifest.json')!);
  const records = JSON.parse(files.get('learner-data/records.json')!);
  expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
  expect(manifest.recordStorageStatus.quizAttempts).toBe('write-error');
  expect(manifest.recordStorageStatus.practicalAssessments).toBe('write-error');
  expect(records.quizAttempts).toHaveLength(1);
  expect(records.quizAttempts[0]).toMatchObject({ topicSlug: 'project-idea-mvp', score: 2, maxScore: 2 });
  expect(records.practicalAssessments).toHaveLength(1);
  expect(records.practicalAssessments[0].ratings).toEqual([expect.objectContaining({ ratingId: 'in-progress' })]);
  expect(records.storageStatus.quizAttempts).toBe('write-error');
  expect(records.storageStatus.practicalAssessments).toBe('write-error');
  expect(files.get('learner-data/activity-summary.md')).toContain('غير مؤكدة (write-error)');
});

test('personal export preserves pending structured and legacy checklist choices without silently saving them', async ({ page }) => {
  const structuredKey = 'application-checklists-v1';
  await page.addInitScript(key => {
    const set = Storage.prototype.setItem;
    Reflect.set(window, '__checklistExportProbe', { blocked: true, writes: [] });
    Storage.prototype.setItem = function (k, value) {
      const probe = Reflect.get(window, '__checklistExportProbe');
      if (k === key || k.startsWith('application-html-checklist-v1:')) {
        probe.writes.push(k);
        if (probe.blocked) throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
      }
      set.call(this, k, value);
    };
    const insertFixture = () => {
      const prose = document.querySelector('main .prose');
      if (!prose || prose.querySelector('[data-e2e-export-checklist]')) return Boolean(prose);
      prose.insertAdjacentHTML('beforeend', `<div class="checklist-card" data-step="topic-03-flow" data-e2e-export-checklist>
        <ul class="checklist-items"><li><input type="checkbox" id="export-fixture-check"><label for="export-fixture-check">Synthetic legacy checklist item for export.</label></li></ul>
      </div>`);
      // Legacy reader checks exact class on the item; fixture matches its format.
      prose.querySelector('[data-e2e-export-checklist] li')?.classList.add('checklist-item');
      return true;
    };
    const observer = new MutationObserver(() => { if (insertFixture()) observer.disconnect(); });
    observer.observe(document, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', () => { if (insertFixture()) observer.disconnect(); }, { once: true });
    insertFixture();
  }, structuredKey);
  await page.goto('/learn/user-flow-modeling');
  const structured = page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
  const structuredCheck = structured.getByRole('checkbox').first();
  await structuredCheck.check();
  await expect(structuredCheck).toBeChecked();
  const legacyCheck = page.locator('[data-e2e-export-checklist] input[type="checkbox"]');
  await legacyCheck.check();
  await expect(page.locator('[data-e2e-export-checklist] [role="status"]')).toContainText('تعذر حفظ');
  const legacyKey = await page.evaluate(() => (Reflect.get(window, '__checklistExportProbe').writes as string[]).find(k => k.startsWith('application-html-checklist-v1:')));
  expect(legacyKey).toBeTruthy();
  expect(await page.evaluate(keys => keys.map(k => localStorage.getItem(k)), [structuredKey, legacyKey!])).toEqual([null, null]);

  await page.getByRole('banner').getByRole('button', { name: /عرض المزيد من أقسام Ai_agents/ }).click();
  await page.getByRole('banner').getByRole('link', { name: /لوحة التقدم/ }).click();
  await expect(page).toHaveURL('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  await expect(page.getByTestId('section-checklists')).toContainText('Synthetic legacy checklist item for export.');
  expect(await page.evaluate(keys => keys.map(k => localStorage.getItem(k)), [structuredKey, legacyKey!])).toEqual([null, null]);
  await page.evaluate(() => {
    const probe = Reflect.get(window, '__checklistExportProbe');
    probe.blocked = false;
    probe.writes = [];
  });
  const files = await downloadDashboardArchive(page);
  expect(await page.evaluate(keys => keys.map(k => localStorage.getItem(k)), [structuredKey, legacyKey!])).toEqual([null, null]);
  expect(await page.evaluate(() => Reflect.get(window, '__checklistExportProbe').writes)).toEqual([]);
  const manifest = JSON.parse(files.get('manifest.json')!);
  const records = JSON.parse(files.get('learner-data/records.json')!);
  expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
  expect(records.storageStatus.checklists).toBe('write-error');
  const structuredEntry = records.checklistActivity.entries.find((entry: { kind: string }) => entry.kind === 'application-checklist');
  const legacyEntry = records.checklistActivity.entries.find((entry: { kind: string }) => entry.kind === 'saved-html-checklist');
  expect(structuredEntry).toMatchObject({ topicSlug: 'user-flow-modeling', sessionOnly: true, storageStatus: 'write-error' });
  expect(structuredEntry.selectedItems).toHaveLength(1);
  expect(structuredEntry.sessionOnlyChanges).toEqual([{ item: structuredEntry.selectedItems[0], checked: true }]);
  expect(legacyEntry).toMatchObject({ topicSlug: 'user-flow-modeling', sessionOnly: true, storageStatus: 'write-error', selectedItems: ['Synthetic legacy checklist item for export.'] });
  expect(legacyEntry.sessionOnlyChanges).toEqual([{ item: 'Synthetic legacy checklist item for export.', checked: true }]);
});

test('personal export retains a pending badge event as unconfirmed without replaying its storage write', async ({ page }) => {
  const badgeKey = 'ai-agents-badge-awards-v1';
  await page.addInitScript(key => {
    localStorage.setItem('engineering_guide_recently_viewed', '["project-idea-mvp","discovery-grill-me","prd-specification"]');
    const set = Storage.prototype.setItem;
    Reflect.set(window, '__badgeExportProbe', { blocked: true, writes: 0 });
    Storage.prototype.setItem = function (k, value) {
      const probe = Reflect.get(window, '__badgeExportProbe');
      if (k === key) {
        probe.writes++;
        if (probe.blocked) throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
      }
      set.call(this, k, value);
    };
  }, badgeKey);
  await page.goto('/dashboard');
  await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('غير مؤكدة محليًا · v1');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  expect(await page.evaluate(k => localStorage.getItem(k), badgeKey)).toBeNull();
  await page.evaluate(() => {
    const probe = Reflect.get(window, '__badgeExportProbe');
    probe.blocked = false;
    probe.writes = 0;
  });
  const files = await downloadDashboardArchive(page);
  expect(await page.evaluate(k => localStorage.getItem(k), badgeKey)).toBeNull();
  expect(await page.evaluate(() => Reflect.get(window, '__badgeExportProbe').writes)).toBe(0);
  const manifest = JSON.parse(files.get('manifest.json')!);
  const records = JSON.parse(files.get('learner-data/records.json')!);
  expect(manifest.recordStorageStatus.badgeAwards).toBe('write-error');
  expect(manifest.recordsStatus).toBe('partial-or-unconfirmed');
  expect(records.badgeAwardEvents).toHaveLength(1);
  expect(records.badgeAwardEvents[0]).toMatchObject({ badgeId: 'explore-topics', status: 'awarded' });
  expect(records.storageStatus.badgeAwards).toBe('write-error');
  await expect(page.getByTestId('badge-state-explore-topics')).toHaveText(/غير مؤكدة/);
});

test('newly observed eligible evidence cannot create a badge event just by downloading an archive', async ({ page }) => {
  const badgeKey = 'ai-agents-badge-awards-v1';
  const historyKey = 'engineering_guide_recently_viewed';
  await page.addInitScript(key => {
    localStorage.setItem(key, '["project-idea-mvp","discovery-grill-me"]');
  }, historyKey);
  await page.goto('/dashboard');
  await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('لم تُمنح · v1');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const before = await page.evaluate(k => localStorage.getItem(k), badgeKey);
  await page.evaluate(([h, b]) => {
    localStorage.setItem(h, '["project-idea-mvp","discovery-grill-me","prd-specification"]');
    const set = Storage.prototype.setItem;
    Reflect.set(window, '__badgeExportWrites', 0);
    Storage.prototype.setItem = function (k, value) {
      if (k === b) Reflect.set(window, '__badgeExportWrites', Number(Reflect.get(window, '__badgeExportWrites')) + 1);
      set.call(this, k, value);
    };
  }, [historyKey, badgeKey]);
  const files = await downloadDashboardArchive(page);
  expect(await page.evaluate(k => localStorage.getItem(k), badgeKey)).toBe(before);
  expect(await page.evaluate(() => Reflect.get(window, '__badgeExportWrites'))).toBe(0);
  const records = JSON.parse(files.get('learner-data/records.json')!);
  expect(records.recentlyViewed).toHaveLength(3);
  expect(records.badgeAwardEvents).toEqual([]);
  expect(records.storageStatus.badgeAwards).toBe('available');
  await expect(page.getByTestId('badge-state-explore-topics')).toHaveText(/غير مؤكدة/);
  // Evaluation remains a separate dashboard action, not part of export.
  await page.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('ممنوحة · v1');
  expect(JSON.parse((await page.evaluate(k => localStorage.getItem(k), badgeKey))!).events).toHaveLength(1);
});

test('both prepared archive actions perform no writes to any learner storage key in a focused dashboard', async ({ page }) => {
  const keys = [
    'engineering_guide_bookmarks', 'engineering_guide_recently_viewed',
    'ai-agents-quiz-attempts-v1', 'ai-agents-practical-assessments-v1',
    'application-checklists-v1', 'ai-agents-badge-awards-v1',
    'ai-agents-prompt-customizations-v1',
  ];
  await page.addInitScript(([history, favorites]) => {
    localStorage.setItem(history, '["project-idea-mvp","discovery-grill-me","prd-specification"]');
    localStorage.setItem(favorites, '["project-idea-mvp"]');
  }, [keys[1], keys[0]]);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  await expect(page.getByTestId('badge-state-explore-topics')).toHaveText('ممنوحة · v1');
  await expect(page.getByTestId('learning-export')).toHaveAccessibleDescription(/لا يعيد حفظ التغييرات المعلّقة ولا يمنح أو يلغي شارة/);
  await page.evaluate(learnerKeys => {
    const get = Storage.prototype.getItem, set = Storage.prototype.setItem, remove = Storage.prototype.removeItem;
    const watched = (key: string) => learnerKeys.includes(key) || key.startsWith('application-html-checklist-v1:');
    Reflect.set(window, '__allExportStorageProbe', { reads: [], writes: [], removals: [], focusEvents: 0 });
    const probe = () => Reflect.get(window, '__allExportStorageProbe');
    Storage.prototype.getItem = function (k) { if (watched(k)) probe().reads.push(k); return get.call(this, k); };
    Storage.prototype.setItem = function (k, v) { if (watched(k)) probe().writes.push(k); set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (watched(k)) probe().removals.push(k); remove.call(this, k); };
    window.addEventListener('focus', () => probe().focusEvents++);
  }, keys);
  const [materials] = await Promise.all([page.waitForEvent('download'), page.getByTestId('course-materials-export').press('Enter')]);
  expect(inspectWithPythonZipfile((await materials.path())!).has('learner-data/records.json')).toBe(false);
  expect(await page.evaluate(() => Reflect.get(window, '__allExportStorageProbe'))).toEqual({ reads: [], writes: [], removals: [], focusEvents: 0 });
  const personal = await downloadDashboardArchive(page);
  expect(personal.get('README.md')).toContain(LEARNER_EXPORT_READ_ONLY_NOTICE);
  expect(personal.get('learner-data/activity-summary.md')).toContain(LEARNER_EXPORT_READ_ONLY_NOTICE);
  const records = JSON.parse(personal.get('learner-data/records.json')!);
  expect(records.badgeAwardEvents).toHaveLength(1);
  expect(records.bookmarks).toEqual(['project-idea-mvp']);
  expect(records.recentlyViewed).toEqual(['project-idea-mvp', 'discovery-grill-me', 'prd-specification']);
  const operations = await page.evaluate(() => Reflect.get(window, '__allExportStorageProbe'));
  expect(operations.reads).toEqual(expect.arrayContaining(keys));
  expect(operations.writes).toEqual([]);
  expect(operations.removals).toEqual([]);
  expect(operations.focusEvents).toBe(0);
});

test('badge storage failure is not shown as a saved award and can be retried without writing other learner keys', async ({ page }) => {
  const badgeKey = 'ai-agents-badge-awards-v1';
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(key => {
    localStorage.setItem('engineering_guide_recently_viewed', '["project-idea-mvp","discovery-grill-me","prd-specification"]');
    localStorage.setItem('engineering_guide_bookmarks', '["project-idea-mvp"]');
    const set = Storage.prototype.setItem;
    Reflect.set(window, '__badgeRetryProbe', { blocked: true, writes: [] });
    Storage.prototype.setItem = function (k, value) {
      const probe = Reflect.get(window, '__badgeRetryProbe');
      probe.writes.push(k);
      if (k === key && probe.blocked) throw new DOMException('Synthetic quota failure', 'QuotaExceededError');
      set.call(this, k, value);
    };
  }, badgeKey);
  await page.goto('/dashboard');
  const card = page.getByTestId('badge-card-explore-topics');
  const state = page.getByTestId('badge-state-explore-topics');
  const status = page.getByRole('status', { name: 'حالة سجل الشارات', exact: true });
  const retry = page.getByRole('button', { name: 'أعد فحص سجل الشارات', exact: true });
  await expect(state).toHaveText('غير مؤكدة محليًا · v1');
  await expect(card).not.toContainText('تاريخ التسجيل:');
  await expect(card).toContainText('تعذّر تأكيد سجل الشارات');
  await expect(status).toContainText('حالة سجل الشارات غير مؤكدة');
  expect(await page.evaluate(k => localStorage.getItem(k), badgeKey)).toBeNull();
  await retry.press('Enter');
  await expect(retry).toBeFocused();
  await expect(state).toHaveText('غير مؤكدة محليًا · v1');

  await page.evaluate(() => {
    const probe = Reflect.get(window, '__badgeRetryProbe');
    probe.blocked = false;
    probe.writes = [];
  });
  await retry.press('Enter');
  await expect(state).toHaveText('ممنوحة · v1');
  await expect(status).toContainText('سجل الشارات المحلي متاح الآن');
  await expect(retry).toBeFocused();
  expect(await page.evaluate(() => Reflect.get(window, '__badgeRetryProbe').writes)).toEqual([badgeKey]);
  const saved = JSON.parse((await page.evaluate(k => localStorage.getItem(k), badgeKey))!);
  expect(saved.events).toHaveLength(1);
  expect(saved.events[0]).toMatchObject({ badgeId: 'explore-topics', status: 'awarded' });
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await expect(retry).toBeFocused();
});
