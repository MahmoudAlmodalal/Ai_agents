import { expect, test } from '@playwright/test';
import { expectReaderNavigation, type ReaderNavigationEvidence } from './support/reader-navigation';

const directory='/learn/examples';
const target='/learn/postgresql-database-setup#postgres-not-valid-proof';
const path=target.split('#')[0];
const token='synthetic-private-search-9384';
test.use({serviceWorkers:'block'});

test('held RSC reports an observed pending request without claiming a response or route commit', async ({page,context,baseURL})=>{
  const origin=new URL(baseURL!).origin;
  let entered=false, release=()=>{};
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await context.route(url=>url.origin===origin&&url.pathname===path,async route=>{
    const r=route.request();
    if(r.isNavigationRequest()||!(r.headers().rsc==='1'||new URL(r.url()).searchParams.has('_rsc'))){
      await route.continue();return;
    }
    entered=true;await gate;await route.continue().catch(()=>{});
  });
  try{
    await page.setViewportSize({width:320,height:800});
    await page.goto(directory);
    const field=page.getByRole('searchbox');
    await field.fill(token);
    const link=page.locator('a[data-postgres-practice="postgresql-database-setup#postgres-not-valid-proof"]');
    const reports:ReaderNavigationEvidence[]=[];
    await expect(expectReaderNavigation(page,target,()=>link.press('Enter'),e=>reports.push(e))).rejects.toThrow('toHaveURL');
    expect(entered).toBe(true);
    expect(reports).toHaveLength(1);
    const [evidence]=reports;
    expect(evidence.targetPath).toBe(path);
    expect(evidence.activationFinishedMs).not.toBeNull();
    expect(evidence.exactDestination).toBe(false);
    expect(evidence.events).toContainEqual(expect.objectContaining({event:'request',path,rsc:true,startedObserved:true}));
    expect(evidence.events.filter(e=>'path' in e&&e.path===path).map(e=>e.event)).toEqual(['request']);
    expect(evidence.events.some(e=>e.event==='navigation'&&e.exactDestination)).toBe(false);
    expect(JSON.stringify(evidence)).not.toContain(token);
    expect(JSON.stringify(evidence)).not.toContain('_rsc=');
    await expect(page).toHaveURL(directory);
    await expect(field).toHaveValue(token);
  }finally{release();await context.unrouteAll({behavior:'wait'});}
});

test('completed response is distinguished from navigation and query values are excluded',async({page})=>{
  await page.goto(directory);
  const reports:ReaderNavigationEvidence[]=[];
  await expect(expectReaderNavigation(page,target,async()=>{
    // Synthetic read only; intentionally no navigation. Not a real user transition.
    const status=await page.evaluate(async({path,token})=>{
      const response=await fetch(path+'?fixture='+encodeURIComponent(token));
      await response.arrayBuffer();
      return response.status;
    },{path,token});
    expect(status).toBe(200);
  },e=>reports.push(e))).rejects.toThrow('toHaveURL');
  expect(reports).toHaveLength(1);
  const [evidence]=reports;
  const request=evidence.events.filter(e=>'path' in e&&e.path===path);
  expect(request.map(e=>e.event)).toEqual(['request','response','finished']);
  expect(request[1]).toEqual(expect.objectContaining({status:200,fromServiceWorker:false}));
  expect(request[0]).toEqual(expect.objectContaining({document:false,rsc:false}));
  expect(request[0]).toEqual(expect.objectContaining({id:(request[2] as {id:number}).id}));
  expect(evidence.exactDestination).toBe(false);
  expect(evidence.events.some(e=>e.event==='navigation'&&e.exactDestination)).toBe(false);
  expect(JSON.stringify(evidence)).not.toContain(token);
  expect(JSON.stringify(evidence)).not.toContain('fixture=');
});

test('diagnostics cap events and do not replace the original activation failure',async({page,baseURL})=>{
  const origin=new URL(baseURL!).origin;
  await page.goto(directory);
  await page.route(url=>url.origin===origin&&url.pathname===path,route=>route.fulfill({status:200,body:'synthetic'}));
  const reports:ReaderNavigationEvidence[]=[];
  const original=new Error('synthetic activation failed');
  await expect(expectReaderNavigation(page,target,async()=>{
    let finished=0;
    const onFinished=(r:import('@playwright/test').Request)=>{
      if(new URL(r.url()).pathname===path)finished++;
    };
    page.on('requestfinished',onFinished);
    try {
      await page.evaluate(async path=>{
        for(let i=0;i<30;i++)await (await fetch(path+'?synthetic='+i)).text();
      },path);
      await expect.poll(()=>finished).toBe(30);
    }finally{page.off('requestfinished',onFinished);}
    throw original;
  },e=>{reports.push(e);throw new Error('synthetic reporter failed');})).rejects.toBe(original);
  expect(reports).toHaveLength(1);
  expect(reports[0].events).toHaveLength(80);
  expect(reports[0].droppedEvents).toBeGreaterThanOrEqual(10);
  expect(reports[0].activationFinishedMs).toBeNull();
  expect(JSON.stringify(reports[0])).not.toContain('synthetic=');
});
