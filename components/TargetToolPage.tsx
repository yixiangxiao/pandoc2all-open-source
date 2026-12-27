import { wordLanding } from "@/i18n/wordLandings";
// 按输出格式收敛的着陆页（纯内容页，服务端组件）。
// 被 /[locale]/[slug]/page.tsx 路由复用；不含 PandocConverterTool（wasm 引擎），
// 用户点击 CTA 跳到 /[locale]/pandoc/?output={format} 才加载转换器。
// 这样着陆页零 JS / 零 wasm 加载，LCP 飞快。
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/Seo/JsonLd";
import { getDictionary, type Dictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";
import { SITE_URL, localePath } from "@/lib/seo";
import { breadcrumbList } from "@/lib/jsonld";
import { LANDING_TO_ARTICLES } from "@/lib/seo/internalLinks";
import { ARTICLES, getArticleContent } from "@/lib/articles";
import { OUTPUT_SHORT_LABELS } from "@/lib/types";
import {
  IMAGE_OCR_LANDING_PAGE,
  PDF_LANDING_PAGE,
  PDF_OUTPUT_LANDING_PAGE,
  PDF_TARGET_LANDING_PAGES,
  SCENARIO_LANDING_PAGES,
  XLSX_LANDING_PAGE,
  type TargetLandingFormat,
  TARGET_LANDING_PAGES,
} from "@/lib/converter/pandocFormats";

/** targetPages 单条着陆页的数据形态（pdfPage 等同构字典节复用同一组件） */
type TargetPageData = Dictionary["targetPages"][keyof Dictionary["targetPages"]];

export default function TargetToolPage({
  locale,
  format,
  slug,
  pg: pgOverride,
  ctaFormat,
  ctaHref,
  engine,
  badge,
  ctaHint,
}: {
  locale: Locale;
  format: TargetLandingFormat;
  slug: string;
  /** 覆盖字典内容（如 PDF 着陆页 dict.pdfPage，形状与 targetPages 条目一致） */
  pg?: TargetPageData;
  /** CTA 预设的输出格式（缺省用 format） */
  ctaFormat?: TargetLandingFormat;
  /** 覆盖 CTA 目标链接（场景页 → markdown-to-pdf 等） */
  ctaHref?: string;
  /** 引擎标识：pandoc（默认）/ pdf-inspector（PDF 着陆页）/ sheetjs（Excel 着陆页） */
  engine?: "pandoc" | "pdf-inspector" | "sheetjs";
  /** 覆盖徽标文案；null 表示不显示徽标（场景页） */
  badge?: string | null;
  /** 覆盖 CTA 副文案（缺省显示预设的输出格式） */
  ctaHint?: string;
}) {
  const dict = getDictionary(locale);
  const pg = pgOverride ?? dict.targetPages[format as keyof typeof dict.targetPages];
  const outputFormat = ctaFormat ?? format;
  const isPdf = engine === "pdf-inspector";
  const isSheetjs = engine === "sheetjs";
  const engineTagline =
    badge === undefined
      ? isPdf
        ? dict.common.badgePdfInspector
        : isSheetjs
          ? dict.common.badgeSheetjs
          : dict.common.badgePandoc
      : badge;
  const pageUrl = `${SITE_URL}${localePath(locale)}${slug}/`;
  const homeUrl = `${SITE_URL}${localePath(locale)}`;
  const pandocUrl = `${SITE_URL}${localePath(locale)}pandoc/`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: pg.hero.title,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript and WebAssembly support",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      inLanguage: locale,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: pg.faq.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    breadcrumbList([
      { name: dict.common.home, url: homeUrl },
      { name: dict.pandocConverter.hero.title, url: pandocUrl },
      { name: pg.hero.title, url: pageUrl },
    ]),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
        <header className="flex flex-col items-center gap-3 text-center">
          {engineTagline && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800 dark:bg-violet-900/50 dark:text-violet-300">
              <svg
                className="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              {engineTagline}
            </span>
          )}
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {pg.hero.title}
          </h1>
          <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
            {pg.hero.subtitle}
          </p>
        </header>

        {/* CTA 卡片：跳到 pandoc 引擎页加载转换器 + wasm */}
        <Link
          href={ctaHref ?? `${localePath(locale)}pandoc/?output=${outputFormat}`}
          className="group flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-zinc-300 bg-zinc-50/60 px-6 py-10 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/60 dark:border-zinc-700 dark:bg-zinc-900/40 dark:hover:border-blue-600 dark:hover:bg-blue-950/30"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-sm transition-transform group-hover:scale-105">
            <svg
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" y1="3" x2="12" y2="15" />
            </svg>
          </div>
          <div>
            <p className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
              {dict.common.clickToStart}
            </p>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              {ctaHint
                ? ctaHint.replace("{label}", pg.label)
                : dict.common.ctaHintOutput.replace("{label}", OUTPUT_SHORT_LABELS[outputFormat])}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 dark:text-blue-400">
            {dict.common.startNow}
            <svg
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 5l7 7-7 7" />
            </svg>
          </span>
        </Link>

        {/* ===== 支持的输入格式表格 ===== */}
        {pg.supportedFormats && pg.supportedFormats.length > 0 && (
          <section aria-labelledby={`${format}-formats-title`} className="mt-2">
            <h2
              id={`${format}-formats-title`}
              className="mb-4 text-xl font-bold tracking-tight"
            >
              {dict.common.supportedFormats}
            </h2>
            <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
              <table className="w-full text-sm">
                <thead className="bg-zinc-50 dark:bg-zinc-800/60">
                  <tr>
                    <th className="px-4 py-2 text-left font-semibold text-zinc-600 dark:text-zinc-400">{dict.common.tableFormat}</th>
                    <th className="px-4 py-2 text-left font-semibold text-zinc-600 dark:text-zinc-400">{dict.common.tableExtension}</th>
                    <th className="px-4 py-2 text-left font-semibold text-zinc-600 dark:text-zinc-400">{dict.common.tableNotes}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {pg.supportedFormats.map((f, fi) => (
                    // 同一扩展名可能出现多行（如 PDF 页按文本型/扫描型分行），用索引保证 key 唯一
                    <tr key={`${f.ext}-${fi}`}>
                      <td className="px-4 py-2 font-medium">{f.label}</td>
                      <td className="px-4 py-2 text-zinc-500 font-mono">{f.ext}</td>
                      <td className="px-4 py-2 text-zinc-600 dark:text-zinc-400">{f.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ===== 教程长文（对标工具页即内容页模式） ===== */}
        {pg.guide && pg.guide.length > 0 && (
          <div className="mt-2 flex flex-col gap-8">
            {pg.guide.map((g, gi) => (
              <section key={g.h2} aria-labelledby={`${format}-guide-${gi}`}>
                <h2
                  id={`${format}-guide-${gi}`}
                  className="mb-3 text-xl font-bold tracking-tight"
                >
                  {g.h2}
                </h2>
                {g.body.map((p, i) => (
                  <p
                    key={i}
                    className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400"
                  >
                    {p}
                  </p>
                ))}
              </section>
            ))}
          </div>
        )}

        {/* 广告位：教程段之后、FAQ 之前（不靠近 CTA/DropZone） */}
        <AdSlot slot="landing-mid" />

        {/* ===== SEO FAQ ===== */}
        <section aria-labelledby={`${format}-faq-title`} className="mt-2">
          <h2
            id={`${format}-faq-title`}
            className="mb-4 text-xl font-bold tracking-tight"
          >
            {pg.faq.title}
          </h2>
          <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {pg.faq.items.map((item) => (
              <details key={item.q} className="group px-4 py-3">
                <summary className="cursor-pointer list-none font-medium marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="mr-2 inline-block text-blue-600 transition-transform group-open:rotate-45">
                    +
                  </span>
                  {item.q}
                </summary>
                <p className="mt-2 pl-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* ===== 兄弟目标格式交叉链接 ===== */}
        <section aria-labelledby={`${format}-other-title`} className="mt-2">
          <h2
            id={`${format}-other-title`}
            className="mb-4 text-xl font-bold tracking-tight"
          >
            {dict.common.otherFormats}
          </h2>
          <div className="flex flex-wrap gap-2">
            {/* PDF 页不按 format 过滤：to-markdown 恰是它最重要的兄弟链接 */}
            {TARGET_LANDING_PAGES.filter((p) => p.format !== format || isPdf).map((p) => {
              const label = dict.targetPages[p.format].label;
              return (
                <Link
                  key={p.slug}
                  href={`${localePath(locale)}${p.slug}/`}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
                >
                  {label}
                  <span className="ml-1.5 text-xs text-zinc-400">{dict.targetPages[p.format].ext}</span>
                </Link>
              );
            })}
            {/* PDF 输入入口（PDF 页自身除外） */}
            {!isPdf && (
              <Link
                href={`${localePath(locale)}${PDF_LANDING_PAGE.slug}/`}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
              >
                {dict.pdfPage.label}
                <span className="ml-1.5 text-xs text-zinc-400">{dict.pdfPage.ext}</span>
              </Link>
            )}
            {/* Excel 输入入口（Excel 页自身除外） */}
            {!isSheetjs && (
              <Link
                href={`${localePath(locale)}${XLSX_LANDING_PAGE.slug}/`}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
              >
                {dict.xlsxPage.label}
                <span className="ml-1.5 text-xs text-zinc-400">{dict.xlsxPage.ext}</span>
              </Link>
            )}
            {/* from-markdown 反向链接 */}
            <Link
              href={`${localePath(locale)}from-markdown/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.common.markdownToAny}
              <span className="ml-1.5 text-xs text-zinc-400">↺</span>
            </Link>
            {/* OCR 入口（图片 / 扫描版 PDF → Markdown） */}
            <Link
              href={`${localePath(locale)}${IMAGE_OCR_LANDING_PAGE.slug}/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.ocrPage.label}
              <span className="ml-1.5 text-xs text-zinc-400">{dict.ocrPage.ext}</span>
            </Link>
            {/* Markdown → PDF 入口 */}
            <Link
              href={`${localePath(locale)}${PDF_OUTPUT_LANDING_PAGE.slug}/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.pdfOutPage.label}
              <span className="ml-1.5 text-xs text-zinc-400">{dict.pdfOutPage.ext}</span>
            </Link>
            {/* PDF → docx / html 入口 */}
            {PDF_TARGET_LANDING_PAGES.filter((p) => p.slug !== slug).map((p) => {
              const pgLabel =
                p.dictKey === "pdfDocxPage"
                  ? dict.pdfDocxPage
                  : dict.pdfHtmlPage;
              return (
                <Link
                  key={p.slug}
                  href={`${localePath(locale)}${p.slug}/`}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
                >
                  {pgLabel.label}
                  <span className="ml-1.5 text-xs text-zinc-400">{pgLabel.ext}</span>
                </Link>
              );
            })}
            {/* 场景页入口（AI 对话 / 简历 / 报告 → PDF） */}
            {SCENARIO_LANDING_PAGES.filter((p) => p.slug !== slug).map((p) => {
              const sc = dict.scenarioPages[p.slug];
              return (
                <Link
                  key={p.slug}
                  href={`${localePath(locale)}${p.slug}/`}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
                >
                  {sc.label}
                  <span className="ml-1.5 text-xs text-zinc-400">{sc.ext}</span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ===== 相关文章（内链集中权重：着陆页 → 文章） ===== */}
        {(() => {
          const relatedSlugs = LANDING_TO_ARTICLES[slug] ?? [];
          const articleLinks = relatedSlugs
            .map((aSlug) => {
              const a = ARTICLES.find((x) => x.slug === aSlug);
              if (!a) return null;
              return {
                href: `${localePath(locale)}articles/${a.slug}/`,
                title: getArticleContent(a, locale).linkTitle,
              };
            })
            .filter((x): x is { href: string; title: string } => x !== null);
          if (articleLinks.length === 0) return null;
          return (
            <section aria-labelledby={`${slug}-guides-title`} className="mt-2">
              <h2
                id={`${slug}-guides-title`}
                className="mb-4 text-xl font-bold tracking-tight"
              >
                {dict.common.relatedGuides ?? "Related guides"}
              </h2>
              <ul className="flex flex-col gap-2">
                {articleLinks.map((a) => (
                  <li key={a.href}>
                    <Link
                      href={a.href}
                      className="text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {a.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })()}

        {slug === "to-markdown" && <nav className="flex flex-wrap gap-4">{(["extract-word-images","word-to-rag"] as const).map(s=><Link key={s} href={"/"+locale+"/"+s+"/"} className="text-blue-600 hover:underline dark:text-blue-400">{wordLanding(locale,s).title}</Link>)}</nav>}
        {slug === "to-latex" && <Link href={"/"+locale+"/latex-to-word/"} className="text-blue-600 hover:underline dark:text-blue-400">{wordLanding(locale,"latex-to-word").title}</Link>}
      </main>
    </>
  );
}
