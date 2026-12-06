import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CodeBlock } from '@/components/CodeBlock';
import { Preview } from '@/components/Preview';
import { PropsTable } from '@/components/PropsTable';
import { bySlug, registry } from '@/lib/registry';

export const dynamicParams = false;

export function generateStaticParams() {
  return registry.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const e = bySlug((await params).slug);
  return { title: e?.name, description: e?.summary };
}

const md = (s: string) => s.split(/(`[^`]+`)/).map((part, i) => (part.startsWith('`') ? <code key={i}>{part.slice(1, -1)}</code> : part));

export default async function ComponentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const entry = bySlug(slug);
  if (!entry) notFound();
  const i = registry.indexOf(entry);
  const prev = registry[i - 1];
  const next = registry[i + 1];

  return (
    <article className="prose">
      <p className="eyebrow">{entry.group}</p>
      <h1>{entry.name}</h1>
      <p className="lead">{entry.summary}</p>

      <Preview slug={entry.slug} label={entry.name} frame={entry.frame} />

      <h2>Import</h2>
      <CodeBlock code={`import { ${entry.exports.join(', ')} } from '${entry.from}';`} />

      {entry.guidance && (
        <>
          <h2>Rules</h2>
          <ul>{entry.guidance.map((g) => <li key={g}>{md(g)}</li>)}</ul>
        </>
      )}

      {entry.props.length > 0 && (
        <>
          <h2>Props</h2>
          <p className="muted small">Generated from the TypeScript source. <span className="req">*</span> means required.</p>
          {entry.props.map((p) => <PropsTable key={p} name={p} />)}
        </>
      )}

      <nav className="pager" aria-label="Next and previous">
        {prev ? <Link href={`/docs/components/${prev.slug}`}>← {prev.name}</Link> : <span />}
        {next ? <Link href={`/docs/components/${next.slug}`}>{next.name} →</Link> : <span />}
      </nav>
    </article>
  );
}
