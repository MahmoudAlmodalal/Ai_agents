import assert from 'node:assert/strict';
import test from 'node:test';
import {toPortfolioView,portfolioHtml} from './portfolio';
import {newProject} from './store';

test('publish only explicit public fields with encoded HTML and a manually tested URL',()=>{
  const p=newProject('<script>"&','PRIVATE_IDEA','static');
  p.launch.note='PRIVATE_NOTE';
  p.launch.url='https://example.org/';
  const choice={title:true,description:"'<img>",technologies:['React','PRIVATE'],tested:true};
  assert.equal(toPortfolioView(p,choice).url,null);
  p.launch.results=Array(16).fill('PRIVATE');
  assert.equal(toPortfolioView(p,{...choice,tested:false}).url,null);
  const html=portfolioHtml(toPortfolioView(p,choice));
  assert.match(html,/href="https:\/\/example.org\/"/);
  assert.match(html,/&lt;script&gt;&quot;&amp;/);
  assert.doesNotMatch(html,/PRIVATE|<script|<img/);
  assert.ok(!html.includes(p.id));
  p.launch.url='https://example.org/?token=a';
  assert.equal(toPortfolioView(p,choice).url,null);
});
