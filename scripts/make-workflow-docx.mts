import fs from "node:fs";
import assert from "node:assert/strict";
import {createPandocInstance} from "../lib/worker/pandocWasmCore.js";
import {buildReversePandocOptions} from "../lib/converter/pandocConvert";
import JSZip from "jszip";
const base="public/examples/";
const copy=JSON.parse(fs.readFileSync("i18n/wordExample.json","utf8"));
const engine=await createPandocInstance(fs.readFileSync("public/pandoc.wasm"));
const figure=new Blob([new Uint8Array(fs.readFileSync(base+"inventory-figure.png"))],{type:"image/png"});
for(const [lang,data] of Object.entries(copy) as [string,{name:string}][]){
 const input="workflow-"+lang+".md",output="workflow-"+lang+".docx";
 const body=fs.readFileSync(base+"stock-"+lang+".md","utf8");
 const markdown="---\ntitle: "+JSON.stringify(data.name)+"\ndate: 2027-01-01\n---\n\n"+body+"\n![12 / 3](inventory-figure.png)\n";
 const r=await engine.convert(buildReversePandocOptions(input,"docx"),markdown,{"inventory-figure.png":figure});
 const blob=r.files[output];assert.ok(blob,"missing generated docx");
 const doc=await JSZip.loadAsync(await blob.arrayBuffer());
 assert.ok(Object.keys(doc.files).some(x=>x.startsWith("word/media/")));
 let xml=await doc.file("docProps/core.xml")!.async("string");
 // The sample date is fixed, not a claim about visitor documents.
 xml=xml.replace(/(<dcterms:(?:created|modified)\b[^>]*>)[^<]*(<\/dcterms:(?:created|modified)>)/g,(_,a,b)=>a+"2027-01-01T00:00:00Z"+b);
 doc.file("docProps/core.xml",xml);
 for(const e of Object.values(doc.files))e.date=new Date(Date.UTC(2027,0,1));
 fs.writeFileSync(base+output,await doc.generateAsync({type:"nodebuffer",compression:"DEFLATE"}));
}
console.log("6 illustrated localized Word files created by real Pandoc.");
