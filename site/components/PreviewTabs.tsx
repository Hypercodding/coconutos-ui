'use client';
import { useState } from 'react';

export function PreviewTabs({ preview, code, label }: { preview: React.ReactNode; code: React.ReactNode; label: string }) {
  const [tab, setTab] = useState<'preview' | 'code'>('preview');
  return (
    <div className="preview">
      <div className="preview__tabs" role="tablist" aria-label={`${label} example`}>
        {(['preview', 'code'] as const).map((t) => (
          <button key={t} type="button" role="tab" aria-selected={tab === t} className="preview__tab" onClick={() => setTab(t)}>
            {t === 'preview' ? 'Preview' : 'Code'}
          </button>
        ))}
      </div>
      <div role="tabpanel" hidden={tab !== 'preview'} className="preview__stage">{preview}</div>
      <div role="tabpanel" hidden={tab !== 'code'}>{code}</div>
    </div>
  );
}
