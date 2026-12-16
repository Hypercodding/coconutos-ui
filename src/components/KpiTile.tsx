import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../lib/cn';

export type KpiTone = 'default' | 'good' | 'warn' | 'danger' | 'info' | 'muted';

export interface KpiTileProps {
  label: string;
  /** Already formatted: "PKR 4.82M", "18", "92%". */
  value: React.ReactNode;
  /** "12%" — shown in a green or red chip with ▲/▼. */
  delta?: string;
  /** Direction of the delta arrow. */
  up?: boolean;
  /** Whether the change is good (green) or bad (red). Default true. */
  good?: boolean;
  /** "vs November". Used in the chip's title and the accessible name. */
  deltaVs?: string;
  /** Grey line under the value: "vs November · PKR 3.53M". */
  note?: React.ReactNode;
  /** Note in the tone colour, semibold. */
  noteTone?: boolean;
  /** Small amber pill in the corner: "3 overdue". */
  pill?: string;
  /** Colours the value and the status dot. */
  tone?: KpiTone;
  /** Status dot before the label (compact tiles). */
  dot?: boolean;
  /** Trend line (full tiles only). */
  spark?: number[];
  sparkFrom?: string;
  sparkTo?: string;
  /** 0–100 bar under the value. */
  progress?: number;
  progressText?: React.ReactNode;
  progressRight?: React.ReactNode;
  /** Stacked bar segments (compact tiles). */
  segments?: Array<{ value: number; tone?: KpiTone; color?: string; label?: string; dim?: boolean }>;
  /** full: dashboard (172 px) · compact: list pages (104 px). */
  variant?: 'full' | 'compact';
  /** Smaller value (20 px) in compact tiles. */
  size?: 'md' | 'sm';
  /** Makes the tile a link. */
  href?: string;
  /** Makes the tile a toggle button that filters the list below (aria-pressed). */
  filter?: boolean;
  selected?: boolean;
  onClick?: () => void;
  /** Override the computed accessible name. */
  'aria-label'?: string;
  className?: string;
  /** Use your router's link (Next.js <Link>) instead of <a>. */
  linkAs?: React.ElementType;
}

const toneColor: Record<KpiTone, string> = {
  default: 'var(--cos-color-text)',
  good: 'var(--cos-color-success)',
  warn: 'var(--cos-color-warning)',
  danger: 'var(--cos-color-danger)',
  info: 'var(--cos-color-info)',
  muted: 'var(--cos-color-text-muted)',
};

/** Number tile for dashboards and the top of list pages. */
export function KpiTile(props: KpiTileProps) {
  const {
    label, value, delta, up = true, good = true, deltaVs, note, noteTone, pill, tone = 'default', dot,
    spark, sparkFrom, sparkTo, progress, progressText, progressRight, segments,
    variant = 'full', size = 'md', href, filter, selected, onClick, className, linkAs,
  } = props;
  const compact = variant === 'compact';
  const name =
    props['aria-label'] ??
    `${label}: ${typeof value === 'string' ? value : ''}${delta ? `, ${up ? 'up' : 'down'} ${delta}${deltaVs ? ` vs ${deltaVs}` : ''}` : ''}${typeof note === 'string' ? `. ${note}` : ''}`;
  const valueColor = tone === 'default' || (tone === 'good' && !noteTone) ? undefined : toneColor[tone];

  const body = (
    <>
      <span className="cos-kpi__head">
        <span className="cos-kpi__label">
          {dot && <span className="cos-kpi__dot" style={{ background: toneColor[tone] }} aria-hidden="true" />}
          {label}
        </span>
        <span className="cos-kpi__right">
          {pill && <span className="cos-kpi__pill">{pill}</span>}
          {compact && delta && <DeltaChip delta={delta} up={up} good={good} vs={deltaVs} compact />}
        </span>
      </span>
      <span className="cos-kpi__value-row">
        <span className="cos-kpi__value cos-num" style={{ color: valueColor }}>
          {value}
        </span>
        {!compact && delta && <DeltaChip delta={delta} up={up} good={good} vs={deltaVs} />}
      </span>
      {note && (
        <span className={cn('cos-kpi__note', noteTone && 'cos-kpi__note--tone')} style={noteTone ? { color: toneColor[tone] } : undefined}>
          {note}
        </span>
      )}
      {!compact && <span className="cos-kpi__spacer" />}
      {progress != null && (
        <span className="cos-kpi__progress">
          <span className="cos-kpi__track" role="img" aria-label={`${Math.round(progress)}%`}>
            <span style={{ width: `${Math.max(0, Math.min(100, progress))}%`, background: tone === 'default' ? undefined : toneColor[tone] }} />
          </span>
          {(progressText || progressRight) && (
            <span className="cos-kpi__progress-caption">
              <span>{progressText}</span>
              <strong>{progressRight}</strong>
            </span>
          )}
        </span>
      )}
      {segments && (
        <span className="cos-kpi__segments" role="img" aria-label={segments.map((s) => `${s.value} ${s.label ?? ''}`.trim()).join(', ')}>
          {segments.map((s, i) => (
            <span key={i} style={{ flexGrow: s.value, background: s.dim ? 'var(--cos-palette-grey200)' : s.color ?? toneColor[s.tone ?? 'good'] }} />
          ))}
        </span>
      )}
      {!compact && spark && spark.length > 1 && <Sparkline data={spark} good={good} label={label} from={sparkFrom} to={sparkTo} />}
      {filter && selected && (
        <span className="cos-kpi__check" aria-hidden="true">
          <Check />
        </span>
      )}
    </>
  );

  const cls = cn('cos-kpi', compact ? 'cos-kpi--compact' : 'cos-kpi--full', size === 'sm' && 'cos-kpi--sm', pill && 'cos-kpi--pill', selected && 'cos-kpi--selected', className);
  if (filter) {
    return (
      <button type="button" className={cls} aria-pressed={!!selected} aria-label={name} onClick={onClick}>
        {body}
      </button>
    );
  }
  if (href) {
    const A = linkAs ?? 'a';
    return (
      <A href={href} className={cls} aria-label={name} onClick={onClick}>
        {body}
      </A>
    );
  }
  return (
    <div className={cls} role="group" aria-label={name}>
      {body}
    </div>
  );
}

function DeltaChip({ delta, up, good, vs, compact }: { delta: string; up: boolean; good: boolean; vs?: string; compact?: boolean }) {
  return (
    <span className={cn('cos-kpi__delta', good ? 'cos-kpi__delta--good' : 'cos-kpi__delta--bad', compact && 'cos-kpi__delta--compact', 'cos-num')} title={vs ? `Change vs ${vs}` : undefined}>
      <span aria-hidden="true">{up ? '▲' : '▼'}</span>
      {delta}
    </span>
  );
}

/** Tiny trend line, 36 px tall, full width. */
export function Sparkline({ data, good = true, label, from, to }: { data: number[]; good?: boolean; label: string; from?: string; to?: string }) {
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * 200, 32 - ((v - min) / span) * 26] as const);
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const area = `${line} L200,36 L0,36 Z`;
  return (
    <span className="cos-spark">
      <svg viewBox="0 0 200 36" preserveAspectRatio="none" width="100%" height="36" role="img" aria-label={`${label} trend${from && to ? ` from ${from} to ${to}` : ''}`}>
        <path d={area} className={good ? 'cos-spark__area--good' : 'cos-spark__area--bad'} />
        <path d={line} className={good ? 'cos-spark__line--good' : 'cos-spark__line--bad'} fill="none" vectorEffect="non-scaling-stroke" />
      </svg>
      {(from || to) && (
        <span className="cos-spark__axis" aria-hidden="true">
          <span>{from}</span>
          <span>{to}</span>
        </span>
      )}
    </span>
  );
}
