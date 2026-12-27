export type SourceCase = {id:string;family:string|null};
export type SourceAuditStatus='reused-case'|'overlap'|'unknown'|'no-recorded-overlap';

// This is an audit of supplied case and source-family labels, not a model
// evaluation or a detector of semantic similarity between two texts.
export function auditSourceFamilies(tuning:readonly SourceCase[],evaluation:readonly SourceCase[]){
  function valid(rows:readonly SourceCase[]){
    return rows.every(row=>row.id.trim()&&(!row.family||row.family.trim()))
      && new Set(rows.map(row=>row.id)).size===rows.length;
  }
  if(!valid(tuning)||!valid(evaluation))return null;
  const tuningIds=new Set(tuning.map(row=>row.id));
  const tuningFamilies=new Set(tuning.flatMap(row=>row.family?[row.family]:[]));
  const unknownTuning=tuning.some(row=>!row.family);
  const rows=evaluation.map(row=>{
    const status:SourceAuditStatus=tuningIds.has(row.id)?'reused-case'
      :row.family&&tuningFamilies.has(row.family)?'overlap'
        :!row.family||unknownTuning?'unknown':'no-recorded-overlap';
    return {...row,status};
  });
  const separate=rows.filter(row=>row.status==='no-recorded-overlap');
  return {
    total:rows.length, rows,
    knownOverlap:rows.filter(row=>row.status==='overlap'||row.status==='reused-case').length,
    unknown:rows.filter(row=>row.status==='unknown').length,
    noRecordedOverlap:separate.length,
    separateFamilies:new Set(separate.map(row=>row.family)).size,
  };
}

export const SOURCE_AUDIT_TUNING=[
  {id:'T-01',family:'F-01'},
  {id:'T-02',family:'F-02'},
] as const;
export const SOURCE_AUDIT_EVALUATION=[
  {id:'E-01',family:'F-01'},
  {id:'E-02',family:'F-03'},
  {id:'E-03',family:'F-03'},
  {id:'E-04',family:null},
] as const;
