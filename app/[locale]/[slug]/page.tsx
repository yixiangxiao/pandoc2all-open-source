import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TargetToolPage from "@/components/TargetToolPage";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/localeUtils";
import { pageMetadata, localePath } from "@/lib/seo";
import {
  PDF_LANDING_PAGE,
  PDF_TARGET_LANDING_PAGES,
  SCENARIO_LANDING_PAGES,
  TARGET_LANDING_PAGES,
  XLSX_LANDING_PAGE,
  targetFromSlug,
} from "@/lib/converter/pandocFormats";
import { locales } from "@/i18n/config";

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

// output:export 下必须显式静态化 + generateStaticParams
export const dynamic = "force-static";

export async function generateStaticParams() {
  return locales.flatMap((locale) => [
    ...TARGET_LANDING_PAGES.map((p) => ({ locale, slug: p.slug })),
    { locale, slug: PDF_LANDING_PAGE.slug },
    { locale, slug: XLSX_LANDING_PAGE.slug },
    ...PDF_TARGET_LANDING_PAGES.map((p) => ({ locale, slug: p.slug })),
    ...SCENARIO_LANDING_PAGES.map((p) => ({ locale, slug: p.slug })),
  ]);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const dict = getDictionary(locale);

  // PDF 着陆页（pdf-inspector 引擎，字典 pdfPage）
  if (slug === PDF_LANDING_PAGE.slug) {
    const pg = dict.pdfPage;
    return pageMetadata(locale, `/${locale}/${slug}/`, pg.meta.title, pg.meta.description);
  }

  // Excel 着陆页（SheetJS 引擎，字典 xlsxPage）
  if (slug === XLSX_LANDING_PAGE.slug) {
    const pg = dict.xlsxPage;
    return pageMetadata(locale, `/${locale}/${slug}/`, pg.meta.title, pg.meta.description);
  }

  // PDF → docx / html 着陆页（pdf-inspector → pandoc 串联）
  const pdfTarget = PDF_TARGET_LANDING_PAGES.find((p) => p.slug === slug);
  if (pdfTarget) {
    const pg = pdfTarget.dictKey === "pdfDocxPage" ? dict.pdfDocxPage : dict.pdfHtmlPage;
    return pageMetadata(locale, `/${locale}/${slug}/`, pg.meta.title, pg.meta.description);
  }

  // 场景着陆页（AI 对话 / 简历 / 报告 → PDF）
  const scenario = SCENARIO_LANDING_PAGES.find((p) => p.slug === slug);
  if (scenario) {
    const pg = dict.scenarioPages[scenario.slug];
    return pageMetadata(locale, `/${locale}/${slug}/`, pg.meta.title, pg.meta.description);
  }

  const format = targetFromSlug(slug);
  if (!format) return {};
  const pg = dict.targetPages[format];
  return pageMetadata(locale, `/${locale}/${slug}/`, pg.meta.title, pg.meta.description);
}

export default async function TargetLandingPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const dict = getDictionary(locale);

  // PDF 着陆页：复用 TargetToolPage，字典内容来自 pdfPage，
  // CTA 跳到 /pandoc/?output=markdown（PDF 由 pdf-inspector 引擎在转换器内处理）
  if (slug === PDF_LANDING_PAGE.slug) {
    return (
      <TargetToolPage
        locale={locale}
        format="markdown"
        slug={slug}
        pg={dict.pdfPage}
        ctaFormat="markdown"
        engine="pdf-inspector"
      />
    );
  }

  // Excel 着陆页：SheetJS 引擎，CTA 跳到 /pandoc/?output=markdown
  if (slug === XLSX_LANDING_PAGE.slug) {
    return (
      <TargetToolPage
        locale={locale}
        format="markdown"
        slug={slug}
        pg={dict.xlsxPage}
        ctaFormat="markdown"
        engine="sheetjs"
      />
    );
  }

  // PDF → docx / html：CTA 预设对应输出格式，引擎同为 pdf-inspector
  const pdfTarget = PDF_TARGET_LANDING_PAGES.find((p) => p.slug === slug);
  if (pdfTarget) {
    const pg = pdfTarget.dictKey === "pdfDocxPage" ? dict.pdfDocxPage : dict.pdfHtmlPage;
    return (
      <TargetToolPage
        locale={locale}
        format={pdfTarget.format}
        slug={slug}
        pg={pg}
        ctaFormat={pdfTarget.format}
        engine="pdf-inspector"
      />
    );
  }

  // 场景着陆页：按 pipeline 决定 CTA 去向
  const scenario = SCENARIO_LANDING_PAGES.find((p) => p.slug === slug);
  if (scenario) {
    // Markdown 文本 → PDF：打印管线（支持 Paste），无引擎徽标
    if (scenario.pipeline === "print") {
      return (
        <TargetToolPage
          locale={locale}
          format="markdown"
          slug={slug}
          pg={dict.scenarioPages[scenario.slug]}
          ctaHref={`${localePath(locale)}markdown-to-pdf/#paste-markdown`}
          ctaHint={dict.common.ctaHintPrint}
          badge={null}
        />
      );
    }
    // Word 文档 → Markdown：跳 Pandoc 引擎页，默认 Pandoc 徽标
    return (
      <TargetToolPage
        locale={locale}
        format="markdown"
        slug={slug}
        pg={dict.scenarioPages[scenario.slug]}
        ctaFormat="markdown"
      />
    );
  }

  const format = targetFromSlug(slug);
  if (!format) notFound();
  return <TargetToolPage locale={locale} format={format} slug={slug} />;
}
