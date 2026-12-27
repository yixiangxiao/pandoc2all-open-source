import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ComparePage from "@/components/ComparePage";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const e = getDictionary(locale).vs.pandoc;
  return pageMetadata(locale, `/${locale}/vs/pandoc/`, e.metaTitle, e.metaDescription);
}

export default async function VsPandocPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <ComparePage
      entry={dict.vs.pandoc}
      locale={locale}
      slug="vs/pandoc"
      back={dict.vs.back}
    />
  );
}
