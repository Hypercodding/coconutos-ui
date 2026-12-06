import * as React from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFieldControlProps, type FieldStatus } from './Field';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  /** Overrides the status from the surrounding <Field>. */
  status?: FieldStatus;
  /** md 40 px (desktop) · lg 48 px (phones, client portal) · sm 36 px (table toolbars). */
  size?: 'sm' | 'md' | 'lg';
  /** Icon inside the field on the left (16 px, grey). */
  leadingIcon?: React.ReactNode;
  /** Grey box joined to the left: "PKR", "+92", "https://". */
  prefix?: React.ReactNode;
  /** Grey box joined to the right: ".coconutos.app", "%", "hours". */
  suffix?: React.ReactNode;
  /** Element inside the field on the right (a clear or show/hide button). */
  trailing?: React.ReactNode;
  /** Class for the outer wrapper. `className` goes on the <input>. */
  wrapperClassName?: string;
}

/** Text input. Use inside <Field> for the label and messages. */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const { status: statusProp, size = 'md', leadingIcon, prefix, suffix, trailing, wrapperClassName, className, ...rest } = props;
  const { status, ...inputProps } = useFieldControlProps(rest, statusProp);
  return (
    <div
      className={cn(
        'cos-input',
        `cos-input--${size}`,
        `cos-input--${status}`,
        inputProps.disabled && 'cos-input--disabled',
        inputProps.readOnly && 'cos-input--readonly',
        wrapperClassName,
      )}
    >
      {prefix != null && <span className="cos-input__addon cos-input__addon--start">{prefix}</span>}
      {leadingIcon && <span className="cos-input__icon" aria-hidden="true">{leadingIcon}</span>}
      <input ref={ref} className={cn('cos-input__control', className)} {...inputProps} />
      {trailing}
      {suffix != null && <span className="cos-input__addon cos-input__addon--end">{suffix}</span>}
    </div>
  );
});

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'trailing'> {
  /** 'current-password' on sign-in, 'new-password' on sign-up and reset. */
  autoComplete?: 'current-password' | 'new-password';
}

/** Password with a show/hide button inside the field on the right (design rule for every password field). */
export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(function PasswordInput(
  { autoComplete = 'current-password', ...rest },
  ref,
) {
  const [shown, setShown] = React.useState(false);
  return (
    <Input
      ref={ref}
      type={shown ? 'text' : 'password'}
      autoComplete={autoComplete}
      trailing={
        <button
          type="button"
          className="cos-input__toggle"
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
          onClick={() => setShown((s) => !s)}
          disabled={rest.disabled}
        >
          {shown ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        </button>
      }
      {...rest}
    />
  );
});

export interface SearchInputProps extends Omit<InputProps, 'type' | 'leadingIcon' | 'trailing' | 'onChange' | 'value' | 'defaultValue'> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called after typing pauses (ms in `debounce`) and only from `minChars` letters, or when cleared. */
  onSearch?: (value: string) => void;
  debounce?: number;
  /** Design rule: search starts after 2 letters. */
  minChars?: number;
  /** Live result text read by screen readers and shown under the box: `3 invoices match "al noor"`. */
  resultText?: React.ReactNode;
}

/** Search box with a clear button. Esc or × clears and keeps focus in the box. */
export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { value: valueProp, defaultValue = '', onValueChange, onSearch, debounce = 250, minChars = 2, resultText, placeholder = 'Search', size, ...rest },
  ref,
) {
  const [inner, setInner] = React.useState(defaultValue);
  const value = valueProp ?? inner;
  const localRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => localRef.current as HTMLInputElement);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const set = (v: string) => {
    if (valueProp === undefined) setInner(v);
    onValueChange?.(v);
    if (onSearch) {
      clearTimeout(timer.current);
      if (v === '' || v.trim().length >= minChars) timer.current = setTimeout(() => onSearch(v), v === '' ? 0 : debounce);
    }
  };
  React.useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="cos-search">
      <Input
        ref={localRef}
        type="search"
        size={size}
        placeholder={placeholder}
        aria-label={rest['aria-label'] ?? placeholder}
        leadingIcon={<Search />}
        value={value}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            set('');
          }
          rest.onKeyDown?.(e);
        }}
        trailing={
          value ? (
            <button
              type="button"
              className="cos-search__clear"
              aria-label="Clear search"
              onClick={() => {
                set('');
                localRef.current?.focus();
              }}
            >
              <X aria-hidden="true" />
            </button>
          ) : null
        }
        {...rest}
      />
      {resultText != null && (
        <div className="cos-search__result" role="status">
          {resultText}
        </div>
      )}
    </div>
  );
});

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  status?: FieldStatus;
  /** Grows with the text up to `maxRows`. */
  autoGrow?: boolean;
  maxRows?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { status: statusProp, autoGrow = false, maxRows = 12, className, rows = 3, onInput, ...rest },
  ref,
) {
  const { status, ...props } = useFieldControlProps(rest, statusProp);
  const local = React.useRef<HTMLTextAreaElement>(null);
  React.useImperativeHandle(ref, () => local.current as HTMLTextAreaElement);
  const grow = React.useCallback(() => {
    const el = local.current;
    if (!el || !autoGrow) return;
    el.style.height = 'auto';
    const line = parseFloat(getComputedStyle(el).lineHeight) || 21;
    el.style.height = `${Math.min(el.scrollHeight, line * maxRows + 22)}px`;
  }, [autoGrow, maxRows]);
  React.useLayoutEffect(grow, [grow, props.value]);
  return (
    <textarea
      ref={local}
      rows={rows}
      className={cn('cos-textarea', `cos-textarea--${status}`, autoGrow && 'cos-textarea--grow', className)}
      onInput={(e) => {
        grow();
        onInput?.(e);
      }}
      {...props}
    />
  );
});
