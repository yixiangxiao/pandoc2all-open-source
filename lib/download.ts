/** 触发浏览器下载一个 Blob */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  // 延迟释放，兼容 Firefox 的下载启动时机
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** 下载文本为文件（默认 Markdown MIME） */
export function downloadText(
  text: string,
  fileName: string,
  mime = "text/markdown;charset=utf-8"
): void {
  downloadBlob(new Blob([text], { type: mime }), fileName);
}
