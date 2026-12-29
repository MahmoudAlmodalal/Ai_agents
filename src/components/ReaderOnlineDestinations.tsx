'use client';

import {createContext, useContext, useEffect, useId, useState, type ReactNode} from 'react';

const OnlineDestinationState = createContext<{ offline: boolean; statusId: string; markOffline: () => void }>({
  offline: false, statusId: '', markOffline: () => {},
});

/** Only for destinations outside the verified saved lesson. Native links work
 * before JavaScript; an observed offline signal pauses their navigation while
 * retaining the original link element and keyboard focus. */
export function ReaderOnlineDestinations({children, offlineMessage}: {
  children: ReactNode; offlineMessage: string;
}) {
  const [offline, setOffline] = useState(false);
  const statusId = useId();
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  return <OnlineDestinationState.Provider value={{offline, statusId, markOffline: () => setOffline(true)}}>
    {children}
    {offline && <p id={statusId} role="status" className="mt-1 text-xs font-bold leading-6 text-[var(--text-muted)]">{offlineMessage}</p>}
  </OnlineDestinationState.Provider>;
}

export function ReaderOnlineDestinationLink({href, children, className, describedBy, newTab = false}: {
  href: string; children: ReactNode; className: string; describedBy: string; newTab?: boolean;
}) {
  const {offline, statusId, markOffline} = useContext(OnlineDestinationState);
  function guard(event: {preventDefault: () => void}) {
    const disconnected = !navigator.onLine;
    if (offline || disconnected) event.preventDefault();
    // A stale disabled render during reconnection must not re-mark an
    // already-online browser offline.
    if (disconnected) markOffline();
  }
  return <a href={offline ? undefined : href} target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined}
    role={offline ? 'link' : undefined}
    tabIndex={offline ? 0 : undefined} aria-disabled={offline || undefined}
    aria-describedby={describedBy + (offline ? ' ' + statusId : '')}
    className={className + (offline ? ' cursor-not-allowed !text-[var(--text-muted)]' : '')}
    onClick={guard} onAuxClick={guard}>
    {children}
  </a>;
}
