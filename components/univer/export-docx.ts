/* Univer 快照 → OOXML(.docx) 导出器
 * 覆盖：段落/字符样式、编号列表、表格(合并/底纹/边框)、多节/横向/多栏、
 * 页眉页脚(每节独立，含 PAGE 域)、脚注/尾注(引用+正文)、批注、超链接、
 * 分页符、文本框(docxRawXml 原样嵌入)、DrawingML 图片(按 drawing.transform 尺寸)。
 * 单位约定与解析器相反：px*15=twips，pt*2=w:sz。
 */
import JSZip from "jszip";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Any = any;

// XML 1.0 只允许 \t \n \r 及 ≥0x20 的字符；Univer 流内的域分隔符（\u001F/\u001E）、
// 自定义块（\b）、分页（\f）等控制字符绝不能原样进入 XML 文本节点，
// 否则 Word 打开时报"在试图打开文件时遇到错误"（PCDATA invalid Char value 31）。
const esc = (s: string) =>
  s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
   .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s: string) => esc(s).replace(/"/g, "&quot;");
const px2tw = (px: number) => Math.round(px * 15);
const hex = (rgb?: string): string | undefined => {
  const m = rgb?.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
  if (!m) return undefined;
  return [1, 2, 3].map((i) => Number(m[i]).toString(16).padStart(2, "0")).join("").toUpperCase();
};

const H_ALIGN_INV: Record<number, string> = { 1: "left", 2: "center", 3: "right", 4: "both", 6: "distribute" };
const U_DECO_INV: Record<number, string> = {
  12: "single", 10: "double", 13: "thick", 8: "dotted", 0: "dash", 14: "wave", 15: "wavyDouble",
  16: "wavyHeavy", 4: "dashLong", 2: "dashDotHeavy", 1: "dashDotDotHeavy", 3: "dashedHeavy",
  5: "dashLongHeavy", 6: "dotDash", 7: "dotDotDash", 9: "dottedHeavy",
};
const NAMED_INV: Record<number, string> = { 1: "Normal", 2: "Title", 3: "Subtitle", 4: "Heading1", 5: "Heading2", 6: "Heading3", 7: "Heading4", 8: "Heading5" };

// w:numFmt 的 val 必须是 ST_NumberFormat 枚举；Univer 侧的 listType（如 "list-1"）
// 不是合法值，直接写入会让 Word 判定文档损坏，非法一律回退为 decimal。
const NUM_FORMATS = new Set([
  "decimal", "decimalZero", "lowerLetter", "upperLetter", "lowerRoman", "upperRoman",
  "bullet", "none", "ordinal", "cardinalText", "ordinalText", "legal", "numberInDash",
  "chineseCounting", "chineseCountingThousand", "ideographDigital", "japaneseCounting",
]);
const toNumFmt = (v?: string): string => (v && NUM_FORMATS.has(v) ? v : "decimal");

const T = {
  PARA: "\r",
  SECT: "\n",
  TABLE: "",
  ROW: "",
  CELL: "",
  CELL_END: "",
  ROW_END: "",
  TABLE_END: "",
  CRANGE_START: "",
  CRANGE_END: "",
  CUSTOM_BLOCK: "\b",
  PAGE_BREAK: "\f",
  TAB: "\t",
  DOCS_END: "\0",
};

/* ---------------- run / paragraph 属性 ---------------- */
function rPrXml(ts: Any, sId?: string): string {
  if (!ts && !sId) return "";
  const p: string[] = [];
  if (sId) p.push(`<w:rStyle w:val="${escAttr(sId)}"/>`);
  if (ts?.ff || ts?.eastAsiaFontFamily) {
    const a: string[] = [];
    if (ts.ff) a.push(`w:ascii="${escAttr(ts.ff)}" w:hAnsi="${escAttr(ts.ff)}"`);
    if (ts.eastAsiaFontFamily) a.push(`w:eastAsia="${escAttr(ts.eastAsiaFontFamily)}"`);
    p.push(`<w:rFonts ${a.join(" ")}/>`);
  }
  if (ts?.bl) p.push("<w:b/>");
  if (ts?.it) p.push("<w:i/>");
  if (ts?.st?.s) p.push("<w:strike/>");
  const cl = hex(ts?.cl?.rgb);
  if (cl) p.push(`<w:color w:val="${cl}"/>`);
  if (ts?.fs) p.push(`<w:sz w:val="${Math.round(ts.fs * 2)}"/><w:szCs w:val="${Math.round(ts.fs * 2)}"/>`);
  // CT_RPr 是严格 sequence：u 必须排在 color/sz 之后，否则 Word 判定文档损坏
  if (ts?.ul?.s) p.push(`<w:u w:val="${U_DECO_INV[ts.ul.t] ?? "single"}"/>`);
  const bg = hex(ts?.bg?.rgb);
  if (bg) p.push(`<w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>`);
  if (ts?.va === 3) p.push('<w:vertAlign w:val="superscript"/>');
  if (ts?.va === 2) p.push('<w:vertAlign w:val="subscript"/>');
  return p.length ? `<w:rPr>${p.join("")}</w:rPr>` : "";
}

function pPrXml(entry: Any): string {
  const ps = entry?.paragraphStyle ?? {};
  const p: string[] = [];
  const styleId = entry?.styleId ?? NAMED_INV[ps.namedStyleType];
  if (styleId) p.push(`<w:pStyle w:val="${styleId}"/>`);
  if (ps.keepNext) p.push("<w:keepNext/>");
  if (entry?.bullet) {
    p.push(`<w:numPr><w:ilvl w:val="${entry.bullet.nestingLevel ?? 0}"/><w:numId w:val="${entry.bullet.listId}"/></w:numPr>`);
  }
  if (ps.tabStops?.length) {
    p.push(`<w:tabs>${ps.tabStops.map((t: Any) => `<w:tab w:val="left" w:pos="${px2tw(t.pos)}"/>`).join("")}</w:tabs>`);
  }
  const sp: string[] = [];
  if (ps.spaceAbove) sp.push(`w:before="${px2tw(ps.spaceAbove.v)}"`);
  if (ps.spaceBelow) sp.push(`w:after="${px2tw(ps.spaceBelow.v)}"`);
  // 与解析器对应：AUTO 下 lineSpacing 是倍数（w:line = 倍数×240）；
  // EXACT/AT_LEAST 下是固定行高（px → twip）
  if (ps.lineSpacing) {
    if (ps.spacingRule === 1) sp.push(`w:line="${px2tw(ps.lineSpacing)}" w:lineRule="atLeast"`);
    else if (ps.spacingRule === 2) sp.push(`w:line="${px2tw(ps.lineSpacing)}" w:lineRule="exact"`);
    else sp.push(`w:line="${Math.round(ps.lineSpacing * 240)}" w:lineRule="auto"`);
  }
  if (sp.length) p.push(`<w:spacing ${sp.join(" ")}/>`);
  const ind: string[] = [];
  if (ps.indentFirstLine) ind.push(`w:firstLine="${px2tw(ps.indentFirstLine.v)}"`);
  if (ps.hanging) ind.push(`w:hanging="${px2tw(ps.hanging.v)}"`);
  if (ps.indentStart) ind.push(`w:left="${px2tw(ps.indentStart.v)}"`);
  if (ps.indentEnd) ind.push(`w:right="${px2tw(ps.indentEnd.v)}"`);
  if (ind.length) p.push(`<w:ind ${ind.join(" ")}/>`);
  if (ps.horizontalAlign && H_ALIGN_INV[ps.horizontalAlign]) p.push(`<w:jc w:val="${H_ALIGN_INV[ps.horizontalAlign]}"/>`);
  if (ps.outlineLevel != null) p.push(`<w:outlineLvl w:val="${ps.outlineLevel}"/>`);
  return p.length ? `<w:pPr>${p.join("")}</w:pPr>` : "";
}

/* ---------------- 正文扫描 ---------------- */
interface ScanCtx {
  body: Any;
  paraMap: Map<number, Any>;
  blockMap: Map<number, Any>;
  rangeAt: Map<number, Any>;
  hyperlinks: Map<string, string>; // url → rId
  nextHyperRid: { n: number };
  comments: Any[];
  // 从快照装配的跨 run 资源（ScanCtx 构造时传入 body 还没有它们）
  drawingMap: Map<string, DrawingInfo>;
  /** wp:docPr / pic:cNvPr 的 id 计数器（同一 part 内必须唯一） */
  docPrSeq: { n: number };
  // DrawingML 文本框降级段落的重新包裹计数（wp:docPr id 需唯一）
  wpsSeq: { n: number };
  /** 本 ctx 实际引用了哪些图片 rId（用于生成 header/footer 各自的 rels） */
  usedImageRids: Set<string>;
  /** notes 的 key → OOXML 整数 id（w:id 只能是整数，且正文引用必须与之对齐） */
  noteIdMap: Map<string, number>;
}

interface DrawingInfo {
  rid: string;
  width: number;
  height: number;
  base64: string;
  /** PositionedObjectLayoutType：0 = inline，非 0 = 浮动 */
  layoutType: number;
  positionH?: Any;
  positionV?: Any;
}

// Univer 的 ObjectRelativeFromH/V → OOXML ST_RelativeFrom
const REL_H: Record<number, string> = {
  0: "page", 1: "column", 2: "character", 3: "margin", 4: "insideMargin", 5: "outsideMargin", 6: "leftMargin", 7: "rightMargin",
};
const REL_V: Record<number, string> = {
  0: "page", 1: "paragraph", 2: "line", 3: "margin", 4: "topMargin", 5: "bottomMargin", 6: "insideMargin", 7: "outsideMargin",
};
const ALIGN_H: Record<number, string> = { 0: "center", 1: "inside", 2: "left", 3: "outside", 4: "right" };
const ALIGN_V: Record<number, string> = { 0: "bottom", 1: "center", 2: "inside", 3: "outside", 4: "top" };

function positionXml(axis: "H" | "V", p: Any, fallback: string): string {
  const tag = axis === "H" ? "wp:positionH" : "wp:positionV";
  const rel = (axis === "H" ? REL_H : REL_V)[p?.relativeFrom] ?? fallback;
  let inner = "";
  if (p?.align != null && (axis === "H" ? ALIGN_H : ALIGN_V)[p.align]) {
    inner = `<wp:align>${(axis === "H" ? ALIGN_H : ALIGN_V)[p.align]}</wp:align>`;
  } else if (p?.posOffset != null) {
    inner = `<wp:posOffset>${Math.round(p.posOffset)}</wp:posOffset>`;
  } else {
    inner = `<wp:posOffset>0</wp:posOffset>`;
  }
  return `<${tag} relativeFrom="${rel}">${inner}</${tag}>`;
}

function makeScanCtx(
  body: Any,
  extra?: { drawings?: Any; drawingsOrder?: string[]; noteIdMap?: Map<string, number> }
): ScanCtx {
  const drawingMap = new Map<string, DrawingInfo>();
  const order = (extra?.drawingsOrder ?? []) as string[];
  const drawings = (extra?.drawings ?? {}) as Record<string, Any>;
  for (const id of order) {
    const d = drawings[id];
    if (!d?.source) continue;
    const size = d.docTransform?.size ?? d.transform ?? {};
    const m = String(d.source).match(/data:image\/\w+;base64,(.+)$/);
    if (!m) continue;
    const rid = `rImg${drawingMap.size + 1}`;
    drawingMap.set(id, {
      rid,
      width: Math.round((size.width ?? 100) * 9525),    // px → EMU（1 px ≈ 9525 EMU @ 96 dpi）
      height: Math.round((size.height ?? 100) * 9525),
      base64: m[1],
      layoutType: typeof d.layoutType === "number" ? d.layoutType : 0,
      positionH: d.docTransform?.positionH,
      positionV: d.docTransform?.positionV,
    });
  }
  return {
    body,
    paraMap: new Map((body.paragraphs ?? []).map((p: Any) => [p.startIndex, p])),
    blockMap: new Map((body.customBlocks ?? []).map((b: Any) => [b.startIndex, b])),
    rangeAt: new Map((body.customRanges ?? []).map((r: Any) => [r.startIndex, r])),
    hyperlinks: new Map(),
    nextHyperRid: { n: 100 },
    comments: [],
    drawingMap,
    docPrSeq: { n: 1 },
    wpsSeq: { n: 1 },
    usedImageRids: new Set<string>(),
    noteIdMap: extra?.noteIdMap ?? new Map<string, number>(),
  };
}

function runAt(runs: Any[], idx: number): Any {
  for (let i = runs.length - 1; i >= 0; i--) {
    const r = runs[i];
    if (idx >= r.st && idx < r.ed) return r;
  }
  return null;
}

function textRunXml(text: string, run: Any): string {
  if (!text) return "";
  const preserve = /^\s|\s$/.test(text) ? ' xml:space="preserve"' : "";
  return `<w:r>${rPrXml(run?.ts, run?.sId)}<w:t${preserve}>${esc(text)}</w:t></w:r>`;
}

function blockXml(block: Any, ctx: ScanCtx): string {
  // 脚注/尾注引用（legacy，现已用 customRanges + U+FFFC）
  if (block.noteType === "footnote" || block.noteId != null) {
    const isEnd = block.noteType === "endnote";
    const id = ctx.noteIdMap.get(String(block.noteId)) ?? block.noteId;
    return `<w:r><w:rPr><w:rStyle w:val="${isEnd ? "EndnoteReference" : "FootnoteReference"}"/></w:rPr>` +
      `<w:${isEnd ? "endnoteReference" : "footnoteReference"} w:id="${id}"/></w:r>`;
  }
  // 文本框：解析器保留了原始 VML XML
  if (block.docxRawXml) return `<w:r>${block.docxRawXml}</w:r>`;
  // DrawingML 图片（customBlocks 里只有 blockId，真正尺寸/源在 snapshots.drawings）
  const drawing = block.blockId ? ctx.drawingMap.get(block.blockId) : undefined;
  if (drawing) {
    const { rid, width: cx, height: cy } = drawing;
    ctx.usedImageRids.add(rid);
    // docPr/cNvPr 的 id 在同一 part 内必须唯一
    const n = ctx.docPrSeq.n++;
    const graphic =
      `<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
      `<pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="image${n}.png"/><pic:cNvPicPr/></pic:nvPicPr>` +
      `<pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
      `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
      `</pic:pic></a:graphicData></a:graphic>`;
    const docPr = `<wp:docPr id="${n}" name="image${n}"/>`;
    if (drawing.layoutType !== 0) {
      // 浮动图（CT_Anchor）：保留相对定位基准与偏移/对齐
      return `<w:r><w:drawing><wp:anchor distT="0" distB="0" distL="0" distR="0" simplePos="0" ` +
        `relativeHeight="${n}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1">` +
        `<wp:simplePos x="0" y="0"/>` +
        positionXml("H", drawing.positionH, "column") +
        positionXml("V", drawing.positionV, "paragraph") +
        `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>` +
        `<wp:wrapNone/>${docPr}${graphic}</wp:anchor></w:drawing></w:r>`;
    }
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">` +
      `<wp:extent cx="${cx}" cy="${cy}"/>${docPr}${graphic}</wp:inline></w:drawing></w:r>`;
  }
  return "";
}

/** 内联特殊字符集合：切片文本时必须在这些字符前停下，交给 scanInlines 顶层语义处理。
 *  编辑后 Univer 会合并/重建 textRun，\u001F 等标记可能落在 run 中间，
 *  盲目 slice 会把非法控制字符带进 <w:t>（Word 报 PCDATA invalid Char value 31）。 */
const INLINE_SPECIALS = new Set([T.CRANGE_START, T.CRANGE_END, T.CUSTOM_BLOCK, T.PAGE_BREAK, T.TAB, "\uFFFC"]);
function nextSpecial(ds: string, from: number, to: number): number {
  for (let k = from; k < to; k++) if (INLINE_SPECIALS.has(ds[k])) return k;
  return to;
}

/** 扫描 [from, to) 区间生成内联 XML（to 为 \r 的位置） */
function scanInlines(ds: string, from: number, to: number, ctx: ScanCtx, ignoreStart=-1): string {
  const runs = ctx.body.textRuns ?? [];
  const out: string[] = [];
  let j = from;
  while (j < to) {
    const ch = ds[j];
    if (ch === "\uFFFC") {
      // 脚注/尾注引用标记（解析器写的 U+FFFC + customRange）
      const range = ctx.rangeAt.get(j);
      const props = range?.properties ?? {};
      const rawRef = props.noteId;
      const ref = rawRef == null ? "" : String(ctx.noteIdMap.get(String(rawRef)) ?? rawRef);
      if (range?.rangeType === 9) out.push(`<w:r><w:rPr><w:rStyle w:val="EndnoteReference"/></w:rPr><w:endnoteReference w:id="${ref}"/></w:r>`);
      else if (range?.rangeType === 8) out.push(`<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="${ref}"/></w:r>`);
      j++; continue;
    }
    if (ch === T.CRANGE_START) {
      const range = ctx.rangeAt.get(j);
      if (range?.rangeType === 5 && range.properties?.kind === "omml") {
        const end = range.endIndex;
        const props = range.properties;
        const actual = ds.slice(j + 1, end);
        // Restore OMML only when the linear preview is unchanged.
        if (end > j && end < to && ds[end] === T.CRANGE_END) {
          if (actual === props.display && typeof props.raw === "string" &&
              /^<m:oMath(?:Para)?(?:\s|>)/.test(props.raw)) {
            out.push(props.raw);
          } else {
            out.push(textRunXml(actual, runAt(runs, j + 1)));
          }
          j = end + 1;
          continue;
        }
      }
      if (range?.rangeType === 1) {
        // 域：跳过流内占位文本，用缓存结果生成 fldSimple
        const run = runAt(runs, j + 1);
        out.push(
          `<w:fldSimple w:instr=" ${escAttr(range.properties?.instruction ?? "")} ">` +
          `<w:r>${rPrXml(run?.ts, run?.sId)}<w:t>${esc(range.properties?.cachedResult ?? "")}</w:t></w:r></w:fldSimple>`
        );
        j = range.endIndex + 1;
        continue;
      }
      j++;
      continue;
    }
    if (ch === T.CRANGE_END) { j++; continue; }
    if (ch === T.CUSTOM_BLOCK) {
      const block = ctx.blockMap.get(j);
      if (block) {
        out.push(blockXml(block, ctx));
        // 文本框文字已随 docxRawXml 内嵌在 XML 里，跳过流中的降级副本，
        // 否则 Word 打开会出现两份文字
        if (typeof block.__skipTo === "number") {
          j = j + block.__skipTo;
          continue;
        }
      }
      j++;
      continue;
    }
    if (ch === T.PAGE_BREAK) {
      out.push('<w:r><w:br w:type="page"/></w:r>');
      j++;
      continue;
    }
    if (ch === T.TAB) {
      out.push("<w:r><w:tab/></w:r>");
      j++;
      continue;
    }
    const range = j===ignoreStart?undefined:ctx.rangeAt.get(j);
    // 批注范围
    if (range?.rangeType === 4) {
      const key = String(range.properties?.commentId ?? range.rangeId ?? j);
      let saved=ctx.comments.find(c=>c.key===key);
      if(!saved){saved={key,id:ctx.comments.length,author:range.properties?.author??"",text:range.properties?.text??""};ctx.comments.push(saved);}
      const cid=saved.id;
      out.push(`<w:commentRangeStart w:id="${cid}"/>`);
      const end = Math.min(range.endIndex + 1, to);
      out.push(scanInlines(ds, j, end, ctx,j));
      out.push(`<w:commentRangeEnd w:id="${cid}"/><w:r><w:rPr><w:rStyle w:val="CommentReference"/></w:rPr><w:commentReference w:id="${cid}"/></w:r>`);
      j = end;
      continue;
    }
    // 超链接范围（流内无标记，按 range 区间判断）
    if (range?.rangeType === 0 && range.properties?.url) {
      let rid = ctx.hyperlinks.get(range.properties.url);
      if (!rid) {
        rid = `rId${ctx.nextHyperRid.n++}`;
        ctx.hyperlinks.set(range.properties.url, rid);
      }
      const end = Math.min(range.endIndex + 1, to);
      out.push(`<w:hyperlink r:id="${rid}">` + scanInlines(ds, j, end, ctx,j) + `</w:hyperlink>`);
      j = end;
      continue;
    }
    // 普通文本：按 textRun 分段，但不得越过内联特殊字符（否则控制字符随 slice 进入 <w:t>）
    const run = runAt(runs, j);
    let runEnd = nextSpecial(ds, j, run ? Math.min(run.ed, to) : to);
    for(const at of ctx.rangeAt.keys())if(at>j&&at<runEnd)runEnd=at;
    if (runEnd === j) { j++; continue; } // 防御：未被顶层处理的特殊字符，跳过避免死循环
    out.push(textRunXml(ds.slice(j, runEnd), run));
    j = runEnd;
  }
  return out.join("");
}

/** 无特殊标记的纯文本区间 */
function scanPlain(ds: string, from: number, to: number, ctx: ScanCtx): string {
  const runs = ctx.body.textRuns ?? [];
  const out: string[] = [];
  let j = from;
  while (j < to) {
    const run = runAt(runs, j);
    const runEnd = nextSpecial(ds, j, run ? Math.min(run.ed, to) : to);
    if (runEnd === j) { j++; continue; }
    out.push(textRunXml(ds.slice(j, runEnd), run));
    j = runEnd;
  }
  return out.join("");
}

function paragraphXml(ds: string, start: number, end: number, ctx: ScanCtx): string {
  const entry = ctx.paraMap.get(end);
  return `<w:p>${pPrXml(entry)}${scanInlines(ds, start, end, ctx)}</w:p>`;
}

function borderXml(side: string, b: Any): string {
  if (!b) return "";
  const cl = hex(b.color?.rgb) ?? "000000";
  const sz = Math.max(1, (b.width?.v ?? 1) * 8);
  return `<w:${side} w:val="single" w:sz="${sz}" w:color="${cl}"/>`;
}

/** 段落内容起点：向前找最近的结构标记 */
function paraStartBefore(ds: string, paraEnd: number): number {
  let s = paraEnd - 1;
  while (s >= 0) {
    const ch = ds[s];
    if (ch === T.PARA || ch === T.CELL || ch === T.SECT || ch === T.ROW || ch === T.TABLE) return s + 1;
    s--;
  }
  return 0;
}

function tableXml(ds: string, start: number, ctx: ScanCtx, table: Any): { xml: string; next: number } {
  const cols: number[] = (table.tableColumns ?? []).map((c: Any) => c.size?.width?.v ?? 0);
  // tblW 必须与 tblGrid 列宽之和一致，否则 Word 会判定文档结构异常
  const totalTw = cols.length
    ? px2tw(cols.reduce((a: number, b: number) => a + b, 0))
    : px2tw(table.size?.width?.v ?? 0);
  const out: string[] = [];
  out.push(
    `<w:tbl><w:tblPr><w:tblW w:w="${totalTw}" w:type="dxa"/>` +
    (table.size?.type === 1 ? '<w:tblLayout w:type="fixed"/>' : "") +
    `</w:tblPr><w:tblGrid>${cols.map((w) => `<w:gridCol w:w="${px2tw(w)}"/>`).join("")}</w:tblGrid>`
  );
  let i = start + 1;
  let rowIdx = 0;
  // 纵向合并续行占位单元格（rowSpan=0）自身不带边框样式，需沿列继承合并起始格的边框，
  // 否则 Word 中合并单元格会缺边（尤其是最后一行缺失的下边框）。
  const vMergeStart = new Map<number, Any>();
  while (i < ds.length && ds[i] !== T.TABLE_END) {
    if (ds[i] !== T.ROW) { i++; continue; }
    i++;
    const rowSrc = table.tableRows?.[rowIdx];
    out.push("<w:tr>");
    let cellIdx = 0;
    let gridCol = rowSrc?.gridBefore ?? 0;
    while (i < ds.length && ds[i] !== T.ROW_END) {
      if (ds[i] !== T.CELL) { i++; continue; }
      i++;
      const cfg = rowSrc?.tableCells?.[cellIdx] ?? {};
      const span = Math.max(1, cfg.columnSpan ?? 1);
      const borderCfg = cfg.rowSpan === 0 ? (vMergeStart.get(gridCol) ?? cfg) : cfg;
      const cellW = cols.slice(gridCol, gridCol + span).reduce((a, b) => a + b, 0);
      const tcPr: string[] = [`<w:tcW w:w="${px2tw(cellW)}" w:type="dxa"/>`];
      if (span > 1) tcPr.push(`<w:gridSpan w:val="${span}"/>`);
      if ((cfg.rowSpan ?? 1) > 1) tcPr.push('<w:vMerge w:val="restart"/>');
      else if (cfg.rowSpan === 0) tcPr.push("<w:vMerge/>");
      const bg = hex(cfg.backgroundColor?.rgb);
      if (bg) tcPr.push(`<w:shd w:val="clear" w:color="auto" w:fill="${bg}"/>`);
      const borders = ["top", "left", "bottom", "right"]
        .map((s) => borderXml(s, borderCfg[`border${s[0].toUpperCase()}${s.slice(1)}`]))
        .join("");
      if (borders) tcPr.push(`<w:tcBorders>${borders}</w:tcBorders>`);
      out.push(`<w:tc><w:tcPr>${tcPr.join("")}</w:tcPr>`);
      // 单元格段落：\r 结尾，\n 哨兵结束
      let pcount = 0;
      while (i < ds.length && ds[i] !== T.SECT) {
        if (ds[i] === T.PARA) {
          out.push(paragraphXml(ds, paraStartBefore(ds, i), i, ctx));
          pcount++;
        }
        i++;
      }
      if (!pcount) out.push("<w:p/>");
      i++; // 跳过 \n
      if (ds[i] === T.CELL_END) i++;
      out.push("</w:tc>");
      // 记录/清理该列当前的纵向合并起始格
      if ((cfg.rowSpan ?? 1) > 1) {
        for (let c = gridCol; c < gridCol + span; c++) vMergeStart.set(c, cfg);
      } else if (cfg.rowSpan !== 0) {
        for (let c = gridCol; c < gridCol + span; c++) vMergeStart.delete(c);
      }
      gridCol += span;
      cellIdx++;
    }
    if (ds[i] === T.ROW_END) i++;
    out.push("</w:tr>");
    rowIdx++;
  }
  if (ds[i] === T.TABLE_END) i++;
  out.push("</w:tbl>");
  return { xml: out.join(""), next: i };
}

/** 把降级的 DrawingML 文本框段落重新包回 wps:wsp，保证往返无损 */
function wpsTextboxXml(inner: string, box: { cx: number; cy: number }, id: number): string {
  return `<w:r><w:drawing><wp:inline><wp:extent cx="${box.cx}" cy="${box.cy}"/>` +
    `<wp:docPr id="${id}" name="textbox${id}"/>` +
    `<a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape">` +
    `<wps:wsp><wps:cNvSpPr txBox="1"/><wps:txbx><w:txbxContent>${inner}</w:txbxContent></wps:txbx>` +
    `<wps:bodyPr rot="0" vert="horz" wrap="square" anchor="t"><a:noAutofit/></wps:bodyPr>` +
    `</wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}

/** 把快照的 body 转成 document.xml 内层 + 每节 sectPr 列表。
 *  多节文档：解析器在每个 \n 前都可能挂了 sectPr（横向/多栏/页眉页脚），
 *  这里按文档顺序扫描，遇到 \n 时输出 sectPr；最后在文档末尾再输出一个
 *  documentStyle 派生的 sectPr（即使正文里最后没 \n）。 */
function bodyXmlWithSects(body: Any, ctx: ScanCtx, tableSource: Any, sectMeta: SectMeta[]): string {
  const ds: string = body.dataStream ?? "";
  const out: string[] = [];
  let i = 0;
  let paraStart = 0;
  let sectIdx = 0; // 下一个要找的 sectMeta 索引
  // 正文 body.sectionBreaks 按 startIndex 升序排列，与 dataStream 里的 \n 位置对齐
  const secs = body.sectionBreaks ?? [];
  while (i < ds.length) {
    const ch = ds[i];
    if (ch === T.TABLE) {
      const t = (body.tables ?? []).find((t: Any) => t.startIndex === i);
      const r = tableXml(ds, i, ctx, (t && tableSource?.[t.tableId]) || {});
      out.push(r.xml);
      i = r.next;
      paraStart = i;
      continue;
    }
    if (ch === T.PARA) {
      // 降级的 DrawingML 文本框：把 [box.start, box.end) 内所有段落合并回一个 wps:wsp
      // paraMap 以段落结尾的 \r 位置为 key（p.startIndex），故用 i 查询
      const box = (ctx.paraMap.get(i) as Any)?.__wpsBox as
        | { start: number; end: number; cx: number; cy: number }
        | undefined;
      if (box && box.start === paraStart) {
        const inner: string[] = [];
        let k = paraStart;
        let ps = paraStart;
        while (k < box.end && k < ds.length) {
          if (ds[k] === T.PARA) {
            inner.push(paragraphXml(ds, ps, k, ctx));
            ps = k + 1;
          }
          k++;
        }
        out.push(wpsTextboxXml(inner.join(""), box, ctx.wpsSeq.n++));
        i = Math.min(Math.max(k, box.end), ds.length);
        paraStart = i;
        continue;
      }
      out.push(paragraphXml(ds, paraStart, i, ctx));
      i++;
      paraStart = i;
      continue;
    }
    if (ch === T.SECT) {
      // \n 前挂着 sectPr：body.sectionBreaks[sectIdx] 就是它（startIndex == i）
      const sb = secs[sectIdx++];
      if (sb && sectIdx - 1 < sectMeta.length) {
        out.push(sectPrXml(sb, sectMeta[sectIdx - 1] ?? {}));
      } else {
        out.push(sectPrXml({}, {}));
      }
      i++;
      paraStart = i;
      continue;
    }
    i++;
  }
  return out.join("");
}

function bodyXml(body: Any, ctx: ScanCtx, tableSource: Any): string {
  // 单节快捷路径：documentStyle 一个 sectPr，不处理 body.sectionBreaks
  return bodyXmlWithSects(body, ctx, tableSource, []);
}

/* ---------------- 部件生成 ---------------- */
interface SectMeta {
  headerRid?: string | null;
  footerRid?: string | null;
  firstHeaderRid?: string | null;
  firstFooterRid?: string | null;
  evenHeaderRid?: string | null;
  evenFooterRid?: string | null;
  footnoteRid?: string | null;
  endnoteRid?: string | null;
}

function sectPrXml(style: Any, meta: SectMeta): string {
  const p: string[] = [];
  // CT_SectPr 是严格 sequence：headerReference/footerReference 必须排在最前，
  // 之后依次是 pgSz → pgMar → pgNumType → cols → titlePg。
  // 顺序错位会让 Word 报「发现无法读取的内容」并拒绝打开。
  if (meta?.headerRid) p.push(`<w:headerReference w:type="default" r:id="${meta.headerRid}"/>`);
  if (meta?.footerRid) p.push(`<w:footerReference w:type="default" r:id="${meta.footerRid}"/>`);
  if (meta?.firstHeaderRid) p.push(`<w:headerReference w:type="first" r:id="${meta.firstHeaderRid}"/>`);
  if (meta?.firstFooterRid) p.push(`<w:footerReference w:type="first" r:id="${meta.firstFooterRid}"/>`);
  if (meta?.evenHeaderRid) p.push(`<w:headerReference w:type="even" r:id="${meta.evenHeaderRid}"/>`);
  if (meta?.evenFooterRid) p.push(`<w:footerReference w:type="even" r:id="${meta.evenFooterRid}"/>`);
  const orient = style.pageOrient === 1 || style.pageSize?.orientation === 1 ? "landscape" : "portrait";
  // Word 约定：pgSz 的 w/h 始终按 portrait 写（宽 < 高），横向时用 w:orient="landscape" 声明
  const psW = orient === "landscape"
    ? Math.min(px2tw(style.pageSize?.width ?? 0), px2tw(style.pageSize?.height ?? 0))
    : px2tw(style.pageSize?.width ?? 0);
  const psH = orient === "landscape"
    ? Math.max(px2tw(style.pageSize?.width ?? 0), px2tw(style.pageSize?.height ?? 0))
    : px2tw(style.pageSize?.height ?? 0);
  if (style.pageSize) p.push(`<w:pgSz w:w="${psW}" w:h="${psH}"${orient === "landscape" ? ' w:orient="landscape"' : ""}/>`);
  p.push(`<w:pgMar w:top="${px2tw(style.marginTop ?? 96)}" w:right="${px2tw(style.marginRight ?? 120)}" w:bottom="${px2tw(style.marginBottom ?? 96)}" w:left="${px2tw(style.marginLeft ?? 120)}" w:header="${px2tw(style.marginHeader ?? 48)}" w:footer="${px2tw(style.marginFooter ?? 48)}" w:gutter="0"/>`);
  if (style.pageNumberStart != null && style.pageNumberStart > 1) p.push(`<w:pgNumType w:start="${style.pageNumberStart}"/>`);
  // 多栏（必须在 pgNumType 之后、titlePg 之前）
  const cols = style.columnProperties;
  if (cols?.length > 1) {
    p.push(`<w:cols w:num="${cols.length}" w:space="${px2tw(cols[0].paddingEnd ?? 0)}"/>`);
  }
  // 首页不同（CT_SectPr 中位于 cols 之后）
  if (style.useFirstPageHeaderFooter) p.push("<w:titlePg/>");
  // 注意：CT_SectPr 没有 footnoteReference/endnoteReference 元素，脚注由
  // word/_rels/document.xml.rels 里的 footnotes.xml 关系关联，这里不能再挂。
  return `<w:sectPr>${p.join("")}</w:sectPr>`;
}

function stylesXml(snap: Any): string {
  const def = snap.documentStyle?.textStyle ?? {};
  const parts: string[] = [];
  parts.push(`<w:docDefaults><w:rPrDefault>${rPrXml(def) || "<w:rPr/>"}</w:rPrDefault></w:docDefaults>`);
  // 快照里可能没有的内置样式（脚注/尾注/批注），但导出部件的 XML 会引用它们。
  // 缺少定义时 Word 不会把注号渲染成上标，脚注正文也会沿用正文默认字号。
  const defined = new Set(Object.keys(snap.styles ?? {}));
  const builtin: Record<string, string> = {
    DefaultParagraphFont:
      '<w:style w:type="character" w:default="1" w:styleId="DefaultParagraphFont">' +
      '<w:name w:val="Default Paragraph Font"/><w:uiPriority w:val="1"/><w:semiHidden/></w:style>',
    FootnoteReference:
      '<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/>' +
      `<w:basedOn w:val="DefaultParagraphFont"/><w:uiPriority w:val="99"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style>`,
    EndnoteReference:
      '<w:style w:type="character" w:styleId="EndnoteReference"><w:name w:val="endnote reference"/>' +
      `<w:basedOn w:val="DefaultParagraphFont"/><w:uiPriority w:val="99"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style>`,
    CommentReference:
      '<w:style w:type="character" w:styleId="CommentReference"><w:name w:val="annotation reference"/>' +
      `<w:basedOn w:val="DefaultParagraphFont"/><w:uiPriority w:val="99"/><w:rPr><w:sz w:val="16"/><w:szCs w:val="16"/></w:rPr></w:style>`,
    FootnoteText:
      '<w:style w:type="paragraph" w:styleId="FootnoteText"><w:name w:val="footnote text"/>' +
      '<w:basedOn w:val="Normal"/><w:uiPriority w:val="99"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>',
    EndnoteText:
      '<w:style w:type="paragraph" w:styleId="EndnoteText"><w:name w:val="endnote text"/>' +
      '<w:basedOn w:val="Normal"/><w:uiPriority w:val="99"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>',
    CommentText:
      '<w:style w:type="paragraph" w:styleId="CommentText"><w:name w:val="annotation text"/>' +
      '<w:basedOn w:val="Normal"/><w:uiPriority w:val="99"/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>' +
      '<w:rPr><w:sz w:val="18"/><w:szCs w:val="18"/></w:rPr></w:style>',
  };
  parts.push(builtin.DefaultParagraphFont);
  for (const [id, xml] of Object.entries(builtin)) {
    if (id !== "DefaultParagraphFont" && !defined.has(id)) parts.push(xml);
  }
  for (const [id, s] of Object.entries<Any>(snap.styles ?? {})) {
    const t = s.type === 0 ? "character" : s.type === 2 ? "table" : "paragraph";
    parts.push(
      `<w:style w:type="${t}" w:styleId="${escAttr(id)}">` +
      `<w:name w:val="${escAttr(s.name ?? id)}"/>` +
      (s.basedOn ? `<w:basedOn w:val="${escAttr(s.basedOn)}"/>` : "") +
      pPrXml({ paragraphStyle: s.paragraphStyle }) +
      rPrXml(s.textStyle) +
      `</w:style>`
    );
  }
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${parts.join("")}</w:styles>`;
}

// Univer 的 ListGlyphType → OOXML w:numFmt
const GLYPH_NUM_FMT: Record<number, string> = {
  0: "bullet", 1: "none", 2: "decimal", 3: "decimalZero", 4: "upperLetter",
  5: "lowerLetter", 6: "upperRoman", 7: "lowerRoman",
};
const GLYPH_JC: Record<number, string> = { 1: "left", 2: "center", 3: "right" };

function numberingXml(body: Any, lists: Any = {}): string | null {
  const bullets = (body.paragraphs ?? []).filter((p: Any) => p.bullet);
  if (!bullets.length) return null;
  // 优先使用快照 lists 里的层级定义（编号格式 %1./%2)、起始值、缩进），
  // 否则 Word 里二级编号会退化成 "%2."（例如 "1.a)" 变成 "1."）。
  const levels = new Map<number, Any>();
  for (const p of bullets) {
    const ilvl: number = p.bullet.nestingLevel ?? 0;
    if (levels.has(ilvl)) continue;
    const lv = lists?.[p.bullet.listType ?? ""]?.nestingLevel?.[ilvl];
    const pp = lv?.paragraphProperties ?? {};
    levels.set(ilvl, {
      lvlText: lv?.glyphFormat || (lv?.glyphSymbol ?? `%${ilvl + 1}.`),
      fmt: GLYPH_NUM_FMT[lv?.glyphType] ?? toNumFmt(p.bullet.listType),
      start: (lv?.startNumber ?? 0) + 1,
      left: pp.indentStart?.v != null ? px2tw(pp.indentStart.v) : (ilvl + 1) * 360,
      hanging: pp.hanging?.v != null ? px2tw(pp.hanging.v) : 360,
      jc: GLYPH_JC[lv?.bulletAlignment] ?? "left",
    });
  }
  const lvlXml = [...levels.entries()].sort((a, b) => a[0] - b[0]).map(([ilvl, lv]) =>
    `<w:lvl w:ilvl="${ilvl}"><w:start w:val="${lv.start}"/><w:numFmt w:val="${lv.fmt}"/>` +
    `<w:lvlText w:val="${escAttr(lv.lvlText)}"/><w:lvlJc w:val="${lv.jc}"/>` +
    `<w:pPr><w:ind w:left="${lv.left}" w:hanging="${lv.hanging}"/></w:pPr></w:lvl>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +
    `<w:abstractNum w:abstractNumId="1">${lvlXml}</w:abstractNum>` +
    `<w:num w:numId="1"><w:abstractNumId w:val="1"/></w:num></w:numbering>`;
}

const NS =
  'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
  'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ' +
  'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" ' +
  'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" ' +
  'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ' +
  'xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" ' +
  'xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" ' +
  'xmlns:v="urn:schemas-microsoft-com:vml"';

/** 快照 → docx Blob
 * 支持：多节（横向/多栏/每节独立页眉页脚/首页不同/奇偶页不同/页码起始）、
 * 脚注+尾注（独立部件+正文引用）、DrawingML 图片（按 drawings 数组尺寸+base64）、
 * 批注、超链接、文本框、分页符、表格合并/边框、多段号。 */
export async function snapshotToDocxBlob(snap: Any): Promise<Blob> {
  const zip = new JSZip();
  const tableSource = snap.tableSource ?? {};
  const numXml = numberingXml(snap.body, snap.lists);

  /* --------- 资源装配：页眉页脚 / 图片 / 脚注尾注 的 rId 与文件 --------- */
  const headers: Record<string, Any> = snap.headers ?? {};
  const footers: Record<string, Any> = snap.footers ?? {};
  const headerIds = Object.keys(headers);
  const footerIds = Object.keys(footers);
  const headerRidMap = new Map<string, string>();
  const footerRidMap = new Map<string, string>();
  const headerFileMap = new Map<string, string>();
  const footerFileMap = new Map<string, string>();
  const overrides: string[] = [
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>',
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>',
  ];
  // rId1 固定 styles，rId2 起是部件。若 numbering 不存在，nextRId 从 2 起
  let nextRId = numXml ? 3 : 2;
  if (numXml) overrides.push('<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>');

  // === notes 的 key → 整数 id 映射 ===
  // OOXML 的 w:id 只能是整数，且正文引用必须与 footnotes.xml/endnotes.xml 里的目标一致。
  // 快照里的 notes 用 key 标识（如 "endnote-1"），noteId 字段可能重名，因此以 key 为唯一真源。
  const noteEntries = Object.entries(snap.notes ?? {}) as Array<[string, Any]>;
  const noteIdMap = new Map<string, number>();
  {
    let fn = 1;
    let en = 1;
    for (const [key, note] of noteEntries) {
      noteIdMap.set(key, note.type === "endnote" ? en++ : fn++);
    }
  }

  // === 页眉页脚：先只分配 rId 与 ctx，XML 等图片 rId 回填后再生成 ===
  const headerParts: Array<{ file: string; ctx: ScanCtx }> = [];
  for (const [idx, hid] of headerIds.entries()) {
    const rid = `rId${nextRId++}`;
    const file = `header${idx + 1}.xml`;
    headerRidMap.set(hid, rid);
    headerFileMap.set(hid, file);
    overrides.push(`<Override PartName="/word/${file}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>`);
    headerParts.push({ file, ctx: makeScanCtx(headers[hid].body, { drawings: snap.drawings, drawingsOrder: snap.drawingsOrder, noteIdMap }) });
  }
  const footerParts: Array<{ file: string; ctx: ScanCtx }> = [];
  for (const [idx, fid] of footerIds.entries()) {
    const rid = `rId${nextRId++}`;
    const file = `footer${idx + 1}.xml`;
    footerRidMap.set(fid, rid);
    footerFileMap.set(fid, file);
    overrides.push(`<Override PartName="/word/${file}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>`);
    footerParts.push({ file, ctx: makeScanCtx(footers[fid].body, { drawings: snap.drawings, drawingsOrder: snap.drawingsOrder, noteIdMap }) });
  }

  // === 脚注/尾注 ===
  const footnoteEntries = noteEntries.filter(([, n]) => n.type === "footnote");
  const endnoteEntries = noteEntries.filter(([, n]) => n.type === "endnote");
  // 按正文里实际出现的引用类型决定是否写 sectPr 的 footnotePr/endnotePr
  const bodyRangeTypes = new Set<number>((snap.body.customRanges ?? []).map((r: Any) => r.rangeType));
  const bodyHasFootnote = bodyRangeTypes.has(8) && footnoteEntries.length > 0;
  const bodyHasEndnote = bodyRangeTypes.has(9) && endnoteEntries.length > 0;
  const noteCtxOf = ([, n]: [string, Any]) =>
    makeScanCtx(n.body ?? {}, { drawings: snap.drawings, drawingsOrder: snap.drawingsOrder, noteIdMap });
  const footnoteCtxs = footnoteEntries.map(noteCtxOf);
  const endnoteCtxs = endnoteEntries.map(noteCtxOf);
  let footnoteRid: string | null = null;
  let endnoteRid: string | null = null;
  if (footnoteEntries.length) {
    footnoteRid = `rId${nextRId++}`;
    overrides.push('<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>');
  }
  if (endnoteEntries.length) {
    endnoteRid = `rId${nextRId++}`;
    overrides.push('<Override PartName="/word/endnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.endnotes+xml"/>');
  }

  // === 图片 ===
  const bodyCtx = makeScanCtx(snap.body, { drawings: snap.drawings, drawingsOrder: snap.drawingsOrder, noteIdMap });
  const allDrawingIds = (snap.drawingsOrder ?? []).filter((id: string) => (snap.drawings?.[id] as Any)?.source);
  const mediaByFile = new Map<string, { base64: string; rid: string }>();
  const rid2mediaFile = new Map<string, string>();
  for (const dId of allDrawingIds) {
    const d = snap.drawings[dId];
    const m = String(d.source).match(/data:image\/(\w+);base64,(.+)$/);
    if (!m) continue;
    const ext = m[1] === "image/jpeg" ? "jpg" : m[1] === "image/gif" ? "gif" : "png";
    const existing = [...mediaByFile.values()].find((x) => x.base64 === m[2]);
    let rid: string;
    if (existing) {
      rid = existing.rid;
    } else {
      rid = `rId${nextRId++}`;
      const file = `media/img${mediaByFile.size + 1}.${ext}`;
      mediaByFile.set(file, { base64: m[2], rid });
      rid2mediaFile.set(rid, file);
      const mimeMap: Record<string, string> = { png: "image/png", jpg: "image/jpeg", gif: "image/gif", jpeg: "image/jpeg" };
      overrides.push(`<Override PartName="/word/${file}" ContentType="${mimeMap[ext] ?? "image/png"}"/>`);
      zip.file(`word/${file}`, m[2], { base64: true });
    }
  }
  // 把所有 ctx（正文/页眉/页脚/脚注/尾注）里占位的 rImgN 换成全局 rId
  for (const c of [bodyCtx, ...headerParts.map((p) => p.ctx), ...footerParts.map((p) => p.ctx), ...footnoteCtxs, ...endnoteCtxs]) {
    for (const info of c.drawingMap.values()) {
      const found = [...mediaByFile.values()].find((x) => x.base64 === info.base64);
      if (found) info.rid = found.rid;
    }
  }

  // === 页眉/页脚/脚注/尾注 各自的图片 rels ===
  // 这些部件里的图片关系必须写在自己的 .rels 上，挂到 document.xml.rels 不会生效。
  const writeImageRels = (file: string, rids: Set<string>) => {
    const rels = [...rids]
      .filter((rid) => rid2mediaFile.has(rid))
      .map((rid) => `<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${rid2mediaFile.get(rid)}"/>`)
      .join("");
    if (!rels) return;
    zip.file(`word/_rels/${file}.rels`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels}</Relationships>`);
  };
  const writePart = (file: string, root: "hdr" | "ftr", ctx: ScanCtx) => {
    zip.file(`word/${file}`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:${root} ${NS}>${bodyXml(ctx.body, ctx, {})}</w:${root}>`);
    writeImageRels(file, ctx.usedImageRids);
  };
  for (const p of headerParts) writePart(p.file, "hdr", p.ctx);
  for (const p of footerParts) writePart(p.file, "ftr", p.ctx);

  // === 脚注/尾注部件 ===
  const noteRids = (ctxs: ScanCtx[]) => {
    const s = new Set<string>();
    for (const c of ctxs) for (const r of c.usedImageRids) s.add(r);
    return s;
  };
  if (footnoteEntries.length) {
    zip.file("word/footnotes.xml", footnotesXml(footnoteEntries, "footnote", footnoteCtxs, noteIdMap));
    writeImageRels("footnotes.xml", noteRids(footnoteCtxs));
  }
  if (endnoteEntries.length) {
    zip.file("word/endnotes.xml", footnotesXml(endnoteEntries, "endnote", endnoteCtxs, noteIdMap));
    writeImageRels("endnotes.xml", noteRids(endnoteCtxs));
  }

  /* --------- 正文 & 每节 sectPr --------- */
  // 拼"全部节 style"列表：
  //   sectionStyles[0] = documentStyle（第 1 节的 style，无 startIndex/sectionId）
  //   sectionStyles[1..N] = body.sectionBreaks[*]
  // 然后为每个 style 装 SectMeta
  const sectionStyles: Any[] = [{ ...snap.documentStyle }];
  for (const sb of (snap.body.sectionBreaks ?? [])) sectionStyles.push(sb);
  const sectMetas: SectMeta[] = sectionStyles.map((style, idx) => {
    // 第 0 节（documentStyle）没有显式的 headerId/firstPage/evenPage 引用 —— 但 OOXML 约定
    // documentStyle 可以带这些；解析器里我们故意没写（怕影响后续节）。这里按"继承 + 显式覆盖"逻辑：
    //   defaultHeaderId 取 style.defaultHeaderId ?? 上一节的显式值（OOXML 会自动继承前一节，
    //   但我们导出器显式写更稳）。由于 docx 导出是"扁平写"，这里直接写显式值：
    const lookup = (key: string): string | undefined => {
      const v = style[key];
      return v && typeof v === "string" ? v : undefined;
    };
    const meta: SectMeta = {};
    const dh = lookup("defaultHeaderId");
    const df = lookup("defaultFooterId");
    const fh = lookup("firstPageHeaderId");
    const ff = lookup("firstPageFooterId");
    const eh = lookup("evenPageHeaderId");
    const ef = lookup("evenPageFooterId");
    if (dh) meta.headerRid = headerRidMap.get(dh) ?? null;
    if (df) meta.footerRid = footerRidMap.get(df) ?? null;
    if (fh) meta.firstHeaderRid = headerRidMap.get(fh) ?? null;
    if (ff) meta.firstFooterRid = footerRidMap.get(ff) ?? null;
    if (eh) meta.evenHeaderRid = headerRidMap.get(eh) ?? null;
    if (ef) meta.evenFooterRid = footerRidMap.get(ef) ?? null;
    // footnote/endnote 只写一次（在第 1 节）
    if (idx === 0) {
      if (bodyHasFootnote) meta.footnoteRid = footnoteRid;
      if (bodyHasEndnote) meta.endnoteRid = endnoteRid;
    }
    return meta;
  });

  // 多节正文：bodyXmlWithSects 会在每个 \n 位置输出 body.sectionBreaks[i]
  // 对应的 sectPr（作为 body 的直接子元素，现代 Word 推荐写法）。
  // 注意：sectionStyles[0] 是 documentStyle（第 1 节派生，字段可能和
  // body.sectionBreaks[0] 重复），所以传给 bodyXmlWithSects 的 sectMetas
  // 要跳过它 —— body.sectionBreaks[i] 对应 sectionStyles[i+1] = sectMetas[i+1]。
  const bodySBs = snap.body.sectionBreaks ?? [];
  const bodyInner = bodySBs.length > 0
    ? bodyXmlWithSects(snap.body, bodyCtx, tableSource, sectMetas.slice(1))
    : bodyXmlWithSects(snap.body, bodyCtx, tableSource, []);
  const tailSectPr = bodySBs.length === 0
    ? sectPrXml(snap.documentStyle ?? {}, sectMetas[0] ?? {})
    : "";
  // === 批注（必须在 bodyXmlWithSects 之后，因为扫描正文时才会填充 bodyCtx.comments） ===
  const hasComments = bodyCtx.comments.length > 0;
  if (hasComments) {
    overrides.push('<Override PartName="/word/comments.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.comments+xml"/>');
    zip.file("word/comments.xml", commentsXml(bodyCtx.comments));
  }

  // 构建 rels 条目：rId1 固定 styles；部件 rId 复用 zip.file 阶段已分配的值
  const rels: string[] = [];
  rels.push('<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>');
  // numbering 的 rId zip.file 阶段未分配，这里补分配
  let r = numXml ? nextRId++ : nextRId;
  if (numXml) rels.push(`<Relationship Id="rId${r++}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>`);
  // headers/footers/footnotes/endnotes 的 rId 从 zip.file 阶段的 Map/变量取
  for (const [, hId] of headerIds.entries()) {
    rels.push(`<Relationship Id="${headerRidMap.get(hId)}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="${headerFileMap.get(hId)}"/>`);
  }
  for (const [, fId] of footerIds.entries()) {
    rels.push(`<Relationship Id="${footerRidMap.get(fId)}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="${footerFileMap.get(fId)}"/>`);
  }
  if (footnoteEntries.length) rels.push(`<Relationship Id="${footnoteRid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>`);
  if (endnoteEntries.length) rels.push(`<Relationship Id="${endnoteRid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/endnotes" Target="endnotes.xml"/>`);
  // comments 的 rId zip.file 阶段也未分配，这里补分配
  if (hasComments) rels.push(`<Relationship Id="rId${nextRId++}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments" Target="comments.xml"/>`);
  // image 的 rId 复用 zip.file 阶段 rid2mediaFile 的值
  for (const [rid, file] of rid2mediaFile) {
    rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${file}"/>`);
  }
  // hyperlinks（bodyXmlWithSects 调用内部会收集，rId 固定 rId100+）
  for (const [url, rid] of bodyCtx.hyperlinks) {
    rels.push(`<Relationship Id="${rid}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${escAttr(url)}" TargetMode="External"/>`);
  }

  // 正文 document.xml：bodyXmlWithSects 已经输出了前 N 节 sectPr；最后一节 sectPr 必须在 body 末尾
  zip.file(
    "word/document.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ${NS}><w:body>` +
    bodyInner +
    tailSectPr +
    `</w:body></w:document>`
  );
  zip.file(
    "word/_rels/document.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join("")}</Relationships>`
  );
  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="png" ContentType="image/png"/>' +
      '<Default Extension="jpg" ContentType="image/jpeg"/>' +
      '<Default Extension="gif" ContentType="image/gif"/>' +
      overrides.join("") +
      `</Types>`
  );
  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
      `</Relationships>`
  );

  zip.file("word/styles.xml", stylesXml(snap));
  if (numXml) zip.file("word/numbering.xml", numXml);

  return zip.generateAsync({ type: "blob", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

/**
 * 生成 footnotes.xml / endnotes.xml。
 * - entries 保留 notes 的原始 key，用于查 noteIdMap（w:id 必须是整数）
 * - 脚注正文内的编号标记是 w:footnoteRef / w:endnoteRef（w:footnoteReference 只能出现在正文）
 * - 两种 kind 的 separator 规则一致：separator id=-1，continuationSeparator id=0
 */
function footnotesXml(
  entries: Array<[string, Any]>,
  kind: "footnote" | "endnote",
  ctxs: ScanCtx[],
  noteIdMap: Map<string, number>
): string {
  const tag = kind;
  const tagRef = kind === "endnote" ? "endnoteRef" : "footnoteRef";
  const textStyle = kind === "endnote" ? "EndnoteText" : "FootnoteText";
  const refStyle = kind === "endnote" ? "EndnoteReference" : "FootnoteReference";
  const root = kind === "endnote" ? "endnotes" : "footnotes";
  const sepPPr = '<w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>';
  const refRun = `<w:r><w:rPr><w:rStyle w:val="${refStyle}"/></w:rPr><w:${tagRef}/></w:r>`;
  const refs: string[] = [];
  entries.forEach(([key, note], idx) => {
    const nds: string = note.body?.dataStream ?? "";
    const nctx = ctxs[idx];
    let inner = "";
    let start = 0;
    for (let i = 0; i < nds.length; i++) {
      if (nds[i] === T.PARA) {
        inner += paragraphXml(nds, start, i, nctx);
        start = i + 1;
      }
    }
    // 编号标记并入正文第一段（Word 标准写法），并补上 FootnoteText/EndnoteText 段落样式
    const pprOpen = inner.indexOf("<w:pPr>");
    const pprClose = inner.indexOf("</w:pPr>");
    const firstPClose = inner.indexOf("</w:p>");
    if (inner.startsWith("<w:p>") && pprOpen === 5 && pprClose > 0 && pprClose < firstPClose) {
      // pStyle 在 CT_PPr 中必须是第一个子元素
      let ppr = inner.slice(pprOpen + 7, pprClose);
      if (!ppr.includes("<w:pStyle")) ppr = `<w:pStyle w:val="${textStyle}"/>` + ppr;
      inner = "<w:p><w:pPr>" + ppr + "</w:pPr>" + refRun + inner.slice(pprClose + 8);
    } else if (inner.startsWith("<w:p>")) {
      inner = `<w:p><w:pPr><w:pStyle w:val="${textStyle}"/></w:pPr>${refRun}` + inner.slice(5);
    } else {
      inner = `<w:p><w:pPr><w:pStyle w:val="${textStyle}"/></w:pPr>${refRun}</w:p>` + inner;
    }
    const id = noteIdMap.get(key) ?? idx + 1;
    refs.push(`<w:${tag} w:id="${id}">` + inner + `</w:${tag}>`);
  });
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:${root} ${NS}>` +
    `<w:${tag} w:type="separator" w:id="-1"><w:p>${sepPPr}<w:r><w:separator/></w:r></w:p></w:${tag}>` +
    `<w:${tag} w:type="continuationSeparator" w:id="0"><w:p>${sepPPr}<w:r><w:continuationSeparator/></w:r></w:p></w:${tag}>` +
    refs.join("") +
    `</w:${root}>`;
}

function commentsXml(list: Any[]): string {
  const cs = list.map((c) =>
    `<w:comment w:id="${c.id}" w:author="${escAttr(c.author)}"><w:p><w:r><w:t xml:space="preserve">${esc(c.text)}</w:t></w:r></w:p></w:comment>`).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:comments ${NS}>${cs}</w:comments>`;
}
