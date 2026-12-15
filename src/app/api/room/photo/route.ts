import { GeminiError, generateJson } from "@/lib/gemini";

export const maxDuration = 60;

const SCHEMA = {
  type: "OBJECT",
  properties: { title: { type: "STRING" }, text: { type: "STRING" } },
  required: ["title", "text"],
  propertyOrdering: ["title", "text"],
};

const PROMPT = `This is a photo of a page from a student's notebook, textbook or worksheet.
Copy out all the readable text on the page, in reading order, as plain text. Keep headings, lists and labels on their own lines.
For a diagram, list its labels under a line "Diagram: <what it shows>". Fix obvious spelling slips in handwriting, but do not add facts.
If there is no readable text, return text "".
title: a short name for the page, like "Notes on photosynthesis" (at most 6 words).`;

export async function POST(request: Request) {
  let image = "";
  try {
    const body = await request.json();
    image = typeof body.image === "string" ? body.image : "";
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  const m = image.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
  if (!m) return Response.json({ error: "Please send a JPG, PNG or WebP photo." }, { status: 400 });
  if (m[2].length > 4_000_000) return Response.json({ error: "That photo is too big." }, { status: 413 });

  try {
    const { json } = await generateJson([{ inlineData: { mimeType: m[1], data: m[2] } }, { text: PROMPT }], SCHEMA, 6144, { fastOnly: true });
    const r = (json ?? {}) as Record<string, unknown>;
    const text = typeof r.text === "string" ? r.text.trim().slice(0, 12000) : "";
    if (text.length < 15) return Response.json({ error: "I couldn't find readable text in that photo. Try a clearer, closer photo." }, { status: 422 });
    const title = typeof r.title === "string" ? r.title.trim().slice(0, 60) : "";
    return Response.json({ title, text });
  } catch (e) {
    if (e instanceof GeminiError) return Response.json({ error: e.message, detail: e.detail }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
