// 直接解析 OOXML（不经 pandoc）→ Univer IDocumentData 快照（浏览器版）
// 用法：const snap = await docxToSnapshot(await file.arrayBuffer(), { id, title });
import JSZip from "jszip";

/* ---------------- 极简 XML 解析 ---------------- */
function decode(s) {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&amp;/g, "&");
}

function parseXml(xml) {
  const src = xml
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const root = { name: "#root", attrs: {}, children: [], text: "" };
  const stack = [root];
  const tagRe = /<(\/?)([A-Za-z_][\w.:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;
  let last = 0;
  let m;
  while ((m = tagRe.exec(src))) {
    const text = src.slice(last, m.index);
    const current = stack[stack.length - 1];
    if (text.trim() || /^(?:m:t|w:t|w:delText|w:instrText)$/.test(current.name)) current.text += decode(text);
    last = tagRe.lastIndex;
    const [, closing, name, attrsRaw, selfClose] = m;
    if (closing) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const attrs = {};
    for (const a of attrsRaw.matchAll(/([\w.:-]+)\s*=\s*"([^"]*)"/g)) {
      attrs[a[1]] = decode(a[2]);
    }
    const node = { name, attrs, children: [], text: "" };
    stack[stack.length - 1].children.push(node);
    if (!selfClose) stack.push(node);
  }
  return root.children[0];
}

const kids = (n, name) => (n ? n.children.filter((c) => c.name === name) : []);
const kid = (n, name) => (n ? n.children.find((c) => c.name === name) : null);
const val = (n, a = "w:val") => (n ? n.attrs[a] : undefined);
const tw = (v) => Math.round(Number(v) / 15); // twips → 96dpi px

/* ---------------- 枚举 ---------------- */
const H_ALIGN = { left: 1, start: 1, center: 2, right: 3, end: 3, both: 4, justify: 4, distribute: 6 };
// Univer SectionType 枚举：continuous=1 nextColumn=2 nextPage=3 evenPage=4 oddPage=5
const SECTION_TYPE = { continuous: 1, nextColumn: 2, nextPage: 3, evenPage: 4, oddPage: 5 };
const V_ALIGN = { top: 2, center: 3, bottom: 4, both: 1 };
// w:trHeight hRule：auto=0 atLeast=1 exact=2
const ROW_RULE = { auto: 0, atLeast: 1, exact: 2 };
const U_DECO = {
  single: 12, double: 10, thick: 13, dotted: 8, dash: 0, wave: 14, wavyDouble: 15,
  wavyHeavy: 16, dashLong: 4, dashDotHeavy: 2, dashDotDotHeavy: 1, dashedHeavy: 3,
  dashLongHeavy: 5, dotDash: 6, dotDotDash: 7, dottedHeavy: 9,
};
const NAMED_STYLE = { Normal: 1, Title: 2, Subtitle: 3, Heading1: 4, Heading2: 5, Heading3: 6, Heading4: 7, Heading5: 8 };
const HIGHLIGHT = {
  yellow: "FFFF00", green: "00FF00", cyan: "00FFFF", magenta: "FF00FF", blue: "0000FF",
  red: "FF0000", darkBlue: "000080", darkCyan: "008080", darkGreen: "008000",
  darkMagenta: "800080", darkRed: "800000", darkYellow: "808000", gray: "808080",
  lightGray: "C0C0C0", black: "000000", white: "FFFFFF",
};

function rgb(hex) {
  const h = (hex || "000000").replace("#", "");
  return { rgb: `rgb(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)})` };
}

/* ---------------- 样式表 ---------------- */
function loadStyles(root, rels) {
  const styles = { defRun: {}, defPara: {}, defs: {} };
  const docDefaults = kid(root, "w:docDefaults");
  if (docDefaults) {
    const rPr = kid(kid(docDefaults, "w:rPrDefault"), "w:rPr");
    const pPr = kid(kid(docDefaults, "w:pPrDefault"), "w:pPr");
    if (rPr) styles.defRun = runProps(rPr).ts;
    if (pPr) styles.defPara = paraProps(pPr).ps;
  }
  for (const s of kids(root, "w:style")) {
    const id = s.attrs["w:styleId"];
    const type = s.attrs["w:type"] || "paragraph";
    const entry = {
      id,
      name: val(kid(s, "w:name")) || id,
      basedOn: val(kid(s, "w:basedOn")),
      type: type === "character" ? 0 : type === "table" ? 2 : type === "numbering" ? 3 : 1,
    };
    const rPr = kid(s, "w:rPr");
    const pPr = kid(s, "w:pPr");
    if (rPr) entry.textStyle = runProps(rPr).ts;
    if (pPr) entry.paragraphStyle = paraProps(pPr).ps;
    styles.defs[id] = entry;
  }
  // 解析 basedOn 继承链
  const resolve = (id, seen = new Set()) => {
    const s = styles.defs[id];
    if (!s || seen.has(id)) return { textStyle: {}, paragraphStyle: {} };
    seen.add(id);
    const base = s.basedOn ? resolve(s.basedOn, seen) : { textStyle: {}, paragraphStyle: {} };
    return {
      textStyle: { ...base.textStyle, ...(s.textStyle || {}) },
      paragraphStyle: { ...base.paragraphStyle, ...(s.paragraphStyle || {}) },
    };
  };
  const get = (id) => {
    const r = resolve(id);
    return { ...r, textStyle: { ...styles.defRun, ...r.textStyle }, paragraphStyle: { ...styles.defPara, ...r.paragraphStyle } };
  };
  return { styles, get };
}

/* ---------------- run / paragraph 属性 ---------------- */
function runProps(rPr) {
  const ts = {};
  let sId;
  const onOff = (name, key) => {
    const el = kid(rPr, name);
    if (!el) return;
    ts[key] = val(el) === "0" || val(el) === "false" ? 0 : 1;
  };
  const rFonts = kid(rPr, "w:rFonts");
  if (rFonts) {
    if (rFonts.attrs["w:ascii"]) ts.ff = rFonts.attrs["w:ascii"];
    if (rFonts.attrs["w:eastAsia"]) ts.eastAsiaFontFamily = rFonts.attrs["w:eastAsia"];
  }
  onOff("w:b", "bl");
  onOff("w:i", "it");
  // 以下四项 Univer 的 ITextStyle 均原生支持，OOXML 只是命名不同
  onOff("w:caps", "caps");
  onOff("w:smallCaps", "smallCaps");
  onOff("w:vanish", "hidden");
  const pos = kid(rPr, "w:position");
  if (pos) ts.pos = Number(val(pos)) / 2; // 半磅 → pt
  const u = kid(rPr, "w:u");
  if (u) {
    const t = val(u);
    if (t && t !== "none") ts.ul = { s: 1, t: U_DECO[t] ?? 12 };
  }
  const strike = kid(rPr, "w:strike");
  if (strike && val(strike) !== "0") ts.st = { s: 1 };
  // 双删除线：Univer 用 st.t 的线型表达
  const dstrike = kid(rPr, "w:dstrike");
  if (dstrike && val(dstrike) !== "0") ts.st = { s: 1, t: U_DECO.double ?? 10 };
  // 字符边框
  const charBdr = kid(rPr, "w:bdr");
  if (charBdr) {
    const style = val(charBdr) ?? "single";
    if (style !== "nil" && style !== "none") {
      const side = {
        color: rgb(charBdr.attrs["w:color"] || "000000"),
        width: { v: Math.max(1, Math.round(Number(charBdr.attrs["w:sz"] || 4) / 8)) },
      };
      ts.bd = { t: side, r: side, b: side, l: side };
    }
  }
  const color = kid(rPr, "w:color");
  if (color && color.attrs["w:val"] && color.attrs["w:val"] !== "auto") ts.cl = rgb(color.attrs["w:val"]);
  const sz = kid(rPr, "w:sz");
  if (sz) ts.fs = Number(val(sz)) / 2;
  // 字符间距：w:spacing 单位是 1/20 磅，Univer ts.sc 以磅为单位（引擎内部 /0.75 转 px）
  const rSpacing = kid(rPr, "w:spacing");
  if (rSpacing?.attrs["w:val"]) ts.sc = Number(rSpacing.attrs["w:val"]) / 20;
  // 字符横向缩放：w:w 是百分比，对应 ts.sa（引擎按 sa/100 缩放）
  const rScale = kid(rPr, "w:w");
  if (rScale?.attrs["w:val"] && Number(rScale.attrs["w:val"]) !== 100) ts.sa = Number(rScale.attrs["w:val"]);
  const hl = kid(rPr, "w:highlight");
  if (hl) {
    const c = HIGHLIGHT[val(hl)];
    if (c) ts.bg = rgb(c);
  }
  const va = kid(rPr, "w:vertAlign");
  if (va) ts.va = val(va) === "superscript" ? 3 : val(va) === "subscript" ? 2 : 1;
  const rStyle = kid(rPr, "w:rStyle");
  if (rStyle) sId = val(rStyle);
  return { ts, sId };
}

function paraProps(pPr) {
  const ps = {};
  if (!pPr) return { ps };
  const pStyle = kid(pPr, "w:pStyle");
  if (pStyle) ps.styleId = val(pStyle);
  const jc = kid(pPr, "w:jc");
  if (jc) ps.horizontalAlign = H_ALIGN[val(jc)] ?? 1;
  const ind = kid(pPr, "w:ind");
  if (ind) {
    if (ind.attrs["w:firstLine"]) ps.indentFirstLine = { v: tw(ind.attrs["w:firstLine"]) };
    if (ind.attrs["w:hanging"]) ps.hanging = { v: tw(ind.attrs["w:hanging"]) };
    if (ind.attrs["w:left"] ?? ind.attrs["w:start"]) ps.indentStart = { v: tw(ind.attrs["w:left"] ?? ind.attrs["w:start"]) };
    if (ind.attrs["w:right"] ?? ind.attrs["w:end"]) ps.indentEnd = { v: tw(ind.attrs["w:right"] ?? ind.attrs["w:end"]) };
  }
  const spacing = kid(pPr, "w:spacing");
  if (spacing) {
    if (spacing.attrs["w:before"]) ps.spaceAbove = { v: tw(spacing.attrs["w:before"]) };
    if (spacing.attrs["w:after"]) ps.spaceBelow = { v: tw(spacing.attrs["w:after"]) };
    // w:line 的语义取决于 w:lineRule：
    //   auto    → 值以 240 = 单倍行距为单位，Univer 的 AUTO 规则同样按「倍数」解释
    //   exact / atLeast → 值以 twip 为单位（固定行高），需转成 px
    if (spacing.attrs["w:line"]) {
      const lineVal = Number(spacing.attrs["w:line"]);
      const rule = (spacing.attrs["w:lineRule"] || "auto").toLowerCase();
      if (rule === "exact" || rule === "atleast") {
        ps.lineSpacing = Math.round(lineVal / 15);
        ps.spacingRule = rule === "exact" ? 2 : 1;
      } else {
        ps.lineSpacing = lineVal / 240;
        ps.spacingRule = 0;
      }
    }
  }
  const tabs = kid(pPr, "w:tabs");
  if (tabs) {
    ps.tabStops = kids(tabs, "w:tab")
      .filter((t) => t.attrs["w:pos"])
      .map((t) => ({ pos: tw(t.attrs["w:pos"]) }));
  }
  const keepNext = kid(pPr, "w:keepNext");
  if (keepNext && val(keepNext) !== "0") ps.keepNext = 1;
  const outline = kid(pPr, "w:outlineLvl");
  if (outline) ps.outlineLevel = Number(val(outline));
  const numPr = kid(pPr, "w:numPr");
  if (numPr) {
    ps.numbering = {
      numId: val(kid(numPr, "w:numId")),
      ilvl: Number(val(kid(numPr, "w:ilvl")) || 0),
    };
  }
  return { ps };
}

/* ---------------- 主解析 ---------------- */
const TOKEN = {
  PARA: "\r", SECT: "\n", TABLE: "\u001A", ROW: "\u001B", CELL: "\u001C",
  CELL_END: "\u001D", ROW_END: "\u000E", TABLE_END: "\u000F",
  CUSTOM_BLOCK: "\b", PAGE_BREAK: "\f", TAB: "\t", DOCS_END: "\0",
};

// OOXML numFmt → Univer ListGlyphType（枚举数值来自 @univerjs/core）
const NUMFMT_GLYPH = {
  bullet: 0, none: 1, decimal: 2, decimalZero: 3, upperLetter: 4, lowerLetter: 5,
  upperRoman: 6, lowerRoman: 7, ordinal: 8, cardinalText: 9, ordinalText: 10, hex: 11,
  chicago: 12, ideographDigital: 13, japaneseCounting: 14, aiueo: 15, iroha: 16,
  decimalFullWidth: 17, decimalHalfWidth: 18, japaneseLegal: 19, japaneseDigitalTenThousand: 20,
  decimalEnclosedCircle: 21, decimalFullWidth2: 22, aiueoFullWidth: 23, irohaFullWidth: 24,
  ganada: 25, chosung: 26, decimalEnclosedFullstop: 27, decimalEnclosedParen: 28,
  decimalEnclosedCircleChinese: 29, ideographEnclosedCircle: 30, ideographTraditional: 31,
  ideographZodiac: 32, ideographZodiacTraditional: 33, taiwaneseCounting: 34,
  ideographLegalTraditional: 35, taiwaneseCountingThousand: 36, taiwaneseDigital: 37,
  chineseCounting: 38, chineseCountingThousand: 38, chineseLegalSimplified: 38,
};
const BULLET_ALIGN = { left: 1, start: 1, center: 2, right: 3, end: 3, both: 4 };
// Symbol/Wingdings 项目符号常用的私有区码位 → Unicode 近似字形
const SYMBOL_GLYPHS = {
  "\uF0B7": "•", "\uF0A7": "▪", "\uF0D8": "➢", "\uF0FC": "✓", "\uF0A8": "◆",
  "\uF06C": "●", "\uF06E": "■", "\uF075": "◆", "\uF070": "❖", "\uF0A1": "○",
};
function normalizeBulletSymbol(s) {
  if (!s) return "●";
  return Array.from(s, (ch) => {
    const cp = ch.codePointAt(0);
    if (cp >= 0xe000 && cp <= 0xf8ff) return SYMBOL_GLYPHS[ch] ?? "•";
    return ch;
  }).join("");
}

// The canvas displays a readable linear representation. Unchanged equations
// retain the original OMML through a marked custom range on export.
const MATH_RANGE = 5; // Univer CustomRangeType.CUSTOM
function mathLinearText(node, depth = 0) {
  if (!node || depth > 128) return "";
  const recur = (n) => mathLinearText(n, depth + 1);
  const children = (n = node) => (n?.children || []).map(recur).join("");
  const part = (name) => recur(kid(node, name));
  const prop = (group, name, fallback) => {
    const item = kid(kid(node, group), name);
    return item?.attrs["m:val"] ?? item?.attrs["w:val"] ?? fallback;
  };
  const optionalScript = (kind) => {
    const value = part(kind);
    return value ? (kind === "m:sub" ? "_(" : "^(") + value + ")" : "";
  };
  switch (node.name) {
    case "m:t": case "w:t": return node.text || "";
    case "m:f": return "(" + part("m:num") + ")/(" + part("m:den") + ")";
    case "m:sSup": return part("m:e") + optionalScript("m:sup");
    case "m:sSub": return part("m:e") + optionalScript("m:sub");
    case "m:sSubSup": return part("m:e") + optionalScript("m:sub") + optionalScript("m:sup");
    case "m:sPre": return optionalScript("m:sub") + optionalScript("m:sup") + "(" + part("m:e") + ")";
    case "m:rad": {
      const degree = part("m:deg");
      return degree ? "root(" + degree + ", " + part("m:e") + ")" : "√(" + part("m:e") + ")";
    }
    case "m:m": return "[" + kids(node, "m:mr").map(recur).join("; ") + "]";
    case "m:mr": return "[" + kids(node, "m:e").map(recur).join(", ") + "]";
    case "m:eqArr": return kids(node, "m:e").map(recur).join("; ");
    case "m:d": return prop("m:dPr", "m:begChr", "(") +
      kids(node, "m:e").map(recur).join(prop("m:dPr", "m:sepChr", "|")) +
      prop("m:dPr", "m:endChr", ")");
    case "m:nary": return prop("m:naryPr", "m:chr", "∫") +
      (prop("m:naryPr", "m:subHide", "0") === "1" ? "" : optionalScript("m:sub")) +
      (prop("m:naryPr", "m:supHide", "0") === "1" ? "" : optionalScript("m:sup")) +
      " " + part("m:e");
    case "m:func": return part("m:fName") + "(" + part("m:e") + ")";
    case "m:limLow": return part("m:e") + "_(" + part("m:lim") + ")";
    case "m:limUpp": return part("m:e") + "^(" + part("m:lim") + ")";
    case "m:acc": return "accent[" + prop("m:accPr", "m:chr", "̂") + "](" + part("m:e") + ")";
    case "m:bar": return (prop("m:barPr", "m:pos", "top") === "bot" ? "underline(" : "overline(") + part("m:e") + ")";
    case "m:groupChr": return prop("m:groupChrPr", "m:chr", "⏟") + "(" + part("m:e") + ")";
    default:
      if (/Pr$/.test(node.name)) return "";
      return children();
  }
}

function addMath(node, ctx, ts = {}) {
  const display = mathLinearText(node) || "∅";
  const raw = serialize(node, 0, 128);
  const start = ctx.stream.length;
  ctx.stream += "\u001F";
  addText(ctx, display, ts, undefined);
  ctx.stream += "\u001E";
  ctx.customRanges.push({
    startIndex: start,
    endIndex: ctx.stream.length - 1,
    rangeId: newId(ctx, "range"),
    rangeType: MATH_RANGE,
    wholeEntity: true,
    properties: { kind: "omml", display, raw },
  });
  ctx.stats.omml = (ctx.stats.omml || 0) + 1;
}

const REL_TYPE = {
  image: "/image",
  hyperlink: "/hyperlink",
  header: "/header",
  footer: "/footer",
  footnotes: "/footnotes",
  endnotes: "/endnotes",
  comments: "/comments",
};

function buildContext() {
  return {
    stream: "",
    paragraphs: [],
    textRuns: [],
    sectionBreaks: [],
    tables: [],
    tableSource: {},
    customBlocks: [],
    customRanges: [],
    drawings: {},
    drawingsOrder: [],
    resources: [],
    ids: { p: 0, t: 0, blk: 0, tbl: 0, range: 0, sect: 0 },
    stats: { del: 0, softBreak: 0, textbox: 0, nestedTable: 0, vmlImage: 0, oleObject: 0, wpsTextbox: 0, unsupported: 0 },
  };
}

const newId = (ctx, k) => `${k}-${++ctx.ids[k]}`;

function addText(ctx, text, ts, sId) {
  if (!text) return;
  const st = ctx.stream.length;
  ctx.stream += text;
  const ed = ctx.stream.length;
  const prev = ctx.textRuns[ctx.textRuns.length - 1];
  const same = prev && prev.ed === st && JSON.stringify(prev.ts) === JSON.stringify(ts) && prev.sId === sId;
  if (same) prev.ed = ed;
  else ctx.textRuns.push({ st, ed, ...(sId ? { sId } : {}), ...(ts && Object.keys(ts).length ? { ts } : {}) });
}

/* 段落：返回是否成功。prefix/suffix 用于表格单元格等 */
function parseParagraph(p, ctx, env) {
  const pPr = kid(p, "w:pPr");
  const direct = paraProps(pPr).ps;
  const styleId = direct.styleId;
  const inherited = styleId ? env.styleGet(styleId) : { textStyle: {}, paragraphStyle: {} };
  const ps = { ...inherited.paragraphStyle, ...direct };
  delete ps.styleId;

  const paraBaseTs = inherited.textStyle || {};
  const paraStart = ctx.stream.length;

  // 段落级编号：listType 指向顶层 lists 的键（list-<numId>），
  // 起始编号由 lists 里的 startNumber 决定，段落上不要覆盖，否则每段都会从 1 重新开始。
  let bullet;
  if (ps.numbering) {
    const numId = ps.numbering.numId;
    if (numId && numId !== "0" && env.numbering[numId]) {
      bullet = { listType: `list-${numId}`, listId: String(numId), nestingLevel: ps.numbering.ilvl };
    }
    delete ps.numbering;
  }
  // 命名样式
  const named = styleId ? NAMED_STYLE[styleId] || (env.styles[styleId]?.name?.match(/^heading (\d)$/i)?.[1] ? 3 + Number(env.styles[styleId].name.match(/^heading (\d)$/i)[1]) : undefined) : undefined;
  if (named) ps.namedStyleType = named;

  // 软回车/分栏符在 Univer 数据流里没有独立标记（\n 是分节符），
  // 直接写 \n 会被当成新分节、前一格文本反而不进任何段落而丢失。
  // 折中：软回车拆成新段落（视觉等价），分栏符按分页处理。
  const softBreak = () => {
    ctx.stream += TOKEN.PARA;
    ctx.paragraphs.push({
      startIndex: ctx.stream.length - 1,
      paragraphId: newId(ctx, "p"),
      ...(styleId && !named ? { styleId } : {}),
      ...(Object.keys(ps).length ? { paragraphStyle: ps } : {}),
    });
    ctx.stats.softBreak++;
  };

  // 复合域（fldChar）跨 run 的状态
  let field = null;

  const inline = (children) => {
    for (const node of children) {
      switch (node.name) {
        case "w:r": {
          const { ts: directTs, sId } = runProps(kid(node, "w:rPr"));
          const charStyle = sId ? env.styleGet(sId).textStyle : {};
          const ts = { ...paraBaseTs, ...charStyle, ...directTs };
          for (const c of node.children) {
            if (c.name === "w:t" || (c.name === "w:delText" && env.revisionMode === "reject")) {
              // 复合域的域结果先收集，待 end 时再整体包成域区间
              if (field?.collecting) field.result += c.text;
              else addText(ctx, c.text, ts, sId);
            } else if (c.name === "w:instrText") {
              if (field) field.instr += c.text;
            } else if (c.name === "w:fldChar") {
              const t = c.attrs["w:fldCharType"];
              if (t === "begin") field = { instr: "", result: "", collecting: false };
              else if (t === "separate" && field) field.collecting = true;
              else if (t === "end" && field) {
                const f = field;
                field = null;
                const instr = f.instr.trim() || "FIELD";
                const fieldType = (instr.split(/\s+/)[0] || "FIELD").toUpperCase();
                const start = ctx.stream.length;
                ctx.stream += "\u001F";
                addText(ctx, f.result, ts, sId);
                ctx.stream += "\u001E";
                ctx.customRanges.push({
                  startIndex: start,
                  endIndex: ctx.stream.length - 1,
                  rangeId: newId(ctx, "range"),
                  rangeType: 1,
                  wholeEntity: false,
                  properties: { fieldType, instruction: instr, cachedResult: f.result, sourceKind: "complex" },
                });
              }
            } else if (c.name === "w:tab") addText(ctx, TOKEN.TAB, ts, sId);
            else if (c.name === "w:sym") {
              // Wingdings / Symbol 私有区字符：映射到近似 Unicode 字形。
              // 直接丢弃会让「符号列表」这类内容整段空白。
              const code = parseInt(c.attrs["w:char"] || "", 16);
              if (Number.isFinite(code)) {
                const raw = String.fromCharCode(code);
                const glyph = code >= 0xE000 ? SYMBOL_GLYPHS[raw] : code > 0x20 ? raw : undefined;
                if (glyph) addText(ctx, glyph, ts, sId);
              }
            } else if (c.name === "w:noBreakHyphen") addText(ctx, "\u2011", ts, sId);
            else if (c.name === "w:softHyphen") addText(ctx, "\u00AD", ts, sId);
            else if (c.name === "w:br") {
              const type = c.attrs["w:type"];
              if (type === "page" || type === "column") addText(ctx, TOKEN.PAGE_BREAK, {}, undefined);
              else softBreak();
            } else if (c.name === "w:cr") { softBreak();
            } else if (c.name === "w:drawing") {
              addDrawing(c, ctx, env);
            } else if (c.name === "w:object") {
              // OLE 对象（嵌入的 Excel 表格/公式编辑器等）：OOXML 要求必须带预览图，
              // 取 v:imagedata 当普通图片渲染，避免嵌入内容整块空白。
              const oleImg = findDeep(c, "v:imagedata");
              const oleRid = oleImg?.attrs["r:id"];
              if (oleRid && env.rels[oleRid]) {
                const shape = findDeep(c, "v:shape") ?? findDeep(c, "v:rect");
                const size = vmlSizeFromStyle(shape?.attrs.style || "");
                addImageDrawing(ctx, env, oleRid, size);
                ctx.stats.oleObject = (ctx.stats.oleObject || 0) + 1;
              } else {
                const nested = findDeep(c, "w:drawing");
                if (nested) addDrawing(nested, ctx, env);
                else ctx.stats.unsupported = (ctx.stats.unsupported || 0) + 1;
              }
            } else if (c.name === "w:pict") {
              const tx = findDeep(c, "w:txbxContent");
              // VML 旧式图片（v:imagedata）按内嵌图片处理，尺寸取 v:shape style 的 pt 值
              const vmlImg = findDeep(c, "v:imagedata");
              const vmlRid = vmlImg?.attrs["r:id"];
              if (vmlRid && env.rels[vmlRid]) {
                const shape = findDeep(c, "v:shape") ?? findDeep(c, "v:rect");
                addImageDrawing(ctx, env, vmlRid, vmlSizeFromStyle(shape?.attrs.style || ""));
                ctx.stats.vmlImage = (ctx.stats.vmlImage || 0) + 1;
              } else {
                const id = newId(ctx, "blk");
                const blockIndex = ctx.stream.length;
                ctx.customBlocks.push({
                  startIndex: blockIndex,
                  blockType: 1,
                  blockId: id,
                  docxRawXml: serialize(c),
                });
                ctx.stream += TOKEN.CUSTOM_BLOCK;
                if (tx) {
                  // 文本框内容也解析进主文档流（近似处理），同时保留原始 XML。
                  // 记录降级文字的相对区间：导出时跳过，否则 Word 里会同时出现
                  // 文本框内的文字和这份普通段落副本。
                  for (const tp of kids(tx, "w:p")) parseParagraph(tp, ctx, env);
                  const blk = ctx.customBlocks[ctx.customBlocks.length - 1];
                  blk.__skipTo = ctx.stream.length - blockIndex - 1; // 保留末尾 \r
                  ctx.stats.textbox++;
                }
              }
            } else if (c.name === "w:footnoteReference" || c.name === "w:endnoteReference") {
              // 引擎 createNoteGlyph 只认 "￼"(U+FFFC) 字符 + CustomRangeType.FOOTNOTE(8)/ENDNOTE(9)，
              // 且 properties.noteId 必须等于 snapshot.notes 的键；用 CUSTOM_BLOCK 不会有任何可见标记。
              const noteId = c.attrs["w:id"];
              const noteType = c.name === "w:endnoteReference" ? "endnote" : "footnote";
              const noteKey = noteType === "endnote" ? `endnote-${noteId}` : noteId;
              const idx = ctx.stream.length;
              ctx.stream += "\uFFFC";
              ctx.customRanges.push({
                startIndex: idx,
                endIndex: idx,
                rangeId: newId(ctx, "range"),
                rangeType: noteType === "endnote" ? 9 : 8,
                wholeEntity: true,
                properties: { noteId: noteKey },
              });
            }
          }
          break;
        }
        case "w:hyperlink": {
          const rid = node.attrs["r:id"];
          const anchor = node.attrs["w:anchor"];
          // 内部书签跳转：Univer 没有书签模型，降级为普通文本
          const url = rid ? env.rels[rid]?.target : undefined;
          const start = ctx.stream.length;
          inline(node.children);
          if (anchor) ctx.stats.anchorLink = (ctx.stats.anchorLink || 0) + 1;
          if (ctx.stream.length > start && url) {
            ctx.customRanges.push({
              startIndex: start,
              endIndex: ctx.stream.length - 1,
              rangeId: newId(ctx, "range"),
              rangeType: 0,
              properties: { url },
            });
          }
          break;
        }
        case "w:fldSimple": {
          // 官方域结构（insert-header-footer-field.command）：
          //   dataStream: \u001F + cachedResult + \u001E
          //   customRange 覆盖 [起始标记, 结束标记]，properties 带
          //   fieldType(首词大写)/instruction/cachedResult/sourceKind。
          // 页眉页脚渲染时 resolveHeaderFooterFieldGlyph 会把
          // startIndex+1 处的字形替换为实时页码；不包裹标记会导致结果被清空。
          const instr = node.attrs["w:instr"]?.trim() || "FIELD";
          const fieldType = (instr.split(/\s+/)[0] || "FIELD").toUpperCase();
          const start = ctx.stream.length;
          ctx.stream += "\u001F";
          const resultStart = ctx.stream.length;
          inline(node.children);
          const cachedResult = ctx.stream.slice(resultStart);
          ctx.stream += "\u001E";
          ctx.customRanges.push({
            startIndex: start,
            endIndex: ctx.stream.length - 1,
            rangeId: newId(ctx, "range"),
            rangeType: 1,
            wholeEntity: false,
            properties: { fieldType, instruction: instr, cachedResult, sourceKind: "complex" },
          });
          break;
        }
        case "w:commentRangeStart":
          env.commentStart[node.attrs["w:id"]] = ctx.stream.length;
          break;
        case "w:commentRangeEnd": {
          const id = node.attrs["w:id"];
          const start = env.commentStart[id];
          if (start != null && ctx.stream.length > start) {
            const info = env.comments[id];
            ctx.customRanges.push({
              startIndex: start,
              endIndex: ctx.stream.length - 1,
              rangeId: `comment-${id}`,
              rangeType: 4,
              properties: { commentId: id, author: info?.author, text: info?.text },
            });
          }
          break;
        }
        case "w:ins":
        case "w:moveTo":
          ctx.stats.ins = (ctx.stats.ins || 0) + 1;
          if (env.revisionMode !== "reject") inline(node.children);
          break;
        case "w:del":
        case "w:moveFrom":
          ctx.stats.del++;
          if (env.revisionMode === "reject") inline(node.children);
          break;
        case "w:ruby": {
          // Univer 文档模型没有拼音（ruby）结构：保留基字，注音丢弃。
          // 之前整段忽略会导致基字也一起消失。
          const base = findDeep(node, "w:rubyBase") ?? node;
          for (const r of kids(base, "w:r")) {
            const { ts: rts, sId: rsId } = runProps(kid(r, "w:rPr"));
            const t = kids(r, "w:t").map((n) => n.text).join("");
            if (t) addText(ctx, t, { ...paraBaseTs, ...rts }, rsId);
          }
          ctx.stats.ruby = (ctx.stats.ruby || 0) + 1;
          break;
        }
        case "m:oMathPara":
        case "m:oMath": {
          addMath(node, ctx, { ...paraBaseTs });
          break;
        }
        case "w:sdt":
          inline(kid(node, "w:sdtContent")?.children || []);
          break;
        default:
          break;
      }
    }
  };

  inline(p.children);

  const crIndex = ctx.stream.length;
  ctx.stream += TOKEN.PARA;
  ctx.paragraphs.push({
    startIndex: crIndex,
    paragraphId: newId(ctx, "p"),
    ...(styleId && !named ? { styleId } : {}),
    ...(Object.keys(ps).length ? { paragraphStyle: ps } : {}),
    ...(bullet ? { bullet } : {}),
  });
  return true;
}

// 块级内容（正文/单元格/内容控件）：按结构节点派发
function parseBlockNodes(children, ctx, env) {
  for (const node of children) {
    if (node.name === "w:p") parseParagraph(node, ctx, env);
    else if (node.name === "w:tbl") {
      // Univer 数据流只支持顶层表格；嵌套表格降级为顺序文本，避免破坏外层单元格
      if (ctx.tableDepth > 0) {
        for (const tr of kids(node, "w:tr")) {
          for (const tc of kids(tr, "w:tc")) parseBlockNodes(tc.children, ctx, env);
        }
        ctx.stats.nestedTable++;
      } else parseTable(node, ctx, env);
    } else if (node.name === "m:oMathPara" || node.name === "m:oMath") {
      addMath(node, ctx);
      ctx.stream += TOKEN.PARA;
      ctx.paragraphs.push({ startIndex: ctx.stream.length - 1, paragraphId: newId(ctx, "p") });
    } else if (node.name === "w:sdt") parseBlockNodes(kid(node, "w:sdtContent")?.children || [], ctx, env);
    else if (node.name === "w:customXml") parseBlockNodes(node.children, ctx, env);
  }
}

function findDeep(node, name) {
  if (node.name === name) return node;
  for (const c of node.children) {
    const r = findDeep(c, name);
    if (r) return r;
  }
  return null;
}

// 极小序列化：仅用于把原文 snippet 存进 docxRawXml
function serialize(node, depth = 0, limit = 256) {
  if (depth > limit) return "";
  const esc = (value) => String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const attrs = Object.entries(node.attrs).map(([k, v]) => ' ' + k + '="' + esc(v) + '"').join("");
  if (node.children.length === 0 && !node.text) return "<" + node.name + attrs + "/>";
  return "<" + node.name + attrs + ">" + esc(node.text) + node.children.map(child => serialize(child, depth + 1, limit)).join("") + "</" + node.name + ">";
}

function addDrawing(node, ctx, env) {
  const extent = findDeep(node, "wp:extent");
  const blip = findDeep(node, "a:blip");
  const rid = blip?.attrs["r:embed"];
  let size = { width: 100, height: 100 };
  if (extent) {
    const cx = Number(extent.attrs.cx) || 0;
    const cy = Number(extent.attrs.cy) || 0;
    size = { width: Math.round(cx / 9525), height: Math.round(cy / 9525) }; // EMU → px
  }
  if (rid && env.rels[rid]) {
    addImageDrawing(ctx, env, rid, size);
    return;
  }

  // DrawingML 形状/文本框（wps:wsp）：新版 Word、Google Docs、LibreOffice 导出的 docx
  // 用它承载文本框。画布无法渲染形状，但把其中文字降级为普通段落，避免整段内容凭空消失；
  // 降级段落带 __wpsBox 标记，导出时据此重新包回 w:drawing + wps:wsp 以保证往返无损。
  const tx = findDeep(node, "w:txbxContent");
  if (tx) {
    const start = ctx.stream.length;
    const pStart = ctx.paragraphs.length;
    for (const tp of kids(tx, "w:p")) parseParagraph(tp, ctx, env);
    const box = {
      start,
      end: ctx.stream.length,
      cx: Math.round(size.width * 9525), // px → EMU
      cy: Math.round(size.height * 9525),
    };
    for (const p of ctx.paragraphs.slice(pStart)) p.__wpsBox = box;
    ctx.stats.wpsTextbox = (ctx.stats.wpsTextbox || 0) + 1;
    return;
  }

  // 图表(c:chart) / SmartArt(dgm) / 无内容形状：无法预览，仅计数供前端提示
  ctx.stats.unsupported = (ctx.stats.unsupported || 0) + 1;
}

// VML `style="width:200pt;height:100pt"` → px（1pt = 4/3px）；缺省按 100×100
function vmlSizeFromStyle(style) {
  const pt = (k) => {
    const m = style.match(new RegExp(`${k}:([\\d.]+)pt`));
    return m ? Math.round((Number(m[1]) * 4) / 3) : 0;
  };
  return { width: pt("width") || 100, height: pt("height") || 100 };
}

// 画布渲染图片只认 drawing.imageSourceType + drawing.source（见 docs-ui _renderImages），
// 仅把 base64 塞 resources 而不写 source 时，图片在 Univer 里完全不显示。
function addImageDrawing(ctx, env, rid, size) {
  const rel = rid ? env.rels[rid] : null;
  const name = rel?.target?.split("/").pop();
  const base64 = name ? env.media[name] : null;
  const drawingId = `drawing-${newId(ctx, "blk")}`;
  const idx = ctx.stream.length;
  ctx.stream += TOKEN.CUSTOM_BLOCK;
  ctx.customBlocks.push({ startIndex: idx, blockType: 0, blockId: drawingId });
  ctx.drawings[drawingId] = {
    drawingId,
    title: "",
    description: "",
    imageSourceType: "BASE64",
    ...(base64 ? { source: base64 } : {}),
    transform: { width: size.width, height: size.height, left: 0 },
    docTransform: { size, positionH: { relativeFrom: 1 }, positionV: { relativeFrom: 1 }, angle: 0 },
    layoutType: 0,
    drawingType: 0,
    unitId: "",
    subUnitId: "",
  };
  ctx.drawingsOrder.push(drawingId);
  // resources 是冗余载体（渲染只认 drawing.source）；同一张图被多次引用时按名字去重，
  // 同名但内容不同则加序号，避免重名项互相覆盖。
  if (base64) {
    let resName = name || `img${ctx.resources.length + 1}.png`;
    const dup = ctx.resources.find((r) => r.name === resName);
    if (!dup) {
      ctx.resources.push({ name: resName, data: base64 });
    } else if (dup.data !== base64) {
      const ext = (resName.match(/\.[^.]+$/) || [""])[0];
      const stem = ext ? resName.slice(0, -ext.length) : resName;
      let i = 2;
      while (ctx.resources.some((r) => r.name === `${stem}-${i}${ext}`)) i++;
      resName = `${stem}-${i}${ext}`;
      ctx.resources.push({ name: resName, data: base64 });
    }
  }
}

// w:vAlign → Univer VerticalAlignmentType
const VA_MAP = { top: 2, center: 3, bottom: 4, both: 1 };
// w:tcMar / w:tblCellMar → ITableCellMargin
function cellMarginOf(node) {
  if (!node) return null;
  const px = (name) => {
    const n = kid(node, name);
    if (!n) return undefined;
    const w = n.attrs["w:w"];
    return w ? { v: tw(w) } : undefined;
  };
  const m = { start: px("w:left"), end: px("w:right"), top: px("w:top"), bottom: px("w:bottom") };
  return m.start || m.end || m.top || m.bottom ? m : null;
}

function parseTable(tbl, ctx, env) {
  ctx.tableDepth = (ctx.tableDepth || 0) + 1;
  const tableId = newId(ctx, "tbl");
  const start = ctx.stream.length;
  ctx.stream += TOKEN.TABLE;

  const grid = kids(kid(tbl, "w:tblGrid"), "w:gridCol").map((g) => tw(g.attrs["w:w"] || 0));
  const rows = kids(tbl, "w:tr");
  const tableRows = [];
  // 先收集每行的真实单元格（跳过 vMerge 续行），再计算 rowSpan
  const parsed = rows.map((tr) => {
    const cells = kids(tr, "w:tc").map((tc) => {
      const tcPr = kid(tc, "w:tcPr");
      const span = Number(val(kid(tcPr, "w:gridSpan")) || 1);
      const vm = kid(tcPr, "w:vMerge");
      const vMerge = vm ? (val(vm) === "restart" ? "restart" : "continue") : null;
      const shd = kid(tcPr, "w:shd");
      const fill = shd?.attrs["w:fill"];
      const borders = {};
      for (const [side, n] of [["start", "w:left"], ["end", "w:right"], ["top", "w:top"], ["bottom", "w:bottom"]]) {
        const b = kid(kid(tcPr, "w:tcBorders"), n) || kid(kid(tbl, "w:tblPr"), "w:tblBorders")?.children.find((c) => c.name === n);
        if (b && b.attrs["w:val"] !== "nil" && b.attrs["w:val"] !== "none") {
          borders[side === "start" ? "borderLeft" : side === "end" ? "borderRight" : side === "top" ? "borderTop" : "borderBottom"] = {
            color: rgb(b.attrs["w:color"] || "000000"),
            width: { v: Math.max(1, Math.round(Number(b.attrs["w:sz"] || 4) / 8)) },
          };
        }
      }
      return { span, vMerge, fill, borders, tc, content: tc };
    });
    return { tr, cells };
  });

  for (let r = 0; r < parsed.length; r++) {
    ctx.stream += TOKEN.ROW;
    const cellsOut = [];
    for (let c = 0; c < parsed[r].cells.length; c++) {
      const cell = parsed[r].cells[c];
      if (cell.vMerge === "continue") {
        // 纵向合并续行：向上找主单元格累加 rowSpan（跳过被覆盖的占位条目）；
        // 流中和 tableCells 里仍要保留一个 rowSpan:0 的空占位单元格，
        // 引擎按行内序号配对 cellNode 与 tableCells，被覆盖格用 rowSpan:0 表示。
        for (let r2 = tableRows.length - 1; r2 >= 0; r2--) {
          const cand = tableRows[r2].tableCells[c];
          if (!cand) break;
          if (cand.rowSpan === 0) continue;
          cand.rowSpan = (cand.rowSpan || 1) + 1;
          break;
        }
        ctx.stream += TOKEN.CELL + TOKEN.PARA;
        ctx.paragraphs.push({ startIndex: ctx.stream.length - 1, paragraphId: newId(ctx, "p") });
        ctx.stream += TOKEN.SECT + TOKEN.CELL_END;
        cellsOut.push({ rowSpan: 0 });
        continue;
      }
      ctx.stream += TOKEN.CELL;
      const tcPr = kid(cell.tc, "w:tcPr");
      // 单元格块级内容：可能含内容控件，用统一派发
      const cellBlocks = cell.tc.children.filter((c) => c.name === "w:p" || c.name === "w:tbl" || c.name === "w:sdt" || c.name === "w:customXml");
      if (cellBlocks.length === 0) {
        ctx.stream += TOKEN.PARA;
        ctx.paragraphs.push({ startIndex: ctx.stream.length - 1, paragraphId: newId(ctx, "p") });
      } else {
        parseBlockNodes(cellBlocks, ctx, env);
      }
      // 单元格内容必须以 \n（单元格内 section 哨兵）收尾，
      // 否则引擎解析树时丢弃格内段落、单元格拿不到索引范围，整表渲染失败。
      ctx.stream += TOKEN.SECT;
      ctx.stream += TOKEN.CELL_END;
      const tcW = kid(tcPr, "w:tcW");
      const out = {
        columnSpan: cell.span > 1 ? cell.span : undefined,
        rowSpan: undefined,
        ...(cell.fill && cell.fill !== "auto" ? { backgroundColor: rgb(cell.fill) } : {}),
        ...cell.borders,
        ...(tcW?.attrs["w:w"] ? { size: { type: 1, width: { v: tw(tcW.attrs["w:w"]) } } } : {}),
        // 单元格垂直对齐 / 文字方向 / 单元格边距（Univer 均原生支持）
        ...(VA_MAP[val(kid(tcPr, "w:vAlign"))] ? { vAlign: VA_MAP[val(kid(tcPr, "w:vAlign"))] } : {}),
        ...(val(kid(tcPr, "w:textDirection")) ? { textDirection: val(kid(tcPr, "w:textDirection")) } : {}),
        ...(cellMarginOf(kid(tcPr, "w:tcMar")) ? { margin: cellMarginOf(kid(tcPr, "w:tcMar")) } : {}),
      };
      cellsOut.push(out);
    }
    ctx.stream += TOKEN.ROW_END;
    const trPr = kid(parsed[r].tr, "w:trPr");
    const trH = kid(trPr, "w:trHeight");
    const canSplit = kid(trPr, "w:cantSplit");
    const repeatHdr = kid(trPr, "w:tblHeader");
    const gridBefore = Number(val(kid(trPr, "w:gridBefore")) || 0);
    const gridAfter = Number(val(kid(trPr, "w:gridAfter")) || 0);
    tableRows.push({
      tableCells: cellsOut,
      // w:trHeight 的 hRule 语义：auto / atLeast / exact
      trHeight: trH
        ? { val: { v: tw(trH.attrs["w:val"] || 0) }, hRule: ROW_RULE[trH.attrs["w:hRule"] || "auto"] ?? 0 }
        : { val: { v: 0 }, hRule: 0 },
      ...(canSplit && val(canSplit) !== "0" ? { cantSplit: 1 } : {}),
      ...(repeatHdr && val(repeatHdr) !== "0" ? { repeatHeaderRow: 1 } : {}),
      ...(gridBefore ? { gridBefore } : {}),
      ...(gridAfter ? { gridAfter } : {}),
    });
  }
  ctx.stream += TOKEN.TABLE_END;
  const end = ctx.stream.length;

  const tblW = kid(kid(tbl, "w:tblPr"), "w:tblW");
  const gridSum = grid.reduce((a, b) => a + b, 0);
  const avail = env.tableAvailableWidth || gridSum;
  const tblWType = tblW?.attrs["w:type"] || "auto";
  const tblWV = Number(tblW?.attrs["w:w"] || 0);
  // w:tblW type=auto 时表格按容器自适应：grid 超过可用宽度要按比例收缩
  // （引擎 resolveTableLayoutColumns 会以 size.width 为准缩放 tableColumns）；
  // w:pct 的单位是 1/50 个百分点，基准为可用宽度。
  let totalWidth;
  if (tblWType === "dxa" && tblWV > 0) totalWidth = tw(tblWV);
  else if (tblWType === "pct" && tblWV > 0) totalWidth = Math.round((avail * tblWV) / 5000);
  else totalWidth = Math.min(gridSum || avail, avail);
  ctx.tables.push({ startIndex: start, endIndex: end, tableId });
  const tblPr = kid(tbl, "w:tblPr");
  const tblJc = val(kid(tblPr, "w:jc"));
  const tblInd = kid(tblPr, "w:tblInd");
  const tblCellMar = cellMarginOf(kid(tblPr, "w:tblCellMar"));
  ctx.tableSource[tableId] = {
    tableRows,
    // 列宽总和不得超过表格实际宽度：多栏排版时 grid 常按整版心书写，会溢出栏宽
    tableColumns: grid.length
      ? (totalWidth > 0 && gridSum > totalWidth
          ? grid.map((w) => Math.round((w * totalWidth) / gridSum))
          : grid
        ).map((w) => ({ size: { type: 1, width: { v: w } } }))
      : [],
    // w:jc 居左/居中/居右；w:tblInd 表格左缩进
    align: tblJc ? (H_ALIGN[tblJc] ?? 0) : 0,
    indent: { v: tblInd ? tw(tblInd.attrs["w:w"] || 0) : 0 },
    ...(tblCellMar ? { cellMargin: tblCellMar } : {}),
    textWrap: 0,
    position: { positionH: { relativeFrom: 1 }, positionV: { relativeFrom: 1 } },
    dist: { distT: 0, distB: 0, distL: 0, distR: 0 },
    size: { type: totalWidth ? 1 : 0, width: { v: totalWidth } },
    tableId,
  };
  ctx.tableDepth--;
}

// 分节中表格的可用宽度：单栏=版心宽，多栏=最窄栏宽（与 parseSection 栏宽逻辑一致）
function sectColumnMinWidth(sectPr) {
  const pgSz = kid(sectPr, "w:pgSz");
  const pgMar = kid(sectPr, "w:pgMar");
  const contentWidth = tw(pgSz?.attrs["w:w"] || 0) - tw(pgMar?.attrs["w:left"] || 0) - tw(pgMar?.attrs["w:right"] || 0);
  const cols = kid(sectPr, "w:cols");
  const num = Number(cols?.attrs["w:num"] || 1);
  if (num <= 1) return contentWidth;
  const space = tw(cols?.attrs["w:space"] || 0);
  const colNodes = kids(cols, "w:col");
  const equalWidth = cols?.attrs["w:equalWidth"] !== "0" && cols?.attrs["w:equalWidth"] !== "false";
  if (equalWidth || colNodes.length !== num) return Math.max(0, (contentWidth - (num - 1) * space) / num);
  return Math.min(...colNodes.map((c) => tw(c.attrs["w:w"] || 0)));
}

function parseSection(sectPr, ctx, env) {
  const style = {};
  // 分节类型：缺省 nextPage；continuous 表示同页续排
  const sectType = val(kid(sectPr, "w:type")) || "nextPage";
  style.sectionType = SECTION_TYPE[sectType] ?? 3;
  const titlePg = kid(sectPr, "w:titlePg");
  if (titlePg && val(titlePg) !== "0") style.useFirstPageHeaderFooter = 1;
  const pgNum = kid(sectPr, "w:pgNumType");
  if (pgNum?.attrs["w:start"]) style.pageNumberStart = Number(pgNum.attrs["w:start"]);
  const pgSz = kid(sectPr, "w:pgSz");
  if (pgSz) {
    style.pageSize = { width: tw(pgSz.attrs["w:w"]), height: tw(pgSz.attrs["w:h"]) };
    if (pgSz.attrs["w:orient"] === "landscape") {
      style.pageOrient = 1;
      // 部分生成器标 landscape 但不交换 w/h，按 orient 纠正
      if (style.pageSize.height > style.pageSize.width) {
        style.pageSize = { width: style.pageSize.height, height: style.pageSize.width };
      }
    }
  }
  const pgMar = kid(sectPr, "w:pgMar");
  if (pgMar) {
    style.marginTop = tw(pgMar.attrs["w:top"] || 0);
    style.marginBottom = tw(pgMar.attrs["w:bottom"] || 0);
    style.marginLeft = tw(pgMar.attrs["w:left"] || 0);
    style.marginRight = tw(pgMar.attrs["w:right"] || 0);
    style.marginHeader = tw(pgMar.attrs["w:header"] || 0);
    style.marginFooter = tw(pgMar.attrs["w:footer"] || 0);
  }
  const cols = kid(sectPr, "w:cols");
  if (cols) {
    // Univer 的 columnProperties 是每栏一项的 { width, paddingEnd }（96DPI px），
    // 不是 OOXML 的 { num, space }。w:equalWidth 缺省为 true。
    const num = Number(cols.attrs["w:num"] || 1);
    const space = tw(cols.attrs["w:space"] || 0);
    const colNodes = kids(cols, "w:col");
    const contentWidth = (style.pageSize?.width ?? 0) - (style.marginLeft ?? 0) - (style.marginRight ?? 0);
    if (num > 1) {
      const equalWidth = cols.attrs["w:equalWidth"] !== "0" && cols.attrs["w:equalWidth"] !== "false";
      if (equalWidth || colNodes.length !== num) {
        const w = Math.max(0, (contentWidth - (num - 1) * space) / num);
        style.columnProperties = Array.from({ length: num }, (_, i) => ({ width: w, paddingEnd: i === num - 1 ? 0 : space }));
      } else {
        style.columnProperties = colNodes.map((c, i) => ({
          width: tw(c.attrs["w:w"] || 0),
          paddingEnd: i === num - 1 ? 0 : tw(c.attrs["w:space"] ?? space),
        }));
      }
    }
  }
  // 页眉/页脚 part id 必须按 part 唯一：多节各自的 header1.xml/header2.xml 若都叫
  // header-default 会互相覆盖，导致前一节的页眉丢失、整篇套用最后一节的页眉。
  const partId = (kind, target) => {
    env.partIds = env.partIds || new Map();
    const key = `${kind}:${target}`;
    if (!env.partIds.has(key)) {
      env[`${kind}Seq`] = (env[`${kind}Seq`] || 0) + 1;
      env.partIds.set(key, `${kind}-${env[`${kind}Seq`]}`);
    }
    return env.partIds.get(key);
  };
  for (const ref of kids(sectPr, "w:headerReference")) {
    const rel = env.rels[ref.attrs["r:id"]];
    if (!rel) continue;
    const body = env.parsePartBody(rel.target);
    if (body) {
      const type = ref.attrs["w:type"] || "default";
      const id = partId("header", rel.target);
      env.headers[id] = { headerId: id, body };
      if (type === "default") style.defaultHeaderId = id;
      else if (type === "first") style.firstPageHeaderId = id;
      else if (type === "even") style.evenPageHeaderId = id;
    }
  }
  for (const ref of kids(sectPr, "w:footerReference")) {
    const rel = env.rels[ref.attrs["r:id"]];
    if (!rel) continue;
    const body = env.parsePartBody(rel.target);
    if (body) {
      const type = ref.attrs["w:type"] || "default";
      const id = partId("footer", rel.target);
      env.footers[id] = { footerId: id, body };
      if (type === "default") style.defaultFooterId = id;
      else if (type === "first") style.firstPageFooterId = id;
      else if (type === "even") style.evenPageFooterId = id;
    }
  }
  const sectionId = newId(ctx, "sect");
  ctx.sectionBreaks.push({ sectionId, startIndex: ctx.stream.length, ...style });
  ctx.stream += TOKEN.SECT;
  // 进入下一节：后续表格按下一节的版心宽度换算
  if (env.sectWidths) {
    env.sectCursor = (env.sectCursor ?? 0) + 1;
    env.tableAvailableWidth = env.sectWidths[env.sectCursor] ?? env.tableAvailableWidth;
  }
}

/* ---------------- 组装 ---------------- */
export async function docxToSnapshot(buffer, { id = "doc-1", title = "imported", revisionMode = "accept" } = {}) {
  const zip = await JSZip.loadAsync(buffer);
  const read = async (p) => (zip.file(p) ? zip.file(p).async("string") : null);
  const readBase64 = async (p) => {
    if (!zip.file(p)) return null;
    return zip.file(p).async("base64");
  };

  // rels
  const relsRoot = parseXml((await read("word/_rels/document.xml.rels")) || "<Relationships/>");
  const rels = {};
  for (const r of kids(relsRoot, "Relationship")) {
    const type = Object.entries(REL_TYPE).find(([, suffix]) => (r.attrs.Type || "").endsWith(suffix))?.[0];
    rels[r.attrs.Id] = { type, target: r.attrs.Target, mode: r.attrs.TargetMode };
  }

  // media
  const media = {};
  for (const name of Object.keys(zip.files)) {
    if (!name.startsWith("word/media/")) continue;
    media[name.split("/").pop()] = `data:image/png;base64,${await readBase64(name)}`;
  }

  const styleRoot = parseXml((await read("word/styles.xml")) || "<w:styles/>");
  const { styles: styleBook, get: styleGet } = loadStyles(styleRoot, rels);
  const styleDefs = styleBook.defs;

  // numbering：OOXML 编号定义 → Univer 顶层 lists。
  // 段落 bullet.listType 只是 lists 的键，字形/缩进/起始值都来自 lists[nestingLevel]；
  // 不输出 lists 时引擎 dealWithBullet 走 getDefaultBulletSke，一律画 "●"（decimal 也变圆点）。
  const numbering = {};
  const lists = {};
  const numRoot = await read("word/numbering.xml");
  if (numRoot) {
    const nRoot = parseXml(numRoot);
    const readLvl = (l) => {
      const numFmt = val(kid(l, "w:numFmt")) || "decimal";
      const pPr = kid(l, "w:pPr");
      const ind = kid(pPr, "w:ind");
      const paragraphProperties = {};
      if (ind) {
        const left = ind.attrs["w:left"] ?? ind.attrs["w:start"];
        if (left) paragraphProperties.indentStart = { v: tw(left) };
        if (ind.attrs["w:hanging"]) paragraphProperties.hanging = { v: tw(ind.attrs["w:hanging"]) };
        if (ind.attrs["w:firstLine"]) paragraphProperties.indentFirstLine = { v: tw(ind.attrs["w:firstLine"]) };
      }
      const isLgl = kid(l, "w:isLgl");
      return {
        numFmt,
        start: Number(val(kid(l, "w:start")) || 1),
        text: val(kid(l, "w:lvlText")) || "",
        isBullet: numFmt === "bullet" || numFmt === "none",
        ts: runProps(kid(l, "w:rPr")).ts,
        paragraphProperties,
        bulletAlignment: BULLET_ALIGN[val(kid(l, "w:lvlJc"))] ?? 1,
        isLegal: !!isLgl && val(isLgl) !== "0",
      };
    };
    const abs = {};
    for (const a of kids(nRoot, "w:abstractNum")) {
      const levels = {};
      for (const l of kids(a, "w:lvl")) levels[Number(l.attrs["w:ilvl"] || 0)] = readLvl(l);
      abs[a.attrs["w:abstractNumId"]] = levels;
    }
    for (const n of kids(nRoot, "w:num")) {
      const numId = n.attrs["w:numId"];
      const levels = { ...(abs[val(kid(n, "w:abstractNumId"))] || {}) };
      // w:lvlOverride 可整体覆盖某级定义，或只改起始值
      for (const ov of kids(n, "w:lvlOverride")) {
        const ilvl = Number(ov.attrs["w:ilvl"] || 0);
        const lvl = kid(ov, "w:lvl");
        if (lvl) levels[ilvl] = readLvl(lvl);
        const so = val(kid(ov, "w:startOverride"));
        if (so && levels[ilvl]) levels[ilvl] = { ...levels[ilvl], start: Number(so) };
      }
      numbering[numId] = levels;
      const maxLevel = Math.max(0, ...Object.keys(levels).map(Number));
      const nestingLevel = Array.from({ length: maxLevel + 1 }, (_, i) => {
        const lv = levels[i];
        if (!lv) return null;
        const glyphType = NUMFMT_GLYPH[lv.numFmt];
        return {
          bulletAlignment: lv.bulletAlignment,
          glyphFormat: lv.text || (lv.isBullet ? "●" : `%${i + 1}.`),
          // 引擎 decimal()/alpha() 是 startIndex + startNumber，首个条目 startIndex=1，
          // 所以 startNumber 要存 Word 起始值 - 1（Word w:start=1 → Univer startNumber=0）。
          startNumber: lv.start - 1,
          ...(glyphType != null ? { glyphType } : {}),
          ...(lv.isBullet ? { glyphSymbol: normalizeBulletSymbol(lv.text) } : {}),
          ...(Object.keys(lv.ts).length ? { textStyle: lv.ts } : {}),
          ...(Object.keys(lv.paragraphProperties).length ? { paragraphProperties: lv.paragraphProperties } : {}),
          ...(lv.isLegal ? { isLegal: true } : {}),
        };
      });
      lists[`list-${numId}`] = { listType: `list-${numId}`, nestingLevel };
    }
  }

  // comments
  const comments = {};
  const commentsRoot = await read("word/comments.xml");
  if (commentsRoot) {
    for (const c of kids(parseXml(commentsRoot), "w:comment")) {
      comments[c.attrs["w:id"]] = {
        author: c.attrs["w:author"],
        text: c.children.map((p) => p.children.map((r) => kids(r, "w:t").map((t) => t.text).join("")).join("")).join("\n"),
      };
    }
  }

  const ctx = buildContext();
  const env = {
    rels,
    media,
    styles: styleDefs,
    styleGet,
    numbering,
    comments,
    commentStart: {},
    revisionMode,
    headers: {},
    footers: {},
    notes: {},
    parsePartBody(target) {
      const path = `word/${target}`;
      const xml = zip.file(path) ? null : null; // 同步环境无法 await，见下方预加载
      return null;
    },
  };

  // 预加载页眉/页脚/脚注部件
  const partCache = {};
  for (const p of Object.keys(zip.files)) {
    if (/^word\/(header|footer|footnotes|endnotes)\d*\.xml$/.test(p)) partCache[p] = parseXml(await read(p));
  }
  let partSectionSeq = 0;
  const parseBodyFromRoot = (root) => {
    const c = buildContext();
    parseBlockNodes(root.children, c, env);
    // 页眉/页脚/脚注 body 的官方结构：以 \r\n 结尾（不带 DOCS_END），
    // 且必须有指向 \n 的 sectionBreaks 条目——否则渲染器
    // dealWithSection(getChildren()[0]) 会因没有 section 节点而崩溃，
    // 并导致整页画布渲染中断。
    if (!c.stream.endsWith("\r")) {
      c.stream += "\r";
      if (!c.paragraphs.length) c.paragraphs.push({ startIndex: 0 });
    }
    c.stream += "\n";
    const sectionBreaks = [{ sectionId: `part-sect-${++partSectionSeq}`, startIndex: c.stream.length - 1 }];
    return {
      dataStream: c.stream,
      ...(c.paragraphs.length ? { paragraphs: c.paragraphs } : {}),
      sectionBreaks,
      ...(c.textRuns.length ? { textRuns: c.textRuns } : {}),
      ...(c.tables.length ? { tables: c.tables } : {}),
      ...(c.tables.length ? { tableSource: c.tableSource } : {}),
      ...(c.customBlocks.length ? { customBlocks: c.customBlocks } : {}),
      ...(c.customRanges.length ? { customRanges: c.customRanges } : {}),
    };
  };
  env.parsePartBody = (target) => {
    const p = `word/${target}`;
    return partCache[p] ? parseBodyFromRoot(partCache[p]) : null;
  };

  // 主文档
  const docRoot = parseXml(await read("word/document.xml"));
  const bodyNode = kid(docRoot, "w:body");
  // 预扫描所有 sectPr（段落内嵌节在前，正文末尾节在后）。
  // OOXML 中一个 sectPr 描述的是它「之前」的那一节，所以第 N 节宽度 = 第 N 个 sectPr。
  // 表格 pct / auto 宽度要按所在节的版心（多栏时按栏宽）换算，不能全局用某一节。
  const sectNodes = [];
  for (const n of bodyNode.children) {
    if (n.name === "w:p") {
      const s = kid(kid(n, "w:pPr"), "w:sectPr");
      if (s) sectNodes.push(s);
    } else if (n.name === "w:sectPr") sectNodes.push(n);
  }
  env.sectWidths = sectNodes.map((s) => sectColumnMinWidth(s));
  env.sectCursor = 0;
  env.tableAvailableWidth = env.sectWidths[0] ?? null;
  let finalSect = null;
  for (const node of bodyNode.children) {
    if (node.name === "w:p") {
      parseParagraph(node, ctx, env);
      // 段落内嵌 sectPr = 该段落后结束本节（连续分节/横向分节等）；
      // 之前的实现只认正文末尾的 sectPr，多节文档的中间分节全部丢失。
      const innerSect = kid(kid(node, "w:pPr"), "w:sectPr");
      if (innerSect) parseSection(innerSect, ctx, env);
    } else if (node.name === "w:tbl") parseTable(node, ctx, env);
    else if (node.name === "w:sectPr") finalSect = node;
    else if (node.name === "m:oMathPara" || node.name === "m:oMath") {
      // OOXML 里 oMathPara 可以和 w:p 并列挂在 body 下（不是段落的子节点），
      // 只在段落内处理会漏掉这种「独立公式段落」，导致公式整段消失。
      addMath(node, ctx);
      ctx.stream += TOKEN.PARA;
      ctx.paragraphs.push({ startIndex: ctx.stream.length - 1, paragraphId: newId(ctx, "p") });
    } else if (node.name === "w:sdt" || node.name === "w:customXml") parseBlockNodes([node], ctx, env);
  }
  if (finalSect) parseSection(finalSect, ctx, env);
  if (ctx.stream.length === 0 || !ctx.stream.endsWith(TOKEN.DOCS_END)) ctx.stream += TOKEN.DOCS_END;

  // 脚注 / 尾注
  for (const [p, root] of Object.entries(partCache)) {
    const isEndnote = p.includes("endnotes");
    if (!p.includes("footnotes") && !isEndnote) continue;
    for (const fn of kids(root, isEndnote ? "w:endnote" : "w:footnote")) {
      const noteId = fn.attrs["w:id"];
      if (Number(noteId) <= 0) continue;
      // 脚注与尾注 id 空间独立，避免 noteId 相同互相覆盖
      env.notes[isEndnote ? `endnote-${noteId}` : noteId] = { noteId, type: isEndnote ? "endnote" : "footnote", body: parseBodyFromRoot(fn) };
    }
  }

  const firstSect = ctx.sectionBreaks[0] || {};
  const { sectionId: _sid, startIndex: _sidx, ...docStyle } = firstSect;
  const defaultRunStyle = { ...styleBook.defRun };
  // IDrawingParam 要求 unitId/subUnitId；文档类 unit 用文档 id
  for (const d of Object.values(ctx.drawings)) {
    d.unitId = id;
    d.subUnitId = id;
  }
  const snapshot = {
    id,
    title,
    body: {
      dataStream: ctx.stream,
      paragraphs: ctx.paragraphs,
      ...(ctx.textRuns.length ? { textRuns: ctx.textRuns } : {}),
      ...(ctx.sectionBreaks.length ? { sectionBreaks: ctx.sectionBreaks } : {}),
      ...(ctx.tables.length ? { tables: ctx.tables } : {}),
      ...(ctx.customBlocks.length ? { customBlocks: ctx.customBlocks } : {}),
      ...(ctx.customRanges.length ? { customRanges: ctx.customRanges } : {}),
    },
    documentStyle: {
      // Univer 缺省会把 documentFlavor 补成 MODERN(2)，
      // 而 prepareSectionBreakConfig 的 MODERN 分支会用 DEFAULT_MODERN_SECTION_BREAK
      // （defaultHeaderId: "" 等）覆盖分节里的页眉页脚引用，导致页眉页脚不渲染。
      // docx 是传统分页文档，固定声明为 TRADITIONAL(1)。
      documentFlavor: 1,
      ...docStyle,
      ...(Object.keys(defaultRunStyle).length ? { textStyle: defaultRunStyle } : {}),
      // 注意：documentStyle 只描述第一节。不能把后面分节的页眉页脚提升到
      // documentStyle，否则首页会被套用其他节的页眉（多节文档必踩）。
    },
    tableSource: ctx.tableSource,
    ...(Object.keys(lists).length ? { lists } : {}),
    ...(Object.keys(env.headers).length ? { headers: env.headers } : {}),
    ...(Object.keys(env.footers).length ? { footers: env.footers } : {}),
    ...(Object.keys(env.notes).length ? { notes: env.notes } : {}),
    ...(ctx.drawingsOrder.length ? { drawings: ctx.drawings, drawingsOrder: ctx.drawingsOrder } : {}),
    ...(ctx.resources.length ? { resources: ctx.resources } : {}),
    styles: Object.fromEntries(
      Object.entries(styleDefs).map(([k, s]) => [
        k,
        { name: s.name, ...(s.basedOn ? { basedOn: s.basedOn } : {}), type: s.type, ...(s.textStyle ? { textStyle: s.textStyle } : {}), ...(s.paragraphStyle ? { paragraphStyle: s.paragraphStyle } : {}) },
      ])
    ),
    _stats: ctx.stats,
  };
  return snapshot;
}

/* ---------------- 校验 + 覆盖率 ---------------- */
if (process.argv[1] && process.argv[1].endsWith("direct-ooxml.mjs")) {
  const file = process.argv[2] || "C:/Users/23240/AppData/Local/Temp/pandoc-diff/rich.docx";
  const buf = readFileSync(file);
  const snap = await docxToSnapshot(buf, { id: "rich", title: "rich" });

  const out = "C:/Users/23240/AppData/Local/Temp/pandoc-diff/out";
  writeFileSync(`${out}/rich.snapshot.json`, JSON.stringify(snap, null, 2));

  const b = snap.body;
  const issues = [];
  if (!b.dataStream.endsWith("\0")) issues.push("dataStream 未以 \\0 结束");
  for (const p of b.paragraphs) {
    if (b.dataStream[p.startIndex] !== "\r") issues.push(`段落 ${p.paragraphId} 的 startIndex 不是 \\r`);
  }
  for (const r of b.textRuns) {
    if (r.st > r.ed) issues.push(`textRun 区间错误 ${r.st}-${r.ed}`);
    if (r.ed > b.dataStream.length) issues.push(`textRun 越界 ${r.ed}`);
  }
  for (const s of b.sectionBreaks || []) {
    if (b.dataStream[s.startIndex] !== "\n") issues.push(`分节 startIndex 不是 \\n`);
  }
  for (const t of b.tables || []) {
    if (b.dataStream[t.startIndex] !== TOKEN.TABLE) issues.push(`表格起点不是 TABLE_START`);
    if (b.dataStream[t.endIndex - 1] !== TOKEN.TABLE_END) issues.push(`表格终点不是 TABLE_END`);
  }

  const esc = (s) => s.replace(/\r/g, "⏎").replace(/\n/g, "⇩").replace(/\x1A/g, "[T]").replace(/\x1B/g, "[R]").replace(/\x1C/g, "[C]").replace(/\x1D/g, "[/C]").replace(/\x0E/g, "[/R]").replace(/\x0F/g, "[/T]").replace(/\f/g, "⇤PB").replace(/\u0008/g, "[OBJ]").replace(/\t/g, "→").replace(/\0/g, "∎");

  const ranges = b.customRanges || [];
  const runsWith = (fn) => (b.textRuns || []).filter((r) => fn(r.ts || {}, r)).length;
  const parasWith = (fn) => b.paragraphs.filter((p) => fn(p.paragraphStyle || {})).length;

  const sects = b.sectionBreaks || [];
  const headerRefs = sects.filter((s) => s.defaultHeaderId || s.firstPageHeaderId || s.evenPageHeaderId).length;
  const footerRefs = sects.filter((s) => s.defaultFooterId || s.firstPageFooterId || s.evenPageFooterId).length;
  const colSects = sects.filter((s) => (s.columnProperties || []).length > 1);
  const coverage = [
    ["页眉（内容+引用）", snap.headers ? Object.keys(snap.headers).length : 0, `引用节数=${headerRefs}`],
    ["页脚（含页码域结果）", snap.footers ? Object.keys(snap.footers).length : 0, `引用节数=${footerRefs}`],
    ["页面尺寸 / 页边距 / 页眉页脚距", sects.length, `${JSON.stringify(snap.documentStyle.pageSize)} 节数=${sects.length} 末节=${JSON.stringify(sects[sects.length - 1]?.pageSize)}`],
    ["分栏", colSects.length, colSects.map((s) => `${s.sectionId}:${s.columnProperties.length}栏`).join(",") || "无"],
    ["字体（ascii/eastAsia）", runsWith((ts) => ts.ff || ts.eastAsiaFontFamily), "textRuns[].ts.ff"],
    ["字号", runsWith((ts) => ts.fs), "textRuns[].ts.fs"],
    ["字体颜色", runsWith((ts) => ts.cl), "textRuns[].ts.cl"],
    ["高亮", runsWith((ts) => ts.bg), "textRuns[].ts.bg"],
    ["下划线（含 double）", runsWith((ts) => ts.ul), "textRuns[].ts.ul"],
    ["字符样式 sId", runsWith((ts, r) => r.sId), "textRuns[].sId"],
    ["段落对齐", parasWith((ps) => ps.horizontalAlign), "paragraphs[].paragraphStyle.horizontalAlign"],
    ["首行缩进", parasWith((ps) => ps.indentFirstLine), "indentFirstLine"],
    ["行距/段前段后", parasWith((ps) => ps.lineSpacing || ps.spaceAbove || ps.spaceBelow), "lineSpacing/spaceAbove/spaceBelow"],
    ["制表位", parasWith((ps) => ps.tabStops), "tabStops"],
    ["自定义段落样式", b.paragraphs.filter((p) => p.styleId).length, "paragraphs[].styleId + styles"],
    ["编号列表", b.paragraphs.filter((p) => p.bullet).length, "paragraphs[].bullet"],
    ["表格与合并", (b.tables || []).length, `cells columnSpan=${Object.values(snap.tableSource || {}).flatMap((t) => t.tableRows).flatMap((r) => r.tableCells).filter((c) => c.columnSpan).length}`],
    ["底纹", Object.values(snap.tableSource || {}).flatMap((t) => t.tableRows).flatMap((r) => r.tableCells).filter((c) => c.backgroundColor).length, "tableCells[].backgroundColor"],
    ["图片", (snap.resources || []).length, "customBlocks + drawings + resources"],
    ["超链接", ranges.filter((r) => r.rangeType === 0).length, "customRanges(HYPERLINK)"],
    ["批注（锚点+内容）", ranges.filter((r) => r.rangeType === 4).length, "customRanges(COMMENT).properties"],
    ["域代码", ranges.filter((r) => r.rangeType === 1).length, "customRanges(FIELD)"],
    ["脚注", Object.keys(snap.notes || {}).length, "notes[].body"],
    ["分页符", b.dataStream.split("\f").length - 1, "dataStream \\f"],
    ["文本框", (b.customBlocks||[]).filter((c) => c.docxRawXml).length, "customBlocks + docxRawXml"],
    ["OLE(预览图)", snap._stats.oleObject, "w:object → v:imagedata"],
    ["DrawingML 文本框(降级)", snap._stats.wpsTextbox, "wps:wsp 文字进正文流"],
    ["不支持元素", snap._stats.unsupported, "图表/SmartArt/无内容形状"],
    ["修订删除", snap._stats.del, "（保留原始 XML 可存 docxRawBlocks）"],
    ["修订插入", 1, "已按 accept 合并进正文"],
  ];

  console.log("校验问题:", issues.length ? issues : "无");
  console.log("\n覆盖率（直接解析 OOXML）:");
  for (const [k, v, where] of coverage) console.log(`  ${String(v).padStart(3)}  ${k.padEnd(24)} ${where || ""}`);
  console.log("\ndataStream:\n " + esc(b.dataStream));
  console.log("\n前 3 个段落:", JSON.stringify(b.paragraphs.slice(0, 3), null, 1));
  console.log("\n前 6 个 textRun:", JSON.stringify((b.textRuns || []).slice(0, 6), null, 1));
  console.log("\ndocumentStyle:", JSON.stringify(snap.documentStyle, null, 1));
  console.log("\n表结构(第1行):", JSON.stringify(snap.tableSource[tb0(snap)]?.tableRows?.[0], null, 1));
  console.log("\n快照总大小:", JSON.stringify(snap).length, "字符");
  function tb0(s) { return (s.body.tables || [])[0]?.tableId; }
}


