import { create } from 'zustand';
import type { components } from './api-schema';
export type User = components['schemas']['UserView'];
export type AuthResult = components['schemas']['AuthView'];
type Session = { token: string | null; user: User | null; status: 'loading' | 'ready'; set: (result: AuthResult) => void; clear: () => void };
export const useSession = create<Session>(set => ({ token: null, user: null, status: 'loading', set: result => set({ token: result.accessToken, user: result.user, status: 'ready' }), clear: () => set({ token: null, user: null, status: 'ready' }) }));
