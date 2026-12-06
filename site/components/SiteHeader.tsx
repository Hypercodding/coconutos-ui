import Link from 'next/link';
import { Logo } from './Logo';

const links = [
  { href: '/docs', label: 'Get started' },
  { href: '/docs/tokens', label: 'Tokens' },
  { href: '/docs/components', label: 'Components' },
  { href: '/docs/portal', label: 'Client portal' },
  { href: '/docs/portal/prototype', label: 'Portal prototype' },
  { href: '/docs/team/prototype', label: 'Team prototype' },
  { href: '/docs/formatting', label: 'Formatting' },
];

export function SiteHeader({ current }: { current?: string }) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-brand">
          <Logo />
          <span>
            Coconut <b>UI</b>
          </span>
          <span className="site-version">v0.1</span>
        </Link>
        <nav aria-label="Site" className="site-nav">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={current === l.href ? 'page' : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <a className="site-gh" href="https://github.com/Hypercodding/coconutos-ui">
          GitHub
        </a>
      </div>
    </header>
  );
}
