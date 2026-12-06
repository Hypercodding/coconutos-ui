import { formatMoney } from '@coconutos/ui/format';
import type { Milestone } from '@coconutos/ui/portal';

export const brand = { name: 'Coconut Studio' };
export const people = {
  sana: { name: 'Dr. Sana Mir', first: 'Dr. Sana', initials: 'SM', role: 'Client Admin', isAdmin: true },
  ali: { name: 'Ali Raza', first: 'Ali', initials: 'AR', role: 'Practice manager', isAdmin: false },
};
export type Who = keyof typeof people;

export const pm = { name: 'Sara Javed', role: 'Project manager', whatsappHref: 'https://wa.me/923001234567' };
export const pkr = (n: number, signed = false) => formatMoney(n, 'PKR', { signed });

export const milestones: Milestone[] = [
  { name: 'Discovery and sitemap', date: 'Finished 6 Nov', status: 'Done', tone: 'success' },
  { name: 'Design', date: 'Planned 28 Nov', status: 'Waiting for you', tone: 'warning' },
  { name: 'Build', date: 'Due 19 Dec', status: 'Not started', tone: 'neutral' },
  { name: 'Launch', date: 'Planned 8 Jan 2027', status: 'Not started', tone: 'neutral' },
];

export type InvoiceStatus = 'due' | 'part-paid' | 'overdue' | 'checking' | 'paid';
export const invoices: Array<{ number: string; title: string; issued: string; amount: number; status: InvoiceStatus; dueText?: string }> = [
  { number: 'INV-0149', title: 'Photography day', issued: '20 Nov 2026', amount: 45000, status: 'part-paid', dueText: '5 Dec' },
  { number: 'INV-0152', title: 'Retainer, December', issued: '1 Dec 2026', amount: 180000, status: 'due', dueText: '16 Dec' },
  { number: 'INV-0145', title: 'Domain and hosting', issued: '14 Nov 2026', amount: 38000, status: 'checking' },
  { number: 'INV-0131', title: 'Website, milestone 1', issued: '2 Nov 2026', amount: 420000, status: 'paid' },
];

/** Every screen, for the jump menu, the flow and the design board. */
export const SCREENS: Array<{ route: string; title: string; group: string; desktop?: boolean }> = [
  { route: '/signin', title: 'Sign in', group: 'Sign in' },
  { route: '/signin/code', title: 'Sign-in code', group: 'Sign in' },
  { route: '/expired', title: 'Expired link', group: 'Sign in' },
  { route: '/', title: 'Home', group: 'Portal', desktop: true },
  { route: '/projects', title: 'Projects', group: 'Portal', desktop: true },
  { route: '/project', title: 'Project', group: 'Portal', desktop: true },
  { route: '/invoices', title: 'Invoices', group: 'Portal', desktop: true },
  { route: '/support', title: 'Support', group: 'Portal', desktop: true },
  { route: '/thread', title: 'Support thread', group: 'Portal', desktop: true },
  { route: '/thread/resolved', title: 'Resolved request', group: 'Portal', desktop: true },
  { route: '/ask', title: 'Ask the assistant', group: 'Portal', desktop: true },
  { route: '/account', title: 'Account', group: 'Portal', desktop: true },
  { route: '/pay', title: 'Pay: overdue', group: 'Pay an invoice' },
  { route: '/pay/part-paid', title: 'Pay: part paid', group: 'Pay an invoice' },
  { route: '/pay/failed', title: 'Card failed', group: 'Pay an invoice' },
  { route: '/pay/checking', title: 'Proof sent', group: 'Pay an invoice' },
  { route: '/pay/disputed', title: 'Disputed', group: 'Pay an invoice' },
  { route: '/pay/paid', title: 'Already paid', group: 'Pay an invoice' },
  { route: '/quote', title: 'Quote', group: 'Quote' },
  { route: '/quote/old', title: 'Older version', group: 'Quote' },
  { route: '/quote/accepted', title: 'Quote accepted', group: 'Quote' },
  { route: '/quote/declined', title: 'Quote declined', group: 'Quote' },
  { route: '/sign', title: 'Contract summary', group: 'Sign a contract' },
  { route: '/sign/contract', title: 'Contract and fields', group: 'Sign a contract' },
  { route: '/sign/code', title: 'Signing code', group: 'Sign a contract' },
  { route: '/sign/done', title: 'Signed', group: 'Sign a contract' },
  { route: '/sign/declined', title: 'Declined', group: 'Sign a contract' },
  { route: '/review', title: 'Review a design', group: 'Review a design' },
  { route: '/review/approved', title: 'Design approved', group: 'Review a design' },
];
