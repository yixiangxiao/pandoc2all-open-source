// 文章索引页（服务端组件，纯静态）。按使用场景分类。
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/Seo/JsonLd";
import { getDictionary } from "@/i18n/getDictionary";
import { locales } from "@/i18n/config";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata, SITE_URL, localePath } from "@/lib/seo";
import { breadcrumbList } from "@/lib/jsonld";
import { ARTICLE_GROUPS, getArticleContent, readingMinutes } from "@/lib/articles";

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

        <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-blue-700 underline dark:text-blue-300" aria-label={a.toc}>
          {a.topics.map((title, i) => <a key={title} href={"#topic-" + i}>{title}</a>)}
        </nav>

        {ARTICLE_GROUPS.map((group, i) => (
          <section className="mt-10 scroll-mt-28" key={a.topics[i]} id={"topic-" + i}>
            <h2 className="text-xl font-bold tracking-tight">{a.topics[i]}</h2>
            <ul className="mt-3 divide-y divide-zinc-200 border-t border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
              {group.map(article => {
                const entry = getArticleContent(article, locale);
                const date = article.dateModified ?? article.datePublished;
                return (
                  <li key={article.slug}>
                    <Link href={"/" + locale + "/articles/" + article.slug + "/"} className="group block py-5">
                      <h3 className="font-semibold text-blue-700 group-hover:underline dark:text-blue-300">{entry.h1}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">{entry.metaDescription}</p>
                      <span className="mt-2 inline-block text-xs text-zinc-500 dark:text-zinc-400">
                        <time dateTime={date}>{date.slice(0, 10)}</time> · {a.readingTime.replace("{n}", String(readingMinutes(entry)))}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
