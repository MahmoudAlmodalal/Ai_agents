'use client';

import { Focus, ListTree, Minimize2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReaderSection } from '@/src/lib/readerPlace';

const sessionKey = 'ai-agents-reader-focus-v1';

export function ReaderFocus({ sections }: { sections: readonly ReaderSection[] }) {
  const [ready, setReady] = useState(false);
  const [focused, setFocused] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const index = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setReady(true);
    try { setFocused(sessionStorage.getItem(sessionKey) === 'on'); }
    catch { /* The controls also work in memory. */ }
  }, []);

  function changeMode(enabled: boolean) {
    setFocused(enabled);
    setExpanded(false);
    try { sessionStorage.setItem(sessionKey, enabled ? 'on' : 'off'); }
    catch { /* No storage is required for reading. */ }
    toggle.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing || toggle.current?.closest('[inert]') || document.querySelector('dialog[open]')) return;
      if (event.altKey && event.shiftKey && event.code === 'KeyF') {
        event.preventDefault();
        changeMode(!focused);
      } else if (focused && event.key === 'Escape') {
        if (expanded) {
          setExpanded(false);
          index.current?.focus({ preventScroll: true });
        } else changeMode(false);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded, focused]);

  return <div className="reader-focus no-print" data-focused={focused}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false); }}>
    <button type="button" ref={toggle} disabled={!ready} aria-pressed={focused} aria-keyshortcuts="Alt+Shift+F"
      title="Alt + Shift + F" onClick={() => changeMode(!focused)}>
      {focused ? <Minimize2 aria-hidden size={18} /> : <Focus aria-hidden size={18} />}
      {focused ? 'خروج من التركيز' : 'وضع التركيز'}
    </button>
    {!focused && <kbd dir="ltr">Alt + Shift + F</kbd>}
    {focused && <>
      <button type="button" ref={index} aria-expanded={expanded} aria-controls="reader-focus-index"
        onClick={() => setExpanded(!expanded)}>
        <ListTree aria-hidden size={18} />العناوين
      </button>
      <nav id="reader-focus-index" aria-label="عناوين الدرس" hidden={!expanded}>
        {sections.map(([id, label]) => <a key={id} href={'#' + id}
          onClick={() => setExpanded(false)}><bdi>{label}</bdi></a>)}
      </nav>
    </>}
  </div>;
}
