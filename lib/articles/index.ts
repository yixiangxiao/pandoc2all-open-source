// 文章注册表：10 篇 en+zh 双语原创文章，shape 对齐 Dictionary["guide"]，
// 直接喂给 ArticlePage 渲染（JSON-LD 由 ArticlePage 内置）。
import type { Dictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";

/** 文章内容结构与 guide 页一致，复用 ArticlePage 渲染 */
export type ArticleContent = Dictionary["guide"];

/**
 * 文章注册表项。en 为回退基准（必填），其余语言可选——
 * 新增语言时只需补译对应字段，未译语言自动回退 en 内容。
 */
export type ArticleFile = {
  slug: string;
  en: ArticleContent;
  /** CTA 目的地（站内相对路径，如 "/pdf-to-markdown/"）；缺省 /pandoc/ */
  ctaPath?: string;
  /** 文章原始发布日期（ISO 8601）—— Article schema + sitemap 共用 */
  datePublished?: string;
  /** 文章最后实质性修改日期（ISO 8601）；缺省则 sitemap 用 datePublished */
  dateModified?: string;
} & Partial<Record<Locale, ArticleContent>>;

import { article as obsidianImagePaths } from "./obsidian-image-paths";
import { article as batchAcademicPapers } from "./batch-academic-papers-apa";
import { article as wordToMarkdownMigration } from "./word-to-markdown-migration-guide";
import { article as gfmVsCommonmark } from "./gfm-vs-commonmark";
import { article as markdownToWordTemplate } from "./markdown-to-word-template";
import { article as mammothVsPandoc } from "./mammoth-vs-pandoc-wasm";
import { article as browserPrivacy } from "./browser-file-conversion-privacy";
import { article as cloudVsLocal } from "./cloud-vs-local-conversion";
import { article as pandocCslCitations } from "./pandoc-csl-citations-browser";
import { article as pandocLuaFilter } from "./pandoc-lua-filter-word-headings";
import { article as pdfToMarkdownGuide } from "./pdf-to-markdown-guide";
import { article as pdfMarkdownForLlm } from "./pdf-markdown-for-llm";
import { article as extractTablesPdf } from "./extract-tables-pdf-to-markdown";
import { article as scannedPdfVsText } from "./scanned-pdf-vs-text-pdf";
import { article as pdfToDocxHtmlRoundtrip } from "./pdf-to-docx-html-roundtrip";
import { article as freeLocalOcr } from "./free-local-ocr-image-to-markdown";
import { article as markdownToPdfNoLatex } from "./markdown-to-pdf-without-latex";
import { article as xlsxPipeTables } from "./xlsx-to-markdown-pipe-tables";
import { article as pandocAlternatives } from "./pandoc-alternatives";
import { article as docxToMarkdownForRag } from "./docx-to-markdown-for-rag";

/** 顺序即文章索引页展示顺序（末尾 4 篇 PDF 系列相邻，Related 推荐自然互链） */
export const ARTICLES: readonly ArticleFile[] = [
  obsidianImagePaths,
  wordToMarkdownMigration,
  gfmVsCommonmark,
  batchAcademicPapers,
  markdownToWordTemplate,
  mammothVsPandoc,
  browserPrivacy,
  cloudVsLocal,
  pandocCslCitations,
  pandocLuaFilter,
  pdfToMarkdownGuide,
  pdfMarkdownForLlm,
  extractTablesPdf,
  scannedPdfVsText,
  pdfToDocxHtmlRoundtrip,
  freeLocalOcr,
  markdownToPdfNoLatex,
  xlsxPipeTables,
  pandocAlternatives,
  docxToMarkdownForRag,
];

export function getArticleBySlug(slug: string): ArticleFile | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

/**
 * 获取指定语言的文章内容；未翻译时回退到 en。
 * 保持页面可访问并生成自引用 hreflang，留待后续补译。
 */
export function getArticleContent(
  a: ArticleFile,
  locale: Locale
): ArticleContent {
  const localized = (a as Partial<Record<Locale, ArticleContent>>)[locale];
  return localized ?? a.en;
}
