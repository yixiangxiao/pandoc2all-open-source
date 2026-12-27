// Pandoc 转换 Worker：在独立线程运行 pandoc-wasm，一次性完成转换。
// 由 pandocWorkerClient.ts 通过 new Worker(new URL("./pandoc.worker.ts", import.meta.url)) 创建。
//
// 懒加载：
// 1. Worker 模块由浏览器在 worker 实例化时加载（不在主入口 bundle）
// 2. pandoc-wasm wasm 二进制（58MB）在首次转换/预热时按需加载：
//    Cache API 命中秒回；未命中流式下载（边下边广播进度）并写回缓存。
//    绕开 pandoc-wasm/src/index.browser.js 顶层的 import("./pandoc.wasm")，
//    避免 Turbopack 把 wasm 当构建产物 emit 到 .next/static/
// 3. 编译产物（WebAssembly.Module）缓存进 IndexedDB：
//    worker 重建（整页刷新/重开标签页）时反序列化 1-2 秒直接实例化，
//    跳过数十秒 WebAssembly.compile；Safari 不支持存储 Module，静默回退字节路径
import { createPandocInstance, type PandocInstance } from "./pandocWasmCore.js";
import {
  applyCitationsOptions,
  applyProOptions,
  buildPandocOptions,
  buildPandocPasteOptions,
  buildPandocMarkdownSourceOptions,
  buildPandocXlsxOptions,
  buildReversePandocOptions,
  extractMetaForFile,
  postProcessPandocResult,
  postProcessReverseResult,
  pdfQualityFromResult,
  PandocEmptyFileError,
  PandocFailedError,
  PandocWasmLoadError,
  type PandocPipelineResult,
  type PandocReverseFormat,
} from "../converter/pandocConvert";
import { isPdfFile, pandocFormatForFile, pandocFormatInfo, type PandocFromFormat } from "../converter/pandocFormats";
import {
  buildSheetTableHtml,
  buildXlsxDocument,
  expandMerges,
  isXlsxFile,
  type XlsxMergeRange,
} from "../converter/xlsx";
import { getXlsxEngine } from "./xlsxEngine";
import type {
  DocMeta,
  PandocWorkerOutbound,
  PandocWorkerRequest,
  PandocWorkerResponse,
} from "../types";

// Worker 全局作用域；用 DOM 的 Worker 类型近似（避免引入 webworker lib 冲突）
const ctx = self as unknown as Worker;

const WASM_URL = "/pandoc.wasm";
const WASM_CACHE_NAME = "pandoc-wasm-v1";
// 少数静态托管不返回 Content-Length；用当前二进制大小兜底，保证下载时
// 仍能显示“已下载 / 总大小”。替换 public/pandoc.wasm 时需同步更新。
const WASM_EXPECTED_SIZE = 58_580_800;

// 编译产物（WebAssembly.Module）缓存：wasm 二进制升级时需同步 bump 后缀
const WASM_MODULE_DB_NAME = "pandoc-wasm-compiled-v1";
const WASM_MODULE_DB_VERSION = 1;
const WASM_MODULE_STORE = "modules";
const WASM_MODULE_KEY = "pandoc";

let instancePromise: Promise<PandocInstance> | null = null;
let lastProgressPost = 0;

function post(msg: PandocWorkerOutbound, transfer?: Transferable[]): void {
  ctx.postMessage(msg, transfer ?? []);
}

// pdf-inspector 产出 Markdown 后再串 pandoc writer 时，二进制输出文件名需保留原名
function pdfSourceName(fileName: string): string {
  return fileName.replace(/\.pdf$/i, "") + ".md";
}

// ===== IndexedDB 编译产物缓存 =====
// WebAssembly.Module 可结构化克隆存入 IndexedDB（Chrome/Edge/Firefox），
// 反序列化比重新 compile 58MB 快一个数量级；Safari 不支持（put 时抛
// DataCloneError），所有失败路径静默回退到字节级 Cache API。

function openModuleDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(WASM_MODULE_DB_NAME, WASM_MODULE_DB_VERSION);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(WASM_MODULE_STORE)) {
        req.result.createObjectStore(WASM_MODULE_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IDB_OPEN_FAILED"));
  });
}

async function loadCompiledModule(): Promise<WebAssembly.Module | null> {
  if (typeof indexedDB === "undefined") return null;
  try {
    const db = await openModuleDb();
    try {
      return await new Promise<WebAssembly.Module | null>((resolve, reject) => {
        const tx = db.transaction(WASM_MODULE_STORE, "readonly");
        const get = tx.objectStore(WASM_MODULE_STORE).get(WASM_MODULE_KEY);
        get.onsuccess = () =>
          resolve((get.result as WebAssembly.Module | undefined) ?? null);
        get.onerror = () => reject(get.error ?? new Error("IDB_GET_FAILED"));
      });
    } finally {
      db.close();
    }
  } catch {
    return null;
  }
}

function saveCompiledModule(module: WebAssembly.Module): void {
  if (typeof indexedDB === "undefined") return;
  void (async () => {
    try {
      const db = await openModuleDb();
      try {
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction(WASM_MODULE_STORE, "readwrite");
          tx.objectStore(WASM_MODULE_STORE).put(module, WASM_MODULE_KEY);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error ?? new Error("IDB_PUT_FAILED"));
        });
      } finally {
        db.close();
      }
    } catch {
      // Safari / 配额不足 → 放弃存储，下次仍走字节缓存
    }
  })();
}

async function deleteCompiledModule(): Promise<void> {
  if (typeof indexedDB === "undefined") return;
  try {
    const db = await openModuleDb();
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(WASM_MODULE_STORE, "readwrite");
        tx.objectStore(WASM_MODULE_STORE).delete(WASM_MODULE_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error("IDB_DELETE_FAILED"));
      });
    } finally {
      db.close();
    }
  } catch {
    // ignore
  }
}

/**
 * 加载 wasm 二进制：Cache API 优先，未命中流式下载并广播进度，完成后写回缓存。
 * Cache API 仅在 secure context（https / localhost）可用，不可用时静默退回纯网络。
 */
async function loadWasmBinary(): Promise<ArrayBuffer> {
  // 1) 缓存命中 → 秒回（进入编译阶段）
  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(WASM_CACHE_NAME);
      const hit = await cache.match(WASM_URL);
      if (hit) {
        const buf = await hit.arrayBuffer();
        post({
          kind: "wasm-progress",
          loaded: buf.byteLength,
          total: buf.byteLength,
          cached: true,
          phase: "compile",
        });
        return buf;
      }
    } catch {
      // 缓存读取失败 → 走网络
    }
  }

  // 2) 流式下载，边下边报进度（100ms 节流）
  const res = await fetch(WASM_URL);
  if (!res.ok) {
    throw new PandocWasmLoadError(`PANDOC_WASM_LOAD_FAILED: HTTP ${res.status}`);
  }
  if (!res.body) {
    const buf = await res.arrayBuffer();
    post({
      kind: "wasm-progress",
      loaded: buf.byteLength,
      total: buf.byteLength,
      phase: "download",
    });
    return buf;
  }
  const contentLength = Number(res.headers.get("content-length") ?? 0);
  const contentEncoding = res.headers.get("content-encoding");
  // fetch 的 reader 返回解码后的字节；压缩响应的 Content-Length 是压缩后
  // 大小，不能拿它计算进度，否则会出现loaded大于total。
  let total =
    contentLength > 0 && (!contentEncoding || contentEncoding === "identity")
      ? contentLength
      : WASM_EXPECTED_SIZE;
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  lastProgressPost = 0;
  post({ kind: "wasm-progress", loaded: 0, total, phase: "download" });
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    const now = Date.now();
    if (now - lastProgressPost >= 100) {
      lastProgressPost = now;
      post({ kind: "wasm-progress", loaded, total, phase: "download" });
    }
  }
  // 兜底大小过期或响应被压缩时，以实际字节数校正终点。
  total = loaded;
  post({ kind: "wasm-progress", loaded, total, phase: "download" });

  const all = new Uint8Array(loaded);
  let off = 0;
  for (const c of chunks) {
    all.set(c, off);
    off += c.length;
  }

  // 3) 后台写回 Cache API，下次访问免下载 58MB。缓存写入不阻塞编译，
  //    避免大文件序列化让用户在 100% 处额外等待。
  if (typeof caches !== "undefined") {
    void caches
      .open(WASM_CACHE_NAME)
      .then((cache) =>
        cache.put(
          WASM_URL,
          new Response(all.buffer, {
            headers: { "Content-Type": "application/wasm" },
          })
        )
      )
      .catch(() => {
        // 写缓存失败可忽略
      });
  }
  return all.buffer;
}

/**
 * 懒加载 pandoc 实例：首次调用时加载 wasm 并实例化，后续复用。
 * 加载顺序：IndexedDB 编译产物（秒级反序列化）→ Cache API 字节（免下载）→
 * 流式下载；编译一次后写回 IndexedDB，失败时清空 memo，下次调用可重试。
 */
function getInstance(): Promise<PandocInstance> {
  if (instancePromise) return instancePromise;
  instancePromise = (async () => {
    try {
      // 0) 编译产物缓存命中 → 反序列化 + 实例化（1-2 秒），跳过数十秒 compile
      const cachedModule = await loadCompiledModule();
      if (cachedModule) {
        post({
          kind: "wasm-progress",
          loaded: 1,
          total: 1,
          cached: true,
          phase: "compile",
        });
        try {
          const instance = await createPandocInstance(cachedModule);
          post({ kind: "wasm-progress", loaded: 1, total: 1, phase: "ready" });
          return instance;
        } catch (err) {
          // 产物失效（浏览器版本变化 / wasm 升级未 bump key）→ 清掉重来
          console.warn(
            "[pandoc.worker] cached compiled module unusable, recompiling:",
            err
          );
          await deleteCompiledModule();
        }
      }

      // 1) 字节级：Cache API 命中秒回，否则流式下载（带进度）
      const buf = await loadWasmBinary();
      // 二进制就绪 → 通知主线程进入编译阶段（58MB wasm 实例化耗时数十秒，必须给反馈）
      post({
        kind: "wasm-progress",
        loaded: buf.byteLength,
        total: buf.byteLength,
        phase: "compile",
      });

      // 2) 编译一次并写回 IndexedDB（fire-and-forget）：worker 重建时反序列化秒级完成；
      //    Safari 不支持存储 Module，put 抛 DataCloneError 静默放弃
      const compiled = await WebAssembly.compile(buf);
      saveCompiledModule(compiled);
      const instance = await createPandocInstance(compiled);
      // 引擎可用 → 主线程收起加载横幅
      post({ kind: "wasm-progress", loaded: 1, total: 1, phase: "ready" });
      return instance;
    } catch (err) {
      instancePromise = null;
      if (err instanceof PandocWasmLoadError) throw err;
      throw new PandocWasmLoadError(
        `PANDOC_WASM_LOAD_FAILED: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
  })();
  return instancePromise;
}

// 串行队列：pandoc-wasm 的 convert() 不保证并发安全，
// prefetch（预热）与首次转换可能几乎同时到达。
// 用 Promise chain 串行化，确保同一时刻只有一个 convert() 在跑。
let chain: Promise<void> = Promise.resolve();

// ===== PDF 引擎（@firecrawl/pdf-inspector-wasm，MIT，Rust→WASM）=====
// pandoc 没有 PDF reader；PDF 输入由 pdf-inspector 直接产出结构化 Markdown，
// 非 markdown 输出再把该 Markdown 作为 stdin 串给 pandoc 二次转换。
// wasm 二进制（~6MB）放在 public/pdf-inspector.wasm，显式传 URL 绕开打包器资产处理；
// 仅在首个 PDF 任务到达时动态 import（非 PDF 用户零开销）。
const PDF_WASM_URL = "/pdf-inspector.wasm";
type PdfWasmModule = typeof import("@firecrawl/pdf-inspector-wasm");
let pdfEnginePromise: Promise<PdfWasmModule> | null = null;

function getPdfEngine(): Promise<PdfWasmModule> {
  if (!pdfEnginePromise) {
    pdfEnginePromise = (async () => {
      const mod = await import("@firecrawl/pdf-inspector-wasm");
      await mod.default({ module_or_path: PDF_WASM_URL });
      return mod;
    })();
    // 加载失败清空 memo，下一个任务可重试
    pdfEnginePromise.catch(() => {
      pdfEnginePromise = null;
    });
  }
  return pdfEnginePromise;
}

ctx.addEventListener("message", (event: MessageEvent<PandocWorkerRequest>) => {
  // catch 兜底：handle 内部已有 try/catch，但防止未预期异常断裂链
  chain = chain.then(() => handle(event.data)).catch(() => {});
});

async function handle(req: PandocWorkerRequest): Promise<void> {
  const { id, fileName, kind, data, options } = req;
  try {
    // 预热：只实例化引擎，不转换（空闲预取用）
    if (kind === "prefetch") {
      await getInstance();
      post({
        kind: "result",
        payload: {
          id,
          ok: true,
          result: { markdown: "", images: [], messages: [], meta: {} },
        },
      });
      return;
    }

    if (!data || data.byteLength === 0) {
      throw new PandocEmptyFileError();
    }

    // ===== PDF 输入：pdf-inspector 引擎直出 Markdown（pandoc 无 PDF reader）=====
    if (kind === "file" && isPdfFile(fileName)) {
      if (!options) {
        throw new PandocFailedError("MISSING_OPTIONS");
      }
      const mod = await getPdfEngine();
      const pdfResult = mod.processPdf(new Uint8Array(data), {
        // LLM 优化 → compact profile（token 紧凑输出）；默认 fidelity（忠实源排版）
        profile: options.llmOptimize ? "compact" : "fidelity",
      });
      const md = pdfResult.markdown ?? "";
      if (!md.trim()) {
        // 扫描版 / 图片型 PDF：无文本层，需使用独立的图片/PDF OCR 工具，报错以引导用户
        throw new PandocFailedError("PDF_NO_TEXT");
      }
      const meta: DocMeta = {};
      if (pdfResult.title) meta.title = pdfResult.title;
      if (pdfResult.author) meta.author = pdfResult.author;
      const pdfQuality = pdfQualityFromResult(pdfResult);
      const pdfMessages: string[] = [];
      if (pdfResult.pagesNeedingOcr.length > 0) {
        pdfMessages.push(
          `Pages possibly needing OCR: ${pdfResult.pagesNeedingOcr.join(", ")}`
        );
      }

      let processed: PandocPipelineResult;
      if (options.outputFormat === "markdown") {
        processed = { markdown: md, images: [], messages: pdfMessages, meta, pdfQuality };
      } else {
        // html / rst / latex / docx / odt：把 pdf-inspector 产出的 Markdown 作为 stdin
        // 串给 pandoc 对应 writer 做二次转换（docx/odt 为二进制输出）
        const instance = await getInstance();
        const r = await instance.convert(
          buildPandocMarkdownSourceOptions(options, pdfSourceName(fileName)),
          md,
          {}
        );
        processed = await postProcessPandocResult(r, options, meta);
        processed.messages = [...processed.messages, ...pdfMessages];
        processed.pdfQuality = pdfQuality;
      }
      const transferable: Transferable[] = processed.images.map((img) => img.data);
      if (processed.binaryFile) transferable.push(processed.binaryFile.data);
      post(
        { kind: "result", payload: { id, ok: true, result: processed } },
        transferable
      );
      return;
    }

    // ===== Excel 输入：SheetJS 解析工作表 → HTML 表格 → pandoc 二次转换 =====
    // pandoc 没有 xlsx/xls reader；走独立引擎分支（与 PDF 同模式，按扩展名分发）。
    if (kind === "file" && isXlsxFile(fileName)) {
      if (!options) {
        throw new PandocFailedError("MISSING_OPTIONS");
      }
      const XLSX = await getXlsxEngine();
      // 不开 cellDates：raw:false 时 sheet_to_json 优先取 cell.w（Excel 自己缓存的
      // 显示文本），与用户在表格里看到的完全一致，避免日期格式化口径漂移
      const wb = XLSX.read(new Uint8Array(data), {});
      const sheets = wb.SheetNames.map((name) => {
        const ws = wb.Sheets[name];
        if (!ws || !ws["!ref"]) return { name, html: "" };
        const rows = XLSX.utils.sheet_to_json<string[]>(ws, {
          header: 1,
          raw: false,
          defval: "",
          blankrows: false,
        }) as string[][];
        const expanded = expandMerges(rows, ws["!merges"] as XlsxMergeRange[]);
        return { name, html: buildSheetTableHtml(expanded) };
      });
      const doc = buildXlsxDocument(sheets, options.xlsxSheetMode ?? "all");
      if (!doc.trim()) {
        throw new PandocFailedError("XLSX_EMPTY");
      }
      const instance = await getInstance();
      const r = await instance.convert(
        buildPandocXlsxOptions(options, fileName),
        doc,
        {}
      );
      const processed = await postProcessPandocResult(r, options, {});
      const transferable: Transferable[] = processed.images.map(
        (img) => img.data
      );
      if (processed.binaryFile) transferable.push(processed.binaryFile.data);
      post(
        { kind: "result", payload: { id, ok: true, result: processed } },
        transferable
      );
      return;
    }

    const instance = await getInstance();

    // ===== Markdown 源输入：既有 Markdown → markdown/html/rst/latex =====
    // 用于 OCR 结果（已产出 Markdown 文本）按所选输出格式二次转换；
    // markdown 输出直接原样返回，不惊动 pandoc（省一次实例化/转换）。
    if (kind === "mdSource") {
      if (!options) {
        throw new PandocFailedError("MISSING_OPTIONS");
      }
      const mdText = new TextDecoder().decode(data);
      if (options.outputFormat === "markdown") {
        post({
          kind: "result",
          payload: {
            id,
            ok: true,
            result: { markdown: mdText, images: [], messages: [], meta: {} },
          },
        });
        return;
      }
      const r = await instance.convert(
        buildPandocMarkdownSourceOptions(options, fileName),
        mdText,
        {}
      );
      const processed = await postProcessPandocResult(r, options, {});
      const transferable: Transferable[] = processed.images.map((img) => img.data);
      if (processed.binaryFile) transferable.push(processed.binaryFile.data);
      post(
        { kind: "result", payload: { id, ok: true, result: processed } },
        transferable
      );
      return;
    }

    // ===== 反向转换：markdown → docx/odt/html/rst/latex =====
    if (kind === "reverse") {
      const toFormat = req.toFormat as PandocReverseFormat | undefined;
      if (!toFormat) {
        throw new PandocFailedError("REVERSE_NO_TO_FORMAT");
      }
      const mdText = new TextDecoder().decode(data);
      const pandocOpts = buildReversePandocOptions(fileName, toFormat);
      // 反向转换的引用处理：文献库 / CSL 挂到虚拟 FS，citeproc 在 pandoc 内运行
      const files: Record<string, Blob> = {};
      applyCitationsOptions(pandocOpts, req.citations, files);
      const result = await instance.convert(pandocOpts, mdText, files);
      const processed = await postProcessReverseResult(result, toFormat, fileName);

      const transferable: Transferable[] = [];
      if (processed.binaryFile) {
        transferable.push(processed.binaryFile.data);
      }
      transferable.push(...processed.images.map((img) => img.data));

      post(
        { kind: "result", payload: { id, ok: true, result: processed } },
        transferable
      );
      return;
    }

    // ===== 正向转换 / paste =====
    const isPaste = kind === "paste";

    // file 模式：按扩展名确定 pandoc reader；不支持的扩展名直接报错（.doc / .xml 等）
    let fromFormat: PandocFromFormat | null = null;
    if (!isPaste) {
      fromFormat = pandocFormatForFile(fileName);
      if (!fromFormat) {
        throw new PandocFailedError("UNSUPPORTED_FORMAT");
      }
    }

    // 把 ArrayBuffer 作为 Blob 挂到 pandoc files map（file 模式）
    // pandoc 通过 input-file 字段读取该文件
    const files: Record<string, Blob> = {};
    if (!isPaste && fromFormat) {
      files[fileName] = new Blob([data], { type: pandocFormatInfo(fromFormat).mime });
    }

    if (!options) {
      throw new PandocFailedError("MISSING_OPTIONS");
    }
    const pandocOpts = isPaste
      ? buildPandocPasteOptions(options)
      : buildPandocOptions(options, fileName, fromFormat!);

    // Pro 功能：citeproc 引用 / Lua filter / 自定义模板（虚拟文件 + options 注入）
    applyProOptions(pandocOpts, options, files);

    // paste 模式：stdin 传 HTML 字符串；file 模式：stdin 为 null（pandoc 从 input-file 读）
    // 注意：data 在 file 模式下仍是 ArrayBuffer（用于 meta 提取），不直接当 stdin
    let stdin: string | null = null;
    if (isPaste) {
      stdin = new TextDecoder().decode(data);
    }

    const result = await instance.convert(pandocOpts, stdin, files);

    // 提取文档元数据（按扩展名分发 docx/odt/epub；paste 与其余格式返回 {}）
    const meta = isPaste ? {} : await extractMetaForFile(fileName, data);

    // 后处理：二进制输出提取 / base64 内联 / zip 收集 images
    const processed = await postProcessPandocResult(result, options!, meta);

    const response: PandocWorkerResponse = {
      id,
      ok: true,
      result: processed,
    };
    // 图片 / 二进制产物用 transferable 转移，避免大文档结构化克隆开销
    const transferable: Transferable[] = processed.images.map((img) => img.data);
    if (processed.binaryFile) transferable.push(processed.binaryFile.data);
    post({ kind: "result", payload: response }, transferable);
  } catch (err) {
    // 完整堆栈留在 DevTools，便于排查；UI 只收到错误码/简短信息
    console.error("[pandoc.worker] failed:", fileName, err);
    const error =
      err instanceof PandocEmptyFileError
        ? "EMPTY_FILE"
        : err instanceof PandocWasmLoadError
          ? err.message
          : err instanceof PandocFailedError
            ? err.message
            : err instanceof Error
              ? err.message
              : "PANDOC_FAILED";
    post({ kind: "result", payload: { id, ok: false, error } });
  }
}
