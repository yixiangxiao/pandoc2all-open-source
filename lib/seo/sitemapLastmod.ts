/**
 * sitemap lastmod 解析器：为 sitemap.xml 的每个 URL 提供独立的最后更新日期。
 *
 * 策略：
 *   - 文章页：按 ArticleFile.dateModified > datePublished > BUILD_DATE 降级
 *   - 工具/着陆/对比/法律页：查 STATIC_PAGE_LASTMOD 注册表（按 /path/ key）
 *     查不到则 fallback BUILD_DATE
 *
 * 为什么不扫 page.tsx 的 mtime？
 *   PandocToolPage / TargetToolPage / ComparePage 是共享组件壳子，改组件内容
 *   不会让 page.tsx 的 mtime 变。注册表方式精度更高，维护量可控。
 */

import { BUILD_DATE } from "../seo";
import { ARTICLES } from "@/lib/articles";
import { locales } from "@/i18n/config";

// ─── 文章页 ─────────────────────────────────────────────────────────────────

/**
 * 按 slug 查找文章的 lastmod Date 对象。
 * 优先级：dateModified > datePublished > BUILD_DATE
 */
export function articleLastmod(slug: string): Date {
  const a = ARTICLES.find((x) => x.slug === slug);
  if (!a) return BUILD_DATE;
  const raw = a.dateModified ?? a.datePublished;
  if (!raw) return BUILD_DATE;
  return new Date(raw);
}

// ─── 静态页注册表 ────────────────────────────────────────────────────────────

/**
 * 非文章类页的最后实质修改日期。
 * 维护规则：某页实质性内容改动后（改组件/字典的内容文案也算），
 *   手动更新对应该 key 的日期为当天。一行改动即可。
 *
 * key 格式："/{slug}/"，与 sitemap 的 URL path 对齐。
 *   （带 locale 前缀的 path 由 staticPageLastmod 函数自动剥离 locale 再查表）
 */
const STATIC_PAGE_LASTMOD: Record<string, string> = {
  // 首页（redirect / → /en/ 独立记录）
  "/": "2026-12-09",
  // 编辑器日期取自对应页面最近一次内容提交，避免每次构建刷新。
  "/markdown-editor/": "2026-11-01",
  "/docx-editor/": "2026-12-27",
  // Pandoc 引擎总入口
  "/pandoc/": "2026-12-27",
  // 正向着陆页
  "/to-markdown/": "2026-12-27",
  "/to-html/": "2026-12-27",
  "/to-rst/": "2026-10-09",
  "/to-latex/": "2026-12-27",
  // 反向着陆页
  "/from-markdown/": "2026-12-27",
  "/latex-to-word/": "2026-12-27",
  "/extract-word-images/": "2026-12-27",
  "/word-to-rag/": "2026-12-27",
  // PDF 着陆页
  "/pdf-to-markdown/": "2026-12-26",
  // OCR 着陆页（图片 / 扫描版 PDF → Markdown）
  "/image-to-markdown/": "2026-12-26",
  // Excel 着陆页（SheetJS 引擎）
  "/excel-to-markdown/": "2026-10-22",
  // Markdown → PDF 着陆页
  "/markdown-to-pdf/": "2026-11-15",
  // PDF → docx / html 着陆页
  "/pdf-to-docx/": "2026-12-26",
  "/pdf-to-html/": "2026-12-26",
  // 场景着陆页（AI 对话 / 简历 / 报告 → PDF）
  "/chatgpt-to-pdf/": "2026-12-26",
  "/claude-to-pdf/": "2026-12-26",
  "/resume-to-pdf/": "2026-10-16",
  "/report-to-pdf/": "2026-10-16",
  // Word → 目标平台 / 工作流场景页
  "/word-to-obsidian/": "2026-12-26",
  "/word-to-notion/": "2026-12-26",
  "/word-to-github-readme/": "2026-12-09",
  "/word-to-hugo/": "2026-12-26",
  // 对比页
  "/vs/pandoc/": "2026-10-12",
  "/vs/cloudconvert/": "2026-10-12",
  // Guide
  "/guide/": "2026-10-12",
  // 文章索引
  "/articles/": "2026-12-26",
  // 法律页（极低频，一次写死）
  "/privacy/": "2026-10-10",
  "/terms/": "2026-10-10",
  "/about/": "2026-10-10",
  "/contact/": "2026-10-10",
  // 可验证本地页
  "/verify/": "2026-10-20",
};

/**
 * 静态页 lastmod 查找。
 * 自动剥离 /{locale}/ 前缀再查表（注册表不区分语言版本，因为两边内容同步更新）。
 * 查不到则 fallback BUILD_DATE。
 *
 * @param path 完整路径如 "/en/to-markdown/" 或 "/zh/vs/pandoc/"；根路径传 "/"
 */
export function staticPageLastmod(path: string): Date {
  // English homepage is deliberately unchanged; only other language homes were edited.
  if (/^\/(?:zh|de|es|ja|fr)\/$/.test(path)) return new Date("2026-12-26");
  // 根路径直接查
  if (path === "/") {
    const v = STATIC_PAGE_LASTMOD["/"];
    return v ? new Date(v) : BUILD_DATE;
  }

  // 剥离 /{locale}/ 前缀
  const m = path.match(new RegExp(`^/(?:${locales.join("|")})(/.*)$`));
  if (m) {
    const bareKey = m[1]; // e.g. "/to-markdown/"
    const v = STATIC_PAGE_LASTMOD[bareKey];
    if (v) return new Date(v);
  }

  // 直接拿原始 path 查（兜底）
  const v = STATIC_PAGE_LASTMOD[path];
  if (v) return new Date(v);

  return BUILD_DATE;
}
