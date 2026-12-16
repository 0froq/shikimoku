# shikimoku

shikimoku is a VS Code extension that provides syntax highlighting only, for 242 languages, using the TextMate grammars collected by [`tm-grammars`](https://github.com/shikijs/textmate-grammars-themes).

It provides no LSP, no language service, and no semantic highlighting.
It ships no colors or themes. Colors come from the editor's color theme.

## What it includes

- 242 grammars from `tm-grammars`, plus its 18 injection grammars for embedded languages.
- 234 languages are detected automatically from file extensions and file names.
- 8 grammars have no automatic file association: `angular-html`, `angular-ts`, `coq`, `html-derivative`, `nextflow-groovy`, `ts-tags`, `v`, `vue-html`. Pick them with Change Language Mode when needed.
- Declarative only: no `main`, no extension host process.
- Bundled grammars keep their upstream licenses. See `THIRD_PARTY_NOTICES.md`.

## Why

When you only want to read code, you do not need to start a language service.
But for some languages, syntax highlighting ships with the full language tool, so getting highlighting means installing the whole package.
Different languages also have to be found one by one.

shikimoku collects these grammars in one place.
Install this one package and you get the syntax tags for its languages, without finding a grammar for each language or installing the matching language service.

## Install

Not yet published to the VS Code Marketplace. Build and install a VSIX from a checkout:

```bash
pnpm install
pnpm dlx @vscode/vsce package --no-dependencies --out shikimoku.vsix
code --install-extension shikimoku.vsix
```

## Development

```bash
pnpm install
pnpm sync
pnpm check
pnpm test
```

`languages.json` holds the VS Code language metadata for each grammar.
`pnpm sync` copies the grammars from the pinned `tm-grammars` version and regenerates `package.json` contributions and `THIRD_PARTY_NOTICES.md`.
`pnpm check` also verifies the generated files are current.
Do not edit `syntaxes/` or the generated `contributes` block by hand.

See [`docs/MAINTAINING.md`](docs/MAINTAINING.md) for updating `tm-grammars`, adding languages, and resolving file-type conflicts.

## Relationship with mokume

[mokume](https://github.com/0froq/mokume) was the Tree-sitter side of the same idea, in another repository.
Development on it is paused.
The two sides use different tag systems and do not aim to match.

The name nods to Shiki.
The 式 comes from Shiki, and 式目 refers to a set of rules, entries.
If suitable later, this side could be considered for donation to shikijs.
That is not a decision now.

## License

MIT. See `LICENSE`.
The bundled grammars keep their upstream licenses. See `THIRD_PARTY_NOTICES.md`.
