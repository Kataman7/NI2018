import {useState,type FormEvent} from 'react';
import {useMutation} from '@tanstack/react-query';
import {api} from '@/services/api';
import {Button} from '@/components/ui/button';
import {Input} from '@/components/ui/input';
import {Field,FieldGroup,FieldLabel} from '@/components/ui/field';
import {Badge} from '@/components/ui/badge';
import {Choice,Failure,History,Loading,NumberField,Panel,TimeField,dated,observationTime,useField,useFieldRefresh,type Model} from './shared';
import {Position} from './position';

type Destination=Model<'DestinationView'>;
export function LocationPage(){
 const position=useField<Model<'LocationCurrent'>>('/locations/current'),destinations=useField<Destination[]>('/destinations'),refresh=useFieldRefresh();
 const [edit,setEdit]=useState<Destination|null>(null),[adding,setAdding]=useState(false);
 const save=useMutation({mutationFn:(dto:Model<'LocationDto'>)=>api.post('/locations',dto),onSuccess:refresh});
 const itinerary=useMutation({mutationFn:({dto,id}:{dto?:Model<'DestinationDto'>;id?:string})=>dto?id?api.patch('/destinations/'+id,dto):api.post('/destinations',dto):api.delete('/destinations/'+id),onSuccess:async()=>{setEdit(null);setAdding(false);await refresh();}});
 function location(event:FormEvent<HTMLFormElement>){
   event.preventDefault();const form=new FormData(event.currentTarget);
   save.mutate({latitude:Number(form.get('latitude')),longitude:Number(form.get('longitude')),accuracy:form.get('accuracy')===''?undefined:Number(form.get('accuracy')),recordedAt:observationTime(form),source:'MANUAL'});
 }
 function destination(event:FormEvent<HTMLFormElement>){
   event.preventDefault();const form=new FormData(event.currentTarget);
   itinerary.mutate({id:edit?.id,dto:{name:String(form.get('name')),kind:String(form.get('kind')) as Destination['kind'],latitude:Number(form.get('pointLatitude')),longitude:Number(form.get('pointLongitude')),order:Number(form.get('order')),source:edit?.source??'MANUAL'}});
 }
 return <div className="grid gap-5"><h1>Location</h1><Panel title="Position"><Failure error={position.error}/>{position.isPending?<Loading/>:position.data&&<Position value={position.data} destinations={destinations.data}/>}</Panel>
 <Panel title="Enter location manually"><form onSubmit={location}><FieldGroup><NumberField name="latitude" label="Latitude" min={-90} max={90} required/><NumberField name="longitude" label="Longitude" min={-180} max={180} required/><NumberField name="accuracy" label="Accuracy (m)" min={0}/><TimeField/><Button disabled={save.isPending}>Save location</Button></FieldGroup></form><Badge variant="secondary">MANUAL</Badge><Failure error={save.error}/>{save.isSuccess&&<p role="status">Location saved.</p>}</Panel>
 <Panel title="Destinations"><Failure error={destinations.error}/><Failure error={itinerary.error}/>{destinations.isPending?<Loading/>:destinations.data?.length?<ul className="grid gap-3">{destinations.data.map(p=><li className="flex flex-wrap items-center gap-2" key={p.id}><span className="mr-auto">{p.order} · {p.name} · {p.kind} · {p.source}<br/><small>{p.latitude}, {p.longitude}</small></span><Button variant="outline" onClick={()=>{setAdding(false);setEdit(p);}}>Edit</Button><Button variant="ghost" disabled={itinerary.isPending} onClick={()=>itinerary.mutate({id:p.id})}>Remove</Button></li>)}</ul>:!destinations.error&&<p>No destinations yet.</p>}
 <p className="text-sm text-muted-foreground">Ordered destinations are reference points. Route guidance is unavailable.</p>
 {adding||edit?<form key={edit?.id??'new'} onSubmit={destination}><FieldGroup><Field><FieldLabel htmlFor="name">Name</FieldLabel><Input name="name" id="name" defaultValue={edit?.name} required maxLength={100}/></Field><Choice name="kind" label="Type" items={['CAMP','HELISURFACE','WAYPOINT']} initial={edit?.kind}/><NumberField name="pointLatitude" label="Destination latitude" min={-90} max={90} initial={edit?.latitude} required/><NumberField name="pointLongitude" label="Destination longitude" min={-180} max={180} initial={edit?.longitude} required/><NumberField name="order" label="Order" min={0} max={10000} initial={edit?.order??(destinations.data?.length??0)+1} required/><div className="flex flex-wrap gap-2"><Button disabled={itinerary.isPending}>Save destination</Button><Button type="button" variant="outline" onClick={()=>{setEdit(null);setAdding(false);}}>Cancel</Button></div></FieldGroup></form>:<Button onClick={()=>setAdding(true)}>Add destination</Button>}</Panel>
 <Panel title="Location history"><History<Model<'LocationView'>> path="/locations/history" empty="No location history." row={item=><>{item.latitude}, {item.longitude} · {dated(item.recordedAt)} · {item.source}</>}/></Panel></div>;
}
