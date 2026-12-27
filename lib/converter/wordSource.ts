import JSZip from "jszip";
import type { CitationsConfig, ImageAsset, WordSourceOptions } from "../types";
import type { PandocInstance } from "../worker/pandocWasmCore.js";
import {
  applyCitationsOptions, buildReversePandocOptions, collectImages,
  PandocFailedError, postProcessReverseResult, type PandocPipelineResult, type PandocReverseFormat,
} from "./pandocConvert";

export const WORD_ASSET_LIMIT = 48 * 1024 * 1024;
export const WORD_ASSET_COUNT = 100;
const REF = "reference.docx";
const SOURCE = "input-source.tex";
const PREVIEW = "output-preview.docx";
const reserved = new Set(["stdin", "stdout", "stderr", "warnings", REF, SOURCE, PREVIEW]);
const IMAGE_MIME: Record<string, string> = {
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
  webp: "image/webp", svg: "image/svg+xml", bmp: "image/bmp", tif: "image/tiff", tiff: "image/tiff",
};

/** Virtual relative paths only. No absolute paths, drive letters or traversal. */
export function safeWordAssetPath(name: string): string {
  const path = name.replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
  if (!path || path.length > 300 || /[\x00-\x1f:?#]/.test(path) ||
      path.split("/").some(p => !p || p === "." || p === "..") ||
      reserved.has(path.toLowerCase())) {
    throw new PandocFailedError("WORD_INVALID_ASSET");
  }
  return path;
}

export function imageType(path: string): string | undefined {
  return IMAGE_MIME[path.split(".").pop()?.toLowerCase() ?? ""];
}

export function checkedAssets(assets: WordSourceOptions["assets"] = []): Array<{ path: string; data: ArrayBuffer }> {
  if (assets.length > WORD_ASSET_COUNT) throw new PandocFailedError("WORD_ASSET_LIMIT");
  const used = new Set<string>();
  let total = 0;
  return assets.map(a => {
    const path = safeWordAssetPath(a.path);
    const key = path.toLowerCase();
    if (used.has(key) || [...used].some(p => p.startsWith(key + "/") || key.startsWith(p + "/"))) {
      throw new PandocFailedError("WORD_ASSET_CONFLICT");
    }
    used.add(key);
    total += a.data.byteLength;
    if (!a.data.byteLength || total > WORD_ASSET_LIMIT) throw new PandocFailedError("WORD_ASSET_LIMIT");
    return { path, data: a.data };
  });
}

export async function validateReferenceDoc(data: ArrayBuffer): Promise<JSZip> {
  if (data.byteLength > 20 * 1024 * 1024 || data.byteLength < 4) throw new PandocFailedError("WORD_INVALID_REFERENCE");
  try {
    const zip = await JSZip.loadAsync(data);
    if (!zip.file("[Content_Types].xml") || !zip.file("word/document.xml") ||
        !zip.file("word/styles.xml") || zip.file(/vbaProject\.bin$/i).length) throw new Error("not a reference docx");
    let uncompressed=0;
    const entries=Object.values(zip.files);
    if(entries.length>4000)throw new Error("reference has too many parts");
    for(const entry of entries){
      if((entry.unsafeOriginalName??entry.name).split(/[\\\\/]/).includes(".."))throw new Error("invalid reference path");
      uncompressed+=(entry as typeof entry & {_data?:{uncompressedSize?:number}})._data?.uncompressedSize??0;
      if(uncompressed>128*1024*1024)throw new Error("expanded reference is too large");
    }
    return zip;
  } catch (e) {
    throw new PandocFailedError("WORD_INVALID_REFERENCE", e);
  }
}

function applyRunStyle(style: string, font: string, halfPoints: number, color?: string): string {
  const tags = '<w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>' +
    (color ? '<w:color w:val="' + color + '"/>' : "") +
    '<w:sz w:val="' + halfPoints + '"/><w:szCs w:val="' + halfPoints + '"/>';
  const rpr = /<w:rPr(?:\s[^>]*)?>[\s\S]*?<\/w:rPr>|<w:rPr\s*\/>/;
  if (!rpr.test(style)) return style.replace("</w:style>", "<w:rPr>" + tags + "</w:rPr></w:style>");
  return style.replace(rpr, r => {
    if (r.endsWith("/>")) return "<w:rPr>" + tags + "</w:rPr>";
    // Preserve bold/italic attributes from Pandoc's style; add valid font, color and sizes.
    let inner = r.replace(/^<w:rPr[^>]*>/, "").replace(/<\/w:rPr>$/, "")
      .replace(/<w:(?:rFonts|sz|szCs|color)\b[^>]*\/>/g, "");
    const fontTag = '<w:rFonts w:ascii="' + font + '" w:hAnsi="' + font + '"/>';
    const sizeTag = (color ? '<w:color w:val="' + color + '"/>' : "") + '<w:sz w:val="' + halfPoints + '"/><w:szCs w:val="' + halfPoints + '"/>';
    inner = fontTag + inner + sizeTag;
    return "<w:rPr>" + inner + "</w:rPr>";
  });
}

export async function buildPresetReference(instance: PandocInstance, preset: "report" | "academic"): Promise<ArrayBuffer> {
  const seed = await instance.convert({ from: "markdown", to: "docx", "output-file": "preset-template.docx" },
    "# Template\n\nBody.\n", {});
  const buf = await seed.files["preset-template.docx"]?.arrayBuffer();
  if (!buf) throw new PandocFailedError("WORD_INVALID_REFERENCE");
  const zip = await validateReferenceDoc(buf);
  const styles = await zip.file("word/styles.xml")!.async("string");
  const font = preset === "academic" ? "Times New Roman" : "Calibri";
  const color = preset === "academic" ? "222222" : "24547A";
  const output = styles.replace(/<w:style\b[^>]*w:styleId="([^"]+)"[\s\S]*?<\/w:style>/g, (style, id: string) => {
    const heading = /^Heading([1-6])$/.exec(id);
    if (heading) return applyRunStyle(style, font, Math.max(22, 34 - Number(heading[1]) * 3), color);
    if (id === "Title") return applyRunStyle(style, font, 42, color);
    if (["Normal", "BodyText", "FirstParagraph", "Compact"].includes(id)) {
      return applyRunStyle(style, font, preset === "academic" ? 24 : 22, "222222");
    }
    return style;
  });
  zip.file("word/styles.xml", output);
  const doc = await zip.file("word/document.xml")!.async("string");
  // Reference document margins are copied by Pandoc; keep the other section settings.
  const margin = preset === "academic" ? 1440 : 1080;
  zip.file("word/document.xml", doc.replace(/<w:pgMar\b[^>]*\/>/, tag =>
    tag.replace(/w:(top|bottom|left|right)="[^"]*"/g, (_, key: string) => 'w:' + key + '="' + margin + '"')));
  return zip.generateAsync({type:"arraybuffer"});
}

function sourceImages(assets: Array<{path:string;data:ArrayBuffer}>): ImageAsset[] {
  return assets.flatMap(a => {
    const contentType = imageType(a.path);
    return contentType ? [{ ...a, contentType }] : [];
  });
}

export async function runWordSourceConversion(
  instance: PandocInstance,
  fileName: string,
  text: string,
  toFormat: PandocReverseFormat,
  citations?: CitationsConfig,
  wordSource: WordSourceOptions = {}
): Promise<PandocPipelineResult> {
  const format = wordSource.sourceFormat === "latex" ? "latex" : "markdown";
  const opts = buildReversePandocOptions(fileName, toFormat, format);
  const files: Record<string, Blob> = Object.create(null);
  const assets = checkedAssets(wordSource.assets);
  for (const a of assets) {
    if (a.path === opts["output-file"]) throw new PandocFailedError("WORD_ASSET_CONFLICT");
    files[a.path] = new Blob([a.data], { type: imageType(a.path) || "application/octet-stream" });
  }
  if(citations?.bibliography){
    const citationFiles:Record<string,Blob>=Object.create(null);
    applyCitationsOptions(opts,citations,citationFiles);
    for(const [name,blob] of Object.entries(citationFiles)){
      let target=name;
      if(files[target]){
        let i=1;
        do{target="citation-input-"+i+++"-"+name;}while(files[target]);
        if(opts.bibliography===name)opts.bibliography=target;
        if(opts.csl===name)opts.csl=target;
      }
      files[target]=blob;
    }
  }else if(format==="latex"){
    const bibs=assets.filter(a=>/\.bib$/i.test(a.path)).map(a=>a.path);
    if(bibs.length){opts.citeproc=true;opts.bibliography=bibs.length===1?bibs[0]:bibs;}
  }
  if (toFormat === "docx") {
    let reference = wordSource.referenceDoc;
    if (reference) await validateReferenceDoc(reference);
    else if (wordSource.referenceStyle === "report" || wordSource.referenceStyle === "academic") {
      reference = await buildPresetReference(instance, wordSource.referenceStyle);
    }
    if (reference) {
      files[REF] = new Blob([reference]);
      opts["reference-doc"] = REF;
    }
  }
  // A real virtual input file gives TeX includes a defined working directory.
  let stdin: string | null = text;
  if (format === "latex") {
    files[SOURCE] = new Blob([text], {type:"application/x-tex"});
    opts["input-file"] = SOURCE;
    stdin = null;
  }
  const result = await instance.convert(opts, stdin, files);
  if (/^ERROR:/m.test(result.stderr)) throw new PandocFailedError("REVERSE_FAILED: "+result.stderr.trim());
  const processed = await postProcessReverseResult(result, toFormat, fileName);
  if (!processed.binaryFile) {
    processed.images = sourceImages(assets);
  } else if (toFormat === "docx" && wordSource.preview) {
    try {
      const preview = await instance.convert({
        from:"docx", to:"html", "input-file": PREVIEW, "extract-media": ".", "html-math-method":"mathml",
      }, null, { [PREVIEW]: new Blob([processed.binaryFile.data]) });
      if (!preview.stdout.trim()) throw new Error("empty preview");
      processed.previewHtml = preview.stdout;
      processed.images = await collectImages(preview.mediaFiles);
    } catch {
      // The DOCX itself succeeded. Preview trouble must never erase that result.
      processed.messages.push("WORD_PREVIEW_FAILED");
      processed.images = [];
    }
  }
  return processed;
}

/** Read user-selected local images or a resources ZIP without extracting to disk. */
export async function readWordAssets(files: File[]): Promise<NonNullable<WordSourceOptions["assets"]>> {
  const assets: NonNullable<WordSourceOptions["assets"]> = [];
  let bytes = 0;
  const supported = (name: string) => Boolean(imageType(name)) || /\.(?:tex|latex|bib)$/i.test(name);
  for (const file of files) {
    if (file.size > WORD_ASSET_LIMIT) throw new PandocFailedError("WORD_ASSET_LIMIT");
    if (/\.zip$/i.test(file.name)) {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      for (const entry of Object.values(zip.files)) {
        if (entry.dir || !supported(entry.name)) continue;
        const candidate = entry as typeof entry & { unsafeOriginalName?: string; _data?: { uncompressedSize?: number } };
        const path = safeWordAssetPath(candidate.unsafeOriginalName || entry.name);
        const advertised = candidate._data?.uncompressedSize;
        if (typeof advertised !== "number" || advertised <= 0 || bytes + advertised > WORD_ASSET_LIMIT ||
            assets.length >= WORD_ASSET_COUNT) throw new PandocFailedError("WORD_ASSET_LIMIT");
        const data = await entry.async("arraybuffer");
        if (data.byteLength !== advertised) throw new PandocFailedError("WORD_INVALID_ASSET");
        bytes += data.byteLength;
        assets.push({path,data});
      }
    } else {
      if (!supported(file.name)) throw new PandocFailedError("WORD_INVALID_ASSET");
      if (bytes + file.size > WORD_ASSET_LIMIT || assets.length >= WORD_ASSET_COUNT) throw new PandocFailedError("WORD_ASSET_LIMIT");
      bytes += file.size;
      assets.push({path:safeWordAssetPath(file.name),data:await file.arrayBuffer()});
    }
  }
  return checkedAssets(assets);
}
