import fs from "node:fs";
import assert from "node:assert/strict";
import {createPandocInstance} from "../lib/worker/pandocWasmCore.js";
import {buildPandocOptions,convertWithWordTables,postProcessPandocResult} from "../lib/converter/pandocConvert.ts";
import {DEFAULT_OPTIONS} from "../lib/types.ts";
const root=new URL('../',import.meta.url);
const langs=JSON.parse(fs.readFileSync(new URL('i18n/wordExample.json',root),'utf8'));
const engine=await createPandocInstance(fs.readFileSync(new URL('public/pandoc.wasm',root)));
for(const [locale, copy] of Object.entries(langs)){
 const name='stock-'+locale+'.docx',url=new URL('public/examples/'+name,root), md=new URL(url.href.replace(/\.docx$/,'.md'));
 const opts=buildPandocOptions(DEFAULT_OPTIONS,name,'docx');
 const result=await convertWithWordTables(engine,opts,null,{[name]:new Blob([fs.readFileSync(url)])});
 const {markdown}=await postProcessPandocResult(result,DEFAULT_OPTIONS,{});
 assert.ok(markdown.includes('# '+copy.name.replaceAll("’","'"))&&markdown.includes('**'+copy.fake.replaceAll("’","'")+'**')&&!markdown.includes('# '+copy.fake.replaceAll("’","'")));
 assert.ok(markdown.includes(copy.a)&&markdown.includes(copy.b)&&markdown.includes('12')&&markdown.includes('3')&&markdown.includes('|'));
 if(process.argv.includes('--write'))fs.writeFileSync(md,markdown);
 else {assert.equal(markdown,fs.readFileSync(md,'utf8'));assert.equal(copy.preview,markdown.trimEnd());}
 console.log('PASS '+locale+' original DOCX → shipped Pandoc → expected Markdown');
}
import JSZip from "jszip";
const fixName="stock-en.docx", z=await JSZip.loadAsync(fs.readFileSync(new URL("public/examples/"+fixName,root)));
const old=await z.file("word/document.xml")!.async("string");
z.file("word/document.xml",old.replace("<w:t>Brass clips</w:t></w:r></w:p>","<w:t>Brass clips</w:t></w:r></w:p><w:p><w:r><w:t>Second paragraph</w:t></w:r></w:p>"));
const files={[fixName]:new Blob([new Uint8Array(await z.generateAsync({type:"nodebuffer"}))])};
const rich=await convertWithWordTables(engine,buildPandocOptions(DEFAULT_OPTIONS,fixName,"docx"),null,files);
assert.ok(rich.stdout.includes("Second paragraph") && rich.stdout.includes("Blue folders") && !rich.stdout.includes("[TABLE]"));
const custom=buildPandocOptions({...DEFAULT_OPTIONS,gfm:false},fixName,"docx");
assert.deepEqual((await convertWithWordTables(engine,custom,null,files)).stdout,(await engine.convert(custom,null,files)).stdout);
console.log("PASS multi-paragraph table content preserved; non-GFM behavior unchanged");