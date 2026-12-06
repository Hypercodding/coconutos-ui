import fs from 'node:fs';
import path from 'node:path';
import { demos } from '@/demos';
import { CodeBlock } from './CodeBlock';
import { PreviewTabs } from './PreviewTabs';
import { ScaledFrame } from './ScaledFrame';

/** Reads the demo's own source so the Code tab always matches what you see. */
export function demoSource(slug: string) {
  const file = path.join(process.cwd(), 'demos', `${slug}.tsx`);
  return fs.readFileSync(file, 'utf8').replace(/^'use client';\n/, '');
}

export function Preview({ slug, label, frame }: { slug: string; label: string; frame?: { path: string; width: number; height: number } }) {
  const Demo = demos[slug];
  if (!Demo) return null;
  const preview = frame ? <Frame {...frame} title={`${label} example`} /> : <Demo />;
  return <PreviewTabs label={label} preview={preview} code={<CodeBlock code={demoSource(slug)} title={`${slug}.tsx`} />} />;
}

/** Full-page examples render in an iframe so their own layout and breakpoints apply. */
export function Frame({ path: src, width, height, title }: { path: string; width: number; height: number; title: string }) {
  const phone = width < 600;
  return (
    <div className={phone ? 'frame frame--phone' : 'frame frame--desktop'} style={{ ['--w' as string]: `${width}px`, ['--h' as string]: `${height}px` }}>
      {phone ? <iframe src={src} title={title} loading="lazy" /> : <ScaledFrame src={src} width={width} height={height} title={title} />}
      <a className="frame__open" href={src} target="_blank" rel="noreferrer">Open full page ↗</a>
    </div>
  );
}
