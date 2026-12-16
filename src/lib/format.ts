/**
 * Formatting rules used on every Coconut OS screen.
 *
 *   Money      currency code first, grouped, no decimals unless the amount has them: "PKR 240,000", "AED 12,600.50"
 *   Dates      day month year, short month: "15 Dec 2026"; same year can drop it: "15 Dec"
 *   Times      24-hour clock: "16:12", "09:05"; with date: "30 Nov 2026, 16:12"
 *   Relative   "just now", "4 min ago", "2 h ago", "yesterday", "3 days ago", then the date
 *   Due        "Due today", "Due in 3 days", "Overdue 7 days"
 *   Numbers    documents are PREFIX-0000: INV-0142, Q-0031, CN-0008
 *
 * Plain functions with no React, so they also run in server code, emails and PDFs.
 */

export type CurrencyCode = 'PKR' | 'AED' | 'SAR' | 'USD' | 'GBP' | 'EUR' | (string & {});

const nfCache = new Map<string, Intl.NumberFormat>();
function nf(locale: string, opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = locale + JSON.stringify(opts);
  let f = nfCache.get(key);
  if (!f) {
    f = new Intl.NumberFormat(locale, opts);
    nfCache.set(key, f);
  }
  return f;
}

export interface MoneyOptions {
  /** Locale for digit grouping. Default 'en-US' groups as 1,234,567 (what the design uses). */
  locale?: string;
  /** Force decimals. Default: 0 for whole amounts, 2 when there are fils/paisa. */
  decimals?: number;
  /** Show "+" for positive amounts (money-in rows). */
  signed?: boolean;
  /** Short form for KPI tiles: "PKR 4.8M", "PKR 240K". */
  compact?: boolean;
}

/**
 * Formats an amount in major units. Currency code always comes first.
 * @example formatMoney(240000, 'PKR') // "PKR 240,000"
 * @example formatMoney(-12600.5, 'AED') // "−AED 12,600.50"
 */
export function formatMoney(amount: number, currency: CurrencyCode, options: MoneyOptions = {}): string {
  const { locale = 'en-US', signed = false, compact = false } = options;
  if (!Number.isFinite(amount)) return `${currency} —`;
  const abs = Math.abs(amount);
  const hasFraction = Math.round(abs * 100) % 100 !== 0;
  const decimals = options.decimals ?? (hasFraction && !compact ? 2 : 0);
  const body = compact
    ? nf(locale, { notation: 'compact', maximumFractionDigits: abs >= 1_000_000 ? 1 : 0 }).format(abs)
    : nf(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(abs);
  const sign = amount < 0 ? '−' : signed && amount > 0 ? '+' : '';
  return `${sign}${currency} ${body}`;
}

/** Money stored as integer minor units (paisa, fils, cents). */
export function formatMinor(minor: number, currency: CurrencyCode, options?: MoneyOptions): string {
  return formatMoney(minor / 100, currency, options);
}

/** "18%" / "12.5%". */
export function formatPercent(value: number, decimals?: number): string {
  const d = decimals ?? (Number.isInteger(value) ? 0 : 1);
  return `${value.toFixed(d)}%`;
}

/** "1,234". */
export function formatNumber(value: number, locale = 'en-US'): string {
  return nf(locale, { maximumFractionDigits: 2 }).format(value);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function toDate(value: Date | string | number): Date {
  return value instanceof Date ? value : new Date(value);
}

export interface DateOptions {
  /** true (default): "15 Dec 2026". false: "15 Dec". 'auto': drop the year when it is the current year. */
  year?: boolean | 'auto';
  timeZone?: string;
  /** Reference date for year: 'auto'. Default now. */
  now?: Date;
}

/** "15 Dec 2026". `{ year: false }` → "15 Dec"; `{ year: 'auto' }` drops it for this year. */
export function formatDate(value: Date | string | number, opts: DateOptions = {}): string {
  const d = zoned(toDate(value), opts.timeZone);
  const base = `${d.day} ${MONTHS[d.month]}`;
  if (opts.year === false) return base;
  if (opts.year === 'auto' && d.year === zoned(opts.now ?? new Date(), opts.timeZone).year) return base;
  return `${base} ${d.year}`;
}

/** "16:12" (24-hour, as the design writes times). `{ hour12: true }` → "4:12 pm". */
export function formatTime(value: Date | string | number, opts: { timeZone?: string; hour12?: boolean } = {}): string {
  const d = zoned(toDate(value), opts.timeZone);
  const mm = String(d.minute).padStart(2, '0');
  if (opts.hour12) {
    const h12 = d.hour % 12 === 0 ? 12 : d.hour % 12;
    return `${h12}:${mm} ${d.hour < 12 ? 'am' : 'pm'}`;
  }
  return `${String(d.hour).padStart(2, '0')}:${mm}`;
}

/** "30 Nov 2026, 16:12". With `{ year: 'auto' }`: "30 Nov, 16:12". */
export function formatDateTime(value: Date | string | number, opts: DateOptions & { hour12?: boolean } = {}): string {
  return `${formatDate(value, opts)}, ${formatTime(value, opts)}`;
}

/** "Tuesday 1 Dec 2026" (portal header date). */
export function formatLongDate(value: Date | string | number, opts: { timeZone?: string } = {}): string {
  const date = toDate(value);
  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long', timeZone: opts.timeZone }).format(date);
  return `${weekday} ${formatDate(date, opts)}`;
}

/** Masks a phone number for "we sent a code to …": "+92 333 ••• •271". */
export function maskPhone(e164: string): string {
  const pretty = formatPhone(e164);
  const parts = pretty.split(' ');
  if (parts.length < 3) return pretty.replace(/\d(?=\d{3})/g, '•');
  const last = parts[parts.length - 1]!;
  return `${parts[0]} ${parts[1]} ••• •${last.slice(-3)}`;
}

/** "just now", "4 min ago", "2 h ago", "yesterday", "3 days ago", then "15 Dec 2026". Future: "in 4 min". */
export function formatRelative(value: Date | string | number, now: Date = new Date()): string {
  const d = toDate(value);
  const diffMs = now.getTime() - d.getTime();
  const future = diffMs < 0;
  const s = Math.abs(diffMs) / 1000;
  const wrap = (t: string) => (future ? `in ${t}` : `${t} ago`);
  if (s < 45) return 'just now';
  if (s < 3600) return wrap(`${Math.max(1, Math.round(s / 60))} min`);
  if (s < 86400) return wrap(`${Math.round(s / 3600)} h`);
  const days = calendarDays(d, now);
  if (days === 1) return future ? 'tomorrow' : 'yesterday';
  if (days < 7) return wrap(`${days} days`);
  return formatDate(d);
}

/** "Due today" · "Due tomorrow" · "Due in 3 days" · "Overdue 1 day" · "Overdue 7 days". */
export function formatDue(due: Date | string | number, now: Date = new Date()): string {
  const d = toDate(due);
  const days = calendarDays(d, now);
  const overdue = startOfDay(d).getTime() < startOfDay(now).getTime();
  if (days === 0) return 'Due today';
  if (overdue) return `Overdue ${days} ${days === 1 ? 'day' : 'days'}`;
  if (days === 1) return 'Due tomorrow';
  return `Due in ${days} days`;
}

/** Tone that goes with `formatDue`: green when paid, amber when due soon (≤3 days), red when overdue. */
export function dueTone(due: Date | string | number, now: Date = new Date(), paid = false): 'success' | 'warning' | 'danger' | 'neutral' {
  if (paid) return 'success';
  const d = toDate(due);
  if (startOfDay(d).getTime() < startOfDay(now).getTime()) return 'danger';
  return calendarDays(d, now) <= 3 ? 'warning' : 'neutral';
}

/** Document numbers: formatDocNumber('INV', 142) → "INV-0142". */
export function formatDocNumber(prefix: string, n: number, pad = 4): string {
  return `${prefix}-${String(n).padStart(pad, '0')}`;
}

/** "Ayesha Khan" → "AK"; single names → first two letters. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

/** "1.2 MB", "340 KB". */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** "+92 300 1234567" from "+923001234567". Other countries: groups of 3-4 after the code. */
export function formatPhone(e164: string): string {
  const digits = e164.replace(/[^\d+]/g, '');
  const m = /^\+92(\d{3})(\d{7})$/.exec(digits);
  if (m) return `+92 ${m[1]} ${m[2]}`;
  const ae = /^\+971(\d{2})(\d{3})(\d{4})$/.exec(digits);
  if (ae) return `+971 ${ae[1]} ${ae[2]} ${ae[3]}`;
  return digits;
}

/** Joins with "·" the way the design writes meta lines: "INV-0142 · Al Noor Dental · Due in 3 days". */
export function metaLine(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' · ');
}

// ---------- helpers ----------

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function calendarDays(a: Date, b: Date): number {
  return Math.round(Math.abs(startOfDay(a).getTime() - startOfDay(b).getTime()) / 86_400_000);
}

function zoned(d: Date, timeZone?: string): { year: number; month: number; day: number; hour: number; minute: number } {
  if (!timeZone) {
    return { year: d.getFullYear(), month: d.getMonth(), day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() };
  }
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(d);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return { year: get('year'), month: get('month') - 1, day: get('day'), hour: get('hour'), minute: get('minute') };
}
