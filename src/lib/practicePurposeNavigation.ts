import {browserPracticePurposeGroups,BROWSER_PRACTICE_PURPOSE_INDEX,type PracticeCard} from './browserPracticeExamples';
import {PYTHON_DATA_PRACTICE_CANDIDATES} from './pythonDataPracticeExamples';
import {SQLITE_PRACTICE_CANDIDATES} from './sqlitePracticeExamples';
import {FRAMEWORK_PRACTICE_CANDIDATES} from './frameworkPracticeExamples';
import {NODE_PRACTICE_CANDIDATES} from './nodePracticeExamples';
import {GIT_PRACTICE_CANDIDATES} from './gitPracticeExamples';
import {POSTGRES_PRACTICE_CANDIDATES} from './postgresPracticeExamples';
import {TYPESCRIPT_PRACTICE_CANDIDATES} from './typescriptPracticeExamples';

export type PracticePurposeGroup={id:string;label:string;items:readonly PracticeCard[]};
export type PracticePurposeNavigation={
  id:string;navLabel:string;returnLabel:string;groups:readonly PracticePurposeGroup[];
};

const PYTHON_PURPOSES=[
  {key:'values',label:'الأعداد والنصوص والتمثيل'},
  {key:'csv',label:'ملفات CSV ومعنى الخلايا'},
  {key:'runtime',label:'حالة الدالة والدفعة والمهام والإعداد'},
  {key:'artifacts',label:'نتائج الأوامر وملفات التسليم'},
  {key:'api',label:'هوية الطلب والرد والملفات'},
  {key:'other',label:'تجارب Python أخرى'},
] as const;
const SQLITE_PURPOSES=[
  {key:'relations',label:'قيود العلاقات والتفرّد'},
  {key:'write',label:'سلامة الكتابة والمعاملات'},
  {key:'report',label:'صحة التقارير والاستعلامات'},
  {key:'other',label:'تجارب SQLite أخرى'},
] as const;

const POSTGRES_PURPOSES=[
  {key:'constraints',label:'قيود العلاقات والتفرّد والتداخل'},
  {key:'schema',label:'المخطط والتحقق من الترحيلات'},
  {key:'write',label:'هوية الكتابة وسلامة المعاملات'},
  {key:'report',label:'صحة التقارير التراكمية'},
  {key:'other',label:'تجارب PostgreSQL أخرى'},
] as const;

const FRAMEWORK_PURPOSES=[
  {key:'django',label:'Django · القراءة والمعاملات والترحيلات'},
  {key:'fastapi',label:'FastAPI · عقود المدخلات والموارد والصلاحيات'},
  {key:'other',label:'تجارب أطر Python أخرى'},
] as const;
const NODE_PURPOSES=[
  {key:'node-only',label:'Node.js دون حزم إضافية · المنطق والعقود والاختبار'},
  {key:'playwright',label:'Node.js مع Playwright · دليل الاختبار'},
  {key:'other',label:'تجارب Node.js أخرى'},
] as const;

const TYPESCRIPT_PURPOSES=[
  {key:'boundary',label:'التحقق من المدخلات والخرج وقت التشغيل'},
  {key:'identity',label:'عقود الأنواع وهوية القيم والمعرّفات'},
  {key:'state',label:'اللقطات ودوال الاستدعاء المتزامنة والمؤجّلة'},
  {key:'other',label:'تجارب TypeScript أخرى'},
] as const;

const GIT_PURPOSES=[
  {key:'branches',label:'الفروع والتعارض ومراجعة التاريخ'},
  {key:'agent',label:'نطاق عمل الوكيل والتحقق من Worktree'},
  {key:'delivery',label:'نسخة التسليم ومحتوى الأرشيف'},
  {key:'other',label:'تجارب Git أخرى'},
] as const;

type PurposeConfig={
  candidates:readonly {slug:string;anchor:string;filename:string;purpose:string}[];
  purposes:readonly {key:string;label:string}[];
  navLabel:string;returnLabel:string;
};
const CONFIGS:Readonly<Record<string,PurposeConfig>>={
  'python-data':{candidates:PYTHON_DATA_PRACTICE_CANDIDATES,purposes:PYTHON_PURPOSES,
    navLabel:'اختَر هدف تجربة Python لعقود البيانات',returnLabel:'ارجع لأهداف تجارب Python لعقود البيانات'},
  sqlite:{candidates:SQLITE_PRACTICE_CANDIDATES,purposes:SQLITE_PURPOSES,
    navLabel:'اختَر هدف تجربة SQLite',returnLabel:'ارجع لأهداف تجارب SQLite'},
  postgres:{candidates:POSTGRES_PRACTICE_CANDIDATES,purposes:POSTGRES_PURPOSES,
    navLabel:'اختَر هدف تجربة PostgreSQL المضمّن',returnLabel:'ارجع لأهداف تجارب PostgreSQL المضمّنة'},
  framework:{candidates:FRAMEWORK_PRACTICE_CANDIDATES,purposes:FRAMEWORK_PURPOSES,
    navLabel:'اختَر إطار Python للتجربة',returnLabel:'ارجع لاختيار إطار Python للتجربة'},
  typescript:{candidates:TYPESCRIPT_PRACTICE_CANDIDATES,purposes:TYPESCRIPT_PURPOSES,
    navLabel:'اختَر هدف تجربة TypeScript',returnLabel:'ارجع لأهداف تجارب TypeScript'},
  git:{candidates:GIT_PRACTICE_CANDIDATES,purposes:GIT_PURPOSES,
    navLabel:'اختَر هدف تجربة Git',returnLabel:'ارجع لأهداف تجارب Git'},
  node:{candidates:NODE_PRACTICE_CANDIDATES,purposes:NODE_PURPOSES,
    navLabel:'اختَر بيئة وهدف تجربة Node.js',returnLabel:'ارجع لأهداف تجارب Node.js'},
};

export function practicePurposeNavigation(kind:string,items:readonly PracticeCard[]):PracticePurposeNavigation|null{
  if(kind==='browser')return {
    id:BROWSER_PRACTICE_PURPOSE_INDEX,navLabel:'اختَر هدف تجربة المتصفح',
    returnLabel:'ارجع لأهداف تجارب المتصفح',groups:browserPracticePurposeGroups(items),
  };
  if(!Object.prototype.hasOwnProperty.call(CONFIGS,kind))return null;
  const {candidates,purposes,navLabel,returnLabel}=CONFIGS[kind];
  const prefix=kind+'-practice-purpose-';
  const purposeFor=(item:PracticeCard)=>{
    const purpose=candidates.find(candidate=>
      candidate.slug===item.slug&&candidate.anchor===item.anchor&&candidate.filename===item.filename
    )?.purpose;
    return purposes.some(group=>group.key===purpose)?purpose:'other';
  };
  return {
    id:prefix+'index',navLabel,returnLabel,
    groups:purposes.map(purpose=>({
      id:prefix+purpose.key,label:purpose.label,
      items:items.filter(item=>purposeFor(item)===purpose.key),
    })).filter(group=>group.items.length>0),
  };
}
