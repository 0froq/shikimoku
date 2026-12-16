# shikimoku

TextMate 一侧的语法合集。面向使用 TextMate 语法的编辑器，首先是 VS Code；交付为一个只提供语法的 VS Code 扩展（单包）。

## 共同理念

- 有时打开编辑器只是为了看代码，需要的是语法高亮，不需要语言服务。
- 合集复用成熟或官方的解析规则，只负责解析并给节点打标签。不提供 LSP，不提供语言服务，不做语义高亮。
- 合集不决定颜色，颜色由编辑器的颜色主题决定；不附带主题。
- TextMate 与 Tree-sitter 的原则相同，但分成两条线，标签体系不追求一致。mokume 已停做，这个仓库独立维护。
- 上游语法文件不是本仓库的代码，保留各自的 license。
- 共同理念原来是单独的 `shikimoku-mokume.md`，现在是这份内部文档的一部分，不再保留那份文件。

## 已定

- 仓库形态：单包 VS Code 语法扩展。`package.json` 同时是扩展清单，通过 `contributes.languages` 和 `contributes.grammars` 声明语言、文件类型、scope 和语法文件。没有 `main`，不启动扩展进程。
- 语言清单：`tm-grammars` 的全部 242 个语法，另加它的 18 个 injection grammar。234 个语言能按文件自动识别，8 个没有文件关联（`angular-html`、`angular-ts`、`coq`、`html-derivative`、`nextflow-groovy`、`ts-tags`、`v`、`vue-html`）。
- 上游：`tm-grammars` 固定在 dev catalog，作为同步来源。
- 语言元数据：`languages.json` 里维护每个语法的 VS Code 语言 id、别名、扩展名、文件名、pattern 和 firstLine。
- 同步：`pnpm sync` 运行 `scripts/sync.ts`，把 `syntaxes/*.json`、`package.json` 的 `contributes` 和 `THIRD_PARTY_NOTICES.md` 从 `tm-grammars` 生成出来。生成结果提交进 git，`pnpm check` 里的 `sync:check` 会校验是否过期。
- 可编辑的源：`languages.json`、`scripts/`、`vite.config.ts`、`docs/`、`package.json` 的非 `contributes` 字段。不要手改 `syntaxes/` 和 `contributes`。
- 文件类型冲突：同一个扩展名只留在一个语言上。VS Code 会采用 `contributes.languages` 里最后声明的那个语言，而 sync 按语法名排序输出；改动见 `docs/MAINTAINING.md` 和 git 历史。
- 同步更新：`.github/workflows/update-tm-grammars.yml` 每周和手动触发时拉取新的 `tm-grammars` 版本，跑同步和检查，成功时开 PR，不自动合并。新语法缺元数据时 `pnpm sync` 会失败。
- 发布：只发 VS Code Marketplace 和 Open VSX，两个都用 GitHub OIDC Trusted Publishing，不存 token。`pnpm release` 用 bumpp 改版本、提交 `build: release vX.Y.Z`、打 tag 并推送；`.github/workflows/release.yml` 校验版本、发布两边并生成 GitHub Release。publisher 和 Open VSX namespace 都是 `froQ`。完整流程和策略配置见 `RELEASE.md`。
- 打包：`pnpm dlx @vscode/vsce package --no-dependencies --out shikimoku.vsix`。
- License：本仓库代码 MIT，见 `LICENSE`。打包进来的语法文件保留上游 license，汇总在 `THIRD_PARTY_NOTICES.md`。
- README 和 `docs/MAINTAINING.md`：英文。
- 工具链：froq 默认。Node 固定在 `mise.toml`，pnpm 走 `packageManager`，配置在 `vite.config.ts`。

## 检查

`pnpm check` 跑 lint、format check、typecheck、sync:check。`pnpm test` 跑单元测试。`check` 失败不提交。
