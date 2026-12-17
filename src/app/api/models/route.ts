// Temporary: lists which Gemini models this key can use (names only, never the key).
export async function GET() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return Response.json({ error: "no key" }, { status: 503 });
  const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } });
  const data = await res.json().catch(() => ({}));
  const models = (data.models ?? []).map((m: { name: string; supportedGenerationMethods?: string[] }) => `${m.name} ${(m.supportedGenerationMethods ?? []).join(",")}`);
  return Response.json({ models });
}
