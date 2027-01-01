"use client";
import { useState } from "react";
import copy from "@/i18n/wordExample.json";
type Lang = keyof typeof copy;
export default function WordExample({locale, onFile}:{locale?:string;onFile:(files:File[])=>void}){
  const lang:Lang=locale && Object.hasOwn(copy,locale)?locale as Lang:"en";
  const t=copy[lang], base="/examples/stock-"+lang;
  const [busy,setBusy]=useState(false), [failed,setFailed]=useState(false);
  async function load(){
    if(busy)return;
    setBusy(true);setFailed(false);
    try{
      const res=await fetch(base+".docx",{credentials:"omit"});
      if(!res.ok)throw new Error("sample");
      const data=await res.arrayBuffer();
      if(new DataView(data).getUint32(0)!==0x504b0304)throw new Error("sample");
      onFile([new File([data],"stock-"+lang+".docx",{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"})]);
    }catch{setFailed(true)}finally{setBusy(false)}
  }
  return <section aria-label={t.title} className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-950 dark:bg-zinc-900">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">{t.title}</h3>
    <button type="button" disabled={busy} onClick={load} className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 focus-visible:outline-2 dark:text-blue-300">{busy?t.loading:t.run}</button></div>
    <details className="mt-2 text-sm"><summary className="cursor-pointer py-1 text-blue-700 dark:text-blue-300">{t.inspect}</summary>
      <p className="my-2 max-w-prose leading-relaxed">{t.note}</p>
      <pre aria-label={t.markdown} tabIndex={0} dir="ltr" className="my-3 max-w-full overflow-x-auto rounded-lg border border-blue-100 bg-white p-3 text-xs leading-5 text-zinc-800 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"><code>{t.preview}</code></pre>
      <div className="flex flex-wrap gap-x-5 gap-y-2"><a className="py-1 underline" href={base+".docx"} download>{t.word} (.docx)</a><a className="py-1 underline" href={base+".md"} download>{t.markdown} (.md)</a></div>
    </details>{failed&&<p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{t.error}</p>}
  </section>
}
