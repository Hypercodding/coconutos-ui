'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GROUPS, registry } from '@/lib/registry';

const START: Array<{ href: string; label: string; sub?: boolean }> = [
  { href: '/docs', label: 'Get started' },
  { href: '/docs/tokens', label: 'Tokens' },
  { href: '/docs/formatting', label: 'Formatting' },
  { href: '/docs/portal', label: 'Client portal' },
  { href: '/docs/portal/flow', label: 'Portal flow', sub: true },
  { href: '/docs/portal/designs', label: 'Screen designs', sub: true },
  { href: '/docs/portal/prototype', label: 'Prototype', sub: true },
  { href: '/docs/team', label: 'Team app' },
  { href: '/docs/team/flow', label: 'Team app flow', sub: true },
  { href: '/docs/team/designs', label: 'Screen designs', sub: true },
  { href: '/docs/team/prototype', label: 'Prototype', sub: true },
  { href: '/docs/guides/portal', label: 'Portal guide' },
  { href: '/docs/guides/components', label: 'Component reference' },
  { href: '/docs/guides/decisions', label: 'Design decisions' },
  { href: '/docs/guides/contributing', label: 'Contributing' },
  { href: '/docs/guides/releasing', label: 'Releasing' },
];

export function DocsNav() {
  const path = usePathname();
  const link = (href: string, label: string, sub?: boolean) => (
    <li key={href} className={sub ? 'docs-nav__sub' : undefined}>
      <Link href={href} aria-current={path === href ? 'page' : undefined}>{label}</Link>
    </li>
  );
  return (
    <nav className="docs-nav" aria-label="Documentation">
      <div className="docs-nav__group">
        <h2>Overview</h2>
        <ul>{START.map((s) => link(s.href, s.label, s.sub))}</ul>
      </div>
      <Link href="/docs/components" className="docs-nav__top" aria-current={path === '/docs/components' ? 'page' : undefined}>All components</Link>
      {GROUPS.map((g) => (
        <div className="docs-nav__group" key={g}>
          <h2>{g}</h2>
          <ul>{registry.filter((e) => e.group === g).map((e) => link(`/docs/components/${e.slug}`, e.name))}</ul>
        </div>
      ))}
    </nav>
  );
}
