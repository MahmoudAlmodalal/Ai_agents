import type {TopicItem} from '@/src/types/topic';
import {authoredHeadingSections} from './readerPlace';
import {codeFilenamesInHeader,isExampleCodeReference,isPartialExampleCodeReference,matchesIndexedExampleCodeName} from './exampleCodeFilename';
import {normalizePastedFilename,normalizeTechnicalSearch,normalizeTopicNumber,parseTopicNumberQuery,stripHtml} from '@/src/utils/searchUtils';

export const EXAMPLE_DIRECTORY_PATH='/learn/examples';
export const EXAMPLE_DIRECTORY_SEARCH_ID='example-directory-search';
export const LEARN_EXAMPLE_DIRECTORY_LINK_ID='learn-example-directory';
export const EXAMPLE_DIRECTORY_LOG_ID='example-training-log';
export const exampleDirectoryTopicId=(slug:string)=>'examples-topic-'+slug;

export type ExampleDirectoryEntry={
  slug:string; number:string; topicTitle:string; anchor:string; label:string; codeFilenames:string[];
};
export type ExampleDirectoryTopic={slug:string;number:string;title:string;entries:ExampleDirectoryEntry[]};

// Index names explicitly written in the code-header of a bounded, opted-in
// authored example. Do not infer names from code bodies, prose or filesystem paths.
// Restrict to simple lowercase source filenames and individually opted-in
// training paths, not language names like Node.js or inferred filesystem paths.
function exampleCodeFilenames(html:string,slug:string,anchor:string):string[]{
  const slot='<!-- reader-example-return:'+anchor+' -->';
  if(html.split(slot).length!==2)return [];
  const heading=new RegExp('<h[34]\\b[^>]*\\sid=(["\'])'+anchor+'\\1[^>]*>[\\s\\S]*?<\\/h[34]\\s*>','i').exec(html);
  const end=html.indexOf(slot);
  if(!heading||end<=heading.index+heading[0].length)return [];
  const content=html.slice(heading.index+heading[0].length,end);
  if(/<h[34]\b[^>]*\sid=/i.test(content)||!/<pre\b[^>]*>\s*<code\b/i.test(content))return [];
  const names=new Set<string>();
  for(const match of content.matchAll(/<div\b[^>]*\sclass=["']code-header["'][^>]*>\s*<span\b[^>]*\sclass=["']code-lang["'][^>]*>([\s\S]*?)<\/span\s*>/gi)){
    for(const name of codeFilenamesInHeader(stripHtml(match[1]),{slug,anchor}))names.add(name);
  }
  return [...names];
}

export function exampleDirectory(topics:readonly Pick<TopicItem,'slug'|'number'|'title'|'htmlContent'>[]):ExampleDirectoryTopic[]{
  return topics.flatMap(topic=>{
    const entries=authoredHeadingSections(topic.htmlContent).map(([anchor,label])=>({
      slug:topic.slug, number:topic.number,topicTitle:topic.title,anchor,label,codeFilenames:exampleCodeFilenames(topic.htmlContent,topic.slug,anchor),
    }));
    return entries.length?[{slug:topic.slug,number:topic.number,title:topic.title,entries}]:[];
  });
}
export const exampleDirectoryKey=(entry:ExampleDirectoryEntry)=>entry.slug+'#'+entry.anchor;
export const exampleDirectoryHref=(entry:ExampleDirectoryEntry)=>'/learn/'+exampleDirectoryKey(entry);
// Separate descriptions for the static directory, live search results and
// curated cards. All can display the same lesson simultaneously.
export const exampleDirectoryContextId=(entry:Pick<ExampleDirectoryEntry,'slug'|'anchor'>,surface:string,part:'code'|'runtime')=>
  'example-context:'+surface+':'+entry.slug+':'+entry.anchor+':'+part;


// Project only confirmed copy-only practice cards into results. A source name
// or language-like extension alone is not evidence of a runtime. Ambiguous
// memberships are omitted instead of selecting whichever group comes first.
export type ExampleSearchPracticeContext={key:string;filename:string;runtime:string;limit:string};
export function exampleSearchPracticeContexts(items:readonly {
  entry:ExampleDirectoryEntry;filename:string;runtime:string;limit:string;
}[]):ExampleSearchPracticeContext[]{
  const contexts=new Map<string,ExampleSearchPracticeContext>();
  const ambiguous=new Set<string>();
  for(const item of items){
    if(!item.entry.codeFilenames.includes(item.filename)||!item.runtime.trim()||!item.limit.trim())continue;
    const key=exampleDirectoryKey(item.entry);
    if(contexts.has(key))ambiguous.add(key);
    else contexts.set(key,{key,filename:item.filename,runtime:item.runtime,limit:item.limit});
  }
  return [...contexts.values()].filter(item=>!ambiguous.has(item.key));
}

export function searchExampleDirectory(input:string,entries:readonly ExampleDirectoryEntry[],currentOrigin?:string){
  const query=input.trim();
  if(!query)return [];
  // A pasted public reader link is a literal lookup, not a fuzzy title
  // search or a destination supplied by the input. Only this origin (as
  // supplied by the browser) and canonical relative paths are eligible.
  // No query parameters, dot segments, credentials, encoded aliases or
  // unindexed fragments are silently normalized into a different link.
  if(query.startsWith('/')||/^[a-z][a-z0-9+.-]*:\/\//i.test(query)){
    const path=query.startsWith('/')?query:
      currentOrigin&&query.startsWith(currentOrigin+'/')?query.slice(currentOrigin.length):null;
    return path===null?[]:entries.filter(entry=>exampleDirectoryHref(entry)===path);
  }
  const number=parseTopicNumberQuery(query)??normalizeTopicNumber(query);
  if(number!==null)return entries.filter(entry=>normalizeTopicNumber(entry.number)===number);
  const literal=query.toLowerCase();
  if(literal.startsWith('#'))return entries.filter(entry=>'#'+entry.anchor===literal);
  const exact=entries.filter(entry=>entry.anchor===literal||exampleDirectoryKey(entry)===literal);
  if(exact.length||/^[a-z0-9-]+#[a-z][a-z0-9_-]*$/.test(literal))return exact;
  const filename=normalizePastedFilename(query);
  if(filename&&isExampleCodeReference(filename)){
    return entries.filter(entry=>entry.codeFilenames.some(name=>matchesIndexedExampleCodeName(name,filename)));
  }
  // Full relative paths require an exact opt-in above. Never guess from
  // a basename inside a pasted path. Plain paired terms such as UI/UX
  // still participate in public-title search.
  if(filename?.includes('/')&&(/\.[a-z0-9]+$/.test(filename)||filename.split('/').length>2||filename.startsWith('.')||/[_-]/.test(filename)))return [];
  // A learner may remember a source name without its extension, or
  // stop typing the extension. Match only actual simple indexed names,
  // never inferred paths or filenames inside lesson text.
  const partialSourceName=filename&&isPartialExampleCodeReference(filename)
    ?filename:null;
  const codeMatches=partialSourceName?entries.filter(entry=>entry.codeFilenames.some(name=>
    matchesIndexedExampleCodeName(name,partialSourceName))):[];
  if(partialSourceName?.includes('.'))return codeMatches;
  const normalized=normalizeTechnicalSearch(query);
  if(!normalized)return codeMatches;
  const terms=normalized.split(' ');
  const textMatches=entries.filter(entry=>{
    const haystack=normalizeTechnicalSearch([entry.label,entry.topicTitle,entry.anchor,entry.slug].join(' '));
    return terms.every(term=>haystack.includes(term));
  });
  const codeKeys=new Set(codeMatches.map(exampleDirectoryKey));
  return [...codeMatches,...textMatches.filter(entry=>!codeKeys.has(exampleDirectoryKey(entry)))];
}
