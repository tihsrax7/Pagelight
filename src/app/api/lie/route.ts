import { GeminiError, generateJson } from "@/lib/gemini";
import { TRICKS, type LieRound, type Trick } from "@/lib/types";

export const maxDuration = 120;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    rounds: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          question: { type: "STRING" },
          proofPartName: { type: "STRING" },
          truth: { type: "STRING" },
          lie: { type: "STRING" },
          trick: { type: "STRING", enum: [...TRICKS] },
          fix: { type: "STRING" },
        },
        required: ["question", "proofPartName", "truth", "lie", "trick", "fix"],
        propertyOrdering: ["question", "proofPartName", "truth", "lie", "trick", "fix"],
      },
    },
  },
  required: ["rounds"],
};

type InPart = { id: string; name: string; oneLine: string };

function prompt(title: string, parts: InPart[]) {
  return `You are making a quiz game called "Catch the Lie" for a school student (India, classes 6 to 12).
The student has this textbook diagram: "${title}". Its labelled parts are:
${parts.map((p) => `- ${p.name}: ${p.oneLine}`).join("\n")}

Make 4 rounds (we use the best 3). In each round two tutors answer the same question about this diagram.
- question: a short exam-style question (at most 15 words) whose answer is ONE of the parts above.
- proofPartName: that part's name, copied exactly from the list.
- truth: the correct answer, 1 or 2 sentences, at most 30 words, correct for the textbook.
- lie: a wrong answer in the same style and length. It must sound confident and believable, and it must be clearly wrong by the textbook. Base it on a mistake real students commonly make. The lie MUST say that a DIFFERENT part from the list is the answer (so the student can prove who is right by tapping the correct part). Do not reuse the correct part's name in the lie.
- trick: what kind of mistake the lie uses: "Wrong side" (left and right swapped), "Wrong order" (steps in the wrong order), "Swapped jobs" (gives one part's job to another), "Mixed-up rule" (a real rule used wrongly), or "Made-up fact" (invents something false).
- fix: one short sentence (at most 22 words) that clears up the mistake for good.
Each round must use a different proofPartName. Write in simple English, but copy part names exactly as listed, even if they are in another language. Never reveal in the truth or lie which one is correct.`;
}

export async function POST(request: Request) {
  let title = "";
  let parts: InPart[] = [];
  try {
    const body = await request.json();
    title = String(body.title ?? "").slice(0, 80);
    parts = (Array.isArray(body.parts) ? body.parts : [])
      .slice(0, 16)
      .map((p: Record<string, unknown>) => ({
        id: String(p.id ?? "").slice(0, 60),
        name: String(p.name ?? "").slice(0, 60),
        oneLine: String(p.oneLine ?? "").slice(0, 200),
      }))
      .filter((p: InPart) => p.id && p.name);
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (parts.length < 3) return Response.json({ error: "This diagram has too few parts for Catch the Lie." }, { status: 422 });

  try {
    const { json } = await generateJson([{ text: prompt(title, parts) }], SCHEMA);
    const raw = json as { rounds?: unknown[] };
    const byName = new Map(parts.map((p) => [p.name.trim().toLowerCase(), p.id]));
    const used = new Set<string>();
    const rounds: LieRound[] = [];
    const weakRounds: LieRound[] = [];
    for (const r of Array.isArray(raw?.rounds) ? raw.rounds : []) {
      const x = (r ?? {}) as Record<string, unknown>;
      const proofPartId = byName.get(String(x.proofPartName ?? "").trim().toLowerCase());
      const s = (k: string, max: number) => (typeof x[k] === "string" ? (x[k] as string).trim().slice(0, max) : "");
      const round = {
        question: s("question", 160),
        truth: s("truth", 260),
        lie: s("lie", 260),
        trick: (TRICKS as readonly string[]).includes(x.trick as string) ? (x.trick as Trick) : "Made-up fact",
        proofPartId: proofPartId ?? "",
        fix: s("fix", 220),
      };
      // Code, not AI, decides what counts: the proof must be a real part on this diagram.
      if (!round.proofPartId || used.has(round.proofPartId) || !round.question || !round.truth || !round.lie) continue;
      used.add(round.proofPartId);
      // A good lie points at a different part. Rounds where the lie names the right part go to the back.
      const proofName = parts.find((p) => p.id === round.proofPartId)?.name.toLowerCase() ?? "";
      const weak = proofName.length > 2 && round.lie.toLowerCase().includes(proofName);
      (weak ? weakRounds : rounds).push(round);
    }
    rounds.push(...weakRounds);
    rounds.splice(3);
    if (rounds.length === 0) return Response.json({ error: "The AI could not make rounds for this diagram. Try again." }, { status: 502 });
    return Response.json({ rounds });
  } catch (e) {
    if (e instanceof GeminiError) return Response.json({ error: e.message, detail: e.detail }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
