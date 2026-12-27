"use client";

import Link from "next/link";

/**
 * 应用级错误边界：捕获子树中未处理的 React 渲染/生命周期异常，
 * 展示友好的"出错了"页面而非白屏崩溃。
 * 放置在 app/[locale]/error.tsx 作为 Next.js App Router 的 error boundary；
 * 渲染在 [locale]/layout 内，因此共享顶部导航与页脚。
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main"
      className="flex flex-1 items-center justify-center px-4 py-16"
    >
      <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600 dark:bg-red-950/40 dark:text-red-400">
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
        </div>
        <h1 className="mb-2 text-xl font-bold text-zinc-900 dark:text-zinc-100">
          Something went wrong
        </h1>
        <p className="mb-6 text-sm text-zinc-500 dark:text-zinc-400">
          The page encountered an unexpected error. Try again or refresh.
        </p>
        {process.env.NODE_ENV === "development" && (
          <details className="mb-4 text-left">
            <summary className="cursor-pointer text-xs text-zinc-400 hover:text-zinc-600">
              Error details
            </summary>
            <pre className="mt-2 max-h-40 overflow-auto rounded bg-zinc-100 p-2 text-xs text-red-700 dark:bg-zinc-800 dark:text-red-400">
              {error.message}
              {error.digest && `\nDigest: ${error.digest}`}
              {error.stack && `\n${error.stack}`}
            </pre>
          </details>
        )}
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => reset()}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
