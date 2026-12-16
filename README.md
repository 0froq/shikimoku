# <img src="https://raw.githubusercontent.com/0froq/shikimoku/main/resources/icon.png" width="28" height="28" alt="shikimoku"> shikimoku

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=froQ.shikimoku"><img src="https://badgen.net/vs-marketplace/v/froQ.shikimoku?color=333333&labelColor=cccccc" alt="VS Code Marketplace"></a>
  <a href="https://open-vsx.org/extension/froQ/shikimoku"><img src="https://badgen.net/open-vsx/v/froQ/shikimoku?color=333333&labelColor=cccccc" alt="Open VSX"></a>
  <a href="https://github.com/0froq/shikimoku/stargazers"><img src="https://badgen.net/github/stars/0froq/shikimoku?color=333333&labelColor=cccccc&icon=star" alt="Stars"></a>
  <a href="LICENSE"><img src="https://badgen.net/badge/license/MIT/333333?labelColor=cccccc" alt="License"></a>
</p>

<p align="center">Syntax highlighting for 242 languages in VS Code.<br>No language servers. No themes. Just your colors.</p>

shikimoku is a VS Code extension that adds syntax highlighting only.
It packages the TextMate grammars from `tm-grammars`, so you get highlighting for 242 languages without installing each language extension or starting a language server.

> [!NOTE]
> shikimoku is not affiliated with Shiki (currently).

## Install

- [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=froQ.shikimoku)
- [Open VSX](https://open-vsx.org/extension/froQ/shikimoku)

```bash
code --install-extension froQ.shikimoku
```

## What it does

- Highlights 242 languages from `tm-grammars`, including embedded languages and injection rules.
- Does only that: no LSP, no completions, no diagnostics, no semantic highlighting.
- Ships no colors or themes. Highlighting follows the theme you already use.
- Adds no commands, no settings, and no background process.

## Languages

All languages come from `tm-grammars`.
The supported list and file associations are in [`languages.json`](languages.json).
Most languages are recognized by file extension or name.
Eight grammars have no automatic file association (six embedded-only variants plus Coq and V, which share `.v` with Verilog); pick them with **Change Language Mode**.

## Why

Reading code should not require a language server.
For many languages, highlighting ships inside the full language tool, so you have to install the LSP and everything else just to see colors.
shikimoku collects those grammars in one small extension.

## Develop

```bash
pnpm install
pnpm check
pnpm test
```

`pnpm sync` regenerates the grammar files and extension manifest from the pinned `tm-grammars` package.
See [`docs/MAINTAINING.md`](docs/MAINTAINING.md) and [`RELEASE.md`](RELEASE.md).

## Contributing

Issues and pull requests are welcome.

## Contact

Email: [sayhola@froq.me](mailto:sayhola@froq.me)
GitHub: [@0froq](https://github.com/0froq)

## Acknowledgements

- Thank you to [Shiki](https://github.com/shikijs/shiki) for [`tm-grammars`](https://github.com/shikijs/textmate-grammars-themes), which supplies every grammar in this extension and its third-party notices.
- The upstream TextMate grammar authors listed in `THIRD_PARTY_NOTICES.md`.

## Star History

[![Star History Chart](https://api.star-history.com/chart?repos=0froq/shikimoku&type=date&legend=bottom-right)](https://www.star-history.com/?repos=0froq%2Fshikimoku&type=date)

## License

MIT. See `LICENSE`.
Bundled grammars keep their upstream licenses; see `THIRD_PARTY_NOTICES.md`.
