// 全局页脚：隐私说明 + 对比页 / 法律页导航。
// 挂载在 app/[locale]/layout.tsx，所有语言页面共享。
import Link from "next/link";
import LegalLinks from "@/components/LegalLinks";
import { getDictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";
import { localePath } from "@/lib/seo";

export default function SiteFooter({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const base = localePath(locale);
  const linkClass =
    "underline-offset-2 hover:text-zinc-600 hover:underline dark:hover:text-zinc-200";

  return (
    <footer className="flex flex-col items-center gap-2 border-t border-zinc-200 px-4 pb-6 pt-4 text-center text-xs text-zinc-400 dark:border-zinc-800">
      <p>{dict.privacy.note}</p>
      <nav
        aria-label={dict.vs.linksTitle}
        className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1"
      >
        <Link href={`${base}verify/`} className={linkClass}>
          {dict.verify.linkTitle}
        </Link>
        <span aria-hidden="true">·</span>
        <Link href={`${base}vs/pandoc/`} className={linkClass}>
          {dict.vs.pandoc.linkTitle}
        </Link>
        <span aria-hidden="true">·</span>
        <Link href={`${base}vs/cloudconvert/`} className={linkClass}>
          {dict.vs.cloudconvert.linkTitle}
        </Link>
        <span aria-hidden="true">·</span>
        <LegalLinks dict={dict} locale={locale} />
      </nav>
    </footer>
  );
}
