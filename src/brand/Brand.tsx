import * as React from 'react';
import { cn } from '../lib/cn';
import {
  MARK_PATH,
  MARK_SMALL_PATH,
  LOCKUP_WORD_PATH,
  LOCKUP_VIEWBOX,
  POWERED_BY_WORDS_PATH,
  POWERED_BY_MARK_PATH,
  POWERED_BY_NAME_PATH,
  POWERED_BY_VIEWBOX,
} from './paths';

type SvgProps = Omit<React.SVGProps<SVGSVGElement>, 'children' | 'ref'>;

export interface CoconutMarkProps extends SvgProps {
  /** Rendered size in px. Minimum 20. Below 24 the favicon cut (heavier ring, bigger dots) is used. */
  size?: number;
  /** Accessible name. Pass an empty string when the mark sits next to the words "Coconut OS". */
  label?: string;
  /** Pulse the three dots, for loading and "AI working" states. Stops under reduced motion. */
  pulse?: boolean;
}

/** The three eyes: the Coconut OS mark. Takes the current text colour (ink on paper, paper on ink). */
export function CoconutMark({ size = 32, label = 'Coconut OS', pulse, className, ...rest }: CoconutMarkProps) {
  const px = Math.max(20, size);
  const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true as const };
  if (pulse) {
    return (
      <svg viewBox="0 0 100 100" width={px} height={px} className={cn('cos-mark cos-mark--pulse', className)} {...a11y} {...rest}>
        <circle cx="50" cy="50" r="40.5" fill="none" stroke="currentColor" strokeWidth="11" />
        <circle className="cos-mark__dot" cx="50" cy="34.3" r="9" fill="currentColor" />
        <circle className="cos-mark__dot" cx="35.71" cy="59.05" r="9" fill="currentColor" />
        <circle className="cos-mark__dot" cx="64.29" cy="59.05" r="9" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 100 100" width={px} height={px} className={cn('cos-mark', className)} fill="currentColor" {...a11y} {...rest}>
      <path d={px < 24 ? MARK_SMALL_PATH : MARK_PATH} />
    </svg>
  );
}

export interface CoconutLockupProps extends SvgProps {
  /** Rendered width in px. Minimum 96 on screen. */
  width?: number;
}

/** Horizontal lockup: mark and "Coconut OS" in Geist SemiBold, outlined. Takes the current text colour. */
export function CoconutLockup({ width = 132, className, ...rest }: CoconutLockupProps) {
  const w = Math.max(96, width);
  return (
    <svg viewBox={LOCKUP_VIEWBOX} width={w} height={(w * 100) / 437.32} className={cn('cos-lockup', className)} fill="currentColor" role="img" aria-label="Coconut OS" {...rest}>
      <path d={MARK_PATH} />
      <path d={LOCKUP_WORD_PATH} />
    </svg>
  );
}

export interface PoweredByCoconutProps extends React.HTMLAttributes<HTMLElement> {
  /** Rendered width in px. Minimum 120. */
  width?: number;
  /** Where the footer links to. Leave empty for no link. */
  href?: string;
}

/**
 * The quiet "Powered by Coconut OS" footer for client pages. The agency's own logo leads the page;
 * Coconut OS signs only here, always in grey and ink, never chartreuse.
 */
export function PoweredByCoconut({ width = 132, href, className, ...rest }: PoweredByCoconutProps) {
  const w = Math.max(120, width);
  const art = (
    <svg viewBox={POWERED_BY_VIEWBOX} width={w} height={(w * 20) / 183.9} aria-hidden="true">
      <path className="cos-powered__words" d={POWERED_BY_WORDS_PATH} />
      <g className="cos-powered__name">
        <path d={POWERED_BY_MARK_PATH} />
        <path d={POWERED_BY_NAME_PATH} />
      </g>
    </svg>
  );
  return (
    <footer className={cn('cos-powered', className)} {...rest}>
      {href ? (
        <a className="cos-powered__link" href={href} target="_blank" rel="noopener noreferrer" aria-label="Powered by Coconut OS">
          {art}
        </a>
      ) : (
        <span className="cos-powered__link" role="img" aria-label="Powered by Coconut OS">
          {art}
        </span>
      )}
    </footer>
  );
}
