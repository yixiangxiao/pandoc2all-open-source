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
  const p = getDictionary(locale).legal.privacy;
  return pageMetadata(locale, `/${locale}/privacy/`, p.metaTitle, p.metaDescription);
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <ArticlePage
      entry={dict.legal.privacy}
      locale={locale}
      slug="privacy"
      back={dict.vs.back}
      dict={dict}
    />
  );
}
