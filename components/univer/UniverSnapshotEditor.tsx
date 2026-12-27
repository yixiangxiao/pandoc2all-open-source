"use client";

import { DocSelectionManagerService, DocSkeletonManagerService } from "@univerjs/docs";
import { IRenderManagerService } from "@univerjs/engine-render";
import {
  IUniverInstanceService,
  LocaleType,
  mergeLocales,
  UniverInstanceType,
  createUniver,
} from "@univerjs/presets";
import { UniverDocsCorePreset } from "@univerjs/preset-docs-core";
import { UniverDocsDrawingPlugin } from "@univerjs/docs-drawing";
import { UniverDocsDrawingUIPlugin } from "@univerjs/docs-drawing-ui";
import { UniverDrawingUIPlugin } from "@univerjs/drawing-ui";
import { UniverThreadCommentPlugin } from "@univerjs/thread-comment";
import { UniverThreadCommentUIPlugin } from "@univerjs/thread-comment-ui";
import { UniverDocsThreadCommentPlugin } from "@univerjs/docs-thread-comment";
import { UniverDocsThreadCommentUIPlugin } from "@univerjs/docs-thread-comment-ui";
import "@univerjs/preset-docs-core/lib/index.css";
import "@univerjs/docs-drawing-ui/lib/index.css";
import "@univerjs/thread-comment-ui/lib/index.css";
import "@univerjs/docs-thread-comment-ui/lib/index.css";
import { useEffect, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/getDictionary";

const DRAWING_RESOURCE_NAME = "DOC_DRAWING_PLUGIN";

/** 从字典自动推导的字符串类型，tsc 会在 dict 结构变动时自动报错 */
type Strings = Dictionary["docxEditor"];

/** 轻量插值：{name} {msg} {n} → 对应数值 */
function interp(tpl: string, vars: Record<string, string | number>): string {
  return tpl.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? `{${k}}`));
}

/* ---------------- 工具：预览层注入 ---------------- */

/** 为只带顶层 drawings 的快照补上 DOC_DRAWING_PLUGIN 资源项 */
function ensureDrawingResource(snapshot: Record<string, unknown>): Record<string, unknown> {
  const drawings = snapshot.drawings as Record<string, unknown> | undefined;
  if (!drawings || Object.keys(drawings).length === 0) return snapshot;

  const resources = Array.isArray(snapshot.resources) ? (snapshot.resources as Array<{ name?: string }>) : [];
  if (resources.some((r) => r?.name === DRAWING_RESOURCE_NAME)) return snapshot;

  const order = Array.isArray(snapshot.drawingsOrder) ? snapshot.drawingsOrder : Object.keys(drawings);
  return {
    ...snapshot,
    resources: [...resources, { name: DRAWING_RESOURCE_NAME, data: JSON.stringify({ data: drawings, order }) }],
  };
}

const COMMENT_RANGE_TYPE = 4;
const DOC_COMMENT_RESOURCE_NAME = "DOC_UNIVER_THREAD_COMMENT_PLUGIN";
const DOC_COMMENT_SUBUNIT_ID = "default_doc";
const COMMENT_DECORATION_TYPE = 0;

interface SnapshotRange {
  startIndex: number;
  endIndex: number;
  rangeType?: number;
  rangeId?: string;
  properties?: { commentId?: string; author?: string; text?: string };
}

function formatDateTime(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function withDocComments(snapshot: Record<string, unknown>): Record<string, unknown> {
  const body = snapshot.body as
    | { dataStream?: string; customRanges?: SnapshotRange[]; customDecorations?: unknown[] }
    | undefined;
  if (!body) return snapshot;

  const stream = body.dataStream ?? "";
  const ranges = (body.customRanges ?? []).filter((range) => range.rangeType === COMMENT_RANGE_TYPE);
  if (ranges.length === 0) return snapshot;

  const dT = formatDateTime(new Date());
  const comments = ranges.map((range) => {
    const id = String(range.properties?.commentId ?? range.rangeId ?? "");
    const text = range.properties?.text ?? "";
    return {
      id,
      threadId: id,
      dT,
      personId: "reviewer",
      authorName: range.properties?.author,
      ref: stream.slice(range.startIndex, range.endIndex + 1),
      text: {
        dataStream: `${text}\r\n`,
        paragraphs: [{ startIndex: text.length, paragraphId: `comment-p-${id}`, paragraphStyle: {} }],
        sectionBreaks: [{ startIndex: text.length + 1, sectionId: `comment-s-${id}` }],
      },
      startOffset: range.startIndex,
      endOffset: range.endIndex + 1,
      segmentId: "",
      collapsed: false,
    };
  });

  const decorations = ranges.map((range) => ({
    startIndex: range.startIndex,
    endIndex: range.endIndex,
    id: String(range.properties?.commentId ?? range.rangeId ?? ""),
    type: COMMENT_DECORATION_TYPE,
  }));

  const resources = Array.isArray(snapshot.resources)
    ? (snapshot.resources as Array<{ name?: string }>)
    : [];
  return {
    ...snapshot,
    body: { ...body, customDecorations: [...(body.customDecorations ?? []), ...decorations] },
    resources: [
      ...resources.filter((resource) => resource?.name !== DOC_COMMENT_RESOURCE_NAME),
      {
        name: DOC_COMMENT_RESOURCE_NAME,
        data: JSON.stringify({ [DOC_COMMENT_SUBUNIT_ID]: comments }),
      },
    ],
  };
}

/* ---------------- 多语言 ---------------- */

const LOCALE_TAG: Record<string, string> = {
  en: "en-US",
  zh: "zh-CN",
  de: "de-DE",
  es: "es-ES",
  ja: "ja-JP",
  fr: "fr-FR",
};

const LOCALE_TYPE: Record<string, LocaleType> = {
  en: LocaleType.EN_US,
  zh: LocaleType.ZH_CN,
  de: LocaleType.DE_DE,
  es: LocaleType.ES_ES,
  ja: LocaleType.JA_JP,
  fr: LocaleType.FR_FR,
};

// Explicit imports let bundlers resolve the package's ./locales/* exports.
const CORE_LOCALE_LOADERS = {
  en: () => import("@univerjs/preset-docs-core/locales/en-US"),
  zh: () => import("@univerjs/preset-docs-core/locales/zh-CN"),
  de: () => import("@univerjs/preset-docs-core/locales/de-DE"),
  es: () => import("@univerjs/preset-docs-core/locales/es-ES"),
  ja: () => import("@univerjs/preset-docs-core/locales/ja-JP"),
  fr: () => import("@univerjs/preset-docs-core/locales/fr-FR"),
};

async function loadUniverLocale(locale: string): Promise<{ type: LocaleType; pack: ReturnType<typeof mergeLocales> }> {
  const tag = LOCALE_TAG[locale] ?? "en-US";
  const loadCore = CORE_LOCALE_LOADERS[locale as keyof typeof CORE_LOCALE_LOADERS] ?? CORE_LOCALE_LOADERS.en;
  const [core, threadComment, docsThreadComment] = await Promise.all([
    loadCore(),
    import(`@univerjs/thread-comment-ui/locale/${tag}`),
    import(`@univerjs/docs-thread-comment-ui/locale/${tag}`),
  ]);
  return {
    type: LOCALE_TYPE[locale] ?? LocaleType.EN_US,
    pack: mergeLocales(core.default, threadComment.default, docsThreadComment.default),
  };
}

/* ---------------- 草稿（IndexedDB 自动保存） ---------------- */
// 用 IndexedDB 而非 localStorage：容量从 5-10MB 提升到数百 MB、异步不阻塞主线程、
// 结构化克隆直接存对象（含图片 base64 的大 docx 快照不会触发 JSON 序列化存储瓶颈）。

const DB_NAME = "docx-editor";
const DB_STORE = "drafts";
const DRAFT_ID = "current";

interface Draft {
  snapshot: Record<string, unknown>;
  name: string | null;
  savedAt: number; // epoch ms
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(DB_STORE)) req.result.createObjectStore(DB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function loadDraft(): Promise<Draft | null> {
  try {
    const db = await openDB();
    const draft = await new Promise<Draft | null>((resolve) => {
      const req = db.transaction(DB_STORE, "readonly").objectStore(DB_STORE).get(DRAFT_ID);
      req.onsuccess = () => resolve((req.result as Draft) ?? null);
      req.onerror = () => resolve(null);
    });
    db.close();
    if (!draft?.snapshot?.body) return null;
    return draft;
  } catch {
    return null;
  }
}

/** 写入草稿；失败返回 false 让调用方降级提示 */
async function saveDraft(snapshot: Record<string, unknown>, name: string | null): Promise<boolean> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      const payload: Draft = { snapshot, name, savedAt: Date.now() };
      tx.objectStore(DB_STORE).put(payload, DRAFT_ID);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    return true;
  } catch {
    return false;
  }
}

async function clearDraft(): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(DB_STORE, "readwrite");
      tx.objectStore(DB_STORE).delete(DRAFT_ID);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
    db.close();
  } catch {
    /* ignore */
  }
}

/* ---------------- 模块级单例 ---------------- */

type UniverInstance = ReturnType<typeof createUniver> & { container: HTMLDivElement };

// React StrictMode dev 下 effect 会跑两遍（mount → cleanup → mount）。
// Univer.dispose() 会同步卸载自己的 React root，在 StrictMode 下触发
// "Attempted to synchronously unmount a root while React was already rendering"，
// 文档画布随之变白。这里用模块级单例跨过 StrictMode 的重复挂载，
// 只在页面卸载或语言切换时异步销毁。
let shared: UniverInstance | null = null;
let sharedLocale: string | null = null;
let creating: { locale: string; promise: Promise<UniverInstance> } | null = null;
let currentSnapshot: Record<string, unknown> | null = null;
let currentName: string | null = null;
let loadedUnitId: string | null = null;

/** 从 Univer 拉实时快照并做"缺失才补"兜底合并（onExport 与自动保存共用）。
 *  拿不到实时快照时返回 null，调用方决定回退策略。 */
function getLiveSnapshot(): Record<string, unknown> | null {
  if (!currentSnapshot) return null;
  const inst = shared;
  const fDoc = inst?.univerAPI?.getActiveDocument?.();
  const live = fDoc?.getDocumentDataModel?.()?.getSnapshot?.() as Record<string, unknown> | undefined;
  if (!live) return null;
  const fallbackKeys = ["drawings", "drawingsOrder", "headers", "footers", "notes", "lists", "tableSource", "styles"] as const;
  const merged: Record<string, unknown> = { ...live };
  for (const k of fallbackKeys) {
    if (merged[k] === undefined && currentSnapshot[k] !== undefined) {
      merged[k] = currentSnapshot[k];
    }
  }
  return merged;
}

function getOrCreateInstance(locale: string): Promise<UniverInstance> {
  if (shared && sharedLocale === locale) return Promise.resolve(shared);
  if (creating && creating.locale === locale) return creating.promise;

  const promise = (async () => {
    if (shared) {
      const old = shared;
      shared = null;
      sharedLocale = null;
      loadedUnitId = null;
      old.univer.dispose();
    }
    const { type, pack } = await loadUniverLocale(locale);
    const container = document.createElement("div");
    container.style.width = "100%";
    container.style.height = "100%";
    const created = createUniver({
      locale: type,
      locales: { [type]: pack },
      presets: [UniverDocsCorePreset({ container })],
      plugins: [
        UniverDocsDrawingUIPlugin,
        UniverDrawingUIPlugin,
        UniverDocsDrawingPlugin,
        UniverThreadCommentPlugin,
        UniverThreadCommentUIPlugin,
        UniverDocsThreadCommentPlugin,
        UniverDocsThreadCommentUIPlugin,
      ],
    });
    shared = { ...created, container };
    sharedLocale = locale;
    return shared;
  })();

  creating = { locale, promise };
  promise.finally(() => {
    if (creating?.promise === promise) creating = null;
  });
  return promise;
}

function openDocument(inst: UniverInstance, snapshot: Record<string, unknown>) {
  const doc = inst.univerAPI.createDocument(withDocComments(ensureDrawingResource(snapshot)) as never);
  if (doc) {
    loadedUnitId = String(snapshot.id ?? "");
    activateInitialSelection(inst, loadedUnitId);
  }
  return doc;
}

/** 文档打开后主动建立初始光标选区。
 *  Univer createDocument 只建模型与画布，不建立编辑选区——首次点击画布时
 *  contenteditable 虽获得 DOM 焦点，但 Univer 内部无光标上下文，键盘输入被丢弃，
 *  必须再点一次才能输入。这里在渲染就绪后设置一个文档起点的 collapsed 选区；
 *  skeleton 未就绪时 replaceDocRanges 可能失败，做有限次重试。 */
function activateInitialSelection(inst: UniverInstance, unitId: string) {
  const tryActivate = (attempt: number) => {
    try {
      const injector = (inst.univer as unknown as { __getInjector(): { get(t: unknown): unknown } }).__getInjector();
      const sel = injector.get(DocSelectionManagerService) as {
        replaceDocRanges?: (ranges: unknown[], params?: unknown, isEditing?: boolean) => void;
      };
      sel.replaceDocRanges?.([{ startOffset: 0, endOffset: 0 }], { unitId }, true);
      // replaceDocRanges 只建立 Univer 内部选区（光标可见），但 DOM 焦点未必落到
      // contenteditable——真实键盘输入需要 DOM 焦点，否则首次仍打不出字、要再点一次页面。
      const ce = inst.container.querySelector('[contenteditable="true"]') as HTMLElement | null;
      if (!ce) {
        // 输入元素尚未挂载（渲染异步），稍后重试
        if (attempt < 5) setTimeout(() => tryActivate(attempt + 1), 100);
        return;
      }
      ce.focus({ preventScroll: true });
    } catch {
      if (attempt < 5) setTimeout(() => tryActivate(attempt + 1), 100);
    }
  };
  setTimeout(() => tryActivate(0), 50);
}

function exposeDebugHandles(inst: UniverInstance, snapshot: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as Record<string, unknown>;
  w.__univer = inst.univerAPI;
  const u = inst.univer as unknown as { __getInjector(): { get(t: unknown): { getUnit(id: string, t: unknown): unknown } } };
  const injector = u.__getInjector();
  w.__docModel = injector.get(IUniverInstanceService).getUnit(snapshot.id as string, UniverInstanceType.UNIVER_DOC);
  w.__injector = injector;
  w.__IRenderManagerService = IRenderManagerService;
  w.__DocSkeletonManagerService = DocSkeletonManagerService;
  w.__snapshotId = snapshot.id;
}

const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** A4 单栏空白文档快照（documentFlavor=TRADITIONAL 是 docx 往返必需） */
function buildEmptySnapshot(): Record<string, unknown> {
  const id = `empty-${Date.now()}`;
  return {
    id,
    title: "",
    documentFlavor: 1,
    documentStyle: {
      documentFlavor: 1,
      sectionType: 3,
      pageSize: { width: 794, height: 1123 },
      marginTop: 96,
      marginBottom: 96,
      marginLeft: 120,
      marginRight: 120,
      marginHeader: 57,
      marginFooter: 66,
      columnProperties: [{ width: 502, paddingEnd: 48 }],
      textStyle: { ff: "Calibri", eastAsiaFontFamily: "宋体", fs: 11 },
    },
    body: {
      // \r\n 末尾 + \u0000 哨兵（与 import-docx.mjs 约定一致）
      dataStream: "\r\n\u0000",
      paragraphs: [{ startIndex: 2, paragraphId: "p-empty", paragraphStyle: {} }],
      sectionBreaks: [
        {
          sectionId: "sect-empty",
          startIndex: 2,
          sectionType: 3,
          pageSize: { width: 794, height: 1123 },
          marginTop: 96,
          marginBottom: 96,
          marginLeft: 120,
          marginRight: 120,
          marginHeader: 57,
          marginFooter: 66,
          columnProperties: [{ width: 502, paddingEnd: 48 }],
        },
      ],
    },
  };
}

/* ---------------- 组件 ---------------- */

interface Props {
  locale: string;
  strings: Strings;
}

export default function UniverSnapshotEditor({ locale, strings }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState(() =>
    loadedUnitId && currentName ? interp(strings.status.loaded, { name: currentName }) : strings.status.init
  );
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isDragging, setDragging] = useState(false);
  const [restoredAt, setRestoredAt] = useState<number | null>(null);
  const [autosaveFailed, setAutosaveFailed] = useState(false);
  // 自动保存节流：记录上一次写入 IndexedDB 的序列化字符串，没变就不写
  const lastSavedRef = useRef<string>("");

  /** 导入/新建/加载示例后立即保存一次（不等节流）；后台异步执行 */
  const persistNow = () => {
    const snap = getLiveSnapshot() ?? currentSnapshot;
    if (!snap) return;
    void saveDraft(snap, currentName).then((ok) => {
      setAutosaveFailed(!ok);
      if (ok) {
        try {
          lastSavedRef.current = JSON.stringify({ snapshot: snap, name: currentName });
        } catch {
          /* ignore */
        }
      }
    });
  };

  const showStats = (snapshot: Record<string, unknown>) => {
    const stats = (snapshot as { _stats?: { unsupported?: number } })._stats;
    setNotice(stats?.unsupported ? interp(strings.status.unsupported, { n: stats.unsupported }) : null);
  };

  /** 纯 .docx 扩展名判断，配合 PK 魔数做双保险 */
  const isDocx = (file: File) => /\.docx$/i.test(file.name);

  const onImportFile = async (file: File) => {
    const inst = shared;
    if (!inst || importing) return;
    if (!isDocx(file)) {
      setStatus(strings.status.notDocx);
      return;
    }
    setImporting(true);
    try {
      const buffer = await file.arrayBuffer();
      // docx 是 zip 包，必须以 PK 开头；D0CF11E0 开头的是旧版 .doc 二进制（OLE2）。
      const head = new Uint8Array(buffer, 0, 4);
      const isZip = head[0] === 0x50 && head[1] === 0x4b;
      if (!isZip) {
        setStatus(strings.status.notDocx);
        return;
      }
      const { docxToSnapshot } = await import("@/components/univer/import-docx.mjs");
      const snapshot = (await docxToSnapshot(buffer, {
        id: `doc-${Date.now()}`,
        title: file.name,
      })) as Record<string, unknown>;
      if (loadedUnitId) inst.univerAPI.disposeUnit(loadedUnitId);
      currentSnapshot = snapshot;
      currentName = file.name;
      const doc = openDocument(inst, snapshot);
      setStatus(doc ? interp(strings.status.loaded, { name: file.name }) : strings.status.createFailed);
      showStats(snapshot);
      if (doc) exposeDebugHandles(inst, snapshot);
      setRestoredAt(null); // 导入新文档后不再显示"已恢复"提示
      persistNow();
    } catch (e) {
      console.error("导入失败", e);
      const msg = errorMessage(e);
      setStatus(/central directory|not a zip|Corrupted zip/i.test(msg) ? strings.status.notDocx : interp(strings.status.importFailed, { msg }));
    } finally {
      setImporting(false);
    }
  };

  const onExport = async () => {
    if (!currentSnapshot) return;
    setExporting(true);
    try {
      // 导出前拉取 Univer 实时文档快照，覆盖导入时的初始快照——用户在画布上的编辑才能进入导出文件。
      const live = getLiveSnapshot();
      const snapshot = live ?? currentSnapshot;
      if (live) currentSnapshot = live;

      const { snapshotToDocxBlob } = await import("@/components/univer/export-docx");
      const blob = await snapshotToDocxBlob(snapshot);
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = currentName?.toLowerCase().endsWith(".docx") ? currentName : "univer-export.docx";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (e) {
      console.error("导出失败", e);
    } finally {
      setExporting(false);
    }
  };

  const onNewEmpty = (persist = true) => {
    const inst = shared;
    if (!inst) return;
    const snapshot = buildEmptySnapshot();
    if (loadedUnitId) inst.univerAPI.disposeUnit(loadedUnitId);
    currentSnapshot = snapshot;
    currentName = null;
    showStats(snapshot);
    const doc = openDocument(inst, snapshot);
    setStatus(doc ? strings.status.newEmpty : strings.status.createFailed);
    if (doc) exposeDebugHandles(inst, snapshot);
    setRestoredAt(null);
    if (persist) {
      persistNow();
    } else {
      // 清除草稿场景：不写 localStorage，同时把节流基准设为当前空文档，
      // 防止 3 秒轮询检测到"变化"又把空文档写回草稿
      try {
        lastSavedRef.current = JSON.stringify({ snapshot, name: null });
      } catch {
        /* ignore */
      }
    }
  };

  const onClearDraft = () => {
    void clearDraft();
    setRestoredAt(null);
    setAutosaveFailed(false);
    onNewEmpty(false); // 清草稿后回到空文档，但不写入草稿——下次刷新不再显示恢复提示
  };

  /** 加载调试用示例文档（public/univer-test/rich.snapshot.json） */
  const onLoadSample = async () => {
    const inst = shared;
    if (!inst || importing) return;
    setImporting(true);
    try {
      const res = await fetch("/univer-test/rich.snapshot.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const snapshot = (await res.json()) as Record<string, unknown>;
      if (loadedUnitId) inst.univerAPI.disposeUnit(loadedUnitId);
      currentSnapshot = snapshot;
      currentName = "rich.snapshot.json";
      const doc = openDocument(inst, snapshot);
      setStatus(doc ? interp(strings.status.loaded, { name: currentName }) : strings.status.createFailed);
      showStats(snapshot);
      if (doc) exposeDebugHandles(inst, snapshot);
      setRestoredAt(null);
      persistNow();
    } catch (e) {
      console.error("加载示例失败", e);
      setStatus(interp(strings.status.loadFailed, { msg: errorMessage(e) }));
    } finally {
      setImporting(false);
    }
  };

  /* ---------- window 级拖拽监听 ---------- */
  useEffect(() => {
    const hasDocx = (dt: DataTransfer | null): boolean => {
      if (!dt) return false;
      // 优先从文件列表判断；如果是跨应用拖入可能只有 types，再降级判断 extensions
      if (dt.files.length > 0) {
        return Array.from(dt.files).some((f) => /\.docx$/i.test(f.name));
      }
      return Array.from(dt.types).some((t) => t.toLowerCase().includes("text") === false); // 兜底
    };

    const onOver = (e: DragEvent) => {
      if (importing || !hasDocx(e.dataTransfer)) return;
      e.preventDefault();
      e.stopPropagation();
      setDragging(true);
    };
    const onEnter = (e: DragEvent) => {
      if (importing || !hasDocx(e.dataTransfer)) return;
      e.preventDefault();
      setDragging(true);
    };
    // relatedTarget === null 才是真正离开了 window（进入浏览器 chrome / 非页面区域）
    const onLeave = (e: DragEvent) => {
      if (e.relatedTarget === null) setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragging(false);
      const file = e.dataTransfer?.files?.[0];
      if (file && !importing) void onImportFile(file);
    };

    window.addEventListener("dragover", onOver as EventListener);
    window.addEventListener("dragenter", onEnter as EventListener);
    window.addEventListener("dragleave", onLeave as EventListener);
    window.addEventListener("drop", onDrop as EventListener);
    return () => {
      window.removeEventListener("dragover", onOver as EventListener);
      window.removeEventListener("dragenter", onEnter as EventListener);
      window.removeEventListener("dragleave", onLeave as EventListener);
      window.removeEventListener("drop", onDrop as EventListener);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [importing]);

  /* ---------- Univer 实例 + 初始文档（草稿 → 空文档） ---------- */
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let cancelled = false;

    getOrCreateInstance(locale)
      .then(async (inst) => {
        if (cancelled) return;
        host.append(inst.container);
        if (loadedUnitId) {
          setStatus(currentName ? interp(strings.status.loaded, { name: currentName }) : strings.status.newEmpty);
          return;
        }
        setStatus(strings.status.loadingDoc);
        if (!currentSnapshot) {
          const draft = await loadDraft();
          if (cancelled) return;
          if (draft) {
            currentSnapshot = draft.snapshot;
            currentName = draft.name;
            setRestoredAt(draft.savedAt);
          } else {
            currentSnapshot = buildEmptySnapshot();
            currentName = null;
          }
        }
        if (cancelled) return;
        const snapshot = currentSnapshot;
        const doc = openDocument(inst, snapshot);
        if (cancelled) return;
        setStatus(
          doc
            ? currentName
              ? interp(strings.status.loaded, { name: currentName })
              : strings.status.newEmpty
            : strings.status.createFailed
        );
        showStats(snapshot);
        if (doc) exposeDebugHandles(inst, snapshot);
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        setStatus(interp(strings.status.loadFailed, { msg: errorMessage(e) }));
        console.error(e);
      });

    return () => {
      cancelled = true;
      shared?.container.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  /* ---------- 自动保存：3 秒轮询，内容变了才写（IndexedDB 异步 + 防重入） ---------- */
  useEffect(() => {
    let saving = false;
    const tick = async () => {
      if (saving || !loadedUnitId || !currentSnapshot) return;
      const live = getLiveSnapshot();
      if (!live) return;
      let payload: string;
      try {
        payload = JSON.stringify({ snapshot: live, name: currentName });
      } catch {
        return;
      }
      if (payload === lastSavedRef.current) return; // 无变化
      saving = true;
      try {
        const ok = await saveDraft(live, currentName);
        if (ok) {
          lastSavedRef.current = payload;
          currentSnapshot = live; // 同步内存基准，下次合并以最新为准
          setAutosaveFailed(false);
        } else {
          setAutosaveFailed(true);
        }
      } finally {
        saving = false;
      }
    };
    const timer = setInterval(() => void tick(), 3000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- 样式 ---------- */
  const btnBase =
    "inline-flex max-w-full items-center gap-1.5 break-words rounded-lg px-2.5 py-2 text-sm font-medium sm:px-3.5 transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const btnPrimary = `${btnBase} bg-blue-600 text-white hover:bg-blue-700 disabled:hover:bg-blue-600`;
  const btnSecondary = `${btnBase} border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800`;

  return (
    <div className="relative w-full">
      {/* ===== Toolbar ===== */}
      <div className="mb-4 rounded-xl border border-zinc-200 bg-white p-3 shadow-sm dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex flex-col items-stretch justify-between gap-2 sm:flex-row sm:items-center sm:gap-4">
          <div className="min-w-0 flex-1 break-words text-sm sm:truncate text-zinc-600 dark:text-zinc-300">
            {status}
          </div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) void onImportFile(file);
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={importing}
              className={btnPrimary}
            >
              {importing ? strings.toolbar.importing : strings.toolbar.import}
            </button>
            <button
              type="button"
              onClick={() => onNewEmpty()}
              disabled={importing || exporting}
              className={btnSecondary}
            >
              {strings.toolbar.newEmpty}
            </button>
            <button
              type="button"
              onClick={() => void onLoadSample()}
              disabled={importing || exporting}
              className={btnSecondary}
            >
              {strings.toolbar.loadSample}
            </button>
            <button
              type="button"
              onClick={onExport}
              disabled={exporting || !currentSnapshot}
              className={btnSecondary}
            >
              {exporting ? strings.toolbar.exporting : strings.toolbar.export}
            </button>
          </div>
        </div>
        {notice && (
          <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            {notice}
          </div>
        )}
        {restoredAt !== null && (
          <div className="mt-2 flex flex-col items-start justify-between gap-3 rounded-lg border border-blue-300 sm:flex-row sm:items-center bg-blue-50 px-3 py-2 text-sm text-blue-800 dark:border-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
            <span>
              {interp(strings.status.restored, {
                time: new Date(restoredAt).toLocaleTimeString(),
              })}
            </span>
            <button
              type="button"
              onClick={onClearDraft}
              className="shrink-0 rounded-md border border-blue-300 bg-white px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:bg-zinc-900 dark:text-blue-300 dark:hover:bg-blue-900/40"
            >
              {strings.toolbar.clearDraft}
            </button>
          </div>
        )}
        {autosaveFailed && (
          <div className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            {strings.status.autosaveFailed}
          </div>
        )}
      </div>

      {/* ===== Univer 画布 ===== */}
      <div
        ref={hostRef}
        className="h-[820px] w-full overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-700 dark:bg-zinc-900"
      />

      {/* ===== 拖拽浮层 ===== */}
      {isDragging && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          aria-hidden="true"
        >
          <div className="max-w-md rounded-2xl border border-zinc-300 bg-white/95 px-10 py-12 text-center shadow-2xl dark:border-zinc-700 dark:bg-zinc-900/95">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 dark:bg-blue-900/40">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600 dark:text-blue-400">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="17 8 12 3 7 8" />
                <line x1="12" y1="3" x2="12" y2="15" />
              </svg>
            </div>
            <p className="mb-2 text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              {strings.drag.overlayTitle}
            </p>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{strings.drag.overlayHint}</p>
          </div>
        </div>
      )}
    </div>
  );
}
