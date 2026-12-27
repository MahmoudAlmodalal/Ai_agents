// Deterministic fixture only: these identifiers and payloads are synthetic.
// The destination is a local array, not a messaging connector or actual channel.
export const ROUTING_TEST_DESTINATION='TEST-BOX';
export const ROUTING_PAYLOAD='DEMO-A';
export type RoutingEvent={
  id:string;
  kind:'image'|'text'|null;
  attachmentRef:string|null;
  requestedDestination:string|null;
};
export type RoutingStatus='recorded'|'skip-text'|'unknown-kind'|'missing-reference'|'unreadable'|'destination-mismatch';
export type RoutingRecord={eventId:string;destination:string;payload:string};

export function simulateAttachmentRouting(events:readonly RoutingEvent[],attachments:ReadonlyMap<string,string>){
  const records:RoutingRecord[]=[];
  const rows=events.map(event=>{
    let status:RoutingStatus;
    if(event.kind==='text'&&event.attachmentRef===null)status='skip-text';
    else if(event.kind!=='image')status='unknown-kind';
    else if(event.requestedDestination!==null&&event.requestedDestination!==ROUTING_TEST_DESTINATION)status='destination-mismatch';
    else if(!event.attachmentRef)status='missing-reference';
    else {
      const payload=attachments.get(event.attachmentRef);
      if(!payload)status='unreadable';
      else {
        records.push({eventId:event.id,destination:ROUTING_TEST_DESTINATION,payload});
        status='recorded';
      }
    }
    return {id:event.id,status};
  });
  return {rows,records};
}

export const ROUTING_FIXTURES=[
  {id:'R-01',kind:'image',attachmentRef:'A',requestedDestination:null},
  {id:'R-02',kind:'text',attachmentRef:null,requestedDestination:null},
  {id:'R-03',kind:null,attachmentRef:null,requestedDestination:null},
  {id:'R-04',kind:'image',attachmentRef:null,requestedDestination:null},
  {id:'R-05',kind:'image',attachmentRef:'B',requestedDestination:null},
  {id:'R-06',kind:'image',attachmentRef:'A',requestedDestination:'OTHER-BOX'},
] as const satisfies readonly RoutingEvent[];
export const routingFixtureAttachments=()=>new Map([['A',ROUTING_PAYLOAD]]);
