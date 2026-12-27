// 文章索引页（服务端组件，纯静态）。列出全部文章卡片，en+zh 双语。
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/Seo/JsonLd";
import { getDictionary } from "@/i18n/getDictionary";
import { locales } from "@/i18n/config";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata, SITE_URL, localePath } from "@/lib/seo";
import { breadcrumbList } from "@/lib/jsonld";
import { ARTICLES, getArticleContent } from "@/lib/articles";

interface Props {
  params: Promise<{ locale: string }>;
}

export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const a = getDictionary(locale).articles;
  return pageMetadata(locale, `/${locale}/articles/`, a.metaTitle, a.metaDescription);
}

export default async function ArticlesIndexPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const a = dict.articles;
  const pageUrl = `${SITE_URL}${localePath(locale)}articles/`;
  const homeUrl = `${SITE_URL}${localePath(locale)}`;

  const jsonLd = [
    breadcrumbList([
      { name: dict.common.home, url: homeUrl },
      { name: a.indexTitle, url: pageUrl },
    ]),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
        <p className="mb-6 text-sm">
          <Link
            href={`/${locale}/`}
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            ← {dict.vs.back}
          </Link>
        </p>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{a.indexH1}</h1>
        <p className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
          {a.indexIntro}
        </p>

        <ul className="mt-8 flex flex-col gap-4">
          {ARTICLES.map((article) => {
            const entry = getArticleContent(article, locale);
            return (
              <li key={article.slug}>
                <Link
                  href={`/${locale}/articles/${article.slug}/`}
                  className="group block rounded-xl border border-zinc-200 bg-white px-5 py-4 transition-colors hover:border-blue-300 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-blue-700"
                >
                  <h2 className="font-semibold text-zinc-800 group-hover:text-blue-700 dark:text-zinc-100 dark:group-hover:text-blue-400">
                    {entry.h1}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400">
                    {entry.metaDescription}
                  </p>
                  <span className="mt-2 inline-block text-sm font-medium text-blue-600 dark:text-blue-400">
                    {a.readArticle} →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
