'use client';
import {useEffect,useState} from 'react';
import {LAUNCH_KEY,hostingLabels,readLaunch} from '@/src/lib/launchGuide';
import {newProject,type ProjectStore} from '@/src/lib/workspace/store';

async function importKey(raw:string){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw));
  return 'legacy:'+Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
}

export function LegacyImport({store,refresh}:{store:ProjectStore,refresh:()=>Promise<void>}){
  const [source,setSource]=useState<string|null>(null);
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{
    let live=true;
    async function inspect(){
      try {
        const raw=localStorage.getItem(LAUNCH_KEY);
        if(raw!==null && readLaunch(raw)){
          const result=await store.readMeta<string>(await importKey(raw));
          if(result.value)return;
        }
        if(live)setSource(raw);
      } catch {if(live)setMessage('تعذّر الوصول للمسودة. يمكنك البدء من الصفر.');}
    }
    void inspect();
    return ()=>{live=false;};
  },[store]);
  const draft=source===null?null:readLaunch(source);
  async function accept(){
    setBusy(true);
    try {
      const key=await importKey(source);
      if(localStorage.getItem(LAUNCH_KEY)!==source){
        setMessage('تغيّرت المسودة. حدّث الصفحة لمعاينة النسخة الجديدة.');
        return;
      }
      const p=newProject('نسخة من الورشة',draft.idea,draft.hosting);
      const result=await store.create({...p,launch:draft},key);
      if(result.status==='ok'||result.status==='conflict'){
        setSource(null);
        setMessage(result.status==='ok'?'استوردت نسخة مستقلة.':'استُوردت هذه النسخة سابقًا. حدّث القائمة.');
        await refresh();
      }else throw Error();
    } catch {setMessage('تعذّر الاستيراد. الأصل محفوظ. أعد المحاولة أو ابدأ من الصفر.');}
    finally {setBusy(false);}
  }
  if(source===null&&!message)return null;
  return <section><h2>مسودة الورشة المستقلة</h2>
    {draft?<><p>{draft.results.length} خطوة مؤكدة · {hostingLabels[draft.hosting]}</p>
      <p>ستبقى النسخة الأصلية مستقلة عن أي تعديلات هنا.</p>
      <button disabled={busy} onClick={accept}>استيراد نسخة جديدة</button>
      <button disabled={busy} onClick={()=>setSource(null)}>تجاهل</button></>:
      source!==null&&<p>تعذّرت قراءة المسودة. ابدأ من الصفر أدناه، سيبقى الأصل كما هو.</p>}
    <p role="status">{message}</p>
  </section>;
}
