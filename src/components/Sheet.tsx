import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { cn } from '../lib/cn';

export interface SheetProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactElement;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  /** Sticky footer (actions). */
  footer?: React.ReactNode;
  /**
   * end: drawer from the right (left in RTL), 480 px — record details (lead, task).
   * bottom: phone bottom sheet with a grabber — selects and actions on phones.
   */
  side?: 'end' | 'bottom';
  /** Drawer width in px (side="end"). */
  width?: number;
  className?: string;
}

/** Drawer (desktop) or bottom sheet (phone). */
export function Sheet({ open, defaultOpen, onOpenChange, trigger, title, description, children, footer, side = 'end', width, className }: SheetProps) {
  return (
    <DialogPrimitive.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      {trigger && <DialogPrimitive.Trigger asChild>{trigger}</DialogPrimitive.Trigger>}
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="cos-dialog-overlay cos-dialog-overlay--sheet cos-portal-layer" />
        <DialogPrimitive.Content
          className={cn('cos-sheet cos-portal-layer', `cos-sheet--${side}`, className)}
          style={side === 'end' && width ? { width } : undefined}
          aria-describedby={undefined}
        >
          {side === 'bottom' && <span className="cos-sheet__grabber" aria-hidden="true" />}
          <div className="cos-sheet__head">
            <DialogPrimitive.Title className="cos-sheet__title">{title}</DialogPrimitive.Title>
            {side === 'end' && (
              <DialogPrimitive.Close className="cos-dialog__close" aria-label="Close">
                <X aria-hidden="true" />
              </DialogPrimitive.Close>
            )}
          </div>
          {description && <DialogPrimitive.Description className="cos-dialog__desc">{description}</DialogPrimitive.Description>}
          <div className="cos-sheet__body">{children}</div>
          {footer && <div className="cos-sheet__footer">{footer}</div>}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export const SheetClose = DialogPrimitive.Close;
