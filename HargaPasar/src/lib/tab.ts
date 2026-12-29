/** Tab aktif disimpan di URL (?tab=...). */
export function bacaTab(search: Record<string, unknown>): { tab?: string } {
  const t = search["tab"];
  return typeof t === "string" ? { tab: t } : {};
}
