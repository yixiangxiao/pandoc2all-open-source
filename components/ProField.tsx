"use client";

/**
 * Pro 高级区单字段：标题 + 徽标（条目数/样式名/错误） + 提示 + 文本域 + 上传/清除按钮。
 * 引文（.bib/.json/.ris）与 CSL 样式在正向/反向转换器中复用。
 */
import { useRef } from "react";
import type { Dictionary } from "@/i18n/getDictionary";

export default function ProField({
  advanced,
  label,
  hint,
  placeholder,
  uploadLabel,
  accept,
  value,
  badge,
  note,
  link,
  onValue,
}: {
  advanced: Dictionary["options"]["advanced"];
  label: string;
  hint: string;
  placeholder: string;
  uploadLabel: string;
  accept: string;
  value: string;
  /** 覆盖默认的字符数徽标（bib 显示条目数、csl 显示样式名/错误） */
  badge?: { text: string; tone: "ok" | "error" };
  /** 琥珀色补充提示（如「仅填样式不生效」） */
  note?: string;
  /** 提示下方外链（如 Zotero 样式库） */
  link?: { href: string; label: string };
  onValue: (v: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const filled = value.trim().length > 0;
  const shownBadge =
    badge ??
    (filled
      ? {
          text: `${value.length.toLocaleString()} ${advanced.characters}`,
          tone: "ok" as const,
        }
      : undefined);
  return (
    <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-700">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          {label}
        </span>
        {shownBadge && (
          <span
            className={`max-w-[60%] truncate rounded-full px-2 py-0.5 text-xs font-medium ${
              shownBadge.tone === "ok"
                ? "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                : "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300"
            }`}
            title={shownBadge.text}
          >
            {shownBadge.text}
          </span>
        )}
      </div>
      <p className="mt-1 text-xs text-zinc-500">{hint}</p>
      {note && (
        <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">{note}</p>
      )}
      {link && (
        <a
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 inline-block text-xs text-blue-600 underline-offset-2 hover:underline dark:text-blue-400"
        >
          {link.label} ↗
        </a>
      )}
      <textarea
        className="mt-2 h-24 w-full resize-y rounded-lg border border-zinc-300 bg-white p-2.5 font-mono text-xs text-zinc-800 placeholder:text-zinc-400 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onValue(e.target.value)}
      />
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          className="rounded-md border border-zinc-300 px-2.5 py-1 text-xs font-medium text-zinc-600 hover:bg-zinc-50 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
          onClick={() => fileRef.current?.click()}
        >
          {uploadLabel}
        </button>
        {filled && (
          <button
            type="button"
            className="text-xs text-zinc-500 underline-offset-2 hover:underline dark:text-zinc-400"
            onClick={() => onValue("")}
          >
            {advanced.clear}
          </button>
        )}
        <input
          ref={fileRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) onValue(await f.text());
            e.target.value = "";
          }}
        />
      </div>
    </div>
  );
}
