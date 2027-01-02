"use client";

import { useEffect, useRef } from "react";
import type Vditor from "vditor";
import "vditor/dist/index.css";

interface Props {
  value: string;
  ariaLabel: string;
  onChange: (value: string) => void;
}

const LANG_MAP = {
  en: "en_US",
  zh: "zh_CN",
  de: "de_DE",
  es: "es_ES",
  fr: "fr_FR",
  ja: "ja_JP",
} as const;

const PREVIEW_ACTION_LABELS = {
  en: { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile" },
  zh: { desktop: "桌面", tablet: "平板", mobile: "手机" },
  de: { desktop: "Desktop", tablet: "Tablet", mobile: "Mobil" },
  es: { desktop: "Escritorio", tablet: "Tableta", mobile: "Móvil" },
  fr: { desktop: "Bureau", tablet: "Tablette", mobile: "Mobile" },
  ja: { desktop: "デスクトップ", tablet: "タブレット", mobile: "モバイル" },
} as const;

export default function VditorMarkdownEditor({
  value,
  ariaLabel,
  onChange,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<Vditor | null>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
  }, [value, onChange]);

  useEffect(() => {
    let cancelled = false;
    let editor: Vditor | null = null;
    // Vditor 构造函数返回时内部 vditor 尚未初始化完成（需异步加载 CDN 资源），
    // 此时调用 destroy() 会读取 undefined.element，因此以 after 回调为准。
    let ready = false;

    const safeDestroy = () => {
      const instance = editor;
      editorRef.current = null;
      if (!instance || !ready) return;
      try {
        instance.destroy();
      } catch {
        // 初始化未完成或 DOM 已卸载时销毁失败，忽略即可
      }
    };

    void import("vditor").then(({ default: Vditor }) => {
      if (cancelled || !containerRef.current) return;

      const locale = (document.documentElement.lang as string) ?? "en";
      const vditorLang = LANG_MAP[locale as keyof typeof LANG_MAP] ?? "en_US";
      const labels = PREVIEW_ACTION_LABELS[locale as keyof typeof PREVIEW_ACTION_LABELS] ?? PREVIEW_ACTION_LABELS.en;

      const setPreviewWidth = (key: string) => {
        const root = containerRef.current;
        if (!root) return;

        const reset = root.querySelector<HTMLElement>(".vditor-preview .vditor-reset");
        const width = key === "desktop" ? "auto" : key === "tablet" ? "780px" : "360px";
        if (reset) reset.style.width = width;

        root.querySelectorAll(".vditor-preview__action button").forEach((btn) => btn.classList.remove("vditor-preview__action--current"));
        const active = root.querySelector<HTMLElement>(`.vditor-preview__action button[data-type="${key}"]`);
        active?.classList.add("vditor-preview__action--current");
      };

      editor = new Vditor(containerRef.current, {
        value: valueRef.current,
        mode: "sv",
        height: "60vh",
        minHeight: 320,
        lang: vditorLang,
        cdn: "https://cdn.jsdelivr.net/npm/vditor@4.0.1",
        cache: { enable: false },
        toolbar: [
          "headings",
          "bold",
          "italic",
          "strike",
          "quote",
          "list",
          "ordered-list",
          "check",
          "link",
          "upload",
          "table",
          "code",
          "inline-code",
          "undo",
          "redo",
          "fullscreen",
        ],
        preview: {
          hljs: { enable: true, lineNumber: true },
          actions: [
            { key: "desktop", text: labels.desktop, click: () => setPreviewWidth("desktop") },
            { key: "tablet", text: labels.tablet, click: () => setPreviewWidth("tablet") },
            { key: "mobile", text: labels.mobile, click: () => setPreviewWidth("mobile") },
            ...(locale === "zh" ? (["mp-wechat", "zhihu"] as const) : []),
          ],
        },
        upload: {
          accept: "image/*",
          multiple: true,
          handler: async (files) => {
            const currentEditor = editorRef.current;
            if (!currentEditor) return null;

            const images = await Promise.all(
              files.map(
                (file) =>
                  new Promise<string>((resolve, reject) => {
                    const reader = new FileReader();
                    reader.onload = () => resolve(String(reader.result));
                    reader.onerror = () => reject(reader.error);
                    reader.readAsDataURL(file);
                  })
              )
            );

            images.forEach((dataUrl, index) => {
              const fileName = files[index]?.name || `image-${index + 1}`;
              currentEditor.insertValue(
                `![${fileName.replace(/[\\[\\]]/g, "")}](${dataUrl})\\n`,
                true
              );
            });
            return null;
          },
          error: (message) => {
            console.error("Vditor image upload failed:", message);
          },
        },
        input: (markdown) => {
          valueRef.current = markdown;
          onChangeRef.current(markdown);
        },
        after: () => {
          ready = true;
          if (cancelled) safeDestroy();
        },
      });
      editorRef.current = editor;
    });

    return () => {
      cancelled = true;
      safeDestroy();
    };
  }, []);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || editor.getValue() === value) return;
    editor.setValue(value);
    valueRef.current = value;
  }, [value]);

  return (
    <div
      ref={containerRef}
      aria-label={ariaLabel}
      className="min-h-[320px] w-full overflow-hidden bg-zinc-50 dark:bg-zinc-950"
    />
  );
}
