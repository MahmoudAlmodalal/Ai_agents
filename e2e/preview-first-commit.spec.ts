import { expect, test, type Page } from '@playwright/test';

type FirstCommit = { focusInDialog: boolean; closeFocused: boolean; backgroundInert: boolean; prevented: boolean };

async function observeFirstCommitAndEscape(page: Page) {
  // A deterministic DOM-observation probe, not a claim about human timing.
  // Observe the committed dialog before waiting on visibility or passive work.
  await page.evaluate(() => {
    const state = window as Window & { firstPreviewCommit?: FirstCommit };
    delete state.firstPreviewCommit;
    const observer = new MutationObserver(() => {
      const dialog = document.querySelector('.modal-container-box[role="dialog"]');
      if (!dialog) return;
      observer.disconnect();
      const active = document.activeElement;
      const before = {
        focusInDialog: dialog.contains(active),
        closeFocused: active?.getAttribute('aria-label') === 'إغلاق',
        backgroundInert: (document.getElementById('main-content') as HTMLElement).inert,
      };
      const escape = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      (active ?? document.body).dispatchEvent(escape);
      state.firstPreviewCommit = { ...before, prevented: escape.defaultPrevented };
    });
    observer.observe(document.body, { childList: true, subtree: true });
  });
}

test('cold and warm previews are keyboard-ready from the first observed commit', async ({ page }) => {
  await page.setViewportSize({width:320,height:840});
  await page.goto('/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  const opener = page.locator('article.topic-card').first().getByRole('button', { name: 'معاينة سريعة', exact: true });
  await expect(opener).toBeEnabled();
  for (const phase of ['cold', 'warm']) {
    await observeFirstCommitAndEscape(page);
    await opener.press('Enter');
    await page.waitForFunction(()=>Boolean((window as Window & { firstPreviewCommit?: FirstCommit }).firstPreviewCommit));
    const state = await page.evaluate(()=>(window as Window & { firstPreviewCommit?: FirstCommit }).firstPreviewCommit);
    expect.soft(state, phase).toEqual({ focusInDialog:true,closeFocused:true,backgroundInert:true,prevented:true });
    await expect(page.locator('.modal-container-box[role="dialog"]')).toHaveCount(0);
    await expect(opener).toBeFocused();
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
  }
});

test('real Escape closes a visible cold and warm preview without waiting for a focus poll', async ({ page }) => {
  await page.setViewportSize({width:320,height:840});
  await page.goto('/');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  // Reproduce the audit's busy catalog and original activation path.
  await page.getByRole('button',{name:/^عرض باقي المواضيع/}).press('Enter');
  const cards=page.locator('#topics article.topic-card');
  await expect(cards).toHaveCount(58);
  const opener=cards.first().getByRole('button',{name:'معاينة سريعة',exact:true});
  for (const phase of ['cold', 'warm', 'reopened']) {
    await opener.press('Enter');
    const dialog=page.getByRole('dialog',{name:'اختيار فكرة المشروع وتحديد MVP',exact:true});
    await expect(dialog,phase).toBeVisible({timeout:30000});
    await page.keyboard.press('Escape');
    await expect(dialog,phase).toHaveCount(0);
    await expect(opener,phase).toBeFocused();
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
    expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');
  }
});
