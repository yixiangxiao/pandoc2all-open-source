import type { Metadata } from "next";
import type { Dictionary } from "@/i18n/getDictionary";
import { locales, type Locale } from "@/i18n/config";

/**
 * 站点正式域名：部署前通过环境变量 NEXT_PUBLIC_SITE_URL 覆盖，
 * 用于 metadataBase / canonical / hreflang / sitemap / OG 的绝对 URL。
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://wordtomarkdown.com";

/**
 * 构建时间戳：CI 中设置 BUILD_DATE，本地则用构建时刻。
 * 统一给 sitemap.lastModified 和 Article schema.datePublished 使用。
 */
export const BUILD_DATE = process.env.BUILD_DATE
  ? new Date(process.env.BUILD_DATE)
  : new Date();

export function localePath(locale: Locale): string {
  return `/${locale}/`;
}

/**
 * 把 path 首段的语言段替换为目标语言，保留其余路径与大小写。
 * 未知前缀（不以任何受支持语言开头）时原样返回。
 * 语言切换（LanguageSwitcher）与页面 hreflang 生成共用同一份逻辑。
 */
export function swapLocalePath(path: string, target: Locale): string {
  const m = path.match(new RegExp(`^/(?:${locales.join("|")})(/.*)?$`));
  if (!m) return path;
  return `/${target}${m[1] ?? "/"}`;
}

/** 全站语言版本映射（hreflang）。
 *  x-default 指向 /en/（实际内容 URL），不指向根 / ——
 *  Bing 不索引重定向 URL，直接指向目的地避免 hreflang 链中出现重定向。
 *  Google 同样接受，行为不变。
 *  遍历 config.locales 自动收录所有语言，新增语言无需改这里。
 */
export function hreflangMap() {
  const map: Record<string, string> = { "x-default": localePath("en") };
  for (const locale of locales) map[locale] = localePath(locale);
  return map;
}

/**
 * 页面 slug → OG 图片文件名的映射。
 * 构建时由 scripts/make-og.mjs 生成对应 PNG 到 public/og-*.png。
 * 未覆盖的 slug 回退到 og-pandoc.png（通用引擎入口风格）。
 */
/** Open Graph og:locale 取值（所有语言共用一份，避免各页三元回退到 en_US）。 */
const OG_LOCALE_MAP: Record<Locale, string> = {
  en: "en_US",
  zh: "zh_CN",
  de: "de_DE",
  es: "es_ES",
  ja: "ja_JP",
  fr: "fr_FR",
};

const OG_IMAGE_MAP: Record<string, string> = {
  pandoc: "og-pandoc.png",
  "to-markdown": "og-to-markdown.png",
  "to-html": "og-to-html.png",
  "to-rst": "og-to-rst.png",
  "to-latex": "og-to-latex.png",
  "from-markdown": "og-from-markdown.png",
  "vs/pandoc": "og-vs-pandoc.png",
  "vs/cloudconvert": "og-vs-cloudconvert.png",
  guide: "og-guide.png",
  "markdown-editor": "og-markdown-editor.png",
  "docx-editor": "og-docx-editor.png",
};

/** 根据 URL path 提取 OG 图文件名 */
function resolveOgImage(path: string): string {
  const first = `/(?:${locales.join("|")})`;
  // /<locale>/ 或空 path → 首页 og.png
  if (!path || path === "/" || new RegExp(`^${first}/?$`).test(path)) return "og.png";
  const m = path.match(new RegExp(`^${first}/?(.+?)/?$`));
  if (!m) return "og.png";
  const slug = m[1];
  return OG_IMAGE_MAP[slug] ?? OG_IMAGE_MAP[slug.replace(/\/$/, "")] ?? "og-pandoc.png";
}

function ogImageUrl(path: string): string {
  return `${SITE_URL}/${resolveOgImage(path)}`;
}

export function buildMetadata(dict: Dictionary, locale: Locale): Metadata {
  const url = `${SITE_URL}${localePath(locale)}`;
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: localePath(locale),
      languages: hreflangMap(),
    },
    openGraph: {
      type: "website",
      url,
      siteName: "Word→MD",
      title: dict.meta.title,
      description: dict.meta.description,
      locale: OG_LOCALE_MAP[locale],
      images: [{ url: `${SITE_URL}/og.png`, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [`${SITE_URL}/og.png`],
    },
  };
}

/**
 * 子页面（对比页 / pandoc 页 / 格式着陆页）metadata。
 * 自动补 hreflang + 匹配页面专属 OG 图。
 */
export function pageMetadata(
  locale: Locale,
  path: string,
  title: string,
  description: string
): Metadata {
  const languages: Record<string, string> = {
    "x-default": swapLocalePath(path, "en"),
  };
  for (const locale of locales) languages[locale] = swapLocalePath(path, locale);

  const ogUrl = ogImageUrl(path);

  return {
    title,
    description,
    alternates: { canonical: path, languages },
    openGraph: {
      type: (path.includes("/articles/") && !path.endsWith("/articles/")) || path.endsWith("/guide/") ? "article" : "website",
      url: `${SITE_URL}${path}`,
      siteName: "Word→MD",
      title,
      description,
      locale: OG_LOCALE_MAP[locale],
      images: [{ url: ogUrl, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl],
    },
  };
}

/** 静态托管的根路径回退页：canonical 与重定向目的地 /en/ 一致。 */
export function buildRootMetadata(dict: Dictionary): Metadata {
  const meta = buildMetadata(dict, "en");
  return {
    ...meta,
    alternates: {
      canonical: localePath("en"),
      languages: hreflangMap(),
    },
  };
}
