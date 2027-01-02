// OCR 表格结构化（lib/converter/ocrLayout.ts）纯函数测试。
// 运行：npx tsx scripts/test-ocr-tables.mjs
// 用合成词框覆盖：表格重建、空单元格、题注剥离、以及与「两栏版面 / 普通段落」
// 的误判守卫；不依赖 tesseract 引擎与真实图片。
import assert from "node:assert/strict";

let passed = 0;
let failed = 0;
function test(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => {
      passed++;
      console.log(`  ✓ ${name}`);
    })
    .catch((err) => {
      failed++;
      console.error(`  ✗ ${name}`);
      console.error(`    ${err?.message ?? err}`);
    });
}

const { linesToMarkdown } = await import("../lib/converter/ocrLayout.ts");

/** 造词：按 10px 字宽估算宽度，行高按字宽比例（≈ 2.4×）模拟真实字号 */
const W = (text, x0, y, { conf = 90, charW = 10 } = {}) => ({
  text,
  x0,
  y0: y,
  x1: x0 + Math.max(1, text.length * charW),
  y1: y + Math.max(12, Math.round(charW * 2.4)),
  confidence: conf,
});
const L = (...words) => ({ words });

/** 按 7px 词距铺一行占满 x0..x1 的文本（模拟普通段落，无列间隙） */
function fillLine(words, x0, y, charW = 10) {
  let x = x0;
  const out = [];
  for (const t of words) {
    out.push(W(t, x, y, { charW }));
    x += t.length * charW + 7;
  }
  return L(...out);
}

console.log("[1] 表格重建");

await test("两列表格（表头 + 两行数据）", () => {
  const md = linesToMarkdown([
    L(W("Name", 50, 100), W("Score", 300, 100)),
    L(W("Alice", 50, 140), W("90", 300, 140)),
    L(W("Bob", 50, 180), W("85", 300, 180)),
  ]);
  assert.equal(
    md,
    [
      "| Name | Score |",
      "| --- | --- |",
      "| Alice | 90 |",
      "| Bob | 85 |",
    ].join("\n")
  );
});

await test("三列表格：中间空单元格保留占位", () => {
  const md = linesToMarkdown([
    L(W("ID", 50, 100), W("Name", 200, 100), W("Price", 380, 100)),
    L(W("1", 50, 140), W("Widget", 200, 140), W("9.99", 380, 140)),
    L(W("2", 50, 180), W("Gadget", 200, 180), W("12.50", 380, 180)),
    L(W("3", 50, 220), W("5.00", 380, 220)),
  ]);
  assert.equal(
    md,
    [
      "| ID | Name | Price |",
      "| --- | --- | --- |",
      "| 1 | Widget | 9.99 |",
      "| 2 | Gadget | 12.50 |",
      "| 3 |  | 5.00 |",
    ].join("\n")
  );
});

await test("表格题注行被剥离为独立文本行", () => {
  const md = linesToMarkdown([
    L(W("Table", 50, 100), W("1.", 105, 100), W("Results", 135, 100)),
    L(W("Name", 50, 140), W("Score", 300, 140)),
    L(W("Alice", 50, 180), W("90", 300, 180)),
    L(W("Bob", 50, 220), W("85", 300, 220)),
    L(W("Carol", 50, 260), W("88", 300, 260)),
  ]);
  assert.equal(
    md,
    [
      "Table 1. Results",
      "",
      "| Name | Score |",
      "| --- | --- |",
      "| Alice | 90 |",
      "| Bob | 85 |",
      "| Carol | 88 |",
    ].join("\n")
  );
});

await test("单元格内的竖线被转义", () => {
  const md = linesToMarkdown([
    L(W("Expr", 50, 100), W("Note", 300, 100)),
    L(W("a|b", 50, 140), W("ok", 300, 140)),
    L(W("c", 50, 180), W("d", 300, 180)),
  ]);
  assert.ok(md.includes("| a\\|b | ok |"), md);
});

console.log("[2] 误判守卫");

await test("两栏版面（左右栏同行）不判为表格", () => {
  // 左栏与右栏各占一行，同一 y；没有任何一行同时命中两栏
  const md = linesToMarkdown([
    fillLine(["Left", "column", "line", "one"], 50, 100),
    fillLine(["Right", "column", "line", "one"], 420, 100),
    fillLine(["Left", "column", "line", "two"], 50, 140),
    fillLine(["Right", "column", "line", "two"], 420, 140),
  ]);
  assert.ok(!md.includes("|"), `不应出现表格：${md}`);
  assert.ok(md.split("\n").length === 4, md);
});

await test("普通段落（满行排版）不判为表格", () => {
  const md = linesToMarkdown([
    fillLine(["The", "quick", "brown", "fox", "jumps", "over", "the", "lazy", "dog"], 50, 100),
    fillLine(["Pack", "my", "box", "with", "five", "dozen", "liquor", "jugs", "today"], 50, 140),
    fillLine(["How", "vexingly", "quick", "daft", "zebras", "jump", "was", "the", "test"], 50, 180),
  ]);
  assert.ok(!md.includes("|"), `不应出现表格：${md}`);
  assert.ok(md.split("\n").length === 3, md);
});

await test("单行「标题 + 页码」不判为表格（行块不足两行）", () => {
  const md = linesToMarkdown([L(W("Introduction", 50, 100), W("1", 600, 100))]);
  assert.equal(md, "Introduction 1");
});

await test("低置信度噪声词被丢弃", () => {
  const md = linesToMarkdown([
    fillLine(["Clean", "text", "line", "here"], 50, 100),
    L(W("garbage", 50, 140, { conf: 5 }), W("next", 200, 140), W("line", 280, 140)),
  ]);
  assert.ok(!md.includes("garbage"), md);
  assert.ok(md.includes("next line"), md);
});

console.log("[3] 边界");

await test("空输入返回空串", () => {
  assert.equal(linesToMarkdown([]), "");
  assert.equal(linesToMarkdown([{ words: [] }]), "");
});

await test("行距过大的两段文字各自成块、不拼表", () => {
  const md = linesToMarkdown([
    L(W("Title", 50, 100)),
    L(W("Body", 50, 300)),
  ]);
  assert.equal(md, "Title\n\nBody");
});

console.log("[4] 列表与标题");

await test("项目符号列表还原为 Markdown 列表", () => {
  const md = linesToMarkdown([
    L(W("核心能力:", 50, 100)),
    L(W("•", 50, 140), W("读写项目文件", 70, 140)),
    L(W("•", 50, 180), W("理解代码仓库", 70, 180)),
    L(W("•", 50, 220), W("持久记忆规范", 70, 220)),
  ]);
  assert.equal(
    md,
    [
      "核心能力:",
      "",
      "- 读写项目文件",
      "- 理解代码仓库",
      "- 持久记忆规范",
    ].join("\n")
  );
});

await test("有序列表（数字 + 顿号）还原", () => {
  const md = linesToMarkdown([
    L(W("1、", 50, 100), W("第一步", 70, 100)),
    L(W("2、", 50, 140), W("第二步", 70, 140)),
    L(W("3、", 50, 180), W("第三步", 70, 180)),
  ]);
  assert.ok(md.includes("- 第一步"), md);
  assert.ok(md.includes("- 第二步"), md);
  assert.ok(md.includes("- 第三步"), md);
});

await test("大字号行识别为标题", () => {
  const md = linesToMarkdown([
    L(W("一、标题", 50, 100, { charW: 20 })),
    L(W("正文第一段", 50, 160)),
    L(W("正文第二段", 50, 200)),
  ]);
  assert.ok(md.startsWith("# 一、标题"), md);
  assert.ok(md.includes("正文第一段"), md);
});

console.log("[5] 混合排版");

await test("正文行 + 表格 + 正文行混排", () => {
  const md = linesToMarkdown([
    L(W("对比表如下:", 50, 100)),
    L(W("A", 50, 140), W("B", 300, 140)),
    L(W("1", 50, 180), W("2", 300, 180)),
    L(W("以上就是对比", 50, 220)),
  ]);
  assert.ok(md.includes("对比表如下:"), md);
  assert.ok(md.includes("| A | B |"), md);
  assert.ok(md.includes("| 1 | 2 |"), md);
  assert.ok(md.includes("以上就是对比"), md);
  // 表格前后应有空行分隔
  assert.ok(md.includes("对比表如下:\n\n| A | B |"), md);
  assert.ok(md.includes("| 1 | 2 |\n\n以上就是对比"), md);
});

await test("标题 + 段落 + 表格 + 列表完整排版", () => {
  const md = linesToMarkdown([
    L(W("一、Claude", 50, 100, { charW: 18 }), W("Code", 180, 100, { charW: 18 })),
    L(W("Claude", 50, 150), W("Code", 110, 150), W("是编程助手", 160, 150)),
    L(W("普通对话", 50, 200), W("Claude Code", 300, 200)),
    L(W("贴代码", 50, 240), W("读仓库", 300, 240)),
    L(W("•", 50, 290), W("读写文件", 70, 290)),
    L(W("•", 50, 330), W("执行命令", 70, 330)),
  ]);
  assert.ok(md.startsWith("# 一、Claude Code"), md);
  assert.ok(md.includes("Claude Code 是编程助手"), md);
  assert.ok(md.includes("| 普通对话 | Claude Code |"), md);
  assert.ok(md.includes("- 读写文件"), md);
  assert.ok(md.includes("- 执行命令"), md);
});

console.log("[6] 多栏阅读顺序");

await test("双栏版面按左→右、上→下顺序输出", () => {
  const md = linesToMarkdown([
    L(W("左栏第一行", 50, 100)),
    L(W("右栏第一行", 300, 100)),
    L(W("左栏第二行", 50, 140)),
    L(W("右栏第二行", 300, 140)),
    L(W("左栏第三行", 50, 180)),
    L(W("右栏第三行", 300, 180)),
  ]);
  // 左栏三行应连续出现在右栏之前
  const leftIdx1 = md.indexOf("左栏第一行");
  const leftIdx3 = md.indexOf("左栏第三行");
  const rightIdx1 = md.indexOf("右栏第一行");
  assert.ok(leftIdx1 >= 0 && leftIdx3 >= 0 && rightIdx1 >= 0, md);
  assert.ok(leftIdx1 < leftIdx3, "左栏内部应自上而下");
  assert.ok(leftIdx3 < rightIdx1, "左栏应整体在右栏之前");
});

console.log("[7] 代码块还原");

await test("连续代码行还原为围栏代码块", () => {
  const md = linesToMarkdown([
    L(W("function", 50, 100), W("foo()", 140, 100), W("{", 200, 100)),
    L(W("const", 70, 140), W("x", 130, 140), W("=", 150, 140), W("42;", 170, 140)),
    L(W("return", 70, 180), W("x;", 140, 180)),
    L(W("}", 50, 220)),
  ]);
  assert.ok(md.includes("```"), md);
  assert.ok(md.includes("function foo() {"), md);
  assert.ok(md.includes("const x = 42;"), md);
  assert.ok(md.includes("return x;"), md);
  // 代码块前后有围栏
  assert.ok(/```[\s\S]*function foo\(\) \{[\s\S]*```/.test(md), md);
});

await test("单行代码不包裹（避免误判）", () => {
  const md = linesToMarkdown([
    L(W("使用", 50, 100), W("const", 80, 100), W("x", 140, 100), W("=1;", 160, 100)),
    L(W("下一行普通文本", 50, 140)),
  ]);
  // 只有一行代码（且不连续），不应包裹为代码块
  assert.ok(!md.includes("```"), md);
});

await test("普通自然语言不被误判为代码", () => {
  const md = linesToMarkdown([
    L(W("这是一段", 50, 100), W("普通的", 120, 100), W("自然语言", 180, 100)),
    L(W("没有任何", 50, 140), W("代码特征", 120, 140)),
  ]);
  assert.ok(!md.includes("```"), md);
});

console.log("[8] 代码截图");
const { codeLines, codeReviewPoints, fenceCode, normalizeCodePixels } = await import("../lib/converter/ocrCode.ts");
await test("可疑符号定位不改变原文，跳过注释与字符串，偏移量匹配文本框", () => {
  const md = fenceCode('# © 2026\nlabel = "🌱 ©"\ncount = ©\nconst ¢ = 1; // ©', 'javascript');
  assert.deepEqual(codeReviewPoints(md.replaceAll("\n", "\r\n")), [
    {line:4, start:md.indexOf("= ©") + 2, char:"©"},
    {line:5, start:md.indexOf("¢"), char:"¢"},
  ]);
  assert.equal(codeReviewPoints(fenceCode("const c = 1;")).length,0);
  assert.equal(codeReviewPoints("x = “y”\n".repeat(20)).length,6);
});
await test("低置信度标点与嵌套缩进不被吞掉", () => {
  const text = codeLines([
    L(W("def", 30, 10), W("add(x)", 70, 10), W(":", 130, 10, {conf: 5})),
    L(W("if", 70, 40), W("x:", 100, 40)),
    L(W("return", 110, 70), W("x", 180, 70)),
    L(W("return", 70, 130), W("0", 140, 130)),
  ]);
  assert.equal(text, "def add(x):\n    if x:\n        return x\n\n    return 0");
  assert.ok(fenceCode(text).startsWith("\x60\x60\x60python\n"));
});
await test("标记语言可以指定，自动识别不改原文", () => {
  for (const [src, lang] of [["const a = 1;", "javascript"], ["const a: number = 1;", "typescript"],
      ["SELECT id FROM t", "sql"], ['{"a": 10}', "json"], ["a = 0OIl", ""]]) {
    assert.equal(fenceCode(src), "\x60\x60\x60" + lang + "\n" + src + "\n\x60\x60\x60");
    assert.ok(fenceCode(src, "plaintext").startsWith("\x60\x60\x60plaintext\n"));
  }
});
await test("Markdown 围栏可嵌套，空白页不造内容", () => {
  const md = "\x60\x60\x60js\nlet x\n\x60\x60\x60";
  assert.equal(fenceCode(md, "markdown"), "\x60\x60\x60\x60markdown\n" + md + "\n\x60\x60\x60\x60");
  assert.equal(fenceCode("  \n"), "");
  assert.equal(codeLines([L()]), "");
});
await test("浅色和暗色背景都变成白底，彩色语法标记仍有对比度", () => {
  for (const [bg, ink] of [[[20,25,30,255], [98,185,161,255]], [[255,255,255,255], [69,152,187,255]]]) {
    const data = new Uint8ClampedArray([...bg,...bg,...bg,...ink]);
    normalizeCodePixels(data);
    assert.equal(data[0],255);
    assert.ok(data[12] < 80);
    assert.equal(data[12],data[14]);
    assert.equal(data[15],255);
  }
});
console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
