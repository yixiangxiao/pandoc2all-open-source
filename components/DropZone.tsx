"use client";

import { useCallback, useRef, useState } from "react";
import type { Dictionary } from "@/i18n/getDictionary";

interface Props {
  dict: Dictionary;
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  /** 文件选择器 accept 属性（必传，由调用方按支持的格式决定） */
  accept: string;
  /** 标题/提示文案覆盖（缺省 = dict.dropzone 文案） */
  title?: string;
  hint?: string;
}

export default function DropZone({ dict, onFiles, disabled, accept, title, hint }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const dragDepth = useRef(0);

  const titleText = title ?? dict.dropzone.title;
  const hintText = hint ?? dict.dropzone.hint;

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      dragDepth.current = 0;
      setDragActive(false);
      if (disabled) return;
      const files = Array.from(e.dataTransfer.files ?? []);
      if (files.length > 0) onFiles(files);
    },
    [onFiles, disabled]
  );

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-label={titleText}
      aria-disabled={disabled}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && !disabled) {
          e.preventDefault();
          inputRef.current?.click();
        }
      }}
      onDragEnter={(e) => {
        e.preventDefault();
        if (disabled) return;
        dragDepth.current++;
        setDragActive(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (disabled) e.dataTransfer.dropEffect = "none";
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        if (--dragDepth.current <= 0) {
          dragDepth.current = 0;
          setDragActive(false);
        }
      }}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
        dragActive
          ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30"
          : "border-zinc-300 bg-zinc-50 hover:border-blue-400 hover:bg-blue-50/50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800/60"
      } ${disabled ? "pointer-events-none opacity-60" : ""}`}
    >
      <svg
        className="h-10 w-10 text-blue-500"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
        />
      </svg>
      <p className="text-lg font-semibold">
        {dragActive ? dict.dropzone.dragActive : titleText}
      </p>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        {hintText}
      </p>
      <p className="text-xs text-zinc-400 dark:text-zinc-500">
        {dict.dropzone.pasteHint}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          if (disabled) return;
          const files = Array.from(e.target.files ?? []);
          if (files.length > 0) onFiles(files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
