import { cleanDiagram } from "@/lib/clean";
import { GeminiError, generateJson, lastNotes } from "@/lib/gemini";

export const maxDuration = 120;

const PROMPT = `You are reading a photo of a school textbook diagram (for example NCERT or CBSE, classes 6 to 12).

Find the parts that have a printed label on the page. If there are more than 16 labels, keep the 16 most important ones for a student. For each part give:
- name: the label text exactly as printed. Fix only obvious spelling errors from the photo.
- labelSource: "printed".
- point: [y, x] for a spot ON THE STRUCTURE the label names (follow the leader line from the label to where it touches the structure; do not point at the label text). Use a 0 to 1000 scale for both y and x.
- labelBox: [ymin, xmin, ymax, xmax] tightly around the printed label text, on a 0 to 1000 scale.
- oneLine: what this part is or does, in at most 16 simple words, correct for the textbook, for a 14 year old.

If a very important part is clearly drawn but has no label, you may add up to 2 of them with labelSource "guessed" and labelBox null.

If the diagram shows a process with an order (blood flow, current in a circuit, the water cycle, digestion, light through the eye, and so on), set isProcess true and give each part in the path a flowOrder (1, 2, 3...) and a short flowCaption (at most 12 words) that says what happens at that step. Parts not in the path get flowOrder null and flowCaption null. If there is no order, set isProcess false and every flowOrder null.

Also give a short title for the diagram and the subject (Biology, Physics, Chemistry, Geography, or another).

If the photo is not a labelled diagram, return an empty parts list.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    title: { type: "STRING" },
    subject: { type: "STRING" },
    isProcess: { type: "BOOLEAN" },
    parts: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          name: { type: "STRING" },
          labelSource: { type: "STRING", enum: ["printed", "guessed"] },
          point: { type: "ARRAY", items: { type: "INTEGER" } },
          labelBox: { type: "ARRAY", items: { type: "INTEGER" }, nullable: true },
          oneLine: { type: "STRING" },
          flowOrder: { type: "INTEGER", nullable: true },
          flowCaption: { type: "STRING", nullable: true },
        },
        required: ["name", "labelSource", "point", "oneLine"],
        propertyOrdering: ["name", "labelSource", "point", "labelBox", "oneLine", "flowOrder", "flowCaption"],
      },
    },
  },
  required: ["title", "subject", "isProcess", "parts"],
  propertyOrdering: ["title", "subject", "isProcess", "parts"],
};

const MAX_BYTES = 3_000_000;

export async function POST(request: Request) {
  let image: string;
  try {
    const text = await request.text();
    if (text.length > MAX_BYTES) return Response.json({ error: "That photo is too big. Please try a smaller one." }, { status: 413 });
    image = JSON.parse(text).image;
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }

  const match = typeof image === "string" ? image.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/) : null;
  if (!match) return Response.json({ error: "Please send a JPG, PNG or WebP photo." }, { status: 400 });

  try {
    const raw = await generateJson(
      [{ inlineData: { mimeType: match[1], data: match[2] } }, { text: PROMPT }],
      SCHEMA,
    );
    const diagram = cleanDiagram(raw);
    if (diagram.parts.length < 2) {
      return Response.json(
        { error: "I couldn't find labelled parts here. Try a clear, flat photo of a labelled diagram." },
        { status: 422 },
      );
    }
    return Response.json({ diagram, notes: lastNotes });
  } catch (e) {
    if (e instanceof GeminiError) return Response.json({ error: e.message, detail: e.detail }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
