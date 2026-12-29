'use client';

import {createContext,useCallback,useContext,useRef,useState,type ReactNode} from 'react';

// One pending browser write per directory. A filtered-out card still has a
// live promise, so the guard belongs above the list, not inside the card.
const CopyTextScope = createContext<{ busy: boolean; begin: () => boolean; end: () => void } | null>(null);

export function CopyTextDirectoryScope({children}:{children:ReactNode}){
  const active = useRef(false);
  const [busy,setBusy] = useState(false);
  const begin = useCallback(()=>{
    if(active.current)return false;
    active.current=true;
    setBusy(true);
    return true;
  },[]);
  const end = useCallback(()=>{
    active.current=false;
    setBusy(false);
  },[]);
  return <CopyTextScope.Provider value={{busy,begin,end}}>{children}</CopyTextScope.Provider>;
}


export function useCopyTextScope(){ return useContext(CopyTextScope); }
