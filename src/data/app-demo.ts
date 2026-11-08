/**
 * 官网 UI 复刻（src/components/visuals/）的演示数据与数字格式化。
 *
 * 数据出处（不虚构）：
 * - 总览（overview-*）：真机手记数字，与原 overview-{locale}-{theme}.png 逐字一致；
 * - 其余视图：主仓库 tests/Tokenmetry.App.Headless.Tests/Shell/SiteShotsTests.cs 的
 *   SiteData 受控演示数据（截图渲染于 2026-10-25，星期分布 / 最活跃日与该日历一致）。
 *
 * FormatCompact / FormatCost 移植自主仓库 Controls/TrendChart.axaml.cs（尾数 ≥1000 取整、
 * ≥100 一位小数、其余两位，越档尾数升档），保证两语言数字与产品逐字相同。
 * 0ebdcdf 起：未达单位档（zh<1万 / en<1K）保留千分位（产品 "#,0.##"），两处同步；
 * 总览预览表 token 同批改紧凑格式（DimensionRowViewModel 与模型/项目页同口径）。
 */
import type { VisualLocale } from '../i18n/ui';

/* ── 数字格式化（移植 TrendChart.FormatCompact / FormatCostUsd）── */

const zhUnits = [
  { threshold: 1e4, divisor: 1e4, unit: '万' },
  { threshold: 1e8, divisor: 1e8, unit: '亿' },
  { threshold: 1e12, divisor: 1e12, unit: '万亿' },
];

const enUnits = [
  { threshold: 1e3, divisor: 1e3, unit: 'K' },
  { threshold: 1e6, divisor: 1e6, unit: 'M' },
  { threshold: 1e9, divisor: 1e9, unit: 'B' },
  { threshold: 1e12, divisor: 1e12, unit: 'T' },
];

export function fmtCompact(value: number, locale: VisualLocale): string {
  const units = locale === 'zh' ? zhUnits : enUnits;
  const abs = Math.abs(value);
  let index = -1;
  for (let i = units.length - 1; i >= 0; i--) {
    if (abs >= units[i].threshold) {
      index = i;
      break;
    }
  }
  if (index < 0) {
    // 未达首个单位档时保留千分位（0ebdcdf：产品 "#,0.##"；zh/en 分组符同为逗号）
    return value.toLocaleString('en-US', { maximumFractionDigits: 2 });
  }
  // 尾数取整达到本档上限（9999.5万 → 10000万）时升入上一档（上限 = 下一档阈值 / 本档除数）
  if (index + 1 < units.length && Math.round(abs / units[index].divisor) >= units[index + 1].threshold / units[index].divisor) index++;
  const scaled = value / units[index].divisor;
  const digits = Math.abs(scaled) >= 1000 ? 0 : Math.abs(scaled) >= 100 ? 1 : 2;
  let text = scaled.toFixed(digits);
  if (text.includes('.')) text = text.replace(/0+$/, '').replace(/\.$/, '');
  return text + units[index].unit;
}

export const fmtCost = (known: number | null, hasUnknown = false): string | null =>
  known === null ? null : `$${known.toFixed(2)}${hasUnknown ? '+' : ''}`;

export const fmtN0 = (n: number): string => n.toLocaleString('en-US');

export const fmtPct1 = (share: number): string => `${(share * 100).toFixed(1)}%`;

/* ── 总览（真机手记，与原截图逐字一致）── */

export const overview = {
  totalText: { zh: '35.22亿', en: '3.52B' } as Record<VisualLocale, string>,
  /** KPI 与脚注：值 + 环比极性（0ebdcdf 语义色：cost 降=好/升=坏，用量与会话数中性，缓存占比升=好） */
  kpis: {
    tokens: { delta: '158.2%', valence: 'neutral' as const },
    cost: { delta: '128.3%', valence: 'bad' as const, value: '$137.49' },
    sessions: { delta: '163.4%', valence: 'neutral' as const, value: '432' },
    cache: { delta: '0.4%', valence: 'bad' as const, value: '96.6%' },
  },
  /** 按日汇总 10/1–10/25（单位 M），与原趋势图逐点校准 */
  trendM: [
    95, 108, 105, 105, 107, 148, 127, 62, 80, 155, 205, 405, 295, 48, 130, 122, 425, 95, 65, 30, 5, 0, 45, 200, 125,
  ],
  /** 轴刻度标签恒为 ASCII 短单位（ScottPlot 无 CJK 字形，两语言一致） */
  trendXLabels: ['10/1/2026', '10/4/2026', '10/7/2026', '10/10/2026', '10/13/2026', '10/16/2026', '10/19/2026', '10/22/2026', '10/25/2026'],
  trendYLabels: ['0', '100M', '200M', '300M', '400M'],
  agentDonut: {
    segments: [
      { name: 'ZCode', share: 97.9, color: 'var(--series-0)' },
      { name: 'OpenCode', share: 2.1, color: 'var(--series-1)' },
    ],
  },
  /** 预览表：原始 token 数按 fmtCompact 出文案（0ebdcdf 起总览预览表与模型页同口径） */
  models: [
    { logo: 'zai', name: 'glm-5-3-flash', tokens: 3_386_191_480, share: '96.2%' },
    { logo: 'deepseek', name: 'deepseek-flash', tokens: 95_470_684, share: '2.7%' },
    { logo: 'zai', name: 'glm-5-3', tokens: 39_842_526, share: '1.1%' },
    { logo: 'zai', name: 'ark-code-latest', tokens: 344_941, share: '0.0%' },
  ],
  typeDonut: {
    segments: [
      { share: 2.8, color: '#4c8dff' },
      { share: 0.6, color: '#a779ff' },
      { share: 96.6, color: '#38d6a4' },
    ],
  },
  updated: { zh: '19:39', en: '19:44' } as Record<VisualLocale, string>,
};

/* ── 会话/Agent/模型/项目/时间/成本（SiteData，周口径：36.44M token / $81.22+ / 214 会话）── */

export const week = {
  tokens: 36_440_000,
  cacheRead: 28_430_000,
  knownCost: 81.22,
  hasUnknownCost: true,
  sessions: 214,
  cacheShare: 0.78,
  prev: { tokens: 33_100_000, cost: 74.9, sessions: 198, cacheShare: 0.76 },
};

export const agentRows = [
  { key: 'Claude Code', logo: 'claudeCode', sessions: 86, input: 1_912_800, output: 797_000, total: 15_940_000, cost: 38.62 },
  { key: 'Codex', logo: 'codex', sessions: 54, input: 1_179_600, output: 491_500, total: 9_830_000, cost: 23.15 },
  { key: 'ZCode', logo: 'zai', sessions: 33, input: 625_200, output: 260_500, total: 5_210_000, cost: 12.08 },
  { key: 'Gemini CLI', logo: 'geminiCli', sessions: 24, input: 400_800, output: 167_000, total: 3_340_000, cost: 7.42 },
  { key: 'Kimi Code', logo: 'kimi', sessions: 17, input: 254_400, output: 106_000, total: 2_120_000, cost: null },
] as const;

export const modelRows = [
  { key: 'claude-sonnet-4-5', logo: 'claude', provider: 'Anthropic', agent: 'Claude Code', agentLogo: 'claudeCode', agentExtra: 0, input: 1_711_200, output: 713_000, cacheRead: 11_122_800, total: 14_260_000, cost: 34.85 },
  { key: 'gpt-5.1', logo: 'openai', provider: 'OpenAI', agent: 'Codex', agentLogo: 'codex', agentExtra: 0, input: 1_098_000, output: 457_500, cacheRead: 7_137_000, total: 9_150_000, cost: 21.53 },
  { key: 'glm-5.3', logo: 'zai', provider: 'Z.ai', agent: 'ZCode', agentLogo: 'zai', agentExtra: 0, input: 571_200, output: 238_000, cacheRead: 3_712_800, total: 4_760_000, cost: 11.02 },
  { key: 'gemini-2.5-pro', logo: 'gemini', provider: 'Google', agent: 'Gemini CLI', agentLogo: 'geminiCli', agentExtra: 0, input: 381_600, output: 159_000, cacheRead: 2_480_400, total: 3_180_000, cost: 7.06 },
  { key: 'kimi-k2.5', logo: 'kimi', provider: 'Moonshot', agent: 'Kimi Code', agentLogo: 'kimi', agentExtra: 0, input: 254_400, output: 106_000, cacheRead: 1_653_600, total: 2_120_000, cost: null },
  { key: 'qwen3-coder-plus', logo: 'qwen', provider: 'Alibaba', agent: 'ZCode', agentLogo: 'zai', agentExtra: 2, input: 230_400, output: 96_000, cacheRead: 1_497_600, total: 1_920_000, cost: 4.81 },
  { key: 'claude-haiku-4.5', logo: 'claude', provider: 'Anthropic', agent: 'Claude Code', agentLogo: 'claudeCode', agentExtra: 2, input: 126_000, output: 52_500, cacheRead: 819_000, total: 1_050_000, cost: 0.95 },
] as const;

export const modelTotals = { input: 4_372_800, output: 1_822_000, cacheRead: 28_423_200, total: 36_440_000, cost: 80.22 };

export const projectRows = [
  { key: 'checkout-api', sessions: 38, total: 11_820_000, cost: 27.41, share: 0.324, avg: 311_053 },
  { key: 'tokenmetry', sessions: 52, total: 9_640_000, cost: 22.18, share: 0.265, avg: 185_385 },
  { key: 'billing-etl', sessions: 41, total: 6_350_000, cost: 14.52, share: 0.174, avg: 154_878 },
  { key: 'rag-playground', sessions: 47, total: 5_230_000, cost: 11.84, share: 0.144, avg: 111_277 },
  { key: 'cholf-site', sessions: 36, total: 3_400_000, cost: 5.27, share: 0.093, avg: 94_444 },
] as const;

/** 周一..周日（截图渲染周 2026-10-19..10-25），share 单位 % */
export const weekdayRows = [
  { tokens: 4_600_000, share: 12.6 },
  { tokens: 7_200_000, share: 19.8 },
  { tokens: 5_400_000, share: 14.8 },
  { tokens: 8_100_000, share: 22.2 },
  { tokens: 6_500_000, share: 17.8 },
  { tokens: 2_400_000, share: 6.6 },
  { tokens: 2_240_000, share: 6.1 },
] as const;

/** 按小时分布 0..23 时（单位 M；14 时为高峰 2.4M = 12.2%） */
export const hourlyM = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.9, 2.1, 1.8, 0.8, 1.2, 2.4, 2.0, 1.7, 1.1, 0.5, 0.9, 1.9, 1.6, 0.7, 0];

export const hourlyYLabels = ['0', '500K', '1M', '1.5M', '2M', '2.5M'];

export const timeKpi = {
  peak: '14:00—15:00',
  peakShare: '12.2%',
  peakDay: '2026-10-22',
  peakDayTokens: 8_100_000,
  dailyAvg: 5_205_714,
  activeDays: 7,
};

export type SessionRow = {
  project: string;
  sessionId: string;
  agent: string;
  agentLogo: string;
  model: string;
  tokens: number;
  cost: number | null;
  hoursAgo: number;
};

/** 与 SiteData.Sessions() 同序；会话 ID 每次 headless 渲染重新生成，取自原截图留档 */
export const sessionRows: Record<VisualLocale, SessionRow[]> = {
  zh: [
    { project: 'checkout-api', sessionId: 'c1d18efd-605d-46c3-b4ed-ba2c6e78f0de', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-sonnet-4-5', tokens: 2_410_000, cost: 5.87, hoursAgo: 9 },
    { project: 'checkout-api', sessionId: '34bd5246-0805-45ec-8ff8-ff3a846bfe09', agent: 'Codex', agentLogo: 'codex', model: 'gpt-5.1', tokens: 860_000, cost: 2.03, hoursAgo: 11 },
    { project: 'tokenmetry', sessionId: 'fd8b51ff-ff11-4b8e-9097-f13566d1ea9f', agent: 'ZCode', agentLogo: 'zai', model: 'glm-5.3', tokens: 1_730_000, cost: 4.01, hoursAgo: 8 },
    { project: 'tokenmetry', sessionId: '4aeba7ab-1f07-4c1c-b9d2-8482c017f069', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-sonnet-4-5', tokens: 1_180_000, cost: 2.88, hoursAgo: 6 },
    { project: 'rag-playground', sessionId: '0547ae73-8302-45c5-be22-1d6715990cc', agent: 'Gemini CLI', agentLogo: 'geminiCli', model: 'gemini-2.5-pro', tokens: 640_000, cost: 1.42, hoursAgo: 7 },
    { project: 'billing-etl', sessionId: 'b75d10b5-805d-4022-9c89-c73e52d705be', agent: 'Kimi Code', agentLogo: 'kimi', model: 'kimi-k2.5', tokens: 720_000, cost: null, hoursAgo: 5 },
    { project: 'billing-etl', sessionId: 'fadea944-f538-45a2-a2bb-1e31e22e1aaa', agent: 'Codex', agentLogo: 'codex', model: 'gpt-5.1', tokens: 1_050_000, cost: 2.47, hoursAgo: 4 },
    { project: 'cholf-site', sessionId: '32648997-8b78-4fa6-8c56-54afaccc88ef', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-haiku-4.5', tokens: 310_000, cost: 0.28, hoursAgo: 3 },
    { project: 'cholf-site', sessionId: '927985b2-50c9-450f-b0d8-09e471cde478', agent: 'ZCode', agentLogo: 'zai', model: 'glm-5.3', tokens: 540_000, cost: 1.25, hoursAgo: 2 },
    { project: 'rag-playground', sessionId: 'd41d09e2-6b34-4f60-9f2e-0c83ab51e7c2', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-sonnet-4-5', tokens: 940_000, cost: 2.29, hoursAgo: 0 },
  ],
  en: [
    { project: 'checkout-api', sessionId: '33b0a49e-9550-4317-b940-5c98e6da512f', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-sonnet-4-5', tokens: 2_410_000, cost: 5.87, hoursAgo: 9 },
    { project: 'checkout-api', sessionId: '4a807aa6-9786-493a-8dbd-3135dcfdf726', agent: 'Codex', agentLogo: 'codex', model: 'gpt-5.1', tokens: 860_000, cost: 2.03, hoursAgo: 11 },
    { project: 'tokenmetry', sessionId: 'a76efef9-0d56-4c9e-9b08-551553de907c', agent: 'ZCode', agentLogo: 'zai', model: 'glm-5.3', tokens: 1_730_000, cost: 4.01, hoursAgo: 8 },
    { project: 'tokenmetry', sessionId: '53823a68-7ac0-49df-92cd-4a29e4605cb0', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-sonnet-4-5', tokens: 1_180_000, cost: 2.88, hoursAgo: 6 },
    { project: 'rag-playground', sessionId: '6fbf0f29-92de-4d12-bff9-b693966627d1', agent: 'Gemini CLI', agentLogo: 'geminiCli', model: 'gemini-2.5-pro', tokens: 640_000, cost: 1.42, hoursAgo: 7 },
    { project: 'billing-etl', sessionId: '9704a339-3d57-48d2-baec-f5da7c4d97d4', agent: 'Kimi Code', agentLogo: 'kimi', model: 'kimi-k2.5', tokens: 720_000, cost: null, hoursAgo: 5 },
    { project: 'billing-etl', sessionId: '3b399071-676f-4efd-b0f2-9f5c0dd290b6', agent: 'Codex', agentLogo: 'codex', model: 'gpt-5.1', tokens: 1_050_000, cost: 2.47, hoursAgo: 4 },
    { project: 'cholf-site', sessionId: '05a624d5-0981-4521-965e-626c5395f61a', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-haiku-4.5', tokens: 310_000, cost: 0.28, hoursAgo: 3 },
    { project: 'cholf-site', sessionId: '1feaa790-2e24-44ee-b6a2-76e248dbbee9', agent: 'ZCode', agentLogo: 'zai', model: 'glm-5.3', tokens: 540_000, cost: 1.25, hoursAgo: 2 },
    { project: 'rag-playground', sessionId: '8c2f4b7d-51a9-4c3e-a6d8-2f90cb37e154', agent: 'Claude Code', agentLogo: 'claudeCode', model: 'claude-sonnet-4-5', tokens: 940_000, cost: 2.29, hoursAgo: 0 },
  ],
};

/* ── 托盘弹层（今日口径：2.24M / $9.31+ / 79.0%）── */

export const tray = {
  tokens: 2_240_000,
  knownCost: 9.31,
  hasUnknownCost: true,
  cacheShare: 0.79,
  segs: [
    { labelKey: 'input', full: 268_800, pct: '12.0%', color: '#4c8dff' },
    { labelKey: 'output', full: 112_000, pct: '5.0%', color: '#a779ff' },
    { labelKey: 'cache', full: 1_859_200, pct: '83.0%', color: '#38d6a4' },
  ],
  agents: [
    { key: 'Claude Code', logo: 'claudeCode', tokens: 980_000, cost: 4.12, bar: 1 },
    { key: 'Codex', logo: 'codex', tokens: 610_000, cost: 1.47, bar: 0.62 },
    { key: 'ZCode', logo: 'zai', tokens: 430_000, cost: 0.99, bar: 0.44 },
    { key: 'Kimi Code', logo: 'kimi', tokens: 220_000, cost: null, bar: 0.22 },
  ],
} as const;

/* ── 数据与计价（来源扫描快照，最近扫描 21:53）── */

export const sourceRows = [
  { key: 'Claude Code', logo: 'claudeCode', status: 'ok', scan: '21:53', records: 2_184 },
  { key: 'Codex', logo: 'codex', status: 'ok', scan: '21:53', records: 1_462 },
  { key: 'ZCode', logo: 'zai', status: 'ok', scan: '21:53', records: 938 },
  { key: 'DSH', logo: 'dsh', status: 'ok', scan: '21:53', records: 421 },
  { key: 'Gemini CLI', logo: 'geminiCli', status: 'ok', scan: '21:53', records: 356 },
  { key: 'Copilot CLI', logo: 'copilot', status: 'partial', scan: '21:53', records: 128 },
  { key: 'Kimi Code', logo: 'kimi', status: 'nodata', scan: '21:53', records: 0 },
  { key: 'Hermes', logo: 'hermes', status: 'notscanned', scan: null, records: null },
] as const;

/* ── 分享海报（v0.5.0 五风格）──
   数据出处：主仓库 tests/Tokenmetry.App.Headless.Tests/Promo/PromoShotsTests.cs 的
   PvData 受控演示数据（与发布 PV 素材同一 fixture），固定锚 2026-10-09（周五）
   .. 2026-11-07（周六）共 30 天；峰值日 10-22 与 SiteData 的「最活跃日」锚定一致；
   托盘信息卡取峰值日单日切片（真实流程按范围查询，单日卡口径 = 单日数据）。 */

export const posterMeta = {
  start: '2026.10.09',
  end: '2026.11.07',
  days: 30,
  activeDays: 25,
  /** (long) 截断出的 209,899,999 与 PV 海报精确行逐字一致 */
  total: 209_899_999,
  knownCost: 429.1,
  hasUnknownCost: true,
  sessions: 832,
  cacheShare: 0.78,
  peakDay: '2026.10.22',
  peakDayShort: '10.22',
  peakTokens: 21_400_000,
  streakDays: 6,
  trayWeekday: 3, // 周四
} as const;

/** 30 天日序列（单位 M；null = 无数据空日，与 PvData.Shape 逐日一致，索引 0 = 10-09） */
export const posterDailyM: (number | null)[] = [
  7.8, 2.1, null, 8.4, null, 6.9, 9.2, 7.5, 1.8, null,
  8.8, 10.4, 12.6, 21.4, 9.6, 2.4, null, 8.2, 9.9, 7.7,
  11.3, 8.9, 1.6, null, 9.4, 10.8, 8.6, 12.1, 9.7, 2.8,
];

/* 海报三维度排行（PvData 的 Dim 行；Kimi/kimi-k2.5 缺价 = 成本未知不折 0） */
export const posterAgents = [
  { key: 'Claude Code', logo: 'claudeCode', total: 90_200_000, cost: 196.7 },
  { key: 'Codex', logo: 'codex', total: 56_300_000, cost: 122.8 },
  { key: 'ZCode', logo: 'zai', total: 30_600_000, cost: 66.8 },
  { key: 'Gemini CLI', logo: 'geminiCli', total: 19_600_000, cost: 42.8 },
  { key: 'Kimi Code', logo: 'kimi', total: 13_200_000, cost: null },
] as const;

export const posterModels = [
  { key: 'claude-sonnet-4-5', logo: 'claude', total: 89_400_000, cost: 195.8 },
  { key: 'gpt-5.1', logo: 'openai', total: 47_800_000, cost: 104.3 },
  { key: 'glm-5.3', logo: 'zai', total: 24_900_000, cost: 54.3 },
  { key: 'gemini-2.5-pro', logo: 'gemini', total: 16_600_000, cost: 36.2 },
  { key: 'qwen3-coder-plus', logo: 'qwen', total: 11_800_000, cost: 25.7 },
  { key: 'kimi-k2.5', logo: 'kimi', total: 10_700_000, cost: null },
] as const;

export const posterProjects = [
  { key: '/Users/dev/tokenmetry', total: 58_400_000 },
  { key: '/Users/dev/checkout-api', total: 47_200_000 },
  { key: '/Users/work/billing-etl', total: 38_600_000 },
  { key: '/Users/dev/rag-playground', total: 36_900_000 },
  { key: '/Users/dev/cholf-site', total: 28_800_000 },
] as const;

/** 类型构成合计（整数口径同产品：trunc(total×pct/100)，缓存相关 = 读 + 写） */
export const posterTypeSums = (() => {
  let input = 0;
  let output = 0;
  let cache = 0;
  for (const m of posterDailyM) {
    if (m === null) continue;
    const t = Math.trunc(m * 1_000_000);
    input += Math.trunc((t * 12) / 100);
    output += Math.trunc((t * 5) / 100);
    cache += Math.trunc((t * 78) / 100) + Math.trunc((t * 5) / 100);
  }
  return { input, output, cache };
})();

/** 托盘信息卡（峰值日 10-22 单日切片，PvData.SingleDay 的展示值；总数/构成三格
    与 PV 海报逐字一致——21,400,000 是 (long)(21.4×1e6) 按 IEEE754 舍入的真实结果） */
export const posterTray = {
  total: 21_400_000,
  knownCost: 43.75,
  hasUnknownCost: true,
  cacheShare: 0.78,
  segs: [
    { labelKey: 'input', full: 2_568_000, pct: '12.0%', color: '#4c8dff' },
    { labelKey: 'output', full: 1_070_000, pct: '5.0%', color: '#a779ff' },
    { labelKey: 'cache', full: 17_762_000, pct: '83.0%', color: '#38d6a4' },
  ],
  agents: [
    { key: 'Claude Code', logo: 'claudeCode', total: 9_196_188, cost: 20.05, bar: 1 },
    { key: 'Codex', logo: 'codex', total: 5_739_991, cost: 12.52, bar: 0.624 },
    { key: 'ZCode', logo: 'zai', total: 3_119_771, cost: 6.81, bar: 0.339 },
    { key: 'Gemini CLI', logo: 'geminiCli', total: 1_998_284, cost: 4.36, bar: 0.217 },
  ],
  models: [
    { key: 'claude-sonnet-4-5', logo: 'claude', total: 9_114_665, cost: 19.96, bar: 1 },
    { key: 'gpt-5.1', logo: 'openai', total: 4_873_368, cost: 10.63, bar: 0.535 },
    { key: 'glm-5.3', logo: 'zai', total: 2_538_637, cost: 5.54, bar: 0.279 },
  ],
} as const;

/** 节律矩阵（星期×小时 token 数，行主序 d*24+h）：PvData.Rhythm 同式生成 */
const rhythmHourCurveM = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0.9, 2.1, 1.8, 0.8, 1.2, 2.4, 2.0, 1.7, 1.1, 0.5, 0.9, 1.9, 1.6, 0.7, 0];
const rhythmDayWeight = [1, 1, 1, 1, 1, 0.3, 0.06]; // 周一..周日

export const posterRhythm = {
  cells: rhythmDayWeight.flatMap((w) => rhythmHourCurveM.map((h) => Math.trunc(h * w * 520_000))),
  /** 粗精度会话小注（PvData：31 / 2.5% / 224万；份额按产品 BuildUnknownNote 的输出锚定） */
  unknown: { sessions: 31, share: '2.5%', tokens: 2_240_000 },
  /** 并列峰值取最早 (星期, 小时)：周一..周五 14:00 同为 1,248,000 → Mon 14:00 */
  peak: { weekday: 0, hour: 14 },
} as const;

/** 总览海报趋势图 X 轴刻度（ScottPlot 自动刻度的留档位置，ASCII 格式两语言一致） */
export const posterTrendTicks = [
  { index: 6, label: '2026/10/15' },
  { index: 20, label: '2026/10/29' },
] as const;

/** 复刻页设计稿宽度（--dw，供 app-ui.css 的 --u 换算） */
export const designWidth = {
  overview: 1280,
  sessions: 1280,
  cost: 1280,
  models: 1280,
  projects: 1280,
  agents: 1280,
  time: 1280,
  'data-pricing': 1180,
  tray: 420,
  'poster-overview': 1080,
  'poster-milestone': 1080,
  'poster-tray': 900,
  'poster-heat': 828,
  'poster-rhythm': 1788,
} as const;
