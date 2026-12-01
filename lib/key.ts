const K = "altierx:gemini-key";

export function getKey(): string {
  try { return localStorage.getItem(K) || ""; } catch { return ""; }
}
export function setKey(v: string): void {
  try { localStorage.setItem(K, v.trim()); } catch { /* storage blocked */ }
}
export function clearKey(): void {
  try { localStorage.removeItem(K); } catch { /* storage blocked */ }
}
