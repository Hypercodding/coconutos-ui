import type { TeamScreen } from '../people';

export const MONEY_SCREENS: TeamScreen[] = [
  { route: '/invoices', title: 'Invoices', group: 'Money', roles: ['finance', 'owner', 'sales', 'manager', 'viewer'], clickable: true },
  { route: '/invoices/INV-0142', title: 'Invoice INV-0142 · Al Noor Dental', group: 'Money', roles: ['finance', 'owner', 'manager'], clickable: true },
  { route: '/invoices/INV-0142/payment', title: 'Record a payment', group: 'Money', roles: ['finance'], clickable: true },
  { route: '/receivables', title: 'Receivables', group: 'Money', roles: ['finance', 'owner', 'viewer'], clickable: true },
  { route: '/expenses', title: 'Expenses', group: 'Money', roles: ['finance', 'member', 'manager'], clickable: true },
];
