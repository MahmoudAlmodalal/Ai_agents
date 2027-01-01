import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getPromptLibraryRecord } from '../src/lib/promptLibrary';
import { getTopicLearningContent } from '../src/lib/learningContent';
import type { PracticalAssessmentRecord } from '../src/types/learning';

const slug = 'prompt-03-prd-review';
const lesson = '/learn/prd-specification';
const original = getPromptLibraryRecord(slug)!.body;
const header = 'PROMPT 03 — PRD Review (المعتمد في مكتبة البرومبتات)';

function verifyPrompt(body: string, embedded = false) {
  // The catalog original retains its Markdown fence; the lesson embeds
  // the exact inner text without a redundant displayed fence.
  const wrapped = embedded ? '```text\n' + body + '\n```' : body;
  expect(wrapped).toBe(original);
  expect(body).toContain('do not invent issues or impose a minimum count');
  expect(body).toContain('list missing, inaccessible or unreviewed sources with the next check needed');
  expect(body).toContain('do not claim unreviewed areas passed or that the product was tested');
  expect(body).toContain('Do not modify the PRD automatically.');
  expect(body).not.toContain('at least five');
}

for (const javaScriptEnabled of [true, false]) {
  test('PRD review source, original download and coverage draft agree (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(lesson);
      const code = page.locator('.code-container').filter({has: page.getByText(header, {exact:true})}).locator('pre code');
      verifyPrompt((await code.textContent())!, true);
      await expect(page.getByText(/لا يختلق أربع مشكلات ليكمل العدد/)).toBeVisible();
      const steps=page.getByRole('region',{name:'خطوات التطبيق على مشروعك',exact:true});
      await expect(steps.getByRole('listitem')).toHaveCount(7);
      await expect(steps.getByRole('listitem').nth(5)).toContainText('الملاحظات المدعومة دون حد أدنى');
      await expect(steps.getByRole('listitem').nth(5)).toContainText('ما لم يُفحص وسببه');
      await expect(steps.getByRole('listitem').nth(6)).toContainText('طبّق المعتمد فقط');
      await expect(steps).not.toContainText('خمس مشكلات معمارية وتناقضات على الأقل');
      const exercise=page.getByRole('region',{name:'خطوات التطبيق ومخرجاتها',exact:true});
      await expect(exercise).toContainText('لا تختلق ملاحظة');
      await expect(exercise).toContainText('الملاحظات المدعومة إن وجدت');
      const rubric=page.getByRole('group',{name:'قابلية مراجعة التناقض',exact:true});
      await expect(rubric).toContainText('إن لم تظهر ملاحظة ضمن ذلك النطاق، وثّق ذلك دون اختلاقها');
      await expect(rubric).toContainText('ما لم يُفحص وسببه');
      await page.goto('/prompts/' + slug);
      const downloaded = page.getByRole('link', { name: 'نزّل البرومبت الأصلي', exact:true });
      expect((await downloaded.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), downloaded.press('Enter')]);
      expect(file.suggestedFilename()).toBe(slug + '.txt');
      verifyPrompt(readFileSync((await file.path())!, 'utf8'));
      const practice = page.getByRole('region', { name: 'وين تكتب ملاحظة المراجعة؟' });
      await expect(practice).toContainText('لا تطلب خمس ملاحظات بالعدد');
      await expect(practice).toContainText('المراجع التي لم تُفحص وسبب ذلك');
      await practice.getByRole('link', { name: 'افتح مسودة توثيق ملاحظات المراجعة' }).press('Enter');
      const target = page.locator('#starter-prd-review');
      await expect(target).toBeFocused();
      if (await target.locator('..').getAttribute('open') === null) await target.press('Enter');
      const draft = target.locator('..').locator('pre');
      await expect(draft).toContainText('عدد الملاحظات المدعومة: [العدد الفعلي؛ لا تفرض حدًا أدنى]');
      await expect(draft).toContainText('ما لم يُفحص وسببه: [غير متاح / تعذّر الوصول / لم يراجع بعد، وخطوة التحقق]');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(() => document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('both extracted archives keep the revised PRD review prompt and lesson in agreement', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', {timeout:30000});
  const context = await browser.newContext({ offline: true, javaScriptEnabled:false, viewport:{width:320,height:800} });
  try {
    const reader = await context.newPage();
    for (const [label, kind] of [['تنزيل مواد المسار فقط','materials'], ['تنزيل الحزمة مع سجلاتي','personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3', ['-m','zipfile','-e',(await file.path())!,root], {encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      verifyPrompt(readFileSync(root+'/prompts/original/'+slug+'.txt','utf8'));
      const summary=readFileSync(root+'/course/topics/prd-specification/learning-summary.md','utf8');
      expect(summary).toContain('الملاحظات المدعومة دون حد أدنى');
      expect(summary).toContain('طبّق المعتمد فقط');
      expect(summary).not.toContain('خمس مشكلات معمارية وتناقضات على الأقل');
      const worksheet=readFileSync(root+'/course/topics/prd-specification/rubric-evidence-prd-specification.md','utf8');
      expect(worksheet).toContain('prd-r-review · 2');
      expect(worksheet).toContain('إن لم تظهر ملاحظة ضمن ذلك النطاق، وثّق ذلك دون اختلاقها');
      expect(worksheet).toContain('ما لم يُفحص وسببه');
      expect(worksheet).toContain('[لم أحدد تقييمًا]');
      await reader.goto(pathToFileURL(root + '/course/topics/prd-specification/lesson.html').href);
      const code = reader.locator('.code-container').filter({has: reader.getByText(header,{exact:true})}).locator('pre code');
      verifyPrompt((await code.textContent())!, true);
      await expect(reader.getByText(/لا يختلق أربع مشكلات ليكمل العدد/)).toBeVisible();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});


test('the lecture outline does not retain a minimum PRD issue quota', () => {
  const source=readFileSync('Weapon_of_the_Era_Website_Content_AR.md','utf8');
  const outline=source.split('### A. مراجعة PRD مع AI')[1].split('### B. الفرق بين PRD وSRS')[0];
  expect(outline).toContain('الملاحظات المدعومة فعلًا مهما كان عددها');
  expect(outline).toContain('المراجع غير المقروءة وسببها');
  expect(outline).toContain('بعد موافقة صاحب القرار');
  expect(outline).not.toContain('حدد خمس مشكلات');
});

test('revised review rubric retires only the changed criterion and preserves the prior rating', async ({page})=>{
  const topicSlug='prd-specification', key='ai-agents-practical-assessments-v1';
  const assessment=getTopicLearningContent(topicSlug)!.practicalAssessment;
  const [unchanged,changed]=assessment.criteria;
  expect(assessment.version).toBe(2);
  expect(unchanged.version).toBe(1);
  expect(changed.version).toBe(2);
  const ratedAt='2026-12-24T10:00:00Z';
  const oldRating={criterionId:changed.id,criterionVersion:1,scaleId:assessment.scale.id,scaleVersion:assessment.scale.version,ratingId:'ready-for-review',ratedAt};
  const matching={...oldRating,criterionId:unchanged.id,ratingId:'in-progress'};
  const record:PracticalAssessmentRecord={
    topicSlug,assessmentId:assessment.id,assessmentVersion:1,scaleId:assessment.scale.id,scaleVersion:assessment.scale.version,
    criteria:assessment.criteria.map(c=>({criterionId:c.id,criterionVersion:1})),ratings:[matching,oldRating],history:[],updatedAt:ratedAt,selfAssessment:true,previewOnly:true,
  };
  const raw=JSON.stringify({schemaVersion:1,byTopic:{[topicSlug]:record}});
  await page.setViewportSize({width:320,height:800});
  await page.goto('/about');
  await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw});
  await page.goto('/dashboard#section-assessments');
  const row=page.getByTestId('practical-assessment-row');
  await expect(row.locator('[data-rubric-match-summary]')).toContainText('أحكام مطابقة للمعايير والسلم المعروضَين: 1 · غير مطابقة: 1');
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  await row.getByRole('link',{name:/افتح التقييم الذاتي الحالي/}).press('Enter');
  const rubric=page.getByRole('region',{name:assessment.title,exact:true});
  const same=rubric.getByRole('group',{name:unchanged.name,exact:true}).getByRole('combobox');
  const revised=rubric.getByRole('group',{name:changed.name,exact:true}).getByRole('combobox');
  await expect(same).toHaveValue('in-progress');
  await expect(revised).toHaveValue('');
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  await revised.selectOption('not-yet');
  const saved=await page.evaluate(({key,topicSlug})=>JSON.parse(localStorage.getItem(key)!).byTopic[topicSlug],{key,topicSlug});
  expect(saved.assessmentVersion).toBe(2);
  expect(saved.history).toContainEqual({...oldRating,assessmentId:assessment.id,assessmentVersion:1});
  expect(saved.ratings).toContainEqual(matching);
  expect(saved.ratings).toContainEqual({...oldRating,criterionVersion:2,ratingId:'not-yet',ratedAt:expect.any(String)});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
