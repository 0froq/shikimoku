# Maintaining shikimoku

## Layout

- `languages.json`: curated VS Code metadata for each `tm-grammars` grammar. Fields: `name` (the `tm-grammars` grammar name), `id` (VS Code language id), `aliases`, `extensions`, `filenames`, `filenamePatterns`, optional `firstLine`.
- `scripts/sync.ts`: regenerates `syntaxes/`, the `contributes` block in `package.json`, and `THIRD_PARTY_NOTICES.md` from the pinned `tm-grammars` package.
- `scripts/lib.ts`: validation and contribution builders used by sync. Also holds `INJECT_TO_OVERRIDES` for injection grammars that ship a selector but no `injectTo` list.
- `syntaxes/`: generated copies of the 260 grammar files (242 languages and 18 injections). Do not edit by hand.
- `package.json`: `contributes` is generated. Other fields are edited normally.
- `THIRD_PARTY_NOTICES.md`: generated from the `tm-grammars` `NOTICE` file.
- `scripts/lib.test.ts`: unit tests for the sync helpers.

## Sync

```bash
pnpm sync        # regenerate tracked files
pnpm check       # includes sync:check, which fails when generated files are stale
pnpm test
```

`pnpm sync` writes files and runs `vp fmt package.json`; it also copies everything from `node_modules/tm-grammars`, so run `pnpm install` first.

If a new `tm-grammars` release adds a grammar, sync fails with `missing metadata for grammar: <name>` until an entry is added to `languages.json`. If it removes or renames a grammar, sync fails on the stale metadata entry.

## Language metadata

- Only VS Code language contributions are stored here; syntax tagging stays in the upstream grammar files.
- When a grammar matches a VS Code built-in language, its `id` and metadata come from VS Code's built-in contribution (`coffeescript`, `dockerfile`, `jade`, `makefile`, `typescriptreact`, etc.). Otherwise the `id` is the `tm-grammars` name.
- Extensions and file names were seeded from VS Code built-in language contributions, the upstream VS Code extension's `package.json` at its pinned commit, GitHub Linguist's `tmScope`, and a small set of manual overrides. Verify against real files when changing them.
- `aliases[0]` is the label shown in VS Code.

## File-type conflicts

VS Code uses the last language contribution that claims an extension when several languages declare the same one. Contributions are sorted by grammar name in sync, so an uncurated conflict can silently pick a language that comes later alphabetically.

Resolve a conflict in `languages.json` by assigning the extension to one language and removing it from the others, then run `pnpm sync`. Current ownership decisions are recorded in the git history. Keep common VS Code built-in extensions on their built-in language unless there is a reason to override.

Watch for extensions that are only present as secondary extensions: they are not all covered by the automated detection fixtures.

## Injection grammars

`tm-grammars` exports 18 injection grammars alongside the 242 languages. Sync copies all of them.

- Injections whose JSON has `injectTo` are contributed with `injectTo`, without `language`.
- `angular-expression` has an `injectionSelector` but no `injectTo`; its list is in `INJECT_TO_OVERRIDES`.
- Injections without `injectTo` are attached to their first host language from `embeddedIn` (`cpp-macro` to `cpp`, `jinja-html` to `jinja`).

## Updating tm-grammars

The version is pinned in `pnpm-workspace.yaml` under `catalogs.dev` as `tm-grammars`.

Manual update:

```bash
# edit the version in pnpm-workspace.yaml, then:
pnpm install
pnpm sync
pnpm check
pnpm test
```

Review the generated diff, especially `languages.json` failures and file-type conflicts.

`.github/workflows/update-tm-grammars.yml` does the same on a weekly schedule and on manual dispatch, then opens a pull request when checks pass. It needs repository permission to create pull requests (Settings, Actions, General, Workflow permissions: allow GitHub Actions to create and approve pull requests). It never merges. If a new grammar has no metadata yet, the workflow fails at `pnpm sync` and no pull request is opened.

## Packaging

```bash
pnpm dlx @vscode/vsce package --no-dependencies --out shikimoku.vsix
```

`.vscodeignore` keeps development files out of the VSIX. `THIRD_PARTY_NOTICES.md` ships with the extension.

## Releasing

Releases are tag-driven through `.github/workflows/release.yml`:

1. Make sure `main` is clean and `pnpm check` and `pnpm test` pass.
2. Bump the version and push the release commit and tag:

   ```bash
   pnpm release
   ```

   This uses `bumpp` to update `package.json`, commit as `build: release vX.Y.Z`, tag `vX.Y.Z`, and push both.

3. The workflow runs on the tag, checks that the tag matches `package.json`, publishes to the VS Code Marketplace with `vsce publish --oidc`, publishes to Open VSX with `ovsx publish --trusted-publishing`, and creates a GitHub release with `changelogithub`.
4. No publish tokens are stored. Both registries use GitHub OIDC trusted publishing and need `id-token: write`.

First-time Trusted Publishing setup, already done in the publisher accounts before the first tag:

- Visual Studio Marketplace: publisher `froQ`, Trusted Publishing policy with Repository owner `0froq`, Repository `shikimoku`, Workflow `release.yml`, Environment empty.
- Open VSX: namespace `froQ`, trusted publisher for `0froq/shikimoku`, workflow `release.yml`, environment empty.

Open VSX registers trusted publishers per extension, so the extension has to exist before the trusted publisher can be added.
Bootstrap it once with the current `0.0.1` version and an Open VSX personal access token, then register the trusted publisher for `froQ.shikimoku`:

```bash
OVSX_PAT=<token> pnpm dlx ovsx@1.5.0 publish --no-dependencies
```

The `0.0.1` bootstrap publish is only for creating the extension entry; real releases still go through the tag workflow.

The extension is published under the `froQ` publisher. Do not republish an existing version; Marketplace rejects it. Bump the version and tag again for a fix.
