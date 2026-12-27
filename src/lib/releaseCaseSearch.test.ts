import assert from 'node:assert/strict';
import test from 'node:test';
import {searchReleaseCases, type ReleaseCaseSearchEntry} from './releaseCaseSearch';

const cases:ReleaseCaseSearchEntry[]=[
  {id:'release-csv-id-preview',label:'معرّف CSV تغيّر في برنامج الجداول',title:'الملف فيه 00017، ليش برنامج الجداول أظهر 17؟',group:'شو ثبت عن التقرير أو التصدير؟'},
  {id:'release-flag',label:'اختبار ميزة مطفّية',title:'اختبرت التفعيل؟',group:'أي نسخة أو إعداد فحصت؟'},
  {id:'release-row-scope',label:'عدد الصفوف صحيح، بس هل السجلات نفسها؟',title:'نفس العدد، سجلات مختلفة',group:'شو ثبت عن التقرير أو التصدير؟'},
];

test('release search matches normalized titles, exact case IDs, group words and numbers without interpreting URLs',()=>{
  for(const query of ['CSV','معرِّف','٠٠٠١٧','#release-csv-id-preview','RELEASE-CSV-ID-PREVIEW'])
    assert.deepEqual(searchReleaseCases(query,cases),[cases[0]],query);
  assert.deepEqual(searchReleaseCases('التَّصدير',cases),[cases[0],cases[2]]);
  assert.deepEqual(searchReleaseCases('السجلات مختلفة',cases),[cases[2]]);
  for(const query of ['','  ','#unknown','https://else.invalid/#release-csv-id-preview','/learn/production/18#release-csv-id-preview','body_only','٪٪'])
    assert.deepEqual(searchReleaseCases(query,cases),[],query);
});
