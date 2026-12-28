import { normalizeArabic } from '@/src/utils/searchUtils';
import { isExampleCodeReference, isPartialExampleCodeReference, matchesIndexedExampleCodeName } from './exampleCodeFilename';

export type ReaderExampleQuickEntry = { id:string;label:string;codeNames:readonly string[] };

/** Search only actual labels and indexed code-header names in this reader. */
export function matchReaderExamples(query:string,entries:readonly ReaderExampleQuickEntry[]){
  const raw=query.trim().toLowerCase();
  if(!raw)return [];
  // A full filename is an exact filename request, not a guessed basename.
  if(isExampleCodeReference(raw))return entries.filter(entry=>entry.codeNames.some(name=>matchesIndexedExampleCodeName(name,raw)));
  if(raw.includes('.')&&isPartialExampleCodeReference(raw))return entries.filter(entry=>entry.codeNames.some(name=>matchesIndexedExampleCodeName(name,raw)));
  // A pasted path or wrong full extension must not turn into a fuzzy
  // filename match. Plain paired titles such as UI/UX can still match titles.
  if(/\.[a-z0-9]+$/i.test(raw)||raw.startsWith('/')||raw.includes('://'))return [];
  const text=normalizeArabic(raw);
  return entries.filter(entry=>
    Boolean(text&&normalizeArabic(entry.label).includes(text))||
    (isPartialExampleCodeReference(raw)&&entry.codeNames.some(name=>matchesIndexedExampleCodeName(name,raw)))
  );
}
