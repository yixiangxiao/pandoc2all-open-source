// 首页 Hub：格式矩阵入口 + Pandoc 万能转换工具条 + 信任 banner。
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/Seo/JsonLd";
import PandocConverterTool from "@/components/PandocConverterTool";
import { getDictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";
import { SITE_URL, localePath } from "@/lib/seo";
import { PDF_LANDING_PAGE, TARGET_LANDING_PAGES, REVERSE_LANDING_PAGE, IMAGE_OCR_LANDING_PAGE, PDF_OUTPUT_LANDING_PAGE, PDF_TARGET_LANDING_PAGES, SCENARIO_LANDING_PAGES, XLSX_LANDING_PAGE } from "@/lib/converter/pandocFormats";
import { webSiteSchema, organizationSchema, faqPageSchema, howToSchema } from "@/lib/jsonld";
import { getArticleBySlug, getArticleContent } from "@/lib/articles";

const FEATURED_GUIDES = [
  "word-to-markdown-migration-guide",
  "pandoc-alternatives",
  "pdf-to-docx-html-roundtrip",
] as const;

const TROUBLESHOOTING = [
  "docx-to-markdown-obsidian-images",
  "scanned-pdf-vs-text-pdf",
  "xlsx-to-markdown-pipe-tables",
] as const;

export default function HomeHub({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const pageUrl = `${SITE_URL}${localePath(locale)}`;
  const basePath = localePath(locale);
  const SITE_NAME = "Word→MD";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: dict.hero.title,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript and WebAssembly support",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      inLanguage: locale,
    },
    webSiteSchema({
      siteUrl: SITE_URL,
      siteName: SITE_NAME,
      locale,
    }),
    organizationSchema({
      siteUrl: SITE_URL,
      name: SITE_NAME,
      logoUrl: `${SITE_URL}/apple-icon.png`,
    }),
    faqPageSchema(dict.faq.items),
    howToSchema({
      name: dict.hero.title,
      description: dict.hero.subtitle,
      pageUrl,
      locale,
      steps: dict.hub.steps.items.map((s) => ({ name: s.title, text: s.desc })),
    }),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <main id="main" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-8">
        {/* Hero */}
        <header className="flex flex-col items-center gap-4 text-center">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-800 dark:bg-green-900/50 dark:text-green-300">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
              </svg>
              {dict.privacy.badge}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800 dark:bg-violet-900/50 dark:text-violet-300">
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              {dict.hub.engineBadge}
            </span>
          </div>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            {dict.hero.title}
          </h1>
          <p className="max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">
            {dict.hero.subtitle}
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {dict.hub.reverseNudge}{" "}
            <Link
              href={`${basePath}${REVERSE_LANDING_PAGE.slug}/`}
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              {dict.hub.reverseNudgeCta}
            </Link>
          </p>
        </header>

        {/* ===== Pandoc 万能转换（首屏核心工具） ===== */}
        <section aria-labelledby="universal-title" className="mt-2">
          <h2 id="universal-title" className="mb-4 text-xl font-bold tracking-tight">
            {dict.hub.universalTitle}
          </h2>
          <PandocConverterTool dict={dict} locale={locale} />
        </section>

        <nav aria-label={dict.articles.help} className="flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-zinc-200 py-4 text-sm dark:border-zinc-800">
          <strong>{dict.articles.help}</strong>
          {TROUBLESHOOTING.map(slug => (
            <Link key={slug} href={basePath + "articles/" + slug + "/"} className="text-blue-700 underline dark:text-blue-300">
              {getArticleBySlug(slug)?.[locale].linkTitle}
            </Link>
          ))}
        </nav>

        {/* ===== 在线编辑器（DOCX / Markdown） ===== */}
        <section aria-labelledby="editors-title" className="mt-4">
          <h2 id="editors-title" className="mb-4 text-xl font-bold tracking-tight">
            {dict.hub.editorsTitle}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href={`${basePath}docx-editor/`}
              className="group flex items-start gap-4 rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-violet-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-violet-700"
            >
              <div className="mt-0.5 rounded-lg bg-violet-100 p-2 text-violet-600 dark:bg-violet-900/50 dark:text-violet-400">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{dict.docxEditor.label}</span>
                  <span className="text-xs text-zinc-400 font-mono">{dict.docxEditor.ext}</span>
                </div>
                <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {dict.docxEditor.hero.subtitle}
                </span>
              </div>
            </Link>
            <Link
              href={`${basePath}markdown-editor/`}
              className="group flex items-start gap-4 rounded-xl border border-zinc-200 bg-white p-5 transition hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700"
            >
              <div className="mt-0.5 rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
                <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{dict.markdownEditor.hero.title}</span>
                  <span className="text-xs text-zinc-400 font-mono">.md</span>
                </div>
                <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {dict.markdownEditor.hero.subtitle}
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* ===== 格式入口网格 ===== */}
        <section aria-labelledby="formats-title" className="mt-4">
          <h2 id="formats-title" className="mb-4 text-xl font-bold tracking-tight">
            {dict.hub.formatsTitle}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {TARGET_LANDING_PAGES.map((p) => {
              const pg = dict.targetPages[p.format];
              return (
                <Link
                  key={p.slug}
                  href={`${basePath}${p.slug}/`}
                  className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="font-semibold">{pg.hero.title}</span>
                    <span className="text-xs text-zinc-400 font-mono">{pg.ext}</span>
                  </div>
                  <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {pg.hero.subtitle.length > 70 ? pg.hero.subtitle.slice(0, 70) + "…" : pg.hero.subtitle}
                  </span>
                </Link>
              );
            })}
            {/* PDF 输入：pdf-inspector 引擎 */}
            <Link
              href={`${basePath}${PDF_LANDING_PAGE.slug}/`}
              className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{dict.pdfPage.hero.title}</span>
                <span className="text-xs text-zinc-400 font-mono">{dict.pdfPage.ext}</span>
              </div>
              <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dict.pdfPage.hero.subtitle.length > 70 ? dict.pdfPage.hero.subtitle.slice(0, 70) + "…" : dict.pdfPage.hero.subtitle}
              </span>
            </Link>
            {/* Excel 输入：SheetJS 引擎 */}
            <Link
              href={`${basePath}${XLSX_LANDING_PAGE.slug}/`}
              className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{dict.xlsxPage.label}</span>
                <span className="text-xs text-zinc-400 font-mono">{dict.xlsxPage.ext}</span>
              </div>
              <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dict.xlsxPage.hero.subtitle.length > 70 ? dict.xlsxPage.hero.subtitle.slice(0, 70) + "…" : dict.xlsxPage.hero.subtitle}
              </span>
            </Link>
            {/* 反向：Markdown → 任意格式 */}
            <Link
              href={`${basePath}${REVERSE_LANDING_PAGE.slug}/`}
              className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-blue-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{dict.reversePage.hero.title}</span>
                <span className="text-xs text-zinc-400">↺</span>
              </div>
              <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dict.reversePage.hero.subtitle.length > 70 ? dict.reversePage.hero.subtitle.slice(0, 70) + "…" : dict.reversePage.hero.subtitle}
              </span>
            </Link>
            {/* OCR：图片 / 扫描版 PDF → Markdown */}
            <Link
              href={`${basePath}${IMAGE_OCR_LANDING_PAGE.slug}/`}
              className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-emerald-700"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{dict.ocrPage.hero.title}</span>
                <span className="text-xs text-zinc-400 font-mono">{dict.ocrPage.ext}</span>
              </div>
              <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dict.ocrPage.hero.subtitle.length > 70 ? dict.ocrPage.hero.subtitle.slice(0, 70) + "…" : dict.ocrPage.hero.subtitle}
              </span>
            </Link>
            {/* Markdown → PDF */}
            <Link
              href={`${basePath}${PDF_OUTPUT_LANDING_PAGE.slug}/`}
              className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-rose-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-rose-700"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold">{dict.pdfOutPage.hero.title}</span>
                <span className="text-xs text-zinc-400 font-mono">{dict.pdfOutPage.ext}</span>
              </div>
              <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                {dict.pdfOutPage.hero.subtitle.length > 70 ? dict.pdfOutPage.hero.subtitle.slice(0, 70) + "…" : dict.pdfOutPage.hero.subtitle}
              </span>
            </Link>
            {/* PDF → Word / HTML：pdf-inspector → pandoc 串联 */}
            {PDF_TARGET_LANDING_PAGES.map((p) => {
              const pg = p.dictKey === "pdfDocxPage" ? dict.pdfDocxPage : dict.pdfHtmlPage;
              return (
                <Link
                  key={p.slug}
                  href={`${basePath}${p.slug}/`}
                  className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-rose-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-rose-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{pg.label}</span>
                    <span className="text-xs text-zinc-400 font-mono">{pg.ext}</span>
                  </div>
                  <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {pg.hero.subtitle.length > 70 ? pg.hero.subtitle.slice(0, 70) + "…" : pg.hero.subtitle}
                  </span>
                </Link>
              );
            })}
            {/* 场景入口：AI 对话 / 简历 / 报告 → PDF；Word → 目标平台工作流 */}
            {SCENARIO_LANDING_PAGES.map((p) => {
              const sc = dict.scenarioPages[p.slug];
              return (
                <Link
                  key={p.slug}
                  href={`${basePath}${p.slug}/`}
                  className="group flex flex-col gap-1 rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{sc.label}</span>
                    <span className="text-xs text-zinc-400 font-mono">{sc.ext}</span>
                  </div>
                  <span className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                    {sc.hero.subtitle.length > 70 ? sc.hero.subtitle.slice(0, 70) + "…" : sc.hero.subtitle}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
        <section aria-labelledby="steps-title" className="mt-4">
          <h2 id="steps-title" className="mb-4 text-center text-xl font-bold tracking-tight">
            {dict.hub.steps.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {dict.hub.steps.items.map((step, i) => (
              <div key={i} className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="mb-1 font-semibold">{step.title}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ===== 格式对照表 ===== */}
        <section aria-labelledby="table-title" className="mt-4">
          <h2 id="table-title" className="mb-1 text-center text-xl font-bold tracking-tight">
            {dict.hub.conversionTable.title}
          </h2>
          <p className="mb-4 text-center text-sm text-zinc-600 dark:text-zinc-400">
            {dict.hub.conversionTable.subtitle}
          </p>
          <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50">
                  {dict.hub.conversionTable.head.map((h, i) => (
                    <th key={i} className="px-4 py-2.5 text-left font-semibold text-zinc-700 dark:text-zinc-300">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dict.hub.conversionTable.rows.map((row, i) => (
                  <tr key={i} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800">
                    {row.map((cell, j) => (
                      <td key={j} className={`px-4 py-2.5 ${j === 1 ? "font-mono text-xs text-blue-600 dark:text-blue-400" : "text-zinc-700 dark:text-zinc-300"}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ===== AI / 用例场景 ===== */}
        <section aria-labelledby="usecases-title" className="mt-4">
          <h2 id="usecases-title" className="mb-4 text-center text-xl font-bold tracking-tight">
            {dict.hub.useCases.title}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {dict.hub.useCases.items.map((uc, i) => (
              <div key={i} className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <h3 className="mb-1 font-semibold">{uc.title}</h3>
                <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{uc.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 广告位：首屏工具区与内容区之后、FAQ 之前（不靠近核心交互） */}
        <AdSlot slot="home-bottom" />

        {/* ===== FAQ ===== */}
        <section aria-labelledby="faq-title" className="mt-4">
          <h2 id="faq-title" className="mb-4 text-center text-xl font-bold tracking-tight">
            {dict.faq.title}
          </h2>
          <div className="mx-auto max-w-3xl divide-y divide-zinc-200 dark:divide-zinc-800">
            {dict.faq.items.map((item, i) => (
              <details key={i} className="py-3">
                <summary className="cursor-pointer font-medium text-zinc-800 dark:text-zinc-200">
                  {item.q}
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section aria-labelledby="featured-guides-title" className="mt-4">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="featured-guides-title" className="text-xl font-bold tracking-tight">
              {dict.articles.indexTitle}
            </h2>
            <Link href={`${basePath}articles/`} className="text-sm text-blue-600 hover:underline dark:text-blue-400">
              {dict.articles.linkTitle} →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {FEATURED_GUIDES.map((slug) => {
              const article = getArticleBySlug(slug);
              if (!article) return null;
              const entry = getArticleContent(article, locale);
              return (
                <Link
                  key={slug}
                  href={`${basePath}articles/${slug}/`}
                  className="rounded-xl border border-zinc-200 bg-white p-5 transition-colors hover:border-blue-400 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-600"
                >
                  <h3 className="mb-2 font-semibold">{entry.linkTitle}</h3>
                  <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{entry.metaDescription}</p>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ===== 信任 banner（移到底部 FAQ 之后） ===== */}
        <section className="mt-4 rounded-xl border border-zinc-200 bg-gradient-to-r from-blue-50/50 to-violet-50/50 p-5 dark:border-zinc-800 dark:from-blue-950/20 dark:to-violet-950/20">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-blue-100 p-1.5 text-blue-600 dark:bg-blue-900/50 dark:text-blue-400">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{dict.hub.privacyTitle}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{dict.hub.privacyDesc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-violet-100 p-1.5 text-violet-600 dark:bg-violet-900/50 dark:text-violet-400">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{dict.hub.engineTitle}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{dict.hub.engineDesc}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-lg bg-green-100 p-1.5 text-green-600 dark:bg-green-900/50 dark:text-green-400">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">{dict.hub.speedTitle}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{dict.hub.speedDesc}</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
