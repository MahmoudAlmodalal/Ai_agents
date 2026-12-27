import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { getTopicLearningContent } from '../src/lib/learningContent';
import type { PracticalAssessmentRecord } from '../src/types/learning';

const slug='project-idea-mvp';
const key='ai-agents-practical-assessments-v1';
const historicalId='legacy-private-criterion-XYZ';

test('review unmatched and archived rubric ratings without interpreting or migrating them before an explicit rating',async({page},testInfo)=>{
  const assessment=getTopicLearningContent(slug)!.practicalAssessment;
  const [first,second]=assessment.criteria;
  const [levelA,levelB]=assessment.scale.levels;
  const ratedAt='2026-11-05T12:00:00.000Z';
  const oldRating={
    criterionId:first.id,criterionVersion:first.version+1,scaleId:assessment.scale.id,scaleVersion:assessment.scale.version,
    ratingId:'unmatched-private-rating-XYZ',ratedAt,
  };
  const currentRating={
    criterionId:second.id,criterionVersion:second.version,scaleId:assessment.scale.id,scaleVersion:assessment.scale.version,
    ratingId:levelB.id,ratedAt,
  };
  const unknownSource={
    criterionId:historicalId,criterionVersion:0,scaleId:'scale-retired',scaleVersion:0,ratingId:'old-choice',ratedAt,
  };
  const knownSource={
    ...unknownSource,criterionId:'archived-criterion',ratingId:'archived-choice',
    assessmentId:'old-assessment-source',assessmentVersion:2,
  };
  const record:PracticalAssessmentRecord={
    topicSlug:slug,assessmentId:assessment.id,assessmentVersion:assessment.version,scaleId:assessment.scale.id,scaleVersion:assessment.scale.version,
    criteria:assessment.criteria.map(c=>({criterionId:c.id,criterionVersion:c.id===first.id?first.version+1:c.version})),
    ratings:[oldRating,currentRating],history:[unknownSource,knownSource],updatedAt:ratedAt,selfAssessment:true,previewOnly:true,
  };
  const raw=JSON.stringify({schemaVersion:1,byTopic:{[slug]:record}});
  await page.setViewportSize({width:320,height:800});
  await page.goto('/about');
  await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw});
  await page.goto('/learn/'+slug+'#reader-rubric');
  const rubric=page.getByRole('region',{name:assessment.title,exact:true});
  const firstChoice=rubric.getByRole('group',{name:first.name,exact:true}).getByRole('combobox');
  const secondChoice=rubric.getByRole('group',{name:second.name,exact:true}).getByRole('combobox');
  await expect(firstChoice).toHaveValue('');
  await expect(secondChoice).toHaveValue(levelB.id);
  const disclosure=rubric.getByText('اعرض الأحكام غير المطابقة والسجل التاريخي (3)',{exact:true});
  expect((await disclosure.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await disclosure.press('Enter');
  const details=disclosure.locator('..');
  const rows=details.getByRole('listitem');
  await expect(rows).toHaveCount(3);
  const unknown=rows.filter({hasText:historicalId});
  await expect(unknown).toContainText('محفوظ في السجل التاريخي');
  await expect(unknown).toContainText('هوية التقييم المصدر وإصداره غير مسجّلين');
  await expect(unknown).not.toContainText(assessment.id);
  const known=rows.filter({hasText:'old-assessment-source'});
  await expect(known).toContainText('إصدار 2');
  const unmatched=rows.filter({hasText:oldRating.ratingId});
  await expect(unmatched).toContainText('لا يطابق المعيار أو التقييم أو السلم المعروض');
  await expect(unmatched).toContainText(assessment.id);
  await expect(unmatched).toContainText(first.id);
  await expect(unmatched).not.toContainText(first.name);
  await expect(unmatched).not.toContainText(levelA.label);
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({media:'print'});
  await expect(details).toBeHidden();
  const pdf=testInfo.outputPath('rubric-history-private.pdf');
  await page.pdf({path:pdf,preferCSSPageSize:true});
  const printed=spawnSync('pdftotext',[pdf,'-'],{encoding:'utf8'});
  expect(printed.status,printed.stderr).toBe(0);
  expect(printed.stdout).not.toContain(historicalId);
  expect(printed.stdout).not.toContain(oldRating.ratingId);
  await page.emulateMedia({media:'screen'});
  await expect(details).toBeVisible();
  await firstChoice.selectOption(levelA.id);
  const stored=await page.evaluate(({key,slug})=>JSON.parse(localStorage.getItem(key)!).byTopic[slug],{key,slug});
  expect(stored.ratings).toEqual(expect.arrayContaining([
    expect.objectContaining({criterionId:first.id,criterionVersion:first.version,ratingId:levelA.id}),
    currentRating,
  ]));
  expect(stored.history).toHaveLength(3);
  expect(stored.history).toContainEqual({...oldRating,assessmentId:assessment.id,assessmentVersion:assessment.version});
  expect(stored.history).toContainEqual(unknownSource);
  expect(stored.history).toContainEqual(knownSource);
  await expect(unmatched).toContainText('محفوظ في السجل التاريخي');
  await page.reload();
  await expect(firstChoice).toHaveValue(levelA.id);
  await expect(secondChoice).toHaveValue(levelB.id);
  await expect(disclosure).toBeVisible();
});
