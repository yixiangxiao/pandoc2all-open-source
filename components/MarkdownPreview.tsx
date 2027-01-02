"use client";

/**
 * Markdown 渲染子组件 —— 从 ResultPanel 抽离以便 next/dynamic 懒加载。
 * 只在用户有转换结果并切到 preview tab 时才被加载。
 */
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { copyText } from "@/lib/clipboard";
import type { Dictionary } from "@/i18n/getDictionary";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

interface ImageEntry {
  path: string;
  data: ArrayBuffer;
  contentType: string;
}

interface Props {
  markdown: string;
  images: ImageEntry[];
  labels: Pick<Dictionary["result"], "copy" | "copied" | "copyFailed">;
}

function CodeBlock({children, language, labels}: {children: ReactNode; language: string; labels: Props["labels"]}) {
  const source = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState<keyof Props["labels"]>("copy");
  useEffect(() => {
    if (status === "copy") return;
    const id = setTimeout(() => setStatus("copy"), 1800);
    return () => clearTimeout(id);
  }, [status]);

  return (
    <div className="my-4 min-w-0 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-700">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 bg-zinc-50 px-3 py-1 text-xs dark:border-zinc-700 dark:bg-zinc-900">
        <span className="truncate font-mono text-zinc-600 dark:text-zinc-300">{language || "</>"}</span>
        <button type="button" aria-live="polite" className="shrink-0 rounded px-2 py-2 font-medium text-blue-700 hover:underline dark:text-blue-300"
          onClick={async () => {
            const text = (source.current?.textContent ?? "").replace(/\n$/, "");
            setStatus(await copyText(text) ? "copied" : "copyFailed");
          }}>{labels[status]}</button>
      </div>
      <pre ref={source} tabIndex={0}>{children}</pre>
    </div>
  );
}

export default function MarkdownPreview({ markdown, images, labels }: Props) {
  // images/ 相对路径 → blob URL 映射（预览用）
  const imageUrls = useMemo(() => {
    const map = new Map<string, string>();
    for (const img of images) {
      const url = URL.createObjectURL(
        new Blob([img.data], { type: img.contentType })
      );
      map.set(img.path, url);
      // pandoc 输出的图片路径可能含非 ASCII 字符，预览 src 可能是编码形式，
      // 两种键都登记才能命中
      map.set(encodeURI(img.path), url);
    }
    return map;
  }, [images]);

  useEffect(() => {
    return () => {
      for (const url of imageUrls.values()) URL.revokeObjectURL(url);
    };
  }, [imageUrls]);

  return (
    <div className="md-preview max-h-[60vh] overflow-y-auto px-5 py-4">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { detect: true }]]}
        components={{
          pre: ({ node, children }) => {
            const code = node?.children[0];
            const tokens = code?.type === "element" ? code.properties.className : null;
            const language = Array.isArray(tokens)
              ? tokens.map(String).find(token => token.startsWith("language-"))?.slice(9) : "";
            return <CodeBlock language={language || ""} labels={labels}>{children}</CodeBlock>;
          },
          img: ({ src, alt }) => {
            const srcStr = typeof src === "string" ? src : undefined;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={(srcStr && imageUrls.get(srcStr)) || srcStr}
                alt={typeof alt === "string" ? alt : ""}
                className="max-w-full rounded"
              />
            );
          },
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
