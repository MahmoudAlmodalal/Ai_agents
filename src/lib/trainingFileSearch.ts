import type { OnlineTrainingListing } from './onlineTrainingFiles';
import type { ExampleDirectoryEntry, ExampleSearchPracticeContext } from './exampleDirectory';
import { isExampleCodeReference, isPartialExampleCodeReference, matchesIndexedExampleCodeName } from './exampleCodeFilename';
import { normalizePastedFilename, normalizeTechnicalSearch } from '@/src/utils/searchUtils';

/** Recognize only a reviewed full path or complete filename. Shared by
 * both directory searches; never infer a file from a partial/local path. */
export function exactTrainingFileMatches<T extends Pick<OnlineTrainingListing,'filename'|'path'>>(query:string,entries:readonly T[]){
  const name=normalizePastedFilename(query);
  if(!name)return null;
  const paths=entries.filter(file=>file.path.toLowerCase()===name);
  if(paths.length)return {mode:'exact-path' as const,files:paths};
  const filenames=entries.filter(file=>file.filename.toLowerCase()===name);
  return filenames.length?{mode:'exact-name' as const,files:filenames}:null;
}

/** README.md is an extraction-entry convention, not a downloadable pack
 * filename. Offer only known complete instructions, never guess a local path. */
export function trainingPackReadmeChoices(query:string,entries:readonly OnlineTrainingListing[]){
  if(normalizePastedFilename(query)!=='readme.md'||exactTrainingFileMatches(query,entries))return [];
  return entries.filter(file=>file.kind==='core-packs'&&file.path.endsWith('/README.md')
    &&exactTrainingFileMatches(file.path,entries)?.files.length===1)
    .sort((a,b)=>a.filename.localeCompare(b.filename,'en')||a.path.localeCompare(b.path,'en'));
}

export function searchTrainingFiles(query:string,entries:readonly OnlineTrainingListing[]){
  if(!query.trim())return { mode:'idle' as const, files:[] };
  const exact=exactTrainingFileMatches(query,entries);
  if(exact)return exact;
  const name=normalizePastedFilename(query);
  // Don't treat a path or URL as a filename merely because the last
  // component matches. Only the complete published archive path is accepted.
  if(/[\\/:]/.test(query))return {mode:'none' as const,files:[]};
  const parts=normalizeTechnicalSearch(name??query);
  if(!parts)return {mode:'none' as const,files:[]};
  const files=entries.filter(file=>normalizeTechnicalSearch(file.filename).includes(parts))
    .sort((a,b)=>a.filename.localeCompare(b.filename,'en')||a.path.localeCompare(b.path,'en'));
  return {mode:files.length?'partial' as const:'none' as const,files};
}

/** A topic-bound file has a saved-lesson destination, not proof of a
 * downloaded copy. Other course resources have no corresponding saved card. */
export function savedTrainingFileLessonSlug(file:Pick<OnlineTrainingListing,'kind'|'href'>):string|null{
  if(!['core-files','core-packs','diagram-files','supplemental-examples'].includes(file.kind))return null;
  return /^\/learn\/([a-z0-9]+(?:-[a-z0-9]+)*)#[a-z0-9][a-z0-9_-]*$/i.exec(file.href)?.[1]??null;
}

// Public code-header references only, separate from downloadable files.
export type TrainingCodeReference={key:string;filename:string;number:string;label:string;href:string;practice?:Pick<ExampleSearchPracticeContext,'runtime'|'limit'>};
export function trainingCodeReferences(examples:readonly ExampleDirectoryEntry[],files:readonly OnlineTrainingListing[],practiceContexts:readonly ExampleSearchPracticeContext[]=[]):TrainingCodeReference[]{
  const downloads=new Set(files.map(file=>file.filename.toLowerCase()));
  const references=new Map<string,TrainingCodeReference>();
  for(const example of examples){
    const exampleKey=example.slug+'#'+example.anchor;
    for(const filename of example.codeFilenames){
      if(downloads.has(filename.toLowerCase()))continue;
      const key='code:'+filename+':'+exampleKey;
      const matches=practiceContexts.filter(context=>context.key===exampleKey&&context.filename===filename);
      const practice=matches.length===1?{runtime:matches[0].runtime,limit:matches[0].limit}:undefined;
      // The offline public code-name index calls this without current runtime
      // metadata; current-page context must never be attributed to an old copy.
      references.set(key,{key,filename,number:example.number,label:example.label,href:'/learn/'+exampleKey,...(practice?{practice}:{})});
    }
  }
  return [...references.values()];
}
export function findTrainingCodeReferences(query:string,entries:readonly TrainingCodeReference[]){
  const name=normalizePastedFilename(query);
  // Same actual-header matching as the example finder. An arbitrary
  // pasted path, wrong full extension or fuzzy prose must not invent a result.
  if(!name||(!isExampleCodeReference(name)&&!isPartialExampleCodeReference(name)))return [];
  return entries.filter(entry=>matchesIndexedExampleCodeName(entry.filename,name));
}
