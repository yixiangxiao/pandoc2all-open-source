"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import type { Locale } from "@/i18n/config";
import { swapLocalePath } from "@/lib/seo";

const LABELS: Record<Locale, string> = {
  en: "English",
  zh: "中文",
  de: "Deutsch",
  es: "Español",
  ja: "日本語",
  fr: "Français",
};

const LOCALES = Object.keys(LABELS) as Locale[];

/** 查询参数：SSR/水合首帧返回空串，客户端挂载后读取真实 ?query，
 *  与 ThemeSwitcher 同款 two-pass 门禁，避免 href 属性水合不匹配。 */
function useSearch(): string {
  return useSyncExternalStore(
    () => () => {},
    () => window.location.search,
    () => ""
  );
}

/** 语言切换：保留当前页面路径与查询参数，仅替换 URL 首段的语言
 *  （如 /en/pandoc/?output=html → /zh/pandoc/?output=html），不再跳回首页。
 *  桌面端（lg+ / ≥1024px）展示全部语言 pills；移动端与平板（<1024px）收敛为
 *  原生 <details> 下拉，保留全部语言的真实 <a> 链接（hreflang / SEO 友好），
 *  只压缩视觉占用。 */
export default function LanguageSwitcher({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname();
  const search = useSearch();
  const hrefFor = (locale: Locale) => `${swapLocalePath(pathname, locale)}${search}`;

  return (
    <nav aria-label={label} className="flex items-center gap-1 text-sm">
      {/* 移动端 / 平板：原生 <details> 下拉 */}
      <details className="relative lg:hidden">
        <summary lang={current} className="flex cursor-pointer list-none items-center gap-1 rounded-md bg-zinc-200 px-2 py-1 font-medium text-zinc-800 marker:content-none dark:bg-zinc-700 dark:text-zinc-100 [&::-webkit-details-marker]:hidden">
          {LABELS[current]}
          <svg
            className="h-3 w-3"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </summary>
        <div className="absolute right-0 z-50 mt-1 min-w-[7rem] overflow-hidden rounded-md border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-800">
          {LOCALES.map((locale) =>
            locale === current ? (
              <span
                key={locale}
                aria-current="true"
                className="block bg-zinc-100 px-3 py-1.5 font-semibold text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100"
              >
                {LABELS[locale]}
              </span>
            ) : (
              <a
                key={locale}
                href={hrefFor(locale)}
                hrefLang={locale}
                lang={locale}
                className="block px-3 py-1.5 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
              >
                {LABELS[locale]}
              </a>
            )
          )}
        </div>
      </details>
      {/* 桌面端（lg+）：pills 横排 */}
      <div className="hidden items-center gap-1 lg:flex">
        {LOCALES.map((locale) =>
          locale === current ? (
            <span
              key={locale}
              aria-current="true"
              className="rounded-md bg-zinc-200 px-2 py-1 font-medium text-zinc-800 dark:bg-zinc-700 dark:text-zinc-100"
            >
              {LABELS[locale]}
            </span>
          ) : (
            <a
              key={locale}
              href={hrefFor(locale)}
              hrefLang={locale}
              lang={locale}
              className="rounded-md px-2 py-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              {LABELS[locale]}
            </a>
          )
        )}
      </div>
    </nav>
  );
}
