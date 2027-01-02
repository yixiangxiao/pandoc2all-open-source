"use client";

/**
 * OCR 转换器：图片 / 扫描版 PDF → Markdown（可选 html/rst/latex）。
 * 全程本地：pdfjs-dist 渲染 PDF 页到 canvas，tesseract.js 识别文字；
 * 非 markdown 输出再把识别出的 Markdown 交给 pandoc worker 二次转换。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamicImport from "next/dynamic";
import DropZone from "./DropZone";
import WorkflowExample from "./WorkflowExample";
import { CODE_LANGUAGES, codeReviewPoints, type CodeLanguage } from "@/lib/converter/ocrCode";
import {
  acquirePandocWorker,
  convertMarkdownSourceInPandocWorker,
  PandocConvertError,
  releasePandocWorker,
  setPandocWasmProgressListener,
  type WasmProgress,
} from "@/lib/worker/pandocWorkerClient";
import {
  OCR_LANGUAGES,
  OcrError,
  runOcr,
  type OcrLanguage,
  type OcrLayout,
  type OcrProgressEvent,
} from "@/lib/converter/ocr";
import { DEFAULT_OPTIONS, OUTPUT_EXTENSIONS, OUTPUT_MIME, type PandocOutputFormat } from "@/lib/types";
import { downloadText } from "@/lib/download";
import type { Dictionary } from "@/i18n/getDictionary";
import HtmlPreview from "./HtmlPreview";
import PandocEngineStatus from "./PandocEngineStatus";

const MarkdownPreview = dynamicImport(() => import("./MarkdownPreview"), {
  ssr: false,
});

/** 接受图片格式；PDF 由同一入口路由到 pdfjs 渲染分支 */
export const OCR_ACCEPT_ATTR =
  ".png,.jpg,.jpeg,.webp,.bmp,.gif,.tif,.tiff,.pdf";

const IMAGE_EXT_RE = /\.(png|jpe?g|webp|bmp|gif|tiff?)$/i;

let seq = 1;

interface OcrJob {
  id: number;
  code: boolean;
  fileName: string;
  size: number;
  status: "queued" | "running" | "converting" | "done" | "error";
  progress?: OcrProgressEvent;
  result?: { text: string; outputFormat: PandocOutputFormat };
  error?: string;
}

function tpl(s: string, vars: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

function OcrMarkdownEditor({ dict, text, code, onEdit }: {
  dict: Dictionary;
  text: string;
  code: boolean;
  onEdit: (text: string) => void;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const points = useMemo(() => code ? codeReviewPoints(text) : [], [code, text]);
  return (
    <div className="mt-3">
      {points.length > 0 && (
        <div className="flex flex-wrap gap-2" data-code-review>
          {points.map(({ line, start, char }) => (
            <button key={start} type="button"
              className="rounded-md border border-amber-400 px-2 py-1.5 text-sm text-amber-900 dark:text-amber-200"
              onClick={() => {
                if (!details.current || !editor.current) return;
                details.current.open = true;
                editor.current.focus();
                editor.current.setSelectionRange(start, start + char.length);
              }}>
              {tpl(dict.ocrTool.reviewChar, { line, char })}
            </button>
          ))}
        </div>
      )}
      <details ref={details} data-ocr-editor>
        <summary className="cursor-pointer py-2 text-sm font-medium text-blue-700 dark:text-blue-300">
          {dict.ocrTool.edit}
        </summary>
        <textarea ref={editor} className="mt-1 block min-h-48 w-full rounded-lg border border-zinc-300 p-3 font-mono text-sm leading-6 dark:border-zinc-700 dark:bg-zinc-950"
          aria-label={dict.ocrTool.edit} spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off"
          value={text} onChange={event => onEdit(event.target.value)} />
        <p className="mt-1 text-xs text-zinc-500">{dict.result.editHint}</p>
      </details>
    </div>
  );
}

export default function OcrConverterTool({
  dict,
  locale,
  presetOutput = "markdown",
}: {
  dict: Dictionary;
  locale: string;
  presetOutput?: PandocOutputFormat;
}) {
  const [jobs, setJobs] = useState<OcrJob[]>([]);
  const [outputFormat, setOutputFormat] = useState<PandocOutputFormat>(presetOutput);
  const [language, setLanguage] = useState<OcrLanguage>("eng");
  const [layout, setLayout] = useState<OcrLayout>("structured");
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>("auto");
  const [preprocess, setPreprocess] = useState(true);
  const [progress, setProgress] = useState<WasmProgress | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    acquirePandocWorker();
    setPandocWasmProgressListener((p) => {
      if (mountedRef.current) setProgress(p);
    });
    // 注意：不在此处 prefetch Pandoc 引擎 —— 仅当输出格式非 markdown 时才需要它，
    // 否则会白白下载 58 MB wasm。引擎在首次 mdSource 请求时按需加载。
    return () => {
      mountedRef.current = false;
      setPandocWasmProgressListener(null);
      releasePandocWorker();
    };
  }, []);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files).filter(
        (f) => IMAGE_EXT_RE.test(f.name) || /\.pdf$/i.test(f.name)
      );
      if (list.length === 0) return;

      const newJobs: OcrJob[] = list.map((f) => ({
        id: seq++,
        code: layout === "code",
        fileName: f.name,
        size: f.size,
        status: "queued",
      }));
      setJobs((prev) => [...prev, ...newJobs]);

      for (let i = 0; i < newJobs.length; i++) {
        const job = newJobs[i];
        const file = list[i];
        const update = (patch: Partial<OcrJob>) => {
          if (!mountedRef.current) return;
          setJobs((prev) =>
            prev.map((j) => (j.id === job.id ? { ...j, ...patch } : j))
          );
        };

        try {
          update({ status: "running" });
          const isPdf = /\.pdf$/i.test(file.name);
          const md = await runOcr({
            pdfData: isPdf ? await file.arrayBuffer() : undefined,
            images: isPdf ? undefined : [file],
            language,
            layout,
            codeLanguage,
            preprocess,
            onProgress: (e) => update({ progress: e }),
          });
          if (!mountedRef.current) return;

          let finalText = md;
          if (outputFormat !== "markdown") {
            update({ status: "converting" });
            const r = await convertMarkdownSourceInPandocWorker(file.name, md, {
              ...DEFAULT_OPTIONS,
              outputFormat,
            });
            finalText = r.markdown || "";
          }
          if (!mountedRef.current) return;
          update({
            status: "done",
            progress: undefined,
            result: { text: finalText, outputFormat },
          });
        } catch (e) {
          const err = e instanceof OcrError
            ? e.message
            : e instanceof PandocConvertError
              ? e.message
              : "OCR_FAILED";
          update({ status: "error", progress: undefined, error: err });
        }
      }
    },
    [outputFormat, language, layout, codeLanguage, preprocess]
  );

  const onDownload = (job: OcrJob) => {
    if (!job.result) return;
    const base = job.fileName.replace(/\.[a-z0-9]+$/i, "") || "document";
    downloadText(
      job.result.text,
      base + OUTPUT_EXTENSIONS[job.result.outputFormat],
      OUTPUT_MIME[job.result.outputFormat]
    );
  };

  const removeJob = (id: number) =>
    setJobs((prev) => prev.filter((j) => j.id !== id));

  const busy = progress?.phase === "download" || progress?.phase === "compile";

  const progressText = (job: OcrJob): string => {
    const p = job.progress;
    if (job.status === "converting") return dict.ocrTool.converting;
    if (!p) return dict.ocrTool.queued;
    if (p.phase === "engine") {
      return `${dict.ocrTool.loadingOcrEngine} ${Math.round(p.progress * 100)}%`;
    }
    if (p.phase === "render") {
      return tpl(dict.ocrTool.renderingPage, { n: p.page, total: p.totalPages });
    }
    return tpl(dict.ocrTool.recognizingPage, {
      n: p.page,
      total: p.totalPages,
    }) + ` ${Math.round(p.progress * 100)}%`;
  };

  return (
    <div className="flex w-full flex-col gap-4">
      {/* 选项 */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <legend className="px-1 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {dict.options.outputFormat}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="flex min-w-0 flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.options.outputFormat}
            </span>
            <select
              className="min-w-0 max-w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as PandocOutputFormat)}
            >
              <option value="markdown">Markdown (.md)</option>
              <option value="html">HTML (.html)</option>
              <option value="rst">reStructuredText (.rst)</option>
              <option value="latex">LaTeX (.tex)</option>
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.ocrTool.languageLabel}
            </span>
            <select
              className="min-w-0 max-w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              value={language}
              onChange={(e) => setLanguage(e.target.value as OcrLanguage)}
            >
              {OCR_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.ocrTool.structureLabel}
            </span>
            <select
              className="min-w-0 max-w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              value={layout}
              onChange={(e) => setLayout(e.target.value as OcrLayout)}
            >
              <option value="structured">{dict.ocrTool.structureOn}</option>
              <option value="code">{dict.ocrTool.codeMode}</option>
              <option value="plain">{dict.ocrTool.structureOff}</option>
            </select>
          </label>
          <label className="flex min-w-0 flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.ocrTool.preprocessLabel}
            </span>
            <button
              type="button"
              role="switch"
              aria-label={dict.ocrTool.preprocessLabel}
              aria-checked={preprocess}
              onClick={() => setPreprocess((v) => !v)}
              className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                preprocess
                  ? "bg-emerald-500"
                  : "bg-zinc-300 dark:bg-zinc-600"
              }`}
            >
              <span
                className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  preprocess ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </label>
        </div>
        {layout === "code" ? (
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-700">
            <label className="grid gap-1 text-sm font-medium">
              {dict.ocrTool.codeLanguage}
              <select className="rounded-lg border border-zinc-300 bg-white px-2 py-2 dark:border-zinc-700 dark:bg-zinc-800"
                value={codeLanguage} onChange={e => setCodeLanguage(e.target.value as CodeLanguage)}>
                <option value="auto">{dict.ocrTool.auto}</option>
                {CODE_LANGUAGES.map(lang => <option value={lang} key={lang}>{lang}</option>)}
              </select>
            </label>
            <p className="min-w-0 flex-1 basis-64 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{dict.ocrTool.codeHint}</p>
          </div>
        ) : <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">{dict.ocrTool.structureHint}</p>}
      </fieldset>

      <DropZone
        dict={dict}
        accept={OCR_ACCEPT_ATTR}
        title={dict.ocrTool.dropTitle}
        hint={dict.ocrTool.dropHint}
        onFiles={handleFiles}
        disabled={busy}
      />

      <p className="text-xs text-zinc-500 dark:text-zinc-400">{dict.ocrTool.note}</p>
      <WorkflowExample locale={locale} slug={layout === "code" ? "code-screenshot" : "image-to-markdown"}
        onFile={handleFiles} disabled={busy} />

      {/* Wasm 加载进度横幅（仅在输出非 markdown 且引擎尚未就绪时出现） */}
      {progress && progress.phase !== "ready" && (
        <PandocEngineStatus dict={dict} progress={progress} />
      )}

      {/* Job 列表 */}
      {jobs.length > 0 && (
        <div className="flex flex-col gap-2">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-medium">
                  {job.fileName} →{" "}
                  <span className="text-zinc-500">
                    {OUTPUT_EXTENSIONS[job.result?.outputFormat ?? outputFormat]}
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  {(job.status === "queued" || job.status === "running") && (
                    <span className="text-xs text-blue-600 dark:text-blue-400">
                      {progressText(job)}
                    </span>
                  )}
                  {job.status === "converting" && (
                    <span className="text-xs text-blue-600 dark:text-blue-400">
                      {dict.ocrTool.converting}
                    </span>
                  )}
                  {job.status === "done" && (
                    <button
                      type="button"
                      className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                      onClick={() => onDownload(job)}
                    >
                      {dict.ocrTool.downloadButton}
                    </button>
                  )}
                  {job.status === "error" && (
                    <span className="text-xs text-red-600 dark:text-red-400">
                      {job.error && job.error in dict.errors
                        ? dict.errors[job.error as keyof typeof dict.errors]
                        : job.error}
                    </span>
                  )}
                  <button
                    type="button"
                    className="rounded-md px-2 py-1 text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
                    onClick={() => removeJob(job.id)}
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* 识别中：进度条 */}
              {job.status !== "done" && job.status !== "error" && job.progress && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div
                    className="h-full bg-blue-600 transition-all duration-300"
                    style={{
                      width: `${Math.max(
                        4,
                        Math.round(
                          (job.progress.phase === "engine"
                            ? job.progress.progress
                            : (job.progress.page - 1 + job.progress.progress) /
                              Math.max(1, job.progress.totalPages)) * 100
                        )
                      )}%`,
                    }}
                  />
                </div>
              )}

              {job.status === "done" && job.result?.outputFormat === "markdown" && (
                <OcrMarkdownEditor dict={dict} code={job.code} text={job.result.text}
                  onEdit={text => setJobs(list => list.map(item => item.id === job.id && item.result
                    ? { ...item, result: { ...item.result, text } } : item))} />
              )}
              {job.status === "done" && job.result?.text && (
                <details className="mt-2" open>
                  <summary className="cursor-pointer text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
                    {dict.ocrTool.preview}
                  </summary>
                  {job.result.outputFormat === "markdown" ? (
                    <MarkdownPreview markdown={job.result.text} images={[]} labels={dict.result} />
                  ) : job.result.outputFormat === "html" ? (
                    <HtmlPreview
                      html={job.result.text}
                      title={dict.ocrTool.preview}
                      className="mt-2 h-48 w-full rounded-md border border-zinc-200 bg-white dark:border-zinc-700"
                    />
                  ) : (
                    <pre className="mt-2 max-h-48 overflow-auto rounded-md bg-zinc-50 p-2 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {job.result.text}
                    </pre>
                  )}
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
