import type { Role } from '@coconutos/ui';

/** One person per role, as in the design's "Menus by role" board. */
export const PEOPLE: Record<Role, { name: string; first: string; initials: string; label: string }> = {
  owner: { name: 'Ayesha Khan', first: 'Ayesha', initials: 'AK', label: 'Owner' },
  admin: { name: 'Omar Farooq', first: 'Omar', initials: 'OF', label: 'Admin' },
  manager: { name: 'Sara Javed', first: 'Sara', initials: 'SJ', label: 'Manager' },
  sales: { name: 'Bilal Ahmed', first: 'Bilal', initials: 'BA', label: 'Sales' },
  member: { name: 'Hamza Ali', first: 'Hamza', initials: 'HA', label: 'Member' },
  finance: { name: 'Nadia Iqbal', first: 'Nadia', initials: 'NI', label: 'Finance' },
  support: { name: 'Hina Raza', first: 'Hina', initials: 'HR', label: 'Support' },
  viewer: { name: 'Zain Malik', first: 'Zain', initials: 'ZM', label: 'Viewer' },
};

export const ROLES = Object.keys(PEOPLE) as Role[];

/** Sidebar badge counts per role (design: Sidebar component). */
export const COUNTS: Record<Role, Record<string, number>> = {
  owner: { approvals: 9, leads: 6, tickets: 3 },
  admin: { approvals: 9, leads: 6, tickets: 3 },
  manager: { approvals: 3, tickets: 2 },
  sales: { leads: 2 },
  member: { tickets: 1 },
  finance: { approvals: 4, tickets: 1 },
  support: { tickets: 4 },
  viewer: {},
};

export function isRole(v: string | null): v is Role {
  return !!v && v in PEOPLE;
}

/** A screen in the team prototype, for the jump menu, the design board and the flows. */
export interface TeamScreen {
  route: string;
  title: string;
  group: 'Work' | 'Sell' | 'Deliver' | 'Money' | 'Support' | 'Settings' | 'States';
  /** Roles to show this screen as on the design board (first one is the default). */
  roles: Role[];
  /** false = view-only in the first pass (real screen, few actions). */
  clickable?: boolean;
}
