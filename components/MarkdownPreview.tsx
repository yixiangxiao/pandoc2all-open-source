"use client";

/**
 * Markdown 渲染子组件 —— 从 ResultPanel 抽离以便 next/dynamic 懒加载。
 * 只在用户有转换结果并切到 preview tab 时才被加载。
 */
import { useEffect, useMemo } from "react";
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
}

export default function MarkdownPreview({ markdown, images }: Props) {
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
