import type { ConvertOptions } from "@/lib/types";
import copy from "@/i18n/workflowExamples.json";

export const FORWARD_TASKS = ["to-html","to-rst","to-latex","pdf-to-markdown","pdf-to-docx","pdf-to-html","excel-to-markdown","word-to-obsidian","word-to-notion","word-to-github-readme","word-to-hugo"] as const;
export const PRINT_TASKS = ["chatgpt-to-pdf","claude-to-pdf","resume-to-pdf","report-to-pdf"] as const;
type Language = keyof typeof copy;
export const qualityCopy = (locale?: string) => copy[locale && Object.hasOwn(copy,locale) ? locale as Language : "en"];
export const taskLanguage = (locale?:string) => locale && Object.hasOwn(copy,locale) ? locale : "en";
export const isPrintTask = (slug: string) => (PRINT_TASKS as readonly string[]).includes(slug);
export function forwardTask(slug:string, locale?:string): null | { file:string; accept:string; options:Partial<ConvertOptions>; note:string; index:number; } {
  const index=(FORWARD_TASKS as readonly string[]).indexOf(slug);
  if(index < 0) return null;
  const lang=taskLanguage(locale);
  const file=slug.startsWith("pdf-")?"order-text.pdf":slug==="excel-to-markdown"?"order.xlsx":slug.startsWith("word-to-")?`workflow-${lang}.docx`:`stock-${lang}.docx`;
  const accept=slug.startsWith("pdf-")?".pdf":slug==="excel-to-markdown"?".xlsx,.xls":slug.startsWith("word-to-")?".docx":"";
  const options:Partial<ConvertOptions> = slug==="to-html" || slug==="pdf-to-html" ? {outputFormat:"html",htmlStructure:"full",htmlAppearance:"reading"} :
    slug==="to-rst"?{outputFormat:"rst"}:slug==="to-latex"?{outputFormat:"latex"}:
    slug==="pdf-to-docx"?{outputFormat:"docx"}:
    slug==="excel-to-markdown"?{outputFormat:"markdown",xlsxSheetMode:"all",gfm:true}:
    slug==="word-to-hugo"?{outputFormat:"markdown",gfm:true,frontMatter:true,imageMode:"zip"}:
    slug==="word-to-obsidian"?{outputFormat:"markdown",headingStyle:"atx",frontMatter:false,imageMode:"zip"}:
    slug==="word-to-notion"?{outputFormat:"markdown",headingStyle:"atx",gfm:true,frontMatter:false,imageMode:"zip"}:
    {outputFormat:"markdown",gfm:true,frontMatter:false,imageMode:"zip"};
  return {file,accept,options,note:qualityCopy(locale).tips[index],index};
}
export function printTask(slug:string,locale?:string){
  const index=(PRINT_TASKS as readonly string[]).indexOf(slug);
  if(index<0)return null;
  const lang=taskLanguage(locale),t=qualityCopy(locale);
  return {text:t.scene[index],file:`${["chatgpt","claude","resume","report"][index]}-${lang}.md`,note:t.tips[FORWARD_TASKS.length+index]};
}
