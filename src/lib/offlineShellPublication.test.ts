import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

const origin = 'http://localhost:3000';
const indexName = 'ai-agents-shell-index-v2';
const stagePrefix = 'ai-agents-shell-stage-v2-';
const finalPrefix = 'ai-agents-shell-bundle-v2-';
const pointerPath = origin + '/__ai_agents_offline_v2__/shell-active';
const oldPointer = { bundleId: 'prior', cacheName: finalPrefix + 'prior' };
const urls = Array.from({length: 13}, (_, i) => origin + '/_next/static/chunks/exercise-' + i + '.js');
const homeOnly = origin + '/_next/static/chunks/home-extra.js';
const homeChild = origin + '/_next/static/chunks/home-child.js';
const homeHtml = '<html><script src="' + urls[0] + '"></script><script src="' + homeOnly + '"></script></html>';
const html = '<html>' + urls.map(url => '<script src="' + url + '"></script>').join('') + '</html>';
const yieldTurn = () => new Promise<void>(resolve => setImmediate(resolve));

function fixture(failure: 'none' | 'copy' | 'verify' = 'none', home: 'unavailable' | 'shared' | 'child-failure' = 'unavailable') {
  const requests = new Map<string, number>();
  const stores = new Map<string, Map<string, Response>>();
  const original = new Map<string, Response>([[pointerPath, new Response(JSON.stringify(oldPointer))]]);
  stores.set(indexName, original);
  const prior = new Map([[origin + '/saved', new Response('prior content')]]);
  stores.set(oldPointer.cacheName, prior);
  let active = 0, peak = 0, reads = 0, readPeak = 0, copies = 0;
  let writesFinished = 0, deletedWhileWriting = false, published = false;
  const isNewFinal = (name:string) => name.startsWith(finalPrefix) && name !== oldPointer.cacheName;

  const caches = {
    async open(name: string) {
      if (!stores.has(name)) stores.set(name, new Map());
      const data = stores.get(name)!;
      return {
        async keys() { return [...data.keys()]; },
        async match(key: string) {
          if (!isNewFinal(name)) return data.get(key)?.clone();
          reads++;
          readPeak = Math.max(readPeak, reads);
          try {
            await yieldTurn();
            if (failure === 'verify' && key === urls[4]) return undefined;
            return data.get(key)?.clone();
          } finally { reads--; }
        },
        async put(key: string, response: Response) {
          if (name === indexName && key === pointerPath) {
            const next = await response.clone().json();
            if (next.bundleId !== oldPointer.bundleId) {
              assert.equal(active, 0, 'no copy in flight at publication');
              assert.equal(reads, 0, 'no verification in flight at publication');
              const final = stores.get(next.cacheName)!;
              for (const url of [...urls, origin + '/saved']) assert.ok(final.has(url), url);
              published = true;
            }
          }
          if (isNewFinal(name)) {
            active++;
            peak = Math.max(peak, active);
            copies++;
            try {
              await yieldTurn();
              if (failure === 'copy' && key === urls[0]) throw new Error('synthetic copy failed');
              data.set(key, response.clone());
            } finally { active--; writesFinished++; }
          } else data.set(key, response.clone());
        },
        async delete(key: string) { return data.delete(key); },
      };
    },
    async delete(name: string) {
      if (isNewFinal(name) && (active || reads)) deletedWhileWriting = true;
      return stores.delete(name);
    },
  };
  const source=readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
  const build=runInNewContext(source+'\ncacheShellRoutes;', {
    URL, Response, AbortController, setTimeout, clearTimeout, caches,
    self:{location:new URL(origin),addEventListener(){}},
    fetch:async(url:string)=>{
      requests.set(url, (requests.get(url) || 0) + 1);
      if (url===origin+'/saved') return new Response(html,{headers:{'content-type':'text/html'}});
      if (url===origin+'/') return home === 'unavailable'
        ? new Response('not available',{status:503})
        : new Response(homeHtml,{headers:{'content-type':'text/html'}});
      if (url===homeChild && home === 'child-failure') return new Response('missing',{status:503});
      return new Response(url===homeOnly
        ? `const markup = '<script src="${urls[1]}"></script><script src="${homeChild}"></script>';`
        : '// exercise',{headers:{'content-type':'application/javascript'}});
    },
  }) as () => Promise<void>;
  return {
    build, stores, requests,
    metrics:()=>({active,peak,reads,readPeak,copies,writesFinished,deletedWhileWriting,published}),
    pointer:async()=>await stores.get(indexName)!.get(pointerPath)!.clone().json(),
  };
}

test('shell copies and verifies independent entries in bounded overlapping batches before publishing', async () => {
  const f=fixture();
  await f.build();
  const stats=f.metrics();
  assert.equal(stats.copies, urls.length + 2); // assets, saved document, manifest
  assert.equal(stats.writesFinished, stats.copies);
  assert.equal(stats.active,0);
  assert.equal(stats.reads,0);
  assert.equal(stats.peak, 4, 'bounded copy overlap');
  assert.equal(stats.readPeak, 4, 'bounded verification overlap');
  assert.equal(stats.published,true);
  assert.ok(![...f.stores.keys()].some(key=>key.startsWith(stagePrefix)));
  const pointer=await f.pointer();
  assert.notEqual(pointer.bundleId,oldPointer.bundleId);
  const final=f.stores.get(pointer.cacheName)!;
  const manifest=await final.get(origin+'/__ai_agents_offline_v2__/shell/'+pointer.bundleId+'/manifest.json')!.clone().json();
  assert.deepEqual(manifest.routes,['/saved']);
  assert.deepEqual(new Set(manifest.assets),new Set(urls));
  assert.equal(await final.get(origin+'/saved')!.clone().text(),html);
  assert.equal(await f.stores.get(oldPointer.cacheName)!.get(origin+'/saved')!.clone().text(),'prior content');
});

for(const failure of ['copy','verify'] as const) test('shell '+failure+' failure drains outstanding work before cleanup and preserves prior pointer', async () => {
  const f=fixture(failure);
  await assert.rejects(f.build(), failure==='copy' ? /synthetic copy failed/ : /saved-page dependency is missing/);
  const stats=f.metrics();
  assert.equal(stats.active,0);
  assert.equal(stats.reads,0);
  assert.equal(stats.writesFinished,stats.copies);
  assert.equal(stats.peak,4, "failure exercised concurrent copy");
  if (failure === "verify") assert.equal(stats.readPeak,4, "failure exercised concurrent validation");
  assert.equal(stats.deletedWhileWriting,false);
  assert.equal(stats.published,false);
  assert.deepEqual(await f.pointer(),oldPointer);
  assert.deepEqual([...f.stores.keys()].sort(),[indexName,oldPointer.cacheName].sort());
  assert.equal(await f.stores.get(oldPointer.cacheName)!.get(origin+'/saved')!.clone().text(),'prior content');
});


for (const home of ['shared','child-failure'] as const) test('shell reuses the complete saved graph while discovering optional home children: '+home, async () => {
  const f=fixture('none',home);
  await f.build();
  for (const url of urls) assert.equal(f.requests.get(url),1,'shared saved asset should not be fetched again: '+url);
  assert.equal(f.requests.get(homeOnly),1);
  assert.equal(f.requests.get(homeChild),1,'new transitive home dependency must still be fetched');
  const pointer=await f.pointer();
  const final=f.stores.get(pointer.cacheName)!;
  const manifest=await final.get(origin+'/__ai_agents_offline_v2__/shell/'+pointer.bundleId+'/manifest.json')!.clone().json();
  assert.deepEqual(manifest.routes,home==='shared'?['/saved','/']:['/saved']);
  assert.deepEqual(new Set(manifest.assets),new Set(home==='shared'?[...urls,homeOnly,homeChild]:urls));
  assert.equal(await final.get(origin+'/saved')!.clone().text(),html);
  if(home==='shared'){
    assert.equal(await final.get(origin+'/')!.clone().text(),homeHtml);
    assert.ok(final.has(homeChild));
  }else {
    assert.equal(final.has(origin+'/'),false,'failed optional graph must not publish home');
  }
  assert.equal(f.metrics().published,true);
});
