'use client';

import { useWorkspace } from '@/src/lib/workspace/useWorkspace';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { ArrowLeft, FolderOpen, Rocket } from 'lucide-react';
import { readLaunch, LAUNCH_KEY, launchCount } from '@/src/lib/launchGuide';
import { launchSteps } from '@/src/data/launchPrompts';

function useProjectStep(){
  const [count, setCount] = useState<number|null>(null);
  useEffect(() => {
    const sync = () => {
      try {
        const saved = readLaunch(localStorage.getItem(LAUNCH_KEY) ?? '');
        setCount(saved ? saved.results.length : null);
      } catch { setCount(null); }
    };
    sync();
    window.addEventListener('storage',sync);
    window.addEventListener('pageshow',sync);
    return () => {
      window.removeEventListener('storage',sync);
      window.removeEventListener('pageshow',sync);
    };
  }, []);
  return count;
}

export function ProjectAction({dashboard=false}: {dashboard?:boolean}){
  const {active} = useWorkspace();
  const legacy = useProjectStep();
  const count = active?.launch.results.length ?? legacy;
  const stage = launchSteps('undecided')[count ?? 0];
  const title = count === null ? 'ابدأ مشروعك' : stage ? 'كمّل مشروعك' : 'اعرض ملخّصك';
  if (!dashboard) return <Link href="/prompts/launch" className="studio-button">
    <Rocket size={20} aria-hidden />{title}<ArrowLeft size={19} aria-hidden />
  </Link>;
  return <Link className="studio-resume" href="/prompts/launch">
    <FolderOpen size={24} aria-hidden />
    <span><strong>{title}</strong><small>{stage?.title ?? 'أنهيت خطوات الورشة حسب تأكيدك'}</small></span>
    <div><b>{count ?? 0} / {launchCount}</b><progress aria-label="خطوات المشروع المؤكدة" value={count ?? 0} max={launchCount} /></div>
    <ArrowLeft size={20} aria-hidden />
  </Link>;
}
