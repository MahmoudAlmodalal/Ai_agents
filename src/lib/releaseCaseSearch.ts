import {normalizeTechnicalSearch} from '@/src/utils/searchUtils';

export type ReleaseCaseSearchEntry={id:string;label:string;title:string;group:string};

const normalized=(value:string)=>normalizeTechnicalSearch(value).replace(/[٠-٩۰-۹]/g,char=>{
  const arabic='٠١٢٣٤٥٦٧٨٩'.indexOf(char);
  return String(arabic>=0?arabic:'۰۱۲۳۴۵۶۷۸۹'.indexOf(char));
});

/** Queries never become destinations. Results are existing native case titles. */
export function searchReleaseCases(input:string,entries:readonly ReleaseCaseSearchEntry[]){
  const query=input.trim();
  if(!query||/[\\/:]/.test(query))return [];
  const literal=query.toLowerCase();
  if(literal.startsWith('#'))return entries.filter(entry=>'#'+entry.id===literal);
  const exact=entries.filter(entry=>entry.id===literal);
  if(exact.length)return exact;
  const terms=normalized(query).split(' ').filter(Boolean);
  if(!terms.length)return [];
  return entries.filter(entry=>{
    const text=normalized([entry.label,entry.title,entry.group,entry.id].join(' '));
    return terms.every(term=>text.includes(term));
  });
}
