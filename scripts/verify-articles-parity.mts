// 文章多语言结构奇偶校验：每篇文章的 de/es/ja/fr 必须与 en 结构完全一致
// （键集合、intro 段数、sections 数量与顺序、每节 body 段数），且字段非空。
// 运行：npx tsx scripts/verify-articles-parity.mts
import { ARTICLES } from "../lib/articles/index";

const LOCALES = ["zh", "de", "es", "ja", "fr"] as const;
const REQUIRED_KEYS = [
  "linkTitle",
  "metaTitle",
  "metaDescription",
  "h1",
  "intro",
  "sections",
  "cta",
] as const;

type Section = { h2: string; body: string[] };
type Content = {
  linkTitle: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string[];
  sections: Section[];
  cta: string;
};

let errors = 0;
let warnings = 0;

function fail(msg: string) {
  errors++;
  console.error(`  ERROR ${msg}`);
}
function warn(msg: string) {
  warnings++;
  console.warn(`  WARN  ${msg}`);
}

function checkContent(slug: string, locale: string, c: unknown): void {
  const tag = `${slug}[${locale}]`;
  if (typeof c !== "object" || c === null) {
    fail(`${tag}: not an object`);
    return;
  }
  const obj = c as Record<string, unknown>;
  for (const key of REQUIRED_KEYS) {
    if (!(key in obj)) fail(`${tag}: missing key "${key}"`);
  }
  const extra = Object.keys(obj).filter(
    (k) => !REQUIRED_KEYS.includes(k as (typeof REQUIRED_KEYS)[number])
  );
  if (extra.length) fail(`${tag}: extra keys ${extra.join(",")}`);

  const content = obj as unknown as Content;
  for (const field of ["linkTitle", "metaTitle", "metaDescription", "h1", "cta"] as const) {
    if (typeof content[field] !== "string" || !content[field].trim()) {
      fail(`${tag}: ${field} empty or not string`);
    }
  }
  if (!Array.isArray(content.intro) || content.intro.some((p) => !p?.trim())) {
    fail(`${tag}: intro not a non-empty string array`);
  }
  if (!Array.isArray(content.sections)) {
    fail(`${tag}: sections not an array`);
  } else {
    content.sections.forEach((s, i) => {
      if (!s?.h2?.trim()) fail(`${tag}: section[${i}].h2 empty`);
      if (!Array.isArray(s?.body) || s.body.some((p) => !p?.trim())) {
        fail(`${tag}: section[${i}].body not a non-empty string array`);
      }
    });
  }

  // SEO 长度（拉丁语系按 120–160；CJK 信息密度高，仅 warn 下限放宽）
  const t = content.metaTitle?.length ?? 0;
  const d = content.metaDescription?.length ?? 0;
  if (t > 60) warn(`${tag}: metaTitle ${t} chars > 60`);
  if (locale === "ja" || locale === "zh") {
    // CJK 单字宽度约为拉丁字母两倍，Google 摘要按像素截断（CJK 约 78 字上限），下限 55 已是合理区间
    if (d < 55 || d > 170) warn(`${tag}: metaDescription ${d} chars outside 55–170`);
  } else if (d < 120 || d > 160) {
    warn(`${tag}: metaDescription ${d} chars outside 120–160`);
  }
}

function compareToEn(slug: string, locale: string, en: Content, c: Content): void {
  const tag = `${slug}[${locale}]`;
  if (c.intro.length !== en.intro.length) {
    fail(`${tag}: intro ${c.intro.length} != en ${en.intro.length}`);
  }
  if (c.sections.length !== en.sections.length) {
    fail(`${tag}: sections ${c.sections.length} != en ${en.sections.length}`);
    return;
  }
  c.sections.forEach((s, i) => {
    if (s.body.length !== en.sections[i].body.length) {
      fail(
        `${tag}: section[${i}].body ${s.body.length} != en ${en.sections[i].body.length}`
      );
    }
  });
}

console.log(`Checking ${ARTICLES.length} articles x ${LOCALES.length} locales...`);
for (const article of ARTICLES) {
  const slug = article.slug;
  const en = article.en as Content;
  checkContent(slug, "en", en);
  const record = article as unknown as Record<string, unknown>;
  for (const locale of LOCALES) {
    const c = record[locale];
    if (c === undefined) {
      fail(`${slug}[${locale}]: locale missing`);
      continue;
    }
    checkContent(slug, locale, c);
    compareToEn(slug, locale, en, c as Content);
  }
}

console.log(
  errors === 0
    ? `\nPASS: structure identical (${warnings} warning(s))`
    : `\nFAIL: ${errors} error(s), ${warnings} warning(s)`
);
process.exit(errors === 0 ? 0 : 1);
