// P0 测试：pandoc-wasm docx → markdown API 验证
// 手动安装的依赖（公司 npm DNS 不通），直接从 node_modules 引

import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { convert } from "pandoc-wasm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const sampleDocx = join(root, "test-fixtures", "sample.docx");
if (!existsSync(sampleDocx)) {
  console.error("sample.docx not found at", sampleDocx);
  process.exit(1);
}

console.log("=".repeat(60));
console.log("Pandoc-WASM P0 测试");
console.log("=".repeat(60));

// 读取 docx 为 Blob（pandoc-wasm 接受 Blob）
const docxBuffer = readFileSync(sampleDocx);
const docxBlob = new Blob([docxBuffer], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });

const t0 = performance.now();

try {
  const result = await convert(
    {
      from: "docx",
      to: "markdown",
      // 不带 standalone: 只输出 markdown 正文，无 YAML front matter
    },
    null,
    {
      "sample.docx": docxBlob,
    }
  );

  const t1 = performance.now();
  console.log(`\n转换耗时: ${(t1 - t0).toFixed(1)} ms`);
  console.log(`输出长度: ${result.stdout.length} chars`);

  console.log("\n--- Markdown 输出 ---");
  console.log(result.stdout);

  console.log("\n--- Warnings ---");
  if (result.warnings && result.warnings.length > 0) {
    result.warnings.forEach((w) => console.warn("!", w));
  } else {
    console.log("(无)");
  }

  console.log("\n--- 提取的媒体文件 ---");
  const mediaFiles = Object.keys(result.mediaFiles || {});
  if (mediaFiles.length > 0) {
    mediaFiles.forEach((f) => console.log(`  + ${f}`));
  } else {
    console.log("(无 — sample.docx 里没有图片)");
  }

  console.log("\n--- stderr ---");
  if (result.stderr) console.log(result.stderr);
  else console.log("(空)");

  console.log("\n✅ Pandoc-WASM API 正常！");
} catch (e) {
  console.error("❌ 转换失败:", e);
  console.error(e.stack);
  process.exit(1);
}
