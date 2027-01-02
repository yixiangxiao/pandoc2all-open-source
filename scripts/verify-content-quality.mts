import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {createRequire} from "node:module";
import {assertEditorialAdmission} from "../lib/qualityAdmission";
import {FORWARD_TASKS,PRINT_TASKS} from "../lib/qualityWorkflows";
import {articleEvidence} from "../lib/articleEvidence";
import {ARTICLES,readingMinutes} from "../lib/articles";
import {locales} from "../i18n/config";
import {SITE_URL} from "../lib/seo";
assertEditorialAdmission();
const sitemap=createRequire(import.meta.url)("../app/sitemap.ts").default as ()=>{url:string;alternates?:{languages?:Record<string,string>}}[];
const entries=sitemap(), byLang=new Map<string,number>(), docs=new Map<string,string>(),ids=new Map<string,Set<string>>();
const classes:Record<string,string[]>={home:[""],workspace:["pandoc","docx-editor","markdown-editor"],format:["to-markdown","to-html","to-rst","to-latex","from-markdown","latex-to-word","extract-word-images","word-to-rag","pdf-to-markdown","image-to-markdown","excel-to-markdown","markdown-to-pdf","pdf-to-docx","pdf-to-html"],scenario:["chatgpt-to-pdf","claude-to-pdf","resume-to-pdf","report-to-pdf","word-to-obsidian","word-to-notion","word-to-github-readme","word-to-hugo"],comparison:["vs/pandoc","vs/cloudconvert"],reference:["guide","articles"],trust:["privacy","terms","about","contact","verify"]};
const counts:Record<string,number>={};let links=0,tasks=0,evidence=0;
const getFile=(url:string)=>path.join("out",decodeURIComponent(new URL(url).pathname).replace(/^\/+/, ""),"index.html");
const decode=(v:string)=>v.replace(/&amp;/g,"&").replace(/&#x27;/g,"'").replace(/&quot;/g,'"');
const keys=new Set(entries.map(e=>e.url));
for(const e of entries){
 const page=getFile(e.url),html=fs.readFileSync(page,"utf8");docs.set(e.url,html);ids.set(e.url,new Set(Array.from(html.matchAll(/\bid="([^"]+)"/g),m=>decode(m[1]))));
 const [lang,...parts]=new URL(e.url).pathname.split("/").filter(Boolean),slug=parts.join("/");
 byLang.set(lang,(byLang.get(lang)||0)+1);
 const type=slug.startsWith("articles/")?"article":Object.keys(classes).find(k=>classes[k].includes(slug));
 assert.ok(type,"Classify the new URL before publishing: "+e.url);counts[type]=(counts[type]||0)+1;
 const main=html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];assert.ok(main,e.url+" missing main");
 assert.equal((main.match(/<h1\b/g)||[]).length,1,e.url+" needs one h1");
 assert.ok(html.includes('lang="'+lang+'"'),e.url+" lang");
 assert.equal(Object.keys(e.alternates?.languages??{}).filter(x=>x!=="x-default").length,locales.length,e.url+" alternates");
 for(const u of Object.values(e.alternates?.languages??{}))assert.ok(keys.has(u),"no alternate to unindexed page");
 if((FORWARD_TASKS as readonly string[]).includes(slug)||(PRINT_TASKS as readonly string[]).includes(slug)){
  assert.ok(main.includes('data-task-example="'+slug+'"'),e.url+" must offer task-specific exercise");
  assert.ok(main.includes('type="file"')||main.includes("<textarea"),e.url+" no operation"); tasks++;
 }
 const locale=lang as typeof locales[number];
 const cases:Record<string,[string,string]>={
  "pdf-to-markdown":["mixed-pdf","order-mixed.pdf"],
  "image-to-markdown":["image-to-markdown","order-scan.png"],
  "word-to-rag":["word-to-rag","workflow-"+lang+".docx"],
  "extract-word-images":["extract-word-images","workflow-"+lang+".docx"],
 };
 if(cases[slug]){
  const [exercise,name]=cases[slug];
  assert.ok(main.includes('data-task-example="'+exercise+'"') && main.includes('href="/examples/'+name+'"'),e.url+" missing exercise");
 }
 if(slug==="image-to-markdown"){
  assert.ok(main.includes('<option value="code">'),e.url+" missing code screenshot layout");
  const sample=fs.readFileSync("out/examples/code-python.png");
  assert.equal(sample.readUInt32BE(0),0x89504e47,"missing code practice PNG");
 }
 if(type==="comparison"||slug==="guide"||slug==="verify"){
  assert.ok(main.includes('data-word-practice="'+lang+'"')&&main.includes('href="/examples/stock-'+lang+'.docx"'),e.url);
 }
 if(slug==="articles"){
  for(const a of ARTICLES)assert.ok(main.includes('href="/'+lang+'/articles/'+a.slug+'/"'),e.url+" missing "+a.slug);
 }
 if(type==="article"){
  const a=ARTICLES.find(a=>"articles/"+a.slug===slug);assert.ok(a,e.url);
  assert.ok(main.includes('href="/'+lang+(a.ctaPath??"/pandoc/")+'"'),e.url+" missing destination");
  assert.ok(main.includes('data-reading-minutes="'+readingMinutes(a[locale])+'"'),e.url+" reading time");
  assert.ok(main.includes('href="#evidence"')&&main.includes('href="/'+lang+'/about/"'),e.url+" practice and maintainer");
  for(const [i] of a[locale].sections.entries())assert.ok(main.includes('href="#section-'+(i+1)+'"'),e.url+" table of contents");
  const data=articleEvidence(a.slug,lang as typeof locales[number]);assert.ok(data,e.url);
  assert.ok(main.includes('data-article-evidence="'+a.slug+'"')&&main.includes("<time"),e.url+" no visible evidence/date");
  for(const f of data.files){assert.ok(main.includes('href="/examples/'+f+'"')&&fs.statSync(path.join("out","examples",f)).size>0,e.url+" broken evidence "+f)}
  assert.ok(main.includes(data.reference),e.url+" official source absent");evidence++;
 }
}
for(const [url,html] of docs){
 for(const m of html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)){
  const loc=new URL(decode(m[1]),url);if(loc.origin!==SITE_URL)continue;
  if(loc.protocol!=="http:"&&loc.protocol!=="https:")continue;
  const clean=SITE_URL+loc.pathname;
  const rel=decodeURIComponent(loc.pathname).replace(/^\/+/,"");const file=path.join("out",rel);
  assert.ok(fs.existsSync(path.join(file,"index.html")) || (fs.existsSync(file)&&fs.statSync(file).isFile()) || fs.existsSync(file+".html"),url+" dead link "+loc.pathname);
  if(loc.hash&&ids.has(clean))assert.ok(ids.get(clean)!.has(decodeURIComponent(loc.hash.slice(1))),url+" broken anchor "+loc.hash);
  links++;
 }
}
assert.equal(tasks,90,"90 existing task landing pages must remain");
assert.equal(evidence,ARTICLES.length*locales.length);
assert.equal(keys.size,330,"Do not remove existing pages without explicit review; approve and update the baseline when the URL set is intentionally revised.");
console.log(JSON.stringify({pages:keys.size,byLang:Object.fromEntries(byLang),categories:counts,taskPages:tasks,articleEvidencePages:evidence,internalLinks:links}));
