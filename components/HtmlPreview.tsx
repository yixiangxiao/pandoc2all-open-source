"use client";

import { useMemo } from "react";
import { buildPreviewDocument, inlineLocalImages } from "@/lib/converter/renderEnhance";
import type { ImageAsset } from "@/lib/types";

/** 稳定的空素材引用，避免默认参数破坏 useMemo 的依赖稳定性 */
const NO_IMAGES: ImageAsset[] = [];

interface Props {
  /** 待预览的 HTML 片段（pandoc 输出） */
  html: string;
  /** 本地素材（media/xxx）→ 会内联为 data URI；无素材的流程不必传 */
  images?: ImageAsset[];
  /** iframe 标题（无障碍 + 预览文档标题） */
  title: string;
  className?: string;
}

/**
 * HTML 产物预览 iframe（正向转换 / OCR / 反向转换共用），统一三件事：
 * 1. 套 buildPreviewDocument：注入代码高亮、KaTeX、mermaid 增强；
 * 2. 本地素材内联为 data URI：srcdoc 无 base URL，且沙箱文档是不透明源，
 *    加载不了父文档创建的 blob URL；
 * 3. 沙箱策略统一 allow-scripts（不放开 allow-same-origin，避免与父文档共享源）。
 */
export default function HtmlPreview({
  html,
  images = NO_IMAGES,
  title,
  className,
}: Props) {
  const srcDoc = useMemo(
    () => buildPreviewDocument(inlineLocalImages(html, images), title),
    [html, images, title]
  );
  return (
    <iframe
      title={title}
      sandbox="allow-scripts"
      srcDoc={srcDoc}
      className={className}
    />
  );
}
