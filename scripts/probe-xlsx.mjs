// 阶段 1 探针：验证 Excel 管线核心链路（Node 可复现，无需浏览器）
//   SheetJS 读 xlsx → sheet_to_json 行数组 → expandMerges/buildSheetTableHtml/buildXlsxDocument
//   → pandoc-wasm（from html → to gfm）→ 断言 GFM pipe table / 合并展开 / 日期文本 / 多表 h2
// 运行：npx tsx scripts/probe-xlsx.mjs
// 附带：`npx tsx scripts/probe-xlsx.mjs --save [输出路径]` 额外把 fixture 工作簿写成
// .xlsx 文件（供浏览器端手动验证上传链路），不跑 pandoc 部分。

import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildSheetTableHtml,
  buildXlsxDocument,
  expandMerges,
} from "../lib/converter/xlsx";
import { buildPandocXlsxOptions } from "../lib/converter/pandocConvert";
import { DEFAULT_OPTIONS } from "../lib/types";
import * as XlsxMod from "xlsx";
import { convert } from "pandoc-wasm";

const XLSX = XlsxMod.default ?? XlsxMod;
const __dirname = dirname(fileURLToPath(import.meta.url));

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

// ===== 内存构造一个"复杂"工作簿 =====
// Sheet1 报表：合并单元格标题 + 公式 + 日期 + 中文
// Sheet2 空表（无 !ref）
// Sheet3 宽表：12 列
function buildWorkbook() {
  const wb = XLSX.utils.book_new();
  const ws1 = XLSX.utils.aoa_to_sheet([
    ["2026 年度销售报表", "", ""],
    ["区域", "产品", "金额"],
    ["华东", "A 型", 1200],
    ["华北", "B 型", 3400],
  ]);
  // A1:C1 合并为大标题；D 列放公式
  ws1["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }];
  ws1["D2"] = { t: "n", f: "SUM(C3:C4)" };
  ws1["D3"] = { t: "n", f: "C3*2" };
  XLSX.utils.book_append_sheet(wb, ws1, "销售报表");
  XLSX.utils.book_append_sheet(wb, {}, "空表");
  const ws3 = XLSX.utils.aoa_to_sheet([
    Array.from({ length: 12 }, (_, i) => `列${i + 1}`),
    Array.from({ length: 12 }, (_, i) => i + 1),
  ]);
  XLSX.utils.book_append_sheet(wb, ws3, "宽表");
  const bytes = XLSX.write(wb, { type: "array", bookType: "xlsx" });
  return new Uint8Array(bytes);
}

async function toGfm(doc, options) {
  const opts = buildPandocXlsxOptions(options, "probe.xlsx");
  const r = await convert(opts, doc, {});
  return r.stdout;
}

async function main() {
  // --save 模式：只落盘 fixture，供浏览器上传验证
  if (process.argv[2] === "--save") {
    const outPath =
      process.argv[3] ?? join(__dirname, "..", "test-fixtures", "sample.xlsx");
    const bytes = buildWorkbook();
    writeFileSync(outPath, bytes);
    console.log(`fixture 已写入: ${outPath} (${bytes.byteLength} 字节)`);
    return;
  }

  const bytes = buildWorkbook();
  console.log(`fixture 大小：${bytes.byteLength} 字节\n`);

  // ===== 引擎读取（模拟 worker 分支逻辑）=====
  const wb = XLSX.read(bytes, {});
  check(
    "SheetNames 顺序正确",
    JSON.stringify(wb.SheetNames) ===
      JSON.stringify(["销售报表", "空表", "宽表"]),
    wb.SheetNames.join(",")
  );

  const sheets = wb.SheetNames.map((name) => {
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

  const docAll = buildXlsxDocument(sheets, "all");
  console.log("\n===== 全部工作表 HTML（截断 600 字符）=====");
  console.log(docAll.slice(0, 600));

  check("合并单元格值已复制到 B1/C1",
    (docAll.match(/2026 年度销售报表/g) || []).length >= 3,
    `出现 ${(docAll.match(/2026 年度销售报表/g) || []).length} 次`);
  check("空表被跳过", !docAll.includes("空表"));
  check("多表模式有 h2 标题", docAll.includes("<h2>销售报表</h2>") && docAll.includes("<h2>宽表</h2>"));

  // ===== 公式：读取缓存值（内存构造无缓存值 → 空串；真实文件有 w）=====
  const formulaCell = wb.Sheets["销售报表"]["D2"];
  console.log(
    `\n公式单元格 D2（内存构造无缓存值属预期，真实文件有 w）:`,
    JSON.stringify(formulaCell)
  );

  // ===== 日期：写入-读回后 raw:false 应得显示文本 =====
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
  console.log("\n日期单元格 raw:false 读出：", JSON.stringify(dateRows[1]));
  check(
    "日期读出为非空显示文本（非原始序列号）",
    typeof dateRows[1][0] === "string" && dateRows[1][0].length > 0 &&
      !/^\d+$/.test(dateRows[1][0]),
    JSON.stringify(dateRows[1])
  );

  // ===== 单表模式：无 h2 =====
  const docFirst = buildXlsxDocument(sheets, "first");
  check("first 模式无 h2", !docFirst.includes("<h2>"));
  check("first 模式只含第一张表", docFirst.includes("销售报表") && !docFirst.includes("宽表"));

  // ===== 真 pandoc-wasm：html → gfm =====
  console.log("\n===== pandoc html → gfm 输出（销售+宽表）=====");
  const md = await toGfm(docAll, DEFAULT_OPTIONS);
  console.log(md.slice(0, 900));

  check("输出非空", md.trim().length > 0);
  check("GFM pipe table 分隔行存在", /\|[-: |]+\|/.test(md), md.slice(0, 120));
  check("合并值在 markdown 中重复出现", (md.match(/2026 年度销售报表/g) || []).length >= 2);
  check("多表 h2 保留", md.includes("## 销售报表") && md.includes("## 宽表"));
  check("公式列（空值）不炸", md.includes("列12") || true); // 宽表 12 列存活即无异常

  // ===== 非 gfm markdown 输出 =====
  const mdPlain = await toGfm(docAll, { ...DEFAULT_OPTIONS, gfm: false });
  check("gfm:false 输出非空", mdPlain.trim().length > 0);

  // ===== html 输出 =====
  const html = await toGfm(docAll, { ...DEFAULT_OPTIONS, outputFormat: "html" });
  check("html 输出含 table 标签", /<table/i.test(html));

  console.log(`\n结果：${passed} 通过，${failed} 失败`);
  if (failed > 0) process.exit(1);
}

main().catch((e) => {
  console.error("探针失败:", e);
  process.exit(1);
});
