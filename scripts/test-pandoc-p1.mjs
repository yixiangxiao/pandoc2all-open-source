// P1 pandocConvert.ts 纯函数单元测试（Node 环境，无 Worker、无 wasm）
// 验证选项映射、图片收集、base64 内联、警告归一、meta 提取逻辑正确性
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildPandocOptions,
  buildPandocPasteOptions,
  collectImages,
  inlineBase64Images,
  extractMetaFromDocx,
  pandocWarningsToMessages,
  postProcessPandocResult,
  PandocEmptyFileError,
} from "../lib/converter/pandocConvert.ts";
import { DEFAULT_OPTIONS } from "../lib/types.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
let passed = 0;
let failed = 0;

function check(name, cond, detail) {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    console.error(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function toArrayBuffer(buf) {
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
}

async function main() {
  console.log("\n[1] buildPandocOptions: GFM on + atx 标题");
  const o1 = buildPandocOptions(DEFAULT_OPTIONS, "sample.docx", "docx");
  check("from=docx", o1.from === "docx");
  check("to 含 GFM 扩展", o1.to === "markdown+pipe_tables+strikeout+task_lists-link_attributes-raw_html", o1.to);
  check("input-file", o1["input-file"] === "sample.docx");
  check("extract-media=.（单层路径）", o1["extract-media"] === ".");
  check("无 standalone", o1.standalone === undefined);
  check("无 markdown-headings（atx 默认）", o1["markdown-headings"] === undefined);

  console.log("\n[2] buildPandocOptions: GFM off + setext 标题");
  const o2 = buildPandocOptions(
    { ...DEFAULT_OPTIONS, gfm: false, headingStyle: "setext" },
    "x.docx",
    "docx"
  );
  check("to=markdown（无扩展）", o2.to === "markdown-link_attributes-raw_html", o2.to);
  check("markdown-headings=setext", o2["markdown-headings"] === "setext");

  console.log("\n[3] buildPandocPasteOptions: 粘贴 html→markdown");
  const o3 = buildPandocPasteOptions(DEFAULT_OPTIONS);
  check("from=html", o3.from === "html");
  check("to 同样禁用 link_attributes/raw_html", o3.to === "markdown+pipe_tables+strikeout+task_lists-link_attributes-raw_html", o3.to);
  check("无 input-file", o3["input-file"] === undefined);
  check("无 extract-media（粘贴无图片提取）", o3["extract-media"] === undefined);

  console.log("\n[4] collectImages: Blob → ImageAsset");
  const mediaFiles = {
    "media/image1.png": new Blob([new Uint8Array([1, 2, 3, 4])], {
      type: "image/png",
    }),
    "media/image2.jpeg": new Blob([new Uint8Array([5, 6])], {
      type: "image/jpeg",
    }),
  };
  const imgs = await collectImages(mediaFiles);
  check("收集 2 张图片", imgs.length === 2, `len=${imgs.length}`);
  check("path 保留 media/<name>", imgs[0].path === "media/image1.png");
  check("contentType 用 blob.type", imgs[0].contentType === "image/png");
  check("data 是 ArrayBuffer", imgs[0].data instanceof ArrayBuffer);
  check("data 长度正确", imgs[0].data.byteLength === 4);
  // 排序稳定性：image2 在 image1 之后
  check("paths 排序", imgs[1].path === "media/image2.jpeg");

  console.log("\n[5] collectImages: 空 mediaFiles 返回空数组");
  const empty = await collectImages({});
  check("空输入 → []", empty.length === 0);

  console.log("\n[6] collectImages: 跳过 0 字节 blob");
  const withZero = {
    "media/zero.png": new Blob([], { type: "image/png" }),
    "media/ok.png": new Blob([1], { type: "image/png" }),
  };
  const imgs2 = await collectImages(withZero);
  check("只收集非空 blob", imgs2.length === 1 && imgs2[0].path === "media/ok.png");

  console.log("\n[7] inlineBase64Images: 替换为 data URI");
  const md = 'Some text\n\n![alt text](media/image1.png)\n\n![second](media/image2.jpeg "title")\n';
  const inlined = await inlineBase64Images(md, mediaFiles);
  check("image1 替换为 data URI", /!\[alt text\]\(data:image\/png;base64,/.test(inlined));
  check("image2 替换为 data URI", /!\[second\]\(data:image\/jpeg;base64,/.test(inlined));
  check("原 media/ 路径消失", !/media\/image[12]/.test(inlined));

  console.log("\n[8] inlineBase64Images: 无 mediaFiles 时原样返回");
  const unchanged = await inlineBase64Images("![x](media/none.png)", {});
  check("无替换", unchanged === "![x](media/none.png)");

  console.log("\n[9] inlineBase64Images: 未知路径保留原状");
  const keep = await inlineBase64Images("![x](media/unknown.png)", mediaFiles);
  check("未知路径保留", keep === "![x](media/unknown.png)");

  console.log("\n[10] pandocWarningsToMessages: 多种形态");
  const msgs = pandocWarningsToMessages([
    "string warning",
    { message: "object warning" },
    { message: 42 },
    { foo: "bar" },
    123,
    { level: "WARNING", message: "pandoc log style" },
    { message: { text: "nested text" } },
    { message: {} },
  ]);
  check("8 条消息", msgs.length === 8, `len=${msgs.length}`);
  check("string 直传", msgs[0] === "string warning");
  check("object.message 取出", msgs[1] === "object warning");
  check("number message 转 string", msgs[2] === "42");
  check("无 message 字段 object 兜底 JSON", msgs[3] === '{"foo":"bar"}', msgs[3]);
  check("number 警告转 string", msgs[4] === "123");
  check("pandoc JSON log 形态", msgs[5] === "pandoc log style", msgs[5]);
  check("嵌套 message.text 递归取出", msgs[6] === "nested text", msgs[6]);
  check("空 message 对象不产生 [object Object]", msgs[7] === '{"message":{}}', msgs[7]);

  console.log("\n[10b] pandocWarningsToMessages: INFO 进度日志过滤 + pretty 字段");
  const w2 = pandocWarningsToMessages([
    {
      type: "Extracting",
      verbosity: "INFO",
      path: "media/media/image1.jpeg",
      pretty: "Extracting media/media/image1.jpeg...",
    },
    {
      type: "CouldNotFetchResource",
      verbosity: "WARNING",
      pretty: "Could not fetch resource https://example.com/a.png",
    },
  ]);
  check("INFO 进度日志被过滤，剩 1 条", w2.length === 1, `len=${w2.length}`);
  check("WARNING 走 pretty 字段", w2[0] === "Could not fetch resource https://example.com/a.png", w2[0]);

  console.log("\n[11] pandocWarningsToMessages: 非数组返回空");
  check("null → []", pandocWarningsToMessages(null).length === 0);
  check("undefined → []", pandocWarningsToMessages(undefined).length === 0);

  console.log("\n[12] extractMetaFromDocx: 真实 sample.docx");
  const sampleBuf = readFileSync(join(root, "test-fixtures", "sample.docx"));
  const sampleAb = toArrayBuffer(sampleBuf);
  const meta = await extractMetaFromDocx(sampleAb);
  check("title 提取", meta.title === "Test Document 测试文档", meta.title);
  check("author 提取", meta.author === "Zhang San", meta.author);
  check("created 提取", (meta.created ?? "").startsWith("2026-01-15"), meta.created);

  console.log("\n[13] extractMetaFromDocx: 非 zip 数据返回空 {}");
  const badMeta = await extractMetaFromDocx(new ArrayBuffer(8));
  check("损坏数据 → {}", Object.keys(badMeta).length === 0);

  console.log("\n[14] postProcessPandocResult: zip 模式保留 images");
  const fakeResult = {
    stdout: "# Title\n\n![alt](media/image1.png)\n",
    stderr: "",
    warnings: [],
    files: {},
    mediaFiles: mediaFiles,
  };
  const pp1 = await postProcessPandocResult(fakeResult, DEFAULT_OPTIONS, meta);
  check("zip 模式 markdown 不变", pp1.markdown === fakeResult.stdout);
  check("zip 模式 images 保留", pp1.images.length === 2);
  check("zip 模式 messages 空数组", Array.isArray(pp1.messages) && pp1.messages.length === 0);
  check("zip 模式 meta 透传", pp1.meta === meta);

  console.log("\n[15] postProcessPandocResult: base64 模式内联 + 清空 images");
  const base64Opts = { ...DEFAULT_OPTIONS, imageMode: "base64" };
  const pp2 = await postProcessPandocResult(fakeResult, base64Opts, meta);
  check("base64 markdown 含 data URI", /data:image\/png;base64,/.test(pp2.markdown));
  check("base64 images 清空", pp2.images.length === 0);

  console.log("\n[16] postProcessPandocResult: warnings 透传到 messages");
  const withWarns = {
    stdout: "",
    stderr: "",
    warnings: ["a problem", { message: "another" }],
    files: {},
    mediaFiles: {},
  };
  const pp3 = await postProcessPandocResult(withWarns, DEFAULT_OPTIONS, {});
  check("warnings 转 messages", pp3.messages.length === 2);
  check("string warning 透传", pp3.messages[0] === "a problem");
  check("object.message 取出", pp3.messages[1] === "another");

  console.log("\n[17] PandocEmptyFileError 错误码");
  const e = new PandocEmptyFileError();
  check("message=EMPTY_FILE", e.message === "EMPTY_FILE");

  console.log(`\n结果：${passed} 通过，${failed} 失败`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error("Fatal:", e);
  process.exit(1);
});
