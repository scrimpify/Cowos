import { useSyncExternalStore } from 'react';

/** Prototype-only sign-in state, kept apart from the business data. Not real security. */
export const DEMO_PASSWORD = 'Cowos@2026';
export const DEMO_CODE = '123456';
const KEY = 'cowos-proto-auth-v1';

export interface Auth {
  staffId?: string;
  passwords: Record<string, string>;
  mfa: Record<string, boolean>;
  fails: number;
  lockedUntil?: number;
}

const fresh = (): Auth => ({ passwords: {}, mfa: { s1: true }, fails: 0 });
let state: Auth = (() => { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return fresh(); } })();
const subs = new Set<() => void>();
const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); subs.forEach((f) => f()); };

export function setAuth(fn: (a: Auth) => void) { state = structuredClone(state); fn(state); save(); }
export function useAuth(): Auth { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state); }
export const passwordOf = (a: Auth, id: string) => a.passwords[id] ?? DEMO_PASSWORD;
export const signOut = () => setAuth((a) => { a.staffId = undefined; });
