// SheetJS CE 懒加载：仅在首个 Excel 任务到达时动态 import（非 Excel 用户零开销）。
// 依赖来自官方 cdn.sheetjs.com tarball（0.20.3，Apache-2.0）——npm registry 上的
// xlsx@0.18.5 已停更且含 2 个未修 CVE，不得改回。
// memo + 失败清空，下一个任务可重试；打包器会把它切进 worker 的懒 chunk，
// 主入口 bundle 不受影响（构建后需抽查 .next 产物确认）。
import type * as XlsxNamespace from "xlsx";

type XlsxModule = typeof XlsxNamespace;

let enginePromise: Promise<XlsxModule> | null = null;

export function getXlsxEngine(): Promise<XlsxModule> {
  if (!enginePromise) {
    enginePromise = (async () => {
      const mod = await import("xlsx");
      // CJS 互操作兜底： bundler/node 对 xlsx.js（CJS main）可能只给 default
      const XLSX = ((mod as unknown as { default?: XlsxModule }).default ??
        mod) as XlsxModule;
      return XLSX;
    })();
    enginePromise.catch(() => {
      enginePromise = null;
    });
  }
  return enginePromise;
}
