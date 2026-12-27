import type { Dictionary } from "@/i18n/getDictionary";
import type { WasmProgress } from "@/lib/worker/pandocWorkerClient";

function formatMB(bytes: number): string {
  return (bytes / 1_000_000).toFixed(1);
}

/** Pandoc 下载/编译状态；下载阶段同时展示已下载量、总大小和百分比。 */
export default function PandocEngineStatus({
  dict,
  progress,
  failed = false,
  onRetry,
}: {
  dict: Dictionary;
  progress: WasmProgress | null;
  failed?: boolean;
  onRetry?: () => void;
}) {
  const compiling = progress?.phase === "compile";
  const downloading = !compiling && progress?.phase !== "ready";
  const hasTotal = downloading && (progress?.total ?? 0) > 0;
  const pct = hasTotal
    ? Math.min(
        100,
        Math.round((progress!.loaded / progress!.total) * 100)
      )
    : null;

  const title = failed
    ? dict.pandocConverter.engineLoadFailed
    : compiling
      ? progress.cached
        ? dict.pandocConverter.cachedEngine
        : dict.pandocConverter.compilingEngine
      : progress
        ? dict.pandocConverter.loadingEngine
        : dict.pandocConverter.preparingEngine;

  return (
    <div
      role={failed ? "alert" : "status"}
      aria-live="polite"
      aria-busy={!failed}
      className={`rounded-xl border px-4 py-3 ${
        failed
          ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/40"
          : "border-violet-200 bg-violet-50 dark:border-violet-900 dark:bg-violet-950/40"
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 text-xs font-medium ${
          failed
            ? "text-red-800 dark:text-red-300"
            : "text-violet-800 dark:text-violet-300"
        }`}
      >
        <span>{title}</span>
        {downloading && progress && !failed && (
          <span className="tabular-nums">
            {pct != null ? `${pct}% · ` : ""}
            {formatMB(progress.loaded)}
            {hasTotal ? ` / ${formatMB(progress.total)}` : ""} MB
          </span>
        )}
      </div>

      {!failed && (
        <>
          <div
            className="mt-2 h-1.5 overflow-hidden rounded-full bg-violet-200 dark:bg-violet-900"
            role={pct != null ? "progressbar" : undefined}
            aria-label={pct != null ? dict.pandocConverter.loadingEngine : undefined}
            aria-valuemin={pct != null ? 0 : undefined}
            aria-valuemax={pct != null ? 100 : undefined}
            aria-valuenow={pct != null ? pct : undefined}
          >
            <div
              className={`h-full rounded-full bg-violet-600 transition-[width] duration-200 dark:bg-violet-400${
                pct == null ? " w-full animate-pulse" : ""
              }`}
              style={pct != null ? { width: `${pct}%` } : undefined}
            />
          </div>
          <p className="mt-2 text-xs text-violet-700 dark:text-violet-300">
            {dict.pandocConverter.engineConversionHint}
          </p>
        </>
      )}

      {failed && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
        >
          {dict.pandocConverter.retryEngine}
        </button>
      )}
    </div>
  );
}
