import type {TopicItem} from '@/src/types/topic';
import {authoredHeadingSections} from './readerPlace';
import {normalizeTechnicalSearch,normalizeTopicNumber,parseTopicNumberQuery} from '@/src/utils/searchUtils';

export const EXAMPLE_DIRECTORY_PATH='/learn/examples';
export const LEARN_EXAMPLE_DIRECTORY_LINK_ID='learn-example-directory';
export const exampleDirectoryTopicId=(slug:string)=>'examples-topic-'+slug;

export type ExampleDirectoryEntry={
  slug:string; number:string; topicTitle:string; anchor:string; label:string;
};
export type ExampleDirectoryTopic={slug:string;number:string;title:string;entries:ExampleDirectoryEntry[]};

export function exampleDirectory(topics:readonly Pick<TopicItem,'slug'|'number'|'title'|'htmlContent'>[]):ExampleDirectoryTopic[]{
  return topics.flatMap(topic=>{
    const entries=authoredHeadingSections(topic.htmlContent).map(([anchor,label])=>({
      slug:topic.slug, number:topic.number,topicTitle:topic.title,anchor,label,
    }));
    return entries.length?[{slug:topic.slug,number:topic.number,title:topic.title,entries}]:[];
  });
}
export const exampleDirectoryKey=(entry:ExampleDirectoryEntry)=>entry.slug+'#'+entry.anchor;
export const exampleDirectoryHref=(entry:ExampleDirectoryEntry)=>'/learn/'+exampleDirectoryKey(entry);

export function searchExampleDirectory(input:string,entries:readonly ExampleDirectoryEntry[]){
  const query=input.trim();
  if(!query)return [];
  const number=parseTopicNumberQuery(query)??normalizeTopicNumber(query);
  if(number!==null)return entries.filter(entry=>normalizeTopicNumber(entry.number)===number);
  const literal=query.toLowerCase();
  if(literal.startsWith('#'))return entries.filter(entry=>'#'+entry.anchor===literal);
  const exact=entries.filter(entry=>entry.anchor===literal||exampleDirectoryKey(entry)===literal);
  if(exact.length)return exact;
  const normalized=normalizeTechnicalSearch(query);
  if(!normalized)return [];
  const terms=normalized.split(' ');
  return entries.filter(entry=>{
    const haystack=normalizeTechnicalSearch([entry.label,entry.topicTitle,entry.anchor,entry.slug].join(' '));
    return terms.every(term=>haystack.includes(term));
  });
}
