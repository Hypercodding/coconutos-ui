import type { TeamScreen } from '../people';

export const SUPPORT_SCREENS: TeamScreen[] = [
  { route: '/tickets', title: 'Tickets', group: 'Support', roles: ['support', 'owner', 'member', 'sales'], clickable: true },
  { route: '/tickets/T-0318', title: 'Ticket: Checkout page shows an error', group: 'Support', roles: ['support', 'sales', 'viewer'], clickable: true },
  { route: '/reports', title: 'Reports', group: 'Support', roles: ['owner', 'viewer', 'sales'], clickable: false },
  { route: '/settings', title: 'Settings', group: 'Settings', roles: ['owner', 'manager', 'finance'], clickable: true },
  { route: '/settings/team', title: 'Settings: Team and invites', group: 'Settings', roles: ['owner', 'manager'], clickable: true },
  { route: '/settings/roles', title: 'Settings: Roles', group: 'Settings', roles: ['owner'], clickable: true },
  { route: '/settings/money', title: 'Settings: Money', group: 'Settings', roles: ['finance', 'owner'], clickable: true },
];
