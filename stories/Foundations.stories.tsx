import * as React from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { tokens, kebab } from '../src/tokens';

const meta: Meta = { title: 'Foundations', parameters: { layout: 'padded' } };
export default meta;

const Swatch = ({ name, value }: { name: string; value: string }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 260 }}>
    <span style={{ width: 40, height: 40, borderRadius: 8, background: value, boxShadow: 'inset 0 0 0 1px rgba(20,32,27,.12)' }} />
    <span style={{ display: 'flex', flexDirection: 'column' }}>
      <strong style={{ fontSize: 13 }}>{name}</strong>
      <code style={{ fontSize: 12, color: '#55605A' }}>--cos-color-{kebab(name)} · {value}</code>
    </span>
  </div>
);

export const Colors: StoryObj = {
  render: () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
      {Object.entries(tokens.color).map(([k, v]) => (
        <Swatch key={k} name={k} value={v} />
      ))}
    </div>
  ),
};

export const Typography: StoryObj = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {Object.entries(tokens.text).map(([k, t]) => (
        <div key={k} style={{ display: 'flex', gap: 24, alignItems: 'baseline' }}>
          <code style={{ width: 200, fontSize: 12, color: '#55605A' }}>
            .cos-text-{k} · {t.size}/{t.lineHeight} · {t.weight}
          </code>
          <span className={`cos-text-${k}`}>PKR 240,000 · Invoice INV-0142 for Al Noor Dental</span>
        </div>
      ))}
    </div>
  ),
};

export const SpacingRadiusShadow: StoryObj = {
  name: 'Spacing, radius, shadow',
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {Object.entries(tokens.space).map(([k, v]) => (
          <div key={k} style={{ textAlign: 'center', fontSize: 11 }}>
            <div style={{ width: v, height: v, background: '#C8F04A', minWidth: 1 }} />
            {k} · {v}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
        {Object.entries(tokens.radius).map(([k, v]) => (
          <div key={k} style={{ width: 96, height: 64, borderRadius: v, background: '#fff', border: '1px solid #CBD0C9', display: 'grid', placeItems: 'center', fontSize: 12 }}>
            {k} {v}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        {(['xs', 'sm', 'md', 'lg'] as const).map((k) => (
          <div key={k} style={{ width: 140, height: 80, borderRadius: 12, background: '#fff', boxShadow: tokens.shadow[k], display: 'grid', placeItems: 'center', fontSize: 12 }}>
            shadow {k}
          </div>
        ))}
      </div>
    </div>
  ),
};
