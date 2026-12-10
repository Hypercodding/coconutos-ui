import * as React from 'react';
import { ArrowUp, Clock, Lock, Paperclip, Sparkles, Check, AlertTriangle } from 'lucide-react';
import { cn } from '../lib/cn';
import { initials as toInitials } from '../lib/format';

// ---------------------------------------------------------------------------
// Comments (deliverable review)

export type PersonKind = 'self' | 'colleague' | 'studio';

export interface CommentData {
  id: string;
  author: string;
  kind: PersonKind;
  /** "· Coconut Studio · 29 Nov" or "30 Nov, 11:20" */
  meta: string;
  body: React.ReactNode;
  replies?: CommentData[];
}

export interface CommentCardProps {
  comment: CommentData;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  className?: string;
}

function PersonAvatar({ name, kind, size = 28 }: { name: string; kind: PersonKind; size?: 28 | 32 }) {
  return (
    <span className={cn('cos-p-pav', `cos-p-pav--${kind}`)} style={{ width: size, height: size }} aria-hidden="true">
      {toInitials(name)}
    </span>
  );
}

/** Comment with avatar, "Name · meta", body, nested replies (indented 38 px on the subtle surface). Own comments get Edit / Delete. */
export function CommentCard({ comment, onEdit, onDelete, className }: CommentCardProps) {
  const own = comment.kind === 'self';
  return (
    <article className={cn('cos-p-comment', className)}>
      <div className="cos-p-comment__row">
        <PersonAvatar name={comment.author} kind={comment.kind} />
        <div className="cos-p-comment__main">
          <strong>
            {own ? 'You' : comment.author} <span className="cos-p-comment__meta">· {comment.meta}</span>
          </strong>
          <div className="cos-p-comment__body">{comment.body}</div>
          {own && (onEdit || onDelete) && (
            <div className="cos-p-comment__actions">
              {onEdit && (
                <button type="button" className="cos-p-textbtn" onClick={() => onEdit(comment.id)}>
                  Edit
                </button>
              )}
              {onDelete && (
                <button type="button" className="cos-p-textbtn cos-p-textbtn--muted" onClick={() => onDelete(comment.id)}>
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {comment.replies?.map((r) => (
        <div key={r.id} className="cos-p-comment__reply">
          <PersonAvatar name={r.author} kind={r.kind} />
          <div className="cos-p-comment__main">
            <strong>
              {r.kind === 'self' ? 'You' : r.author} <span className="cos-p-comment__meta">· {r.meta}</span>
            </strong>
            <div className="cos-p-comment__body">{r.body}</div>
          </div>
        </div>
      ))}
    </article>
  );
}

export interface ComposerProps {
  placeholder?: string;
  /** "Post" (soft green) for comments, "Send" (primary) for messages. */
  submitLabel?: string;
  variant?: 'comment' | 'message';
  onSubmit: (text: string) => void | Promise<void>;
  onAttach?: () => void;
  disabled?: boolean;
  className?: string;
}

/** Comment / message composer. Enter adds a line; Ctrl/⌘+Enter sends. */
export function Composer({ placeholder = 'Add a comment', submitLabel, variant = 'comment', onSubmit, onAttach, disabled, className }: ComposerProps) {
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const label = submitLabel ?? (variant === 'comment' ? 'Post' : 'Send');
  const send = async () => {
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true);
    try {
      await onSubmit(t);
      setText('');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={cn('cos-p-composer', `cos-p-composer--${variant}`, className)}>
      {onAttach && (
        <button type="button" className="cos-p-composer__attach" onClick={onAttach} aria-label="Attach a file">
          <Paperclip aria-hidden="true" />
        </button>
      )}
      <textarea
        rows={1}
        className="cos-p-composer__input"
        placeholder={placeholder}
        aria-label={placeholder}
        value={text}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
            e.preventDefault();
            void send();
          }
        }}
      />
      <button type="button" className={cn('cos-p-composer__send', variant === 'message' && 'cos-p-composer__send--primary')} onClick={() => void send()} disabled={disabled || busy || !text.trim()}>
        {label}
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Messages (support thread)

export interface MessageBubbleProps extends React.HTMLAttributes<HTMLDivElement> {
  side: 'me' | 'them';
  sender?: string;
  time?: string;
  attachment?: React.ReactNode;
}

/** Chat bubble: max 82 % wide. Mine on the end side (soft tint), theirs on the start side (white). */
export function MessageBubble({ side, sender, time, attachment, className, children, ...rest }: MessageBubbleProps) {
  return (
    <div className={cn('cos-p-msg', `cos-p-msg--${side}`, className)} {...rest}>
      {sender && side === 'them' && <span className="cos-p-msg__sender">{sender}</span>}
      <div className="cos-p-msg__body">{children}</div>
      {attachment}
      {time && <span className="cos-p-msg__time">{time}</span>}
    </div>
  );
}

/** Centered system line in a thread: "Hina Raza joined · 2 h ago", "Request resolved". */
export function ThreadDivider({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="separator" className={cn('cos-p-divider', className)}>
      <span>{children}</span>
    </div>
  );
}

export function MessageThread({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div role="log" aria-live="polite" className={cn('cos-p-thread', className)} {...rest} />;
}

/** Rate a resolved request: 5 buttons, "1 · Poor" … "5 · Excellent". */
export function RatingScale({ value, onChange, label = 'How did we do?', className }: { value: number | null; onChange: (v: number) => void; label?: string; className?: string }) {
  return (
    <fieldset className={cn('cos-p-rating', className)}>
      <legend className="cos-p-label">{label}</legend>
      <div className="cos-p-rating__row">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" aria-pressed={value === n} className="cos-p-rating__btn" onClick={() => onChange(n)} aria-label={`${n} of 5${n === 1 ? ', poor' : n === 5 ? ', excellent' : ''}`}>
            {n}
          </button>
        ))}
      </div>
      <div className="cos-p-rating__ends" aria-hidden="true">
        <span>1 · Poor</span>
        <span>5 · Excellent</span>
      </div>
    </fieldset>
  );
}

// ---------------------------------------------------------------------------
// AI (violet = AI wrote it)

export interface AskCardProps {
  title?: string;
  placeholder?: string;
  /** "Answers come only from your own projects, files and invoices…" */
  helper?: React.ReactNode;
  suggestions?: string[];
  onAsk: (question: string) => void;
  /** desktop: 40 px input with inline Ask button and suggestion chips. */
  size?: 'phone' | 'desktop';
  className?: string;
}

export function AskCard({ title = 'Ask about your projects', placeholder = 'When will the website go live?', helper, suggestions, onAsk, size = 'phone', className }: AskCardProps) {
  const [q, setQ] = React.useState('');
  const id = React.useId();
  const submit = (text: string) => {
    const t = text.trim();
    if (t) onAsk(t);
  };
  return (
    <section className={cn('cos-p-ask', size === 'desktop' && 'cos-p-ask--desktop', className)} aria-labelledby={id}>
      <h2 id={id} className="cos-p-ask__title">
        <Sparkles aria-hidden="true" /> {title}
      </h2>
      <form
        className="cos-p-ask__field"
        onSubmit={(e) => {
          e.preventDefault();
          submit(q);
        }}
      >
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} aria-label="Your question" />
        <button type="submit" className="cos-p-ask__btn" aria-label="Ask">
          {size === 'desktop' ? 'Ask' : <ArrowUp aria-hidden="true" />}
        </button>
      </form>
      {suggestions && suggestions.length > 0 && (
        <div className="cos-p-ask__chips">
          {suggestions.map((s) => (
            <button key={s} type="button" className="cos-p-ask__chip" onClick={() => submit(s)}>
              {s}
            </button>
          ))}
        </div>
      )}
      {helper && <p className="cos-p-small">{helper}</p>}
    </section>
  );
}

export interface AIAnswerCardProps {
  children: React.ReactNode;
  /** Source links under the answer. */
  sources?: Array<{ label: string; href: string }>;
  onFeedback?: (helpful: boolean) => void;
  className?: string;
}

/** Assistant answer: eyebrow "AI answer · from your records", text, sources, "Was this helpful?". */
export function AIAnswerCard({ children, sources, onFeedback, className }: AIAnswerCardProps) {
  const [given, setGiven] = React.useState<boolean | null>(null);
  return (
    <div className={cn('cos-p-answer', className)}>
      <span className="cos-p-answer__eyebrow">
        <Sparkles aria-hidden="true" /> AI answer · from your records
      </span>
      <div className="cos-p-answer__body">{children}</div>
      {sources && sources.length > 0 && (
        <ul className="cos-p-answer__sources" aria-label="Sources">
          {sources.map((s) => (
            <li key={s.href}>
              <a href={s.href}>{s.label}</a>
            </li>
          ))}
        </ul>
      )}
      {onFeedback && (
        <div className="cos-p-answer__feedback">
          {given === null ? (
            <>
              <span className="cos-p-meta">Was this helpful?</span>
              <button type="button" className="cos-p-textbtn" onClick={() => (setGiven(true), onFeedback(true))}>
                Yes
              </button>
              <button type="button" className="cos-p-textbtn" onClick={() => (setGiven(false), onFeedback(false))}>
                No
              </button>
            </>
          ) : (
            <span className="cos-p-meta" role="status">
              Thanks for telling us.
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Full-page states: expired link, already paid, not found, error

export interface PortalStatusPageProps {
  tone?: 'success' | 'warning' | 'info' | 'danger' | 'neutral';
  /** Icon inside the 48 px badge. Defaults by tone: check, clock, lock, alert. */
  icon?: React.ReactNode;
  title: React.ReactNode;
  children?: React.ReactNode;
  /** "WhatsApp +92 300 ••• •418" style destination card. */
  detail?: React.ReactNode;
  primary?: React.ReactNode;
  secondary?: React.ReactNode;
  className?: string;
}

export function PortalStatusPage({ tone = 'info', icon, title, children, detail, primary, secondary, className }: PortalStatusPageProps) {
  const fallback = { success: <Check />, warning: <Clock />, info: <Lock />, danger: <AlertTriangle />, neutral: <Clock /> }[tone];
  return (
    <div className={cn('cos-p-state', className)}>
      <span className={cn('cos-p-state__badge', `cos-p-state__badge--${tone}`)} aria-hidden="true">
        {icon ?? fallback}
      </span>
      <h1 className="cos-p-state__title">{title}</h1>
      {children && <div className="cos-p-state__body">{children}</div>}
      {detail && <div className="cos-p-card cos-p-card--compact">{detail}</div>}
      {(primary || secondary) && (
        <div className="cos-p-state__actions">
          {primary}
          {secondary}
        </div>
      )}
    </div>
  );
}
