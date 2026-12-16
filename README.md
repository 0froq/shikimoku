# shikimoku

shikimoku is the TextMate-side grammar collection.

It reuses mature or official TextMate grammars, only parses, and tags code nodes with TextMate scopes.
It provides no LSP, no language service, and no colors.
Colors come from the editor's color theme.

## Why

When you only want to read code, you do not need to start a language service.
But for some languages, syntax highlighting ships with the full language tool, so getting highlighting means installing the whole package.
Different languages also have to be found one by one.

shikimoku collects these grammars in one place.
Install this one package and you get the syntax tags for its languages, without finding a grammar for each language or installing the matching language service.

## Direction

Targets editors that use TextMate grammars, starting with VS Code.

Grammar sources are based on `tm-grammars`.
It only collects and normalizes TextMate grammars, contains no themes or colors, and is not an editor extension itself.
shikimoku turns such grammars into a collection editors can use: it declares languages and file types, but starts no extension process and ships no themes.
All 242 grammars in `tm-grammars` are included, along with its 18 injection grammars for embedded languages.

Some languages depend on embedded languages and injection rules.
shikimoku keeps those rules so highlighting matches the upstream grammar.

Semantic highlighting is out of scope.

## Relationship with mokume

[mokume](https://github.com/0froq/mokume) is the Tree-sitter side of the same idea, in another repository.
The two sides use different tag systems and do not aim to match.
Both share the same philosophy.

The name nods to Shiki.
The 式 comes from Shiki, and 式目 refers to a set of rules, entries.
If suitable later, this side could be considered for donation to shikijs.
That is not a decision now.

## Develop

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

## License

MIT. See `LICENSE`.
The bundled grammars keep their upstream licenses. See `THIRD_PARTY_NOTICES.md`.
