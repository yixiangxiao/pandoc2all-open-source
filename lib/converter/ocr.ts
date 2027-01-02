// 浏览器端 OCR 引擎：PDF 页 / 图片 → Markdown 文本（全程本地，无上传）。
// - PDF 渲染：pdfjs-dist（Apache-2.0）逐页渲到 canvas
// - 文字识别：tesseract.js（Apache-2.0）按语言包按需从 CDN 下载并由浏览器缓存
// - 版面重建：structured 模式下读取 tesseract 的词框，把清晰的行块还原成 GFM 表格
// 仅在用户触发 OCR 时由客户端组件动态 import（非 OCR 用户零加载开销）。
//
// ⚠️ 版本耦合：public/pdf.worker.min.mjs 是 pdfjs-dist 的构建产物快照，
// 升级 pdfjs-dist 后必须重新拷贝，否则 API/Worker 版本不匹配会报错。

import { linesToMarkdown, type OcrLine } from "./ocrLayout";
import { codeLines, fenceCode, normalizeCodePixels, type CodeLanguage } from "./ocrCode";

/** pdfjs 主/worker 版本必须一致；文件来自 node_modules/pdfjs-dist/build */
const PDF_WORKER_SRC = "/pdf.worker.min.mjs";

/** 渲染倍率与最长边上限：OCR 精度与内存占用的折中 */
const BASE_SCALE = 2;
const MAX_RENDER_DIM = 2200;

/** 支持的 OCR 语言（tesseract traineddata 代码）。label 用各语言本名，免字典维护 */
export const OCR_LANGUAGES = [
  { code: "eng", label: "English" },
  { code: "deu", label: "Deutsch" },
  { code: "fra", label: "Français" },
  { code: "spa", label: "Español" },
  { code: "ita", label: "Italiano" },
  { code: "por", label: "Português" },
  { code: "chi_sim", label: "简体中文" },
  { code: "jpn", label: "日本語" },
] as const;

export type OcrLanguage = (typeof OCR_LANGUAGES)[number]["code"];

/**
 * 输出布局：
 * - structured = 读取词框，把列间隙清晰的行块还原为 GFM 表格（默认）
 * - code = 单栏等宽代码截图，按词框估算空格与缩进，每页生成独立代码块
 * - plain = 直接输出 tesseract 的纯文本，不做任何版面推断
 */
export type OcrLayout = "structured" | "plain" | "code";

/** OCR 进度事件：engine=引擎/语言包加载，render=PDF 页渲染，recognize=文字识别 */
export interface OcrProgressEvent {
  phase: "engine" | "render" | "recognize";
  /** 当前页（1-based） */
  page: number;
  totalPages: number;
  /** 0..1（engine / recognize 阶段有效） */
  progress: number;
}

/** OCR 失败错误；message 为稳定错误码 */
export class OcrError extends Error {
  constructor(code: string) {
    super(code);
    this.name = "OcrError";
  }
}

export interface OcrInput {
  /** PDF 字节（与 images 二选一） */
  pdfData?: ArrayBuffer;
  /** 图片文件（与 pdfData 二选一） */
  images?: File[];
  language: OcrLanguage;
  /** 输出布局，缺省 structured */
  layout?: OcrLayout;
  codeLanguage?: CodeLanguage;
  /** 图像预处理（灰度 + 对比度拉伸），提升语法高亮代码等场景的识别率，缺省 true */
  preprocess?: boolean;
  onProgress?: (e: OcrProgressEvent) => void;
}

/**
 * tesseract 的 blocks 输出 → 行序列（blocks → paragraphs → lines → words）。
 * 结构缺失时返回空数组，调用方回退到 data.text（旧行为），避免版面推断异常导致整次识别失败。
 */
function blocksToLines(
  blocks: import("tesseract.js").Block[] | null
): OcrLine[] {
  if (!blocks) return [];
  const lines: OcrLine[] = [];
  for (const block of blocks) {
    for (const paragraph of block.paragraphs ?? []) {
      for (const line of paragraph.lines ?? []) {
        lines.push({
          words: (line.words ?? []).map((w) => ({
            text: w.text,
            x0: w.bbox.x0,
            y0: w.bbox.y0,
            x1: w.bbox.x1,
            y1: w.bbox.y1,
            confidence: w.confidence,
          })),
        });
      }
    }
  }
  return lines;
}

/**
 * 图像预处理：灰度化 + 对比度拉伸。
 *
 * 为什么不做二值化：
 * - 语法高亮的不同颜色灰度化后亮度不同，全局 Otsu 阈值会把浅色文字
 *   （注释、字符串）当成背景吃掉，反而丢失字符。
 * - 纯黑白二值化破坏抗锯齿，tesseract 内部自带更专业的自适应二值化。
 * - 灰度化去除彩色干扰，对比度拉伸让文字更黑、背景更白，
 *   同时保留中间色调供 tesseract 自行处理。
 */
function preprocessCanvas(canvas: HTMLCanvasElement, code: boolean): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = img.data;
  if (code) {
    normalizeCodePixels(data);
    ctx.putImageData(img, 0, 0);
    return;
  }
  const n = data.length / 4;

  // 1. 灰度化（人眼感知亮度公式）
  const gray = new Uint8ClampedArray(n);
  for (let i = 0; i < n; i++) {
    gray[i] =
      0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  }

  // 2. 对比度拉伸：找到实际最小/最大灰度，映射到 0–255
  let min = 255;
  let max = 0;
  for (let i = 0; i < n; i++) {
    if (gray[i] < min) min = gray[i];
    if (gray[i] > max) max = gray[i];
  }
  const range = max - min;
  if (range < 1) return; // 对比度已经足够，无需处理

  // 3. 写回灰度 + 拉伸后的值
  for (let i = 0; i < n; i++) {
    const v = Math.round(((gray[i] - min) / range) * 255);
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
}

/** 图片放大倍率：代码截图字号通常较小，2 倍放大后 tesseract 识别率显著提升 */
const IMAGE_UPSCALE = 2;

/**
 * 把图片文件画到 canvas 并放大（用于预处理后再交给 tesseract）。
 */
async function imageFileToCanvas(file: File, code: boolean): Promise<HTMLCanvasElement> {
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  // 小字彩色截图按 3.25 倍采样，限制长边和总像素以控制内存。
  const scale = code ? Math.min(3.25, 4800 / Math.max(bitmap.width, bitmap.height),
    Math.sqrt(10000000 / (bitmap.width * bitmap.height))) : IMAGE_UPSCALE;
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d")!;
  if (code) {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas;
}

/**
 * 执行 OCR，返回识别出的 Markdown 文本（各页之间空行分隔）。
 * PDF 逐页渲染后识别；图片直接识别。全部页面无文本时抛 OCR_EMPTY。
 */
export async function runOcr({
  pdfData,
  images,
  language,
  layout = "structured",
  codeLanguage = "auto",
  preprocess = true,
  onProgress,
}: OcrInput): Promise<string> {
  const emit = (e: OcrProgressEvent) => onProgress?.(e);
  const structured = layout === "structured";
  const code = layout === "code";
  const outputFormats = structured || code ? { blocks: true } : undefined;
  /** 单页识别结果：优先用词框重建版面，失败时回退 tesseract 的纯文本 */
  const pageText = (data: import("tesseract.js").Page): string => {
    if (code) {
      const text = codeLines(blocksToLines(data.blocks)) || data.text;
      return fenceCode(text, codeLanguage);
    }
    if (structured) {
      const rebuilt = linesToMarkdown(blocksToLines(data.blocks));
      if (rebuilt.length > 0) return rebuilt;
    }
    return data.text.trim();
  };

  // 1) 先确定页数：PDF 需要先加载文档
  let pdfjs: typeof import("pdfjs-dist") | null = null;
  let pdfDoc: import("pdfjs-dist").PDFDocumentProxy | null = null;
  let totalPages = 0;
  if (pdfData) {
    try {
      pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = PDF_WORKER_SRC;
      pdfDoc = await pdfjs.getDocument({ data: new Uint8Array(pdfData) }).promise;
      totalPages = pdfDoc.numPages;
    } catch {
      throw new OcrError("OCR_PDF_LOAD_FAILED");
    }
  } else if (images && images.length > 0) {
    totalPages = images.length;
  } else {
    throw new OcrError("OCR_NO_INPUT");
  }

  // 2) 创建 tesseract worker（语言包按需下载 + 浏览器缓存，跨任务复用由调用方决定）
  //    中文技术文档普遍中英混排，自动叠加 eng 提升混合识别率。
  const ocrLang = language === "chi_sim" ? "chi_sim+eng" : language;
  let currentPage = 1;
  let worker: import("tesseract.js").Worker;
  try {
    const tessMod = (await import("tesseract.js")) as typeof import("tesseract.js") & {
      default?: typeof import("tesseract.js");
    };
    const tesseract = tessMod.default ?? tessMod;
    worker = await tesseract.createWorker(ocrLang, 1, {
      logger: (m) => {
        if (m.status === "recognizing text") {
          emit({
            phase: "recognize",
            page: currentPage,
            totalPages,
            progress: m.progress ?? 0,
          });
        } else if (typeof m.progress === "number") {
          emit({ phase: "engine", page: currentPage, totalPages, progress: m.progress });
        }
      },
    }, code ? { load_system_dawg: "0", load_freq_dawg: "0" } : undefined);
    await worker.setParameters({
      tessedit_pageseg_mode: "6",
      ...(code ? { preserve_interword_spaces: "1", user_defined_dpi: "300" } : {}),
    } as Record<string, string>);
  } catch {
    await pdfDoc?.destroy().catch(() => undefined);
    throw new OcrError("OCR_ENGINE_FAILED");
  }

  // 3) 逐页识别
  const texts: string[] = [];
  try {
    if (pdfjs && pdfDoc) {
      for (let i = 1; i <= pdfDoc.numPages; i++) {
        currentPage = i;
        emit({ phase: "render", page: i, totalPages, progress: 0 });
        let canvas: HTMLCanvasElement;
        try {
          canvas = await renderPdfPage(pdfDoc, i);
        } catch {
          // Partial output would look complete: fail explicitly instead of losing a page.
          throw new OcrError("OCR_PDF_RENDER_FAILED");
        }
        if (preprocess) preprocessCanvas(canvas, code);
        const { data } = await worker.recognize(canvas, {}, outputFormats);
        texts.push(pageText(data));
        canvas.width = 0;
        canvas.height = 0;
      }
    } else if (images) {
      for (let i = 0; i < images.length; i++) {
        currentPage = i + 1;
        emit({ phase: "recognize", page: i + 1, totalPages, progress: 0 });
        // 图片先画到 canvas 放大（提升小字号识别率），再按需预处理
        const canvas = await imageFileToCanvas(images[i], code);
        if (preprocess) preprocessCanvas(canvas, code);
        const { data } = await worker.recognize(canvas, {}, outputFormats);
        texts.push(pageText(data));
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  } finally {
    await worker.terminate().catch(() => undefined);
    await pdfDoc?.destroy().catch(() => undefined);
  }

  const text = texts.filter(Boolean).join("\n\n").trim();
  if (!text) {
    throw new OcrError("OCR_EMPTY");
  }
  return text;
}

/** 把 PDF 某页渲到 canvas（最长边不超过 MAX_RENDER_DIM） */
async function renderPdfPage(
  pdfDoc: import("pdfjs-dist").PDFDocumentProxy,
  pageNumber: number
): Promise<HTMLCanvasElement> {
  const page = await pdfDoc.getPage(pageNumber);
  const base = page.getViewport({ scale: BASE_SCALE });
  const longest = Math.max(base.width, base.height);
  const scale = longest > MAX_RENDER_DIM ? BASE_SCALE * (MAX_RENDER_DIM / longest) : BASE_SCALE;
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  // OCR is an off-screen bitmap operation. The print intent avoids PDF.js relying
  // on a visible tab's requestAnimationFrame while rendering the page.
  try {
    await page.render({ canvas, viewport, intent: "print" }).promise;
  } finally {
    page.cleanup();
  }
  return canvas;
}
