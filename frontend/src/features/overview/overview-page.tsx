import { Link } from 'react-router-dom';
import { Layers, MapPin, Cloud, Heart, ShieldAlert, Info, UserRound } from 'lucide-react';
import {Button} from '@/components/ui/button';
import {Badge} from '@/components/ui/badge';
import {Alert,AlertDescription} from '@/components/ui/alert';
import {Empty,EmptyHeader,EmptyMedia,EmptyTitle,EmptyDescription} from '@/components/ui/empty';
import {useSession} from '@/services/session';
export function OverviewPage(){
  const role=useSession(s=>s.user?.role);
  if(role!=='EXPLORER')return <><h1>{role==='ADMIN'?'Administration':'Command Center'}</h1><p className="page-subtitle">Your account and session are ready.</p><Empty><EmptyHeader><EmptyMedia><Layers/></EmptyMedia><EmptyTitle>{role==='ADMIN'?'Administration API available':'Monitoring is not available in this phase'}</EmptyTitle><EmptyDescription>{role==='ADMIN'?'User and assignment management is available through the authenticated API. Management screens are planned for phase 8.':'Assigned explorer monitoring and emergency workflows are planned for later phases.'}</EmptyDescription></EmptyHeader></Empty><Button asChild variant="outline"><Link to="/profile">Your profile</Link></Button></>;
  return <><div className="page-title-row"><div><h1>Overview</h1><p className="page-subtitle">Your expedition at a glance.</p></div><Alert variant="destructive" className="sos-unavailable"><ShieldAlert/><AlertDescription>SOS is not available in this phase</AlertDescription></Alert></div><section className="profile-prompt"><UserRound aria-hidden="true"/><div><h2>Complete your profile</h2><p>Add your details to start ready.</p></div><Button asChild variant="outline"><Link to="/profile">Complete</Link></Button></section><section className="observations"><Empty><EmptyHeader><EmptyMedia><Layers/></EmptyMedia><EmptyTitle>All observations unavailable</EmptyTitle><EmptyDescription>Observations are not available in this phase of Explorer Assist.</EmptyDescription></EmptyHeader></Empty><ul>{[[MapPin,'Position'],[Cloud,'Weather'],[Heart,'Health'],[ShieldAlert,'Risk']].map(([Icon,label])=><li key={String(label)}>{typeof Icon!=='string'&&<Icon aria-hidden="true"/>}<span>{String(label)}</span><Badge variant="secondary">Not available</Badge></li>)}</ul></section><Alert><Info/><AlertDescription>Software decision support. Not an emergency service.</AlertDescription></Alert></>;
}
