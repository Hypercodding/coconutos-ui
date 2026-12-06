import type { TeamScreen } from '../people';

export const WORK_SCREENS: TeamScreen[] = [
  { route: '/today', title: 'Today', group: 'Work', roles: ['owner', 'admin', 'manager', 'sales', 'member', 'finance', 'support'], clickable: true },
  { route: '/dashboard', title: 'Dashboard', group: 'Work', roles: ['owner', 'manager', 'sales', 'member', 'finance', 'support', 'viewer'], clickable: false },
  { route: '/approvals', title: 'Approvals', group: 'Work', roles: ['owner', 'manager', 'finance', 'sales'], clickable: true },
  { route: '/approvals/discount', title: 'Approval: 18% discount for Desert Rose', group: 'Work', roles: ['owner', 'manager', 'sales'], clickable: true },
  { route: '/calendar', title: 'Calendar', group: 'Work', roles: ['owner'], clickable: false },
];
