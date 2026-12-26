import type { OnlineTrainingListing } from './onlineTrainingFiles';
import { normalizePastedFilename, normalizeTechnicalSearch } from '@/src/utils/searchUtils';

export function searchTrainingFiles(query:string,entries:readonly OnlineTrainingListing[]){
  if(!query.trim())return { mode:'idle' as const, files:[] };
  const name=normalizePastedFilename(query);
  if(name){
    const paths=entries.filter(file=>file.path.toLowerCase()===name);
    if(paths.length)return {mode:'exact-path' as const,files:paths};
    const filenames=entries.filter(file=>file.filename.toLowerCase()===name);
    if(filenames.length)return {mode:'exact-name' as const,files:filenames};
  }
  // Don't treat a path or URL as a filename merely because the last
  // component matches. Only the complete published archive path is accepted.
  if(/[\\/:]/.test(query))return {mode:'none' as const,files:[]};
  const parts=normalizeTechnicalSearch(name??query);
  if(!parts)return {mode:'none' as const,files:[]};
  const files=entries.filter(file=>normalizeTechnicalSearch(file.filename).includes(parts))
    .sort((a,b)=>a.filename.localeCompare(b.filename,'en')||a.path.localeCompare(b.path,'en'));
  return {mode:files.length?'partial' as const:'none' as const,files};
}
