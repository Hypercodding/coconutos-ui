'use client';
import { useEffect, useRef, useState } from 'react';
import { ExternalLink, Monitor, RotateCcw, Smartphone } from 'lucide-react';
import { Button, SegmentedControl, Select } from '@coconutos/ui';
import { SCREENS } from '@/prototype/data';
import { ScaledFrame } from './ScaledFrame';

const groups = Array.from(new Set(SCREENS.map((s) => s.group)));

export function PrototypePlayer() {
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const [as, setAs] = useState<'sana' | 'ali'>('sana');
  const [route, setRoute] = useState('/');
  const [nonce, setNonce] = useState(0);
  const [src, setSrc] = useState<string | null>(null);
  const holder = useRef<HTMLDivElement>(null);

  // Start where a flow link asked (?start=/pay), then follow the prototype's own navigation.
  useEffect(() => {
    const start = new URLSearchParams(window.location.search).get('start');
    if (start) setRoute(start);
    setSrc(`/prototype?as=${as}#${start ?? '/'}`);
    const onMsg = (e: MessageEvent) => {
      if (e.origin === window.location.origin && e.data?.type === 'coconut-prototype-route') setRoute(e.data.route);
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const load = (r: string, who = as) => { setRoute(r); setSrc(`/prototype?as=${who}#${r}`); setNonce((n) => n + 1); };
  const current = SCREENS.find((s) => s.route === route.split('?')[0]);

  return (
    <div className="player">
      <div className="player__bar">
        <SegmentedControl
          aria-label="Device"
          value={device}
          onValueChange={(v) => setDevice(v as 'phone' | 'desktop')}
          options={[{ value: 'phone', label: 'Phone', icon: <Smartphone /> }, { value: 'desktop', label: 'Desktop', icon: <Monitor /> }]}
        />
        <SegmentedControl
          aria-label="Signed in as"
          value={as}
          onValueChange={(v) => { setAs(v as 'sana' | 'ali'); load(route, v as 'sana' | 'ali'); }}
          options={[{ value: 'sana', label: 'Client Admin' }, { value: 'ali', label: 'Team member' }]}
        />
        <div className="player__jump">
          <Select
            aria-label="Jump to a screen"
            value={current?.route}
            placeholder="Jump to a screen"
            onValueChange={(r) => load(r)}
            options={groups.map((g) => ({ label: g, options: SCREENS.filter((s) => s.group === g).map((s) => ({ value: s.route, label: s.title })) }))}
          />
        </div>
        <Button leadingIcon={<RotateCcw />} onClick={() => { try { sessionStorage.removeItem('coconut-prototype'); } catch {} load('/'); }}>Start over</Button>
        <a className="cos-btn cos-btn--ghost cos-btn--md" href={src ?? '/prototype'} target="_blank" rel="noreferrer"><ExternalLink aria-hidden="true" /> Full screen</a>
      </div>
      <p className="muted small player__hint">
        {as === 'sana' ? 'Signed in as Dr. Sana Mir, Client Admin: can approve and pay.' : 'Signed in as Ali Raza, a team member: can read and comment, sees "Ask Dr. Sana" instead of Approve and Pay.'}{' '}
        Choices carry over between screens (approve the design and it leaves Home). Codes: type any 6 digits.
      </p>
      <div ref={holder} className={device === 'phone' ? 'player__stage player__stage--phone' : 'player__stage'}>
        {src && (device === 'phone' ? (
          <div className="frame frame--phone" style={{ ['--w' as string]: '390px', ['--h' as string]: '800px' }}>
            <iframe key={nonce} src={src} title="Client portal prototype" />
          </div>
        ) : (
          <div className="frame frame--desktop">
            <ScaledFrame key={nonce} src={src} width={1280} height={820} title="Client portal prototype, desktop" />
          </div>
        ))}
      </div>
    </div>
  );
}
