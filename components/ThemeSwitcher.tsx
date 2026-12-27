"use client";

import { useSyncExternalStore } from "react";
import type { Dictionary } from "@/i18n/getDictionary";

type Theme = "system" | "light" | "dark";

/* ---- 主题外部存储（模块级单例） ---- */

let current: Theme | null = null;
const listeners = new Set<() => void>();

function applyTheme(theme: Theme): void {
  const dark =
    theme === "dark" ||
    (theme === "system" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

function getCurrent(): Theme {
  if (current === null) {
    const stored = localStorage.getItem("theme");
    current =
      stored === "light" || stored === "dark" || stored === "system"
        ? stored
        : "system";
  }
  return current;
}

function setTheme(next: Theme): void {
  current = next;
  localStorage.setItem("theme", next);
  applyTheme(next);
  for (const l of listeners) l();
}

function subscribeTheme(onChange: () => void): () => void {
  listeners.add(onChange);
  // 跟随系统时，系统偏好变化也要刷新
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onMq = () => {
    if (getCurrent() === "system") {
      applyTheme("system");
      onChange();
    }
  };
  mq.addEventListener("change", onMq);
  return () => {
    listeners.delete(onChange);
    mq.removeEventListener("change", onMq);
  };
}

/** 水合门禁：SSR 渲染占位，客户端水合后再渲染真实按钮，避免属性不匹配警告 */
function useMounted(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

const ICONS: Record<Theme, React.ReactNode> = {
  system: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25"
    />
  ),
  light: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z"
    />
  ),
  dark: (
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z"
    />
  ),
};

/** 全局主题切换：浅色 / 深色 / 跟随系统，localStorage 持久化 */
export default function ThemeSwitcher({ dict }: { dict: Dictionary }) {
  const mounted = useMounted();
  const theme = useSyncExternalStore(
    subscribeTheme,
    getCurrent,
    () => "system"
  );

  if (!mounted) {
    // 与真实控件同尺寸的占位，避免布局跳动
    return (
      <div
        aria-hidden="true"
        className="flex items-center rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-700"
      >
        <span className="block h-7 w-[86px]" />
      </div>
    );
  }

  const options: Array<{ value: Theme; label: string }> = [
    { value: "system", label: dict.theme.system },
    { value: "light", label: dict.theme.light },
    { value: "dark", label: dict.theme.dark },
  ];

  return (
    <div
      role="group"
      aria-label={dict.theme.label}
      className="flex items-center rounded-lg border border-zinc-200 p-0.5 dark:border-zinc-700"
    >
      {options.map(({ value, label }) => (
        <button
          key={value}
          title={label}
          aria-label={label}
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
          className={`rounded-md p-1.5 transition-colors ${
            theme === value
              ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-700 dark:text-zinc-100"
              : "text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
          }`}
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            {ICONS[value]}
          </svg>
        </button>
      ))}
    </div>
  );
}
