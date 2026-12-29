import {simulateAttachmentRouting,type RoutingEvent,type RoutingRecord,type RoutingStatus} from './noModelRouting';

type DeliveryAttempt={attemptId:string;event:RoutingEvent;attachments:ReadonlyMap<string,string>};
type RedeliveryStatus=RoutingStatus|'already-recorded'|'conflicting-event'|'repeat-unconfirmed';
type AcceptedRecord={reference:string;record:RoutingRecord};

// One synthetic source and one in-memory destination, processed sequentially.
// The map is only a demonstration of state within this run, not durable or
// concurrent delivery handling or a proof of external exactly-once delivery.
export function simulateRoutingRedeliveries(attempts:readonly DeliveryAttempt[]){
  const accepted=new Map<string,AcceptedRecord>();
  const rows=attempts.map(({attemptId,event,attachments})=>{
    const candidate=simulateAttachmentRouting([event],attachments);
    const record=candidate.records[0];
    let status:RedeliveryStatus=candidate.rows[0].status;
    const previous=accepted.get(event.id);
    if(previous){
      // A known changed field is a conflict even when the new payload cannot
      // be read. A missing field is unknown, not evidence of sameness/change.
      const changedMetadata=(event.kind!==null&&event.kind!=='image')
        ||(Boolean(event.attachmentRef)&&event.attachmentRef!==previous.reference)
        ||(event.requestedDestination!==null&&event.requestedDestination!==previous.record.destination);
      if(changedMetadata)status='conflicting-event';
      else if(!record)status='repeat-unconfirmed';
      else status=previous.record.payload===record.payload
        &&previous.record.destination===record.destination?'already-recorded':'conflicting-event';
    }else if(record){
      accepted.set(event.id,{reference:event.attachmentRef!,record});
    }
    return {attemptId,eventId:event.id,status,recordCount:accepted.size};
  });
  return {rows,records:[...accepted.values()].map(({record})=>record)};
}
const event=(id:string,attachmentRef:string):RoutingEvent=>({id,kind:'image',attachmentRef,requestedDestination:null});
const known=new Map([['A','DEMO-A'],['C','DEMO-C']]);
const recovered=new Map([...known,['B','DEMO-B']]);
export const REDELIVERY_FIXTURES=[
  {attemptId:'D-01',event:event('E-01','A'),attachments:known},
  {attemptId:'D-02',event:event('E-01','A'),attachments:known},
  {attemptId:'D-03',event:event('E-02','A'),attachments:known},
  {attemptId:'D-04',event:event('E-01','C'),attachments:known},
  {attemptId:'D-05',event:event('E-03','B'),attachments:known},
  {attemptId:'D-06',event:event('E-03','B'),attachments:recovered},
  {attemptId:'D-07',event:event('E-03','B'),attachments:recovered},
] as const satisfies readonly DeliveryAttempt[];


// An independent run with one accepted event. A later unreadable attempt
// neither erases the original nor proves the same content was delivered.
const first=REDELIVERY_FIXTURES[0];
const unavailable=new Map<string,string>();
export const REDELIVERY_RECHECK_FIXTURES=[
  first,
  {...first,attemptId:'D-08',attachments:unavailable},
  {...first,attemptId:'D-09',event:{...first.event,attachmentRef:'Z'},attachments:unavailable},
  {...first,attemptId:'D-10',event:{...first.event,attachmentRef:null},attachments:unavailable},
  {...first,attemptId:'D-11',event:{...first.event,requestedDestination:'OTHER-BOX'},attachments:unavailable},
  {...first,attemptId:'D-12',event:{...first.event,kind:'text',attachmentRef:null},attachments:unavailable},
  {...first,attemptId:'D-13'},
] as const satisfies readonly DeliveryAttempt[];
