// Markdown → PDF（路线 A）：把 pandoc 产出的 HTML 包成带打印样式的文档，
// 通过隐藏 iframe 调用浏览器打印对话框，由用户"另存为 PDF"。
// 零依赖、文本可选（非图片栅格化），与"纯浏览器本地处理"一致。

import { RENDER_ENHANCE_HEAD, RENDER_ENHANCE_TAIL } from "./renderEnhance";

/** 打印样式表：A4 页面、字体层级、代码块/表格/引用块，以及分页避断规则 */
const PRINT_STYLES = `
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0;
    color: #1a1a1a;
    background: #fff;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue",
      Arial, "Noto Sans", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
    font-size: 11pt;
    line-height: 1.6;
  }
  h1, h2, h3, h4, h5, h6 { line-height: 1.3; margin: 1.2em 0 0.5em; page-break-after: avoid; break-after: avoid; }
  h1 { font-size: 1.8em; }
  h2 { font-size: 1.45em; border-bottom: 1px solid #e5e7eb; padding-bottom: 0.2em; }
  h3 { font-size: 1.2em; }
  p { margin: 0.6em 0; }
  a { color: #1d4ed8; text-decoration: none; word-break: break-word; }
  ul, ol { margin: 0.6em 0; padding-left: 1.6em; }
  li { margin: 0.2em 0; }
  code, kbd, pre {
    font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
    font-size: 0.9em;
  }
  code { background: #f3f4f6; padding: 0.1em 0.35em; border-radius: 3px; }
  pre {
    background: #f6f8fa;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 0.8em 1em;
    overflow-x: auto;
    white-space: pre-wrap;
    word-break: break-word;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  pre code { background: none; padding: 0; }
  blockquote {
    margin: 0.8em 0;
    padding: 0.2em 0 0.2em 1em;
    border-left: 3px solid #d1d5db;
    color: #4b5563;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  table {
    border-collapse: collapse;
    width: 100%;
    margin: 0.8em 0;
    font-size: 0.95em;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  th, td { border: 1px solid #d1d5db; padding: 0.4em 0.6em; text-align: left; vertical-align: top; }
  th { background: #f3f4f6; }
  img { max-width: 100%; height: auto; page-break-inside: avoid; break-inside: avoid; }
  hr { border: 0; border-top: 1px solid #e5e7eb; margin: 1.2em 0; }
  .doc > :first-child { margin-top: 0; }
`;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** 把 pandoc 的 HTML 片段包成可打印的完整文档（含 A4 打印样式） */
export function buildPrintableDocument(bodyHtml: string, title: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>${PRINT_STYLES}</style>
${RENDER_ENHANCE_HEAD}
</head>
<body>
<article class="doc">${bodyHtml}</article>
${RENDER_ENHANCE_TAIL}
</body>
</html>`;
}

/** 等待文档内所有图片加载完成（失败/超时也放行，不阻塞打印） */
function waitForImages(doc: Document): Promise<void> {
  const images = Array.from(doc.images);
  return Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) return resolve();
          const done = () => resolve();
          img.addEventListener("load", done, { once: true });
          img.addEventListener("error", done, { once: true });
        })
    )
  ).then(() => undefined);
}

/** 等待渲染增强（KaTeX/highlight.js/Mermaid）完成；超时也放行 */
function waitForEnhance(win: Window, timeoutMs = 6000): Promise<void> {
  return new Promise<void>((resolve) => {
    const start = Date.now();
    const tick = () => {
      if ((win as unknown as { __enhanceReady?: boolean }).__enhanceReady) {
        return resolve();
      }
      if (Date.now() - start >= timeoutMs) return resolve();
      setTimeout(tick, 60);
    };
    tick();
  });
}

/**
 * 用隐藏 iframe 载入完整 HTML 并弹出浏览器打印对话框。
 * 用户在选择"另存为 PDF"后即得到文本可选的 PDF。iframe 在打印结束后移除
 * （afterprint 优先，超时兜底）。
 */
export async function printHtmlDocument(html: string): Promise<void> {
  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.setAttribute("tabindex", "-1");
  iframe.style.cssText =
    "position:fixed;right:0;bottom:0;width:210mm;height:297mm;border:0;visibility:hidden;pointer-events:none;";
  document.body.appendChild(iframe);

  try {
    await new Promise<void>((resolve, reject) => {
      iframe.addEventListener("load", () => resolve(), { once: true });
      iframe.addEventListener("error", () => reject(new Error("PRINT_IFRAME_FAILED")), {
        once: true,
      });
      iframe.srcdoc = html;
    });

    const win = iframe.contentWindow;
    if (!win || !iframe.contentDocument) {
      throw new Error("PRINT_IFRAME_FAILED");
    }

    await waitForImages(iframe.contentDocument);
    // 等待 KaTeX / 代码高亮 / Mermaid 渲染完成后再打印，避免 PDF 里出现空白公式或原始代码
    await waitForEnhance(win);
    // 给字体与样式留一点渲染时间
    await new Promise((r) => setTimeout(r, 150));

    const cleanup = () => iframe.remove();
    win.addEventListener("afterprint", cleanup, { once: true });
    // 兜底：部分浏览器不触发 afterprint；不阻塞调用方
    setTimeout(cleanup, 120_000);

    win.focus();
    win.print();
  } catch (err) {
    iframe.remove();
    throw err;
  }
}
