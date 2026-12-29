import { expect, test, type Locator } from '@playwright/test';

const overflow=(pre:Locator)=>pre.evaluate(node=>node.scrollWidth-node.clientWidth);
const codeBlock=(copy:Locator)=>copy.locator('xpath=ancestor::div[contains(@class,"code-container")][1]');

test('a focused code source remains named when a wider reader makes it fit',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/ai-coding-agent');
  const copy=page.getByRole('button',{name:'نسخ الكود',exact:true});
  const block=codeBlock(copy),pre=block.locator('pre');
  const original=await pre.locator('code').textContent();
  await expect(pre).toHaveAttribute('data-code-overflow','');
  await block.getByRole('button',{name:/^لفّ السطور:/}).focus();
  await page.keyboard.press('Tab');
  await expect(pre).toBeFocused();
  await page.setViewportSize({width:1920,height:1000});
  await expect.poll(()=>overflow(pre)).toBeLessThanOrEqual(1);
  await expect(pre).not.toHaveAttribute('data-code-overflow');
  await expect(pre).toBeFocused();
  await expect(pre).toHaveAttribute('tabindex','-1');
  await expect(pre).toHaveAccessibleName(/كود:.*\.gitignore/);
  await expect(pre).not.toHaveAttribute('aria-describedby');
  await expect(pre).toHaveCSS('outline-width','2px');
  await expect(block.locator('.code-wrap-toggle')).toBeHidden();
  // Leaving the code removes the temporary focus-only semantics, not the source.
  await copy.focus();
  await expect(pre).not.toHaveAttribute('tabindex');
  await expect(pre).not.toHaveAttribute('role');
  await expect(pre.locator('code')).toHaveText(original!);
  await page.setViewportSize({width:320,height:800});
  await expect(pre).toHaveAttribute('tabindex','0');
  await expect(pre).toHaveAccessibleDescription(/استخدم الأسهم بعد التركيز عليه/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('widening a preview while code has focus never turns its arrows into lesson navigation',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/');
  const search=page.getByRole('button',{name:'البحث',exact:true});
  await expect(search).toBeEnabled();await search.press('Enter');
  await page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true}).fill('درس ٢٤');
  const card=page.locator('article.topic-card').filter({has:page.locator('a[data-catalog-result="ai-coding-agent:read"]')});
  const opener=card.getByRole('button',{name:'معاينة سريعة'});
  await expect(opener).toBeVisible();await opener.press('Enter');
  const dialog=page.getByRole('dialog',{name:/وكيل البرمجة/});
  const copy=dialog.getByRole('button',{name:'نسخ الكود',exact:true});
  const block=codeBlock(copy),pre=block.locator('pre');
  await expect(pre).toHaveAttribute('data-code-overflow','');
  await block.getByRole('button',{name:/^لفّ السطور:/}).focus();
  await page.keyboard.press('Tab');
  await expect(pre).toBeFocused();
  await page.setViewportSize({width:1920,height:1000});
  await expect.poll(()=>overflow(pre)).toBeLessThanOrEqual(1);
  await expect(pre).not.toHaveAttribute('data-code-overflow');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toBeVisible();
  await expect(pre).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toBeVisible();
  await expect(pre).toBeFocused();
  await page.setViewportSize({width:320,height:800});
  await expect(pre).toHaveAttribute('data-code-overflow','');
  await expect(pre).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect.poll(()=>pre.evaluate(node=>node.scrollLeft)).toBeGreaterThan(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});
