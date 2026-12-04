import {lazy,Suspense,useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Field,FieldLabel} from '@/components/ui/field';
import {Failure,History,Loading,Panel,dated,type Model,useField} from '@/features/field/shared';
import {WeatherSummary,HealthSummary,RiskSummary} from '@/features/field/observations-pages';
import {EditForm,text,useChange} from './forms';
import {useSession} from '@/services/session';
import { DeviceAlerts } from '@/features/mission/device-status';
import { ActiveMission } from '@/features/mission/mission-panel';
const FieldMap=lazy(()=>import('@/features/field/field-map'));
const noDestinations:Model<'DestinationView'>[]=[];
type Explorer=Model<'ExplorerSummary'>;
function ExplorerDetail({explorer}:{explorer:Explorer}){
 const scope='?explorerId='+explorer.id;
 const query=useField<Model<'DashboardView'>>('/dashboard/overview'+scope);
 const mission=useField<Model<'ActiveMissionView'>>('/missions/active'+scope);
 const [map,setMap]=useState(false),[history,setHistory]=useState<'activity'|'health'|'risk'|null>(null);
 const d=query.data;
 return <Panel title={explorer.firstName+' '+explorer.lastName}><Failure error={query.error}/>{query.isPending?<Loading/>:!query.error&&d&&<>
 <Failure error={mission.error}/>
 {mission.data?.mission&&<ActiveMission mission={mission.data.mission} readOnly/>}
 <DeviceAlerts explorerId={explorer.id}/>
 <p>{explorer.expeditionName||'Expedition name unavailable'}</p>
 <div className="grid gap-3 divide-y divide-border"><div className="pb-3"><strong>Location</strong>{d.position.location?<><p>{d.position.location.latitude}, {d.position.location.longitude} · {d.position.freshness}</p><p>{dated(d.position.location.recordedAt)} · {d.position.location.source}</p><Button variant="outline" onClick={()=>setMap(v=>!v)}>{map?'Hide map':'Load map'}</Button>{map&&<Suspense fallback={<Loading/>}><FieldMap location={d.position.location} destinations={noDestinations}/></Suspense>}</>:<p>No location recorded.</p>}</div>
 <div className="py-3"><strong>Weather</strong><WeatherSummary value={d.weather}/></div>
 <div className="py-3"><strong>Last activity</strong><p>{d.activity?d.activity.activityType+' · '+dated(d.activity.recordedAt)+' · '+d.activity.source:'No activity reports.'}</p></div>
 <div className="py-3"><strong>Health</strong>{d.health?<><HealthSummary value={d.health}/><p>{d.healthFreshness}</p></>:<p>No health records.</p>}</div>
 <div className="pt-3"><strong>Risk</strong><RiskSummary value={d.risk}/></div></div>
 <div className="flex flex-wrap gap-2">{(['activity','health','risk'] as const).map(area=><Button key={area} variant={history===area?'default':'outline'} onClick={()=>setHistory(history===area?null:area)}>{area[0]?.toUpperCase()+area.slice(1)} history</Button>)}</div>
 {history==='activity'&&<History<Model<'ActivityView'>> path={'/activity'+scope} empty="No activity reports." row={v=><>{v.activityType} · {dated(v.recordedAt)} · {v.source}</>}/>}
 {history==='health'&&<History<Model<'HealthView'>> path={'/health/records'+scope} empty="No health records." row={v=><HealthSummary value={v}/>}/>}
 {history==='risk'&&<History<Model<'RiskView'>> path={'/risk/history'+scope} empty="No assessments." row={v=><RiskSummary value={v}/>}/>}
 </>}</Panel>;
}
export function CommandPage(){
 const [selected,setSelected]=useState<Explorer|null>(null);
 useEffect(()=>{
  function clear(){setSelected(null);}
  window.addEventListener('explorer-access-changed',clear);
  return ()=>window.removeEventListener('explorer-access-changed',clear);
 },[]);
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Command Center</h1><p className="page-subtitle">Monitor assigned explorers, status, risk, and incidents.</p></div><Button variant="outline" asChild><Link to="/emergencies">View incidents</Link></Button></div>
 <div className="grid items-start gap-4 lg:grid-cols-[minmax(15rem,1fr)_2fr]"><Panel title="Assigned explorers"><History<Explorer> path="/monitoring/explorers" empty="No assigned explorers." row={item=><div className="grid gap-2"><Button variant={selected?.id===item.id?'default':'outline'} onClick={()=>setSelected(item)}>{item.firstName} {item.lastName}</Button><span className="text-sm text-muted-foreground">{item.missingReport?'Activity report missing':item.lastReportAt?'Last report '+dated(item.lastReportAt):'No report yet'}</span></div>}/></Panel>
 {selected?<ExplorerDetail key={selected.id} explorer={selected}/>:<Panel title="Explorer details"><p>Select an assigned explorer.</p></Panel>}</div></div>;
}

type Account=Model<'AdminAccount'>;
export function AdminPage(){
 const session=useSession(s=>s.user);
 const accounts=useField<Model<'AdminAccounts'>>('/admin/users?limit=100');
 const change=useChange();
 const users=accounts.data?.items??[];
 const labels=new Map<string,string>();
 for(const user of users){labels.set(user.id,user.email);if(user.profile)labels.set(user.profile.id,user.email);}
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Administration</h1><p className="page-subtitle">Manage users, assignments, and system audit history.</p></div><Button asChild variant="outline"><Link to="/emergencies">View incidents</Link></Button></div>
 <Failure error={change.error}/>
 <Panel title="Users"><History<Account> path="/admin/users" empty="No users." row={u=><div className="flex flex-wrap items-center justify-between gap-2"><div><strong>{u.firstName} {u.lastName}</strong><p className="break-all text-sm text-muted-foreground">{u.email} · {u.role}</p><Badge variant={u.isActive?'secondary':'destructive'}>{u.isActive?'Active':'Inactive'}</Badge></div>{u.id!==session?.id&&<Button disabled={change.isPending} variant="outline" onClick={()=>change.mutate({method:'patch',path:'/admin/users/'+u.id,body:{isActive:!u.isActive}})}>{u.isActive?'Deactivate':'Activate'}</Button>}</div>}/></Panel>
 <Panel title="Assignments"><Failure error={accounts.error}/><EditForm pending={change.isPending} error={null} label="Assign" save={f=>change.mutate({method:'post',path:'/admin/assignments',body:{operatorId:text(f,'operatorId'),explorerId:text(f,'explorerId')}})}>
 <Field><FieldLabel htmlFor="operatorId">Operator</FieldLabel><select id="operatorId" name="operatorId" required className="h-11 rounded-md border bg-background px-3"><option value="">Select operator</option>{users.filter(u=>u.isActive&&u.role==='COMMAND_CENTER').map(u=><option key={u.id} value={u.id}>{u.email}</option>)}</select></Field>
 <Field><FieldLabel htmlFor="explorerId">Explorer</FieldLabel><select id="explorerId" name="explorerId" required className="h-11 rounded-md border bg-background px-3"><option value="">Select explorer</option>{users.filter(u=>u.isActive&&u.role==='EXPLORER'&&u.profile).map(u=><option key={u.id} value={u.profile!.id}>{u.email}</option>)}</select></Field>
 </EditForm>
 <History<Model<'AdminAssignment'>> path="/admin/assignments" empty="No active assignments." row={a=><div className="flex flex-wrap items-center justify-between gap-2"><span>{labels.get(a.operatorId)??a.operatorId} → {labels.get(a.explorerId)??a.explorerId}</span><Button variant="outline" disabled={change.isPending} onClick={()=>change.mutate({method:'delete',path:'/admin/assignments/'+a.id})}>Revoke assignment</Button></div>}/></Panel>
 <Panel title="Audit history"><History<Model<'AuditRow'>> path="/admin/audit-logs" empty="No audit events." row={v=><>{dated(v.createdAt)} · {v.action} · {v.entityType}{v.userId?' · '+(labels.get(v.userId)??v.userId):''}</>}/></Panel></div>;
}
