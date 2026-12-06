import { DocsNav } from '@/components/DocsNav';
import { SiteHeader } from '@/components/SiteHeader';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="docs">
        <aside className="docs__side"><DocsNav /></aside>
        <details className="docs__mobile-nav">
          <summary>Browse docs</summary>
          <DocsNav />
        </details>
        <main className="docs__main" id="main">{children}</main>
      </div>
    </>
  );
}
