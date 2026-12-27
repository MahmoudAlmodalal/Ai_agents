import {useState} from 'react';
import {backup,downloadFile,shareArchive,shareFiles} from '@/src/lib/workspace/transfer';
import {documentKeys,type DocumentKey,type ProjectV1} from '@/src/lib/workspace/schema';

export function Exports({project}:{project:ProjectV1}){
  const [keys,choose]=useState<DocumentKey[]>([]);
  const [approved,approve]=useState(false);
  const [error,setError]=useState('');
  const available=documentKeys.filter(k=>shareFiles(project,[k]).length);
  const files=shareFiles(project,keys);
  function download(sharing:boolean){
    setError('');
    try{
      if(sharing&&approved)downloadFile('documents.zip',new Blob([shareArchive(project,keys)],{type:'application/zip'}));
      else if(!sharing)downloadFile('project.v1.json',new Blob([backup(project)],{type:'application/json'}));
    }catch(e){setError(e instanceof Error?e.message:'تعذّر إنشاء الملف. حاول مجددًا.');}
  }
  return <section aria-labelledby="export-title">
    <h2 id="export-title">نسخة احتياطية خاصة</h2>
    <p>تضم آخر إصدار محفوظ من هذا المشروع بكل وثائقه ومهامه وملاحظات الورشة ورابطه. احتفظ بها لنفسك.</p>
    <button onClick={()=>download(false)}>تنزيل نسخة المشروع الخاصة</button>
    <h3>حزمة وثائق للمشاركة</h3>
    <p>احفظ الوثائق وراجع تنبيهاتها لتظهر هنا. افحص النص بنفسك واحذف أي أسرار أو معلومات خاصة قبل المشاركة.</p>
    {available.map(k=><label key={k}><input type="checkbox" checked={keys.includes(k)} onChange={e=>{
      choose(e.target.checked?[...keys,k]:keys.filter(x=>x!==k));
      approve(false);
    }}/> تضمين <bdi dir="ltr">{k}.md</bdi></label>)}
    {files.map(f=><article key={f.path}><h3 dir="ltr">{f.path}</h3><pre dir="auto">{f.contents}</pre></article>)}
    {files.length>0&&<>
      <label><input type="checkbox" checked={approved} onChange={e=>approve(e.target.checked)}/> راجعت النصوص وأوافق على مشاركتها</label>
      <button disabled={!approved} onClick={()=>download(true)}>تنزيل حزمة الوثائق</button>
    </>}
    {error&&<p role="alert">{error}</p>}
  </section>;
}
