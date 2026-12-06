import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/cn';
import { formatDate } from '../lib/format';
import { useFieldControlProps, type FieldStatus } from './Field';
import { Button } from './Button';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON3 = MONTHS.map((m) => m.slice(0, 3).toLowerCase());
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);

/** Parses "15/12", "15/12/2026", "15 dec", "15 Dec 2026", "2026-12-15". Weeks start Monday; day first. */
export function parseDate(input: string, now: Date = new Date()): Date | null {
  const s = input.trim().toLowerCase();
  if (!s) return null;
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
  if (m) return valid(+m[1]!, +m[2]! - 1, +m[3]!);
  m = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?$/.exec(s);
  if (m) return valid(m[3] ? year(+m[3]) : now.getFullYear(), +m[2]! - 1, +m[1]!);
  m = /^(\d{1,2})\s+([a-z]{3,})\.?,?(?:\s+(\d{2,4}))?$/.exec(s);
  if (m) {
    const mi = MON3.indexOf(m[2]!.slice(0, 3));
    if (mi >= 0) return valid(m[3] ? year(+m[3]) : now.getFullYear(), mi, +m[1]!);
  }
  return null;
}
const year = (y: number) => (y < 100 ? 2000 + y : y);
function valid(y: number, mo: number, d: number): Date | null {
  const dt = new Date(y, mo, d);
  return dt.getFullYear() === y && dt.getMonth() === mo && dt.getDate() === d ? dt : null;
}

export interface CalendarProps {
  /** single */
  selected?: Date | null;
  /** range */
  range?: { from: Date | null; to: Date | null };
  onSelect: (d: Date) => void;
  month: Date;
  onMonthChange: (d: Date) => void;
  min?: Date;
  max?: Date;
  /** Show next/previous buttons (off for the second month of a range). */
  nav?: 'both' | 'prev' | 'next' | 'none';
  today?: Date;
}

/** Month grid. Today has an outline; the chosen day is filled green. Arrow keys move by day/week. */
export function Calendar({ selected, range, onSelect, month, onMonthChange, min, max, nav = 'both', today = new Date() }: CalendarProps) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7; // Monday first
  const start = addDays(first, -offset);
  const days = Array.from({ length: 42 }, (_, i) => addDays(start, i));
  const [focus, setFocus] = React.useState<Date>(selected ?? range?.from ?? (today.getMonth() === month.getMonth() ? today : first));
  const gridRef = React.useRef<HTMLDivElement>(null);
  const title = `${MONTHS[month.getMonth()]} ${month.getFullYear()}`;
  const disabled = (d: Date) => (min && d < startOfDay(min)) || (max && d > startOfDay(max));

  const move = (d: Date) => {
    setFocus(d);
    if (d.getMonth() !== month.getMonth() || d.getFullYear() !== month.getFullYear()) onMonthChange(new Date(d.getFullYear(), d.getMonth(), 1));
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLButtonElement>(`[data-day="${d.toDateString()}"]`)?.focus());
  };

  return (
    <div className="cos-calendar">
      <div className="cos-calendar__head">
        {nav === 'both' || nav === 'prev' ? (
          <button type="button" className="cos-calendar__nav" aria-label="Previous month" onClick={() => onMonthChange(addMonths(month, -1))}>
            <ChevronLeft aria-hidden="true" />
          </button>
        ) : (
          <span className="cos-calendar__nav-spacer" />
        )}
        <strong className="cos-calendar__title" aria-live="polite">
          {title}
        </strong>
        {nav === 'both' || nav === 'next' ? (
          <button type="button" className="cos-calendar__nav" aria-label="Next month" onClick={() => onMonthChange(addMonths(month, 1))}>
            <ChevronRight aria-hidden="true" />
          </button>
        ) : (
          <span className="cos-calendar__nav-spacer" />
        )}
      </div>
      <div ref={gridRef} role="grid" aria-label={title} className="cos-calendar__grid">
        <div role="row" className="cos-calendar__row">
          {WEEKDAYS.map((w) => (
            <span key={w} role="columnheader" className="cos-calendar__weekday">
              {w}
            </span>
          ))}
        </div>
        {Array.from({ length: 6 }, (_, r) => (
          <div role="row" key={r} className="cos-calendar__row">
            {days.slice(r * 7, r * 7 + 7).map((d) => {
              const outside = d.getMonth() !== month.getMonth();
              const isSel = sameDay(d, selected) || sameDay(d, range?.from) || sameDay(d, range?.to);
              const inRange = !!range?.from && !!range?.to && d > range.from && d < range.to;
              if (range && outside) return <span key={d.toISOString()} role="gridcell" className="cos-calendar__blank" />;
              return (
                <span role="gridcell" key={d.toISOString()} aria-selected={isSel || inRange || undefined}>
                  <button
                    type="button"
                    data-day={d.toDateString()}
                    tabIndex={sameDay(d, focus) ? 0 : -1}
                    disabled={!!disabled(d)}
                    aria-label={formatDate(d)}
                    aria-current={sameDay(d, today) ? 'date' : undefined}
                    className={cn(
                      'cos-calendar__day cos-num',
                      outside && 'cos-calendar__day--outside',
                      sameDay(d, today) && 'cos-calendar__day--today',
                      isSel && 'cos-calendar__day--selected',
                      inRange && 'cos-calendar__day--in-range',
                    )}
                    onClick={() => onSelect(d)}
                    onKeyDown={(e) => {
                      const k = e.key;
                      const step = k === 'ArrowLeft' ? -1 : k === 'ArrowRight' ? 1 : k === 'ArrowUp' ? -7 : k === 'ArrowDown' ? 7 : 0;
                      if (step) {
                        e.preventDefault();
                        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl' && Math.abs(step) === 1;
                        move(addDays(d, rtl ? -step : step));
                      } else if (k === 'PageUp' || k === 'PageDown') {
                        e.preventDefault();
                        move(new Date(d.getFullYear(), d.getMonth() + (k === 'PageUp' ? -1 : 1), d.getDate()));
                      }
                    }}
                  >
                    {d.getDate()}
                  </button>
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export interface DatePickerProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (d: Date | null) => void;
  placeholder?: string;
  /** Quick chips under the calendar. Default: Today, Tomorrow, In 7 days, In 14 days, End of month. */
  quickPicks?: Array<{ label: string; date: (today: Date) => Date }> | false;
  min?: Date;
  max?: Date;
  status?: FieldStatus;
  disabled?: boolean;
  id?: string;
  'aria-describedby'?: string;
  /** For tests and stories. */
  today?: Date;
  size?: 'md' | 'lg';
}

export const DEFAULT_QUICK_PICKS = [
  { label: 'Today', date: (t: Date) => t },
  { label: 'Tomorrow', date: (t: Date) => addDays(t, 1) },
  { label: 'In 7 days', date: (t: Date) => addDays(t, 7) },
  { label: 'In 14 days', date: (t: Date) => addDays(t, 14) },
  { label: 'End of month', date: (t: Date) => new Date(t.getFullYear(), t.getMonth() + 1, 0) },
];

/** Date field. Type "15/12" or "15 dec", or pick from the calendar. Shows "15 Dec 2026". */
export function DatePicker({ value: valueProp, defaultValue = null, onValueChange, placeholder = 'Pick a date', quickPicks, min, max, status: statusProp, today = startOfDay(new Date()), size = 'md', ...rest }: DatePickerProps) {
  const { status, ...field } = useFieldControlProps(rest, statusProp);
  const [inner, setInner] = React.useState<Date | null>(defaultValue);
  const value = valueProp !== undefined ? valueProp : inner;
  const [open, setOpen] = React.useState(false);
  const [text, setText] = React.useState(value ? formatDate(value) : '');
  const [month, setMonth] = React.useState(value ?? today);
  React.useEffect(() => setText(value ? formatDate(value) : ''), [value]);

  const commit = (d: Date | null) => {
    if (valueProp === undefined) setInner(d);
    onValueChange?.(d);
    if (d) setMonth(d);
  };
  const picks = quickPicks === false ? [] : quickPicks ?? DEFAULT_QUICK_PICKS;

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Anchor asChild>
        <div className={cn('cos-input', `cos-input--${size}`, `cos-input--${status}`, field.disabled && 'cos-input--disabled')}>
          <span className="cos-input__icon" aria-hidden="true">
            <CalendarIcon />
          </span>
          <input
            id={field.id}
            className="cos-input__control"
            value={text}
            placeholder={placeholder}
            disabled={field.disabled}
            aria-describedby={field['aria-describedby']}
            aria-invalid={field['aria-invalid']}
            aria-haspopup="dialog"
            aria-expanded={open}
            onChange={(e) => setText(e.target.value)}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                const d = parseDate(text, today);
                if (d) {
                  commit(d);
                  setOpen(false);
                }
              }
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setOpen(true);
              }
            }}
            onBlur={() => {
              const d = text.trim() === '' ? null : parseDate(text, today);
              if (d || text.trim() === '') commit(d);
              else setText(value ? formatDate(value) : text);
            }}
          />
        </div>
      </PopoverPrimitive.Anchor>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className="cos-popover cos-portal-layer cos-datepicker"
          aria-label="Choose a date"
          role="dialog"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onInteractOutside={(e) => {
            const t = e.target as HTMLElement;
            if (t.closest('.cos-input')) e.preventDefault();
          }}
        >
          <Calendar
            selected={value}
            month={month}
            onMonthChange={setMonth}
            min={min}
            max={max}
            today={today}
            onSelect={(d) => {
              commit(d);
              setOpen(false);
            }}
          />
          {picks.length > 0 && (
            <div className="cos-datepicker__quick">
              {picks.map((p) => {
                const d = p.date(today);
                return (
                  <button
                    key={p.label}
                    type="button"
                    className={cn('cos-quick-chip', sameDay(d, value) && 'cos-quick-chip--on')}
                    onClick={() => {
                      commit(d);
                      setOpen(false);
                    }}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          )}
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}

export interface DateRange {
  from: Date | null;
  to: Date | null;
}

export const DEFAULT_RANGE_PRESETS: Array<{ label: string; range: (t: Date) => DateRange }> = [
  { label: 'Today', range: (t) => ({ from: t, to: t }) },
  { label: 'Yesterday', range: (t) => ({ from: addDays(t, -1), to: addDays(t, -1) }) },
  { label: 'Last 7 days', range: (t) => ({ from: addDays(t, -6), to: t }) },
  { label: 'Last 30 days', range: (t) => ({ from: addDays(t, -29), to: t }) },
  { label: 'This month', range: (t) => ({ from: new Date(t.getFullYear(), t.getMonth(), 1), to: t }) },
  { label: 'Last month', range: (t) => ({ from: new Date(t.getFullYear(), t.getMonth() - 1, 1), to: new Date(t.getFullYear(), t.getMonth(), 0) }) },
  { label: 'This quarter', range: (t) => ({ from: new Date(t.getFullYear(), Math.floor(t.getMonth() / 3) * 3, 1), to: t }) },
  { label: 'This year', range: (t) => ({ from: new Date(t.getFullYear(), 0, 1), to: t }) },
];

export interface DateRangePickerProps {
  value: DateRange;
  onValueChange: (r: DateRange, presetLabel?: string) => void;
  presets?: typeof DEFAULT_RANGE_PRESETS;
  today?: Date;
  disabled?: boolean;
}

/** Period picker for reports: presets on the left, two months, Cancel / Apply. */
export function DateRangePicker({ value, onValueChange, presets = DEFAULT_RANGE_PRESETS, today = startOfDay(new Date()), disabled }: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);
  const [draft, setDraft] = React.useState<DateRange>(value);
  const [preset, setPreset] = React.useState<string | undefined>();
  const [month, setMonth] = React.useState(addMonths(value.to ?? today, -1));
  React.useEffect(() => {
    if (open) {
      setDraft(value);
      setMonth(addMonths(value.to ?? today, -1));
    }
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const label = (r: DateRange) => (r.from && r.to ? `${formatDate(r.from, { year: r.from.getFullYear() !== r.to.getFullYear() })} – ${formatDate(r.to)}` : 'Choose a period');
  const days = draft.from && draft.to ? Math.round((startOfDay(draft.to).getTime() - startOfDay(draft.from).getTime()) / 86400000) + 1 : 0;
  const pick = (d: Date) => {
    setPreset('Custom');
    if (!draft.from || draft.to) setDraft({ from: d, to: null });
    else if (d < draft.from) setDraft({ from: d, to: draft.from });
    else setDraft({ from: draft.from, to: d });
  };

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild disabled={disabled}>
        <button type="button" className="cos-select-trigger cos-range-trigger" aria-haspopup="dialog">
          <CalendarIcon aria-hidden="true" />
          <span className="cos-select-trigger__value">{preset && preset !== 'Custom' ? `${preset} · ${label(value)}` : label(value)}</span>
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content align="start" sideOffset={6} collisionPadding={8} className="cos-popover cos-portal-layer cos-range" role="dialog" aria-label="Choose a period">
          <div className="cos-range__main">
            <div role="listbox" aria-label="Presets" className="cos-range__presets">
              {presets.map((p) => (
                <div
                  key={p.label}
                  role="option"
                  tabIndex={0}
                  aria-selected={preset === p.label}
                  className="cos-range__preset"
                  onClick={() => {
                    setPreset(p.label);
                    const r = p.range(today);
                    setDraft(r);
                    if (r.to) setMonth(addMonths(r.to, -1));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      (e.currentTarget as HTMLElement).click();
                    }
                  }}
                >
                  {p.label}
                </div>
              ))}
            </div>
            <div className="cos-range__months">
              <Calendar range={draft} onSelect={pick} month={month} onMonthChange={setMonth} nav="prev" today={today} />
              <Calendar range={draft} onSelect={pick} month={addMonths(month, 1)} onMonthChange={(m) => setMonth(addMonths(m, -1))} nav="next" today={today} />
            </div>
          </div>
          <div className="cos-range__footer">
            <span className="cos-muted">{days ? `${days} ${days === 1 ? 'day' : 'days'}` : 'Pick a start and end date'}</span>
            <span className="cos-range__actions">
              <Button size="sm" variant="secondary" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                variant="primary"
                disabled={!draft.from || !draft.to}
                onClick={() => {
                  onValueChange(draft, preset);
                  setOpen(false);
                }}
              >
                Apply
              </Button>
            </span>
          </div>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
