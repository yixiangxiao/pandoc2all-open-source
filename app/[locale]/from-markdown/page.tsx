import { wordLanding, markdownLandingHero } from "@/i18n/wordLandings";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReverseConverterTool from "@/components/ReverseConverterTool";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/Seo/JsonLd";
import Link from "next/link";
import { getDictionary } from "@/i18n/getDictionary";
import { locales } from "@/i18n/config";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata, SITE_URL, localePath } from "@/lib/seo";
import { TARGET_LANDING_PAGES, REVERSE_LANDING_PAGE } from "@/lib/converter/pandocFormats";
import { breadcrumbList } from "@/lib/jsonld";

interface PageProps {
  params: Promise<{ locale: string }>;
}

/** 静态导出：2 语言 × 1 页 = 2 条 */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const pg = getDictionary(locale).reversePage;
  return pageMetadata(
    locale,
    `/${locale}/${REVERSE_LANDING_PAGE.slug}/`,
    pg.meta.title,
    pg.meta.description
  );
}

export default async function FromMarkdownPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const pg = {...dict.reversePage,hero:markdownLandingHero[locale]};
  const pageUrl = `${SITE_URL}${localePath(locale)}${REVERSE_LANDING_PAGE.slug}/`;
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
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-800 dark:bg-violet-900/50 dark:text-violet-300">
            {dict.common.badgePandoc}
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{pg.hero.title}</h1>
          <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">{pg.hero.subtitle}</p>
        </header>

        <ReverseConverterTool dict={dict} locale={locale} />

        {/* ===== 教程长文 ===== */}
        {pg.guide && pg.guide.length > 0 && (
          <div className="mt-2 flex flex-col gap-8">
            {pg.guide.map((g, gi) => (
              <section key={g.h2} aria-labelledby={`rev-guide-${gi}`}>
                <h2
                  id={`rev-guide-${gi}`}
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

        {/* 广告位：教程段之后、FAQ 之前 */}
        <AdSlot slot="reverse-mid" />

        {/* ===== FAQ ===== */}
        <section aria-labelledby="faq-title" className="mt-2">
          <h2 id="faq-title" className="mb-4 text-xl font-bold tracking-tight">
            {pg.faq.title}
          </h2>
          <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {pg.faq.items.map((item) => (
              <details key={item.q} className="group px-4 py-3">
                <summary className="cursor-pointer list-none font-medium marker:content-none [&::-webkit-details-marker]:hidden">
                  <span className="mr-2 inline-block text-blue-600 transition-transform group-open:rotate-45">+</span>
                  {item.q}
                </summary>
                <p className="mt-2 pl-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* ===== 兄弟目标格式交叉链接（方向对齐：X → 该输出格式） ===== */}
        <section aria-labelledby="other-title" className="mt-2">
          <h2 id="other-title" className="mb-4 text-xl font-bold tracking-tight">
            {pg.relatedTitle}
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/${locale}/markdown-editor/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.markdownEditor.editor.placeholder}
            </Link>
            {TARGET_LANDING_PAGES.map((p) => {
              const label = dict.targetPages[p.format].label;
              return (
                <Link
                  key={p.slug}
                  href={`/${locale}/${p.slug}/`}
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
                >
                  {label}
                  <span className="ml-1.5 text-xs text-zinc-400">{dict.targetPages[p.format].ext}</span>
                </Link>
              );
            })}
          </div>
        </section>
        <Link href={"/"+locale+"/latex-to-word/"} className="text-blue-600 hover:underline dark:text-blue-400">{wordLanding(locale,"latex-to-word").title}</Link>
      </main>
    </>
  );
}
