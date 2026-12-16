import * as React from 'react';
import { ChevronLeft, Search, Sparkles } from 'lucide-react';
import { cn } from '../lib/cn';
import { PoweredByCoconut } from '../brand/Brand';

/**
 * Client portal layout. The portal leads with the AGENCY's brand (the workspace). Coconut OS signs only
 * in a quiet "Powered by Coconut OS" footer at the bottom of every client page (decided 2 Dec 2026).
 *
 * Phone (< 768 px): white header, page content, 4-tab bar at the bottom.
 * Desktop (≥ 768 px): 72 px header with inline nav, search, Ask and account; content up to 1280 px, centred.
 */

export interface PortalBrand {
  /** "Coconut Studio" */
  name: string;
  /** Letter on the logo tile. Defaults to the first letter of name. */
  initial?: string;
  /** Optional logo image. Replaces the letter tile. */
  logoSrc?: string;
  /**
   * The agency's colour, as #RRGGBB. It shows in two places only: behind the letter tile (when there is no logo)
   * and as the band on DocumentHeader (invoices, quotes, contracts, receipts). Buttons, links, selected states,
   * status, progress, charts and AI keep Coconut OS colours so every portal stays readable.
   */
  color?: string;
}

const HEX = /^#[0-9a-f]{6}$/i;

/** The agency colour if it is a valid #RRGGBB, else undefined. */
export function agencyColor(color?: string): string | undefined {
  return color && HEX.test(color) ? color.toUpperCase() : undefined;
}

function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
}

/** Contrast ratio between two #RRGGBB colours. */
export function contrastRatio(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m) as [number, number];
  return (x + 0.05) / (y + 0.05);
}

/** Ink or white, whichever reads better on the agency colour. */
export function textOnAgencyColor(color: string): '#0B0B0A' | '#FFFFFF' {
  return contrastRatio(color, '#0B0B0A') >= contrastRatio(color, '#FFFFFF') ? '#0B0B0A' : '#FFFFFF';
}

export interface PortalUser {
  name: string;
  initials: string;
  /** "Client Admin" or "Client". Admins get the dark avatar, others the grey one. */
  role: string;
  isAdmin?: boolean;
}

export interface PortalNavItem {
  key: string;
  label: string;
  href: string;
}

/** Default tabs from the design: Home · Projects · Invoices · Support. */
export const PORTAL_NAV: Array<Omit<PortalNavItem, 'href'>> = [
  { key: 'home', label: 'Home' },
  { key: 'projects', label: 'Projects' },
  { key: 'invoices', label: 'Invoices' },
  { key: 'support', label: 'Support' },
];

export function portalNav(href: (key: string) => string): PortalNavItem[] {
  return PORTAL_NAV.map((n) => ({ ...n, href: href(n.key) }));
}

export function BrandMark({ brand, size = 32 }: { brand: PortalBrand; size?: 32 | 34 }) {
  if (brand.logoSrc) return <img className="cos-p-logo" src={brand.logoSrc} alt="" width={size} height={size} style={{ borderRadius: size === 34 ? 10 : 9 }} />;
  const tint = agencyColor(brand.color);
  return (
    <span className={cn('cos-p-logo', size === 34 && 'cos-p-logo--lg')} aria-hidden="true" style={tint ? { background: tint, color: textOnAgencyColor(tint) } : undefined}>
      {brand.initial ?? brand.name.charAt(0).toUpperCase()}
    </span>
  );
}

export interface DocumentHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  brand: PortalBrand;
  /** "Invoice", "Quote", "Contract", "Receipt" */
  title: React.ReactNode;
  /** "INV-0142" */
  number?: string;
  /** "Issued 1 Dec 2026 · due 15 Dec 2026" */
  meta?: React.ReactNode;
}

/** Header of a document the agency sends (invoice, quote, contract, receipt). The band carries the agency colour; ink when none is set. */
export function DocumentHeader({ brand, title, number, meta, className, ...rest }: DocumentHeaderProps) {
  const tint = agencyColor(brand.color);
  return (
    <header className={cn('cos-p-doc', className)} {...rest}>
      <span className="cos-p-doc__band" aria-hidden="true" style={tint ? { background: tint } : undefined} />
      <div className="cos-p-doc__row">
        <span className="cos-p-doc__brand">
          <BrandMark brand={brand} />
          <strong>{brand.name}</strong>
        </span>
        <span className="cos-p-doc__title">
          <strong>{title}</strong>
          {number && <span className="cos-mono">{number}</span>}
        </span>
      </div>
      {meta && <p className="cos-p-meta">{meta}</p>}
    </header>
  );
}

export interface PortalShellProps extends React.HTMLAttributes<HTMLDivElement> {
  brand: PortalBrand;
  /** Client company. Shown as "Client portal · {clientName}". */
  clientName?: string;
  user?: PortalUser;
  nav?: PortalNavItem[];
  /** Key of the current tab. */
  active?: string;
  /** Link to account and settings. */
  accountHref?: string;
  /** Opens portal search (desktop). Omit to hide search. */
  onSearch?: () => void;
  /** Link or handler for the AI assistant (desktop "Ask"). */
  askHref?: string;
  onAsk?: () => void;
  /** Router link component, e.g. Next.js Link. */
  linkAs?: React.ElementType;
  /** Hide the bottom tab bar (sub pages, threads). */
  hideTabBar?: boolean;
  /** Replaces the phone header (sub pages use <SubPageHeader>). */
  phoneHeader?: React.ReactNode;
  /** Sticky bar at the bottom of the phone screen (replaces the tab bar). */
  actionBar?: React.ReactNode;
  /** The "Powered by Coconut OS" footer. On by default; pass false only for embedded previews. */
  poweredBy?: boolean;
  children: React.ReactNode;
}

export function PortalShell({ brand, clientName, user, nav = [], active, accountHref = '#', onSearch, askHref, onAsk, linkAs: Link = 'a', hideTabBar, phoneHeader, actionBar, poweredBy = true, children, className, ...rest }: PortalShellProps) {
  return (
    <div className={cn('cos-p-shell', className)} {...rest}>
      <a href="#cos-p-main" className="cos-skip-link">
        Skip to content
      </a>
      <div className="cos-p-shell__phone-header">{phoneHeader ?? <PortalHeader brand={brand} clientName={clientName} user={user} accountHref={accountHref} linkAs={Link} />}</div>
      <PortalDesktopNav className="cos-p-shell__desktop-header" brand={brand} clientName={clientName} user={user} nav={nav} active={active} accountHref={accountHref} onSearch={onSearch} askHref={askHref} onAsk={onAsk} linkAs={Link} />
      <main id="cos-p-main" className="cos-p-shell__main" tabIndex={-1}>
        {children}
        {poweredBy && <PoweredByCoconut className="cos-p-shell__powered" />}
      </main>
      {actionBar}
      {!hideTabBar && !actionBar && nav.length > 0 && <PortalTabBar className="cos-p-shell__tabbar" nav={nav} active={active} linkAs={Link} />}
    </div>
  );
}

export interface PortalHeaderProps extends React.HTMLAttributes<HTMLElement> {
  brand: PortalBrand;
  clientName?: string;
  user?: PortalUser;
  accountHref?: string;
  linkAs?: React.ElementType;
  /** Right side instead of the avatar: "Download PDF", "اردو" toggle, "PDF". */
  end?: React.ReactNode;
}

/** Phone header: agency logo and name, "Client portal · {client}", avatar on the right. Also used on pay, quote, sign and review pages (no client line, `end` slot instead of avatar). */
export function PortalHeader({ brand, clientName, user, accountHref = '#', linkAs: Link = 'a', end, className, ...rest }: PortalHeaderProps) {
  return (
    <header className={cn('cos-p-header', className)} {...rest}>
      <div className="cos-p-brand">
        <BrandMark brand={brand} />
        <span className="cos-p-brand__text">
          <strong>{brand.name}</strong>
          {clientName && <span className="cos-p-brand__sub">Client portal · {clientName}</span>}
        </span>
      </div>
      {end ??
        (user && (
          <Link href={accountHref} className={cn('cos-p-avatar', !user.isAdmin && 'cos-p-avatar--member')} aria-label={`Your account: ${user.name}`}>
            {user.initials}
          </Link>
        ))}
    </header>
  );
}

export interface PortalTabBarProps extends React.HTMLAttributes<HTMLElement> {
  nav: PortalNavItem[];
  active?: string;
  linkAs?: React.ElementType;
}

/** Phone bottom tabs. Text only, no icons, no indicator bar (as designed). */
export function PortalTabBar({ nav, active, linkAs: Link = 'a', className, ...rest }: PortalTabBarProps) {
  return (
    <nav aria-label="Portal" className={cn('cos-p-tabbar', className)} style={{ gridTemplateColumns: `repeat(${nav.length}, minmax(0, 1fr))` }} {...rest}>
      {nav.map((n) => (
        <Link key={n.key} href={n.href} className="cos-p-tabbar__item" aria-current={n.key === active ? 'page' : undefined}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}

export interface PortalDesktopNavProps extends React.HTMLAttributes<HTMLElement> {
  brand: PortalBrand;
  clientName?: string;
  user?: PortalUser;
  nav: PortalNavItem[];
  active?: string;
  accountHref?: string;
  onSearch?: () => void;
  searchPlaceholder?: string;
  askHref?: string;
  onAsk?: () => void;
  linkAs?: React.ElementType;
}

export function PortalDesktopNav({ brand, clientName, user, nav, active, accountHref = '#', onSearch, searchPlaceholder = 'Search your projects, files and invoices', askHref, onAsk, linkAs: Link = 'a', className, ...rest }: PortalDesktopNavProps) {
  return (
    <header className={cn('cos-p-dnav', className)} {...rest}>
      <div className="cos-p-dnav__inner">
        <div className="cos-p-brand">
          <BrandMark brand={brand} size={34} />
          <span className="cos-p-brand__text">
            <strong>{brand.name}</strong>
            {clientName && <span className="cos-p-brand__sub">Client portal · {clientName}</span>}
          </span>
        </div>
        <nav aria-label="Portal" className="cos-p-dnav__links">
          {nav.map((n) => (
            <Link key={n.key} href={n.href} className="cos-p-dnav__link" aria-current={n.key === active ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        {onSearch ? (
          <button type="button" className="cos-p-dnav__search" onClick={onSearch} aria-label={searchPlaceholder}>
            <Search aria-hidden="true" />
            <span>{searchPlaceholder}</span>
          </button>
        ) : (
          <span className="cos-p-dnav__spacer" />
        )}
        {(askHref || onAsk) &&
          (askHref ? (
            <Link href={askHref} className="cos-p-dnav__ask">
              <Sparkles aria-hidden="true" /> Ask
            </Link>
          ) : (
            <button type="button" className="cos-p-dnav__ask" onClick={onAsk}>
              <Sparkles aria-hidden="true" /> Ask
            </button>
          ))}
        {user && (
          <Link href={accountHref} className="cos-p-dnav__account" aria-label={`Your account and settings: ${user.name}, ${user.role}`}>
            <span className={cn('cos-p-avatar cos-p-avatar--sm', !user.isAdmin && 'cos-p-avatar--member')} aria-hidden="true">
              {user.initials}
            </span>
            <span className="cos-p-dnav__who">
              <strong>{user.name}</strong>
              <span>{user.role}</span>
            </span>
          </Link>
        )}
      </div>
    </header>
  );
}

export interface PortalPageHeaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  title: React.ReactNode;
  /** Right on desktop, under the title on phone: "Tuesday 1 Dec 2026". */
  aside?: React.ReactNode;
  back?: React.ReactNode;
  eyebrow?: React.ReactNode;
  description?: React.ReactNode;
}

/** Page title: 24 px on phone, 28 px on desktop, Geist. */
export function PortalPageHeader({ title, aside, back, eyebrow, description, className, ...rest }: PortalPageHeaderProps) {
  return (
    <div className={cn('cos-p-title', className)} {...rest}>
      {back}
      {eyebrow && <span className="cos-p-eyebrow">{eyebrow}</span>}
      <div className="cos-p-title__row">
        <h1>{title}</h1>
        {aside && <span className="cos-p-title__aside">{aside}</span>}
      </div>
      {description && <p className="cos-p-title__desc">{description}</p>}
    </div>
  );
}

export interface BackLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  linkAs?: React.ElementType;
}

/** "‹ Projects" back link, 40 px tall. */
export function BackLink({ linkAs: Link = 'a', className, children, ...rest }: BackLinkProps) {
  return (
    <Link className={cn('cos-p-back', className)} {...rest}>
      <ChevronLeft aria-hidden="true" />
      {children}
    </Link>
  );
}

export interface SubPageHeaderProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  /** Back target. Use with backLabel. */
  backHref?: string;
  onBack?: () => void;
  backLabel?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  end?: React.ReactNode;
  linkAs?: React.ElementType;
}

/** Phone sub-page / thread header: 44 px back button, title, optional subtitle and end slot. */
export function SubPageHeader({ backHref, onBack, backLabel = 'Back', title, subtitle, end, linkAs: Link = 'a', className, ...rest }: SubPageHeaderProps) {
  const backEl = backHref ? (
    <Link href={backHref} className="cos-p-subhead__back" aria-label={title ? backLabel : undefined}>
      <ChevronLeft aria-hidden="true" />
      {!title && <span>{backLabel}</span>}
    </Link>
  ) : onBack ? (
    <button type="button" onClick={onBack} className="cos-p-subhead__back" aria-label={title ? backLabel : undefined}>
      <ChevronLeft aria-hidden="true" />
      {!title && <span>{backLabel}</span>}
    </button>
  ) : null;
  return (
    <header className={cn('cos-p-subhead', className)} {...rest}>
      {backEl}
      {title && (
        <span className="cos-p-subhead__text">
          <strong>{title}</strong>
          {subtitle && <span>{subtitle}</span>}
        </span>
      )}
      <span className="cos-p-subhead__end">{end}</span>
    </header>
  );
}

export interface PortalSectionProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> {
  title: React.ReactNode;
  /** "· 3" in amber after the title, or a pill on desktop. */
  count?: React.ReactNode;
  /** Right link: "All invoices". */
  action?: React.ReactNode;
}

/** Section with a 16 px heading and an optional amber count and right link. */
export function PortalSection({ title, count, action, className, children, ...rest }: PortalSectionProps) {
  const id = React.useId();
  return (
    <section className={cn('cos-p-section', className)} aria-labelledby={id} {...rest}>
      <div className="cos-p-section__head">
        <h2 id={id}>
          {title}
          {count != null && <span className="cos-p-section__count"> · {count}</span>}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export interface StickyActionBarProps extends React.HTMLAttributes<HTMLDivElement> {
  /** row: status text left, one button right ("1 field left" + "Next field"). column: stacked full-width buttons. */
  layout?: 'row' | 'column';
  /** Text on the left in row layout. */
  status?: React.ReactNode;
}

/** White bar fixed to the bottom of phone pages (sign, review, quote). */
export function StickyActionBar({ layout = 'column', status, className, children, ...rest }: StickyActionBarProps) {
  return (
    <div className={cn('cos-p-actionbar', `cos-p-actionbar--${layout}`, className)} {...rest}>
      {status && <div className="cos-p-actionbar__status">{status}</div>}
      {children}
    </div>
  );
}

/** Two columns on desktop (2 : 1), one on phone. */
export function PortalColumns({ main, side, className }: { main: React.ReactNode; side: React.ReactNode; className?: string }) {
  return (
    <div className={cn('cos-p-cols', className)}>
      <div className="cos-p-cols__main">{main}</div>
      <div className="cos-p-cols__side">{side}</div>
    </div>
  );
}

/** Centred column for public pages (pay, quote, sign, review): 390 px phone design, max 560 on desktop. */
/** Every public page ends with the quiet "Powered by Coconut OS" footer; pass `poweredBy={false}` only for embedded previews. */
export function PublicPage({ header, children, actionBar, footer, poweredBy = true, className }: { header: React.ReactNode; children: React.ReactNode; actionBar?: React.ReactNode; footer?: React.ReactNode; poweredBy?: boolean; className?: string }) {
  return (
    <div className={cn('cos-p-public', className)}>
      {header}
      <main className="cos-p-public__main">{children}</main>
      {footer && <footer className="cos-p-public__footer">{footer}</footer>}
      {poweredBy && <PoweredByCoconut className="cos-p-public__powered" />}
      {actionBar}
    </div>
  );
}
