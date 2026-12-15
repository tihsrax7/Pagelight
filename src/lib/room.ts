/** Study Room: the student's own sources, kept only in this browser. */
export type Page = { n: number; text: string };
export type Source = { id: string; name: string; kind: "pdf" | "photo"; pages: Page[]; addedAt: number };
export type Chunk = { ref: number; sourceId: string; name: string; page: number; text: string };

const KEY = "pagelight:room";
export const MAX_SOURCES = 8;
export const MAX_PAGES = 300;
const PAGE_CHARS = 2400;

export function loadSources(): Source[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

/** Returns false when the browser has no room left. */
export function saveSources(list: Source[]): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export async function readPdf(file: File): Promise<Page[]> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) });
  const doc = await task.promise;
  const pages: Page[] = [];
  const count = Math.min(doc.numPages, MAX_PAGES);
  for (let i = 1; i <= count; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : " ") : ""))
      .join("")
      .replace(/[ \t]+/g, " ")
      .replace(/\n\s*\n+/g, "\n")
      .trim();
    pages.push({ n: i, text });
  }
  await task.destroy();
  return pages;
}

const STOP = new Set(
  "the and for are but not you your with this that what why how when where which who whom from into about does did have has had was were will would can could should then than them they their there these those its it's also just like more most some such only very use used using give explain tell me make write short simple simply please my our out all any one two our is a an of to in on at by as or be do".split(
    " ",
  ),
);
const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)?.filter((w) => !STOP.has(w)) ?? [];

/** Picks the pages most likely to answer the question (simple word matching). Falls back to a spread of pages. */
export function pickChunks(sources: Source[], question: string, max = 6, spread = false): Chunk[] {
  const all = sources.flatMap((s) => s.pages.filter((p) => p.text.length > 20).map((p) => ({ s, p })));
  if (!all.length) return [];
  const q = [...new Set(words(question))];
  const df = new Map<string, number>();
  const pageWords = all.map(({ p }) => {
    const w = words(p.text);
    const set = new Set(w);
    for (const t of q) if (set.has(t)) df.set(t, (df.get(t) ?? 0) + 1);
    return w;
  });
  const scored = all.map((x, i) => {
    let score = 0;
    const counts = new Map<string, number>();
    for (const w of pageWords[i]) counts.set(w, (counts.get(w) ?? 0) + 1);
    for (const t of q) {
      const c = counts.get(t) ?? 0;
      if (c) score += (1 + Math.log(c)) * Math.log(1 + all.length / (df.get(t) ?? 1));
    }
    return { ...x, score };
  });
  let picked = scored.filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, max);
  if (spread || picked.length === 0) {
    // Nothing matched (for example "summarise my notes"): take pages spread across every source.
    const step = Math.max(1, Math.floor(all.length / max));
    picked = all.filter((_, i) => i % step === 0).slice(0, max).map((x) => ({ ...x, score: 0 }));
  }
  return picked.map(({ s, p }, i) => ({ ref: i + 1, sourceId: s.id, name: s.name, page: p.n, text: p.text.slice(0, PAGE_CHARS) }));
}
