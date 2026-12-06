import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import * as RadioPrimitive from '@radix-ui/react-radio-group';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { Check, Minus } from 'lucide-react';
import { cn } from '../lib/cn';

export interface CheckboxProps extends Omit<React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>, 'children'> {
  /** Visible label. Omit only in tables, and then pass aria-label ("Select INV-0128"). */
  label?: React.ReactNode;
  /** Grey line under the label: the consequence or why it's disabled ("Set by the Owner"). */
  description?: React.ReactNode;
  /** Red box and red description. */
  invalid?: boolean;
  /** 18 px default; 16 px in dense lists (column chooser). */
  size?: 'sm' | 'md';
}

/** Checkbox with optional label and description. `checked="indeterminate"` draws the mixed dash. */
export const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, CheckboxProps>(function Checkbox(
  { label, description, invalid, size = 'md', className, id: idProp, ...rest },
  ref,
) {
  const auto = React.useId();
  const id = idProp ?? `cos-cb-${auto}`;
  const box = (
    <CheckboxPrimitive.Root
      ref={ref}
      id={id}
      className={cn('cos-checkbox', `cos-checkbox--${size}`, invalid && 'cos-checkbox--invalid', !label && className)}
      aria-invalid={invalid || undefined}
      aria-describedby={description ? `${id}-desc` : undefined}
      {...rest}
    >
      <CheckboxPrimitive.Indicator className="cos-checkbox__mark">
        {rest.checked === 'indeterminate' ? <Minus aria-hidden="true" /> : <Check aria-hidden="true" />}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
  if (!label) return box;
  return (
    <div className={cn('cos-choice', rest.disabled && 'cos-choice--disabled', invalid && 'cos-choice--invalid', className)}>
      {box}
      <div className="cos-choice__text">
        <label htmlFor={id} className="cos-choice__label">
          {label}
        </label>
        {description && (
          <span id={`${id}-desc`} className="cos-choice__desc">
            {description}
          </span>
        )}
      </div>
    </div>
  );
});

export interface RadioOption {
  value: string;
  label: React.ReactNode;
  description?: React.ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<React.ComponentPropsWithoutRef<typeof RadioPrimitive.Root>, 'children'> {
  /** Group label, 13 px semibold. */
  label?: React.ReactNode;
  options: RadioOption[];
}

export const RadioGroup = React.forwardRef<React.ElementRef<typeof RadioPrimitive.Root>, RadioGroupProps>(function RadioGroup(
  { label, options, className, ...rest },
  ref,
) {
  const auto = React.useId();
  const labelId = `cos-rg-${auto}`;
  return (
    <div className={cn('cos-radio-group', className)}>
      {label && (
        <span id={labelId} className="cos-field__label">
          {label}
        </span>
      )}
      <RadioPrimitive.Root ref={ref} aria-labelledby={label ? labelId : undefined} className="cos-radio-group__list" {...rest}>
        {options.map((o) => {
          const id = `${labelId}-${o.value}`;
          return (
            <div key={o.value} className={cn('cos-choice', o.disabled && 'cos-choice--disabled')}>
              <RadioPrimitive.Item
                id={id}
                value={o.value}
                disabled={o.disabled}
                className="cos-radio"
                aria-describedby={o.description ? `${id}-desc` : undefined}
              >
                <RadioPrimitive.Indicator className="cos-radio__dot" />
              </RadioPrimitive.Item>
              <div className="cos-choice__text">
                <label htmlFor={id} className="cos-choice__label">
                  {o.label}
                </label>
                {o.description && (
                  <span id={`${id}-desc`} className="cos-choice__desc">
                    {o.description}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </RadioPrimitive.Root>
    </div>
  );
});

export interface SwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  label?: React.ReactNode;
  /** State the consequence: "On: messages wait until morning". */
  description?: React.ReactNode;
}

/** On/off setting that applies at once. For choices saved with a form button, use a Checkbox. */
export const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, SwitchProps>(function Switch(
  { label, description, className, id: idProp, ...rest },
  ref,
) {
  const auto = React.useId();
  const id = idProp ?? `cos-sw-${auto}`;
  const control = (
    <SwitchPrimitive.Root
      ref={ref}
      id={id}
      className={cn('cos-switch', !label && className)}
      aria-describedby={description ? `${id}-desc` : undefined}
      {...rest}
    >
      <SwitchPrimitive.Thumb className="cos-switch__thumb" />
    </SwitchPrimitive.Root>
  );
  if (!label) return control;
  return (
    <div className={cn('cos-switch-row', rest.disabled && 'cos-choice--disabled', className)}>
      <div className="cos-choice__text">
        <label htmlFor={id} className="cos-choice__label">
          {label}
        </label>
        {description && (
          <span id={`${id}-desc`} className="cos-choice__desc">
            {description}
          </span>
        )}
      </div>
      {control}
    </div>
  );
});
