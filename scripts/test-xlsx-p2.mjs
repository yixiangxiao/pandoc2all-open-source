// P2：xlsx 管线端到端（真 SheetJS 读文件 + 真 pandoc-wasm html→gfm）
//   覆盖：合并单元格展开 / 公式（取缓存值或空）/ 多表 h2 / 空表跳过 / 宽表
//   以及 first 模式 / html 输出 / rst 输出的基本形态
// 前置：node scripts/make-fixtures.mjs 已生成 test-fixtures/sample.xlsx
// 运行：npx tsx scripts/test-xlsx-p2.mjs

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import * as XlsxMod from "xlsx";
import { convert } from "pandoc-wasm";
import {
  buildSheetTableHtml,
  buildXlsxDocument,
  expandMerges,
} from "../lib/converter/xlsx";
import { buildPandocXlsxOptions } from "../lib/converter/pandocConvert";
import { DEFAULT_OPTIONS } from "../lib/types";

const XLSX = XlsxMod.default ?? XlsxMod;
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

// 模拟 worker 分支的完整读取逻辑（SheetJS → 行数组 → 合并展开 → 建表）
function readSheets(bytes) {
  const wb = XLSX.read(bytes, {});
  return wb.SheetNames.map((name) => {
    const ws = wb.Sheets[name];
    if (!ws || !ws["!ref"]) return { name, html: "" };
    const rows = XLSX.utils.sheet_to_json(ws, {
      header: 1,
      raw: false,
      defval: "",
      blankrows: false,
    });
    const expanded = expandMerges(rows, ws["!merges"]);
    return { name, html: buildSheetTableHtml(expanded) };
  });
}

async function toFormat(doc, options) {
  const r = await convert(buildPandocXlsxOptions(options, "sample.xlsx"), doc, {});
  return r.stdout;
}

async function main() {
  const bytes = new Uint8Array(readFileSync(join(root, "test-fixtures", "sample.xlsx")));
  console.log(`fixture：${bytes.byteLength} 字节\n`);

  const sheets = readSheets(bytes);
  check("3 个工作表名", JSON.stringify(sheets.map((s) => s.name)) === JSON.stringify(["销售报表", "空表", "宽表"]));
  check("空表 html 为空", sheets[1].html === "");
  check("有数据表 html 非空", sheets[0].html !== "" && sheets[2].html !== "");

  // ===== 默认 all → markdown/gfm =====
  const docAll = buildXlsxDocument(sheets, "all");
  const md = await toFormat(docAll, DEFAULT_OPTIONS);
  console.log("\n===== all → gfm =====\n" + md.slice(0, 700));
  check("GFM pipe 分隔行", /\|[-: |]+\|/.test(md));
  check("多表 h2", md.includes("## 销售报表") && md.includes("## 宽表"));
  check("空表跳过", !md.includes("空表"));
  check("合并值重复 ≥3", (md.match(/2026 年度销售报表/g) || []).length >= 3);
  check("中文内容存活", md.includes("华东") && md.includes("金额"));
  check("宽表 12 列存活", md.includes("列12"));

  // ===== first → markdown/gfm =====
  const docFirst = buildXlsxDocument(sheets, "first");
  const mdFirst = await toFormat(docFirst, DEFAULT_OPTIONS);
  check("first 无 h2", !mdFirst.includes("## 销售报表") && !mdFirst.includes("## 宽表"));
  check("first 只有第一表", mdFirst.includes("华东") && !mdFirst.includes("列12"));

  // ===== html 输出 =====
  const html = await toFormat(docAll, { ...DEFAULT_OPTIONS, outputFormat: "html" });
  check("html 含 table", /<table/i.test(html));
  check("html 含 h2", /<h2[^>]*>销售报表<\/h2>/i.test(html));

  // ===== rst 输出 =====
  const rst = await toFormat(docAll, { ...DEFAULT_OPTIONS, outputFormat: "rst" });
  check("rst 非空", rst.trim().length > 0);
  check("rst 含中文", rst.includes("华东"));

  // ===== 日期单元格（写入-读回后 raw:false 应得显示文本）=====
  const wbDate = XLSX.utils.book_new();
  const wsDate = XLSX.utils.aoa_to_sheet([["日期", "数值"], [new Date(2026, 0, 15), 42]]);
  XLSX.utils.book_append_sheet(wbDate, wsDate, "Sheet1");
  const dateBytes = new Uint8Array(
    XLSX.write(wbDate, { type: "array", bookType: "xlsx" })
  );
  const wbDate2 = XLSX.read(dateBytes, {});
  const dateRows = XLSX.utils.sheet_to_json(wbDate2.Sheets["Sheet1"], {
    header: 1,
    raw: false,
    defval: "",
  });
  check(
    "日期读为显示文本",
    typeof dateRows[1][0] === "string" && dateRows[1][0].length > 0 && !/^\d+$/.test(dateRows[1][0]),
    JSON.stringify(dateRows[1])
  );

  console.log(`\n结果：${passed} 通过，${failed} 失败`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error("e2e 失败:", e);
  process.exit(1);
});
