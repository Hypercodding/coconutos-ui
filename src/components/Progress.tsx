import * as React from 'react';
import { cn } from '../lib/cn';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** 0–100+. Over 100 fills the bar and turns it red; aria-valuenow keeps the real number. */
  value: number;
  label?: React.ReactNode;
  /** Shown on the right of the label row. Default: "{value}%". */
  valueText?: React.ReactNode;
  /** Grey line under the bar: "46 of 40 hours booked". */
  description?: React.ReactNode;
  /** Value from which the bar turns amber. Design default 75. Pass null to never warn. */
  warnAt?: number | null;
  /** Force a tone. */
  tone?: 'normal' | 'warning' | 'danger';
  'aria-label'?: string;
}

export function Progress({ value, label, valueText, description, warnAt = 75, tone, className, ...rest }: ProgressProps) {
  const t = tone ?? (value > 100 ? 'danger' : warnAt != null && value >= warnAt ? 'warning' : 'normal');
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className={cn('cos-progress', `cos-progress--${t}`, className)} {...rest}>
      {(label || valueText !== null) && (
        <div className="cos-progress__head">
          {label && <span>{label}</span>}
          <strong className="cos-progress__value cos-num cos-mono">{valueText ?? `${Math.round(value)}%`}</strong>
        </div>
      )}
      <div
        className="cos-progress__track"
        role="progressbar"
        aria-label={rest['aria-label'] ?? (typeof label === 'string' ? label : undefined)}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className="cos-progress__fill" style={{ width: `${width}%` }} />
      </div>
      {description && <div className="cos-progress__desc">{description}</div>}
    </div>
  );
}

export interface StackedBarSegment {
  label: string;
  value: number;
  /** CSS colour or token name (e.g. 'accent', 'info', 'bg-muted'). */
  color: string;
}

export interface StackedBarProps extends React.HTMLAttributes<HTMLDivElement> {
  segments: StackedBarSegment[];
  /** Show "18 done · 9 in progress · 16 to do" under the bar. */
  showLegend?: boolean;
}

/** Proportional bar: "18 done, 9 in progress, 16 to do". */
export function StackedBar({ segments, showLegend = true, className, ...rest }: StackedBarProps) {
  const summary = segments.map((s) => `${s.value} ${s.label}`).join(', ');
  const col = (c: string) => (c.startsWith('#') || c.startsWith('var(') || c.startsWith('rgb') ? c : `var(--cos-color-${c})`);
  return (
    <div className={cn('cos-stacked', className)} {...rest}>
      <div className="cos-stacked__bar" role="img" aria-label={summary}>
        {segments
          .filter((s) => s.value > 0)
          .map((s) => (
            <span key={s.label} style={{ flexGrow: s.value, background: col(s.color) }} />
          ))}
      </div>
      {showLegend && <div className="cos-stacked__legend">{segments.map((s) => `${s.value} ${s.label}`).join(' · ')}</div>}
    </div>
  );
}
