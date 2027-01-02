import type { Dictionary } from "@/i18n/getDictionary";
import type { Locale } from "@/i18n/config";

/** 文章内容结构与 guide 页一致，复用 ArticlePage 渲染 */
export type ArticleContent = Dictionary["guide"];

/** Every registered article has an independently readable version in every locale. */
export type ArticleFile = {
  slug: string;
  /** CTA 目的地（站内相对路径，如 "/pdf-to-markdown/"）；缺省 /pandoc/ */
  ctaPath?: string;
  /** 文章原始发布日期（ISO 8601）—— Article schema + sitemap 共用 */
  datePublished: string;
  /** 文章最后实质性修改日期（ISO 8601）；缺省则 sitemap 用 datePublished */
  dateModified?: string;
} & Record<Locale, ArticleContent>;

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


export const ARTICLE_GROUPS: readonly (readonly ArticleFile[])[] = [
  [wordToMarkdownMigration, obsidianImagePaths, markdownToWordTemplate, pandocLuaFilter, docxToMarkdownForRag],
  [scannedPdfVsText, pdfToMarkdownGuide, extractTablesPdf, freeLocalOcr, pdfToDocxHtmlRoundtrip, pdfMarkdownForLlm],
  [xlsxPipeTables, gfmVsCommonmark, pandocCslCitations, batchAcademicPapers, markdownToPdfNoLatex],
  [browserPrivacy, cloudVsLocal, mammothVsPandoc, pandocAlternatives],
];
export const ARTICLES: readonly ArticleFile[] = ARTICLE_GROUPS.flat();

export function getArticleBySlug(slug: string): ArticleFile | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export function getArticleContent(a: ArticleFile, locale: Locale): ArticleContent {
  return a[locale];
}

/** Approximate reading time for mixed prose, excluding navigation and references. */
export function readingMinutes(entry: ArticleContent): number {
  const body = [...entry.intro, ...entry.sections.flatMap(s => [s.h2, ...s.body])].join(" ");
  const characters = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu;
  const latin = body.replace(characters, " ");
  const cjk = body.match(characters)?.length ?? 0;
  const words = latin.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;
  return Math.max(1, Math.ceil(cjk / 400 + words / 220));
}
