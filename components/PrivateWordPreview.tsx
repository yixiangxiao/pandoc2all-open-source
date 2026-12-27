"use client";
import { useMemo } from "react";
import { inlineLocalImages, PREVIEW_BASE_STYLES } from "@/lib/converter/renderEnhance";
import type { ImageAsset } from "@/lib/types";

/** MathML and embedded local images; never execute source HTML or fetch external assets. */
export function privateWordDocument(html:string,images:ImageAsset[] = []) {
    const template=document.createElement("template");
    template.innerHTML=inlineLocalImages(html,images);
    template.content.querySelectorAll("script, style, link, meta, base, iframe, object, embed, form, input, button, video, audio, source").forEach(n => n.remove());
    for (const n of template.content.querySelectorAll("*")) {
      for (const a of [...n.attributes]) {
        if (/^on/i.test(a.name) || /^(srcset|href|xlink:href|style|formaction|action|poster|ping)$/i.test(a.name)) n.removeAttribute(a.name);
        if (/^src$/i.test(a.name) && !/^data:image\/(?:png|jpe?g|gif|webp|svg\+xml|bmp|tiff);base64,/i.test(a.value)) n.removeAttribute(a.name);
      }
    }
    return '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'"><style>' +
      PREVIEW_BASE_STYLES + 'math{font-size:1.1em}body{overflow-wrap:anywhere}table{max-width:100%}</style></head><body>' + template.innerHTML + '</body></html>';
}
export default function PrivateWordPreview({html, images = [], title, className}: { html: string; images?: ImageAsset[]; title: string; className?:string }) {
  const srcDoc=useMemo(()=>privateWordDocument(html,images),[html,images]);
  return <iframe title={title} sandbox="" srcDoc={srcDoc} className={className??"h-72 w-full rounded-md border border-zinc-200 bg-white dark:border-zinc-700"} />;
}
