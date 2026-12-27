// P1：xlsx 管线纯函数测试（不依赖 SheetJS / pandoc-wasm，Node 直接跑）
//   expandMerges 边界 / buildSheetTableHtml 转义与结构 / buildXlsxDocument 模式与空表
//   buildPandocXlsxOptions writer 分发 / isXlsxFile 扩展名判定
// 运行：npx tsx scripts/test-xlsx-p1.mjs

import {
  buildSheetTableHtml,
  buildXlsxDocument,
  expandMerges,
  isXlsxFile,
} from "../lib/converter/xlsx";
import { buildPandocXlsxOptions } from "../lib/converter/pandocConvert";
import { PANDOC_ACCEPT_ATTR } from "../lib/converter/pandocFormats";
import { DEFAULT_OPTIONS } from "../lib/types";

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

// ===== isXlsxFile =====
check("isXlsxFile .xlsx", isXlsxFile("a.xlsx"));
check("isXlsxFile .XLSX 大小写", isXlsxFile("A.XLSX"));
check("isXlsxFile .xls", isXlsxFile("book.xls"));
check("isXlsxFile .xlsm 不接", !isXlsxFile("a.xlsm"));
check("isXlsxFile .csv 不接", !isXlsxFile("a.csv"));
check("isXlsxFile 无扩展名", !isXlsxFile("noext"));

// ===== PANDOC_ACCEPT_ATTR 含 xlsx =====
check("accept 含 .xlsx", PANDOC_ACCEPT_ATTR.split(",").includes(".xlsx"));
check("accept 含 .xls", PANDOC_ACCEPT_ATTR.split(",").includes(".xls"));

// ===== expandMerges =====
{
  const rows = [
    ["标题", "", ""],
    ["A", "B", "C"],
  ];
  const out = expandMerges(rows, [{ s: { r: 0, c: 0 }, e: { r: 0, c: 2 } }]);
  check(
    "横向合并：值复制到整行",
    out[0][0] === "标题" && out[0][1] === "标题" && out[0][2] === "标题"
  );
  check("未合并行不受影响", out[1][0] === "A" && out[1][1] === "B");
}
{
  const rows = [
    ["x", "1"],
    ["", "2"],
    ["", "3"],
  ];
  const out = expandMerges(rows, [{ s: { r: 0, c: 0 }, e: { r: 2, c: 0 } }]);
  check(
    "纵向合并：值复制到整列段",
    out[0][0] === "x" && out[1][0] === "x" && out[2][0] === "x"
  );
}
{
  // 合并范围引用不存在的行（越界）→ 自动补齐空行再填值，不抛错
  const rows = [["only"]];
  const out = expandMerges(rows, [{ s: { r: 0, c: 0 }, e: { r: 2, c: 1 } }]);
  check("越界合并补齐行", out.length === 3 && out[2][0] === "only");
}
{
  // 无 merges：返回原引用不变（浅拷贝即可，但行数一致）
  const rows = [["a", "b"]];
  const out = expandMerges(rows, undefined);
  check("无 merges 返回原数组", out === rows || JSON.stringify(out) === JSON.stringify(rows));
}
{
  // 空 merges 数组
  const rows = [["a"]];
  const out = expandMerges(rows, []);
  check("空 merges 返回原数组", out[0][0] === "a");
}
{
  // 重叠合并：每个区域取左上角值复制到整个区域，后出现的区域覆盖重叠处
  // （近似 Excel 视觉层级）。此处 m1 覆盖 c0-c1 为"一"，m2 再覆盖 c1-c2 为"三"
  // （m2 左上角 c1 已被 m1 改为"一"？不——取的是原始行值"三"？见实现：
  //  value = out[s.r]?.[s.c] 取的是当前已展开数组的值，即"一"。
  //  实际行为 = 后区域以其左上角"当前"值覆盖，即 ["一","一","一"]。
  //  该行为与 Excel 视觉一致（重叠合并本就非法，Excel 会拒绝/纠正），仅锁定不抛错且确定。
  const rows = [["一", "二", "三"]];
  const out = expandMerges(rows, [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } },
    { s: { r: 0, c: 1 }, e: { r: 0, c: 2 } },
  ]);
  check(
    "重叠合并不抛错且确定",
    JSON.stringify(out[0]) === JSON.stringify(["一", "一", "一"]),
    JSON.stringify(out[0])
  );
}

// ===== buildSheetTableHtml =====
{
  const html = buildSheetTableHtml([
    ["Name", "Age"],
    ["张三", "30"],
  ]);
  check("首行进 thead/th", html.includes("<thead>") && html.includes("<th>Name</th>"));
  check("数据行进 tbody/td", html.includes("<tbody>") && html.includes("<td>张三</td>"));
}
{
  // HTML 转义：& < > " 必须转义，防 XSS/结构破坏
  const html = buildSheetTableHtml([["a<b&c\"d"]]);
  check(
    "单元格转义",
    html.includes("a&lt;b&amp;c&quot;d") &&
      !html.includes("<b&") &&
      !html.includes('c"d'),
    html
  );
}
{
  check("空行数组 → 空字符串", buildSheetTableHtml([]) === "");
}
{
  // 单行（只有表头，无数据）：无 tbody 但仍合法
  const html = buildSheetTableHtml([["only-head"]]);
  check("单行无 tbody", !html.includes("<tbody>") && html.includes("<th>only-head</th>"));
}

// ===== buildXlsxDocument =====
{
  const sheets = [
    { name: "S1", html: "<table><thead><tr><th>a</th></tr></thead></table>" },
    { name: "S2", html: "<table><thead><tr><th>b</th></tr></thead></table>" },
  ];
  const all = buildXlsxDocument(sheets, "all");
  check("all 模式含全部表", all.includes("a") && all.includes("b"));
  check("all 模式多表有 h2", all.includes("<h2>S1</h2>") && all.includes("<h2>S2</h2>"));

  const first = buildXlsxDocument(sheets, "first");
  check(
    "first 模式只含第一表",
    first.includes("<th>a</th>") && !first.includes("<th>b</th>"),
    first
  );
  check("first 模式无 h2", !first.includes("<h2>"));
}
{
  // 单表 all：不加大标题（避免多余 h2）
  const sheets = [{ name: "Only", html: "<table><thead><tr><th>x</th></tr></thead></table>" }];
  const doc = buildXlsxDocument(sheets, "all");
  check("单表 all 无 h2", !doc.includes("<h2>"));
}
{
  // 空 sheet（html=""）被跳过
  const sheets = [
    { name: "有数据", html: "<table><thead><tr><th>v</th></tr></thead></table>" },
    { name: "空表", html: "" },
  ];
  const doc = buildXlsxDocument(sheets, "all");
  check("空 sheet 跳过", !doc.includes("空表"));
  check("仅剩一表时也无 h2", !doc.includes("<h2>"));
}
{
  // 表名转义（h2 中）
  const sheets = [
    { name: 'a<b>"', html: "<table><thead><tr><th>v</th></tr></thead></table>" },
    { name: "other", html: "<table><thead><tr><th>w</th></tr></thead></table>" },
  ];
  const doc = buildXlsxDocument(sheets, "all");
  check("表名 h2 转义", doc.includes("<h2>a&lt;b&gt;&quot;</h2>"));
}

// ===== buildPandocXlsxOptions =====
{
  const o = buildPandocXlsxOptions(DEFAULT_OPTIONS, "a.xlsx");
  check("from:html", o.from === "html");
  check("markdown+gfm → gfm writer", o.to === "gfm");
}
{
  const o = buildPandocXlsxOptions({ ...DEFAULT_OPTIONS, gfm: false }, "a.xlsx");
  check("markdown-gfm → markdown writer", typeof o.to === "string" && o.to.startsWith("markdown"));
}
{
  const o = buildPandocXlsxOptions({ ...DEFAULT_OPTIONS, outputFormat: "html" }, "a.xlsx");
  check("html 输出 → html writer", o.to === "html");
}
{
  const o = buildPandocXlsxOptions({ ...DEFAULT_OPTIONS, outputFormat: "rst" }, "a.xlsx");
  check("rst 输出 → rst writer", o.to === "rst");
}
{
  const o = buildPandocXlsxOptions({ ...DEFAULT_OPTIONS, outputFormat: "docx" }, "a.xlsx");
  check("docx 输出 → docx writer + output-file", o.to === "docx" && o["output-file"] === "a.docx");
}
{
  const o = buildPandocXlsxOptions({ ...DEFAULT_OPTIONS, llmOptimize: true }, "a.xlsx");
  check("llmOptimize → wrap none", o.wrap === "none");
}

console.log(`\n结果：${passed} 通过，${failed} 失败`);
if (failed > 0) process.exit(1);
