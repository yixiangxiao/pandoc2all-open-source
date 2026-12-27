// 分步测试 pandoc-wasm
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { convert, query } from "pandoc-wasm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

async function main() {
  console.log("=".repeat(60));
  console.log("Pandoc-WASM 分步验证");
  console.log("=".repeat(60));

  // 1. 版本查询
  console.log("\n[1] 查询版本...");
  const t0 = performance.now();
  const version = await query({ query: "version" });
  console.log(`    Pandoc: ${version} (${(performance.now() - t0).toFixed(0)}ms)`);

  // 2. Markdown → Markdown（stdin 模式验证）
  console.log("\n[2] Markdown → Markdown...");
  const md = `# Hello

This is **bold**, *italic*, and \`code\`.

- item one
- item two
  - nested

| A | B |
|---|---|
| 1 | 2 |

> A quote.
`;
  const r2 = await convert({ from: "markdown", to: "markdown" }, md, {});
  console.log("    输出前 200 字:", r2.stdout.slice(0, 200));

  // 3. docx → markdown（stdin 是 binary）
  console.log("\n[3] DOCX → Markdown...");
  const docxBuf = readFileSync(join(root, "test-fixtures", "sample.docx"));

  // 3a. 试 stdin 直接塞 binary 到 TextEncoder
  console.log("    3a. stdin 传 binary (TextEncoder 编码)...");
  const r3a = await convert({ from: "docx", to: "markdown" }, docxBuf, {});
  console.log(`    stdout: ${r3a.stdout.length} chars`);
  console.log(`    stderr: ${r3a.stderr.slice(0, 200)}`);

  // 3b. 用 files 挂载 docx 并在 options 指定输入
  console.log("\n    3b. files 挂载 + options['input-file']...");
  const docxBlob = new Blob([docxBuf], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
  const r3b = await convert(
    { from: "docx", to: "markdown", "input-file": "sample.docx" },
    null,
    { "sample.docx": docxBlob }
  );
  console.log(`    stdout: ${r3b.stdout.length} chars`);
  if (r3b.stdout.length > 0) console.log("    内容:", r3b.stdout.slice(0, 300));
  else console.log(`    stderr: ${r3b.stderr.slice(0, 300)}`);

  // 3c. 试 options["input-files"]（数组形式）
  console.log("\n    3c. options['input-files'] 数组...");
  const r3c = await convert(
    { from: "docx", to: "markdown", "input-files": ["sample.docx"] },
    null,
    { "sample.docx": docxBlob }
  );
  console.log(`    stdout: ${r3c.stdout.length} chars`);
  if (r3c.stdout.length > 0) console.log("    内容:", r3c.stdout.slice(0, 300));
  else console.log(`    stderr: ${r3c.stderr.slice(0, 300)}`);
}

main().catch((e) => {
  console.error("FAIL:", e.message);
  console.error(e.stack);
  process.exit(1);
});
