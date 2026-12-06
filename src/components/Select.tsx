import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, Lock } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFieldControlProps, type FieldStatus } from './Field';

export interface SelectOption {
  value: string;
  label: React.ReactNode;
  /** Text used for type-ahead when `label` is not a string. */
  textValue?: string;
  /** Grey sub line. For disabled options, say why ("Review is on: Sara marks it Done"). */
  description?: React.ReactNode;
  disabled?: boolean;
  /** Left slot: status dot, flag, avatar. Also shown in the trigger. */
  leading?: React.ReactNode;
  /** Right slot: "50%", "92% booked". */
  meta?: React.ReactNode;
  /** Makes `meta` red ("115% · over"). */
  metaTone?: 'default' | 'danger';
}

export interface SelectGroup {
  label: string;
  options: SelectOption[];
}

export interface SelectProps {
  /** Flat list or groups (group headers are 11 px uppercase). */
  options: Array<SelectOption | SelectGroup>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  status?: FieldStatus;
  disabled?: boolean;
  /** Read-only: value with no control (Viewers). */
  readOnly?: boolean;
  /** Locked: lock icon instead of the chevron. Pass with `disabled`. */
  locked?: boolean;
  size?: 'md' | 'lg';
  name?: string;
  required?: boolean;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  /** Extra row under the list (e.g. "Rates from the State Bank of Pakistan at 09:00"). */
  footer?: React.ReactNode;
  className?: string;
}

const isGroup = (o: SelectOption | SelectGroup): o is SelectGroup => 'options' in o;

/**
 * Single select. 40 px trigger, 40 px options; the chosen option has a tick and is semibold.
 * For lists over 8 items or multi-select, use <Combobox>. On phones prefer <Combobox sheet>.
 */
export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Choose…',
  status: statusProp,
  readOnly,
  locked,
  size = 'md',
  name,
  footer,
  className,
  ...rest
}: SelectProps) {
  const { status, ...field } = useFieldControlProps(rest, statusProp);
  const flat = options.flatMap((o) => (isGroup(o) ? o.options : [o]));
  const [inner, setInner] = React.useState(defaultValue);
  const current = flat.find((o) => o.value === (value ?? inner));

  if (readOnly) {
    return (
      <div id={field.id} className={cn('cos-select-trigger cos-select-trigger--readonly', `cos-select-trigger--${size}`, className)} aria-describedby={field['aria-describedby']}>
        {current?.leading}
        <span className="cos-select-trigger__value">{current?.label ?? '—'}</span>
      </div>
    );
  }

  return (
    <SelectPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={(v) => {
        setInner(v);
        onValueChange?.(v);
      }}
      disabled={field.disabled}
      name={name}
      required={field.required}
    >
      <SelectPrimitive.Trigger
        id={field.id}
        aria-label={rest['aria-label']}
        aria-describedby={field['aria-describedby']}
        aria-invalid={field['aria-invalid']}
        className={cn('cos-select-trigger', `cos-select-trigger--${size}`, `cos-select-trigger--${status}`, className)}
      >
        {current?.leading}
        <span className={cn('cos-select-trigger__value', !current && 'cos-select-trigger__placeholder')}>
          <SelectPrimitive.Value placeholder={placeholder}>{current?.label}</SelectPrimitive.Value>
        </span>
        <SelectPrimitive.Icon className="cos-select-trigger__icon">{locked ? <Lock aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}</SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content position="popper" sideOffset={6} collisionPadding={8} className="cos-listbox cos-select-content cos-portal-layer">
          <SelectPrimitive.Viewport>
            {options.map((o, i) =>
              isGroup(o) ? (
                <SelectPrimitive.Group key={o.label + i}>
                  {i > 0 && <SelectPrimitive.Separator className="cos-menu__sep" />}
                  <SelectPrimitive.Label className="cos-menu__group">{o.label}</SelectPrimitive.Label>
                  {o.options.map((opt) => (
                    <SelectItem key={opt.value} option={opt} />
                  ))}
                </SelectPrimitive.Group>
              ) : (
                <SelectItem key={o.value} option={o} />
              ),
            )}
          </SelectPrimitive.Viewport>
          {footer && <div className="cos-listbox__footer">{footer}</div>}
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}

function SelectItem({ option }: { option: SelectOption }) {
  return (
    <SelectPrimitive.Item
      value={option.value}
      disabled={option.disabled}
      textValue={option.textValue ?? (typeof option.label === 'string' ? option.label : option.value)}
      className="cos-option"
    >
      {option.leading && <span className="cos-option__leading">{option.leading}</span>}
      <span className="cos-option__text">
        <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
        {option.description && <span className="cos-option__desc">{option.description}</span>}
      </span>
      {option.meta && <span className={cn('cos-option__meta cos-num', option.metaTone === 'danger' && 'cos-option__meta--danger')}>{option.meta}</span>}
      <SelectPrimitive.ItemIndicator className="cos-option__tick">
        <Check aria-hidden="true" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}
