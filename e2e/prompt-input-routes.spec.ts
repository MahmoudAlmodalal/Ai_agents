import { expect, test } from '@playwright/test';
import { PROMPT_LIBRARY } from '../src/lib/promptLibrary';
import { getAllTopics } from '../src/lib/topicRegistry';
import { promptInputDestination } from '../src/data/promptInputRoutes';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const topics = getAllTopics();
const byPrompt = PROMPT_LIBRARY.map(prompt => ({
  slug: prompt.slug,
  rows: prompt.inputFiles.flatMap(input => {
    const dest = promptInputDestination(input, topics);
    return dest?.status === 'linked' ? [{ input, dest }] : [];
  }),
})).filter(prompt => prompt.rows.length);

for (const javaScriptEnabled of [true, false]) {
  test(`55 input guidance links retain input labels and the optional condition (scripts ${javaScriptEnabled})`, async ({browser,baseURL},testInfo) => {
    const context = await browser.newContext({baseURL,viewport:{width:320,height:800},javaScriptEnabled});
    try {
      const page=await context.newPage();
      let downloads = 0;
      page.on('download',()=>downloads++);
      let links = 0;
      const visited = new Set<string>();
      for (const prompt of byPrompt) {
        const url='/prompts/'+prompt.slug+'#prompt-use-details';
        await page.goto(url);
        for (const {input,dest} of prompt.rows) {
          const row=page.locator('[data-prompt-input="'+input+'"]');
          await expect(row).toContainText(input);
          const action=row.getByRole('link',{name:'شرح إعداد مدخل '+input+' في الموضوع '+dest.number,exact:true});
          const href='/learn/'+dest.slug+'#'+dest.anchor;
          await expect(action).toHaveAttribute('href',href);
          expect((await action.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          if(dest.match==='named-reference') await expect(row).toContainText('مش مسارًا محددًا في مشروعك');
          if(dest.match==='optional-path') {
            await expect(row).toContainText('عند توفره فقط');
            await row.screenshot({path:testInfo.outputPath('optional-input.png')});
          }
          links++;
          // Open each distinct destination at least once, plus the optional
          // input even if its destination was already opened as a named input.
          if(!visited.has(dest.path)||dest.match==='optional-path') {
            await action.press('Enter');
            await expect(page).toHaveURL(href);
            const target=page.locator('#'+dest.anchor);
            await expect(target).toBeFocused();
            await expect(target).toContainText(dest.path);
            expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
            visited.add(dest.path);
            await page.goto(url);
          }
        }
      }
      expect(links).toBe(55);
      expect(visited.size).toBe(15);
      await page.goto('/prompts/prompt-31-frontend-phased-implementation-plan#prompt-use-details');
      const ambiguous=page.locator('[data-prompt-input="STITCH_SCREEN_REFERENCES.md"]');
      await expect(ambiguous).toContainText('أكثر من درس');
      await expect(ambiguous.getByRole('link')).toHaveCount(0);
      await page.goto('/prompts/cheatsheet-b-review#prompt-use-details');
      await expect(page.getByText('PRD وSRS أو التصميم والعقود المتاحة',{exact:true})).toBeVisible();
      await expect(page.locator('[data-prompt-input="PRD وSRS أو التصميم والعقود المتاحة"]')).toHaveCount(0);
      expect(downloads).toBe(0);
    } finally {await context.close();}
  });
}

test('both extracted archives carry input labels, not inferred project files',async({page},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
    const [zip]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const extraction=spawnSync('python3',['-m','zipfile','-e',await zip.path(),root],{encoding:'utf8'});
    expect(extraction.status,extraction.stderr).toBe(0);
    let count=0;
    for(const prompt of byPrompt){
      const meta=JSON.parse(readFileSync(root+'/prompts/original/'+prompt.slug+'.json','utf8'));
      expect(meta.inputLessonReferences).toHaveLength(prompt.rows.length);
      for(const {input,dest} of prompt.rows){
        const ref={input,match:dest.match,guidancePath:dest.path,topicSlug:dest.slug,topicNumber:dest.number,lessonSummaryPath:'course/topics/'+dest.slug+'/learning-summary.md',scope:'authored-input-guidance-only'};
        expect(meta.inputLessonReferences).toContainEqual(ref);
        expect(readFileSync(root+'/'+ref.lessonSummaryPath,'utf8')).toContain(dest.path);
        count++;
      }
    }
    expect(count).toBe(55);
  }
});
