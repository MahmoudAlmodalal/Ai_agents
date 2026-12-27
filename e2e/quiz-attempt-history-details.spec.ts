import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { getTopicLearningContent } from '../src/lib/learningContent';
import type { QuizAttemptRecord } from '../src/types/learning';

const slug='project-idea-mvp';
const key='ai-agents-quiz-attempts-v1';
const hiddenOldChoice='history-private-option-XYZ';

test('review exact saved attempts without regrading a newer configuration or changing a draft',async({page},testInfo)=>{
  const content=getTopicLearningContent(slug)!;
  const quiz=content.quiz;
  const first=quiz.questions[0];
  const correct=first.options.find(option=>option.id===first.correctOptionId)!;
  const wrong=first.options.find(option=>option.id!==first.correctOptionId)!;
  const record=(attemptId:string,submittedAt:string,choice:string,correctness:'correct'|'incorrect',historical=false):QuizAttemptRecord=>({
    attemptId,topicSlug:slug,quizId:quiz.id,quizVersion:quiz.version,policyId:quiz.scoringPolicy.id,policyVersion:quiz.scoringPolicy.version,
    answers:quiz.questions.map((q,i)=>({
      questionId:q.id,questionVersion:q.version+(historical&&i===0?1:0),
      selectedOptionId:i===0?choice:null,correctness:i===0?correctness:'unanswered',
    })),
    correctCount:correctness==='correct'?1:0,incorrectCount:correctness==='incorrect'?1:0,
    unansweredCount:quiz.questions.length-1,score:correctness==='correct'?1:0,maxScore:quiz.questions.length,
    submittedAt,selfCheck:true,previewOnly:true,
  });
  const attempts=[
    record('historic','2026-11-01T08:00:00Z',hiddenOldChoice,'incorrect',true),
    record('matching-prior','2026-11-02T08:00:00Z',wrong.id,'incorrect'),
    record('matching-latest','2026-11-03T08:00:00Z',correct.id,'correct'),
  ];
  const raw=JSON.stringify({schemaVersion:1,byTopic:{[slug]:attempts}});
  await page.addInitScript(({key,raw})=>localStorage.setItem(key,raw),{key,raw});
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/'+slug+'#reader-quiz');
  const panel=page.getByRole('region',{name:quiz.title,exact:true});
  const draft=panel.locator('fieldset').nth(1).getByRole('radio').first();
  await draft.check();
  await expect(draft).toBeChecked();
  const history=panel.getByText('عرض سجل المحاولات (3)',{exact:true}).locator('..');
  await history.locator(':scope > summary').press('Enter');
  await expect(history).toContainText('ما بيغيّر إجاباتك الحالية ولا يعيد تصحيحها');
  const openPrior=history.getByText('تفاصيل المحاولة 2',{exact:true});
  expect((await openPrior.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await openPrior.press('Enter');
  const prior=openPrior.locator('..');
  await expect(prior).toContainText('المسجّل في هذه المحاولة: صحيح 0 · غير صحيح 1');
  await expect(prior).toContainText(first.prompt);
  await expect(prior).toContainText(wrong.text);
  await expect(prior).toContainText('غير صحيح حسب السجل');
  const openLatest=history.getByText('تفاصيل المحاولة 1',{exact:true});
  await openLatest.press('Enter');
  await expect(openLatest.locator('..')).toContainText(correct.text);
  await expect(openLatest.locator('..')).toContainText('صحيح حسب السجل');
  const openHistorical=history.getByText('تفاصيل المحاولة 3',{exact:true});
  await openHistorical.press('Enter');
  const historical=openHistorical.locator('..');
  await expect(historical).toContainText('نص السؤال وخياراته القديمة غير محفوظَين');
  await expect(historical).toContainText(hiddenOldChoice);
  await expect(historical).toContainText(first.id);
  await expect(historical).not.toContainText(first.prompt);
  await expect(historical).not.toContainText(correct.text);
  await expect(draft).toBeChecked();
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({media:'print'});
  await expect(history).toBeHidden();
  const pdf=testInfo.outputPath('history-privacy.pdf');
  await page.pdf({path:pdf,preferCSSPageSize:true});
  const printed=spawnSync('pdftotext',[pdf,'-'],{encoding:'utf8'});
  expect(printed.status,printed.stderr).toBe(0);
  expect(printed.stdout).not.toContain(hiddenOldChoice);
  await page.emulateMedia({media:'screen'});
  await expect(historical).toBeVisible();
  await expect(draft).toBeChecked();
  expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(raw);
});
