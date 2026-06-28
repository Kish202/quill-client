const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "2026-06-26" -> "Jun 26, 2026" */
export function formatDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
  if (isNaN(d.getTime())) return iso;
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

/** Days-ago style relative label for recent filing dates. */
export function relativeDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso.length === 10 ? iso + "T00:00:00" : iso);
  if (isNaN(d.getTime())) return "";
  const days = Math.floor((Date.now() - d.getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

export function formatBytes(n?: number): string {
  if (!n) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** "MAYFIELD VILLAGE" -> "Mayfield Village" */
export function titleCase(s?: string): string {
  if (!s) return "";
  return s
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/\b(Llc|Plc)\b/g, (m) => m.toUpperCase());
}

/** SEC entity name -> display name: strips trailing "/OH/" state suffixes. */
export function companyName(raw?: string): string {
  if (!raw) return "";
  const cleaned = raw.replace(/\s*\/[A-Z]{2}\/?\s*$/, "").trim();
  return titleCase(cleaned);
}

/** "1231" -> "Dec 31" */
export function formatFiscalYearEnd(mmdd?: string): string {
  if (!mmdd || mmdd.length !== 4) return "—";
  const m = parseInt(mmdd.slice(0, 2), 10);
  const d = parseInt(mmdd.slice(2), 10);
  if (!m || !d) return "—";
  return `${MONTHS[m - 1]} ${d}`;
}

export function formatNumber(n?: number): string {
  if (n === undefined || n === null || isNaN(n)) return "—";
  return n.toLocaleString("en-US");
}

/** Compact USD: 1234567 -> "$1.23M" */
export function formatUsdCompact(n?: number): string {
  if (n === undefined || n === null || isNaN(n)) return "—";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1e12) return `${sign}$${(abs / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `${sign}$${(abs / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `${sign}$${(abs / 1e3).toFixed(1)}K`;
  return `${sign}$${abs.toFixed(0)}`;
}
