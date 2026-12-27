// 注入 formatPages 到 en.json / zh.json。幂等：已有同键位时跳过。
// 运行：node scripts/inject-format-pages.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const FIELDS = [
  {
    format: "odt",
    slug: "odt-to-markdown",
    ext: ".odt",
    labelEn: "ODT",
    labelZh: "ODT",
    en: {
      title: "ODT to Markdown Converter — LibreOffice in the Browser",
      description: "Convert .odt (LibreOffice / OpenOffice) to clean Markdown with 100% private, in-browser Pandoc engine. No uploads, highest fidelity for headings, tables and footnotes.",
      heroTitle: "ODT to Markdown",
      heroSubtitle: "Turn LibreOffice Writer (.odt) documents into clean Markdown in your browser. Headings, tables, footnotes and citations are preserved; files never leave your device.",
      faqTitle: "ODT to Markdown FAQ",
      faq: [
        ["Does this convert legacy .doc files?", "Legacy binary .doc files cannot be read directly. Open them in LibreOffice or Word and save as .docx or .odt first — both convert flawlessly here."],
        ["Why use Pandoc for ODT?", "Pandoc is the reference ODT reader — it understands LibreOffice's paragraph styles, master pages and embedded media correctly, then maps them to standard Markdown. Lighter pipelines often collapse styles."],
        ["Are my files uploaded?", "No. Everything runs locally via WebAssembly. Drop the .odt, wait for the conversion, download the .md (and images if any). Network stays idle."],
      ],
    },
    zh: {
      title: "ODT 转 Markdown — LibreOffice 用户的浏览器内转换器",
      description: "用 Pandoc WASM 引擎在浏览器内将 .odt（LibreOffice / OpenOffice）转为 Markdown，100% 私密不上传，标题、表格、脚注保真度最高。",
      heroTitle: "ODT 转 Markdown",
      heroSubtitle: "把 LibreOffice Writer（.odt）文档在浏览器里干净地转成 Markdown——标题、表格、脚注、引文全部保留，文件不离开你的设备。",
      faqTitle: "ODT 转 Markdown 常见问题",
      faq: [
        ["能直接转换旧版 .doc 吗？", "旧版二进制 .doc 不能直接读取。请用 LibreOffice 或 Word 打开后另存为 .docx 或 .odt，两者都能在此完美转换。"],
        ["为什么用 Pandoc 转 ODT？", "Pandoc 是 ODT 的参考实现——它正确识别 LibreOffice 的段落样式、母版页、内嵌媒体，再映射到标准 Markdown。轻量管线常丢样式。"],
        ["文件会被上传吗？", "不会。全部通过 WebAssembly 在本地运行。拖入 .odt，等转换，下载 .md（带图片时自动打包 ZIP）。网络始终空闲。"],
      ],
    },
  },
  {
    format: "epub",
    slug: "epub-to-markdown",
    ext: ".epub",
    labelEn: "EPUB",
    labelZh: "EPUB",
    en: {
      title: "EPUB to Markdown Converter — Extract Book Content",
      description: "Convert .epub ebooks to Markdown in your browser with Pandoc. Full chapter structure, images and book metadata preserved — perfect for reusing long-form content.",
      heroTitle: "EPUB to Markdown",
      heroSubtitle: "Extract clean Markdown from .epub ebooks with chapter headings, images and book metadata intact. Runs entirely in your browser — the ebook never leaves your device.",
      faqTitle: "EPUB to Markdown FAQ",
      faq: [
        ["Can I convert DRM-protected ebooks?", "DRM-protected .epub files cannot be read by any tool without keys. This converter handles standard, unencrypted .epub packages only."],
        ["Are chapter headings preserved?", "Yes. Pandoc walks the .ncx / nav.xhtml tree and maps each chapter title to a proper Markdown heading. Nested sections also produce the right heading level."],
        ["Why Pandoc for EPUB?", "Pandoc is the EPUB 3 reference reader. Other tools may flatten chapters into a single document; Pandoc keeps the structure faithful to the original ebook."],
      ],
    },
    zh: {
      title: "EPUB 转 Markdown — 电子书内容提取",
      description: "用 Pandoc 在浏览器内把 .epub 电子书转为 Markdown，完整章节结构、图片、书籍元数据全部保留——长文内容复用最佳。",
      heroTitle: "EPUB 转 Markdown",
      heroSubtitle: "从 .epub 电子书提取干净的 Markdown——章节标题、图片、书籍元数据全部保留。完全在浏览器内运行，电子书不离开你的设备。",
      faqTitle: "EPUB 转 Markdown 常见问题",
      faq: [
        ["能转换带 DRM 的电子书吗？", "DRM 加密的 .epub 没有密钥任何工具都读不了。本转换器只处理标准未加密的 .epub 包。"],
        ["章节标题会保留吗？", "会。Pandoc 遍历 .ncx / nav.xhtml 目录树，每个章节标题映射为 Markdown heading，嵌套层级也正确。"],
        ["为什么用 Pandoc 转 EPUB？", "Pandoc 是 EPUB 3 参考实现。其他工具可能把所有章节拍平成一个文档，Pandoc 忠实保留原始结构。"],
      ],
    },
  },
  {
    format: "html",
    slug: "html-to-markdown",
    ext: ".html",
    labelEn: "HTML",
    labelZh: "HTML",
    en: {
      title: "HTML to Markdown Converter — Clean Web Scraping",
      description: "Pandoc-powered .html / .htm to Markdown converter running in your browser. Preserves headings, lists, tables and links from HTML without uploading anything.",
      heroTitle: "HTML to Markdown",
      heroSubtitle: "Convert any .html / .htm page to clean Markdown using Pandoc's high-fidelity reader. Headings, lists, tables and links come through — no file uploads.",
      faqTitle: "HTML to Markdown FAQ",
      faq: [
        ["Why not Turndown or Markdownify?", "Pandoc has a genuine HTML reader — it understands nested divs, semantic tags and heading hierarchies directly, rather than heuristics. The result is cleaner, especially for complex pages."],
        ["Does it handle `<table>` well?", "Yes. Pandoc uses the `grid` or `pipe` table writer depending on cell complexity, so the output stays readable in GitHub, GitLab and most Markdown renderers."],
        ["Can I paste HTML from the clipboard?", "Yes. Press Ctrl+V anywhere on the page with HTML copied from Word or a browser — the Pandoc reader handles both paste and file upload transparently."],
      ],
    },
    zh: {
      title: "HTML 转 Markdown — 干净的网页转 Markdown",
      description: "Pandoc 引擎驱动的 .html / .htm 转 Markdown 工具在浏览器内运行，标题、列表、表格、链接全部保留，文件不上传。",
      heroTitle: "HTML 转 Markdown",
      heroSubtitle: "用 Pandoc 高保真 reader 把任意 .html / .htm 页面转为干净 Markdown——标题、列表、表格、链接全部通过，文件不上传。",
      faqTitle: "HTML 转 Markdown 常见问题",
      faq: [
        ["为什么不用 Turndown 或 Markdownify？", "Pandoc 有真正的 HTML reader——它理解嵌套 div、语义标签、标题层级，不是靠启发式猜测。结果更干净，尤其是复杂页面。"],
        ["`<table>` 处理得好吗？", "好。Pandoc 根据单元格复杂度选 grid 或 pipe 表格，GitHub / GitLab 等渲染器都能正确显示。"],
        ["能从剪贴板粘贴 HTML 吗？", "能。Ctrl+V 任意位置粘贴从 Word 或浏览器复制的 HTML——Pandoc reader 对 paste 和文件上传一视同仁。"],
      ],
    },
  },
  {
    format: "rst",
    slug: "rst-to-markdown",
    ext: ".rst",
    labelEn: "reStructuredText",
    labelZh: "reStructuredText",
    en: {
      title: "reStructuredText to Markdown Converter",
      description: "Convert .rst (reStructuredText, Sphinx docs) to GitHub Flavored Markdown in your browser with Pandoc — footnotes, directives and code blocks preserved.",
      heroTitle: "reStructuredText to Markdown",
      heroSubtitle: "Turn .rst documentation files (Sphinx, Read the Docs) into GitHub Flavored Markdown. Directives, footnotes and code blocks survive the trip — runs entirely in your browser.",
      faqTitle: "reStructuredText to Markdown FAQ",
      faq: [
        ["Will Sphinx directives like `.. note::` survive?", "Pandoc maps recognized directives to Markdown blockquotes or admonition-style divs. Unknown custom directives are passed through as raw text — review the output once after conversion."],
        ["Why Pandoc for RST?", "Pandoc is the canonical RST implementation. It handles nested lists, inline roles and the full directive syntax that lightweight RST→Markdown tools often choke on."],
      ],
    },
    zh: {
      title: "reStructuredText 转 Markdown",
      description: "用 Pandoc 在浏览器内把 .rst（Sphinx 文档）转为 GitHub Flavored Markdown——脚注、指令、代码块全部保留。",
      heroTitle: "reStructuredText 转 Markdown",
      heroSubtitle: "把 .rst 文档（Sphinx、Read the Docs）转为 GitHub Flavored Markdown——指令、脚注、代码块全部存活，完全在浏览器内运行。",
      faqTitle: "reStructuredText 转 Markdown 常见问题",
      faq: [
        ["Sphinx 指令如 `.. note::` 能转吗？", "Pandoc 把已识别的指令映射为 Markdown 引用块或 admonition 样式 div；未知自定义指令作为原始文本透传——转换后审阅一次即可。"],
        ["为什么用 Pandoc 转 RST？", "Pandoc 是 RST 的规范实现——它处理嵌套列表、内联 role、完整指令语法，轻量 RST→Markdown 工具常卡壳。"],
      ],
    },
  },
  {
    format: "latex",
    slug: "latex-to-markdown",
    ext: ".tex",
    labelEn: "LaTeX",
    labelZh: "LaTeX",
    en: {
      title: "LaTeX to Markdown Converter — Academic Content",
      description: "Convert .tex (LaTeX / BibTeX) academic papers to Markdown in your browser with Pandoc — citations, math and footnotes preserved at highest fidelity.",
      heroTitle: "LaTeX to Markdown",
      heroSubtitle: "Turn LaTeX (.tex) academic manuscripts into Markdown — citations, LaTeX math and footnotes survive the conversion. Pandoc's LaTeX reader is unmatched in fidelity, and everything runs in your browser.",
      faqTitle: "LaTeX to Markdown FAQ",
      faq: [
        ["Do `\\cite{}` references survive?", "Yes. Pandoc reads both the .tex and a matching .bib when you upload both. Citations become Markdown citation syntax (e.g. `[@smith2024]`) — ideal for Pandoc-flavored Markdown pipelines."],
        ["LaTeX math — `$...$` and `\\[...\\]`?", "Both inline and display math are preserved verbatim. GitHub and most academic Markdown renderers (Quarto, MkDocs with Arithmatex) parse them out of the box."],
        ["Why Pandoc specifically for LaTeX?", "Pandoc ships with a full LaTeX reader — it understands environments (`\\begin{figure}`, `\\begin{theorem}`) and preserves them as fenced divs or passthroughs that no simpler tool can match."],
      ],
    },
    zh: {
      title: "LaTeX 转 Markdown — 学术内容保真转换",
      description: "用 Pandoc 在浏览器内把 .tex（LaTeX / BibTeX）学术论文转为 Markdown——引文、数学、脚注保真度最高。",
      heroTitle: "LaTeX 转 Markdown",
      heroSubtitle: "把 LaTeX（.tex）学术稿件转为 Markdown——引文、LaTeX 数学、脚注全部保留。Pandoc 的 LaTeX reader 保真度无对手，完全在浏览器内运行。",
      faqTitle: "LaTeX 转 Markdown 常见问题",
      faq: [
        ["`\\cite{}` 引用能保留吗？", "能。上传 .tex 同时上传对应的 .bib，Pandoc 会把引用转为 Markdown citation 语法（如 `[@smith2024]`）——Pandoc 风格 Markdown 管线直接可用。"],
        ["LaTeX 数学 `$...$` 和 `\\[...\\]`？", "内联和展示数学都原样保留。GitHub 和大多数学术 Markdown 渲染器（Quarto、MkDocs + Arithmatex）开箱即用。"],
        ["为什么一定要 Pandoc 转 LaTeX？", "Pandoc 带完整 LaTeX reader——它理解 `\\begin{figure}`、`\\begin{theorem}` 等环境，转为 fenced div 或 passthrough，其他简单工具做不到。"],
      ],
    },
  },
  {
    format: "org",
    slug: "org-to-markdown",
    ext: ".org",
    labelEn: "Org-mode",
    labelZh: "Org-mode",
    en: {
      title: "Org-mode to Markdown Converter",
      description: "Convert .org (Emacs Org-mode) outlines and notes to Markdown with Pandoc — TODOs, tables and code blocks stay intact. Runs in your browser, no uploads.",
      heroTitle: "Org-mode to Markdown",
      heroSubtitle: "Convert .org outlines, notes and task lists to clean Markdown. Pandoc's Org-mode reader understands TODO keywords, priority cookies and inline LaTeX — everything runs locally.",
      faqTitle: "Org-mode to Markdown FAQ",
      faq: [
        ["Do TODO keywords convert to GitHub tasks?", "`TODO` / `DONE` become `- [ ]` / `- [x]` list items when GFM is enabled. Priority cookies (`[#A]`) are preserved inline.", ],
        ["Why Pandoc for Org-mode?", "Pandoc is the canonical Org-mode reader. It handles drawer blocks, in-buffer settings and Babel code blocks that other tools flatten or discard."],
      ],
    },
    zh: {
      title: "Org-mode 转 Markdown",
      description: "用 Pandoc 把 .org（Emacs Org-mode）大纲和笔记转为 Markdown——TODO、表格、代码块全部保留。浏览器内运行，文件不上传。",
      heroTitle: "Org-mode 转 Markdown",
      heroSubtitle: "把 .org 大纲、笔记、任务列表转为干净 Markdown。Pandoc 的 Org-mode reader 理解 TODO 关键字、优先级 cookie、内联 LaTeX——全部本地运行。",
      faqTitle: "Org-mode 转 Markdown 常见问题",
      faq: [
        ["TODO 关键字能转成 GitHub 任务吗？", "GFM 开启时 `TODO` / `DONE` 变成 `- [ ]` / `- [x]` 列表项，优先级 cookie（`[#A]`）内联保留。"],
        ["为什么用 Pandoc 转 Org-mode？", "Pandoc 是 Org-mode 的规范 reader——它处理 drawer 块、buffer 设置、Babel 代码块，其他工具会拍平或丢弃。"],
      ],
    },
  },
  {
    format: "csv",
    slug: "csv-to-markdown",
    ext: ".csv",
    labelEn: "CSV",
    labelZh: "CSV",
    en: {
      title: "CSV to Markdown Table Converter",
      description: "Turn .csv spreadsheets into clean GitHub-flavored Markdown tables in your browser with Pandoc. Handles quoted fields, commas inside values and UTF-8.",
      heroTitle: "CSV to Markdown",
      heroSubtitle: "Convert any .csv file into a proper Markdown pipe table — quoted fields, embedded commas and UTF-8 characters are handled correctly. Runs entirely in your browser.",
      faqTitle: "CSV to Markdown FAQ",
      faq: [
        ["Why not a simple regex?", "Pandoc's CSV reader handles RFC 4180 quoting, empty fields and different delimiters correctly. A hand-rolled regex on `text/csv` will silently corrupt edge cases.", ],
        ["Does it produce GitHub pipe tables?", "Yes. When GFM is enabled (default), the CSV reader feeds directly into Pandoc's `gfm` writer, which guarantees the output is parseable by GitHub, GitLab and MkDocs."],
      ],
    },
    zh: {
      title: "CSV 转 Markdown 表格",
      description: "用 Pandoc 在浏览器内把 .csv 电子表格转为干净的 GitHub 风格 Markdown 表格，正确处理引号、值内逗号、UTF-8。",
      heroTitle: "CSV 转 Markdown",
      heroSubtitle: "把任意 .csv 文件转为标准 Markdown pipe table——引号字段、嵌入式逗号、UTF-8 字符全部正确处理。完全在浏览器内运行。",
      faqTitle: "CSV 转 Markdown 常见问题",
      faq: [
        ["为什么不自己写正则？", "Pandoc 的 CSV reader 按 RFC 4180 处理引号、空字段、不同分隔符。手写 `text/csv` 正则会悄悄破坏边界情况。"],
        ["输出是 GitHub pipe table 吗？", "是。GFM 开启时（默认）CSV reader 直接进 Pandoc `gfm` writer，GitHub / GitLab / MkDocs 都能正确解析。"],
      ],
    },
  },
  {
    format: "tsv",
    slug: "tsv-to-markdown",
    ext: ".tsv",
    labelEn: "TSV",
    labelZh: "TSV",
    en: {
      title: "TSV to Markdown Table Converter",
      description: "Convert tab-separated .tsv files to clean Markdown pipe tables in your browser with Pandoc. No quoting headaches, correct UTF-8.",
      heroTitle: "TSV to Markdown",
      heroSubtitle: "Turn .tsv (tab-separated) files into clean Markdown pipe tables — no quoting headaches, UTF-8 safe, runs entirely in your browser.",
      faqTitle: "TSV to Markdown FAQ",
      faq: [
        ["Why Pandoc for TSV?", "TSV looks trivial but naive implementations break on empty trailing columns or quoted tabs. Pandoc's TSV reader is part of the standard reader set and handles these cases correctly."],
        ["Does it match CSV output style?", "Yes. TSV → Markdown uses the same `gfm` writer as CSV, so the output style is identical — consistent across tabular formats."],
      ],
    },
    zh: {
      title: "TSV 转 Markdown 表格",
      description: "用 Pandoc 在浏览器内把制表符分隔的 .tsv 文件转为干净 Markdown pipe table，无需引号、UTF-8 安全。",
      heroTitle: "TSV 转 Markdown",
      heroSubtitle: "把 .tsv（制表符分隔）文件转为干净 Markdown pipe table——无引号麻烦、UTF-8 安全，完全在浏览器内运行。",
      faqTitle: "TSV 转 Markdown 常见问题",
      faq: [
        ["为什么用 Pandoc 转 TSV？", "TSV 看似简单，但空尾列、引号内 tab 等边界情况会坑到实现。Pandoc 内置的 TSV reader 标准且正确。"],
        ["风格和 CSV 一致吗？", "一致。TSV → Markdown 走和 CSV 相同的 `gfm` writer，两种表格格式输出风格相同。"],
      ],
    },
  },
  {
    format: "mediawiki",
    slug: "mediawiki-to-markdown",
    ext: ".mediawiki",
    labelEn: "MediaWiki",
    labelZh: "MediaWiki",
    en: {
      title: "MediaWiki to Markdown Converter",
      description: "Convert .mediawiki / .wiki syntax to Markdown in your browser with Pandoc — headings, tables, templates and category tags preserved.",
      heroTitle: "MediaWiki to Markdown",
      heroSubtitle: "Turn MediaWiki syntax (.mediawiki, .wiki) into clean Markdown — headings, tables, templates and category tags survive. Pandoc's MediaWiki reader is the reference implementation.",
      faqTitle: "MediaWiki to Markdown FAQ",
      faq: [
        ["Do template calls like `{{cite web|...}}` survive?", "Pandoc's MediaWiki reader does not interpret MediaWiki citation templates — it preserves them as raw text for you to handle. Pandoc's citeproc engine handles Pandoc-native citation syntax like `[@smith2020]` with a .bib bibliography, which is a different pipeline."],
        ["Why Pandoc for MediaWiki?", "Pandoc is the reference MediaWiki reader — it understands the full heading hierarchy, transclusion syntax and magic words that lighter parsers cannot handle."],
      ],
    },
    zh: {
      title: "MediaWiki 转 Markdown",
      description: "用 Pandoc 在浏览器内把 .mediawiki / .wiki 语法转为 Markdown——标题、表格、模板、分类标签全部保留。",
      heroTitle: "MediaWiki 转 Markdown",
      heroSubtitle: "把 MediaWiki 语法（.mediawiki、.wiki）转为干净 Markdown——标题、表格、模板、分类标签全部存活。Pandoc 是 MediaWiki 的参考 reader。",
      faqTitle: "MediaWiki 转 Markdown 常见问题",
      faq: [
        ["`{{cite web|...}}` 模板能保留吗？", "Pandoc 的 MediaWiki reader 不会解析 MediaWiki 引用模板——原样保留给你自行处理。Pandoc citeproc 引擎处理的是 Pandoc 原生引用语法（如 `@smith2020` 配 .bib 文献库），是另一条管线。"],
        ["为什么用 Pandoc 转 MediaWiki？", "Pandoc 是 MediaWiki 的参考 reader——它理解完整标题层级、transclusion 语法、magic words，轻量解析器做不到。"],
      ],
    },
  },
  {
    format: "docbook",
    slug: "docbook-to-markdown",
    ext: ".docbook",
    labelEn: "DocBook",
    labelZh: "DocBook",
    en: {
      title: "DocBook to Markdown Converter",
      description: "Convert .docbook XML to Markdown in your browser with Pandoc — sections, chapters, figures and footnotes all preserved. Files never leave your device.",
      heroTitle: "DocBook to Markdown",
      heroSubtitle: "Turn DocBook (.docbook, .dbk) XML into structured Markdown — sections, chapters, figures and footnotes survive the conversion. Pandoc handles DocBook 5/6 correctly, everything runs locally.",
      faqTitle: "DocBook to Markdown FAQ",
      faq: [
        ["Does it handle both DocBook 4 and DocBook 5?", "Yes. Pandoc's DocBook reader accepts both version 4 (`article lang`) and version 5 (`xmlns=\"http://docbook.org/ns/docbook\"`) — namespaces and docbook4-style attributes are normalised transparently."],
        ["Why Pandoc for DocBook?", "DocBook has a vast element vocabulary (formalpara, sidebar, glosslist, figure, table…). Pandoc maps the full set to Markdown equivalents that no custom parser could ever cover exhaustively."],
      ],
    },
    zh: {
      title: "DocBook 转 Markdown",
      description: "用 Pandoc 在浏览器内把 .docbook XML 转为 Markdown——章节、图、脚注全部保留。文件不离开你的设备。",
      heroTitle: "DocBook 转 Markdown",
      heroSubtitle: "把 DocBook（.docbook、.dbk）XML 转为结构化 Markdown——章节、图、脚注全部存活。Pandoc 正确处理 DocBook 5/6，全部本地运行。",
      faqTitle: "DocBook 转 Markdown 常见问题",
      faq: [
        ["同时支持 DocBook 4 和 DocBook 5 吗？", "支持。Pandoc 的 DocBook reader 同时接受 version 4（`article lang`）和 version 5（`xmlns=\"http://docbook.org/ns/docbook\"`）——命名空间和旧版属性自动归一化。"],
        ["为什么用 Pandoc 转 DocBook？", "DocBook 元素极其丰富（formalpara、sidebar、glosslist、figure、table 等）。Pandoc 把全集映射到 Markdown 等价物，任何自定义解析器都覆盖不全。"],
      ],
    },
  },
  {
    format: "ipynb",
    slug: "ipynb-to-markdown",
    ext: ".ipynb",
    labelEn: "Jupyter Notebook",
    labelZh: "Jupyter Notebook",
    en: {
      title: "Jupyter Notebook to Markdown Converter",
      description: "Convert .ipynb (Jupyter / Colab / Kaggle) notebooks to Markdown in your browser with Pandoc — code cells, markdown cells and embedded images preserved.",
      heroTitle: "Jupyter to Markdown",
      heroSubtitle: "Turn .ipynb notebooks into Markdown — markdown cells, code cells (as fenced blocks) and embedded output images all come through. Pandoc reads the notebook JSON directly, everything runs locally.",
      faqTitle: "Jupyter to Markdown FAQ",
      faq: [
        ["Will output images survive?", "Yes. Pandoc extracts embedded PNG/JPG outputs from the notebook JSON and writes them as separate image files. Switch to the ZIP download to get both the .md and the images together."],
        ["Why Pandoc for notebooks?", "Pandoc has a full ipynb reader — it understands cell metadata, execution counts and even raw nbformat 3 notebooks. The output is a faithful textual rendering you can commit to a docs site."],
      ],
    },
    zh: {
      title: "Jupyter Notebook 转 Markdown",
      description: "用 Pandoc 在浏览器内把 .ipynb（Jupyter / Colab / Kaggle）转为 Markdown——代码 cell、Markdown cell、内嵌图片全部保留。",
      heroTitle: "Jupyter 转 Markdown",
      heroSubtitle: "把 .ipynb notebook 转为 Markdown——Markdown cell、代码 cell（fenced block）、内嵌输出图片全部通过。Pandoc 直接读 notebook JSON，全部本地运行。",
      faqTitle: "Jupyter 转 Markdown 常见问题",
      faq: [
        ["输出图片能保留吗？", "能。Pandoc 从 notebook JSON 提取内嵌 PNG/JPG 输出，写成独立图片文件。下载 ZIP 就能同时拿到 .md 和图片。"],
        ["为什么用 Pandoc 转 notebook？", "Pandoc 有完整 ipynb reader——它理解 cell 元数据、执行计数，甚至旧版 nbformat 3。输出是可 commit 到文档站的忠实文本。"],
      ],
    },
  },
];

function inject(dictPath, lang) {
  const raw = readFileSync(dictPath, "utf-8");
  const obj = JSON.parse(raw);
  if (obj.formatPages && Object.keys(obj.formatPages).length > 0) {
    console.log(`  [${lang}] formatPages already present (${Object.keys(obj.formatPages).length} keys), skip`);
    return;
  }
  const pages = {};
  for (const f of FIELDS) {
    const s = f[lang];
    pages[f.format] = {
      slug: f.slug,
      ext: f.ext,
      label: f[lang === "en" ? "labelEn" : "labelZh"],
      meta: { title: s.title, description: s.description },
      hero: { title: s.heroTitle, subtitle: s.heroSubtitle },
      faq: {
        title: s.faqTitle,
        items: s.faq.map(([q, a]) => ({ q, a })),
      },
    };
  }
  obj.formatPages = pages;
  writeFileSync(dictPath, JSON.stringify(obj, null, 2) + "\n", "utf-8");
  console.log(`  [${lang}] injected ${Object.keys(pages).length} format pages → ${dictPath}`);
}

inject(join(__dirname, "..", "i18n", "dictionaries", "en.json"), "en");
inject(join(__dirname, "..", "i18n", "dictionaries", "zh.json"), "zh");
