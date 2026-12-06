# Coconut UI docs site

The documentation website for `@coconutos/ui`: live examples, code, generated prop tables, tokens, a formatting playground and every client portal screen in a phone frame.

It is a Next.js 15 app in this repo's pnpm workspace and uses the package straight from `../` (`workspace:*`), so the docs always match the code on the branch.

```bash
pnpm install          # from the repo root
pnpm --dir site dev   # builds the package, extracts props, opens http://localhost:3100
pnpm --dir site build # static build: every page is pre-rendered
```

## How it fits together

| Path | What it is |
|---|---|
| `lib/registry.ts` | One entry per docs page: name, group, summary, rules, which props to show |
| `demos/<slug>.tsx` | The live example for that page. The Code tab shows this file, so what you copy is what you see |
| `demos/index.ts` | Slug → demo map. Add a line when you add a demo |
| `scripts/extract-props.mjs` | Reads `src/` with the TypeScript compiler and writes `generated/props.json` (runs before dev and build) |
| `app/examples/[slug]` | Each demo on its own page, used by the phone and desktop frames |
| `app/docs/guides/[doc]` | Renders `../docs/*.md` |

## Add a component page
1. Write `demos/thing.tsx` (a `'use client'` default export).
2. Add it to `demos/index.ts`.
3. Add an entry to `lib/registry.ts` with the props interfaces to list.

## Deploy (Vercel)
Project root directory: `site`. Vercel detects pnpm and installs the whole workspace; `prebuild` builds the package first. No environment variables needed.
