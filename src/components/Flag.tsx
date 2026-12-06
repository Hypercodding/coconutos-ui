import * as React from 'react';
import { cn } from '../lib/cn';

const FLAGS: Record<string, string> = {
  PK: 'linear-gradient(90deg, #FFFFFF 0 25%, #01411C 25% 100%)',
  AE: 'linear-gradient(90deg, #FF0000 0 30%, transparent 30%), linear-gradient(180deg, #00732F 0 33.4%, #FFFFFF 33.4% 66.7%, #000000 66.7% 100%)',
  SA: '#006C35',
  US: 'linear-gradient(#3C3B6E, #3C3B6E) 0 0 / 50% 54% no-repeat, repeating-linear-gradient(180deg, #B22234 0 7.7%, #FFFFFF 7.7% 15.4%)',
  GB: 'linear-gradient(90deg, transparent 42%, #C8102E 42% 58%, transparent 58%), linear-gradient(180deg, transparent 42%, #C8102E 42% 58%, transparent 58%), linear-gradient(90deg, transparent 34%, #FFFFFF 34% 66%, transparent 66%), linear-gradient(180deg, transparent 34%, #FFFFFF 34% 66%, transparent 66%), #012169',
  QA: 'linear-gradient(90deg, #FFFFFF 0 34%, #8A1538 34% 100%)',
  BH: 'linear-gradient(90deg, #FFFFFF 0 32%, #CE1126 32% 100%)',
  KW: 'linear-gradient(90deg, #000000 0 26%, transparent 26%), linear-gradient(180deg, #007A3D 0 33.4%, #FFFFFF 33.4% 66.7%, #CE1126 66.7% 100%)',
  OM: 'linear-gradient(90deg, #DB161B 0 30%, transparent 30%), linear-gradient(180deg, #FFFFFF 0 33.4%, #DB161B 33.4% 66.7%, #008000 66.7% 100%)',
  BD: 'radial-gradient(circle at 45% 50%, #F42A41 0 30%, transparent 31%), #006A4E',
  CA: 'linear-gradient(90deg, #D80621 0 25%, #FFFFFF 25% 75%, #D80621 75% 100%)',
  DZ: 'linear-gradient(90deg, #006233 0 50%, #FFFFFF 50% 100%)',
  EU: '#003399',
};

/** Currency code → country code for flags. */
export const CURRENCY_COUNTRY: Record<string, string> = {
  PKR: 'PK', AED: 'AE', SAR: 'SA', USD: 'US', GBP: 'GB', QAR: 'QA', BHD: 'BH', KWD: 'KW', OMR: 'OM', EUR: 'EU', BDT: 'BD', CAD: 'CA', DZD: 'DZ',
};

export interface FlagProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Country (PK, AE…) or currency (PKR, AED…) code. */
  code: string;
  /** Diameter in px, 12–48. Default 20. */
  size?: number;
}

/**
 * Round flag. Decorative: always show the code or name next to it
 * (design rule: flag, name and code show together, so no one relies on the flag alone).
 */
export function Flag({ code, size = 20, className, style, ...rest }: FlagProps) {
  const cc = (CURRENCY_COUNTRY[code.toUpperCase()] ?? code).toUpperCase();
  const bg = FLAGS[cc];
  return (
    <span
      aria-hidden="true"
      className={cn('cos-flag', !bg && 'cos-flag--unknown', className)}
      style={{ width: size, height: size, background: bg, fontSize: Math.max(7, Math.round(size * 0.36)), ...style }}
      {...rest}
    >
      {!bg && cc.slice(0, 2)}
    </span>
  );
}
