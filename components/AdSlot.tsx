"use client";

// 广告组件：只有 lib/ads.ts 里对应槽位配置到 ID 时才渲染 DOM。
// 未配置 → 返回 null（不占高度、不加载脚本、不发请求），对现有页面零影响。
// 约定：任何页面都不得把广告位放在 DropZone 之前或核心交互路径中间。
import { useEffect, useRef } from "react";
import { getAdConfig, type AdSlotName } from "@/lib/ads";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

// 模块级单例：AdSense loader 整个会话只注入一次
let loaderPromise: Promise<boolean> | null = null;

function loadAdsense(client: string): Promise<boolean> {
  if (loaderPromise) return loaderPromise;

  loaderPromise = new Promise<boolean>((resolve) => {
    if (document.querySelector("script[data-adsense-loader]")) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}`;
    script.dataset.adsenseLoader = "true";
    script.onload = () => resolve(true);
    script.onerror = () => {
      // 加载失败不阻塞页面；清空单例，下次挂载可重试
      loaderPromise = null;
      resolve(false);
    };
    document.head.appendChild(script);
  });

  return loaderPromise;
}

export default function AdSlot({
  slot,
  className = "",
}: {
  /** 广告位语义名，见 lib/ads.ts 的 AdSlotName */
  slot: AdSlotName;
  className?: string;
}) {
  const config = getAdConfig(slot);
  const pushed = useRef(false);

  useEffect(() => {
    if (!config) return;
    let cancelled = false;

    void loadAdsense(config.client).then((loaded) => {
      if (!loaded || cancelled || pushed.current) return;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushed.current = true;
      } catch {
        // AdSense 尚未就绪时忽略，避免异常冒泡影响工具主流程
      }
    });

    return () => {
      cancelled = true;
    };
  }, [config]);

  if (!config) return null;

  return (
    <div
      id={`ad-${slot}`}
      data-ad-slot={slot}
      className={className}
      // 预留最低高度，避免广告回填时把下方内容顶下去（CLS）
      style={{ minHeight: 90 }}
    >
      <ins
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={config.client}
        data-ad-slot={config.slotId}
        data-ad-format={config.format}
        data-full-width-responsive={config.responsive ? "true" : "false"}
      />
    </div>
  );
}
