import { expect,test } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';
import type { PracticalAssessmentRecord } from '../src/types/learning';

const slug='project-idea-mvp';
const key='ai-agents-practical-assessments-v1';

test('dashboard and reader agree on unchanged criteria despite overall assessment version differences',async({page})=>{
  const current=getTopicLearningContent(slug)!.practicalAssessment;
  const [changed,unchanged]=current.criteria;
  const [a,b]=current.scale.levels;
  const ratedAt='2026-12-24T10:00:00Z';
  const unmatched={criterionId:changed.id,criterionVersion:changed.version+1,scaleId:current.scale.id,scaleVersion:current.scale.version,ratingId:'old-unmatched-choice',ratedAt};
  const matched={criterionId:unchanged.id,criterionVersion:unchanged.version,scaleId:current.scale.id,scaleVersion:current.scale.version,ratingId:b.id,ratedAt};
  const record:PracticalAssessmentRecord={
    topicSlug:slug,assessmentId:current.id,assessmentVersion:current.version+1,scaleId:current.scale.id,scaleVersion:current.scale.version,
    criteria:current.criteria.map(c=>({criterionId:c.id,criterionVersion:c.id===changed.id?changed.version+1:c.version})),
    ratings:[unmatched,matched],history:[],updatedAt:ratedAt,selfAssessment:true,previewOnly:true,
  };
  const raw=JSON.stringify({schemaVersion:1,byTopic:{[slug]:record}});
  await page.setViewportSize({width:320,height:800});
  await page.goto('/about');
  await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key,raw});
  await page.goto('/dashboard#section-assessments');
  const card=page.getByTestId('practical-assessment-row');
  await expect(card.locator('[data-rubric-match-summary]')).toContainText('أحكام مطابقة للمعايير والسلم المعروضَين: 1 · غير مطابقة: 1');
  await expect(card.locator('[data-rubric-match-summary]')).toContainText('تغيّر إصدار التقييم العام لا يلغي');
  const match=card.locator('[data-rating-match=current]');
  const nonmatch=card.locator('[data-rating-match=nonmatching]');
  await expect(match).toContainText(unchanged.name);
  await expect(match).toContainText(b.label);
  await expect(nonmatch).toContainText(unmatched.ratingId);
  await expect(nonmatch).toContainText(changed.id);
  await expect(nonmatch).not.toContainText(changed.name);
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  await expect(page.getByTestId('metric-assessments')).toContainText('1');
  await card.getByRole('link',{name:/افتح التقييم الذاتي الحالي/}).press('Enter');
  const rubric=page.getByRole('region',{name:current.title,exact:true});
  const first=rubric.getByRole('group',{name:changed.name,exact:true}).getByRole('combobox');
  const second=rubric.getByRole('group',{name:unchanged.name,exact:true}).getByRole('combobox');
  await expect(first).toHaveValue('');
  await expect(second).toHaveValue(b.id);
  await rubric.getByText('اعرض الأحكام غير المطابقة والسجل التاريخي (1)',{exact:true}).press('Enter');
  await expect(rubric.getByText(unmatched.ratingId,{exact:true})).toBeVisible();
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  await first.selectOption(a.id);
  await expect(second).toHaveValue(b.id);
  const saved=await page.evaluate(({key,slug})=>JSON.parse(localStorage.getItem(key)!).byTopic[slug],{key,slug});
  expect(saved.history).toEqual([{...unmatched,assessmentId:record.assessmentId,assessmentVersion:record.assessmentVersion}]);
  expect(saved.ratings).toContainEqual(matched);
  await page.goto('/dashboard#section-assessments');
  await expect(card.locator('[data-rubric-match-summary]')).toContainText('أحكام مطابقة للمعايير والسلم المعروضَين: 2 · غير مطابقة: 0');
  await expect(card.locator('[data-rating-match=current]')).toHaveCount(2);
  await expect(card.locator('[data-rating-match=nonmatching]')).toHaveCount(0);
  await card.getByText(/أحكام محفوظة لإصدارات أقدم \(1\)/).press('Enter');
  await expect(card.getByText(unmatched.ratingId,{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
