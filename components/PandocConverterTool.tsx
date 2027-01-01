"use client";
import { wordAdvanced } from "@/i18n/wordAdvanced";

// Pandoc 引擎版转换器：
// - 调 pandoc worker 一步到位拿 markdown（无 html 中间缓存）
// - 选项变化时直接重排队转换
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import WordExample from "./WordExample";
import WorkflowExample from "./WorkflowExample";
import { forwardTask } from "@/lib/qualityWorkflows";
import DropZone from "./DropZone";
import FileList from "./FileList";
import ResultPanel from "./ResultPanel";
import ActionBar from "./ActionBar";
import Link from "next/link";
import {
  cancelAllPandocConversions,
  acquirePandocWorker,
  convertInPandocWorker,
  convertPasteInPandocWorker,
  PandocConvertError,
  isPandocEngineReady,
  prefetchPandocEngine,
  releasePandocWorker,
  setPandocWasmProgressListener,
  type WasmProgress,
} from "@/lib/worker/pandocWorkerClient";
import { renderFrontMatter } from "@/lib/converter/frontMatter";
import {
  inspectBibliography,
  inspectCsl,
} from "@/lib/converter/pandocConvert";
import {
  PANDOC_ACCEPT_ATTR,
  isPdfFile,
  isXlsxFile,
  pandocFormatForFile,
  pandocFormatInfo,
  type PandocFromFormat,
} from "@/lib/converter/pandocFormats";
import {
  DEFAULT_OPTIONS,
  type CitationsConfig,
  type ConvertOptions,
  type ConvertResult,
  type FileJob,
  type PandocOutputFormat,
} from "@/lib/types";
import type { Dictionary } from "@/i18n/getDictionary";
import ProField from "./ProField";
import PandocEngineStatus from "./PandocEngineStatus";

let jobIdSeq = 1;
let pasteSeq = 1;

/** 输出格式运行时枚举（URL ?output= 预设校验用） */
const OUTPUT_FORMATS: readonly PandocOutputFormat[] = [
  "markdown",
  "html",
  "rst",
  "latex",
  "docx",
  "odt",
];

/**
 * 从 URL ?output= 读取预设输出格式（着陆页 CTA）。
 * 静态导出下服务端不能读 searchParams，挂载后在 effect 中应用（见下）。
 */
function readUrlOutputFormat(): PandocOutputFormat | undefined {
  const out = new URLSearchParams(window.location.search).get("output");
  return out && (OUTPUT_FORMATS as readonly string[]).includes(out)
    ? (out as PandocOutputFormat)
    : undefined;
}

export default function PandocConverterTool({
  dict,
  locale,
  taskSlug,
}: {
  dict: Dictionary;
  /** 语言代码（用于 nudge 链接本地化） */
  locale?: string;
  taskSlug?: string;
}) {
  const task=taskSlug?forwardTask(taskSlug,locale):null;
  const [jobs, setJobs] = useState<FileJob[]>([]);
  const [options, setOptions] = useState<ConvertOptions>({
    ...DEFAULT_OPTIONS,
    outputFormat: "markdown",
    ...task?.options,
  });
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [pasteHtmlText, setPasteHtmlText] = useState("");
  // wasm 引擎加载进度（worker 广播；null = 无进行中的加载）
  const [wasmProgress, setWasmProgress] = useState<WasmProgress | null>(null);
  // 引擎就绪后横幅彻底收起（ready 消息 / 预取完成 / 首次转换成功任一兜底）
  const [engineReady, setEngineReady] = useState(isPandocEngineReady);
  const [engineLoadFailed, setEngineLoadFailed] = useState(false);

  // SEO 着陆页：接收全部 14 种输入格式
  const dropAccept = task?.accept || PANDOC_ACCEPT_ATTR;
  const allowPaste = !task || !task.accept || task.accept === ".docx";
  const dropTitle = dict.pandocConverter.dropzone.title;
  const dropHint = task?.accept || dict.pandocConverter.dropzone.hint;

  // pump 循环需要同步读取最新任务列表，ref 作为唯一即时数据源
  const jobsRef = useRef<FileJob[]>([]);
  const optionsRef = useRef(options);
  const pumping = useRef(false);
  const engineReadyRef = useRef(engineReady);
  const isFirstOptionsEffect = useRef(true);

  useEffect(() => {
    optionsRef.current = options;
  });

  // URL ?output= 预设（着陆页 CTA）：必须在挂载后应用（two-pass rendering）。
  // 不能放在 useState lazy init：hydration 首帧若与 SSR HTML（markdown）不一致，
  // 选项面板的条件渲染字段会直接触发 hydration mismatch。
  useEffect(() => {
    const preset = taskSlug ? undefined : readUrlOutputFormat();
    if (preset) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- 一次性挂载后预设，非级联渲染
      setOptions((o) => ({ ...o, outputFormat: preset }));
    }
  }, [taskSlug]);

  const syncJobs = useCallback((next: FileJob[]) => {
    jobsRef.current = next;
    setJobs(next);
  }, []);

  const updateJob = useCallback(
    (id: number, patch: Partial<FileJob>) => {
      syncJobs(jobsRef.current.map((j) => (j.id === id ? { ...j, ...patch } : j)));
    },
    [syncJobs]
  );

  /** 串行消费 queued 任务（单 worker，逐个转换） */
  const pump = useCallback(async () => {
    if (pumping.current || !engineReadyRef.current) return;
    pumping.current = true;
    try {
      for (;;) {
        if (!engineReadyRef.current) break;
        const job = jobsRef.current.find((j) => j.status === "queued");
        if (!job) break;
        updateJob(job.id, {
          status: "converting",
          startedAt: Date.now(),
          error: undefined,
        });
        try {
          const opts = optionsRef.current;
          let markdown: string;
          let images = [] as ConvertResult["images"];
          let messages: string[] = [];
          let meta = job.meta ?? {};
          let binaryFile: ConvertResult["binaryFile"];
          let pdfQuality: ConvertResult["pdfQuality"];

          if (job.kind === "paste" && job.pasteHtml !== undefined) {
            const r = await convertPasteInPandocWorker(
              job.pasteHtml,
              opts
            );
            markdown = r.markdown;
            images = r.images;
            messages = r.messages;
            binaryFile = r.binaryFile;
            // paste 模式无 docx 元数据
          } else if (job.file) {
            const data = await job.file.arrayBuffer();
            const r = await convertInPandocWorker(job.name, data, opts);
            markdown = r.markdown;
            images = r.images;
            messages = r.messages;
            meta = r.meta;
            binaryFile = r.binaryFile;
            pdfQuality = r.pdfQuality;
          } else {
            throw new Error("GENERIC");
          }

          // front matter：仅 markdown 输出附带；html/rst/latex writer 自带元数据头
          const fullMarkdown =
            opts.outputFormat === "markdown" && opts.frontMatter
              ? renderFrontMatter(meta) + markdown
              : markdown;

          const result: ConvertResult = {
            fileName: job.name,
            markdown: fullMarkdown,
            images,
            messages,
            outputFormat: opts.outputFormat,
            binaryFile,
            pdfQuality,
          };
          updateJob(job.id, {
            status: "done",
            result,
            meta,
            error: undefined,
          });
          setSelectedId((cur) => cur ?? job.id);
          // 转换成功 = 引擎必然已就绪（兜底收起加载横幅）
          engineReadyRef.current = true;
          setEngineReady(true);
          setEngineLoadFailed(false);
          setWasmProgress(null);
        } catch (e) {
          const code =
            e instanceof PandocConvertError
              ? e.message
              : (e as Error)?.message || "PANDOC_FAILED";
          if (code === "CANCELLED") {
            // 用户主动取消：保持排队，worker 将在下次请求时重建并续转
            updateJob(job.id, { status: "queued" });
          } else {
            updateJob(job.id, {
              status: "error",
              error: code,
              result: undefined,
            });
          }
        }
      }
    } finally {
      pumping.current = false;
    }
  }, [updateJob]);

  const startEngine = useCallback(() => {
    if (isPandocEngineReady()) {
      engineReadyRef.current = true;
      setEngineReady(true);
      setEngineLoadFailed(false);
      setWasmProgress(null);
      void pump();
      return;
    }
    setEngineLoadFailed(false);
    void Promise.resolve()
      .then(() => prefetchPandocEngine())
      .then(() => {
        // ready 广播通常先于本 promise 到达；此处兜底确保横幅收起
        engineReadyRef.current = true;
        setEngineReady(true);
        setEngineLoadFailed(false);
        setWasmProgress(null);
        void pump();
      })
      .catch(() => {
        engineReadyRef.current = false;
        setEngineReady(false);
        setWasmProgress(null);
        setEngineLoadFailed(true);
      });
  }, [pump]);

  const addFiles = useCallback(
    (files: File[]) => {
      const created: FileJob[] = files.map((file) => {
        // 按扩展名接受多格式（注册表见 lib/converter/pandocFormats.ts），
        // .pdf 走 pdf-inspector 独立引擎（pandoc 无 PDF reader）；
        // .xlsx/.xls 走 SheetJS 独立引擎（pandoc 无 Excel reader）；
        // 不认识的扩展名（含 .doc）标为 unsupported 给出友好提示
        const supported =
          (pandocFormatForFile(file.name) != null || isPdfFile(file.name) || isXlsxFile(file.name)) &&
          (!taskSlug || !dropAccept || dropAccept.split(",").some(ext=>file.name.toLowerCase().endsWith(ext)));
        return {
          id: jobIdSeq++,
          name: file.name,
          size: file.size,
          kind: "file" as const,
          file,
          status: supported ? ("queued" as const) : ("unsupported" as const),
          error: supported ? undefined : "UNSUPPORTED_FORMAT",
        };
      });
      syncJobs([...jobsRef.current, ...created]);
      if (created.some((j) => j.status === "queued")) void pump();
    },
    [pump, syncJobs, taskSlug, dropAccept]
  );

  /** 从 Word 粘贴的富文本 HTML 直接建任务（pandoc from: html → markdown） */
  const addPaste = useCallback(
    (html: string) => {
      const job: FileJob = {
        id: jobIdSeq++,
        name: `pasted-${pasteSeq++}`,
        size: html.length,
        kind: "paste",
        pasteHtml: html,
        status: "queued",
      };
      syncJobs([...jobsRef.current, job]);
      void pump();
    },
    [pump, syncJobs]
  );

  // 全局粘贴监听：输入框内不劫持，仅当剪贴板带 text/html（Word 复制）时接管
  useEffect(() => {
    if(!allowPaste)return;
    const onPaste = (e: ClipboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || el?.isContentEditable) {
        return;
      }
      const html = e.clipboardData?.getData("text/html");
      if (!html) return;
      e.preventDefault();
      addPaste(html);
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [addPaste,allowPaste]);

  // wasm 加载进度订阅（预取与首次转换共用同一广播）
  useEffect(() => {
    setPandocWasmProgressListener((p) => {
      if (p.phase === "ready") {
        engineReadyRef.current = true;
        setEngineReady(true);
        setEngineLoadFailed(false);
        setWasmProgress(null);
        void pump();
        return;
      }
      engineReadyRef.current = false;
      setEngineReady(false);
      setWasmProgress({
        loaded: p.loaded,
        total: p.total,
        phase: p.phase,
        cached: p.cached,
      });
    });
    return () => setPandocWasmProgressListener(null);
  }, [pump]);



  // Do not download the engine until a supported file or pasted document is queued.
  useEffect(() => {
    if (!jobs.some(j => j.status === "queued") || engineReadyRef.current || engineLoadFailed) return;
    startEngine();
  }, [jobs, startEngine, engineLoadFailed]);

  /** 用户取消：终止 worker，挂起任务自动重新排队（见 pump catch 的 CANCELLED 分支） */
  const handleCancel = useCallback(() => {
    cancelAllPandocConversions();
    engineReadyRef.current = false;
    setEngineReady(false);
    setWasmProgress(null);
    startEngine();
  }, [startEngine]);

  // 选项变化后重转换所有可转换文件（首次挂载跳过），带 300ms 防抖
  // 避免用户快速切换选项时重复排队
  const optionsDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (isFirstOptionsEffect.current) {
      isFirstOptionsEffect.current = false;
      return;
    }
    if (optionsDebounceRef.current) clearTimeout(optionsDebounceRef.current);
    optionsDebounceRef.current = setTimeout(() => {
      syncJobs(
        jobsRef.current.map((j) =>
          j.status === "unsupported"
            ? j
            : {
                ...j,
                status: "queued" as const,
                result: undefined,
                error: undefined,
              }
        )
      );
      void pump();
    }, 300);
    return () => {
      if (optionsDebounceRef.current) clearTimeout(optionsDebounceRef.current);
    };
  }, [options, pump, syncJobs]);

  const retryJob = useCallback(
    (id: number) => {
      updateJob(id, { status: "queued", error: undefined });
      void pump();
    },
    [pump, updateJob]
  );

  /** 源码编辑回写：只更新 result.markdown（预览与下载随之更新） */
  const editMarkdown = useCallback(
    (jobId: number, markdown: string) => {
      const job = jobsRef.current.find((j) => j.id === jobId);
      if (!job?.result) return;
      updateJob(jobId, { result: { ...job.result, markdown } });
    },
    [updateJob]
  );

  const removeJob = useCallback(
    (id: number) => {
      syncJobs(jobsRef.current.filter((j) => j.id !== id));
      setSelectedId((cur) => (cur === id ? null : cur));
    },
    [syncJobs]
  );

  const clearAll = useCallback(() => {
    syncJobs([]);
    setSelectedId(null);
  }, [syncJobs]);

  const selected = useMemo(() => {
    if (selectedId != null) {
      const found = jobs.find((j) => j.id === selectedId);
      if (found) return found;
    }
    return jobs.find((j) => j.status === "done") ?? jobs[0] ?? null;
  }, [jobs, selectedId]);

  // 组件 mount 时 acquire worker 引用，unmount 时 release（不 terminate）
  // 多个组件共享同一 worker，全部 release 后 visibilitychange 才真正 terminate
  useEffect(() => {
    acquirePandocWorker();
    return () => releasePandocWorker();
  }, []);

  const doneResults = useMemo(
    () => jobs.filter((j) => j.status === "done" && j.result).map((j) => j.result!),
    [jobs]
  );

  // 当前任务列表中出现的源格式（决定选项面板按格式显隐）
  const activeFormats = useMemo<PandocFromFormat[]>(() => {
    const set = new Set<PandocFromFormat>();
    for (const j of jobs) {
      if (j.kind !== "file") continue;
      const f = pandocFormatForFile(j.name);
      if (f) set.add(f);
    }
    return [...set];
  }, [jobs]);

  // Excel 任务存在与否（决定面板是否显示"工作表范围"选项；xlsx 走独立引擎，
  // 不在 activeFormats 的 pandoc reader 集合里）
  const hasXlsxJob = useMemo(
    () => jobs.some((j) => j.kind === "file" && isXlsxFile(j.name)),
    [jobs]
  );

  return (
    <div className="flex w-full flex-col gap-5">
      {!engineReady && (jobs.some(job=>job.status==="queued") || engineLoadFailed) && (
        <PandocEngineStatus
          dict={dict}
          progress={wasmProgress}
          failed={engineLoadFailed}
          onRetry={startEngine}
        />
      )}
      <DropZone
        dict={dict}
        onFiles={addFiles}
        accept={dropAccept}
        title={dropTitle}
        hint={dropHint}
      />
      {taskSlug && task ? <WorkflowExample locale={locale} slug={taskSlug} onFile={addFiles} /> : <WordExample locale={locale} onFile={addFiles} />}
      {/* 显式 paste HTML 入口（当前已有全局剪贴板监听，这里加 discoverable UI） */}
      {allowPaste&&<section aria-labelledby="paste-html-title" className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 id="paste-html-title" className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {dict.pandocConverter.pasteHtmlLabel}
        </h3>
        <textarea
          aria-labelledby="paste-html-title"
          className="h-28 w-full resize-y rounded-lg border border-zinc-300 bg-white p-3 font-mono text-xs text-zinc-800 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          placeholder={dict.pandocConverter.pasteHtmlPlaceholder}
          value={pasteHtmlText}
          onChange={(e) => setPasteHtmlText(e.target.value)}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-zinc-500">
            {dict.pandocConverter.pasteHtmlHint}
          </span>
          <button
            type="button"
            className="shrink-0 whitespace-nowrap rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => {
              if (pasteHtmlText.trim()) {
                addPaste(pasteHtmlText);
                setPasteHtmlText("");
              }
            }}
            disabled={!pasteHtmlText.trim()}
          >
            {dict.pandocConverter.pasteHtmlButton}
          </button>
        </div>
        {/* Nudge：Markdown 反向转换走独立管线 */}
        {locale && (
          <p className="mt-3 text-xs text-zinc-500">
            {dict.pandocConverter.pasteHtmlNudge}{" "}
            <Link
              href={`/${locale}/from-markdown/`}
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {dict.pandocConverter.pasteHtmlNudgeLink} ↗
            </Link>
          </p>
        )}
      </section>}
      <PandocOptionsPanel
        dict={dict}
        options={options}
        onChange={setOptions}
        locale={locale}
        formats={activeFormats}
        hasXlsx={hasXlsxJob}
      />
      <FileList
        dict={dict}
        jobs={jobs}
        selectedId={selected?.id ?? null}
        onSelect={setSelectedId}
        onRemove={removeJob}
        onRetry={retryJob}
        onClear={clearAll}
        unsupportedText={dict.pandocConverter.errors.unsupportedFormat}
      />
      {jobs.some((j) => j.status === "converting") && (
        <button
          type="button"
          onClick={handleCancel}
          className="self-start rounded-lg border border-zinc-300 px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
        >
          {dict.pandocConverter.cancelConversion}
        </button>
      )}
      {(jobs.length > 0 || selected) && (
        <ActionBar dict={dict} selected={selected} doneResults={doneResults} />
      )}
      <ResultPanel dict={dict} job={selected} onEditMarkdown={editMarkdown} locale={locale} />
    </div>
  );
}

/**
 * Pandoc 版选项面板：只渲染 pandoc 实际支持的字段
 * （headingStyle / imageMode / gfm / frontMatter / outputFormat）。
 * 按源格式显隐：frontMatter 仅含元数据的格式（docx/odt/epub），
 * imageMode 仅含内嵌媒体的格式（docx/odt/epub/ipynb）；formats 为空显示全部。
 * 内嵌 Pro 高级区（嵌套 details）：CSL 引用 / Lua filter / 自定义模板。
 */
function PandocOptionsPanel({
  dict,
  options,
  onChange,
  formats = [],
  hasXlsx = false,
  locale = "en",
}: {
  dict: Dictionary;
  options: ConvertOptions;
  onChange: (o: ConvertOptions) => void;
  formats?: PandocFromFormat[];
  hasXlsx?: boolean;
  locale?: string;
}) {
  const set = <K extends keyof ConvertOptions>(
    key: K,
    value: ConvertOptions[K]
  ) => onChange({ ...options, [key]: value });

  // Pro：citations 合并/清空（bibliography 是 citeproc 开关，但清空文献库时
  // 不能连 CSL 样式一起丢掉——那会让用户改文献库时样式凭空消失）
  const setCitations = (patch: Partial<CitationsConfig> | null) => {
    const next = { ...options };
    if (!patch) {
      delete next.citations;
      onChange(next);
      return;
    }
    const merged: CitationsConfig = {
      bibliography: patch.bibliography ?? next.citations?.bibliography ?? "",
      csl: patch.csl ?? next.citations?.csl,
    };
    if (merged.bibliography.trim() || merged.csl?.trim()) {
      if (!merged.csl?.trim()) delete merged.csl;
      next.citations = merged;
    } else {
      delete next.citations;
    }
    onChange(next);
  };
  const advanced = dict.options.advanced;
  const bibValue = options.citations?.bibliography ?? "";
  const cslValue = options.citations?.csl ?? "";
  const luaValue = options.luaFilter ?? "";
  const templateValue = options.customTemplate ?? "";
  // CSL 仅在填写文献库后才生效，单独填写不计入 active 徽标
  const activeProCount =
    (bibValue.trim() ? 1 : 0) +
    (bibValue.trim() && cslValue.trim() ? 1 : 0) +
    (luaValue.trim() ? 1 : 0) +
    (templateValue.trim() ? 1 : 0);

  // Pro 字段的实时自检：条目数 / 样式名 / 格式错误（与 worker 侧校验同一套函数）
  const bibInspection = bibValue.trim() ? inspectBibliography(bibValue) : null;
  const cslInspection = cslValue.trim() ? inspectCsl(cslValue) : null;
  const bibBadge = bibInspection
    ? bibInspection.valid
      ? { text: `${bibInspection.count} ${advanced.bibEntries}`, tone: "ok" as const }
      : { text: advanced.bibInvalid, tone: "error" as const }
    : undefined;
  const cslBadge = cslInspection
    ? cslInspection.valid
      ? { text: cslInspection.title ?? advanced.cslValid, tone: "ok" as const }
      : { text: advanced.cslInvalid, tone: "error" as const }
    : undefined;
  const cslNeedsBib = cslValue.trim() !== "" && bibValue.trim() === "";

  const hasAny = (pred: (f: PandocFromFormat) => boolean) =>
    formats.length === 0 || formats.some(pred);
  // 非 markdown 输出（html/rst/latex）下，markdown 专属选项无意义：base64 内联正则
  // 只匹配 ![alt](path) 语法，对 <img>/.. image::/\includegraphics 无效，统一隐藏
  const aWord=wordAdvanced(locale);
  const isMarkdown = options.outputFormat === "markdown";
  const showImageMode = isMarkdown && hasAny((f) => pandocFormatInfo(f).hasEmbeddedMedia);
  const showFrontMatter = isMarkdown && hasAny((f) => pandocFormatInfo(f).hasMetadata);

  return (
    <details className="group/options rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 select-none text-sm font-semibold text-zinc-700 dark:text-zinc-300 [&::-webkit-details-marker]:hidden">
        <span>{dict.options.title}</span>
        <svg
          className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open/options:rotate-180"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </summary>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-600 dark:text-zinc-400">
            {dict.options.outputFormat}
          </span>
          <select
            className="min-w-0 max-w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
            value={options.outputFormat}
            onChange={(e) =>
              set(
                "outputFormat",
                e.target.value as PandocOutputFormat
              )
            }
          >
            <option value="markdown">{dict.options.outputMarkdown}</option>
            <option value="html">{dict.options.outputHtml}</option>
            <option value="rst">{dict.options.outputRst}</option>
            <option value="latex">{dict.options.outputLatex}</option>
            <option value="docx">{dict.options.outputDocx}</option>
            <option value="odt">{dict.options.outputOdt}</option>
          </select>
        </label>

        {isMarkdown && (
          <label className="flex min-w-0 flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.options.headingStyle}
            </span>
            <select
              className="min-w-0 max-w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              value={options.headingStyle}
              onChange={(e) =>
                set(
                  "headingStyle",
                  e.target.value as ConvertOptions["headingStyle"]
                )
              }
            >
              <option value="atx">{dict.options.atx}</option>
              <option value="setext">{dict.options.setext}</option>
            </select>
          </label>
        )}

        {showImageMode && (
          <label className="flex min-w-0 flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.options.imageMode}
            </span>
            <select
              className="min-w-0 max-w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              value={options.imageMode}
              onChange={(e) =>
                set("imageMode", e.target.value as ConvertOptions["imageMode"])
              }
            >
              <option value="zip">{dict.options.imageZip}</option>
              <option value="base64">{dict.options.imageBase64}</option>
            </select>
          </label>
        )}

        {isMarkdown && (
          <label className="flex items-end gap-2 pb-1.5 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-blue-600"
              checked={options.gfm}
              onChange={(e) => set("gfm", e.target.checked)}
            />
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.options.gfm}
            </span>
          </label>
        )}

        {isMarkdown && (
          <label className="flex items-end gap-2 pb-1.5 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-blue-600"
              checked={options.llmOptimize ?? false}
              onChange={(e) => set("llmOptimize", e.target.checked)}
            />
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.options.llmOptimize}
            </span>
          </label>
        )}

        {showFrontMatter && (
          <label className="flex items-end gap-2 pb-1.5 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-blue-600"
              checked={options.frontMatter}
              onChange={(e) => set("frontMatter", e.target.checked)}
            />
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.options.frontMatter}
            </span>
          </label>
        )}

        {formats.includes("docx") && <label className="grid min-w-0 gap-1 text-sm">{aWord.revisionOptions}<select value={options.trackChanges??"accept"} onChange={e=>set("trackChanges",e.target.value as ConvertOptions["trackChanges"])} className="min-w-0 max-w-full rounded border p-2 dark:bg-zinc-800"><option value="accept">{aWord.accept}</option><option value="reject">{aWord.reject}</option><option value="all">{aWord.annotations}</option></select></label>}
        {options.outputFormat==="html"&&<>
          <label className="grid min-w-0 gap-1 text-sm">{aWord.htmlStructure}<select value={options.htmlStructure??"fragment"} onChange={e=>set("htmlStructure",e.target.value as ConvertOptions["htmlStructure"])} className="min-w-0 max-w-full rounded border p-2 dark:bg-zinc-800"><option value="fragment">{aWord.fragment}</option><option value="full">{aWord.full}</option></select></label>
          {options.htmlStructure==="full"&&!options.customTemplate&&<label className="grid min-w-0 gap-1 text-sm">{aWord.htmlAppearance}<select value={options.htmlAppearance??"minimal"} onChange={e=>set("htmlAppearance",e.target.value as ConvertOptions["htmlAppearance"])} className="min-w-0 max-w-full rounded border p-2 dark:bg-zinc-800"><option value="minimal">{aWord.minimal}</option><option value="reading">{aWord.reading}</option></select></label>}
          <label className="grid min-w-0 gap-1 text-sm">{aWord.htmlImages}<select value={options.htmlImages??"separate"} onChange={e=>set("htmlImages",e.target.value as ConvertOptions["htmlImages"])} className="min-w-0 max-w-full rounded border p-2 dark:bg-zinc-800"><option value="separate">{aWord.separate}</option><option value="embed">{aWord.embed}</option></select></label>
        </>}
        {hasXlsx && (
          <label className="flex min-w-0 flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.options.xlsxSheets}
            </span>
            <select
              className="min-w-0 max-w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              value={options.xlsxSheetMode ?? "all"}
              onChange={(e) =>
                set(
                  "xlsxSheetMode",
                  e.target.value as ConvertOptions["xlsxSheetMode"]
                )
              }
            >
              <option value="all">{dict.options.xlsxSheetsAll}</option>
              <option value="first">{dict.options.xlsxSheetsFirst}</option>
            </select>
          </label>
        )}
      </div>

      {/* ===== Pro 高级功能：CSL 引用 / Lua filter / 自定义模板（全浏览器端，零上传） ===== */}
      <details className="group/pro mt-3 rounded-lg border border-zinc-200 dark:border-zinc-700">
        <summary className="flex cursor-pointer list-none select-none items-center gap-2 px-3 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-400 [&::-webkit-details-marker]:hidden">
          {advanced.title}
          {activeProCount > 0 && (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
              {activeProCount} {advanced.active}
            </span>
          )}
          <svg
            className="ml-auto h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open/pro:rotate-180"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z"
              clipRule="evenodd"
            />
          </svg>
        </summary>
        <div className="grid gap-3 border-t border-zinc-200 p-3 dark:border-zinc-700">
          <ProField
            advanced={advanced}
            label={advanced.bibTitle}
            hint={advanced.bibHint}
            placeholder={advanced.bibPlaceholder}
            uploadLabel={advanced.uploadBib}
            accept=".bib,.bibtex,.json,.ris"
            value={bibValue}
            badge={bibBadge}
            onValue={(v) => setCitations({ bibliography: v })}
          />
          <ProField
            advanced={advanced}
            label={advanced.cslTitle}
            hint={advanced.cslHint}
            placeholder={advanced.cslPlaceholder}
            uploadLabel={advanced.uploadCsl}
            accept=".csl,.xml"
            value={cslValue}
            badge={cslBadge}
            note={cslNeedsBib ? advanced.cslNeedsBib : undefined}
            link={{
              href: "https://www.zotero.org/styles",
              label: advanced.browseStyles,
            }}
            onValue={(v) => setCitations({ csl: v })}
          />
          <ProField
            advanced={advanced}
            label={advanced.luaTitle}
            hint={advanced.luaHint}
            placeholder={advanced.luaPlaceholder}
            uploadLabel={advanced.uploadLua}
            accept=".lua,.txt"
            value={luaValue}
            onValue={(v) => set("luaFilter", v)}
          />
          {!isMarkdown && (
            <ProField
              advanced={advanced}
              label={advanced.templateTitle}
              hint={advanced.templateHint}
              placeholder={advanced.templatePlaceholder}
              uploadLabel={advanced.uploadTemplate}
              accept=".txt,.html,.htm,.tex,.latex,.tpl,.xml,.mustache,.jinja,.text"
              value={templateValue}
              onValue={(v) => set("customTemplate", v)}
            />
          )}
        </div>
      </details>
    </details>
  );
}

