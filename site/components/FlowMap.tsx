'use client';
import Link from 'next/link';
import { ScaledFrame } from './ScaledFrame';

export type FlowStep = { route: string; title: string; note?: string; branches?: Array<{ route: string; title: string }> };
export type Flow = { id: string; title: string; entry: string; summary: string; steps: FlowStep[] };

export function FlowMap({ flow }: { flow: Flow }) {
  return (
    <section className="flow" id={flow.id}>
      <header className="flow__head">
        <h2>{flow.title}</h2>
        <p className="muted">{flow.summary}</p>
        <span className="flow__entry">Starts from: {flow.entry}</span>
      </header>
      <ol className="flow__steps">
        {flow.steps.map((s, i) => (
          <li key={s.route + i} className="flow__step">
            <Link href={`/docs/portal/prototype?start=${encodeURIComponent(s.route)}`} className="flow__thumb" aria-label={`Open ${s.title} in the prototype`}>
              <ScaledFrame src={`/prototype?fresh=1#${s.route}`} width={390} height={760} title={s.title} />
            </Link>
            <div className="flow__label">
              <span className="flow__num">{i + 1}</span>
              <strong>{s.title}</strong>
            </div>
            {s.note && <p className="flow__note">{s.note}</p>}
            {s.branches && (
              <ul className="flow__branches">
                {s.branches.map((b) => (
                  <li key={b.route}><Link href={`/docs/portal/prototype?start=${encodeURIComponent(b.route)}`}>↳ {b.title}</Link></li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
