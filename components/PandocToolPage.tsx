// Pandoc 引擎工具页（服务端组件，镜像 ToolPage 骨架）。
// 被 /[locale]/pandoc/page.tsx 路由复用。主区渲染 PandocConverterTool。
import Link from "next/link";
import PandocConverterTool from "@/components/PandocConverterTool";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/Seo/JsonLd";
import { getDictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";
import { SITE_URL, localePath } from "@/lib/seo";
import { breadcrumbList } from "@/lib/jsonld";
import { PDF_LANDING_PAGE, TARGET_LANDING_PAGES, REVERSE_LANDING_PAGE } from "@/lib/converter/pandocFormats";

export default function PandocToolPage({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale);
  const pandocDict = dict.pandocConverter;
  const pageUrl = `${SITE_URL}${localePath(locale)}pandoc/`;
  const homeUrl = `${SITE_URL}${localePath(locale)}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: pandocDict.hero.title,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements:
        "Requires JavaScript and WebAssembly support",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      inLanguage: locale,
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: pandocDict.faq.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
    breadcrumbList([
      { name: dict.common.home, url: homeUrl },
      { name: pandocDict.hero.title, url: pageUrl },
    ]),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
        <header className="flex flex-col items-center gap-3 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800 dark:bg-violet-900/50 dark:text-violet-300">
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {pandocDict.hero.badge}
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {pandocDict.hero.title}
          </h1>
          <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
            {pandocDict.hero.subtitle}
          </p>
        </header>

        <PandocConverterTool dict={dict} locale={locale} />

        {/* ===== 教程长文 ===== */}
        {pandocDict.guide && pandocDict.guide.length > 0 && (
          <div className="mt-2 flex flex-col gap-8">
            {pandocDict.guide.map((g, gi) => (
              <section key={g.h2} aria-labelledby={`pandoc-guide-${gi}`}>
                <h2
                  id={`pandoc-guide-${gi}`}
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

        {/* 广告位：教程段之后、FAQ 之前（工具区下方，不挡交互） */}
        <AdSlot slot="pandoc-mid" />

        {/* ===== SEO 内容区 ===== */}
        <section aria-labelledby="pandoc-faq-title" className="mt-6">
          <h2
            id="pandoc-faq-title"
            className="mb-4 text-xl font-bold tracking-tight"
          >
            {pandocDict.faq.title}
          </h2>
          <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {pandocDict.faq.items.map((item) => (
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

        {/* ===== 目标格式着陆页交叉链接 ===== */}
        <section aria-labelledby="pandoc-formats-title" className="mt-2">
          <h2
            id="pandoc-formats-title"
            className="mb-4 text-xl font-bold tracking-tight"
          >
            {pandocDict.relatedTitle}
          </h2>
          <div className="flex flex-wrap gap-2">
            {TARGET_LANDING_PAGES.map((p) => {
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
            {/* PDF 输入入口（pdf-inspector 引擎） */}
            <Link
              href={`${localePath(locale)}${PDF_LANDING_PAGE.slug}/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.pdfPage.label}
              <span className="ml-1.5 text-xs text-zinc-400">{dict.pdfPage.ext}</span>
            </Link>
            {/* 反向入口 */}
            <Link
              href={`${localePath(locale)}${REVERSE_LANDING_PAGE.slug}/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.reversePage.hero.title}
              <span className="ml-1.5 text-xs text-zinc-400">↺</span>
            </Link>
          </div>
        </section>

      </main>
    </>
  );
}
