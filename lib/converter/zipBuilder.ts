import type { ConvertResult, PandocOutputFormat } from "../types";
import { OUTPUT_EXTENSIONS } from "../types";
import type { PandocReverseFormat } from "./pandocConvert";
import { REVERSE_OUTPUT_EXT } from "./pandocConvert";
import { stripMdExt } from "./pandocFormats";
import type JSZip from "jszip";

/** 去掉源文件已知扩展名（docx/odt/epub/html/md/rst/tex/latex/csv/tsv/org/wiki/docbook/opml/ipynb/pdf） */
function stripKnownExt(name: string): string {
  return name.replace(/\.(docx|odt|epub|html?|md|markdown|rst|tex|latex|csv|tsv|org|mediawiki|wiki|docbook|dbk|opml|ipynb|pdf)$/i, "") || "document";
}

/** 输出文件名：源名（去扩展）+ 输出格式扩展 */
export function outputFileName(
  sourceName: string,
  outputFormat: PandocOutputFormat = "markdown"
): string {
  return stripKnownExt(sourceName) + OUTPUT_EXTENSIONS[outputFormat];
}

/** 兼容旧调用方（默认 markdown 输出） */
export function mdFileName(sourceName: string): string {
  return outputFileName(sourceName, "markdown");
}

/**
 * 反向批量 ZIP 输入条目：一个已完成的反向转换任务。
 * text 为文本输出（html/rst/latex），binaryFile 为二进制输出（docx/odt）。
 */
export interface ReverseBatchEntry {
  /** 源 Markdown 文件名（用于生成输出文件名） */
  sourceName: string;
  /** 反向输出格式 */
  toFormat: PandocReverseFormat;
  /** 文本输出（html/rst/latex） */
  text?: string;
  /** 二进制输出（docx/odt）：与 text 互斥 */
  binaryFile?: { data: ArrayBuffer; fileName: string };
  images?: ConvertResult["images"];
}

/** 反向输出文件名：源名（去 md/markdown/txt 扩展）+ 目标扩展 */
function reverseOutputFileName(
  sourceName: string,
  toFormat: PandocReverseFormat
): string {
  return stripMdExt(sourceName) + REVERSE_OUTPUT_EXT[toFormat];
}

// ---------- 内部构建（同步，操作 JSZip 实例） ----------

function addResultToZip(zip: JSZip, result: ConvertResult): void {
  // 二进制输出（docx/odt）：打包 writer 产物；文本输出打包 markdown 文本
  if (result.binaryFile) {
    zip.file(result.binaryFile.fileName, result.binaryFile.data);
  } else {
    zip.file(outputFileName(result.fileName, result.outputFormat), result.markdown);
  }
  for (const img of result.images) {
    zip.file(img.path, img.data);
  }
}

function addReverseEntryToZip(
  zip: JSZip,
  entry: ReverseBatchEntry
): void {
  if (entry.binaryFile) {
    zip.file(entry.binaryFile.fileName, entry.binaryFile.data);
  } else if (entry.text !== undefined) {
    zip.file(
      reverseOutputFileName(entry.sourceName, entry.toFormat),
      entry.text
    );
  }
  for (const image of entry.images ?? []) zip.file(image.path, image.data);
}

// ---------- 公开 API（异步 + 内部懒 import jszip） ----------

/** 单文件：返回包含 name.<ext> + images/ 的 ZIP Blob */
export async function createSingleZip(result: ConvertResult): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  addResultToZip(zip, result);
  return zip.generateAsync({ type: "blob" });
}

/**
 * 批量：每个源文件一个子目录（目录名去重），防图片/输出名冲突。
 * 返回 ZIP Blob，直接传给 downloadBlob()。
 */
export async function createBatchZip(results: ConvertResult[]): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Set<string>();

  for (const result of results) {
    const base = stripKnownExt(result.fileName) || "document";
    let dirName = base;
    let n = 2;
    while (used.has(dirName)) {
      dirName = `${base}-${n++}`;
    }
    used.add(dirName);
    const folder = zip.folder(dirName);
    if (folder) addResultToZip(folder, result);
  }

  return zip.generateAsync({ type: "blob" });
}

/**
 * 反向批量：每个源文件一个子目录（目录名去重）。
 * 返回 ZIP Blob，直接传给 downloadBlob()。
 */
export async function createReverseBatchZip(
  entries: ReverseBatchEntry[]
): Promise<Blob> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const used = new Set<string>();

  for (const entry of entries) {
    const base = stripMdExt(entry.sourceName);
    let dirName = base;
    let n = 2;
    while (used.has(dirName)) {
      dirName = `${base}-${n++}`;
    }
    used.add(dirName);
    const folder = zip.folder(dirName);
    if (folder) addReverseEntryToZip(folder, entry);
  }

  return zip.generateAsync({ type: "blob" });
}
