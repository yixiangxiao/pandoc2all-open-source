// OCR 版面重建：把 tesseract 的「词框」结果聚合为 Markdown。
// - 列间隙贯通整个行块的行块重建为 GFM 管道表
// - 以 • / · / 数字+.)、 开头的行重建为 Markdown 列表
// - 字号显著大于正文的行视为标题，前后留空行
// - 其余行按段落输出（连续行用单换行，Markdown 会自动回流）
//
// 纯函数、无 DOM 依赖 —— 便于用合成词框做单元测试（scripts/test-ocr-tables.mjs）。

import { fenceCode } from "./ocrCode";

/** 识别出的词（坐标来自 tesseract 的 Word.bbox，单位是渲染后的像素） */
export interface OcrWord {
  text: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  confidence?: number;
}

/** 识别出的行（tesseract 的 Line，words 来自 Line.words） */
export interface OcrLine {
  words: OcrWord[];
}

/** 低于该置信度的词按噪声丢弃 */
const MIN_WORD_CONFIDENCE = 30;
/** 列间隙下限系数：与中位字宽无关的固定兜底（渲染倍率 2 下的像素） */
const MIN_GUTTER_PX = 12;
/** 列间隙下限猜测：1.4 × 中位字宽，并按上下限截断 */
const GUTTER_CHAR_WIDTH_FACTOR = 1.4;
const MAX_GUTTER_PX = 32;
/** 行块切分：相邻行行心距 > 中位行距 × 该系数则另起一块 */
const BAND_GAP_FACTOR = 1.5;
/** 行块被判为表格的门槛：多列行数占比与最少数量 */
const MIN_MULTI_CELL_RATIO = 0.5;
const MIN_MULTI_CELL_ROWS = 2;
/** 标题判定：行高 > 中位行高 × 该系数 */
const HEADING_HEIGHT_FACTOR = 1.5;
/** 列表项标记：常见项目符号 */
const BULLET_MARKERS = new Set(["•", "·", "▪", "◦", "‣", "⁃", "○", "●"]);
/** 多栏分列：x 方向间隙 > 页宽 × 该系数则视为栏间隙 */
const COLUMN_GAP_RATIO = 0.1;
/** 多栏分列：至少需要的行数（行数太少分列无意义） */
const MIN_ROWS_FOR_COLUMNS = 4;
/** 代码块：连续代码行数达到该值才包裹为代码块，避免单条误判 */
const MIN_CODE_LINES = 2;
/** 代码特殊字符集合（不含空格和字母数字）；加入 _ 和 . 因为代码里极常见 */
const CODE_SPECIAL_CHARS = new Set(
  "{}()[];=<>+-*/%&|!?:@#$^~\\_.".split("")
);
/** 代码关键字（行首匹配） */
const CODE_KEYWORDS = new Set([
  "function", "const", "let", "var", "if", "else", "for", "while",
  "return", "class", "import", "export", "from", "default", "switch",
  "case", "break", "continue", "try", "catch", "finally", "throw",
  "new", "delete", "typeof", "instanceof", "async", "await", "yield",
  "void", "this", "super", "extends", "implements", "interface",
  "type", "enum", "namespace", "module", "public", "private",
  "protected", "static", "readonly", "def", "fn", "pub", "use",
  "match", "struct", "impl", "trait", "package", "func", "print",
  "echo", "printf", "require", "include",
]);
/** 拉丁字母占比超过该值视为代码行（中文文档里代码以拉丁字符为主） */
const CODE_LATIN_RATIO = 0.5;

interface Row {
  words: OcrWord[];
  centerY: number;
  height: number;
}

interface Corridor {
  x0: number;
  x1: number;
  center: number;
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = sorted.length >> 1;
  return sorted.length % 2 === 1
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/** 过滤掉空文本、零宽度、低置信度的词 */
function usableWords(line: OcrLine): OcrWord[] {
  return line.words.filter(
    (w) =>
      w.text.trim().length > 0 &&
      w.x1 > w.x0 &&
      (w.confidence ?? 100) >= MIN_WORD_CONFIDENCE
  );
}

/** 主入口：一页的行序列 → Markdown 文本 */
export function linesToMarkdown(lines: OcrLine[]): string {
  let rows = toRows(lines);
  if (rows.length === 0) return "";
  // 多栏阅读顺序：先按 x 位置分列，每栏内按 y 排序，再左→右拼接
  rows = splitColumns(rows);
  // 整页中位行高：用于标题判定
  const pageMedianHeight = median(rows.map((r) => r.height)) || 1;
  // 整页中文字符占比：用于决定是否启用「拉丁占比」代码检测启发式
  const pageCjkRatio = computeCjkRatio(rows);
  return splitBands(rows)
    .map((band) => bandToMarkdown(band, pageMedianHeight, pageCjkRatio))
    .filter((block) => block.length > 0)
    .join("\n\n")
    .trim();
}

/** 计算所有行文本里中文字符的占比 */
function computeCjkRatio(rows: Row[]): number {
  let cjk = 0;
  let total = 0;
  for (const row of rows) {
    for (const ch of rowText(row)) {
      if (!/\s/.test(ch)) {
        total++;
        if (/[\u4e00-\u9fff]/.test(ch)) cjk++;
      }
    }
  }
  return total > 0 ? cjk / total : 0;
}

function toRows(lines: OcrLine[]): Row[] {
  const rows: Row[] = [];
  for (const line of lines) {
    const words = usableWords(line);
    if (words.length === 0) continue;
    let y0 = Infinity;
    let y1 = -Infinity;
    for (const w of words) {
      if (w.y0 < y0) y0 = w.y0;
      if (w.y1 > y1) y1 = w.y1;
    }
    rows.push({
      words,
      centerY: (y0 + y1) / 2,
      height: Math.max(1, y1 - y0),
    });
  }
  rows.sort((a, b) => a.centerY - b.centerY);
  return rows;
}

/**
 * 多栏阅读顺序：把行按水平位置分到各栏，栏内按 y 排序，再左→右拼接。
 *
 * 方法：
 * 1. 取所有行的 x 中心，排序后找大于「页宽 × COLUMN_GAP_RATIO」的间隙
 * 2. 间隙即栏分界，据此把行分成若干栏
 * 3. 每栏内按 centerY 排序
 * 4. 跨栏的整行（如标题）归入它 x 中心所在的栏
 *
 * 只在行数足够多且检测到 ≥2 栏时才生效，否则原样返回。
 */
function splitColumns(rows: Row[]): Row[] {
  if (rows.length < MIN_ROWS_FOR_COLUMNS) return rows;

  // 用所有词的实际 x 范围计算页宽，避免行中心接近时（如表格）页宽被低估
  let minX = Infinity;
  let maxX = -Infinity;
  for (const r of rows) {
    for (const w of r.words) {
      if (w.x0 < minX) minX = w.x0;
      if (w.x1 > maxX) maxX = w.x1;
    }
  }
  const pageWidth = Math.max(1, maxX - minX);
  const minGap = pageWidth * COLUMN_GAP_RATIO;
  const medianHeight = median(rows.map((r) => r.height)) || 1;

  // 按行中心 x 排序，找间隙
  const byX = [...rows].sort(
    (a, b) => rowCx(a) - rowCx(b)
  );

  const boundaries: number[] = [];
  for (let i = 1; i < byX.length; i++) {
    if (rowCx(byX[i]) - rowCx(byX[i - 1]) > minGap) {
      boundaries.push((rowCx(byX[i - 1]) + rowCx(byX[i])) / 2);
    }
  }

  if (boundaries.length === 0) return rows;

  // 把每行分配到对应的栏
  const columns: Row[][] = boundaries.map(() => []);
  columns.push([]);
  for (const row of rows) {
    const cx = rowCx(row);
    let col = 0;
    for (const b of boundaries) {
      if (cx > b) col++;
    }
    columns[col].push(row);
  }

  // 每栏至少 2 行才算有效栏
  const validColumns = columns.filter((c) => c.length >= 2);
  if (validColumns.length < 2) return rows;

  // 关键判定：真正的多栏布局存在「并排行」——y 相近（同一视觉行）但 x 相距远。
  // 表格/居中标题虽然 x 中心不同，但行是按 y 顺序排列的，不存在并排行，不应拆分。
  let sideBySidePairs = 0;
  for (let i = 0; i < rows.length; i++) {
    for (let j = i + 1; j < rows.length; j++) {
      if (
        Math.abs(rows[i].centerY - rows[j].centerY) < medianHeight &&
        Math.abs(rowCx(rows[i]) - rowCx(rows[j])) > minGap
      ) {
        sideBySidePairs++;
      }
    }
  }
  if (sideBySidePairs < 2) return rows;

  // 每栏内按 y 排序，再左→右拼接
  const result: Row[] = [];
  for (const col of columns) {
    if (col.length === 0) continue;
    col.sort((a, b) => a.centerY - b.centerY);
    result.push(...col);
  }
  return result;
}

/** 行的水平中心 */
function rowCx(row: Row): number {
  return (row.words[0].x0 + row.words[row.words.length - 1].x1) / 2;
}

/**
 * 按「行距」切分行块：用相邻行中心距的中位数作为基准行距，
 * 超过 1.5 倍基准行距视为段落间留白，另起一块。
 * 比用行高判断更准——大字号标题会拉高行高中位数，导致标题与正文糊在一块。
 */
function splitBands(rows: Row[]): Row[][] {
  if (rows.length < 2) return rows.length ? [rows] : [];
  const gaps: number[] = [];
  for (let i = 1; i < rows.length; i++) {
    gaps.push(rows[i].centerY - rows[i - 1].centerY);
  }
  const medianHeight = median(rows.map((r) => r.height)) || 1;
  // 只有两行时，中位数间距 = 间距本身，无法用相对值判断；改用行高做绝对参照
  // （段间距通常 > 2 倍行高，行内间距通常 < 1.5 倍行高）。
  // 多行时取「1.5×中位行距」与「1.8×中位行高」的较大者，兼顾非常规行距的文档。
  const maxGap =
    gaps.length === 1
      ? 2.0 * medianHeight
      : Math.max(BAND_GAP_FACTOR * (median(gaps) || 1), 1.8 * medianHeight);
  const bands: Row[][] = [[rows[0]]];
  for (let i = 1; i < rows.length; i++) {
    if (rows[i].centerY - rows[i - 1].centerY <= maxGap) {
      bands[bands.length - 1].push(rows[i]);
    } else {
      bands.push([rows[i]]);
    }
  }
  return bands;
}

/**
 * 列间隙下限：随字号自适应（1.4 倍中位字宽），并截断到固定区间。
 * 词间空格通常只有 0.3–0.5 倍字宽，故 1.4 倍足以把「空格」与「列间隙」区分开。
 */
function gutterMinPx(band: Row[]): number {
  const charWidths: number[] = [];
  for (const row of band) {
    for (const w of row.words) {
      const len = w.text.trim().length;
      if (len > 0) charWidths.push((w.x1 - w.x0) / len);
    }
  }
  const guess = median(charWidths) * GUTTER_CHAR_WIDTH_FACTOR;
  return Math.min(MAX_GUTTER_PX, Math.max(MIN_GUTTER_PX, guess));
}

/**
 * 找出贯通整个行块的纵向空白走廊（列间隙）。
 * 把块内所有词框投影到 x 轴求并集，并集中相邻两段的空隙即候选走廊；
 * 首尾留白（页边距 / 缩进）不计入。逐行文字排布连续，普通段落几乎不可能留下足够宽的空隙。
 */
function findCorridors(band: Row[], minGutter: number): Corridor[] {
  const intervals: Array<[number, number]> = [];
  for (const row of band) {
    for (const w of row.words) intervals.push([w.x0, w.x1]);
  }
  intervals.sort((a, b) => a[0] - b[0]);

  const merged: Array<[number, number]> = [];
  for (const iv of intervals) {
    const last = merged[merged.length - 1];
    if (last && iv[0] <= last[1]) {
      last[1] = Math.max(last[1], iv[1]);
    } else {
      merged.push([iv[0], iv[1]]);
    }
  }

  const corridors: Corridor[] = [];
  for (let i = 1; i < merged.length; i++) {
    const start = merged[i - 1][1];
    const end = merged[i][0];
    if (end - start >= minGutter) {
      corridors.push({ x0: start, x1: end, center: (start + end) / 2 });
    }
  }
  return corridors;
}

/** 判断一行是否是列表项，返回去掉标记后的内容 */
function getListItem(text: string): string | null {
  const trimmed = text.trim();
  if (trimmed.length === 0) return null;
  const firstChar = trimmed.charAt(0);
  if (BULLET_MARKERS.has(firstChar)) {
    return trimmed.slice(1).trim();
  }
  // 有序列表：1. / 1) / 1、
  const m = trimmed.match(/^(\d+)[.)、]\s*(.+)$/);
  if (m) return m[2];
  return null;
}

/**
 * 判断一行是否像代码。
 *
 * 启发式（满足任一）：
 * - 以 # 开头（Python/R 等注释）
 * - 特殊字符密度 ≥ 10% 且至少 2 个特殊字符
 * - 含常见代码运算符（=>、==、!=、<=、>=、&&、||、++、--、|）
 * - 以代码关键字开头（function、const、if 等）
 * - 页面中文占比 > 30% 且本行拉丁字母占比 ≥ 50%（中文文档里代码以拉丁字符为主）
 */
function isCodeLine(text: string, pageCjkRatio: number): boolean {
  const trimmed = text.trim();

  // 纯括号行：几乎都是多行代码表达式的闭合行（如 )、}、])、}）等）
  if (trimmed.length > 0 && /^[(){}[\]（）【】]+$/.test(trimmed)) return true;

  if (trimmed.length < 2) return false;

  // # 开头的注释行
  if (trimmed.startsWith("#")) return true;

  let special = 0;
  let latin = 0;
  let nonSpace = 0;
  for (const ch of trimmed) {
    if (CODE_SPECIAL_CHARS.has(ch)) special++;
    if (/[a-zA-Z]/.test(ch)) latin++;
    if (!/\s/.test(ch)) nonSpace++;
  }
  if (nonSpace < 3) return false;

  // 特殊字符密度
  if (special >= 2 && special / nonSpace >= 0.1) return true;

  // 代码运算符（单个 | 也匹配，常用于管道）
  if (/=>|==|!=|<=|>=|&&|\|\||\+\+|--|\|/.test(trimmed)) return true;

  // 代码关键字
  const firstWord = trimmed.match(/^([a-zA-Z_]\w*)/);
  if (firstWord && CODE_KEYWORDS.has(firstWord[1].toLowerCase())) return true;

  // 拉丁字母占比：仅在中文文档里启用，且要求整行无中文字符
  // （中文文档里纯拉丁行大概率是代码；含中文的行即便有英文术语也是正文）
  if (
    pageCjkRatio > 0.3 &&
    !/[\u4e00-\u9fff]/.test(trimmed) &&
    latin / nonSpace >= CODE_LATIN_RATIO &&
    latin >= 4
  ) {
    return true;
  }

  return false;
}

/** 把一行词框按列间隙归位成单元格文本 */
function assignCells(row: Row, corridors: Corridor[]): string[] {
  const cells: OcrWord[][] = corridors.map(() => []);
  cells.push([]);
  for (const w of row.words) {
    const center = (w.x0 + w.x1) / 2;
    let col = 0;
    for (const c of corridors) {
      if (center > c.center) col++;
    }
    cells[col].push(w);
  }
  return cells.map((words) =>
    words
      .sort((a, b) => a.x0 - b.x0)
      .map((w) => w.text.trim())
      .join(" ")
      .replace(/\s+/g, " ")
      .replace(/\|/g, "\\|")
      .trim()
  );
}

function countFilled(cells: string[]): number {
  return cells.filter((c) => c.length > 0).length;
}

function tableRow(cells: string[], columns: number): string {
  const padded = Array.from({ length: columns }, (_, i) => cells[i] ?? "");
  return `| ${padded.join(" | ")} |`;
}

function rowText(row: Row): string {
  return row.words
    .sort((a, b) => a.x0 - b.x0)
    .map((w) => w.text.trim())
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * 行块 → Markdown。
 *
 * 策略：
 * 1. 整块只有一行 → 直接输出
 * 2. 检测列间隙；若存在，找出最长的「表格连续段」（多列行数占比达标）
 * 3. 表格段前后的行作为纯文本段（含列表 / 标题识别）
 * 4. 无列间隙 → 整段作为纯文本处理
 */
function bandToMarkdown(band: Row[], pageMedianHeight: number, pageCjkRatio: number): string {
  if (band.length === 0) return "";
  if (band.length === 1) return renderTextRow(band[0], pageMedianHeight, pageCjkRatio);

  const corridors = findCorridors(band, gutterMinPx(band));

  if (corridors.length === 0) {
    return renderTextRows(band, pageMedianHeight, pageCjkRatio);
  }

  // 逐行算单元格，找出最佳表格段
  const cells = band.map((row) => assignCells(row, corridors));
  const isMultiCell = cells.map((c) => countFilled(c) >= 2);

  let tableStart = -1;
  let tableEnd = -1;
  let bestLen = 0;
  for (let s = 0; s < band.length; s++) {
    if (!isMultiCell[s]) continue;
    for (let e = band.length; e > s + 1; e--) {
      if (!isMultiCell[e - 1]) continue;
      const slice = isMultiCell.slice(s, e);
      const multiCount = slice.filter(Boolean).length;
      if (
        multiCount >= MIN_MULTI_CELL_ROWS &&
        multiCount >= (e - s) * MIN_MULTI_CELL_RATIO
      ) {
        if (e - s > bestLen) {
          bestLen = e - s;
          tableStart = s;
          tableEnd = e;
        }
        break; // e 从大到小，第一个合法的就是该 s 下最长的
      }
    }
  }

  // 没找到合格表格段 → 整段纯文本
  if (tableStart < 0) {
    return renderTextRows(band, pageMedianHeight, pageCjkRatio);
  }

  const columns = corridors.length + 1;
  const blocks: string[] = [];
  if (tableStart > 0) {
    blocks.push(renderTextRows(band.slice(0, tableStart), pageMedianHeight, pageCjkRatio));
  }
  blocks.push(renderTableCells(cells.slice(tableStart, tableEnd), columns));
  if (tableEnd < band.length) {
    blocks.push(renderTextRows(band.slice(tableEnd), pageMedianHeight, pageCjkRatio));
  }
  return blocks.join("\n\n");
}

/** 渲染表格（cells 已按行排好） */
function renderTableCells(rows: string[][], columns: number): string {
  return [
    tableRow(rows[0], columns),
    `| ${Array.from({ length: columns }, () => "---").join(" | ")} |`,
    ...rows.slice(1).map((cells) => tableRow(cells, columns)),
  ].join("\n");
}

/**
 * 渲染一组纯文本行（可能是标题 / 列表 / 代码 / 段落混合）。
 * pageMedianHeight 为整页中位行高，用于跨行块一致地判定标题。
 */
function renderTextRows(rows: Row[], pageMedianHeight: number, pageCjkRatio: number): string {
  if (rows.length === 0) return "";
  if (rows.length === 1) return renderTextRow(rows[0], pageMedianHeight, pageCjkRatio);

  const blocks: string[] = [];
  let buffer: Row[] = [];
  let bufferType: "list" | "text" | "code" | null = null;

  const flush = () => {
    if (buffer.length === 0) return;
    if (bufferType === "list") {
      blocks.push(
        buffer
          .map((r) => {
            const content = getListItem(rowText(r));
            return `- ${content ?? rowText(r)}`;
          })
          .join("\n")
      );
    } else if (bufferType === "code" && buffer.length >= MIN_CODE_LINES) {
      blocks.push(fenceCode(buffer.map((r) => rowText(r)).join("\n")));
    } else {
      blocks.push(buffer.map((r) => rowText(r)).join("  \n"));
    }
    buffer = [];
    bufferType = null;
  };

  for (const row of rows) {
    const text = rowText(row);
    const li = getListItem(text);
    let type: "list" | "text" | "code";
    if (li) {
      type = "list";
    } else if (isCodeLine(text, pageCjkRatio)) {
      type = "code";
    } else if (row.height > HEADING_HEIGHT_FACTOR * pageMedianHeight) {
      flush();
      blocks.push(`# ${text}`);
      continue;
    } else {
      type = "text";
    }
    if (bufferType !== null && bufferType !== type) {
      flush();
    }
    bufferType = type;
    buffer.push(row);
  }
  flush();
  return blocks.join("\n\n");
}

/** 渲染单行（可能是代码 / 标题 / 列表项 / 普通文本） */
function renderTextRow(row: Row, pageMedianHeight: number, pageCjkRatio: number): string {
  const text = rowText(row);
  const li = getListItem(text);
  if (li) return `- ${li}`;
  if (isCodeLine(text, pageCjkRatio)) return fenceCode(text);
  if (row.height > HEADING_HEIGHT_FACTOR * pageMedianHeight) return `# ${text}`;
  return text;
}
