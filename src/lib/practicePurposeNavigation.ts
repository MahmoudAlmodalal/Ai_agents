import {browserPracticePurposeGroups,BROWSER_PRACTICE_PURPOSE_INDEX,type PracticeCard} from './browserPracticeExamples';
import {PYTHON_DATA_PRACTICE_CANDIDATES} from './pythonDataPracticeExamples';
import {SQLITE_PRACTICE_CANDIDATES} from './sqlitePracticeExamples';

export type PracticePurposeGroup={id:string;label:string;items:readonly PracticeCard[]};
export type PracticePurposeNavigation={
  id:string;navLabel:string;returnLabel:string;groups:readonly PracticePurposeGroup[];
};

const PYTHON_PURPOSES=[
  {key:'values',label:'الأعداد والنصوص والتمثيل'},
  {key:'csv',label:'ملفات CSV ومعنى الخلايا'},
  {key:'runtime',label:'حالة الدالة والدفعة والإعداد'},
  {key:'api',label:'هوية الطلب والرد والملفات'},
  {key:'other',label:'تجارب Python أخرى'},
] as const;
const SQLITE_PURPOSES=[
  {key:'relations',label:'قيود العلاقات والتفرّد'},
  {key:'write',label:'سلامة الكتابة والمعاملات'},
  {key:'report',label:'صحة التقارير والاستعلامات'},
  {key:'other',label:'تجارب SQLite أخرى'},
] as const;

export function practicePurposeNavigation(kind:string,items:readonly PracticeCard[]):PracticePurposeNavigation|null{
  if(kind==='browser')return {
    id:BROWSER_PRACTICE_PURPOSE_INDEX,navLabel:'اختَر هدف تجربة المتصفح',
    returnLabel:'ارجع لأهداف تجارب المتصفح',groups:browserPracticePurposeGroups(items),
  };
  if(kind!=='python-data'&&kind!=='sqlite')return null;
  const python=kind==='python-data';
  const candidates=python?PYTHON_DATA_PRACTICE_CANDIDATES:SQLITE_PRACTICE_CANDIDATES;
  const purposes=python?PYTHON_PURPOSES:SQLITE_PURPOSES;
  const prefix=kind+'-practice-purpose-';
  const purposeFor=(item:PracticeCard)=>{
    const purpose=candidates.find(candidate=>
      candidate.slug===item.slug&&candidate.anchor===item.anchor&&candidate.filename===item.filename
    )?.purpose;
    return purposes.some(group=>group.key===purpose)?purpose:'other';
  };
  return {
    id:prefix+'index',
    navLabel:python?'اختَر هدف تجربة Python لعقود البيانات':'اختَر هدف تجربة SQLite',
    returnLabel:python?'ارجع لأهداف تجارب Python لعقود البيانات':'ارجع لأهداف تجارب SQLite',
    groups:purposes.map(purpose=>({
      id:prefix+purpose.key,label:purpose.label,
      items:items.filter(item=>purposeFor(item)===purpose.key),
    })).filter(group=>group.items.length>0),
  };
}
