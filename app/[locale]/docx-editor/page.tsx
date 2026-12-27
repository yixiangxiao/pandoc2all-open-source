import { editorDescription, wordLanding } from "@/i18n/wordLandings";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import UniverSnapshotPreview from "@/components/univer/UniverSnapshotPreview";
import JsonLd from "@/components/Seo/JsonLd";
import AdSlot from "@/components/AdSlot";
import { getDictionary } from "@/i18n/getDictionary";
import { locales } from "@/i18n/config";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata, SITE_URL, localePath } from "@/lib/seo";
import { breadcrumbList } from "@/lib/jsonld";

const SLUG = "docx-editor";

interface PageProps {
  params: Promise<{ locale: string }>;
}

/** 静态导出：locales × 1 页 */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const pg = getDictionary(locale).docxEditor;
  return pageMetadata(
    locale,
    `/${locale}/${SLUG}/`,
    pg.meta.title,
    pg.meta.description
  );
}

export default async function DocxEditorPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);
  const pg = dict.docxEditor;
  const pageUrl = `${SITE_URL}${localePath(locale)}${SLUG}/`;
  const homeUrl = `${SITE_URL}${localePath(locale)}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: pg.hero.title,
      url: pageUrl,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Any (web browser)",
      browserRequirements: "Requires JavaScript support",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: pg.features,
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
      { name: pg.hero.title, url: pageUrl },
    ]),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <main id="main" className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8">
        {/* ===== Hero ===== */}
        <header className="flex flex-col items-center gap-3 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900/50 dark:text-blue-300">
            {pg.hero.badge}
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {pg.hero.title}
          </h1>
          <p className="max-w-2xl text-zinc-600 dark:text-zinc-400">
            {editorDescription[locale]}
          </p>
        </header>

        {/* ===== 编辑器 ===== */}
        <section aria-label={pg.hero.title}>
          <UniverSnapshotPreview locale={locale} strings={pg} />
        </section>

        {/* ===== 提示条 ===== */}
        {pg.page.hint && (
          <p className="-mt-2 text-center text-sm text-zinc-500 dark:text-zinc-400">
            {pg.page.hint}
          </p>
        )}

        {/* 广告位：编辑器之后、FAQ 之前 */}
        <AdSlot slot="docx-editor-mid" />

        {/* ===== 功能特性 ===== */}
        <section aria-labelledby="features-title">
          <h2 id="features-title" className="mb-3 text-xl font-bold tracking-tight">
            {pg.featuresTitle}
          </h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {pg.features.map((feature) => (
              <li
                key={feature}
                className="rounded-lg border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
              >
                {feature}
              </li>
            ))}
          </ul>
        </section>

        {/* ===== FAQ ===== */}
        <section aria-labelledby="faq-title" className="mt-2">
          <h2 id="faq-title" className="mb-4 text-xl font-bold tracking-tight">
            {pg.faq.title}
          </h2>
          <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
            {pg.faq.items.map((item, i) => (
              <details key={i} className="group px-4 py-3">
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

        {/* ===== 相关工具占位 ===== */}
        <section aria-labelledby="other-title" className="mt-2">
          <h2 id="other-title" className="mb-4 text-xl font-bold tracking-tight">
            {dict.common.relatedConverters}
          </h2>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/${locale}/markdown-editor/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.markdownEditor.editor.placeholder}
            </Link>
            <Link
              href={`/${locale}/markdown-to-pdf/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.pdfOutPage.label}
            </Link>
            <Link
              href={`/${locale}/from-markdown/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.reversePage.label}
            </Link>
            <Link
              href={`/${locale}/image-to-markdown/`}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-700 hover:border-blue-300 hover:text-blue-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-blue-700 dark:hover:text-blue-400"
            >
              {dict.ocrPage.label}
            </Link>
          </div>
        </section>
        <nav className="flex flex-wrap gap-4">{(["latex-to-word","extract-word-images","word-to-rag"] as const).map(slug=><Link key={slug} href={"/"+locale+"/"+slug+"/"} className="text-blue-600 hover:underline dark:text-blue-400">{wordLanding(locale,slug).title}</Link>)}</nav>
      </main>
    </>
  );
}
