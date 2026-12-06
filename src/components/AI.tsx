import * as React from 'react';
import { Sparkles } from 'lucide-react';
import { cn } from '../lib/cn';
import { Button } from './Button';
import { Skeleton } from './Skeleton';

/*
 * AI rules (from the design):
 *  - Violet means AI wrote it or AI will do it. Nothing else is violet.
 *  - AI drafts, a person sends. AI never sends, signs, pays, approves or deletes on its own.
 *  - Every answer shows its sources and never sees more than the person asking.
 *  - After sending, the card becomes a normal message; only the small "Created with AI" label stays violet.
 */

/** "Created with AI" label. size="sm" in lists and timelines (no icon). */
export function AILabel({ children = 'Created with AI', size = 'md', className, ...rest }: React.HTMLAttributes<HTMLSpanElement> & { size?: 'sm' | 'md' }) {
  return (
    <span className={cn('cos-ai-label', `cos-ai-label--${size}`, className)} {...rest}>
      {size === 'md' && <Sparkles aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Uppercase violet overline: "AI draft · check before sending". */
export function AIEyebrow({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('cos-ai-eyebrow', className)} {...rest} />;
}

export interface SourceChipProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** "Quote", "WhatsApp", "Meeting", "Invoice", "Contract". */
  type: string;
  label: React.ReactNode;
  size?: 'sm' | 'md';
}

/** A record the AI used. Only link to records the reader can open. */
export function SourceChip({ type, label, size = 'md', className, ...rest }: SourceChipProps) {
  return (
    <a className={cn('cos-source', `cos-source--${size}`, className)} {...rest}>
      <span className="cos-source__type">{type}</span>
      {label}
    </a>
  );
}

export function SourceList({ children, label = 'Sources:', className }: { children: React.ReactNode; label?: string; className?: string }) {
  return (
    <div className={cn('cos-sources', className)}>
      <span className="cos-sources__label">{label}</span>
      {children}
    </div>
  );
}

export type AIDraftState = 'generating' | 'ready' | 'edited' | 'failed';

export interface AIDraftCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  state: AIDraftState;
  /** The draft text (ready) — or the textarea value (edited). */
  draft?: string;
  onDraftChange?: (text: string) => void;
  /** What the AI is reading while generating: "Reading quote Q-0087 v2, 3 views…". */
  progressText?: React.ReactNode;
  onStop?: () => void;
  /** Source chips. */
  sources?: React.ReactNode;
  /** Main human action: "Send on WhatsApp". */
  primaryLabel?: string;
  onPrimary?: () => void;
  onEdit?: () => void;
  onDismiss?: () => void;
  onUndoEdits?: () => void;
  /** Refine chips: Shorter, More formal, In Urdu, Try again. */
  refinements?: string[];
  onRefine?: (label: string) => void;
  /** Failed state */
  errorText?: React.ReactNode;
  onRetry?: () => void;
  onWriteMyself?: () => void;
  /** Accessible name of the edit box: "Message to Faisal Qureshi". */
  editLabel?: string;
}

/** AI draft in four states: generating → ready → edited by a person, or failed. */
export function AIDraftCard({
  state,
  draft = '',
  onDraftChange,
  progressText,
  onStop,
  sources,
  primaryLabel = 'Send',
  onPrimary,
  onEdit,
  onDismiss,
  onUndoEdits,
  refinements = ['Shorter', 'More formal', 'In Urdu', 'Try again'],
  onRefine,
  errorText = "The AI service didn't answer in time. Nothing was sent.",
  onRetry,
  onWriteMyself,
  editLabel = 'Message',
  className,
  ...rest
}: AIDraftCardProps) {
  if (state === 'failed') {
    return (
      <div role="alert" className={cn('cos-ai-card cos-ai-card--failed', className)} {...rest}>
        <AIEyebrow>AI draft</AIEyebrow>
        <strong className="cos-ai-card__error">Couldn&apos;t write a draft</strong>
        <p className="cos-ai-card__muted">{errorText}</p>
        <div className="cos-ai-card__actions">
          {onRetry && <Button onClick={onRetry}>Try again</Button>}
          {onWriteMyself && (
            <Button variant="ghost" onClick={onWriteMyself}>
              Write it myself
            </Button>
          )}
        </div>
      </div>
    );
  }
  if (state === 'generating') {
    return (
      <div aria-busy="true" className={cn('cos-ai-card', className)} {...rest}>
        <div className="cos-ai-card__row">
          <AIEyebrow role="status">AI is writing a draft…</AIEyebrow>
          {onStop && (
            <Button size="sm" onClick={onStop}>
              Stop
            </Button>
          )}
        </div>
        <div className="cos-ai-card__skeleton" aria-hidden="true">
          <Skeleton width="92%" className="cos-ai-skel" />
          <Skeleton width="100%" className="cos-ai-skel" />
          <Skeleton width="64%" className="cos-ai-skel" />
        </div>
        {progressText && <p className="cos-ai-card__hint">{progressText}</p>}
      </div>
    );
  }
  const edited = state === 'edited';
  return (
    <div className={cn('cos-ai-card', className)} {...rest}>
      <AIEyebrow>{edited ? 'AI draft · edited by you' : 'AI draft · check before sending'}</AIEyebrow>
      {edited ? (
        <textarea className="cos-textarea cos-ai-card__edit" rows={4} aria-label={editLabel} value={draft} onChange={(e) => onDraftChange?.(e.target.value)} />
      ) : (
        <p className="cos-ai-card__text">{draft}</p>
      )}
      {sources && !edited && <SourceList>{sources}</SourceList>}
      <div className="cos-ai-card__actions">
        <Button variant="primary" onClick={onPrimary}>
          {primaryLabel}
        </Button>
        {edited
          ? onUndoEdits && <Button onClick={onUndoEdits}>Undo my edits</Button>
          : onEdit && <Button onClick={onEdit}>Edit</Button>}
        {!edited && onDismiss && (
          <Button variant="quiet" onClick={onDismiss}>
            Dismiss
          </Button>
        )}
      </div>
      {edited ? (
        <p className="cos-ai-card__hint">Your edits teach the AI your tone for this client. Saved as a draft every few seconds.</p>
      ) : (
        onRefine &&
        refinements.length > 0 && (
          <div className="cos-ai-card__refine">
            {refinements.map((r) => (
              <button key={r} type="button" className="cos-ai-chip" onClick={() => onRefine(r)}>
                {r}
              </button>
            ))}
          </div>
        )
      )}
    </div>
  );
}

export interface AISuggestionProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** One sentence that explains the why. */
  children: React.ReactNode;
  actions?: React.ReactNode;
  eyebrow?: string;
}

export function AISuggestion({ children, actions, eyebrow = 'AI suggestion', className, ...rest }: AISuggestionProps) {
  return (
    <div className={cn('cos-ai-card cos-ai-card--suggestion', className)} {...rest}>
      <AIEyebrow className="cos-ai-eyebrow--sm">{eyebrow}</AIEyebrow>
      <div className="cos-ai-card__text">{children}</div>
      {actions && <div className="cos-ai-card__actions">{actions}</div>}
    </div>
  );
}

/** Ask-AI conversation bubble. role="user" is the person; role="ai" is the answer (violet). */
export function ChatBubble({
  role,
  byline,
  eyebrow,
  sources,
  actions,
  children,
  className,
}: {
  role: 'user' | 'ai';
  byline?: React.ReactNode;
  /** AI only: "AI answer" (team) or "Assistant" (client portal). */
  eyebrow?: string;
  sources?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  if (role === 'user') {
    return (
      <div className={cn('cos-chat cos-chat--user', className)}>
        <div className="cos-chat__bubble">{children}</div>
        {byline && <div className="cos-chat__byline">{byline}</div>}
      </div>
    );
  }
  return (
    <div className={cn('cos-chat cos-chat--ai cos-ai-card', className)}>
      <AIEyebrow>{eyebrow ?? 'AI answer'}</AIEyebrow>
      <div className="cos-ai-card__text">{children}</div>
      {sources && <SourceList>{sources}</SourceList>}
      {actions && <div className="cos-ai-card__actions">{actions}</div>}
    </div>
  );
}
