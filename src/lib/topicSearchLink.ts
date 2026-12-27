import { CATEGORY_METADATA } from '@/src/data/topicCategories';
import { parseCatalogLessonAddress } from '@/src/utils/searchUtils';
import type { ContentType, TopicCategory } from '@/src/types/topic';

const SEARCH_PREFIX = '#topic-search=';
export const TOPIC_SHARE_QUERY_LIMIT = 160;
const categories = new Set<string>(['all', ...CATEGORY_METADATA.map(({ id }) => id)]);
const types = new Set<string>(['all', 'diagram', 'prompt', 'code', 'checklist', 'glossary'] satisfies ContentType[]);
export type SharedTopicSearch = { query: string; category: TopicCategory; contentType: ContentType };

function publicQuery(value: string) {
  const lesson = parseCatalogLessonAddress(value);
  if (lesson) return '/learn/' + lesson;
  return value.replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim();
}

export function isTopicSearchFragment(hash: string) {
  return hash.startsWith(SEARCH_PREFIX);
}

export function topicSearchFragment(state: SharedTopicSearch): string | null {
  const query = publicQuery(state.query);
  if (!query || query.length > TOPIC_SHARE_QUERY_LIMIT) return null;
  const payload = new URLSearchParams({ 'topic-search': query });
  if (state.category !== 'all') payload.set('category', state.category);
  if (state.contentType !== 'all') payload.set('type', state.contentType);
  return `#${payload.toString()}`;
}

export function readTopicSearchFragment(hash: string): SharedTopicSearch | null {
  if (!isTopicSearchFragment(hash) || hash.length > 2300) return null;
  const params = new URLSearchParams(hash.slice(1));
  const query = publicQuery(params.get('topic-search') ?? '');
  if (!query || query.length > TOPIC_SHARE_QUERY_LIMIT) return null;
  const category = params.get('category') ?? 'all';
  const contentType = params.get('type') ?? 'all';
  return {
    query,
    category: categories.has(category) ? category as TopicCategory : 'all',
    contentType: types.has(contentType) ? contentType as ContentType : 'all',
  };
}
