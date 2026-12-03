import {useState} from 'react';
import {Alert,AlertDescription,AlertTitle} from '@/components/ui/alert';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Field,FieldLabel} from '@/components/ui/field';
import {Choice,Failure,History,Loading,NumberField,Panel,dated,type Model,useField} from '@/features/field/shared';
import {Check,EditForm,Entry,local,num,optionalNumber,text,useChange,when} from './forms';
type Trip=Model<'TripView'>;
type Gear=Model<'GearView'>;
type Item=Model<'ItemView'>;
const kinds=['COMMUNICATION','SAFETY','POWER','OTHER'];
export function Readiness({value}:{value:Model<'ReadinessView'>}){
 return <Alert variant={value.ready?'default':'destructive'}><AlertTitle>{value.ready?'Ready by recorded checks':'Blocked'}</AlertTitle><AlertDescription><p>{value.completionPercent}% of items checked · {value.version}</p>
 {value.blockers.length>0&&<ul className="list-disc pl-5">{value.blockers.map(blocker=><li key={blocker}>{blocker}</li>)}</ul>}
 {value.provisions.map(v=><p key={v.type}>{v.type}: {v.available??'Unknown'} / {v.required} {v.unit} required</p>)}
 <p>Evaluated {dated(value.evaluatedAt)}</p></AlertDescription></Alert>;
}
export function DeparturePage(){
 const [id,setId]=useState(''),[tripEdit,setTripEdit]=useState<Trip|'new'|null>(null);
 const [gearEdit,setGearEdit]=useState<Gear|'new'|null>(null),[itemEdit,setItemEdit]=useState<Item|'new'|null>(null);
 const gearQuery=useField<Model<'GearPage'>>('/equipment?limit=100');
 const detail=useField<Trip>('/checklists/'+id,!!id);
 const trip=detail.data,base='/checklists/'+id;
 const tripChange=useChange(()=>setTripEdit(null)),itemChange=useChange(()=>setItemEdit(null)),gearChange=useChange(()=>setGearEdit(null));
 const tripForm=tripEdit==='new'?null:tripEdit,gearForm=gearEdit==='new'?null:gearEdit,itemForm=itemEdit==='new'?null:itemEdit;
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Departure</h1><p className="page-subtitle">Verify required equipment and supplies before departure.</p></div><Button onClick={()=>setTripEdit('new')}>New checklist</Button></div>
 {tripEdit&&<Panel title={tripForm?'Edit trip':'Checklist parameters'}><EditForm key={tripForm?.id??'new'} pending={tripChange.isPending} error={tripChange.error} onCancel={()=>setTripEdit(null)} save={f=>tripChange.mutate({method:tripForm?'patch':'post',path:tripForm?'/checklists/'+tripForm.id:'/checklists',body:{name:text(f,'tripName'),departureAt:when(f,'departure'),durationHours:num(f,'hours'),difficulty:text(f,'difficulty')}})}>
 <Entry name="tripName" label="Checklist name" value={tripForm?.name}/><Entry name="departure" label="Departure time (local)" type="datetime-local" value={local(tripForm?.departureAt)}/><NumberField name="hours" label="Duration (hours)" min={1} max={168} initial={tripForm?.durationHours??6} required/>
 <Choice name="difficulty" label="Difficulty" items={['STANDARD','DEMANDING']} initial={tripForm?.difficulty??undefined}/></EditForm></Panel>}
 <Panel title="Checklists"><History<Trip> path="/checklists" empty="No checklists." row={value=><div className="flex flex-wrap items-center justify-between gap-2"><span>{value.name} · {value.readiness.ready?'Ready by recorded checks':'Blocked'}</span><Button variant="outline" onClick={()=>{setId(value.id);setItemEdit(null);}}>Open checklist</Button></div>}/></Panel>
 {id&&<Panel title="Departure readiness"><Failure error={detail.error}/>{detail.isPending&&<Loading/>}{trip&&<>
 <Readiness value={trip.readiness}/><div className="flex flex-wrap gap-2"><Button disabled={tripChange.isPending} onClick={()=>tripChange.mutate({method:'post',path:base+'/evaluate'})}>Check readiness</Button><Button variant="outline" onClick={()=>setTripEdit(trip)}>Edit trip</Button></div><Failure error={!tripEdit?tripChange.error:null}/>
 <h2 className="font-semibold">Required equipment</h2>{trip.items.length===0&&<p>No checklist items.</p>}
 <ul className="divide-y divide-border">{trip.items.map(i=><li className="flex flex-wrap justify-between gap-2 py-2" key={i.id}><div>{i.name} · {i.category}<p className="text-sm text-muted-foreground">{i.required?'Required':'Optional'} · {i.checked?'Checked':'Unchecked'} · {i.quantity??'Unknown quantity'}{i.connectorVerified===true?' · Connector verified':''}</p></div><div className="flex gap-2"><Button variant="outline" onClick={()=>setItemEdit(i)}>Verify equipment</Button><Button variant="ghost" disabled={itemChange.isPending} onClick={()=>itemChange.mutate({method:'delete',path:base+'/items/'+i.id})}>Remove</Button></div></li>)}</ul>
 <Failure error={!itemEdit?itemChange.error:null}/><Button variant="outline" onClick={()=>setItemEdit('new')}>Add checklist item</Button>
 {itemEdit&&<EditForm key={itemForm?.id??'new'} pending={itemChange.isPending} error={itemChange.error} onCancel={()=>setItemEdit(null)} save={f=>itemChange.mutate({method:itemForm?'patch':'post',path:base+'/items'+(itemForm?'/'+itemForm.id:''),body:{name:text(f,'itemName'),category:text(f,'itemKind'),equipmentId:text(f,'equipmentId')||null,required:f.has('required'),checked:f.has('checked'),connectorVerified:f.has('connector'),quantity:optionalNumber(f,'quantity')}})}>
 <Entry name="itemName" label="Item name" value={itemForm?.name}/><Choice name="itemKind" label="Item category" items={kinds} initial={itemForm?.category}/>
 <Field><FieldLabel htmlFor="equipmentId">Linked equipment</FieldLabel><select id="equipmentId" name="equipmentId" defaultValue={itemForm?.equipmentId??''} className="h-11 rounded-md border bg-background px-3"><option value="">Select equipment</option>{gearQuery.data?.items.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></Field>
 <NumberField name="quantity" label="Quantity (units)" min={0} initial={itemForm?.quantity??1}/><Check name="required" label="Required for departure" value={itemForm?.required??true}/><Check name="checked" label="Item checked" value={itemForm?.checked}/><Check name="connector" label="Connector compatibility verified" value={itemForm?.connectorVerified}/>
 </EditForm>}</>}</Panel>}
 <Panel title="Equipment inventory"><Button variant="outline" onClick={()=>setGearEdit('new')}>Add equipment</Button><Failure error={!gearEdit?gearChange.error:null}/>
 {gearEdit&&<EditForm key={gearForm?.id??'new'} pending={gearChange.isPending} error={gearChange.error} onCancel={()=>setGearEdit(null)} save={f=>gearChange.mutate({method:gearForm?'patch':'post',path:'/equipment'+(gearForm?'/'+gearForm.id:''),body:{name:text(f,'gearName'),category:text(f,'gearKind'),status:text(f,'gearStatus'),operational:f.has('operational'),batteryLevel:optionalNumber(f,'battery'),lastCheckedAt:text(f,'checkedAt')?when(f,'checkedAt'):undefined,source:'MANUAL'}})}>
 <Entry name="gearName" label="Equipment name" value={gearForm?.name}/><Choice name="gearKind" label="Equipment category" items={kinds} initial={gearForm?.category}/><Choice name="gearStatus" label="Equipment status" items={['UNKNOWN','OPERATIONAL','WARNING','DAMAGED','MISSING']} initial={gearForm?.status}/>
 <Check name="operational" label="Operational test passed" value={gearForm?.operational}/><NumberField name="battery" label="Battery (%)" min={0} max={100} initial={gearForm?.batteryLevel??undefined}/><Entry name="checkedAt" label="Verified at (local time)" type="datetime-local" value={gearForm?.lastCheckedAt?local(gearForm.lastCheckedAt):undefined} required={false}/>
 </EditForm>}
 <History<Gear> path="/equipment" empty="No equipment." row={g=><div className="flex flex-wrap items-center justify-between gap-2"><div>{g.name} · {g.category} · <Badge variant="secondary">{g.status}</Badge><p className="text-sm text-muted-foreground">{g.source} · {g.lastCheckedAt?dated(g.lastCheckedAt):'Unverified'} · {g.batteryLevel??'Unknown'}% battery</p></div><div className="flex gap-2"><Button variant="outline" onClick={()=>setGearEdit(g)}>Edit</Button><Button variant="ghost" disabled={gearChange.isPending} onClick={()=>gearChange.mutate({method:'delete',path:'/equipment/'+g.id})}>Remove</Button></div></div>}/></Panel></div>;
}
