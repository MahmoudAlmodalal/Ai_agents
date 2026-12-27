import { expect, test } from '@playwright/test';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { COURSE_NEXT_ACTION_FILENAME, COURSE_NEXT_ACTION_READER_ID, COURSE_NEXT_ACTION_RESOURCE, COURSE_NEXT_ACTION_TEXT } from '../src/data/courseNextAction';
import { TRAINING_FILE_INDEX_PATH, trainingFileEntryId } from '../src/lib/trainingFileIndex';
import {getAllTopics} from '../src/lib/topicRegistry';

test('the same blank Start action card is readable in both actual ZIPs with no network or learner data in public materials', async ({ page, browser }, testInfo) => {
  const marker = 'PRIVATE-ACTION-EXERCISE-BOOKMARK-0001';
  await page.addInitScript(marker => {
    localStorage.setItem('engineering_guide_bookmarks', JSON.stringify(['project-idea-mvp', marker]));
  }, marker);
  await page.goto('/start#start-next-action');
  const online = page.locator('#start-next-action');
  if (!(await online.locator('..').evaluate(node => (node as HTMLDetailsElement).open))) await online.press('Enter');
  const [download] = await Promise.all([page.waitForEvent('download'), online.locator('..').getByRole('link', { name: 'نزّل بطاقة خطوتك الجاية' }).press('Enter')]);
  expect(download.suggestedFilename()).toBe(COURSE_NEXT_ACTION_FILENAME);
  const onlineBytes = readFileSync((await download.path())!);
  expect(onlineBytes.toString('utf8')).toBe(COURSE_NEXT_ACTION_TEXT);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  for (const personal of [false, true]) {
    const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',
      { name: personal ? 'تنزيل الحزمة مع سجلاتي' : 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
    const root = testInfo.outputPath(personal ? 'personal' : 'materials');
    const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
    expect(extracted.status, extracted.stderr).toBe(0);
    const manifest = JSON.parse(readFileSync(root + '/manifest.json', 'utf8'));
    expect(manifest.files.filter((path: string) => path === COURSE_NEXT_ACTION_RESOURCE.path)).toHaveLength(1);
    expect(readFileSync(root + '/' + COURSE_NEXT_ACTION_RESOURCE.path)).toEqual(onlineBytes);
    for(const topic of getAllTopics()){
      const html=readFileSync(root+'/course/topics/'+topic.slug+'/lesson.html','utf8');
      const card=html.match(/<aside class="archive-project-next-card"[^>]*>[\s\S]*?<\/aside>/)?.[0];
      expect(card,topic.slug).toBeTruthy();
      expect(card).toContain('href="../../../'+COURSE_NEXT_ACTION_RESOURCE.path+'"');
      expect(card).toContain('href="../../../resources/project-drafts/read.html#'+COURSE_NEXT_ACTION_READER_ID+'"');
      expect(card).not.toContain(marker);
    }
    const availability = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
    expect(availability.includedCourseNextActionCard).toEqual({ ...COURSE_NEXT_ACTION_RESOURCE, scope: 'blank-authored-resume-plan' });
    expect(availability.trainingInventory).toMatchObject({ coreExamples: 56, sharedTrainingLogFiles: 1, productionWorksheetFiles: 7 });
    expect(availability.trainingFileIndex.entries).toBe(77);
    if (personal) {
      expect(readFileSync(root + '/learner-data/records.json', 'utf8')).toContain(marker);
      expect(existsSync(root + '/index.html')).toBe(false);
    } else {
      expect(readdirSync(root)).not.toContain('learner-data');
      expect(manifest.files.some((path: string) => path.startsWith('learner-data/') || path.startsWith('prompts/customized/'))).toBe(false);
      for (const path of manifest.files) expect(readFileSync(root + '/' + path).includes(Buffer.from(marker))).toBe(false);
    }
    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const reader = await context.newPage();
      const requests: string[] = [];
      reader.on('request', req => { if (/^https?:/.test(req.url())) requests.push(req.url()); });
      const fileIndex = pathToFileURL(root + '/' + TRAINING_FILE_INDEX_PATH).href;
      const readerURL = pathToFileURL(root + '/resources/project-drafts/read.html').href + '#' + COURSE_NEXT_ACTION_READER_ID;
      const fileURL = pathToFileURL(root + '/' + COURSE_NEXT_ACTION_RESOURCE.path).href;
      if (!personal) {
        await reader.goto(pathToFileURL(root + '/index.html').href + '#drafts');
        const drafts = reader.getByRole('region', { name: 'مسودات Markdown', exact: true });
        const entry = drafts.getByRole('link', { name: /افتح بطاقة خطوتك الجاية المرفقة/ });
        expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await entry.press('Enter');
      } else {
        await reader.goto(fileIndex + '#next-action-card');
        await reader.getByRole('link', { name: 'افتح شرح بطاقة خطوتي الجاية', exact: true }).press('Enter');
      }
      await expect(reader).toHaveURL(readerURL);
      await expect(reader.locator('#' + COURSE_NEXT_ACTION_READER_ID)).toBeFocused();
      const card = reader.getByRole('region', { name: 'بطاقة خطوتي الجاية', exact: true });
      await expect(card).toContainText('ما بترجع سجلات المتصفح');
      await expect(card).toContainText('احتفظ بنسخة خاصة خارج الحزمة');
      const file = card.getByRole('link', { name: 'افتح بطاقة الاستئناف: ' + COURSE_NEXT_ACTION_FILENAME });
      expect((await file.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reader.keyboard.press('Tab');
      await expect(file).toBeFocused();
      const reveal = card.getByText('اقرأ النص الفارغ هنا', { exact: true });
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      expect(await card.getByLabel('نص بطاقة خطوتي الجاية').textContent()).toBe(COURSE_NEXT_ACTION_TEXT);
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await card.screenshot({ path: testInfo.outputPath(personal ? 'personal-card-320.png' : 'materials-card-320.png') });
      await file.press('Enter');
      await expect(reader).toHaveURL(fileURL);
      await expect(reader.locator('body')).toContainText('ما شاهدته فعلًا: لم تُنفّذ الخطوة بعد');
      await reader.goBack();
      await expect(reader).toHaveURL(readerURL);
      await card.getByRole('link', { name: 'ارجع لمدخل الملف في فهرس التدريب: ' + COURSE_NEXT_ACTION_FILENAME }).press('Enter');
      const id = trainingFileEntryId(COURSE_NEXT_ACTION_RESOURCE.path);
      await expect(reader).toHaveURL(fileIndex + '#' + id);
      await expect(reader.locator('#' + id)).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const lessonURL=pathToFileURL(root+'/course/topics/srs/lesson.html').href+'#archive-project-next-card';
      await reader.goto(lessonURL);
      const lessonCard=reader.getByRole('complementary',{name:'خطوة واحدة بعد شرح الدرس',exact:true});
      await expect(lessonCard.getByRole('heading')).toBeFocused();
      const lessonFile=lessonCard.getByRole('link',{name:'افتح بطاقة خطوتك الجاية الفارغة: '+COURSE_NEXT_ACTION_FILENAME});
      expect((await lessonFile.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(lessonFile).toHaveAccessibleDescription(/ليست سجلاً محفوظًا/);
      await reader.emulateMedia({media:'print'});await expect(lessonCard).toBeHidden();
      await reader.emulateMedia({media:'screen'});
      await lessonFile.press('Enter');await expect(reader).toHaveURL(fileURL);
      await expect(reader.locator('body')).toContainText('ما شاهدته فعلًا: لم تُنفّذ الخطوة بعد');
      await reader.goBack();await expect(reader).toHaveURL(lessonURL);
      await lessonCard.getByRole('link',{name:'اقرأ شرح البطاقة في الحزمة'}).press('Enter');
      await expect(reader).toHaveURL(readerURL);await expect(reader.locator('#'+COURSE_NEXT_ACTION_READER_ID)).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(requests).toEqual([]);
    } finally { await context.close(); }
  }
});
