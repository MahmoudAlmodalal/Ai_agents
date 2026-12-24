import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT, AGENT_TASK_REVIEW_ID, AGENT_TASK_REVIEW_STEPS } from '../src/data/agentTaskReview';

for (const javaScriptEnabled of [true, false]) {
  test(`the three review labs link to actual project evidence without downloading the exercise key (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [index, step] of AGENT_TASK_REVIEW_STEPS.entries()) {
        const route = '/learn/' + step.slug + '#' + step.anchor;
        await page.goto(route);
        const lab = page.locator(`[aria-labelledby="${step.anchor}"]`);
        const group = lab.getByRole('group', { name: 'مراجعة مهمة وكيل من مشروعك' });
        await expect(group).toBeVisible();
        const log = lab.getByRole('link', { name: 'نزّل سجل المختبر الفارغ', exact: true });
        await expect(log).toHaveAttribute('download', 'local-lab-evidence.md');
        const project = group.getByRole('link', { name: 'نزّل قالب مراجعة مهمة مشروعك الفعلي', exact: true });
        await expect(project).toHaveAccessibleDescription(/خاص بكود التدريب.*قالبًا فارغًا مستقلًا.*لا يتضمن إجابات الحالة أو نتائج مفترضة/);
        await expect(project).toHaveAttribute('download', AGENT_TASK_PROJECT_FILENAME);
        const integrated = group.getByRole('link', { name: 'راجع الحالة المتكاملة للوكيل عند الاتصال', exact: true });
        for (const link of [project, integrated]) {
          const box = (await link.boundingBox())!;
          expect(box.width).toBeGreaterThanOrEqual(44);
          expect(box.height).toBeGreaterThanOrEqual(44);
        }
        expect(downloads).toBe(index);
        await context.setOffline(true);
        try {
          const [download] = await Promise.all([page.waitForEvent('download'), project.press('Enter')]);
          expect(download.suggestedFilename()).toBe(AGENT_TASK_PROJECT_FILENAME);
          expect(readFileSync((await download.path())!, 'utf8')).toBe(AGENT_TASK_PROJECT_TEXT);
          await expect(project).toBeFocused();
        } finally { await context.setOffline(false); }
        expect(downloads).toBe(index + 1);
        await integrated.press('Enter');
        await expect(page).toHaveURL('/learn#' + AGENT_TASK_REVIEW_ID);
        await expect(page.locator('#' + AGENT_TASK_REVIEW_ID)).toBeFocused();
        await expect(page.getByRole('region', { name: 'راجع مهمة وكيل واحدة من الطلب إلى القرار' }).locator('details > div')).toBeHidden();
        expect(downloads).toBe(index + 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      await page.goto('/learn/project-idea-mvp#mvp-journey-local-lab');
      await expect(page.getByRole('link', { name: 'نزّل قالب مراجعة مهمة مشروعك الفعلي' })).toHaveCount(0);
    } finally { await context.close(); }
  });
}
