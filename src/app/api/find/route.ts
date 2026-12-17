import { GeminiError, generateJson } from "@/lib/gemini";

export const maxDuration = 60;

/**
 * Looks for a real, free-to-use diagram of a topic on Wikimedia Commons.
 * The AI then picks the best labelled one. Every picture comes with its credit and licence.
 */
const UA = "Pagelight/1.0 (school study app; https://pagelighttt.vercel.app)";
const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/svg+xml", "image/webp"]);

const NOT_ENGLISH =
  /([ _\-(](ar|be|bg|ca|cs|da|de|el|es|et|eu|fa|fi|fr|gl|he|hi|hr|hu|id|it|ja|ko|lt|lv|mk|ml|mr|nl|no|pl|pt|ro|ru|sk|sl|sr|sv|ta|te|th|tr|uk|ur|vi|zh|zh-hans|zh-hant|sch)\)?\.[a-z]+$)|multilingual|without labels|unlabell?ed|blank|numbers|numbered|farsi|deutsch|español|français|budowa/i;

type Candidate = { title: string; thumb: string; page: string; artist: string; license: string };

const strip = (html: unknown) =>
  typeof html === "string"
    ? html
        .replace(/<[^>]+>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#0?39;/g, "'")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 120)
    : "";

async function search(q: string): Promise<Candidate[]> {
  const url =
    "https://commons.wikimedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      format: "json",
      generator: "search",
      gsrsearch: q,
      gsrnamespace: "6",
      gsrlimit: "12",
      prop: "imageinfo",
      iiprop: "url|extmetadata|size|mime",
      iiurlwidth: "1024",
    });
  const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) return [];
  const data = await res.json().catch(() => null);
  const pages = Object.values((data?.query?.pages ?? {}) as Record<string, Record<string, unknown>>).sort(
    (a, b) => Number(a.index ?? 0) - Number(b.index ?? 0),
  );
  const out: Candidate[] = [];
  for (const p of pages) {
    const info = ((p.imageinfo as Record<string, unknown>[] | undefined) ?? [])[0];
    if (!info) continue;
    const meta = (info.extmetadata ?? {}) as Record<string, { value?: unknown }>;
    if (!ALLOWED_MIME.has(String(info.mime)) || Number(info.width) < 300) continue;
    const name = String(p.title ?? "");
    // Skip versions in other languages, unlabelled ones and number-only keys.
    if (NOT_ENGLISH.test(name)) continue;
    const license = strip(meta.LicenseShortName?.value) || "see source";
    if (/fair use|non-free/i.test(license)) continue;
    out.push({
      title: String(p.title ?? "").replace(/^File:/, "").replace(/\.[a-z]+$/i, ""),
      thumb: String(info.thumburl ?? info.url ?? ""),
      page: String(info.descriptionurl ?? ""),
      artist: strip(meta.Artist?.value) || "Unknown",
      license,
    });
  }
  return out;
}

async function asData(url: string): Promise<{ mimeType: string; data: string } | null> {
  try {
    const res = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(10000) });
    if (!res.ok) return null;
    const type = (res.headers.get("content-type") ?? "").split(";")[0];
    if (!/^image\/(png|jpeg|webp)$/.test(type)) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > 2_000_000) return null;
    return { mimeType: type, data: buf.toString("base64") };
  } catch {
    return null;
  }
}

const PICK_SCHEMA = {
  type: "OBJECT",
  properties: { best: { type: "INTEGER" }, reason: { type: "STRING" } },
  required: ["best", "reason"],
  propertyOrdering: ["best", "reason"],
};

export async function POST(request: Request) {
  let topic = "";
  try {
    const body = await request.json();
    topic = typeof body.topic === "string" ? body.topic.trim().slice(0, 100) : "";
  } catch {
    return Response.json({ error: "Bad request." }, { status: 400 });
  }
  if (!topic) return Response.json({ error: "Type a topic first." }, { status: 400 });

  try {
    // Two searches; labelled diagrams first.
    // Drop filler words so "Structure of a flower" also searches "flower".
    const core = topic.replace(/\b(structure|parts|diagram|working|labelled|labeled|of|a|an|the|and|how|does|do|is)\b/gi, " ").replace(/\s+/g, " ").trim();
    const queries = [`${topic} labelled diagram`, `${topic} diagram`];
    if (core && core.toLowerCase() !== topic.toLowerCase()) queries.push(`${core} diagram`);
    const results = await Promise.all(queries.map(search));
    const seen = new Set<string>();
    const all = results
      .flat()      .filter((c) => c.thumb && !seen.has(c.thumb) && seen.add(c.thumb))
      .slice(0, 8);
    if (!all.length) return Response.json({ error: "No diagram found.", notes: ["no search results"] }, { status: 404 });

    const pics = await Promise.all(all.map((c) => asData(c.thumb)));
    const ready = all.map((c, i) => ({ c, pic: pics[i] })).filter((x) => x.pic) as { c: Candidate; pic: { mimeType: string; data: string } }[];
    if (!ready.length) return Response.json({ error: "No diagram found.", notes: [`${all.length} found, none could be downloaded`] }, { status: 404 });

    const parts: ({ text: string } | { inlineData: { mimeType: string; data: string } })[] = [];
    ready.forEach((x, i) => {
      parts.push({ text: `Picture ${i}: "${x.c.title}"` });
      parts.push({ inlineData: x.pic });
    });
    parts.push({
      text: `A school student (classes 6 to 12, NCERT level) wants to study the diagram of: "${topic}".
Pick the ONE picture above that is the best study diagram of exactly this topic: a clear drawing with its parts labelled by readable ENGLISH words (not numbers or letters only, not another language), correct, not cluttered, and not a photo of a real object.
Return its number in "best". If none of them is a good labelled English diagram of this topic, return -1.`,
    });
    const { json, notes } = await generateJson(parts, PICK_SCHEMA, 512, { fastOnly: true });
    const best = Number((json as Record<string, unknown>)?.best);
    if (!Number.isInteger(best) || best < 0 || best >= ready.length) return Response.json({ error: "No good diagram found.", notes }, { status: 404 });

    const pick = ready[best];
    return Response.json({
      image: `data:${pick.pic.mimeType};base64,${pick.pic.data}`,
      credit: { title: pick.c.title, artist: pick.c.artist, license: pick.c.license, url: pick.c.page, source: "Wikimedia Commons" },
      notes,
    });
  } catch (e) {
    if (e instanceof GeminiError) return Response.json({ error: e.message, detail: e.detail }, { status: e.status });
    console.error(e);
    return Response.json({ error: "Search failed." }, { status: 500 });
  }
}
