import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';

export type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'ai';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Colour always comes with a word. The label should carry the quantity: "Overdue 7 days", "Viewed 3 times". */
  tone?: Tone;
  /** dense (3×9 padding) inside tables and lists · default (4×10) on its own. */
  size?: 'dense' | 'default';
  /** Small coloured dot before the label (status pickers). */
  dot?: boolean;
  icon?: React.ReactNode;
}

/** Status pill. */
export function Badge({ tone = 'neutral', size = 'default', dot, icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cn('cos-badge', `cos-badge--${tone}`, `cos-badge--${size}`, className)} {...rest}>
      {dot && <span className="cos-badge__dot" aria-hidden="true" />}
      {icon}
      {children}
    </span>
  );
}

export interface StatusDotProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Any colour token name or a CSS colour. Each status has a dot AND a word. */
  color: string;
  size?: number;
}

export function StatusDot({ color, size = 8, style, className, ...rest }: StatusDotProps) {
  const c = color.startsWith('#') || color.startsWith('rgb') || color.startsWith('var(') ? color : `var(--cos-color-${color})`;
  return (
    <span
      aria-hidden="true"
      className={cn('cos-status-dot', className)}
      style={{ width: size, height: size, background: c, ...style }}
      {...rest}
    />
  );
}

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Removable filter chip "Status: Overdue". Pass `name` for the remove button's label. */
  label?: React.ReactNode;
  value: React.ReactNode;
  onRemove?: () => void;
  /** Used in "Remove filter {name}". */
  name?: string;
  /** filter: green (table filters) · tag: grey (tags in multi-selects). */
  variant?: 'filter' | 'tag';
}

export function Chip({ label, value, onRemove, name, variant = 'filter', className, ...rest }: ChipProps) {
  return (
    <span className={cn('cos-chip', `cos-chip--${variant}`, !onRemove && 'cos-chip--static', className)} {...rest}>
      {label && <span className="cos-chip__key">{label}</span>}
      <strong className="cos-chip__value">{value}</strong>
      {onRemove && (
        <button
          type="button"
          className="cos-chip__remove"
          aria-label={variant === 'filter' ? `Remove filter ${name ?? ''}`.trim() : `Remove ${name ?? ''}`.trim()}
          onClick={onRemove}
        >
          <X aria-hidden="true" />
        </button>
      )}
    </span>
  );
}
