"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { forwardTask, qualityCopy, taskLanguage } from "@/lib/qualityWorkflows";

type ExerciseProps = {
  locale?: string;
  slug: string;
  onFile: (files: File[]) => void | Promise<void>;
  disabled?: boolean;
  onLoading?: (loading: boolean) => void;
};

function Exercise({ locale, slug, onFile, disabled, onLoading, file, note, title }: ExerciseProps & {
  file: string;
  note: string;
  title: string;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const { ui, checks } = qualityCopy(locale);
  const path = "/examples/" + file;

  async function run() {
    if (busy || disabled) return;
    setBusy(true);
    onLoading?.(true);
    setError(false);
    try {
      const response = await fetch(path, { credentials: "omit" });
      if (!response.ok) throw Error("sample");
      const data = await response.arrayBuffer();
      const signature = file.endsWith(".pdf") ? 0x25504446 : file.endsWith(".png") ? 0x89504e47 : 0x504b0304;
      if (new DataView(data).getUint32(0) !== signature) throw Error("sample");
      await onFile([new File([data], file, { type: response.headers.get("content-type") || "" })]);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
      onLoading?.(false);
    }
  }

  return (
    <section aria-label={title} data-task-example={slug} className="min-w-0 rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900 dark:bg-zinc-900">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold">{title}</h2>
        <button type="button" disabled={busy || disabled} aria-busy={busy} onClick={run}
          className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 disabled:opacity-50 dark:text-blue-300">
          {ui[1]}
        </button>
      </div>
      <p className="mt-2 text-sm leading-relaxed">{note}</p>
      {slug === "code-screenshot" && (
        <Image unoptimized src={path} width={495} height={183} alt={title}
          className="mt-3 h-auto max-w-full rounded-lg" />
      )}
      <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-400">{ui[4]}</p>
      <div className="mt-2 flex flex-wrap gap-x-5 text-sm text-blue-700 dark:text-blue-300">
        <a href={path} download className="break-words py-1 underline">{ui[2]} ({file})</a>
        {(slug === "mixed-pdf" || slug === "image-to-markdown") && (
          <Link className="py-1 underline" href={"/" + taskLanguage(locale) + "/articles/scanned-pdf-vs-text-pdf/"}>{checks.guide}</Link>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{ui[5]}</p>}
    </section>
  );
}

export default function WorkflowExample(props: ExerciseProps) {
  const { slug, locale } = props;
  const { ui, checks } = qualityCopy(locale);
  const task = forwardTask(slug, locale);
  if (task) return (
    <>
      <Exercise {...props} title={ui[0]} file={task.file} note={task.note} />
      {slug === "pdf-to-markdown" && (
        <Exercise {...props} slug="mixed-pdf" title={checks.mixedTitle} file="order-mixed.pdf" note={checks.mixed} />
      )}
    </>
  );
  if (slug === "image-to-markdown") {
    return <Exercise {...props} file="order-scan.png" title={checks.ocrTitle} note={checks.ocr} />;
  }
  if (slug === "code-screenshot") {
    return <Exercise {...props} file="code-python.png" title={checks.codeTitle} note={checks.code} />;
  }
  if (slug === "extract-word-images" || slug === "word-to-rag") {
    return <Exercise {...props} file={"workflow-" + taskLanguage(locale) + ".docx"} title={ui[0]}
      note={slug === "word-to-rag" ? checks.rag : checks.images} />;
  }
  return null;
}
