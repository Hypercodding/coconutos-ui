// Sanity checks for the stylesheet. Run after `pnpm build`.
//  1. Every var(--cos-…) used in CSS is defined in dist/tokens.css (or locally in the CSS).
//  2. Every `cos-…` class written in a component has at least one rule in the CSS.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir, ext) => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(join(dir, d.name), ext) : d.name.endsWith(ext) ? [join(dir, d.name)] : []));

const css = readFileSync('dist/styles.css', 'utf8');
const defined = new Set([...css.matchAll(/(--cos-[\w-]+)\s*:/g)].map((m) => m[1]));
const used = new Set([...css.matchAll(/var\((--cos-[\w-]+)/g)].map((m) => m[1]));
const missingVars = [...used].filter((v) => !defined.has(v));

const cssClasses = new Set([...css.matchAll(/\.(cos-[\w-]+)/g)].map((m) => m[1]));
// Hooks with no rule of their own: scoping roots, ids, state markers read by other selectors, and wrappers styled via children.
const allow = new Set([
  'cos-root', 'cos-portal-layer', 'cos-main', 'cos-p-main', 'cos-tabs', 'cos-money', 'cos-phone', 'cos-table-scroll--end',
  'cos-menu__item--radio', 'cos-alert__body', 'cos-p-invrow__title', 'cos-p-callout__body', 'cos-p-msg__body', 'cos-p-answer__body',
]);
const tsx = walk('src', '.tsx').map((f) => [f, readFileSync(f, 'utf8')]);
const missingClasses = [];
for (const [file, src] of tsx) {
  for (const m of src.matchAll(/['"` ](cos-[a-z0-9_-]+)(?=['"` ])/g)) {
    const c = m[1];
    if (c.endsWith('-') || c.includes('${') || allow.has(c) || cssClasses.has(c)) continue;
    missingClasses.push(`${file}: .${c}`);
  }
}

const unique = [...new Set(missingClasses)];
if (missingVars.length) console.error('Undefined CSS variables:\n  ' + missingVars.join('\n  '));
if (unique.length) console.error('Classes with no CSS rule:\n  ' + unique.join('\n  '));
if (missingVars.length || unique.length) process.exit(1);
console.log(`css ok: ${used.size} variables, ${cssClasses.size} classes checked`);
