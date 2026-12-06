# Releasing

Versions follow semver. While on 0.x, a minor bump (0.1 → 0.2) may break things; read the changelog.

## Every change
```bash
pnpm changeset   # pick patch / minor / major and write one line for the changelog
```
Commit the generated `.changeset/*.md` file with the change.

## Cutting a release
```bash
pnpm changeset version   # bumps package.json and writes CHANGELOG.md
pnpm check               # types, tests, build, CSS check
git commit -am "Release vX.Y.Z" && git tag vX.Y.Z
```

## Where to publish
Pick one; the package is `"private"`-scoped by `publishConfig.access: restricted`.

**A. GitHub Packages (recommended to start)**
1. In `package.json` add `"publishConfig": { "registry": "https://npm.pkg.github.com", "access": "restricted" }` and `"repository": "github:Hypercodding/coconutos-ui"`.
2. `pnpm publish` with a token that has `write:packages`.
3. Apps add an `.npmrc` with `@coconutos:registry=https://npm.pkg.github.com` and a read token.

**B. Private npm org** (`@coconutos` on npmjs.com, paid plan): `pnpm release` (runs `check` then `changeset publish`).

**C. No registry**: install from the git tag (`pnpm add github:Hypercodding/coconutos-ui#vX.Y.Z`) or a tarball from `pnpm pack`. Git installs only build if the package has a `prepare` script, so prefer a tarball or a registry; if you use git, commit after adding `"prepare": "pnpm build"`.

## Order when an app depends on a change
1. Release the package.
2. Bump `@coconutos/ui` in the app and deploy the app.
