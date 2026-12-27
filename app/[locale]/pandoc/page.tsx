import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PandocToolPage from "@/components/PandocToolPage";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const e = getDictionary(locale).pandocConverter;
  return pageMetadata(
    locale,
    `/${locale}/pandoc/`,
    e.meta.title,
    e.meta.description
  );
}

// 静态导出下服务端不能访问 searchParams（会阻断预渲染直接 500）。
// 着陆页 CTA 的 ?output=xxx 预设由客户端 PandocConverterTool 挂载时自行读取。
export default async function PandocPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return <PandocToolPage locale={locale} />;
}
