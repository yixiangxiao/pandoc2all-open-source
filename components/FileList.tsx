"use client";

import { useEffect, useState } from "react";
import type { FileJob, JobStatus } from "@/lib/types";
import type { Dictionary } from "@/i18n/getDictionary";

interface Props {
  dict: Dictionary;
  jobs: FileJob[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onRemove: (id: number) => void;
  onRetry: (id: number) => void;
  onClear: () => void;
  /** "不支持"提示文案覆盖（pandoc 版支持多格式，默认文案只提 docx） */
  unsupportedText?: string;
}

const STATUS_STYLE: Record<JobStatus, string> = {
  queued: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300",
  converting: "bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300",
  done: "bg-green-100 text-green-700 dark:bg-green-900/60 dark:text-green-300",
  error: "bg-red-100 text-red-700 dark:bg-red-900/60 dark:text-red-300",
  unsupported:
    "bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300",
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export default function FileList({
  dict,
  jobs,
  selectedId,
  onSelect,
  onRemove,
  onRetry,
  onClear,
  unsupportedText,
}: Props) {
  // 转换耗时时钟：仅当存在 converting 任务时每秒 tick（渲染期不调用 Date.now）
  const [now, setNow] = useState(0);
  const hasConverting = jobs.some((j) => j.status === "converting");
  useEffect(() => {
    if (!hasConverting) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [hasConverting]);

  if (jobs.length === 0) return null;

  return (
    <section
      aria-label={dict.files.title}
      className="rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
    >
      <header className="flex items-center justify-between border-b border-zinc-100 px-4 py-2.5 dark:border-zinc-800">
        <h2 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
          {dict.files.title}（{jobs.length}）
        </h2>
        <button
          onClick={onClear}
          className="text-xs text-zinc-500 underline-offset-2 hover:text-red-600 hover:underline dark:text-zinc-400"
        >
          {dict.files.clear}
        </button>
      </header>
      <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
        {jobs.map((job) => (
          <li key={job.id}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => onSelect(job.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(job.id);
                }
              }}
              className={`flex cursor-pointer items-center gap-3 px-4 py-2.5 transition-colors ${
                job.id === selectedId
                  ? "bg-blue-50 dark:bg-blue-950/30"
                  : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
              }`}
            >
              <span
                className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${STATUS_STYLE[job.status]}`}
              >
                {job.status === "converting" && (
                  <span
                    className="mr-1 inline-block h-2.5 w-2.5 animate-spin rounded-full border border-blue-600 border-t-transparent"
                    aria-hidden="true"
                  />
                )}
                {dict.files.status[job.status]}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm" title={job.name}>
                {job.name}
                {job.kind === "paste" && (
                  <span className="ml-1.5 rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-medium text-violet-700 dark:bg-violet-900/60 dark:text-violet-300">
                    {dict.files.pasteBadge}
                  </span>
                )}
              </span>
              {job.status === "converting" && job.startedAt != null && now > 0 && (
                <span className="shrink-0 text-xs tabular-nums text-zinc-400">
                  {Math.max(0, Math.round((now - job.startedAt) / 1000))}s
                </span>
              )}
              <span className="shrink-0 text-xs text-zinc-400">
                {formatSize(job.size)}
              </span>
              {job.status === "error" && (
                <button
                  aria-label={dict.files.retry}
                  title={dict.files.retry}
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetry(job.id);
                  }}
                  className="shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-blue-600 dark:hover:bg-zinc-700"
                >
                  <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                  </svg>
                </button>
              )}
              <button
                aria-label={`${dict.files.remove} ${job.name}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(job.id);
                }}
                className="shrink-0 rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-red-600 dark:hover:bg-zinc-700"
              >
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {job.status === "error" && job.error && (
              <p className="px-4 pb-2.5 text-xs text-red-600 dark:text-red-400">
                {job.error in dict.errors
                  ? dict.errors[job.error as keyof typeof dict.errors]
                  : // 未知错误码直接展示原始信息，避免"失败但无原因"
                    job.error}
              </p>
            )}
            {job.status === "unsupported" && (
              <p className="px-4 pb-2.5 text-xs text-amber-600 dark:text-amber-400">
                {unsupportedText ?? dict.errors.UNSUPPORTED_FORMAT}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
