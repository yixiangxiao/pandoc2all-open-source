import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/ArticlePage";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ locale: string }>;
}

/** 静态导出无后端：联系页以 mailto 方式触达 */
const CONTACT_EMAIL = "support@wordtomarkdown.com";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const p = getDictionary(locale).legal.contact;
  return pageMetadata(locale, `/${locale}/contact/`, p.metaTitle, p.metaDescription);
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <ArticlePage
      entry={dict.legal.contact}
      locale={locale}
      slug="contact"
      back={dict.vs.back}
      ctaHref={`mailto:${CONTACT_EMAIL}`}
      dict={dict}
    />
  );
}
