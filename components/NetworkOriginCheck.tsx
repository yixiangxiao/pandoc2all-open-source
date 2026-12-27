"use client";

import { useSyncExternalStore } from "react";

/** 来源统计：同一 origin 的请求数与是否跨域 */
interface OriginStat {
  origin: string;
  count: number;
  cross: boolean;
}

/** 自清零点以来的新增请求数；null = 尚未清零（此时显示累计值） */
interface SinceReset {
  same: number;
  cross: number;
}

interface MeterState {
  /** 本页加载至今的累计统计 */
  stats: OriginStat[];
  /** 清零后的增量；未清零时为 null */
  sinceReset: SinceReset | null;
}

const EMPTY_STATE: MeterState = { stats: [], sinceReset: null };

/** 清零基线：origin → 清零那一刻已计入的请求数 */
let baseline: Map<string, number> | null = null;

/** 上一次快照缓存：React 要求 getSnapshot 在无变化时返回同一引用 */
let state: MeterState = EMPTY_STATE;
let stateKey = "";
const listeners = new Set<() => void>();

/** 读取当前页已加载资源（PerformanceResourceTiming），按来源分组 */
function collectStats(): OriginStat[] {
  const entries = performance.getEntriesByType(
    "resource"
  ) as PerformanceResourceTiming[];
  const map = new Map<string, OriginStat>();
  for (const e of entries) {
    let origin = e.name;
    try {
      origin = new URL(e.name).origin;
    } catch {
      // 非标准 URL：按原样分组
    }
    const prev = map.get(origin);
    if (prev) prev.count += 1;
    else map.set(origin, { origin, count: 1, cross: origin !== location.origin });
  }
  // 跨域的排前面：需要用户注意的就是它们
  return [...map.values()].sort((a, b) => Number(b.cross) - Number(a.cross));
}

/** 依当前基线算增量；新出现的来源整份计入增量 */
function diffFromBaseline(stats: OriginStat[]): SinceReset | null {
  if (!baseline) return null;
  let same = 0;
  let cross = 0;
  for (const s of stats) {
    const delta = s.count - (baseline.get(s.origin) ?? 0);
    if (delta <= 0) continue;
    if (s.cross) cross += delta;
    else same += delta;
  }
  return { same, cross };
}

function readState(): MeterState {
  const stats = collectStats();
  const sinceReset = diffFromBaseline(stats);
  const key = `${stats.map((s) => `${s.origin}x${s.count}`).join("|")}::${sinceReset ? `${sinceReset.same}/${sinceReset.cross}` : "cum"}`;
  if (key !== stateKey) {
    stateKey = key;
    state = { stats, sinceReset };
  }
  return state;
}

function getSnapshot(): MeterState {
  return readState();
}

function getServerSnapshot(): MeterState {
  return EMPTY_STATE;
}

/** 新资源加载时通知；buffered 让订阅前的既有请求也补发一次 */
function subscribe(onChange: () => void) {
  listeners.add(onChange);
  let po: PerformanceObserver | null = null;
  try {
    po = new PerformanceObserver(() => onChange());
    po.observe({ type: "resource", buffered: true });
  } catch {
    po?.disconnect();
    po = null;
  }
  return () => {
    listeners.delete(onChange);
    po?.disconnect();
  };
}

/** 清零：把当前各来源的计数记为基线，此后数字只反映新增请求 */
function resetBaseline() {
  baseline = new Map(collectStats().map((s) => [s.origin, s.count]));
  readState();
  listeners.forEach((l) => l());
}

interface Props {
  labels: {
    title: string;
    sameOrigin: string;
    crossOrigin: string;
    listTitle: string;
    none: string;
    reset: string;
    scopeCumulative: string;
    scopeSinceReset: string;
    cumulative: string;
    note: string;
  };
}

/**
 * verify 页的实时自检：把当前页面已加载资源按来源分组，统计跨域请求。
 *
 * 两种口径：
 * - 默认 = 本页加载至今的累计值；
 * - 点击清零后 = 只统计清零之后新增的请求，同时仍保留一行本页累计值。
 *
 * 数据来自 PerformanceResourceTiming（主线程可见的请求）。
 * ⚠️ Worker 内部发起的请求（pandoc/pdf-inspector 的 wasm、tesseract 的语言包）
 * 不会出现在这里 —— 组件内已明确提示用户改用 DevTools Network 看完整列表。
 */
export default function NetworkOriginCheck({ labels }: Props) {
  const { stats, sinceReset } = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const totalSame = stats.reduce((n, s) => n + (s.cross ? 0 : s.count), 0);
  const totalCross = stats.reduce((n, s) => n + (s.cross ? s.count : 0), 0);
  const shown = sinceReset ?? { same: totalSame, cross: totalCross };

  return (
    <aside className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
      <h2 className="text-base font-bold tracking-tight">{labels.title}</h2>

      <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
        {sinceReset ? labels.scopeSinceReset : labels.scopeCumulative}
      </p>

      <dl className="mt-2 flex flex-wrap gap-6">
        <div>
          <dt className="text-xs text-zinc-500 dark:text-zinc-400">
            {labels.sameOrigin}
          </dt>
          <dd className="text-2xl font-bold tabular-nums">{shown.same}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500 dark:text-zinc-400">
            {labels.crossOrigin}
          </dt>
          <dd className="text-2xl font-bold tabular-nums">
            <span className={shown.cross > 0 ? "text-amber-600" : "text-emerald-600"}>
              {shown.cross}
            </span>
          </dd>
        </div>
      </dl>

      {sinceReset && (
        <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
          {labels.cumulative}: {labels.sameOrigin} {totalSame} · {labels.crossOrigin}{" "}
          {totalCross}
        </p>
      )}

      <p className="mt-3 text-xs text-zinc-500 dark:text-zinc-400">
        {labels.listTitle}:{" "}
        <span className="font-mono">
          {stats.map((s) => `${s.origin} ×${s.count}`).join(" · ") || "—"}
        </span>
      </p>

      {totalCross === 0 && (
        <p className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
          {labels.none}
        </p>
      )}

      <div className="mt-3 flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
        <p className="min-w-0 text-xs text-zinc-500 dark:text-zinc-400">{labels.note}</p>
        <button
          type="button"
          onClick={resetBaseline}
          className="max-w-full shrink-0 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          {labels.reset}
        </button>
      </div>
    </aside>
  );
}
