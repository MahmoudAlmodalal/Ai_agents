import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {PYTHON_DATA_PRACTICE_CANDIDATES} from '../src/lib/pythonDataPracticeExamples';
import {SQLITE_PRACTICE_CANDIDATES} from '../src/lib/sqlitePracticeExamples';
import {FRAMEWORK_PRACTICE_CANDIDATES} from '../src/lib/frameworkPracticeExamples';
import {GIT_PRACTICE_CANDIDATES} from '../src/lib/gitPracticeExamples';
import {NODE_PRACTICE_CANDIDATES} from '../src/lib/nodePracticeExamples';
import {POSTGRES_PRACTICE_CANDIDATES} from '../src/lib/postgresPracticeExamples';
import {TYPESCRIPT_PRACTICE_CANDIDATES} from '../src/lib/typescriptPracticeExamples';

const specs=[
  {kind:'python-data',label:'اختَر هدف تجربة Python لعقود البيانات',back:'ارجع لأهداف تجارب Python لعقود البيانات',items:PYTHON_DATA_PRACTICE_CANDIDATES,groups:[['values','الأعداد والنصوص والتمثيل',3],['csv','ملفات CSV ومعنى الخلايا',3],['runtime','حالة الدالة والدفعة والمهام والإعداد',7],['artifacts','نتائج الأوامر وملفات التسليم',5],['api','هوية الطلب والرد والملفات',6]]},
  {kind:'sqlite',label:'اختَر هدف تجربة SQLite',back:'ارجع لأهداف تجارب SQLite',items:SQLITE_PRACTICE_CANDIDATES,groups:[['relations','قيود العلاقات والتفرّد',3],['write','سلامة الكتابة والمعاملات',8],['report','صحة التقارير والاستعلامات',10]]},
  {kind:'postgres',label:'اختَر هدف تجربة PostgreSQL المضمّن',back:'ارجع لأهداف تجارب PostgreSQL المضمّنة',items:POSTGRES_PRACTICE_CANDIDATES,groups:[['constraints','قيود العلاقات والتفرّد والتداخل',4],['schema','المخطط والتحقق من الترحيلات',2],['write','هوية الكتابة وسلامة المعاملات',5],['report','صحة التقارير التراكمية',1]]},
  {kind:'framework',label:'اختَر إطار Python للتجربة',back:'ارجع لاختيار إطار Python للتجربة',items:FRAMEWORK_PRACTICE_CANDIDATES,groups:[['django','Django · القراءة والمعاملات والترحيلات',13],['fastapi','FastAPI · عقود المدخلات والموارد والصلاحيات',10]]},
  {kind:'typescript',label:'اختَر هدف تجربة TypeScript',back:'ارجع لأهداف تجارب TypeScript',items:TYPESCRIPT_PRACTICE_CANDIDATES,groups:[['boundary','التحقق من المدخلات والخرج وقت التشغيل',4],['identity','عقود الأنواع وهوية القيم والمعرّفات',3],['state','اللقطات ودوال الاستدعاء المتزامنة والمؤجّلة',3]]},
  {kind:'git',label:'اختَر هدف تجربة Git',back:'ارجع لأهداف تجارب Git',items:GIT_PRACTICE_CANDIDATES,groups:[['branches','الفروع والتعارض ومراجعة التاريخ',10],['agent','نطاق عمل الوكيل والتحقق من Worktree',2],['delivery','نسخة التسليم ومحتوى الأرشيف',3]]},
  {kind:'node',label:'اختَر بيئة وهدف تجربة Node.js',back:'ارجع لأهداف تجارب Node.js',items:NODE_PRACTICE_CANDIDATES,groups:[['node-only','Node.js دون حزم إضافية · المنطق والعقود والاختبار',18],['playwright','Node.js مع Playwright · دليل الاختبار',2]]},
] as const;

async function check(page:Page,archive:boolean,width:number,rootSize:number){
  await page.setViewportSize({width,height:800});
  await page.evaluate(size=>document.documentElement.style.setProperty('font-size',size+'px','important'),rootSize);
  async function target(link:import('@playwright/test').Locator){
    await expect(link).toBeVisible();
    const bounds=(await link.boundingBox())!;
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x+bounds.width).toBeLessThanOrEqual(width);
  }
  for(const spec of specs){
    const nav=page.getByRole('navigation',{name:spec.label,exact:true});
    await expect(nav.getByRole('link')).toHaveCount(spec.groups.length);
    for(const [key,label,count] of spec.groups){
      const id=spec.kind+'-practice-purpose-'+key;
      const link=nav.getByRole('link',{name:label+' ('+count+')',exact:true});
      await target(link);
      await link.press('Enter');
      await expect(page.locator('#'+id)).toBeFocused();
      const group=page.getByRole('region',{name:label+' ('+count+')',exact:true});
      const cards=group.locator('a[data-'+spec.kind+'-practice]');
      const items=spec.items.filter(item=>item.purpose===key);
      await expect(cards).toHaveCount(count);
      expect(await cards.evaluateAll((nodes,kind)=>nodes.map(node=>node.getAttribute('data-'+kind+'-practice')),spec.kind)).toEqual(items.map(item=>item.slug+'#'+item.anchor));
      for(const [i,item] of items.entries()){
        const card=cards.nth(i);
        await target(card);
        await expect(card).toHaveAttribute('href',(archive?'../course/topics/'+item.slug+'/lesson.html':'/learn/'+item.slug)+'#'+item.anchor);
        await expect(card).toHaveAccessibleDescription(new RegExp(item.filename.replace('.','\\.')));
      }
      const back=group.getByRole('link',{name:spec.back+' · '+label,exact:true});
      await target(back);
      await back.press('Enter');
      await expect(nav).toBeFocused();
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
}

for(const javaScriptEnabled of [true,false]){
  test('Practice purpose indexes show exact groups and runtime options and native keyboard returns scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage(),downloads:string[]=[];
      page.on('download',f=>downloads.push(f.suggestedFilename()));
      await page.goto('/learn/examples');
      await check(page,false,320,16);
      await check(page,false,1280,32);
      const latest=page.locator('a[data-sqlite-practice="database-performance-engineering#db-latest-reading-proof"]');
      await latest.press('Enter');
      await expect(page.locator('#db-latest-reading-proof')).toBeFocused();
      expect(downloads).toEqual([]);
    }finally{await context.close();}
  });
}

test('both extracted archives preserve the same seven purpose indexes and exact local navigation without scripts or network',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
      await check(reader,true,320,16);
      await check(reader,true,1280,32);
      const latest=reader.locator('a[data-python-data-practice="backend-architecture-api-contracts#api-batch-result-proof"]');
      await latest.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/backend-architecture-api-contracts/lesson.html').href+'#api-batch-result-proof');
      await expect(reader.locator('#api-batch-result-proof')).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await ctx.close();}
});
