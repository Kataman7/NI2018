import {lazy,Suspense} from 'react';
import {Skeleton} from '@/components/ui/skeleton';
import {BrowserRouter,Routes,Route,Navigate,Outlet} from 'react-router-dom';
import {useSession} from '@/services/session';
import {homeFor} from '@/services/api';
import {AuthPage} from '@/features/auth/auth-page';
import {ProfilePage} from '@/features/profile/profile-page';
import {NotificationsPage} from '@/features/notifications/notifications-page';
import {Cockpit} from '@/features/field/cockpit';
import {LocationPage} from '@/features/field/location-page';
import {HealthPage,WeatherPage,RiskPage} from '@/features/field/observations-pages';
import {EmergencyPage} from '@/features/emergency/emergency-page';
import {AppShell} from '@/components/app-shell';
const TasksPage=lazy(()=>import('@/features/work/tasks-page').then(m=>({default:m.TasksPage})));
const DeparturePage=lazy(()=>import('@/features/work/departure-page').then(m=>({default:m.DeparturePage})));
const SuppliesPage=lazy(()=>import('@/features/work/supplies-page').then(m=>({default:m.SuppliesPage})));
const RobotsPage=lazy(()=>import('@/features/work/supplies-page').then(m=>({default:m.RobotsPage})));
const CommandPage=lazy(()=>import('@/features/work/staff-pages').then(m=>({default:m.CommandPage})));
const AdminPage=lazy(()=>import('@/features/work/staff-pages').then(m=>({default:m.AdminPage})));
const EquipmentPage=lazy(()=>import('@/features/mission/equipment-page'));
function Protected(){const user=useSession(s=>s.user);return user?<Outlet/>:<Navigate to="/login" replace/>;}
function RolePage({role,children}:{role:string;children:React.ReactNode}){const user=useSession(s=>s.user);return user?.role===role?children:<Navigate to={homeFor(user?.role)} replace/>;}
export function App(){
  const user=useSession(s=>s.user);
  return <BrowserRouter><Suspense fallback={<Skeleton className="m-6 h-24" aria-label="Loading page"/>}><Routes><Route path="/login" element={<AuthPage key="login"/>}/><Route path="/register" element={<AuthPage key="register" registerMode/>}/><Route element={<Protected/>}><Route element={<AppShell/>}><Route path="/dashboard" element={<RolePage role="EXPLORER"><Cockpit/></RolePage>}/><Route path="/command-center" element={<RolePage role="COMMAND_CENTER"><CommandPage/></RolePage>}/><Route path="/admin" element={<RolePage role="ADMIN"><AdminPage/></RolePage>}/><Route path="/field/location" element={<RolePage role="EXPLORER"><LocationPage/></RolePage>}/><Route path="/field/weather" element={<RolePage role="EXPLORER"><WeatherPage/></RolePage>}/><Route path="/field/health" element={<RolePage role="EXPLORER"><HealthPage/></RolePage>}/><Route path="/field/risk" element={<RolePage role="EXPLORER"><RiskPage/></RolePage>}/><Route path="/tasks" element={<RolePage role="EXPLORER"><TasksPage/></RolePage>}/><Route path="/departure" element={<RolePage role="EXPLORER"><DeparturePage/></RolePage>}/><Route path="/supplies" element={<RolePage role="EXPLORER"><SuppliesPage/></RolePage>}/><Route path="/robots" element={<RolePage role="EXPLORER"><RobotsPage/></RolePage>}/><Route path="/equipment" element={<EquipmentPage/>}/><Route path="/emergencies" element={<EmergencyPage/>}/><Route path="/profile" element={<ProfilePage/>}/><Route path="/notifications" element={<NotificationsPage/>}/></Route></Route><Route path="*" element={<Navigate to={user?homeFor(user.role):'/login'} replace/>}/></Routes></Suspense></BrowserRouter>;
}
