import { PRODUCTION_WORKSHEETS } from './productionAnchors';
import { buildTopicSearchFields,compileTopicMatcher,matchRubricWorksheetFilename,matchProductionWorksheetResource,normalizeArabic,normalizePastedFilename,normalizeTechnicalSearch,normalizeTopicNumber,parseProductionLectureNumber,parseTopicNumberQuery } from '@/src/utils/searchUtils';

export type RubricDirectoryEntry={
  slug:string;
  number:string;
  title:string;
  rubricWorksheetFilename:string;
  printFilename?:string;
  criteria:number;
  contentVersion:number;
};

export function searchRubricDirectory(query:string,entries:readonly RubricDirectoryEntry[]){
  const trimmed=query.trim();
  if(!trimmed)return {mode:'idle' as const,entries:[]};
  const exact=matchRubricWorksheetFilename(trimmed,entries);
  if(exact)return {mode:normalizePastedFilename(trimmed)===exact.path?'exact-path' as const:'exact-name' as const,entries:[exact.topic]};
  const printName=normalizePastedFilename(trimmed);
  if(printName){
    const matches=entries.filter(entry=>/^[a-z0-9-]+$/.test(entry.slug)
      && entry.printFilename==='rubric-evidence-'+entry.slug+'-print.html'
      && (printName===entry.printFilename||printName==='course/topics/'+entry.slug+'/'+entry.printFilename));
    if(matches.length===1)return {mode:printName===matches[0].printFilename?'exact-print-name' as const:'exact-print-path' as const,entries:matches};
  }
  const resource=matchProductionWorksheetResource(trimmed);
  if(resource){
    const worksheets=PRODUCTION_WORKSHEETS.filter(item=>item.lesson===resource.lesson&&item.id===resource.id&&item.artifact===resource.filename);
    if(worksheets.length===1)return {mode:'production' as const,entries:[],worksheet:worksheets[0],match:printName===resource.path?'path' as const:'name' as const,archivePath:resource.path};
  }
  const lectureNumber=parseProductionLectureNumber(trimmed);
  if(lectureNumber!==null){
    const worksheet=PRODUCTION_WORKSHEETS.find(item=>String(item.lesson)===lectureNumber);
    return worksheet?{mode:'production' as const,entries:[],worksheet,match:'lecture' as const,archivePath:matchProductionWorksheetResource(worksheet.artifact)?.path}:{mode:'production-not-found' as const,entries:[]};
  }
  const number=parseTopicNumberQuery(trimmed)??normalizeTopicNumber(trimmed);
  if(number!==null){
    const matches=entries.filter(entry=>normalizeTopicNumber(entry.number)===number);
    return {mode:matches.length===1?'topic-number' as const:'none' as const,entries:matches.length===1?matches:[]};
  }
  // An authored title may itself have punctuation such as "Python:".
  // Exact title matching is a metadata lookup, not navigation to the query.
  const exactTitle=entries.filter(entry=>normalizeArabic(entry.title)===normalizeArabic(trimmed));
  if(exactTitle.length)return {mode:'partial' as const,entries:exactTitle};
  // Only identical authored archive paths qualify. Do not recognize URLs,
  // machine paths or suffixes of paths and do not read a learner's files.
  if(/[\\/]/.test(trimmed)||/^[A-Za-z]:[^\s]/.test(trimmed))return {mode:'none' as const,entries:[]};
  const phrase=normalizePastedFilename(trimmed)??trimmed;
  if(!normalizeTechnicalSearch(phrase))return {mode:'none' as const,entries:[]};
  const matchesText=compileTopicMatcher(phrase);
  const matches=entries.filter(entry=>matchesText(buildTopicSearchFields([entry.title,entry.slug,entry.rubricWorksheetFilename,entry.printFilename??''])));
  return {mode:matches.length?'partial' as const:'none' as const,entries:matches};
}
