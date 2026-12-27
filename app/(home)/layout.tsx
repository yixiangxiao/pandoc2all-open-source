import type { Metadata } from "next";
import Script from "next/script";
import { SITE_URL, buildRootMetadata } from "@/lib/seo";
import { getDictionary } from "@/i18n/getDictionary";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "../globals.css";

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const adsenseEnabled = process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";

export const metadata: Metadata = {
  ...buildRootMetadata(getDictionary("en")),
  metadataBase: new URL(SITE_URL),
};

/**
 * 根路径 / 的根布局（多根布局模式）。
 * / 输出英文内容 + x-default hreflang，canonical 指向 /en/。
 */
export default function HomeRootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* 水合前应用主题类，避免深浅色闪烁 */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {/* AdSense 验证代码段：生产构建时注入到每个页面 <head>，供 Google 提审校验
            网站所有权。data-adsense-loader 与 AdSlot.tsx 的去重查询一致，避免
            审核通过后展示广告时重复加载同一脚本。 */}
        {process.env.NODE_ENV === "production" && adsenseClient && adsenseEnabled && (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient ?? "")}`}
            crossOrigin="anonymous"
            data-adsense-loader="true"
            strategy="beforeInteractive"
          />
        )}
      </head>
      <body className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
