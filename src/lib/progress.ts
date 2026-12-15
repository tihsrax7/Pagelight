/** Progress tracking, kept only in this browser (no sign-up). */
export type TopicProgress = {
  title: string;
  subject?: string;
  firstAt: number;
  lastAt: number;
  notes: boolean;
  tests: { score: number; total: number; at: number }[];
  diagram?: { title: string; score: number; total: number; at: number };
  cardsKnown?: number;
  cardsTotal?: number;
  revisedAt?: number;
};
export type Progress = { topics: Record<string, TopicProgress>; days: string[] };

const KEY = "pagelight:progress";
const DAY = 86_400_000;
const key = (t: string) => t.trim().toLowerCase();
const today = () => new Date().toLocaleDateString("en-CA");

export function getProgress(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || "null");
    if (p && p.topics && p.days) return p;
  } catch {}
  return { topics: {}, days: [] };
}

function update(title: string, subject: string | undefined, fn: (t: TopicProgress) => void) {
  if (typeof window === "undefined" || !title) return;
  const p = getProgress();
  const k = key(title);
  const now = Date.now();
  const t = p.topics[k] ?? { title, subject, firstAt: now, lastAt: now, notes: false, tests: [] };
  if (subject && !t.subject) t.subject = subject;
  t.lastAt = now;
  fn(t);
  p.topics[k] = t;
  if (!p.days.includes(today())) p.days = [...p.days, today()].slice(-120);
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
  } catch {}
}

export const track = {
  notes: (title: string, subject?: string) => update(title, subject, (t) => (t.notes = true)),
  test: (title: string, score: number, total: number) =>
    update(title, undefined, (t) => (t.tests = [...t.tests, { score, total, at: Date.now() }].slice(-10))),
  diagram: (topic: string, title: string, score: number, total: number) =>
    update(topic, undefined, (t) => {
      if (!t.diagram || score / total >= t.diagram.score / t.diagram.total) t.diagram = { title, score, total, at: Date.now() };
    }),
  cards: (title: string, known: number, total: number) =>
    update(title, undefined, (t) => {
      t.cardsKnown = known;
      t.cardsTotal = total;
      t.revisedAt = Date.now();
    }),
};

/** Days in a row with any study, ending today or yesterday. */
export function streak(p: Progress) {
  const set = new Set(p.days);
  let n = 0;
  const d = new Date();
  if (!set.has(d.toLocaleDateString("en-CA"))) d.setDate(d.getDate() - 1);
  while (set.has(d.toLocaleDateString("en-CA"))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

/** Best test score as a share from 0 to 1, or null if never tested. */
export function best(t: TopicProgress) {
  return t.tests.length ? Math.max(...t.tests.map((x) => x.score / x.total)) : null;
}

/** Topics to revise: weak tests first, then topics not revised for a while (1, 3, 7 day gaps). */
export function dueForRevision(p: Progress) {
  const now = Date.now();
  return Object.values(p.topics)
    .map((t) => {
      const b = best(t);
      const last = t.revisedAt ?? t.lastAt;
      const age = (now - last) / DAY;
      const gap = t.tests.length >= 2 && (b ?? 0) >= 0.8 ? 7 : t.tests.length ? 3 : 1;
      const weak = b !== null && b < 0.6;
      const reason = weak ? `Test score ${Math.round((b ?? 0) * 100)}%` : age >= gap ? `Last studied ${Math.floor(age)} day${Math.floor(age) === 1 ? "" : "s"} ago` : b === null ? "No test taken yet" : "";
      const score = (weak ? 100 : 0) + (age >= gap ? 50 + age : 0) + (b === null ? 20 : 0);
      return { t, reason, score };
    })
    .filter((x) => x.reason)
    .sort((a, b) => b.score - a.score);
}
