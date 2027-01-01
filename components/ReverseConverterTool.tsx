"use client";

/**
 * 反向转换器：Markdown → docx / odt / html / rst / latex / PDF。
 * 与 PandocConverterTool 复用同一 worker 实例，但 UI 极简：
 * - 只接受 .md/.markdown 文件
 * - 只有一个"输出格式"下拉
 * - docx/odt 二进制输出只给下载按钮（无文本预览）
 * - html/rst/latex 文本输出给简化预览 + 下载
 * - PDF 走"路线 A"：先转 HTML 片段，再由浏览器打印对话框另存为 PDF
 *   （pandoc-wasm 无 LaTeX 引擎，不能直出 PDF）
 */
import { useCallback, useEffect, useRef, useState } from "react";
import DropZone from "./DropZone";
import { printTask, qualityCopy } from "@/lib/qualityWorkflows";
import {
  acquirePandocWorker,
  convertReverseInPandocWorker,
  PandocConvertError,
  isPandocEngineReady,
  prefetchPandocEngine,
  releasePandocWorker,
  setPandocWasmProgressListener,
  type WasmProgress,
} from "@/lib/worker/pandocWorkerClient";
import {
  REVERSE_OUTPUT_EXT,
  inspectBibliography,
  inspectCsl,
  type PandocReverseFormat,
} from "@/lib/converter/pandocConvert";
import { buildPrintableDocument, printHtmlDocument } from "@/lib/converter/pdfPrint";
import { downloadBlob, downloadText } from "@/lib/download";
import { createReverseBatchZip } from "@/lib/converter/zipBuilder";
import type { CitationsConfig, ImageAsset, WordSourceOptions } from "@/lib/types";
import { wordToolCopy, wordMessage } from "@/i18n/wordTools";
import PrivateWordPreview from "./PrivateWordPreview";
import { inlineLocalImages } from "@/lib/converter/renderEnhance";
import { storeConvertedWord } from "@/lib/docxHandoff";
import type { Dictionary } from "@/i18n/getDictionary";
import ProField from "./ProField";
import PandocEngineStatus from "./PandocEngineStatus";

/** UI 层输出格式：pandoc writer 之外额外支持 PDF（HTML + 打印对话框） */
export type ReverseUiFormat = PandocReverseFormat | "pdf";

const REVERSE_UI_EXT: Record<ReverseUiFormat, string> = {
  ...REVERSE_OUTPUT_EXT,
  pdf: ".pdf",
};

let seq = 1;

interface ReverseJobResult {
  text: string;
  /** PDF 任务：结果文本是 HTML 片段，下载按钮改为"另存为 PDF" */
  printable?: boolean;
  binaryFile?: { data: ArrayBuffer; fileName: string };
  messages: string[];
  images: ImageAsset[];
  previewHtml?: string;
}

interface ReverseJob {
  id: number;
  fileName: string;
  mdText: string;
  toFormat: ReverseUiFormat;
  status: "pending" | "converting" | "done" | "error";
  result?: ReverseJobResult;
  error?: string;
}

/** 按 UI 格式执行一次转换；PDF 先转 HTML 片段（打印对话框再另存） */
async function convertReverse(
  fileName: string,
  text: string,
  toFormat: ReverseUiFormat,
  citations?: CitationsConfig,
  wordSource?: WordSourceOptions
): Promise<ReverseJobResult> {
  if (toFormat === "pdf") {
    const r = await convertReverseInPandocWorker(fileName, text, "html", citations, wordSource);
    return { text: r.markdown || "", printable: true, messages: r.messages, images:r.images };
  }
  const r = await convertReverseInPandocWorker(
    fileName,
    text,
    toFormat,
    citations,
    wordSource
  );
  return { text: r.markdown || "", binaryFile: r.binaryFile, messages: r.messages, images: r.images, previewHtml: r.previewHtml };
}

export default function ReverseConverterTool({
  dict,
  locale = "en",
  presetFormat = "docx",
  sourceFormat = "markdown",
  wordOnly = false,
  taskSlug,
}: {
  dict: Dictionary;
  locale?: string;
  presetFormat?: ReverseUiFormat;
  sourceFormat?: "markdown" | "latex";
  wordOnly?: boolean;
  taskSlug?: string;
}) {
  const task=taskSlug?printTask(taskSlug,locale):null;
  const taskUi=qualityCopy(locale).ui;
  const ui = wordToolCopy(locale);
  const isLatex = sourceFormat === "latex";
  const [jobs, setJobs] = useState<ReverseJob[]>([]);
  const [toFormat, setToFormat] = useState<ReverseUiFormat>(presetFormat);
  const [progress, setProgress] = useState<WasmProgress | null>(null);
  const [engineReady, setEngineReady] = useState(isPandocEngineReady);
  const [engineLoadFailed, setEngineLoadFailed] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [pasteConverting, setPasteConverting] = useState(false);
  const [citations, setCitations] = useState<CitationsConfig | undefined>(
    undefined
  );
  const mountedRef = useRef(true);
  const [referenceStyle, setReferenceStyle] = useState<NonNullable<WordSourceOptions["referenceStyle"]>>("default");
  const [reference, setReference] = useState<{name: string; data: ArrayBuffer} | null>(null);
  const [assets, setAssets] = useState<NonNullable<WordSourceOptions["assets"]>>([]);
  const [resourceError, setResourceError] = useState("");
  const [sourcePreview, setSourcePreview] = useState<{ source: string; html: string; images: ImageAsset[] } | null>(null);
  const [readingResources, setReadingResources] = useState(false);
  const wordOptions = useCallback((): WordSourceOptions => ({
    sourceFormat, referenceStyle, referenceDoc: reference?.data, assets, preview: true,
  }), [sourceFormat, referenceStyle, reference, assets]);
  const onReference = async (file: File) => {
    setReadingResources(true); setResourceError("");
    try {
      const data = await file.arrayBuffer();
      const { validateReferenceDoc } = await import("@/lib/converter/wordSource");
      await validateReferenceDoc(data);
      setReference({name:file.name,data});
    } catch { setResourceError(ui.invalidReference); }
    finally { setReadingResources(false); }
  };
  const onAssets = async (files: File[]) => {
    setReadingResources(true); setResourceError("");
    try {
      const { readWordAssets, checkedAssets } = await import("@/lib/converter/wordSource");
      const next = await readWordAssets(files);
      if (!next.length) throw new Error("WORD_INVALID_ASSET");
      setAssets(checkedAssets([...assets,...next]));
    } catch (e) { setResourceError(wordMessage(e instanceof Error ? e.message : "WORD_INVALID_ASSET", ui)); }
    finally { setReadingResources(false); }
  };
  useEffect(() => {
    if (!engineReady || !pasteText.trim() || pasteText.length > 60000 || pasteConverting || readingResources) return;
    let active=true;
    const timer=setTimeout(() => {
      void convertReverseInPandocWorker("preview."+(isLatex?"tex":"md"),pasteText,"html",citations,{sourceFormat,assets})
        .then(r=>{ if(active) setSourcePreview({source:pasteText,html:r.markdown,images:r.images}); })
        .catch(()=>{ if(active) setSourcePreview(null); });
    }, 550);
    return()=>{active=false;clearTimeout(timer);};
  }, [pasteText,engineReady,pasteConverting,readingResources,sourceFormat,isLatex,assets,citations]);
  const openInEditor = async (job: ReverseJob) => {
    if (!job.result?.binaryFile) return;
    const tab = window.open("about:blank", "_blank");
    if (tab) tab.opener = null;
    try {
      const binary=job.result.binaryFile;
      const token=await storeConvertedWord(binary.fileName,binary.data);
      const path="/"+locale+"/docx-editor/?converted="+encodeURIComponent(token);
      if(tab) tab.location.replace(path); else window.location.assign(path);
    } catch { tab?.close(); setResourceError(ui.editFailed); }
  };

  // 引用字段（可选）：md 中 [@key] 在 pandoc 内由 citeproc 解析
  const advanced = dict.options.advanced;
  const bibValue = citations?.bibliography ?? "";
  const cslValue = citations?.csl ?? "";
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
  const updateCitations = (patch: Partial<CitationsConfig>) => {
    const merged: CitationsConfig = {
      bibliography: patch.bibliography ?? bibValue,
      csl: patch.csl ?? citations?.csl,
    };
    if (merged.bibliography.trim() || merged.csl?.trim()) {
      if (!merged.csl?.trim()) delete merged.csl;
      setCitations(merged);
    } else {
      setCitations(undefined);
    }
  };

  const startEngine = useCallback(() => {
    if (!mountedRef.current) return;
    if (isPandocEngineReady()) {
      setEngineReady(true);
      setEngineLoadFailed(false);
      setProgress(null);
      return;
    }
    setEngineLoadFailed(false);
    void Promise.resolve()
      .then(() => prefetchPandocEngine())
      .then(() => {
        if (!mountedRef.current) return;
        setEngineReady(true);
        setEngineLoadFailed(false);
        setProgress(null);
      })
      .catch(() => {
        if (!mountedRef.current) return;
        setEngineReady(false);
        setEngineLoadFailed(true);
        setProgress(null);
      });
  }, []);

  // 组件 mount 时 acquire worker 引用，unmount 时 release（不 terminate）
  // 多个组件共享同一 worker，全部 release 后 visibilitychange 才真正 terminate
  useEffect(() => {
    mountedRef.current = true;
    acquirePandocWorker();
    setPandocWasmProgressListener((p) => {
      if (!mountedRef.current) return;
      setProgress(p);
      const ready = p.phase === "ready";
      setEngineReady(ready);
      if (ready) setEngineLoadFailed(false);
    });
    return () => {
      mountedRef.current = false;
      setPandocWasmProgressListener(null);
      releasePandocWorker();
    };
  }, []);

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files);
      const mdFiles = list.filter((f) =>
        (isLatex ? /\.(tex|latex)$/i : /\.(md|markdown|txt)$/i).test(f.name)
      );
      if (mdFiles.length === 0) return;
      startEngine();

      const newJobs: ReverseJob[] = mdFiles.map((f) => ({
        id: seq++,
        fileName: f.name,
        mdText: "",
        toFormat,
        status: "pending",
      }));
      setJobs((prev) => [...prev, ...newJobs]);

      // 依次读取 md 文件并排队转换
      for (let i = 0; i < newJobs.length; i++) {
        const job = newJobs[i];
        try {
          const text = await mdFiles[i].text();
          if (!mountedRef.current) return;
          job.mdText = text;
          setJobs((prev) =>
            prev.map((j) =>
              j.id === job.id ? { ...j, status: "converting" } : j
            )
          );
          const result = await convertReverse(
            job.fileName,
            text,
            toFormat,
            citations,
            wordOptions()
          );
          if (!mountedRef.current) return;
          setJobs((prev) =>
            prev.map((j) =>
              j.id === job.id ? { ...j, status: "done", result } : j
            )
          );
        } catch (e) {
          if (!mountedRef.current) return;
          const err =
            e instanceof PandocConvertError ? e.message : "REVERSE_FAILED";
          setJobs((prev) =>
            prev.map((j) =>
              j.id === job.id ? { ...j, status: "error", error: err } : j
            )
          );
        }
      }
    },
    [toFormat, citations, isLatex, wordOptions, startEngine]
  );

  const onDownload = async (job: ReverseJob) => {
    if (!job.result) return;
    if (job.result.printable) {
      const base = job.fileName.replace(/\.(md|markdown|txt|tex|latex)$/i, "") || "document";
      void printHtmlDocument(
        buildPrintableDocument(inlineLocalImages(job.result.text, job.result.images), base)
      );
    } else if (job.result.binaryFile) {
      downloadBlob(
        new Blob([job.result.binaryFile.data]),
        job.result.binaryFile.fileName
      );
    } else if (job.result.text && job.result.images.length) {
      const { createSingleZip } = await import("@/lib/converter/zipBuilder");
      const blob=await createSingleZip({fileName:job.fileName,markdown:job.result.text,images:job.result.images,messages:job.result.messages,outputFormat:job.toFormat as PandocReverseFormat});
      downloadBlob(blob,job.fileName.replace(/\.[^.]+$/,"")+".zip");
    } else if (job.result.text) {
      downloadText(
        job.result.text,
        job.fileName.replace(/\.(md|markdown|txt|tex|latex)$/i, "") + REVERSE_UI_EXT[job.toFormat]
      );
    }
  };

  /** 批量打包所有已完成的反向转换产物为 ZIP（PDF 任务需逐次打印，排除在外） */
  const onDownloadAllZip = async () => {
    const done = jobs.filter(
      (j) => j.status === "done" && j.result && j.toFormat !== "pdf"
    );
    if (done.length === 0) return;
    const entries = done.map((j) => ({
      sourceName: j.fileName,
      toFormat: j.toFormat as PandocReverseFormat,
      text: j.result!.binaryFile ? undefined : j.result!.text,
      binaryFile: j.result!.binaryFile,
      images: j.result!.binaryFile ? undefined : j.result!.images,
    }));
    const blob = await createReverseBatchZip(entries);
    downloadBlob(blob, "converted.zip");
  };

  const removeJob = (id: number) =>
    setJobs((prev) => prev.filter((j) => j.id !== id));

  const handlePasteConvert = async () => {
    const text = pasteText.trim();
    if (!text || pasteConverting) return;
    startEngine();
    const fileName = "pasted-"+Date.now()+"."+(isLatex?"tex":"md");
    const id = seq++;
    const newJob: ReverseJob = {
      id,
      fileName,
      mdText: text,
      toFormat,
      status: "converting",
    };
    setJobs((prev) => [...prev, newJob]);
    setPasteConverting(true);
    try {
      const result = await convertReverse(fileName, text, toFormat, citations, wordOptions());
      if (!mountedRef.current) return;
      setJobs((prev) =>
        prev.map((j) =>
          j.id === id ? { ...j, status: "done", result } : j
        )
      );
    } catch (e) {
      if (!mountedRef.current) return;
      const err =
        e instanceof PandocConvertError ? e.message : "REVERSE_FAILED";
      setJobs((prev) =>
        prev.map((j) =>
          j.id === id ? { ...j, status: "error", error: err } : j
        )
      );
    } finally {
      setPasteConverting(false);
    }
  };

  const zipCount = jobs.filter(
    (j) => j.status === "done" && j.toFormat !== "pdf"
  ).length;

  return (
    <div className="flex w-full flex-col gap-4">
      {/* 输出格式选择 */}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <legend className="px-1 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {dict.options.outputFormat}
        </legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-600 dark:text-zinc-400">
              {dict.pandocConverter.reverseOutputLabel}
            </span>
            <select
              className="rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 dark:border-zinc-700 dark:bg-zinc-800"
              value={toFormat}
              disabled={wordOnly}
              onChange={(e) => setToFormat(e.target.value as ReverseUiFormat)}
            >
              <option value="docx">Microsoft Word (.docx)</option>
              <option value="odt">OpenDocument Text (.odt)</option>
              <option value="html">HTML (.html)</option>
              <option value="rst">reStructuredText (.rst)</option>
              <option value="latex">LaTeX (.tex)</option>
              <option value="pdf">PDF (.pdf)</option>
            </select>
            {toFormat === "pdf" && (
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                {dict.pandocConverter.reversePrintHint}
              </span>
            )}
          </label>
        </div>
      </fieldset>
      {toFormat === "docx" && (
        <fieldset className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <legend className="px-1 text-sm font-semibold">{ui.style}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="min-w-0 flex flex-col gap-1 text-sm">
              <span>{ui.styleHint}</span>
              <select aria-label={ui.style} value={referenceStyle} disabled={Boolean(reference)} onChange={e=>setReferenceStyle(e.target.value as typeof referenceStyle)}
                className="w-full min-w-0 rounded-lg border border-zinc-300 bg-transparent px-2.5 py-2 dark:border-zinc-700">
                <option value="default">{ui.defaultStyle}</option><option value="report">{ui.reportStyle}</option><option value="academic">{ui.academicStyle}</option>
              </select>
            </label>
            <div className="min-w-0 flex flex-col gap-1 text-sm">
              <label className="font-medium" htmlFor="word-reference">{ui.reference}</label>
              <input id="word-reference" type="file" accept=".docx" disabled={readingResources}
               className="w-full max-w-full min-w-0 text-xs file:mr-2 file:rounded file:border-0 file:px-2 file:py-2"
               onChange={e=>{ const file=e.target.files?.[0]; e.target.value=""; if(file) void onReference(file); }}/>
              {reference && <div className="flex flex-wrap gap-2 text-xs"><span className="break-all">{reference.name}</span>
                <button onClick={()=>setReference(null)} className="underline" type="button">{ui.remove}</button></div>}
            </div>
          </div>
          <p className="mt-2 text-xs text-zinc-500">{ui.referenceHint}</p>
        </fieldset>
      )}
      <fieldset className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <legend className="px-1 text-sm font-semibold">{ui.assets}</legend>
        <p className="mb-2 text-xs text-zinc-500">{ui.assetsHint}</p>
        <input type="file" aria-label={ui.assets} multiple accept=".png,.jpg,.jpeg,.gif,.webp,.svg,.bmp,.tif,.tiff,.tex,.latex,.bib,.zip" disabled={readingResources}
          className="w-full max-w-full min-w-0 text-xs file:mr-2 file:rounded file:border-0 file:px-2 file:py-2"
          onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";if(files.length)void onAssets(files);}} />
        {assets.length>0 && <div className="mt-2 text-xs"><p>{ui.assetCount.replace("{n}",String(assets.length))}</p>
          <ul className="mt-1 grid gap-1 sm:grid-cols-2">{assets.map(a=><li key={a.path} className="flex min-w-0 items-center gap-2 rounded bg-zinc-100 p-1 dark:bg-zinc-800"><span className="min-w-0 grow break-all">{a.path}</span><button type="button" onClick={()=>setAssets(prev=>prev.filter(p=>p.path!==a.path))} className="shrink-0 underline">{ui.remove}</button></li>)}</ul></div>}
      </fieldset>
      {resourceError && <p role="alert" className="break-words rounded-lg bg-red-50 p-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{resourceError}</p>}


      {/* 引用处理（可选）：Markdown 里的 [@key] 由 citeproc 解析为参考文献 */}
      <details className="group/cite rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <summary className="flex cursor-pointer list-none items-center gap-2 select-none text-sm font-semibold text-zinc-700 dark:text-zinc-300 [&::-webkit-details-marker]:hidden">
          <span>{dict.pandocConverter.reverseCitationsTitle}</span>
          {(bibValue.trim() || cslValue.trim()) && (
            <span className="rounded-full bg-violet-100 px-2 py-0.5 text-xs font-medium text-violet-700 dark:bg-violet-900/50 dark:text-violet-300">
              {advanced.active}
            </span>
          )}
          <svg
            className="ml-auto h-4 w-4 shrink-0 text-zinc-400 transition-transform group-open/cite:rotate-180"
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
        <div className="mt-3 grid gap-3">
          <ProField
            advanced={advanced}
            label={advanced.bibTitle}
            hint={advanced.bibHint}
            placeholder={advanced.bibPlaceholder}
            uploadLabel={advanced.uploadBib}
            accept=".bib,.bibtex,.json,.ris"
            value={bibValue}
            badge={bibBadge}
            onValue={(v) => updateCitations({ bibliography: v })}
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
            onValue={(v) => updateCitations({ csl: v })}
          />
        </div>
      </details>

      {/* DropZone */}
      {(progress || engineLoadFailed) && (
        <PandocEngineStatus
          dict={dict}
          progress={progress}
          failed={engineLoadFailed}
          onRetry={startEngine}
        />
      )}
      <DropZone
        dict={dict}
        accept={isLatex?".tex,.latex":".md,.markdown,.txt"}
        title={isLatex ? ui.latexDrop : dict.pandocConverter.reverseDropzoneTitle}
        hint={isLatex ? ui.latexHint : dict.pandocConverter.reverseDropzoneHint}
        onFiles={handleFiles}
        disabled={readingResources}
      />

      {/* Paste 模式 */}
      <section id="paste-markdown" aria-labelledby="paste-title" className="scroll-mt-20 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 id="paste-title" className="mb-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {isLatex ? ui.latexPaste : dict.pandocConverter.reversePasteLabel}
        </h3>
        {task&&<section data-task-example={taskSlug} className="mb-3 rounded-lg border border-blue-200 p-3 text-sm dark:border-blue-900"><h4 className="font-semibold">{taskUi[0]}</h4><p className="mt-1 leading-relaxed">{task.note}</p><p className="mt-1 text-xs text-zinc-500">{taskUi[8]}</p><div className="mt-2 flex flex-wrap gap-3"><button type="button" className="rounded border border-blue-600 px-3 py-1 text-blue-700 dark:text-blue-300 disabled:opacity-50" disabled={pasteConverting||!!pasteText.trim()} title={taskUi[7]} onClick={()=>setPasteText(task.text)}>{taskUi[6]}</button><a href={"/examples/"+task.file} download className="text-blue-700 underline dark:text-blue-300">{taskUi[2]}</a></div></section>}
        <textarea
          aria-labelledby="paste-title"
          className="h-40 w-full resize-y rounded-lg border border-zinc-300 bg-white p-3 font-mono text-sm text-zinc-800 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
          placeholder={isLatex ? ui.latexPlaceholder : dict.pandocConverter.reversePastePlaceholder}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          disabled={pasteConverting}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs text-zinc-500">
            {pasteText.trim()
              ? `${pasteText.length} ${dict.options.advanced.characters}`
              : dict.pandocConverter.reversePasteEmpty}
          </span>
          <button
            type="button"
            className="shrink-0 whitespace-nowrap rounded-md bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            onClick={handlePasteConvert}
            disabled={!pasteText.trim() || pasteConverting || readingResources}
          >
            {pasteConverting ? dict.pandocConverter.reverseConverting : dict.pandocConverter.reversePasteButton}
          </button>
        </div>
        {pasteText.length>60000 && <p className="mt-2 text-xs text-zinc-500">{ui.previewLarge}</p>}
        {sourcePreview?.source===pasteText && pasteText.trim() && <div className="mt-3">
          <h4 className="mb-1 text-sm font-medium">{ui.sourcePreview}</h4>
          <PrivateWordPreview html={sourcePreview.html} images={sourcePreview.images} title={ui.sourcePreview}/>
          <p className="mt-1 text-xs text-zinc-500">{ui.previewNote}</p>
        </div>}
      </section>

      {/* Job 列表 */}
      {jobs.length > 0 && (
        <div className="flex flex-col gap-3">
          {/* 批量下载 ZIP 按钮（≥2 个可打包任务完成时启用；PDF 任务需逐次打印） */}
          {zipCount >= 2 && (
            <button
              type="button"
              className="self-start rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              onClick={onDownloadAllZip}
            >
              {dict.result.downloadAllZip}
            </button>
          )}
          <div className="flex flex-col gap-2">
          {jobs.map((job) => {
            const isBinary = job.toFormat === "docx" || job.toFormat === "odt";
            return (
            <div
              key={job.id}
              className="rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 break-all text-sm font-medium">
                  {job.fileName} → <span className="text-zinc-500">{REVERSE_UI_EXT[job.toFormat]}</span>
                </span>
                <div className="flex items-center gap-2">
                  {job.status === "pending" && (
                    <span className="text-xs text-zinc-500">{dict.pandocConverter.reverseQueued}</span>
                  )}
                  {job.status === "converting" && (
                    <span className="text-xs text-blue-600 dark:text-blue-400">{dict.pandocConverter.reverseConverting}</span>
                  )}
                  {job.status === "done" && (
                    <button
                      type="button"
                      className="rounded-md bg-blue-600 px-3 py-1 text-xs font-medium text-white hover:bg-blue-700"
                      onClick={() => onDownload(job)}
                    >
                      {job.result?.printable
                        ? dict.pandocConverter.reversePrintButton
                        : dict.pandocConverter.reverseDownloadButton}
                    </button>
                  )}
                  {job.status === "done" && job.toFormat === "docx" && job.result?.binaryFile && <button type="button" onClick={()=>void openInEditor(job)} className="max-w-full rounded-md border border-zinc-300 px-3 py-1 text-xs font-medium dark:border-zinc-700">{ui.editDoc}</button>}
                  {job.status === "error" && (
                    <span className="text-xs text-red-600 dark:text-red-400">
                      {job.error && job.error in dict.errors
                        ? dict.errors[job.error as keyof typeof dict.errors]
                        : wordMessage(job.error || "",ui)}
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
              {/* 文本预览（仅文本输出） / 二进制占位 */}
              {job.status === "done" && isBinary && (
                <div className="mt-2 flex items-center gap-2 rounded-md bg-zinc-50 px-3 py-2 text-xs text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                  <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                  </svg>
                  <span>{dict.pandocConverter.reverseBinaryReady}</span>
                </div>
              )}
              {job.status==="done" && job.result?.previewHtml && <details className="mt-2" open>
                <summary className="cursor-pointer text-sm font-medium">{ui.preview}</summary>
                <PrivateWordPreview html={job.result.previewHtml} images={job.result.images} title={ui.preview}/>
                <p className="mt-1 text-xs text-zinc-500">{ui.previewNote}</p>
              </details>}
              {job.status==="done" && Boolean(job.result?.messages.length) && <details className="mt-2 text-xs text-amber-700 dark:text-amber-300" open>
                <summary className="cursor-pointer font-medium">{ui.warnings}</summary>
                <ul className="list-disc space-y-1 pl-4">{job.result?.messages.map((msg,i)=><li key={i} className="break-words">{wordMessage(msg,ui)}</li>)}</ul>
              </details>}
              {job.status === "done" && !isBinary && job.result?.text && (
                <details className="mt-2">
                  <summary className="cursor-pointer text-xs text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300">
                    {dict.pandocConverter.reversePreview}
                  </summary>
                  {job.toFormat === "html" || job.toFormat === "pdf" ? (
                    <PrivateWordPreview html={job.result.text} images={job.result.images} title={dict.pandocConverter.reversePreview} />
                  ) : (
                    <pre className="mt-2 max-h-48 overflow-auto rounded-md bg-zinc-50 p-2 text-xs text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {job.result.text}
                    </pre>
                  )}
                </details>
              )}
            </div>
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
}
