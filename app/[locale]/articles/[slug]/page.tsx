// 文章详情页：/[locale]/articles/[slug]/（服务端组件，复用 ArticlePage）。
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/ArticlePage";
import { getDictionary } from "@/i18n/getDictionary";
import { locales } from "@/i18n/config";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata } from "@/lib/seo";
import { ARTICLES, getArticleBySlug, getArticleContent } from "@/lib/articles";
import { ARTICLE_RELATED } from "@/lib/seo/internalLinks";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

// output:export 下必须显式静态化 + generateStaticParams（10 篇 × 2 语言 = 20 条）
export const dynamic = "force-static";

export function generateStaticParams() {
  return locales.flatMap((locale) => ARTICLES.map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const article = getArticleBySlug(slug);
  if (!article) return {};
  const entry = getArticleContent(article, locale);
  return pageMetadata(
    locale,
    `/${locale}/articles/${slug}/`,
    entry.metaTitle,
    entry.metaDescription
  );
}

export default async function ArticleDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const dict = getDictionary(locale);
  const entry = getArticleContent(article, locale);

  // 相关文章：优先读 ARTICLE_RELATED 显式声明，缺省回退数组下 2 篇（兼容未覆盖的新文章）
  const explicit = ARTICLE_RELATED[slug];
  const fallback = (() => {
    const idx = ARTICLES.findIndex((a) => a.slug === slug);
    return [1, 2].map((offset) => ARTICLES[(idx + offset) % ARTICLES.length].slug);
  })();
  const relatedSlugs = explicit ?? fallback;
  const related = relatedSlugs
    .map((rSlug) => {
      const r = getArticleBySlug(rSlug);
      if (!r) return null;
      return {
        href: `/${locale}/articles/${r.slug}/`,
        title: getArticleContent(r, locale).linkTitle,
      };
    })
    .filter((x): x is { href: string; title: string } => x !== null);

  return (
    <ArticlePage
      entry={entry}
      locale={locale}
      slug={`articles/${slug}`}
      back={dict.articles.back}
      backHref={`/${locale}/articles/`}
      ctaHref={`/${locale}${article.ctaPath ?? "/pandoc/"}`}
      dict={dict}
      related={related}
      publication={{ datePublished: article.datePublished, dateModified: article.dateModified }}
      showAdSlots
    />
  );
}
