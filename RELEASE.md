# Releasing shikimoku

Published as `froQ.shikimoku` on two registries:

| Registry            | Publisher / namespace | URL                                                                |
| ------------------- | --------------------- | ------------------------------------------------------------------ |
| VS Code Marketplace | `froQ`                | https://marketplace.visualstudio.com/items?itemName=froQ.shikimoku |
| Open VSX            | `froQ`                | https://open-vsx.org/extension/froQ/shikimoku                      |

GitHub releases are generated from tags with `changelogithub`.

## Release steps

Run from `main` with a clean worktree.

1. Confirm the commit is pushed and CI is green. Optionally verify locally:

   ```bash
   pnpm install --frozen-lockfile
   pnpm check
   pnpm test
   ```

2. Bump the version, commit, tag, and push:

   ```bash
   pnpm release
   ```

   `pnpm release` runs `bumpp --commit "build: release {tag}" --tag "v{version}"`.
   It asks for the new version, updates `package.json`, commits `build: release vX.Y.Z`, tags `vX.Y.Z`, and pushes both.

3. The tag push triggers `.github/workflows/release.yml`, which:
   - runs `pnpm check` and `pnpm test`
   - checks that `v` + `package.json` `version` matches the tag
   - publishes to VS Code Marketplace with `vsce publish --oidc --no-dependencies`
   - publishes to Open VSX with `ovsx publish --trusted-publishing --no-dependencies`
   - creates the GitHub release with `changelogithub`

   Watch it at: https://github.com/0froq/shikimoku/actions/workflows/release.yml

4. Check both listings and the GitHub release page after the workflow finishes.

Marketplace rejects an existing version. For a fix, bump the version and tag again instead of moving a published tag.

## Authentication: GitHub OIDC trusted publishing

No `VSCE_PAT`, `OVSX_PAT`, or other publish secret is stored in GitHub. Both registries exchange the workflow's OIDC token for a short-lived publish token, so the release job needs `id-token: write` (already set in the workflow).

Policy settings that must stay in sync with the repository:

- VS Code Marketplace: publisher `froQ`, Trusted Publishing policy with Repository owner `0froq`, Repository `shikimoku`, Workflow `release.yml`, Environment empty.
- Open VSX: namespace `froQ`, trusted publisher for the `shikimoku` extension with Repository owner `0froq`, Repository `shikimoku`, Workflow `release.yml`, Environment empty.

If the workflow file is renamed, or the repository moves, update both policies to match.

Open VSX registers trusted publishers per extension, so `froQ.shikimoku` had to exist before its policy could be added.
This was bootstrapped once by publishing `0.0.1` manually with an Open VSX personal access token (`ovsx publish --no-dependencies`); that version stays in the Open VSX version list.
All later versions go through the tag workflow.

## GitHub Actions permissions

Repository settings need:

- Settings → Actions → General → Workflow permissions: allow GitHub Actions to create pull requests (for the `update-tm-grammars` workflow).
- The release job requests `contents: write` (tags and GitHub release) and `id-token: write` (trusted publishing) in its own `permissions` block.

No repository secrets are required by the release workflow. Only `secrets.GITHUB_TOKEN` is used, for `changelogithub`.

## Release history

- `v0.1.0` (2026-12-16): first public release on both registries.
  Open VSX also has the `0.0.1` bootstrap publish.
