import * as React from 'react';
import { createPortal } from 'react-dom';
import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { cn } from '../lib/cn';

export type ToastKind = 'success' | 'undo' | 'error' | 'progress' | 'info';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

export interface ToastOptions {
  /** Grey second line: "WhatsApp didn't answer · WA-503". */
  detail?: React.ReactNode;
  action?: ToastAction;
  /** ms. Defaults: success/info 5 s, undo 10 s, error and progress stay until closed or updated. */
  duration?: number | null;
  /** Reuse an id to replace a toast (e.g. progress → success). */
  id?: string;
}

export interface ToastItem extends ToastOptions {
  id: string;
  kind: ToastKind;
  message: React.ReactNode;
  createdAt: number;
}

export interface ToastApi {
  success(message: React.ReactNode, options?: ToastOptions): string;
  info(message: React.ReactNode, options?: ToastOptions): string;
  /** "3 tasks moved to Trash" + Undo with a 10-second countdown bar. */
  undo(message: React.ReactNode, onUndo: () => void, options?: Omit<ToastOptions, 'action'>): string;
  /** Stays until closed. Pass `onRetry` for a Retry button. */
  error(message: React.ReactNode, options?: ToastOptions & { onRetry?: () => void }): string;
  /** Spinner toast: "Sending 14 invoices… 9 of 14 sent". Update with the same id. */
  progress(message: React.ReactNode, options?: ToastOptions): string;
  dismiss(id: string): void;
  clear(): void;
}

const DEFAULTS: Record<ToastKind, number | null> = { success: 5000, info: 5000, undo: 10000, error: null, progress: null };
const MAX_VISIBLE = 3;

const ToastContext = React.createContext<ToastApi | null>(null);

let counter = 0;
const nextId = () => `cos-toast-${++counter}`;

/** Mounted by <CoconutProvider>. Mount yourself only if you don't use the provider. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  const dismiss = React.useCallback((id: string) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const push = React.useCallback((kind: ToastKind, message: React.ReactNode, options: ToastOptions = {}) => {
    const id = options.id ?? nextId();
    const item: ToastItem = { ...options, id, kind, message, createdAt: Date.now(), duration: options.duration === undefined ? DEFAULTS[kind] : options.duration };
    setItems((list) => {
      const without = list.filter((t) => t.id !== id);
      return [...without, item].slice(-MAX_VISIBLE);
    });
    return id;
  }, []);

  const api = React.useMemo<ToastApi>(
    () => ({
      success: (m, o) => push('success', m, o),
      info: (m, o) => push('info', m, o),
      undo: (m, onUndo, o) => push('undo', m, { ...o, action: { label: 'Undo', onClick: onUndo } }),
      error: (m, o = {}) => {
        const { onRetry, ...rest } = o;
        return push('error', m, onRetry ? { ...rest, action: rest.action ?? { label: 'Retry', onClick: onRetry } } : rest);
      },
      progress: (m, o) => push('progress', m, o),
      dismiss,
      clear: () => setItems([]),
    }),
    [push, dismiss],
  );

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {mounted &&
        createPortal(
          <ol className="cos-toaster cos-portal-layer" aria-label="Notifications">
            {items.map((t) => (
              <Toast key={t.id} item={t} onDismiss={() => dismiss(t.id)} />
            ))}
          </ol>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

/** `const toast = useToast(); toast.success('Payment recorded · INV-0142, PKR 240,000', { action: { label: 'View', onClick } })` */
export function useToast(): ToastApi {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <CoconutProvider> or <ToastProvider>.');
  return ctx;
}

function Toast({ item, onDismiss }: { item: ToastItem; onDismiss: () => void }) {
  const { kind, message, detail, action, duration } = item;
  const [paused, setPaused] = React.useState(false);
  const [left, setLeft] = React.useState(duration ?? 0);

  React.useEffect(() => {
    setLeft(duration ?? 0);
  }, [duration, item.createdAt]);

  React.useEffect(() => {
    if (!duration || paused) return;
    const started = Date.now();
    const startLeft = left;
    const t = setInterval(() => {
      const remaining = startLeft - (Date.now() - started);
      if (remaining <= 0) {
        clearInterval(t);
        onDismiss();
      } else setLeft(remaining);
    }, 200);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [duration, paused, item.createdAt]);

  const isAlert = kind === 'error';
  return (
    <li
      role={isAlert ? 'alert' : 'status'}
      aria-live={isAlert ? 'assertive' : 'polite'}
      className={cn('cos-toast', `cos-toast--${kind}`)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {kind === 'success' && <CircleCheck className="cos-toast__icon cos-toast__icon--success" aria-hidden="true" />}
      {kind === 'error' && <CircleAlert className="cos-toast__icon cos-toast__icon--error" aria-hidden="true" />}
      {kind === 'progress' && <span className="cos-toast__spinner" aria-hidden="true" />}
      <div className="cos-toast__text">
        <span>{message}</span>
        {detail && <span className="cos-toast__detail">{detail}</span>}
      </div>
      {kind === 'undo' && duration ? <span className="cos-toast__count cos-num">{Math.ceil(left / 1000)} s</span> : null}
      {action && (
        <button
          type="button"
          className="cos-toast__action"
          onClick={() => {
            action.onClick();
            onDismiss();
          }}
        >
          {action.label}
        </button>
      )}
      {kind !== 'success' && kind !== 'info' && (
        <button type="button" className="cos-toast__close" aria-label="Close" onClick={onDismiss}>
          <X aria-hidden="true" />
        </button>
      )}
      {kind === 'undo' && duration ? (
        <span className="cos-toast__timer" aria-hidden="true">
          <span style={{ width: `${(left / duration) * 100}%` }} />
        </span>
      ) : null}
    </li>
  );
}
