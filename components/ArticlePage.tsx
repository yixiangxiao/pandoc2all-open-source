import Link from "next/link";
import ArticleEvidence from "./ArticleEvidence";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/Seo/JsonLd";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";
import { SITE_URL, localePath, BUILD_DATE } from "@/lib/seo";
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
  /** 传入时渲染站内 footer（含法律页链接） */
  dict?: Dictionary;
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

  const jsonLd = [
    articleSchema({
      headline: entry.metaTitle,
      description: entry.metaDescription,
      pageUrl,
      locale,
      datePublished: publication?.datePublished ?? BUILD_DATE.toISOString(),
      dateModified: publication?.dateModified ?? publication?.datePublished ?? BUILD_DATE.toISOString(),
      publisherName: "Word→MD",
      publisherUrl: `${SITE_URL}${localePath(locale)}`,
    }),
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

      <main id="main" className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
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
        {entry.intro.map((p, i) => (
          <p key={i} className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
            {p}
          </p>
        ))}

        {topSlot && <div className="mt-6">{topSlot}</div>}

        {entry.sections.map((s, si) => (
          <section key={s.h2} className="mt-8">
            <h2 className="text-xl font-bold tracking-tight">{s.h2}</h2>
            {s.body.map((p, i) => (
              <p
                key={i}
                className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400"
              >
                {p}
              </p>
            ))}
            {/* 正文间广告位：第 3 节之后（原生位，长文才生效） */}
            {showAdSlots && si === 2 && <AdSlot slot="article-inline" className="mt-8" />}
          </section>
        ))}

        {slug.startsWith("articles/") && <ArticleEvidence slug={slug.slice(9)} locale={locale} publication={publication}/>}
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
