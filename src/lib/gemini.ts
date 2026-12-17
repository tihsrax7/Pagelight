import "server-only";

const API = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Two models run side by side. Flash places parts more accurately but is often slow or busy.
 * Flash-Lite answers in about 5 seconds. We use Flash if it is ready soon after Flash-Lite.
 * Set GEMINI_MODEL in Vercel to force a single model.
 */
const BEST = "gemini-3.5-flash";
const FAST = "gemini-3.5-flash-lite";
/** How long we keep waiting for Flash after Flash-Lite has answered. */
const GRACE_MS = 9000;
/** After Flash says its free daily limit is used up, skip it for a while. */
const SKIP_AFTER_LIMIT_MS = 20 * 60 * 1000;
let bestBlockedUntil = 0;

export class GeminiError extends Error {
  /** Short, safe notes on what each model answered. Helps debugging. Never holds the key. */
  detail: string[] = [];
  constructor(message: string, public status: number) {
    super(message);
  }
}

type Part = { text: string } | { inlineData: { mimeType: string; data: string } };
type Attempt = { ok: true; json: unknown; model: string } | { ok: false; error: GeminiError; model: string };

type Thinking = "low" | "medium" | "high";

async function callOnce(
  model: string,
  parts: Part[],
  schema: object,
  maxOutputTokens: number,
  timeoutMs: number,
  key: string,
  notes: string[],
  thinking?: Thinking,
): Promise<Attempt> {
  const started = Date.now();
  const generationConfig: Record<string, unknown> = {
    responseMimeType: "application/json",
    responseSchema: schema,
    temperature: 0.2,
    maxOutputTokens,
  };
  // Google recommends little or no thinking for spotting things in images. It is also faster.
  if (model.includes("2.5")) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  else if (model.startsWith("gemini-3")) generationConfig.thinkingConfig = { thinkingLevel: thinking ?? "minimal" };

  const fail = (error: GeminiError, note: string): Attempt => {
    notes.push(`${model}: ${note} (${Date.now() - started} ms)`);
    return { ok: false, error, model };
  };

  let res: Response;
  try {
    res = await fetch(`${API}/${model}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch {
    return fail(new GeminiError("The AI took too long to answer. Please try again.", 504), "timeout");
  }

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`Gemini ${model} failed`, res.status, body.slice(0, 500));
    let msg = "";
    try {
      msg = JSON.parse(body)?.error?.message ?? "";
    } catch {}
    const note = `${res.status} ${String(msg).slice(0, 140)}`;
    if (res.status === 429)
      return fail(new GeminiError("The free AI limit is used up for now. Wait a minute and try again, or open a sample.", 429), note);
    if (res.status === 503) return fail(new GeminiError("Google's AI is very busy right now. Wait a few seconds and try again.", 503), note);
    if (res.status === 401 || res.status === 403) return fail(new GeminiError("The AI key was refused. Check the key in Vercel.", 502), note);
    return fail(new GeminiError("The AI could not read this right now. Please try again.", 502), note);
  }

  const data = await res.json().catch(() => null);
  const cand = data?.candidates?.[0];
  const text: string = (cand?.content?.parts ?? []).map((p: { text?: string }) => p.text ?? "").join("");
  if (!text) return fail(new GeminiError("The AI gave an empty answer. Try a clearer photo.", 502), `empty ${cand?.finishReason ?? ""}`);
  try {
    const json = JSON.parse(text);
    notes.push(`${model}: ok (${Date.now() - started} ms)`);
    return { ok: true, json, model };
  } catch {
    return fail(new GeminiError("The AI answer was cut off. Try a photo with fewer labels.", 502), `bad json ${cand?.finishReason ?? ""}`);
  }
}

/** Calls Gemini and returns the parsed JSON it produced, plus safe notes on what happened. */
export async function generateJson(
  parts: Part[],
  schema: object,
  maxOutputTokens = 8192,
  opts: { fastOnly?: boolean; thinking?: Thinking } = {},
): Promise<{ json: unknown; notes: string[] }> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("The AI key is not set up yet. Try one of the sample diagrams.", 503);
  const notes: string[] = [];
  const run = (model: string, timeout: number) => callOnce(model, parts, schema, maxOutputTokens, timeout, key, notes, opts.thinking);

  const forced = process.env.GEMINI_MODEL?.trim();
  if (forced) {
    const a = await run(forced, 90000);
    if (a.ok) return { json: a.json, notes };
    a.error.detail = notes;
    throw a.error;
  }

  if (opts.fastOnly) {
    // Text-only jobs: Flash-Lite is good enough and saves the Flash daily limit for photos.
    for (const model of [FAST, FAST, BEST]) {
      const a = await run(model, 40000);
      if (a.ok) return { json: a.json, notes };
      if (model === BEST) {
        a.error.detail = notes;
        throw a.error;
      }
      await new Promise((r) => setTimeout(r, 1500));
    }
  }

  const skipBest = Date.now() < bestBlockedUntil;
  if (skipBest) notes.push(`${BEST}: skipped, free limit used up`);
  const best: Promise<Attempt> = skipBest
    ? Promise.resolve({ ok: false, error: new GeminiError("The free AI limit is used up for now.", 429), model: BEST })
    : run(BEST, 50000).then((a) => {
        if (!a.ok && a.error.status === 429) bestBlockedUntil = Date.now() + SKIP_AFTER_LIMIT_MS;
        return a;
      });
  const fast = run(FAST, 40000);
  const fastResult = await fast;

  if (fastResult.ok) {
    // Flash-Lite is ready. Give Flash a short extra moment, since its points are more accurate.
    const grace = new Promise<null>((r) => setTimeout(() => r(null), GRACE_MS));
    const bestResult = await Promise.race([best, grace]);
    if (bestResult?.ok) return { json: bestResult.json, notes };
    return { json: fastResult.json, notes };
  }

  const bestResult = await best;
  if (bestResult.ok) return { json: bestResult.json, notes };

  // Both failed (usually "busy"). One more try with Flash-Lite after a short pause.
  await new Promise((r) => setTimeout(r, 2000));
  const retry = await run(FAST, 40000);
  if (retry.ok) return { json: retry.json, notes };

  // Report the most useful reason: a limit beats busy, busy beats anything else.
  const errors = [fastResult.error, bestResult.error, retry.error];
  const err = errors.find((e) => e.status === 429) ?? errors.find((e) => e.status === 503) ?? retry.error;
  err.detail = notes;
  throw err;
}

/** Image models, best first. Used to draw a textbook-style diagram for a typed topic. */
const IMAGE_MODELS = ["gemini-3.1-flash-image", "gemini-3.1-flash-lite-image"];

/** Asks Gemini to draw a picture. Returns a data URL, or throws a GeminiError. */
export async function generateImage(prompt: string, notes: string[]): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("The AI key is not set up yet. Try one of the sample diagrams.", 503);
  let last = new GeminiError("The AI could not draw this right now. Please try again.", 502);
  for (const model of IMAGE_MODELS) {
    const started = Date.now();
    try {
      const res = await fetch(`${API}/${model}:generateContent`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "4:3" } },
        }),
        signal: AbortSignal.timeout(60000),
      });
      if (!res.ok) {
        const body = await res.text().catch(() => "");
        let msg = "";
        try {
          msg = JSON.parse(body)?.error?.message ?? "";
        } catch {}
        notes.push(`${model}: ${res.status} ${String(msg).slice(0, 140)} (${Date.now() - started} ms)`);
        if (res.status === 429) last = new GeminiError("The free AI drawing limit is used up for now.", 429);
        continue;
      }
      const data = await res.json().catch(() => null);
      const parts: { inlineData?: { mimeType?: string; data?: string } }[] = data?.candidates?.[0]?.content?.parts ?? [];
      const img = parts.find((p) => p.inlineData?.data);
      if (!img?.inlineData?.data) {
        notes.push(`${model}: no image ${data?.candidates?.[0]?.finishReason ?? ""} (${Date.now() - started} ms)`);
        continue;
      }
      notes.push(`${model}: ok (${Date.now() - started} ms)`);
      return `data:${img.inlineData.mimeType || "image/png"};base64,${img.inlineData.data}`;
    } catch {
      notes.push(`${model}: timeout (${Date.now() - started} ms)`);
    }
  }
  throw last;
}
