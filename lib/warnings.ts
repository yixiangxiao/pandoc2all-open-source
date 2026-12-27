/** 去重并计数（保持首次出现顺序），重复警告显示 ×N */
export function groupWarnings(messages: string[]): Array<[string, number]> {
  const counts = new Map<string, number>();
  for (const msg of messages) {
    counts.set(msg, (counts.get(msg) ?? 0) + 1);
  }
  return Array.from(counts.entries());
}
