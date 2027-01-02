import assert from "node:assert/strict";
import fs from "node:fs";
import JSZip from "jszip";
import {createPandocInstance} from "../lib/worker/pandocWasmCore.js";
import * as pdf from "@firecrawl/pdf-inspector-wasm";
import * as xlsx from "xlsx";
import {forwardTask,printTask,FORWARD_TASKS,PRINT_TASKS} from "../lib/qualityWorkflows";
import {articleEvidence} from "../lib/articleEvidence";
import {ARTICLES} from "../lib/articles";
import {DEFAULT_OPTIONS} from "../lib/types";
import {buildPandocOptions,convertWithWordTables,postProcessPandocResult,extractMetaForFile,buildPandocMarkdownSourceOptions,buildPandocXlsxOptions,buildReversePandocOptions,postProcessReverseResult,checkPdfPages} from "../lib/converter/pandocConvert";
import {buildSheetTableHtml,buildXlsxDocument} from "../lib/converter/xlsx";
import {renderFrontMatter} from "../lib/converter/frontMatter";
import {buildPrintableDocument} from "../lib/converter/pdfPrint";
import {extractOriginalWordImages,chunkWordMarkdown,chunksJsonl} from "../lib/converter/wordUtilities";
const base="public/examples/";
const langList=["en","zh","ja","de","es","fr"] as const;
const engine=await createPandocInstance(fs.readFileSync("public/pandoc.wasm"));
await pdf.default({module_or_path:new Uint8Array(fs.readFileSync("public/pdf-inspector.wasm"))});
const pdfText=pdf.processPdf(new Uint8Array(fs.readFileSync(base+"order-text.pdf")));
assert.ok(pdfText.markdown.includes("Paper")&&pdfText.markdown.includes("Pens")&&pdfText.markdown.includes("Qty")&&pdfText.markdown.includes("3")&&pdfText.markdown.includes("7"));
const scan=pdf.processPdf(new Uint8Array(fs.readFileSync(base+"order-scan.pdf")));
assert.equal((scan.markdown??"").trim(),"");
for (const profile of ["fidelity", "compact"] as const) {
  for (const [name, pages] of [["text", []], ["mixed", [2]], ["scan", [1]]] as const) {
    const bytes = new Uint8Array(fs.readFileSync(base+"order-"+name+".pdf"));
    const checked = checkPdfPages(pdf.processPdf(bytes,{profile,includePageMarkers:true}));
    assert.deepEqual(checked.pagesNeedingOcr,pages,name);
    assert.equal(checked.markdown,pdf.processPdf(bytes,{profile}).markdown ?? "",name+" unchanged export");
    if (name === "mixed") {
      assert.equal(checked.pageCount,3);
      assert.match(checked.markdown,/Dispatch 1042[\s\S]*Receipt 1042 - Total units: 10/);
      assert.doesNotMatch(checked.markdown,/PAPER|PENS/i);
    }
  }
}
assert.deepEqual(checkPdfPages({markdown:"<!-- Page 2 -->\n\nText",pageCount:3,pagesNeedingOcr:[2,3]}).pagesNeedingOcr,[1,2,3]);
const book=xlsx.read(fs.readFileSync(base+"order.xlsx"));
assert.deepEqual(book.SheetNames,["Stock","Codes"]);
const sheets=book.SheetNames.map(name=>({name,html:buildSheetTableHtml(xlsx.utils.sheet_to_json<string[]>(book.Sheets[name],{header:1,raw:false,defval:""}))}));
const xhtml=buildXlsxDocument(sheets,"all");assert.ok(xhtml.includes("0012"));
let count=0, resources=0;
for(const lang of langList){
 for(const slug of FORWARD_TASKS){
  const task=forwardTask(slug,lang)!;const opts={...DEFAULT_OPTIONS,...task.options};
  const path=base+task.file;const data=fs.readFileSync(path);
  let r;
  if(task.file.endsWith(".pdf")){
   if(opts.outputFormat==="markdown"){assert.ok(pdfText.markdown.includes("|"));count++;continue}
   r=await postProcessPandocResult(await engine.convert(buildPandocMarkdownSourceOptions(opts,"order.md"),pdfText.markdown,{}),opts,{});
  }else if(task.file.endsWith(".xlsx")){
   r=await postProcessPandocResult(await engine.convert(buildPandocXlsxOptions(opts,task.file),xhtml,{}),opts,{});
   assert.ok(r.markdown.includes("Stock")&&r.markdown.includes("Codes")&&r.markdown.includes("0012"));
  }else{
   const exactBytes=new Uint8Array(data).buffer as ArrayBuffer;
   const meta=await extractMetaForFile(task.file,exactBytes);
   r=await postProcessPandocResult(await convertWithWordTables(engine,buildPandocOptions(opts,task.file,"docx"),null,{[task.file]:new Blob([new Uint8Array(data)])}),opts,meta);
   if(slug.startsWith("word-to-")){
    if(slug==="word-to-obsidian"){
     const pictures=await extractOriginalWordImages(exactBytes);
     assert.equal(pictures.length,1);
     assert.ok(fs.readFileSync(base+"inventory-figure.png").equals(Buffer.from(pictures[0].data)));
     const ragOptions={...DEFAULT_OPTIONS,llmOptimize:true,trackChanges:"accept" as const};
     const rag=await postProcessPandocResult(await convertWithWordTables(engine,buildPandocOptions(ragOptions,task.file,"docx"),null,{[task.file]:new Blob([new Uint8Array(data)])}),ragOptions,meta);
     const chunks=chunkWordMarkdown(rag.markdown,task.file,"workflow-"+lang);
     assert.ok(chunks.some(c=>c.heading.length&&c.text.includes("12")&&c.text.includes("3")&&c.text.includes("|")));
     assert.equal(JSON.parse(chunksJsonl(chunks).split("\n")[0]).source,task.file);
    }
    assert.ok(r.images.length>=1 && /!\[.*?\]\(/.test(r.markdown),slug+" missing figure "+JSON.stringify({images:r.images.length,markdown:r.markdown,messages:r.messages}));
    assert.ok(r.markdown.includes("|"),slug);
   }
   if(slug==="word-to-hugo"){const y=renderFrontMatter(meta);assert.ok(y.startsWith("---")&&y.includes("title:")&&y.includes("date: 2027-01-01"));}
  }
  if(opts.outputFormat==="docx"){
    const z=await JSZip.loadAsync(r.binaryFile!.data);const xml=await z.file("word/document.xml")!.async("string");assert.ok(xml.includes("Paper")&&xml.includes("Pens")&&xml.includes("<w:tbl"));
  }else if(opts.outputFormat==="html"){assert.ok(r.markdown.startsWith("<!doctype html>")&&r.markdown.includes("<table"));}
  else if(opts.outputFormat==="rst"){assert.ok(/===/.test(r.markdown));}
  else if(opts.outputFormat==="latex"){assert.ok(r.markdown.includes("\\section")&&r.markdown.includes("\\begin{"));}
  count++;
 }
 for(const slug of PRINT_TASKS){
  const task=printTask(slug,lang)!;assert.equal(fs.readFileSync(base+task.file,"utf8").trimEnd(),task.text);
  const r=await postProcessReverseResult(await engine.convert(buildReversePandocOptions(task.file,"html"),task.text,{}),"html",task.file);
  assert.ok(r.markdown.includes("<h1")&&r.markdown.includes("12")===task.text.includes("12"),slug);
  const doc=buildPrintableDocument(r.markdown,task.file);assert.ok(doc.includes("<html")&&doc.includes("<h1"));
  if(slug==="claude-to-pdf"||slug==="report-to-pdf")assert.ok(r.markdown.includes("<table"));
  count++;
 }
 for(const a of ARTICLES){const e=articleEvidence(a.slug,lang);assert.ok(e&&e.text.length>20,a.slug);for(const f of e.files)assert.ok(fs.existsSync(base+f),f);assert.ok(fs.existsSync("scripts/"+e.test),e.test);assert.ok(a[lang],a.slug);resources++;}
 console.log("PASS "+lang+" fifteen real task pipelines and twenty article evidence records");
}
console.log(JSON.stringify({taskPipelines:count,articleRecords:resources,textPdf:true,scanPdf:true,mixedPdfPage:2,wordImageAndRag:true,excelTwoSheets:true}));
