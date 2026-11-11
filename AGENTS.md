# AGENTS.md

Tokenmetry 官网（tokenmetry.app）：Astro 5 纯静态落地页，10 语种（en 为默认语言占 `/`，zh / zh-Hant / ja / ko / pt-BR / ru / es / de / fr 在 `/{lang}`）、明暗双主题。本仓库只含网站，产品本体在 [cholf5/tokenmetry](https://github.com/cholf5/tokenmetry) 主仓库。

## 命令

```bash
pnpm install
pnpm dev             # http://localhost:4321
pnpm build           # 先 node scripts/check-locales.mjs 再 generate-og.mjs 再 astro build → dist/
pnpm preview         # 预览 dist/
pnpm locales:check   # 仅校验 10 份字典与 zh 逐 key 对齐（数组长度、{0} 占位符、app 段注入）
pnpm og              # 仅重新生成 OG 分享图（public/og-{zh,en}.png，已 gitignore）
pnpm icons           # 重新烘焙站点图标（public/favicon-{16,32}.png、apple-touch-icon.png，入库提交）
```

包管理器用 pnpm。无测试、无 lint；不要虚构 lint/test 命令。

## 结构与分层

- `src/config/site.ts` — **所有外部链接与站点常量集中于此**，组件不得硬编码 URL（sourceCount=20、viewCount=9 等数字以主仓库为准）。含 `downloads`：五平台直链（`releases/latest/download/<固定名>`），主按钮默认指向 Windows 安装器，其余入口见 `DownloadCtas.astro`。
- `src/i18n/ui.ts` — i18n 聚合层：`Locale` 联合类型（10 语）、`LANGUAGES` 语种元数据（URL 前缀 / hreflang 标签 / og:locale / 语言本名 / 移动端短码）、`defaultLocale='en'`、`visualLocale()` 映射。组件统一接收 `locale` prop 从 `ui[locale]` 取文案。
- `src/i18n/locales/{locale}.ts` — 字典本体，结构以 zh.ts 为基准逐 key 对齐（`pnpm locales:check` 校验）；zh/en 含 `app` 段，其余语种为 `Omit<Dict, 'app'>`。
- `src/layouts/Layout.astro` — SEO / canonical / hreflang / OG meta + 主题系统 + 首访语言协商 + 交互委托脚本。
- `src/components/HomePage.astro` — 首页唯一模板，所有语种共用（区块结构只此一份）。
- `src/components/` — 页面区块（Nav、Hero、Why、Reconciliation、ViewsTour、TrayMoment、SourcesWall、LocalFirst、Outro、Footer）。
- `src/components/visuals/` — 产品 UI 的 HTML 复刻（9 个视图 + Mark.astro 品牌 logo），Hero/ViewsTour/TrayMoment 消费；只接收 `VisualLocale`（'zh' | 'en'），几何取自主仓库 lobe-icons 资源。
- `src/data/app-demo.ts` — 复刻演示数据与数字格式化（FormatCompact 移植自主仓库 TrendChart；zh 用 万/亿，其余语种用 K/M）。
- `src/assets/brand/app-icon.svg` — 站点图标唯一母版（主仓库 D-018 定稿 v1 绿柱）；`Logo.astro` 内联同几何，favicon 由 `scripts/generate-icons.mjs` 从它烘焙。
- `src/styles/global.css` — 设计令牌 + 各语种字体栈（zh-Hant/ja/ko 有专属 CJK 栈，按 `html[lang]` 切换）；`src/styles/app-ui.css` — UI 复刻层（产品令牌明暗翻转 + `--u` 容器查询缩放）。
- `scripts/generate-og.mjs` — 构建时用 resvg 生成 OG 图（只烘焙中英两版：zh/zh-Hant 用 og-zh，其余用 og-en）。
- `scripts/check-locales.mjs` — 构建前字典结构校验（并提醒尚未翻译的 PLACEHOLDER 语种）。

## 硬性约定

1. **多语同步**：首页模板只有 `src/components/HomePage.astro` 一份，所有语种共用；新增语种 = 在 `src/i18n/locales/` 加字典（从占位模板起）+ 在 `ui.ts` 的 `LANGUAGES` 与 `ui` 装配各加一条，页面无需改动。**文案改动**要同步改所有已翻译语种（至少 zh + en，其余语种按 `pnpm locales:check` 的结构校验保证不漏 key）。
2. **文案改动**改 `src/i18n/locales/{locale}.ts`，不是改组件里的字符串；**链接改动**改 `src/config/site.ts`；**语种元数据**（URL/hreflang/本名）改 `ui.ts` 的 `LANGUAGES`。
3. **零框架 JS**：站内唯一运行时 JS 是 Layout.astro 里四段内联脚本（主题初始化必须首帧前执行防闪烁，localStorage key `tk-theme`；语言协商：`tk-locale` 存语言菜单的显式选择，裸根路径一律自动送回所选语言，无显式选择时才按浏览器语言每会话协商一次；交互委托处理 `[data-theme-toggle]`、菜单开合（`details[data-menu]`，语言与下载共用）与 `[data-lang-link]` 选择记忆；下载平台检测改写 `[data-dl-main]`/`[data-dl-text]`，配置由 `#tk-dl` 的 JSON 服务端注入，零额外请求）。不要引入前端框架或额外脚本。
4. **内容不虚构**：产品功能表述以主仓库 README 与代码为准；配色令牌与主仓库 `src/Tokenmetry.App/Styles/Tokens.axaml` 同源，产品改版需同步 `global.css` 与 `app-ui.css`。图表系列色（`--series-*`）明暗共用，不随主题翻转。
5. 功能配图用 `src/components/visuals/` 的 HTML 复刻（一套组件随 `[data-theme]`/`VisualLocale` 出明暗双语四变体，矢量清晰、零图片请求；2e69663 的截图方案已于 2026-10-26 回撤，`src/assets/shots/` 已删）。复刻的数字与文案不许虚构：stub 视图以主仓库 `tests/Tokenmetry.App.Headless.Tests/Shell/SiteShotsTests.cs` 的 `SiteData` 为准，总览为真机手记数字；产品 UI 改版需同步复刻组件。**app 段不随站点语种走**：产品本体只有 zh/en 两语，`visualLocale()` 把 zh/zh-hant 映射到 zh.app、其余语种映射到 en.app；产品内新增语言时才扩此映射与字典 app 段。
6. 默认主题为 dark（`<html data-theme="dark">`）；默认语言为 en（根路径 `/`）；`trailingSlash: 'never'`，canonical 由 `ui.ts` 的 `localePath()` 拼接（en 为 `/`，其余为 `/{lang}`）；旧路径 `/en` 由 astro.config 的 redirects 跳回根路径。

## 已知坑

- **下载直链依赖主仓库的固定名别名资产**：`site.downloads` 用的是 `releases/latest/download/<固定名>`（`Tokenmetry-windows-x64-setup.exe` 等），GitHub 该端点要求文件名字面固定，而主仓库资产名带版本号（`Tokenmetry-0.5.0-win-x64-setup.exe`）。固定名副本由主仓库 `.github/workflows/ci.yml` 的 `Generate stable-name aliases` 步骤在 release 时 cp 后一并上传。**带版本号的原名不可改**：应用内更新器 `UpdateAssets.cs` 按确切名称下载、sha256 sidecar 名也随之派生，改名会废掉所有已安装客户端的自动更新。新增平台/架构或改打包方式时，`site.downloads` 与那个 CI 步骤必须同步改，否则按钮直接 404（`latest/download/` 对不存在的文件名不会回落）。
- **数据源口径以主仓库采集管道注册表为准**：当前 20 源（19 个原适配器 + Cindy），`SourcesWall` 的计数读 `site.sourceCount`，不再写字面量。Cindy 的口径（只接 Pi runtime、Claude Code / Codex 当 runtime 时仍归各自 Agent、网关回填的 0 成本按未计价、文件级归属仲裁不双算）写在 `sources.note`，改这段文案前先核对主仓库 `src/Tokenmetry.Infrastructure/Cindy/` 与 `LocalIngestionDataSource.ApplyFileOwnership`；主仓库 README 尚未列 Cindy，别再拿 README 的「19 源」当依据。
- `src/components/visuals/` 复刻的锚定数据是主仓库 `SiteShotsTests.SiteData`（截图渲染日 2026-10-25：星期分布、最活跃日 2026-10-22 等相对量都锚定该日）；总览为真机手记（35.22亿 / $137.49 / 432 会话，zh「最近更新 19:39」、en「19:44」）。改数字先对 SiteData，别凭印象。
- 海报复刻（`Poster*.astro`）的锚定数据是主仓库 `PromoShotsTests.PvData`（固定窗口 2026-10-09..11-07，峰值日 10-22 对齐上一条锚定；数据常量在 `src/data/app-demo.ts` 的 `poster*` 段，整数经 IEEE754 `(long)` 截断与 PV 海报逐字一致）。产品海报改版需同步复刻组件与这批常量；热力/节律色阶档位是 `SharePosterHeatmap.LevelFor` 的秩均分逻辑，别手改档位。
- `public/og-*.png` 是构建产物且被 gitignore，改动 OG 文案后跑 `pnpm og` 重新生成；OG 图只有中英两版，新增语种不新增 OG 图（见 generate-og.mjs 的回退映射）。
- 改品牌图标的同步点：`src/assets/brand/app-icon.svg`（母版）→ `Logo.astro`（内联几何）→ `pnpm icons` 重烘焙 favicon 并提交。apple-touch-icon 是方角全出血版（iOS 自裁圆角），由脚本自动处理。
- `pnpm-workspace.yaml` 的 `allowBuilds`（esbuild、sharp、workerd）是 pnpm 构建脚本白名单，勿删。workerd 是给 Cloudflare CI 用的：构建时它会往项目里临时装 wrangler，其依赖 workerd 的构建脚本须放行，否则 pnpm 12 报 `ERR_PNPM_IGNORED_BUILDS`。
- `package.json` 的 `packageManager` 钉住 pnpm 版本，勿删：Cloudflare 靠它选 pnpm，否则按 `lockfileVersion: 9.0` 推断成 pnpm 9，会因 `pnpm-workspace.yaml` 无 `packages` 字段报 "packages field missing or empty"。改动该字段后需重跑 `pnpm install` 刷新 lockfile 里的 `packageManagerDependencies`，否则 frozen 安装失败。
- `scripts/check-locales.mjs` 依赖 Node ≥ 23.6 的原生 TS 类型剥离直接 import .ts（本机 Node 25 可用；若 CI Node 版本更低，需改用 tsx 或编译后运行）。
- 法语字典字符串内的撇号一律用 ’（U+2019），裸 `'` 会破坏单引号 TS 字符串——`pnpm build` 过了不代表渲染没问题，改 fr 文案时留意。
