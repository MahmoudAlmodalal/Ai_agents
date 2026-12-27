import {useRef,useState} from 'react';
import type {ProjectV1} from '@/src/lib/workspace/schema';
import type {ProjectStore} from '@/src/lib/workspace/store';
import {readBackup} from '@/src/lib/workspace/transfer';

export function Restore({store,refresh}:{store:ProjectStore,refresh:()=>Promise<void>}){
  const [preview,setPreview]=useState<{project:ProjectV1;current?:ProjectV1}>();
  const [replace,setReplace]=useState(false);
  const [busy,setBusy]=useState(false);
  const [alert,setAlert]=useState('');
  const [notice,setNotice]=useState('');
  const input=useRef<HTMLInputElement>(null);
  function cancel(){
    setPreview(undefined);
    setReplace(false);
    setAlert('');
    setNotice('');
    input.current.value='';
  }
  async function inspect(file:File){
    cancel();
    if(!file)return;
    setBusy(true);
    try{
      const project=await readBackup(file);
      const current=await store.get(project.id);
      if(current.status!=='ok')throw Error('تعذّرت قراءة السجل الحالي. لم يتغيّر شيء.');
      setPreview({project,current:current.value});
    }catch(e){setAlert(e instanceof Error?e.message:'تعذّرت قراءة الملف. اختر نسخة أخرى.');}
    finally{setBusy(false);}
  }
  async function confirm(){
    setBusy(true);
    try{
      const {project,current}=preview;
      const result=replace&&current
        ?await store.save(project,current.revision,true)
        :await store.create({...project,id:crypto.randomUUID()});
      if(result.status!=='ok'){
        setAlert(result.status==='conflict'?'تغيّرت النسخة أو أُرشفت. استعد نسخة مستقلة أو أعد اختيار الملف.':'تعذّرت الاستعادة. تأكد من المساحة وأعد المحاولة.');
        setReplace(false);
        return;
      }
      cancel();
      await refresh();
      setNotice('استُعيد المشروع وأصبح نشطًا.');
    }finally{setBusy(false);}
  }
  return <section>
    <h2>استرجاع مشروع من جهازك</h2>
    <p>اختر نسخة <bdi dir="ltr">project.v1.json</bdi> الخاصة بك. ستعاين محتواها قبل الحفظ.</p>
    <label>استعادة نسخة المشروع<input ref={input} disabled={busy} type="file" accept=".json" onChange={e=>inspect(e.target.files?.[0])}/></label>
    {preview&&<fieldset disabled={busy}>
      <h3>{preview.project.title}</h3>
      <p>{preview.project.tasks.length} مهام · {preview.project.launch.results.length} خطوة · آخر تحديث <bdi dir="ltr">{preview.project.updatedAt}</bdi></p>
      {preview.current?<><p>يوجد مشروع بالمعرّف نفسه «{preview.current.title}» مراجعة {preview.current.revision}.</p>
        <label><input type="checkbox" checked={replace} onChange={e=>setReplace(e.target.checked)}/> استبدال المشروع الموجود وفقد تعديلاته الحالية</label></>:<p>لا تعارض مع مشروع موجود.</p>}
      {!replace&&<p>سيتم إنشاء نسخة مستقلة بمعرّف جديد.</p>}
      <button onClick={confirm}>تأكيد الاستعادة</button>
      <button onClick={cancel}>إلغاء الاستعادة</button>
    </fieldset>}
    <p role="status">{notice}</p>
    {alert&&<p role="alert">{alert}</p>}
  </section>;
}
