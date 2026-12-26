// The authored synthetic UTF-8 inputs shared by Lecture 18's live downloads
// and extracted archives. Keep CRLF/LF explicit; never normalize their bytes.
const folder='resources/production-data';
export const PRODUCTION_CSV_GUIDE_PATH=folder+'/csv-comparison.html';
export const PRODUCTION_CSV_SAMPLE_PREFIX='release-csv-sample-';
export const productionCsvSampleAnchor=(filename:string)=>PRODUCTION_CSV_SAMPLE_PREFIX+filename.replace(/\.csv$/,'');
export const PRODUCTION_CSV_GUIDE_TITLE='عينات بيانات CSV للمحاضرة 18';
const original='assignment_id,title\r\n00017,واجب المختبر\r\n17,واجب القراءة\r\n';

function sample(filename:string,title:string,contents:string) {
  return {lesson:18,filename,title,path:folder+'/'+filename,contents,scope:'synthetic-csv-input' as const};
}

export const PRODUCTION_CSV_ID_SAMPLE=sample('assignment-id-sample.csv','عينة المعرّفات الأصلية (CRLF)',original);
export const PRODUCTION_CSV_LF_SAMPLE=sample('assignment-id-lf-sample.csv','عينة نفس المعرّفات (LF)',original.replaceAll('\r\n','\n'));
export const PRODUCTION_CSV_MULTILINE_SAMPLE=sample('assignment-multiline-sample.csv','عينة الملاحظة متعددة الأسطر',
  'assignment_id,note\r\nHW-21,"راجع المسودة, ثم أكمل\r\nالفقرة الثانية"\r\nHW-22,تمت المراجعة\r\n');
export const PRODUCTION_CSV_SAMPLES=[PRODUCTION_CSV_ID_SAMPLE,PRODUCTION_CSV_LF_SAMPLE,PRODUCTION_CSV_MULTILINE_SAMPLE] as const;
export const PRODUCTION_CSV_SAMPLE_RESOURCES=PRODUCTION_CSV_SAMPLES.map(({contents:_contents,...resource})=>resource);
