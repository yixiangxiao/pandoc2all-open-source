// PDF 输入（pdf-inspector 引擎）+ LLM 优化选项 的纯函数与真实 wasm e2e 测试。
// 运行：npx tsx scripts/test-pdf-llm-p1.mjs
// 纯函数部分覆盖 pandocFormats / pandocConvert 的新增分支；
// e2e 部分用 Node 加载真实 pdf_inspector_wasm_bg.wasm（复制到 public/pdf-inspector.wasm）
// 转换一个手工构造的最小文本型 PDF。
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

let passed = 0;
let failed = 0;
function test(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`  ✓ ${name}`);
    })
    .catch((err) => {
      failed++;
      console.error(`  ✗ ${name}`);
      console.error(`    ${err?.message ?? err}`);
    });
}

// ===== 纯函数（经 tsx 加载 TS 源） =====
const { PANDOC_ACCEPT_ATTR, isPdfFile, PDF_LANDING_PAGE, pandocFormatForFile } =
  await import("../lib/converter/pandocFormats.ts");
const {
  buildPandocOptions,
  buildPandocPasteOptions,
  buildPandocMarkdownSourceOptions,
} = await import("../lib/converter/pandocConvert.ts");
const { DEFAULT_OPTIONS } = await import("../lib/types.ts");

console.log("[1] pandocFormats：PDF 注册");
await test("PANDOC_ACCEPT_ATTR 包含 .pdf", () => {
  assert.ok(PANDOC_ACCEPT_ATTR.split(",").includes(".pdf"));
});
await test("isPdfFile 大小写不敏感", () => {
  assert.equal(isPdfFile("a.PDF"), true);
  assert.equal(isPdfFile("b.pdf"), true);
  assert.equal(isPdfFile("c.docx"), false);
});
await test("pandocFormatForFile 不识别 .pdf（PDF 不走 pandoc reader）", () => {
  assert.equal(pandocFormatForFile("x.pdf"), null);
});
await test("PDF_LANDING_PAGE.slug = pdf-to-markdown", () => {
  assert.equal(PDF_LANDING_PAGE.slug, "pdf-to-markdown");
});

console.log("[2] buildPandocOptions：llmOptimize → wrap=none");
await test("markdown 输出 + llmOptimize → wrap: none", () => {
  const opts = buildPandocOptions(
    { ...DEFAULT_OPTIONS, llmOptimize: true },
    "a.docx",
    "docx"
  );
  assert.equal(opts.wrap, "none");
});
await test("markdown 输出 无 llmOptimize → 无 wrap", () => {
  const opts = buildPandocOptions({ ...DEFAULT_OPTIONS }, "a.docx", "docx");
  assert.equal("wrap" in opts, false);
});
await test("html 输出 + llmOptimize → 不加 wrap（仅 markdown 生效）", () => {
  const opts = buildPandocOptions(
    { ...DEFAULT_OPTIONS, llmOptimize: true, outputFormat: "html" },
    "a.docx",
    "docx"
  );
  assert.equal("wrap" in opts, false);
});

console.log("[3] buildPandocPasteOptions / buildPandocMarkdownSourceOptions");
await test("paste + llmOptimize → wrap: none", () => {
  const opts = buildPandocPasteOptions({
    ...DEFAULT_OPTIONS,
    llmOptimize: true,
  });
  assert.equal(opts.wrap, "none");
});
await test("markdown 源串联：from=markdown + gfm writer", () => {
  const opts = buildPandocMarkdownSourceOptions(DEFAULT_OPTIONS);
  assert.equal(opts.from, "markdown");
  assert.ok(String(opts.to).startsWith("markdown+pipe_tables"));
});
await test("markdown 源串联：html 输出 → to=html", () => {
  const opts = buildPandocMarkdownSourceOptions({
    ...DEFAULT_OPTIONS,
    outputFormat: "html",
  });
  assert.equal(opts.to, "html");
});
await test("markdown 源串联：llmOptimize → wrap: none", () => {
  const opts = buildPandocMarkdownSourceOptions({
    ...DEFAULT_OPTIONS,
    llmOptimize: true,
  });
  assert.equal(opts.wrap, "none");
});

// ===== 真实 wasm e2e：手工构造最小文本型 PDF → pdf-inspector → Markdown =====
// 构造单页 PDF：Catalog/Pages/Page/Contents(stream)/Font，手工计算 xref 偏移
function makePdf(text, streamOverride) {
  const stream = streamOverride ?? `BT /F1 24 Tf 72 700 Td (${text}) Tj ET`;
  const objs = [
    null, // 占位，对象编号从 1 开始
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];
  let out = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 1; i < objs.length; i++) {
    offsets[i] = out.length;
    out += `${i} 0 obj\n${objs[i]}\nendobj\n`;
  }
  const xrefStart = out.length;
  out += `xref\n0 ${objs.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objs.length; i++) {
    out += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  out += `trailer\n<< /Size ${objs.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  // latin1 保证 1 字节 = 1 字符，xref 偏移与字节一致
  return Buffer.from(out, "latin1");
}

console.log("[4] 真实 pdf-inspector wasm e2e（Node）");
const wasmPath = path.join(root, "public", "pdf-inspector.wasm");
const pdfMod = await import("@firecrawl/pdf-inspector-wasm");
await test("init：加载 public/pdf-inspector.wasm", async () => {
  const bytes = readFileSync(wasmPath);
  await pdfMod.default(new Uint8Array(bytes));
  assert.ok(pdfMod.version().length > 0);
});

await test("processPdf：文本型 PDF → Markdown 含原文", () => {
  const bytes = new Uint8Array(makePdf("Hello PDF to Markdown"));
  const result = pdfMod.processPdf(bytes);
  assert.equal(result.pdfType, "TextBased");
  assert.ok(
    (result.markdown ?? "").includes("Hello PDF to Markdown"),
    `markdown missing text: ${JSON.stringify(result.markdown?.slice(0, 200))}`
  );
});

await test("processPdf：compact profile（LLM 优化档）正常输出", () => {
  const bytes = new Uint8Array(makePdf("Compact profile test"));
  const result = pdfMod.processPdf(bytes, { profile: "compact" });
  assert.ok((result.markdown ?? "").includes("Compact profile test"));
});

await test("processPdf：扫描型（无文本）PDF → markdown 为空", () => {
  // 空内容流页面 = 无文本层；markdown 缺失/为空即触发管线 PDF_NO_TEXT
  const bytes = new Uint8Array(makePdf(""));
  const result = pdfMod.processPdf(bytes);
  assert.ok(!(result.markdown ?? "").trim());
});

await test("structured text PDF preserves a simple grid and nested item text", () => {
  const xy = (x, y, text) => "BT /F1 12 Tf " + x + " " + y + " Td (" + text + ") Tj ET";
  const stream = [xy(72,730,"1. Review"), xy(90,708,"a. Check totals"), xy(72,686,"2. Publish"), "1 w 72 620 m 320 620 l S 72 590 m 320 590 l S 72 560 m 320 560 l S 72 560 m 72 620 l S 196 560 m 196 620 l S 320 560 m 320 620 l S", xy(82,601,"Item"), xy(206,601,"Qty"), xy(82,571,"Paper"), xy(206,571,"3")].join("\n");
  for (const profile of ["fidelity", "compact"]) {
    const r = pdfMod.processPdf(new Uint8Array(makePdf("", stream)), { profile });
    assert.ok(r.markdown.includes("|Item|Qty|") && r.markdown.includes("|Paper|3|"));
    assert.ok(r.markdown.includes("a. Check totals"));
  }
});

console.log(`\n结果：${passed} 通过，${failed} 失败`);
process.exit(failed > 0 ? 1 : 0);
