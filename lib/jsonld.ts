/**
 * 共享 JSON-LD 结构化数据 builder。
 * 所有函数返回 plain object，直接传给 components/Seo/JsonLd 的 data prop 即可。
 */
import type { Locale } from "@/i18n/config";

// ─── BreadcrumbList ────────────────────────────────────────────────────────

export interface BreadcrumbSegment {
  /** 显示文本（已经本地化好的） */
  name: string;
  /** 完整绝对 URL（SITE_URL + 路径） */
  url: string;
}

/**
 * 生成 BreadcrumbList schema.org 结构化数据。
 * 用法：jsonld.breadcrumbList([{ name: "Home", url: ... }, { name: "ODT to MD", url: ... }])
 *
 * Google 搜索结果会显示面包屑路径，提升 CTR。
 * @see https://developers.google.com/search/docs/appearance/structured-data/breadcrumb
 */
export function breadcrumbList(
  segments: BreadcrumbSegment[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: segments.map((seg, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: seg.name,
      item: seg.url,
    })),
  };
}

// ─── Article ────────────────────────────────────────────────────────────────

export interface ArticleParams {
  headline: string;
  description: string;
  pageUrl: string;
  locale: Locale;
  /** ISO 8601 日期字符串；可选，省略则不带 */
  datePublished?: string;
  /** ISO 8601 日期字符串；可选 */
  dateModified?: string;
  /** 作者名；可选 */
  authorName?: string;
  /** 站点名（Organization），用于 publisher 字段 */
  publisherName?: string;
  publisherUrl?: string;
}

/**
 * 生成 Article schema.org 结构化数据。
 * 适用于教程页（guide）和对比评测页（vs）。
 *
 * @see https://developers.google.com/search/docs/appearance/structured-data/article
 */
export function articleSchema(
  p: ArticleParams
): Record<string, unknown> {
  const article: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: p.headline,
    description: p.description,
    url: p.pageUrl,
    inLanguage: p.locale,
  };

  if (p.datePublished) article.datePublished = p.datePublished;
  if (p.dateModified) article.dateModified = p.dateModified;
  if (p.authorName) {
    article.author = { "@type": "Organization", name: p.authorName };
  }
  if (p.publisherName) {
    article.publisher = {
      "@type": "Organization",
      name: p.publisherName,
      url: p.publisherUrl,
    };
  }

  return article;
}

// ─── WebSite ────────────────────────────────────────────────────────────────

export interface WebSiteParams {
  siteUrl: string;
  siteName: string;
  locale: Locale;
  /** 可选：站内搜索 URL 模板，例如 `${siteUrl}/search?q={search_term_string}` */
  searchUrlTemplate?: string;
}

/**
 * 生成 WebSite schema.org 结构化数据。
 * 告诉搜索引擎这是一个网站，配合 Organization 建立品牌身份。
 *
 * @see https://schema.org/WebSite
 */
export function webSiteSchema(p: WebSiteParams): Record<string, unknown> {
  const site: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: p.siteName,
    url: p.siteUrl,
    inLanguage: p.locale,
  };

  if (p.searchUrlTemplate) {
    site.potentialAction = {
      "@type": "SearchAction",
      target: p.searchUrlTemplate,
      "query-input": "required name=search_term_string",
    };
  }

  return site;
}

// ─── Organization ───────────────────────────────────────────────────────────

export interface OrganizationParams {
  siteUrl: string;
  name: string;
  logoUrl?: string;
  /** 社交媒体 URL 数组 */
  sameAs?: string[];
}

/**
 * 生成 Organization schema.org 结构化数据。
 * 配合 WebSite 使用，让 Google 理解品牌实体。
 *
 * @see https://schema.org/Organization
 */
export function organizationSchema(
  p: OrganizationParams
): Record<string, unknown> {
  const org: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: p.name,
    url: p.siteUrl,
  };

  if (p.logoUrl) org.logo = p.logoUrl;
  if (p.sameAs?.length) org.sameAs = p.sameAs;

  return org;
}

// ─── FAQPage ────────────────────────────────────────────────────────────────

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * 生成 FAQPage schema.org 结构化数据。
 * 适用于所有带 FAQ section 的页面（首页、pandoc 引擎页、着陆页）。
 * Google 搜索结果会显示可折叠的 FAQ 富文本片段，提升 CTR。
 *
 * @see https://developers.google.com/search/docs/appearance/structured-data/faqpage
 */
export function faqPageSchema(items: FaqItem[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

// ─── HowTo ──────────────────────────────────────────────────────────────────

export interface HowToStep {
  /** 步骤名（已本地化） */
  name: string;
  /** 步骤说明（已本地化） */
  text: string;
}

export interface HowToParams {
  name: string;
  description: string;
  pageUrl: string;
  locale: Locale;
  steps: HowToStep[];
}

/**
 * 生成 HowTo schema.org 结构化数据。
 * 目前仅用于 guide 页（「如何把 Word 转 Markdown」类操作型查询）。
 *
 * 注：Google 自 2023-08 起已不再为普通站点展示 HowTo 富文本结果，
 * 此处的价值在于语义标注完整度（Bing / AI 抓取），而非 SERP 富摘要。
 *
 * @see https://schema.org/HowTo
 */
export function howToSchema(p: HowToParams): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: p.name,
    description: p.description,
    inLanguage: p.locale,
    step: p.steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}
