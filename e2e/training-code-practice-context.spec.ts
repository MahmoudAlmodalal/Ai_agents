import {expect,test} from '@playwright/test';
test('training filename fallback exposes the runtime of a known copy-only practice',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/training-files');
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  await search.getByRole('searchbox').fill('reset_baseline_lab.html');
  const link=search.locator('a[data-training-code-result]');
  await expect(link).toHaveCount(1);
  await expect(link).toHaveAccessibleDescription(/HTML \+ JS/,{timeout:2000});
  await expect(link).toHaveAccessibleDescription(/لا API أو حفظ أو React متحكم فعلي/);
});

import {getAllTopics} from '../src/lib/topicRegistry';
import {exampleDirectory} from '../src/lib/exampleDirectory';
import {coursePracticeSearchContexts} from '../src/lib/coursePracticeSearchContext';
import {trainingCodeReferences} from '../src/lib/trainingFileSearch';
import {onlineTrainingFiles,onlineSupplementalTrainingFiles,onlineProductionDataFiles} from '../src/lib/onlineTrainingFiles';
const topics=getAllTopics(),directory=exampleDirectory(topics);
const contexts=coursePracticeSearchContexts(directory);
const files=[...onlineTrainingFiles(topics),...onlineSupplementalTrainingFiles(topics),...onlineProductionDataFiles()];
const refs=trainingCodeReferences(directory.flatMap(group=>group.entries),files,contexts);
const pattern=(s:string)=>new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));

test('all curated code-only fallback results show exact runtime limits, preserve focus and separate downloads',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/training-files');
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'}),field=search.getByRole('searchbox');
  for(const context of contexts){
    const ref=refs.find(ref=>ref.href==='/learn/'+context.key&&ref.filename===context.filename)!;
    await field.fill(context.filename);
    const result=search.locator('a[data-training-code-result="'+ref.key+'"]');
    const meta=search.locator('[data-training-code-practice-context="'+ref.key+'"]');
    await expect(meta).toContainText(context.runtime);
    await expect(meta).toContainText(context.limit);
    await expect(meta).toContainText('بيئة تشغيل المثال الحالي');
    await expect(result).toHaveAccessibleDescription(pattern(context.runtime));
    await expect(result).toHaveAccessibleDescription(pattern(context.limit));
    await expect(result).toHaveAccessibleDescription(pattern(context.filename));
    await expect(result).toHaveAttribute('href',ref.href);
    await expect(search.locator('a[data-file-result]')).toHaveCount(0);
    const saved=search.locator('a[data-training-code-saved-result="'+ref.key+'"]');
    await expect(saved).toHaveAttribute('aria-describedby','training-code-saved-help');
    const ids=(await result.getAttribute('aria-describedby'))!.split(/\s+/);
    expect(ids).toHaveLength(3);
    for(const id of ids)await expect(page.locator('[id="'+id+'"]')).toHaveCount(1);
    const box=(await result.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
  const selected=refs.find(ref=>ref.filename==='reset_baseline_lab.html')!;
  await field.fill('reset_baseline_lab');
  const result=search.locator('a[data-training-code-result="'+selected.key+'"]');
  await field.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(selected.href);
  await expect(page.locator('#frontend-reset-baseline-proof')).toBeFocused();
  await page.goBack();
  await expect(field).toHaveValue('reset_baseline_lab');
  await expect(result).toBeFocused();
  await expect(result).toHaveAccessibleDescription(/HTML \+ JS/);
  await field.fill('quantity_lab.py');
  await expect(search.locator('a[data-file-result]')).toHaveCount(1);
  await expect(search.locator('[data-training-code-practice-context]')).toHaveCount(0);
  await field.fill('app/layout-lab/template.jsx');
  await expect(search.locator('a[data-training-code-result]')).toHaveCount(1);
  await expect(search.locator('[data-training-code-practice-context]')).toHaveCount(0);
  await field.fill('/tmp/reset_baseline_lab.html');
  await expect(search.locator('a[data-training-code-result]')).toHaveCount(0);
  await expect(search.locator('[data-training-code-practice-context]')).toHaveCount(0);
});

test('current practice metadata wraps at enlarged text and stays out of public saved-code name index',async({page,request})=>{
  const response=await request.get('/course-code-index.json');
  expect(response.ok()).toBe(true);
  const body=await response.json();
  // The index must continue to omit current environment claims; local
  // snapshots can be older than the current online course.
  const raw=JSON.stringify(body);
  expect(raw).toContain('reset_baseline_lab.html');
  expect(raw).not.toContain('"practice":');
  expect(raw).not.toContain('لا API أو حفظ أو React متحكم فعلي');
  await page.goto('/learn/training-files');
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'}),field=search.getByRole('searchbox');
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    for(const filename of ['reset_baseline_lab.html','order_contract_lab.py','async_test_boundary_lab.mjs','assert_optimization_lab.py']){
      await field.fill(filename);
      const meta=search.locator('[data-training-code-practice-context]');
      await expect(meta).toHaveCount(1);
      const box=(await meta.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x+box.width).toBeLessThanOrEqual(width);
      expect(await meta.evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
  }
});
