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
function Protected(){const user=useSession(s=>s.user);return user?<Outlet/>:<Navigate to="/login" replace/>;}
function RolePage({role,children}:{role:string;children:React.ReactNode}){const user=useSession(s=>s.user);return user?.role===role?children:<Navigate to={homeFor(user?.role)} replace/>;}
export function App(){
  const user=useSession(s=>s.user);
  return <BrowserRouter><Routes><Route path="/login" element={<AuthPage key="login"/>}/><Route path="/register" element={<AuthPage key="register" registerMode/>}/><Route element={<Protected/>}><Route element={<AppShell/>}><Route path="/dashboard" element={<RolePage role="EXPLORER"><Cockpit/></RolePage>}/><Route path="/command-center" element={<RolePage role="COMMAND_CENTER"><EmergencyPage/></RolePage>}/><Route path="/admin" element={<RolePage role="ADMIN"><EmergencyPage/></RolePage>}/><Route path="/field/location" element={<RolePage role="EXPLORER"><LocationPage/></RolePage>}/><Route path="/field/weather" element={<RolePage role="EXPLORER"><WeatherPage/></RolePage>}/><Route path="/field/health" element={<RolePage role="EXPLORER"><HealthPage/></RolePage>}/><Route path="/field/risk" element={<RolePage role="EXPLORER"><RiskPage/></RolePage>}/><Route path="/emergencies" element={<EmergencyPage/>}/><Route path="/profile" element={<ProfilePage/>}/><Route path="/notifications" element={<NotificationsPage/>}/></Route></Route><Route path="*" element={<Navigate to={user?homeFor(user.role):'/login'} replace/>}/></Routes></BrowserRouter>;
}
