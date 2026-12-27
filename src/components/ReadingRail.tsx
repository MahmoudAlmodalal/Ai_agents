'use client';

import { useEffect, useRef, useState } from 'react';
import { ListTree, ChevronDown } from 'lucide-react';

export function ReadingRail({ items }: {items: [string, string][]}) {
  const [expanded,setExpanded] = useState(true);
  const [active,setActive] = useState('');
  const progress = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLElement>(null);

  useEffect(() => {
    const elements = items.map(([id]) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const article = document.querySelector('article.reader-main-surface');
    let frame = 0;
    const sync = () => {
      frame = 0;
      const rect = article?.getBoundingClientRect();
      const pageEnd = document.querySelector('.reader-page-shell')?.getBoundingClientRect().bottom;
      if (rail.current) rail.current.style.visibility = pageEnd !== undefined && pageEnd < rail.current.offsetHeight + 90 ? 'hidden' : '';
      const fraction = rect ? (window.innerHeight - rect.top) / Math.max(rect.height,1) : 0;
      if (progress.current) progress.current.style.transform = 'scaleX(' + Math.max(0, Math.min(1,fraction)) + ')';
      let top = -Infinity;
      let next = '';
      for (const element of elements) {
        const y = element.getBoundingClientRect().top;
        if (y > top && y < window.innerHeight * .35) { top = y; next = element.id; }
      }
      setActive(next);
    };
    const update = () => { if (!frame) frame = requestAnimationFrame(sync); };
    const resize = new ResizeObserver(update);
    if (article) resize.observe(article);
    update();
    window.addEventListener('scroll',update,{passive:true});
    window.addEventListener('resize',update);
    return () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',update);
      window.removeEventListener('resize',update);
    };
  },[items]);

  return <>
    <div className="studio-reading-progress no-print" aria-hidden><div ref={progress} /></div>
    <nav ref={rail} className="studio-rail no-print" aria-label="مراحل قراءة الدرس">
      <button type="button" onClick={()=>setExpanded(!expanded)} aria-expanded={expanded} aria-controls="reading-stops">
        <ListTree size={19} aria-hidden/>مسار الدرس<ChevronDown size={16} aria-hidden/>
      </button>
      <ol hidden={!expanded} id="reading-stops">
        {items.map(([id, label],index)=><li key={id}>
          <a href={'#'+id} aria-current={active===id?'location':undefined}><span>{index+1}</span>{label}</a>
        </li>)}
      </ol>
    </nav>
  </>;
}
