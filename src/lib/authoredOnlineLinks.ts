import {createHistoryScopedNavigationReturn,restoreResultFocus} from './localNavigationReturn';

const returned = createHistoryScopedNavigationReturn<{index:number;href:string}>();
const onlineNote = 'فتح هذه الصفحة يحتاج اتصالًا بالإنترنت؛ حفظ الدرس وحده لا يضمن توفرها.';
const offlineNote = 'المتصفح بدون اتصال. ابقَ في الدرس؛ يرجع الرابط عند عودة الاتصال.';

const witnessReturn = (url:URL) => url.pathname==='/learn' && /^#agent-task-step-[1-3]$/.test(url.hash);
const onlinePath = (url:URL) =>
  url.pathname==='/templates' || url.pathname==='/prompts' || url.pathname.startsWith('/prompts/') ||
  url.pathname==='/learn/training-files' || witnessReturn(url);

function restoreAttribute(element:HTMLElement,name:string,value:string|null){
  if(value===null)element.removeAttribute(name);
  else element.setAttribute(name,value);
}

/** Pause only authored destinations outside the saved lesson. The original
 * markup remains native before scripts, and local fragments/downloads are
 * untouched. Keep the same node focused through disconnect and reconnect. */
export function attachAuthoredOnlineLinks(root:HTMLElement,prefix:string,navigate:(href:string)=>void){
  const entries=Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href]')).flatMap(link=>{
    // Only site-relative links for the known directory/page families.
    const href=link.getAttribute('href');
    if(!href||!href.startsWith('/')||href.startsWith('//')||link.hasAttribute('download'))return [];
    const url=new URL(href,window.location.href);
    if(url.origin!==window.location.origin||!onlinePath(url))return [];
    return [{link,href,attributes:new Map(['href','role','tabindex','aria-disabled','aria-describedby','class'].map(name=>[name,link.getAttribute(name)] as const))}];
  });
  if(!entries.length)return ()=>{};
  const notes=entries.map(({link},index)=>{
    const note=root.ownerDocument.createElement('span');
    note.id=prefix+'-authored-online-'+index;
    note.className='sr-only no-print';
    note.textContent=onlineNote;
    link.after(note);
    return note;
  });
  let offline=false;
  function sync(){
    offline=!navigator.onLine;
    entries.forEach(({link,attributes},index)=>{
      const note=notes[index];
      for(const [name,value] of attributes)restoreAttribute(link,name,value);
      link.setAttribute('aria-describedby',[attributes.get('aria-describedby'),note.id].filter(Boolean).join(' '));
      if(offline){
        link.removeAttribute('href');
        link.setAttribute('aria-disabled','true');
        link.setAttribute('role','link');
        link.tabIndex=0;
        link.classList.add('cursor-not-allowed','!text-[var(--text-muted)]');
        note.className='no-print mx-1 text-xs font-medium text-[var(--text-muted)] [overflow-wrap:anywhere]';
        note.textContent=offlineNote;
      }else{
        note.className='sr-only no-print';
        note.textContent=onlineNote;
      }
    });
  }
  function act(event:MouseEvent){
    const link=event.target instanceof Element?event.target.closest('a'):null;
    const index=entries.findIndex(entry=>entry.link===link);
    if(index<0)return;
    if(offline||!navigator.onLine){
      event.preventDefault();
      if(!navigator.onLine)sync();
      return;
    }
    const entry=entries[index];
    // The long file directory already uses native document navigation for
    // exact fragment alignment. Keep that online path unchanged.
    const destination=new URL(entry.href,window.location.href);
    if(destination.pathname==='/learn/training-files'||witnessReturn(destination))return;
    if(event.type!=='click'||event.defaultPrevented||event.button!==0||event.altKey||event.ctrlKey||event.shiftKey||event.metaKey||
      (entry.link.target&&entry.link.target!=='_self'))return;
    event.preventDefault();
    returned.remember(window.location.href,{index,href:entry.href});
    navigate(entry.href);
  }
  sync();
  root.addEventListener('click',act);
  root.addEventListener('auxclick',act);
  window.addEventListener('online',sync);
  window.addEventListener('offline',sync);
  // A fresh link to the same URL (e.g. a template's related example)
  // must land on its heading, not reclaim the old outward link. Restore
  // the latter only for a browser-history return to the original entry.
  const sourceUrl=window.location.href;
  let frame=0;
  const cancelReturn=returned.takeAfterTraversal(sourceUrl,previous=>{
    if(!previous)return;
    frame=requestAnimationFrame(()=>{
      if(!root.isConnected||window.location.href!==sourceUrl)return;
      const entry=entries[previous.index];
      if(entry?.href===previous.href)restoreResultFocus(entry.link,document.getElementById(window.location.hash.slice(1)));
    });
  });
  return ()=>{
    cancelReturn();
    cancelAnimationFrame(frame);
    root.removeEventListener('click',act);
    root.removeEventListener('auxclick',act);
    window.removeEventListener('online',sync);
    window.removeEventListener('offline',sync);
    entries.forEach(({link,attributes},index)=>{
      for(const [name,value] of attributes)restoreAttribute(link,name,value);
      notes[index].remove();
    });
  };
}
