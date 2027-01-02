import Link from "next/link";
import Image from "next/image";
import { LICENSE_DOCUMENT } from "./LegalLinks";
import { articleEvidence } from "@/lib/articleEvidence";
import { qualityCopy } from "@/lib/qualityWorkflows";
import type { Locale } from "@/i18n/config";
import inventory from "@/i18n/wordExample.json";
import { getDictionary } from "@/i18n/getDictionary";

export function WordPractice({locale, preview = false}: {locale: Locale; preview?: boolean}) {
  const example = inventory[locale];
  const base = "/examples/stock-" + locale;
  return (
    <section data-word-practice={locale} className="mt-6 rounded-xl border border-zinc-200 p-4 dark:border-zinc-700">
      <h2 className="text-lg font-semibold">{example.title}</h2>
      {preview && (
        <>
          <p className="mt-2 text-sm leading-relaxed">{example.note}</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 text-sm">
              <p className="text-lg font-bold">{example.name}</p>
              <p className="my-2 font-bold text-blue-700 dark:text-blue-300">{example.fake}</p>
              <table className="w-full text-left [&_td]:py-1 [&_tr]:border-b [&_tr]:border-zinc-300 dark:[&_tr]:border-zinc-700">
                <thead><tr><th>{example.item}</th><th>{example.qty}</th></tr></thead>
                <tbody>
                  <tr><td>{example.a}</td><td>12</td></tr>
                  <tr><td>{example.b}</td><td>3</td></tr>
                </tbody>
              </table>
            </div>
            <pre tabIndex={0} aria-label={example.markdown} className="overflow-x-auto rounded-lg bg-zinc-100 p-3 text-xs leading-5 dark:bg-zinc-900"><code>{example.preview}</code></pre>
          </div>
        </>
      )}
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">{qualityCopy(locale).ui[4]}</p>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-blue-700 underline dark:text-blue-300">
        <a download href={base + ".docx"}>{example.word} (.docx)</a>
        <a download href={base + ".md"}>{example.markdown} (.md)</a>
        <Link href={"/" + locale + "/to-markdown/"}>{getDictionary(locale).targetPages.markdown.hero.title} →</Link>
      </div>
    </section>
  );
}

export default function ArticleEvidence({slug,locale}:{slug:string;locale:Locale}){
 const ev=articleEvidence(slug,locale); if(!ev)return null;
 const u=qualityCopy(locale).ui;
 return <section id="evidence" data-article-evidence={slug} className="mt-8 scroll-mt-28 min-w-0 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900 sm:p-5">
   <h2 className="text-lg font-semibold">{u[12]}</h2>
   <p className="mt-3 leading-relaxed">{ev.text}</p>
   <p className="mt-2 text-sm text-zinc-500">{u[4]}</p>
   <h3 className="mt-3 font-medium">{u[13]}</h3>
   {ev.files.includes("inventory-figure.png")&&<Image src="/examples/inventory-figure.png" alt="12 / 3" width={480} height={220} className="mt-3 h-auto max-w-full rounded-lg" loading="lazy"/>}
   {ev.files.includes("order-scan.png")&&<Image src="/examples/order-scan.png" alt="ITEM QTY / PAPER 3 / PENS 7" width={720} height={380} className="mt-3 h-auto max-w-full rounded-lg" loading="lazy"/>}
   <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">{ev.files.map(file=><li key={file}><a className="break-all text-blue-700 underline dark:text-blue-300" href={"/examples/"+file} download>{file}</a></li>)}</ul>
   <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-blue-700 dark:text-blue-300">
     <a href={ev.reference} target="_blank" rel="noopener noreferrer" className="break-words underline">{ev.label}</a>
     <a href={LICENSE_DOCUMENT} className="break-all underline">{u[14]} · scripts/{ev.test}</a>
     <Link href={"/"+locale+"/contact/"} className="underline">{u[15]}</Link>
   </div>
 </section>
}
