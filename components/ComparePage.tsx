import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import JsonLd from "@/components/Seo/JsonLd";
import type { Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/getDictionary";
import { SITE_URL, localePath } from "@/lib/seo";
import { staticPageLastmod } from "@/lib/seo/sitemapLastmod";
import { qualityCopy } from "@/lib/qualityWorkflows";
import { WordPractice } from "./ArticleEvidence";
import { articleSchema, breadcrumbList } from "@/lib/jsonld";

export type VsEntry = Dictionary["vs"]["pandoc"];

/** 对比评测内容页（服务端渲染，纯静态 SEO 页） */
export default function ComparePage({
  entry,
  locale,
  slug,
  back,
}: {
  entry: VsEntry;
  locale: Locale;
  /** 相对路径段，如 "vs/pandoc" 或 "vs/cloudconvert" */
  slug: string;
  back: string;
}) {
  const pageUrl = `${SITE_URL}${localePath(locale)}${slug}/`;
  const homeUrl = `${SITE_URL}${localePath(locale)}`;
  const updated = staticPageLastmod("/" + slug + "/").toISOString().slice(0, 10);
  const dict = getDictionary(locale);
  const ui = qualityCopy(locale).ui;
  const references = slug === "vs/pandoc" ? [
    ["Pandoc Manual", "https://pandoc.org/MANUAL.html"],
  ] : [
    ["CloudConvert · " + dict.vs.cloudconvert.sources[0], "https://cloudconvert.com/security"],
    ["CloudConvert · " + dict.vs.cloudconvert.sources[1], "https://cloudconvert.com/pricing"],
    ["CloudConvert · DOC → DOCX", "https://cloudconvert.com/doc-to-docx"],
  ];

  const jsonLd = [
    articleSchema({
      headline: entry.h1,
      description: entry.metaDescription,
      pageUrl,
      locale,
      dateModified: updated,
      publisherName: "Word→MD",
      publisherUrl: `${SITE_URL}${localePath(locale)}`,
    }),
    breadcrumbList([
      { name: getDictionary(locale).common.home, url: homeUrl },
      { name: entry.linkTitle, url: pageUrl },
    ]),
  ];

  return (
    <>
      {jsonLd.map((data, i) => (
        <JsonLd key={i} data={data} />
      ))}

      <main id="main" className="mx-auto min-w-0 w-full max-w-3xl flex-1 px-4 py-10 [overflow-wrap:anywhere]">
        <p className="mb-6 text-sm">
          <Link
            href={`/${locale}/`}
            className="text-blue-600 hover:underline dark:text-blue-400"
          >
            ← {back}
          </Link>
        </p>

        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {entry.h1}
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          <Link href={`/${locale}/about/`} className="underline">{ui[16]}</Link> · {ui[10]} <time dateTime={updated}>{updated}</time>
        </p>
        {entry.intro.map((p, i) => (
          <p key={i} className="mt-4 leading-relaxed text-zinc-600 dark:text-zinc-400">
            {p}
          </p>
        ))}

        <div className="mt-8 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {entry.table.head.map((h, i) => (
                  <th
                    key={i}
                    className="border border-zinc-200 bg-zinc-50 px-3 py-2 text-left font-semibold dark:border-zinc-700 dark:bg-zinc-800/60"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {entry.table.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className={`border border-zinc-200 px-3 py-2 align-top dark:border-zinc-700 ${
                        j === 0 ? "font-medium" : ""
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {entry.sections.map((s, si) => (
          <section key={s.h2} className="mt-8">
            <h2 className="text-xl font-bold tracking-tight">{s.h2}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-3 leading-relaxed text-zinc-600 dark:text-zinc-400">
                {p}
              </p>
            ))}
            {si === 0 && slug === "vs/pandoc" && (
              <pre tabIndex={0} className="mt-3 overflow-x-auto rounded-lg bg-zinc-100 p-3 text-sm dark:bg-zinc-900"><code>{`pandoc stock-${locale}.docx -t gfm -o check.md`}</code></pre>
            )}
            {si === 0 && <WordPractice locale={locale}/>}
          </section>
        ))}

        <section className="mt-8">
          <h2 className="font-semibold">{ui[12]}</h2>
          <ul className="mt-2 space-y-2 text-sm text-blue-700 underline dark:text-blue-300">
            {references.map(([name, href]) => <li key={href}><a href={href} rel="noreferrer">{name}</a></li>)}
            <li><Link href={`/${locale}/verify/`}>{dict.verify.linkTitle}</Link></li>
            <li><Link href={`/${locale}/contact/`}>{ui[15]}</Link></li>
          </ul>
        </section>
        <AdSlot slot="compare-inline" className="mt-8" />
        <p className="mt-10">
          <Link
            href={`/${locale}/`}
            className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            {entry.cta}
          </Link>
        </p>
      </main>
    </>
  );
}
