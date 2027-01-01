import type { Locale } from "@/i18n/config";
import evidenceCopy from "@/i18n/articleEvidence.json";
import evidenceRows from "@/i18n/articleEvidenceRows.json";
export function articleEvidence(slug:string,locale:Locale){
 const index=evidenceRows.findIndex(x=>x.slug===slug);
 if(index<0)return null;
 const row=evidenceRows[index],text=evidenceCopy[locale][index];
 return {...row,text,files:row.files.map(f=>f.replace("{lang}",locale))};
}
