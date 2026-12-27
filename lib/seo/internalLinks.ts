// 站内链接集中权重映射表（显式声明，跨语言共享）。
// 目标：让着陆页 ↔ 文章形成双向内链，打破"首页吃掉 90% 点击、内页孤岛"的现状。
//
// 为什么不搞自动化推荐？
//   - 新站文章和着陆页数量有限（18 篇 × 20+ 页），手写映射可维护且语义最精确。
//   - 各语言文章正文结构不同，行内链接改动面大且无法跨语言共享。
//   - 结构化区块对 SEO 效果相同（Google 只关心链接关系，不管在正文还是独立区块）。

import type { Dictionary } from "@/i18n/getDictionary";

/** 着陆页 slug → 相关文章 slug 数组（给 TargetToolPage 底部 Related guides 区用） */
export const LANDING_TO_ARTICLES: Record<string, string[]> = {
  "to-markdown": ["word-to-markdown-migration-guide", "mammoth-vs-pandoc-wasm", "browser-file-conversion-privacy", "docx-to-markdown-for-rag"],
  "to-html": ["pdf-to-docx-html-roundtrip", "gfm-vs-commonmark"],
  "to-rst": [],
  "to-latex": ["pandoc-csl-citations-browser"],
  "from-markdown": ["markdown-to-word-template", "markdown-to-pdf-without-latex"],
  "pdf-to-markdown": [
    "pdf-to-markdown-guide",
    "scanned-pdf-vs-text-pdf",
    "pdf-markdown-for-llm",
  ],
  "pdf-to-html": [
    "pdf-to-markdown-guide",
    "extract-tables-pdf-to-markdown",
    "pdf-to-docx-html-roundtrip",
  ],
  "pdf-to-docx": [
    "pdf-to-docx-html-roundtrip",
    "pdf-to-markdown-guide",
  ],
  "image-to-markdown": ["free-local-ocr-image-to-markdown", "scanned-pdf-vs-text-pdf"],
  "markdown-to-pdf": ["markdown-to-pdf-without-latex"],
  "excel-to-markdown": ["xlsx-to-markdown-pipe-tables"],
  // 场景着陆页（AI 对话 / 简历 / 报告 → PDF）
  "chatgpt-to-pdf": ["markdown-to-pdf-without-latex"],
  "claude-to-pdf": ["markdown-to-pdf-without-latex"],
  "resume-to-pdf": ["markdown-to-word-template", "markdown-to-pdf-without-latex"],
  "report-to-pdf": ["markdown-to-pdf-without-latex"],
  // Word → 目标平台 / 工作流场景页
  "word-to-obsidian": ["docx-to-markdown-obsidian-images", "word-to-markdown-migration-guide", "docx-to-markdown-for-rag"],
  "word-to-notion": ["word-to-markdown-migration-guide", "gfm-vs-commonmark", "docx-to-markdown-for-rag"],
  "word-to-github-readme": ["gfm-vs-commonmark", "word-to-markdown-migration-guide"],
  "word-to-hugo": ["word-to-markdown-migration-guide", "gfm-vs-commonmark"],
};

/** 文章 slug → 相关着陆页 path 数组（给 ArticlePage 的 Related tools 区用）。
 *  path 格式：含前导斜杠，如 "/pdf-to-markdown/"，拼接 localePath(locale) 即可。
 */
export const ARTICLE_TO_LANDINGS: Record<string, string[]> = {
  "docx-to-markdown-obsidian-images": ["/", "/to-markdown/", "/word-to-obsidian/"],
  "word-to-markdown-migration-guide": ["/", "/to-markdown/", "/word-to-notion/", "/word-to-hugo/", "/vs/pandoc/"],
  "gfm-vs-commonmark": ["/to-markdown/", "/to-html/", "/word-to-github-readme/"],
  "batch-academic-papers-apa": ["/to-markdown/", "/to-latex/"],
  "markdown-to-word-template": ["/from-markdown/"],
  "mammoth-vs-pandoc-wasm": ["/", "/to-markdown/", "/vs/pandoc/"],
  "browser-file-conversion-privacy": ["/verify/", "/to-markdown/"],
  "cloud-vs-local-conversion": ["/verify/", "/pandoc/"],
  "pandoc-csl-citations-browser": ["/to-latex/", "/vs/pandoc/"],
  "pandoc-lua-filter-word-headings": ["/to-markdown/", "/pandoc/"],
  "pdf-to-markdown-guide": ["/pdf-to-markdown/", "/pdf-to-html/"],
  "pdf-markdown-for-llm": ["/pdf-to-markdown/", "/image-to-markdown/"],
  "extract-tables-pdf-to-markdown": ["/pdf-to-markdown/", "/pdf-to-html/"],
  "scanned-pdf-vs-text-pdf": ["/image-to-markdown/", "/pdf-to-markdown/"],
  "pdf-to-docx-html-roundtrip": ["/pdf-to-docx/", "/pdf-to-html/"],
  "free-local-ocr-image-to-markdown": ["/image-to-markdown/"],
  "markdown-to-pdf-without-latex": ["/markdown-to-pdf/", "/from-markdown/"],
  "xlsx-to-markdown-pipe-tables": ["/excel-to-markdown/"],
  "pandoc-alternatives": ["/pandoc/", "/vs/pandoc/"],
  "docx-to-markdown-for-rag": ["/", "/to-markdown/", "/word-to-notion/", "/word-to-obsidian/"],
};

/** 文章 slug → 同系列 / 语义相关的其他文章（给 ArticlePage 的 related 文章互链区用）。
 *  替代原来"数组下 2 篇"的定位式 related，改为显式声明。
 */
export const ARTICLE_RELATED: Record<string, string[]> = {
  // PDF 系列互链（4 篇相邻）
  "pdf-to-markdown-guide": [
    "pdf-markdown-for-llm",
    "extract-tables-pdf-to-markdown",
    "pdf-to-docx-html-roundtrip",
  ],
  "pdf-markdown-for-llm": [
    "pdf-to-markdown-guide",
    "extract-tables-pdf-to-markdown",
    "docx-to-markdown-for-rag",
  ],
  "docx-to-markdown-for-rag": [
    "pdf-markdown-for-llm",
    "word-to-markdown-migration-guide",
  ],
  "extract-tables-pdf-to-markdown": [
    "pdf-to-markdown-guide",
    "pdf-to-docx-html-roundtrip",
  ],
  "scanned-pdf-vs-text-pdf": [
    "free-local-ocr-image-to-markdown",
    "pdf-to-markdown-guide",
  ],
  "pdf-to-docx-html-roundtrip": [
    "pdf-to-markdown-guide",
    "extract-tables-pdf-to-markdown",
  ],
  "free-local-ocr-image-to-markdown": [
    "scanned-pdf-vs-text-pdf",
    "pdf-to-markdown-guide",
  ],
  // Pandoc / 引擎对比系
  "mammoth-vs-pandoc-wasm": [
    "pandoc-alternatives",
    "cloud-vs-local-conversion",
  ],
  "pandoc-alternatives": [
    "mammoth-vs-pandoc-wasm",
    "cloud-vs-local-conversion",
  ],
  "cloud-vs-local-conversion": [
    "browser-file-conversion-privacy",
    "pandoc-alternatives",
  ],
  "pandoc-lua-filter-word-headings": [
    "pandoc-csl-citations-browser",
    "mammoth-vs-pandoc-wasm",
  ],
  "pandoc-csl-citations-browser": [
    "pandoc-lua-filter-word-headings",
    "batch-academic-papers-apa",
  ],
  // Markdown 输出 / 模板系
  "markdown-to-word-template": [
    "markdown-to-pdf-without-latex",
    "docx-to-markdown-obsidian-images",
  ],
  "markdown-to-pdf-without-latex": [
    "markdown-to-word-template",
    "scanned-pdf-vs-text-pdf",
  ],
  "docx-to-markdown-obsidian-images": [
    "word-to-markdown-migration-guide",
    "markdown-to-word-template",
  ],
  "word-to-markdown-migration-guide": [
    "docx-to-markdown-obsidian-images",
    "markdown-to-word-template",
    "docx-to-markdown-for-rag",
  ],
  // 格式对比
  "gfm-vs-commonmark": [
    "mammoth-vs-pandoc-wasm",
    "word-to-markdown-migration-guide",
  ],
  "batch-academic-papers-apa": [
    "pandoc-csl-citations-browser",
    "gfm-vs-commonmark",
  ],
  // 隐私 / 本地系
  "browser-file-conversion-privacy": [
    "cloud-vs-local-conversion",
    "pandoc-alternatives",
  ],
  // Excel
  "xlsx-to-markdown-pipe-tables": [
    "pdf-to-docx-html-roundtrip",
    "word-to-markdown-migration-guide",
  ],
};

/**
 * 路径段 → 本地化 label getter（给 ArticlePage 的 Related tools 区块用）。
 * path 格式：含前导和后导斜杠，如 "/pdf-to-markdown/"。
 * getter 从 dict 里取对应页面的 label/标题，避免用 raw slug 当锚文本。
 */
export const PATH_TO_LABEL: Record<string, (dict: Dictionary) => string> = {
  "/": (d) => d.hero.title,
  "/to-markdown/": (d) => d.targetPages.markdown.label,
  "/to-html/": (d) => d.targetPages.html.label,
  "/to-rst/": (d) => d.targetPages.rst.label,
  "/to-latex/": (d) => d.targetPages.latex.label,
  "/from-markdown/": (d) => d.common.markdownToAny,
  "/pdf-to-markdown/": (d) => d.pdfPage.label,
  "/pdf-to-html/": (d) => d.pdfHtmlPage.label,
  "/pdf-to-docx/": (d) => d.pdfDocxPage.label,
  "/image-to-markdown/": (d) => d.ocrPage.label,
  "/markdown-to-pdf/": (d) => d.pdfOutPage.label,
  "/excel-to-markdown/": (d) => d.xlsxPage.label,
  "/chatgpt-to-pdf/": (d) => d.scenarioPages["chatgpt-to-pdf"].label,
  "/claude-to-pdf/": (d) => d.scenarioPages["claude-to-pdf"].label,
  "/resume-to-pdf/": (d) => d.scenarioPages["resume-to-pdf"].label,
  "/report-to-pdf/": (d) => d.scenarioPages["report-to-pdf"].label,
  "/word-to-obsidian/": (d) => d.scenarioPages["word-to-obsidian"].label,
  "/word-to-notion/": (d) => d.scenarioPages["word-to-notion"].label,
  "/word-to-github-readme/": (d) => d.scenarioPages["word-to-github-readme"].label,
  "/word-to-hugo/": (d) => d.scenarioPages["word-to-hugo"].label,
  "/pandoc/": (d) => d.pandocConverter.hero.title,
  "/vs/pandoc/": (d) => d.vs.pandoc.metaTitle,
  "/vs/cloudconvert/": (d) => d.vs.cloudconvert.metaTitle,
  "/verify/": (d) => d.verify.h1,
};
