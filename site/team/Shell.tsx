'use client';
import { Bell, CircleHelp, Home, Menu as MenuIcon, Plus, Search, LayoutDashboard } from 'lucide-react';
import {
  AccountButton, AppShell, Banner, Menu, MenuItem, NotificationButton, Sidebar, TopBar, WorkspaceSwitcher,
  navForRole, useAppShell, useToast,
} from '@coconutos/ui';
import { COUNTS } from './people';
import { useTeam } from './store';

/** The team app frame for every screen: role menu, top bar, phone bottom bar. */
export function TeamShell({ active, banner, children }: { active: string; banner?: React.ReactNode; children: React.ReactNode }) {
  const { role, person, go } = useTeam();
  const toast = useToast();
  const owner = role === 'owner' || role === 'admin';
  const viewerBanner = role === 'viewer' ? (
    <Banner tone="info" label="Read only">
      You can look and search, but not create, edit, approve, send or export. Costs and margins show only if the Owner shares them.
    </Banner>
  ) : null;
  return (
    <AppShell
      sidebar={
        <Sidebar
          active={active}
          groups={navForRole(role, (k) => `#/${k}`, COUNTS[role])}
          header={
            <Menu trigger={<WorkspaceSwitcher name="Coconut Studio" subline={owner ? 'Pro trial · 9 days left' : 'coconutstudio.coconutos.app'} />}>
              <MenuItem>Coconut Studio</MenuItem>
              {owner && <MenuItem>Create a workspace</MenuItem>}
            </Menu>
          }
        />
      }
      topbar={
        <TopBar
          onSearch={() => toast.success('Search opens here: clients, deals, invoices and more you can see.')}
          onAskAI={() => toast.success('Ask AI answers from records your role can see.')}
          actions={
            <>
              <button type="button" className="cos-topbar__icon" aria-label="Help: getting started, help centre, shortcuts"><CircleHelp aria-hidden="true" /></button>
              <NotificationButton unread={5} onClick={() => toast.success('5 unread: approvals, mentions and payments.')} />
            </>
          }
          account={<AccountButton initials={person.initials} who={`${person.name}, ${person.label}`} />}
        />
      }
      banner={banner ?? viewerBanner ?? undefined}
    >
      <div className="team-main">{children}</div>
      <BottomBar onHome={() => go(role === 'viewer' ? '/dashboard' : '/today')} />
    </AppShell>
  );
}

/** Phone only: Today, Search, + New, Notifications, Menu (Viewer: Dashboard, no + New). */
function BottomBar({ onHome }: { onHome: () => void }) {
  const { role } = useTeam();
  const { setNavOpen } = useAppShell();
  const toast = useToast();
  const viewer = role === 'viewer';
  return (
    <nav className="team-bottom" aria-label="Quick menu">
      <button type="button" onClick={onHome}>{viewer ? <LayoutDashboard aria-hidden="true" /> : <Home aria-hidden="true" />}<span>{viewer ? 'Dashboard' : 'Today'}</span></button>
      <button type="button" onClick={() => toast.success('Search opens here.')}><Search aria-hidden="true" /><span>Search</span></button>
      {!viewer && <button type="button" className="team-bottom__new" onClick={() => toast.success('+ New: lead, deal, task, invoice, expense or ticket.')}><Plus aria-hidden="true" /><span>New</span></button>}
      <button type="button" onClick={() => toast.success('5 unread notifications.')}><Bell aria-hidden="true" /><span>Alerts</span></button>
      <button type="button" onClick={() => setNavOpen(true)}><MenuIcon aria-hidden="true" /><span>Menu</span></button>
    </nav>
  );
}

/** Design: StateNoAccess. Shown when a role opens a page it cannot use. */
export function NoAccess({ path }: { path: string }) {
  const { role } = useTeam();
  const home = role === 'viewer' ? '/dashboard' : '/today';
  return (
    <TeamShell active="">
      <div className="team-noaccess">
        <h1>This page isn&apos;t available</h1>
        <p>It may have been deleted or moved, or your role doesn&apos;t include it. If someone sent you this link, ask them or Ayesha Khan (Owner) for access.</p>
        <code>coconutstudio.coconutos.app{path}</code>
        <a className="cos-btn cos-btn--primary cos-btn--md" href={`#${home}`}>Back to {role === 'viewer' ? 'Dashboard' : 'Today'}</a>
      </div>
    </TeamShell>
  );
}

/** Small "Read only" line for pages a role can only view. */
export function ReadOnlyNote({ children }: { children: React.ReactNode }) {
  return <p className="team-readonly">{children}</p>;
}
