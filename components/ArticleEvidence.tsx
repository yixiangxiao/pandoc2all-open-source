import Link from "next/link";
import { articleEvidence } from "@/lib/articleEvidence";
import { qualityCopy } from "@/lib/qualityWorkflows";
import type { Locale } from "@/i18n/config";
export default function ArticleEvidence({slug,locale,publication}:{slug:string;locale:Locale;publication?:{datePublished?:string;dateModified?:string}}){
 const ev=articleEvidence(slug,locale); if(!ev)return null;
 const u=qualityCopy(locale).ui;
 const date=(value?:string)=>value&&<time dateTime={value}>{value.slice(0,10)}</time>;
 return <section data-article-evidence={slug} className="mt-8 min-w-0 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-700 dark:bg-zinc-900 sm:p-5">
   <h2 className="text-lg font-semibold">{u[12]}</h2>
   <dl className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-600 dark:text-zinc-300">
    <div><dt>{u[11]}</dt><dd>{u[16]}</dd></div>
    {publication?.datePublished&&<div><dt>{u[9]}</dt><dd>{date(publication.datePublished)}</dd></div>}
    {publication?.dateModified&&<div><dt>{u[10]}</dt><dd>{date(publication.dateModified)}</dd></div>}
   </dl>
   <p className="mt-3 leading-relaxed">{ev.text}</p>
   <p className="mt-2 text-sm text-zinc-500">{u[4]}</p>
   <h3 className="mt-3 font-medium">{u[13]}</h3>
   {ev.files.includes("inventory-figure.png")&&<img src="/examples/inventory-figure.png" alt="12 / 3" width={480} height={220} className="mt-3 h-auto max-w-full rounded-lg" loading="lazy"/>}
   {ev.files.includes("order-scan.png")&&<img src="/examples/order-scan.png" alt="ITEM QTY / PAPER 3 / PENS 7" width={720} height={380} className="mt-3 h-auto max-w-full rounded-lg" loading="lazy"/>}
   <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm">{ev.files.map(file=><li key={file}><a className="break-all text-blue-700 underline dark:text-blue-300" href={"/examples/"+file} download>{file}</a></li>)}</ul>
   <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm"><a href={ev.reference} target="_blank" rel="noopener noreferrer" className="break-words text-blue-700 underline dark:text-blue-300">{ev.label}</a><Link href="/open-source/" className="break-all text-blue-700 underline dark:text-blue-300">{u[14]}: {ev.test}</Link><Link href={"/"+locale+"/contact/"} className="text-blue-700 underline dark:text-blue-300">{u[15]}</Link></div>
 </section>
}
