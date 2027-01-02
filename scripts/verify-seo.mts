// Run after `npm run build`: verify the actual crawlable static export.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createRequire } from "node:module";
import type { MetadataRoute } from "next";
import { locales } from "../i18n/config";
import { getDictionary } from "../i18n/getDictionary";
import { buildRootMetadata, BUILD_DATE, SITE_URL } from "../lib/seo";
import { staticPageLastmod } from "../lib/seo/sitemapLastmod";
import { getArticleBySlug } from "../lib/articles";

assert.equal(buildRootMetadata(getDictionary("en")).alternates?.canonical, "/en/");
// A maintained page may receive a new lastmod. Assert the invariants, not obsolete calendar dates.
for (const locale of locales) {
  for (const slug of ["guide/", "pdf-to-html/"]) {
    const date = staticPageLastmod(`/${locale}/${slug}`);
    assert.notEqual(date, BUILD_DATE, "registered date must not fall back to the build");
    assert.equal(date.toISOString(), staticPageLastmod(`/${slug}`).toISOString());
  }
  assert.notEqual(staticPageLastmod(`/${locale}/`), BUILD_DATE);
}
// The repo is CommonJS; require the Next route without ESM default interop.
const sitemap = createRequire(import.meta.url)("../app/sitemap.ts").default as () => MetadataRoute.Sitemap;
const entries = sitemap();
assert.equal(new Set(entries.map((entry) => entry.url)).size, entries.length, "Duplicate sitemap URLs");
for (const entry of entries) {
  assert.notEqual(entry.lastModified, BUILD_DATE, `${entry.url}: registered lastmod, no build-date fallback`);
  const path = new URL(entry.url).pathname;
  const html = readFileSync(join(process.cwd(), "out", path.slice(1), "index.html"), "utf8");
  const links = html.match(/<link\b[^>]*>/g) ?? [];
  const canonicals = links.filter((tag) => tag.includes('rel="canonical"'));
  assert.equal(canonicals.length, 1, `${path}: exactly one canonical`);
  assert.ok(canonicals[0].includes(`href="${entry.url}"`), `${path}: self-referencing canonical`);
  assert.match(html, /<title>[^<]+<\/title>/, `${path}: nonempty title`);
  assert.match(html, /<meta name="description" content="[^"]+"/, `${path}: description`);
  assert.ok(!/<meta name="robots" content="[^"]*noindex/.test(html), `${path}: indexable`);
  for (const [language, url] of Object.entries(entry.alternates?.languages ?? {})) {
    assert.ok(links.some((tag) => tag.includes(`hrefLang="${language}"`) && tag.includes(`href="${url}"`)), `${path}: ${language} hreflang matches sitemap`);
  }
  const article = path.includes("/articles/") && !path.endsWith("/articles/");
  const schemas = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), m => JSON.parse(m[1]));
  const story = schemas.find(item => item["@type"] === "Article");
  if (article || path.endsWith("/guide/") || path.includes("/vs/")) {
    assert.ok(story, path + " missing Article");
    const date = new Date(entry.lastModified!).toISOString().slice(0, 10);
    assert.equal(story.dateModified, date, path + " editorial revision");
    assert.ok(html.includes('<time dateTime="' + date + '"') || html.includes('<time datetime="' + date + '"'), path + " visible date");
    const published = article ? getArticleBySlug(path.split("/")[3])!.datePublished : undefined;
    assert.equal(story.datePublished, published, path + " genuine publication date");
  } else if (/\/(?:about|contact|terms|privacy|verify)\/$/.test(path)) {
    assert.equal(story, undefined, path + " should not present as an article");
  }
  if (article || path.endsWith("/guide/")) {
    assert.ok(html.includes('property="og:type" content="article"'), `${path}: article Open Graph type`);
  } else if (/\/(?:to-markdown|to-html|pdf-to-html)\/$/.test(path)) {
    assert.ok(html.includes('property="og:type" content="website"'), `${path}: tool Open Graph type`);
  }
}

const xml = readFileSync(join(process.cwd(), "out", "sitemap.xml"), "utf8");
const exportedUrls = Array.from(xml.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
// Check the XML date against the source for every URL, including independently
// localized pages. A freshly built page must not silently reset its lastmod.
for (const entry of entries) {
  const block = xml.split("<url>").find(part => part.includes(`<loc>${entry.url}</loc>`));
  assert.ok(block, `${entry.url}: sitemap entry`);
  const lastmod = block.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
  assert.ok(lastmod, `${entry.url}: exported lastmod`);
  assert.equal(new Date(lastmod).toISOString(), new Date(entry.lastModified!).toISOString());
}
const exportedUrlSet = new Set(exportedUrls);
assert.equal(exportedUrlSet.size, exportedUrls.length, "Duplicate URLs in exported sitemap");
assert.equal(exportedUrls.length, entries.length, "Exported sitemap URL count");
assert.ok(!exportedUrlSet.has(`${SITE_URL}/`), "Redirect root excluded from sitemap");
for (const entry of entries) {
  assert.ok(exportedUrlSet.has(entry.url), `${entry.url}: missing <loc> in exported sitemap`);
}
for (const locale of locales) {
  const guideUrl = `${SITE_URL}/${locale}/guide/`;
  assert.ok(exportedUrlSet.has(guideUrl), `${guideUrl}: localized guide missing from exported sitemap`);
}
// Vercel handles redirects for the static export. Each legacy URL must have
// a single permanent destination, and none may target an unindexed or missing page.
const config = JSON.parse(readFileSync("vercel.json", "utf8"));
const legacy = ["/", "/index.html", "/pdf-to-docx/", "/markdown-to-pdf/", "/vs/pandoc/", "/to-html/", "/to-markdown/", "/pdf-to-html/", "/verify/", "/pandoc/"];
for (const source of legacy) {
  const rules = config.redirects.filter((rule: {source: string}) => rule.source === source);
  assert.equal(rules.length, 1, `${source}: exactly one redirect`);
  const expected = source === "/" || source === "/index.html" ? "/en/" : `/en${source}`;
  assert.equal(rules[0].destination, expected);
  assert.equal(rules[0].permanent, true);
  assert.ok(exportedUrlSet.has(SITE_URL + expected));
  assert.ok(!exportedUrlSet.has(SITE_URL + source), "do not submit redirects to the sitemap");
}
console.log(`SEO verified: ${entries.length} exported pages, canonical URLs, hreflang, metadata and stable lastmod dates.`);
