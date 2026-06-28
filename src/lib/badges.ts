// Line-of-business (SIC) badge tones with light + dark variants so chips read
// well on both themes. Centralized here (was duplicated across pages).

const SIC_TONE: Record<string, string> = {
  // Life — blue
  "6311": "bg-[#e8eef7] text-[#3d5570] dark:bg-[#28384b] dark:text-[#9fbbd9]",
  // Accident & Health — green
  "6321": "bg-[#eef6e2] text-[#5f7a2e] dark:bg-[#2f3a22] dark:text-[#bcd391]",
  // Health plans — teal-green
  "6324": "bg-[#e7f4e9] text-[#2f7a44] dark:bg-[#21392b] dark:text-[#8fd0a4]",
  // Property & Casualty — amber
  "6331": "bg-[#f6eee2] text-[#8a5a2e] dark:bg-[#3a3122] dark:text-[#d9b083]",
  // Surety & mortgage — purple
  "6351": "bg-[#f3e8f7] text-[#7a3d70] dark:bg-[#372838] dark:text-[#cfa3c9]",
  // Title — teal
  "6361": "bg-[#e2f0f0] text-[#2e6e6a] dark:bg-[#1f3736] dark:text-[#8ec9c4]",
  // Brokers — indigo
  "6411": "bg-[#eef0f7] text-[#4a5278] dark:bg-[#2b2f44] dark:text-[#aab2d6]",
  // Investment advice — neutral
  "6282": "bg-[#efeeec] text-[#6a6a64] dark:bg-[#34332e] dark:text-[#bcb9ad]",
};

export function sicTone(sic: string): string {
  return SIC_TONE[sic] ?? "bg-canvas text-foreground/60";
}
