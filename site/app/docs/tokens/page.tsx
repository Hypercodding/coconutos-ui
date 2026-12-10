import { breakpoint, color, kebab, palette, radius, shadow, size, space, text, zIndex, motion } from '@coconutos/ui/tokens';
import { CodeBlock } from '@/components/CodeBlock';

export const metadata = { title: 'Tokens' };

const GROUPS: Array<{ title: string; match: RegExp; note?: string }> = [
  { title: 'Text', match: /^text/ },
  { title: 'Surfaces', match: /^bg/ },
  { title: 'Borders', match: /^border/ },
  { title: 'Brand and progress', match: /^accent|^primary|^signal/, note: 'Chartreuse is a fill for the one primary action and for live or selected markers. Text on it is always ink. Links, progress and selected tabs are ink.' },
  { title: 'Status', match: /^(success|warning|danger|info)/ },
  { title: 'AI', match: /^ai/, note: 'Violet only ever means AI wrote it.' },
];

export default function TokensPage() {
  const colors = Object.entries(color) as Array<[string, string]>;
  const used = new Set<string>();
  return (
    <article className="prose prose--wide">
      <p className="eyebrow">Foundations</p>
      <h1>Design tokens</h1>
      <p className="lead">
        One source (<code>src/tokens/index.ts</code>) builds the CSS variables, the Tailwind theme and <code>tokens.json</code>.
        Use the semantic colours in components, never the raw palette.
      </p>
      <CodeBlock
        code={`/* CSS */\n.thing { color: var(--cos-color-text-muted); border-radius: var(--cos-radius-card); }\n\n// TypeScript (server-safe)\nimport { color, colorVar } from '@coconutos/ui/tokens';\nstyle={{ background: colorVar('accentSoft') }}`}
      />

      <h2 id="colour">Colour</h2>
      {GROUPS.map((g) => {
        const items = colors.filter(([k]) => g.match.test(k));
        items.forEach(([k]) => used.add(k));
        return (
          <section key={g.title}>
            <h3>{g.title}</h3>
            {g.note && <p className="muted small">{g.note}</p>}
            <div className="swatches">{items.map(([k, v]) => <Swatch key={k} name={k} value={v} cssVar={`--cos-color-${kebab(k)}`} />)}</div>
          </section>
        );
      })}
      {colors.some(([k]) => !used.has(k)) && (
        <section>
          <h3>Other</h3>
          <div className="swatches">{colors.filter(([k]) => !used.has(k)).map(([k, v]) => <Swatch key={k} name={k} value={v} cssVar={`--cos-color-${kebab(k)}`} />)}</div>
        </section>
      )}
      <details>
        <summary>Raw palette ({Object.keys(palette).length})</summary>
        <div className="swatches swatches--small">
          {Object.entries(palette).map(([k, v]) => <Swatch key={k} name={k} value={v} cssVar={`--cos-palette-${k}`} />)}
        </div>
      </details>

      <h2 id="type">Type</h2>
      <p className="muted">Geist for words, Geist Mono for every computed number. Fallbacks: Inter and JetBrains Mono.</p>
      <div className="type-scale">
        {Object.entries(text).map(([k, t]) => (
          <div key={k} className="type-row">
            <div className="type-meta"><strong>{k}</strong><span>{t.size} / {t.lineHeight} · {t.weight}</span></div>
            <div style={{ fontSize: t.size, lineHeight: t.lineHeight, letterSpacing: t.tracking, fontWeight: t.weight, fontFamily: `var(--cos-font-${t.family})`, textTransform: k === 'overline' ? 'uppercase' : undefined }}>
              Invoice INV-0142 · PKR 240,000
            </div>
          </div>
        ))}
      </div>

      <h2 id="space">Spacing</h2>
      <p className="muted">A 4 px grid.</p>
      <div className="space-list">
        {Object.entries(space).map(([k, v]) => (
          <div key={k} className="space-row"><code>space-{k}</code><span className="space-bar" style={{ width: v }} /><span className="muted">{v}</span></div>
        ))}
      </div>

      <h2 id="radius">Radius</h2>
      <div className="tile-grid">
        {Object.entries(radius).map(([k, v]) => (
          <div key={k} className="tile"><div className="tile__box" style={{ borderRadius: v }} /><code>{k}</code><span className="muted small">{v}</span></div>
        ))}
      </div>

      <h2 id="shadow">Shadow</h2>
      <div className="tile-grid">
        {Object.entries(shadow).filter(([k]) => k !== 'none').map(([k, v]) => (
          <div key={k} className="tile"><div className="tile__box tile__box--white" style={{ boxShadow: v }} /><code>{k}</code></div>
        ))}
      </div>

      <h2 id="sizes">Sizes</h2>
      <KeyTable rows={Object.entries(size)} prefix="--cos-size-" />
      <h2 id="layers">Layers</h2>
      <KeyTable rows={Object.entries(zIndex).map(([k, v]) => [k, String(v)])} prefix="--cos-z-" />
      <h2 id="motion">Motion</h2>
      <KeyTable rows={Object.entries(motion)} prefix="--cos-motion-" />
      <h2 id="breakpoints">Breakpoints</h2>
      <KeyTable rows={Object.entries(breakpoint)} />
    </article>
  );
}

function Swatch({ name, value, cssVar }: { name: string; value: string; cssVar: string }) {
  return (
    <div className="swatch">
      <div className="swatch__chip" style={{ background: value }} />
      <div className="swatch__text"><strong>{name}</strong><code>{value}</code><code className="muted">{cssVar}</code></div>
    </div>
  );
}

function KeyTable({ rows, prefix }: { rows: Array<[string, string]>; prefix?: string }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>Token</th><th>Value</th>{prefix && <th>CSS variable</th>}</tr></thead>
        <tbody>
          {rows.map(([k, v]) => (
            <tr key={k}><td><code>{k}</code></td><td><code>{v}</code></td>{prefix && <td><code>{prefix}{kebab(k)}</code></td>}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
