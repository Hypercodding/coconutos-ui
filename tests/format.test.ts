import { describe, expect, it } from 'vitest';
import { dueTone, formatDate, formatDateTime, formatDocNumber, formatDue, formatFileSize, formatMoney, formatPercent, formatPhone, formatRelative, formatTime, initials, maskPhone, metaLine } from '../src/lib/format';

describe('formatMoney', () => {
  it('puts the currency code first and groups digits', () => {
    expect(formatMoney(240000, 'PKR')).toBe('PKR 240,000');
    expect(formatMoney(3596000, 'PKR')).toBe('PKR 3,596,000');
  });
  it('shows decimals only when there are some', () => {
    expect(formatMoney(12600.5, 'AED')).toBe('AED 12,600.50');
    expect(formatMoney(12600, 'AED')).toBe('AED 12,600');
  });
  it('uses a real minus sign and optional plus', () => {
    expect(formatMoney(-40000, 'PKR')).toBe('−PKR 40,000');
    expect(formatMoney(180000, 'PKR', { signed: true })).toBe('+PKR 180,000');
  });
  it('has a compact form for tiles', () => {
    expect(formatMoney(2310000, 'PKR', { compact: true })).toBe('PKR 2.3M');
    expect(formatMoney(240000, 'PKR', { compact: true })).toBe('PKR 240K');
  });
  it('never prints NaN', () => {
    expect(formatMoney(Number.NaN, 'PKR')).toBe('PKR —');
  });
});

describe('dates and times', () => {
  const d = new Date(2026, 10, 30, 16, 12); // 30 Nov 2026 16:12 local
  it('writes day month year', () => {
    expect(formatDate(d)).toBe('30 Nov 2026');
    expect(formatDate(d, { year: false })).toBe('30 Nov');
    expect(formatDate(d, { year: 'auto', now: new Date(2026, 11, 1) })).toBe('30 Nov');
    expect(formatDate(new Date(2027, 0, 8), { year: 'auto', now: new Date(2026, 11, 1) })).toBe('8 Jan 2027');
  });
  it('uses a 24-hour clock', () => {
    expect(formatTime(d)).toBe('16:12');
    expect(formatTime(new Date(2026, 0, 1, 9, 5))).toBe('09:05');
    expect(formatTime(d, { hour12: true })).toBe('4:12 pm');
    expect(formatDateTime(d)).toBe('30 Nov 2026, 16:12');
  });
  it('respects a time zone', () => {
    expect(formatTime(new Date('2026-12-01T09:00:00Z'), { timeZone: 'Asia/Karachi' })).toBe('14:00');
  });
  it('writes relative times', () => {
    const now = new Date(2026, 11, 1, 12, 0);
    expect(formatRelative(new Date(2026, 11, 1, 11, 59, 40), now)).toBe('just now');
    expect(formatRelative(new Date(2026, 11, 1, 11, 35), now)).toBe('25 min ago');
    expect(formatRelative(new Date(2026, 11, 1, 10, 0), now)).toBe('2 h ago');
    expect(formatRelative(new Date(2026, 10, 30, 9, 0), now)).toBe('yesterday');
    expect(formatRelative(new Date(2026, 10, 20), now)).toBe('20 Nov 2026');
  });
  it('writes due dates with a matching tone', () => {
    const now = new Date(2026, 11, 1, 10);
    expect(formatDue(new Date(2026, 11, 1), now)).toBe('Due today');
    expect(formatDue(new Date(2026, 11, 2), now)).toBe('Due tomorrow');
    expect(formatDue(new Date(2026, 11, 4), now)).toBe('Due in 3 days');
    expect(formatDue(new Date(2026, 10, 24), now)).toBe('Overdue 7 days');
    expect(dueTone(new Date(2026, 10, 24), now)).toBe('danger');
    expect(dueTone(new Date(2026, 11, 3), now)).toBe('warning');
    expect(dueTone(new Date(2026, 11, 20), now)).toBe('neutral');
    expect(dueTone(new Date(2026, 10, 24), now, true)).toBe('success');
  });
});

describe('other helpers', () => {
  it('pads document numbers', () => {
    expect(formatDocNumber('INV', 142)).toBe('INV-0142');
    expect(formatDocNumber('Q', 87)).toBe('Q-0087');
  });
  it('makes initials', () => {
    expect(initials('Ayesha Khan')).toBe('AK');
    expect(initials('Dr. Sana Mir')).toBe('DM');
    expect(initials('Hina')).toBe('HI');
    expect(initials('  ')).toBe('?');
  });
  it('formats and masks phones', () => {
    expect(formatPhone('+923001234567')).toBe('+92 300 1234567');
    expect(formatPhone('+971501234567')).toBe('+971 50 123 4567');
    expect(maskPhone('+923331234271')).toBe('+92 333 ••• •271');
  });
  it('formats sizes, percents and meta lines', () => {
    expect(formatFileSize(412 * 1024)).toBe('412 KB');
    expect(formatFileSize(2.1 * 1024 * 1024)).toBe('2.1 MB');
    expect(formatPercent(42)).toBe('42%');
    expect(formatPercent(12.5)).toBe('12.5%');
    expect(metaLine('INV-0142', 'Al Noor Dental', false, 'Due in 3 days')).toBe('INV-0142 · Al Noor Dental · Due in 3 days');
  });
});
