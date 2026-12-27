// 类型定义：转换管线的公共契约

/**
 * Pandoc 输出格式（writer）。
 * markdown = 默认 GFM/ plain md；html / rst / latex 由 pandoc writer 直出文本；
 * docx / odt 为二进制 writer（写入 result.files，UI 只给下载按钮）。
 * 注意：非 markdown 输出不再走 imageMode 后处理（pandoc writer 各自处理媒体引用）。
 */
export type PandocOutputFormat =
  | "markdown"
  | "html"
  | "rst"
  | "latex"
  | "docx"
  | "odt";

/** 二进制输出格式（pandoc writer 写入 output-file，而非 stdout） */
export const BINARY_OUTPUT_FORMATS: readonly PandocOutputFormat[] = [
  "docx",
  "odt",
];

export function isBinaryOutputFormat(f: PandocOutputFormat): boolean {
  return f === "docx" || f === "odt";
}

/**
 * CSL 引用配置：内容均为文件文本（浏览器端 citeproc，零上传）。
 * bibliography 必填时启用 citeproc；csl 缺省 = pandoc 默认 Chicago author-date。
 */
export interface CitationsConfig {
  /** BibTeX / CSL-JSON / RIS 文献库内容（.bib / .json / .ris，按内容自动识别） */
  bibliography: string;
  /** CSL 样式文件内容（.csl，可选） */
  csl?: string;
}

/** 转换选项（pandoc 管线） */
export interface ConvertOptions {
  /** 标题风格：atx (# Title) 或 setext (Title\n=====)（仅 markdown 输出生效） */
  headingStyle: "atx" | "setext";
  /** 启用 GFM（表格、删除线、任务列表）（仅 markdown 输出生效） */
  gfm: boolean;
  /** 图片模式：zip = 分离为 images/ 文件；base64 = data URI 内嵌（仅 markdown 输出生效） */
  imageMode: "zip" | "base64";
  /** 生成 YAML front matter（标题/作者/日期，来自 docProps）（仅 markdown 输出生效） */
  frontMatter: boolean;
  /** 输出格式：markdown（默认）/ html / rst / latex */
  outputFormat: PandocOutputFormat;
  /** Pro：CSL 引用（citeproc 在 worker 内运行）；未设置 = 不启用 */
  citations?: CitationsConfig;
  /** LLM/AI 优化输出：markdown 输出禁用自动换行（wrap=none）省 token；PDF 输入走 compact profile */
  llmOptimize?: boolean;
  /** Pro：Lua filter 源码（单文件）；未设置 = 不启用 */
  luaFilter?: string;
  /**
   * Pro：自定义 pandoc 模板源码；设置后走 standalone 模式。
   * 仅 html/rst/latex 输出在 UI 暴露（markdown 输出的 standalone 会注入
   * pandoc 默认模板产物，破坏本管线对输出形态的控制）。
   */
  customTemplate?: string;
  /** Excel 输入：工作表范围 — all = 全部 sheet（每表前加 <h2> 工作表名）；first = 仅第一个。默认 all */
  xlsxSheetMode?: "all" | "first";
  trackChanges?: "accept" | "reject" | "all";
  htmlStructure?: "fragment" | "full";
  htmlAppearance?: "minimal" | "reading";
  htmlImages?: "separate" | "embed";
}

export const DEFAULT_OPTIONS: ConvertOptions = {
  headingStyle: "atx",
  gfm: true,
  imageMode: "zip",
  frontMatter: false,
  outputFormat: "markdown",
};

/** 输出格式对应的文件扩展名（含点，用于下载文件名） */
export const OUTPUT_EXTENSIONS: Record<PandocOutputFormat, string> = {
  markdown: ".md",
  html: ".html",
  rst: ".rst",
  latex: ".tex",
  docx: ".docx",
  odt: ".odt",
};

/** 输出格式对应的下载 MIME（下载/复制时用，必须跟随 outputFormat 而非写死 markdown） */
export const OUTPUT_MIME: Record<PandocOutputFormat, string> = {
  markdown: "text/markdown;charset=utf-8",
  html: "text/html;charset=utf-8",
  rst: "text/x-rst;charset=utf-8",
  latex: "application/x-tex;charset=utf-8",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  odt: "application/vnd.oasis.opendocument.text",
};

/** 输出格式的短标签（语言中立），用于结果面板的「源码」标签与格式徽标 */
export const OUTPUT_SHORT_LABELS: Record<PandocOutputFormat, string> = {
  markdown: "Markdown",
  html: "HTML",
  rst: "reStructuredText",
  latex: "LaTeX",
  docx: "DOCX",
  odt: "ODT",
};

/**
 * PDF（pdf-inspector 引擎）转换质量指标。
 * 引擎已产出这些数据，之前只当作文本提示；此处结构化传给 UI 展示。
 */
export interface PdfQuality {
  /** 分类结果：TextBased / Scanned / ImageBased / Mixed */
  pdfType: string;
  pageCount: number;
  /** 0..1 文本层提取置信度 */
  confidence: number;
  /** 含表格的页码（1-based），建议人工核对 */
  pagesWithTables: number[];
  /** 无文本层、需 OCR 的页码（1-based） */
  pagesNeedingOcr: number[];
  /** 是否存在字体编码缺失（ToUnicode CMap 缺口） */
  hasEncodingIssues: boolean;
}

/** 从 docx 中提取的图片资源 */
export interface ImageAsset {
  /** Markdown 中引用的相对路径，如 images/doc-1.png */
  path: string;
  contentType: string;
  data: ArrayBuffer;
}

/** 单个文件的转换结果 */
export interface ConvertResult {
  fileName: string;
  markdown: string;
  images: ImageAsset[];
  /** pandoc 的非致命警告消息 */
  messages: string[];
  /** 实际输出格式（决定下载扩展名）；默认 markdown 兼容旧调用方 */
  outputFormat?: PandocOutputFormat;
  /** 二进制输出（docx/odt）：存在时 UI 显示下载按钮而非文本预览 */
  binaryFile?: { data: ArrayBuffer; fileName: string };
  /** PDF 输入的质量指标（仅 pdf-inspector 引擎产出时存在） */
  pdfQuality?: PdfQuality;
}

// ===== Pandoc Worker 协议 =====

/**
 * Pandoc Worker 请求。
 * kind: "file" 走 docx→markdown（input-file 挂载）；"paste" 走 html→markdown（stdin）；
 * "prefetch" 仅预热（实例化 wasm，不转换，空闲预取用）；
 * "reverse" 走 markdown→docx/odt/html/rst/latex（stdin 传入 md 文本）；
 * "mdSource" 走 markdown→markdown/html/rst/latex（stdin 传入既有 Markdown，如 OCR 结果）。
 * toFormat 仅 reverse kind 需要；其余字段（data/options）也被 reverse / mdSource 使用
 * 但语义不同（data 是 md 文本 ArrayBuffer，toFormat 覆盖 options.outputFormat）。
 */
export interface WordSourceOptions {
  sourceFormat?: "markdown" | "latex";
  referenceStyle?: "default" | "report" | "academic";
  referenceDoc?: ArrayBuffer;
  assets?: Array<{ path: string; data: ArrayBuffer }>;
  preview?: boolean;
}

export interface PandocWorkerRequest {
  id: number;
  fileName: string;
  kind: "file" | "paste" | "prefetch" | "reverse" | "mdSource";
  data: ArrayBuffer;
  options?: ConvertOptions;
  /** 反向转换目标格式（仅 kind="reverse" 需要） */
  toFormat?: "docx" | "odt" | "html" | "rst" | "latex";
  /** 引用处理（仅 kind="reverse" 使用；bibliography 为空时忽略） */
  citations?: CitationsConfig;
  wordSource?: WordSourceOptions;
}

/**
 * Pandoc Worker 响应。Worker 一次到位返回结果。
 * binaryFile 存在时表示二进制输出（docx/odt），UI 应显示下载按钮而非文本预览。
 */
export type PandocWorkerResponse =
  | {
      id: number;
      ok: true;
      result: {
        markdown: string;
        images: ImageAsset[];
        messages: string[];
        meta: DocMeta;
        binaryFile?: {
          data: ArrayBuffer;
          fileName: string;
        };
        /** PDF 输入的质量指标（pdf-inspector 引擎） */
        pdfQuality?: PdfQuality;
        previewHtml?: string;
      };
    }
  | { id: number; ok: false; error: string };

/** Pandoc Worker 出站消息：转换结果（按 id 匹配）或 wasm 加载进度广播（无 id） */
export type PandocWorkerOutbound =
  | { kind: "result"; payload: PandocWorkerResponse }
  | {
      kind: "wasm-progress";
      loaded: number;
      total: number;
      cached?: boolean;
      /** download=流式下载中；compile=二进制就绪、wasm 实例化中；ready=引擎可用 */
      phase?: "download" | "compile" | "ready";
    };

/** 从 docProps/core.xml 提取的文档元数据 */
export interface DocMeta {
  title?: string;
  author?: string;
  created?: string;
}

/** 单个文件任务的状态机 */
export type JobStatus =
  | "queued"
  | "converting"
  | "done"
  | "error"
  | "unsupported";

export interface FileJob {
  id: number;
  /** 显示名与输出文件名基础 */
  name: string;
  size: number;
  /** file = 上传的 docx；paste = 从 Word 粘贴的富文本 HTML */
  kind: "file" | "paste";
  file?: File;
  /** 粘贴转换的源 HTML（kind=paste） */
  pasteHtml?: string;
  status: JobStatus;
  result?: ConvertResult;
  /** 文档元数据（front matter 用） */
  meta?: DocMeta;
  /** 进入 converting 的时间戳，用于耗时显示 */
  startedAt?: number;
  error?: string;
}
