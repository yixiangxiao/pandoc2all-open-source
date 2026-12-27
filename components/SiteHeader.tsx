// 全局顶部导航：品牌 + 主导航 + 主题/语言切换。
// 挂载在 app/[locale]/layout.tsx，所有语言页面共享，避免各页重复实现。
import Link from "next/link";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { getDictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/lib/seo";

export default function SiteHeader({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const base = localePath(locale);
  const links = [
    { href: `${base}pandoc/`, label: dict.pandocConverter.cta },
    { href: `${base}guide/`, label: dict.guide.linkTitle },
    { href: `${base}articles/`, label: dict.articles.linkTitle },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-200 bg-background dark:border-zinc-800">
      <nav
        aria-label={dict.vs.linksTitle}
        className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:gap-4 sm:px-4"
      >
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold tracking-tight text-zinc-700 dark:text-zinc-200">
          <Link
            href={base}
            className="flex shrink-0 items-center gap-2 hover:text-zinc-900 dark:hover:text-white"
          >
            Word<span className="text-blue-600">→</span>MD
          </Link>
          {/* 徽标即入口：点击进入可验证本地页 */}
          <Link
            href={`${base}verify/`}
            title={dict.verify.linkTitle}
            className="shrink-0 whitespace-nowrap rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-medium text-violet-700 hover:bg-violet-200 hover:underline dark:bg-violet-900/50 dark:text-violet-300 dark:hover:bg-violet-900"
          >
            {dict.common.badgeWasm}
          </Link>
        </div>

        <div className="hidden items-center gap-5 text-sm md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
            >
              {l.label}
            </Link>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <ThemeSwitcher dict={dict} />
          <LanguageSwitcher current={locale} label={dict.common.language} />
        </div>
      </nav>
    </header>
  );
}
