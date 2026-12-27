import {launchCount,publicAddress} from '../launchGuide';
import type {ProjectV1} from './schema';

export const technologies=['HTML','CSS','JavaScript','TypeScript','React','Next.js','Node.js','SQL'];
type Consent={title:boolean;description:string;technologies:string[];tested:boolean};
export function toPortfolioView(p:ProjectV1,choice:Consent){
  return {
    title:choice.title?p.title:'',
    description:choice.description.trim(),
    technologies:technologies.filter(name=>choice.technologies.includes(name)),
    url:choice.tested&&p.launch.results.length===launchCount?publicAddress(p.launch.url):null,
  };
}
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function portfolioHtml(view:ReturnType<typeof toPortfolioView>){
  const title=escape(view.title||'ملف الأعمال');
  const address=view.url&&publicAddress(view.url);
  return [
    '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="referrer" content="no-referrer">',
    '<title>'+title+'</title>',
    '<style>body{font:1.1rem/1.9 system-ui;background:#f2f6f5;color:#163939;padding:5vw;margin:0}main{max-width:42rem;padding:6%;background:white;border-radius:1.5rem;border-top:.5rem solid #117666;margin:auto;overflow-wrap:anywhere}h1{font-size:clamp(1.6rem,5vw,3rem);line-height:1.4}p{white-space:pre-wrap}a{display:inline-block;min-height:44px;color:#065b4b}</style></head><body><main>',
    '<h1>'+title+'</h1>',
    view.description?'<p>'+escape(view.description)+'</p>':'',
    view.technologies.length?'<p dir="ltr">'+escape(view.technologies.join(' · '))+'</p>':'',
    address?'<a rel="noreferrer" dir="ltr" href="'+escape(address)+'">'+escape(address)+'</a>':'',
    '</main></body></html>',
  ].join('');
}
