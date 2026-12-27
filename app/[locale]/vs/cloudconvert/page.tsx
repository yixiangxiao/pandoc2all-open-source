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
  const e = getDictionary(locale).vs.cloudconvert;
  return pageMetadata(
    locale,
    `/${locale}/vs/cloudconvert/`,
    e.metaTitle,
    e.metaDescription
  );
}

export default async function VsCloudConvertPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <ComparePage
      entry={dict.vs.cloudconvert}
      locale={locale}
      slug="vs/cloudconvert"
      back={dict.vs.back}
    />
  );
}
