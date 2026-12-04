import {Link} from 'react-router-dom';
import {Cloud,Heart,MapPin,ShieldAlert,Siren} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {dated} from './shared';
import {Failure,Loading,Panel,useField,type Model} from './shared';
import {Position} from './position';
import {HealthSummary,RiskSummary,WeatherRefresh,WeatherSummary} from './observations-pages';

import { MissionPanel } from '@/features/mission/mission-panel';

import { DeviceAlerts } from '@/features/mission/device-status';

export function Cockpit(){
 const query=useField<Model<'DashboardView'>>('/dashboard/overview');
 const work=useField<Model<'WorkOverview'>>('/work/overview');
 const data=query.data;
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Overview</h1><p className="page-subtitle">Your expedition at a glance.</p></div>
 <Button variant="emergency" asChild><Link to="/emergencies?send=1"><Siren data-icon="inline-start"/>SOS</Link></Button></div>
 <MissionPanel />
 <DeviceAlerts />
 <Failure error={query.error}/>{query.isPending?<Loading/>:data&&<>
 <Panel title={<span className="flex items-center gap-2"><MapPin size={20}/>Position</span>}><Position value={data.position}/></Panel>
 <div className="grid gap-4 lg:grid-cols-3">
 <Panel title={<span className="flex items-center gap-2"><Cloud size={20}/>Weather</span>}><WeatherSummary value={data.weather} compact/><p className="text-sm text-muted-foreground">Refresh sends your latest coordinates to <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>.</p><WeatherRefresh/></Panel>
 <Panel title={<span className="flex items-center gap-2"><Heart size={20}/>Health</span>}>{data.health?<><HealthSummary value={data.health}/><p>{data.healthFreshness}</p></>:<p>No health records.</p>}<Button asChild><Link to="/field/health">Add a health record</Link></Button></Panel>
 <Panel title={<span className="flex items-center gap-2"><ShieldAlert size={20}/>Risk</span>}><RiskSummary value={data.risk}/><Button asChild variant="outline"><Link to="/field/risk">View assessment</Link></Button></Panel>
 </div><Failure error={work.error}/>{work.isPending?<Loading/>:work.data&&<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
 <Panel title="Next task">{work.data.nextTask?<p>{work.data.nextTask.title} · {work.data.nextTask.occurrence?dated(work.data.nextTask.occurrence.scheduledAt):'Due time unavailable'}</p>:<p>No upcoming task.</p>}<Button asChild variant="outline"><Link to="/tasks">View tasks</Link></Button></Panel>
 <Panel title="Readiness"><p>{work.data.readiness?(work.data.readiness.ready?'Ready by recorded checks':work.data.readiness.blockers.length+' blockers'):'No checklist.'}</p><Button asChild variant="outline"><Link to="/departure">View departure</Link></Button></Panel>
 <Panel title="Supplies">{work.data.supplies.length?work.data.supplies.map(r=><p key={r.id}>{r.type}: {r.currentQuantity} {r.unit}{r.low?' · Low':''}</p>):<p>No supplies recorded.</p>}<Button asChild variant="outline"><Link to="/supplies">View supplies</Link></Button></Panel>
 <Panel title="Virtual robots">{work.data.robots.length?work.data.robots.map(r=><p key={r.id}>{r.name} · {r.status} · {r.source}</p>):<p>No virtual robots.</p>}<Button asChild variant="outline"><Link to="/robots">View virtual robots</Link></Button></Panel>
 </div>}{work.data&&<Panel title="Emergencies"><p>{work.data.activeIncidents} active incidents</p><Button asChild variant="outline"><Link to="/emergencies">View incidents</Link></Button></Panel>}
 </>}</div>;
}
