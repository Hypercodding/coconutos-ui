'use client';
import { useEffect, useState } from 'react';
import { ExternalLink, Monitor, RotateCcw, Smartphone } from 'lucide-react';
import { Button, SegmentedControl, Select, type Role } from '@coconutos/ui';
import { PEOPLE, ROLES, isRole } from '@/team/people';
import { TEAM_SCREENS } from '@/team/screens';
import { access } from '@/team/store';
import { ScaledFrame } from './ScaledFrame';

const home = (r: Role) => (r === 'viewer' ? '/dashboard' : '/today');

export function TeamPlayer() {
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [role, setRole] = useState<Role>('owner');
  const [route, setRoute] = useState('/today');
  const [nonce, setNonce] = useState(0);
  const [src, setSrc] = useState<string | null>(null);

  // Start where a flow or board link asked (?role=sales&start=/leads), then follow the prototype's own navigation.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const r = q.get('role');
    const theRole: Role = isRole(r) ? r : 'owner';
    const start = q.get('start') ?? home(theRole);
    setRole(theRole);
    setRoute(start);
    setSrc(`/team-prototype?role=${theRole}#${start}`);
    const onMsg = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'coconut-team-route') setRoute(e.data.route);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);

  const load = (r: string, who: Role = role) => { setRoute(r); setSrc(`/team-prototype?role=${who}#${r}`); setNonce((n) => n + 1); };
  const visible = TEAM_SCREENS.filter((s) => access(role, s.route.split('/')[1]));
  const groups = Array.from(new Set(visible.map((s) => s.group)));
  const current = TEAM_SCREENS.find((s) => s.route === route.split('?')[0]);
  const p = PEOPLE[role];

  return (
    <div className="player">
      <div className="player__bar">
        <SegmentedControl
          aria-label="Device"
          value={device}
          onValueChange={(v) => setDevice(v as 'phone' | 'desktop')}
          options={[{ value: 'desktop', label: 'Desktop', icon: <Monitor /> }, { value: 'phone', label: 'Phone', icon: <Smartphone /> }]}
        />
        <div className="player__role">
          <Select
            aria-label="Signed in as"
            value={role}
            onValueChange={(v) => {
              const r = v as Role;
              setRole(r);
              // Keep the same screen if the new role can open it, else go to its home.
              load(access(r, route.split('/')[1] ?? '') ? route : home(r), r);
            }}
            options={ROLES.map((r) => ({ value: r, label: `${PEOPLE[r].label} · ${PEOPLE[r].name}` }))}
          />
        </div>
        <div className="player__jump">
          <Select
            aria-label="Jump to a screen"
            value={current && visible.includes(current) ? current.route : undefined}
            placeholder="Jump to a screen"
            onValueChange={(r) => load(r)}
            options={groups.map((g) => ({ label: g, options: visible.filter((s) => s.group === g).map((s) => ({ value: s.route, label: s.title })) }))}
          />
        </div>
        <Button leadingIcon={<RotateCcw />} onClick={() => { try { sessionStorage.removeItem('coconut-team-prototype'); } catch {} load(home(role)); }}>Start over</Button>
        <a className="cos-btn cos-btn--ghost cos-btn--md" href={src ?? '/team-prototype'} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" /> Full screen</a>
      </div>
      <p className="muted small player__hint">
        Signed in as {p.name}, {p.label}. The menu, data and buttons follow this role; pages outside it show &quot;This page isn&apos;t available&quot;.
        Choices carry over between screens and roles (approve Bilal&apos;s discount as the Owner, then switch to Sales to see it).
      </p>
      <div className={device === 'phone' ? 'player__stage player__stage--phone' : 'player__stage'}>
        {src && (device === 'phone' ? (
          <div className="frame frame--phone" style={{ ['--w' as string]: '390px', ['--h' as string]: '800px' }}>
            <iframe key={nonce} src={src} title="Team app prototype" />
          </div>
        ) : (
          <div className="frame frame--desktop">
            <ScaledFrame key={nonce} src={src} width={1280} height={820} title="Team app prototype, desktop" />
          </div>
        ))}
      </div>
    </div>
  );
}
