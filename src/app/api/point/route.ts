import { GeminiError, generateJson } from "@/lib/gemini";

export const maxDuration = 60;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    found: { type: "BOOLEAN" },
    name: { type: "STRING" },
    whatItIs: { type: "STRING" },
    whatItDoes: { type: "STRING" },
  },
  required: ["found", "name", "whatItIs", "whatItDoes"],
  propertyOrdering: ["found", "name", "whatItIs", "whatItDoes"],
};

function prompt(title: string, names: string[]) {
  return `You help a complete beginner (a school student, classes 6 to 12, who may know nothing yet) understand a diagram.
Image 1 is the whole diagram. Image 2 is a zoomed-in view of the same spot. In both, the student tapped the exact centre of the red ring with a red cross. The red ring and cross were added by the app and are not part of the diagram.
${title ? `The diagram is: ${title}.` : ""}
${names.length ? `Parts already named on this diagram: ${names.join(", ")}.` : ""}

Say which part of the diagram is exactly under the small red cross in the centre of the ring. Name the smallest, most exact thing there: if the cross is on an arrow, name the arrow (for example "Direction of current"), not the line next to it. Name ANY part, even the most basic one that has no label (for example a wire, a connecting line, an arrow, the outline or wall of something, a fluid, the background liquid, a leader line, a battery terminal, a vessel, the ground, a plate). If the centre is on a label word, name the part that label points to. Use the correct textbook name.
- found: false only if the ring is on empty background with nothing of the diagram there. Otherwise true.
- name: the part's name, at most 5 words.
- whatItIs: what it is, in at most 20 simple words, as if the student has never heard of it.
- whatItDoes: its job or function in THIS diagram, in at most 25 simple words. Correct for an NCERT textbook.
If found is false, set name to "Empty space", whatItIs to a short note that nothing is drawn here, and whatItDoes to "Tap on a line, shape or label of the diagram.".`;
}

const DATA_URL = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/;

export async function POST(request: Request) {
  let full: RegExpMatchArray | null = null;
  let zoom: RegExpMatchArray | null = null;
  let title = "";
  let names: string[] = [];
  try {
    const text = await request.text();
    if (text.length > 2_500_000) return Response.json({ error: "That picture is too big." }, { status: 413 });
    const body = JSON.parse(text);
    full = typeof body.full === "string" ? body.full.match(DATA_URL) : null;
    zoom = typeof body.zoom === "string" ? body.zoom.match(DATA_URL) : null;
    title = typeof body.title === "string" ? body.title.slice(0, 100) : "";
    names = (Array.isArray(body.names) ? body.names : [])
      .slice(0, 24)
      .map((n: unknown) => String(n ?? "").slice(0, 50))
      .filter(Boolean);
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!full || !zoom) return Response.json({ error: "Bad picture." }, { status: 400 });

  try {
    const { json, notes } = await generateJson(
      [
        { inlineData: { mimeType: "image/jpeg", data: full[1] } },
        { inlineData: { mimeType: "image/jpeg", data: zoom[1] } },
        { text: prompt(title, names) },
      ],
      SCHEMA,
      1024,
      // Flash-Lite answers in 1 to 2 seconds and named the tapped part well in tests.
      { fastOnly: true },
    );
    const r = (json ?? {}) as Record<string, unknown>;
    const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    const part = { found: r.found !== false, name: s(r.name, 60), whatItIs: s(r.whatItIs, 240), whatItDoes: s(r.whatItDoes, 300) };
    if (!part.name) return Response.json({ error: "The AI could not tell. Tap again a little closer to the part." }, { status: 502 });
    return Response.json({ part, notes });
  } catch (e) {
    if (e instanceof GeminiError) return Response.json({ error: e.message, detail: e.detail }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
