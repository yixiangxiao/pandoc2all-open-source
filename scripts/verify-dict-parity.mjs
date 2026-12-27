// 校验新语言字典与 en.json 的结构/键位/占位符奇偶性
// 用法: node scripts/verify-dict-parity.mjs [locale ...]
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dictDir = join(__dirname, "..", "i18n", "dictionaries");
const en = JSON.parse(readFileSync(join(dictDir, "en.json"), "utf8"));

const targets = process.argv.slice(2);
const PH_RE = /\{(\w+)\}/g;

function collectKeys(obj, prefix, out) {
  if (Array.isArray(obj)) {
    out.arr[prefix] = obj.length;
    obj.forEach((v, i) => collectKeys(v, `${prefix}[${i}]`, out));
  } else if (obj && typeof obj === "object") {
    for (const k of Object.keys(obj)) {
      const p = prefix ? `${prefix}.${k}` : k;
      out.keys.add(p);
      collectKeys(obj[k], p, out);
    }
  } else if (typeof obj === "string") {
    const ph = (obj.match(PH_RE) || []).sort().join(",");
    if (ph) out.placeholders[prefix] = ph;
  }
}

const enOut = { keys: new Set(), arr: {}, placeholders: {} };
collectKeys(en, "", enOut);

let allOk = true;
for (const loc of targets) {
  console.log(`\n=== ${loc}.json ===`);
  let raw;
  try {
    raw = readFileSync(join(dictDir, `${loc}.json`), "utf8");
  } catch (e) {
    console.log(`  ✗ 文件不存在: ${e.message}`);
    allOk = false;
    continue;
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    console.log(`  ✗ JSON 解析失败: ${e.message}`);
    allOk = false;
    continue;
  }
  const locOut = { keys: new Set(), arr: {}, placeholders: {} };
  collectKeys(data, "", locOut);

  const missing = [...enOut.keys].filter((k) => !locOut.keys.has(k));
  const extra = [...locOut.keys].filter((k) => !enOut.keys.has(k));
  const arrMismatch = Object.entries(enOut.arr)
    .filter(([k, len]) => locOut.arr[k] !== len)
    .map(([k, len]) => `${k}: en=${len} ${loc}=${locOut.arr[k] ?? "missing"}`);
  const phMismatch = Object.entries(enOut.placeholders)
    .filter(([k, ph]) => locOut.placeholders[k] !== ph)
    .map(([k, ph]) => `${k}: en=[${ph}] ${loc}=[${locOut.placeholders[k] ?? "missing"}]`);

  console.log(`  键总数 en=${enOut.keys.size} ${loc}=${locOut.keys.size}`);
  if (missing.length) { console.log(`  ✗ 缺失键 (${missing.length}): ${missing.slice(0,15).join(", ")}${missing.length>15?" …":""}`); allOk = false; }
  else console.log(`  ✓ 无缺失键`);
  if (extra.length) { console.log(`  ⚠ 多余键 (${extra.length}): ${extra.slice(0,15).join(", ")}${extra.length>15?" …":""}`); allOk = false; }
  if (arrMismatch.length) { console.log(`  ✗ 数组长度不一致 (${arrMismatch.length}): ${arrMismatch.slice(0,10).join(" | ")}`); allOk = false; }
  else console.log(`  ✓ 数组长度一致`);
  if (phMismatch.length) { console.log(`  ✗ 占位符不一致 (${phMismatch.length}): ${phMismatch.slice(0,10).join(" | ")}`); allOk = false; }
  else console.log(`  ✓ 占位符一致`);
}

console.log(`\n${allOk ? "✅ 全部通过" : "❌ 存在差异，见上"}`);
process.exit(allOk ? 0 : 1);
