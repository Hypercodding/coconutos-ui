import * as React from 'react';
import { cn } from '../lib/cn';

export type IconBadgeTone = 'success' | 'warning' | 'info' | 'danger' | 'neutral';

/** 48 px round icon badge used on empty, expired and done pages. */
export function IconBadge({ tone = 'neutral', size = 48, children, className }: { tone?: IconBadgeTone; size?: number; children: React.ReactNode; className?: string }) {
  return (
    <span aria-hidden="true" className={cn('cos-icon-badge', `cos-icon-badge--${tone}`, className)} style={{ width: size, height: size }}>
      {children}
    </span>
  );
}

export interface EmptyStateProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  icon?: React.ReactNode;
  iconTone?: IconBadgeTone;
  title: React.ReactNode;
  /** Plain reason + what happens next. */
  children?: React.ReactNode;
  /** One clear primary action, optionally one secondary link. */
  actions?: React.ReactNode;
  /** page: large, centred (error/expired pages) · inline: inside a card or table. */
  size?: 'inline' | 'page';
  /** Small grey line at the end: "Error code PRT-503 · share it with Coconut Studio…". */
  footnote?: React.ReactNode;
}

/** Empty, error, expired and "nothing to do" states. Always polite, always one clear next step. */
export function EmptyState({ icon, iconTone = 'neutral', title, children, actions, size = 'inline', footnote, className, ...rest }: EmptyStateProps) {
  const H = size === 'page' ? 'h1' : 'h2';
  return (
    <div className={cn('cos-empty', `cos-empty--${size}`, className)} {...rest}>
      {icon && <IconBadge tone={iconTone}>{icon}</IconBadge>}
      <H className="cos-empty__title">{title}</H>
      {children && <div className="cos-empty__body">{children}</div>}
      {actions && <div className="cos-empty__actions">{actions}</div>}
      {footnote && <p className="cos-empty__foot">{footnote}</p>}
    </div>
  );
}
