import {ARTICLES} from "@/lib/articles";
import {articleEvidence} from "@/lib/articleEvidence";
import {locales} from "@/i18n/config";
/** An incomplete or unreviewed new article must not silently become an indexed
 * translation. The publication build fails, rather than fabricating fallback
 * copy or hiding a low-value page from one crawler. */
export function assertEditorialAdmission(){
 for(const a of ARTICLES) for(const locale of locales){
  const localized=a[locale], ev=articleEvidence(a.slug,locale);
  if(!localized || !ev || !a.datePublished)throw Error("Review article before index publication: "+locale+"/"+a.slug);
  if(!localized.h1.trim() || !localized.intro.some(p=>p.trim()) || !localized.sections.length || localized.sections.some(s=>!s.h2.trim()||!s.body.some(p=>p.trim())))throw Error("Incomplete editorial content: "+locale+"/"+a.slug);
  if(locale!=="en"&&JSON.stringify(localized.sections)===JSON.stringify(a.en.sections))throw Error("English fallback cannot be indexed: "+locale+"/"+a.slug);
 }
}
