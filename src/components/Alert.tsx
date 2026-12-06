import * as React from 'react';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';

const glyph: Record<AlertTone, string> = { info: 'i', success: '✓', warning: '!', danger: '!', neutral: 'i' };

export interface AlertProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: AlertTone;
  title: React.ReactNode;
  children?: React.ReactNode;
  /** A link or small button after the text: <a href="…">Open contract</a>. */
  action?: React.ReactNode;
  /** Hide the round icon. */
  hideIcon?: boolean;
}

/**
 * Inline alert: sits inside a card or form, next to what it describes.
 * Danger uses role="alert"; the rest use role="status".
 */
export function Alert({ tone = 'info', title, children, action, hideIcon, className, ...rest }: AlertProps) {
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('cos-alert', `cos-alert--${tone}`, className)} {...rest}>
      {!hideIcon && (
        <span className="cos-alert__icon" aria-hidden="true">
          {glyph[tone]}
        </span>
      )}
      <div className="cos-alert__text">
        <strong className="cos-alert__title">{title}</strong>
        {children && <div className="cos-alert__body">{children}</div>}
        {action && <div className="cos-alert__action">{action}</div>}
      </div>
    </div>
  );
}

export type BannerTone = 'neutral' | 'info' | 'warning' | 'danger' | 'staff';

export interface BannerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  tone?: BannerTone;
  /** Short bold state: "Payment failed", "View only", "You're offline". */
  label: React.ReactNode;
  /** One or two sentences: consequence and deadline with exact dates, amounts, names. */
  children?: React.ReactNode;
  /** Up to two actions. Use <BannerAction primary> for the main one. */
  actions?: React.ReactNode;
  onDismiss?: () => void;
  /** "1 of 2" when several banners apply (show the most serious first, one at a time). */
  position?: string;
}

/** Workspace-level banner, full width under the top bar. */
export function Banner({ tone = 'neutral', label, children, actions, onDismiss, position, className, ...rest }: BannerProps) {
  const role = tone === 'danger' || tone === 'staff' ? 'alert' : 'status';
  return (
    <div role={role} className={cn('cos-banner', `cos-banner--${tone}`, className)} {...rest}>
      <strong className="cos-banner__label">{label}</strong>
      {children && <span className="cos-banner__body">{children}</span>}
      {(actions || onDismiss || position) && (
        <span className="cos-banner__actions">
          {position && <span className="cos-banner__position">{position}</span>}
          {actions}
          {onDismiss && (
            <button type="button" className="cos-banner__dismiss" aria-label="Dismiss" onClick={onDismiss}>
              <X aria-hidden="true" />
            </button>
          )}
        </span>
      )}
    </div>
  );
}

export interface BannerActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  primary?: boolean;
}

export function BannerAction({ primary, className, type = 'button', ...rest }: BannerActionProps) {
  return <button type={type} className={cn('cos-banner__action', primary ? 'cos-banner__action--primary' : 'cos-banner__action--secondary', className)} {...rest} />;
}
