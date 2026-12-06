import fs from 'node:fs';
import path from 'node:path';
import { notFound } from 'next/navigation';
import { marked } from 'marked';
import { highlight } from '@/lib/highlight';

const DOCS: Record<string, { file: string; title: string }> = {
  decisions: { file: 'DECISIONS.md', title: 'Design decisions' },
  contributing: { file: 'CONTRIBUTING.md', title: 'Contributing' },
  releasing: { file: 'RELEASING.md', title: 'Releasing' },
  portal: { file: 'PORTAL.md', title: 'Portal guide' },
  components: { file: 'COMPONENTS.md', title: 'Component reference' },
};

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(DOCS).map((doc) => ({ doc }));
}
export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }) {
  return { title: DOCS[(await params).doc]?.title };
}

const renderer = new marked.Renderer();
renderer.code = ({ text, lang }) => `<div class="code"><pre><code>${highlight(text, lang || 'tsx')}</code></pre></div>`;
renderer.table = function (token) {
  return `<div class="table-wrap">${marked.Renderer.prototype.table.call(this, token)}</div>`;
};
// Links between the markdown files become site links.
renderer.link = function (token) {
  const map: Record<string, string> = Object.fromEntries(Object.entries(DOCS).map(([k, v]) => [v.file, `/docs/guides/${k}`]));
  const href = map[token.href.replace(/^(\.\/|docs\/)/, '')] ?? token.href;
  return marked.Renderer.prototype.link.call(this, { ...token, href });
};

export default async function GuidePage({ params }: { params: Promise<{ doc: string }> }) {
  const doc = DOCS[(await params).doc];
  if (!doc) notFound();
  const src = fs.readFileSync(path.join(process.cwd(), '..', 'docs', doc.file), 'utf8');
  const html = await marked.parse(src, { renderer, gfm: true });
  return <article className="prose markdown" dangerouslySetInnerHTML={{ __html: html }} />;
}
