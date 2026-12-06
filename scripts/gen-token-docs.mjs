// Writes docs/TOKENS.md from dist/tokens/index.js so the reference never drifts. Run after `pnpm build`.
import { writeFileSync } from 'node:fs';
const { tokens, kebab } = await import('../dist/tokens/index.js');

const row = (cells) => `| ${cells.join(' | ')} |`;
const swatch = (v) => `\`${v}\``;
const out = [];
out.push('# Tokens', '', '_Generated from `src/tokens/index.ts` by `node scripts/gen-token-docs.mjs`. Do not edit by hand._', '');
out.push('Use tokens three ways:', '', '- **CSS**: `var(--cos-color-accent)` (from `styles.css` or `tokens.css`)', '- **Tailwind v4**: `bg-accent`, `text-text-muted`, `rounded-card`, `shadow-md` (from `tailwind.css`)', "- **JS/TS**: `import { tokens, colorVar } from '@coconutos/ui/tokens'`; `colorVar('accent')` gives the CSS variable", '');
out.push('Components only use **semantic** colours. The raw palette is there for charts and illustrations.', '');

out.push('## Semantic colours', '', row(['Token', 'CSS variable', 'Tailwind', 'Value']), row(['---', '---', '---', '---']));
for (const [k, v] of Object.entries(tokens.color)) out.push(row([`\`${k}\``, `\`--cos-color-${kebab(k)}\``, `\`*-${kebab(k)}\``, swatch(v)]));

out.push('', '### What the colours mean', '', '- **Palm green** (`accent`, `success`): money in, progress, done, selected nav.', '- **Near-black** (`primary`): the one main button in an area.', '- **Violet** (`ai*`): only for things AI wrote or does. Never for anything else.', '- **Amber** (`warning`): waiting, needs a decision, due soon, part paid, disputed.', '- **Red** (`danger`): overdue, failed, destructive.', '- **Blue** (`info`): being checked, neutral information, links inside info notes.', '');

out.push('## Palette', '', row(['Token', 'CSS variable', 'Value']), row(['---', '---', '---']));
for (const [k, v] of Object.entries(tokens.palette)) out.push(row([`\`${k}\``, `\`--cos-palette-${kebab(k)}\``, swatch(v)]));

out.push('', '## Type', '', row(['Style', 'Class', 'Size / line', 'Weight', 'Tracking', 'Family']), row(['---', '---', '---', '---', '---', '---']));
for (const [k, t] of Object.entries(tokens.text)) out.push(row([`\`${k}\``, `\`.cos-text-${k}\``, `${t.size} / ${t.lineHeight}`, String(t.weight), t.tracking, t.family]));
out.push('', 'Fonts: ' + Object.entries(tokens.font).map(([k, v]) => `\`--cos-font-${k}\` = ${v}`).join('; ') + '.', '', 'Use `.cos-num` (tabular numbers) for every amount, ID, phone number and countdown.', '');

const simple = (title, obj, prefix, note) => {
  out.push(`## ${title}`, '');
  if (note) out.push(note, '');
  out.push(row(['Token', 'CSS variable', 'Value']), row(['---', '---', '---']));
  for (const [k, v] of Object.entries(obj)) out.push(row([`\`${k}\``, `\`--cos-${prefix}-${kebab(String(k))}\``, `\`${v}\``]));
  out.push('');
};
simple('Spacing', tokens.space, 'space', '4 px grid. In Tailwind, `--spacing: 4px`, so `p-4` = 16 px.');
simple('Radius', tokens.radius, 'radius', 'Controls 8, toasts 10, cards 12, panels 16, phone sheets 20, chips full.');
simple('Shadow', tokens.shadow, 'shadow', 'Cards have a border and no shadow. `md` is for menus, popovers and dialogs.');
simple('Sizes', tokens.size, 'size');
simple('Motion', tokens.motion, 'motion', 'All animation is cut to 1 ms when the user prefers reduced motion.');
simple('Layers (z-index)', tokens.zIndex, 'z');
simple('Breakpoints', tokens.breakpoint, 'breakpoint', 'Portal switches to desktop at `md` (768). Team app side menu becomes a drawer below `lg` (1024).');

writeFileSync('docs/TOKENS.md', out.join('\n') + '\n');
console.log('docs/TOKENS.md written');
