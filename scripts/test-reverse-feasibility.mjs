// 可行性验证：pandoc-wasm 能否从 .md 生成 .docx？
// 运行：npx tsx scripts/test-reverse-feasibility.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { createPandocInstance } from "pandoc-wasm/src/core.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const wasmPath = join(root, "public", "pandoc.wasm");

console.log("\n=== Pandoc WASM 反向转换可行性验证 ===\n");

const mdInput = `# Test Document

This is a **reverse conversion** test.

## Lists

- Item one
- Item two
  - Nested item
- Item three

## Table

| Name | Value |
|------|-------|
| A    | 1     |
| B    | 2     |

## Quote

> This is a block quote.

![Alt text](media/image1.png)
`;

async function main() {
  let buf: ArrayBuffer;
  try {
    buf = readFileSync(wasmPath);
    console.log(`✓ wasm loaded: ${(buf.byteLength / 1048576).toFixed(1)} MB`);
  } catch (e) {
    console.error("✗ 无法读取 pandoc.wasm：", e.message);
    process.exit(1);
  }

  const instance = await createPandocInstance(buf);
  console.log("✓ Pandoc instance created");

  // 测试 1: markdown → docx
  console.log("\n[1] markdown → docx (binary output)");
  {
    const files: Record<string, Blob> = {};
    const result = await instance.convert(
      {
        from: "markdown",
        to: "docx",
        "output-file": "test.docx",
      },
      mdInput,
      files
    );
    console.log(`  result.stdout: ${result.stdout?.slice(0, 100) || "(empty/binary)"}`);
    console.log(`  result.files keys: ${Object.keys(result.files || {}).join(", ")}`);
    console.log(`  result.warnings: ${result.warnings?.length || 0}`);

    if (result.files && result.files["test.docx"]) {
      const docxBlob = result.files["test.docx"];
      const arr = await docxBlob.arrayBuffer();
      console.log(`  ✓ docx blob size: ${(arr.byteLength / 1024).toFixed(1)} KB`);
      // .docx 是 ZIP，以 PK 开头
      const header = new Uint8Array(arr, 0, 2);
      if (header[0] === 0x50 && header[1] === 0x4b) {
        console.log("  ✓ 是有效的 ZIP 格式（docx 本质）");
        const outPath = join(root, "test-fixtures", "reverse-test.docx");
        writeFileSync(outPath, Buffer.from(arr));
        console.log(`  ✓ 已写入 ${outPath}`);
      } else {
        console.error(`  ✗ 不是有效的 ZIP！前两字节: ${header[0].toString(16)} ${header[1].toString(16)}`);
      }
    } else {
      console.error("  ✗ result.files 中没有 test.docx！");
    }
  }

  // 测试 2: markdown → html (text output)
  console.log("\n[2] markdown → html (text output)");
  {
    const result = await instance.convert(
      {
        from: "markdown",
        to: "html",
      },
      mdInput,
      {}
    );
    console.log(`  result.stdout length: ${result.stdout?.length || 0}`);
    console.log(`  result.warnings: ${result.warnings?.length || 0}`);
    if (result.stdout && result.stdout.includes("<h1")) {
      console.log("  ✓ 包含 <h1> 标签");
    } else {
      console.error("  ✗ 输出不包含 <h1>");
    }
  }

  // 测试 3: markdown → odt (binary output)
  console.log("\n[3] markdown → odt (binary output)");
  {
    const result = await instance.convert(
      {
        from: "markdown",
        to: "odt",
        "output-file": "test.odt",
      },
      mdInput,
      {}
    );
    if (result.files && result.files["test.odt"]) {
      const odtBlob = result.files["test.odt"];
      const arr = await odtBlob.arrayBuffer();
      console.log(`  ✓ odt blob size: ${(arr.byteLength / 1024).toFixed(1)} KB`);
      const header = new Uint8Array(arr, 0, 2);
      if (header[0] === 0x50 && header[1] === 0x4b) {
        console.log("  ✓ 是有效的 ZIP 格式（odt 本质）");
      } else {
        console.error(`  ✗ 不是有效的 ZIP！前两字节: ${header[0].toString(16)} ${header[1].toString(16)}`);
      }
    } else {
      console.error("  ✗ result.files 中没有 test.odt！");
    }
  }

  // 测试 4: markdown → pdf (binary output，需要 system font/tex — 可能失败)
  console.log("\n[4] markdown → pdf (binary output, 可能失败)");
  {
    try {
      const result = await instance.convert(
        {
          from: "markdown",
          to: "pdf",
          "output-file": "test.pdf",
        },
        mdInput,
        {}
      );
      console.log(`  result.stderr: ${result.stderr?.slice(0, 200) || "(empty)"}`);
      if (result.files && result.files["test.pdf"]) {
        console.log("  ✓ 成功生成 PDF（意外！）");
      } else {
        console.log("  ℹ PDF 需要 LaTeX 引擎/字体，在浏览器中大概率失败（预期内）");
      }
    } catch (e) {
      console.log(`  ℹ PDF 转换失败（预期内，需要 LaTeX 引擎）: ${e.message}`);
    }
  }

  console.log("\n=== 验证完成 ===\n");
}

main().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
