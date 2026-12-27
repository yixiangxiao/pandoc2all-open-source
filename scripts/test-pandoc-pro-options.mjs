// Pro 功能（citeproc / Lua filter / template）单测：
// 1) applyProOptions 纯函数：options 注入 + 虚拟文件挂载
// 2) e2e：经 buildPandocOptions + applyProOptions 走真实 pandoc-wasm 转换
// 运行：npx tsx scripts/test-pandoc-pro-options.mjs
import assert from "node:assert/strict";
import JSZip from "jszip";
import { convert } from "pandoc-wasm";
import {
  applyCitationsOptions,
  applyProOptions,
  bibliographyFileName,
  buildPandocOptions,
  buildReversePandocOptions,
  inspectBibliography,
  inspectCsl,
  PRO_FILE_NAMES,
} from "../lib/converter/pandocConvert.ts";
import { DEFAULT_OPTIONS } from "../lib/types.ts";

let passed = 0;
let failed = 0;
function check(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failed++;
    console.error(`  ✗ ${name} — ${e.message}`);
  }
}

const BIB = `@article{smith2020,
  author = {Smith, John},
  title = {Important Research on Conversions},
  journal = {Journal of Testing},
  year = {2020}
}`;
const CSL_JSON = JSON.stringify([
  {
    id: "smith2020",
    type: "article-journal",
    author: [{ family: "Smith", given: "John" }],
    title: "Important Research on Conversions",
    "container-title": "Journal of Testing",
    issued: { "date-parts": [[2020]] },
  },
]);
const RIS = `TY  - JOUR
ID  - smith2020
AU  - Smith, John
TI  - Important Research on Conversions
JO  - Journal of Testing
PY  - 2020
ER  - 
`;
const VALID_CSL = `<?xml version="1.0" encoding="utf-8"?>
<style xmlns="http://purl.org/net/xbiblio/csl" version="1.0" class="in-text" default-locale="en-US">
  <info><title>Test Style</title><id>http://example.com/test</id>
  <author><name>Test</name></author>
  <updated>2020-01-01T00:00:00+00:00</updated>
  <category citation-format="author-date"/>
</info>
<citation>
  <layout delimiter="; ">
    <names variable="author"><name form="long"/></names>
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
const MD_CITE = "As shown by [@smith2020], conversion works.\n\n# References";
const LUA = `function Str(el)
  el.text = el.text:gsub("FOO", "BAR")
  return el
end`;
const TPL = `<!DOCTYPE html>
<html><head><title>$title$</title></head><body>
$body$
</body></html>`;

function baseOptions(patch = {}) {
  return { ...DEFAULT_OPTIONS, ...patch };
}
console.log("== [A] applyProOptions 纯函数 ==");
check("无 Pro 选项时不注入任何键、不挂载文件", () => {
  const opts = buildPandocOptions(baseOptions(), "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, baseOptions(), files);
  assert.equal(opts.citeproc, undefined);
  assert.equal(opts.filters, undefined);
  assert.equal(opts.template, undefined);
  assert.equal(opts.standalone, undefined);
  assert.equal(Object.keys(files).length, 0);
});

check("bibliography → citeproc + refs.bib 挂载", () => {
  const options = baseOptions({ citations: { bibliography: BIB } });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, options, files);
  assert.equal(opts.citeproc, true);
  assert.equal(opts.bibliography, "refs.bib");
  assert.equal(opts.csl, undefined);
  assert.ok(files[PRO_FILE_NAMES.bibliography]);
});

check("csl → style.csl 挂载且内容一致", async () => {
  const options = baseOptions({
    citations: { bibliography: BIB, csl: VALID_CSL },
  });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, options, files);
  assert.equal(opts.csl, "style.csl");
  assert.equal(await files[PRO_FILE_NAMES.csl].text(), VALID_CSL);
});

check("CSL-JSON 内容 → 挂载为 refs.json（pandoc 按扩展名选 reader）", () => {
  const options = baseOptions({ citations: { bibliography: CSL_JSON } });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, options, files);
  assert.equal(opts.citeproc, true);
  assert.equal(opts.bibliography, "refs.json");
  assert.ok(files["refs.json"]);
  assert.equal(files["refs.bib"], undefined);
  assert.equal(bibliographyFileName(CSL_JSON), "refs.json");
});

check("RIS 内容 → 挂载为 refs.ris", () => {
  const options = baseOptions({ citations: { bibliography: RIS } });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, options, files);
  assert.equal(opts.bibliography, "refs.ris");
  assert.ok(files["refs.ris"]);
  assert.equal(bibliographyFileName(RIS), "refs.ris");
  assert.equal(bibliographyFileName(BIB), "refs.bib");
});

check("inspectBibliography：格式嗅探 + 条目数 + 无效内容", () => {
  assert.deepEqual(inspectBibliography(BIB), { format: "bib", count: 1, valid: true });
  assert.deepEqual(inspectBibliography(CSL_JSON), { format: "json", count: 1, valid: true });
  assert.deepEqual(inspectBibliography(RIS), { format: "ris", count: 1, valid: true });
  assert.equal(inspectBibliography("{not json").valid, false);
  assert.equal(inspectBibliography("@comment{note}").valid, false);
});

check("inspectCsl：version 校验 + 标题提取", () => {
  assert.deepEqual(inspectCsl(VALID_CSL), { valid: true, title: "Test Style" });
  assert.equal(inspectCsl("<style/>").valid, false);
  assert.equal(inspectCsl("<style version=\"1.0\"/>").valid, true);
});

check("空文献库 → CITATIONS_EMPTY_BIBLIOGRAPHY（不再静默输出 key?）", () => {
  const options = baseOptions({ citations: { bibliography: "@comment{only}" } });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  assert.throws(
    () => applyProOptions(opts, options, {}),
    /CITATIONS_EMPTY_BIBLIOGRAPHY/
  );
});

check("无效 CSL → CITATIONS_INVALID_CSL", () => {
  const options = baseOptions({
    citations: { bibliography: BIB, csl: "<style/>" },
  });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  assert.throws(
    () => applyProOptions(opts, options, {}),
    /CITATIONS_INVALID_CSL/
  );
});

check("applyCitationsOptions：无引用时不注入（反向转换默认路径）", () => {
  const opts = buildReversePandocOptions("doc.md", "docx");
  const files = {};
  applyCitationsOptions(opts, undefined, files);
  assert.equal(opts.citeproc, undefined);
  assert.equal(opts.bibliography, undefined);
  assert.equal(Object.keys(files).length, 0);
});

check("luaFilter → filters + filter.lua 挂载", () => {
  const options = baseOptions({ luaFilter: LUA });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, options, files);
  assert.deepEqual(opts.filters, ["filter.lua"]);
  assert.ok(files[PRO_FILE_NAMES.luaFilter]);
});

check("customTemplate → template + standalone:true + 挂载", () => {
  const options = baseOptions({ outputFormat: "html", customTemplate: TPL });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, options, files);
  assert.equal(opts.template, PRO_FILE_NAMES.template);
  assert.equal(opts.standalone, true);
  assert.ok(files[PRO_FILE_NAMES.template]);
});

check("三项同时启用互不干扰", () => {
  const options = baseOptions({
    outputFormat: "html",
    citations: { bibliography: BIB },
    luaFilter: LUA,
    customTemplate: TPL,
  });
  const opts = buildPandocOptions(options, "doc.md", "markdown");
  const files = {};
  applyProOptions(opts, options, files);
  assert.equal(opts.citeproc, true);
  assert.deepEqual(opts.filters, ["filter.lua"]);
  assert.equal(opts.standalone, true);
  assert.equal(Object.keys(files).length, 3);
});

console.log("== [B] e2e：真实 pandoc-wasm 转换 ==");
async function e2e(name, options, input, verify) {
  try {
    const opts = buildPandocOptions(options, "doc.md", "markdown");
    const files = {};
    applyProOptions(opts, options, files);
    // 与 worker 一致：file 模式挂载输入文件，stdin 为 null
    files["doc.md"] = input;
    const r = await convert(opts, null, files);
    verify(r);
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failed++;
    console.error(`  ✗ ${name} — ${e.message}`);
  }
}

await e2e(
  "citeproc：markdown 输出解析引用 + 参考文献（无 standalone）",
  baseOptions({ citations: { bibliography: BIB } }),
  MD_CITE,
  (r) => {
    assert.ok(r.stdout.includes("Smith"), r.stdout);
    assert.ok(r.stdout.includes("(Smith 2020)"));
    assert.ok(r.stdout.toLowerCase().includes("references"));
  }
);

await e2e(
  "citeproc：CSL-JSON 文献库正确解析（关键回归）",
  baseOptions({ citations: { bibliography: CSL_JSON } }),
  MD_CITE,
  (r) => {
    assert.ok(r.stdout.includes("(Smith 2020)"), r.stdout);
    assert.ok(!r.stdout.includes("smith2020?"), r.stdout);
  }
);

await e2e(
  "citeproc：RIS 文献库正确解析",
  baseOptions({ citations: { bibliography: RIS } }),
  MD_CITE,
  (r) => {
    assert.ok(r.stdout.includes("(Smith 2020)"), r.stdout);
    assert.ok(!r.stdout.includes("smith2020?"), r.stdout);
  }
);

await e2e(
  "citeproc：html 输出 + 自定义 CSL",
  baseOptions({
    outputFormat: "html",
    citations: { bibliography: BIB, csl: VALID_CSL },
  }),
  MD_CITE,
  (r) => {
    assert.ok(r.stdout.includes("Smith"));
    assert.ok(!/error/i.test(r.stderr), r.stderr);
  }
);

await e2e(
  "Lua filter：文本改写生效",
  baseOptions({ luaFilter: LUA }),
  "hello FOO world",
  (r) => {
    assert.ok(r.stdout.includes("BAR"), r.stdout);
    assert.ok(!r.stdout.includes("FOO"));
  }
);

await e2e(
  "自定义模板：html standalone 经模板渲染",
  baseOptions({ outputFormat: "html", customTemplate: TPL }),
  "# Hello",
  (r) => {
    assert.ok(r.stdout.includes("<!DOCTYPE html>"), r.stdout);
    assert.ok(r.stdout.includes("<h1"), r.stdout);
  }
);

console.log("== [C] 反向转换：md → docx/html 引用处理 ==");
async function reverseE2e(name, toFormat, citations, verify) {
  try {
    const opts = buildReversePandocOptions("doc.md", toFormat);
    const files = {};
    applyCitationsOptions(opts, citations, files);
    const r = await convert(opts, MD_CITE, files);
    await verify(r);
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failed++;
    console.error(`  ✗ ${name} — ${e.message}`);
  }
}

await reverseE2e(
  "docx：CSL-JSON 引用写入 word/document.xml",
  "docx",
  { bibliography: CSL_JSON },
  async (r) => {
    const blob = r.files?.["doc.docx"];
    assert.ok(blob, Object.keys(r.files || {}).join(","));
    const zip = await JSZip.loadAsync(await blob.arrayBuffer());
    const xml = await zip.file("word/document.xml").async("string");
    assert.ok(xml.includes("Smith"), xml.slice(0, 500));
    assert.ok(xml.includes("Important Research on Conversions"));
  }
);

await reverseE2e(
  "html：BibTeX + 自定义 CSL",
  "html",
  { bibliography: BIB, csl: VALID_CSL },
  async (r) => {
    assert.ok(r.stdout.includes("Smith"), r.stdout.slice(0, 500));
    assert.ok(!/error/i.test(r.stderr), r.stderr);
  }
);

console.log(`\n===== 结果: ${passed} 通过, ${failed} 失败 =====`);
if (failed > 0) process.exit(1);
