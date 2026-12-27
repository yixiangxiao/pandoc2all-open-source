import assert from "node:assert/strict";
import fs from "node:fs";
import JSZip from "jszip";
import {createPandocInstance} from "../lib/worker/pandocWasmCore.js";
import {docxToSnapshot} from "../components/univer/import-docx.mjs";
import {snapshotToDocxBlob} from "../components/univer/export-docx.ts";

const p = await createPandocInstance(fs.readFileSync(new URL("../public/pandoc.wasm", import.meta.url)));
const latex = [
  "\\documentclass{article}", "\\begin{document}",
  "\\section{Math sample}",
  "Before $x_i^2$ after. Compare $a < b$.",
  "\\[\\frac{a+b}{c}\\quad\\sqrt[3]{z}\\]",
  "\\[\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}\\]",
  "\\[\\sum_{i=0}^{5} i\\]", "\\end{document}"
].join("\n");
const source = await p.convert({from:"latex",to:"docx","input-file":"sample.tex","output-file":"sample.docx"}, null, {"sample.tex":new Blob([latex])});
assert(source.files["sample.docx"]?.size > 1000);
const original = await JSZip.loadAsync(await source.files["sample.docx"].arrayBuffer());
const originalXml = await original.file("word/document.xml").async("string");
const snapshot = await docxToSnapshot(await source.files["sample.docx"].arrayBuffer(), {id:"math-test",title:"Math sample"});
const ranges = snapshot.body.customRanges.filter(r=>r.properties?.kind==="omml");
assert.equal(ranges.length, 5);
assert.equal(snapshot._stats.omml, 5);
assert.match(snapshot.body.dataStream, /x_[(]i[)]\^[(]2[)]/);
assert.match(snapshot.body.dataStream, /[(]a\+b[)]\/[(]c[)]/);
assert.match(snapshot.body.dataStream, /root[(]3,\s*z[)]/);
assert.match(snapshot.body.dataStream, /\[1,\s*2\];\s*\[3,\s*4\]/);
assert.match(snapshot.body.dataStream, /∑_\(/);
assert.match(snapshot.body.dataStream, /a\s*<\s*b/);
for(const r of ranges) {
  assert.equal(snapshot.body.dataStream.charCodeAt(r.startIndex),31);
  assert.equal(snapshot.body.dataStream.charCodeAt(r.endIndex),30);
  assert.equal(snapshot.body.dataStream.slice(r.startIndex+1,r.endIndex),r.properties.display);
}
const rt = await snapshotToDocxBlob(snapshot);
const round = await JSZip.loadAsync(await rt.arrayBuffer());
const roundXml = await round.file("word/document.xml").async("string");
const count = (xml,tag)=>(xml.match(new RegExp("<m:"+tag+"(?:\\s|>)","g"))||[]).length;
for(const tag of ["oMath","sSubSup","f","rad","m","nary"]) assert.equal(count(roundXml,tag),count(originalXml,tag),tag);
assert(roundXml.includes("&lt;"));
assert(!/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(roundXml));
const back = await p.convert({from:"docx",to:"latex","input-file":"round.docx"},null,{"round.docx":rt});
assert.match(back.stdout, /x_\{?i\}?\^\{?2\}?/);
assert.match(back.stdout, /\\frac/);
assert.match(back.stdout, /\\sqrt\[3\]/);
assert.match(back.stdout, /\\begin\{(?:p|b)?matrix\}/);
assert.match(back.stdout, /\\sum/);
const again = await docxToSnapshot(await rt.arrayBuffer());
assert.equal(again._stats.omml,5);
const changed=structuredClone(snapshot);
const first=ranges[0];
const text=changed.body.dataStream;
changed.body.dataStream=text.slice(0,first.startIndex+1)+"y"+text.slice(first.startIndex+2);
const changedXml=await (await JSZip.loadAsync(await (await snapshotToDocxBlob(changed)).arrayBuffer())).file("word/document.xml").async("string");
assert.equal(count(changedXml,"oMath"),4);
assert(changedXml.includes("y_(i)^(2)"));
console.log("PASS: 5 native equations, scripts/fraction/root/matrix/nary, XML escape, reimport and edited fallback");
