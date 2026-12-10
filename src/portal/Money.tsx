import * as React from 'react';
import { Check, ChevronRight, Copy } from 'lucide-react';
import { cn } from '../lib/cn';
import { Pill, type PortalTone } from './Work';

/** Invoice states a client can see, with the pill tone the design uses. */
export type ClientInvoiceStatus = 'due' | 'part-paid' | 'overdue' | 'checking' | 'disputed' | 'paid' | 'cancelled';

export const INVOICE_STATUS_TONE: Record<ClientInvoiceStatus, PortalTone> = {
  due: 'neutral',
  'part-paid': 'warning',
  overdue: 'danger',
  checking: 'info',
  disputed: 'warning',
  paid: 'success',
  cancelled: 'neutral',
};

/** Wording from the design: client pages say "Was due 24 Nov 2026" (not "Overdue"), "Being checked", "Part paid · due 5 Dec". */
export function invoiceStatusLabel(status: ClientInvoiceStatus, dueText?: string): string {
  switch (status) {
    case 'due':
      return dueText ? `Due ${dueText}` : 'Due';
    case 'part-paid':
      return dueText ? `Part paid · due ${dueText}` : 'Part paid';
    case 'overdue':
      return dueText ? `Was due ${dueText}` : 'Overdue';
    case 'checking':
      return 'Being checked';
    case 'disputed':
      return 'Disputed';
    case 'paid':
      return dueText ? `Paid ${dueText}` : 'Paid';
    case 'cancelled':
      return 'Cancelled';
  }
}

export function InvoiceStatusPill({ status, dueText, strong, className }: { status: ClientInvoiceStatus; dueText?: string; strong?: boolean; className?: string }) {
  return (
    <Pill tone={INVOICE_STATUS_TONE[status]} strong={strong} className={className}>
      {invoiceStatusLabel(status, dueText)}
    </Pill>
  );
}

// ---------------------------------------------------------------------------

export interface InvoiceTotalsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Formatted amounts, e.g. formatMoney(225000, 'PKR'). */
  items: Array<{ label: string; value: string }>;
  size?: 'phone' | 'desktop';
}

/** "To pay PKR 225,000 · Being checked PKR 38,000". Space Grotesk 20 (phone) / 22 (desktop). */
export function InvoiceTotals({ items, size = 'phone', className, ...rest }: InvoiceTotalsProps) {
  return (
    <div className={cn('cos-p-totals', size === 'desktop' && 'cos-p-totals--lg', className)} {...rest}>
      {items.map((t) => (
        <div key={t.label}>
          <span>{t.label}</span>
          <strong className="cos-num cos-mono">{t.value}</strong>
        </div>
      ))}
    </div>
  );
}

export interface InvoiceRowProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  number: string;
  title: string;
  amount: string;
  /** "Part paid · PKR 45,000 left · due 5 Dec" */
  statusText?: React.ReactNode;
  /** Colour of statusText. neutral = muted 400. */
  tone?: PortalTone;
  href?: string;
  linkAs?: React.ElementType;
}

/** Compact invoice row for the home card: "INV-0149 · Photography day", status line, amount right. */
export function InvoiceRow({ number, title, amount, statusText, tone = 'neutral', href, linkAs: Link = 'a', className, ...rest }: InvoiceRowProps) {
  const Tag: React.ElementType = href ? Link : 'div';
  return (
    <Tag href={href} className={cn('cos-p-invrow', className)} {...rest}>
      <span className="cos-p-list__text">
        <span className="cos-p-invrow__title">
          <span className="cos-num">{number}</span> · {title}
        </span>
        {statusText && <span className={cn('cos-p-invrow__status', `cos-p-tone-text--${tone}`)}>{statusText}</span>}
      </span>
      <strong className="cos-num cos-mono">{amount}</strong>
    </Tag>
  );
}

export interface InvoiceCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: string;
  number: string;
  /** "Issued 1 Dec" */
  issued?: string;
  amount: string;
  status: ClientInvoiceStatus;
  dueText?: string;
  /** Extra line under the status: "PKR 40,000 paid on 25 Nov". */
  note?: React.ReactNode;
  /** Pay button. Hidden for people without the pay right; show `askToPay` instead. */
  canPay?: boolean;
  payLabel?: string;
  onPay?: () => void;
  payHref?: string;
  /** "Ask Dr. Sana to pay" for colleagues without the pay right. */
  askToPay?: React.ReactNode;
  downloadHref?: string;
  downloadLabel?: string;
}

/** Invoice card on the portal Invoices page. */
export function InvoiceCard({ title, number, issued, amount, status, dueText, note, canPay, payLabel, onPay, payHref, askToPay, downloadHref, downloadLabel = 'Download PDF', className, ...rest }: InvoiceCardProps) {
  const payable = status !== 'paid' && status !== 'cancelled' && status !== 'checking';
  return (
    <article className={cn('cos-p-card cos-p-invoice', className)} {...rest}>
      <div className="cos-p-invoice__head">
        <span className="cos-p-list__text">
          <strong>{title}</strong>
          <span className="cos-p-meta">
            <span className="cos-num">{number}</span>
            {issued && ` · ${issued}`}
          </span>
        </span>
        <strong className="cos-p-invoice__amount cos-num cos-mono">{amount}</strong>
      </div>
      <InvoiceStatusPill status={status} dueText={dueText} />
      {note && <p className="cos-p-meta">{note}</p>}
      <div className="cos-p-invoice__actions">
        {payable && canPay && (payHref ? (
          <a className="cos-btn cos-btn--primary cos-btn--md" href={payHref}>
            {payLabel ?? `Pay ${amount}`}
          </a>
        ) : (
          <button type="button" className="cos-btn cos-btn--primary cos-btn--md" onClick={onPay}>
            {payLabel ?? `Pay ${amount}`}
          </button>
        ))}
        {payable && !canPay && askToPay}
        {downloadHref && (
          <a className="cos-btn cos-btn--secondary cos-btn--md" href={downloadHref}>
            {downloadLabel}
          </a>
        )}
      </div>
    </article>
  );
}

export interface InvoiceSummaryCardProps extends React.HTMLAttributes<HTMLElement> {
  /** "Invoice INV-0142 for Al Noor Dental" */
  eyebrow: React.ReactNode;
  amount: string;
  status: ClientInvoiceStatus;
  dueText?: string;
  description?: React.ReactNode;
}

/** Pay page hero: radius 16, padding 20, amount 32 px 700 Space Grotesk, 700-weight pill. */
export function InvoiceSummaryCard({ eyebrow, amount, status, dueText, description, className, ...rest }: InvoiceSummaryCardProps) {
  return (
    <section className={cn('cos-p-summary', className)} {...rest}>
      <span className="cos-p-meta">{eyebrow}</span>
      <strong className="cos-p-summary__amount cos-num cos-mono">{amount}</strong>
      <InvoiceStatusPill status={status} dueText={dueText} strong />
      {description && <p className="cos-p-meta cos-p-summary__desc">{description}</p>}
    </section>
  );
}

// ---------------------------------------------------------------------------

export interface CardPayButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  title?: string;
  /** "Visa, Mastercard, PayPak · secured by Safepay" */
  subtitle?: string;
}

/** Dark card-payment CTA, min 64 px. */
export function CardPayButton({ title = 'Pay by card or wallet', subtitle, className, ...rest }: CardPayButtonProps) {
  return (
    <a className={cn('cos-p-paycard', className)} {...rest}>
      <span className="cos-p-list__text">
        <strong>{title}</strong>
        {subtitle && <span className="cos-p-paycard__sub">{subtitle}</span>}
      </span>
      <ChevronRight aria-hidden="true" />
    </a>
  );
}

/** Label + value + Copy button. Copies with the Clipboard API and confirms for 2 s. */
export function CopyRow({ label, value, copyValue, className }: { label: React.ReactNode; value: string; copyValue?: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(copyValue ?? value.replace(/\s+/g, ''));
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the value is still selectable */
    }
  };
  return (
    <div className={cn('cos-p-copy', className)}>
      <span className="cos-p-list__text">
        <span className="cos-p-copy__label">{label}</span>
        <span className="cos-num cos-p-copy__value">{value}</span>
      </span>
      <button type="button" className="cos-p-copy__btn" onClick={copy} aria-label={copied ? 'Copied' : `Copy ${typeof label === 'string' ? label : 'value'}`}>
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span className="cos-sr-only" aria-live="polite">
        {copied ? 'Copied' : ''}
      </span>
    </div>
  );
}

export interface BankDetailsProps extends React.HTMLAttributes<HTMLDivElement> {
  title?: string;
  rows: Array<{ label: string; value: string; copyValue?: string }>;
  /** "I've paid: upload proof" */
  onProof?: () => void;
  proofLabel?: string;
  /** "Coconut Studio confirms transfers within one working day. Reminders stop as soon as you upload." */
  note?: React.ReactNode;
}

export function BankDetails({ title = 'Bank transfer or Raast', rows, onProof, proofLabel = "I've paid: upload proof", note, className, ...rest }: BankDetailsProps) {
  return (
    <div className={cn('cos-p-card cos-p-bank', className)} {...rest}>
      <strong className="cos-p-bank__title">{title}</strong>
      {rows.map((r) => (
        <CopyRow key={r.label} label={r.label} value={r.value} copyValue={r.copyValue} />
      ))}
      {onProof && (
        <button type="button" className="cos-btn cos-btn--brand-outline cos-btn--lg cos-btn--full" onClick={onProof}>
          {proofLabel}
        </button>
      )}
      {note && <p className="cos-p-small">{note}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------

export interface TotalsCardProps extends React.HTMLAttributes<HTMLDivElement> {
  rows: Array<{ label: React.ReactNode; value: string }>;
  total: { label: React.ReactNode; value: string };
  /** "Payment: 40% deposit, 30% after design, 30% at launch." */
  note?: React.ReactNode;
}

/** Quote totals: subtotal and tax rows, total in Space Grotesk 20 px above a divider. */
export function TotalsCard({ rows, total, note, className, ...rest }: TotalsCardProps) {
  return (
    <div className={cn('cos-p-card cos-p-qtotals', className)} {...rest}>
      {rows.map((r, i) => (
        <div key={i} className="cos-p-qtotals__row">
          <span>{r.label}</span>
          <span className="cos-num cos-mono">{r.value}</span>
        </div>
      ))}
      <div className="cos-p-qtotals__row cos-p-qtotals__total" aria-live="polite">
        <strong>{total.label}</strong>
        <strong className="cos-num cos-mono">{total.value}</strong>
      </div>
      {note && <p className="cos-p-meta">{note}</p>}
    </div>
  );
}

export interface ProposalOptionCardProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'title' | 'type'> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** "+150,000" (quote lists leave out the currency code). */
  price: string;
}

/** Optional add-on in a quote: checkbox card. Selected gets the 2 px palm border, like RadioCard. */
export const ProposalOptionCard = React.forwardRef<HTMLInputElement, ProposalOptionCardProps>(function ProposalOptionCard({ title, description, price, className, ...rest }, ref) {
  return (
    <label className={cn('cos-p-option', className)}>
      <input ref={ref} type="checkbox" className="cos-p-option__check" {...rest} />
      <span className="cos-p-list__text">
        <strong>{title}</strong>
        {description && <span className="cos-p-meta">{description}</span>}
      </span>
      <strong className="cos-num cos-mono cos-p-option__price">{price}</strong>
    </label>
  );
});

export interface LineItemsProps extends React.HTMLAttributes<HTMLUListElement> {
  items: Array<{ label: React.ReactNode; value: string }>;
  /** Value column muted (timeline) or strong tabular (prices). */
  valueStyle?: 'muted' | 'amount';
}

/** Card list of label/value rows: quote timeline and "What is included". */
export function LineItems({ items, valueStyle = 'amount', className, ...rest }: LineItemsProps) {
  return (
    <ul className={cn('cos-p-card cos-p-list', className)} {...rest}>
      {items.map((it, i) => (
        <li key={i} className="cos-p-list__row">
          <span>{it.label}</span>
          <span className={cn('cos-num', valueStyle === 'muted' ? 'cos-p-meta' : 'cos-p-strong')}>{it.value}</span>
        </li>
      ))}
    </ul>
  );
}
