import * as React from 'react';
import { cn } from '../lib/cn';

export interface OtpInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  /** Called when every box is filled. */
  onComplete?: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
  /** Group label, e.g. "6-digit code". */
  label?: string;
  autoFocus?: boolean;
  className?: string;
}

/**
 * One-time code boxes (sign-in, signing, high-value accept). Paste fills every box;
 * Backspace moves back; autocomplete="one-time-code" lets phones fill it from SMS.
 */
export function OtpInput({ length = 6, value, onChange, onComplete, invalid, disabled, label = `${length}-digit code`, autoFocus, className }: OtpInputProps) {
  const refs = React.useRef<Array<HTMLInputElement | null>>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? '');
  const set = (next: string) => {
    const clean = next.replace(/\D/g, '').slice(0, length);
    onChange(clean);
    if (clean.length === length) onComplete?.(clean);
  };
  return (
    <div role="group" aria-label={label} className={cn('cos-otp', className)} style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}>
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="cos-otp__cell cos-num"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          maxLength={length}
          aria-label={`Digit ${i + 1}`}
          aria-invalid={invalid || undefined}
          disabled={disabled}
          autoFocus={autoFocus && i === 0}
          value={d}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, '');
            if (typed.length > 1) {
              set(value.slice(0, i) + typed);
              refs.current[Math.min(length - 1, i + typed.length)]?.focus();
              return;
            }
            const arr = digits.slice();
            arr[i] = typed;
            set(arr.join(''));
            if (typed && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace' && !digits[i] && i > 0) {
              e.preventDefault();
              const arr = digits.slice();
              arr[i - 1] = '';
              set(arr.join(''));
              refs.current[i - 1]?.focus();
            } else if (e.key === 'ArrowLeft' && i > 0) refs.current[i - 1]?.focus();
            else if (e.key === 'ArrowRight' && i < length - 1) refs.current[i + 1]?.focus();
          }}
          onFocus={(e) => e.target.select()}
        />
      ))}
    </div>
  );
}
