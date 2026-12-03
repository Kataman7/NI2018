import {Link} from 'react-router-dom';
import {Cloud,Heart,MapPin,ShieldAlert,Siren} from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Alert,AlertDescription} from '@/components/ui/alert';
import {Failure,Loading,Panel,useField,type Model} from './shared';
import {Position} from './position';
import {HealthSummary,RiskSummary,WeatherRefresh,WeatherSummary} from './observations-pages';

export function Cockpit(){
 const query=useField<Model<'DashboardView'>>('/dashboard/overview');
 const data=query.data;
 return <div className="grid gap-5"><div className="page-title-row"><div><h1>Overview</h1><p className="page-subtitle">Your expedition at a glance.</p></div>
 <Button variant="emergency" asChild><Link to="/emergencies?send=1"><Siren data-icon="inline-start"/>SOS</Link></Button></div>
 <Failure error={query.error}/>{query.isPending?<Loading/>:data&&<>
 <Panel title={<span className="flex items-center gap-2"><MapPin size={20}/>Position</span>}><Position value={data.position}/></Panel>
 <div className="grid gap-4 lg:grid-cols-3">
 <Panel title={<span className="flex items-center gap-2"><Cloud size={20}/>Weather</span>}><WeatherSummary value={data.weather} compact/><p className="text-sm text-muted-foreground">Refresh sends your latest coordinates to <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>.</p><WeatherRefresh/></Panel>
 <Panel title={<span className="flex items-center gap-2"><Heart size={20}/>Health</span>}>{data.health?<><HealthSummary value={data.health}/><p>{data.healthFreshness}</p></>:<p>No health records.</p>}<Button asChild><Link to="/field/health">Add a health record</Link></Button></Panel>
 <Panel title={<span className="flex items-center gap-2"><ShieldAlert size={20}/>Risk</span>}><RiskSummary value={data.risk}/><Button asChild variant="outline"><Link to="/field/risk">View assessment</Link></Button></Panel>
 </div><Alert><AlertDescription>Tasks, readiness and resources are not available in this phase.</AlertDescription></Alert>
 </>}</div>;
}
