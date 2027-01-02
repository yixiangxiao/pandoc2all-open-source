"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import {
  OUTPUT_SHORT_LABELS,
  type FileJob,
  type PandocOutputFormat,
} from "@/lib/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { t } from "@/i18n/getDictionary";
import { groupWarnings } from "@/lib/warnings";
import HtmlPreview from "./HtmlPreview";
import PrivateWordPreview from "./PrivateWordPreview";

// react-markdown + remark-gfm 懒加载：只在用户切到 Markdown 预览 tab 时才加载
const MarkdownPreview = dynamic(() => import("./MarkdownPreview"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] items-center justify-center gap-2 text-sm text-zinc-400">
      <span
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-transparent"
        aria-hidden="true"
      />
    </div>
  ),
});

const VditorMarkdownEditor = dynamic(() => import("./VditorMarkdownEditor"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] items-center justify-center gap-2 text-sm text-zinc-400">
      <span
        className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-transparent"
        aria-hidden="true"
      />
    </div>
  ),
});

interface Props {
  dict: Dictionary;
  job: FileJob | null;
  /** 源码编辑回写（影响预览与下载） */
  onEditMarkdown: (jobId: number, markdown: string) => void;
  /** 当前语言（PDF 质量的 OCR 引导链接用） */
  locale?: string;
}

type Tab = "preview" | "source";

/** outputFormat → dict.options 中对应下拉标签键（含扩展名），作为结果格式徽标 */
const OUTPUT_OPTION_LABELS: Record<
  PandocOutputFormat,
  | "outputMarkdown"
  | "outputHtml"
  | "outputRst"
  | "outputLatex"
  | "outputDocx"
  | "outputOdt"
> = {
  markdown: "outputMarkdown",
  html: "outputHtml",
  rst: "outputRst",
  latex: "outputLatex",
  docx: "outputDocx",
  odt: "outputOdt",
};

/** 有浏览器渲染器的文本输出格式：markdown（react-markdown）、html（iframe） */
function hasRenderer(format: PandocOutputFormat): boolean {
  return format === "markdown" || format === "html";
}

export default function ResultPanel({ dict, job, onEditMarkdown, locale }: Props) {
  const [tab, setTab] = useState<Tab>("preview");
  const result = job?.status === "done" ? job.result : undefined;

  // 源码编辑草稿：result 对象变化（重转/外部更新）时重置。
  // 采用渲染期派生重置模式（React 官方认可的 props→state 调整写法），
  // 避免在 effect 中 setState
  const [draft, setDraft] = useState(result?.markdown ?? "");
  const [prevResult, setPrevResult] = useState(result);
  if (prevResult !== result) {
    setPrevResult(result);
    setDraft(result?.markdown ?? "");
  }

  if (!job || job.status === "queued") {
    return (
      <section
        aria-label={dict.result.preview}
        className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200 bg-white px-6 text-center dark:border-zinc-800 dark:bg-zinc-900"
      >
        {/* 空状态引导图标 */}
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400 dark:bg-zinc-800 dark:text-zinc-600">
          <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
          </svg>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
            {dict.result.empty}
          </p>
          <p className="text-xs text-zinc-400 dark:text-zinc-500">
            {dict.result.emptyHint}
          </p>
        </div>
      </section>
    );
  }

  if (job.status === "converting") {
    return (
      <section
        aria-label={dict.result.preview}
        className="flex min-h-[320px] items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900"
      >
        <span
          className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"
          aria-hidden="true"
        />
        {dict.result.converting}
      </section>
    );
  }

  if (job.status === "error" && job.error === "PDF_NO_TEXT" && locale) {
    return (
      <section
        aria-label={dict.result.preview}
        className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-xl border border-zinc-200 bg-white px-6 text-center dark:border-zinc-800 dark:bg-zinc-900"
      >
        <p className="max-w-md text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
          {dict.errors.PDF_NO_TEXT}
        </p>
        <a href={`/${locale}/image-to-markdown/`} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
          {dict.result.pdfQuality.ocrCta}
        </a>
      </section>
    );
  }
  if (!result) {
    // error / unsupported 已在 FileList 中展示原因
    return (
      <section
        aria-label={dict.result.preview}
        className="flex min-h-[320px] items-center justify-center rounded-xl border border-zinc-200 bg-white text-sm text-zinc-400 dark:border-zinc-800 dark:bg-zinc-900"
      >
        {dict.result.empty}
      </section>
    );
  }

  // 输出格式驱动的呈现：源码标签、格式徽标、预览分支都必须跟随 result.outputFormat，
  // 否则用户选 HTML/rst/latex 时仍看到 "Markdown 源码" 标签与 markdown 渲染
  const format: PandocOutputFormat = result.outputFormat ?? "markdown";
  const sourceLabel = t(dict.result.sourceFormat, {
    format: OUTPUT_SHORT_LABELS[format],
  });
  const formatLabel = dict.options[OUTPUT_OPTION_LABELS[format]];
  // rst/latex 无浏览器渲染器：只给源码视图，避免用 markdown 渲染器曲解内容
  const renderPreview = hasRenderer(format);
  const activeTab: Tab = renderPreview ? tab : "source";

  // ===== PDF 质量提示（pdf-inspector 引擎）：置信度 / 表格页 / 需 OCR 页 =====
  const quality = result.pdfQuality;
  const qualityBanner = quality ? (
    <div className="border-b border-blue-200/70 bg-blue-50 px-4 py-2.5 dark:border-blue-900/60 dark:bg-blue-950/20">
      <p className="mb-1 text-xs font-semibold text-blue-700 dark:text-blue-300">
        {dict.result.pdfQuality.title}
      </p>
      <ul className="space-y-0.5 text-xs text-blue-700/90 dark:text-blue-200/80">
        <li>
          {dict.result.pdfQuality.confidence}: {" "}
          <span className="font-semibold">{Math.round(quality.confidence * 100)}%</span>
          {" · "}
          {quality.pdfType}
        </li>
        {quality.pagesWithTables.length > 0 && (
          <li>
            {dict.result.pdfQuality.tables}: {quality.pagesWithTables.join(", ")}
          </li>
        )}
      </ul>
      {quality.pagesNeedingOcr.length > 0 && (
        <p className="mt-1.5 text-xs text-blue-700/90 dark:text-blue-200/80">
          {dict.result.pdfQuality.ocr.replace(
            "{pages}",
            quality.pagesNeedingOcr.join(", ")
          )}{" "}
          {locale && (
            <a
              href={`/${locale}/image-to-markdown/`}
              className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-800 dark:text-blue-300 dark:hover:text-blue-200"
            >
              {dict.result.pdfQuality.ocrCta}
            </a>
          )}
        </p>
      )}
    </div>
  ) : null;

  // 二进制输出（docx/odt）：无文本源，展示下载引导卡片
  if (result.binaryFile) {
    return (
      <section
        aria-label={dict.result.preview}
        className="flex min-h-[320px] flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
      >
        {qualityBanner}
        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <polyline points="9 15 12 18 15 15" />
              <line x1="12" y1="12" x2="12" y2="18" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">
            {result.binaryFile.fileName}
          </p>
          <p className="max-w-sm text-xs text-zinc-500 dark:text-zinc-400">
            {dict.result.binaryHint}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label={dict.result.preview}
      className="flex min-h-[320px] flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
    >
      <header className="flex items-center gap-1 border-b border-zinc-100 px-3 py-2 dark:border-zinc-800">
        {renderPreview ? (
          (
            [
              ["preview", dict.result.preview],
              ["source", sourceLabel],
            ] as [Tab, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              aria-pressed={tab === key}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                tab === key
                  ? "bg-blue-600 text-white"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800"
              }`}
            >
              {label}
            </button>
          ))
        ) : (
          // 无可渲染格式（rst/latex）：只给源码视图，标签直接标明输出格式
          <span className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white">
            {sourceLabel}
          </span>
        )}
        <span className="ml-auto flex items-center gap-3 pr-1 text-xs text-zinc-400">
          {/* 格式徽标：明确当前结果就是所选输出格式，避免误判为 markdown */}
          <span className="rounded-full border border-zinc-200 px-2 py-0.5 font-medium text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            {formatLabel}
          </span>
          {result.images.length > 0 && (
            <span>{t(dict.result.imageCount, { n: result.images.length })}</span>
          )}
        </span>
      </header>

      {qualityBanner}

      {result.messages.length > 0 && (
        <div className="border-b border-amber-200/70 bg-amber-50 px-4 py-2.5 dark:border-amber-900/60 dark:bg-amber-950/20">
          <p className="mb-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
            {t(dict.result.warningCount, { n: result.messages.length })}
          </p>
          <ul className="list-disc space-y-0.5 pl-4 text-xs text-amber-700/90 dark:text-amber-200/80">
            {groupWarnings(result.messages).map(([msg, count]) => (
              <li key={msg}>
                {msg}
                {count > 1 && <span className="ml-1 opacity-70">×{count}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {activeTab === "preview" ? (
        format === "html" ? (
          /\.docx$/i.test(result.fileName) ? <PrivateWordPreview html={result.markdown} images={result.images} title={dict.result.preview} className="h-[60vh] w-full border-0 bg-white"/> : <HtmlPreview
            html={result.markdown}
            images={result.images}
            title={dict.result.preview}
            className="h-[60vh] w-full border-0 bg-white"
          />
        ) : (
          <MarkdownPreview markdown={result.markdown} images={result.images} labels={dict.result} />
        )
      ) : (
        <div className="flex min-h-0 flex-1 flex-col">
          <VditorMarkdownEditor
            value={draft}
            ariaLabel={dict.result.source}
            onChange={(markdown) => {
              setDraft(markdown);
              if (job) onEditMarkdown(job.id, markdown);
            }}
          />
          <p className="border-t border-zinc-100 px-4 py-1.5 text-[11px] text-zinc-400 dark:border-zinc-800">
            {dict.result.editHint}
          </p>
        </div>
      )}
    </section>
  );
}
