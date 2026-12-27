'use client';

import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

const destinations = [['/', 'الدروس'], ['/prompts', 'البرومبتات'], ['/tools', 'الأدوات']] as const;
const fragment = '#studio-search=';

// The fragment is read only on the chosen catalogue and never sent to the server.
export function useStudioSearch(ready: boolean, apply: (text: string) => void, selector: string) {
  const latest = useRef(apply);
  useEffect(() => {latest.current = apply;});
  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    function sync() {
      if (!location.hash.startsWith(fragment)) return;
      const value = new URLSearchParams(location.hash.slice(1)).get('studio-search')?.trim();
      if (!value || value.length > 160) return;
      latest.current(value);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const field = document.querySelector<HTMLInputElement>(selector);
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block:'center' });
      });
    }
    sync();
    window.addEventListener('hashchange',sync);
    window.addEventListener('studio-search',sync);
    return () => {
      window.removeEventListener('hashchange',sync);
      window.removeEventListener('studio-search',sync);
      cancelAnimationFrame(frame);
    };
  },[ready,selector]);
}

export function StudioSearch() {
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query,setQuery] = useState('');
  return <>
    <button type="button" className="studio-search" aria-haspopup="dialog" aria-label="بحث سريع"
      onClick={()=>{ modal.current?.showModal(); input.current?.focus(); }}>
      <Search size={20} aria-hidden />
    </button>
    <dialog ref={modal} className="studio-dialog" aria-labelledby="studio-query-title">
      <form onSubmit={event=>{
        event.preventDefault();
        const target = new FormData(event.currentTarget).get('scope');
        const destination = destinations.find(([href])=>href===target)?.[0] ?? '/';
        const url = destination + fragment + encodeURIComponent(query.trim());
        modal.current?.close();
        if (location.pathname + location.hash === url) window.dispatchEvent(new Event('studio-search'));
        else location.assign(url);
      }}>
        <div className="studio-row">
          <h2 id="studio-query-title">وين بدّك تبحث؟</h2>
          <button type="button" aria-label="إغلاق البحث" onClick={()=>modal.current?.close()}><X aria-hidden /></button>
        </div>
        <label htmlFor="studio-query">كلمة أو عنوان</label>
        <input ref={input} id="studio-query" dir="auto" type="search" maxLength={160} required value={query}
          onChange={e=>setQuery(e.target.value)} placeholder="مثلاً تصميم الواجهة" />
        <fieldset>
          <legend className="sr-only">مجال البحث</legend>
          {destinations.map(([href,title],i)=><label key={href}>
            <input type="radio" name="scope" value={href} defaultChecked={i===0} /> {title}
          </label>)}
        </fieldset>
        <button disabled={!query.trim()} className="studio-button"><Search size={17} aria-hidden />عرض النتائج</button>
      </form>
    </dialog>
  </>;
}
