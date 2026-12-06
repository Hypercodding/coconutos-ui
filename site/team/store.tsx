'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { ROLE_ACCESS, type Role } from '@coconutos/ui';
import { PEOPLE, isRole } from './people';

/**
 * Prototype state shared by every team screen. Screens keep their own flags in `kv`
 * (e.g. put('discount', 'approved')) so a choice on one screen shows on the others.
 */
interface Ctx {
  route: string;
  /** The route split into parts: '/deals/margalla' → ['deals', 'margalla'] */
  parts: string[];
  go: (route: string) => void;
  role: Role;
  person: (typeof PEOPLE)[Role];
  /** Access to a menu key for this role: false, true, or a scope note like 'own' or 'view'. */
  can: (key: string) => false | true | string;
  /** True when this role only reads this menu key. */
  viewOnly: (key: string) => boolean;
  get: <T>(key: string, fallback: T) => T;
  put: (key: string, value: unknown) => void;
  reset: () => void;
}
const C = createContext<Ctx | null>(null);
export const useTeam = () => useContext(C)!;

const KEY = 'coconut-team-prototype';

export function access(role: Role, key: string): false | true | string {
  if (role === 'owner' || role === 'admin') return true;
  const a = (ROLE_ACCESS as Record<string, Record<string, string | true>>)[role]?.[key];
  return a === undefined ? false : a;
}

export function TeamProvider({ children }: { children: (route: string, role: Role) => React.ReactNode }) {
  const [route, setRoute] = useState<string | null>(null);
  const [role, setRole] = useState<Role>('owner');
  const [kv, setKv] = useState<Record<string, unknown>>({});

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const r = q.get('role');
    const theRole: Role = isRole(r) ? r : 'owner';
    setRole(theRole);
    const read = () => setRoute(decodeURIComponent(window.location.hash.replace(/^#/, '')) || (theRole === 'viewer' ? '/dashboard' : '/today'));
    read();
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved && !q.has('fresh')) setKv(JSON.parse(saved));
    } catch {}
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (route) window.parent?.postMessage({ type: 'coconut-team-route', route }, '*');
  }, [route]);

  const put = useCallback((key: string, value: unknown) => {
    setKv((prev) => {
      const next = { ...prev, [key]: value };
      try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  const get = useCallback(<T,>(key: string, fallback: T): T => (key in kv ? (kv[key] as T) : fallback), [kv]);
  const reset = useCallback(() => {
    try { sessionStorage.removeItem(KEY); } catch {}
    setKv({});
  }, []);
  const go = useCallback((r: string) => { window.location.hash = r; }, []);

  if (route === null) return null;
  const parts = route.split('?')[0].replace(/^\//, '').split('/').filter(Boolean);
  const value: Ctx = {
    route, parts, go, role, person: PEOPLE[role],
    can: (k) => access(role, k),
    viewOnly: (k) => role === 'viewer' || access(role, k) === 'view',
    get, put, reset,
  };
  return <C.Provider value={value}>{children(route, role)}</C.Provider>;
}
