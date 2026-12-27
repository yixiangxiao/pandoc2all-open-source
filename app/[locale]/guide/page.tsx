import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/ArticlePage";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const g = getDictionary(locale).guide;
  return pageMetadata(locale, `/${locale}/guide/`, g.metaTitle, g.metaDescription);
}

export default async function GuidePage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  const g = dict.guide;
  // guide 第 1–5 节是操作步骤；第 6 节 Troubleshooting、第 7 节 Privacy 不是步骤，排除
  const steps = g.sections.slice(0, 5).map((s) => ({
    name: s.h2.replace(/^\d+\.\s*/, ""),
    text: s.body.join(" "),
  }));
  return (
    <ArticlePage
      entry={g}
      locale={locale}
      slug="guide"
      back={dict.vs.back}
      dict={dict}
      howTo={{ name: g.h1, description: g.metaDescription, steps }}
    />
  );
}
