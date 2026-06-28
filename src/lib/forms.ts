// SEC form-type presentation: friendly labels + Apollo-tinted badge colors.

const LABELS: Record<string, string> = {
  "10-K": "Annual report",
  "10-K/A": "Annual report (amended)",
  "10-Q": "Quarterly report",
  "10-Q/A": "Quarterly report (amended)",
  "8-K": "Current report",
  "8-K/A": "Current report (amended)",
  "DEF 14A": "Proxy statement",
  "DEFA14A": "Proxy materials",
  "PRE 14A": "Preliminary proxy",
  "S-1": "Registration",
  "S-3": "Shelf registration",
  "S-4": "M&A registration",
  "S-8": "Employee stock plan",
  "424B5": "Prospectus",
  "4": "Insider transaction",
  "3": "Initial insider holdings",
  "5": "Annual insider holdings",
  "144": "Notice of proposed sale",
  "13F-HR": "Institutional holdings",
  "SC 13G": "Beneficial ownership",
  "SC 13G/A": "Beneficial ownership",
  "SC 13D": "Activist ownership",
  "SC 13D/A": "Activist ownership",
  "11-K": "Employee benefit plan",
  "ARS": "Annual report to shareholders",
  "NT 10-K": "Late filing notice",
  "CORRESP": "SEC correspondence",
  "UPLOAD": "SEC comment letter",
  "EFFECT": "Effectiveness notice",
};

export function formLabel(form: string): string {
  return LABELS[form.toUpperCase()] ?? LABELS[form] ?? "Filing";
}

/** Apollo-tinted badge classes by form family. */
export function formTone(form: string): string {
  const f = form.toUpperCase();
  if (f.startsWith("10-K") || f === "ARS")
    return "bg-[#e8eef7] text-[#3d5570] dark:bg-[#28384b] dark:text-[#9fbbd9]";
  if (f.startsWith("10-Q"))
    return "bg-[#eef6e2] text-[#5f7a2e] dark:bg-[#2f3a22] dark:text-[#bcd391]";
  if (f.startsWith("8-K"))
    return "bg-[#f6eee2] text-[#8a5a2e] dark:bg-[#3a3122] dark:text-[#d9b083]";
  if (f.includes("14A"))
    return "bg-[#f3e8f7] text-[#7a3d70] dark:bg-[#372838] dark:text-[#cfa3c9]";
  if (f.startsWith("S-") || f.startsWith("424"))
    return "bg-[#e2f0f0] text-[#2e6e6a] dark:bg-[#1f3736] dark:text-[#8ec9c4]";
  if (f.startsWith("SC 13D"))
    return "bg-[#f7e8ea] text-[#9a3b48] dark:bg-[#3c2528] dark:text-[#d99aa3]";
  if (f.startsWith("SC 13G"))
    return "bg-[#eef0f7] text-[#4a5278] dark:bg-[#2b2f44] dark:text-[#aab2d6]";
  if (f === "3" || f === "4" || f === "5" || f === "144")
    return "bg-[#efeeec] text-[#6a6a64] dark:bg-[#34332e] dark:text-[#bcb9ad]";
  if (f.startsWith("13F"))
    return "bg-[#e9eef0] text-[#42636e] dark:bg-[#243539] dark:text-[#9cc0c9]";
  return "bg-canvas text-foreground/60";
}

/** Broad buckets for filtering the filings feed. */
export const FORM_FILTERS: { label: string; forms: string[] }[] = [
  { label: "Annual (10-K)", forms: ["10-K"] },
  { label: "Quarterly (10-Q)", forms: ["10-Q"] },
  { label: "Current (8-K)", forms: ["8-K"] },
  { label: "Proxy (DEF 14A)", forms: ["DEF 14A"] },
  { label: "Registration (S-1/S-3)", forms: ["S-1", "S-3"] },
  { label: "Insider (3/4/5)", forms: ["3", "4", "5"] },
  { label: "Ownership (SC 13D/G)", forms: ["SC 13D", "SC 13G"] },
];
