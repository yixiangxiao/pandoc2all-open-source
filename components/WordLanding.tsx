import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";
import { wordLanding, WORD_LANDING_SLUGS, type WordLandingSlug } from "@/i18n/wordLandings";
import { SITE_URL } from "@/lib/seo";
import JsonLd from "@/components/Seo/JsonLd";
import Link from "next/link";
export function WordLanding({locale,slug,children}:{locale:Locale;slug:WordLandingSlug;children:ReactNode}){
 const page=wordLanding(locale,slug),dict=getDictionary(locale);
 return <main id="main" className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8">
 <JsonLd data={{"@context":"https://schema.org","@type":"SoftwareApplication",name:page.title,description:page.description,url:SITE_URL+"/"+locale+"/"+slug+"/",applicationCategory:"UtilitiesApplication",operatingSystem:"Web browser",inLanguage:locale,offers:{"@type":"Offer",price:"0",priceCurrency:"USD"}}}/>
 <header className="space-y-3 text-center"><h1 className="text-3xl font-bold sm:text-4xl">{page.title}</h1><p className="mx-auto max-w-2xl leading-relaxed text-zinc-600 dark:text-zinc-400">{page.intro}</p></header>
 {children}
 {slug==="latex-to-word" && <pre className="overflow-x-auto rounded-lg bg-zinc-100 p-4 text-sm dark:bg-zinc-800"><code>{String.raw`\section{Results}
The total is $x^2+\frac{1}{n}$.
\begin{tabular}{lr}
Item & Count \\
A & 3 \\
\end{tabular}`}</code></pre>}
 {page.sections.map(s=><section key={s.title} className="space-y-2"><h2 className="text-xl font-bold">{s.title}</h2><p className="leading-relaxed text-zinc-600 dark:text-zinc-400">{s.text}</p></section>)}
 <nav className="flex flex-wrap gap-4 border-t border-zinc-200 pt-4 dark:border-zinc-800"><Link className="text-blue-600 underline dark:text-blue-400" href={"/"+locale+"/from-markdown/"}>{dict.reversePage.hero.title}</Link><Link className="text-blue-600 underline dark:text-blue-400" href={"/"+locale+"/to-latex/"}>{dict.targetPages.latex.label}</Link><Link className="text-blue-600 underline dark:text-blue-400" href={"/"+locale+"/docx-editor/"}>{dict.docxEditor.hero.title}</Link>{WORD_LANDING_SLUGS.filter(s=>s!==slug).map(s=><Link key={s} className="text-blue-600 underline dark:text-blue-400" href={"/"+locale+"/"+s+"/"}>{wordLanding(locale,s).title}</Link>)}</nav>
 </main>
}
