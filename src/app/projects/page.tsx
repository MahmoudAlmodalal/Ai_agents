'use client';
import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import {useWorkspace} from '@/src/lib/workspace/useWorkspace';
import {newProject,type Result} from '@/src/lib/workspace/store';
import {type ProjectV1} from '@/src/lib/workspace/schema';
import {hostingLabels,PROJECT_LIMIT} from '@/src/lib/launchGuide';
import {LegacyImport} from './LegacyImport';
import {Documents} from "./Documents";
import {Tasks} from "./Tasks";
import {Portfolio} from "./Portfolio";
import {Restore} from "./Restore";
import {Exports} from "./Exports";
import {Blueprints} from "./Blueprints";
import styles from './projects.module.css';

const errors={
  invalid:'بيانات غير صالحة. راجع الحقول أو استعد نسخة سليمة.',
  blocked:'تعذّر الوصول إلى المخزن. احتفظ بنسخة وأعد المحاولة.',
  conflict:'تغيّر المشروع في تبويب آخر. نزّل مسودتك ثم أعد تحميل القائمة أو احفظ نسخة مستقلة.',
  quota:'المساحة غير كافية. نزّل نسخة وحرّر بعض المساحة ثم أعد المحاولة.'
};

function ProjectEditor({project,save}:{project:ProjectV1,save:(p:ProjectV1,expected?:number)=>Promise<boolean>}){
  const [base,setBase]=useState<ProjectV1|null>(null);
  const [fields,setFields]=useState<{title:string;idea:string}|null>(null);
  const values=fields??{title:project.title,idea:project.launch.idea};
  function edit(change:Partial<typeof values>){
    setBase(base??project);
    setFields({...values,...change});
  }
  return <form onSubmit={async e=>{
    e.preventDefault();
    const overlap=base&&(base.title!==project.title||base.launch.idea!==project.launch.idea);
    const next={...project,title:values.title.trim(),launch:{...project.launch,idea:values.idea}};
    if(await save(next,overlap?base.revision:project.revision)){
      setBase(null);
      setFields(null);
    }
  }}>
    <label>عنوان المشروع النشط<input required maxLength={100} value={values.title} onChange={e=>edit({title:e.target.value})}/></label>
    <label>فكرة المشروع النشط<textarea required maxLength={PROJECT_LIMIT} value={values.idea} onChange={e=>edit({idea:e.target.value})}/></label>
    <button type="submit">حفظ التعديلات</button>
  </form>;
}

export default function Projects(){
  const {ready,store,active,persistent,error,enable,refresh}=useWorkspace();
  const [projects,setProjects]=useState<ProjectV1[]>([]);
  const [archived,setArchived]=useState<string[]>([]);
  const [message,setMessage]=useState('');
  const [failure,setFailure]=useState('');
  const [unsaved,setUnsaved]=useState<ProjectV1|null>(null);
  const [deleting,setDeleting]=useState<ProjectV1|null>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const locked=useRef(false);
  const [loaded,setLoaded]=useState(false);

  const request=useRef(0);
  async function list(){
    const version=++request.current;
    const rows=await store.list();
    if(version!==request.current)return;
    if(rows.status!=='ok'){setLoaded(false);setFailure(errors[rows.status]);return;}
    const flags=await Promise.all(rows.value.map(p=>store.readMeta<boolean>('archived:'+p.id)));
    if(version!==request.current)return;
    if(flags.some(x=>x.status!=='ok')){setFailure(errors.blocked);return;}
    setArchived(rows.value.filter((_,i)=>flags[i].value).map(p=>p.id));
    setProjects(rows.value);
    setLoaded(true);
  }
  useEffect(()=>{
    if(!ready)return;
    setLoaded(false);
    void list();
    return ()=>{request.current++;};
  },[ready,store]);
  async function reload(){setFailure('');await refresh();await list();}
  async function act(operation:()=>Promise<Result<unknown>>,success:string,draft?:ProjectV1){
    if(locked.current)return false;
    locked.current=true;
    try {
      setMessage('');
      const result=await operation();
      if(result.status!=='ok'){
        setFailure(errors[result.status]);
        if(draft)setUnsaved(draft);
        return false;
      }
      if(draft===unsaved)setUnsaved(null);
      await reload();
      setMessage(success);
      return true;
    }finally{locked.current=false;}
  }
  const create=(p:ProjectV1)=>act(()=>store.create(p),'أُضيف المشروع إلى القائمة.',p);
  const save=(p:ProjectV1,expected=p.revision)=>act(()=>store.save(p,expected),'تم تحديث المشروع.',p);
  if(!ready)return <p role="status">جارٍ فتح مشاريعي…</p>;
  return <div className={styles.shell} dir="rtl">
    <Link href="/dashboard">لوحة الطالب</Link><Link href="/plan">خطة التعلّم</Link>
    <h1>مشاريعي</h1>
    {active&&<nav className={styles.shortcuts} aria-label="أقسام المشروع">
      <strong>{active.title}</strong>
      <div>
        <a href="#active-project">فتح المشروع</a>
        <a href="#documents-title">الوثائق</a>
        <a href="#tasks">المهام</a>
        <a href="#export-title">النسخ والمشاركة</a>
        <a href="#portfolio">صفحة الأعمال</a>
      </div>
    </nav>}
    <p>{persistent?'الحفظ المحلي مفعّل على هذا المتصفح فقط.':'جلسة مؤقتة. نزّل نسخة قبل التحديث أو المغادرة.'}</p>
    {error&&<p role="alert">{error}</p>}
    {!persistent&&!projects.length&&<button onClick={enable}>تفعيل الحفظ على هذا الجهاز</button>}
    {!persistent&&projects.length>0&&<p>للحفظ الدائم نزّل نسختك أولًا ثم فعّل الحفظ في جلسة جديدة واستعدها.</p>}
    <button onClick={reload}>إعادة تحميل القائمة</button>
    <p role="status">{message}</p>
    {failure&&<p role="alert">{failure}</p>}
    {unsaved&&<section><h2>مسودة لم تُحفظ</h2>
      <a download="project.v1.json" href={'data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify({project:unsaved,exportedAt:new Date().toISOString()}))}>تنزيل المسودة</a>
      <button onClick={async()=>{if(await create({...unsaved,id:crypto.randomUUID()}))setUnsaved(null);}}>حفظ نسخة مستقلة</button>
    </section>}
    <LegacyImport key={String(persistent)} store={store} refresh={reload}/>
    <Blueprints create={create}/>
    <div className={styles.grid}>
      <section><h2>مشروع جديد</h2>
        <form onSubmit={async e=>{
          e.preventDefault();
          const form=e.currentTarget, data=new FormData(form);
          const p=newProject(String(data.get('title')),String(data.get('idea')).trim(),data.get('kind') as ProjectV1['kind']);
          if(!p.launch.idea){setFailure('اكتب فكرة قصيرة أولًا.');return;}
          if(await create(p))form.reset();
        }}>
          <label>عنوان المشروع<input name="title" maxLength={100} required/></label>
          <label>فكرة المشروع<textarea name="idea" maxLength={PROJECT_LIMIT} required/></label>
          <label>نوع المشروع<select name="kind">{Object.entries(hostingLabels).map(([id,title])=><option key={id} value={id}>{title}</option>)}</select></label>
          <button type="submit">إنشاء مشروع</button>
        </form>
      </section>
      <section><h2>قائمة المشاريع</h2>
        {loaded&&!projects.length&&<p>لا مشاريع بعد. أنشئ مشروعك الأول.</p>}
        {projects.map(p=><article key={p.id} aria-current={p.id===active?.id}>
          <h3>{p.title}</h3>
          <p>{p.launch.results.length} من 16 · {hostingLabels[p.launch.hosting==='undecided'?p.kind:p.launch.hosting]}</p>
          {archived.includes(p.id)?<button onClick={()=>act(()=>store.archive(p,false),'عاد المشروع إلى القائمة.')}>تراجع عن الأرشفة</button>:<>
            {active?.id===p.id?<strong>المشروع النشط </strong>:<button onClick={()=>act(()=>store.select(p.id),'تم تبديل المشروع.')}>اختيار المشروع</button>}
            <button onClick={()=>act(()=>store.archive(p),'تمت الأرشفة.')}>أرشفة</button>
          </>}
          <button onClick={()=>{setDeleting(p);dialog.current.showModal();}}>حذف نهائي</button>
        </article>)}
      </section>
    </div>
    <Restore key={"restore"+persistent} store={store} refresh={reload}/>
    <dialog ref={dialog} aria-labelledby="delete-title" onClose={()=>setDeleting(null)}>
      <h2 id="delete-title">حذف «{deleting?.title}» نهائيًا؟</h2>
      <p>لن تتمكن من استرجاع هذا المشروع دون نسخة احتياطية.</p>
      <button onClick={()=>dialog.current.close()}>إلغاء</button>
      <button onClick={()=>{void act(()=>store.remove(deleting.id,deleting.revision),'حُذف المشروع.');dialog.current.close();}}>تأكيد الحذف</button>
    </dialog>
    {active&&<div key={active.id}>
      <section id="active-project"><h2>{active.title}</h2>
        <Link className={styles.primary} href="/prompts/launch">متابعة ورشة الإطلاق</Link>
        <Link href="/prompts/studio">استوديو البرومبتات</Link>
        <ProjectEditor project={active} save={save}/>
      </section>
      <Documents project={active} save={save}/>
      <Tasks project={active} save={save}/>
      <Exports key={active.revision} project={active}/>
      <Portfolio key={JSON.stringify([active.title,active.launch.url,active.launch.results.length])} project={active}/>
    </div>}
  </div>;
}
