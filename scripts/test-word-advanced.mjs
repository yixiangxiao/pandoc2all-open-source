import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import JSZip from "jszip";
import {createPandocInstance} from "../lib/worker/pandocWasmCore.js";
import {runWordSourceConversion} from "../lib/converter/wordSource.ts";
import {buildPandocOptions,postProcessPandocResult} from "../lib/converter/pandocConvert.ts";
import {DEFAULT_OPTIONS} from "../lib/types.ts";
import {docxToSnapshot} from "../components/univer/import-docx.mjs";
import {snapshotToDocxBlob} from "../components/univer/export-docx.ts";
import {loadWordPackage,extractOriginalWordImages,originalImageZip,chunkWordMarkdown,chunksJsonl,ragZip,uniqueSource} from "../lib/converter/wordUtilities.ts";

const p=await createPandocInstance(fs.readFileSync(new URL("../public/pandoc.wasm",import.meta.url)));
const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aXcAAAAASUVORK5CYII=","base64");
const data=png.buffer.slice(png.byteOffset,png.byteOffset+png.byteLength);
const md="# Audit manual\n\nDraft plan Draft.\n\n## Quantities\n\n| Item | Count |\n| --- | --- |\n| Paper | 3 |\n| Pencils | 7 |\n\nFormula $x_i^2$.\n\n![Local figure](assets/figure.png)\n\n## Notes\n\n"+("Long note. ".repeat(45));
const w=await runWordSourceConversion(p,"manual.md",md,"docx",undefined,{referenceStyle:"report",assets:[{path:"assets/figure.png",data}],preview:true});
const zip=await JSZip.loadAsync(w.binaryFile.data);
let xml=await zip.file("word/document.xml").async("string");
assert.match(xml,/<m:oMath/);
const images=await extractOriginalWordImages(w.binaryFile.data);assert.equal(images.length,1);
assert.deepEqual(new Uint8Array(images[0].data),new Uint8Array(data));
const used=new Set(),id1=uniqueSource("manual.docx",used),id2=uniqueSource("MANUAL.docx",used);
assert.notEqual(id1.toLowerCase(),id2.toLowerCase());
const archive=await JSZip.loadAsync(await (await originalImageZip([{id:id1,images},{id:id2,images}])).arrayBuffer());
assert(archive.file(id1+"/"+images[0].name));assert(archive.file(id2+"/"+images[0].name));
const bad=await new JSZip().file("word/media/x.png",data).generateAsync({type:"arraybuffer"});
await assert.rejects(loadWordPackage(bad),/WORD_NOT_DOCX/);

const opts={...DEFAULT_OPTIONS,outputFormat:"html",htmlStructure:"full",htmlAppearance:"reading",htmlImages:"embed"};
const html=await p.convert(buildPandocOptions(opts,"manual.docx","docx"),null,{"manual.docx":new Blob([w.binaryFile.data])});
const full=await postProcessPandocResult(html,opts,{});
assert.match(full.markdown,/<!doctype html>/i);assert.match(full.markdown,/<math/);assert.match(full.markdown,/<table/);assert.match(full.markdown,/data:image\/png;base64,/);assert.equal(full.images.length,0);
const fragment=await postProcessPandocResult(html,{...opts,htmlStructure:"fragment",htmlImages:"separate"},{});
assert.doesNotMatch(fragment.markdown,/<!doctype html>/i);assert.equal(fragment.images.length,1);

const raw=await p.convert(buildPandocOptions({...DEFAULT_OPTIONS,llmOptimize:true},"manual.docx","docx"),null,{"manual.docx":new Blob([w.binaryFile.data])});
const converted=await postProcessPandocResult(raw,DEFAULT_OPTIONS,{});
const chunks=chunkWordMarkdown(converted.markdown,"manual.docx",id1,300);
assert(chunks.find(c=>c.heading.includes("Quantities")&&c.text.includes("Paper")&&c.text.includes("Pencils")&&c.text.includes("Count")));
assert(chunks.some(c=>c.heading.includes("Notes")));
const fence=String.fromCharCode(96).repeat(3);
const code=fence+"js\n# not a title\n"+("example();\n".repeat(50))+fence;
const tricky=chunkWordMarkdown("# Heading\n\n"+code+"\n\n## Next\n\n- one\n\n  - two\n\n| A | B |\n| - | - |\n| x | y |","test.docx","test",300);
assert(tricky.some(c=>c.text.includes(code)&&c.heading.join("/") === "Heading"));
assert(tricky.some(c=>c.heading.join("/") === "Heading/Next" && c.text.includes("- one")&&c.text.includes("- two")));
assert(tricky.some(c=>c.text.includes("| A | B |")&&c.text.includes("| x | y |")));
assert.equal(chunksJsonl(chunks).trim().split("\n").map(JSON.parse).length,chunks.length);
const knowledge=await JSZip.loadAsync(await (await ragZip([{id:id1,chunks,images:converted.images}])).arrayBuffer());
assert(knowledge.file("chunks.jsonl"));assert(knowledge.file(id1+"/"+chunks[0].id+".md"));

xml=xml.replace(/<w:r(?:\s[^>]*)?>\s*<w:t(?:\s[^>]*)?>Draft plan Draft\.<\/w:t>\s*<\/w:r>/, '<w:r><w:t>Draft plan Draft.</w:t></w:r>');
// Append controlled standard OOXML revisions and comment anchors inside main document.
const extra='<w:p><w:r><w:t>Before </w:t></w:r><w:ins w:id="4" w:author="QA"><w:r><w:t>Added</w:t></w:r></w:ins><w:del w:id="5" w:author="QA"><w:r><w:delText>Removed</w:delText></w:r></w:del><w:commentRangeStart w:id="7"/><w:r><w:t> review this</w:t></w:r><w:commentRangeEnd w:id="7"/><w:r><w:commentReference w:id="7"/></w:r></w:p>';
xml=xml.replace(/<w:sectPr\b/,extra+"<w:sectPr");
zip.file("word/document.xml",xml);
zip.file("word/comments.xml",'<w:comments xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:comment w:id="7" w:author="QA"><w:p><w:r><w:t>Check value</w:t></w:r></w:p></w:comment></w:comments>');
const rel=await zip.file("word/_rels/document.xml.rels").async("string");
zip.file("word/_rels/document.xml.rels",rel.replace("</Relationships>",'<Relationship Id="rId99" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/></Relationships>'));
const revisionDoc=await zip.generateAsync({type:"arraybuffer"});
const accept=await docxToSnapshot(revisionDoc);
const reject=await docxToSnapshot(revisionDoc,{revisionMode:"reject"});
assert(accept.body.dataStream.includes("Added"));assert(!accept.body.dataStream.includes("Removed"));
assert(reject.body.dataStream.includes("Removed"));assert(!reject.body.dataStream.includes("Added"));
assert(accept._stats.ins&&accept._stats.del);
const round=await JSZip.loadAsync(await (await snapshotToDocxBlob(accept)).arrayBuffer());
assert.match(await round.file("word/comments.xml").async("string"),/Check value/);
assert.match(await round.file("word/document.xml").async("string"),/commentRangeStart w:id="[0-9]+"/);
for(const mode of ["accept","reject","all"]){
 const revOpts=buildPandocOptions({...DEFAULT_OPTIONS,trackChanges:mode},"revision.docx","docx");
 const result=await p.convert(revOpts,null,{"revision.docx":new Blob([revisionDoc])});
 assert.match(result.stdout,mode==="reject"?/Removed/:/Added/);
 if(mode==="all")assert.match(result.stdout,/Removed/);
}
if(process.env.PANDOC_QA_TMP){const temp=process.env.PANDOC_QA_TMP;fs.writeFileSync(path.join(temp,"word-advanced.docx"),Buffer.from(revisionDoc));fs.writeFileSync(path.join(temp,"manual.md"),md);fs.writeFileSync(path.join(temp,"figure.png"),png);fs.writeFileSync(path.join(temp,"paper.tex"),"\\section{Paper}\\n$x_i^2$");}
console.log("PASS: original image bytes and collision-safe ZIP, invalid package, HTML full/fragment/styles/native math/embed and separate images, real DOCX RAG chunks/JSONL/ZIP, table and fence protection, accept/reject revisions, comment export and Pandoc track modes");
