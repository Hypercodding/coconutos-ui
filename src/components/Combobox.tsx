import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Check, ChevronDown, Plus, Search, X } from 'lucide-react';
import { cn } from '../lib/cn';
import { useFieldControlProps, type FieldStatus } from './Field';
import type { SelectGroup, SelectOption } from './Select';

export interface ComboboxProps {
  options: Array<SelectOption | SelectGroup>;
  /** Single: string | null. Multi: string[]. */
  value?: string | string[] | null;
  defaultValue?: string | string[] | null;
  onValueChange?: (value: string | string[] | null) => void;
  multiple?: boolean;
  placeholder?: string;
  /** Placeholder of the search box. Lists over 8 items always get one. */
  searchPlaceholder?: string;
  /** Force the search box on or off. Default: on when there are more than 8 options. */
  searchable?: boolean;
  /** Offer "Create tag "web"" when the search has no exact match. */
  onCreate?: (text: string) => void;
  createLabel?: (text: string) => string;
  /** Row under the list. */
  footer?: React.ReactNode;
  emptyText?: string;
  status?: FieldStatus;
  disabled?: boolean;
  id?: string;
  'aria-label'?: string;
  'aria-describedby'?: string;
  className?: string;
  /** Popover width. Default: the trigger's width. */
  width?: number;
}

const isGroup = (o: SelectOption | SelectGroup): o is SelectGroup => 'options' in o;
const text = (o: SelectOption) => (o.textValue ?? (typeof o.label === 'string' ? o.label : o.value)).toLowerCase();

/**
 * Searchable select, single or multi. ↑ ↓ move · Enter picks · Esc closes and returns focus ·
 * typing filters. Multi shows chips in the field; Backspace in an empty search removes the last chip.
 */
export function Combobox({
  options,
  value: valueProp,
  defaultValue,
  onValueChange,
  multiple = false,
  placeholder = 'Choose…',
  searchPlaceholder = 'Search',
  searchable,
  onCreate,
  createLabel = (t) => `Create "${t}"`,
  footer,
  emptyText = 'No matches',
  status: statusProp,
  className,
  width,
  ...rest
}: ComboboxProps) {
  const { status, ...field } = useFieldControlProps(rest, statusProp);
  const [inner, setInner] = React.useState<string | string[] | null>(defaultValue ?? (multiple ? [] : null));
  const value = valueProp !== undefined ? valueProp : inner;
  const selected = React.useMemo(() => new Set(Array.isArray(value) ? value : value ? [value] : []), [value]);
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState(0);
  const listId = React.useId();
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const flat = options.flatMap((o) => (isGroup(o) ? o.options : [o]));
  const showSearch = searchable ?? flat.length > 8;
  const q = query.trim().toLowerCase();
  const groups: SelectGroup[] = options.some(isGroup)
    ? (options as Array<SelectOption | SelectGroup>).map((o) => (isGroup(o) ? o : { label: '', options: [o] }))
    : [{ label: '', options: flat }];
  const filtered = groups
    .map((g) => ({ ...g, options: q ? g.options.filter((o) => text(o).includes(q)) : g.options }))
    .filter((g) => g.options.length > 0);
  const visible = filtered.flatMap((g) => g.options);
  const canCreate = !!onCreate && q.length > 0 && !flat.some((o) => text(o) === q);
  const total = visible.length + (canCreate ? 1 : 0);

  const commit = (next: string | string[] | null) => {
    if (valueProp === undefined) setInner(next);
    onValueChange?.(next);
  };
  const pick = (o: SelectOption) => {
    if (o.disabled) return;
    if (multiple) {
      const set = new Set(selected);
      if (set.has(o.value)) set.delete(o.value);
      else set.add(o.value);
      commit([...set]);
    } else {
      commit(o.value);
      setOpen(false);
      triggerRef.current?.focus();
    }
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(total - 1, a + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (active < visible.length) pick(visible[active]!);
      else if (canCreate) {
        onCreate!(query.trim());
        setQuery('');
      }
    } else if (e.key === 'Backspace' && multiple && query === '' && selected.size > 0) {
      commit([...selected].slice(0, -1));
    }
  };
  React.useEffect(() => setActive(0), [query, open]);

  const chosen = flat.filter((o) => selected.has(o.value));
  const optionId = (i: number) => `${listId}-opt-${i}`;
  let index = -1;

  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQuery('');
      }}
    >
      <PopoverPrimitive.Trigger asChild disabled={field.disabled}>
        <button
          ref={triggerRef}
          type="button"
          id={field.id}
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={open ? listId : undefined}
          aria-label={rest['aria-label']}
          aria-describedby={field['aria-describedby']}
          aria-invalid={field['aria-invalid']}
          disabled={field.disabled}
          data-state={open ? 'open' : 'closed'}
          className={cn('cos-select-trigger', `cos-select-trigger--${status}`, multiple && 'cos-combobox--multi', className)}
        >
          {multiple ? (
            <span className="cos-combobox__chips">
              {chosen.length === 0 && <span className="cos-select-trigger__placeholder">{placeholder}</span>}
              {chosen.map((o) => (
                <span key={o.value} className="cos-chip cos-chip--tag">
                  <strong className="cos-chip__value">{o.label}</strong>
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={`Remove ${text(o)}`}
                    className="cos-chip__remove"
                    onPointerDown={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      pick(o);
                    }}
                  >
                    <X aria-hidden="true" />
                  </span>
                </span>
              ))}
            </span>
          ) : (
            <>
              {chosen[0]?.leading}
              <span className={cn('cos-select-trigger__value', !chosen[0] && 'cos-select-trigger__placeholder')}>{chosen[0]?.label ?? placeholder}</span>
            </>
          )}
          <span className="cos-select-trigger__icon">
            <ChevronDown aria-hidden="true" />
          </span>
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="cos-listbox cos-portal-layer"
          style={{ width: width ?? 'var(--radix-popover-trigger-width)', minWidth: 220 }}
          onKeyDown={onKey}
          onOpenAutoFocus={(e) => {
            if (!showSearch && !multiple && !onCreate) return;
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.querySelector('input')?.focus();
          }}
        >
          {(showSearch || multiple || onCreate) && (
            <label className="cos-listbox__search">
              <Search aria-hidden="true" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                aria-controls={listId}
                aria-activedescendant={total > 0 ? optionId(active) : undefined}
                autoComplete="off"
              />
            </label>
          )}
          <div id={listId} role="listbox" aria-multiselectable={multiple || undefined} tabIndex={-1}>
            {filtered.map((g, gi) => (
              <div key={g.label + gi} role={g.label ? 'group' : undefined} aria-label={g.label || undefined}>
                {g.label && <div className="cos-menu__group">{g.label}</div>}
                {g.options.map((o) => {
                  index += 1;
                  const i = index;
                  const isSel = selected.has(o.value);
                  return (
                    <div
                      key={o.value}
                      id={optionId(i)}
                      role="option"
                      aria-selected={isSel}
                      aria-disabled={o.disabled || undefined}
                      className={cn('cos-option', i === active && 'cos-option--active')}
                      onPointerMove={() => setActive(i)}
                      onClick={() => pick(o)}
                    >
                      {multiple && (
                        <span className="cos-checkbox" data-state={isSel ? 'checked' : 'unchecked'} aria-hidden="true">
                          {isSel && <Check className="cos-checkbox__mark" />}
                        </span>
                      )}
                      {o.leading && <span className="cos-option__leading">{o.leading}</span>}
                      <span className="cos-option__text">
                        <span>{o.label}</span>
                        {o.description && <span className="cos-option__desc">{o.description}</span>}
                      </span>
                      {o.meta && <span className={cn('cos-option__meta cos-num', o.metaTone === 'danger' && 'cos-option__meta--danger')}>{o.meta}</span>}
                      {!multiple && isSel && (
                        <span className="cos-option__tick">
                          <Check aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
            {canCreate && (
              <div
                id={optionId(visible.length)}
                role="option"
                aria-selected={false}
                className={cn('cos-option cos-option--create', active === visible.length && 'cos-option--active')}
                onPointerMove={() => setActive(visible.length)}
                onClick={() => {
                  onCreate!(query.trim());
                  setQuery('');
                }}
              >
                <Plus aria-hidden="true" />
                {createLabel(query.trim())}
              </div>
            )}
            {total === 0 && <div className="cos-listbox__empty">{emptyText}</div>}
          </div>
          {(footer || multiple) && (
            <div className="cos-listbox__footer">{footer ?? `${selected.size} selected · Backspace removes the last chip`}</div>
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
