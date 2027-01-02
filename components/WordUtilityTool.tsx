"use client";
import {useEffect,useRef,useState} from "react";
import {wordAdvanced} from "@/i18n/wordAdvanced";
import WorkflowExample from "./WorkflowExample";
import {DEFAULT_OPTIONS,type ImageAsset} from "@/lib/types";
import {MAX_WORD_FILES,MAX_WORD_BYTES,extractOriginalWordImages,loadWordPackage,uniqueSource,originalImageZip,chunkWordMarkdown,chunksJsonl,ragZip,type OriginalWordImage,type RagChunk} from "@/lib/converter/wordUtilities";
import {acquirePandocWorker,releasePandocWorker,convertInPandocWorker} from "@/lib/worker/pandocWorkerClient";
function save(blob:Blob,name:string){const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);}
function Preview({image}:{image:OriginalWordImage}){
 const ref=useRef<HTMLImageElement>(null);
 const supported=/^image\/(png|jpeg|gif|webp|bmp)$/i.test(image.type);
 useEffect(()=>{
   const element=ref.current;
   if(!element || !supported)return;
   const src=URL.createObjectURL(new Blob([image.data],{type:image.type}));
   element.src=src;
   return ()=>URL.revokeObjectURL(src);
 },[image,supported]);
 return supported?<img ref={ref} alt={image.name} loading="lazy" className="h-24 w-full rounded bg-zinc-50 object-contain"/>:null;
}
type Result={id:string;name:string;images:OriginalWordImage[];chunks:RagChunk[];resources:ImageAsset[];error?:boolean;notes?:string[]};
export default function WordUtilityTool({locale,kind}:{locale:string;kind:"images"|"rag"}){
 const ui=wordAdvanced(locale),input=useRef<HTMLInputElement>(null);
 const [files,setFiles]=useState<File[]>([]),[results,setResults]=useState<Result[]>([]);
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[target,setTarget]=useState(1800);
 const [done,setDone]=useState(0),[drag,setDrag]=useState(false);
 const [loadingSample,setLoadingSample]=useState(false);
 const select=(list:File[])=>{
   if(busy||loadingSample)return;
   if(!list.length||list.length>MAX_WORD_FILES||list.some(f=>!f.size||!/\.docx$/i.test(f.name))||list.reduce((n,f)=>n+f.size,0)>MAX_WORD_BYTES){setError(ui.fileLimit);return;}
   setFiles(list);setResults([]);setError("");setDone(0);
 };
 const run=async(batch=files)=>{
   if(busy||!batch.length)return;
   setFiles(batch);
   setBusy(true);setError("");setDone(0);setResults([]);
   const used=new Set<string>(),out:Result[]=[];
   if(kind==="rag")acquirePandocWorker();
   try{
     for(const file of batch){
       const result:Result={id:uniqueSource(file.name,used),name:file.name,images:[],chunks:[],resources:[]};
       try{
         const data=await file.arrayBuffer();
         if(kind==="images")result.images=await extractOriginalWordImages(data);
         else{
           await loadWordPackage(data);
           const converted=await convertInPandocWorker(file.name,data,{...DEFAULT_OPTIONS,llmOptimize:true,trackChanges:"accept"});
           result.chunks=chunkWordMarkdown(converted.markdown,file.name,result.id,target);
           result.resources=converted.images;result.notes=converted.messages;
         }
       }catch{result.error=true;}
       out.push(result);setResults([...out]);setDone(out.length);
     }
     if(out.some(r=>r.error))setError(ui.partial);
   }finally{if(kind==="rag")releasePandocWorker();setBusy(false);}
 };
 const chunkCount=results.reduce((n,r)=>n+r.chunks.length,0),imageCount=results.reduce((n,r)=>n+r.images.length,0);
 const download=async()=>{
   try{setBusy(true);
     if(kind==="images")save(await originalImageZip(results),"word-images.zip");
     else save(await ragZip(results.map(r=>({id:r.id,chunks:r.chunks,images:r.resources}))),"word-knowledge.zip");
   }catch{setError(ui.actionFailed);}finally{setBusy(false);}
 };
 const button="max-w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-medium break-words dark:border-zinc-700 disabled:opacity-40";
 return <section className="space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
   <div className={"rounded-xl border-2 border-dashed p-5 text-center "+(drag?"border-blue-500":"border-zinc-300 dark:border-zinc-700")} onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);select(Array.from(e.dataTransfer.files));}}>
     <input ref={input} accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" type="file" multiple className="hidden" onChange={e=>{select(Array.from(e.target.files??[]));e.target.value="";}}/>
     <button type="button" disabled={busy||loadingSample} className="rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white disabled:opacity-40" onClick={()=>input.current?.click()}>{ui.choose}</button>
     <div className="mt-2 text-xs text-zinc-500">{ui.fileLimit}</div>
     {files.length>0&&<ul className="mt-3 space-y-1 text-left text-sm">{files.map((f,i)=><li key={i} className="break-all">{f.name} · {(f.size/1024).toFixed(1)} KB</li>)}</ul>}
   </div>
   {!files.length && <WorkflowExample locale={locale} slug={kind==="rag"?"word-to-rag":"extract-word-images"} onLoading={setLoadingSample} onFile={run} disabled={busy}/>}
   {kind==="rag"&&<label className="grid max-w-sm gap-1 text-sm">{ui.chunkSize}<input type="number" min={300} max={12000} step={100} value={target} disabled={busy||loadingSample} onChange={e=>setTarget(Number(e.target.value))} className="min-w-0 rounded border p-2 dark:bg-zinc-800"/></label>}
   <div className="flex flex-wrap gap-2"><button className={button+" bg-blue-600 text-white"} disabled={busy||!files.length} onClick={()=>void run()}>{busy?ui.processing:kind==="rag"?ui.prepare:ui.extract}</button>
     <button className={button} disabled={busy||!(imageCount||chunkCount)} onClick={()=>void download()}>{ui.zip}</button>
     {kind==="rag"&&<button className={button} disabled={busy||!chunkCount} onClick={()=>save(new Blob([chunksJsonl(results.flatMap(r=>r.chunks))],{type:"application/x-ndjson;charset=utf-8"}),"chunks.jsonl")}>{ui.jsonl}</button>}
   </div>
   {busy&&<progress className="w-full" value={done} max={files.length||1}/>}
   {error&&<p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>}
   {results.length>0&&<p role="status" className="text-sm">{ui.ready.replace("{n}",String(kind==="rag"?chunkCount:imageCount))}</p>}
   {results.map(r=><div key={r.id} className="space-y-2 rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
     <h2 className="break-all font-semibold">{r.name}</h2>
     {r.error?<p className="text-sm text-red-600">{ui.actionFailed}</p>:kind==="images"?
       r.images.length?<div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{r.images.map(image=><div key={image.name} className="min-w-0 rounded border p-2 dark:border-zinc-700"><Preview image={image}/><p className="break-all text-sm">{image.name}</p><p className="text-xs text-zinc-500">{image.type} · {(image.data.byteLength/1024).toFixed(1)} KB</p><button className={button+" mt-2"} onClick={()=>save(new Blob([image.data],{type:image.type}),image.name)}>{ui.original}</button></div>)}</div>:<p className="text-sm">{ui.emptyImages}</p>:
       <div className="space-y-2">{r.notes?.length?<p className="break-words text-sm text-amber-700">{r.notes.join(" · ")}</p>:null}{r.chunks.map(c=><details className="rounded border border-zinc-200 p-2 dark:border-zinc-700" key={c.id}><summary className="cursor-pointer break-words text-sm"><strong>{c.index}</strong> · {c.heading.join(" / ")||r.name} · {c.characters}</summary><pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap break-words bg-zinc-50 p-2 text-xs dark:bg-zinc-800">{c.text}</pre></details>)}</div>}
   </div>)}
 </section>
}
