import {isRecord,utc,documentKeys,parseProject,type DocumentKey,type ProjectV1} from './schema';
import {documentWarnings} from './documents';
import {createStoredZip} from '../zipArchive';

export const maxBytes=5*1024*1024;
export function backup(project:ProjectV1){
  if(!parseProject(project).ok)throw Error('راجع حقول المشروع قبل التنزيل.');
  const data=JSON.stringify({project,exportedAt:new Date().toISOString()});
  if(new TextEncoder().encode(data).length>maxBytes)throw Error('تجاوزت النسخة حد الاستعادة. قلّل حجم الوثائق قبل التصدير.');
  return data;
}

export function shareFiles(project:ProjectV1,selected:DocumentKey[]){
  return documentKeys.filter(k=>selected.includes(k)).flatMap(k=>{
    const doc=project.documents[k];
    const contents=doc?.edited??doc?.generated;
    if(!contents?.trim()||documentWarnings(project,k).length)return [];
    return [{path:k+'.md',contents}];
  });
}

export function shareArchive(project:ProjectV1,selected:DocumentKey[]){
  const files=shareFiles(project,selected);
  if(!files.length||files.length!==selected.length)throw Error('اختر وثائق سليمة وغير فارغة أولًا.');
  const manifest={version:1,files:files.map(f=>f.path)};
  return createStoredZip([...files,{path:'manifest.json',contents:JSON.stringify(manifest)}]);
}

export function downloadFile(filename:string,blob:Blob){
  const url=URL.createObjectURL(blob);
  try{
    const link=document.createElement('a');
    link.href=url;
    link.download=filename;
    link.click();
  }finally{setTimeout(()=>URL.revokeObjectURL(url),1000);}
}

export async function readBackup(file:Blob):Promise<ProjectV1>{
  if(!file.size||file.size>maxBytes)throw Error('اختر ملفًا غير فارغ لا يتجاوز 5 ميبيبايت.');
  let envelope:unknown;
  try{
    envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer()));
  }catch{throw Error('اختر نسخة JSON الخاصة، لا حزمة الوثائق أو الملخّص النصي.');}
  if(!isRecord(envelope)||Object.keys(envelope).length!==2||!utc(envelope.exportedAt))throw Error('اختر ملف مشروع خاصًا يتضمن وقت التصدير والمشروع فقط.');
  const parsed=parseProject(envelope.project);
  if(parsed.ok===false)throw Error(parsed.reason+' ('+parsed.path+')');
  return parsed.value;
}
