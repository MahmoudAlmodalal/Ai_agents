import { supplementalTrainingLogSections } from './supplementalTrainingLog';
import { QUANTITY_LAB_EVIDENCE as quantityEvidence, QUANTITY_LAB_MODE_REFERENCE as quantityModes } from '../data/quantityLabEvidence';
import { AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT, AGENT_TASK_REVIEW_ID, AGENT_TASK_REVIEW_STEPS } from '../data/agentTaskReview';
import assert from 'node:assert/strict';
import test from 'node:test';
import { LOCAL_LABS, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_BEFORE_RUN_GUIDE, LOCAL_LAB_AFTER_RUN_GUIDE, localLabDirectoryLinkId } from '../data/localLabs';
import { getAllTopics } from './topicRegistry';
import { authoredHeadingSections, supplementaryExampleEvidenceIds, readReaderPlace, readerPlaceKey, readerPlacesForTopic, type ReaderSection } from './readerPlace';
import { LAB_EVIDENCE_ROUNDS } from '../data/labEvidenceActivity';
import { withReaderHeadingTargets } from './readerHeadingTargets';

const sections = [
  ['reader-explanation', 'الشرح الكامل'],
  ['reader-checklist', 'قائمة التحقق'],
] as const satisfies readonly ReaderSection[];

test('a reading place is limited to one topic, its current content version and actual section IDs', () => {
  const records = new Map([[readerPlaceKey('project-idea-mvp'), JSON.stringify({ version: 3, anchor: 'reader-checklist' })]]);
  const store = { getItem: (key: string) => records.get(key) ?? null };
  assert.deepEqual(readReaderPlace(store, 'project-idea-mvp', 3, sections), { state: 'saved', anchor: 'reader-checklist' });
  assert.deepEqual(readReaderPlace(store, 'discovery-grill-me', 3, sections), { state: 'empty' });
  assert.deepEqual(readReaderPlace(store, 'project-idea-mvp', 4, sections), { state: 'stale' });
  assert.deepEqual(readReaderPlace(store, 'project-idea-mvp', 2, sections.slice(0, 1)), { state: 'newer' });
  assert.deepEqual(readReaderPlace(store, 'project-idea-mvp', 3, sections.slice(0, 1)), { state: 'stale' });
  assert.equal(records.size, 1);
});

test('invalid, unknown, and unreadable markers are distinguished without rewriting storage', () => {
  for (const input of ['{', 'null', '{"version":"3","anchor":"reader-explanation"}', '{"version":1.2,"anchor":"reader-explanation"}']) {
    assert.deepEqual(readReaderPlace({ getItem: () => input }, 'srs', 3, sections), { state: 'invalid' });
  }
  assert.deepEqual(readReaderPlace({ getItem: () => '{"version":3,"anchor":"unexpected"}' }, 'srs', 3, sections), { state: 'stale' });
  assert.deepEqual(readReaderPlace({ getItem: () => { throw new Error('Storage denied'); } }, 'srs', 3, sections), { state: 'unavailable' });
});


test('authored reading places keep only stable unique headings and leave the ordinary reader anchors intact', () => {
  const topic = getAllTopics()[0];
  const custom = { ...topic, htmlContent: `<section id="dup"><h3 id="dup">Duplicate</h3></section>
<h4 class="large" id="evidence-example">مثال <code dir="ltr">API</code> &amp; قاعدة</h4>
<h3 id="reader-glossary-title">Reserved</h3><h4>Untitled for navigation</h4>` };
  const result = readerPlacesForTopic(custom, true);
  assert.ok(result.some(([id]) => id === 'reader-explanation'));
  assert.deepEqual(result.filter(([id]) => !id.startsWith('reader-')), [['evidence-example', 'مثال API & قاعدة']]);
  assert.deepEqual(authoredHeadingSections(custom.htmlContent), [['evidence-example', 'مثال API & قاعدة']]);
  assert.ok(!result.some(([id]) => id === 'reader-glossary-title' || id === 'dup'));
});

test('the separately rendered React exercise is offered only for its own lesson', () => {
  const topics = getAllTopics();
  function sections(slug: string) {
    const topic = topics.find(item => item.slug === slug);
    assert.ok(topic);
    return readerPlacesForTopic(topic, true);
  }
  const exercise = ['react-search-practice', 'جرّب توصل ردود البحث بترتيب مختلف'];
  assert.deepEqual(sections('react-components-state').filter(([id]) => id === exercise[0]), [exercise]);
  const react = topics.find(item => item.slug === 'react-components-state')!;
  assert.ok(!authoredHeadingSections(react.htmlContent).some(([id]) => id === exercise[0]));
  assert.ok(sections('react-components-state').some(([id]) => id === 'react-row-key-practice'));
  assert.ok(!authoredHeadingSections(react.htmlContent).some(([id]) => id === 'react-row-key-practice'));
  assert.ok(sections('react-components-state').some(([id]) => id === 'react-state-queue-practice'));
  assert.ok(!authoredHeadingSections(react.htmlContent).some(([id]) => id === 'react-state-queue-practice'));
  assert.ok(!sections('tailwind-css-responsive').some(([id]) => id === 'react-state-queue-practice'));
  assert.ok(sections('react-components-state').some(([id]) => id === 'react-derived-selection-practice'));
  assert.ok(!authoredHeadingSections(react.htmlContent).some(([id]) => id === 'react-derived-selection-practice'));
  assert.ok(!sections('tailwind-css-responsive').some(([id]) => id === 'react-derived-selection-practice'));
  assert.ok(sections('react-components-state').some(([id]) => id === 'react-subscription-practice'));
  assert.ok(!authoredHeadingSections(react.htmlContent).some(([id]) => id === 'react-subscription-practice'));
  assert.ok(!sections('tailwind-css-responsive').some(([id]) => id === 'react-subscription-practice'));
  assert.ok(sections('react-components-state').some(([id]) => id === 'react-nested-state-practice'));
  assert.ok(!authoredHeadingSections(react.htmlContent).some(([id]) => id === 'react-nested-state-practice'));
  assert.ok(!sections('typescript-types').some(([id]) => id === 'react-nested-state-practice'));
  assert.ok(!sections('tailwind-css-responsive').some(([id]) => id === exercise[0]));
});

test('native focus is added only to indexed authored headings without changing their source text', () => {
  const html = `<h3 id="example">مثال</h3><h4 id='already' tabindex="-1">قائم</h4><h4 id="other">غير مفهرس</h4><section id="exercise">تمرين</section>`;
  assert.equal(withReaderHeadingTargets(html, [['example', 'مثال'], ['already', 'قائم'], ['exercise', 'تمرين']]),
    `<h3 id="example" tabindex="-1">مثال</h3><h4 id='already' tabindex="-1">قائم</h4><h4 id="other">غير مفهرس</h4><section id="exercise">تمرين</section>`);
});

test('only opt-in slots for indexed examples produce reader returns', () => {
  const html = '<h4 id="example">مثال</h4><!-- reader-example-return:example --><!-- reader-example-return:unknown -->';
  const result = withReaderHeadingTargets(html, [['example', 'مثال']]);
  assert.match(result, /href="#reader-example-index-link-example"/);
  assert.match(result, /aria-describedby="example" href="#reader-example-index-link-example"/);
  const malformed='<h4 id="example">first</h4><div id="example">duplicate</div><!-- reader-example-return:example -->';
  assert.doesNotMatch(withReaderHeadingTargets(malformed, [['example', 'first']]), /aria-describedby="example"/);
  assert.doesNotMatch(result, /href="#reader-example-index-link-unknown"/);
  assert.equal(withReaderHeadingTargets(html, []), html);
});

test('only a curated lab in its own topic links to the matching directory card and exact blank evidence file', () => {
  for (const lab of LOCAL_LABS) {
    const topic = getAllTopics().find(item => item.slug === lab.slug)!;
    const sections = readerPlacesForTopic(topic, true);
    const html = withReaderHeadingTargets(topic.htmlContent, sections, topic.slug);
    assert.ok(topic.outputs.includes(lab.projectOutput), lab.slug + ' must name an actual lesson output');
    assert.ok(html.includes(lab.projectNext));
    assert.ok(html.includes(lab.projectOutput));
    assert.ok(html.includes('href="#reader-outputs"'));
    assert.ok(html.includes('href="/learn#' + localLabDirectoryLinkId(lab.slug) + '"'));
    assert.ok(html.includes('href="#reader-local-lab-jump"'));
    const log = 'href="data:text/plain;charset=utf-8,' + encodeURIComponent(LOCAL_LAB_LOG) + '" download="' + LOCAL_LAB_LOG_FILENAME + '"';
    const start = html.indexOf('aria-label="جهّز سجل التدريب قبل التشغيل"');
    const header = html.indexOf('id="' + lab.anchor + '"');
    const source = html.indexOf('data:application/', start);
    assert.ok(header >= 0 && start > header && source > start, lab.slug);
    assert.equal(html.split(log).length - 1, 2 + supplementalTrainingLogSections(topic.htmlContent, sections, lab.anchor).length, lab.slug);
    assert.ok(html.slice(start, source).includes(LOCAL_LAB_BEFORE_RUN_GUIDE));
    assert.ok(html.slice(start, source).includes('نزّل سجل المختبر قبل التشغيل'));
    assert.ok(html.slice(source).includes(LOCAL_LAB_AFTER_RUN_GUIDE));
    assert.ok(html.slice(source).includes('نزّل سجل المختبر الفارغ'));
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([id]) => id !== lab.anchor), topic.slug).includes('aria-label="جهّز سجل التدريب قبل التشغيل"'));
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections, 'other-topic').includes('download="' + LOCAL_LAB_LOG_FILENAME + '"'));
  }
});

test('only each exact curated source lab can return to its corresponding evidence auction round',()=>{
  for(const topic of getAllTopics()){
    const sections=authoredHeadingSections(topic.htmlContent);
    const rendered=withReaderHeadingTargets(topic.htmlContent,sections,topic.slug);
    const round=LAB_EVIDENCE_ROUNDS.find(item=>item.slug===topic.slug);
    const routes=[...rendered.matchAll(/href="\/learn#(evidence-round-[0-9]+)"/g)].map(match=>match[1]);
    assert.deepEqual(routes,round?[round.onlineAnchor]:[],topic.slug);
    if(round){
      assert.ok(!withReaderHeadingTargets(topic.htmlContent,sections.filter(([id])=>id!==round.anchor),topic.slug).includes('/learn#'+round.onlineAnchor));
      assert.ok(!withReaderHeadingTargets(topic.htmlContent.replace('<!-- reader-example-return:'+round.anchor+' -->',''),sections,topic.slug).includes('/learn#'+round.onlineAnchor));
    }
  }
});

test('only the three exact agent review lab return slots offer the blank project template', () => {
  const dataUrl = 'href="data:text/plain;charset=utf-8,' + encodeURIComponent(AGENT_TASK_PROJECT_TEXT) + '" download="' + AGENT_TASK_PROJECT_FILENAME + '"';
  for (const topic of getAllTopics()) {
    const sections = authoredHeadingSections(topic.htmlContent);
    const step = AGENT_TASK_REVIEW_STEPS.find(item => item.slug === topic.slug);
    const rendered = withReaderHeadingTargets(topic.htmlContent, sections, topic.slug);
    assert.equal(rendered.split(dataUrl).length - 1, step ? 1 : 0, topic.slug);
    assert.equal(rendered.includes('href="/learn#' + AGENT_TASK_REVIEW_ID + '"'), Boolean(step));
    const witnessLinks=[...rendered.matchAll(/href="\/learn#(agent-task-step-[1-3])"/g)].map(m=>m[1]);
    assert.deepEqual(witnessLinks,step?[step.onlineAnchor]:[],topic.slug);
    if (!step) continue;
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([id]) => id !== step.anchor), topic.slug).includes(dataUrl));
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([id])=>id!==step.anchor),topic.slug).includes('/learn#'+step.onlineAnchor));
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections, 'other-topic').includes(dataUrl));
  }
});


test('the historical quantity evidence is embedded only in its own reviewed source section', () => {
  for (const topic of getAllTopics()) {
    const sections = authoredHeadingSections(topic.htmlContent);
    const rendered = withReaderHeadingTargets(topic.htmlContent, sections, topic.slug);
    const included = topic.slug === quantityEvidence.slug;
    assert.equal(rendered.includes('id="reader-quantity-evidence"'), included);
    assert.equal(rendered.includes('data-quantity-mode-observation='), included);
    if (!included) continue;
    assert.ok(rendered.includes(quantityEvidence.sourceSha256));
    assert.ok(rendered.includes(quantityEvidence.hashCommand));
    assert.ok(rendered.includes(quantityEvidence.scope));
    assert.ok(rendered.includes(quantityModes.time));
    assert.equal((rendered.match(/data-quantity-mode-observation=/g)||[]).length,4);
    assert.ok(rendered.indexOf('id="reader-quantity-evidence"') > rendered.indexOf('نزّل سجل المختبر الفارغ'));
    assert.ok(!withReaderHeadingTargets(topic.htmlContent, sections.filter(([anchor]) => anchor !== quantityEvidence.anchor), topic.slug).includes('id="reader-quantity-evidence"'));
  }
});

test('lab footer offers its own rubric only when the worksheet is available and authored return slot is present',()=>{
  const topics=getAllTopics();
  for(const lab of LOCAL_LABS){
    const topic=topics.find(item=>item.slug===lab.slug)!;
    const sections=readerPlacesForTopic(topic,true);
    const html=withReaderHeadingTargets(topic.htmlContent,sections,topic.slug,true);
    assert.equal((html.match(/id="reader-lab-evidence"/g)||[]).length,1,lab.slug);
    assert.match(html,/href="#reader-rubric">افتح معايير هذا الدرس وورقة الدليل الفارغة/);
    const without=withReaderHeadingTargets(topic.htmlContent,sections,topic.slug,false);
    assert.doesNotMatch(without,/افتح معايير هذا الدرس وورقة الدليل الفارغة/);
    const noSlot=withReaderHeadingTargets(topic.htmlContent.replace(`<!-- reader-example-return:${lab.anchor} -->`,''),sections,topic.slug,true);
    assert.doesNotMatch(noSlot,/id="reader-lab-evidence"|افتح معايير هذا الدرس وورقة الدليل الفارغة/);
  }
});

test('supplemental evidence jumps require a unique opted-in heading and an existing worksheet', () => {
  const html = '<h4 id="core">Core</h4><!-- reader-example-return:core -->'
    + '<h4 id="extra">Extra</h4><!-- reader-example-return:extra -->'
    + '<h4 id="twice">Twice</h4><!-- reader-example-return:twice --><!-- reader-example-return:twice -->'
    + '<h4 id="no-slot">No slot</h4><!-- reader-example-return:missing -->';
  assert.deepEqual(supplementaryExampleEvidenceIds(html, authoredHeadingSections(html), 'core'), ['extra']);
  for (const topic of getAllTopics()) {
    const listed=authoredHeadingSections(topic.htmlContent);
    const lab=LOCAL_LABS.find(item=>item.slug===topic.slug);
    const expected=supplementaryExampleEvidenceIds(topic.htmlContent,listed,lab?.anchor);
    for(const include of [true,false]){
      const rendered=withReaderHeadingTargets(topic.htmlContent,listed,topic.slug,include);
      assert.deepEqual([...rendered.matchAll(/data-supplemental-example-evidence="([^"]+)"/g)].map(m=>m[1]).sort(),include?[...expected].sort():[]);
      if(include && expected.length) assert.match(rendered,/href="#reader-rubric">افتح معايير مشروعك وورقة الدليل الفارغة/);
    }
  }
});
