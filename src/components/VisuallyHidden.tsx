import * as React from 'react';

/** Content for screen readers only. */
export function VisuallyHidden({ children, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span className="cos-sr-only" {...rest}>
      {children}
    </span>
  );
}
