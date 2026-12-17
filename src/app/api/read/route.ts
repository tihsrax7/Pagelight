import { cleanDiagram } from "@/lib/clean";
import { GeminiError, generateJson } from "@/lib/gemini";

export const maxDuration = 120;

const PROMPT = `You are reading a photo or image of a school diagram (biology, physics, chemistry, geography, a flowchart, or any other subject, classes 6 to 12).

IMPORTANT: never trust the printed words blindly. First look at the DRAWING itself and decide what it really shows (for example "a giraffe", "the human heart", "an electric circuit"). Printed titles and labels can be wrong, misspelled, from another diagram, or jokes. Judge every label against what is really drawn at the end of its leader line.

Find the parts that have a printed label. If there are more than 16 labels, keep the 16 most important ones for a student. For each part give:
- printedText: the label text exactly as printed (or the name from the key, if the labels are numbers or letters explained in a key or legend).
- labelCorrect: true only if the printed text is the correct textbook name of the thing it points to in the drawing (small spelling errors are fine). False if it is wrong, a joke, a sentence, or names something not in the picture.
- name: the correct textbook name of the thing the label points to, based on what is drawn. If labelCorrect is true, this is the printed text with only spelling fixed. If it is false, give the real name of what is there (for example "Neck", "Hind leg", "Tail").
- labelSource: "printed".
- point: [y, x] for a spot ON THE THING the label names. Follow the leader line or arrow from the label to where it ends on the drawing, and use that spot. Never point at the label text itself. Use a 0 to 1000 scale for both y and x.
- labelBox: [ymin, xmin, ymax, xmax] around the printed label text (the name only, not long description text below it), on a 0 to 1000 scale. Include the whole word.
- oneLine: what this part (the correct name) is or does, in at most 16 simple words, correct for the textbook, for a 14 year old.

If the diagram has fewer than 3 printed labels, name the main parts you can clearly see yourself (up to 10) with labelSource "guessed" and labelBox null. Otherwise you may add at most 2 clearly important unlabelled parts as "guessed".

If the diagram shows a process with an order (blood flow, current in a circuit, a cycle, digestion, light rays, the steps of a flowchart, and so on), set isProcess true and give each part in the path a flowOrder (1, 2, 3...) and a short flowCaption (at most 12 words) that says what happens at that step. Parts not in the path get flowOrder null and flowCaption null. If there is no order, set isProcess false and every flowOrder null.

Also give:
- whatItShows: what the drawing really shows, in a few words.
- title: a short, CORRECT title based on what is drawn (not a wrong printed title).
- subject: Biology, Physics, Chemistry, Geography, or another.
- labelsWrong: true if the printed title or several labels do not match what is drawn (wrong, joke or misleading labels).

If the image is not a diagram at all (for example a selfie or a page of plain text), return an empty parts list.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    whatItShows: { type: "STRING" },
    title: { type: "STRING" },
    subject: { type: "STRING" },
    labelsWrong: { type: "BOOLEAN" },
    isProcess: { type: "BOOLEAN" },
    parts: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          printedText: { type: "STRING", nullable: true },
          labelCorrect: { type: "BOOLEAN", nullable: true },
          name: { type: "STRING" },
          labelSource: { type: "STRING", enum: ["printed", "guessed"] },
          point: { type: "ARRAY", items: { type: "INTEGER" } },
          labelBox: { type: "ARRAY", items: { type: "INTEGER" }, nullable: true },
          oneLine: { type: "STRING" },
          flowOrder: { type: "INTEGER", nullable: true },
          flowCaption: { type: "STRING", nullable: true },
        },
        required: ["name", "labelSource", "point", "oneLine"],
        propertyOrdering: ["printedText", "labelCorrect", "name", "labelSource", "point", "labelBox", "oneLine", "flowOrder", "flowCaption"],
      },
    },
  },
  required: ["whatItShows", "title", "subject", "isProcess", "parts"],
  propertyOrdering: ["whatItShows", "title", "subject", "labelsWrong", "isProcess", "parts"],
};

const UNLABELLED_PROMPT = `This is a school diagram (any subject) whose parts are not labelled, or whose labels cannot be read.
Name the main parts a student should know that you can clearly see (between 3 and 10 parts). For each part:
- name: the correct textbook name.
- labelSource: "guessed".
- point: [y, x] for a spot on that part, on a 0 to 1000 scale.
- labelBox: null.
- oneLine: what it is or does, in at most 16 simple words, for a 14 year old.
Set isProcess, flowOrder and flowCaption the same way as for any diagram: only if the diagram shows an order of steps.
Give a short title and the subject. If the image is not a diagram at all, return an empty parts list.`;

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
    const image = { inlineData: { mimeType: match[1], data: match[2] } };
    const first = await generateJson([image, { text: PROMPT }], SCHEMA);
    let diagram = cleanDiagram(first.json);
    let notes = first.notes;
    if (diagram.parts.length < 2) {
      // No readable labels: ask again, this time for the parts the AI can see. They show as "AI guess".
      const second = await generateJson([image, { text: UNLABELLED_PROMPT }], SCHEMA);
      const guessed = cleanDiagram(second.json);
      notes = [...notes, "second try for an unlabelled diagram", ...second.notes];
      if (guessed.parts.length > diagram.parts.length) diagram = guessed;
    }
    if (diagram.parts.length < 2) {
      return Response.json(
        { error: "I couldn't find a diagram with parts here. Try a clear, flat photo of a diagram, with the labels readable." },
        { status: 422 },
      );
    }
    return Response.json({ diagram, notes });
  } catch (e) {
    if (e instanceof GeminiError) return Response.json({ error: e.message, detail: e.detail }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
