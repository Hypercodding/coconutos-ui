# Contributing

## Before you change anything
1. Find the board in the design canvas. Copy values from it; don't guess.
2. If the design is unclear, add a row to [DECISIONS.md](DECISIONS.md) in the same pull request.

## Adding a component
1. `src/components/Thing.tsx` (team app / shared) or `src/portal/Thing.tsx` (client pages).
2. CSS in `src/styles/components/thing.css` or `src/styles/portal/*.css`. Use only `var(--cos-…)` tokens, class names `cos-thing`, `cos-thing__part`, `cos-thing--variant` (portal: `cos-p-…`). Use logical properties (`margin-inline-start`, `inset-inline-end`) so RTL works.
3. Export it from `src/index.ts` (or `src/portal/index.ts`).
4. Story in `stories/`. Show every variant and state.
5. Test in `tests/`: what it renders, the keyboard, and `axe` for accessibility.
6. `pnpm check` must pass (types, tests, build, CSS check).
7. `pnpm changeset` and describe the change in plain words.

## Rules
- Every interactive element is reachable and usable by keyboard and has an accessible name.
- Never colour-only: status pills have words; required fields say "Required" or "optional".
- Amounts, IDs, phones and countdowns get `.cos-num` (tabular numbers).
- Violet is only for AI.
- Don't add a dependency for something small. Current runtime deps: Radix primitives, lucide-react, clsx.
- Keep `@coconutos/ui/format` and `@coconutos/ui/tokens` free of React so server code can use them.

## Changing tokens
Edit `src/tokens/index.ts` only. The build makes `tokens.css`, `tailwind.css` and `tokens.json`; run `pnpm docs:tokens` to refresh [TOKENS.md](TOKENS.md). Renaming a token is a breaking change.
