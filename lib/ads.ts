// 广告位配置（AdSense）。
//
// 静态导出（output: "export"）：NEXT_PUBLIC_* 变量在构建时内联进产物，
// 修改配置后必须重新执行 `npm run build`，部署平台不需要运行时环境变量。
//
// 渲染条件（缺一不可）：
//   1. NEXT_PUBLIC_ADSENSE_CLIENT 存在，形如 ca-pub-xxxxxxxxxxxxxxxx
//   2. 该槽位存在独立的 ad unit ID（NEXT_PUBLIC_ADSENSE_SLOT_*），
//      或配置了通用兜底 NEXT_PUBLIC_ADSENSE_SLOT_DEFAULT
// 条件不满足时 AdSlot 直接返回 null：不产生 DOM、不加载脚本、不发任何请求。
//
// 一键关闭：NEXT_PUBLIC_ADS_ENABLED=false（优先级最高，方便本地开发）

/** 已接入广告位的页面槽位（与 AdSlot 调用处一一对应） */
export type AdSlotName =
  | "landing-mid" // 格式/场景/OCR 着陆页：教程段之后、FAQ 之前
  | "pandoc-mid" // /pandoc/ 工具页：工具区下方、FAQ 之前
  | "reverse-mid" // 反向转换页：教程段之后、FAQ 之前
  | "docx-editor-mid" // /docx-editor/ 在线 .docx 编辑器：编辑器之后、FAQ 之前
  | "article-inline" // 文章详情：第 3 节之后
  | "compare-inline" // 对比页：第 2 节之后（仅正文间原生位）
  | "home-bottom"; // 首页：工具区与内容区之后、FAQ 之前

export interface AdConfig {
  /** 广告平台（当前仅 AdSense，后续接 Ezoic 在此扩展） */
  provider: "adsense";
  /** ca-pub-xxxxxxxxxxxxxxxx */
  client: string;
  /** 具体广告单元 ID */
  slotId: string;
  /** AdSense data-ad-format */
  format: "auto" | "fluid" | "rectangle" | "horizontal";
  /** 自适应宽度 */
  responsive: boolean;
}

const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const DEFAULT_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT_DEFAULT?.trim();
const ENABLED = process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";

const SLOT_IDS: Record<AdSlotName, string | undefined> = {
  "landing-mid": process.env.NEXT_PUBLIC_ADSENSE_SLOT_LANDING_MID?.trim(),
  "pandoc-mid": process.env.NEXT_PUBLIC_ADSENSE_SLOT_PANDOC_MID?.trim(),
  "reverse-mid": process.env.NEXT_PUBLIC_ADSENSE_SLOT_REVERSE_MID?.trim(),
  "docx-editor-mid": process.env.NEXT_PUBLIC_ADSENSE_SLOT_DOCX_EDITOR_MID?.trim(),
  "article-inline": process.env.NEXT_PUBLIC_ADSENSE_SLOT_ARTICLE_INLINE?.trim(),
  "compare-inline": process.env.NEXT_PUBLIC_ADSENSE_SLOT_COMPARE_INLINE?.trim(),
  "home-bottom": process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME_BOTTOM?.trim(),
};

function buildConfig(slot: AdSlotName): AdConfig | null {
  if (!ENABLED || !CLIENT) return null;
  const slotId = SLOT_IDS[slot] || DEFAULT_SLOT;
  if (!slotId) return null;
  return {
    provider: "adsense",
    client: CLIENT,
    slotId,
    format: "auto",
    responsive: true,
  };
}

// 预计算：返回稳定引用，避免客户端组件每次渲染都触发 effect
const CONFIGS: Record<AdSlotName, AdConfig | null> = {
  "landing-mid": buildConfig("landing-mid"),
  "pandoc-mid": buildConfig("pandoc-mid"),
  "reverse-mid": buildConfig("reverse-mid"),
  "docx-editor-mid": buildConfig("docx-editor-mid"),
  "article-inline": buildConfig("article-inline"),
  "compare-inline": buildConfig("compare-inline"),
  "home-bottom": buildConfig("home-bottom"),
};

/** 取某槽位的广告配置；未配置时返回 null，调用方应渲染空 */
export function getAdConfig(slot: AdSlotName): AdConfig | null {
  return CONFIGS[slot];
}
