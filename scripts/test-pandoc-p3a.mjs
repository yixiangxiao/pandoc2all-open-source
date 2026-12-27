// P3a 多格式支持测试：
//   1. pandocFormats.ts 纯函数：扩展名→reader 映射 / MIME / accept 列表
//   2. buildPandocOptions 泛化 fromFormat：reader 名透传 + extract-media 按媒体能力显隐
//   3. extractMetaForFile：odt / epub 元数据提取（内存构造 zip），docx fixture 回归
//   4. 真实 pandoc-wasm e2e：md / html / csv / tsv / rst / latex / org / odt / epub / ipynb → markdown
// 前置：node scripts/make-fixtures.mjs 已生成 test-fixtures/sample.docx
// 运行：npx tsx scripts/test-pandoc-p3a.mjs

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import JSZip from "jszip";
import { convert } from "pandoc-wasm";
import {
  buildPandocOptions,
  extractMetaForFile,
} from "../lib/converter/pandocConvert";
import { renderFrontMatter } from "../lib/converter/frontMatter";
import {
  PANDOC_ACCEPT_ATTR,
  PANDOC_INPUT_FORMATS,
  pandocFormatForFile,
  pandocFormatInfo,
} from "../lib/converter/pandocFormats";
import { DEFAULT_OPTIONS } from "../lib/types";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

let passed = 0;
let failed = 0;

function check(name, cond, detail = "") {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function toArrayBuffer(buf) {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

const MEDIA_FORMATS = new Set(["docx", "odt", "epub", "ipynb"]);

// ===== 内存构造最小 odt / epub（真实可被 pandoc 解析的包结构） =====

async function makeOdt() {
  const zip = new JSZip();
  zip.file("mimetype", "application/vnd.oasis.opendocument.text");
  zip.file(
    "meta.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <office:meta>
    <dc:title>ODT Test Doc</dc:title>
    <meta:initial-creator>Li Si</meta:initial-creator>
    <dc:creator>Li Si</dc:creator>
    <meta:creation-date>2026-02-01T08:30:00</meta:creation-date>
  </office:meta>
</office:document-meta>`
  );
  zip.file(
    "content.xml",
    `<?xml version="1.0" encoding="UTF-8"?>
<office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0">
  <office:body><office:text>
    <text:h text:outline-level="1">Hello ODT</text:h>
    <text:p>Some paragraph from LibreOffice.</text:p>
  </office:text></office:body>
</office:document-content>`
  );
  return zip.generateAsync({ type: "arraybuffer" });
}

async function makeEpub() {
  const zip = new JSZip();
  zip.file("mimetype", "application/epub+zip");
  zip.file(
    "META-INF/container.xml",
    `<?xml version="1.0"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>`
  );
  zip.file(
    "OEBPS/content.opf",
    `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:title>EBook Title</dc:title>
    <dc:creator>Auth Or</dc:creator>
    <dc:date>2025-12-01</dc:date>
  </metadata>
  <manifest><item id="ch1" href="ch1.xhtml" media-type="application/xhtml+xml"/></manifest>
  <spine><itemref idref="ch1"/></spine>
</package>`
  );
  zip.file(
    "OEBPS/ch1.xhtml",
    `<?xml version="1.0" encoding="UTF-8"?>
<html xmlns="http://www.w3.org/1999/xhtml"><head><title>ch1</title></head>
<body><h1>Chapter 1</h1><p>Body text from the ebook.</p></body></html>`
  );
  return zip.generateAsync({ type: "arraybuffer" });
}

const MIN_IPYNB = JSON.stringify({
  cells: [
    {
      cell_type: "markdown",
      metadata: {},
      source: ["# Notebook Heading\n", "Notebook **text**."],
    },
    {
      cell_type: "code",
      execution_count: null,
      metadata: {},
      outputs: [],
      source: [],
    },
  ],
  metadata: {},
  nbformat: 4,
  nbformat_minor: 4,
});

async function main() {
  // ===== [1] pandocFormatForFile：扩展名映射 =====
  console.log("\n[1] pandocFormatForFile: 扩展名 → reader");
  check(".docx → docx", pandocFormatForFile("a.docx") === "docx");
  check("大小写不敏感", pandocFormatForFile("A.DOCX") === "docx");
  check(".odt → odt", pandocFormatForFile("a.odt") === "odt");
  check(".epub → epub", pandocFormatForFile("a.epub") === "epub");
  check(".html/.htm → html", pandocFormatForFile("a.htm") === "html");
  check(".md → markdown", pandocFormatForFile("a.md") === "markdown");
  check(".markdown → markdown", pandocFormatForFile("a.markdown") === "markdown");
  check(".rst → rst", pandocFormatForFile("a.rst") === "rst");
  check(".tex → latex", pandocFormatForFile("a.tex") === "latex");
  check(".org → org", pandocFormatForFile("a.org") === "org");
  check(".csv → csv", pandocFormatForFile("a.csv") === "csv");
  check(".tsv → tsv", pandocFormatForFile("a.tsv") === "tsv");
  check(".mediawiki → mediawiki", pandocFormatForFile("a.mediawiki") === "mediawiki");
  check(".wiki → mediawiki", pandocFormatForFile("a.wiki") === "mediawiki");
  check(".docbook → docbook", pandocFormatForFile("a.docbook") === "docbook");
  check(".dbk → docbook", pandocFormatForFile("a.dbk") === "docbook");
  check(".opml → opml", pandocFormatForFile("a.opml") === "opml");
  check(".ipynb → ipynb", pandocFormatForFile("a.ipynb") === "ipynb");
  check(".doc → null（旧版二进制不猜）", pandocFormatForFile("a.doc") === null);
  check(".xml → null（二义性不猜）", pandocFormatForFile("a.xml") === null);
  check("无扩展名 → null", pandocFormatForFile("README") === null);

  // ===== [2] 注册表完整性：accept 列表与能力标记 =====
  console.log("\n[2] PANDOC_ACCEPT_ATTR / 能力标记");
  check("accept 含 .docx", PANDOC_ACCEPT_ATTR.includes(".docx"));
  check("accept 含 .ipynb", PANDOC_ACCEPT_ATTR.includes(".ipynb"));
  check("accept 含 .doc（放行走友好提示）", PANDOC_ACCEPT_ATTR.includes(".doc"));
  check("14 种输入格式", PANDOC_INPUT_FORMATS.length === 14, `${PANDOC_INPUT_FORMATS.length}`);
  check("docx MIME", pandocFormatInfo("docx").mime.includes("wordprocessingml"));
  check("epub MIME", pandocFormatInfo("epub").mime === "application/epub+zip");
  check("hasMetadata 仅 docx/odt/epub", JSON.stringify(PANDOC_INPUT_FORMATS.filter((f) => f.hasMetadata).map((f) => f.format)) === '["docx","odt","epub"]');
  check(
    "hasEmbeddedMedia 仅 docx/odt/epub/ipynb",
    JSON.stringify(PANDOC_INPUT_FORMATS.filter((f) => f.hasEmbeddedMedia).map((f) => f.format)) === '["docx","odt","epub","ipynb"]'
  );

  // ===== [3] buildPandocOptions：fromFormat 泛化 =====
  console.log("\n[3] buildPandocOptions: fromFormat 泛化");
  for (const info of PANDOC_INPUT_FORMATS) {
    const o = buildPandocOptions(DEFAULT_OPTIONS, `x${info.extensions[0]}`, info.format);
    check(`from=${info.format}`, o.from === info.format);
    check(
      `${info.format} extract-media ${MEDIA_FORMATS.has(info.format) ? "存在" : "缺省"}`,
      MEDIA_FORMATS.has(info.format) ? o["extract-media"] === "." : o["extract-media"] === undefined
    );
  }
  const oSetext = buildPandocOptions(
    { ...DEFAULT_OPTIONS, headingStyle: "setext" },
    "a.md",
    "markdown"
  );
  check("setext 对任意格式生效", oSetext["markdown-headings"] === "setext");

  // csv/tsv 单元格是 Para 块，GFM 开启时必须用 gfm writer 才输出 pipe table
  const oCsv = buildPandocOptions(DEFAULT_OPTIONS, "a.csv", "csv");
  const oTsv = buildPandocOptions(DEFAULT_OPTIONS, "a.tsv", "tsv");
  const oCsvPlain = buildPandocOptions({ ...DEFAULT_OPTIONS, gfm: false }, "a.csv", "csv");
  const oDocxGfm = buildPandocOptions(DEFAULT_OPTIONS, "a.docx", "docx");
  check("csv + gfm → gfm writer（pipe table）", oCsv.to === "gfm", oCsv.to);
  check("tsv + gfm → gfm writer", oTsv.to === "gfm", oTsv.to);
  check("csv 非 gfm → plain markdown", oCsvPlain.to === "markdown-link_attributes-raw_html", oCsvPlain.to);
  check("docx + gfm 仍走 markdown+扩展（P2 回归）", oDocxGfm.to === "markdown+pipe_tables+strikeout+task_lists-link_attributes-raw_html", oDocxGfm.to);

  // ===== [4] extractMetaForFile：odt / epub / docx / 其余格式 =====
  console.log("\n[4] extractMetaForFile: 元数据提取分发");
  const odtAb = await makeOdt();
  const odtMeta = await extractMetaForFile("doc.odt", odtAb);
  check("odt title", odtMeta.title === "ODT Test Doc", odtMeta.title);
  check("odt author", odtMeta.author === "Li Si", odtMeta.author);
  check("odt created", (odtMeta.created ?? "").startsWith("2026-02-01"), odtMeta.created);
  const odtFm = renderFrontMatter(odtMeta);
  check("odt front matter 含 title/date", odtFm.includes("title: ODT Test Doc") && odtFm.includes("date: 2026-02-01"), odtFm);

  const epubAb = await makeEpub();
  const epubMeta = await extractMetaForFile("book.epub", epubAb);
  check("epub title", epubMeta.title === "EBook Title", epubMeta.title);
  check("epub author", epubMeta.author === "Auth Or", epubMeta.author);
  const epubFm = renderFrontMatter(epubMeta);
  check("epub front matter 含 title", epubFm.includes("title: EBook Title"), epubFm);

  const docxAb = toArrayBuffer(readFileSync(join(root, "test-fixtures", "sample.docx")));
  const docxMeta = await extractMetaForFile("sample.docx", docxAb);
  check("docx 回归（dispatcher）", docxMeta.title === "Test Document 测试文档", docxMeta.title);

  const mdMeta = await extractMetaForFile("notes.md", new TextEncoder().encode("# Hi").buffer);
  check("md → {}（无元数据提取）", Object.keys(mdMeta).length === 0);
  const badEpub = await extractMetaForFile("broken.epub", new ArrayBuffer(8));
  check("损坏 epub → {}", Object.keys(badEpub).length === 0);

  // ===== [5] 真实 pandoc-wasm e2e：多输入格式 → markdown =====
  // odt 用 pandoc 自身 writer 生成（最小手工 odt 结构不被 reader 接受），
  // 顺带验证 markdown→odt→markdown roundtrip。
  console.log("\n[5] e2e: 多格式 → markdown（真实 wasm）");
  const roundtripOdtAb = (async () => {
    const w = await convert(
      { from: "markdown", to: "odt", "output-file": "gen.odt" },
      "# Hello ODT\n\nSome paragraph from LibreOffice.\n",
      {}
    );
    const f = w.files?.["gen.odt"];
    if (!f) throw new Error("pandoc odt writer 未产出文件");
    return f.arrayBuffer();
  })();
  const cases = [
    ["notes.md", "markdown", "# Heading\n\nSome **bold** text.\n", "# Heading"],
    ["page.html", "html", "<h1>HTML Title</h1><p>HTML para.</p>", "HTML Title"],
    ["table.csv", "csv", "a,b\n1,2\n", "| a"],
    ["table.tsv", "tsv", "a\tb\n1\t2\n", "| a"],
    ["doc.rst", "rst", "RST Title\n=========\n\nRST paragraph.\n", "RST Title"],
    ["tex.tex", "latex", "\\documentclass{article}\n\\begin{document}\n\\section{Intro}\nHello LaTeX.\n\\end{document}\n", "Intro"],
    ["plan.org", "org", "* Org Heading\nOrg body.\n", "Org Heading"],
    ["wiki.mediawiki", "mediawiki", "== Wiki H2 ==\nWiki text.\n", "Wiki H2"],
    // article 级 title 会被 pandoc 归入文档元数据（不进正文），section title 才是标题
    ["book.docbook", "docbook", '<article xmlns="http://docbook.org/ns/docbook" version="5.0"><section><title>DBK Title</title><para>DocBook paragraph.</para></section></article>', "DBK Title"],
    ["outline.opml", "opml", '<?xml version="1.0" encoding="UTF-8"?>\n<opml version="2.0"><head><title>t</title></head><body><outline text="Outline item"/></body></opml>', "Outline item"],
    ["book.epub", "epub", epubAb, "Chapter 1"],
    ["nb.ipynb", "ipynb", MIN_IPYNB, "Notebook Heading"],
    ["gen.odt", "odt", await roundtripOdtAb, "Hello ODT"],
  ];
  for (const [fileName, fmt, input, expect] of cases) {
    const data = typeof input === "string" ? new TextEncoder().encode(input).buffer : input;
    const opts = buildPandocOptions(DEFAULT_OPTIONS, fileName, fmt);
    const blob = new Blob([data], { type: pandocFormatInfo(fmt).mime });
    try {
      const r = await convert(opts, null, { [fileName]: blob });
      check(`${fileName} 转换非空`, r.stdout.trim().length > 0, "stdout 为空");
      check(`${fileName} 输出含期望片段`, r.stdout.includes(expect), r.stdout.slice(0, 80));
    } catch (e) {
      check(`${fileName} 转换`, false, e instanceof Error ? e.message : String(e));
    }
  }

  console.log(`\n结果：${passed} 通过，${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
