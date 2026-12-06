import * as React from 'react';
import { cn } from '../lib/cn';

export interface SkeletonProps extends React.HTMLAttributes<HTMLSpanElement> {
  width?: number | string;
  height?: number | string;
  /** text bar (radius 6) · pill (999) · box (5, checkbox) · circle (avatar) · card (12). */
  shape?: 'text' | 'pill' | 'box' | 'circle' | 'card';
}

/** Grey placeholder. Same widths as the real content; a soft pulse, no shimmer (design rule). */
export function Skeleton({ width, height, shape = 'text', className, style, ...rest }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('cos-skeleton', `cos-skeleton--${shape}`, className)}
      style={{ width, height, ...style }}
      {...rest}
    />
  );
}

/** Wrap a loading region: sets aria-busy and a hidden "Loading …" label. */
export function LoadingRegion({ label, children, className, ...rest }: { label: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div aria-busy="true" className={className} {...rest}>
      <span className="cos-sr-only" role="status">
        {label}
      </span>
      {children}
    </div>
  );
}
