import axios from 'axios';
import { useSession, type AuthResult } from './session';
const origin = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? window.location.origin : 'http://localhost:3000');
export const api = axios.create({ baseURL: origin + '/api/v1', withCredentials: true, timeout: 10000, headers: { 'Content-Type': 'application/json' } });
export const authApi = axios.create({ baseURL: origin + '/api/v1/auth', withCredentials: true, timeout: 10000, headers: { 'Content-Type': 'application/json' } });
let refreshPromise: Promise<AuthResult> | null = null;
let generation = 0;
export function clearSession() { generation++; useSession.getState().clear(); }
export function refreshSession() {
  if (!refreshPromise) {
    const current = generation;
    refreshPromise = authApi.post<{ data: AuthResult }>('/refresh', {}).then(r => { if (current !== generation) throw new Error('Session ended.'); useSession.getState().set(r.data.data); return r.data.data; }).catch((e: unknown) => { if (current === generation) useSession.getState().clear(); throw e; }).finally(() => { refreshPromise = null; });
  }
  return refreshPromise;
}
api.interceptors.request.use(request => { const token = useSession.getState().token; if (token) request.headers.Authorization = 'Bearer ' + token; return request; });
api.interceptors.response.use(r => r, async (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 401 && error.config && !error.config.headers['X-Session-Retry']) {
    try { const session = await refreshSession(); error.config.headers['X-Session-Retry'] = '1'; error.config.headers.Authorization = 'Bearer ' + session.accessToken; return await api.request(error.config); } catch { clearSession(); }
  }
  throw error;
});
export const errorMessage = (error: unknown) => axios.isAxiosError<{ error?: { message?: string } }>(error) ? error.response?.data.error?.message || 'Could not reach Explorer Assist. Check your connection and try again.' : 'Something went wrong. Try again.';
export const homeFor = (role?: string) => role === 'ADMIN' ? '/admin' : role === 'COMMAND_CENTER' ? '/command-center' : '/dashboard';
