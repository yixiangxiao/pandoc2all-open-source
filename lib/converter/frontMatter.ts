import type { DocMeta } from "../types";

/** 反转义 XML 基本实体 */
function unescapeXml(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, "&");
}

/** 取第一个非空标签文本（Worker 中没有 DOMParser，正则足够稳妥） */
function pickXml(xml: string, tag: string): string | undefined {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  const v = m?.[1]?.trim();
  return v ? unescapeXml(v) : undefined;
}

/**
 * 从 docProps/core.xml 提取标题/作者/创建日期。
 */
export function parseCoreXml(xml: string): DocMeta {
  return {
    title: pickXml(xml, "dc:title"),
    author: pickXml(xml, "dc:creator"),
    created: pickXml(xml, "dcterms:created"),
  };
}

/**
 * 从 ODF meta.xml（odt 的 meta.xml）提取标题/作者/创建日期。
 * 作者回退 meta:initial-creator（dc:creator 是最后修改人）；
 * 日期回退 dc:date（meta:creation-date 优先）。
 */
export function parseOdfMetaXml(xml: string): DocMeta {
  return {
    title: pickXml(xml, "dc:title"),
    author: pickXml(xml, "dc:creator") ?? pickXml(xml, "meta:initial-creator"),
    created: pickXml(xml, "meta:creation-date") ?? pickXml(xml, "dc:date"),
  };
}

/**
 * 从 EPUB OPF（content.opf）metadata 提取标题/作者/日期。
 * 标签常带 epub 三方言属性（refines 等），pickXml 的 [^>]* 已兼容。
 */
export function parseEpubOpfXml(xml: string): DocMeta {
  return {
    title: pickXml(xml, "dc:title"),
    author: pickXml(xml, "dc:creator"),
    created: pickXml(xml, "dc:date"),
  };
}

/** YAML 字符串安全化：需要时加引号并转义 */
function yamlValue(v: string): string {
  const needsQuote = /[:#"'{}\[\],&*?|>%@`]|^\s|\s$|^\n/.test(v) || v === "";
  return needsQuote ? `"${v.replace(/"/g, '\\"')}"` : v;
}

/** 日期取 YYYY-MM-DD 部分 */
function yamlDate(v: string): string {
  const m = v.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : yamlValue(v);
}

/** 生成 YAML front matter 前缀；无可用元数据时返回空串 */
export function renderFrontMatter(meta: DocMeta | undefined): string {
  if (!meta) return "";
  const lines: string[] = [];
  if (meta.title) lines.push(`title: ${yamlValue(meta.title)}`);
  if (meta.author) lines.push(`author: ${yamlValue(meta.author)}`);
  if (meta.created) lines.push(`date: ${yamlDate(meta.created)}`);
  if (lines.length === 0) return "";
  return `---\n${lines.join("\n")}\n---\n\n`;
}
