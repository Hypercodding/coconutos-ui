import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '../lib/cn';
import { Spinner } from './Spinner';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'ghost'
  | 'quiet'
  | 'danger'
  | 'danger-ghost'
  | 'danger-outline'
  | 'brand-outline'
  | 'soft'
  | 'dashed'
  | 'ai'
  | 'ai-solid';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * primary: dark ink fill, one per view ("Send quote").
   * secondary: white with a border ("Save draft").
   * ghost: green text ("Preview"). quiet: grey text ("Dismiss").
   * danger: red fill, only for destructive confirms. danger-ghost: red text ("Discard changes").
   * ai: violet, only for actions that ask AI ("Draft with AI"). ai-solid: filled violet (inline "Ask").
   * brand-outline: green outline ("I've paid: upload proof"). danger-outline: red outline ("Decline proposal").
   * soft: green tint ("Post" in comment composers). dashed: dashed border ("Attach a file (optional)").
   */
  variant?: ButtonVariant;
  /** xs 30 · sm 32 (toolbars) · md 40 (desktop default) · lg 48 (phones, portal) · xl 52 (portal hero action). */
  size?: ButtonSize;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  /** Shows a spinner, keeps the width, blocks clicks and sets aria-busy. */
  loading?: boolean;
  /** Toggle buttons ("Columns" open): green border and fill. Sets aria-pressed. */
  pressed?: boolean;
  fullWidth?: boolean;
  /**
   * Disabled but still focusable, so a tooltip can say why (design rule: disabled buttons explain themselves).
   * Use with <Tooltip content="Only Finance can send invoices">.
   */
  softDisabled?: boolean;
  /** Render the child element (e.g. a Next.js <Link>) with button styles. */
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    leadingIcon,
    trailingIcon,
    loading = false,
    pressed,
    fullWidth = false,
    softDisabled = false,
    asChild = false,
    disabled,
    className,
    children,
    onClick,
    type,
    ...rest
  },
  ref,
) {
  const Comp: React.ElementType = asChild ? Slot : 'button';
  const blocked = loading || softDisabled;
  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? 'button')}
      className={cn(
        'cos-btn',
        `cos-btn--${variant}`,
        `cos-btn--${size}`,
        fullWidth && 'cos-btn--full',
        loading && 'cos-btn--loading',
        pressed && 'cos-btn--pressed',
        className,
      )}
      disabled={asChild ? undefined : disabled}
      aria-disabled={softDisabled || undefined}
      aria-busy={loading || undefined}
      aria-pressed={pressed}
      onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
        if (blocked) {
          e.preventDefault();
          return;
        }
        onClick?.(e);
      }}
      {...rest}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading ? <Spinner size={size === 'sm' || size === 'xs' ? 14 : 16} label="" className="cos-btn__spinner" /> : leadingIcon}
          {children != null && <span className="cos-btn__label">{children}</span>}
          {trailingIcon}
        </>
      )}
    </Comp>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, 'leadingIcon' | 'trailingIcon' | 'children' | 'fullWidth'> {
  /** Required: icon buttons have no visible text. */
  'aria-label': string;
  icon: React.ReactNode;
  /** outline (40×40 bordered) · ghost (no border; dialog close, row actions) · info (24 px grey circle "i"). */
  shape?: 'outline' | 'ghost' | 'info';
}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, shape = 'outline', size = 'md', className, variant, ...rest },
  ref,
) {
  return (
    <Button
      ref={ref}
      variant={variant ?? (shape === 'outline' ? 'secondary' : 'quiet')}
      size={size}
      className={cn('cos-icon-btn', `cos-icon-btn--${shape}`, `cos-icon-btn--${size}`, className)}
      leadingIcon={icon}
      {...rest}
    />
  );
});
