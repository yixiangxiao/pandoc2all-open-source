"use client";
import { useState } from "react";
import { forwardTask, qualityCopy } from "@/lib/qualityWorkflows";
export default function WorkflowExample({locale,slug,onFile}:{locale?:string;slug:string;onFile:(files:File[])=>void}){
 const task=forwardTask(slug,locale);
 const [busy,setBusy]=useState(false),[error,setError]=useState(false);
 if(!task)return null;
 const ui=qualityCopy(locale).ui;
 async function run(){
  if(!task||busy)return;
  setBusy(true);setError(false);
  try{
   const r=await fetch("/examples/"+task.file,{credentials:"omit"});if(!r.ok)throw Error("sample");
   const a=await r.arrayBuffer(), b=new Uint8Array(a);
   const expected=task.file.endsWith(".pdf")?[37,80,68,70]:[80,75,3,4];
   if(!expected.every((x,i)=>b[i]===x))throw Error("sample");
   onFile([new File([a],task.file,{type:task.file.endsWith(".pdf")?"application/pdf":"application/zip"})]);
  }catch{setError(true)}finally{setBusy(false)}
 }
 return <section aria-label={ui[0]} data-task-example={slug} className="min-w-0 rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900 dark:bg-zinc-900">
 <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-semibold">{ui[0]}</h2><button type="button" disabled={busy} onClick={run} className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-semibold text-blue-700 dark:text-blue-300">{ui[1]}</button></div>
 <p className="mt-2 text-sm leading-relaxed">{task.note}</p>
 <p className="mt-2 text-xs text-zinc-500">{ui[4]}</p>
 <a href={"/examples/"+task.file} download className="mt-2 inline-block break-words py-1 text-sm text-blue-700 underline dark:text-blue-300">{ui[2]} ({task.file})</a>
 {error&&<p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-300">{ui[5]}</p>}
 </section>
}
