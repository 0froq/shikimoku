# shikimoku

TextMate 一侧的语法合集。面向使用 TextMate 语法的编辑器，首先是 VS Code；交付为一个只提供语法的 VS Code 扩展（单包）。

## 共同理念（与 mokume 共享）

- 有时打开编辑器只是为了看代码，需要的是语法高亮，不需要语言服务。
- 合集复用成熟或官方的解析规则，只负责解析并给节点打标签。不提供 LSP，不提供语言服务，不做语义高亮。
- 合集不决定颜色，颜色由编辑器的颜色主题决定；不附带主题。
- TextMate 与 Tree-sitter 分成两条线、两个仓库，标签体系不追求一致。
- 上游语法文件不是本仓库的代码，保留各自的 license。

## 已定

- 仓库形态：单包 VS Code 语法扩展。`package.json` 同时是扩展清单，通过 `contributes.languages` 和 `contributes.grammars` 声明语言、文件类型、scope 和语法文件。没有 `main`，不启动扩展进程。
- 发布：暂不配置，也不发 npm。以后需要时再决定 Marketplace / Open VSX。
- License：本仓库代码 MIT，见 `LICENSE`。
- README：英文。
- 工具链：froq 默认。Node 固定在 `mise.toml`，pnpm 走 `packageManager`，配置在 `vite.config.ts`。
- 共同理念原来单独放在 `shikimoku-mokume.md`，现在整理在这里，不再保留那份文件。

## 还没有定

- 语言清单、上游同步方式、打包与发布。
- 嵌入语言与注入规则怎么保留。

## 检查

`pnpm check` 跑 lint、format check、typecheck。`check` 失败不提交。
