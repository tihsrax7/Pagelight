import "server-only";

const API = "https://generativelanguage.googleapis.com/v1beta/models";

/** Models tried in order. Set GEMINI_MODEL in Vercel to force a different one. */
export function modelList(): string[] {
  const forced = process.env.GEMINI_MODEL?.trim();
  if (forced) return [forced];
  // Flash places parts more accurately. If it is busy or slow, Flash-Lite answers in about 5 seconds.
  return ["gemini-3.5-flash", "gemini-3.5-flash-lite", "gemini-3.5-flash-lite"];
}

/** Total time we allow for all models together. Keep below maxDuration in the routes. */
const BUDGET_MS = 110_000;

/** What happened on the last call. Safe to show: model names and timings only. */
export let lastNotes: string[] = [];

export class GeminiError extends Error {
  /** Short, safe notes on what each model answered. Helps debugging. Never holds the key. */
  detail: string[] = [];
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

/** Calls Gemini and returns the parsed JSON object it produced. */
export async function generateJson(parts: Part[], schema: object, maxOutputTokens = 8192): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("The AI key is not set up yet. Try one of the sample diagrams.", 503);

  let lastError: GeminiError | null = null;
  const notes: string[] = [];
  const started = Date.now();
  const models = modelList();
  for (const [i, model] of models.entries()) {
    if (i > 0) await new Promise((r) => setTimeout(r, 1500));
    // Stay inside the server time limit: the first model gets most of the time, a backup gets what is left.
    const left = BUDGET_MS - (Date.now() - started);
    if (left < 8000) break;
    const timeout = i === 0 ? Math.min(left - 25000, 30000) : i < models.length - 1 ? Math.min(left - 15000, 40000) : left;
    const generationConfig: Record<string, unknown> = {
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.2,
      maxOutputTokens,
    };
    // Google recommends no thinking for spotting things in images. It is also faster.
    if (model.includes("2.5")) generationConfig.thinkingConfig = { thinkingBudget: 0 };
    else if (model.startsWith("gemini-3")) generationConfig.thinkingConfig = { thinkingLevel: "minimal" };

    let res: Response;
    try {
      res = await fetch(`${API}/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig }),
        signal: AbortSignal.timeout(Math.max(timeout, 8000)),
      });
    } catch {
      lastError = new GeminiError("The AI took too long to answer. Please try again.", 504);
      notes.push(`${model}: timeout`);
      continue;
    }

    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`Gemini ${model} failed`, res.status, body.slice(0, 500));
      let msg = "";
      try {
        msg = JSON.parse(body)?.error?.message ?? "";
      } catch {}
      notes.push(`${model}: ${res.status} ${String(msg).slice(0, 160)}`);
      // Busy, over the free limit, or this model is not available: try the next model.
      if (res.status === 429) {
        lastError = new GeminiError("The free AI limit is used up for now. Wait a minute and try again, or open a sample.", 429);
        continue;
      }
      if (res.status === 503) {
        lastError = new GeminiError("Google's AI is very busy right now. Wait a few seconds and try again.", 503);
        continue;
      }
      if (res.status === 404 || res.status === 400 || res.status >= 500) {
        lastError = new GeminiError("The AI could not read this right now. Please try again.", 502);
        continue;
      }
      throw new GeminiError("The AI refused the request. Check the API key.", 502);
    }

    const data = await res.json();
    if (data?.candidates?.[0]?.finishReason === "MAX_TOKENS") notes.push(`${model}: answer too long`);
    const text: string | undefined = data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("");
    if (!text) {
      lastError = new GeminiError("The AI gave an empty answer. Try a clearer photo.", 502);
      continue;
    }
    try {
      const out = JSON.parse(text);
      console.log(`Gemini ok: ${model} in ${Date.now() - started} ms`, notes.join(" | "));
      lastNotes = [...notes, `${model}: ok ${Date.now() - started} ms`];
      return out;
    } catch {
      lastError = new GeminiError("The AI answer was broken. Please try again.", 502);
      continue;
    }
  }
  const err = lastError ?? new GeminiError("The AI is not available.", 502);
  err.detail = notes;
  throw err;
}
