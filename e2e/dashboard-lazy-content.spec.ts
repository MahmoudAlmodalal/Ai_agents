import { test, expect } from '@playwright/test';
import type { Route } from '@playwright/test';

// Regression coverage for the on-demand learning-content loading on /dashboard:
// quiz/rubric definitions are no longer statically imported by the dashboard
// bundle; they load via dynamic import() only when the visitor has recorded
// attempts or assessments. Rows stay hidden behind an explicit loading note
// while definitions are in flight (never a wrong "previous version" label),
// a failed chunk shows an explicit error with retry, and a fresh visitor
// never triggers the import. Note: Next.js link prefetching may still
// DOWNLOAD the shared chunk in the background; these tests assert the
// import/execute/render contract, not network absence.
//
// Chunk filenames are content-hashed, so the learning-content chunk is
// identified by a stable marker string from the topic data instead.

const CHUNK_MARKER = 'idea-mvp-q-evidence';

// Runs inside the browser via addInitScript: must not close over module
// scope (Playwright serializes the function), so values are inlined.
// Ids/versions match the CURRENT project-idea-mvp content so rows render
// matched titles rather than previous-version labels.
function seedLearningRecords() {
  const SUBMITTED_AT = '2026-10-20T10:00:00.000Z';
  localStorage.setItem('ai-agents-quiz-attempts-v1', JSON.stringify({
    schemaVersion: 1,
    byTopic: {
      'project-idea-mvp': [{
        attemptId: 'e2e-lazy-attempt-1', topicSlug: 'project-idea-mvp',
        quizId: 'project-idea-mvp-objective-quiz', quizVersion: 1,
        policyId: 'project-idea-mvp-quiz-scoring-policy', policyVersion: 1,
        answers: [
          { questionId: 'idea-mvp-q-evidence', questionVersion: 1, selectedOptionId: 'idea-mvp-q-evidence-option-2', correctness: 'correct' },
          { questionId: 'idea-mvp-q-journey', questionVersion: 1, selectedOptionId: 'idea-mvp-q-journey-option-2', correctness: 'correct' },
        ],
        correctCount: 2, incorrectCount: 0, unansweredCount: 0, score: 2, maxScore: 2,
        submittedAt: SUBMITTED_AT, selfCheck: true, previewOnly: true,
      }],
    },
  }));
  localStorage.setItem('ai-agents-practical-assessments-v1', JSON.stringify({
    schemaVersion: 1,
    byTopic: {
      'project-idea-mvp': {
        topicSlug: 'project-idea-mvp', assessmentId: 'project-idea-mvp-practical-assessment', assessmentVersion: 1,
        scaleId: 'project-idea-mvp-rubric-scale', scaleVersion: 1,
        criteria: [{ criterionId: 'idea-mvp-r-problem', criterionVersion: 1 }],
        ratings: [{ criterionId: 'idea-mvp-r-problem', criterionVersion: 1, scaleId: 'project-idea-mvp-rubric-scale', scaleVersion: 1, ratingId: 'in-progress', ratedAt: SUBMITTED_AT }],
        history: [], updatedAt: SUBMITTED_AT, selfAssessment: true, previewOnly: true,
      },
    },
  }));
}

/** Intercepts every JS chunk, inspects the body, and applies `onLearningChunk`
 *  to the chunk that carries the learning-content marker. Other chunks pass
 *  through unchanged. Register BEFORE navigation. */
async function routeLearningChunk(page: import('@playwright/test').Page, onLearningChunk: (route: Route, body: string) => Promise<void>) {
  await page.route('**/chunks/*.js', async (route) => {
    const response = await route.fetch();
    const body = await response.text();
    if (body.includes(CHUNK_MARKER)) {
      await onLearningChunk(route, body);
      return;
    }
    await route.fulfill({ response, body });
  });
}

test.describe('dashboard lazy learning content', () => {
  test('fresh visitor renders empty states without the learning-content import', async ({ page }) => {
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    const quizSection = page.getByTestId('section-quizzes');
    await expect(quizSection).toContainText('لا توجد محاولات اختبار مسجلة.');
    await expect(page.getByTestId('section-assessments')).toContainText('لا توجد تقييمات ذاتية مسجلة.');
    // The on-demand import never engages: no loading note, no error, no rows.
    await page.waitForTimeout(1500);
    await expect(page.getByTestId('learning-content-loading')).toHaveCount(0);
    await expect(page.getByTestId('learning-content-error')).toHaveCount(0);
    await expect(page.getByTestId('quiz-attempt-row')).toHaveCount(0);
    await expect(page.getByTestId('practical-assessment-row')).toHaveCount(0);
  });

  test('populated dashboard holds rows behind a loading note until definitions arrive, never mislabeling versions', async ({ page }) => {
    await routeLearningChunk(page, async (route, body) => {
      await new Promise((resolve) => setTimeout(resolve, 4000));
      await route.fulfill({ body, contentType: 'application/javascript' });
    });
    await page.addInitScript(seedLearningRecords);
    await page.goto('/dashboard');

    const quizSection = page.getByTestId('section-quizzes');
    const assessmentSection = page.getByTestId('section-assessments');
    // Explicit loading notes in both sections while the chunk is delayed.
    await expect(quizSection.getByTestId('learning-content-loading')).toBeVisible({ timeout: 15000 });
    await expect(assessmentSection.getByTestId('learning-content-loading')).toBeVisible();
    // Loading notes are announced politely to assistive technology.
    await expect(quizSection.getByTestId('learning-content-loading')).toHaveRole('status');
    // Rows stay hidden: a saved result must never render with a wrong
    // "previous version" label while current definitions are unavailable.
    await expect(page.getByTestId('quiz-attempt-row')).toHaveCount(0);
    await expect(page.getByTestId('practical-assessment-row')).toHaveCount(0);
    await expect(page.getByText('إصدار سابق')).toHaveCount(0);

    // Once definitions land, rows render matched against current versions.
    await expect(page.getByTestId('quiz-attempt-row')).toHaveCount(1, { timeout: 20000 });
    await expect(page.getByTestId('practical-assessment-row')).toHaveCount(1);
    await expect(quizSection.getByTestId('learning-content-loading')).toHaveCount(0);
    await expect(quizSection).toContainText('فحص ذاتي للمفاهيم');
    await expect(assessmentSection).toContainText('مراجعة ذاتية لمخرجات التمرين');
    await expect(assessmentSection).toContainText('صياغة المشكلة ودليلها');
    await expect(page.getByText('إصدار سابق')).toHaveCount(0);
  });

  test('failed definitions chunk shows an explicit error and retry recovers', async ({ page }) => {
    await routeLearningChunk(page, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: 'throw new Error("e2e forced learning-content chunk failure");',
      });
    });
    await page.addInitScript(seedLearningRecords);
    await page.goto('/dashboard');

    const quizSection = page.getByTestId('section-quizzes');
    await expect(quizSection.getByTestId('learning-content-error')).toBeVisible({ timeout: 15000 });
    // Failures are asserted as alerts, matching the preview failure pattern.
    await expect(quizSection.getByTestId('learning-content-error')).toHaveRole('alert');
    await expect(page.getByTestId('learning-content-loading')).toHaveCount(0);
    // No rows and no fabricated previous-version labels while definitions
    // are known to be unavailable; the page itself did not crash.
    await expect(page.getByTestId('quiz-attempt-row')).toHaveCount(0);
    await expect(page.getByTestId('practical-assessment-row')).toHaveCount(0);
    await expect(page.getByText('إصدار سابق')).toHaveCount(0);
    await expect(page.getByText('حدث خطأ غير متوقع')).toHaveCount(0);

    // Retrying while the chunk still fails keeps the honest error state.
    await quizSection.getByTestId('learning-content-retry').click();
    await expect(quizSection.getByTestId('learning-content-error')).toBeVisible({ timeout: 15000 });

    // With the route restored, retry loads definitions and renders the rows.
    await page.unroute('**/chunks/*.js');
    await quizSection.getByTestId('learning-content-retry').click();
    await expect(page.getByTestId('quiz-attempt-row')).toHaveCount(1, { timeout: 20000 });
    await expect(page.getByTestId('practical-assessment-row')).toHaveCount(1);
    await expect(page.getByTestId('learning-content-error')).toHaveCount(0);
    await expect(page.getByText('إصدار سابق')).toHaveCount(0);
  });

  test('export still succeeds on a populated dashboard while definitions load on demand', async ({ page }) => {
    await page.addInitScript(seedLearningRecords);
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('quiz-attempt-row')).toHaveCount(1, { timeout: 20000 });
    const downloadPromise = page.waitForEvent('download', { timeout: 30000 });
    await page.getByTestId('learning-export').click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.zip$/);
  });
});
