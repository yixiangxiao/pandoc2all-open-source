// Excel 输入管线的纯函数：工作表数据 → HTML 表格文档。
// pandoc 没有 xlsx reader，因此先在这里把 SheetJS 读出的行列数据自建为
// <table> HTML，再交给 pandoc html reader 二次转换到各目标格式。
// 本模块不 import SheetJS（工作簿读取在 worker 的 xlsxEngine 完成），
// 只接收已提取的行数组，Node 测试与 Worker 均可复用。

/** SheetJS 合并单元格范围（!merges 数组元素，行列均从 0 起） */
export interface XlsxMergeRange {
  s: { r: number; c: number };
  e: { r: number; c: number };
}

/** 本站接受的 Excel 输入扩展名（小写、含点）。.xls 为老式 BIFF 二进制，SheetJS full build 原生支持 */
export const XLSX_INPUT_EXTENSIONS = [".xlsx", ".xls"] as const;

export function isXlsxFile(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return XLSX_INPUT_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

/**
 * 展开合并单元格：Markdown/目标格式表格没有合并语义，必须把合并区域
 * 左上角的值复制到区域内每个格子（与 csv/常见转换器的重复值策略一致）。
 * 越界/空行自动补齐；重叠合并按后出现者覆盖（近似 Excel 的视觉层级）。
 */
export function expandMerges(
  rows: string[][],
  merges: XlsxMergeRange[] | undefined
): string[][] {
  if (!merges || merges.length === 0) return rows;
  const out: string[][] = rows.map((r) => [...r]);
  for (const m of merges) {
    const value = out[m.s.r]?.[m.s.c] ?? "";
    for (let r = m.s.r; r <= m.e.r; r++) {
      if (!out[r]) out[r] = [];
      for (let c = m.s.c; c <= m.e.c; c++) {
        out[r][c] = value;
      }
    }
  }
  return out;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * 行数组 → <table> HTML。第一行输出为 thead/th（与 csv reader 一致：
 * pandoc 据此产出带表头的 pipe table；对无表头的纯数据表，首行作表头
 * 是表格转换的通用约定）。
 */
export function buildSheetTableHtml(rows: string[][]): string {
  if (rows.length === 0) return "";
  const rowHtml = (cells: string[], tag: "th" | "td") =>
    `<tr>${cells.map((v) => `<${tag}>${escapeHtml(v)}</${tag}>`).join("")}</tr>`;
  const head = `<thead>${rowHtml(rows[0], "th")}</thead>`;
  const body =
    rows.length > 1
      ? `<tbody>${rows
          .slice(1)
          .map((r) => rowHtml(r, "td"))
          .join("")}</tbody>`
      : "";
  return `<table>${head}${body}</table>`;
}

export interface XlsxSheetHtml {
  name: string;
  html: string;
}

/**
 * 多工作表组装为一个 HTML 文档。
 * - mode "all"：全部 sheet，有效表数 >1 时每表前置 <h2>工作表名</h2>（单表不加标题）
 * - mode "first"：只取第一个 sheet
 * - 空 sheet（无数据）跳过
 */
export function buildXlsxDocument(
  sheets: XlsxSheetHtml[],
  mode: "all" | "first"
): string {
  const list = mode === "first" ? sheets.slice(0, 1) : sheets;
  const valid = list.filter((s) => s.html);
  const parts: string[] = [];
  for (const s of valid) {
    if (valid.length > 1) parts.push(`<h2>${escapeHtml(s.name)}</h2>`);
    parts.push(s.html);
  }
  return parts.join("\n");
}
