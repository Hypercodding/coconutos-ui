import type { TeamScreen } from '../people';

export const SELL_SCREENS: TeamScreen[] = [
  { route: '/leads', title: 'Leads', group: 'Sell', roles: ['owner', 'sales', 'viewer'], clickable: true },
  { route: '/leads/zaitoon', title: 'Lead: Kamran Sheikh, Zaitoon Foods', group: 'Sell', roles: ['owner', 'sales', 'viewer'], clickable: true },
  { route: '/deals', title: 'Deals board', group: 'Sell', roles: ['owner', 'sales', 'finance'], clickable: true },
  { route: '/deals/mp', title: 'Deal: Website redesign, Margalla Properties', group: 'Sell', roles: ['owner', 'viewer'], clickable: true },
  { route: '/quotes/Q-0087', title: 'Quote editor: Q-0087 Margalla Properties', group: 'Sell', roles: ['owner', 'sales'], clickable: true },
  { route: '/quotes/Q-0091', title: 'Quote Q-0091: 18% discount request', group: 'Sell', roles: ['sales', 'owner'], clickable: true },
  { route: '/contracts', title: 'Contract C-0029: countersign', group: 'Sell', roles: ['owner', 'finance'], clickable: true },
  { route: '/clients', title: 'Clients', group: 'Sell', roles: ['owner', 'member'], clickable: false },
];
