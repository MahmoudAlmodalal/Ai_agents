import assert from 'node:assert/strict';
import test from 'node:test';
import { getLearningStageForTopic, getLearningStageSummaries, stageTopicListAnchor } from './learningStageMap';
import { getAllProposedGroups } from './educationalRoadmap';
import { getAllTopics, getTopicBySlug } from './topicRegistry';
import { COURSE_TOOL_GUIDE } from '../data/course-tool-guide';
import { COURSE_LECTURES } from './courseRoadmap';

test('the six overview stages partition the actual nineteen groups and fifty-eight topics', () => {
  const stages = getLearningStageSummaries();
  assert.equal(stages.length, 6);
  const groups = stages.flatMap((stage) => stage.groups);
  assert.equal(groups.length, 19);
  assert.deepEqual(groups.map((group) => group.id), getAllProposedGroups().map((group) => group.id));
  const slugs = groups.flatMap(({ topicSlugs }) => topicSlugs);
  assert.equal(new Set(slugs).size, 58);
  assert.deepEqual(slugs, getAllTopics().map(({ slug }) => slug));
  assert.deepEqual(stages.map(({ firstTopic, lastTopic }) => [firstTopic.number, lastTopic.number]), [
    ['01', '06'], ['07', '13'], ['14', '17'], ['18', '44'], ['45', '49'], ['50', '58'],
  ]);
  for (const stage of stages) {
    assert.equal(stage.groups[0].topicSlugs[0], stage.firstTopic.slug);
    assert.equal(stage.projectPathHref, `/start#project-${stage.groups[0].id}`);
  }
});

test('every reader resolves the lesson-list anchor of its exact canonical stage', () => {
  const stages = getLearningStageSummaries();
  const anchors = new Set<string>();
  for (const stage of stages) {
    anchors.add(stageTopicListAnchor(stage.stageNumber));
    for (const group of stage.groups) {
      for (const slug of group.topicSlugs) {
        assert.equal(getLearningStageForTopic(slug)?.stageNumber, stage.stageNumber, slug);
      }
    }
  }
  assert.equal(anchors.size, 6);
  assert.equal(getLearningStageForTopic('missing-topic'), undefined);
});


test('the course handoff uses the root DESIGN.md produced by Topic 29 in every current planning surface', () => {
  const design = getTopicBySlug('design-md-spec')!;
  assert.ok(design.outputs.includes('DESIGN.md'));
  const planning = getTopicBySlug('frontend-architecture-planning')!;
  assert.ok(planning.prerequisites.some((item) => item.includes('DESIGN.md')));
  assert.ok(planning.htmlContent.includes('DESIGN = "DESIGN.md"'));
  const surfaces = [
    planning.htmlContent,
    ...getLearningStageSummaries().flatMap((stage) => stage.deliverables),
    ...getAllProposedGroups().map((group) => group.descriptionAr),
    ...COURSE_TOOL_GUIDE.filter((tool) => tool.name === 'DESIGN.md').map((tool) => tool.output),
    ...COURSE_LECTURES.filter((lecture) => [8, 10].includes(lecture.number)).map((lecture) => lecture.prompt),
  ];
  assert.ok(surfaces.filter((text) => text.includes('DESIGN.md')).length >= 6);
  for (const text of surfaces) {
    assert.ok(!text.includes('docs/DESIGN.md'), text.slice(0, 100));
  }
});
