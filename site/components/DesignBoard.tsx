'use client';
import { useState } from 'react';
import { SegmentedControl } from '@coconutos/ui';
import { SCREENS } from '@/prototype/data';
import { ScaledFrame } from './ScaledFrame';

const EXTRA = [
  { route: '/review', title: 'Review: no approve right', group: 'Review a design', as: 'ali' },
  { route: '/invoices', title: 'Invoices: no pay right', group: 'Portal', as: 'ali', desktop: true },
];

export function DesignBoard() {
  const [device, setDevice] = useState<'phone' | 'desktop'>('phone');
  const all = [...SCREENS.map((s) => ({ ...s, as: 'sana' })), ...EXTRA];
  const shown = device === 'phone' ? all : all.filter((s) => s.desktop || !s.group.startsWith('Portal') );
  const groups = Array.from(new Set(shown.map((s) => s.group)));
  const w = device === 'phone' ? 390 : 1280;
  const h = device === 'phone' ? 844 : 800;
  return (
    <div className="board">
      <div className="board__bar">
        <SegmentedControl aria-label="Device" value={device} onValueChange={(v) => setDevice(v as 'phone' | 'desktop')} options={[{ value: 'phone', label: 'Phone 390' }, { value: 'desktop', label: 'Desktop 1280' }]} />
        <span className="muted small">{shown.length} screens · live, built from the package · click one to open it in the prototype</span>
      </div>
      {groups.map((g) => (
        <section key={g}>
          <h2>{g}</h2>
          <div className={device === 'phone' ? 'board__grid' : 'board__grid board__grid--desktop'}>
            {shown.filter((s) => s.group === g).map((s) => (
              <figure key={s.title} className="board__item">
                <div className={device === 'phone' ? 'board__phone' : 'board__desktop'}>
                  <ScaledFrame src={`/prototype?fresh=1&as=${s.as}#${s.route}`} width={w} height={h} title={`${s.title} design`} />
                  <a className="board__open" href={`/docs/portal/prototype?start=${encodeURIComponent(s.route)}`} aria-label={`Open ${s.title} in the prototype`} />
                </div>
                <figcaption><strong>{s.title}</strong><code>{s.route}</code></figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
