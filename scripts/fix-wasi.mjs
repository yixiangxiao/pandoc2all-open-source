// 从 unpkg 手动下载依赖，修复 PowerShell 写文件时的换行问题
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// 从 temp 文件复制的 wasi.js 不完整（random_get 被截断）。
// 直接从 unpkg 重拉原始内容。
const wasiUrl = "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/wasi.js";
const fsMemUrl = "https://unpkg.com/@bjorn3/browser_wasi_shim@0.4.2/dist/fs_mem.js";

async function fix() {
  for (const [url, relPath] of [
    [wasiUrl, "node_modules/@bjorn3/browser_wasi_shim/dist/wasi.js"],
    [fsMemUrl, "node_modules/@bjorn3/browser_wasi_shim/dist/fs_mem.js"],
  ]) {
    const fullPath = join(root, relPath);
    mkdirSync(dirname(fullPath), { recursive: true });
    console.log(`GET ${url}`);
    const res = await fetch(url);
    const buf = Buffer.from(await res.arrayBuffer());
    writeFileSync(fullPath, buf);
    console.log(`  ✔ ${relPath} (${buf.length} bytes)`);
  }
  console.log("\nDone.");
}

fix().catch(console.error);
