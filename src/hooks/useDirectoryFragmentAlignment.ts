'use client';
import {useEffect,useRef} from 'react';

// A static directory can be focused before its interactive finder mounts.
// Remember only a visible focused target, and correct its position once the
// finder is ready. Never move keyboard focus or follow arbitrary fragments.
export function useDirectoryFragmentAlignment(ready:boolean,scope:string){
  const initialFragment=useRef<{target:HTMLElement;top:number}|null>(null);
  useEffect(()=>{
    initialFragment.current=null;
    const target=document.getElementById(window.location.hash.slice(1));
    if(target?.closest(scope)&&document.activeElement===target){
      const bounds=target.getBoundingClientRect();
      if(bounds.bottom>0&&bounds.top<window.innerHeight)initialFragment.current={target,top:bounds.top};
    }
  },[scope]);
  useEffect(()=>{
    const initial=initialFragment.current;
    if(!ready||!initial)return;
    const {target,top}=initial;
    let cancelled=false,frame=0;
    const events=['keydown','pointerdown','wheel','touchstart'] as const;
    const stop=()=>{cancelled=true;cancelAnimationFrame(frame);};
    for(const event of events)window.addEventListener(event,stop,{capture:true,passive:true});
    const align=()=>{
      if(cancelled||document.activeElement!==target||window.location.hash!=='#'+target.id)return;
      const header=document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0;
      const bounds=target.getBoundingClientRect();
      // A tall card can still intersect the viewport after the form
      // expands, yet its actions have fallen below the visible region.
      if(bounds.top<header||bounds.top>=window.innerHeight||bounds.top>top+32)target.scrollIntoView({behavior:'instant',block:'start'});
    };
    frame=requestAnimationFrame(align);
    // Font metrics can settle after hydration too. Retain native focus and
    // abandon alignment as soon as the learner interacts.
    void document.fonts.ready.then(()=>{if(!cancelled){cancelAnimationFrame(frame);frame=requestAnimationFrame(align);}});
    return()=>{stop();for(const event of events)window.removeEventListener(event,stop,true);};
  },[ready,scope]);
}
