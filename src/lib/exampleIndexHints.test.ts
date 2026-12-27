import assert from 'node:assert/strict';
import test from 'node:test';
import {authoredHeadingSections} from './readerPlace';
import {exampleIndexHints} from './exampleIndexHints';

test('index facts come from present unique headings, verified file metadata and bounded copy snippets',()=>{
  const html='<h4 id="core">Core</h4><pre><code>abc</code></pre><!-- reader-example-return:core -->'
    +'<h4 id="extra">Extra</h4><pre><code>xyz</code></pre><!-- reader-example-return:extra -->'
    +'<h4 id="copy">Copy</h4><pre><code>abc</code></pre><!-- reader-example-return:copy -->'
    +'<h4 id="none">No code</h4><!-- reader-example-return:none -->'
    +'<h4 id="empty">Empty</h4><pre><code>  </code></pre><!-- reader-example-return:empty -->'
    +'<h4 id="unmarked">Not opted in</h4><pre><code>abc</code></pre>'
    +'<h4 id="wrong">Wrong boundary</h4><h4 id="nested">Nested</h4><pre><code>abc</code></pre><!-- reader-example-return:wrong -->'
    +'<h4 id="dup">Duplicate</h4><h4 id="dup">Duplicate</h4><!-- reader-example-return:dup -->';
  const sections=authoredHeadingSections(html);
  const hints=exampleIndexHints(html,sections,[
    {anchor:'core',kind:'core-files'}, {anchor:'extra',kind:'supplemental-examples'},
    {anchor:'extra',kind:'supplemental-examples'}, {anchor:'dup',kind:'core-files'}, {anchor:'not-here',kind:'core-packs'},
  ],new Set(['core','copy','none','unmarked','dup']));
  assert.deepEqual([...hints],[
    ['core',['core-files','rubric']],
    ['extra',['supplemental-examples']],
    ['copy',['copy','rubric']],
    ['none',['rubric']],
  ]);
  assert.deepEqual([...exampleIndexHints(html,[['core','Core']],[],new Set())],[['core',['copy']]]);
});
