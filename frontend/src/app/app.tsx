import {BrowserRouter,Routes,Route,Navigate,Outlet} from 'react-router-dom';
import {useSession} from '@/services/session';
import {homeFor} from '@/services/api';
import {AuthPage} from '@/features/auth/auth-page';
import {ProfilePage} from '@/features/profile/profile-page';
import {NotificationsPage} from '@/features/notifications/notifications-page';
import {OverviewPage} from '@/features/overview/overview-page';
import {AppShell} from '@/components/app-shell';
function Protected(){const user=useSession(s=>s.user);return user?<Outlet/>:<Navigate to="/login" replace/>;}
function RolePage({role}:{role:string}){const user=useSession(s=>s.user);return user?.role===role?<OverviewPage/>:<Navigate to={homeFor(user?.role)} replace/>;}
export function App(){
  const user=useSession(s=>s.user);
  return <BrowserRouter><Routes><Route path="/login" element={<AuthPage key="login"/>}/><Route path="/register" element={<AuthPage key="register" registerMode/>}/><Route element={<Protected/>}><Route element={<AppShell/>}><Route path="/dashboard" element={<RolePage role="EXPLORER"/>}/><Route path="/command-center" element={<RolePage role="COMMAND_CENTER"/>}/><Route path="/admin" element={<RolePage role="ADMIN"/>}/><Route path="/profile" element={<ProfilePage/>}/><Route path="/notifications" element={<NotificationsPage/>}/></Route></Route><Route path="*" element={<Navigate to={user?homeFor(user.role):'/login'} replace/>}/></Routes></BrowserRouter>;
}
