'use client';
import Link from 'next/link';
import { ScaledFrame } from './ScaledFrame';

export type FlowStep = { route: string; title: string; note?: string; role?: string; branches?: Array<{ route: string; title: string; role?: string }> };
export type Flow = { id: string; title: string; entry: string; summary: string; steps: FlowStep[] };

/** kind 'team' opens the team-app prototype (desktop thumbnails, a role per step). */
export function FlowMap({ flow, kind = 'portal' }: { flow: Flow; kind?: 'portal' | 'team' }) {
  const team = kind === 'team';
  const open = (route: string, role?: string) =>
    team ? `/docs/team/prototype?role=${role ?? 'owner'}&start=${encodeURIComponent(route)}` : `/docs/portal/prototype?start=${encodeURIComponent(route)}`;
  const src = (route: string, role?: string) => (team ? `/team-prototype?fresh=1&role=${role ?? 'owner'}#${route}` : `/prototype?fresh=1#${route}`);
  return (
    <section className="flow" id={flow.id}>
      <header className="flow__head">
        <h2>{flow.title}</h2>
        <p className="muted">{flow.summary}</p>
        <span className="flow__entry">Starts from: {flow.entry}</span>
      </header>
      <ol className={team ? 'flow__steps flow__steps--wide' : 'flow__steps'}>
        {flow.steps.map((s, i) => (
          <li key={s.route + i} className="flow__step">
            <Link href={open(s.route, s.role)} className={team ? 'flow__thumb flow__thumb--wide' : 'flow__thumb'} aria-label={`Open ${s.title} in the prototype`}>
              <ScaledFrame src={src(s.route, s.role)} width={team ? 1280 : 390} height={team ? 800 : 760} title={s.title} />
            </Link>
            <div className="flow__label">
              <span className="flow__num">{i + 1}</span>
              <strong>{s.title}</strong>
              {team && s.role && <span className="flow__role">{s.role}</span>}
            </div>
            {s.note && <p className="flow__note">{s.note}</p>}
            {s.branches && (
              <ul className="flow__branches">
                {s.branches.map((b) => (
                  <li key={b.route + (b.role ?? '')}><Link href={open(b.route, b.role ?? s.role)}>↳ {b.title}</Link></li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
