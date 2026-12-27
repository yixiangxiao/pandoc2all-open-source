// pandoc-wasm 未附带类型声明；按 src/core.js 实际导出形态提供最小可用 shim。
// 注意：直接 import "pandoc-wasm/src/core.js"（绕开 src/index.browser.js，
// 后者会在模块顶层 import("./pandoc.wasm")，把 58MB wasm 当构建产物 emit）。
declare module "pandoc-wasm/src/core.js" {
  /** pandoc convert() options 参数形态（仅声明本项目用到的键，其余走索引签名） */
  export interface PandocConvertOptions {
    from?: string;
    to?: string;
    "input-file"?: string;
    "input-files"?: string[];
    "output-file"?: string;
    "extract-media"?: string;
    standalone?: boolean;
    "markdown-headings"?: "atx" | "setext";
    [key: string]: unknown;
  }

  /** 文件挂载表：name → Blob（输入文件、pandoc 生成的输出/媒体文件） */
  export interface PandocFileMap {
    [name: string]: Blob;
  }

  /** convert() 返回值 */
  export interface PandocConvertResult {
    stdout: string;
    stderr: string;
    warnings: unknown[];
    files: PandocFileMap;
    mediaFiles: PandocFileMap;
  }

  /** createPandocInstance 返回的实例 API */
  export interface PandocInstance {
    convert: (
      options: PandocConvertOptions,
      stdin: string | null,
      files: PandocFileMap
    ) => Promise<PandocConvertResult>;
    query: (options: unknown) => unknown;
    pandoc: (
      argsStr: string,
      inData: string | Blob | Uint8Array,
      resources?: { filename: string; contents: string | Blob | Uint8Array }[]
    ) => Promise<unknown>;
  }

  /** 由调用方提供 wasm 二进制（运行时 fetch("/pandoc.wasm")）或预编译 Module 创建实例 */
  export function createPandocInstance(
    wasmBinary: ArrayBuffer | Uint8Array | WebAssembly.Module
  ): Promise<PandocInstance>;
}
