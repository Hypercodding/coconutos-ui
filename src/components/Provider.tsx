import * as React from 'react';
import { DirectionProvider } from '@radix-ui/react-direction';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { cn } from '../lib/cn';
import { ToastProvider } from './Toast';

export type Direction = 'ltr' | 'rtl';

export interface CoconutProviderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Text direction. Use 'rtl' for Arabic and Urdu. Default 'ltr'. */
  dir?: Direction;
  /** Language tag for fonts and line height, e.g. 'en', 'ar', 'ur'. */
  lang?: string;
  /** Default currency for money components that are not given one. */
  currency?: string;
  /** IANA time zone for dates, e.g. 'Asia/Karachi'. Default: the browser's. */
  timeZone?: string;
  /** Delay before tooltips open, ms. */
  tooltipDelay?: number;
  children: React.ReactNode;
}

interface CoconutContextValue {
  dir: Direction;
  lang: string;
  currency: string;
  timeZone: string | undefined;
}

const CoconutContext = React.createContext<CoconutContextValue>({
  dir: 'ltr',
  lang: 'en',
  currency: 'PKR',
  timeZone: undefined,
});

/** Reads the provider's settings (direction, language, currency, time zone). */
export function useCoconut(): CoconutContextValue {
  return React.useContext(CoconutContext);
}

/**
 * Wrap the app (or the portal) once. Sets direction, fonts, tooltip timing and the toast viewport,
 * and scopes the package's base styles to its subtree.
 */
export function CoconutProvider({
  dir = 'ltr',
  lang = 'en',
  currency = 'PKR',
  timeZone,
  tooltipDelay = 400,
  className,
  children,
  ...rest
}: CoconutProviderProps) {
  const value = React.useMemo(() => ({ dir, lang, currency, timeZone }), [dir, lang, currency, timeZone]);
  return (
    <CoconutContext.Provider value={value}>
      <DirectionProvider dir={dir}>
        <TooltipPrimitive.Provider delayDuration={tooltipDelay}>
          <ToastProvider>
            <div dir={dir} lang={lang} className={cn('cos-root', className)} {...rest}>
              {children}
            </div>
          </ToastProvider>
        </TooltipPrimitive.Provider>
      </DirectionProvider>
    </CoconutContext.Provider>
  );
}
