import { ARTICLES, ARTICLE_GROUPS } from "@/lib/articles";
import { articleEvidence } from "@/lib/articleEvidence";
import { locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/getDictionary";

function validDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

/** Check the full collection before sitemap generation. Review repeated prose
 * at the source, leaving short labels and shared UI out of the comparison. */
export function assertEditorialAdmission() {
  const paragraphs = new Map<string, string>();
  const slugs = new Set<string>();
  for (const locale of locales) {
    const titles = getDictionary(locale).articles.topics;
    if (titles.length !== ARTICLE_GROUPS.length || titles.some(t => !t.trim())) {
      throw Error("Missing article topic in " + locale);
    }
  }
  for (const a of ARTICLES) {
    if (slugs.has(a.slug)) throw Error("Duplicate article slug: " + a.slug);
    slugs.add(a.slug);
    if (!validDate(a.datePublished) || (a.dateModified !== undefined &&
        (!validDate(a.dateModified) || a.dateModified < a.datePublished))) {
      throw Error("Check publication dates: " + a.slug);
    }
    for (const locale of locales) {
      const page = locale + "/" + a.slug;
      const entry = a[locale], ev = articleEvidence(a.slug, locale);
      if (!entry || !ev?.text?.trim() || !ev.files.length || !ev.reference.startsWith("https://")) {
        throw Error("Missing translation, exercise or source: " + page);
      }
      if (![entry.h1, entry.metaTitle, entry.metaDescription, entry.linkTitle, entry.cta].every(t => t?.trim()) ||
          !entry.intro.length || !entry.sections.length || entry.sections.some(s => !s.h2.trim() || !s.body.length)) {
        throw Error("Incomplete editorial content: " + page);
      }
      if (locale !== "en" && (JSON.stringify(entry.sections) === JSON.stringify(a.en.sections) ||
          ev.text === articleEvidence(a.slug, "en")?.text)) {
        throw Error("English fallback cannot be indexed: " + page);
      }
      for (const text of [...entry.intro, ...entry.sections.flatMap(s => s.body)]) {
        const normalized = text.trim().replace(/\s+/g, " ");
        if (!normalized) throw Error("Empty paragraph: " + page);
        if (normalized.length < 40) continue;
        const previous = paragraphs.get(normalized);
        if (previous) throw Error("Repeated paragraph in " + page + " and " + previous + ": " + normalized.slice(0, 60));
        paragraphs.set(normalized, page);
      }
    }
  }
}
