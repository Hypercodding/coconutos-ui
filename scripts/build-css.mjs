// Builds dist/tokens.css, dist/tailwind.css, dist/tokens.json and dist/styles.css.
// Runs after tsup, so it can import the compiled tokens.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
mkdirSync(dist, { recursive: true });

const { tokens, kebab } = await import(pathToFileURL(join(dist, 'tokens/index.js')).href);

const k = (s) => kebab(String(s));
const lines = [];
const tw = [];
const add = (name, value, twName) => {
  lines.push(`  --cos-${name}: ${value};`);
  if (twName) tw.push(`  --${twName}: var(--cos-${name});`);
};

for (const [n, v] of Object.entries(tokens.color)) add(`color-${k(n)}`, v, `color-${k(n)}`);
for (const [n, v] of Object.entries(tokens.palette)) add(`palette-${k(n)}`, v);
for (const [n, v] of Object.entries(tokens.font)) add(`font-${k(n)}`, v, `font-${k(n)}`);
for (const [n, v] of Object.entries(tokens.fontWeight)) add(`font-weight-${k(n)}`, v);
for (const [n, t] of Object.entries(tokens.text)) {
  add(`text-${k(n)}-size`, t.size, `text-${k(n)}`);
  add(`text-${k(n)}-line-height`, t.lineHeight, `text-${k(n)}--line-height`);
  add(`text-${k(n)}-tracking`, t.tracking, `text-${k(n)}--letter-spacing`);
  add(`text-${k(n)}-weight`, t.weight, `text-${k(n)}--font-weight`);
}
for (const [n, v] of Object.entries(tokens.space)) add(`space-${k(n)}`, v);
for (const [n, v] of Object.entries(tokens.radius)) add(`radius-${k(n)}`, v, `radius-${k(n)}`);
for (const [n, v] of Object.entries(tokens.shadow)) add(`shadow-${k(n)}`, v, `shadow-${k(n)}`);
for (const [n, v] of Object.entries(tokens.size)) add(`size-${k(n)}`, v);
for (const [n, v] of Object.entries(tokens.motion)) add(`motion-${k(n)}`, v);
for (const [n, v] of Object.entries(tokens.zIndex)) add(`z-${k(n)}`, v);
for (const [n, v] of Object.entries(tokens.breakpoint)) tw.push(`  --breakpoint-${k(n)}: ${v};`);

const banner = '/* @coconutos/ui — generated from src/tokens/index.ts. Do not edit by hand. */\n';
// Dark theme: opt in with data-theme="dark" on <html> or on a .cos-root, or follow the system with data-theme="system".
const dark = Object.entries(tokens.colorDark).map(([n, v]) => `  --cos-color-${k(n)}: ${v};`).join('\n');
const tokensCss =
  `${banner}:root {\n${lines.join('\n')}\n}\n` +
  `[data-theme='dark'] {\n  color-scheme: dark;\n${dark}\n}\n` +
  `@media (prefers-color-scheme: dark) {\n  [data-theme='system'] {\n    color-scheme: dark;\n${dark.replace(/^ {2}/gm, '    ')}\n  }\n}\n`;
writeFileSync(join(dist, 'tokens.css'), tokensCss);

// Tailwind v4: `@import "tailwindcss"; @import "@coconutos/ui/tailwind.css";`
// Gives utilities like bg-accent, text-text-muted, rounded-card, shadow-md, font-display, text-heading.
const twCss = `${banner}@import "./tokens.css";\n\n@theme inline {\n${tw.join('\n')}\n  --spacing: 4px;\n}\n`;
writeFileSync(join(dist, 'tailwind.css'), twCss);

writeFileSync(join(dist, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n');

// styles.css = tokens + base + every component file, in a stable order.
const stylesDir = join(root, 'src/styles');
const order = ['base.css'];
const parts = [tokensCss];
for (const f of order) parts.push(readFileSync(join(stylesDir, f), 'utf8'));
for (const sub of ['components', 'portal']) {
  for (const f of readdirSync(join(stylesDir, sub)).filter((x) => x.endsWith('.css')).sort()) {
    parts.push(`/* ---- ${sub}/${f} ---- */\n` + readFileSync(join(stylesDir, sub, f), 'utf8'));
  }
}
// Base goes in the `base` layer and components in the `components` layer: the same layer names
// Tailwind v4 uses, so Tailwind utilities (and any unlayered app CSS) override them without !important.
const [base, ...comps] = parts.slice(1);
writeFileSync(
  join(dist, 'styles.css'),
  `${tokensCss}\n@layer base {\n${base}\n}\n\n@layer components {\n${comps.join('\n')}\n}\n`,
);
console.log('css: tokens.css, tailwind.css, tokens.json, styles.css written');

// Empty declaration for the CSS entry points. TypeScript 6 checks side-effect imports
// (`import '@coconutos/ui/styles.css'`) and fails without one.
writeFileSync('dist/css.d.ts', '// Side-effect CSS import. Nothing is exported.\nexport {};\n');
