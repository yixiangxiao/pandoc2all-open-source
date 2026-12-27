import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { getDictionary } from "@/i18n/getDictionary";
import { locales } from "@/i18n/config";
import { isLocale } from "@/i18n/localeUtils";
import { SITE_URL } from "@/lib/seo";
import { THEME_INIT_SCRIPT } from "@/lib/theme";
import "../globals.css";

const adsenseClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim();
const adsenseEnabled = process.env.NEXT_PUBLIC_ADS_ENABLED !== "false";

// 站点所有权验证：部署时设置 NEXT_PUBLIC_GOOGLE_VERIFICATION（Search Console
// 提供的 HTML tag content 值），未设置时该字段输出为 undefined、Next.js 自动省略
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_VERIFICATION,
  },
};

/** 静态导出：为每个语言生成 /en/ 与 /zh/ */
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function LocaleRootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);

  return (
    // suppressHydrationWarning：THEME_INIT_SCRIPT 会在水合前往 <html> 加 dark 类，
    // 这是 React 官方认可的主题脚本场景，仅压制本元素属性警告，不影响子元素
    <html lang={locale} className="h-full antialiased" suppressHydrationWarning>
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
        {/* Skip to content: WCAG 2.1 Level A — 键盘用户跳过导航直接到主内容 */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-blue-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
        >
          {dict.common.skipToContent}
        </a>
        <SiteHeader locale={locale} />
        {children}
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
