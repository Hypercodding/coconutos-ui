import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFieldControlProps, type FieldStatus } from './Field';
import { Flag } from './Flag';
import { useCoconut } from './Provider';

export interface MoneyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'size' | 'prefix'> {
  /** Amount in major units (240000 = PKR 240,000). null when empty. */
  value?: number | null;
  defaultValue?: number | null;
  onValueChange?: (value: number | null) => void;
  /** Currency code. Default: the provider's currency. */
  currency?: string;
  /** When given, the currency box becomes a button (open your currency picker). Omit when locked. */
  onCurrencyClick?: () => void;
  status?: FieldStatus;
  /** Allow decimals (fils, paisa). Default false: whole amounts. */
  decimals?: 0 | 2;
  size?: 'md' | 'lg';
}

const grouping = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });

/**
 * Amount with the currency code first. Digits are grouped as you type ("2,146,000"),
 * right-aligned, tabular. Currency can change only while a document is a draft.
 */
export const MoneyInput = React.forwardRef<HTMLInputElement, MoneyInputProps>(function MoneyInput(
  { value: valueProp, defaultValue = null, onValueChange, currency: currencyProp, onCurrencyClick, status: statusProp, decimals = 0, size = 'md', className, onBlur, ...rest },
  ref,
) {
  const { currency: fallback } = useCoconut();
  const currency = currencyProp ?? fallback;
  const { status, ...props } = useFieldControlProps(rest, statusProp);
  const [inner, setInner] = React.useState<number | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [text, setText] = React.useState(value == null ? '' : grouping.format(value));
  const focused = React.useRef(false);

  React.useEffect(() => {
    if (!focused.current) setText(value == null ? '' : grouping.format(value));
  }, [value]);

  const parse = (raw: string): number | null => {
    const cleaned = raw.replace(/[^\d.]/g, '');
    if (cleaned === '') return null;
    const n = decimals ? Number.parseFloat(cleaned) : Number.parseInt(cleaned.split('.')[0] ?? '', 10);
    return Number.isFinite(n) ? n : null;
  };

  const CurrencyTag = onCurrencyClick ? 'button' : 'span';
  return (
    <div className={cn('cos-input cos-money', `cos-input--${size === 'lg' ? 'lg' : 'md'}`, `cos-input--${status}`, props.disabled && 'cos-input--disabled', className)}>
      <CurrencyTag
        {...(onCurrencyClick ? { type: 'button' as const, onClick: onCurrencyClick, 'aria-label': `Currency: ${currency}. Change currency`, disabled: props.disabled } : {})}
        className="cos-input__addon cos-input__addon--start cos-money__currency"
      >
        <Flag code={currency} size={20} />
        {currency}
        {onCurrencyClick && !props.disabled && <ChevronDown aria-hidden="true" />}
      </CurrencyTag>
      <input
        ref={ref}
        inputMode={decimals ? 'decimal' : 'numeric'}
        autoComplete="off"
        className="cos-input__control cos-money__control"
        value={text}
        onFocus={() => {
          focused.current = true;
        }}
        onChange={(e) => {
          const n = parse(e.target.value);
          const raw = e.target.value.replace(/[^\d.]/g, '');
          const [int = '', frac] = raw.split('.');
          const pretty = int === '' ? '' : grouping.format(Number(int)) + (decimals && frac !== undefined ? `.${frac.slice(0, 2)}` : '');
          setText(pretty);
          if (valueProp === undefined) setInner(n);
          onValueChange?.(n);
        }}
        onBlur={(e) => {
          focused.current = false;
          setText(value == null ? '' : decimals ? new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value) : grouping.format(value));
          onBlur?.(e);
        }}
        {...props}
      />
    </div>
  );
});
