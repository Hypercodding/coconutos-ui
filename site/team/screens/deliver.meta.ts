import type { TeamScreen } from '../people';

export const DELIVER_SCREENS: TeamScreen[] = [
  { route: '/projects', title: 'Projects', group: 'Deliver', roles: ['owner', 'manager', 'member', 'sales', 'support', 'viewer'], clickable: true },
  { route: '/projects/crescent', title: 'Project: Crescent Clinics website', group: 'Deliver', roles: ['owner', 'manager', 'member'], clickable: true },
  { route: '/my-work', title: 'My work', group: 'Deliver', roles: ['member', 'owner'], clickable: true },
  { route: '/my-work/mockups', title: 'Task: Final homepage mockups', group: 'Deliver', roles: ['member', 'manager'], clickable: true },
  { route: '/my-work/TSK-0214', title: 'Task: Services page v3', group: 'Deliver', roles: ['manager', 'member'], clickable: true },
  { route: '/workload', title: 'Workload', group: 'Deliver', roles: ['owner', 'manager', 'viewer'], clickable: false },
];
