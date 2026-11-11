/**
 * 集中管理所有外部链接与站点常量（PRD §27）。
 * 组件中不得硬编码 URL。
 */

const REPO_BASE = 'https://github.com/cholf5/tokenmetry';
/** 直链前缀：GitHub 把 latest 解析成最新 tag，文件名必须精确匹配（见下方 downloads 注释） */
const LATEST = `${REPO_BASE}/releases/latest/download/`;

export const site = {
  name: 'Tokenmetry',
  domain: 'tokenmetry.app',
  url: 'https://tokenmetry.app',
  /** 产品主仓库 */
  repo: REPO_BASE,
  /** 全量版本页 = GitHub Releases（PRD §2）；各平台直链见 downloads，此页降为次要入口 */
  releases: `${REPO_BASE}/releases`,
  /**
   * 平台直链下载（L14）：主仓库 CI 在 release 时额外上传一份「固定文件名」别名
   * （.github/workflows/ci.yml 的 Generate stable-name aliases 步骤），因此
   * latest/download/<固定名> 永久有效，站点无需在运行时解析 tag，仍是纯静态。
   *
   * 注意：带版本号的原名是应用内自动更新器（UpdateAssets.cs）的硬契约，不可改动；
   * 别名只是官网手点入口。平台/架构/打包方式变动时，此表与 CI 别名步骤同步改。
   */
  downloads: {
    /** 无 JS 兜底与绝对主力平台：Windows 安装器（双击即装，17MB；zip 有 71MB） */
    windows: `${LATEST}Tokenmetry-windows-x64-setup.exe`,
    windowsPortable: `${LATEST}Tokenmetry-windows-x64.zip`,
    macArm: `${LATEST}Tokenmetry-macos-arm64.zip`,
    macIntel: `${LATEST}Tokenmetry-macos-x64.zip`,
    linux: `${LATEST}Tokenmetry-linux-x64.zip`,
  },
  license: 'https://github.com/cholf5/tokenmetry/blob/main/LICENSE',
  licenseShort: 'AGPL-3.0',
  author: 'cholf5',
  authorUrl: 'https://github.com/cholf5',
  /** CI 实际产出的三平台包（README 快速开始：macOS arm64/x64 .app zip、Windows/Linux 单文件 zip） */
  platforms: ['Windows', 'macOS', 'Linux'] as const,
  /** 数据源数量，以主仓库采集管道注册表为准（当前 20，含 Cindy） */
  sourceCount: 20,
  /** 固定视图数量，以 src/Tokenmetry.App/Views 为准（README 特性节写 9，架构节写 8，代码为 9） */
  viewCount: 9,
} as const;
