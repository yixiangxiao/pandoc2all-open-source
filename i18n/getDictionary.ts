import en from "./dictionaries/en.json";
import zh from "./dictionaries/zh.json";
import de from "./dictionaries/de.json";
import es from "./dictionaries/es.json";
import ja from "./dictionaries/ja.json";
import fr from "./dictionaries/fr.json";
import type { Locale } from "./config";

/** UI 字典类型（以 en.json 的结构为准） */
export type Dictionary = typeof en;

const dictionaries: Record<Locale, Dictionary> = { en, zh, de, es, ja, fr };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}

/** 简单插值：{n} → 数值 */
export function t(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(vars[key] ?? `{${key}}`)
  );
}
