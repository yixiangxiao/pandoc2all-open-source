import { inlineLocalImages, PREVIEW_BASE_STYLES } from "./renderEnhance";
// pandoc-wasm 转换管线的纯函数辅助：选项映射、图片收集、base64 内联、元数据提取。
// 在 Worker 与 Node 测试中复用（不依赖 DOM，可被 Web Worker 直接 import）。
import JSZip from "jszip";
import type {
  PandocConvertOptions,
  PandocFileMap,
  PandocConvertResult,
  PandocInstance,
} from "../worker/pandocWasmCore.js";
import {
  OUTPUT_EXTENSIONS,
  isBinaryOutputFormat,
  type CitationsConfig,
  type ConvertOptions,
  type DocMeta,
  type ImageAsset,
  type PdfQuality,
} from "../types";
import {
  pandocFormatForFile,
  pandocFormatInfo,
  stripMdExt,
  type PandocFromFormat,
} from "./pandocFormats";
import {
  parseCoreXml,
  parseEpubOpfXml,
  parseOdfMetaXml,
} from "./frontMatter";

/** 文件为空 */
export class PandocEmptyFileError extends Error {
  constructor() {
    super("EMPTY_FILE");
  }
}

/** docx 解析失败（pandoc 内部错误或 wasm 加载失败） */
export class PandocFailedError extends Error {
  readonly cause?: unknown;
  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "PandocFailedError";
    this.cause = cause;
  }
}

/** wasm 二进制加载失败 */
export class PandocWasmLoadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PandocWasmLoadError";
  }
}

/**
 * 把本项目 ConvertOptions 翻译成 pandoc convert() 的 options 形态。
 * - fromFormat：pandoc reader（docx / odt / epub / html / markdown / …）
 * - GFM → markdown 扩展（pipe_tables / strikeout / task_lists）
 * - headingStyle setext → markdown-headings=setext（atx 是 pandoc 默认，不传）
 * - 不传 standalone：避免 pandoc 自带 YAML，front matter 由本管线控制
 * - input-file：与挂载到 files map 的 Blob 同名
 * - extract-media="."：仅对含内嵌媒体的格式（docx/odt/epub/ipynb）传入，
 *   媒体按包内原始路径落地（media/image1.png，单层）
 */
// to 目标：禁用 link_attributes（否则 docx 图片尺寸会以 {width="..in"} 属性文本输出，
// 普通 markdown 渲染器不识别）；禁用 raw_html（否则 pandoc 退化为 <img> HTML 标签）。
// 两者都禁后 pandoc 输出纯 ![alt](path)，尺寸信息丢弃（跨渲染器最兼容）。
const MD_TO_GFM = "markdown+pipe_tables+strikeout+task_lists-link_attributes-raw_html";
const MD_TO_PLAIN = "markdown-link_attributes-raw_html";

/** Prefer GitHub-readable pipe tables for DOCX. A multi-paragraph cell cannot
 * be represented losslessly as a pipe table. If Pandoc flags lost content,
 * use its richer writer rather than outputting a literal [TABLE] placeholder.
 * Do not rerun a user-defined filter or other custom pipeline. */
export async function convertWithWordTables(
  instance: Pick<PandocInstance,"convert">, opts:PandocConvertOptions, stdin:string|null, files:PandocFileMap
):Promise<PandocConvertResult>{
  if(opts.from!=="docx" || opts.to!==MD_TO_GFM || opts.filters || opts.filter || opts["lua-filter"] || opts.citeproc || opts.template)
    return instance.convert(opts,stdin,files);
  const strict=await instance.convert({...opts,to:MD_TO_GFM+"-simple_tables-multiline_tables-grid_tables"},stdin,files);
  const omitted=strict.warnings.some(w=>typeof w==="object" && w!==null && "type" in w && w.type==="BlockNotRendered");
  return omitted ? instance.convert(opts,stdin,files) : strict;
}

/**
 * 按目标输出格式构造 pandoc writer 字符串。
 * - markdown：GFM 启用走 MD_TO_GFM，否则 MD_TO_PLAIN；csv/tsv + GFM 强制 gfm writer
 *   （csv reader 产出的 Para 块会被 markdown writer 退化为 GitHub 不识别的 simple table）
 * - html / rst / latex：直接走对应 writer，不带 markdown 扩展
 */
function resolveWriter(
  options: ConvertOptions,
  fromFormat: PandocFromFormat
): string {
  if (options.outputFormat === "html") return "html";
  if (options.outputFormat === "rst") return "rst";
  if (options.outputFormat === "latex") return "latex";
  if (options.outputFormat === "docx") return "docx";
  if (options.outputFormat === "odt") return "odt";
  // markdown
  if (options.gfm && (fromFormat === "csv" || fromFormat === "tsv")) {
    return "gfm";
  }
  return options.gfm ? MD_TO_GFM : MD_TO_PLAIN;
}

/**
 * 去掉源文件名的扩展名（任意已知扩展名，含 .pdf），拼接目标输出扩展名。
 * 二进制 writer（docx/odt）需要显式 output-file；文本 writer 用它做下载文件名。
 */
export function outputFileNameFor(
  sourceName: string,
  format: ConvertOptions["outputFormat"]
): string {
  const base = sourceName.replace(/\.[a-z0-9]+$/i, "") || "document";
  return base + OUTPUT_EXTENSIONS[format];
}

export function buildPandocOptions(
  options: ConvertOptions,
  fileName: string,
  fromFormat: PandocFromFormat
): PandocConvertOptions {
  const opts: PandocConvertOptions = {
    from: fromFormat,
    to: resolveWriter(options, fromFormat),
    "input-file": fileName,
  };
  if (fromFormat === "docx" && options.trackChanges) opts["track-changes"]=options.trackChanges;
  if (options.outputFormat === "html" && fromFormat === "docx") opts["html-math-method"] = "mathml";
  // extract-media：仅含内嵌媒体的格式（docx/odt/epub/ipynb）传入；
  // html/rst/latex 输出也走相同媒体提取（路径在文档中引用）
  if (pandocFormatInfo(fromFormat).hasEmbeddedMedia) {
    // "." 让媒体按包内原始路径落地（media/image1.png），
    // 避免 extract-media="media" 产生 media/media/ 双层嵌套
    opts["extract-media"] = ".";
  }
  // markdown-headings 仅对 markdown writer 生效
  if (options.outputFormat === "markdown" && options.headingStyle === "setext") {
    opts["markdown-headings"] = "setext";
  }
  // LLM 优化：禁用 pandoc 默认的 72 列自动换行，输出单行段落（省 token、
  // 避免代码块/表格被硬换行切断）；仅 markdown 输出生效
  if (options.llmOptimize && options.outputFormat === "markdown") {
    opts.wrap = "none";
  }
  // 二进制 writer（docx/odt）必须指定 output-file，产物写入 result.files
  if (isBinaryOutputFormat(options.outputFormat)) {
    opts["output-file"] = outputFileNameFor(fileName, options.outputFormat);
  }
  return opts;
}

/**
 * 粘贴管线（HTML → 目标格式）的 pandoc 选项。
 * stdin 传入 pasteHtml，不挂载 input-file。
 */
export function buildPandocPasteOptions(
  options: ConvertOptions,
  sourceName = "pasted.html"
): PandocConvertOptions {
  const opts: PandocConvertOptions = {
    from: "html",
    // 与 file 模式相同的 writer 解析（paste 无 fromFormat，直接按 outputFormat 分发）
    to:
      options.outputFormat === "html"
        ? "html"
        : options.outputFormat === "rst"
          ? "rst"
          : options.outputFormat === "latex"
            ? "latex"
            : options.outputFormat === "docx"
              ? "docx"
              : options.outputFormat === "odt"
                ? "odt"
                : options.gfm
                  ? MD_TO_GFM
                  : MD_TO_PLAIN,
  };
  if (options.outputFormat === "markdown" && options.headingStyle === "setext") {
    opts["markdown-headings"] = "setext";
  }
  // LLM 优化：粘贴管线同样是 markdown/html 输出，统一禁用自动换行
  if (options.llmOptimize && options.outputFormat === "markdown") {
    opts.wrap = "none";
  }
  // 二进制 writer（docx/odt）必须指定 output-file
  if (isBinaryOutputFormat(options.outputFormat)) {
    opts["output-file"] = outputFileNameFor(sourceName, options.outputFormat);
  }
  return opts;
}

/**
 * Markdown 作为输入源（PDF 二次转换串联）的 pandoc 选项。
 * stdin 传入 pdf-inspector 产出的 Markdown，按 outputFormat 分发 writer。
 */
export function buildPandocMarkdownSourceOptions(
  options: ConvertOptions,
  sourceName = "document.md"
): PandocConvertOptions {
  const opts: PandocConvertOptions = {
    from: "markdown",
    to: resolveWriter(options, "markdown"),
  };
  if (options.outputFormat === "markdown" && options.headingStyle === "setext") {
    opts["markdown-headings"] = "setext";
  }
  if (options.llmOptimize && options.outputFormat === "markdown") {
    opts.wrap = "none";
  }
  // 二进制 writer（docx/odt）必须指定 output-file
  if (isBinaryOutputFormat(options.outputFormat)) {
    opts["output-file"] = outputFileNameFor(sourceName, options.outputFormat);
  }
  return opts;
}

/**
 * Excel 管线（SheetJS 产出 HTML 表格文档 → pandoc 二次转换）的选项。
 * stdin 传入 buildXlsxDocument 组装的 HTML，from:"html"。
 * markdown 输出且 GFM 开启时强制 "gfm" writer：pipe table 是 GitHub 可靠
 * 识别的唯一表格形态（同 csv/tsv 的坑——markdown writer 会把表格退化为
 * simple table）。
 */
export function buildPandocXlsxOptions(
  options: ConvertOptions,
  sourceName = "spreadsheet.xlsx"
): PandocConvertOptions {
  const opts: PandocConvertOptions = {
    from: "html",
    to:
      options.outputFormat === "markdown"
        ? options.gfm
          ? "gfm"
          : MD_TO_PLAIN
        : resolveWriter(options, "markdown"),
  };
  if (options.outputFormat === "markdown" && options.headingStyle === "setext") {
    opts["markdown-headings"] = "setext";
  }
  if (options.llmOptimize && options.outputFormat === "markdown") {
    opts.wrap = "none";
  }
  // 二进制 writer（docx/odt）必须指定 output-file
  if (isBinaryOutputFormat(options.outputFormat)) {
    opts["output-file"] = outputFileNameFor(sourceName, options.outputFormat);
  }
  return opts;
}

/**
 * Pro 功能（citeproc / Lua filter / 自定义模板）挂载到虚拟 FS 的固定文件名。
 * worker 的 files map 与 pandoc options 必须使用同一组名字。
 * 注意：bibliography 的文件名由内容格式决定（见 bibliographyFileName），
 * 因为 pandoc 按扩展名选择文献库 reader。
 */
export const PRO_FILE_NAMES = {
  bibliography: "refs.bib",
  csl: "style.csl",
  luaFilter: "filter.lua",
  template: "custom-template.txt",
} as const;

/** 文献库内容格式（决定 pandoc 用哪个 reader） */
export type BibliographyFormat = "bib" | "json" | "ris";

/**
 * 按内容嗅探文献库格式：CSL-JSON 以 [ 或 { 开头，RIS 以 TY  - 行开头，
 * 其余按 BibTeX 处理。pandoc 依赖文件扩展名选择 reader，格式与扩展名
 * 不一致时会静默解析出 0 条文献（引用变成 "key?"）。
 */
export function sniffBibliographyFormat(content: string): BibliographyFormat {
  const head = content.replace(/^\uFEFF/, "").trimStart();
  if (head.startsWith("[") || head.startsWith("{")) return "json";
  if (/^TY\s+-/m.test(head.slice(0, 4000))) return "ris";
  return "bib";
}

/** 文献库虚拟文件名：与内容格式保持一致 */
export function bibliographyFileName(content: string): string {
  const format = sniffBibliographyFormat(content);
  return format === "json" ? "refs.json" : format === "ris" ? "refs.ris" : "refs.bib";
}

/** 文献库自检结果（UI 徽标 / 挂载前校验共用） */
export interface BibliographyInspection {
  format: BibliographyFormat;
  /** 有效文献条目数（JSON 数组长度 / RIS 的 TY 行数 / BibTeX 的 @type{ 数） */
  count: number;
  valid: boolean;
}

/** 解析文献库条目数：JSON 语法错误、0 条目、未知内容均视为无效 */
export function inspectBibliography(content: string): BibliographyInspection {
  const format = sniffBibliographyFormat(content);
  if (format === "json") {
    try {
      const data: unknown = JSON.parse(content);
      const count = Array.isArray(data) ? data.length : 0;
      return { format, count, valid: count > 0 };
    } catch {
      return { format, count: 0, valid: false };
    }
  }
  if (format === "ris") {
    const count = (content.match(/^TY\s+-/gm) || []).length;
    return { format, count, valid: count > 0 };
  }
  // 排除 @comment / @string / @preamble 这类非条目声明
  const count = (
    content.match(/^\s*@(?!comment\b|string\b|preamble\b)[A-Za-z]+\s*[{(]/gim) || []
  ).length;
  return { format, count, valid: count > 0 };
}

/** CSL 样式自检结果 */
export interface CslInspection {
  valid: boolean;
  /** 样式 <title>（用于 UI 徽标，缺失时为 undefined） */
  title?: string;
}

/** 轻量 CSL 校验：必须有带 version 属性的 <style> 根节点 */
export function inspectCsl(content: string): CslInspection {
  const cleaned = content
    .replace(/^\uFEFF/, "")
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const root = cleaned.match(/<style\b[^>]*>/i);
  if (!root) return { valid: false };
  const valid = /\bversion\s*=\s*["'][^"']+["']/i.test(root[0]);
  const title = cleaned.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]?.trim();
  return { valid, title: title || undefined };
}

/**
 * 应用引用选项（citeproc）：文献库按内容格式命名后挂载，并可选挂载 CSL 样式。
 * 正向（from docx/tex/…）与反向（md → docx/odt/…）管线共用。
 *
 * 文献库解析不出条目、CSL 结构不合法时直接抛错，避免用户拿到
 * "(**key?**)" 这种静默失败的结果。
 */
export function applyCitationsOptions(
  opts: PandocConvertOptions,
  citations: CitationsConfig | undefined,
  files: Record<string, Blob>
): void {
  if (!citations?.bibliography) return;
  const bib = inspectBibliography(citations.bibliography);
  if (!bib.valid) throw new PandocFailedError("CITATIONS_EMPTY_BIBLIOGRAPHY");
  const bibName = bibliographyFileName(citations.bibliography);
  opts.citeproc = true;
  opts.bibliography = bibName;
  files[bibName] = new Blob([citations.bibliography], {
    type: bib.format === "json" ? "application/json" : "text/plain",
  });
  if (citations.csl) {
    if (!inspectCsl(citations.csl).valid) {
      throw new PandocFailedError("CITATIONS_INVALID_CSL");
    }
    opts.csl = PRO_FILE_NAMES.csl;
    files[PRO_FILE_NAMES.csl] = new Blob([citations.csl], {
      type: "text/xml",
    });
  }
}

/**
 * 应用 Pro 选项：按 ConvertOptions 中的 citations / luaFilter / customTemplate
 * 就地改写 pandoc options 并把对应文本挂载为虚拟文件（pandoc 从 files map 读取）。
 *
 * - citations → applyCitationsOptions（citeproc + 按格式命名的文献库 + 可选 csl）
 * - luaFilter → filters: ["filter.lua"]
 * - customTemplate → template + standalone: true（pandoc 模板仅在 standalone 下生效）
 */
export function applyProOptions(
  opts: PandocConvertOptions,
  options: ConvertOptions,
  files: Record<string, Blob>
): void {
  const { citations, luaFilter, customTemplate } = options;
  applyCitationsOptions(opts, citations, files);
  if (luaFilter) {
    opts.filters = [PRO_FILE_NAMES.luaFilter];
    files[PRO_FILE_NAMES.luaFilter] = new Blob([luaFilter], {
      type: "text/plain",
    });
  }
  if (customTemplate) {
    opts.template = PRO_FILE_NAMES.template;
    opts.standalone = true;
    files[PRO_FILE_NAMES.template] = new Blob([customTemplate], {
      type: "text/plain",
    });
  }
}

/** mime 推断：pandoc 媒体文件名按 docx 内部 path 命名（image1.png / image2.jpeg 等） */
function inferMime(name: string): string {
  const m = name.match(/\.([a-zA-Z0-9]+)$/);
  const ext = m?.[1].toLowerCase();
  switch (ext) {
    case "png":
      return "image/png";
    case "jpg":
    case "jpeg":
      return "image/jpeg";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    case "bmp":
      return "image/bmp";
    case "svg":
      return "image/svg+xml";
    case "emf":
      return "image/x-emf";
    case "wmf":
      return "image/x-wmf";
    default:
      return "application/octet-stream";
  }
}

/**
 * 把 pandoc 返回的 mediaFiles（{path: Blob}）转成 ImageAsset[]。
 * pandoc 的 path 形如 "media/image1.png"，markdown 引用与之匹配；
 * 直接保留该路径作为 ImageAsset.path（zipBuilder 按原路径打包）。
 */
export async function collectImages(
  mediaFiles: PandocFileMap
): Promise<ImageAsset[]> {
  const out: ImageAsset[] = [];
  // 排序使顺序稳定（pandoc 不保证对象键顺序）
  const paths = Object.keys(mediaFiles).sort();
  for (const p of paths) {
    const blob = mediaFiles[p];
    if (!blob || blob.size === 0) continue;
    const buf = await blob.arrayBuffer();
    out.push({
      path: p,
      contentType: blob.type || inferMime(p),
      data: buf,
    });
  }
  return out;
}

/**
 * base64 图片模式后处理：把 markdown 中 ![alt](media/...) 替换为
 * data:mime;base64,... 内联引用，使输出为单文件自包含。
 * 失败的图片引用保留原状（路径不变），不抛错。
 *
 * 实现策略：单次扫描 markdown，逐字符匹配 `![alt](path "title")` 结构，
 * 在 path 位置查表替换为 data URI。比逐图构建正则 O(n×m) 高效，
 * 对含 50+ 图片的大文档优势明显。
 */
export async function inlineBase64Images(
  markdown: string,
  mediaFiles: PandocFileMap
): Promise<string> {
  const pathToUri = new Map<string, string>();
  for (const p of Object.keys(mediaFiles)) {
    const blob = mediaFiles[p];
    if (!blob || blob.size === 0) continue;
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    // 分块构建避免 String.fromCharCode 对超大数组栈溢出
    let bin = "";
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      bin += String.fromCharCode.apply(
        null,
        Array.from(bytes.subarray(i, i + chunkSize))
      );
    }
    const b64 =
      typeof btoa === "function"
        ? btoa(bin)
        : Buffer.from(bin, "binary").toString("base64");
    const mime = blob.type || inferMime(p);
    pathToUri.set(p, `data:${mime};base64,${b64}`);
  }
  if (pathToUri.size === 0) return markdown;

  // 单次扫描：匹配 ![alt](path) 或 ![alt](path "title")
  // 用 while + indexOf 逐字符查找，比大正则 O(n) 遍历
  const result: string[] = [];
  let i = 0;
  while (i < markdown.length) {
    // 找下一个 ![
    const bang = markdown.indexOf("![", i);
    if (bang === -1) {
      result.push(markdown.slice(i));
      break;
    }
    // 把 ![ 之前的内容原样加入
    result.push(markdown.slice(i, bang));
    // 找 ]
    const closeAlt = markdown.indexOf("]", bang + 2);
    if (closeAlt === -1 || markdown[closeAlt + 1] !== "(") {
      // 不是图片语法，原样输出
      result.push("![");
      i = bang + 2;
      continue;
    }
    const alt = markdown.slice(bang + 2, closeAlt);
    // 找 ) —— 跳过可选的 "title" 部分
    let close = closeAlt + 2; // 跳过 "(
    let parenDepth = 1;
    let inQuote = false;
    while (close < markdown.length && parenDepth > 0) {
      const ch = markdown[close];
      if (ch === '"' && !inQuote) {
        inQuote = true;
      } else if (ch === '"' && inQuote) {
        inQuote = false;
      } else if (!inQuote && ch === "(") {
        parenDepth++;
      } else if (!inQuote && ch === ")") {
        parenDepth--;
        if (parenDepth === 0) break;
      }
      close++;
    }
    if (parenDepth !== 0) {
      result.push("![");
      i = bang + 2;
      continue;
    }
    // path = ( ... ) 之间，可能有空格 + "title"
    const inside = markdown.slice(closeAlt + 2, close).trim();
    // 去掉可选的尾部 "title"（空格+引号对）
    const pathOnly = inside.replace(/\s+"[^"]*"$/, "");
    const uri = pathToUri.get(pathOnly);
    if (uri) {
      result.push(`![${alt}](${uri})`);
    } else {
      // 不在媒体表中，原样保留
      result.push(markdown.slice(bang, close + 1));
    }
    i = close + 1;
  }
  return result.join("");
}

/**
 * 从 docx ArrayBuffer 提取 docProps/core.xml 元数据。
 * 复用 frontMatter.parseCoreXml；解析失败不抛错，返回 {}。
 */
export async function extractMetaFromDocx(
  data: ArrayBuffer
): Promise<DocMeta> {
  try {
    const zip = await JSZip.loadAsync(data);
    const core = zip.file("docProps/core.xml");
    if (!core) return {};
    const xml = await core.async("string");
    return parseCoreXml(xml);
  } catch {
    return {};
  }
}

/** 从 odt ArrayBuffer 提取 meta.xml 元数据（ODF 包结构）。失败返回 {} */
export async function extractMetaFromOdt(
  data: ArrayBuffer
): Promise<DocMeta> {
  try {
    const zip = await JSZip.loadAsync(data);
    const meta = zip.file("meta.xml");
    if (!meta) return {};
    const xml = await meta.async("string");
    return parseOdfMetaXml(xml);
  } catch {
    return {};
  }
}

/** 从 epub ArrayBuffer 提取 OPF metadata。失败返回 {} */
export async function extractMetaFromEpub(
  data: ArrayBuffer
): Promise<DocMeta> {
  try {
    const zip = await JSZip.loadAsync(data);
    // container.xml 声明 rootfile 路径；缺失/异常时兜底找第一个 .opf
    let opfFile: JSZip.JSZipObject | null = null;
    const container = zip.file("META-INF/container.xml");
    if (container) {
      const xml = await container.async("string");
      const fullPath = xml.match(/<rootfile[^>]*full-path="([^"]+)"/)?.[1];
      if (fullPath) opfFile = zip.file(fullPath) ?? null;
    }
    if (!opfFile) opfFile = zip.file(/\.opf$/i)[0] ?? null;
    if (!opfFile) return {};
    const xml = await opfFile.async("string");
    return parseEpubOpfXml(xml);
  } catch {
    return {};
  }
}

/**
 * 按扩展名分发的元数据提取：docx / odt / epub 走各自解析器，
 * 其余格式（md / html / csv 等）无本站支持的文档属性，直接返回 {}。
 */
export async function extractMetaForFile(
  fileName: string,
  data: ArrayBuffer
): Promise<DocMeta> {
  switch (pandocFormatForFile(fileName)) {
    case "docx":
      return extractMetaFromDocx(data);
    case "odt":
      return extractMetaFromOdt(data);
    case "epub":
      return extractMetaFromEpub(data);
    default:
      return {};
  }
}

/**
 * 尽力从未知形态的 warning 中提取可读文本。
 * pandoc 的 warnings 是 JSON 数组（元素常见形态 {level, message, source, line, column}，
 * 但不同版本可能有差异），递归取常见字段，最终兜底 JSON.stringify，
 * 保证绝不输出 "[object Object]"。
 */
function warningToText(w: unknown): string {
  if (typeof w === "string") return w;
  if (w instanceof Error) return w.message;
  if (w && typeof w === "object") {
    const obj = w as Record<string, unknown>;
    for (const key of ["message", "pretty", "text", "error", "warning", "detail"]) {
      const v = obj[key];
      if (
        typeof v === "string" ||
        typeof v === "number" ||
        typeof v === "boolean"
      ) {
        const s = String(v);
        if (s.trim().length > 0) return s;
      } else if (v && typeof v === "object") {
        const nested = warningToText(v);
        if (
          nested.length > 0 &&
          nested !== "{}" &&
          nested !== "[]" &&
          nested !== "[object Object]"
        ) {
          return nested;
        }
      }
    }
    try {
      const json = JSON.stringify(w);
      if (json && json !== "{}" && json !== "[]") return json;
    } catch {
      // 循环引用等极端情况走最后的 String()
    }
  }
  const s = String(w);
  // 空对象的默认字符串化无信息量，退回 JSON（可能为 "{}"，由调用方判定）
  return s === "[object Object]" ? JSON.stringify(w) : s;
}

/** pandoc warnings（unknown[] 形态）转字符串数组 */
export function pandocWarningsToMessages(warnings: unknown[]): string[] {
  if (!Array.isArray(warnings)) return [];
  return warnings
    .filter((w) => {
      // pandoc 会把 INFO 级进度日志（如 "Extracting media/..."）也写进 warnings，
      // 对用户是噪音，只保留 WARNING/ERROR 及无 verbosity 标记的条目
      if (w && typeof w === "object" && "verbosity" in w) {
        const v = String(
          (w as { verbosity?: unknown }).verbosity ?? ""
        ).toUpperCase();
        return v !== "INFO" && v !== "DEBUG" && v !== "PROGRESS";
      }
      return true;
    })
    .map(warningToText)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

/**
 * 把 pandoc convert() 结果归一化成本项目管线的 PandocPipelineResult。
 * 在 worker 中调用：返回给主线程的 message payload。
 */
export interface PandocPipelineResult {
  markdown: string;
  images: ImageAsset[];
  messages: string[];
  meta: DocMeta;
  /** 二进制输出（docx/odt）：存在时 UI 应显示下载按钮而非文本预览 */
  binaryFile?: {
    data: ArrayBuffer;
    fileName: string;
  };
  /** PDF 输入的质量指标（仅 pdf-inspector 引擎产出时存在） */
  pdfQuality?: PdfQuality;
  previewHtml?: string;
}

/**
 * extract-media="." 时 pandoc 把图片引用写成 ./media/xxx（相对 cwd），
 * 归一化为 media/xxx，与 mediaFiles keys / zip 内路径 / base64 内联正则保持一致。
 */
function normalizeExtractPaths(markdown: string): string {
  return markdown.replace(/\.\/media\//g, "media/");
}

/**
 * 从 result.files 中取出二进制 writer 产物（docx/odt）。
 * 按目标扩展名匹配（二进制 writer 只产出一个输出文件）；缺失则抛错。
 */
async function extractBinaryOutput(
  result: PandocConvertResult,
  format: ConvertOptions["outputFormat"]
): Promise<NonNullable<PandocPipelineResult["binaryFile"]>> {
  const ext = OUTPUT_EXTENSIONS[format];
  const files = result.files ?? {};
  const key = Object.keys(files).find((k) => k.toLowerCase().endsWith(ext));
  if (!key) {
    throw new PandocFailedError(
      `BINARY_OUTPUT_NOT_FOUND: no ${ext} in result.files. Keys: ${Object.keys(files).join(", ")}`
    );
  }
  return { data: await files[key].arrayBuffer(), fileName: key };
}

export async function postProcessPandocResult(
  result: PandocConvertResult,
  options: ConvertOptions,
  meta: DocMeta
): Promise<PandocPipelineResult> {
  const messages = pandocWarningsToMessages(result.warnings);

  // 二进制输出（docx/odt）：从 result.files 提取，无文本 stdout
  if (isBinaryOutputFormat(options.outputFormat)) {
    return {
      markdown: "",
      images: [],
      messages,
      meta,
      binaryFile: await extractBinaryOutput(result, options.outputFormat),
    };
  }

  const markdown = normalizeExtractPaths(result.stdout);

  // base64 内联仅对 markdown 输出生效：
  // html/rst/latex 的图片引用语法各不相同（<img>/.. image::/\includegraphics），
  // markdown 的 ![alt](path) 正则不匹配，统一退回 zip 模式分发
  if (options.outputFormat === "markdown" && options.imageMode === "base64") {
    const inlined = await inlineBase64Images(markdown, result.mediaFiles);
    return {
      markdown: inlined,
      images: [],
      messages,
      meta,
    };
  }

  let images = await collectImages(result.mediaFiles);
  let output=markdown;
  if(options.outputFormat==="html"){
    if(options.htmlImages==="embed"){output=inlineLocalImages(output,images);images=[];}
    if(options.htmlStructure==="full"&&!options.customTemplate&&!/^\s*<!doctype html/i.test(output)){
      const style=options.htmlAppearance==="reading"?"<style>"+PREVIEW_BASE_STYLES+"body{max-width:820px;margin:0 auto;padding:24px}img{height:auto;max-width:100%}pre{white-space:pre-wrap}</style>":"";
      const title=(meta.title||"Document").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
      output='<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title>'+style+'</head><body>'+output+'</body></html>';
    }
  }
  return {markdown:output,images,messages,meta};
}

/** With includePageMarkers enabled, the extractor can skip an image-only page
 * without listing it in pagesNeedingOcr. Keep its warnings and flag gaps for
 * review (a blank page also produces a gap). Never export the internal markers. */
export function checkPdfPages<T extends { markdown?: string; pageCount: number; pagesNeedingOcr: number[] }>(result: T) {
  const extracted = new Set<number>();
  const markdown = (result.markdown ?? "").replace(/^<!-- Page (\d+) -->\r?\n\r?\n/gm, (marker, value) => {
    const page = Number(value);
    if (page < 1 || page > result.pageCount || extracted.has(page)) return marker;
    extracted.add(page);
    return "";
  });
  const review = new Set(result.pagesNeedingOcr);
  if (extracted.size) {
    for (let page = 1; page <= result.pageCount; page++) {
      if (!extracted.has(page)) review.add(page);
    }
  }
  return { ...result, markdown, pagesNeedingOcr: [...review].sort((a, b) => a - b) };
}

export function pdfQualityFromResult(pdfResult: {
  pdfType: string;
  pageCount: number;
  confidence: number;
  pagesNeedingOcr: number[];
  hasEncodingIssues: boolean;
  layout: { pagesWithTables: number[] };
}): PdfQuality {
  return {
    pdfType: pdfResult.pdfType,
    pageCount: pdfResult.pageCount,
    confidence: pdfResult.confidence,
    pagesWithTables: pdfResult.layout?.pagesWithTables ?? [],
    pagesNeedingOcr: pdfResult.pagesNeedingOcr ?? [],
    hasEncodingIssues: pdfResult.hasEncodingIssues,
  };
}

// ===== 反向转换管线（md → docx/odt/html/rst/latex） =====

/**
 * 反向转换的输出格式（writer）。
 * docx/odt 是二进制输出（pandoc 写入 result.files）；
 * html/rst/latex 是文本输出（pandoc 写入 result.stdout）。
 * pdf 被排除：pandoc-wasm 无 LaTeX 引擎支持。
 */
export type PandocReverseFormat = "docx" | "odt" | "html" | "rst" | "latex";

/** 反向输出格式的文件扩展名映射 */
export const REVERSE_OUTPUT_EXT: Record<PandocReverseFormat, string> = {
  docx: ".docx",
  odt: ".odt",
  html: ".html",
  rst: ".rst",
  latex: ".tex",
};

/** 反向转换扩展名 → 输出格式（用于 UI 选择） */
export const REVERSE_EXT_TO_FORMAT: Record<string, PandocReverseFormat> = {
  ".docx": "docx",
  ".odt": "odt",
  ".html": "html",
  ".rst": "rst",
  ".tex": "latex",
  ".latex": "latex",
};

/** 哪些 writer 是二进制（需要 output-file + 从 result.files 提取） */
const BINARY_WRITERS = new Set<PandocReverseFormat>(["docx", "odt"]);

/** 构造 md → docx/odt/html/rst/latex 的 pandoc convert() 选项 */
export function buildReversePandocOptions(
  sourceName: string,
  toFormat: PandocReverseFormat,
  sourceFormat: "markdown" | "latex" = "markdown"
): PandocConvertOptions {
  // 去掉源扩展名，加上目标扩展名
  const baseName = stripMdExt(sourceName);
  const outputFileName = baseName + REVERSE_OUTPUT_EXT[toFormat];

  const opts: PandocConvertOptions = {
    from: sourceFormat,
    to: toFormat,
  };
  if (toFormat === "html") opts["html-math-method"] = "mathml";

  if (BINARY_WRITERS.has(toFormat)) {
    // 二进制 writer 必须指定 output-file
    opts["output-file"] = outputFileName;
  }

  return opts;
}

/** 反向转换后处理：从 result.files 提取二进制，或返回 stdout 文本 */
export async function postProcessReverseResult(
  result: PandocConvertResult,
  toFormat: PandocReverseFormat,
  sourceName: string
): Promise<PandocPipelineResult> {
  const messages = pandocWarningsToMessages(result.warnings);
  const baseName = stripMdExt(sourceName);
  const outputFileName = baseName + REVERSE_OUTPUT_EXT[toFormat];

  if (BINARY_WRITERS.has(toFormat)) {
    // 二进制输出：从 result.files 提取 Blob
    const blob = result.files?.[outputFileName];
    if (!blob) {
      throw new PandocFailedError(
        `REVERSE_BINARY_NOT_FOUND: ${outputFileName} not in result.files. Keys: ${Object.keys(result.files || {}).join(", ")}`
      );
    }
    const arr = await blob.arrayBuffer();
    return {
      markdown: "",
      images: [],
      messages,
      meta: {},
      binaryFile: { data: arr, fileName: outputFileName },
    };
  }

  // 文本输出：直接从 result.stdout 取
  return {
    markdown: result.stdout || "",
    images: [],
    messages,
    meta: {},
  };
}
