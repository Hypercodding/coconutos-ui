import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';
import { Button } from './Button';
import { Input } from './Input';
import { Field } from './Field';

/**
 * Modal dialog. 480–640 px, centred, page dimmed. Title says the action, body says the consequence,
 * the button repeats the verb. Esc and clicking outside close it (unless `dismissible={false}`).
 */
export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional trigger element. */
  trigger?: React.ReactElement;
  title: React.ReactNode;
  /** Short consequence text under the title. */
  description?: React.ReactNode;
  children?: React.ReactNode;
  /** Footer buttons, right-aligned. Put Cancel first, the action last. */
  footer?: React.ReactNode;
  /** Footer laid out space-between (e.g. "Discard changes" on the left). */
  footerAlign?: 'end' | 'between' | 'stack';
  /** sm 480 · md 520 · lg 560 · xl 640 */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /** Show the × in the corner. */
  showClose?: boolean;
  /** false: can't be closed by Esc, outside click or × (session expired). Uses role="alertdialog". */
  dismissible?: boolean;
  /** Element to focus first. Destructive dialogs focus Cancel (design rule). */
  initialFocusRef?: React.RefObject<HTMLElement | null>;
  /** alertdialog for confirmations that interrupt (ConfirmDialog uses it). Defaults to alertdialog when not dismissible. */
  role?: 'dialog' | 'alertdialog';
  className?: string;
}

export function Dialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  footerAlign = 'end',
  size = 'sm',
  showClose = false,
  dismissible = true,
  initialFocusRef,
  role,
  className,
}: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="cos-dialog-overlay cos-portal-layer" />
        <DialogPrimitive.Content
          role={role ?? (dismissible ? 'dialog' : 'alertdialog')}
          {...(description ? {} : { 'aria-describedby': undefined })}
          className={cn('cos-dialog cos-portal-layer', `cos-dialog--${size}`, className)}
          onEscapeKeyDown={(e) => {
            if (!dismissible) e.preventDefault();
          }}
          onPointerDownOutside={(e) => {
            if (!dismissible) e.preventDefault();
          }}
          onInteractOutside={(e) => {
            if (!dismissible) e.preventDefault();
          }}
          onOpenAutoFocus={(e) => {
            if (initialFocusRef?.current) {
              e.preventDefault();
              initialFocusRef.current.focus();
            }
          }}
        >
          <div className="cos-dialog__head">
            <DialogPrimitive.Title className="cos-dialog__title">{title}</DialogPrimitive.Title>
            {showClose && dismissible && (
              <DialogPrimitive.Close className="cos-dialog__close" aria-label="Close">
                <X aria-hidden="true" />
              </DialogPrimitive.Close>
            )}
          </div>
          {description && <DialogPrimitive.Description className="cos-dialog__desc">{description}</DialogPrimitive.Description>}
          {children && <div className="cos-dialog__body">{children}</div>}
          {footer && <div className={cn('cos-dialog__footer', `cos-dialog__footer--${footerAlign}`)}>{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Closes the nearest dialog: <DialogClose asChild><Button>Cancel</Button></DialogClose> */
export const DialogClose = DialogPrimitive.Close;

export interface ConfirmDialogProps extends Omit<DialogProps, 'footer' | 'initialFocusRef'> {
  /** Repeats the verb: "Void invoice", "Delete 124 leads". */
  confirmLabel: string;
  cancelLabel?: string;
  /** danger: red button, focus starts on Cancel, Enter does not confirm. */
  tone?: 'default' | 'danger';
  onConfirm: () => void | Promise<void>;
  /** Disable the confirm button (e.g. until a required reason is typed). */
  confirmDisabled?: boolean;
}

/**
 * Confirmation. For tone="danger" focus starts on Cancel and Enter in the body never confirms.
 * While `onConfirm` returns a promise the button shows a spinner; the dialog closes when it resolves.
 */
export function ConfirmDialog({
  confirmLabel,
  cancelLabel = 'Cancel',
  tone = 'default',
  onConfirm,
  confirmDisabled,
  onOpenChange,
  open: openProp,
  defaultOpen,
  ...rest
}: ConfirmDialogProps) {
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = React.useState(false);
  const [inner, setInner] = React.useState(defaultOpen ?? false);
  const open = openProp ?? inner;
  const setOpen = (v: boolean) => {
    if (openProp === undefined) setInner(v);
    onOpenChange?.(v);
  };
  const run = async () => {
    try {
      setBusy(true);
      await onConfirm();
      setOpen(false);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      {...rest}
      role="alertdialog"
      open={open}
      onOpenChange={setOpen}
      initialFocusRef={tone === 'danger' ? cancelRef : undefined}
      footer={
        <>
          <Button ref={cancelRef} variant="secondary" onClick={() => setOpen(false)} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={run} loading={busy} disabled={confirmDisabled}>
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}

export interface TypeToConfirmDialogProps extends Omit<ConfirmDialogProps, 'tone' | 'confirmDisabled'> {
  /** Word to type. Default "DELETE". Used for bulk deletes over 100 records. */
  word?: string;
}

export function TypeToConfirmDialog({ word = 'DELETE', children, ...rest }: TypeToConfirmDialogProps) {
  const [typed, setTyped] = React.useState('');
  return (
    <ConfirmDialog
      {...rest}
      tone="danger"
      size={rest.size ?? 'md'}
      confirmDisabled={typed !== word}
      onOpenChange={(o) => {
        if (!o) setTyped('');
        rest.onOpenChange?.(o);
      }}
    >
      {children}
      <Field label={`Type ${word}`} hint="Capital letters. The button turns on when it matches.">
        <Input className="cos-dialog__typeword" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" spellCheck={false} />
      </Field>
    </ConfirmDialog>
  );
}

/** Grey info box used inside dialogs: summary of what will change. */
export function DialogNote({ className, ...rest }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('cos-dialog__note', className)} {...rest} />;
}
