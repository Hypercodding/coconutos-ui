'use client';
import { useState } from 'react';
import { SegmentedControl, Select, type Role } from '@coconutos/ui';
import { PEOPLE, ROLES } from '@/team/people';
import { TEAM_SCREENS } from '@/team/screens';
import { access } from '@/team/store';
import { ScaledFrame } from './ScaledFrame';

/** Every team-app screen, live from the prototype. "Each screen's roles" shows the role variants the design draws. */
export function TeamBoard() {
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop');
  const [pick, setPick] = useState<'main' | 'all' | Role>('main');
  const items = TEAM_SCREENS.flatMap((s) => {
    const roles = pick === 'main' ? s.roles.slice(0, 1) : pick === 'all' ? s.roles : access(pick, s.route.split('/')[1]) ? [pick] : [];
    return roles.map((role) => ({ ...s, role }));
  });
  const groups = Array.from(new Set(items.map((s) => s.group)));
  const w = device === 'phone' ? 390 : 1280;
  const h = device === 'phone' ? 844 : 800;
  return (
    <div className="board">
      <div className="board__bar">
        <SegmentedControl aria-label="Device" value={device} onValueChange={(v) => setDevice(v as 'phone' | 'desktop')} options={[{ value: 'desktop', label: 'Desktop 1280' }, { value: 'phone', label: 'Phone 390' }]} />
        <div className="player__role">
          <Select
            aria-label="Show screens as"
            value={pick}
            onValueChange={(v) => setPick(v as typeof pick)}
            options={[
              { value: 'main', label: 'Each screen, main role' },
              { value: 'all', label: 'Each screen, every role variant' },
              ...ROLES.map((r) => ({ value: r, label: `Only what ${PEOPLE[r].label} sees` })),
            ]}
          />
        </div>
        <span className="muted small">{items.length} screens · live, built from the package · click one to open it in the prototype</span>
      </div>
      {groups.map((g) => (
        <section key={g}>
          <h2>{g}</h2>
          <div className={device === 'phone' ? 'board__grid' : 'board__grid board__grid--desktop'}>
            {items.filter((s) => s.group === g).map((s) => (
              <figure key={s.route + s.role} className="board__item">
                <div className={device === 'phone' ? 'board__phone' : 'board__desktop'}>
                  <ScaledFrame src={`/team-prototype?fresh=1&role=${s.role}#${s.route}`} width={w} height={h} title={`${s.title}, ${PEOPLE[s.role].label}`} />
                  <a className="board__open" href={`/docs/team/prototype?role=${s.role}&start=${encodeURIComponent(s.route)}`} aria-label={`Open ${s.title} as ${PEOPLE[s.role].label} in the prototype`} />
                </div>
                <figcaption>
                  <strong>{s.title}</strong>
                  <span className="board__meta"><span className="flow__role">{PEOPLE[s.role].label}</span><code>{s.route}</code>{s.clickable === false && <span className="board__view">view only in this pass</span>}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
