import {useRef,useState} from 'react';
import {isAxiosError} from 'axios';
import {Siren} from 'lucide-react';
import {useMutation,useQuery} from '@tanstack/react-query';
import {useSearchParams} from 'react-router-dom';
import {Button} from '@/components/ui/button';
import {Alert,AlertDescription} from '@/components/ui/alert';
import {Dialog,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle} from '@/components/ui/dialog';
import {Field,FieldGroup,FieldLabel} from '@/components/ui/field';
import {Textarea} from '@/components/ui/textarea';
import {api} from '@/services/api';
import {useSession} from '@/services/session';
import {dated,Failure,get,History,Loading,Panel,useFieldRefresh,type Model} from '@/features/field/shared';

type Incident=Model<'IncidentView'>;
type Draft=Model<'SosDto'>;
const statusText:Record<string,string>={ACTIVE:'Submitted — Awaiting operator acknowledgment.',ACKNOWLEDGED:'Acknowledged',RESOLVED:'Resolved',CANCELLED:'Cancelled'};
function restore(key:string):Draft|null{
 try{return JSON.parse(sessionStorage.getItem(key)??'null') as Draft|null;}catch{return null;}
}
export function EmergencyPage(){
 const user=useSession(s=>s.user)!;
 const explorer=user.role==='EXPLORER', storage='explorer-sos:'+user.id;
 const [params,setParams]=useSearchParams();
 const [draft,setDraft]=useState<Draft|null>(()=>restore(storage));
 const [message,setMessage]=useState(''),[feedback,setFeedback]=useState(''),[failure,setFailure]=useState<unknown>(null);
 const [busy,setBusy]=useState(false);
 const active=useRef(false);
 const refresh=useFieldRefresh();
 const id=params.get('incident');
 const detail=useQuery({queryKey:['field','incident',id],queryFn:()=>get<Incident>('/emergencies/'+id),enabled:!!id,refetchInterval:5000});
 const incident=detail.data;
 function remember(value:Draft|null){
   setDraft(value);
   try{if(value)sessionStorage.setItem(storage,JSON.stringify(value));else sessionStorage.removeItem(storage);}catch{/* This tab can still reconcile from memory. */}
 }
 function select(id:string){setParams({incident:id});}
 async function dispatch(mode:'send'|'check',value:Draft){
  if(active.current)return;
  setFailure(null);
  if(!navigator.onLine){setFeedback(draft?'Offline — Delivery remains uncertain.':'Offline — Not submitted.');return;}
  active.current=true; setBusy(true);setFeedback(mode==='send'?'Sending…':'Checking status…');remember(value);
  try{
   const item=mode==='check'?await get<Incident>('/emergencies/by-key/'+value.key):(await api.post<{data:Incident}>('/emergencies',value)).data.data;
   remember(null);select(item.id);setFeedback('');await refresh();
  }catch(error){
   if(mode==='check'&&isAxiosError(error)&&error.response?.status===404){setFeedback('No submission found. Retry the same alert to use its original reference.');}
   else if(mode==='send'&&isAxiosError(error)&&[400,401,403,429].includes(error.response?.status??0)){
     setFailure(error);setFeedback('This attempt was rejected. Check status if an earlier attempt was uncertain.');setParams({});
   }else{setFeedback('Delivery uncertain — Check status or retry the same alert.');setParams({});}
  }finally{active.current=false;setBusy(false);}
 }
 const transition=useMutation({
   mutationFn:({action,reason}:{action:string;reason?:string})=>api.patch('/emergencies/'+id+'/'+action,reason?{reason}:{}),
   onSuccess:refresh
 });
 function close(){if(!busy){setFeedback('');setParams(id?{incident:id}:{});}}
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>{explorer?'Emergencies':user.role==='ADMIN'?'Administration':'Command Center'}</h1>{!explorer&&<p className="page-subtitle">Emergency inbox</p>}</div>
 {explorer&&<Button variant="emergency" disabled={!!draft||busy} onClick={()=>{setMessage('');setParams(id?{incident:id,send:'1'}:{send:'1'});}}><Siren data-icon="inline-start"/>SOS</Button>}</div>
 {(feedback||draft)&&params.get('send')!=='1'&&<Alert><AlertDescription role="status">{feedback||'Delivery uncertain � Check status or retry the same alert.'}</AlertDescription></Alert>}<Failure error={failure}/>
 {draft&&!busy&&<div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>void dispatch('check',draft)}>Check status</Button><Button variant="outline" onClick={()=>void dispatch('send',draft)}>Retry same alert</Button></div>}
 <Dialog open={explorer&&params.get('send')==='1'&&(!draft||busy)} onOpenChange={open=>{if(!open)close();}}>
 <DialogContent showCloseButton={!busy} onEscapeKeyDown={e=>{if(busy)e.preventDefault();}} onPointerDownOutside={e=>e.preventDefault()}>
 <DialogHeader><DialogTitle>Send SOS?</DialogTitle><DialogDescription>This submits an alert to Explorer Assist. It does not contact emergency services.</DialogDescription></DialogHeader>
 {feedback&&<Alert><AlertDescription role="status">{feedback}</AlertDescription></Alert>}
 <form onSubmit={e=>{e.preventDefault();void dispatch('send',draft??{key:crypto.randomUUID(),message});}}>
 <FieldGroup><Field><FieldLabel htmlFor="sos-message">Message (optional)</FieldLabel><Textarea id="sos-message" value={message} onChange={e=>setMessage(e.target.value)} maxLength={500} disabled={busy}/></Field>
 <DialogFooter><Button variant="outline" type="button" disabled={busy} onClick={close}>Cancel</Button><Button variant="emergency" disabled={busy}>{busy?'Sending…':'Submit SOS'}</Button></DialogFooter></FieldGroup>
 </form></DialogContent></Dialog>
 {id&&<Panel title="Incident details"><Failure error={detail.error}/>{detail.isPending?<Loading/>:incident&&<>
 <h2 className="font-semibold">{statusText[incident.status]??incident.status}</h2><p>{dated(incident.triggeredAt)}</p>
 {incident.message&&<p className="break-words">{incident.message}</p>}
 {incident.context.position!=null&&<details><summary>Submission context</summary><pre className="whitespace-pre-wrap break-all text-sm">{JSON.stringify(incident.context,null,2)}</pre></details>}
 <ul className="grid gap-2">{incident.transitions.map((step,i)=><li key={i}>{step.toStatus} · {dated(step.createdAt)}{step.reason&&' · '+step.reason}</li>)}</ul>
 <Failure error={transition.error}/>
 {!explorer&&incident.status==='ACTIVE'&&<Button disabled={transition.isPending} onClick={()=>transition.mutate({action:'acknowledge'})}>Acknowledge</Button>}
 {((!explorer&&incident.status==='ACKNOWLEDGED')||((explorer||user.role==='ADMIN')&&incident.status==='ACTIVE'))&&
 <form onSubmit={e=>{e.preventDefault();const reason=String(new FormData(e.currentTarget).get('reason'));transition.mutate({action:incident.status==='ACTIVE'?'cancel':'resolve',reason});}}>
 <FieldGroup><Field><FieldLabel htmlFor="reason">Reason</FieldLabel><Textarea id="reason" name="reason" maxLength={500} required/></Field><Button variant="outline" disabled={transition.isPending}>{incident.status==='ACTIVE'?'Cancel SOS':'Resolve incident'}</Button></FieldGroup></form>}
 </>}</Panel>}
 <Panel title="Incident history"><History<Incident> path="/emergencies" empty="No incidents." row={item=><div className="flex flex-wrap items-center justify-between gap-2"><div>{statusText[item.status]??item.status}<p className="text-sm text-muted-foreground">{dated(item.triggeredAt)}</p></div><Button variant="outline" onClick={()=>select(item.id)}>View incident</Button></div>}/></Panel></div>;
}
