// 纯 pandoc-wasm 完整测试（带 extract-media）
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { convert } from "pandoc-wasm";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const docxBuf = readFileSync(join(root, "test-fixtures", "sample.docx"));
const docxBlob = new Blob([docxBuf], {
  type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
});

async function main() {
  console.log("=".repeat(60));
  console.log("Pandoc-WASM 完整测试（docx + extract-media + GFM extensions）");
  console.log("=".repeat(60));

  const t0 = performance.now();
  const result = await convert(
    {
      from: "docx",
      to: "markdown+pipe_tables+strikeout",
      "input-file": "sample.docx",
      "extract-media": "media",
    },
    null,
    { "sample.docx": docxBlob }
  );
  const t1 = performance.now();

  console.log(`\n总耗时: ${(t1 - t0).toFixed(0)} ms`);
  console.log(`Markdown 长度: ${result.stdout.length} chars`);

  console.log("\n--- Markdown 输出 ---");
  console.log(result.stdout);

  console.log("\n--- 提取的媒体文件 ---");
  const media = Object.keys(result.media || {});
  if (media.length === 0) {
    console.log("(无)");
  } else {
    media.forEach((f) => {
      console.log(`  + ${f} (${result.media[f].size} bytes)`);
    });
  }

  console.log("\n--- Warnings ---");
  if (result.warnings?.length) result.warnings.forEach((w) => console.warn("!", w));
  else console.log("(无)");

  console.log("\n✅ 完成");
}

main().catch((e) => {
  console.error("FAIL:", e);
  process.exit(1);
});
