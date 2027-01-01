'use client';

import {createContext,useCallback,useContext,useRef,useState,type ReactNode} from 'react';

// One pending browser write per mounted scope. A filtered-out card or
// navigated-away prompt still has a live promise; keep the guard above it.
const CopyTextScope = createContext<{ busy: boolean; generation: number; begin: () => number | false; end: () => void } | null>(null);

export function CopyTextDirectoryScope({children}:{children:ReactNode}){
  const active = useRef(false);
  const [busy,setBusy] = useState(false);
  const nextGeneration=useRef(0);
  const [generation,setGeneration]=useState(0);
  const begin = useCallback(()=>{
    if(active.current)return false;
    active.current=true;
    setBusy(true);
    const started=++nextGeneration.current;
    setGeneration(started);
    return started;
  },[]);
  const end = useCallback(()=>{
    active.current=false;
    setBusy(false);
  },[]);
  return <CopyTextScope.Provider value={{busy,generation,begin,end}}>{children}</CopyTextScope.Provider>;
}


export function useCopyTextScope(){ return useContext(CopyTextScope); }
