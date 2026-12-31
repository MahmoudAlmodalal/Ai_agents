import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

function workerAssetScanner() {
  const origin = 'http://localhost:3000';
  const worker = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
  const scan = runInNewContext(`${worker}\nassetsFromJavaScript;`, {
    URL,
    self: { addEventListener() {}, location: new URL(origin) },
  }) as (source: string, from: string) => Set<string>;
  return { origin, scan };
}

test('the offline worker ignores compiled navigation links without dropping real static assets', () => {
  const { origin, scan } = workerAssetScanner();
  const contents = [
    // Webpack's emitted string opens a template link before concatenation.
    `'<a href="../'.concat(topicSlug,'/lesson.html">next</a>')`,
    `'<script src="./helper.js"></script>'`,
    `const chart = "static/chunks/255.chart.css";`,
    `'<img src="/_next/static/media/readme.svg">'`,
    `'<a href="/_next/static/chunks/">folder</a>'`,
    `'<a href="index.html">archive index</a>'`,
    `'<a href="./resources/availability-manifest.json">archive manifest</a>'`,
    `'<script src="/_next/static/chunks/data.json"></script>'`,
    `'<a href=")//templates">compiled pattern</a>'`,
  ].join(';');
  assert.deepEqual([...scan(contents, origin + '/_next/static/chunks/4445.archive.js')].sort(), [
    '/_next/static/chunks/255.chart.css',
    '/_next/static/chunks/data.json',
    '/_next/static/chunks/helper.js',
    '/_next/static/media/readme.svg',
  ].map(path => origin + path));
});

test('shell reuse accepts only listed immutable hashed files of the expected type', async () => {
  const origin = 'http://localhost:3000';
  const worker = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
  const read = runInNewContext(`${worker}\nreadReusableShellAsset;`, {
    URL,
    self: { addEventListener() {}, location: new URL(origin) },
  }) as (source: { assets: Set<string>; cache: { match(url: string): Promise<Response | undefined> } } | null, url: string) => Promise<Response | null>;

  const valid = origin + '/_next/static/chunks/webpack-0123456789abcdef.js';
  const css = origin + '/_next/static/css/1720aabbccddeeff.css';
  const versionedQuery = valid + '?old=true';
  const unhashed = origin + '/_next/static/chunks/page.js';
  const otherOrigin = 'https://example.test/_next/static/chunks/webpack-0123456789abcdef.js';
  const payload = origin + '/learn/user-flow-modeling';
  const source = {
    assets: new Set([valid, css, versionedQuery, unhashed, otherOrigin, payload]),
    cache: { match: async (url: string) => new Response('cached', { headers: {
      'cache-control': 'public, max-age=31536000, immutable',
      'content-type': url === css ? 'text/css; charset=utf-8' : 'application/javascript',
    } }) },
  };

  assert.equal(await (await read(source, valid))?.text(), 'cached');
  assert.equal(await (await read(source, css))?.text(), 'cached');
  for (const url of [versionedQuery, unhashed, otherOrigin, payload, origin + '/_next/static/chunks/other-0123456789abcdef.js']) {
    assert.equal(await read(source, url), null, url);
  }
  for (const response of [
    new Response('not immutable', { headers: { 'content-type': 'application/javascript' } }),
    new Response('not js', { headers: { 'cache-control': 'immutable', 'content-type': 'text/html' } }),
    new Response('unavailable', { status: 503, headers: { 'cache-control': 'immutable', 'content-type': 'application/javascript' } }),
    undefined,
  ]) {
    assert.equal(await read({ ...source, cache: { match: async () => response } }, valid), null);
  }
  assert.equal(await read({ ...source, cache: { match: async () => { throw new Error('cache unavailable'); } } }, valid), null);
});

test('only verified immutable entry assets from the original same-build shell can explain extra SPA assets',async()=>{
  const origin='http://localhost:3000';
  const worker=readFileSync(new URL('../../public/sw.js',import.meta.url),'utf8');
  const check=runInNewContext(worker+'\nassertLoadedAssetsPresent;',{
    URL,self:{addEventListener(){},location:new URL(origin)},
  }) as (data:unknown,assets:Set<string>,html:string,shell:unknown)=>Promise<void>;
  const current='newBuild_123456789';
  const old='oldBuild_123456789';
  const prefix=(id:string)=>'<!DOCTYPE html><!--'+id+'--><html lang="ar">';
  const route='/_next/static/chunks/app/page-0123456789abcdef.js';
  const css='/_next/static/css/1720aabbccddeeff.css';
  const bootstrap='/_next/static/chunks/webpack-0123456789abcdef.js';
  const unknown='/_next/static/chunks/old-build.js';
  const doc=(id:string)=>prefix(id)+'<script src="'+route+'"></script><link href="'+css+'" rel="stylesheet"><script src="'+bootstrap+'"></script>';
  const shell=(html:string,listed=[route,css,bootstrap],immutable=true)=>({
    assets:new Set(listed.map(path=>origin+path)),
    cache:{match:async(url:string)=>url===origin+'/'?new Response(html,{headers:{'content-type':'text/html'}}):listed.some(path=>url===origin+path)?new Response('asset',{headers:{
      'cache-control':immutable?'immutable':'no-cache',
      'content-type':url.endsWith('.css')?'text/css':'application/javascript',
    }}):undefined},
  });
  const reader=prefix(current);
  const assets=new Set([origin+bootstrap]);
  const data={loadedAssets:[bootstrap,route,css],loadedShellDocument:{path:'/',buildId:current}};
  await check({loadedAssets:[bootstrap]},assets,reader,null);
  await check(data,assets,reader,shell(doc(current)));
  for(const candidate of [
    {data:{...data,loadedShellDocument:undefined},html:reader,shell:shell(doc(current))},
    {data:{...data,loadedShellDocument:{path:'/',buildId:old}},html:reader,shell:shell(doc(current))},
    {data:{...data,loadedShellDocument:{path:'/other',buildId:current}},html:reader,shell:shell(doc(current))},
    {data,html:prefix(old),shell:shell(doc(current))},
    {data,html:'<html>',shell:shell(doc(current))},
    {data,html:reader,shell:shell(doc(old))},
    {data,html:reader,shell:shell(doc(current),[route,bootstrap])},
    {data,html:reader,shell:shell(doc(current),[route,css,bootstrap],false)},
    {data:{...data,loadedAssets:[...data.loadedAssets,unknown]},html:reader,shell:shell(doc(current))},
    {data:{...data,testLoadedAsset:route},html:reader,shell:shell(doc(current))},
  ]) await assert.rejects(check(candidate.data,assets,candidate.html,candidate.shell),/Unable to verify the loaded app assets/);
  // A previous bootstrap, even if listed in the same shell, is not scenery.
  await assert.rejects(check(data,new Set([origin+route,origin+css]),reader,shell(doc(current))),/Unable to verify the loaded app assets/);
});


test('the two additional public entry paths require a live same-build HTML and actual immutable assets',async()=>{
  const origin='http://localhost:3000',build='sameBuild_123456789';
  const worker=readFileSync(new URL('../../public/sw.js',import.meta.url),'utf8');
  const bootstrap='/_next/static/chunks/webpack-0123456789abcdef.js';
  const extra='/_next/static/chunks/app/start/page-0123456789abcdef.js';
  const html='<!DOCTYPE html><!--'+build+'--><html lang="ar"><script src="'+extra+'"></script>';
  const requests:string[]=[];
  let entryId=build,immutable=true,includeExtra=true;
  const check=runInNewContext(worker+'\nassertLoadedAssetsPresent;',{
    URL,self:{addEventListener(){},location:new URL(origin)},
    fetch:async(url:string,options:{redirect:string})=>{
      requests.push(url);assert.equal(options.redirect,'error');
      if(url===origin+'/start'||url===origin+'/learn'){
        return new Response('<!DOCTYPE html><!--'+entryId+'--><html>'+ (includeExtra?'<script src="'+extra+'"></script>':''),{headers:{'content-type':'text/html'}});
      }
      return new Response('asset',{headers:{'content-type':'application/javascript','cache-control':immutable?'immutable':'no-cache'}});
    },
  }) as (data:unknown,assets:Set<string>,html:string,shell:unknown)=>Promise<void>;
  const data={loadedAssets:[bootstrap,extra],loadedShellDocument:{path:'/start',buildId:build}};
  const assets=new Set([origin+bootstrap]);
  for(const path of ['/start','/learn']){
    requests.length=0;
    await check({...data,loadedShellDocument:{path,buildId:build}},assets,html,null);
    assert.deepEqual(requests,[origin+path,origin+extra]);
  }
  requests.length=0;
  await assert.rejects(check({...data,loadedShellDocument:{path:'/dashboard',buildId:build}},assets,html,null),/Unable to verify the loaded app assets/);
  assert.deepEqual(requests,[]);
  entryId='differentBuild_123456789';
  await assert.rejects(check(data,assets,html,null),/Unable to verify the loaded app assets/);
  entryId=build;includeExtra=false;
  await assert.rejects(check(data,assets,html,null),/Unable to verify the loaded app assets/);
  includeExtra=true;immutable=false;
  await assert.rejects(check(data,assets,html,null),/Unable to verify the loaded app assets/);
});
