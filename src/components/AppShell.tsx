import * as React from 'react';
import {
  Bell,
  Building2,
  ChevronRight,
  ChevronsUpDown,
  Columns3,
  Filter,
  Menu as MenuIcon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { cn } from '../lib/cn';
import { Tooltip } from './Tooltip';

export interface AppShellProps extends React.HTMLAttributes<HTMLDivElement> {
  sidebar: React.ReactNode;
  topbar?: React.ReactNode;
  /** Workspace banners, full width under the top bar. */
  banner?: React.ReactNode;
  children: React.ReactNode;
  /** Start with the side menu as a 64 px icon rail (read it from a cookie so the first paint is right). */
  defaultCollapsed?: boolean;
  /** Called when someone collapses or expands the side menu: store the choice per person. */
  onCollapsedChange?: (collapsed: boolean) => void;
}

/**
 * Team app layout: 248 px side menu that collapses to a 64 px icon rail (button or ⌘\),
 * 56 px top bar, content up to 1280 px (not centred). The side menu and the page scroll
 * separately. Below 1024 px the side menu becomes a drawer opened from the top bar's menu button.
 */
export function AppShell({ sidebar, topbar, banner, children, className, defaultCollapsed = false, onCollapsedChange, ...rest }: AppShellProps) {
  const [navOpen, setNavOpen] = React.useState(false);
  const [collapsed, setCollapsedState] = React.useState(defaultCollapsed);
  const latest = React.useRef({ collapsed, onCollapsedChange });
  latest.current = { collapsed, onCollapsedChange };
  const setCollapsed = React.useCallback((v: boolean) => {
    setCollapsedState(v);
    latest.current.onCollapsedChange?.(v);
  }, []);
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '\\' || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      e.preventDefault();
      setCollapsed(!latest.current.collapsed);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setCollapsed]);
  const value = React.useMemo(() => ({ navOpen, setNavOpen, collapsed, setCollapsed }), [navOpen, collapsed, setCollapsed]);
  return (
    <ShellContext.Provider value={value}>
      <div className={cn('cos-shell', navOpen && 'cos-shell--nav-open', collapsed && 'cos-shell--collapsed', className)} {...rest}>
        <a href="#cos-main" className="cos-skip-link">
          Skip to content
        </a>
        <aside className="cos-shell__sidebar">{sidebar}</aside>
        {navOpen && <div className="cos-shell__scrim" onClick={() => setNavOpen(false)} aria-hidden="true" />}
        <div className="cos-shell__body">
          {topbar}
          {banner && <div className="cos-shell__banner">{banner}</div>}
          <main id="cos-main" className="cos-shell__main" tabIndex={-1}>
            {children}
          </main>
        </div>
      </div>
    </ShellContext.Provider>
  );
}

interface ShellState {
  navOpen: boolean;
  setNavOpen: (v: boolean) => void;
  /** Side menu shown as the icon rail (desktop only; the phone drawer is always full). */
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}
const ShellContext = React.createContext<ShellState>({ navOpen: false, setNavOpen: () => {}, collapsed: false, setCollapsed: () => {} });
/** Open/close the mobile side menu, or collapse the desktop one, from anywhere inside <AppShell>. */
export const useAppShell = () => React.useContext(ShellContext);

export interface NavItem {
  key: string;
  label: string;
  href: string;
  icon?: React.ReactNode;
  /** Small grey note after the label for limited access: "own", "view", "assigned", "team". */
  scope?: string;
  /** Amber count on the right (Approvals 9). On the icon rail it becomes a dot. */
  count?: number;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface SidebarProps extends React.HTMLAttributes<HTMLElement> {
  groups: NavGroup[];
  /** key of the current page. */
  active?: string;
  /** Top slot, same height as the top bar: <WorkspaceSwitcher> or a back link. */
  header?: React.ReactNode;
  /** Under the header, above the groups: a title or a search box. Hidden on the icon rail. */
  top?: React.ReactNode;
  /** Pinned to the bottom: <SidebarAccount> in a <Menu>. */
  footer?: React.ReactNode;
  /** Pages that are not built yet. They sit in one closed "Coming soon" group, never as links. */
  soon?: Array<{ key: string; label: string }>;
  soonLabel?: string;
  /** Offer the icon rail. Default true; a settings menu passes false and always shows in full. */
  collapsible?: boolean;
  /** Accessible name of the menu. Default "Main". */
  label?: string;
  /** Render links with your router (Next.js Link). Receives href, className, aria-current, children. */
  linkAs?: React.ElementType;
}

/**
 * Side menu. Empty groups are dropped; items a role can't use should not be passed (see navForRole).
 * The header and footer stay put while the groups scroll on their own.
 */
export function Sidebar({ groups, active, header, top, footer, soon = [], soonLabel = 'Coming soon', collapsible = true, label = 'Main', linkAs: Link = 'a', className, ...rest }: SidebarProps) {
  const { setNavOpen, collapsed: shellCollapsed, setCollapsed } = useAppShell();
  const collapsed = collapsible && shellCollapsed;
  const [soonOpen, setSoonOpen] = React.useState(false);
  const soonId = React.useId();
  return (
    <nav aria-label={label} className={cn('cos-sidebar', collapsed && 'cos-sidebar--collapsed', className)} {...rest}>
      <div className="cos-sidebar__head">
        <div className="cos-sidebar__header">{header}</div>
        <button type="button" className="cos-sidebar__close" aria-label="Close menu" onClick={() => setNavOpen(false)}>
          <X aria-hidden="true" />
        </button>
        {collapsible && !collapsed && (
          <Tooltip content="Collapse menu" shortcut="⌘\">
            <button type="button" className="cos-sidebar__toggle" aria-label="Collapse menu" aria-keyshortcuts="Meta+Backslash Control+Backslash" onClick={() => setCollapsed(true)}>
              <PanelLeftClose aria-hidden="true" />
            </button>
          </Tooltip>
        )}
      </div>
      {collapsed && (
        <div className="cos-sidebar__expand">
          <Tooltip content="Expand menu" shortcut="⌘\" side="right">
            <button type="button" className="cos-sidebar__toggle" aria-label="Expand menu" aria-keyshortcuts="Meta+Backslash Control+Backslash" onClick={() => setCollapsed(false)}>
              <PanelLeftOpen aria-hidden="true" />
            </button>
          </Tooltip>
        </div>
      )}
      <div className="cos-sidebar__body">
        {top && !collapsed && <div className="cos-sidebar__top">{top}</div>}
        {groups
          .filter((g) => g.items.length > 0)
          .map((g) => (
            <div key={g.label} role="group" aria-label={g.label} className="cos-sidebar__group">
              <div className="cos-sidebar__label" aria-hidden="true">
                {g.label}
              </div>
              {g.items.map((it) => {
                const current = it.key === active;
                const link = (
                  <Link key={it.key} href={it.href} className={cn('cos-sidebar__item', current && 'cos-sidebar__item--active')} aria-current={current ? 'page' : undefined} onClick={() => setNavOpen(false)}>
                    <span className="cos-sidebar__item-main">
                      {it.icon && <span className="cos-sidebar__icon">{it.icon}</span>}
                      <span className="cos-sidebar__text">{it.label}</span>
                      {it.scope && <span className="cos-sidebar__scope">{it.scope}</span>}
                    </span>
                    {it.count ? (
                      <span className="cos-sidebar__count cos-num" aria-label={`${it.count} waiting`}>
                        <span className="cos-sidebar__count-num">{it.count}</span>
                      </span>
                    ) : null}
                  </Link>
                );
                return collapsed ? (
                  <Tooltip key={it.key} content={it.count ? `${it.label} · ${it.count}` : it.label} side="right">
                    {link}
                  </Tooltip>
                ) : (
                  link
                );
              })}
            </div>
          ))}
        {soon.length > 0 && !collapsed && (
          <div className="cos-sidebar__soon">
            <button type="button" className="cos-sidebar__soon-toggle" aria-expanded={soonOpen} aria-controls={soonId} onClick={() => setSoonOpen(!soonOpen)}>
              <ChevronRight aria-hidden="true" className="cos-sidebar__soon-chevron" />
              <span className="cos-sidebar__soon-label">{soonLabel}</span>
              <span className="cos-sidebar__soon-count cos-num">{soon.length}</span>
            </button>
            {soonOpen && (
              <ul id={soonId} className="cos-sidebar__soon-list">
                {soon.map((s) => (
                  <li key={s.key} className="cos-sidebar__soon-item">
                    {s.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      {footer && <div className="cos-sidebar__footer">{footer}</div>}
    </nav>
  );
}

/** Icons for the team app's menu keys (the same set on every surface). */
export const NAV_ICONS: Record<string, React.ReactNode> = {
  today: <Sun aria-hidden="true" />,
  leads: <Filter aria-hidden="true" />,
  deals: <Columns3 aria-hidden="true" />,
  clients: <Building2 aria-hidden="true" />,
  settings: <Settings aria-hidden="true" />,
};

export interface SidebarAccountProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  initials: string;
  name: string;
  /** Role or email under the name: "Owner". */
  detail?: string;
}

/** Account button pinned to the bottom of the side menu. Wrap it in a <Menu>. On the icon rail only the avatar shows. */
export const SidebarAccount = React.forwardRef<HTMLButtonElement, SidebarAccountProps>(function SidebarAccount({ initials, name, detail, className, ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={cn('cos-sidebar-account', className)} aria-label={`Your account: ${name}${detail ? `, ${detail}` : ''}`} {...rest}>
      <span className="cos-sidebar-account__avatar" aria-hidden="true">
        {initials}
      </span>
      <span className="cos-sidebar-account__text" aria-hidden="true">
        <span className="cos-sidebar-account__name">{name}</span>
        {detail && <span className="cos-sidebar-account__detail">{detail}</span>}
      </span>
      <ChevronsUpDown aria-hidden="true" className="cos-sidebar-account__chevron" />
    </button>
  );
});

export interface WorkspaceSwitcherProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  name: string;
  /** "Pro trial · 9 days left" (Owner/Admin) or "coconutstudio.coconutos.app" (others). */
  subline?: string;
  initial?: string;
}

/** Workspace button at the top of the side menu. Wrap it in a <Menu> to open the workspace list. */
export const WorkspaceSwitcher = React.forwardRef<HTMLButtonElement, WorkspaceSwitcherProps>(function WorkspaceSwitcher({ name, subline, initial, className, ...rest }, ref) {
  return (
    <button ref={ref} type="button" aria-label="Switch workspace" className={cn('cos-ws', className)} {...rest}>
      <span className="cos-ws__tile" aria-hidden="true">
        {initial ?? name.charAt(0).toUpperCase()}
      </span>
      <span className="cos-ws__text">
        <span className="cos-ws__name">{name}</span>
        {subline && <span className="cos-ws__sub">{subline}</span>}
      </span>
      <ChevronsUpDown aria-hidden="true" className="cos-ws__chevron" />
    </button>
  );
});

export interface TopBarProps extends React.HTMLAttributes<HTMLElement> {
  /** Opens the command palette / search. The field is a button, not a live input. */
  onSearch?: () => void;
  searchPlaceholder?: string;
  searchShortcut?: string;
  onAskAI?: () => void;
  /** Right-side slots before the avatar (help, notifications). */
  actions?: React.ReactNode;
  /** Account button (avatar wrapped in a <Menu>). */
  account?: React.ReactNode;
}

/** 56 px top bar: search, Ask AI, help, notifications (the account sits at the bottom of the side menu). */
export function TopBar({ onSearch, searchPlaceholder = 'Search clients, deals, invoices…', searchShortcut = '⌘K', onAskAI, actions, account, className, ...rest }: TopBarProps) {
  const { setNavOpen } = useAppShell();
  return (
    <header className={cn('cos-topbar', className)} {...rest}>
      <button type="button" className="cos-topbar__menu" aria-label="Open menu" onClick={() => setNavOpen(true)}>
        <MenuIcon aria-hidden="true" />
      </button>
      {onSearch && (
        <button type="button" className="cos-topbar__search" onClick={onSearch} aria-label="Search or jump to" aria-keyshortcuts="Meta+K Control+K">
          <Search aria-hidden="true" />
          <span className="cos-topbar__search-text">{searchPlaceholder}</span>
          <kbd className="cos-topbar__kbd">{searchShortcut}</kbd>
        </button>
      )}
      <span className="cos-topbar__spacer" />
      {onAskAI && (
        <button type="button" className="cos-btn cos-btn--ai cos-btn--md cos-topbar__ai" onClick={onAskAI}>
          <Sparkles aria-hidden="true" />
          <span className="cos-btn__label">Ask AI</span>
        </button>
      )}
      {actions}
      {account}
    </header>
  );
}

export interface NotificationButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  unread?: number;
}

export const NotificationButton = React.forwardRef<HTMLButtonElement, NotificationButtonProps>(function NotificationButton({ unread = 0, className, ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={cn('cos-topbar__icon', className)} aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'} {...rest}>
      <Bell aria-hidden="true" />
      {unread > 0 && <span className="cos-topbar__dot" aria-hidden="true" />}
    </button>
  );
});

export interface AccountButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  initials: string;
  /** "Ayesha Khan, Owner" */
  who: string;
  size?: 36 | 40;
}

export const AccountButton = React.forwardRef<HTMLButtonElement, AccountButtonProps>(function AccountButton({ initials, who, size = 40, className, ...rest }, ref) {
  return (
    <button ref={ref} type="button" className={cn('cos-account-btn', className)} style={{ width: size, height: size }} aria-label={`Your account: ${who}`} {...rest}>
      {initials}
    </button>
  );
});

export interface PageHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  /** Line under the title: "All clients · reminders run on −3, 0, +3, +7 and +14 days". */
  description?: React.ReactNode;
  /** Small line above the title: "Tuesday, 1 December". */
  eyebrow?: React.ReactNode;
  /** Back link above the title. */
  back?: React.ReactNode;
  /** Buttons on the right. Secondary first, primary last. */
  actions?: React.ReactNode;
}

/** Page title row: 24 px Geist title, actions on the right, wraps on narrow screens. */
export function PageHeader({ title, description, eyebrow, back, actions, className, ...rest }: PageHeaderProps) {
  return (
    <div className={cn('cos-page-header', className)} {...rest}>
      <div className="cos-page-header__text">
        {back}
        {eyebrow && <span className="cos-page-header__eyebrow">{eyebrow}</span>}
        <h1 className="cos-page-header__title">{title}</h1>
        {description && <span className="cos-page-header__desc">{description}</span>}
      </div>
      {actions && <div className="cos-page-header__actions">{actions}</div>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Role-aware navigation, from the design's Sidebar board.

export type Role = 'owner' | 'admin' | 'manager' | 'sales' | 'member' | 'finance' | 'support' | 'viewer';

export const NAV_STRUCTURE: Array<{ group: string; items: Array<{ key: string; label: string }> }> = [
  { group: 'Work', items: [{ key: 'today', label: 'Today' }, { key: 'dashboard', label: 'Dashboard' }, { key: 'approvals', label: 'Approvals' }, { key: 'calendar', label: 'Calendar' }] },
  { group: 'Sell', items: [{ key: 'leads', label: 'Leads' }, { key: 'deals', label: 'Deals' }, { key: 'clients', label: 'Clients' }, { key: 'quotes', label: 'Quotes' }, { key: 'contracts', label: 'Contracts' }] },
  { group: 'Deliver', items: [{ key: 'projects', label: 'Projects' }, { key: 'my-work', label: 'My work' }, { key: 'workload', label: 'Workload' }] },
  { group: 'Money', items: [{ key: 'invoices', label: 'Invoices' }, { key: 'receivables', label: 'Receivables' }, { key: 'expenses', label: 'Expenses' }] },
  { group: 'Support', items: [{ key: 'tickets', label: 'Tickets' }, { key: 'reports', label: 'Reports' }, { key: 'settings', label: 'Settings' }] },
];

/** Which items each role sees, with the scope note. Owner and Admin see everything with no note. */
export const ROLE_ACCESS: Record<Exclude<Role, 'owner' | 'admin'>, Record<string, string | true>> = {
  manager: { today: true, dashboard: true, approvals: true, calendar: true, leads: true, deals: true, clients: true, quotes: true, contracts: true, projects: true, 'my-work': true, workload: 'team', invoices: 'view', expenses: 'own', tickets: true, reports: 'team', settings: 'team' },
  sales: { today: true, dashboard: true, approvals: true, calendar: true, leads: true, deals: true, clients: true, quotes: true, contracts: true, projects: 'assigned', 'my-work': true, invoices: 'own clients', tickets: 'own clients', reports: 'own' },
  member: { today: true, dashboard: true, calendar: true, clients: 'assigned', projects: 'assigned', 'my-work': true, expenses: 'own', tickets: 'assigned', reports: 'own' },
  finance: { today: true, dashboard: true, approvals: true, calendar: true, deals: 'view', clients: 'view', quotes: 'view', contracts: 'view', invoices: true, receivables: true, expenses: true, tickets: 'billing', reports: 'finance', settings: 'money' },
  support: { today: true, dashboard: true, calendar: true, clients: true, projects: 'view', 'my-work': true, tickets: true, reports: 'support' },
  viewer: { dashboard: 'view', calendar: 'view', leads: 'view', deals: 'view', clients: 'view', quotes: 'view', contracts: 'view', projects: 'view', workload: 'view', invoices: 'view', receivables: 'view', tickets: 'view', reports: 'view' },
};

/**
 * Builds the side menu for a role.
 * @param href maps an item key to its URL, e.g. (k) => `/${k}`
 * @param counts badge counts by key, e.g. { approvals: 9, tickets: 3 }
 * @param icons optional icons by key
 */
export function navForRole(role: Role, href: (key: string) => string, counts: Record<string, number> = {}, icons: Record<string, React.ReactNode> = {}): NavGroup[] {
  const access = role === 'owner' || role === 'admin' ? null : ROLE_ACCESS[role];
  return NAV_STRUCTURE.map((g) => ({
    label: g.group,
    items: g.items
      .filter((it) => !access || it.key in access)
      .map((it) => {
        const a = access?.[it.key];
        return { key: it.key, label: it.label, href: href(it.key), scope: typeof a === 'string' ? a : undefined, count: counts[it.key], icon: icons[it.key] };
      }),
  })).filter((g) => g.items.length > 0);
}
