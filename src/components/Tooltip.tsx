import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '../lib/cn';

export interface TooltipProps {
  /** Tooltip text. Max 280 px wide. Never the only way to do something. */
  content: React.ReactNode;
  /** Keyboard shortcut shown in a <kbd>: "⌘K". */
  shortcut?: string;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  /** The trigger. Must accept a ref (buttons, links, <Button>). */
  children: React.ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Override the provider's 400 ms delay. */
  delayDuration?: number;
  className?: string;
}

/** Shows after 400 ms on hover, at once on keyboard focus. Needs <CoconutProvider> (or a Radix Tooltip.Provider) above it. */
export function Tooltip({ content, shortcut, side = 'top', align = 'center', children, className, ...root }: TooltipProps) {
  return (
    <TooltipPrimitive.Root {...root}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Content side={side} align={align} sideOffset={8} collisionPadding={8} className={cn('cos-tooltip cos-portal-layer', className)}>
          <span>{content}</span>
          {shortcut && <kbd className="cos-tooltip__kbd">{shortcut}</kbd>}
          <TooltipPrimitive.Arrow className="cos-tooltip__arrow" width={12} height={6} />
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

/** Keyboard key: <Kbd>⌘K</Kbd>. */
export function Kbd({ className, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return <kbd className={cn('cos-kbd', className)} {...rest} />;
}
