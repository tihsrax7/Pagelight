import type { Box, Diagram, Part, Point } from "./types";

const clamp = (n: unknown) => Math.max(0, Math.min(1000, Math.round(Number(n))));
const isNum = (n: unknown) => typeof n === "number" && Number.isFinite(n);

function toPoint(v: unknown): Point | null {
  if (!Array.isArray(v) || v.length !== 2 || !v.every(isNum)) return null;
  return [clamp(v[0]), clamp(v[1])];
}

function toBox(v: unknown): Box | null {
  if (!Array.isArray(v) || v.length !== 4 || !v.every(isNum)) return null;
  let [y1, x1, y2, x2] = v.map(clamp);
  if (y2 < y1) [y1, y2] = [y2, y1];
  if (x2 < x1) [x1, x2] = [x2, x1];
  if (y2 - y1 < 5 || x2 - x1 < 5) return null;
  return [y1, x1, y2, x2];
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

function slug(name: string, used: Set<string>): string {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "part";
  let id = base;
  for (let i = 2; used.has(id); i++) id = `${base}-${i}`;
  used.add(id);
  return id;
}

/** Turns whatever the AI sent into a safe Diagram, dropping anything broken. */
export function cleanDiagram(raw: unknown): Diagram {
  const r = (raw ?? {}) as Record<string, unknown>;
  const used = new Set<string>();
  const seenNames = new Set<string>();
  const parts: Part[] = [];

  for (const item of Array.isArray(r.parts) ? r.parts : []) {
    const p = (item ?? {}) as Record<string, unknown>;
    let name = str(p.name, 60);
    // Textbooks often print labels in capitals. Show them in sentence case.
    if (/[A-Z]/.test(name) && name === name.toUpperCase()) name = name.charAt(0) + name.slice(1).toLowerCase();
    const point = toPoint(p.point);
    if (!name || !point || seenNames.has(name.toLowerCase())) continue;
    seenNames.add(name.toLowerCase());
    const labelSource = p.labelSource === "printed" ? "printed" : "guessed";
    // A printed label that does not match the drawing: keep the real name, remember what was printed.
    const printed = str(p.printedText, 80);
    const printedAs =
      labelSource === "printed" && p.labelCorrect === false && printed && printed.toLowerCase() !== name.toLowerCase() ? printed : undefined;
    const flowOrder = isNum(p.flowOrder) && (p.flowOrder as number) > 0 ? Math.round(p.flowOrder as number) : null;
    parts.push({
      id: slug(name, used),
      name,
      point,
      labelBox: labelSource === "printed" ? toBox(p.labelBox) : null,
      labelSource,
      ...(printedAs ? { printedAs } : {}),
      oneLine: str(p.oneLine, 200),
      flowOrder,
      flowCaption: flowOrder ? str(p.flowCaption, 120) || null : null,
    });
    if (parts.length >= 16) break;
  }

  // Keep flow numbers as 1, 2, 3... with no gaps.
  parts
    .filter((p) => p.flowOrder !== null)
    .sort((a, b) => (a.flowOrder ?? 0) - (b.flowOrder ?? 0))
    .forEach((p, i) => (p.flowOrder = i + 1));
  const flowCount = parts.filter((p) => p.flowOrder !== null).length;

  return {
    title: str(r.title, 80) || "Your diagram",
    subject: str(r.subject, 30) || "Science",
    isProcess: Boolean(r.isProcess) && flowCount >= 2,
    parts,
    ...(r.labelsWrong === true || parts.filter((p) => p.printedAs).length >= 2 ? { labelsWrong: true } : {}),
  };
}
