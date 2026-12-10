import Link from 'next/link';
import { Download, Plus, Send } from 'lucide-react';
import { CodeBlock } from '@/components/CodeBlock';
import { Frame } from '@/components/Preview';
import { SiteHeader } from '@/components/SiteHeader';
import { HeroDemo } from '@/components/HeroDemo';
import { registry } from '@/lib/registry';

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero">
          <div className="hero__text">
            <p className="eyebrow">Coconut OS design system · v0.1</p>
            <h1>Build the team app and the client portal from one kit.</h1>
            <p className="lead">
              Tokens, formatting rules and 150 React components, copied from the Coconut OS design boards. Phone-first portal
              pages, PKR-first money, 24-hour times, and accessibility built in.
            </p>
            <div className="hero__cta">
              <Link href="/docs" className="cos-btn cos-btn--primary cos-btn--lg">Get started</Link>
              <Link href="/docs/components" className="cos-btn cos-btn--secondary cos-btn--lg">Browse components</Link>
            </div>
            <CodeBlock lang="bash" code="pnpm add github:Hypercodding/coconutos-ui#v0.1.0" />
          </div>
          <div className="hero__demo"><HeroDemo /></div>
        </section>

        <section className="stats" aria-label="In the package">
          <div><strong>93</strong><span>team app components</span></div>
          <div><strong>57</strong><span>client portal components</span></div>
          <div><strong>1</strong><span>token source for CSS, Tailwind and JSON</span></div>
          <div><strong>53</strong><span>tests, with axe accessibility checks</span></div>
        </section>

        <section className="band">
          <div className="band__text">
            <p className="eyebrow">Client portal</p>
            <h2>Phone-first pages your clients open from WhatsApp.</h2>
            <p>Pay, quote, sign and review pages need no account. They show the agency&apos;s brand, use the client&apos;s words (&ldquo;Was due 24 Nov&rdquo;, &ldquo;Being checked&rdquo;) and only offer what that person is allowed to do.</p>
            <Link href="/docs/portal">See every portal screen →</Link>
          </div>
          <div className="band__phones">
            <Frame path="/examples/invoices" width={390} height={700} title="Pay an invoice" />
            <Frame path="/examples/portal-shell" width={390} height={700} title="Portal home" />
          </div>
        </section>

        <section className="features">
          <Feature title="Money and dates done once" href="/docs/formatting">
            <code>formatMoney(240000, &apos;PKR&apos;)</code> → PKR 240,000. Server-safe helpers for money, due dates, 24-hour times and masked phones.
          </Feature>
          <Feature title="Colour that means something" href="/docs/tokens">
            Green is money in and progress. Violet only ever means AI wrote it. Red is wrong or overdue. Amber is waiting.
          </Feature>
          <Feature title="Accessible by default" href="/docs/components/dialog">
            Labels, visible focus, focus traps, announced errors and toasts, Cancel focused first on danger confirmations.
          </Feature>
          <Feature title="Works with Next.js" href="/docs">
            Client components with <code>&apos;use client&apos;</code> built in, <code>linkAs</code> for your router, Tailwind v4 theme if you want it.
          </Feature>
          <Feature title="Right to left" href="/docs">
            Logical properties throughout. Pass <code>dir=&quot;rtl&quot;</code> for Urdu and Arabic pages.
          </Feature>
          <Feature title="Decisions written down" href="/docs/guides/decisions">
            Where the boards disagreed or left a gap, the choice and the reason are in one place.
          </Feature>
        </section>

        <section className="all-components">
          <h2>{registry.length} documented groups</h2>
          <div className="pill-cloud">
            {registry.map((e) => <Link key={e.slug} href={`/docs/components/${e.slug}`}>{e.name}</Link>)}
          </div>
        </section>
      </main>
      <footer className="site-footer">
        <span>Coconut UI · private to Coconut OS</span>
        <span className="footer-icons" aria-hidden="true"><Send /><Plus /><Download /></span>
      </footer>
    </>
  );
}

function Feature({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="feature">
      <strong>{title}</strong>
      <span>{children}</span>
    </Link>
  );
}
