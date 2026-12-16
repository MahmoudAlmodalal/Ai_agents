import { LEARNING_STAGES } from '@/src/data/learningStages';
import { getAllProposedGroups } from '@/src/lib/educationalRoadmap';
import { getTopicBySlug } from '@/src/lib/topicRegistry';

export function projectGroupAnchor(groupId: string) {
  return `project-${groupId}`;
}

export function overviewStageAnchor(stageNumber: string) {
  return `overview-stage-${stageNumber}`;
}

export function stageTopicListAnchor(stageNumber: string) {
  return `overview-stage-${stageNumber}-lessons`;
}

export function stageTopicAnchor(slug: string) {
  return `overview-topic-${slug}`;
}

export function getLearningStageForTopic(slug: string) {
  return getLearningStageSummaries().find(stage => stage.groups.some(group => group.topicSlugs.includes(slug)));
}

/** Use stage entry topics to locate boundaries in the canonical detailed path. */
export function getLearningStageSummaries() {
  const groups = getAllProposedGroups();
  const entries = LEARNING_STAGES.map((stage) => groups.findIndex((group) => group.topicSlugs[0] === stage.startSlug));

  return LEARNING_STAGES.map((stage, index) => {
    const start = entries[index];
    const end = entries[index + 1] ?? groups.length;
    if (start < 0 || end <= start || (index === 0 && start !== 0)) {
      throw new Error(`Invalid overview boundary for ${stage.startSlug}`);
    }
    const stageGroups = groups.slice(start, end);
    const firstGroup = stageGroups[0];
    const lastGroup = stageGroups[stageGroups.length - 1];
    const lastSlug = lastGroup.topicSlugs[lastGroup.topicSlugs.length - 1];
    const firstTopic = getTopicBySlug(stage.startSlug);
    const lastTopic = getTopicBySlug(lastSlug);
    if (!firstTopic || !lastTopic) {
      throw new Error(`Missing overview topic boundary for ${stage.startSlug}`);
    }
    return {
      ...stage,
      overviewId: overviewStageAnchor(stage.stageNumber),
      projectPathHref: `/start#${projectGroupAnchor(firstGroup.id)}`,
      groups: stageGroups,
      firstTopic,
      lastTopic,
    };
  });
}
