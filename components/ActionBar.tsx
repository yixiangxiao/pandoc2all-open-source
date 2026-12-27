"use client";

import { useState } from "react";
import type { ConvertResult, FileJob } from "@/lib/types";
import type { Dictionary } from "@/i18n/getDictionary";
import { t } from "@/i18n/getDictionary";
import { createSingleZip, createBatchZip, outputFileName } from "@/lib/converter/zipBuilder";
import { downloadBlob, downloadText } from "@/lib/download";
import { copyText } from "@/lib/clipboard";
import { OUTPUT_EXTENSIONS, OUTPUT_MIME } from "@/lib/types";

interface Props {
  dict: Dictionary;
  /** 当前选中且有结果的任务 */
  selected: FileJob | null;
  /** 所有已完成任务（批量打包用） */
  doneResults: ConvertResult[];
}

export default function ActionBar({ dict, selected, doneResults }: Props) {
  const [copied, setCopied] = useState<"idle" | "ok" | "fail">("idle");
  const result = selected?.status === "done" ? selected.result : undefined;

  async function onCopy() {
    if (!result) return;
    const ok = await copyText(result.markdown);
    setCopied(ok ? "ok" : "fail");
    setTimeout(() => setCopied("idle"), 2000);
  }

  async function onDownloadZip() {
    if (!result) return;
    const blob = await createSingleZip(result);
    const outName = outputFileName(result.fileName, result.outputFormat);
    downloadBlob(blob, outName.replace(/\.[^.]+$/, ".zip"));
  }

  async function onDownloadAll() {
    if (doneResults.length === 0) return;
    const blob = await createBatchZip(doneResults);
    downloadBlob(blob, "converted.zip");
  }

  const btn =
    "inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  const primary = `${btn} bg-blue-600 text-white hover:bg-blue-700`;
  const secondary = `${btn} border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800`;

  // 二进制输出（docx/odt）：无文本可复制/编辑，下载走 binaryFile
  const binary = result?.binaryFile;
  // 下载/ZIP 文案跟随实际输出格式，避免选 HTML 却显示 "下载 .md"
  const outExt = OUTPUT_EXTENSIONS[result?.outputFormat ?? "markdown"];

  function onDownloadText() {
    if (!result) return;
    if (result.binaryFile) {
      downloadBlob(
        new Blob([result.binaryFile.data], {
          type: result.outputFormat ? OUTPUT_MIME[result.outputFormat] : undefined,
        }),
        result.binaryFile.fileName
      );
      return;
    }
    downloadText(
      result.markdown,
      outputFileName(result.fileName, result.outputFormat),
      result.outputFormat ? OUTPUT_MIME[result.outputFormat] : OUTPUT_MIME.markdown
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button className={primary} onClick={onCopy} disabled={!result || !!binary}>
        {copied === "idle"
          ? dict.result.copy
          : copied === "ok"
            ? dict.result.copied
            : dict.result.copyFailed}
      </button>
      <button
        className={secondary}
        disabled={!result}
        onClick={onDownloadText}
      >
        {binary ? dict.result.downloadFile : t(dict.result.downloadFormat, { ext: outExt })}
      </button>
      <button
        className={secondary}
        disabled={!result || !!binary || result.images.length === 0}
        onClick={onDownloadZip}
      >
        {t(dict.result.downloadZip, { ext: outExt })}
      </button>
      <button
        className={secondary}
        disabled={doneResults.length < 2}
        onClick={onDownloadAll}
      >
        {dict.result.downloadAllZip}
      </button>
    </div>
  );
}
