import {getAllDiagramLabItems,STATE_ERD_GUIDE_PATH,ACTIVITY_SEQUENCE_GUIDE_PATH,DOMAIN_CLASS_GUIDE_PATH,USERFLOW_SEQUENCE_GUIDE_PATH} from '@/src/data/diagram-lab';

const stateKey='aiAgentsDiagramGuideReturn';
const guidePaths=new Set<string>([STATE_ERD_GUIDE_PATH,ACTIVITY_SEQUENCE_GUIDE_PATH,DOMAIN_CLASS_GUIDE_PATH,USERFLOW_SEQUENCE_GUIDE_PATH]);
type GuideReturn={from:string;href:string;first:string;second:string};

function historyRecord():Record<string,unknown>{
  const state=window.history.state;
  return state&&typeof state==='object'&&!Array.isArray(state)?state:{};
}

/** The guide uses native document navigation. Keep one return in the
 * source history entry, not browser storage or a changed shared URL. */
export function rememberDiagramGuideReturn(href:string,first:string,second:string){
  if(!guidePaths.has(href))return;
  try{
    window.history.replaceState({...historyRecord(),[stateKey]:{from:window.location.href,href,first,second}},'');
  }catch{
    // Browser history may be unavailable. Do not block opening the guide.
  }
}

/** Only a genuine history restoration may reuse a previous pair. Reload,
 * new tabs, and explicit guide links still select the URL's own preset. */
export function takeDiagramGuideReturn(isHistoryReturn:boolean):GuideReturn|null{
  const { [stateKey]:candidate,...rest }=historyRecord();
  if(candidate===undefined)return null;
  try{window.history.replaceState(rest,'');}catch{}
  if(!isHistoryReturn||!candidate||typeof candidate!=='object')return null;
  const value=candidate as Partial<GuideReturn>;
  const ids=new Set(getAllDiagramLabItems().map(item=>item.id));
  if(value.from!==window.location.href||typeof value.href!=='string'||!guidePaths.has(value.href)||
    typeof value.first!=='string'||!ids.has(value.first)||typeof value.second!=='string'||!ids.has(value.second))return null;
  return value as GuideReturn;
}
