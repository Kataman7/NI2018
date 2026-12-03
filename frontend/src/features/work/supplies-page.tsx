import {useRef,useState} from 'react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Choice,Failure,History,Loading,NumberField,Panel,dated,type Model,useField} from '@/features/field/shared';
import {EditForm,Entry,num,optionalNumber,text,useChange} from './forms';
type Supply=Model<'SupplyView'>;
type Robot=Model<'RobotView'>;
const units:Record<string,string>={WATER:'L',FOOD:'portion',ENERGY:'Wh'};
export function SuppliesPage(){
 const items=useField<Supply[]>('/resources');
 const [editor,setEditor]=useState<Supply|'new'|null>(null),[selected,setSelected]=useState<Supply|null>(null);
 const [type,setType]=useState('WATER');
 const change=useChange(()=>setEditor(null));
 const [used,setUsed]=useState(false);
 const useStock=useChange(()=>{setUsed(true);key.current=null;});
 const key=useRef<{id:string;amount:number;key:string}|null>(null);
 const value=editor==='new'?null:editor;
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Supplies</h1><p className="page-subtitle">Track and manage field supplies.</p></div><Button onClick={()=>{setType('WATER');setEditor('new');}}>Add supply</Button></div>
 {editor&&<Panel title={value?'Edit supply':'Add supply'}><EditForm key={value?.id??'new'} pending={change.isPending} error={change.error} onCancel={()=>setEditor(null)} save={f=>change.mutate({method:value?'patch':'post',path:'/resources'+(value?'/'+value.id:''),body:{...(value?{}:{type,unit:units[type]}),currentQuantity:num(f,'currentQuantity'),capacity:num(f,'capacity'),lowStockPercent:num(f,'threshold')}})}>
 {!value&&<label className="grid gap-2 text-sm">Supply type<select value={type} onChange={e=>setType(e.target.value)} className="h-11 rounded-md border bg-background px-3">{Object.keys(units).map(k=><option key={k}>{k}</option>)}</select></label>}
 <NumberField name="currentQuantity" label={'Available ('+(value?.unit??units[type])+')'} min={0} initial={value?.currentQuantity} required/><NumberField name="capacity" label={'Capacity ('+(value?.unit??units[type])+')'} min={.0001} initial={value?.capacity} required/><NumberField name="threshold" label="Low threshold (%)" min={0} max={100} initial={value?.lowStockPercent??20} required/>
 </EditForm></Panel>}
 <Panel title="Available stock"><Failure error={items.error}/>{items.isPending?<Loading/>:items.data?.length?<ul className="divide-y divide-border">{items.data.map(r=><li className="flex flex-wrap items-center justify-between gap-2 py-3" key={r.id}><div>{r.type} · {r.currentQuantity} / {r.capacity} {r.unit} · <Badge variant={r.low?'destructive':'secondary'}>{r.low?'Low':'Available'}</Badge><p className="text-sm text-muted-foreground">{dated(r.updatedAt)} · {r.source}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>setEditor(r)}>Edit</Button><Button variant="ghost" onClick={()=>{setSelected(r);setUsed(false);useStock.reset();}}>Consumption</Button></div></li>)}</ul>:!items.error&&<p>No supplies recorded.</p>}</Panel>
 {selected&&<Panel title={selected.type+' · consumption'}><EditForm pending={useStock.isPending} error={useStock.error} label="Record consumption" save={f=>{
 const amount=num(f,'consumption');
 if(key.current?.id!==selected.id||key.current.amount!==amount)key.current={id:selected.id,amount,key:crypto.randomUUID()};
 setUsed(false);useStock.mutate({method:'post',path:'/resources/'+selected.id+'/consumptions',body:{amount,unit:selected.unit,key:key.current.key}});
 }}><NumberField name="consumption" label={'Amount ('+selected.unit+')'} min={.0001} required/></EditForm>{used&&<p role="status">Consumption saved.</p>}
 <History<Model<'ConsumptionView'>> path={'/resources/'+selected.id+'/consumptions'} empty="No consumption recorded." row={r=><>{r.amount} {r.unit} · {dated(r.recordedAt)} · {r.source}</>}/></Panel>}</div>;
}
export function RobotsPage(){
 const [editor,setEditor]=useState<Robot|'new'|null>(null);
 const change=useChange(()=>setEditor(null));
 const value=editor==='new'?null:editor;
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Virtual robots</h1><p className="page-subtitle">Record virtual robot status or run a simulated update.</p></div><Button onClick={()=>setEditor('new')}>Add virtual robot</Button></div>
 {editor&&<Panel title={value?'Edit virtual robot':'New virtual robot'}><EditForm key={value?.id??'new'} pending={change.isPending} error={change.error} onCancel={()=>setEditor(null)} save={f=>change.mutate({method:value?'patch':'post',path:'/robots'+(value?'/'+value.id:''),body:{name:text(f,'robotName'),status:text(f,'robotStatus'),source:text(f,'robotSource'),batteryLevel:optionalNumber(f,'robotBattery')??null,latitude:optionalNumber(f,'robotLatitude')??null,longitude:optionalNumber(f,'robotLongitude')??null}})}>
 <Entry name="robotName" label="Robot name" value={value?.name}/><Choice name="robotStatus" label="Status" items={['UNKNOWN','READY','IN_USE','OFFLINE','MAINTENANCE']} initial={value?.status}/><Choice name="robotSource" label="Source" items={['MANUAL','SIMULATED']} initial={value?.source}/><NumberField name="robotBattery" label="Battery (%)" min={0} max={100} initial={value?.batteryLevel??undefined}/><NumberField name="robotLatitude" label="Latitude" min={-90} max={90} initial={value?.latitude??undefined}/><NumberField name="robotLongitude" label="Longitude" min={-180} max={180} initial={value?.longitude??undefined}/>
 </EditForm></Panel>}
 <Panel title="Virtual robot records"><Failure error={!editor?change.error:null}/><History<Robot> path="/robots" empty="No virtual robots." row={r=><div className="flex flex-wrap items-center justify-between gap-2"><div>{r.name} · <Badge variant="secondary">{r.source}</Badge><p>{r.status} · {r.batteryLevel==null?'Unknown battery':r.batteryLevel+'% battery'}</p><p className="text-sm text-muted-foreground">{r.latitude!=null&&r.longitude!=null?r.latitude+', '+r.longitude+' · ':''}{dated(r.lastUpdatedAt)}</p></div><div className="flex flex-wrap gap-2"><Button variant="outline" onClick={()=>setEditor(r)}>Edit</Button>{r.source==='SIMULATED'&&<Button variant="outline" disabled={change.isPending} onClick={()=>change.mutate({method:'post',path:'/robots/'+r.id+'/simulate'})}>Run simulation</Button>}</div></div>}/></Panel></div>;
}
