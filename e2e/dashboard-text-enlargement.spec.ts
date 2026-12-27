import { spawnSync } from 'node:child_process';
import { expect, test, type Page } from '@playwright/test';

const slug='project-idea-mvp';
const bookmark='synthetic-dashboard-layout-historical-bookmark-longIdentifier0123456789';
const visit='synthetic-dashboard-visit-'+ 'longIdentifier'.repeat(8);
const quizId=slug+'-previous-objective-quiz-for-mvp-scope-and-evidence';
const assessmentId=slug+'-previous-practical-assessment-for-problem-evidence';
const promptMarker='SYNTHETIC-DASHBOARD-PRIVATE-PROMPT-776';
const date='2026-10-19T12:00:00.000Z';
const legacy={criterionId:'idea-mvp-previous-applicant-interview-evidence-and-project-scope',criterionVersion:1,scaleId:'previous-rubric-scale',scaleVersion:1,ratingId:'documented-but-awaiting-review',ratedAt:date};

const entries:Record<string,string>={
  engineering_guide_bookmarks:JSON.stringify([slug,bookmark]),
  engineering_guide_recently_viewed:JSON.stringify([slug,visit]),
  'ai-agents-quiz-attempts-v1':JSON.stringify({schemaVersion:1,byTopic:{[slug]:[{attemptId:'prior-version-attempt',topicSlug:slug,quizId,quizVersion:1,policyId:'previous-scoring-policy',policyVersion:1,answers:[{questionId:'idea-mvp-q-evidence',questionVersion:1,selectedOptionId:'old-option',correctness:'correct'}],correctCount:1,incorrectCount:0,unansweredCount:0,score:1,maxScore:1,submittedAt:date,selfCheck:true,previewOnly:true}]}}),
  'ai-agents-practical-assessments-v1':JSON.stringify({schemaVersion:1,byTopic:{[slug]:{topicSlug:slug,assessmentId,assessmentVersion:1,scaleId:legacy.scaleId,scaleVersion:1,criteria:[{criterionId:legacy.criterionId,criterionVersion:1}],ratings:[],history:[legacy],updatedAt:date,selfAssessment:true,previewOnly:true}}}),
  'ai-agents-prompt-customizations-v1':JSON.stringify({schemaVersion:1,records:{'prompt-01-grill-me-product-discovery':{promptSlug:'prompt-01-grill-me-product-discovery',text:promptMarker,sourceRevision:'fnv1a-obsolete',updatedAt:date}}}),
};

// Controlled root text enlargement, not browser zoom or complete WCAG testing.
async function inspect(page:Page,font:number){
  return page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const root=document.querySelector('main > [class*="dashboard-experience_page__"]') as HTMLElement;
    root.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[...root.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[hidden],[aria-hidden=true],.sr-only')||el.parentElement?.closest('pre,.overflow-x-auto,.overflow-auto'))return [];
      const control=el.matches('a[href],button,summary,input,textarea,select')&&!el.matches(':disabled,[aria-disabled=true]');
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,90),tag:el.tagName,display:s.display,l:r.left,r:r.right,w:r.width,h:r.height,sc:el.scrollWidth,c:el.clientWidth,horizontalScroll:['auto','scroll'].includes(s.overflowX),control}];
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.horizontalScroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const controls=nodes.filter(n=>n.control);
    const small=controls.filter(n=>(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const summary=root.querySelector('#dashboard-activity-summary ul')!;
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,root:root.scrollWidth,width:root.clientWidth,controls:controls.length,out,small,tracks:getComputedStyle(summary).gridTemplateColumns.split(' ').length};
  },font);
}

async function fit(page:Page,width:number,font:number){
  const actual=await inspect(page,font);
  console.log({width,font,controls:actual.controls,root:actual.root,tracks:actual.tracks});
  expect(actual.font).toBe(font+'px');
  expect(actual.doc).toBe(width);
  expect(actual.root).toBe(actual.width);
  expect(actual.controls).toBeGreaterThan(25);
  expect(actual.out).toEqual([]);
  expect(actual.small).toEqual([]);
  if(width===320)expect(actual.tracks).toBe(font===16?2:1);
}

function inspectZip(file:string){
  const command=spawnSync('python3',['-c',`
import json, sys, zipfile
with zipfile.ZipFile(sys.argv[1]) as z:
    names=z.namelist()
    markers=[s.encode("utf-8") for s in sys.argv[2:]]
    found={m.decode("utf-8"):False for m in markers}
    for n in names:
        data=z.read(n)
        for m in markers:
            if m in data: found[m.decode("utf-8")]=True
    print(json.dumps({"names":names,"found":found,"records":z.read("learner-data/records.json").decode("utf-8") if "learner-data/records.json" in names else None}))
`,file,bookmark,visit,promptMarker,quizId,assessmentId],{encoding:'utf8',maxBuffer:10_000_000});
  expect(command.status,command.stderr).toBe(0);
  return JSON.parse(command.stdout) as {names:string[];found:Record<string,boolean>;records:string|null};
}

for(const state of ['empty','populated','read-blocked','nojs'] as const){
  test('dashboard layout retains accurate local record state with enlarged text: '+state,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:state!=='nojs',viewport:{width:320,height:800}});
    try{
      if(state==='populated')await context.addInitScript(values=>{for(const [key,value] of Object.entries(values))localStorage.setItem(key,value);},entries);
      if(state==='read-blocked')await context.addInitScript(()=>{
        const original=Storage.prototype.getItem;
        Storage.prototype.getItem=function(key){if(key==='engineering_guide_recently_viewed')throw new DOMException('synthetic read denial','SecurityError');return original.call(this,key);};
      });
      const page=await context.newPage();
      await page.goto('/dashboard');
      await page.evaluate(()=>document.fonts.ready);
      const materials=page.getByTestId('course-materials-export');
      const personal=page.getByTestId('learning-export');
      if(state==='nojs'){
        await expect(materials).toBeDisabled();await expect(personal).toBeDisabled();
        await expect(page.getByTestId('metric-recent-views').locator('strong')).toHaveText('—');
      }else{
        await expect(personal).toBeEnabled();
        await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز');
      }
      for(const width of [1280,320]){
        await page.setViewportSize({width,height:800});
        for(const font of [16,32])await fit(page,width,font);
      }
      if(state==='empty'){
        await expect(page.getByTestId('empty-dashboard-notice')).toBeVisible();
        await expect(page.getByTestId('metric-recent-views').locator('strong')).toHaveText('0');
      }else if(state==='read-blocked'){
        await expect(page.getByTestId('metric-recent-views').locator('strong')).toHaveText('—');
        await expect(page.getByTestId('metric-recent-views')).toContainText('العدد غير مؤكد');
        await expect(page.getByTestId('empty-dashboard-notice')).toHaveCount(0);
      }else if(state==='nojs'){
        await expect(page.getByTestId('scriptless-record-notice')).toBeVisible();
        await expect(page.getByTestId('metric-recent-views').locator('strong')).toHaveText('—');
      }else{
        const bookmarks=page.getByTestId('section-bookmarks');
        await expect(bookmarks).toContainText(bookmark);
        const quiz=page.getByTestId('quiz-attempt-row');
        await expect(quiz).toContainText(quizId);
        const rubric=page.getByTestId('practical-assessment-row');
        await expect(rubric).toContainText(assessmentId);
        await expect(rubric).toContainText(legacy.criterionId);
        const recent=page.getByTestId('section-recent-views');
        await recent.getByRole('link',{name:/^اعرض آخر محاولة محفوظة:/}).press('Enter');
        await expect(quiz).toBeFocused();
        await expect(page.getByTestId('metric-recent-views').locator('strong')).toHaveText('1');
        const read=()=>page.evaluate(keys=>Object.fromEntries(keys.map(key=>[key,localStorage.getItem(key)])),Object.keys(entries));
        const before=await read();
        await context.setOffline(true);
        const [publicDownload]=await Promise.all([page.waitForEvent('download'),materials.press('Enter')]);
        const publicZip=inspectZip(await publicDownload.path());
        expect(publicZip.names).toContain('index.html');
        expect(publicZip.records).toBeNull();
        expect(publicZip.names.some(n=>n.startsWith('learner-data/'))).toBe(false);
        expect(Object.values(publicZip.found).every(value=>!value)).toBe(true);
        await expect(materials).toBeFocused();
        await fit(page,320,32);
        const [personalDownload]=await Promise.all([page.waitForEvent('download'),personal.press('Enter')]);
        const privateZip=inspectZip(await personalDownload.path());
        expect(privateZip.names).not.toContain('index.html');
        expect(privateZip.names).toContain('learner-data/records.json');
        for(const marker of [bookmark,visit,promptMarker,quizId,assessmentId])expect(privateZip.records).toContain(marker);
        expect(await read()).toEqual(before);
        await expect(personal).toBeFocused();
        await fit(page,320,32);
      }
    }finally{await context.close();}
  });
}
