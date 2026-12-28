import { test, expect, type Locator } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { QUANTITY_LAB_EVIDENCE as evidence, QUANTITY_LAB_PREVIOUS_REFERENCE as previous, QUANTITY_RUBRIC_BRIDGE as bridge, QUANTITY_LAB_MODE_REFERENCE as modes } from '../src/data/quantityLabEvidence';
import { rubricEvidenceWorksheet } from '../src/lib/rubricEvidenceWorksheet';
import { getTopicBySlug } from '../src/lib/topicRegistry';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME } from '../src/data/localLabs';

async function verifyModeReference(panel: Locator) {
  const summary = panel.getByText('شوف فرق وضع المفسّر (4 محاولات)', {exact:true});
  const group = panel.getByRole('group',{name:'مقارنة وضع تشغيل المفسّر'});
  await expect(group).toBeHidden();
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(group).toBeVisible();
  await expect(group).toContainText(modes.time);
  await expect(group).toContainText(modes.sourceSha256);
  await expect(group).toContainText(modes.method);
  await expect(group.getByLabel('أمر فحص وضع المفسّر المرجعي')).toHaveText(modes.diagnosticCommand);
  await expect(group.getByLabel('رسالة التوقف المرجعية')).toHaveText(modes.guardMessage);
  await expect(group.locator('[data-quantity-mode-observation]')).toHaveCount(4);
  for (const row of modes.rows) {
    const card = group.locator('[data-quantity-mode-observation="' + row.id + '"]');
    await expect(card).toContainText(row.setting);
    await expect(card).toContainText(row.modeSpec);
    await expect(card).toContainText(row.preflight);
    await expect(card).toContainText('stdout: ' + row.stdoutBytes + ' B');
    await expect(card).toContainText('stderr: ' + row.stderrBytes + ' B');
    await expect(card).toContainText(row.caseStatus);
  }
  await expect(group).toContainText(modes.decision);
  const layout = await group.evaluate(element => {
    const root = document.documentElement;
    const old = root.style.fontSize;
    root.style.fontSize = '32px';
    const result = {width: root.scrollWidth, viewport: window.innerWidth, group: element.scrollWidth, client: element.clientWidth};
    root.style.fontSize = old;
    return result;
  });
  expect(layout.width).toBe(layout.viewport);
  expect(layout.group).toBe(layout.client);
  await summary.press('Enter');
  await expect(group).toBeHidden();
}

for (const javaScriptEnabled of [true, false]) {
  test(`learner reaches the recorded practice example and a still blank log (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start#start-local-lab');
      const starter = page.getByRole('region', { name: 'جرّب مختبرًا صغيرًا قبل مشروعك' });
      await starter.getByRole('link', { name: /افتح سجل أول تجربة/ }).press('Enter');
      await expect(page).toHaveURL('/learn#learn-local-lab-log-title');
      const heading = page.locator('#learn-local-lab-log-title');
      await expect(heading).toBeFocused();
      const log = heading.locator('..');
      const toggle = log.locator('#learn-quantity-evidence');
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const panel = toggle.locator('..');
      let downloads = 0;
      page.on('download', () => downloads++);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      await expect(panel).toContainText(evidence.scope);
      await expect(panel).toContainText(evidence.expected);
      await expect(panel).toContainText(evidence.sourceSha256);
      const previousOverview=panel.getByRole('group',{name:'مرجع التشغيل السابق'});
      await expect(previousOverview).toContainText(previous.sourceSha256);
      await expect(previousOverview).toContainText(previous.outputSha256);
      await expect(previousOverview).toContainText(previous.time);
      await expect(previousOverview).not.toContainText(evidence.sourceSha256);
      expect(await panel.getByLabel('أمر التحقق من بصمة المصدر').textContent()).toBe(evidence.hashCommand);
      await expect(panel).toContainText(evidence.hashHelp);
      await expect(panel).toContainText(evidence.result);
      const observed = panel.getByLabel('المخرجات المرصودة من تشغيل المرجع');
      expect(await observed.textContent()).toBe(evidence.observed);
      expect(await observed.evaluate(el => [getComputedStyle(el).direction, getComputedStyle(el).textAlign])).toEqual(['ltr', 'left']);
      await verifyModeReference(panel);
      await expect(panel).toContainText(evidence.next);
      const interpretation=panel.getByRole('group',{name:'ربط سجل التدريب بمعايير التقييم'});
      for(const paragraph of bridge.paragraphs)await expect(interpretation).toContainText(paragraph);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(downloads).toBe(0);
      await observed.screenshot({ path: testInfo.outputPath('observed-reference.png') });
      const blankLink = log.getByRole('link', { name: 'تنزيل سجل المختبر الفارغ: ' + LOCAL_LAB_LOG_FILENAME, exact: true });
      const [blank] = await Promise.all([page.waitForEvent('download'), blankLink.press('Enter')]);
      expect(readFileSync(await blank.path(), 'utf8')).toBe(LOCAL_LAB_LOG);
      const link = panel.getByRole('link', { name: 'افتح المختبر المرجعي: ' + evidence.filename });
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/' + evidence.slug + '#' + evidence.anchor);
      await expect(page.locator('#' + evidence.anchor)).toBeFocused();
      const lessonToggle = page.locator('#reader-quantity-evidence');
      const lessonPanel = lessonToggle.locator('..');
      await expect(lessonPanel.getByLabel('أمر التحقق من بصمة المصدر')).toBeHidden();
      await lessonToggle.press('Enter');
      await expect(lessonToggle).toBeFocused();
      expect(await lessonPanel.getByLabel('أمر التحقق من بصمة المصدر').textContent()).toBe(evidence.hashCommand);
      for(const paragraph of bridge.paragraphs)await expect(lessonPanel.getByRole('group',{name:'ربط سجل التدريب بمعايير التقييم'})).toContainText(paragraph);
      await lessonPanel.getByRole('group',{name:'ربط سجل التدريب بمعايير التقييم'}).screenshot({path:testInfo.outputPath('rubric-bridge-320.png')});
      expect(await lessonPanel.getByLabel('المخرجات المرصودة من تشغيل المرجع').textContent()).toBe(evidence.observed);
      await expect(lessonPanel).toContainText(evidence.hashHelp);
      await expect(lessonPanel).toContainText(evidence.scope);
      const previousLesson=lessonPanel.getByRole('group',{name:'مرجع التشغيل السابق'});
      await expect(previousLesson).toContainText(previous.sourceSha256);
      await expect(previousLesson).toContainText(previous.outputSha256);
      await expect(previousLesson).toContainText(previous.time);
      await expect(previousLesson).not.toContainText(evidence.sourceSha256);
      await verifyModeReference(lessonPanel);
      const returnLink = lessonPanel.getByRole('link', { name: 'ارجع لكود المختبر المرجعي: ' + evidence.filename });
      expect((await returnLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const hashCommand = lessonPanel.getByLabel('أمر التحقق من بصمة المصدر');
      await returnLink.press('Tab');
      await expect(hashCommand).toBeFocused();
      expect(await hashCommand.evaluate(el => [getComputedStyle(el).direction, getComputedStyle(el).textAlign, el.scrollWidth <= el.clientWidth])).toEqual(['ltr', 'left', true]);
      await hashCommand.screenshot({ path: testInfo.outputPath('read-only-hash-command.png') });
      await returnLink.press('Enter');
      await expect(page.locator('#' + evidence.anchor)).toBeFocused();
      const rubricLink=lessonPanel.getByRole('link',{name:'افتح معايير الدرس والورقة الفارغة',exact:true});
      expect((await rubricLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await rubricLink.press('Enter');
      await expect(page.locator('#reader-rubric')).toBeFocused();
      await page.getByRole('link',{name:'راجع المثال المرجعي لحدود دليل التقييم',exact:true}).press('Enter');
      await expect(lessonToggle).toBeFocused();
      const ratings=page.locator('#reader-rubric').locator('xpath=ancestor::section[1]').getByRole('combobox',{name:'اختيارك للتقييم الذاتي'});
      if(javaScriptEnabled){await expect(ratings).toHaveCount(2);for(const rating of await ratings.all())await expect(rating).toHaveValue('');}else await expect(ratings).toHaveCount(0);

      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(downloads).toBe(1);
    } finally { await context.close(); }
  });
}

test('exact reference run is readable in both extracted archives offline, independently of learner data', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [zip] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await zip.path(), root], { encoding: 'utf8' });
      expect(extracted.status, extracted.stderr).toBe(0);
      const lesson = pathToFileURL(root + '/course/topics/' + evidence.slug + '/lesson.html').href;
      if (kind === 'materials') {
        await reader.goto(pathToFileURL(root + '/index.html').href + '#archive-lab-log-title');
        await reader.getByRole('link', { name: 'شوف سجلًا معبّأ من تشغيل تدريبي فعلي (الموضوع 38)', exact: true }).press('Enter');
        await expect(reader).toHaveURL(lesson + '#archive-quantity-evidence');
      } else await reader.goto(lesson + '#archive-quantity-evidence');
      const toggle = reader.locator('#archive-quantity-evidence');
      await expect(toggle).toBeFocused();
      const panel = toggle.locator('..');
      if (await panel.getAttribute('open') === null) await toggle.press('Enter');
      await expect(panel).toContainText(evidence.scope);
      await expect(panel).toContainText(evidence.sourceSha256);
      const previousArchive=panel.getByRole('group',{name:'مرجع التشغيل السابق'});
      await expect(previousArchive).toContainText(previous.sourceSha256);
      await expect(previousArchive).toContainText(previous.outputSha256);
      await expect(previousArchive).toContainText(previous.time);
      await expect(previousArchive).not.toContainText(evidence.sourceSha256);
      await verifyModeReference(panel);
      await expect(panel).toContainText(evidence.next);
      const interpretation=panel.getByRole('group',{name:'ربط سجل التدريب بمعايير التقييم'});
      for(const paragraph of bridge.paragraphs)await expect(interpretation).toContainText(paragraph);
      const observed = panel.getByLabel('المخرجات المرصودة من تشغيل المرجع');
      expect(await observed.textContent()).toBe(evidence.observed);
      expect(await observed.evaluate(el => getComputedStyle(el).direction)).toBe('ltr');
      expect(await observed.evaluate(el => ['left', 'start'].includes(getComputedStyle(el).textAlign))).toBe(true);
      const command = panel.getByLabel('أمر التحقق من بصمة المصدر');
      expect(await command.textContent()).toBe(evidence.hashCommand);
      await expect(panel).toContainText(evidence.hashHelp);
      const original = readFileSync(root + '/course/topics/' + evidence.slug + '/labs/' + evidence.filename);
      expect(createHash('sha256').update(original).digest('hex')).toBe(evidence.sourceSha256);
      // Execute the displayed read-only command on copies of the exact extracted
      // file, not on the repository or any student's file.
      const folder = testInfo.outputPath(kind + '-hash-training');
      mkdirSync(folder, { recursive: true });
      const path = folder + '/' + evidence.filename;
      writeFileSync(path, original);
      const run = () => spawnSync('sh', ['-c', evidence.hashCommand], { cwd: folder, encoding: 'utf8', timeout: 5000 });
      const exact = run();
      expect(exact.status, exact.stderr).toBe(0);
      expect(exact.stdout.trim()).toBe(evidence.sourceSha256);
      expect(readFileSync(path)).toEqual(original);
      // Rerun the exact extracted bytes with controlled local environment, not
      // a student's file. The preflight and lab receive the same settings.
      const clean = {...process.env};
      delete clean.PYTHONOPTIMIZE;
      for (const row of modes.rows) {
        const env = {...clean};
        if (row.id === 'env-1') env.PYTHONOPTIMIZE = '1';
        if (row.id === 'env-2') env.PYTHONOPTIMIZE = '2';
        const flags = row.id === 'flag-O' ? ['-O'] : [];
        const check = spawnSync('python3', [...flags, '-c', 'import sys; print(sys.flags.optimize, __debug__)'], {cwd:folder,env,encoding:'utf8',timeout:5000});
        expect(check.status,check.stderr).toBe(0);
        expect(check.stdout.trim()).toBe(row.preflight);
        const result = spawnSync('python3',[...flags,evidence.filename],{cwd:folder,env,encoding:'utf8',timeout:5000});
        expect(result.status,result.stderr).toBe(row.exitCode);
        expect(Buffer.byteLength(result.stdout)).toBe(row.stdoutBytes);
        expect(Buffer.byteLength(result.stderr)).toBe(row.stderrBytes);
        if (row.id === 'normal') expect(createHash('sha256').update(result.stdout).digest('hex')).toBe(modes.normalOutputSha256);
        else expect(result.stderr).toBe(modes.guardMessage+'\n');
      }
      expect(readFileSync(path)).toEqual(original);
      const modified = Buffer.concat([original, Buffer.from('\n')]);
      writeFileSync(path, modified);
      const changed = run();
      expect(changed.status, changed.stderr).toBe(0);
      expect(changed.stdout.trim()).toBe(createHash('sha256').update(modified).digest('hex'));
      expect(changed.stdout.trim()).not.toBe(evidence.sourceSha256);
      expect(readFileSync(path)).toEqual(modified);
      expect(readFileSync(root + '/resources/local-labs/' + LOCAL_LAB_LOG_FILENAME, 'utf8')).toBe(LOCAL_LAB_LOG);
      const sheet=rubricEvidenceWorksheet(getTopicBySlug(evidence.slug)!,getTopicLearningContent(evidence.slug))!;
      expect(readFileSync(root+'/'+sheet.path,'utf8')).toBe(sheet.text);
      expect(readFileSync(root+'/course/topics/'+evidence.slug+'/learning-summary.md','utf8')).toContain(bridge.paragraphs[1]);
      await interpretation.getByRole('link',{name:'افتح معايير الدرس والورقة الفارغة'}).press('Enter');
      await expect(reader).toHaveURL(lesson+'#archive-rubric-worksheet');
      await expect(reader.locator('#archive-rubric-worksheet')).toBeFocused();
      await reader.getByRole('link',{name:'راجع المثال المرجعي لحدود دليل التقييم',exact:true}).press('Enter');
      await expect(toggle).toBeFocused();

      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});
