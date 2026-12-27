import JSZip from "jszip";
import type { ImageAsset } from "@/lib/types";
export interface OriginalWordImage {name:string;data:ArrayBuffer;type:string;}
export interface RagChunk {id:string;source:string;sourceId:string;heading:string[];index:number;text:string;characters:number;}
export const MAX_WORD_FILES=20, MAX_WORD_BYTES=48*1024*1024;
const mime:Record<string,string>={png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",gif:"image/gif",webp:"image/webp",bmp:"image/bmp",tif:"image/tiff",tiff:"image/tiff",svg:"image/svg+xml",emf:"image/emf",wmf:"image/wmf",ico:"image/x-icon"};
export function safeFilename(name:string){return name.split(/[\\/]/).pop()!.replace(/[<>:"|?*\x00-\x1f]/g,"_").replace(/^\.+|[ .]+$/g,"")||"document";}
export function uniqueSource(name:string,used:Set<string>){
 const base=safeFilename(name).replace(/\.docx$/i,"")||"document";
 let id=base,n=2;while(used.has(id.toLowerCase()))id=base+"-"+n++;
 used.add(id.toLowerCase());return id;
}
export async function loadWordPackage(data:ArrayBuffer){
 if(!data.byteLength||data.byteLength>MAX_WORD_BYTES)throw Error("WORD_FILE_LIMIT");
 const zip=await JSZip.loadAsync(data);
 if(!zip.file("word/document.xml")||!zip.file("[Content_Types].xml"))throw Error("WORD_NOT_DOCX");
 if(zip.file(/^word\/vbaProject\.bin$/i).length)throw Error("WORD_NOT_DOCX");
 let expanded=0;
 const entries=Object.values(zip.files);
 if(entries.length>4000)throw Error("WORD_FILE_LIMIT");
 for(const item of entries){
   const original=item.unsafeOriginalName??item.name;
   if(original.split(/[\\/]/).includes(".."))throw Error("WORD_NOT_DOCX");
   const size=(item as unknown as {_data?:{uncompressedSize?:number}})._data?.uncompressedSize??0;
   expanded+=size;
   if(expanded>200*1024*1024)throw Error("WORD_FILE_LIMIT");
 }
 return zip;
}
export async function extractOriginalWordImages(data:ArrayBuffer):Promise<OriginalWordImage[]>{
 const zip=await loadWordPackage(data);
 const out:OriginalWordImage[]=[];const used=new Set<string>();
 let materialized=0;
 for(const entry of Object.values(zip.files)){
   if(entry.dir||!/^word\/media\/[^/]+$/i.test(entry.name))continue;
   const ext=entry.name.split(".").pop()!.toLowerCase();
   if(!mime[ext])continue;
   const name=safeFilename(entry.name);
   if(used.has(name.toLowerCase()))throw Error("WORD_NOT_DOCX");
   used.add(name.toLowerCase());
   const bytes=await entry.async("arraybuffer");materialized+=bytes.byteLength;
   if(materialized>MAX_WORD_BYTES*2)throw Error("WORD_FILE_LIMIT");
   out.push({name,data:bytes,type:mime[ext]});
 }
 return out.sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}));
}
export async function originalImageZip(results:Array<{id:string;images:OriginalWordImage[]}>){
 const zip=new JSZip();
 for(const r of results)for(const image of r.images)zip.file(r.id+"/"+image.name,image.data);
 return zip.generateAsync({type:"blob"});
}
type Block={text:string;heading?:{level:number;name:string}};
const fence=/^ {0,3}(`{3,}|~{3,})/;
const head=/^ {0,3}(#{1,6})[ \t]+(.+?)\s*#*\s*$/;
const protectedStart=(line:string)=>/^ {0,3}(?:[-+*]\s|\d+[.)]\s|\||\+[-=]{2,}|>)/.test(line)||/^ {4}\S/.test(line);
export function markdownBlocks(markdown:string):Block[]{
 const lines=markdown.replace(/\r\n?/g,"\n").split("\n");
 const blocks:Block[]=[];let buf:string[]=[];let open:string|undefined;let protectedBlock=false;
 const flush=()=>{const text=buf.join("\n").replace(/^\n+|\n+$/g,"");if(text.trim())blocks.push({text});buf=[];protectedBlock=false;};
 const multiRule=/^ {0,3}-{6,}\s*$/;
 const gridRule=/^ {0,3}\+(?:[-=]+\+)+\s*$/;
 for(let i=0;i<lines.length;i++){
   const line=lines[i];const f=fence.exec(line);
   if(open){buf.push(line);if(f&&f[1][0]===open[0]&&f[1].length>=open.length&&line.trim()===f[1]){open=undefined;flush();}continue;}
   if(f){flush();open=f[1];buf.push(line);continue;}
   // Pandoc multiline tables have a long top/bottom rule and blank rows.
   if(multiRule.test(line)&&!buf.length&&lines[i+1]?.trim()){
     const end=lines.findIndex((next,k)=>k>i+1&&multiRule.test(next));
     if(end>i&&lines.slice(i+1,end).some(x=>/-{3,}\s+-{3,}/.test(x))){
       blocks.push({text:lines.slice(i,end+1).join("\n")});i=end;continue;
     }
   }
   if(gridRule.test(line)){
     flush();let end=i;
     while(end+1<lines.length&&(/^\s*[|+]/.test(lines[end+1])||!lines[end+1].trim()&&/^\s*[|+]/.test(lines[end+2]??"")))end++;
     blocks.push({text:lines.slice(i,end+1).join("\n")});i=end;continue;
   }
   // Figure and other fenced divs can contain headings, blank lines, and nested captions.
   const div=/^ {0,3}(:{3,})(?:\s+\S.*)$/.exec(line);
   if(div){
     flush();let end=i;
     while(end+1<lines.length){end++;if(lines[end].trim()===div[1])break;}
     blocks.push({text:lines.slice(i,end+1).join("\n")});i=end;continue;
   }
   const h=head.exec(line);
   if(h){flush();blocks.push({text:line,heading:{level:h[1].length,name:h[2].replace(/\s+\{#[^}]*\}\s*$/,"").trim()}});continue;}
   if(!line.trim()){
      const next=lines[i+1]??"";
      if(protectedBlock&&(protectedStart(next)||/^ {2,}\S/.test(next))){buf.push(line);continue;}
      flush();continue;
   }
   if(!buf.length)protectedBlock=protectedStart(line);
   buf.push(line);
 }
 flush();return blocks;
}
export function chunkWordMarkdown(markdown:string,source:string,sourceId:string,target=1800):RagChunk[]{
 target=Math.max(300,Math.min(12000,Math.round(target)||1800));
 const chunks:RagChunk[]=[];let heading:string[]=[];let buffer:string[]=[];let length=0;
 const flush=()=>{const text=buffer.join("\n\n").replace(/^\n+|\n+$/g,"");if(text){const index=chunks.length+1;chunks.push({id:sourceId+"-"+String(index).padStart(3,"0"),source,sourceId,heading:heading.filter(Boolean),index,text,characters:text.length});}buffer=[];length=0;};
 for(const block of markdownBlocks(markdown)){
   if(block.heading){flush();heading=heading.slice(0,block.heading.level-1);heading[block.heading.level-1]=block.heading.name;}
   else if(length&&length+2+block.text.length>target&&!(buffer.length===1&&head.test(buffer[0])))flush();
   buffer.push(block.text);length+=block.text.length+2;
 }
 flush();return chunks;
}
export function chunksJsonl(chunks:RagChunk[]){return chunks.map(c=>JSON.stringify(c)).join("\n")+(chunks.length?"\n":"");}
export async function ragZip(results:Array<{id:string;chunks:RagChunk[];images:ImageAsset[]}>){
 const zip=new JSZip(),chunks=results.flatMap(r=>r.chunks);
 zip.file("chunks.jsonl",chunksJsonl(chunks));
 for(const result of results){
   const dir=zip.folder(result.id)!;
   for(const c of result.chunks)dir.file(safeFilename(c.id)+".md",c.text+"\n");
   for(const img of result.images){
     if(img.path.split(/[\\/]/).some(x=>x===".."||x===""))continue;
     dir.file(img.path,img.data);
   }
 }
 return zip.generateAsync({type:"blob"});
}
