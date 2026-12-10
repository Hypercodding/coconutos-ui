import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '../lib/cn';
import { initials as toInitials } from '../lib/format';

export type PortalTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

/** Portal pill: 12 px 600, 3×9 (compact) or 4×10. `strong` = weight 700 for hero summaries. */
export function Pill({ tone = 'neutral', compact, strong, className, ...rest }: React.HTMLAttributes<HTMLSpanElement> & { tone?: PortalTone; compact?: boolean; strong?: boolean }) {
  return <span className={cn('cos-p-pill', `cos-p-pill--${tone}`, compact && 'cos-p-pill--compact', strong && 'cos-p-pill--strong', className)} {...rest} />;
}

/** White portal card: radius 12, padding 16 (or 14×16 compact). */
export function PortalCard({ as: Tag = 'div', compact, className, ...rest }: React.HTMLAttributes<HTMLElement> & { as?: React.ElementType; compact?: boolean }) {
  return <Tag className={cn('cos-p-card', compact && 'cos-p-card--compact', className)} {...rest} />;
}

// ---------------------------------------------------------------------------

export interface ActionCardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  meta?: React.ReactNode;
  /** Amber line: "Due 3 Dec", "Decide by 4 Dec". */
  due?: React.ReactNode;
  ctaLabel: string;
  /** First card uses primary, the rest secondary. */
  ctaVariant?: 'primary' | 'secondary';
  href?: string;
  onClick?: () => void;
  linkAs?: React.ElementType;
}

/** "Needs your action" card. The whole card is the link; the CTA is a visual button inside it. */
export function ActionCard({ title, meta, due, ctaLabel, ctaVariant = 'secondary', href, onClick, linkAs: Link = 'a', className, ...rest }: ActionCardProps) {
  const Tag: React.ElementType = href ? Link : 'button';
  return (
    <Tag href={href} type={href ? undefined : 'button'} onClick={onClick} className={cn('cos-p-card cos-p-action', className)} {...rest}>
      <span className="cos-p-action__text">
        <strong className="cos-num">{title}</strong>
        {meta && <span className="cos-p-meta">{meta}</span>}
        {due && <span className="cos-p-action__due">{due}</span>}
      </span>
      <span className={cn('cos-p-action__cta', `cos-p-action__cta--${ctaVariant}`)} aria-hidden="true">
        {ctaLabel}
      </span>
    </Tag>
  );
}

// ---------------------------------------------------------------------------

/** 8 px progress bar, ink fill on the muted track. Read out as "42% done". */
export function PortalProgress({ value, label, showValue, className }: { value: number; label?: string; showValue?: boolean; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const text = label ?? `${v}% done`;
  return (
    <div className={cn('cos-p-progress', className)}>
      <div className="cos-p-progress__track" role="img" aria-label={text}>
        <div className="cos-p-progress__fill" style={{ width: `${v}%` }} />
      </div>
      {showValue && (
        <strong className="cos-num cos-mono" aria-hidden="true">
          {text}
        </strong>
      )}
    </div>
  );
}

export interface ContactRowProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  role?: string;
  /** wa.me link. Shows the WhatsApp button when set. */
  whatsappHref?: string;
  size?: 'md' | 'sm';
  divider?: boolean;
}

/** Project manager row: green avatar, name and role, WhatsApp button. */
export function ContactRow({ name, role, whatsappHref, size = 'md', divider, className, ...rest }: ContactRowProps) {
  return (
    <div className={cn('cos-p-contact', size === 'sm' && 'cos-p-contact--sm', divider && 'cos-p-contact--divider', className)} {...rest}>
      <span className="cos-p-contact__avatar" aria-hidden="true">
        {toInitials(name)}
      </span>
      <span className="cos-p-contact__text">
        <strong>{name}</strong>
        {role && <span>{role}</span>}
      </span>
      {whatsappHref && (
        <a className="cos-p-contact__wa" href={whatsappHref} target="_blank" rel="noreferrer" aria-label={`Message ${name} on WhatsApp`}>
          <WhatsAppIcon />
          WhatsApp
        </a>
      )}
    </div>
  );
}

export function WhatsAppIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" fill="currentColor" {...props}>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2c0 1.3.9 2.5 1 2.7.1.2 1.8 2.8 4.4 3.9 1.7.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z" />
    </svg>
  );
}

export interface ProjectSummaryCardProps extends React.HTMLAttributes<HTMLDivElement> {
  name: string;
  href?: string;
  /** 0–100. Omit for retainers (shows status instead). */
  progress?: number;
  /** "Active" in green, for retainers. */
  status?: React.ReactNode;
  /** "Now: Design, waiting for your approval · Next: Build, due 19 Dec" */
  summary?: React.ReactNode;
  pm?: { name: string; role?: string; whatsappHref?: string };
  /** Desktop: milestone tiles under the progress bar. */
  children?: React.ReactNode;
  linkAs?: React.ElementType;
}

export function ProjectSummaryCard({ name, href, progress, status, summary, pm, children, linkAs: Link = 'a', className, ...rest }: ProjectSummaryCardProps) {
  return (
    <div className={cn('cos-p-card cos-p-project', className)} {...rest}>
      <div className="cos-p-project__head">
        {href ? (
          <Link href={href} className="cos-p-project__name">
            {name}
          </Link>
        ) : (
          <strong className="cos-p-project__name">{name}</strong>
        )}
        {progress != null ? <span className="cos-p-meta cos-num cos-mono">{Math.round(progress)}% done</span> : status ? <span className="cos-p-project__status">{status}</span> : null}
      </div>
      {progress != null && <PortalProgress value={progress} />}
      {summary && <p className="cos-p-meta">{summary}</p>}
      {children}
      {pm && <ContactRow divider name={pm.name} role={pm.role} whatsappHref={pm.whatsappHref} />}
    </div>
  );
}

// ---------------------------------------------------------------------------

export interface Milestone {
  name: string;
  /** "Finished 6 Nov", "Due 19 Dec", "Planned 8 Jan 2027" */
  date?: string;
  status: string;
  tone: PortalTone;
}

/** Phone milestone list in a card. */
export function MilestoneList({ items, className }: { items: Milestone[]; className?: string }) {
  return (
    <ol className={cn('cos-p-card cos-p-list', className)}>
      {items.map((m) => (
        <li key={m.name} className="cos-p-list__row">
          <span className="cos-p-list__text">
            <strong>{m.name}</strong>
            {m.date && <span className="cos-p-meta">{m.date}</span>}
          </span>
          <Pill tone={m.tone} compact>
            {m.status}
          </Pill>
        </li>
      ))}
    </ol>
  );
}

/** Desktop milestone tiles (auto-fit, min 150 px). */
export function MilestoneTiles({ items, className }: { items: Milestone[]; className?: string }) {
  return (
    <ol className={cn('cos-p-tiles', className)}>
      {items.map((m) => (
        <li key={m.name} className="cos-p-tile">
          <strong>{m.name}</strong>
          {m.tone !== 'neutral' && (
            <Pill tone={m.tone} compact>
              {m.status}
            </Pill>
          )}
          {m.date && <span>{m.date}</span>}
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------------------

export interface TodoRowProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, 'title' | 'onToggle'> {
  title: React.ReactNode;
  meta?: React.ReactNode;
  done?: boolean;
  /** The client's own to-do: meta in amber 600. */
  mine?: boolean;
  /** Makes the box a real checkbox the client can tick. */
  onToggle?: (done: boolean) => void;
}

export function TodoRow({ title, meta, done, mine, onToggle, className, ...rest }: TodoRowProps) {
  const id = React.useId();
  return (
    <li className={cn('cos-p-todo', done && 'cos-p-todo--done', className)} {...rest}>
      {onToggle ? (
        <input id={id} type="checkbox" className="cos-p-todo__check" checked={!!done} onChange={(e) => onToggle(e.target.checked)} />
      ) : (
        <span className="cos-p-todo__box" role="img" aria-label={done ? 'Done' : 'Not done'}>
          {done && <Check aria-hidden="true" />}
        </span>
      )}
      <span className="cos-p-todo__text">
        <label htmlFor={onToggle ? id : undefined} className="cos-p-todo__title">
          {title}
        </label>
        {meta && <span className={cn('cos-p-meta', mine && !done && 'cos-p-todo__mine')}>{meta}</span>}
      </span>
    </li>
  );
}

export function TodoList({ className, ...rest }: React.HTMLAttributes<HTMLUListElement>) {
  return <ul className={cn('cos-p-card cos-p-todos', className)} {...rest} />;
}

// ---------------------------------------------------------------------------

export interface ChangeRequestCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** "+PKR 180,000" (use formatMoney(…, { signed: true })) */
  extraCost?: React.ReactNode;
  extraTime?: React.ReactNode;
  /** "If approved, launch moves from 8 Jan to 18 Jan 2027 … Sent by Sara Javed on 27 Nov." */
  impact?: React.ReactNode;
  state?: 'open' | 'approved' | 'declined';
  /** Approve and Decline only show when true (the approve right). */
  canApprove?: boolean;
  onApprove?: () => void;
  onDecline?: () => void;
  onAsk?: () => void;
  /** Compact decided row text: "No extra cost · approved by you on 20 Nov". */
  decidedText?: React.ReactNode;
}

export function ChangeRequestCard({ title, description, extraCost, extraTime, impact, state = 'open', canApprove, onApprove, onDecline, onAsk, decidedText, className, ...rest }: ChangeRequestCardProps) {
  if (state !== 'open') {
    return (
      <div className={cn('cos-p-card cos-p-card--compact cos-p-cr cos-p-cr--decided', className)} {...rest}>
        <span className="cos-p-list__text">
          <strong>{title}</strong>
          {decidedText && <span className="cos-p-meta">{decidedText}</span>}
        </span>
        <Pill tone={state === 'approved' ? 'success' : 'danger'} compact>
          {state === 'approved' ? 'Approved' : 'Declined'}
        </Pill>
      </div>
    );
  }
  return (
    <div className={cn('cos-p-card cos-p-cr', className)} {...rest}>
      <div className="cos-p-cr__head">
        <strong>{title}</strong>
        <Pill tone="warning" compact>
          {canApprove ? 'Your decision' : 'Waiting for a decision'}
        </Pill>
      </div>
      {description && <p className="cos-p-cr__body">{description}</p>}
      {(extraCost || extraTime) && (
        <div className="cos-p-facts">
          {extraCost && <FactBox label="Extra cost" value={extraCost} />}
          {extraTime && <FactBox label="Extra time" value={extraTime} />}
        </div>
      )}
      {impact && <p className="cos-p-meta cos-p-cr__impact">{impact}</p>}
      {canApprove && (
        <div className="cos-p-cr__actions">
          <button type="button" className="cos-btn cos-btn--primary cos-btn--lg cos-btn--full" onClick={onApprove}>
            Approve change
          </button>
          <div className="cos-p-cr__pair">
            <button type="button" className="cos-btn cos-btn--secondary cos-btn--lg" onClick={onDecline}>
              Decline
            </button>
            <button type="button" className="cos-btn cos-btn--secondary cos-btn--lg" onClick={onAsk}>
              Ask a question
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Grey fact box: label 12 px muted above a strong value. */
export function FactBox({ label, value, className }: { label: React.ReactNode; value: React.ReactNode; className?: string }) {
  return (
    <div className={cn('cos-p-fact', className)}>
      <span>{label}</span>
      <strong className="cos-num">{value}</strong>
    </div>
  );
}

// ---------------------------------------------------------------------------

export interface UpdateItem {
  id: string;
  when: string;
  who: string;
  what: React.ReactNode;
  detail?: React.ReactNode;
}

/** Desktop "Recent updates": date column, "<who> what", muted detail. */
export function UpdatesList({ items, className }: { items: UpdateItem[]; className?: string }) {
  return (
    <ul className={cn('cos-p-updates', className)}>
      {items.map((u) => (
        <li key={u.id}>
          <span className="cos-p-updates__when">{u.when}</span>
          <span className="cos-p-updates__text">
            <span>
              <strong>{u.who}</strong> {u.what}
            </span>
            {u.detail && <span className="cos-p-meta">{u.detail}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}

export interface TicketCardProps extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'title'> {
  title: React.ReactNode;
  /** "T-0325 · Open · Hina Raza replied 2 h ago" */
  meta: React.ReactNode;
  /** Amber meta when the client must act ("please rate or reopen"). */
  needsYou?: boolean;
  status?: { label: string; tone: PortalTone };
  linkAs?: React.ElementType;
}

export function TicketCard({ title, meta, needsYou, status, linkAs: Link = 'a', className, ...rest }: TicketCardProps) {
  return (
    <Link className={cn('cos-p-ticket', className)} {...rest}>
      <span className="cos-p-list__text">
        <strong>{title}</strong>
        <span className={cn('cos-p-meta', needsYou && 'cos-p-todo__mine')}>{meta}</span>
      </span>
      {status && (
        <Pill tone={status.tone} compact>
          {status.label}
        </Pill>
      )}
    </Link>
  );
}

/** Filter pills: "All · 5", "To pay · 2". Toggle buttons, 40 px. */
export function FilterPills<V extends string>({ options, value, onChange, label = 'Filter', className }: { options: Array<{ value: V; label: string; count?: number }>; value: V; onChange: (v: V) => void; label?: string; className?: string }) {
  return (
    <div role="group" aria-label={label} className={cn('cos-p-filters', className)}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} className="cos-p-filter" onClick={() => onChange(o.value)}>
          {o.count != null ? `${o.label} · ${o.count}` : o.label}
        </button>
      ))}
    </div>
  );
}
