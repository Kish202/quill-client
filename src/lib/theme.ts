const KEY = "quill-theme";

/** Apply the saved (or system) theme — call once before render. */
export function initTheme() {
  const saved = localStorage.getItem(KEY);
  const dark = saved
    ? saved === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", dark);
}

export function isDark() {
  return document.documentElement.classList.contains("dark");
}

/** Flip light/dark, persist, and return the new state. */
export function toggleTheme(): boolean {
  const dark = !document.documentElement.classList.contains("dark");
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem(KEY, dark ? "dark" : "light");
  return dark;
}
