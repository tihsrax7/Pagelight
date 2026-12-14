import "server-only";

const API = "https://generativelanguage.googleapis.com/v1beta/models";

/** Models tried in order. Set GEMINI_MODEL in Vercel to force a different one. */
export function modelList(): string[] {
  const forced = process.env.GEMINI_MODEL?.trim();
  if (forced) return [forced];
  return ["gemini-3.5-flash", "gemini-3.5-flash-lite"];
}

export class GeminiError extends Error {
  /** Short, safe notes on what each model answered. Helps debugging. Never holds the key. */
  detail: string[] = [];
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

/** Calls Gemini and returns the parsed JSON object it produced. */
export async function generateJson(parts: Part[], schema: object): Promise<unknown> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("The AI key is not set up yet. Try one of the sample diagrams.", 503);

  let lastError: GeminiError | null = null;
  const notes: string[] = [];
  for (const model of modelList()) {
    const generationConfig: Record<string, unknown> = {
      responseMimeType: "application/json",
      responseSchema: schema,
      temperature: 0.2,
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
        signal: AbortSignal.timeout(25000),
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
        lastError = new GeminiError("The free AI limit is used up for now. Try again in a minute, or use a sample.", 429);
        continue;
      }
      if (res.status === 404 || res.status === 400 || res.status >= 500) {
        lastError = new GeminiError("The AI could not read this right now. Please try again.", 502);
        continue;
      }
      throw new GeminiError("The AI refused the request. Check the API key.", 502);
    }

    const data = await res.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts
      ?.map((p: { text?: string }) => p.text ?? "")
      .join("");
    if (!text) {
      lastError = new GeminiError("The AI gave an empty answer. Try a clearer photo.", 502);
      continue;
    }
    try {
      return JSON.parse(text);
    } catch {
      lastError = new GeminiError("The AI answer was broken. Please try again.", 502);
      continue;
    }
  }
  const err = lastError ?? new GeminiError("The AI is not available.", 502);
  err.detail = notes;
  throw err;
}
