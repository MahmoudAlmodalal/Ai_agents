'use client';
import {useCallback,useEffect,useState} from 'react';
import {consentKey, openStore, ProjectStore, type Result} from './store';
import type {ProjectV1} from './schema';

const memory=new ProjectStore();
let connection:Promise<Result<ProjectStore>>|undefined;
const unavailable='تعذّر الحفظ على الجهاز. الجلسة مؤقتة فقط. نزّل نسخة قبل التحديث أو المغادرة.';
const initial={ready:false,store:memory,active:null as ProjectV1|null,persistent:false,error:''};

export function useWorkspace(){
  const [state,set]=useState(initial);
  const load=useCallback(async (enable=false)=>{
    try {
      const requested=enable || localStorage.getItem(consentKey)==='yes';
      // A tab with in-memory work must not silently switch data sources.
      const persistent=requested && !await memory.hasSessionRecords();
      if(enable && persistent)localStorage.setItem(consentKey,'yes');
      let store=memory;
      if(persistent){
        const opened=await (connection??=openStore());
        if(opened.status!=='ok'){connection=undefined;throw Error();}
        store=opened.value;
      }
      const id=await store.readMeta<string>('active');
      const current=id.value?await store.get(id.value):undefined;
      if(id.status!=='ok'||(current && (current.status!=='ok'||!current.value))){
        set({ready:true,store,persistent,active:null,error:'تعذّرت قراءة المشروع النشط. راجع مشاريعي دون استبدال النسخة.'});
        return;
      }
      set({ready:true,store,persistent,active:current?.value??null,error:requested&&!persistent?'توجد بيانات مؤقتة في هذا التبويب. احتفظ بنسخة منها وفعّل الحفظ في تبويب جديد.':''});
    } catch {
      const id=await memory.readMeta<string>('active');
      set({...initial,ready:true,active:id.value?(await memory.get(id.value)).value:null,error:unavailable});
    }
  },[]);
  useEffect(()=>{void load();},[load]);
  return {...state,enable:()=>load(true),refresh:load};
}
