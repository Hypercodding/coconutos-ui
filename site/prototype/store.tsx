'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { people, type Who } from './data';

/** What the person has done in this prototype session, so screens react to earlier steps. */
export interface ProtoState {
  designApproved: boolean;
  changesAsked: boolean;
  crDecision: 'open' | 'approved' | 'declined';
  paid: boolean;
  proofSent: boolean;
  quote: 'open' | 'accepted' | 'declined';
  signed: boolean;
  tickets: Array<{ id: string; title: string; meta: string; needsYou?: boolean; resolved?: boolean }>;
  comments: Array<{ id: string; body: string }>;
}

const INITIAL: ProtoState = {
  designApproved: false,
  changesAsked: false,
  crDecision: 'open',
  paid: false,
  proofSent: false,
  quote: 'open',
  signed: false,
  tickets: [
    { id: 'T-0325', title: 'Contact form emails not arriving', meta: 'T-0325 · Open · Hina Raza replied 2 h ago' },
    { id: 'T-0322', title: 'Update clinic timings on Google', meta: 'T-0322 · Resolved · please rate or reopen', needsYou: true, resolved: true },
  ],
  comments: [],
};

interface Ctx {
  route: string;
  go: (route: string) => void;
  s: ProtoState;
  set: (patch: Partial<ProtoState>) => void;
  reset: () => void;
  who: Who;
  user: (typeof people)[Who];
}
const C = createContext<Ctx | null>(null);
export const useProto = () => useContext(C)!;

const KEY = 'coconut-prototype';

export function ProtoProvider({ children }: { children: (route: string) => React.ReactNode }) {
  const [route, setRoute] = useState<string | null>(null);
  const [s, setS] = useState<ProtoState>(INITIAL);
  const [who, setWho] = useState<Who>('sana');

  useEffect(() => {
    const read = () => setRoute(decodeURIComponent(window.location.hash.replace(/^#/, '')) || '/');
    read();
    const as = new URLSearchParams(window.location.search).get('as');
    if (as === 'ali') setWho('ali');
    try {
      const saved = sessionStorage.getItem(KEY);
      if (saved && !new URLSearchParams(window.location.search).has('fresh')) setS({ ...INITIAL, ...JSON.parse(saved) });
    } catch {}
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (route) window.parent?.postMessage({ type: 'coconut-prototype-route', route }, '*');
  }, [route]);

  const set = useCallback((patch: Partial<ProtoState>) => {
    setS((prev) => {
      const next = { ...prev, ...patch };
      try { sessionStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  const reset = useCallback(() => {
    try { sessionStorage.removeItem(KEY); } catch {}
    setS(INITIAL);
  }, []);
  const go = useCallback((r: string) => { window.location.hash = r; }, []);

  if (route === null) return null; // wait for the hash so the first paint is the right screen
  return <C.Provider value={{ route, go, s, set, reset, who, user: people[who] }}>{children(route)}</C.Provider>;
}
