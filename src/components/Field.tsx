import * as React from 'react';
import { cn } from '../lib/cn';

export type FieldStatus = 'default' | 'error' | 'warning' | 'success';

interface FieldContextValue {
  id: string;
  describedBy: string | undefined;
  status: FieldStatus;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
}

const FieldContext = React.createContext<FieldContextValue | null>(null);

/** Inside a <Field>, gives the control its id, aria-describedby and status. */
export function useField(): FieldContextValue | null {
  return React.useContext(FieldContext);
}

export interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Label above the control, 13 px semibold. */
  label: React.ReactNode;
  /** Adds a grey "optional" after the label. Required fields get no star (design rule). */
  optional?: boolean;
  /** Grey help text below the control, 12 px. */
  hint?: React.ReactNode;
  /** Error text. Say how to fix it: "Add the ending, like .pk or .com". Turns the field red. */
  error?: React.ReactNode;
  /** Policy warnings that don't block: "Above 15% goes to Ayesha for approval". Turns the field amber. */
  warning?: React.ReactNode;
  /** Positive confirmation: "Available". */
  success?: React.ReactNode;
  /** Right side of the help row, e.g. a character counter "39 / 80". */
  counter?: React.ReactNode;
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  id?: string;
  children: React.ReactNode;
}

/**
 * Label + control + help text. Wires ids so screen readers read the label, help and error.
 * @example
 * <Field label="Work email" hint="Invoices and receipts go here" error={err}>
 *   <Input type="email" />
 * </Field>
 */
export function Field({
  label,
  optional,
  hint,
  error,
  warning,
  success,
  counter,
  hideLabel,
  disabled = false,
  readOnly = false,
  required = false,
  id: idProp,
  className,
  children,
  ...rest
}: FieldProps) {
  const auto = React.useId();
  const id = idProp ?? `cos-field-${auto}`;
  const status: FieldStatus = error ? 'error' : warning ? 'warning' : success ? 'success' : 'default';
  const message = error ?? warning ?? success ?? hint;
  const msgId = message ? `${id}-msg` : undefined;
  const counterId = counter ? `${id}-count` : undefined;
  const describedBy = [msgId, counterId].filter(Boolean).join(' ') || undefined;
  const ctx = React.useMemo(
    () => ({ id, describedBy, status, disabled, readOnly, required }),
    [id, describedBy, status, disabled, readOnly, required],
  );
  return (
    <FieldContext.Provider value={ctx}>
      <div className={cn('cos-field', `cos-field--${status}`, className)} {...rest}>
        <label htmlFor={id} className={cn('cos-field__label', hideLabel && 'cos-sr-only')}>
          {label}
          {optional && <span className="cos-field__optional"> optional</span>}
        </label>
        {children}
        {(message || counter) && (
          <div className="cos-field__help">
            {message && (
              <span id={msgId} className="cos-field__message" role={error ? 'alert' : undefined}>
                {message}
              </span>
            )}
            {counter && (
              <span id={counterId} className="cos-field__counter cos-num">
                {counter}
              </span>
            )}
          </div>
        )}
      </div>
    </FieldContext.Provider>
  );
}

/** Merges a control's own props with the surrounding Field's. */
export function useFieldControlProps<T extends { id?: string; 'aria-describedby'?: string; disabled?: boolean; readOnly?: boolean; required?: boolean; 'aria-invalid'?: React.AriaAttributes['aria-invalid'] }>(
  props: T,
  status?: FieldStatus,
): T & { status: FieldStatus; 'aria-invalid'?: React.AriaAttributes['aria-invalid'] } {
  const field = useField();
  const s = status ?? field?.status ?? 'default';
  return {
    ...props,
    id: props.id ?? field?.id,
    'aria-describedby': [field?.describedBy, props['aria-describedby']].filter(Boolean).join(' ') || undefined,
    disabled: props.disabled ?? field?.disabled,
    readOnly: props.readOnly ?? field?.readOnly,
    required: props.required ?? field?.required,
    'aria-invalid': props['aria-invalid'] ?? (s === 'error' ? true : undefined),
    status: s,
  };
}
