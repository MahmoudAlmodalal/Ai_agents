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

test('removing the last historical rubric item in another tab preserves the learner position without writing ratings',async({context})=>{
  const assessment=getTopicLearningContent(slug)!.practicalAssessment;
  const [first]=assessment.criteria;
  const [level]=assessment.scale.levels;
  const ratedAt='2026-11-05T12:00:00.000Z';
  const history=['history-A','history-B'].map(criterionId=>({
    criterionId,criterionVersion:1,scaleId:'scale-retired',scaleVersion:1,ratingId:'historical-choice',ratedAt,
  }));
  const record:PracticalAssessmentRecord={
    topicSlug:slug,assessmentId:assessment.id,assessmentVersion:assessment.version,
    scaleId:assessment.scale.id,scaleVersion:assessment.scale.version,
    criteria:assessment.criteria.map(c=>({criterionId:c.id,criterionVersion:c.version})),
    ratings:[{criterionId:first.id,criterionVersion:first.version,scaleId:assessment.scale.id,scaleVersion:assessment.scale.version,ratingId:level.id,ratedAt}],
    history,updatedAt:ratedAt,selfAssessment:true,previewOnly:true,
  };
  const other=await context.newPage(),learner=await context.newPage();
  await learner.setViewportSize({width:320,height:800});
  await other.goto('/about');
  const replaceHistory=async(next:typeof history)=>other.evaluate(({key,slug,record,next})=>{
    const raw=JSON.stringify({schemaVersion:1,byTopic:{[slug]:{...record,history:next}}});
    localStorage.setItem(key,raw);return raw;
  },{key,slug,record,next});
  await replaceHistory(history);
  await learner.goto('/learn/'+slug+'#reader-rubric');
  const rubric=learner.getByRole('region',{name:assessment.title,exact:true});
  const choice=rubric.getByRole('group',{name:first.name,exact:true}).getByRole('combobox');
  const summary=(count:number)=>rubric.getByText('اعرض الأحكام غير المطابقة والسجل التاريخي ('+count+')',{exact:true});
  const notice=rubric.getByText('الأحكام غير المطابقة أو التاريخية اللي كنت تراجعها لم تعد موجودة في السجل المقروء لهذا الدرس. لم نُعد السجل السابق أو نسجّل حكمًا جديدًا.',{exact:true});
  await expect(choice).toHaveValue(level.id);
  await summary(2).press('Enter');
  await expect(summary(2)).toBeFocused();
  const one=await replaceHistory([history[1]]);
  await expect(summary(1)).toBeFocused();
  await expect(summary(1).locator('..')).toHaveAttribute('open','');
  await expect(notice).toHaveCount(0);
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(one);
  const empty=await replaceHistory([]);
  await expect(summary(1)).toHaveCount(0);
  await expect(notice).toBeFocused();
  await expect(notice).toBeInViewport();
  await expect(notice).toHaveAttribute('tabindex','-1');
  await expect(choice).toHaveValue(level.id);
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(empty);
  // When another control has focus, a subsequent history update cannot steal it.
  await choice.focus();
  await expect(notice).toHaveCount(0);
  await replaceHistory(history);
  await expect(summary(2)).toBeVisible();
  await expect(choice).toBeFocused();
  const final=await replaceHistory([]);
  await expect(summary(2)).toHaveCount(0);
  await expect(choice).toBeFocused();
  await expect(notice).toHaveCount(0);
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(final);

  // A read failure retains the last known view, not a fictional removal.
  await replaceHistory(history);
  await expect(summary(2)).toBeVisible();
  await summary(2).focus();
  await expect(summary(2)).toBeFocused();
  await learner.evaluate(key=>{
    const original=Storage.prototype.getItem;
    Storage.prototype.getItem=function(k){if(k===key)throw Error('Synthetic history read failure');return original.call(this,k);};
    (window as unknown as {restoreRubricRead:()=>void}).restoreRubricRead=()=>{Storage.prototype.getItem=original;};
  },key);
  const removedWhileUnreadable=await replaceHistory([]);
  await expect(rubric.getByText(/تعذرت قراءة السجل المحفوظ/)).toBeVisible();
  await expect(summary(2)).toBeFocused();
  await expect(notice).toHaveCount(0);
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(removedWhileUnreadable);
  await learner.evaluate(()=>{
    (window as unknown as {restoreRubricRead:()=>void}).restoreRubricRead();
    window.dispatchEvent(new Event('focus'));
  });
  await expect(summary(2)).toHaveCount(0);
  await expect(notice).toBeFocused();
  await expect(choice).toHaveValue(level.id);
  expect(await other.evaluate(key=>localStorage.getItem(key),key)).toBe(removedWhileUnreadable);
  expect(await learner.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
