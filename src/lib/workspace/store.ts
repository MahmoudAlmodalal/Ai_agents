import { emptyLaunch } from '../launchGuide';
import { parseProject, type ProjectV1 } from './schema';

export function newProject(title:string,idea:string,kind:ProjectV1['kind']):ProjectV1 {
  const now=new Date().toISOString();
  return {schemaVersion:1,id:crypto.randomUUID(),title:title.trim(),kind,revision:1,createdAt:now,updatedAt:now,
    launch:{...emptyLaunch,idea,results:[]},decisions:{},tasks:[],documents:{}};
}

export const databaseName='ai-agents-workspace';
export const consentKey=databaseName+':consent';
export type Result<T>={status:'ok'|'conflict'|'quota'|'blocked'|'invalid';value?:T};
const ok=<T,>(value:T):Result<T>=>({status:'ok',value});
type Table='projects'|'meta';
interface Access {
  read(table:Table,key:string):Promise<any>;
  all():Promise<ProjectV1[]>;
  write(table:Table,key:string,value:unknown):void;
}
type Work<T>=(access:Access)=>Promise<Result<T>>;
const failure=(e:any):Result<never>=>({status:e?.name==='QuotaExceededError'?'quota':'blocked'});
const request=<T,>(r:IDBRequest<T>)=>new Promise<T>((resolve,reject)=>{
  r.onsuccess=()=>resolve(r.result);
  r.onerror=()=>reject(r.error);
});

export class ProjectStore {
  private projects=new Map<string,ProjectV1>();
  private meta=new Map<string,unknown>();
  private queue: Promise<unknown>=Promise.resolve();
  constructor(private db?:IDBDatabase){}
  async hasSessionRecords(){
    await this.queue;
    return !this.db && (this.projects.size>0 || this.meta.size>0);
  }
  private run<T>(work:Work<T>):Promise<Result<T>> {
    if (!this.db) {
      const result=this.queue.then(async()=>{
        const tables={projects:new Map(this.projects),meta:new Map(this.meta)};
        const value=await work({
          read:async(t,k)=>structuredClone(tables[t].get(k)),
          all:async()=>structuredClone([...tables.projects.values()]),
          write:(t,k,v)=>v===undefined ? tables[t].delete(k) : tables[t].set(k,structuredClone(v) as ProjectV1),
        });
        if(value.status==='ok'){this.meta=tables.meta;this.projects=tables.projects;}
        return value;
      }).catch(failure);
      this.queue=result;
      return result;
    }
    return new Promise<Result<T>>(resolve=>{
      const tx=this.db.transaction(['projects','meta'],'readwrite');
      let result:Result<T>={status:'blocked'};
      tx.oncomplete=()=>resolve(result);
      // A failed request can still have earlier writes to roll back. Never
      // resolve until the transaction has completed or aborted.
      let cause:unknown;
      tx.onabort=()=>resolve(failure(cause ?? tx.error));
      work({
        read:(t,k)=>request(tx.objectStore(t).get(k)),
        all:()=>request(tx.objectStore('projects').getAll()),
        write:(t,k,v)=>{
          const store=tx.objectStore(t);
          if(v===undefined) store.delete(k);
          else if(t==='projects') store.put(v);
          else store.put(v,k);
        },
      }).then(value=>{result=value;},e=>{
        cause=e;
        result=failure(e);
        try {tx.abort();} catch { /* already aborting */ }
      });
    }).catch(failure);
  }
  list(){
    return this.run<ProjectV1[]>(async a=>{
      const rows=await a.all();
      if(rows.some(p=>!parseProject(p).ok))return {status:'invalid'};
      return ok(rows.sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt)));
    });
  }
  get(id:string){
    return this.run<ProjectV1>(async a=>{
      const p=await a.read('projects',id);
      return p===undefined || parseProject(p).ok ? ok(p) : {status:'invalid'};
    });
  }
  create(p:ProjectV1,importId?:string){
    return this.run<ProjectV1>(async a=>{
      if(!parseProject(p).ok)return {status:'invalid'};
      if(await a.read('projects',p.id)!==undefined || (importId && await a.read('meta',importId)))return {status:'conflict'};
      if(importId)a.write('meta',importId,p.id);
      a.write('projects',p.id,p);
      a.write('meta','active',p.id);
      return ok(p);
    });
  }
  save(p:ProjectV1,expectedRevision:number,restore=false){
    return this.run<ProjectV1>(async a=>{
      const current:ProjectV1=await a.read('projects',p.id);
      if(current!==undefined && !parseProject(current).ok)return {status:'invalid'};
      if(!current || current.revision!==expectedRevision || await a.read('meta','archived:'+p.id))return {status:'conflict'};
      const next={...p,createdAt:current.createdAt,updatedAt:new Date(Math.max(Date.now(),Date.parse(current.updatedAt))).toISOString(),revision:Math.max(expectedRevision,restore?p.revision:0)+1};
      if(!parseProject(next).ok)return {status:'invalid'};
      a.write('projects',p.id,next);
      if(restore)a.write("meta","active",p.id);
      return ok(next);
    });
  }
  private change(id:string,action:'select'|'archive'|'restore'|'remove',expected?:number){
    return this.run<string>(async a=>{
      const p=await a.read('projects',id);
      if(!p || (expected!==undefined && p.revision!==expected))return {status:'conflict'};
      if(!parseProject(p).ok)return {status:'invalid'};
      const key='archived:'+id;
      if(action==='select'){
        if(await a.read('meta',key))return {status:'conflict'};
        a.write('meta','active',id);
      }else{
        if(action==='remove'){
          a.write('projects',id,undefined);
          a.write('meta','history:'+id,undefined);
        }
        a.write('meta',key,action==='archive'?true:undefined);
        if(await a.read('meta','active')===id)a.write('meta','active',undefined);
      }
      return ok(id);
    });
  }
  remove(id:string,revision:number){return this.change(id,'remove',revision);}
  archive(p:ProjectV1,archive=true){return this.change(p.id,archive?'archive':'restore',p.revision);}
  select(id:string){return this.change(id,'select');}
  readMeta<T>(key:string){return this.run<T>(async a=>ok(await a.read('meta',key)));}
  writeMeta<T>(key:string,value:T,expected:T|undefined){
    return this.run<T>(async a=>{
      if(key.startsWith('history:')){
        const id=key.slice(8);
        if(!await a.read('projects',id) || await a.read('meta','archived:'+id))return {status:'conflict'};
      }
      if(JSON.stringify(await a.read('meta',key))!==JSON.stringify(expected))return {status:'conflict'};
      a.write('meta',key,value);
      return ok(value);
    });
  }
}

export function openStore():Promise<Result<ProjectStore>> {
  return new Promise<Result<ProjectStore>>(resolve=>{
    const req=indexedDB.open(databaseName,1);
    let blocked=false;
    req.onblocked=()=>{blocked=true;resolve({status:'blocked'});};
    req.onerror=()=>resolve(failure(req.error));
    req.onupgradeneeded=()=>{
      req.result.createObjectStore('projects',{keyPath:'id'});
      req.result.createObjectStore('meta');
    };
    req.onsuccess=()=>{
      const db=req.result;
      if(blocked){db.close();return;}
      db.onversionchange=()=>db.close();
      resolve(ok(new ProjectStore(db)));
    };
  }).catch(failure);
}
