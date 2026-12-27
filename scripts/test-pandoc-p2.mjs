// P2 回归测试：真实 pandoc-wasm 转换，验证图片输出 / 媒体路径 / 警告过滤
// 覆盖三个历史 bug：
//   1. {width="..in" height="..in"} 属性文本混入 markdown（link_attributes）
//   2. extract-media 双层嵌套 media/media/
//   3. INFO 级进度日志（Extracting ...）混入警告区
// 前置：node scripts/make-fixtures.mjs 已生成 test-fixtures/sample.docx
// 运行：npx tsx scripts/test-pandoc-p2.mjs

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { convert } from "pandoc-wasm";
import {
  buildPandocOptions,
  postProcessPandocResult,
} from "../lib/converter/pandocConvert";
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

const docxBlob = new Blob(
  [readFileSync(join(root, "test-fixtures", "sample.docx"))],
  {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  }
);

async function main() {
  console.log("\n[P2] 真实转换：sample.docx（含图片），GFM on + zip 模式");
  const options = DEFAULT_OPTIONS; // gfm=true, imageMode=zip
  const pandocOpts = buildPandocOptions(options, "sample.docx", "docx");
  const result = await convert(pandocOpts, null, { "sample.docx": docxBlob });

  check("输出非空", result.stdout.length > 0, `${result.stdout.length} chars`);
  check(
    "图片为纯 markdown 语法（raw stdout 带 ./ 前缀，postProcess 归一化）",
    /!\[sample pixel\]\(\.?\/?media\/image1\.png\)/.test(result.stdout),
    result.stdout.split("\n").find((l) => l.includes("image1")) ?? "(无图片行)"
  );
  check("无 {width=..} 属性文本", !result.stdout.includes("{width="));
  check("无 <img> HTML 退化", !result.stdout.includes("<img"));
  check(
    "mediaFiles 单层路径",
    JSON.stringify(Object.keys(result.mediaFiles ?? {})) ===
      JSON.stringify(["media/image1.png"]),
    JSON.stringify(Object.keys(result.mediaFiles ?? {}))
  );

  console.log("\n[P2] postProcessPandocResult：warnings 过滤 + 路径归一化");
  const processed = await postProcessPandocResult(result, options, {});
  check(
    "INFO 级 Extracting 日志被过滤",
    !processed.messages.some((m) => m.includes("Extracting")),
    JSON.stringify(processed.messages)
  );
  check(
    "markdown 引用与 zip 内路径一致（media/image1.png）",
    processed.markdown.includes("(media/image1.png)") &&
      !processed.markdown.includes("./media/"),
    ""
  );
  check(
    "images 数组含单张图",
    processed.images.length === 1 && processed.images[0].path === "media/image1.png",
    JSON.stringify(processed.images.map((i) => i.path))
  );

  console.log("\n[P2] base64 模式内联");
  const processed64 = await postProcessPandocResult(
    result,
    { ...options, imageMode: "base64" },
    {}
  );
  check(
    "data URI 内联成功",
    processed64.markdown.includes("data:image/png;base64,"),
    ""
  );
  check("images 清空", processed64.images.length === 0);

  console.log(`\n结果：${passed} 通过，${failed} 失败`);
  if (failed > 0) process.exit(1);
  console.log("✅ P2 回归通过");
}

main().catch((e) => {
  console.error("❌ P2 测试失败:", e);
  process.exit(1);
});
