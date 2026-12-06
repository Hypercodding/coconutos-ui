import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFieldControlProps, type FieldStatus } from './Field';
import { Flag } from './Flag';

export interface Country {
  code: string;
  name: string;
  dial: string;
  /** Expected national number length, for validation hints. */
  digits?: number;
}

export const COUNTRIES: Country[] = [
  { code: 'PK', name: 'Pakistan', dial: '+92', digits: 10 },
  { code: 'AE', name: 'United Arab Emirates', dial: '+971', digits: 9 },
  { code: 'SA', name: 'Saudi Arabia', dial: '+966', digits: 9 },
  { code: 'QA', name: 'Qatar', dial: '+974', digits: 8 },
  { code: 'BH', name: 'Bahrain', dial: '+973', digits: 8 },
  { code: 'KW', name: 'Kuwait', dial: '+965', digits: 8 },
  { code: 'OM', name: 'Oman', dial: '+968', digits: 8 },
  { code: 'GB', name: 'United Kingdom', dial: '+44', digits: 10 },
  { code: 'US', name: 'United States', dial: '+1', digits: 10 },
  { code: 'CA', name: 'Canada', dial: '+1', digits: 10 },
  { code: 'BD', name: 'Bangladesh', dial: '+880', digits: 10 },
];

export interface PhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  country?: string;
  /** Called with the new country when the code button is used. Wire it to your country picker. */
  onCountryClick?: () => void;
  status?: FieldStatus;
  /** "On WhatsApp" badge inside the field. */
  onWhatsApp?: boolean;
  size?: 'md' | 'lg';
}

/** Phone number with the country code in front. Value is the national number as typed ("300 555 0142"). */
export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  { country = 'PK', onCountryClick, status: statusProp, onWhatsApp, size = 'md', className, ...rest },
  ref,
) {
  const { status, ...props } = useFieldControlProps(rest, statusProp);
  const c = COUNTRIES.find((x) => x.code === country) ?? { code: country, name: country, dial: '' };
  return (
    <div className={cn('cos-input cos-phone', `cos-input--${size}`, `cos-input--${status}`, props.disabled && 'cos-input--disabled', className)}>
      <button
        type="button"
        className="cos-input__addon cos-input__addon--start cos-phone__code"
        aria-haspopup="listbox"
        aria-label={`Country code: ${c.name} ${c.dial}`}
        onClick={onCountryClick}
        disabled={props.disabled || !onCountryClick}
      >
        <Flag code={c.code} size={20} />
        <span className="cos-num">{c.dial}</span>
        {onCountryClick && <ChevronDown aria-hidden="true" />}
      </button>
      <input ref={ref} type="tel" inputMode="tel" autoComplete="tel-national" className="cos-input__control cos-num" {...props} />
      {onWhatsApp && <span className="cos-phone__wa">On WhatsApp</span>}
    </div>
  );
});
