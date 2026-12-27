import {useState} from 'react';
import {launchCount,publicAddress} from '@/src/lib/launchGuide';
import type {ProjectV1} from '@/src/lib/workspace/schema';
import {portfolioHtml,technologies,toPortfolioView} from '@/src/lib/workspace/portfolio';
import {downloadFile} from '@/src/lib/workspace/transfer';

export function Portfolio({project}:{project:ProjectV1}){
  const [title,showTitle]=useState(false);
  const [description,describe]=useState('');
  const [selected,select]=useState<string[]>([]);
  const [tested,confirm]=useState(false);
  const [approved,approve]=useState(false);
  const [failed,fail]=useState(false);
  const view=toPortfolioView(project,{title,description,technologies:selected,tested});
  const html=portfolioHtml(view);
  const visible=view.title||view.description||view.url||view.technologies.length>0;
  const url=project.launch.results.length===launchCount&&publicAddress(project.launch.url);
  return <section aria-labelledby="portfolio">
    <h2 id="portfolio">ملف الأعمال</h2>
    <p>اختر ما سيظهر علنًا في الصفحة. لا تكتب معلومات شخصية أو أسرارًا.</p>
    <fieldset onChange={()=>{approve(false);fail(false);}}>
      <label><input type="checkbox" checked={title} onChange={e=>showTitle(e.target.checked)}/> عرض العنوان</label>
      <label>وصف عام<textarea maxLength={1500} value={description} onChange={e=>describe(e.target.value)}/></label>
      <h3>تقنيات استخدمتها</h3>
      <div className="flex flex-wrap gap-4">{technologies.map(name=><label key={name}>
        <input type="checkbox" checked={selected.includes(name)} onChange={e=>select(e.target.checked?[...selected,name]:selected.filter(x=>x!==name))}/>
        <bdi dir="ltr">{name}</bdi>
      </label>)}</div>
      {url?<label><input type="checkbox" checked={tested} onChange={e=>confirm(e.target.checked)}/> جرّبت الرابط بنفسي وأريد عرضه <bdi dir="ltr">{url}</bdi></label>
        :<p>لإضافة رابط، أكمل فحصه يدويًا في ورشة الإطلاق أولًا.</p>}
    </fieldset>
    {visible&&<>
      <iframe sandbox="" title="معاينة ملف الأعمال" className="w-full h-80" srcDoc={html}/>
      <label><input type="checkbox" checked={approved} onChange={e=>approve(e.target.checked)}/> راجعت المعاينة وأوافق على التصدير</label>
      <button disabled={!approved} onClick={()=>{
        try{downloadFile('portfolio.html',new Blob([html],{type:'text/html;charset=utf-8'}));}
        catch{fail(true);}
      }}>تنزيل صفحة الأعمال</button>
      {failed&&<p role="alert">تعذّر إنشاء الملف. احتفظ بالنص وحاول مجددًا.</p>}
    </>}
  </section>;
}
