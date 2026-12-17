import type { Diagram, Part } from "./types";

/** The AI draws inside a 1000 x 700 box. We add label columns on both sides. */
export const DRAW_W = 1000;
export const DRAW_H = 700;
const SIDE = 270;
const PAD = 40;
export const CANVAS_W = DRAW_W + SIDE * 2;
export const CANVAS_H = DRAW_H + PAD * 2;

const ALLOWED = new Set([
  "g", "rect", "circle", "ellipse", "line", "polyline", "polygon", "path",
  "defs", "lineargradient", "radialgradient", "stop", "marker",
]);
const ATTRS = new Set([
  "x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height", "d", "points",
  "fill", "stroke", "stroke-width", "stroke-dasharray", "stroke-linecap", "stroke-linejoin", "opacity",
  "fill-opacity", "stroke-opacity", "transform", "id", "offset", "stop-color", "stop-opacity",
  "gradientunits", "markerwidth", "markerheight", "refx", "refy", "orient", "viewbox", "marker-end", "marker-start", "fx", "fy",
]);

/** Keeps only plain drawing shapes. No text, scripts, links or outside files. */
export function sanitizeShapes(svg: string): string {
  let s = svg.replace(/<!--[\s\S]*?-->/g, "");
  // Drop whole blocks we never want, with their content.
  s = s.replace(/<(script|style|text|foreignObject|title|desc|a|image|use)\b[\s\S]*?<\/\1\s*>/gi, "");
  s = s.replace(/<\/?svg\b[^>]*>/gi, "");
  return s.replace(/<\/?([a-zA-Z][\w:-]*)([^>]*)>/g, (tag, name: string, rest: string) => {
    const n = name.toLowerCase();
    if (!ALLOWED.has(n)) return "";
    if (tag.startsWith("</")) return `</${name}>`;
    const self = /\/\s*$/.test(rest);
    const attrs: string[] = [];
    rest.replace(/([a-zA-Z_:][\w:.-]*)\s*=\s*("([^"]*)"|'([^']*)')/g, (_m, k: string, _q, v1?: string, v2?: string) => {
      const key = k.toLowerCase();
      const val = (v1 ?? v2 ?? "").replace(/[<>"]/g, "");
      if (!ATTRS.has(key)) return "";
      if (/url\(\s*(?!#)/i.test(val) || /javascript:/i.test(val)) return "";
      attrs.push(`${k}="${val}"`);
      return "";
    });
    return `<${name}${attrs.length ? " " + attrs.join(" ") : ""}${self ? " /" : ""}>`;
  });
}

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function wrap(name: string, max = 20): string[] {
  const words = name.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    if ((cur + " " + w).trim().length > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = (cur + " " + w).trim();
  }
  if (cur) lines.push(cur);
  return lines.slice(0, 2);
}

export type RawPart = { name: string; x: number; y: number; oneLine: string; flowOrder: number | null; flowCaption: string | null };

/** Builds the final picture: the AI's shapes in the middle, our labels and leader lines on the sides. */
export function composeDiagram(shapes: string, raw: RawPart[], meta: { title: string; subject: string; isProcess: boolean }) {
  const FONT = 24;
  const LINE = 28;
  const placed = raw.map((p, i) => ({ ...p, i, side: p.x < DRAW_W / 2 ? "left" : "right", lines: wrap(p.name) }));
  // Keep the two sides roughly even.
  const left = placed.filter((p) => p.side === "left");
  const right = placed.filter((p) => p.side === "right");
  while (Math.abs(left.length - right.length) > 3) {
    const [from, to, side] = left.length > right.length ? [left, right, "right"] : [right, left, "left"];
    from.sort((a, b) => (side === "right" ? b.x - a.x : a.x - b.x));
    const m = from.shift()!;
    m.side = side;
    to.push(m);
  }

  let labels = "";
  const parts: Part[] = [];
  const used = new Set<string>();
  for (const col of [left, right]) {
    col.sort((a, b) => a.y - b.y);
    // Spread the labels so they never overlap.
    const ys: number[] = [];
    let prev = -Infinity;
    for (const p of col) {
      const h = p.lines.length * LINE;
      let y = Math.max(PAD + p.y, prev + 14);
      y = Math.max(y, 24 + h / 2);
      ys.push(y);
      prev = y + h;
    }
    const overflow = prev - (CANVAS_H - 16);
    if (overflow > 0) for (let k = 0; k < ys.length; k++) ys[k] -= overflow * ((k + 1) / ys.length);

    col.forEach((p, k) => {
      const ax = SIDE + p.x;
      const ay = PAD + p.y;
      const h = p.lines.length * LINE;
      const top = ys[k] - LINE / 2;
      const isLeft = p.side === "left";
      const tx = isLeft ? SIDE - 24 : SIDE + DRAW_W + 24;
      const width = Math.max(...p.lines.map((l) => l.length)) * FONT * 0.56;
      const lx = isLeft ? tx + 8 : tx - 8;
      labels += `<line x1="${lx}" y1="${top + LINE / 2}" x2="${ax}" y2="${ay}" stroke="#334155" stroke-width="2" />`;
      labels += `<circle cx="${ax}" cy="${ay}" r="5" fill="#334155" />`;
      p.lines.forEach((l, j) => {
        labels += `<text x="${tx}" y="${top + LINE / 2 + j * LINE + 8}" font-family="Arial, Helvetica, sans-serif" font-size="${FONT}" font-weight="700" fill="#0f172a" text-anchor="${isLeft ? "end" : "start"}">${esc(l)}</text>`;
      });
      const x1 = isLeft ? tx - width : tx;
      const toY = (v: number) => Math.max(0, Math.min(1000, Math.round((v / CANVAS_H) * 1000)));
      const toX = (v: number) => Math.max(0, Math.min(1000, Math.round((v / CANVAS_W) * 1000)));
      let id = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "part";
      for (let n = 2; used.has(id); n++) id = `${id}-${n}`;
      used.add(id);
      parts.push({
        id,
        name: p.name,
        point: [toY(ay), toX(ax)],
        labelBox: [toY(top - 4), toX(x1 - 4), toY(top + h + 2), toX(x1 + width + 4)],
        labelSource: "printed",
        oneLine: p.oneLine,
        flowOrder: p.flowOrder,
        flowCaption: p.flowCaption,
        i: p.i,
      } as Part & { i: number });
    });
  }
  parts.sort((a, b) => (a as Part & { i: number }).i - (b as Part & { i: number }).i);
  for (const p of parts) delete (p as Partial<Part & { i: number }>).i;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_W}" height="${CANVAS_H}" viewBox="0 0 ${CANVAS_W} ${CANVAS_H}"><rect width="100%" height="100%" fill="#ffffff" /><g transform="translate(${SIDE} ${PAD})">${shapes}</g>${labels}</svg>`;
  const flowCount = parts.filter((p) => p.flowOrder !== null).length;
  const diagram: Diagram = { title: meta.title, subject: meta.subject, isProcess: meta.isProcess && flowCount >= 2, parts };
  return { svg, diagram };
}
