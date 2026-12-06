import Link from 'next/link';
import { GROUPS, registry } from '@/lib/registry';

export const metadata = { title: 'Components' };

export default function ComponentsPage() {
  return (
    <article className="prose prose--wide">
      <p className="eyebrow">Components</p>
      <h1>Every component</h1>
      <p className="lead">
        93 components for the team app and 57 for the client portal and public pages. Each page has a live example, the code
        for it, and every prop.
      </p>
      {GROUPS.map((g) => (
        <section key={g}>
          <h2>{g === 'Portal' ? 'Client portal' : g}</h2>
          <div className="card-grid">
            {registry.filter((e) => e.group === g).map((e) => (
              <Link key={e.slug} href={`/docs/components/${e.slug}`} className="doc-card">
                <strong>{e.name}</strong>
                <span>{e.summary}</span>
                <code>{e.exports.slice(0, 3).join(' · ')}{e.exports.length > 3 ? ' …' : ''}</code>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </article>
  );
}
