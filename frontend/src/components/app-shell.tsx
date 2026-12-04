import {useState} from 'react';
import {NavLink,Outlet} from 'react-router-dom';
import {Bell,LayoutDashboard,UserRound,LogOut,Menu,Wifi,WifiOff,MapPin,Cloud,Heart,ShieldAlert,Siren,ListTodo,ClipboardCheck,Package, Bot} from 'lucide-react';
import {useQueryClient} from '@tanstack/react-query';
import {Brand} from './brand';
import {Button} from './ui/button';
import {Alert,AlertDescription} from './ui/alert';
import {Sheet,SheetContent,SheetHeader,SheetTitle,SheetTrigger,SheetDescription} from './ui/sheet';
import {Separator} from './ui/separator';
import {useSession} from '@/services/session';
import {authApi,clearSession,errorMessage,homeFor} from '@/services/api';
import {useConnection} from '@/app/session-bridge';
export function AppShell(){
  const connected=useConnection(),user=useSession(s=>s.user)!,query=useQueryClient();
  const [open,setOpen]=useState(false),[failure,setFailure]=useState(''),[pending,setPending]=useState(false);
  async function logout(){setPending(true);setFailure('');try{await authApi.post('/logout',{});clearSession();query.clear();}catch(e){setFailure(errorMessage(e));}finally{setPending(false);}}
  const nav=<><nav aria-label="Main navigation">{[[LayoutDashboard,user.role==='EXPLORER'?'Overview':user.role==='ADMIN'?'Administration':'Command Center',homeFor(user.role)],...(user.role==='EXPLORER'?[[MapPin,'Location','/field/location'],[Cloud,'Weather & hazards','/field/weather'],[Heart,'Health & activity','/field/health'],[ShieldAlert,'Risk','/field/risk'],[ListTodo,'Tasks','/tasks'],[ClipboardCheck,'Departure','/departure'],[Package,'Supplies','/supplies'],[Bot,'Virtual robots','/robots']]:[]),[Package,'Equipment','/equipment'],[Siren,'Emergencies','/emergencies'],[UserRound,'Profile','/profile'],[Bell,'Notifications','/notifications']].map(([Icon,label,path])=><NavLink key={String(path)} to={String(path)} onClick={()=>setOpen(false)}>{typeof Icon!=='string'&&<Icon aria-hidden="true"/>}{String(label)}</NavLink>)}</nav><div className="sidebar-footer"><Separator/><p className="account-name">{user.firstName} {user.lastName}</p><Button variant="ghost" disabled={pending} onClick={()=>void logout()}><LogOut data-icon="inline-start"/>{pending?'Signing out…':'Sign out'}</Button></div></>;
  return <div className="app-layout"><a href="#main-content" className="skip-link">Skip to content</a><aside className="desktop-sidebar"><Brand/>{nav}</aside><div className="app-content"><header className="app-header"><div className="mobile-navigation"><Sheet open={open} onOpenChange={setOpen}><SheetTrigger asChild><Button variant="ghost" size="icon-lg" aria-label="Open navigation"><Menu data-icon="inline-start"/></Button></SheetTrigger><SheetContent side="left"><SheetHeader><SheetTitle>Explorer Assist</SheetTitle><SheetDescription>Account navigation</SheetDescription></SheetHeader>{nav}</SheetContent></Sheet><Brand/></div><span className="connection-state" role="status">{connected?<Wifi aria-hidden="true"/>:<WifiOff aria-hidden="true"/>}{connected?'Connected':'Connection unavailable'}</span></header><main id="main-content" className="workspace-main">{failure&&<Alert variant="destructive"><AlertDescription>{failure}</AlertDescription></Alert>}<Outlet/></main></div></div>;
}
