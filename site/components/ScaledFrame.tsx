'use client';
import { useEffect, useRef, useState } from 'react';

/** Renders a desktop page at its real width and scales it down to fit, so its breakpoints stay true. */
export function ScaledFrame({ src, width, height, title }: { src: string; width: number; height: number; title: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={box} className="scaled" style={{ height: height * scale }}>
      <iframe src={src} title={title} loading="lazy" style={{ width, height, transform: `scale(${scale})` }} />
    </div>
  );
}
