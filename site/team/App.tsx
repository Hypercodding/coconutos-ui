'use client';
import { NoAccess } from './Shell';
import { TeamProvider, access } from './store';
import { WORK_ROUTES } from './screens/work';
import { SELL_ROUTES } from './screens/sell';
import { DELIVER_ROUTES } from './screens/deliver';
import { MONEY_ROUTES } from './screens/money';
import { SUPPORT_ROUTES } from './screens/support';
import type { Role } from '@coconutos/ui';

/** Screen per first route part, e.g. 'deals' → <Deals sub={['margalla']} />. */
export type TeamRoutes = Record<string, (p: { sub: string[] }) => React.ReactNode>;
const ROUTES: TeamRoutes = { ...WORK_ROUTES, ...SELL_ROUTES, ...DELIVER_ROUTES, ...MONEY_ROUTES, ...SUPPORT_ROUTES };

function screen(route: string, role: Role) {
  const path = route.split('?')[0];
  const [first = 'today', ...sub] = path.replace(/^\//, '').split('/').filter(Boolean);
  const Screen = ROUTES[first];
  // Items a role cannot use are not in its menu, and their URLs return "Not found" (design: Menus by role).
  if (!Screen || (first !== 'not-found' && !access(role, first))) return <NoAccess path={path} />;
  return <Screen sub={sub} />;
}

/** The clickable team app. Every screen is a hash route, e.g. /team-prototype?role=sales#/leads */
export default function TeamApp() {
  return (
    <TeamProvider>{(route, role) => <div key={route + role}>{screen(route, role)}</div>}</TeamProvider>
  );
}
