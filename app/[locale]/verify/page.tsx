import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/ArticlePage";
import NetworkOriginCheck from "@/components/NetworkOriginCheck";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata } from "@/lib/seo";

interface Props {
  params: Promise<{ locale: string }>;
}

export const dynamic = "force-static";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const p = getDictionary(locale).verify;
  return pageMetadata(locale, `/${locale}/verify/`, p.metaTitle, p.metaDescription);
}

/** 可验证本地页：自查步骤 + 本站全部网络请求清单 + 引擎来源 + 诚实局限 */
export default async function VerifyPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDictionary(locale);
  return (
    <ArticlePage
      entry={dict.verify}
      locale={locale}
      slug="verify"
      back={dict.vs.back}
      ctaHref={`/${locale}/pandoc/`}
      dict={dict}
      topSlot={<NetworkOriginCheck labels={dict.verify.meter} />}
    />
  );
}
