// HTML 预览 / 打印文档的渲染增强：代码高亮（pandoc 自带 skylighting 的 CSS）、
// 数学公式（KaTeX）、流程图（Mermaid）。仅在"渲染/预览"时注入，转换产物保持纯净。
// 依赖 CDN 资源，全部在客户端本地执行，不上传任何内容。
import type { ImageAsset } from "../types";

/** 头注：样式表 + defer 脚本（KaTeX；代码高亮由 pandoc skylighting 的 CSS 提供，无需 JS） */
export const RENDER_ENHANCE_HEAD = `
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" crossorigin="anonymous">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js" crossorigin="anonymous"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js" crossorigin="anonymous"></script>
<style>
  .katex-display { overflow-x: auto; overflow-y: hidden; }
  .mermaid { text-align: center; page-break-inside: avoid; break-inside: avoid; margin: 0.8em 0; }
  .mermaid svg { max-width: 100%; height: auto; }
</style>
`;

/**
 * 尾注脚本：把 mermaid 代码块转成图、渲染公式，
 * 全部完成后置 window.__enhanceReady = true，供打印流程 await。
 * （代码高亮不在此处：pandoc 产物已带 skylighting 的 span，仅靠 CSS 着色。）
 */
export const RENDER_ENHANCE_TAIL = `
<script>
(function () {
  var done = false;
  function finish() {
    if (done) return;
    done = true;
    window.__enhanceReady = true;
  }
  function convertMermaid() {
    var sel = 'pre.mermaid, pre > code.language-mermaid, code.language-mermaid';
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('.mermaid') && el.tagName !== 'PRE') return;
      var pre = el.closest('pre') || el;
      if (pre.classList && pre.classList.contains('mermaid')) return;
      var div = document.createElement('div');
      div.className = 'mermaid';
      div.textContent = el.textContent;
      pre.replaceWith(div);
    });
  }
  function runKatex() {
    if (!window.renderMathInElement) return;
    var BS = String.fromCharCode(92);
    try {
      window.renderMathInElement(document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: BS + '[', right: BS + ']', display: true },
          { left: '$', right: '$', display: false },
          { left: BS + '(', right: BS + ')', display: false }
        ],
        throwOnError: false,
        ignoredClasses: ['mermaid']
      });
    } catch (e) {}
  }
  function runMermaid() {
    var nodes = document.querySelectorAll('.mermaid');
    if (!nodes.length) return Promise.resolve();
    return import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs')
      .then(function (m) {
        m.default.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' });
        return m.default.run({ nodes: nodes });
      })
      .catch(function () {});
  }
  function run() {
    convertMermaid();
    runKatex();
    runMermaid().then(finish, finish);
    // 兜底：CDN 慢/失败时也要放行，不阻塞打印
    setTimeout(finish, 5000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
</script>
`;

/** 预览用最小基础样式（配合增强注入，让 HTML 预览不至于是无样式的裸标签） */
export const PREVIEW_BASE_STYLES = `
  body {
    margin: 0;
    padding: 16px;
    color: #18181b;
    background: #fff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
      Arial, "Noto Sans", "PingFang SC", "Microsoft YaHei", sans-serif;
    font-size: 15px;
    line-height: 1.65;
  }
  h1, h2, h3, h4, h5, h6 { line-height: 1.3; margin: 1.1em 0 0.5em; }
  h2 { border-bottom: 1px solid #e5e7eb; padding-bottom: 0.2em; }
  p { margin: 0.6em 0; }
  a { color: #1d4ed8; text-decoration: none; word-break: break-word; }
  ul, ol { margin: 0.6em 0; padding-left: 1.6em; }
  code { background: #f3f4f6; padding: 0.1em 0.35em; border-radius: 3px; font-size: 0.9em; }
  pre { background: #f6f8fa; border: 1px solid #e5e7eb; border-radius: 6px; padding: 0.8em 1em; overflow-x: auto; }
  pre code { background: none; padding: 0; }
  blockquote { margin: 0.8em 0; padding-left: 1em; border-left: 3px solid #d1d5db; color: #4b5563; }
  table { border-collapse: collapse; width: 100%; margin: 0.8em 0; }
  th, td { border: 1px solid #d1d5db; padding: 0.4em 0.6em; text-align: left; }
  th { background: #f3f4f6; }
  img { max-width: 100%; height: auto; }

  /* ==== 代码高亮：pandoc skylighting 的 span 已由转换器输出，这里只补配色 ====
     主题 = pandoc 默认的 pygments（浅色），覆盖 pandoc 支持的全部语言。 */
  div.sourceCode { margin: 1em 0; color: #1f1c1b; }
  pre.sourceCode { margin: 0; }
  pre > code.sourceCode { white-space: pre; position: relative; }
  pre > code.sourceCode > span { display: inline-block; line-height: 1.25; }
  pre > code.sourceCode > span:empty { height: 1.2em; }
  code.sourceCode > span { color: inherit; text-decoration: inherit; }
  .sourceCode { overflow: visible; }
  @media screen { div.sourceCode { overflow: auto; } }
  code span.al { color: #ff0000; font-weight: bold; } /* Alert */
  code span.an { color: #60a0b0; font-weight: bold; font-style: italic; } /* Annotation */
  code span.at { color: #7d9029; } /* Attribute */
  code span.bn { color: #40a070; } /* BaseN */
  code span.bu { color: #008000; } /* BuiltIn */
  code span.cf { color: #007020; font-weight: bold; } /* ControlFlow */
  code span.ch { color: #4070a0; } /* Char */
  code span.cn { color: #880000; } /* Constant */
  code span.co { color: #60a0b0; font-style: italic; } /* Comment */
  code span.cv { color: #60a0b0; font-weight: bold; font-style: italic; } /* CommentVar */
  code span.do { color: #ba2121; font-style: italic; } /* Documentation */
  code span.dt { color: #902000; } /* DataType */
  code span.dv { color: #40a070; } /* DecVal */
  code span.er { color: #ff0000; font-weight: bold; } /* Error */
  code span.fl { color: #40a070; } /* Float */
  code span.fu { color: #06287e; } /* Function */
  code span.im { color: #008000; font-weight: bold; } /* Import */
  code span.in { color: #60a0b0; font-weight: bold; font-style: italic; } /* Information */
  code span.kw { color: #007020; font-weight: bold; } /* Keyword */
  code span.op { color: #666666; } /* Operator */
  code span.ot { color: #007020; } /* Other */
  code span.pp { color: #bc7a00; } /* Preprocessor */
  code span.sc { color: #4070a0; } /* SpecialChar */
  code span.ss { color: #bb6688; } /* SpecialString */
  code span.st { color: #4070a0; } /* String */
  code span.va { color: #19177c; } /* Variable */
  code span.vs { color: #4070a0; } /* VerbatimString */
  code span.wa { color: #60a0b0; font-weight: bold; font-style: italic; } /* Warning */
`;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 把 pandoc 的 HTML 片段包成带增强注入的完整预览文档（供 iframe srcDoc） */
export function buildPreviewDocument(fragment: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>${PREVIEW_BASE_STYLES}</style>
${RENDER_ENHANCE_HEAD}
</head>
<body>
${fragment}
${RENDER_ENHANCE_TAIL}
</body>
</html>`;
}

/** ArrayBuffer → base64（分块拼接，避免超大数组触发 String.fromCharCode 栈溢出） */
function bufferToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let bin = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    bin += String.fromCharCode.apply(
      null,
      Array.from(bytes.subarray(i, i + chunkSize))
    );
  }
  return typeof btoa === "function"
    ? btoa(bin)
    : Buffer.from(bin, "binary").toString("base64");
}

/** 建立素材路径 → data URI 映射，同时登记 ./ 前缀与 encodeURI 形式（pandoc 引用写法不唯一） */
function imageDataUris(images: ImageAsset[]): Map<string, string> {
  const uris = new Map<string, string>();
  for (const img of images) {
    if (!img.path || img.data.byteLength === 0) continue;
    const uri = `data:${img.contentType};base64,${bufferToBase64(img.data)}`;
    for (const key of [
      img.path,
      `./${img.path}`,
      encodeURI(img.path),
      encodeURI(`./${img.path}`),
    ]) {
      uris.set(key, uri);
    }
  }
  return uris;
}

/**
 * 把 HTML 片段里指向本地素材（media/xxx）的 img src 内联为 data URI。
 * iframe 的 srcdoc 没有 base URL，相对路径会全部裂图；而 srcDoc 走沙箱（无
 * allow-same-origin）时其文档是不透明源，无法加载父文档创建的 blob URL，
 * 所以这里用自包含的 data URI 而不是 blob URL。
 */
export function inlineLocalImages(
  html: string,
  images: ImageAsset[]
): string {
  const uris = imageDataUris(images);
  if (uris.size === 0) return html;
  return html.replace(/\ssrc="([^"]*)"/g, (match, src: string) => {
    let uri = uris.get(src);
    if (!uri) {
      try {
        uri = uris.get(decodeURI(src));
      } catch {
        // 非法百分号序列：按原样处理
      }
    }
    return uri ? ` src="${uri}"` : match;
  });
}
