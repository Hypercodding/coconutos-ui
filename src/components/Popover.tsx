import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { cn } from '../lib/cn';

export interface PopoverProps extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Root> {
  trigger: React.ReactElement;
  children: React.ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  align?: 'start' | 'center' | 'end';
  width?: number | string;
  /** Accessible name; the content gets role="dialog". */
  label?: string;
  className?: string;
  /** Padding inside the surface. Default 14 px; menus use 6. */
  padding?: number;
  onOpenAutoFocus?: (e: Event) => void;
}

/** Floating panel anchored to a trigger. No dim behind it. */
export function Popover({ trigger, children, side = 'bottom', align = 'start', width, label, className, padding = 14, onOpenAutoFocus, ...root }: PopoverProps) {
  return (
    <PopoverPrimitive.Root {...root}>
      <PopoverPrimitive.Trigger asChild>{trigger}</PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={side}
          align={align}
          sideOffset={6}
          collisionPadding={8}
          aria-label={label}
          onOpenAutoFocus={onOpenAutoFocus}
          className={cn('cos-popover cos-portal-layer', className)}
          style={{ width, padding }}
        >
          {children}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export const PopoverClose = PopoverPrimitive.Close;
export const PopoverAnchor = PopoverPrimitive.Anchor;
