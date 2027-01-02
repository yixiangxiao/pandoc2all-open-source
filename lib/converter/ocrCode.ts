import type { OcrLine } from "./ocrLayout";

export const CODE_LANGUAGES = [
  "python", "javascript", "typescript", "java", "c", "cpp", "csharp", "go", "rust",
  "php", "ruby", "bash", "sql", "html", "css", "json", "yaml", "markdown", "plaintext",
] as const;
export type CodeLanguage = "auto" | (typeof CODE_LANGUAGES)[number];

function guessLanguage(text: string): string {
  if (/^\s*(?:async\s+)?def\s+\w+\s*\(|^\s*(?:from \S+ import |elif |import \w+\s*$)|^\s*for .+ in .+:$/m.test(text)) return "python";
  if (/^\s*(?:export\s+)?(?:interface\s+\w+|type\s+\w+\s*=)|\b(?:const|let)\s+\w+\s*:\s*\w+/m.test(text)) return "typescript";
  if (/^\s*(?:export\s+)?(?:async\s+)?(?:function\s+\w+|(?:let|const|var)\s+\w+\s*=|console\.log\()/m.test(text)) return "javascript";
  if (/^\s*<\?php/.test(text)) return "php";
  if (/^\s*(?:pub\s+)?fn\s+\w+\s*\(/m.test(text)) return "rust";
  if (/^\s*(?:package main|func\s+\w+\s*\()/m.test(text)) return "go";
  if (/\b(?:System\.out\.|public static void main\()/.test(text)) return "java";
  if (/\b(?:using System;|Console\.WriteLine\()/.test(text)) return "csharp";
  if (/\bstd::|#include\s*<iostream>/.test(text)) return "cpp";
  if (/#include\s*<stdio\.h>/.test(text)) return "c";
  if (/^\s*(select\b[\s\S]+?\bfrom\b|insert into |create table |update \w+ set )/im.test(text)) return "sql";
  if (/^#!.*\b(?:bash|sh)\b/.test(text)) return "bash";
  if (/^\s*<(?:!doctype html|html|div|body|head|p|span)\b/i.test(text)) return "html";
  if (/^\s*[{[]/.test(text)) {
    try { JSON.parse(text); return "json"; } catch { /* Ambiguous snippet. */ }
  }
  return "";
}

// The screenshot may itself be a Markdown example containing fenced blocks.
export function fenceCode(text: string, language: CodeLanguage = "auto") {
  if (!text.trim()) return "";
  const code = text.replace(/\r\n?/g, "\n").replace(/\n+$/, "");
  const tag = language === "auto" ? guessLanguage(code) : language;
  let length = 3;
  for (const match of code.matchAll(/\x60{3,}/g)) length = Math.max(length, match[0].length + 1);
  const fence = "\x60".repeat(length);
  return fence + tag + "\n" + code + "\n" + fence;
}

/** Review hints only. Skip common inline strings and comments. Use the same
 * UTF-16 offsets and LF line endings as a textarea, including the fences. */
export function codeReviewPoints(markdown: string) {
  const points: { line: number; start: number; char: string }[] = [];
  let offset = 0, line = 0;
  for (const row of markdown.split(/\r\n?|\n/)) {
    line++;
    let quote = "";
    for (let i = 0; i < row.length; i++) {
      const char = row[i];
      if (quote) {
        if (char === "\\") i++;
        else if (char === quote) quote = "";
        continue;
      }
      if (char === "#" || row.startsWith("//", i) || row.startsWith("-- ", i)) break;
      if (/['"\x60]/.test(char)) quote = char;
      if (/[©®¢“”‘’−×÷≤≥≠\uFFFD]/.test(char)) {
        points.push({ line, start: offset + i, char });
        if (points.length === 6) return points;
      }
    }
    offset += row.length + 1;
  }
  return points;
}

function median(numbers: number[]) {
  if (!numbers.length) return 0;
  numbers.sort((a, b) => a - b);
  return numbers[Math.floor(numbers.length / 2)];
}

/** A single monospaced column. Keep punctuation even at low confidence and
 * infer whitespace from positions instead of treating gaps as table gutters. */
export function codeLines(lines: OcrLine[]): string {
  const rows = lines.map(line => line.words.filter(w => w.text.trim())).filter(row => row.length);
  if (!rows.length) return "";
  const widths: number[] = [];
  const heights: number[] = [];
  let left = Infinity;
  for (const row of rows) {
    left = Math.min(left, row[0].x0);
    for (const word of row) {
      if (/^[!-~]{3,}$/.test(word.text)) widths.push((word.x1 - word.x0) / (word.text.length - 0.2));
      heights.push(word.y1 - word.y0);
    }
  }
  const pitch = Math.max(1, median(widths) || median(heights) * 0.7);
  const tops = rows.map(row => Math.min(...row.map(w => w.y0)));
  const deltas = tops.slice(1).map((y, i) => y - tops[i]);
  const step = median(deltas.filter(d => d > 0));
  return rows.map((row, i) => {
    const indent = Math.min(120, Math.max(0, Math.round((row[0].x0 - left) / pitch)));
    const blank = deltas.length >= 3 && step && deltas[i - 1] > step * 1.75 ? "\n" : "";
    let text = blank + " ".repeat(indent) + row[0].text.trim();
    for (let j = 1; j < row.length; j++) {
      const gap = (row[j].x0 - row[j - 1].x1) / pitch;
      const spaces = Math.min(120, Math.max(0, Math.round(gap - 0.25)));
      text += " ".repeat(spaces) + row[j].text.trim();
    }
    return text;
  }).join("\n");
}

/** Estimate the predominant background and use colour distance, so both
 * light and dark editor themes become dark ink on white for the OCR engine. */
export function normalizeCodePixels(data: Uint8ClampedArray) {
  const bins = new Uint32Array(4096);
  let peak = 0, background = 0;
  const stride = 4 * Math.max(1, Math.floor(data.length / 4 / 60000));
  for (let i = 0; i < data.length; i += stride) {
    const bin = ((data[i] >> 4) << 8) | ((data[i + 1] >> 4) << 4) | (data[i + 2] >> 4);
    if (++bins[bin] > peak) { peak = bins[bin]; background = i; }
  }
  const r = data[background], g = data[background + 1], b = data[background + 2];
  for (let i = 0; i < data.length; i += 4) {
    const contrast = Math.max(Math.abs(data[i] - r), Math.abs(data[i+1] - g), Math.abs(data[i+2] - b));
    const shade = 255 - Math.min(255, Math.max(0, contrast - 12) * 1.6);
    data[i] = data[i+1] = data[i+2] = shade;
  }
}
