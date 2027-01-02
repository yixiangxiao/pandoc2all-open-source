import { Fragment } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/getDictionary";

// A static document under public/, served without an App Router payload.
export const LICENSE_DOCUMENT = "/open-source/";

const SOURCE_LABELS: Record<Locale, string> = {
  "en": "Open-source licenses / Source code",
  "zh": "开源许可与源代码",
  "de": "Open-Source-Lizenzen und Quellcode",
  "es": "Licencias de código abierto y código fuente",
  "ja": "オープンソースライセンス・ソースコード",
  "fr": "Licences libres et code source"
};

/** 法律页导航（footer 复用）：privacy / terms / about / contact */
export default function LegalLinks({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const base = `/${locale}/`;
  const items = [
    { href: `${base}privacy/`, label: dict.legal.privacy.linkTitle },
    { href: `${base}terms/`, label: dict.legal.terms.linkTitle },
    { href: `${base}about/`, label: dict.legal.about.linkTitle },
    { href: `${base}contact/`, label: dict.legal.contact.linkTitle },
  ];
  return (
    <>
      {items.map((it, i) => (
        <Fragment key={it.href}>
          {i > 0 && <span aria-hidden="true">·</span>}
          <Link
            href={it.href}
            className="underline-offset-2 hover:text-zinc-600 hover:underline dark:hover:text-zinc-200"
          >
            {it.label}
          </Link>
        </Fragment>
      ))}
      <span aria-hidden="true">·</span>
      <a href={LICENSE_DOCUMENT} className="underline-offset-2 hover:text-zinc-600 hover:underline dark:hover:text-zinc-200">
        {SOURCE_LABELS[locale]}
      </a>
    </>
  );
}
