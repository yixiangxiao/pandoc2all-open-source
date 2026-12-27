import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { locales } from "@/i18n/config";
import { isLocale } from "@/i18n/localeUtils";
import { wordLanding } from "@/i18n/wordLandings";
import { pageMetadata } from "@/lib/seo";
import { WordLanding } from "@/components/WordLanding";
import WordUtilityTool from "@/components/WordUtilityTool";
const slug="extract-word-images";
type Props={params:Promise<{locale:string}>};
export function generateStaticParams(){return locales.map(locale=>({locale}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{const {locale}=await params;if(!isLocale(locale))return {};const p=wordLanding(locale,slug);return pageMetadata(locale,"/"+locale+"/"+slug+"/",p.title,p.description);}
export default async function Page({params}:Props){const {locale}=await params;if(!isLocale(locale))notFound();return <WordLanding locale={locale} slug={slug}><WordUtilityTool locale={locale} kind="images"/></WordLanding>;}
