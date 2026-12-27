// 手动安装 pandoc-wasm 依赖（公司 npm registry DNS 不通）
// 从 unpkg.com 和 GitHub raw 直接拉文件到 node_modules

import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// 需要下载的所有文件：[url, 本地相对路径（基于 root）]
const downloads = [
  // --- @bjorn3/browser_wasi_shim (v0.4.2, dist 产物) ---
  [
    "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/index.js",
    "node_modules/@bjorn3/browser_wasi_shim/dist/index.js",
  ],
  [
    "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/wasi.js",
    "node_modules/@bjorn3/browser_wasi_shim/dist/wasi.js",
  ],
  [
    "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/fd.js",
    "node_modules/@bjorn3/browser_wasi_shim/dist/fd.js",
  ],
  [
    "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/fs_mem.js",
    "node_modules/@bjorn3/browser_wasi_shim/dist/fs_mem.js",
  ],
  [
    "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/wasi_defs.js",
    "node_modules/@bjorn3/browser_wasi_shim/dist/wasi_defs.js",
  ],
  [
    "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/debug.js",
    "node_modules/@bjorn3/browser_wasi_shim/dist/debug.js",
  ],
  [
    "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/strace.js",
    "node_modules/@bjorn3/browser_wasi_shim/dist/strace.js",
  ],
  // --- pandoc-wasm 核心代码 ---
  [
    "https://raw.githubusercontent.com/pandoc/pandoc-wasm/main/src/core.js",
    "node_modules/pandoc-wasm/src/core.js",
  ],
  [
    "https://raw.githubusercontent.com/pandoc/pandoc-wasm/main/src/index.browser.js",
    "node_modules/pandoc-wasm/src/index.browser.js",
  ],
  [
    "https://raw.githubusercontent.com/pandoc/pandoc-wasm/main/src/index.node.js",
    "node_modules/pandoc-wasm/src/index.node.js",
  ],
];

// 还需要手动加 package.json
const extraFiles = [
  {
    path: "node_modules/@bjorn3/browser_wasi_shim/package.json",
    content: JSON.stringify(
      {
        name: "@bjorn3/browser_wasi_shim",
        version: "0.4.2",
        type: "module",
        main: "dist/index.js",
        exports: {
          ".": { import: "./dist/index.js", default: "./dist/index.js" },
        },
      },
      null,
      2
    ),
  },
  {
    path: "node_modules/pandoc-wasm/package.json",
    content: JSON.stringify(
      {
        name: "pandoc-wasm",
        version: "1.1.0",
        type: "module",
        main: "index.js",
        browser: "./src/index.browser.js",
        exports: {
          ".": {
            node: "./src/index.node.js",
            browser: "./src/index.browser.js",
            default: "./index.js",
          },
          // 暴露 core.js 子路径：本项目直接 import 它（绕开 index.browser.js
          // 顶层的 import("./pandoc.wasm")，避免 58MB wasm 被当构建产物 emit）
          "./src/core.js": "./src/core.js",
          "./src/*": "./src/*",
        },
        dependencies: {
          "@bjorn3/browser_wasi_shim": "^0.4.2",
        },
      },
      null,
      2
    ),
  },
  {
    path: "node_modules/pandoc-wasm/index.js",
    content: `// Re-export from node entry (works for both node and bundlers)
export * from "./src/index.node.js";
`,
  },
];

async function main() {
  console.log("开始手动安装 pandoc-wasm 依赖...\n");

  let ok = 0;
  let fail = 0;

  for (const [url, relPath] of downloads) {
    const fullPath = join(root, relPath);
    try {
      mkdirSync(dirname(fullPath), { recursive: true });
      console.log(`  GET ${url}`);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      writeFileSync(fullPath, text, "utf-8");
      console.log(`    ✔ ${relPath} (${text.length} bytes)`);
      ok++;
    } catch (e) {
      console.log(`    ✗ ${relPath}: ${e.message}`);
      fail++;
    }
  }

  for (const f of extraFiles) {
    const fullPath = join(root, f.path);
    mkdirSync(dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, f.content, "utf-8");
    console.log(`  ✔ ${f.path} (extra)`);
    ok++;
  }

  // 复制 wasm 文件（如果 public/pandoc.wasm 存在的话）
  const publicWasm = join(root, "public", "pandoc.wasm");
  const nodeWasm = join(root, "node_modules", "pandoc-wasm", "src", "pandoc.wasm");
  if (existsSync(publicWasm) && !existsSync(nodeWasm)) {
    mkdirSync(dirname(nodeWasm), { recursive: true });
    const buf = await readFileSync(publicWasm);
    writeFileSync(nodeWasm, buf);
    console.log(`  ✔ node_modules/pandoc-wasm/src/pandoc.wasm (copied from public/)`);
  }

  console.log(`\n完成: ${ok} 成功, ${fail} 失败`);
  if (fail > 0) process.exit(1);
}

main().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
