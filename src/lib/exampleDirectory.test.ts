import {test} from 'node:test';
import assert from 'node:assert/strict';
import {getAllTopics} from './topicRegistry';
import {exampleDirectory,exampleDirectoryHref,exampleDirectoryKey,exampleSearchPracticeContexts,searchExampleDirectory} from './exampleDirectory';

test('authored directory has unique stable topic/heading destinations and projects metadata only',()=>{
  const topics=getAllTopics();
  const groups=exampleDirectory(topics);
  const entries=groups.flatMap(topic=>topic.entries);
  assert.equal(groups.length,58);
  assert.ok(entries.length>=209);
  assert.equal(new Set(entries.map(exampleDirectoryKey)).size,entries.length);
  for(const entry of entries){
    assert.deepEqual(Object.keys(entry),['slug','number','topicTitle','anchor','label','codeFilenames']);
    assert.match(exampleDirectoryHref(entry),/^\/learn\/[a-z0-9-]+#[a-z][a-z0-9_-]*$/);
    assert.ok(!entry.anchor.startsWith('reader-'));
    assert.ok(!['react-search-practice','react-row-key-practice','frontend-catalog-practice'].includes(entry.anchor));
  }
  assert.equal(entries.filter(entry=>entry.anchor==='linux-resolved-path-proof').length,1);
});
test('directory excludes ambiguous or absent headings and never invents an interactive target',()=>{
  const groups=exampleDirectory([
    {slug:'one',number:'01',title:'One',htmlContent:'<h4 id="same">A</h4><div id="same"></div><h3 id="real">An <b>example</b></h3><h4 id="reader-only">Omit</h4><p id="not-a-heading">No</p><h4 id="empty"> </h4>'},
    {slug:'two',number:'02',title:'Two',htmlContent:'<div id="not-a-heading">No</div>'},
  ]);
  assert.deepEqual(groups,[{slug:'one',number:'01',title:'One',entries:[{slug:'one',number:'01',topicTitle:'One',anchor:'real',label:'An example',codeFilenames:[]}]}]);
});
test('example search distinguishes topic numbers, exact anchor IDs and normalized public titles',()=>{
  const entries=exampleDirectory(getAllTopics()).flatMap(topic=>topic.entries);
  for(const query of ['درس ٥١','۵۱','#51','موضوع 51']){
    assert.deepEqual(searchExampleDirectory(query,entries),entries.filter(entry=>entry.number==='51'));
  }
  for(const query of ['#linux-resolved-path-proof','LINUX-RESOLVED-PATH-PROOF','linux-server-operations#linux-resolved-path-proof']){
    assert.deepEqual(searchExampleDirectory(query,entries).map(entry=>entry.anchor),['linux-resolved-path-proof']);
  }
  assert.ok(searchExampleDirectory('الرَّابط الرَّمزي',entries).some(entry=>entry.anchor==='linux-resolved-path-proof'));
  assert.ok(searchExampleDirectory('CRC ZIP',entries).length===0); // body text isn't indexed
  for(const query of ['','    ','!!','#unknown-id','محاضرة ٢٠','موضوع 999'])assert.deepEqual(searchExampleDirectory(query,entries),[]);
});

test('pasted public section links resolve only exact indexed current-origin or local paths',()=>{
  const entries=exampleDirectory(getAllTopics()).flatMap(topic=>topic.entries);
  const origin='https://course.example';
  const path='/learn/linux-server-operations#linux-resolved-path-proof';
  const expected=entries.filter(entry=>exampleDirectoryHref(entry)===path);
  assert.equal(expected.length,1);
  for(const query of [path,origin+path,'  '+origin+path+'  ']){
    assert.deepEqual(searchExampleDirectory(query,entries,origin),expected);
  }
  assert.deepEqual(searchExampleDirectory(path,entries),expected);
  assert.deepEqual(searchExampleDirectory(origin+path,entries),[]);
  for(const query of [
    'https://elsewhere.example'+path,'http://course.example'+path,
    origin+'.elsewhere.example'+path,'https://course.example@elsewhere.example'+path,
    'https://elsewhere.example@course.example'+path,'//course.example'+path,
    origin+'/learn/../'+path.slice(1),origin+path+'?private=marker',
    origin+'/learn/linux-server-operations?learner=marker#linux-resolved-path-proof',
    '/learn/linux-server-operations','/learn/srs#linux-resolved-path-proof',
    '/learn/linux-server-operations#reader-explanation',origin+'/learn/linux-server-operations#%6cinux-resolved-path-proof',
    '/LEARN/linux-server-operations#linux-resolved-path-proof',
    'srs#linux-resolved-path-proof','linux-server-operations#reader-explanation',
  ])assert.deepEqual(searchExampleDirectory(query,entries,origin),[],query);
});

test('literal code filenames index only bounded opted-in code headers, not body text, inferred paths or language labels',()=>{
  const code=(label:string)=>'<div class="code-header"><span class="code-lang">'+label+'</span></div><pre><code>unlisted.py</code></pre>';
  const example=(id:string,label:string)=>'<section aria-labelledby="'+id+'"><h4 id="'+id+'">Example '+id+'</h4>'+code(label)+'<!-- reader-example-return:'+id+' --></section>';
  const html=example('first','Node.js · alpha.mjs · path/hidden.py · beta.py')+example('second','Python · beta.py')+
    '<h4 id="unslotted">No slot</h4>'+code('orphan.py')+
    '<h4 id="no-code">No code</h4><span class="code-lang">not-code.py</span><!-- reader-example-return:no-code -->'+
    '<h4 id="outside">Outside header</h4><span class="code-lang">outside.py</span><pre><code>test</code></pre><!-- reader-example-return:outside -->'+
    '<h4 id="cross">Cross</h4><h4 id="other">Other</h4>'+code('wrong.py')+'<!-- reader-example-return:cross -->'+
    example('duplicate','Python · duplicate.py')+'<!-- reader-example-return:duplicate -->';
  const entries=exampleDirectory([{slug:'one',number:'01',title:'One',htmlContent:html}])[0].entries;
  assert.deepEqual(entries.map(e=>[e.anchor,e.codeFilenames]),[
    ['first',['alpha.mjs','beta.py']],['second',['beta.py']],['unslotted',[]],['no-code',[]],['outside',[]],['cross',[]],['other',[]],['duplicate',[]],
  ]);
  assert.deepEqual(searchExampleDirectory('“BETA.PY”',entries).map(e=>e.anchor),['first','second']);
  assert.deepEqual(searchExampleDirectory('alpha.mjs',entries).map(e=>e.anchor),['first']);
  for(const query of ['unlisted.py','orphan.py','not-code.py','outside.py','wrong.py','duplicate.py','Node.js','hidden.py','path/hidden.py','folder/beta.py','/beta.py','https://foreign.invalid/beta.py'])
    assert.deepEqual(searchExampleDirectory(query,entries,'https://course.example'),[],query);
  const course=exampleDirectory(getAllTopics()).flatMap(t=>t.entries);
  assert.equal(searchExampleDirectory('read_revalidation_lab.mjs',course)[0]?.anchor,'api-read-revalidation-proof');
  assert.equal(searchExampleDirectory('read_revalidation_lab.mjs',course).length,1);
  assert.equal(searchExampleDirectory('quantity_lab.py',course)[0]?.number,'38');
});

test('explicit optional Next training paths are scoped to their authored header and heading, not inferred variants',()=>{
  const entries=exampleDirectory(getAllTopics()).flatMap(t=>t.entries);
  const paths=[
    ['app/layout-lab/template.jsx','nextjs-app-router','next-template-boundary-proof'],
    ['app/render-dynamic-lab/page.jsx','vercel-frontend-deployment','next-server-render-env-proof'],
  ];
  for(const [path,slug,anchor] of paths){
    const expected=entries.filter(e=>e.slug===slug&&e.anchor===anchor);
    assert.equal(expected.length,1);
    for(const query of [path,'“'+path.toUpperCase()+'”','«'+path+'»،'])
      assert.deepEqual(searchExampleDirectory(query,entries),expected);
    assert.ok(expected[0].codeFilenames.includes(path));
    for(const query of ['src/'+path,'/tmp/'+path,'./'+path,'other/'+path,path+'.bak','https://else.invalid/'+path])
      assert.deepEqual(searchExampleDirectory(query,entries),[],query);
    const header='<h4 id="'+anchor+'">Example</h4><div class="code-header"><span class="code-lang">'+path+'</span></div><pre><code>fixture</code></pre><!-- reader-example-return:'+anchor+' -->';
    assert.deepEqual(exampleDirectory([{slug:'other-topic',number:'01',title:'One',htmlContent:header}])[0].entries[0].codeFilenames,[]);
    assert.deepEqual(exampleDirectory([{slug,number:'01',title:'One',htmlContent:header.replaceAll(anchor,'different-anchor')}])[0].entries[0].codeFilenames,[]);
    assert.deepEqual(exampleDirectory([{slug,number:'01',title:'One',htmlContent:header.replace(path,'template.jsx')}])[0].entries[0].codeFilenames,['template.jsx']);
  }
  assert.deepEqual(searchExampleDirectory('app/page.jsx',entries),[]);
  assert.equal(searchExampleDirectory('template.jsx',entries)[0]?.anchor,'next-template-boundary-proof');
  assert.ok(searchExampleDirectory('UI/UX',entries).length>0);
});

test('partial simple source names resolve actual indexed filenames without guessing paths or full extensions',()=>{
  const entries=exampleDirectory(getAllTopics()).flatMap(t=>t.entries);
  for(const [query,anchor] of [
    ['csv_literal_cells_lab','python-csv-literal-cells-proof'],
    ['“CACHE_FILTER_KEY_LAB”','cache-filter-key-proof'],
    ['read_revalidation_lab','api-read-revalidation-proof'],
    ['csv_literal_cells_lab.p','python-csv-literal-cells-proof'],
  ]){
    assert.deepEqual(searchExampleDirectory(query,entries).map(e=>e.anchor),[anchor],query);
  }
  const partial=searchExampleDirectory('cache_filter',entries);
  assert.ok(partial.some(e=>e.anchor==='cache-filter-key-proof'));
  assert.equal(new Set(partial.map(exampleDirectoryKey)).size,partial.length);
  for(const query of ['folder/csv_literal_cells_lab','./cache_filter_key_lab','/tmp/cache_filter','cache_filter_key_lab.js','csv_literal_cells_lab.bak','app/layout-lab/template','https://other.invalid/cache_filter','unlisted_source_lab'])
    assert.deepEqual(searchExampleDirectory(query,entries,'https://course.example'),[],query);
});

test('search runtime descriptions come only from unique verified practice cards, not filename inference',()=>{
  const entries=exampleDirectory(getAllTopics()).flatMap(topic=>topic.entries);
  const entry=entries.find(item=>item.codeFilenames.includes('reset_baseline_lab.html'))!;
  const other=entries.find(item=>item.codeFilenames.includes('order_contract_lab.py'))!;
  const context={entry,filename:'reset_baseline_lab.html',runtime:'HTML + JS',limit:'local only'};
  const second={entry:other,filename:'order_contract_lab.py',runtime:'Python / SQLite',limit:'memory only'};
  assert.deepEqual(exampleSearchPracticeContexts([context,second]),[
    {key:exampleDirectoryKey(entry),filename:context.filename,runtime:context.runtime,limit:context.limit},
    {key:exampleDirectoryKey(other),filename:second.filename,runtime:second.runtime,limit:second.limit},
  ]);
  assert.deepEqual(exampleSearchPracticeContexts([context,{...context,runtime:'Other environment'},second]),[
    {key:exampleDirectoryKey(other),filename:second.filename,runtime:second.runtime,limit:second.limit},
  ]);
  assert.deepEqual(exampleSearchPracticeContexts([{...context,filename:'not-in-header.html'}]),[]);
  assert.deepEqual(exampleSearchPracticeContexts([{...context,runtime:''},{...second,limit:'  '}]),[]);
});
