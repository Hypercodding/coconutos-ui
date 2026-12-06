import { notFound } from 'next/navigation';
import { demos } from '@/demos';

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(demos).map((slug) => ({ slug }));
}

export const metadata = { robots: { index: false } };

export default async function ExamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const Demo = demos[slug];
  if (!Demo) notFound();
  // Portal and app pages bring their own layout; component demos get some padding.
  const fullPage = slug === 'app-shell' || slug === 'portal-shell' || slug === 'invoices' || slug.startsWith('page-');
  return fullPage ? <Demo /> : <div style={{ padding: 24 }}><Demo /></div>;
}
