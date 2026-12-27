// Pandoc Worker 客户端：单例、promise 化、可转移 ArrayBuffer
// 镜像 workerClient.ts 结构，但走 pandoc worker 协议（kind: file|paste|prefetch）
// 出站消息为 discriminated union：{kind:"result"} 按 id 匹配挂起请求；
// {kind:"wasm-progress"} 为广播，走 wasmProgressListener。
import { DEFAULT_OPTIONS, type CitationsConfig, type ConvertOptions, type DocMeta, type ImageAsset, type PdfQuality, type WordSourceOptions, type PandocWorkerOutbound, type PandocWorkerRequest, type PandocWorkerResponse } from "../types";

import type { PandocReverseFormat } from "../converter/pandocConvert";

/** Pandoc Worker 一步到位产出（无主线程后处理） */
export interface PandocWorkerConvertResult {
  markdown: string;
  images: ImageAsset[];
  messages: string[];
  meta: DocMeta;
  /** 二进制输出（docx/odt）：存在时 UI 应显示下载按钮 */
  binaryFile?: { data: ArrayBuffer; fileName: string };
  /** PDF 输入的质量指标（pdf-inspector 引擎产出） */
  pdfQuality?: PdfQuality;
  previewHtml?: string;
}

/** wasm 加载进度（phase: download=下载中 / compile=实例化中 / ready=引擎可用） */
export interface WasmProgress {
  loaded: number;
  total: number;
  cached?: boolean;
  phase?: "download" | "compile" | "ready";
}

/**
 * 转换失败错误；message 为稳定错误码
 * （EMPTY_FILE / PANDOC_FAILED / PANDOC_WASM_LOAD_FAILED: ... / WORKER_ERROR / CANCELLED）
 */
export class PandocConvertError extends Error {}

let worker: Worker | null = null;
let nextId = 1;
const pending = new Map<
  number,
  {
    resolve: (r: PandocWorkerConvertResult) => void;
    reject: (e: Error) => void;
  }
>();

let wasmProgressListener: ((p: WasmProgress) => void) | null = null;
let lastWasmProgress: WasmProgress | null = null;
let prefetchPromise: Promise<void> | null = null;
let engineReady = false;
// 引用计数：每个组件 mount 时 acquire，unmount 时 release。
// 归零但用户还在站点上（SPA 导航）时保留 worker，避免重复下载 58MB wasm。
// 页面真正卸载（visibilitychange）时才 terminate。
let workerRefCount = 0;
let visibilityHandlerAttached = false;
let visibilityHandler: (() => void) | null = null;

/** 获取 worker 引用：acquire 调用一次，release 必须配对 */
export function acquirePandocWorker(): void {
  workerRefCount++;
  if (!visibilityHandlerAttached) {
    visibilityHandler = () => {
      if (document.visibilityState === "hidden" && workerRefCount === 0) {
        terminatePandocWorker();
      }
    };
    document.addEventListener("visibilitychange", visibilityHandler);
    visibilityHandlerAttached = true;
  }
}

/** 释放 worker 引用；计数归零时延迟 terminate（给 SPA 导航留时间） */
export function releasePandocWorker(): void {
  workerRefCount = Math.max(0, workerRefCount - 1);
}

/** 清理模块级监听器（HMR / 测试 teardown 用） */
export function _teardownPandocWorker(): void {
  if (visibilityHandler && visibilityHandlerAttached) {
    document.removeEventListener("visibilitychange", visibilityHandler);
    visibilityHandler = null;
    visibilityHandlerAttached = false;
  }
  terminatePandocWorker();
  workerRefCount = 0;
}

/** 订阅 wasm 下载进度（worker 单例广播，同一时刻只有一个监听者即可）；传 null 取消订阅 */
export function setPandocWasmProgressListener(
  cb: ((p: WasmProgress) => void) | null
): void {
  wasmProgressListener = cb;
  // SPA 返回页面或 React StrictMode 重新订阅时，补发最新状态，避免引擎已
  // ready 而 UI 仍停留在“初始化中”。
  if (cb && lastWasmProgress) cb(lastWasmProgress);
}

/** 当前 worker 生命周期内引擎是否已经收到 ready。 */
export function isPandocEngineReady(): boolean {
  return engineReady;
}

function resetEngineState(): void {
  engineReady = false;
  lastWasmProgress = null;
  prefetchPromise = null;
}

function getWorker(): Worker {
  if (worker) return worker;

  resetEngineState();
  // URL 必须是字面量，bundler（webpack5 / Turbopack）据此发射独立 worker chunk
  worker = new Worker(new URL("./pandoc.worker.ts", import.meta.url), {
    type: "module",
  });

  worker.addEventListener(
    "message",
    (event: MessageEvent<PandocWorkerOutbound>) => {
      const msg = event.data;
      if (msg.kind === "wasm-progress") {
        const progress: WasmProgress = {
          loaded: msg.loaded,
          total: msg.total,
          cached: msg.cached,
          phase: msg.phase,
        };
        lastWasmProgress = progress;
        engineReady = msg.phase === "ready";
        wasmProgressListener?.(progress);
        return;
      }
      const payload: PandocWorkerResponse = msg.payload;
      const p = pending.get(payload.id);
      if (!p) return;
      pending.delete(payload.id);
      if (payload.ok) {
        p.resolve(payload.result);
      } else {
        p.reject(new PandocConvertError(payload.error));
      }
    }
  );

  worker.addEventListener("error", (e) => {
    // Worker 本体崩溃：拒绝所有挂起请求并重建
    for (const [, p] of pending) {
      p.reject(new PandocConvertError(e.message || "WORKER_ERROR"));
    }
    pending.clear();
    worker?.terminate();
    worker = null;
    resetEngineState();
  });

  return worker;
}

/**
 * 在 Pandoc Worker 中转换一个 docx（file 模式）。
 * 注意：data 的所有权会转移给 Worker（transferable），调用后原 ArrayBuffer 失效。
 */
export function convertInPandocWorker(
  fileName: string,
  data: ArrayBuffer,
  options: ConvertOptions
): Promise<PandocWorkerConvertResult> {
  return enqueue({ fileName, kind: "file", data, options });
}

/**
 * 在 Pandoc Worker 中转换富文本 HTML（paste 模式，from: html → markdown）。
 */
export function convertPasteInPandocWorker(
  html: string,
  options: ConvertOptions
): Promise<PandocWorkerConvertResult> {
  const data = new TextEncoder().encode(html).buffer as ArrayBuffer;
  return enqueue({
    fileName: "pasted.html",
    kind: "paste",
    data,
    options,
  });
}

/**
 * 在 Pandoc Worker 中做反向转换：markdown → docx/odt/html/rst/latex。
 * 二进制输出（docx/odt）的 binaryFile.data 也会转移给 Worker，主线程失效。
 */
export function convertReverseInPandocWorker(
  fileName: string,
  mdText: string,
  toFormat: PandocReverseFormat,
  citations?: CitationsConfig,
  wordSource?: WordSourceOptions
): Promise<PandocWorkerConvertResult> {
  const data = new TextEncoder().encode(mdText).buffer as ArrayBuffer;
  return enqueue({
    fileName,
    kind: "reverse",
    data,
    toFormat,
    citations,
    wordSource,
  });
}

/**
 * 在 Pandoc Worker 中把既有 Markdown 文本按 options.outputFormat 二次转换
 * （markdown 输出原样返回；html/rst/latex 走对应 writer）。用于 OCR 结果分发。
 */
export function convertMarkdownSourceInPandocWorker(
  fileName: string,
  mdText: string,
  options: ConvertOptions
): Promise<PandocWorkerConvertResult> {
  const data = new TextEncoder().encode(mdText).buffer as ArrayBuffer;
  return enqueue({ fileName, kind: "mdSource", data, options });
}

/**
 * 空闲预热：创建 worker 并只实例化 wasm 引擎，不转换。
 * 进度仍走 wasmProgressListener（预取时 UI 也能看到下载进度）。
 * 幂等：同一 worker 生命周期内只发一次。
 */
export function prefetchPandocEngine(): Promise<void> {
  if (engineReady) return Promise.resolve();
  if (prefetchPromise) return prefetchPromise;
  prefetchPromise = enqueue({
    fileName: "",
    kind: "prefetch",
    data: new ArrayBuffer(0),
    options: DEFAULT_OPTIONS,
  })
    .then(() => undefined)
    .finally(() => {
      // 成功后由 engineReady 短路；失败后允许用户点击重试真正重新加载。
      prefetchPromise = null;
    });
  return prefetchPromise;
}

/**
 * 用户取消：终止 worker（中止进行中的转换与 wasm 下载），
 * 所有挂起请求以 CANCELLED 拒绝。worker 在下次请求时自动重建，
 * engine 状态由 Cache API 保留（已下载的部分下次命中缓存）。
 */
export function cancelAllPandocConversions(): void {
  for (const [, p] of pending) {
    p.reject(new PandocConvertError("CANCELLED"));
  }
  pending.clear();
  worker?.terminate();
  worker = null;
  resetEngineState();
}

function enqueue(
  req: Omit<PandocWorkerRequest, "id">
): Promise<PandocWorkerConvertResult> {
  const id = nextId++;
  const w = getWorker();
  return new Promise<PandocWorkerConvertResult>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    // 显式构造完整请求对象（spread 与 Omit 类型配合时 excess property check 会误报）
    const fullReq: PandocWorkerRequest = {
      id,
      fileName: req.fileName,
      kind: req.kind,
      data: req.data,
      options: req.options,
      toFormat: req.toFormat,
      citations: req.citations,
      wordSource: req.wordSource,
    };
    // data 转移所有权给 worker（主线程原 ArrayBuffer 失效）
    w.postMessage(fullReq, [req.data]);
  });
}

/** 页面卸载前调用，释放 Worker */
export function terminatePandocWorker(): void {
  worker?.terminate();
  worker = null;
  pending.clear();
  resetEngineState();
}
