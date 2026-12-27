// 技术可行性验证：pandoc-wasm 在浏览器/Node 沙箱内是否支持
// 1) citeproc（CSL 引用处理）  2) Lua filter
// 通过标准：不报错 + 输出内容实际发生变化（引用被解析 / 文本被 filter 改写）
import { convert, query } from "pandoc-wasm";

let passed = 0;
let failed = 0;
function check(name, cond, detail) {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.error(`  ✗ ${name}${detail ? ` — ${JSON.stringify(detail).slice(0, 300)}` : ""}`);
  }
}

async function main() {
  console.log(`pandoc version: ${await query({ query: "version" })}\n`);

  // ===== [1] CSL 引用处理：markdown + bib（纯字符串，模拟用户上传 .bib）=====
  console.log("[1] citeproc: markdown 引用解析（默认 Chicago author-date 样式）");
  const bib = `@article{smith2020,
  author = {Smith, John},
  title = {Important Research on Conversions},
  journal = {Journal of Testing},
  year = {2020}
}`;
  const mdWithCitation = `As shown by [@smith2020], conversion works.\n\n# References`;
  try {
    const r1 = await convert(
      {
        from: "markdown",
        to: "html",
        standalone: true,
        citeproc: true,
        bibliography: "refs.bib",
      },
      mdWithCitation,
      { "refs.bib": bib }
    );
    const out1 = r1.stdout;
    check("转换成功（无 stderr 致命错误）", !/error/i.test(r1.stderr), r1.stderr);
    check("引用被解析为作者名", out1.includes("Smith"), out1.slice(0, 500));
    check("引用包含年份", out1.includes("2020"));
    check("文末生成参考文献列表", out1.toLowerCase().includes("references") && out1.includes("Important Research"));
  } catch (e) {
    check("citeproc 转换不抛异常", false, String(e));
  }

  // ===== [2] CSL 样式文件：传入 .csl 内容（模拟用户上传 APA 样式）=====
  console.log("\n[2] csl 参数接受自定义样式文件");
  // 最小合法 CSL：只验证 csl: 选项能吃文件内容而不报错（是否生效以样式名输出为准）
  const minimalCsl = `<?xml version="1.0" encoding="utf-8"?>
<style xmlns="http://purl.org/net/xbiblio/csl" version="1.0" class="in-text" default-locale="en-US">
  <info><title>Test Style</title><id>http://example.com/test</id>
  <link rel="self" href="http://example.com/test"/>
  <author><name>Test</name></author>
  <updated>2020-01-01T00:00:00+00:00</updated>
  <category citation-format="author-date"/>
</info>
<citation>
  <layout delimiter="; ">
    <names variable="author">
      <name form="long"/>
    </names>
    <date variable="issued" form="text" prefix=" (" suffix=")"/>
  </layout>
</citation>
<bibliography>
  <layout>
    <names variable="author"><name form="long"/></names>
    <date variable="issued" form="text" prefix=" (" suffix=")"/>. 
    <text variable="title"/>
  </layout>
</bibliography>
</style>`;
  try {
    const r2 = await convert(
      {
        from: "markdown",
        to: "html",
        standalone: true,
        citeproc: true,
        bibliography: "refs.bib",
        csl: "style.csl",
      },
      mdWithCitation,
      { "refs.bib": bib, "style.csl": minimalCsl }
    );
    check("自定义 .csl 加载成功", !/error|not found|invalid/i.test(r2.stderr), r2.stderr);
    check("引用输出含作者", r2.stdout.includes("Smith"), r2.stdout.slice(0, 400));
  } catch (e) {
    check("自定义 .csl 不抛异常", false, String(e));
  }

  // ===== [3] Lua filter：官方 filters 选项 + 文本改写验证 =====
  console.log("\n[3] Lua filter: filters 选项 + 实际改写输出");
  const luaFilter = `function Str(el)
  el.text = el.text:gsub("FOO", "BAR")
  return el
end`;
  try {
    const r3 = await convert(
      { from: "markdown", to: "markdown", filters: ["filter.lua"] },
      "hello FOO world",
      { "filter.lua": luaFilter }
    );
    check("转换成功", !/error/i.test(r3.stderr), r3.stderr);
    check("FOO 被替换为 BAR", r3.stdout.includes("BAR"), r3.stdout);
    check("原词 FOO 不再出现", !r3.stdout.includes("FOO"));
  } catch (e) {
    check("Lua filter 不抛异常", false, String(e));
  }

  // ===== [4] Lua filter：更实际的场景——给 Header 加自定义属性（出版流程常见需求）=====
  console.log("\n[4] Lua filter: Header 元数据改写（模拟出版工作流）");
  const headerFilter = `function Header(el)
  el.attributes.role = "section-" .. el.level
  return el
end`;
  try {
    const r4 = await convert(
      { from: "markdown", to: "html", filters: ["hdr.lua"] },
      "# My Heading",
      { "hdr.lua": headerFilter }
    );
    check("Header 属性被 filter 注入", /role=["']?section-1/i.test(r4.stdout), r4.stdout);
  } catch (e) {
    check("Header filter 不抛异常", false, String(e));
  }

  console.log(`\n===== 结果: ${passed} 通过, ${failed} 失败 =====`);
  if (failed > 0) process.exit(1);
}

main();
