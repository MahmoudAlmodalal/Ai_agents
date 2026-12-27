'use client';
import {useEffect,useRef,useState} from 'react';
import type {TrainingCodeReference} from './trainingFileSearch';

export const COURSE_CODE_INDEX_PATH='/course-code-index.json';
type IndexState={status:'idle'|'loading'|'error'}|{status:'ready'; entries:readonly TrainingCodeReference[]};
function isCodeIndex(value:unknown):value is TrainingCodeReference[]{
  return Array.isArray(value)&&value.every(entry=>entry &&
    typeof entry.key==='string' && typeof entry.filename==='string' &&
    typeof entry.number==='string' && typeof entry.label==='string' &&
    typeof entry.href==='string' && /^\/learn\/[a-z0-9-]+#[a-z][a-z0-9_-]*$/.test(entry.href));
}

export function useCourseCodeReferences(enabled:boolean){
  const [state,setState]=useState<IndexState>({status:'idle'});
  const [attempt,retry]=useState(0);
  const cached=useRef<readonly TrainingCodeReference[]|null>(null);
  useEffect(()=>{
    if(!enabled||cached.current)return;
    let active=true;
    const controller=new AbortController();
    setState({status:'loading'});
    // The static public index is downloaded as a whole. Search terms stay
    // on the device and no authored HTML is added to the initial page.
    fetch(COURSE_CODE_INDEX_PATH,{signal:controller.signal,cache:'no-store'})
      .then(response=>{
        if(!response.ok)throw Error('Course code index unavailable');
        return response.json();
      }).then((entries:unknown)=>{
        if(!isCodeIndex(entries))throw Error('Invalid course code index');
        if(!active)return;
        cached.current=entries;
        setState({status:'ready',entries});
      }).catch(()=>{
        if(active)setState({status:'error'});
      });
    return()=>{active=false;controller.abort();};
  },[enabled,attempt]);
  return {state,retry:()=>retry(value=>value+1)};
}
