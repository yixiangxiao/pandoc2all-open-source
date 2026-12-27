// Pandoc 输入格式注册表：扩展名 → pandoc reader 映射与格式能力。
// 纯常量与纯函数（无 DOM / 无依赖），主线程（DropZone、选项面板显隐）
// 与 Worker（选项构建、MIME、meta 分发）共用。

/** pandoc reader 名称（即 convert() 的 from 字段取值） */
export type PandocFromFormat =
  | "docx"
  | "odt"
  | "epub"
  | "html"
  | "markdown"
  | "rst"
  | "latex"
  | "org"
  | "csv"
  | "tsv"
  | "mediawiki"
  | "docbook"
  | "opml"
  | "ipynb";

export interface PandocFormatInfo {
  format: PandocFromFormat;
  /** 接受的扩展名（小写、含点） */
  extensions: string[];
  /** 挂载到 pandoc files map 的 Blob MIME */
  mime: string;
  /** 本站 meta 提取器支持（front matter 选项仅对这些格式显示） */
  hasMetadata: boolean;
  /** 含内嵌媒体（imageMode / extract-media 仅对这些格式显示） */
  hasEmbeddedMedia: boolean;
}

export const PANDOC_INPUT_FORMATS: readonly PandocFormatInfo[] = [
  {
    format: "docx",
    extensions: [".docx"],
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    hasMetadata: true,
    hasEmbeddedMedia: true,
  },
  {
    format: "odt",
    extensions: [".odt"],
    mime: "application/vnd.oasis.opendocument.text",
    hasMetadata: true,
    hasEmbeddedMedia: true,
  },
  {
    format: "epub",
    extensions: [".epub"],
    mime: "application/epub+zip",
    hasMetadata: true,
    hasEmbeddedMedia: true,
  },
  {
    format: "html",
    extensions: [".html", ".htm"],
    mime: "text/html",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "markdown",
    extensions: [".md", ".markdown"],
    mime: "text/markdown",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "rst",
    extensions: [".rst"],
    mime: "text/x-rst",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "latex",
    extensions: [".tex", ".latex"],
    mime: "application/x-tex",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "org",
    extensions: [".org"],
    mime: "text/x-org",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "csv",
    extensions: [".csv"],
    mime: "text/csv",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "tsv",
    extensions: [".tsv"],
    mime: "text/tab-separated-values",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "mediawiki",
    extensions: [".mediawiki", ".wiki"],
    mime: "text/x-wiki",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "docbook",
    extensions: [".docbook", ".dbk"],
    mime: "application/docbook+xml",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "opml",
    extensions: [".opml"],
    mime: "text/x-opml",
    hasMetadata: false,
    hasEmbeddedMedia: false,
  },
  {
    format: "ipynb",
    extensions: [".ipynb"],
    mime: "application/x-ipynb+json",
    hasMetadata: false,
    hasEmbeddedMedia: true,
  },
];

const EXT_TO_FORMAT = new Map<string, PandocFromFormat>(
  PANDOC_INPUT_FORMATS.flatMap((f) => f.extensions.map((e) => [e, f.format]))
);

const FORMAT_TO_INFO = new Map<PandocFromFormat, PandocFormatInfo>(
  PANDOC_INPUT_FORMATS.map((f) => [f.format, f])
);

/**
 * PDF 输入：不走 pandoc reader（pandoc 没有 PDF reader），
 * 由 @firecrawl/pdf-inspector-wasm（Rust→WASM，MIT）独立引擎处理，
 * 输出结构化 Markdown；非 markdown 输出再把 Markdown 串给 pandoc 二次转换。
 */
export const PDF_INPUT_EXTENSIONS = [".pdf"] as const;

/** 文件是否为 PDF 输入（pdf-inspector 引擎，而非 pandoc reader） */
export function isPdfFile(fileName: string): boolean {
  return /\.pdf$/i.test(fileName);
}

/**
 * Excel 输入：不走 pandoc reader（pandoc 没有 xlsx/xls reader），
 * 由 SheetJS CE（Apache-2.0）独立引擎解析为 HTML 表格后串给 pandoc 二次转换。
 * 扩展名清单与 isXlsxFile 判定统一放在 lib/converter/xlsx.ts（与管线逻辑同处）。
 */
import { XLSX_INPUT_EXTENSIONS, isXlsxFile } from "./xlsx";
export { XLSX_INPUT_EXTENSIONS, isXlsxFile };

/** 按文件名扩展名推断 pandoc 输入格式；不支持返回 null（.doc / .xml 等二义性扩展不猜） */
export function pandocFormatForFile(fileName: string): PandocFromFormat | null {
  const m = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
  if (!m) return null;
  return EXT_TO_FORMAT.get(`.${m[1]}`) ?? null;
}

export function pandocFormatInfo(format: PandocFromFormat): PandocFormatInfo {
  return FORMAT_TO_INFO.get(format)!;
}

/** DropZone 文件选择器 accept 属性。.doc 保留：OS 层放行后在 UI 给出友好"不支持"提示 */
export const PANDOC_ACCEPT_ATTR = [
  ...PANDOC_INPUT_FORMATS.flatMap((f) => f.extensions),
  ...PDF_INPUT_EXTENSIONS,
  ...XLSX_INPUT_EXTENSIONS,
  ".doc",
].join(",");

// ===== 按输出格式收敛的着陆页注册表 =====
// 4 条正向（X → markdown/html/rst/latex）+ 1 条反向（markdown → X）。
// 每条对应一个 /[locale]/<slug>/ 路由 + 字典 targetPages.<format>。

/** 正向收敛着陆页：按输出格式（writer）索引 */
export const TARGET_LANDING_PAGES = [
  { format: "markdown", slug: "to-markdown" },
  { format: "html", slug: "to-html" },
  { format: "rst", slug: "to-rst" },
  { format: "latex", slug: "to-latex" },
] as const;

/** 正向收敛页输出格式：markdown | html | rst | latex（不含 docx，docx 仅 PDF 目标页用） */
export type BaseTargetFormat = (typeof TARGET_LANDING_PAGES)[number]["format"];

import type { PandocOutputFormat } from "@/lib/types";
// 着陆页 format 取值并集：正向收敛页（markdown/html/rst/latex）
// + PDF 目标页额外复用 docx（pdf-to-docx 走同一 TargetToolPage 组件）
export type TargetLandingFormat = BaseTargetFormat | "docx";
// 运行时校验：TargetLandingFormat ⊂ PandocOutputFormat
const _typeCheck: TargetLandingFormat extends PandocOutputFormat ? true : false = true;
void _typeCheck;

const SLUG_TO_TARGET = new Map<string, BaseTargetFormat>(
  TARGET_LANDING_PAGES.map((p) => [p.slug, p.format])
);

export function targetFromSlug(slug: string): BaseTargetFormat | null {
  return SLUG_TO_TARGET.get(slug) ?? null;
}

/** 反向收敛着陆页：Markdown → docx/odt/html/rst/latex（单页） */
export const REVERSE_LANDING_PAGE = {
  slug: "from-markdown",
} as const;

/** PDF 着陆页：pdf-inspector 引擎 → Markdown（单页，字典 pdfPage） */
export const PDF_LANDING_PAGE = {
  slug: "pdf-to-markdown",
} as const;

/** OCR 着陆页：图片 / 扫描版 PDF → Markdown（单页，字典 ocrPage） */
export const IMAGE_OCR_LANDING_PAGE = {
  slug: "image-to-markdown",
} as const;

/** Excel 着陆页：SheetJS 引擎 → 各输出格式（单页，字典 xlsxPage） */
export const XLSX_LANDING_PAGE = {
  slug: "excel-to-markdown",
} as const;

/** Markdown → PDF 着陆页（打印对话框路线，字典 pdfOutPage） */
export const PDF_OUTPUT_LANDING_PAGE = {
  slug: "markdown-to-pdf",
} as const;

/**
 * PDF 输入 → 指定输出格式的着陆页。
 * 复用同一条串联管线（pdf-inspector 直出 Markdown → pandoc writer 二次转换），
 * 字典分别为 pdfDocxPage / pdfHtmlPage，CTA → /pandoc/?output={format}。
 */
export const PDF_TARGET_LANDING_PAGES = [
  { slug: "pdf-to-docx", format: "docx", dictKey: "pdfDocxPage" },
  { slug: "pdf-to-html", format: "html", dictKey: "pdfHtmlPage" },
] as const;

/**
 * 场景着陆页（内容页零 JS，字典 scenarioPages[slug]）。
 * pipeline 决定 CTA 指向：
 *   - "print"：Markdown 文本 → PDF，CTA 去 /[locale]/markdown-to-pdf/（浏览器打印管线，支持 Paste）
 *   - "docx"：Word 文档 → Markdown，CTA 去 /[locale]/pandoc/?output=markdown（Pandoc WASM 引擎）
 */
export const SCENARIO_LANDING_PAGES = [
  { slug: "chatgpt-to-pdf", pipeline: "print" },
  { slug: "claude-to-pdf", pipeline: "print" },
  { slug: "resume-to-pdf", pipeline: "print" },
  { slug: "report-to-pdf", pipeline: "print" },
  // Word → 目标平台 / 工作流长尾场景
  { slug: "word-to-obsidian", pipeline: "docx" },
  { slug: "word-to-notion", pipeline: "docx" },
  { slug: "word-to-github-readme", pipeline: "docx" },
  { slug: "word-to-hugo", pipeline: "docx" },
] as const;

export type ScenarioPipeline = (typeof SCENARIO_LANDING_PAGES)[number]["pipeline"];

export type ScenarioLandingSlug = (typeof SCENARIO_LANDING_PAGES)[number]["slug"];

/** 剥离 Markdown 源文件扩展名（.md / .markdown / .txt），用于反向转换输出文件名 */
export function stripMdExt(name: string): string {
  return name.replace(/\.(md|markdown|txt|tex|latex)$/i, "") || "document";
}
