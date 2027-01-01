import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { SITE_URL, localePath } from "@/lib/seo";
import { staticPageLastmod, articleLastmod } from "@/lib/seo/sitemapLastmod";
import { PDF_LANDING_PAGE, TARGET_LANDING_PAGES, REVERSE_LANDING_PAGE, IMAGE_OCR_LANDING_PAGE, PDF_OUTPUT_LANDING_PAGE, PDF_TARGET_LANDING_PAGES, SCENARIO_LANDING_PAGES, XLSX_LANDING_PAGE } from "@/lib/converter/pandocFormats";
import { ARTICLES } from "@/lib/articles";
import { assertEditorialAdmission } from "@/lib/qualityAdmission";

const DOCX_EDITOR_SLUG = "docx-editor";
const MARKDOWN_EDITOR_SLUG = "markdown-editor";

// output:export 下元数据路由必须显式静态化
export const dynamic = "force-static";

/**
 * 某条 URL 的 hreflang alternates（sitemap 版）。
 * 传 locale 之后的路径段（首页传 ""），返回全语言 + x-default(→/en/) 映射。
 * Next 会自动输出 <xhtml:link rel="alternate" hreflang="...">；
 * x-default 与 head 里的 hreflangMap 保持一致，locales 来自 config，加语言自动跟随。
 */
function alternates(pathAfterLocale: string) {
  const languages: Record<string, string> = {
    "x-default": `${SITE_URL}${localePath("en")}${pathAfterLocale}`,
  };
  for (const locale of locales) {
    languages[locale] = `${SITE_URL}${localePath(locale)}${pathAfterLocale}`;
  }
  return { languages };
}

export default function sitemap(): MetadataRoute.Sitemap {
  assertEditorialAdmission();
  return [
    // 首页（/en/, /zh/）—— 根路径 / 走 301 → /en/，不放入 sitemap
    // （Bing/Webmaster 指南：sitemap 只列可索引的 canonical URL，不列重定向）
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}`,
      lastModified: staticPageLastmod(`/${locale}/`),
      changeFrequency: "weekly" as const,
      priority: locale === "en" ? 0.9 : 0.8,
      alternates: alternates(""),
    })),

    // Pandoc 引擎总入口
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}pandoc/`,
      lastModified: staticPageLastmod(`/${locale}/pandoc/`),
      changeFrequency: "weekly" as const,
      priority: 0.8,
      alternates: alternates("pandoc/"),
    })),

    // 对比页
    ...locales.flatMap((locale) =>
      (["vs/pandoc", "vs/cloudconvert"] as const).map((slug) => ({
        url: `${SITE_URL}${localePath(locale)}${slug}/`,
        lastModified: staticPageLastmod(`/${locale}/${slug}/`),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        alternates: alternates(`${slug}/`),
      }))
    ),

    // Guide
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}guide/`,
      lastModified: staticPageLastmod(`/${locale}/guide/`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: alternates("guide/"),
    })),

    // 正向着陆页（to-markdown / to-html / to-rst / to-latex）
    ...locales.flatMap((locale) =>
      TARGET_LANDING_PAGES.map((p) => ({
        url: `${SITE_URL}${localePath(locale)}${p.slug}/`,
        lastModified: staticPageLastmod(`/${locale}/${p.slug}/`),
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: alternates(`${p.slug}/`),
      }))
    ),

    // 反向着陆页（from-markdown）
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}${REVERSE_LANDING_PAGE.slug}/`,
      lastModified: staticPageLastmod(`/${locale}/${REVERSE_LANDING_PAGE.slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`${REVERSE_LANDING_PAGE.slug}/`),
    })),

    ...locales.flatMap(locale => ["latex-to-word","extract-word-images","word-to-rag"].map(slug=>({
      url: SITE_URL + localePath(locale) + slug + "/",
      lastModified: staticPageLastmod("/" + locale + "/" + slug + "/"),
      alternates: alternates(slug + "/"),
    }))),

    // PDF 着陆页
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}${PDF_LANDING_PAGE.slug}/`,
      lastModified: staticPageLastmod(`/${locale}/${PDF_LANDING_PAGE.slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`${PDF_LANDING_PAGE.slug}/`),
    })),

    // OCR 着陆页（图片 / 扫描版 PDF → Markdown）
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}${IMAGE_OCR_LANDING_PAGE.slug}/`,
      lastModified: staticPageLastmod(`/${locale}/${IMAGE_OCR_LANDING_PAGE.slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`${IMAGE_OCR_LANDING_PAGE.slug}/`),
    })),

    // Excel 着陆页（SheetJS 引擎 → Markdown）
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}${XLSX_LANDING_PAGE.slug}/`,
      lastModified: staticPageLastmod(`/${locale}/${XLSX_LANDING_PAGE.slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`${XLSX_LANDING_PAGE.slug}/`),
    })),

    // Markdown → PDF 着陆页
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}${PDF_OUTPUT_LANDING_PAGE.slug}/`,
      lastModified: staticPageLastmod(`/${locale}/${PDF_OUTPUT_LANDING_PAGE.slug}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`${PDF_OUTPUT_LANDING_PAGE.slug}/`),
    })),

    // 在线 DOCX 编辑器
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}${DOCX_EDITOR_SLUG}/`,
      lastModified: staticPageLastmod(`/${locale}/${DOCX_EDITOR_SLUG}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`${DOCX_EDITOR_SLUG}/`),
    })),

    // 在线 Markdown 编辑器
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}${MARKDOWN_EDITOR_SLUG}/`,
      lastModified: staticPageLastmod(`/${locale}/${MARKDOWN_EDITOR_SLUG}/`),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`${MARKDOWN_EDITOR_SLUG}/`),
    })),

    // PDF → docx / html 着陆页（pdf-inspector → pandoc 串联）
    ...locales.flatMap((locale) =>
      PDF_TARGET_LANDING_PAGES.map((p) => ({
        url: `${SITE_URL}${localePath(locale)}${p.slug}/`,
        lastModified: staticPageLastmod(`/${locale}/${p.slug}/`),
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: alternates(`${p.slug}/`),
      }))
    ),

    // 场景着陆页（ChatGPT / Claude / 简历 / 报告 → PDF）
    ...locales.flatMap((locale) =>
      SCENARIO_LANDING_PAGES.map((p) => ({
        url: `${SITE_URL}${localePath(locale)}${p.slug}/`,
        lastModified: staticPageLastmod(`/${locale}/${p.slug}/`),
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: alternates(`${p.slug}/`),
      }))
    ),

    // 文章索引页
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}articles/`,
      lastModified: staticPageLastmod(`/${locale}/articles/`),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      alternates: alternates("articles/"),
    })),

    // ✅ 文章详情：按 ArticleFile.datePublished / dateModified 独立赋值
    ...locales.flatMap((locale) =>
      ARTICLES.map((a) => ({
        url: `${SITE_URL}${localePath(locale)}articles/${a.slug}/`,
        lastModified: articleLastmod(a.slug),
        changeFrequency: "monthly" as const,
        priority: 0.6,
        alternates: alternates(`articles/${a.slug}/`),
      }))
    ),

    // 法律页
    ...locales.flatMap((locale) =>
      (["privacy", "terms", "about", "contact"] as const).map((slug) => ({
        url: `${SITE_URL}${localePath(locale)}${slug}/`,
        lastModified: staticPageLastmod(`/${locale}/${slug}/`),
        changeFrequency: "monthly" as const,
        priority: 0.5,
        alternates: alternates(`${slug}/`),
      }))
    ),

    // 可验证本地页（自查步骤 + 全部网络请求清单 + 诚实局限）
    ...locales.map((locale) => ({
      url: `${SITE_URL}${localePath(locale)}verify/`,
      lastModified: staticPageLastmod(`/${locale}/verify/`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
      alternates: alternates("verify/"),
    })),
  ];
}
