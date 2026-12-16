import { useSyncExternalStore } from 'react';

/** Prototype-only sign-in state, kept apart from the business data. Not real security. */
export const DEMO_PASSWORD = 'Cowos@2026';
export const DEMO_CODE = '123456';
export const DEMO_RECOVERY = 'RCVR-2026';
const KEY = 'cowos-proto-auth-v1';

export interface Auth {
  staffId?: string;
  passwords: Record<string, string>;
  mfa: Record<string, boolean>;
  /** accounts that sign in with Google */
  google: Record<string, boolean>;
  fails: number;
  /** repeated failures slow sign-in down; they never lock the account (deck slide 10) */
  waitUntil?: number;
  /** remembered on this device only, so the server never says which method an email uses */
  lastMethod?: 'google' | 'password' | 'code';
  lastId?: string;
  trustedDevice?: boolean;
}

const fresh = (): Auth => ({ passwords: {}, mfa: { s1: true }, google: { s1: true }, fails: 0 });
let state: Auth = (() => { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }; } catch { return fresh(); } })();
const subs = new Set<() => void>();
const save = () => { localStorage.setItem(KEY, JSON.stringify(state)); subs.forEach((f) => f()); };

export function setAuth(fn: (a: Auth) => void) { state = structuredClone(state); fn(state); save(); }
export function useAuth(): Auth { return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => state); }
export const passwordOf = (a: Auth, id: string) => a.passwords[id] ?? DEMO_PASSWORD;
export const signOut = () => setAuth((a) => { a.staffId = undefined; });

/** 3 wrong tries: wait 30 s. 5: 2 min. 8 or more: 5 min. */
export function recordFail() {
  setAuth((a) => {
    a.fails += 1;
    const s = a.fails >= 8 ? 300 : a.fails >= 5 ? 120 : a.fails >= 3 ? 30 : 0;
    if (s) a.waitUntil = Date.now() + s * 1000;
  });
}
export function signInStaff(id: string, method: 'google' | 'password' | 'code', ident?: string, trust?: boolean) {
  setAuth((a) => { a.staffId = id; a.fails = 0; a.waitUntil = undefined; a.lastMethod = method; a.lastId = ident; if (trust) a.trustedDevice = true; });
}
