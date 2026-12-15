/** "Recently studied" list, kept on this device only. */
export type Recent = { kind: "topic" | "sample"; title: string; subject?: string; sampleId?: string; at: number };

const KEY = "pagelight:recent";

export function getRecent(): Recent[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(v) ? v.slice(0, 6) : [];
  } catch {
    return [];
  }
}

export function addRecent(r: Omit<Recent, "at">) {
  try {
    const list = getRecent().filter((x) => !(x.kind === r.kind && x.title.toLowerCase() === r.title.toLowerCase()));
    localStorage.setItem(KEY, JSON.stringify([{ ...r, at: Date.now() }, ...list].slice(0, 6)));
  } catch {}
}
