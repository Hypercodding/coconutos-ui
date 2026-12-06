import * as React from 'react';
import { Plus } from 'lucide-react';
import { cn } from '../lib/cn';
import { initials } from '../lib/format';

export type AvatarSize = 24 | 28 | 32 | 40 | 48;
export type AvatarTone = 'green' | 'amber' | 'blue' | 'neutral' | 'ink';

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: AvatarSize;
  /** person: circle · company: rounded square (clients are squares, people are circles). */
  kind?: 'person' | 'company';
  tone?: AvatarTone;
  /** Green online dot. */
  online?: boolean;
  /** Initials only in v1. A src is accepted for later but not required. */
  src?: string;
}

const fontFor: Record<AvatarSize, number> = { 24: 10, 28: 11, 32: 12, 40: 14, 48: 16 };

/** Initials avatar. `aria-label` is the full name. */
export function Avatar({ name, size = 32, kind = 'person', tone, online, src, className, style, ...rest }: AvatarProps) {
  const t = tone ?? (kind === 'company' ? 'neutral' : 'green');
  return (
    <span
      role="img"
      aria-label={name}
      className={cn('cos-avatar', `cos-avatar--${kind}`, `cos-avatar--${t}`, className)}
      style={{ width: size, height: size, fontSize: fontFor[size], ...style }}
      {...rest}
    >
      {src ? <img src={src} alt="" className="cos-avatar__img" /> : <span aria-hidden="true">{initials(name)}</span>}
      {online && <span className="cos-avatar__online" aria-hidden="true" />}
    </span>
  );
}

export interface AvatarStackProps extends React.HTMLAttributes<HTMLSpanElement> {
  names: string[];
  /** Shows this many, then "+n" (design: 3). */
  max?: number;
  size?: AvatarSize;
  /** Prefix for the accessible label: "Team: Sara Javed, Hamza Ali and 2 more". */
  label?: string;
}

const rotation: AvatarTone[] = ['green', 'amber', 'blue'];

export function AvatarStack({ names, max = 3, size = 32, label = 'Team', className, ...rest }: AvatarStackProps) {
  const shown = names.slice(0, max);
  const extra = names.length - shown.length;
  const a11y = `${label}: ${shown.join(', ')}${extra > 0 ? ` and ${extra} more` : ''}`;
  return (
    <span role="img" aria-label={a11y} title={names.join(', ')} className={cn('cos-avatar-stack', className)} {...rest}>
      {shown.map((n, i) => (
        <Avatar key={n + i} name={n} size={size} tone={rotation[i % rotation.length]} aria-hidden="true" role={undefined} aria-label={undefined} />
      ))}
      {extra > 0 && (
        <span className="cos-avatar cos-avatar--person cos-avatar--neutral" style={{ width: size, height: size, fontSize: fontFor[size] }} aria-hidden="true">
          +{extra}
        </span>
      )}
    </span>
  );
}

/** Dashed "+" circle for unassigned work. */
export function UnassignedAvatar({ size = 32, className, ...rest }: { size?: AvatarSize } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span role="img" aria-label="Unassigned" className={cn('cos-avatar cos-avatar--unassigned', className)} style={{ width: size, height: size }} {...rest}>
      <Plus aria-hidden="true" />
    </span>
  );
}
