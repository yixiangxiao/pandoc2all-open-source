import Link from "next/link";
import ArticleEvidence, { WordPractice } from "./ArticleEvidence";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/Seo/JsonLd";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import { SITE_URL, localePath } from "@/lib/seo";
import { staticPageLastmod } from "@/lib/seo/sitemapLastmod";
import { readingMinutes } from "@/lib/articles";
import { qualityCopy } from "@/lib/qualityWorkflows";
import { articleSchema, breadcrumbList, howToSchema } from "@/lib/jsonld";
import { ARTICLE_TO_LANDINGS, PATH_TO_LABEL } from "@/lib/seo/internalLinks";

export type GuideEntry = Dictionary["guide"];

/** 教程/文章类内容页（服务端渲染，纯静态 SEO 页） */
export default function ArticlePage({
  entry,
  locale,
  slug,
  back,
  backHref,
  ctaHref,
  dict,
  related,
  showAdSlots,
  howTo,
  topSlot,
  publication,
}: {
  entry: GuideEntry;
  locale: Locale;
  /** 相对路径段，如 "guide" 或 "articles/xxx" */
  slug: string;
  back: string;
  /** 返回链接目标；缺省回首页 */
  backHref?: string;
  /** CTA 链接目标；缺省回到首页（contact 页传 mailto:） */
  ctaHref?: string;
  dict: Dictionary;
  /** 相关文章（文章页底部互链） */
  related?: { href: string; title: string }[];
  /** 文章页开启正文间广告位（法律页/指南页不开） */
  showAdSlots?: boolean;
  /** HowTo 结构化数据（仅 guide 页传入，见 lib/jsonld 的 howToSchema） */
  howTo?: {
    name: string;
    description: string;
    steps: { name: string; text: string }[];
  };
  /** 正文前的可选客户端区块（如 verify 页的实时请求来源自检） */
  topSlot?: React.ReactNode;
  publication?: { datePublished?: string; dateModified?: string };
}) {
  const pageUrl = `${SITE_URL}${localePath(locale)}${slug}/`;
  const homeUrl = `${SITE_URL}${localePath(locale)}`;
  const article = slug.startsWith("articles/");
  const minutes = article ? readingMinutes(entry) : 0;
  const ui = qualityCopy(locale).ui;
  const modified = article ? publication?.dateModified : staticPageLastmod("/" + slug + "/").toISOString().slice(0, 10);

  const jsonLd = [
    ...(article || slug === "guide" ? [articleSchema({
      headline: entry.h1,
      description: entry.metaDescription,
      pageUrl,
      locale,
      datePublished: publication?.datePublished,
      dateModified: modified ?? publication?.datePublished,
      publisherName: "Word→MD",
      publisherUrl: `${SITE_URL}${localePath(locale)}`,
    })] : []),
    breadcrumbList([
      { name: dict?.common.home ?? "Home", url: homeUrl },
      { name: entry.linkTitle, url: pageUrl },
    ]),
    ...(howTo ? [howToSchema({ ...howTo, pageUrl, locale })] : []),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <main id="main" className="mx-auto w-full min-w-0 max-w-3xl flex-1 px-4 py-10 [overflow-wrap:anywhere]">
        <p className="mb-6 text-sm">
          <Link
            href={backHref ?? `/${locale}/`}
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            ← {back}
          </Link>
        </p>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {entry.h1}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-600 dark:text-zinc-400">
          {slug === "about" ? ui[16] : <Link className="underline" href={`/${locale}/about/`}>{ui[16]}</Link>}
          {publication?.datePublished && <span>{ui[9]} <time dateTime={publication.datePublished}>{publication.datePublished.slice(0, 10)}</time></span>}
          {modified && <span>{ui[10]} <time dateTime={modified}>{modified.slice(0, 10)}</time></span>}
          {article && <span data-reading-minutes={minutes}>{dict.articles.readingTime.replace("{n}", String(minutes))}</span>}
        </div>
        {entry.intro.map((p, i) => (
          <p key={i} className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
            {p}
          </p>
        ))}

        {topSlot && <div className="mt-6">{topSlot}</div>}
        {(slug === "guide" || slug === "verify") && <WordPractice locale={locale} preview={slug === "guide"} />}
        {slug === "privacy" && <Link className="mt-4 inline-block text-blue-700 underline dark:text-blue-300" href={`/${locale}/verify/`}>{dict.verify.linkTitle} →</Link>}

        {article && (
          <nav aria-label={dict.articles.toc} className="mt-6 border-y border-zinc-200 py-4 text-sm dark:border-zinc-800">
            <a href="#evidence" className="font-semibold text-blue-700 underline dark:text-blue-300">{ui[13]} ↓</a>
            <details className="mt-2">
              <summary className="cursor-pointer py-1 font-medium">{dict.articles.toc}</summary>
              <ol className="mt-2 list-decimal space-y-2 pl-5">
                {entry.sections.map((s, i) => <li key={s.h2}><a className="hover:underline" href={"#section-" + (i + 1)}>{s.h2}</a></li>)}
              </ol>
            </details>
          </nav>
        )}
        {entry.sections.map((s, si) => (
          <section key={s.h2} id={"section-" + (si + 1)} className="mt-8 scroll-mt-28">
            <h2 className="text-xl font-bold tracking-tight">{s.h2}</h2>
            {s.body.map((p, i) => (
              <p
                key={i}
                className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400"
              >
                {p}
              </p>
            ))}
          </section>
        ))}

        {article && <ArticleEvidence slug={slug.slice(9)} locale={locale}/>}
        {showAdSlots && <AdSlot slot="article-inline" className="mt-8" />}
        {related && related.length > 0 && (
          <section aria-label={dict?.articles.relatedTitle ?? "Keep reading"} className="mt-10">
            <h2 className="mb-3 text-lg font-bold tracking-tight">
              {dict?.articles.relatedTitle ?? "Keep reading"}
            </h2>
            <ul className="flex flex-col gap-2">
              {related.map((r) => (
                <li key={r.href}>
                  <Link
                    href={r.href}
                    className="text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* ===== 相关工具着陆页（内链集中权重：文章 → 工具页） ===== */}
        {(() => {
          // 从 "articles/xxx" 提取纯 slug "xxx"；guide / about 等非文章页跳过
          const m = slug.match(/^articles\/(.+)$/);
          if (!m) return null;
          const articleSlug = m[1];
          const landingPaths = ARTICLE_TO_LANDINGS[articleSlug] ?? [];
          if (landingPaths.length === 0) return null;
          return (
            <section aria-label={dict?.articles.relatedToolsTitle ?? "Try the tool"} className="mt-8">
              <h2 className="mb-3 text-lg font-bold tracking-tight">
                {dict?.articles.relatedToolsTitle ?? "Try the tool"}
              </h2>
              <ul className="flex flex-col gap-2">
                {landingPaths.map((p) => {
                  const toolHref = `${localePath(locale)}${p.replace(/^\/+/, "")}`;
                  // 优先用 PATH_TO_LABEL 取本地化 label；缺失时回退 path 段
                  const label = PATH_TO_LABEL[p]
                    ? PATH_TO_LABEL[p](dict!)
                    : p.replace(/^\//, "").replace(/\/$/, "");
                  return (
                    <li key={p}>
                      <Link
                        href={toolHref}
                        className="text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })()}

        <p className="mt-10">
          {ctaHref?.startsWith("mailto:") ? (
            <a
              href={ctaHref}
              className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {entry.cta}
            </a>
          ) : (
            <Link
              href={ctaHref ?? `/${locale}/`}
              className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {entry.cta}
            </Link>
          )}
        </p>
      </main>
    </>
  );
}
