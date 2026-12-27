# Word → Markdown 在线转换工具站

**Open-source distribution / 开源发行说明：** [对应源码与部署说明](README-SOURCE.md) · [GPL-3.0](LICENSE) · [第三方许可证与版权](THIRD_PARTY_NOTICES.md)。

纯浏览器端运行的 .docx → Markdown 转换工具（SEO 工具站）。**文件不上传服务器**，转换全部在客户端 Web Worker 中完成。

## 技术栈

- **Next.js 16（App Router）+ TypeScript + Tailwind 4**，`output: "export"` 纯静态导出
- **转换引擎**：[pandoc-wasm](https://github.com/pandoc/pandoc-wasm)（Pandoc © John MacFarlane, GPL v2+），
  核心逻辑 vendor 到 `lib/worker/pandocWasmCore.js`（MIT 包装层，Pandoc WASM 本体 GPL-2.0-or-later），WASI 运行时用 `@bjorn3/browser_wasi_shim`
- **Worker 三层缓存**：IndexedDB 编译产物（秒级反序列化实例化）→ Cache API 字节 `pandoc-wasm-v1` → 流式下载 58MB wasm；
  Safari 不支持 Module 存 IndexedDB 自动回退字节缓存
- **Web Worker** 隔离转换，大文件不卡 UI；ArrayBuffer 全程 transferable 零拷贝
- **JSZip** 打包下载（md + images/）；`react-markdown` + `remark-gfm` 渲染文章页
- **i18n**：`/`（x-default 英文）、`/en/`、`/zh/` 静态生成，hreflang + canonical 完整

## 功能亮点

- **14 种输入格式** → 4 种输出（Markdown / HTML / RST / LaTeX）：docx / odt / epub / html / md / rst / latex / org / csv / tsv / mediawiki / docbook / opml / ipynb
- **反向转换**：Markdown → docx / odt / html / rst / latex
- 拖拽/多选批量转换；**Ctrl+V 直接粘贴 HTML 或 Markdown** 转换
- Pro 选项（折叠区）：citeproc（.bib + .csl）、Lua filter、自定义模板（仅非 md 输出）
- wasm 加载带进度 UI（下载百分比 / 编译阶段 / 缓存命中快速加载）
- SEO 内容页：`/{locale}/pandoc/`、`/{locale}/to-markdown/` 等 5 条输出格式着陆页、10 篇原创技术长文、`/{locale}/vs/pandoc/` 诚实对比页

## Word 工作流扩展（对应公开源码版本 source-2026-12-27-r3）

- Markdown、LaTeX → DOCX：本地图片/引用资源、报告和论文样式、自定义 reference DOCX、结构预览、批量下载及本地编辑器接力。
- Word 编辑：未修改的可识别公式保留原生 OMML，接受/拒绝修订、普通正文查找替换、批注和结构打印；不承诺完全复刻复杂 Word 版式。
- Word → HTML：正文片段或完整网页、阅读样式、单独图片或内嵌本地图片；独立的原图提取和按标题分块的 RAG Markdown/JSONL。
- 六语对应工具页保持功能一致；主仓与公开仓维护及发布顺序遵守 README-SOURCE.md。

## 常用命令

```bash
npm run dev           # 开发服务器
npm run build         # 生产构建（输出 out/）
npm run build:webpack # 用 webpack 替代 Turbopack（规避 PostCSS worker socket error 10038）
npm run lint          # ESLint
npm run verify:seo    # 构建后检查 out/ 中全部页面的 canonical、hreflang 与 metadata
npm run fixtures      # 重新生成 test-fixtures/*.docx 测试样例

# 单元测试（tsx 直接跑，无 test:convert 脚本）
npx tsx scripts/test-pandoc-p1.mjs          # 纯函数管线 52 项
npx tsx scripts/test-pandoc-p2.mjs          # docx 回归 10 项
npx tsx scripts/test-pandoc-p3a.mjs         # 多格式 98 项（含真实 wasm e2e）
npx tsx scripts/test-pandoc-pro-options.mjs # Pro 功能 10 项（6 纯函数 + 4 wasm e2e）

node scripts/make-og.mjs  # 重新生成 public/og.png / icon.png / favicon.ico（需 Windows 系统字体）
```

## 目录结构

```
app/(home)/        # 根路径 /（英文 + x-default）
app/[locale]/      # /en/ /zh/ 静态生成
  ├─ pandoc/             # Pandoc 引擎总入口
  ├─ to-markdown/        # 输出格式着陆页（4 条：to-markdown / to-html / to-rst / to-latex）
  ├─ from-markdown/      # 反向转换着陆页
  ├─ vs/pandoc/          # 对比页
  ├─ articles/           # 原创技术长文（10 篇）
  └─ privacy|terms|about|contact  # 法律页
app/sitemap.ts     # sitemap.xml（force-static）
app/robots.ts
components/
  ├─ PandocConverterTool.tsx     # 正向转换主组件（支持文件 + Paste + Pro 选项）
  ├─ ReverseConverterTool.tsx    # 反向转换主组件
  ├─ PandocOptionsPanel.tsx      # 转换选项下拉（按输出格式显隐）
  ├─ LandingAdSlot.tsx           # 广告位占位组件
  └─ ... 其余 UI 组件
lib/
  ├─ converter/pandocConvert.ts    # 纯函数管线（buildPandocOptions / resolveWriter / extractMeta 等）
  ├─ converter/pandocFormats.ts    # 14 种输入格式注册表
  └─ worker/
      ├─ pandoc.worker.ts          # Worker 线程：三层 wasm 缓存 + 串行队列
      ├─ pandocWasmCore.js         # vendor 自 pandoc-wasm src/core.js（本地仅支持 Module 入参）
      ├─ pandocWasmCore.d.ts       # 类型声明
      └─ pandocWorkerClient.ts     # 主线程单例客户端（引用计数 + prefetch）
i18n/dictionaries/  # en.json / zh.json（en 为结构基准）
scripts/            # 测试与产物生成脚本（test-pandoc-p1~p3a / make-og.mjs / make-fixtures.mjs）
test-fixtures/      # 测试样例文件
```

## 部署注意

1. **域名**：`lib/seo.ts` 中 `SITE_URL` 默认 `https://wordtomarkdown.com`，
   部署其他域名时设置环境变量 `NEXT_PUBLIC_SITE_URL=https://你的域名`（影响 canonical/hreflang/sitemap/OG）。
2. 静态托管任意平台均可（Vercel / Netlify / GitHub Pages / Nginx），产物在 `out/`。
3. Windows 沙盒环境构建时若报 `TypeError: generate is not a function`，
   是环境变量 `__NEXT_PRIVATE_STANDALONE_CONFIG` 污染所致，`unset` 后重试。
4. **升级 `public/pandoc.wasm` 二进制时**，缓存标识必须同步 bump 后缀，否则老用户会继续命中旧缓存
   （编译产物缓存有实例化失败自动重编译兜底，字节缓存没有）：
   - `lib/worker/pandoc.worker.ts` → `WASM_MODULE_DB_NAME`（IndexedDB 编译产物缓存，当前 `pandoc-wasm-compiled-v1`）
   - `lib/worker/pandoc.worker.ts` → `WASM_CACHE_NAME`（Cache API 字节缓存，当前 `pandoc-wasm-v1`）

   wasm 加载为三层缓存：IndexedDB 编译产物（worker 重建时秒级反序列化实例化，
   跳过数十秒 `WebAssembly.compile`）→ Cache API 字节（免下载）→ 流式下载。
   Safari 不支持把编译产物存入 IndexedDB，自动回退字节缓存；
   非安全上下文（如 `http://局域网IP` 访问）下 Cache API / IndexedDB 均不可用，每次都会真实下载。

## 已知限制

- 不支持老式二进制 `.doc`（会给出友好提示引导另存为 .docx）
- Word 文本框/公式/批注/修订无 Markdown 对应物，会被简化或丢弃
- 合并单元格（colspan/rowspan）在 GFM 表格中无法表达，按单格处理
