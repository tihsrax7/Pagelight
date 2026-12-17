import { GeminiError, generateImage, generateJson } from "@/lib/gemini";
import { composeDiagram, DRAW_H, DRAW_W, sanitizeShapes, type RawPart } from "@/lib/drawsvg";

export const maxDuration = 120;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    ok: { type: "BOOLEAN" },
    title: { type: "STRING" },
    subject: { type: "STRING" },
    summary: { type: "STRING" },
    isProcess: { type: "BOOLEAN" },
    layout: { type: "STRING" },
    shapes: { type: "STRING" },
    parts: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          x: { type: "INTEGER" },
          y: { type: "INTEGER" },
          oneLine: { type: "STRING" },
          flowOrder: { type: "INTEGER", nullable: true },
          flowCaption: { type: "STRING", nullable: true },
        },
        required: ["name", "x", "y", "oneLine"],
        propertyOrdering: ["name", "x", "y", "oneLine", "flowOrder", "flowCaption"],
      },
    },
  },
  required: ["ok", "title", "subject", "summary", "isProcess", "shapes", "parts"],
  propertyOrdering: ["ok", "title", "subject", "summary", "isProcess", "layout", "shapes", "parts"],
};

function prompt(topic: string, subject: string) {
  return `You are a textbook illustrator for Indian school students (classes 6 to 12, NCERT level).
Draw the standard textbook diagram for this topic: "${topic}"${subject ? ` (subject: ${subject})` : ""}.
If the topic has no sensible diagram, or is not a school topic, set ok false and leave the rest empty.

First write "layout": a short plan (at most 80 words) of where each part sits, with rough x and y numbers, so the parts are in the correct places and proportions, like the NCERT figure.

Rules for "shapes":
- Plain SVG elements only, with NO <svg> wrapper: rect, circle, ellipse, line, polyline, polygon, path, g, defs, linearGradient, radialGradient, stop, marker.
- NO text at all (no <text>). Labels are added later by the app.
- Everything must fit inside x 0 to ${DRAW_W} and y 0 to ${DRAW_H}. Use most of that space. Keep a clear, simple, accurate textbook look.
- Use soft, clear fill colours (like a coloured NCERT figure) with dark outlines (stroke-width 3). Use arrows (a marker) for any flow or direction.
- Draw every part that you list below as its own clear, recognisable shape, in the correct position. Use the standard symbols where a subject has them (for example circuit symbols for a cell, bulb, switch and resistor).
- Every element must be complete and valid (a circle needs cx, cy and r; a path needs d). No elements outside the box.
- Keep a 40 unit empty margin inside the box edges.

Rules for "parts" (5 to 12 parts):
- name: the correct textbook name, at most 4 words.
- x, y: a point INSIDE or ON that part's shape in your drawing (same 0 to ${DRAW_W} by 0 to ${DRAW_H} space). Check it against your shapes. A label line will be drawn to it.
- oneLine: what it is or does, in at most 16 simple words, for a 14 year old.
- flowOrder and flowCaption: only if the diagram shows an order of steps (flow of blood, current, a cycle, light rays). Otherwise null.
Also give: a short title, the subject, isProcess, and "summary": 2 or 3 simple sentences that explain what the diagram shows and how it works.`;
}

const IMAGE_PROMPT = (topic: string, subject: string) =>
  `Draw a clean, accurate, labelled school textbook diagram of: ${topic}${subject ? ` (${subject})` : ""}. Style: like a coloured NCERT figure for classes 6 to 12, on a plain white background, flat soft colours, clear dark outlines. Label the 6 to 12 most important parts in clear, large, dark, correctly spelled English text placed beside the drawing, each joined to its part by a thin straight leader line. Use arrows for any flow or direction. No title, no paragraphs of text, no watermark, no border.`;

const SUMMARY_SCHEMA = {
  type: "OBJECT",
  properties: { ok: { type: "BOOLEAN" }, summary: { type: "STRING" } },
  required: ["ok", "summary"],
};

export async function POST(request: Request) {
  let topic = "";
  let subject = "";
  try {
    const body = await request.json();
    topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 120) : "";
    subject = typeof body.subject === "string" ? body.subject.trim().slice(0, 40) : "";
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!topic) return Response.json({ error: "Type a topic first." }, { status: 400 });

  // First choice: a real picture from Gemini's image model. The app then reads its labels like a photo.
  const imageNotes: string[] = [];
  try {
    const [image, sum] = await Promise.all([
      generateImage(IMAGE_PROMPT(topic, subject), imageNotes),
      generateJson(
        [
          {
            text: `Topic: "${topic}". If this is a school topic that has a diagram, set ok true and write "summary": 2 or 3 simple sentences (for a 14 year old, NCERT level) that explain what its diagram shows and how it works. Otherwise set ok false.`,
          },
        ],
        SUMMARY_SCHEMA,
        1024,
        { fastOnly: true },
      ),
    ]);
    const r = (sum.json ?? {}) as Record<string, unknown>;
    if (r.ok === false) return Response.json({ error: "I couldn't find a school diagram for this topic. Try a science or geography topic." }, { status: 422 });
    return Response.json({ image, summary: typeof r.summary === "string" ? r.summary.trim().slice(0, 600) : "", notes: [...imageNotes, ...sum.notes] });
  } catch {
    // Fall back to the AI drawing simple shapes, below.
  }

  try {
    const { json, notes } = await generateJson([{ text: prompt(topic, subject) }], SCHEMA, 24000, { thinking: "low" });
    const r = (json ?? {}) as Record<string, unknown>;
    const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    if (r.ok === false) return Response.json({ error: "I couldn't find a school diagram for this topic. Try a science or geography topic." }, { status: 422 });
    const shapes = sanitizeShapes(s(r.shapes, 60000));
    const seen = new Set<string>();
    const raw: RawPart[] = [];
    for (const item of Array.isArray(r.parts) ? r.parts : []) {
      const p = (item ?? {}) as Record<string, unknown>;
      const name = s(p.name, 40);
      const x = Number(p.x);
      const y = Number(p.y);
      if (!name || !Number.isFinite(x) || !Number.isFinite(y) || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      const fo = Number(p.flowOrder);
      const flowOrder = Number.isFinite(fo) && fo > 0 ? Math.round(fo) : null;
      raw.push({
        name,
        x: Math.max(0, Math.min(DRAW_W, Math.round(x))),
        y: Math.max(0, Math.min(DRAW_H, Math.round(y))),
        oneLine: s(p.oneLine, 200),
        flowOrder,
        flowCaption: flowOrder ? s(p.flowCaption, 120) || null : null,
      });
      if (raw.length >= 12) break;
    }
    if (shapes.length < 50 || raw.length < 3) return Response.json({ error: "The AI couldn't draw this one well. Please try again." }, { status: 502 });
    // Flow numbers as 1, 2, 3 with no gaps.
    raw.filter((p) => p.flowOrder !== null).sort((a, b) => (a.flowOrder ?? 0) - (b.flowOrder ?? 0)).forEach((p, i) => (p.flowOrder = i + 1));
    const { svg, diagram } = composeDiagram(shapes, raw, {
      title: s(r.title, 80) || topic,
      subject: s(r.subject, 30) || subject || "Science",
      isProcess: Boolean(r.isProcess),
    });
    diagram.summary = s(r.summary, 600);
    return Response.json({ svg, diagram, notes: [...imageNotes, ...notes] });
  } catch (e) {
    if (e instanceof GeminiError) return Response.json({ error: e.message, detail: e.detail }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
