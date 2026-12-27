import {simulateAttachmentRouting,type RoutingEvent,type RoutingRecord,type RoutingStatus} from './noModelRouting';

type DeliveryAttempt={attemptId:string;event:RoutingEvent;attachments:ReadonlyMap<string,string>};
type RedeliveryStatus=RoutingStatus|'already-recorded'|'conflicting-event';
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
    if(record){
      const previous=accepted.get(event.id);
      if(previous){
        status=previous.reference===event.attachmentRef
          &&previous.record.payload===record.payload
          &&previous.record.destination===record.destination?'already-recorded':'conflicting-event';
      }else{
        accepted.set(event.id,{reference:event.attachmentRef!,record});
      }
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
