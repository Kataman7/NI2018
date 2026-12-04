import type {FormEvent} from 'react';
import {useMutation} from '@tanstack/react-query';
import {api} from '@/services/api';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Field,FieldGroup,FieldLabel} from '@/components/ui/field';
import {Textarea} from '@/components/ui/textarea';
import {Choice,Failure,History,Loading,NumberField,Panel,TimeField,dated,observationTime,useField,useFieldRefresh,type Model} from './shared';

export function HealthSummary({value}:{value:Model<'HealthView'>}){
 const measures=[['Heart rate',value.heartRate,'beats/min'],['Body temperature',value.bodyTemperature,'°C'],['Fatigue',value.fatigueLevel,'/10'],['Hydration',value.hydrationLevel,'/10']] as const;
 return <><dl className="grid gap-1">{measures.filter(([,v])=>v!==null).map(([label,v,unit])=><div className="flex justify-between gap-2" key={label}><dt>{label}</dt><dd>{v} {unit}</dd></div>)}</dl><p className="text-sm text-muted-foreground">{dated(value.recordedAt)} · {value.source}</p></>;
}
function HealthLevels({value}:{value:Model<'HealthView'>}){
 const levels=[['Fatigue', value.fatigueLevel],['Hydration',value.hydrationLevel]] as const;
 return <><HealthSummary value={value}/><div className="mt-2 grid gap-1">{levels.map(([label,level])=>level===null?null:<div className="grid grid-cols-[6rem_1fr] items-center gap-2 text-sm" key={label}><span>{label}</span><meter className="h-4 w-full" min={0} max={10} value={level} aria-label={label+' '+level+' out of 10'}/></div>)}</div></>;
}
export function HealthPage(){
 const refresh=useFieldRefresh();
 const health=useMutation({mutationFn:(dto:Model<'HealthDto'>)=>api.post('/health/records',dto),onSuccess:refresh});
 const activity=useMutation({mutationFn:(dto:Model<'ActivityDto'>)=>api.post('/activity',dto),onSuccess:refresh});
 function record(event:FormEvent<HTMLFormElement>){
  event.preventDefault();const form=new FormData(event.currentTarget);
  const number=(key:string)=>form.get(key)===''?undefined:Number(form.get(key));
  health.mutate({source:'MANUAL',recordedAt:observationTime(form),heartRate:number('heartRate'),bodyTemperature:number('bodyTemperature'),fatigueLevel:number('fatigueLevel'),hydrationLevel:number('hydrationLevel')});
 }
 return <div className="grid gap-5"><h1>Health &amp; activity</h1>
 <Panel title="Add a health record"><form onSubmit={record}><FieldGroup>
 <NumberField name="heartRate" label="Heart rate (beats/min)" min={20} max={300}/><NumberField name="bodyTemperature" label="Body temperature (°C)" min={25} max={45}/>
 <NumberField name="fatigueLevel" label="Fatigue (0 rested to 10 highest)" min={0} max={10}/><NumberField name="hydrationLevel" label="Hydration (0 very poor to 10 well hydrated)" min={0} max={10}/><TimeField/>
 <Button disabled={health.isPending}>Save health record</Button></FieldGroup></form><Failure error={health.error}/>{health.isSuccess&&<p role="status">Health record saved.</p>}</Panel>
 <Panel title="Log activity"><form onSubmit={e=>{e.preventDefault();const form=new FormData(e.currentTarget);activity.mutate({activityType:String(form.get('activityType')) as Model<'ActivityDto'>['activityType'],source:'MANUAL',recordedAt:new Date().toISOString()});}}><FieldGroup>
 <Choice name="activityType" label="Activity" items={['CHECK_IN','WALKING','RESTING','WORKING']}/><Button disabled={activity.isPending}>Save activity</Button></FieldGroup></form><Failure error={activity.error}/>{activity.isSuccess&&<p role="status">Activity saved.</p>}</Panel>
 <Panel title="Health history"><History<Model<'HealthView'>> path="/health/records" empty="No health records." row={value=><HealthLevels value={value}/>}/></Panel>
 <Panel title="Activity history"><History<Model<'ActivityView'>> path="/activity" empty="No activity reports." row={v=><>{v.activityType.replaceAll('_',' ')} · {dated(v.recordedAt)} · {v.source}</>}/></Panel></div>;
}

type Weather=Model<'WeatherView'>;
export function WeatherSummary({value,compact=false}:{value:Weather;compact?:boolean}){
 const current=value.current;
 const failed=['FAILED','RATE_LIMITED','TIMEOUT','NO_LOCATION','FETCHING'].includes(value.status);
 return <>{current?<><p>{current.temperature??'—'} °C · {current.humidity??'—'}% humidity · {current.windSpeed??'—'} km/h wind</p>
 <p className="text-sm text-muted-foreground">{dated(current.observedAt)} · {current.source} · {current.provider} · {value.freshness.replaceAll('_',' ')}</p></>:<p>No weather available.</p>}
 {failed&&<p role="status" className="text-sm text-muted-foreground">{({FAILED:'Weather refresh failed.',RATE_LIMITED:'Provider rate limit reached.',TIMEOUT:'Weather provider timed out.',NO_LOCATION:'Record a position before refreshing.',FETCHING:'Weather refresh in progress.'} as Record<string,string>)[value.status]} {current&&'Showing the last successful data.'}{value.attemptedAt&&' Last tried '+dated(value.attemptedAt)+'.'}</p>}
 {!compact&&(current?.provider==='Open-Meteo model'||value.forecast.length>0)&&<a href="https://open-meteo.com/" className="text-sm underline" target="_blank" rel="noreferrer">Weather model data by Open-Meteo</a>}</>;
}
export function WeatherRefresh(){
 const refresh=useFieldRefresh(), action=useMutation({mutationFn:()=>api.post('/weather/refresh',{}),onSuccess:refresh});
 return <><Button disabled={action.isPending} onClick={()=>action.mutate()}>{action.isPending?'Refreshing…':'Refresh weather'}</Button><Failure error={action.error}/></>;
}
export function WeatherPage(){
 const weather=useField<Weather>('/weather/current'),refresh=useFieldRefresh();
 const hazard=useMutation({mutationFn:(dto:Model<'EventDto'>)=>api.post('/environmental/events',dto),onSuccess:refresh});
 const resolve=useMutation({mutationFn:(id:string)=>api.patch('/environmental/events/'+id,{status:'RESOLVED'}),onSuccess:refresh});
 function report(e:FormEvent<HTMLFormElement>){
  e.preventDefault();const form=new FormData(e.currentTarget);
  hazard.mutate({type:String(form.get('type')) as Model<'EventDto'>['type'],severity:String(form.get('severity')) as Model<'EventDto'>['severity'],description:String(form.get('description')),observedAt:observationTime(form),source:'MANUAL'});
 }
 return <div className="grid gap-5"><h1>Weather &amp; hazards</h1><Panel title="Current weather"><Failure error={weather.error}/>{weather.isPending?<Loading/>:weather.data&&<WeatherSummary value={weather.data}/>}<p className="text-sm text-muted-foreground">Refresh sends your last recorded coordinates to Open-Meteo.</p><WeatherRefresh/></Panel>
 <Panel title="Forecast">{weather.isPending?<Loading/>:weather.data?.forecast.length?<ul className="divide-y divide-border">{weather.data.forecast.map(f=><li className="py-2" key={f.id}><p>{dated(f.validAt)} · {f.values?.temperature??'—'} °C · {f.values?.windSpeed??'—'} km/h wind · {f.values?.precipitation??'—'} mm precipitation</p><small className="text-muted-foreground">Retrieved {dated(f.issuedAt)} · {f.source}</small></li>)}</ul>:!weather.error&&<p>No forecast available.</p>}</Panel>
 <Panel title="Report a hazard"><form onSubmit={report}><FieldGroup><Choice name="type" label="Type" items={['OTHER','EXTREME_HEAT','STORM','HIGH_WIND','LOW_HUMIDITY','WILDLIFE','SNAKE']}/><Choice name="severity" label="Severity" items={['INFO','WARNING','DANGER','CRITICAL']} initial="WARNING"/>
 <Field><FieldLabel htmlFor="description">Description</FieldLabel><Textarea id="description" name="description" required maxLength={1000}/></Field><TimeField/><Button disabled={hazard.isPending}>Save hazard report</Button></FieldGroup></form><Failure error={hazard.error}/>{hazard.isSuccess&&<p role="status">Hazard report saved.</p>}</Panel>
 <Panel title="Hazard history"><Failure error={resolve.error}/><History<Model<'EventView'>> path="/environmental/events" empty="No hazard reports." row={v=><div className="grid gap-2"><p>{v.type.replaceAll('_',' ')} · <Badge variant="secondary">{v.severity}</Badge> · {v.status}</p><p className="break-words">{v.description}</p><small>{dated(v.observedAt)} · {v.source}</small>{v.status==='ACTIVE'&&<Button variant="outline" className="justify-self-start" disabled={resolve.isPending} onClick={()=>resolve.mutate(v.id)}>Mark resolved</Button>}</div>}/></Panel></div>;
}

export function RiskSummary({value}:{value:Model<'RiskView'>}){
 return <><p>{value.overallScore===null?'Insufficient data.':value.overallScore+' / 100 · '+value.riskLevel}</p>
 <p className="text-sm text-muted-foreground">Unvalidated demo decision support.</p>
 {value.dataQuality.simulated&&<Badge variant="secondary">Includes simulated input</Badge>}
 <p className="text-sm text-muted-foreground">{dated(value.calculatedAt)} · {value.configVersion} · {value.source}</p></>;
}
export function RiskPage(){
 const current=useField<Model<'RiskView'>>('/risk/current'),refresh=useFieldRefresh();
 const action=useMutation({mutationFn:()=>api.post('/risk/recalculate',{}),onSuccess:refresh});
 const risk=current.data;
 return <div className="grid gap-5"><h1>Risk</h1><Panel title="Current assessment"><Failure error={current.error}/>{current.isPending?<Loading/>:risk&&<><RiskSummary value={risk}/>{risk.dataQuality.missing.length>0&&<p>{risk.dataQuality.missing.join(' · ')}</p>}
 <ul className="divide-y divide-border">{risk.factors.map(f=><li className="py-2" key={f.name}><strong className="capitalize">{f.name}</strong> · {f.score??'Unavailable'} · {f.weight*100}% weight<p className="text-sm text-muted-foreground">{f.explanation}</p></li>)}</ul>{risk.recommendations.map(text=><p key={text}>{text}</p>)}</>}
 <Button onClick={()=>action.mutate()} disabled={action.isPending}>Recalculate</Button><Failure error={action.error}/></Panel>
 <Panel title="Assessment history"><History<Model<'RiskView'>> path="/risk/history" empty="No assessments." row={v=><RiskSummary value={v}/>}/></Panel></div>;
}
