import * as React from 'react';
import { cn } from '../lib/cn';

export interface SpinnerProps extends React.SVGAttributes<SVGSVGElement> {
  size?: number;
  /** Read by screen readers. Pass '' when a parent already announces loading. */
  label?: string;
}

export function Spinner({ size = 16, label = 'Loading', className, ...rest }: SpinnerProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('cos-spinner', className)}
      {...rest}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
